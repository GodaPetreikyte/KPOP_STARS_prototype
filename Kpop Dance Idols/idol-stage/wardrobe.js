// wardrobe.js — the Wardrobe (body[data-phase=wardrobe]), forked from Tour Loop's Style (tour-loop/style.js):
// dress the idols piece by piece (IsCloset: hair, make-up, top, bottom, shoes, accessories) in the outfit
// room. Each card is its piece's art, with a coin price until the band owns it (bought on its first tap;
// without enough coins the price shakes); the worn one is ringed; tapping it again takes it off (her own
// part comes back). Accessories stack, one per body spot.
// Two ways in:
//   home      from the hub: just dressing up, no theme anywhere;
//   comeback  from the comeback prep (prep.js) or ?comeback: a brief card first ("COMEBACK · CUTIE POP"),
//             then the theme's star on every piece that suits it, a bar of how well the group fits the
//             theme (IsCloset.fit: each girl wants a few pieces in it; a piece two girls share counts
//             half), a little meter per girl, and "Go on stage!" to the concert (IsPrep.go: once its song
//             is unlocked, else back to the prep); Back returns to the prep. The positions (ranks.js): from
//             the map's Prepare, Go on stage shows the part picked there, and Back returns to the map.
// All three idols are on stage as a carousel, the one being dressed in front, the other two behind and
// dimmed; her chip or a tap on another brings that one forward. The categories sit beside the items panel. The camera frames the part being dressed
// (IS_WARD_VIEW).

// The whole-body feet and height (cqh, Tour Loop's TL_STYLE_*); per category the zoom `z` onto the point
// `at` (share of her height up from the feet), shown `y` cqh down the screen; the carousel's places (cqh
// across, cqh up, size, brightness), eased `ease` a second.
const IS_WARD_BODY = { feet: 97, h: 90 };
const IS_WARD_VIEW = {
  hair: { z: 2.1, at: 0.86, y: 40 }, makeup: { z: 2.6, at: 0.86, y: 42 }, top: { z: 1.45, at: 0.62, y: 46 },
  bottom: { z: 1.35, at: 0.37, y: 52 }, shoes: { z: 1.6, at: 0.07, y: 72 }, acc: { z: 1.2, at: 0.66, y: 46 },
  sets: { z: 1, at: 0.5, y: 52 },   // the whole girl: a set is head to toe
};
const IS_WARD_SLOTS = { front: { dx: 0, up: 0, s: 1, lit: 1 }, side: { dx: 25, up: 7, s: 0.8, lit: 0.45 }, back: { dx: 0, up: 11, s: 0.66, lit: 0.3 }, ease: 9, closeIn: 0.22 };
// The categories sit beside the items panel: they start this many cqh from the right (the idol is framed left of them).
const IS_WARD_LEFT_OF = 76;
const IS_WARD_REACT = ['kpop pose one shots/01 pose 2', 'kpop pose one shots/02 pose 4', 'kpop pose one shots/03 pose 1', 'kpop pose one shots/04 pose 3'];
const IS_WARD_CHEER = 'kpop pose one shots/04 pose 1';
// The category buttons' pictures: Tour Loop's for hair and make-up, a piece of the closet for the rest.
const IS_WARD_CAT_ICON = { top: 'butterfly_top_1', bottom: 'doll_skirt', shoes: 'rainbow_shoes', acc: 'butterfly_earrings', sets: 'plushy_jacket' };

// spotlight-mix's baked faces, by path (Tour Loop's TL_FACES).
const IS_FACES = { luna: 'spotlight-mix/assets/faces/purple.png', mina: 'spotlight-mix/assets/faces/pink.png', sora: 'spotlight-mix/assets/faces/blue.png' };

