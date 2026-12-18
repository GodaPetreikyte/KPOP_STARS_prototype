// map.js — the world map (body[data-phase=map]): a stylised, zoomed-in Earth with one pin per city, the
// tour's dotted route between them and the band's plane parked where it last landed. Tapping a city
// opens its card (banner, vibe, song, best stars, Fly or why it is locked). Fly sends the plane along
// an arc to it, the camera following; on landing the camera zooms into the city, then the screen fades
// to its concert.
//
// The map is one SVG (#mapSvg, the whole screen under #stage): the sea fixed to the screen, everything
// else in #mpCam, in map units (IS_MAP: 10 per degree of longitude, Miller projection), moved by the
// camera { x, y, span } (the map point at the screen's middle, the map height shown). The pins, the plane
// and the card are HTML in #scrMap, placed every frame from the camera.
// IsMap.phase: 'browse' (pan with a drag, a card open or not), 'fly', 'land' (zoomed in), 'fade', 'off'.
// A city is open once the one before it is played and its lesson's moves are learned (IS_CITIES).

const IS_MAP_TOP = 112;   // the Miller latitude (degrees) at the map's top edge
const IS_MAP_W = 3600;    // map units, 360 degrees of longitude

function isMiller(lat) {
  const r = (lat * Math.PI) / 180;
  return (1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * r)) * 180) / Math.PI;
}
// [longitude, latitude] -> map units [x, y] (y down).
function isProj([lon, lat]) { return [(lon + 180) * 10, (IS_MAP_TOP - isMiller(lat)) * 10]; }
const IS_MAP_H = isProj([0, -58])[1];   // the map's bottom: below Cape Horn

// A ring of points as one closed, round shape (Catmull-Rom through every point, as cubic Béziers).
function isBlob(pts) {
  const n = pts.length;
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let d = `M${f(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1)} ${f(c2)} ${f(p2)}`;
  }
  return `${d}Z`;
}
// A flight's arc from a to b: a quadratic Bézier bowed IS_MAP.bow of its length, to the north.
function isArc(a, b) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  let nx = dy / len;
  let ny = -dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }   // bow up (north)
  return [mx + nx * len * IS_MAP.bow, my + ny * len * IS_MAP.bow];
}
function isQuad(a, c, b, t) {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}
function isQuadDir(a, c, b, t) {
  return [2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1])];
}
const isEaseSine = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

// The band's plane seen from above, nose to the right (viewBox 100 x 100).
const IS_PLANE_SVG = `<svg viewBox="0 0 100 100" stroke="#5a22c0" stroke-width="3" stroke-linejoin="round">
  <path d="M56 46 L34 9 L45 8 L70 45Z M56 54 L34 91 L45 92 L70 55Z" fill="#ff8fd0"/>
  <path d="M22 47 L11 29 L19 28 L32 46Z M22 53 L11 71 L19 72 L32 54Z" fill="#ff8fd0"/>
  <path d="M10 50 C10 44 18 43 28 43 L80 43 C92 43 97 47 97 50 C97 53 92 57 80 57 L28 57 C18 57 10 56 10 50Z" fill="#fff"/>
  <path d="M84 45.5 C89 46 92 48 92 50 C92 52 89 54 84 54.5Z" fill="#8ff7ff" stroke-width="2"/>
  <path d="M30 50 L74 50" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/></svg>`;

