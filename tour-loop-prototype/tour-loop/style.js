// style.js — Style: dress one idol for this concert, Hair / Make-up / Outfit, in the outfit room. As in the
// Unity Style scene the item cards are just their art, with a coin price only while the item is not yet
// the group's; the one she wears has the selected frame, and items in the city's theme a star in the
// theme's colour. Any pick (an item, or her own look back) marks that category styled (Unity
// StyleController.MarkStyled); an item is bought on its first tap (Unity WardrobeShop.TryBuy); without
// enough coins its price shakes and the coin counter flashes.
// All three idols are on stage as a carousel: the one being styled in front, centred, full brightness;
// the other two a step behind her, smaller, left and right, dimmed. Picking another (her chip, or tapping
// her) rotates the lineup: everyone eases to their new place, the new one comes forward and lights up.
// A swipe on the stage (not the item panel) turns the lineup with the finger and, let go far or fast
// enough, settles on the next idol that way; a short swipe springs back. Each idol's place is one number
// round the carousel (r: 0 in front, ±1 a side, ±1.5 behind in the middle), so a turn never crosses the
// front idol.
// The camera closes on the front idol's face for hair and make-up and pulls back to her whole body for
// outfits, moving the idols and the room together. Becoming stage ready is celebrated (celebrate()).

const TL_STYLE_CATS = [
  { id: 'hair', name: 'HAIR', title: 'Hairstyles' },
  { id: 'makeup', name: 'MAKEUP', title: 'Make-up' },
  { id: 'outfit', name: 'OUTFIT', title: 'Outfits' },
];
// The whole-body layout (cqh): feet and height; each view zooms by `z` onto her face (`face`: share of
// her height up from the feet) and shows that point at `y` cqh.
const TL_STYLE_BODY = { feet: 97, h: 90 };
const TL_STYLE_VIEW = { hair: { z: 2.1, y: 40 }, makeup: { z: 2.6, y: 42 }, outfit: { z: 1, y: null } };
const TL_STYLE_FACE = 0.86;
const TL_STYLE_REACT = ['kpop pose one shots/01 pose 2', 'kpop pose one shots/02 pose 4', 'kpop pose one shots/03 pose 1', 'kpop pose one shots/04 pose 3'];
// spotlight-mix's baked faces (Mina pink, Luna purple, Sora blue), by path.
const TL_FACES = { luna: 'spotlight-mix/assets/faces/purple.png', mina: 'spotlight-mix/assets/faces/pink.png', sora: 'spotlight-mix/assets/faces/blue.png' };

// Carousel places (cqh across from the front idol, cqh her feet are higher, her size, brightness);
// `ease`: per second, how fast an idol moves to a new place (about 0.4 s).
const TL_STYLE_SLOTS = { front: { dx: 0, up: 0, s: 1, lit: 1 }, side: { dx: 25, up: 7, s: 0.8, lit: 0.45 }, back: { dx: 0, up: 11, s: 0.66, lit: 0.3 }, ease: 9, closeIn: 0.22 };
// The swipe: px (cqh) before a press becomes a swipe; the share of a step, or the speed (steps per
// second) past which letting go turns to the next idol.
const TL_STYLE_SWIPE = { start: 1.6, commit: 0.3, flick: 1.6 };
const TL_STYLE_CHEER = 'kpop pose one shots/04 pose 1';
const TL_READY_SEC = 1.6;   // the stage-ready celebration

