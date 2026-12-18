// ui.js — small shared view helpers: the stage size, phases and backgrounds, the HUD, pop words, the hint
// hand, popups and move glyphs. Views only: they never change saved state.

const $ = (id) => document.getElementById(id);

// Each screen's room. Dance Practice uses move-sketch's daylight studio (by path); `pos` is the image's
// object-position (the lounge keeps its floor, the studio its floor on wide screens).
const TL_STUDIO = { src: 'tour-loop/ms/assets/dance_studio_daylight.webp', pos: '50% 100%' };
const TL_BG = {
  // Dance Routine: the image generator's daylight dance studio (tools/make_tour_loop_assets.py)
  hub: { src: 'tour-loop/assets/bg/lounge.webp', pos: `50% ${TL_HUB_ROOM.posY * 100}%` },
  style: { src: 'tour-loop/assets/bg/style.webp', pos: '50% 50%' },
  picker: TL_STUDIO, lesson: TL_STUDIO,
  routine: { src: 'tour-loop/assets/bg/studio1.webp', pos: '50% 100%' },
  // the Live Show: idol-debut's bright stage (its floor mapped by TL_STAGE_ROOM)
  show: { src: 'tour-loop/assets/bg/stage.webp', pos: `50% ${TL_STAGE_ROOM.posY * 100}%` },
};
const tlLast = new WeakMap();
// Writes a style or text only when its value changed (an identical write still repaints).
function tlSet(el, prop, value) {
  let last = tlLast.get(el);
  if (!last) tlLast.set(el, last = {});
  if (last[prop] === value) return;
  last[prop] = value;
  if (prop === 'text') el.textContent = value;
  else el.style[prop] = value;
}

// Small helpers the show's UI and effects (showui.js, showfx.js, from idol-debut) use.
function tlFind(list, id) { return list.find((x) => x.id === id) || list[0]; }
function tlPick(list) { return list[Math.floor(Math.random() * list.length)]; }
// Restarts a CSS animation class.
function tlReplay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// A city banner element (.cityBanner: its img and its chip's text) for concert `c` (TlRules.concert).
function tlBanner(el, c, label) {
  const img = el.firstElementChild;
  if (!img.src.endsWith(c.banner)) img.src = c.banner;
  img.alt = c.city;
  el.querySelector('.chip span').textContent = label;
}