const IsMap = {
  phase: 'off',
  cam: { x: 1800, y: 600, span: IS_MAP.span },   // where the camera is
  to: { x: 1800, y: 600, span: IS_MAP.span },    // where it eases to
  vw: 1, vh: 1, off: [0, 0],                      // the screen (the SVG) and #stage's offset in it, px
  sel: null,           // the city whose card is open (an IS_CITIES entry)
  pos: null,           // the part picked on the card (ranks.js: a position or 'mix'), kept between cities
  tipT: 0,             // the locked part's bubble timer (lockTip)
  plane: [0, 0], planeAng: -0.4, alt: 0, bank: 0,
  flight: null,        // { city, from, ctl, to, t, dur, fit: { x, y, span } }
  landT: 0, fadeT: 0,
  drag: null,          // { id, x, y, cx, cy, moved }
  clouds: [],          // { el, x, y, v } in map units, drifting east
  allOpen: false,      // debug: every city open

  init() {
    this.build();
    const scr = $('scrMap');
    scr.addEventListener('pointerdown', (e) => this.down(e));
    scr.addEventListener('pointermove', (e) => this.move(e));
    scr.addEventListener('pointerup', (e) => this.up(e));
    scr.addEventListener('pointercancel', (e) => this.up(e));
    scr.addEventListener('wheel', (e) => {
      if (this.phase !== 'browse') return;
      e.preventDefault();
      this.to.span = Math.min(IS_MAP.max, Math.max(IS_MAP.min, this.to.span * Math.exp(e.deltaY * 0.0012)));
    }, { passive: false });
    $('mapTrain').onclick = () => { TlAudio.sfxTap(); IsTrain.enterPicker(); };
    $('mapShop').onclick = () => { TlAudio.sfxTap(); IsShop.open(); };
    $('mapHome').onclick = () => { TlAudio.sfxBack(); IsHub.enter(); };
  },

  // The SVG, once: sea, grid, sparkles, the land (a shallow-water ring, a shadow, the shapes), the route,
  // the flight's trail and the clouds.
  build() {
    const land = Object.values(IS_LAND).map((ring) => isBlob(ring.map(isProj))).join('');
    const seas = Object.values(IS_SEAS).map((ring) => isBlob(ring.map(isProj))).join('');
    const grid = [];
    for (let lon = -180; lon <= 180; lon += 30) grid.push(`M${isProj([lon, 0])[0]} 0V${IS_MAP_H.toFixed(0)}`);
    for (let lat = -40; lat <= 80; lat += 20) grid.push(`M0 ${isProj([0, lat])[1].toFixed(1)}H${IS_MAP_W}`);
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const sparks = Array.from({ length: IS_MAP.sparkles }, () => {
      const x = rnd() * IS_MAP_W;
      const y = rnd() * IS_MAP_H;
      const s = 5 + rnd() * 9;
      return `<path class="mpSpark" style="animation-delay:${(-rnd() * 4).toFixed(2)}s" d="M${x.toFixed(0)} ${(y - s).toFixed(0)}q${s * 0.18} ${s * 0.82} ${s} ${s}q${-s * 0.82} ${s * 0.18} ${-s} ${s}q${-s * 0.18} ${-s * 0.82} ${-s} ${-s}q${s * 0.82} ${-s * 0.18} ${s} ${-s}Z"/>`;
    }).join('');
    const cloud = (k) => `<g class="mpCloud" id="mpCloud${k}"><ellipse cx="0" cy="0" rx="70" ry="22"/><ellipse cx="-34" cy="-12" rx="34" ry="24"/><ellipse cx="22" cy="-18" rx="40" ry="30"/></g>`;
    $('mapSvg').innerHTML = `<defs>
        <linearGradient id="mpSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2a8f"/><stop offset=".55" stop-color="#22197a"/><stop offset="1" stop-color="#170f55"/></linearGradient>
        <linearGradient id="mpLand" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${IS_MAP_W}" y2="0">
          <stop offset="0" stop-color="#ffb3df"/><stop offset=".3" stop-color="#ffc6ea"/><stop offset=".48" stop-color="#d2b6ff"/>
          <stop offset=".62" stop-color="#c3a9ff"/><stop offset=".8" stop-color="#e3b4ff"/><stop offset="1" stop-color="#ffb3df"/></linearGradient>
        <radialGradient id="mpVignette" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#0b0630" stop-opacity="0"/><stop offset="1" stop-color="#0b0630" stop-opacity=".6"/></radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#mpSea)"/>
      <g id="mpCam">
        <path class="mpGrid" d="${grid.join('')}"/>
        <g>${sparks}</g>
        <path class="mpShallow" d="${land}"/>
        <path class="mpShadow" d="${land}" transform="translate(3 6)"/>
        <path class="mpLand" d="${land}"/>
        <path class="mpLake" d="${seas}"/>
        <g id="mpRoute"></g>
        <path id="mpTrail"/>
        <g id="mpClouds">${Array.from({ length: IS_MAP.clouds }, (_, k) => cloud(k)).join('')}</g>
      </g>
      <rect width="100%" height="100%" fill="url(#mpVignette)" pointer-events="none"/>`;
    this.clouds = Array.from({ length: IS_MAP.clouds }, (_, k) => ({ el: $(`mpCloud${k}`), x: rnd() * IS_MAP_W, y: 150 + rnd() * (IS_MAP_H - 400), v: 6 + rnd() * 8, s: 0.8 + rnd() * 0.8 }));
    $('mapPlane').innerHTML = IS_PLANE_SVG;
    $('mapPlaneShadow').innerHTML = IS_PLANE_SVG;
  },

  // ---- the rules
  played(c) { return !!IsSave.d.cities[c.id]; },
  // { ok } or { ok: false, why, level, lesson }: first the player level it needs (`level`: that level),
  // then the city before it played, then its lesson (the IS_LESSONS entry still to learn).
  // The positions (ranks.js): no level; the city before it played, then its rank in any position (`rank`).
  status(c) {
    if (this.allOpen) return { ok: true };
    if (!IsShop.cityOwned(c.id)) return { ok: false, why: 'In the Shop', shop: true };   // a shop city (shop.js)
    if (IS_RANKED) {
      const prev = IS_CITIES[IS_CITIES.indexOf(c) - 1];
      if (prev && !this.played(prev)) return { ok: false, why: `Play ${prev.name} first`, prev };
      return IsRank.cityLock(c) || { ok: true };
    }
    if (IsSave.d.level < (c.level || 1)) return { ok: false, why: `Reach Lv ${c.level}`, level: c.level };
    const i = IS_CITIES.indexOf(c);
    const prev = IS_CITIES[i - 1];
    if (prev && !this.played(prev)) return { ok: false, why: `Play ${prev.name} first` };
    const lesson = IS_LESSONS.find((l) => l.id === c.lesson);
    if (lesson && !lesson.moves.every((m) => IsSave.d.learned.includes(m))) return { ok: false, why: `Learn ${lesson.name} in Training first`, lesson };
    return { ok: true };
  },
  hereCity() { return IS_CITIES.find((c) => c.id === IsSave.d.atCity) || IS_CITIES[0]; },

  // ---- in and out
  // opts.select: the city whose card opens (default: the next one to play).
  enter(opts = {}) {
    IsConcert.leave();
    IsTrain.stop();
    IsHub.leave();
    IsWardrobe.leave();
    IsKeys.stop();
    IsPrep.leave();
    TlUI.closePopup();
    document.body.dataset.phase = 'map';
    document.body.classList.remove('dark');
    TlIdols.hideAll();
    TlHand.hide();
    IsSwipe.clear();
    TlFx.clear();
    TlAudio.murmur(false);
    TlAudio.play(TL_HUB_MUSIC);
    $('mapFade').classList.remove('on');
    $('scrMap').classList.remove('flying');
    this.resize();
    this.phase = 'browse';
    this.flight = null;
    this.plane = isProj(this.hereCity().at);
    this.planeAng = -0.4;
    this.alt = 0;
    this.bank = 0;
    $('mpTrail').setAttribute('d', '');
    this.cam = { x: this.plane[0], y: this.plane[1], span: IS_MAP.span };
    this.to = { ...this.cam };
    this.renderHud();
    this.renderRoute();
    this.renderPins();
    this.closeCard(true);
    const pick = IS_CITIES.find((c) => c.id === (opts.select || IsMain.nextCity()));
    if (pick) this.select(pick, true);
    this.layout();
  },
  leave() {
    if (this.phase === 'off') return;
    this.phase = 'off';
    this.flight = null;
    this.drag = null;
  },

  resize() {
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;
    const r = $('stage').getBoundingClientRect();
    this.off = [r.left, r.top];
  },

  // ---- the HUD, route and pins
  renderHud() {
    $('mapLevel').innerHTML = IsSave.levelHtml();
    IsWallet.render($('mapTop'));   // fans and coins (a concert's earnings count up here)
    this.renderParts();
  },
  // Your rank in each part, always in view: its badge, its name, its title, the bar to the next badge.
  // The card's tiles say what a city needs; these say where you are. A tap opens that part's room.
  renderParts() {
    const el = $('mapParts');
    if (!IS_RANKED) { el.innerHTML = ''; return; }
    el.innerHTML = IS_POSITIONS.map((p) => `<button class="mpPart" data-pos="${p}" style="--c:${IS_RANKS[p].color}">
      ${IsRank.badge(IsRank.rank(p), p)}<span class="mpPartTx"><b>${IS_POS_NAMES[p]}</b><small>${IsRank.title(p)}</small>
      <span class="mpPartBar">${IsRank.bar(IsRank.pts(p), p)}</span></span></button>`).join('');
    for (const b of el.children) b.onclick = () => { TlAudio.sfxTap(); IsTrain.enterPicker(); IsTrain.startRoom(b.dataset.pos); };   // the picker leaves the map
  },
  renderRoute() {
    const segs = [];
    for (let i = 0; i < IS_CITIES.length - 1; i++) {
      const a = isProj(IS_CITIES[i].at);
      const b = isProj(IS_CITIES[i + 1].at);
      const c = isArc(a, b);
      const done = this.played(IS_CITIES[i]) && this.played(IS_CITIES[i + 1]);
      segs.push(`<path class="mpRoute ${done ? 'done' : ''}" d="M${a} Q${c} ${b}"/>`);
    }
    $('mpRoute').innerHTML = segs.join('');
  },
  renderPins() {
    const next = IsMain.nextCity();
    const here = IsSave.d.atCity;
    $('mapPins').innerHTML = IS_CITIES.map((c) => {
      const st = this.status(c);
      const best = IsSave.d.cities[c.id];
      const cls = [c.tag, st.ok ? '' : 'locked', best ? 'played' : '', st.ok && c.id === next ? 'next' : '', c.id === here ? 'here' : '', this.sel === c ? 'sel' : ''].join(' ');
      const lv = IS_RANKED ? ''   // the positions: only the lock (the card says the rank it opens at)
        : IsSave.d.level < (c.level || 1) ? `<em class="pinLv">Lv ${c.level}</em>` : '';   // the level it opens at, while short of it
      const ar = IS_RANKED && IsSave.allRounder(c.id) ? '<i class="arStar" title="All-Rounder"></i>' : '';   // Mix cleared here
      const badge = st.shop ? '<i class="pinLock"></i><b class="pinShop">&#128717;&#65039;</b>' : !st.ok ? `<i class="pinLock"></i>${lv}` : best ? `${TlUI.stars(best.stars)}${ar}` : c.id === next ? '<em>NEXT</em>' : '';
      return `<button class="cityPin ${cls}" data-id="${c.id}"><i class="pinDot"></i>
        <span class="pinTag"><img src="tour-loop/assets/city/${c.banner}.webp" alt=""><b>${c.name}</b><span class="pinBadge">${badge}</span></span></button>`;
    }).join('');
    for (const b of $('mapPins').children) {
      b.onclick = () => {
        if (this.phase !== 'browse') return;
        const c = IS_CITIES.find((x) => x.id === b.dataset.id);
        if (this.sel === c) { this.closeCard(); return; }
        TlAudio.sfxTap();
        this.select(c);
      };
    }
  },

  // ---- the card
  select(c, quiet) {
    this.sel = c;
    const st = this.status(c);
    const best = IsSave.d.cities[c.id];
    const theme = TL_THEMES[c.vibe];
    const card = $('mapCard');
    const pos = IS_RANKED ? this.pickPos(c) : null;   // the part this concert is played in
    card.classList.toggle('ranked', IS_RANKED);
    // the most a show here can win: every move hit, dressed fully for the theme
    const maxFans = Math.round(c.listeners * (1 + IS_STYLE.fanBonus));
    const starsLeft = 3 - (pos ? IsSave.posStarsOf(c.id, pos) : best?.stars || 0);   // new stars in this part pay too
    const maxCoins = IS_ECON.showFee + Math.floor(maxFans / 100) * IS_ECON.per100 + starsLeft * IS_ECON.newStar;
    // the comeback's card: the city's concept and theme (the wardrobe's markers are this star)
    card.style.setProperty('--c', theme.color);
    card.innerHTML = `<button class="mcX" id="mcClose" aria-label="Close">&#10005;</button>
      <div class="briefTag">COMEBACK</div>
      <img class="mcBanner" src="tour-loop/assets/city/${c.banner}.webp" alt="">
      <div class="title">${c.name}</div>
      <div class="briefConcept">${theme.concert}</div>
      <div class="mcChips"><span class="briefChip"><i></i>${theme.label}</span><span class="mcChip">&#9835; ${TL_SONGS[c.song].name}</span></div>
      <div class="mcGain">
        <span><img src="${IS_WALLET.heart}" alt="">up to <b>${isFmt(maxFans)}</b> fans</span>
        <span><img src="${IS_WALLET.coin}" alt="">up to <b>${isFmt(maxCoins)}</b> coins</span>
      </div>
      <p class="mcGainWhy"><i class="briefStar"></i> outfit = more fans!</p>
      ${IsRewards.tiersHtml(c)}
      ${IS_RANKED ? this.partsHtml(c, st) : TlUI.stars(best ? best.stars : 0)}
      ${st.shop ? '<button class="btn" id="mcShop">&#128717;&#65039; Shop</button>'
    : st.ok && (!IS_RANKED || pos)
    ? '<button class="btn" id="mcGo">Prepare for concert &#10024;</button>'
    : IS_RANKED && st.rank ? '<button class="btn violet" id="mcTrain">Training &#9654;</button>'   // the tiles show the rank it needs
    : IS_RANKED && st.prev ? `<button class="btn violet" id="mcPrev">${st.prev.name} &#9992;</button>`   // the city before, to play first
    : `<div class="mcLock ${st.rank ? 'rk' : ''}"><i></i>${st.why}${st.rank ? `<span class="rkLine">${IsRank.bar(IsRank.pts(st.pos), st.pos)}</span>` : ''}${st.level ? `<span class="mcXp">${IsSave.levelHtml()}</span>` : ''}</div>${st.lesson ? '<button class="btn violet" id="mcTrain">Training</button>' : ''}`}`;
    card.classList.add('open');
    $('mcClose').onclick = () => { TlAudio.sfxBack(); this.closeCard(); };
    if ($('mcGo')) $('mcGo').onclick = () => this.fly(c);
    if ($('mcTrain')) $('mcTrain').onclick = () => { TlAudio.sfxTap(); IsTrain.enterPicker(); };
    if ($('mcPrev')) $('mcPrev').onclick = () => this.select(st.prev);
    if ($('mcShop')) $('mcShop').onclick = () => { TlAudio.sfxTap(); IsShop.open('cities', `city_${c.id}`); };
    for (const b of card.querySelectorAll('.mcPart')) {
      b.onclick = () => {
        if (st.prev || st.shop) { TlAudio.sfxNo(); tlReplay($('mcWhy'), 'shake'); return; }   // the city before first: the line says so
        if (!IsRank.canPlay(c, b.dataset.pos)) { TlAudio.sfxNo(); tlReplay(b, 'shake'); this.lockTip(b, c); return; }
        TlAudio.sfxTap();
        this.pos = b.dataset.pos;
        this.select(c, true);
      };
    }
    // the city left of the card
    const S = this.vh / this.to.span;
    const p = isProj(c.at);
    this.to.x = p[0] + (this.vw * 0.5 - this.vw * 0.34) / S;
    this.to.y = p[1];
    this.renderPins();
    if (!quiet) TlAudio.sfxNice();
  },
  // ---- the parts (ranks.js): the concert is played as Vocal, Dance, Rap or Mix, picked on the card
  // The part picked: the one picked last if it can play here, else the first that can (null: none can).
  pickPos(c) {
    if (this.pos && IsRank.canPlay(c, this.pos)) return this.pos;
    return [...IS_POSITIONS, 'mix'].find((p) => IsRank.canPlay(c, p)) || null;
  },
  // The parts' row, for 6-12 year olds: pictures first, few words. A line saying where things stand (the
  // city before to play; or "rank up in one part" with the badge it needs; or "Pick your part"), with the
  // song any part's first clear gives. Then a tile per part, each in its own colour: its big icon on your
  // rank's badge, its name (Vocal, Dance, Rap, Mix), then your stars here (open) or a lock on the icon and
  // your bar toward the badge the city needs (locked; Mix: the three badges), then the part's own reward
  // (IsRewards.roleHtml). The words (your title, the one needed, the points) are in the tile's tooltip.
  // The picked tile is ringed; behind a city not yet reached the tiles are dimmed and the line says why.
  partsHtml(c, st) {
    const pick = this.pickPos(c);
    const need = c.rank || 1;
    const song = `song:${c.song}`;
    const why = st.shop
      ? '<i class="posLock"></i><b class="mcWhyShop">&#128717;&#65039;</b><span>In the <b>Shop</b></span>'
      : st.prev
      ? `<i class="posLock"></i><img class="mcWhyCity" src="tour-loop/assets/city/${st.prev.banner}.webp" alt=""><span>Play <b>${st.prev.name}</b> first</span>`
      : !st.ok
        ? `<i class="posLock"></i>${IsRank.badge(need, 'dance', 'mini')}<span>Rank up in one part!</span>`
        : `<img class="mcWhyStar" src="tour-loop/assets/ui/star.webp" alt=""><span>Pick your part</span>`;
    const tiles = [...IS_POSITIONS, 'mix'].map((p) => {
      const ok = IsRank.canPlay(c, p);
      const cls = `mcPart ${p} ${ok ? '' : 'locked'} ${st.ok && p === pick ? 'on' : ''}`;
      const lock = ok ? '' : '<i class="mcLockIco"></i>';
      if (p === 'mix') {
        const ar = IsSave.allRounder(c.id) ? '<i class="arStar" title="All-Rounder"></i>' : '';
        return `<button class="${cls}" data-pos="mix" title="Mix: every part, switching (hard)${ok ? '' : `. Needs 3 stars in every part here`}">
          <span class="mcIco mix"><span class="mixIcons">${IS_POSITIONS.map((q) => `<img src="${IS_RANKS[q].icon}" alt="">`).join('')}</span>${lock}</span>
          <b class="mcName">${IS_POS_NAMES.mix}</b>
          ${ok ? TlUI.stars(IsSave.posStarsOf(c.id, 'mix')) : `<span class="mcNeed">${IsRank.mixNeedHtml(c)}</span>`}
          ${IsRewards.roleHtml(c, 'mix')}${ar}</button>`;
      }
      const tip = ok ? `${IS_POS_NAMES[p]}: ${IsRank.title(p)}`
        : `${IS_POS_NAMES[p]}: you are ${IsRank.title(p)}, ${c.name} needs ${IsRank.entry(need, p).title} (${IsRank.pts(p)}/${IsRank.entry(need, p).need})`;
      return `<button class="${cls}" data-pos="${p}" style="--c:${IS_RANKS[p].color}" title="${tip}">
        <span class="mcIco">${IsRank.badge(IsRank.rank(p), p)}${lock}</span>
        <b class="mcName">${IS_POS_NAMES[p]}</b>
        ${ok ? TlUI.stars(IsSave.posStarsOf(c.id, p)) : `<span class="mcNeed">${IsRank.needBar(p, need)}${IsRank.badge(need, p, 'mini')}</span>`}
        ${IsRewards.roleHtml(c, p)}</button>`;
    }).join('');
    return `<div class="mcWhy ${st.ok ? '' : 'locked'}" id="mcWhy">${why}<span class="mcWhySong">${IsRewards.chip(song, { small: true, owned: IsSave.hasAsset(song) })}</span></div>
      <div class="mcParts ${st.prev ? 'off' : ''}">${tiles}</div>`;
  },
  // A tap on a locked part: a bubble over its tile saying why, in pictures first (your badge ➜ the badge
  // it needs; Mix: the three) and a short line, with a Train button to Training. It goes after
  // IS_MAP.tipSec, on another tap, or when the card is redrawn.
  lockTip(tile, c) {
    const pos = tile.dataset.pos;
    const need = c.rank || 1;
    $('mcTip')?.remove();
    clearTimeout(this.tipT);
    let pics, line;
    const next = pos === 'mix' ? IsRank.mixNext(c) : null;
    if (pos === 'mix') {
      pics = IsRank.mixNeedHtml(c);
      line = `Get <b>&#9733;&#9733;&#9733;</b> in every part here to play Mix!`;
    } else {
      pics = `${IsRank.badge(IsRank.rank(pos), pos)}<i class="hArrow">&#10140;</i>${IsRank.badge(need, pos)}`;
      line = `Reach <b>${IsRank.entry(need, pos).title}</b> to play ${IS_POS_NAMES[pos]}!`;
    }
    const tip = document.createElement('div');
    tip.id = 'mcTip';
    tip.className = `mcTip ${pos}`;
    tip.style.setProperty('--c', pos === 'mix' ? '#ffb300' : IS_RANKS[pos].color);
    // Mix: its button plays the next part still short of its stars here; a part: Training
    const btn = next ? `<button class="btn violet" id="mcTipTrain"><img class="mcTipIco" src="${IS_RANKS[next].icon}" alt="">${IS_POS_NAMES[next]} &#9654;</button>`
      : '<button class="btn violet" id="mcTipTrain">Train &#9654;</button>';
    tip.innerHTML = `<span class="mcTipPics">${pics}</span><span class="mcTipLine">${line}</span>${btn}`;
    const parts = tile.parentElement;
    parts.append(tip);
    // over the tile, kept inside the row
    const x = tile.offsetLeft + tile.offsetWidth / 2;
    tip.style.left = `${Math.max(tip.offsetWidth / 2, Math.min(parts.clientWidth - tip.offsetWidth / 2, x))}px`;
    tip.style.setProperty('--ax', `${x - parseFloat(tip.style.left)}px`);
    $('mcTipTrain').onclick = (e) => {
      e.stopPropagation();
      TlAudio.sfxTap();
      if (!next) { IsTrain.enterPicker(); return; }
      tip.remove();
      parts.querySelector(`[data-pos="${next}"]`)?.click();   // pick that part (a locked one shows its own bubble)
    };
    tip.onclick = () => tip.remove();
    this.tipT = setTimeout(() => tip.remove(), IS_MAP.tipSec * 1000);
  },
  closeCard(quiet) {
    this.sel = null;
    $('mapCard').classList.remove('open');
    if (!quiet) this.renderPins();
  },

  // ---- the flight
  fly(c) {
    if (this.phase !== 'browse') return;
    TlAudio.sfxTap();
    if (IS_RANKED) this.pos = this.pickPos(c);
    this.closeCard(true);
    const from = this.plane.slice();
    const to = isProj(c.at);
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    $('scrMap').classList.add('flying');
    if (dist < 1) { this.land(c); return; }   // already there: straight in
    const ctl = isArc(from, to);
    const M = IS_MAP;
    const dur = Math.min(M.flyMax, M.flySec + dist / M.flyPerSec);
    // the whole arc in view: its box (the bow's top is half way to the control point)
    const top = (from[1] + to[1]) / 4 + ctl[1] / 2;
    const x0 = Math.min(from[0], to[0]);
    const x1 = Math.max(from[0], to[0]);
    const y0 = Math.min(from[1], to[1], top);
    const y1 = Math.max(from[1], to[1], top);
    const span = Math.max(M.span * 0.8, (y1 - y0) * 1.5 + 160, ((x1 - x0) * 1.25 + 200) * (this.vh / this.vw));
    this.flight = { city: c, from, ctl, to, t: 0, dur, fit: { x: (x0 + x1) / 2, y: (y0 + y1) / 2, span: Math.min(span, M.max * 1.3) } };
    this.to.span = this.flight.fit.span;
    this.phase = 'fly';
    TlAudio.sfxFlight(dur / IS_RATE);
  },
  land(c) {
    this.phase = 'land';
    this.landT = 0;
    this.flight = null;
    IsSave.flyTo(c.id);
    const p = isProj(c.at);
    this.plane = p;
    this.to = { x: p[0], y: p[1] + IS_MAP.land * 0.08, span: IS_MAP.land };
    this.renderPins();
    this.renderRoute();
    const pin = $('mapPins').querySelector(`[data-id="${c.id}"]`);
    pin?.classList.add('landed');
    TlAudio.sfxNice();
    setTimeout(() => {
      if (this.phase !== 'land') return;
      const [sx, sy] = this.screen(p);
      TlFx.confetti(sx, sy - TlUI.H * 0.05, 50);
      TlAudio.sfxConfetti();
      TlUI.pop(`${c.name}!`, sx, sy - TlUI.H * 0.2, '#ffe066');
    }, 500 / IS_RATE);
  },

  // ---- every frame
  update(dt) {
    if (document.body.dataset.phase !== 'map' || this.phase === 'off') return;
    dt *= IS_RATE;
    const M = IS_MAP;
    if (this.phase === 'fly') this.flyStep(dt);
    else if (this.phase === 'land') {
      this.landT += dt;
      this.alt = Math.max(0, this.alt - dt * 2);
      this.bank *= 0.9;
      if (this.landT > M.landSec) {
        this.phase = 'fade';
        this.fadeT = 0;
        $('mapFade').classList.add('on');
      }
    } else if (this.phase === 'fade') {
      this.fadeT += dt;
      if (this.fadeT > M.fadeSec) {
        const id = IsSave.d.atCity;
        this.leave();
        if (IS_RANKED) { IsPrep.position = this.pos || this.pickPos(IS_CITIES.find((c) => c.id === id)); IsWardrobe.comebackFor(id); }   // the parts: dress up, then on stage in the part picked
        else IsPrep.enter(id);                 // the comeback prep: learn the song and the dance, dress up, then on stage
        $('mapFade').classList.remove('on');
        return;
      }
    }
    const k = 1 - Math.exp(-M.ease * dt);
    for (const key of ['x', 'y', 'span']) this.cam[key] += (this.to[key] - this.cam[key]) * k;
    for (const c of this.clouds) {
      c.x += c.v * dt;
      if (c.x > IS_MAP_W + 120) c.x = -120;
    }
    this.layout();
  },
  flyStep(dt) {
    const f = this.flight;
    f.t += dt;
    const u = Math.min(1, f.t / f.dur);
    const e = isEaseSine(u);
    const p = isQuad(f.from, f.ctl, f.to, e);
    const d = isQuadDir(f.from, f.ctl, f.to, Math.min(0.999, Math.max(0.001, e)));
    const ang = Math.atan2(d[1], d[0]);
    let turn = ang - this.planeAng;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    // banks into the turn (its wings foreshortened), settles as it straightens
    const bankTo = Math.max(-0.7, Math.min(0.7, (turn / Math.max(dt, 1e-3)) * 0.35));
    this.bank += (bankTo - this.bank) * Math.min(1, dt * 6);
    this.planeAng = u < 0.02 ? this.planeAng + turn * Math.min(1, dt * 8) : ang;
    this.plane = p;
    this.alt = Math.sin(Math.PI * u);
    // the trail so far
    const pts = [];
    for (let i = 0; i <= 30; i++) pts.push(isQuad(f.from, f.ctl, f.to, (e * i) / 30).map((v) => v.toFixed(1)).join(' '));
    $('mpTrail').setAttribute('d', `M${pts.join('L')}`);
    // the camera: between the whole arc and the plane
    this.to.x = f.fit.x + (p[0] - f.fit.x) * 0.6;
    this.to.y = f.fit.y + (p[1] - f.fit.y) * 0.6;
    if (u >= 1) this.land(f.city);
  },

  // A map point on #stage, px.
  screen(p) {
    const S = this.vh / this.cam.span;
    return [(p[0] - this.cam.x) * S + this.vw / 2 - this.off[0], (p[1] - this.cam.y) * S + this.vh / 2 - this.off[1]];
  },
  // The camera kept on the map, the map moved, the pins and the plane placed.
  layout() {
    const clamp = (c) => {
      const hh = c.span / 2;
      c.x = Math.min(IS_MAP_W, Math.max(0, c.x));   // the open Pacific past either edge
      c.y = IS_MAP_H > hh * 2 ? Math.min(IS_MAP_H - hh, Math.max(hh, c.y)) : IS_MAP_H / 2;
    };
    clamp(this.to);
    clamp(this.cam);
    const S = this.vh / this.cam.span;
    $('mpCam').setAttribute('transform', `translate(${(this.vw / 2).toFixed(1)} ${(this.vh / 2).toFixed(1)}) scale(${S.toFixed(4)}) translate(${(-this.cam.x).toFixed(1)} ${(-this.cam.y).toFixed(1)})`);
    for (const c of this.clouds) c.el.setAttribute('transform', `translate(${c.x.toFixed(0)} ${c.y.toFixed(0)}) scale(${c.s.toFixed(2)})`);
    for (const b of $('mapPins').children) {
      const c = IS_CITIES.find((x) => x.id === b.dataset.id);
      const [x, y] = this.screen(isProj(c.at));
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    const [px, py] = this.screen(this.plane);
    const s = 1 + (IS_MAP.climb - 1) * this.alt;
    const deg = (this.planeAng * 180) / Math.PI;
    const wings = Math.cos(this.bank).toFixed(3);
    $('mapPlane').style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%) rotate(${deg.toFixed(1)}deg) scale(${s.toFixed(3)}, ${(s * wings).toFixed(3)})`;
    const sh = TlUI.H * 0.05 * this.alt;
    $('mapPlaneShadow').style.transform = `translate(${(px + sh * 0.6).toFixed(1)}px, ${(py + sh).toFixed(1)}px) translate(-50%, -50%) rotate(${deg.toFixed(1)}deg) scale(${(0.9 * s).toFixed(3)}, ${(0.9 * s * wings).toFixed(3)})`;
    $('mapPlaneShadow').style.opacity = (0.35 - 0.15 * this.alt).toFixed(2);
  },

  // ---- panning
  down(e) {
    if (this.phase !== 'browse' || e.target.closest('button, #mapCard, .pill')) return;
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y, moved: false };
  },
  move(e) {
    const g = this.drag;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < IS_MAP.dragPx) return;
    g.moved = true;
    const S = this.vh / this.cam.span;
    this.cam.x = this.to.x = g.cx - dx / S;
    this.cam.y = this.to.y = g.cy - dy / S;
  },
  up(e) {
    const g = this.drag;
    if (!g || g.id !== e.pointerId) return;
    this.drag = null;
    if (!g.moved && this.sel) { TlAudio.sfxBack(); this.closeCard(); }   // a tap on the sea closes the card
  },

  // For __game.state() on the map.
  state() {
    const r = (v) => Math.round(v);
    return {
      phase: `map:${this.phase}`, sel: this.sel?.id || null, at: IsSave.d.atCity, frames: IsMain.frames,
      cam: { x: r(this.cam.x), y: r(this.cam.y), span: r(this.cam.span) }, plane: this.plane.map(r),
      flight: this.flight ? +(this.flight.t / this.flight.dur).toFixed(2) : null,
      open: IS_CITIES.filter((c) => this.status(c).ok).map((c) => c.id), cities: { ...IsSave.d.cities },
    };
  },
};