const IsWardrobe = {
  on: false,
  idol: 1, cat: 'top', cam: null, react: 0,
  group: 'top', tab: 'top',   // the category button and its tab shown (IS_CLOSET_GROUPS); cat: that tab's slot
  comeback: null,   // the city being dressed for, or null (dressing up at home)
  done: [],         // per idol: she already has all the theme pieces she wants (to cheer once)
  full: false,      // the group fits the theme fully (to cheer once)
  r: [],            // per idol, her place round the carousel (0 front, ±1 a side), eased to slotOf

  init() {
    $('wardHome').onclick = () => {
      TlAudio.sfxBack();
      if (this.comeback) { const id = this.comeback; this.leave(); if (IS_RANKED) IsMap.enter({ select: id }); else IsPrep.enter(id); } else IsHub.enter();
    };
    $('wardGo').onclick = () => this.go();
    $('scrWard').addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, .panel, #wardTheme')) return;
      const st = $('stage').getBoundingClientRect();
      const x = e.clientX - st.left;
      const y = e.clientY - st.top;
      const d = [...TlIdols.list].sort((a, b) => b.y - a.y).find((o) => TlIdols.hit(o.i, x, y));
      if (d && d.i !== this.idol) { TlAudio.sfxTap(); this.switchTo(d.i); }
    });
  },

  // At home: no theme. `comeback`: the city id it dresses for.
  enter(i = this.idol, cat, comeback = null) {
    IsHub.leave();
    IsMap.leave();
    IsKeys.stop();
    IsPrep.leave();
    TlUI.closePopup();
    this.idol = i;
    if (cat) this.openCat(cat);
    this.comeback = comeback;
    this.on = true;
    document.body.dataset.phase = 'wardrobe';
    document.body.classList.remove('dark');
    $('scrWard').classList.toggle('comeback', !!comeback);
    const bg = $('bg');
    if (!bg.src.endsWith(TL_BG.style.src)) bg.src = TL_BG.style.src;
    bg.style.objectPosition = TL_BG.style.pos;
    TlUI.bgKey = null;
    TlAudio.play(TL_HUB_MUSIC);
    TlIdols.setRendering(true);
    TL_IDOLS.forEach((def, k) => { IsCloset.apply(k); TlIdols.idle(k); });
    this.r = TL_IDOLS.map((_, k) => this.slotOf(k));
    this.cam = null;
    if (comeback) {
      const f = IsCloset.fit(comeback);
      this.done = f.girls.map((g) => g.share >= 1);
      this.full = f.fit >= 1 - 1e-6;
    }
    this.render();
    this.update(0);
  },
  // Landed in a city: the comeback's brief, then dressing for its theme.
  // The map's card already showed the theme: the first comeback ever explains dressing in pictures,
  // later ones just flash the concept.
  comebackFor(cityId) {
    this.enter(1, 'top', cityId);
    if (!IsSave.d.tips.comeback) { IsSave.seeTip('comeback'); this.brief(); return; }
    TlUI.pop(`${this.theme().concert}!`, TlUI.W * 0.36, TlUI.H * 0.42, this.theme().color);
    TlAudio.sfxPerfect();
  },
  leave() {
    if (!this.on) return;
    this.on = false;
    TlUI.bgKey = null;
    TlUI.bgZoom(0, 0, 1);
    TlIdols.list.forEach((d) => TlIdols.tint(d.i, 1));
  },

  city() { return IS_CITIES.find((c) => c.id === this.comeback); },
  theme() { return TL_THEMES[this.city().vibe]; },

  brief() {
    const theme = this.theme();
    const faces = TL_IDOLS.map((x) => `<img src="${IS_FACES[x.id]}" alt="" style="--f:${x.color}">`).join('');
    TlUI.popup(`<div class="brief" style="--c:${theme.color}">
        <div class="briefTag">COMEBACK</div>
        <div class="briefConcept">${theme.concert}</div>
        <div class="howSteps">
          <div class="howStep"><span class="howN">1</span><i class="briefStar"></i><b>Pick &#9733; clothes</b></div>
          <div class="howStep"><span class="howN">2</span><div class="howBar"><i></i></div><b>Fill the bar</b></div>
          <div class="howStep"><span class="howN">3</span><div class="howFaces">${faces}</div><b>Go on stage!</b></div>
        </div>
      </div>
      <div class="popBtns"><button class="btn" id="briefGo">Let&rsquo;s get dressed!</button></div>`, {
      briefGo: () => { TlAudio.sfxTap(); TlUI.closePopup(); },
    });
    TlAudio.sfxPerfect();
  },

  // On stage, in these clothes.
  go() {
    if (!this.comeback) return;
    TlAudio.sfxTap();
    const id = this.comeback;
    this.leave();
    IsPrep.go(id);
  },

  slotOf(k) {
    const rel = (k - this.idol + 3) % 3;
    return rel === 2 ? -1 : rel;
  },
  slotAt(r) {
    const S = IS_WARD_SLOTS;
    const q = ((((r + 1.5) % 3) + 3) % 3) - 1.5;
    const a = Math.abs(q);
    const [from, to, t] = a <= 1 ? [S.front, S.side, a] : [S.side, S.back, (a - 1) / 0.5];
    const o = {};
    for (const key of ['dx', 'up', 's', 'lit']) o[key] = from[key] + (to[key] - from[key]) * t;
    o.dx *= Math.sign(q) || 1;
    return o;
  },
  target() {
    const u = TlUI.H / 100;
    const v = IS_WARD_VIEW[this.group];
    const x = (2 * u + (TlUI.W - IS_WARD_LEFT_OF * u)) / 2;   // left of the categories beside the panel
    const fy = (IS_WARD_BODY.feet - IS_WARD_BODY.h * v.at) * u;
    return { z: v.z, x, fy, ty: v.y * u };
  },

  switchTo(i) {
    if (i === this.idol) return;
    this.idol = i;
    TlAudio.sfxWhoosh();
    TlIdols.playOnce(i, IS_WARD_REACT[this.react++ % IS_WARD_REACT.length]);
    this.render();
  },

  update(dt) {
    if (!this.on || document.body.dataset.phase !== 'wardrobe') return;
    dt *= IS_RATE;
    const t = this.target();
    if (!this.cam) this.cam = { ...t };
    const k = 1 - Math.exp(-dt * 6);
    this.cam.z += (t.z - this.cam.z) * k;
    this.cam.ty += (t.ty - this.cam.ty) * k;
    this.cam.fy += (t.fy - this.cam.fy) * k;
    this.cam.x = t.x;
    const u = TlUI.H / 100;
    const { z, x, fy, ty } = this.cam;
    const e = 1 - Math.exp(-dt * IS_WARD_SLOTS.ease);
    TL_IDOLS.forEach((_, n) => {
      let T = this.slotOf(n);
      while (T - this.r[n] > 1.5) T -= 3;
      while (this.r[n] - T > 1.5) T += 3;
      this.r[n] += (T - this.r[n]) * e;
      if (Math.abs(this.r[n]) > 3) this.r[n] -= 3 * Math.sign(this.r[n]);
      const A = this.slotAt(this.r[n]);
      const bx = x + A.dx * u * (1 - (z - 1) * IS_WARD_SLOTS.closeIn);
      const bfeet = (IS_WARD_BODY.feet - A.up) * u;
      TlIdols.place(n, x + (bx - x) * z, ty + (bfeet - fy) * z, IS_WARD_BODY.h * A.s * u * z);
      TlIdols.tint(n, A.lit);
    });
    TlIdols.sortDepth();
    TlUI.bgZoom(x, fy, z, 0, ty - fy);
  },

  render() {
    const d = IsSave.d;
    const fit = this.comeback ? IsCloset.fit(this.comeback) : null;
    const theme = this.comeback ? this.theme() : null;
    const vibe = this.comeback ? this.city().vibe : null;
    // Go on stage shows the part it plays (the positions: picked on the map's card; Mix its three icons)
    const pos = IS_RANKED && this.comeback ? IsPrep.position : null;
    $('wardGo').innerHTML = !pos ? '&#127908; Go on stage!'
      : `${pos === 'mix' ? IS_POSITIONS.map((p) => IsRank.badge(IsRank.rank(p), p, 'mini')).join('') : IsRank.badge(IsRank.rank(pos), pos, 'mini')} Go on stage!`;
    const def = TL_IDOLS[this.idol];
    const look = d.looks[def.id];
    IsWallet.render(null);
    // the girls, each with her theme meter in a comeback
    $('wardIdols').innerHTML = TL_IDOLS.map((x, i) => {
      const meter = fit ? `<span class="wiFit ${fit.girls[i].share >= 1 ? 'full' : ''}" style="--t:${theme.color}"><i style="width:${Math.round(fit.girls[i].share * 100)}%"></i></span>` : '';
      return `<button class="wardIdol ${i === this.idol ? 'on' : ''}" style="--c:${x.color}" data-i="${i}"><img src="${IS_FACES[x.id]}" alt=""><span class="wiName">${x.name}${meter}</span></button>`;
    }).join('');
    for (const b of $('wardIdols').children) b.onclick = () => { TlAudio.sfxTap(); this.switchTo(+b.dataset.i); };
    // the categories; in a comeback a star on those where she wears something in the theme
    const inGroup = (g) => IsCloset.worn(look).filter((id) => g.tabs.some((t) => t.cat === IsCloset.byId[id]?.cat));
    $('wardCats').innerHTML = IS_CLOSET_GROUPS.map((g) => {
      const star = vibe && inGroup(g).some((id) => IsCloset.suits(IsCloset.byId[id], vibe)) ? `<i class="catStar" style="background-color:${theme.color}"></i>` : '';
      return `<button class="wardCat ${g.id === this.group ? 'on' : ''}" data-c="${g.id}"><img src="${IsCloset.groupIcon(g.id)}" alt="">${g.name}${star}</button>`;
    }).join('');
    for (const b of $('wardCats').children) b.onclick = () => { TlAudio.sfxTap(); this.openCat(b.dataset.c); this.render(); };
    // its tabs, when it has more than one
    const group = IS_CLOSET_GROUPS.find((g) => g.id === this.group);
    const tab = this.tabNow();
    const tabName = (t) => t.title || IS_CLOSET_CATS.find((k) => k.id === t.cat).title;
    $('wardTabs').innerHTML = group.tabs.length < 2 ? '' : group.tabs.map((t) => {
      const star = vibe && IsCloset.inTab(t).some((it) => IsCloset.wears(look, it.id) && IsCloset.suits(it, vibe)) ? `<i class="catStar" style="background-color:${theme.color}"></i>` : '';
      if (t.set) {
        const c = IsCloset.set(t.set);
        const mark = !IsCloset.setOpen(c.id) ? '<i class="tabLock"></i>' : d.setsDone.includes(c.id) ? '<i class="tabDone">&#128081;</i>' : '';
        return `<button class="wardTab set ${c.city ? 'city' : ''} ${t.id === this.tab ? 'on' : ''}" data-t="${t.id}"><img src="${IsCloset.setIcon(c)}" alt="">${IsCloset.setName(c)}${mark}${star}</button>`;
      }
      return `<button class="wardTab ${t.id === this.tab ? 'on' : ''}" data-t="${t.id}"><img src="${IsCloset.tabIcon(t)}" alt="">${t.name || IS_CLOSET_CATS.find((k) => k.id === t.cat).name}${star}</button>`;
    }).join('');
    for (const b of $('wardTabs').children) b.onclick = () => { TlAudio.sfxTap(); this.tab = b.dataset.t; this.cat = this.tabNow().cat; this.render(); };
    const list = IsCloset.inTab(tab);
    const cards = [];
    if (tab.set) {
      // a set: its pieces so far, a bar, and what completing it gives (a comeback's finale and pose)
      const c = IsCloset.set(tab.set);
      const p = IsCloset.progress(c.id);
      const done = d.setsDone.includes(c.id);
      const gifts = c.city ? IS_SET_REWARD.map((k) => IsRewards.chip(`${k}:${c.city}`, { small: true, owned: IsSave.hasAsset(`${k}:${c.city}`) })).join('') : '';
      $('wardTitle').innerHTML = `${IsCloset.setName(c)}<span class="setBar ${done ? 'done' : ''}"><i style="width:${Math.round((100 * p.have) / p.total)}%"></i><b>${p.have}/${p.total}</b></span>${done ? '<span class="setCrown">&#128081;</span>' : gifts ? `<span class="setGifts">${gifts}</span>` : ''}`;
    } else {
      $('wardTitle').innerHTML = `${tabName(tab)}<small>${list.length}</small>`;
      // her own part (none, on an accessory spot she has nothing on), then the closet's pieces
      const ownWorn = this.cat === 'acc' ? !look.acc.some((id) => IsCloset.byId[id]?.spot === tab.spot) : !look[this.cat];
      const ownPic = IsCloset.ownIcon(def.id, this.cat === 'acc' ? `acc:${tab.spot}` : this.cat);
      cards.push(`<button class="item orig ${ownWorn ? 'worn' : ''}" data-id="">${ownPic ? `<img src="${ownPic}" alt="her own">` : '<span class="none">&#10006;</span>'}<span class="ownTag">Her own</span></button>`);
    }
    for (const it of list) {
      const worn = it.cat === 'acc' ? look.acc.includes(it.id) : look[it.cat] === it.id;
      const star = vibe && IsCloset.suits(it, vibe) ? `<span class="theme" style="background-color:${theme.color}"></span>` : '';
      const others = vibe ? TL_IDOLS.filter((x, i) => i !== this.idol && IsCloset.wears(d.looks[x.id], it.id)) : [];
      const who = others.length ? `<span class="whoWears">${others.map((x) => `<img src="${IS_FACES[x.id]}" alt="">`).join('')}</span>` : '';
      const locked = !IsSave.owns(it) && !IsCloset.isOpen(it);
      const c = IsCloset.set(it.set);
      // a piece of a set not open yet: its city's banner and a lock instead of the price
      const price = IsSave.owns(it) ? '' : locked ? `<span class="price lockTag"><img src="${IsCloset.setIcon(c)}" alt=""><i></i></span>` : `<span class="price"><i></i>${it.price}</span>`;
      cards.push(`<button class="item ${worn ? 'worn' : ''} ${locked ? 'locked' : ''}" data-id="${it.id}"><img src="${IsCloset.icon(it)}" alt="">${star}${who}${price}</button>`);
    }
    $('wardGrid').innerHTML = cards.join('');
    for (const b of $('wardGrid').children) b.onclick = () => this.pick(b.dataset.id || null, b);
    // the group's fit
    if (fit) {
      const pct = Math.round(fit.fit * 100);
      $('wardTheme').style.setProperty('--t', theme.color);
      $('wtLabel').innerHTML = `<i></i>${theme.label}`;
      $('wtFill').style.width = `${pct}%`;
      // the bonus as fans, never a percentage: what this outfit adds to a perfect show, and a full match's most
      const full = Math.round(this.city().listeners * IS_STYLE.fanBonus);
      const bonus = Math.round(full * fit.fit);
      $('wtPct').innerHTML = `<img src="${IS_WALLET.heart}" alt="">+${isFmt(bonus)} bonus fans`;
      $('wtWord').textContent = fit.fit >= 1 - 1e-6 ? IsCloset.fitWord(fit.fit) : `${IsCloset.fitWord(fit.fit)} · full match: +${isFmt(full)}`;
      $('wardTheme').classList.toggle('full', fit.fit >= 1 - 1e-6);
    }
  },

  // A category button (a group id) or a slot / tab id: its group and tab, the first tab of a group.
  openCat(id) {
    const g = IS_CLOSET_GROUPS.find((x) => x.id === id) || IS_CLOSET_GROUPS.find((x) => x.tabs.some((t) => t.id === id || t.cat === id));
    if (!g) return;
    const t = g.tabs.find((x) => x.id === id) || g.tabs.find((x) => x.cat === id) || g.tabs[0];
    this.group = g.id;
    this.tab = t.id;
    this.cat = t.cat;
  },
  tabNow() { return IS_CLOSET_GROUPS.find((g) => g.id === this.group).tabs.find((t) => t.id === this.tab); },

  // Buy first if needed; tapping what she wears takes it off (her own part comes back).
  pick(id, el) {
    const d = IsSave.d;
    const def = TL_IDOLS[this.idol];
    const look = d.looks[def.id];
    let next = id;
    const it = id ? IsCloset.byId[id] : null;
    const cat = it ? it.cat : this.cat;   // a set's cards are of every slot
    let done = null;
    if (it) {
      const worn = cat === 'acc' ? look.acc.includes(id) : look[cat] === id;
      if (worn && cat !== 'acc') next = null;
      else if (!worn) {
        const res = IsSave.tryBuy(it);
        if (res === 'locked') { this.locked(it, el); return; }
        if (res === 'shop') return;
        if (res === 'poor') {
          TlAudio.sfxNo();
          const tag = el?.querySelector('.price');
          if (tag) {
            tag.classList.remove('shake');
            void tag.offsetWidth;
            tag.classList.add('shake');
            tag.addEventListener('animationend', () => tag.classList.remove('shake'), { once: true });
          }
          TlUI.flash('wardCoinPill', 'shake');
          IsWallet.poor($('wardCoinPill'), it.price);   // where coins come from
          return;
        }
        if (res === 'bought') { TlAudio.sfxCoin(); TlUI.flash('wardCoinPill', 'bump'); done = IsCloset.completeSets(); }
      }
    }
    IsSave.setLook(def.id, cat, next, it?.spot || this.tabNow().spot || null);
    IsCloset.apply(this.idol);
    TlAudio.sfxWear();
    const idol = TlIdols.list[this.idol];
    const head = [idol.x, Math.max(TlUI.H * 0.2, idol.y - idol.h * 0.9)];
    if (!this.cheer(head)) {
      TlIdols.playOnce(this.idol, IS_WARD_REACT[this.react++ % IS_WARD_REACT.length]);
      TlFx.burst(head[0], head[1] + TlUI.H * 0.12, '#ffe066', 14);
    }
    this.render();
    if (done) this.setDone(done);
  },
  // A piece of a set that is not open yet: the card shakes, and a bubble under the coin pill shows the
  // city to play (its banner) to open it.
  locked(it, el) {
    TlAudio.sfxNo();
    if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    const c = IsCloset.set(it.set);
    const city = IS_CITIES.find((x) => x.id === c.city);
    const pill = $('wardCoinPill');
    pill.querySelector('.walletHint')?.remove();
    const hint = document.createElement('div');
    hint.className = 'walletHint setHint';
    hint.innerHTML = `<img class="setHintCity" src="${IsCloset.setIcon(c)}" alt="">&#127908; ${city.name}!<small>Play a show there to open its set</small>`;
    pill.append(hint);
    setTimeout(() => hint.remove(), IS_WALLET.hintSec * 1000);
  },
  // A set just completed: the girls cheer, and a popup shows the set and what it gave.
  setDone({ set, ids }) {
    TlIdols.list.forEach((x) => TlIdols.playOnce(x.i, IS_WARD_CHEER));
    TlFx.confetti(TlUI.W * 0.05, 0, 50, 0.5);
    TlFx.confetti(TlUI.W * 0.95, 0, 50, 0.5);
    TlAudio.sfxPerfect();
    TlAudio.sfxCheer();
    TlUI.popup(`<div class="setDonePop"><img class="setDonePic" src="${IsCloset.setIcon(set)}" alt=""><span class="setCrown">&#128081;</span></div>
      <div class="title">${IsCloset.setName(set)} SET!</div>
      ${IsRewards.newHtml(ids)}
      <div class="popBtns"><button class="btn" id="setOk">Yay!</button></div>`, { setOk: () => { TlAudio.sfxTap(); TlUI.closePopup(); } });
  },
  // In a comeback: a girl who now has all her theme pieces, or the whole group fitting, is cheered.
  // Returns whether it cheered.
  cheer(head) {
    if (!this.comeback) return false;
    const f = IsCloset.fit(this.comeback);
    const theme = this.theme();
    const full = f.fit >= 1 - 1e-6;
    const mine = f.girls[this.idol].share >= 1;
    let said = false;
    if (full && !this.full) {
      TlIdols.list.forEach((x) => TlIdols.playOnce(x.i, IS_WARD_CHEER));
      TlFx.confetti(TlUI.W * 0.05, 0, 50, 0.5);
      TlFx.confetti(TlUI.W * 0.95, 0, 50, 0.5);
      TlUI.pop(`FULL ${theme.label} VIBE!`, head[0], head[1], theme.color);
      TlAudio.sfxPerfect();
      TlAudio.sfxCheer();
      said = true;
    } else if (mine && !this.done[this.idol]) {
      TlIdols.playOnce(this.idol, IS_WARD_CHEER);
      TlFx.burst(head[0], head[1], theme.color, 26);
      TlUI.pop(`${TL_IDOLS[this.idol].name}: ${theme.label}!`, head[0], head[1], theme.color);
      TlAudio.sfxPerfect();
      said = true;
    }
    this.full = full;
    this.done = f.girls.map((g) => g.share >= 1);
    return said;
  },

  state() {
    const fit = this.comeback ? IsCloset.fit(this.comeback) : null;
    return {
      phase: this.comeback ? 'wardrobe:comeback' : 'wardrobe', idol: TL_IDOLS[this.idol].id, cat: this.cat, coins: IsSave.d.coins,
      owned: IsSave.d.owned.slice(), looks: IsSave.d.looks, frames: IsMain.frames, city: this.comeback,
      fit: fit && { fit: +fit.fit.toFixed(2), need: fit.need, girls: fit.girls.map((g) => +g.have.toFixed(1)) },
    };
  },
};