const TlUI = {
  W: 0, H: 0,
  measure() {
    const s = $('stage');
    this.W = s.clientWidth;
    this.H = s.clientHeight;
  },
  cq(v) { return v * this.H / 100; },     // cqh -> px

  // Every room decoded once at boot and kept: a src swap to a room not yet decoded showed a blank or
  // the old room for a frame or two on phones (the scene switch's flicker).
  rooms: [],
  preloadRooms() {
    const srcs = [...new Set(Object.values(TL_BG).map((b) => b.src))];
    this.rooms = srcs.map((src) => Object.assign(new Image(), { src }));
    return Promise.allSettled(this.rooms.map((im) => im.decode()));
  },

  setPhase(p) {
    document.body.dataset.phase = p;
    const bg = TL_BG[p];
    if (bg) {
      const img = $('bg');
      if (!img.src.endsWith(bg.src)) img.src = bg.src;
      img.style.objectPosition = bg.pos;
    }
    this.bgZoom(0, 0, 1);
    this.hand(null);
    if (p !== 'style') TlIdols.list.forEach((d) => TlIdols.tint(d.i, 1));
  },

  // The room as a camera sees it: scaled by `z` around stage point (ox, oy), then moved by (dx, dy) px.
  // Written only when it changes; it has its own layer while a camera moves it (see the page CSS).
  bgZoom(ox, oy, z, dx = 0, dy = 0) {
    const st = $('stage');
    const key = z === 1 && !dx && !dy ? 'none' : `${(ox + st.offsetLeft).toFixed(1)}px ${(oy + st.offsetTop).toFixed(1)}px|translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${z.toFixed(4)})`;
    if (key === this.bgKey) return;
    this.bgKey = key;
    // the room's image, and what hangs on its walls (#bgDeco, a page may have none)
    for (const img of [$('bg'), $('bgDeco')]) {
      if (!img) continue;
      if (key === 'none') { img.style.transform = ''; continue; }
      const [origin, tf] = key.split('|');
      img.style.transformOrigin = origin;
      img.style.transform = tf;
    }
  },

  hud() {
    const d = TlSave.d;
    tlSet($('coinNum'), 'text', String(d.coins));
    tlSet($('lvNum'), 'text', String(d.level));
    tlSet($('xpFill'), 'width', `${d.xp / TL_PROGRESS.xpPerLevel * 100}%`);
  },
  flash(id, cls) {
    const el = $(id);
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  },

  pop(text, x, y, color) {
    const el = document.createElement('div');
    el.className = 'tlPop';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    if (color) el.style.setProperty('--c', color);
    $('pops').appendChild(el);
    setTimeout(() => el.remove(), 950);
  },

  // The hint hand: a tap on (x, y) px in the stage, or hidden with null (TlHand).
  hand(x, y) {
    if (x == null) TlHand.hide();
    else TlHand.tap(x, y);
  },
  handAt(el) {
    const r = el.getBoundingClientRect();
    const s = $('stage').getBoundingClientRect();
    TlHand.tap(r.left - s.left + r.width * 0.5, r.top - s.top + r.height * 0.55);
  },

  // A popup: html for the box, then { id: handler } for its buttons. Closing calls nothing.
  popup(html, handlers) {
    $('popBox').innerHTML = html;
    for (const [id, fn] of Object.entries(handlers || {})) {
      const b = $(id);
      if (b) b.onclick = (e) => { e.stopPropagation(); TlAudio.sfxTap(); fn(); };
    }
    $('popup').classList.add('open');
  },
  closePopup() { $('popup').classList.remove('open'); },
  popupOpen() { return $('popup').classList.contains('open'); },

  stars(n, max = 3) {
    return `<div class="stars">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s"></i>`).join('')}</div>`;
  },
  // A move's tile: its tint behind Mina's outlined silhouette in the move's pose (baked from the rig by
  // tools/make_tour_loop_assets.py; an img: a CSS mask by file path does not load from file://).
  glyph(moveId) {
    return `<i class="gl" style="--t:${TL_MOVES[moveId].tint}"><img src="tour-loop/assets/ui/pose_${moveId}.webp" alt=""></i>`;
  },
};

// The hint hand (piano-vocal's finger, its pivot the fingertip), animated with the Web Animations API:
//   tap:  it glides in on an ease-in-out, presses (shrinks, a ring ripples out from the fingertip),
//         springs back with a little overshoot, lingers, fades; then a pause, and again;
//   drag: it glides to the start, presses and holds, traces the path (a dotted trail appearing behind
//         it), lifts and fades; then a pause, and again.
// A new hint with the same points keeps the running one (callers may ask every frame).
const TL_HAND_TIP = [3.6, 1.2];    // the fingertip in the image, cqh from its top left
const TlHand = {
  key: '', anims: [],

  hide() {
    if (!this.key) return;
    this.key = '';
    for (const a of this.anims) a.cancel();
    this.anims = [];
    $('hand').style.opacity = '0';
    $('handTrail').innerHTML = '';
  },
  start(key) {
    if (key === this.key) return false;
    this.hide();
    this.key = key;
    return true;
  },
  // stage px -> the hand's translate (its fingertip on the point)
  at(x, y, dx = 0, dy = 0) {
    const u = TlUI.H / 100;
    return `${(x - TL_HAND_TIP[0] * u + dx * u).toFixed(1)}px ${(y - TL_HAND_TIP[1] * u + dy * u).toFixed(1)}px`;
  },
  ring(x, y, offset, dur) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    r.setAttribute('cx', x);
    r.setAttribute('cy', y);
    r.setAttribute('r', TlUI.H * 0.045);
    r.setAttribute('class', 'handRing');
    $('handTrail').appendChild(r);
    this.anims.push(r.animate([
      { opacity: 0, scale: 0.3, offset: 0 }, { opacity: 0, scale: 0.3, offset }, { opacity: 0.9, scale: 0.4, offset: offset + 0.01 },
      { opacity: 0, scale: 1.6, offset: Math.min(1, offset + 0.2) }, { opacity: 0, scale: 1.6, offset: 1 },
    ], { duration: dur, iterations: Infinity }));
  },

  tap(x, y) {
    if (!this.start(`tap${Math.round(x)},${Math.round(y)}`)) return;
    const dur = 1900;
    const io = 'cubic-bezier(.45,0,.25,1)';
    this.anims.push($('hand').animate([
      { translate: this.at(x, y, 6, 8), scale: 1, opacity: 0, offset: 0, easing: io },
      { translate: this.at(x, y), scale: 1, opacity: 1, offset: 0.3, easing: 'ease-in' },
      { translate: this.at(x, y), scale: 0.8, opacity: 1, offset: 0.38, easing: 'ease-out' },
      { translate: this.at(x, y), scale: 1.08, opacity: 1, offset: 0.47, easing: 'ease-in-out' },
      { translate: this.at(x, y), scale: 1, opacity: 1, offset: 0.55 },
      { translate: this.at(x, y), scale: 1, opacity: 1, offset: 0.68, easing: 'ease-in' },
      { translate: this.at(x, y, 2, 3), scale: 1, opacity: 0, offset: 0.8 },
      { translate: this.at(x, y, 2, 3), scale: 1, opacity: 0, offset: 1 },
    ], { duration: dur, iterations: Infinity }));
    this.ring(x, y, 0.38, dur);
  },

  // pts: [[x, y], ...] stage px, the path to draw; `key` names it (the same key keeps it running).
  drag(pts, key) {
    key = `drag${key || pts.map(([x, y]) => `${Math.round(x / 4)},${Math.round(y / 4)}`).join(';')}`;
    if (!this.start(key)) return;
    const n = pts.length;
    const dur = 1400 + n * 90;
    const io = 'cubic-bezier(.45,0,.25,1)';
    const [x0, y0] = pts[0];
    const a = 0.22;            // the press, after the glide in
    const b = 0.78;            // the end of the trace
    const frames = [
      { translate: this.at(x0, y0, 6, 8), scale: 1, opacity: 0, offset: 0, easing: io },
      { translate: this.at(x0, y0), scale: 1, opacity: 1, offset: a - 0.07, easing: 'ease-out' },
      { translate: this.at(x0, y0), scale: 0.82, opacity: 1, offset: a },
    ];
    pts.forEach(([x, y], i) => { if (i) frames.push({ translate: this.at(x, y), scale: 0.82, opacity: 1, offset: a + ((b - a) * i) / (n - 1) }); });
    const [xn, yn] = pts[n - 1];
    frames.push({ translate: this.at(xn, yn), scale: 1.06, opacity: 1, offset: b + 0.05, easing: 'ease-in' });
    frames.push({ translate: this.at(xn, yn, 2, 3), scale: 1, opacity: 0, offset: b + 0.14 });
    frames.push({ translate: this.at(xn, yn, 2, 3), scale: 1, opacity: 0, offset: 1 });
    this.anims.push($('hand').animate(frames, { duration: dur, iterations: Infinity }));
    this.ring(x0, y0, a, dur);
    // the dotted trail: each dot shows as the finger passes it, all fade with the lift
    const svg = $('handTrail');
    pts.forEach(([x, y], i) => {
      const d = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      d.setAttribute('cx', x);
      d.setAttribute('cy', y);
      d.setAttribute('r', TlUI.H * 0.007);
      d.setAttribute('class', 'handDot');
      svg.appendChild(d);
      const at = a + ((b - a) * i) / (n - 1);
      this.anims.push(d.animate([
        { opacity: 0, offset: 0 }, { opacity: 0, offset: at }, { opacity: 1, offset: Math.min(b + 0.05, at + 0.02) },
        { opacity: 1, offset: b + 0.06 }, { opacity: 0, offset: b + 0.16 }, { opacity: 0, offset: 1 },
      ], { duration: dur, iterations: Infinity }));
    });
  },
};