const TlStyle = {
  idol: 0, cat: 'hair', cam: null, react: 0,
  at: [],           // per idol, where she is shown now in the carousel: { dx, up, s, lit }
  r: [],            // per idol, her place round the carousel (eased toward slotOf, or set by a swipe)
  swipe: null,      // a press on the stage: { x0, y0, x, t, p, v, moved }
  readyNew: -1,     // the idol whose ready star just appeared (its chip pops)
  party: null,      // the running celebration: { anims, els, until }

  enter(i, cat) {
    this.idol = i;
    if (cat) this.cat = cat;
    TlUI.setPhase('style');
    TlAudio.play(TL_HUB_MUSIC);
    TlIdols.setRendering(true);
    TL_IDOLS.forEach((def, k) => {
      TlIdols.applyLook(k, TlSave.d.looks[def.id]);
      TlIdols.idle(k);
    });
    this.r = TL_IDOLS.map((_, k) => this.slotOf(k));
    this.at = this.r.map((r) => this.slotAt(r));
    this.swipe = null;
    this.cam = null;
    this.render();
  },

  // Her place round the carousel: 0 in front if she is being styled, 1 behind on the right (the next in
  // the lineup), -1 on the left.
  slotOf(k) {
    const rel = (k - this.idol + 3) % 3;
    return rel === 2 ? -1 : rel;
  },
  // The look of a place round the carousel: front to a side over |r| 0..1, then on behind to the middle
  // at 1.5 (where the left and right ends meet).
  slotAt(r) {
    const S = TL_STYLE_SLOTS;
    const q = ((((r + 1.5) % 3) + 3) % 3) - 1.5;
    const a = Math.abs(q);
    const [from, to, t] = a <= 1 ? [S.front, S.side, a] : [S.side, S.back, (a - 1) / 0.5];
    const o = {};
    for (const key of ['dx', 'up', 's', 'lit']) o[key] = from[key] + (to[key] - from[key]) * t;
    o.dx *= Math.sign(q) || 1;
    return o;
  },

  // Where the camera wants to be: zoom z, and the screen point her face (in the whole-body layout) goes to.
  target() {
    const u = TlUI.H / 100;
    const v = TL_STYLE_VIEW[this.cat];
    const x = (22 * u + (TlUI.W - 62 * u)) / 2;   // between the category buttons and the panel
    const fy = (TL_STYLE_BODY.feet - TL_STYLE_BODY.h * TL_STYLE_FACE) * u;
    return { z: v.z, x, fy, ty: v.y == null ? fy : v.y * u };
  },

  // Another idol (her chip, or a tap on her): the lineup rotates to bring her forward.
  switchTo(i) {
    if (i === this.idol) return;
    this.skipParty();
    this.idol = i;
    TlAudio.sfxWhoosh();
    TlIdols.playOnce(i, TL_STYLE_REACT[this.react++ % TL_STYLE_REACT.length]);
    this.render();
  },
  // A tap on the stage: on an idol behind, she comes forward; during a celebration, it ends it.
  tap(x, y) {
    if (this.party) { this.skipParty(); return; }
    const order = [...TlIdols.list].sort((a, b) => b.y - a.y);   // the nearest first
    const d = order.find((o) => TlIdols.hit(o.i, x, y));
    if (d && d.i !== this.idol) { TlAudio.sfxTap(); this.switchTo(d.i); }
  },

  // The stage's pointer (main.js, stage px): a press that moves sideways is a swipe turning the lineup;
  // one that does not is a tap, on release.
  down(x, y) {
    this.swipe = { x0: x, y0: y, x, t: performance.now(), p: 0, v: 0, moved: false };
  },
  move(x, y) {
    const W = this.swipe;
    if (!W) return;
    const u = TlUI.H / 100;
    if (!W.moved) {
      if (Math.abs(x - W.x0) < TL_STYLE_SWIPE.start * u || Math.abs(x - W.x0) < Math.abs(y - W.y0)) return;
      W.moved = true;
      this.skipParty();
    }
    // one step of the turn: the distance between the front idol and a side one, on screen now
    const z = this.cam ? this.cam.z : 1;
    const step = TL_STYLE_SLOTS.side.dx * u * z * (1 - (z - 1) * TL_STYLE_SLOTS.closeIn);
    const now = performance.now();
    const p = Math.max(-1, Math.min(1, -(x - W.x0) / step));
    const dt = Math.max(0.001, (now - W.t) / 1000);
    W.v = W.v * 0.5 + ((p - W.p) / dt) * 0.5;   // steps per second, smoothed
    W.p = p;
    W.t = now;
    TL_IDOLS.forEach((_, k) => { this.r[k] = this.slotOf(k) - p; });
  },
  up(x, y) {
    const W = this.swipe;
    this.swipe = null;
    if (!W) return;
    if (!W.moved) { this.tap(x, y); return; }
    const S = TL_STYLE_SWIPE;
    // a slow swipe settles where it is let go; a flick goes its way
    const dir = Math.abs(W.v) > S.flick ? Math.sign(W.v) : Math.abs(W.p) > S.commit ? Math.sign(W.p) : 0;
    if (dir) { TlAudio.sfxTap(); this.switchTo((this.idol + dir + 3) % 3); }
  },

  tick(dt) {
    const t = this.target();
    if (!this.cam) this.cam = { ...t };
    const k = 1 - Math.exp(-dt * 6);
    this.cam.z += (t.z - this.cam.z) * k;
    this.cam.ty += (t.ty - this.cam.ty) * k;
    this.cam.x = t.x;
    this.cam.fy = t.fy;
    const u = TlUI.H / 100;
    const { z, x, fy, ty } = this.cam;
    // each idol eases to her carousel place; the whole stage goes through the camera (zoom z on the
    // front idol's face)
    const e = 1 - Math.exp(-dt * TL_STYLE_SLOTS.ease);
    TL_IDOLS.forEach((_, k) => {
      // ease round the carousel to her place (the nearest way round), unless a finger is turning it
      if (!this.swipe?.moved) {
        let T = this.slotOf(k);
        while (T - this.r[k] > 1.5) T -= 3;
        while (this.r[k] - T > 1.5) T += 3;
        this.r[k] += (T - this.r[k]) * e;
        if (Math.abs(this.r[k]) > 3) this.r[k] -= 3 * Math.sign(this.r[k]);
      }
      const A = this.at[k] = this.slotAt(this.r[k]);
      // close up (hair, make-up) the two behind stand in closer, partly behind her (the zoom alone would
      // carry them out to the frame's edges)
      const bx = x + A.dx * u * (1 - (z - 1) * TL_STYLE_SLOTS.closeIn);
      const bfeet = (TL_STYLE_BODY.feet - A.up) * u;
      TlIdols.place(k, x + (bx - x) * z, ty + (bfeet - fy) * z, TL_STYLE_BODY.h * A.s * u * z);
      TlIdols.tint(k, A.lit);
    });
    TlIdols.sortDepth();
    TlUI.bgZoom(x, fy, z, 0, ty - fy);
    if (this.party && performance.now() > this.party.until) this.skipParty();
  },

  render() {
    const d = TlSave.d;
    const r = TlRules.readiness(d);
    const c = TlRules.concert(d);
    const s = r.idols[this.idol];
    TlUI.hud();
    $('styleIdols').innerHTML = TL_IDOLS.map((x, i) =>
      `<button class="styleIdol ${i === this.idol ? 'on' : ''}" style="--c:${x.color}" data-i="${i}"><img src="${TL_FACES[x.id]}" alt="">${x.name}${r.idols[i].ready ? `<i class="readyStar${i === this.readyNew ? ' new' : ''}"></i>` : ''}</button>`).join('');
    this.readyNew = -1;
    for (const b of $('styleIdols').children) b.onclick = () => { TlAudio.sfxTap(); this.switchTo(+b.dataset.i); };
    $('styleCats').innerHTML = TL_STYLE_CATS.map((k) =>
      `<button class="styleCat ${k.id === this.cat ? 'on' : ''} ${s[k.id] ? 'done' : ''}" data-c="${k.id}"><img src="tour-loop/assets/ui/${k.id}.webp" alt="">${k.name}</button>`).join('');
    for (const b of $('styleCats').children) b.onclick = () => { TlAudio.sfxTap(); this.cat = b.dataset.c; this.render(); };
    // the next concert, briefly: the city's banner and name, and the theme to wear
    $('styleConcert').innerHTML = `<div class="cityBanner"><img alt=""><span class="chip"><img src="tour-loop/assets/ui/pin.webp" alt=""><span></span></span></div>
      <span class="stWear">Wear <span class="stTheme" style="background-color:${c.theme.color}"></span><b style="color:${c.theme.color}">${c.theme.label}</b></span>`;
    tlBanner($('styleConcert').firstElementChild, c, c.city);
    $('styleTitle').textContent = TL_STYLE_CATS.find((k) => k.id === this.cat).title;
    const worn = d.looks[TL_IDOLS[this.idol].id][this.cat];
    // the first card is her own hair / make-up / outfit (baked from the rig: tools/tour_loop_bake.js)
    const cards = [`<button class="item orig ${worn ? '' : 'worn'}" data-id=""><img src="${TL_LOOKS.own[TL_IDOLS[this.idol].id][this.cat]}" alt="her own"></button>`];
    for (const it of TL_LOOKS[this.cat]) {
      const tag = TlRules.itemMatches(it, c.theme) ? `<span class="theme" style="background-color:${c.theme.color}"></span>` : '';
      const owned = TlSave.owns(it);
      const price = owned ? '' : `<span class="price"><i></i>${it.price}</span>`;
      cards.push(`<button class="item ${worn === it.id ? 'worn' : ''}" data-id="${it.id}"><img src="${it.icon}" alt="">${tag}${price}</button>`);
    }
    $('styleGrid').innerHTML = cards.join('');
    for (const b of $('styleGrid').children) b.onclick = () => this.pick(b.dataset.id || null, b);
  },

  // Unity ToggleItem: buy first if needed; tapping what she wears takes it off (her own part comes back).
  pick(id, el) {
    const d = TlSave.d;
    const def = TL_IDOLS[this.idol];
    const before = TlRules.readiness(d).idols[this.idol];
    let next = id;
    if (id) {
      const it = TlRules.item(this.cat, id);
      if (d.looks[def.id][this.cat] === id) {
        next = null;
      } else {
        const res = TlSave.tryBuy(it);
        if (res === 'poor') {
          TlAudio.sfxNo();
          const tag = el?.querySelector('.price');
          if (tag) {
            // the red shake lives in the keyframes only, and the class goes once it has played, so the
            // price chip is back in its own colours after it
            tag.classList.remove('shake');
            void tag.offsetWidth;
            tag.classList.add('shake');
            tag.addEventListener('animationend', () => tag.classList.remove('shake'), { once: true });
          }
          TlUI.flash('coinPill', 'shake');
          return;
        }
        if (res === 'bought') {
          TlAudio.sfxCoin();
          TlUI.flash('coinPill', 'bump');
        }
      }
    }
    TlSave.setLook(def.id, this.cat, next);
    TlIdols.applyLook(this.idol, d.looks[def.id]);
    TlAudio.sfxWear();
    const after = TlRules.readiness(d).idols[this.idol];
    const idol = TlIdols.list[this.idol];
    const head = [idol.x, Math.max(TlUI.H * 0.18, idol.y - idol.h * 0.97)];
    if (after.ready && !before.ready) {
      this.celebrate();
    } else {
      TlIdols.playOnce(this.idol, TL_STYLE_REACT[this.react++ % TL_STYLE_REACT.length]);
      TlFx.burst(head[0], head[1] + TlUI.H * 0.12, '#ffe066', 14);
    }
    this.render();
  },

  // She is stage ready (about 1.6 s; a tap anywhere ends it): a white flash and a glow ring expanding from
  // her, her three category icons flying from their buttons into a big
  // star that stamps over her head with an overshoot, stars and sparkles rising round her and confetti
  // streaming from both top corners, her cheer pose, a cheer. All short-lived elements on small layers
  // (#readyFx), removed when it ends.
  celebrate() {
    this.skipParty();
    const idol = TlIdols.list[this.idol];
    const theme = TlRules.concert(TlSave.d).theme;
    const u = TlUI.H / 100;
    const cx = idol.x;
    const head = Math.max(16 * u, idol.y - idol.h * 0.98);
    const mid = Math.min(TlUI.H * 0.6, idol.y - idol.h * 0.5);
    const box = $('readyFx');
    const anims = [];
    const add = (cls, css) => {
      const el = document.createElement('div');
      el.className = cls;
      Object.assign(el.style, css);
      box.appendChild(el);
      return el;
    };
    const ring = add('rfRing', { left: `${cx}px`, top: `${mid}px`, borderColor: theme.color });
    anims.push(ring.animate([{ scale: 0.2, opacity: 1 }, { scale: 3.2, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' }));
    const flash = add('rfFlash', { left: `${cx}px`, top: `${mid}px` });
    anims.push(flash.animate([{ scale: 0.4, opacity: 0.9 }, { scale: 2.4, opacity: 0 }], { duration: 450, easing: 'ease-out' }));
    // the three category icons fly from their buttons into the star
    const st = $('stage').getBoundingClientRect();
    [...$('styleCats').children].forEach((b, n) => {
      const r = b.querySelector('img').getBoundingClientRect();
      const ic = add('rfIcon', { left: `${r.left - st.left + r.width / 2}px`, top: `${r.top - st.top + r.height / 2}px`, backgroundImage: `url('tour-loop/assets/ui/${b.dataset.c}.webp')` });
      const dx = cx - (r.left - st.left + r.width / 2);
      const dy = head - (r.top - st.top + r.height / 2);
      anims.push(ic.animate([
        { translate: '0 0', scale: 1, opacity: 1 },
        { translate: `${dx * 0.5}px ${dy * 0.5 - 12 * u}px`, scale: 1.2, opacity: 1, offset: 0.5 },
        { translate: `${dx}px ${dy}px`, scale: 0.3, opacity: 0 },
      ], { duration: 520, delay: 120 + n * 70, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }));
    });
    const star = add('rfStar', { left: `${cx}px`, top: `${head}px` });
    anims.push(star.animate([
      { scale: 0, rotate: '-50deg', opacity: 0, offset: 0 }, { scale: 0, rotate: '-50deg', opacity: 0, offset: 0.36 },
      { scale: 1.35, rotate: '8deg', opacity: 1, offset: 0.5 }, { scale: 0.92, rotate: '-3deg', opacity: 1, offset: 0.58 },
      { scale: 1, rotate: '0deg', opacity: 1, offset: 0.66 }, { scale: 1, opacity: 1, offset: 0.86 }, { scale: 1.15, opacity: 0, offset: 1 },
    ], { duration: TL_READY_SEC * 1000, fill: 'both' }));
    TlFx.rise(cx, Math.min(TlUI.H, idol.y), Math.min(idol.h * 0.42, 40 * u), Math.min(idol.h, 90 * u), [theme.color, '#ffe066', '#ffffff', TL_IDOLS[this.idol].color], 56);
    TlFx.confetti(TlUI.W * 0.05, 0, 40, 0.5);
    TlFx.confetti(TlUI.W * 0.95, 0, 40, 0.5);
    setTimeout(() => { if (this.party?.anims === anims) TlFx.burst(cx, head, '#ffe066', 24); }, 0.55 * TL_READY_SEC * 1000);
    TlIdols.playOnce(this.idol, TL_STYLE_CHEER);
    this.readyNew = this.idol;
    TlAudio.sfxPerfect();
    TlAudio.sfxCheer();
    this.party = { anims, until: performance.now() + TL_READY_SEC * 1000 + 50 };
  },
  // Ends a celebration at once (its time is up, a tap, or leaving the screen).
  skipParty() {
    if (!this.party) return;
    for (const a of this.party.anims) a.cancel();
    this.party = null;
    $('readyFx').innerHTML = '';
  },
};

$('styleHome').onclick = () => { TlAudio.sfxBack(); TlStyle.skipParty(); TlHub.enter(); };
