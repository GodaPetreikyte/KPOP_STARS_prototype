// gifts.js — fan gifts: mascots won from capsules the fans send after a show (the design hub's Fan gifts
// topic; the capsule and its reveal follow the Unity game's FanGiftRevealView).
//   IdbGifts    the rules: which mascots are owned (IDB_MASCOT_START_OWNED at first), capsules awarded
//               after a show (none once every mascot is owned), and what a capsule holds when opened
//               (a mascot not owned yet, at random). All saved through IdbSave.
//   IdbCaps     the capsule: the Unity capsule Spine rig (assets/capsule-bundle.js) in the one skin the
//               game uses, Money, on an overlay of its own above the dim and rays (#capLayer); Idle,
//               Tap (a wiggle) and Open (its SFX_CapsuleOpen event is when the gift comes out, carried
//               by the rig's `item` bone).
//   the popup   home's Fan Gifts button opens it: the sealed capsules ("From your fans"), tap to select
//               one or more, OPEN; under them the collection, owned mascots first in colour (NEW on
//               fresh ones), the rest as silhouettes with a "?".
//   IdbUnbox    the opening, a light livestream (a LIVE tag, chat hearts): the three idols close
//               together on the left, the capsules on the right. A tap squashes a capsule and plays its
//               Open clip; on the open event the plushie pops out on the item bone with a poof and stars,
//               then glides up and floats, with its name and NEW; the idols cheer. Done goes home.

const IdbGifts = {
  owned() { return IdbSave.data.owned || IDB_MASCOT_START_OWNED; },
  isOwned(kind) { return this.owned().includes(kind); },
  hasExtra(id) { return !IDB_EXTRAS_LOCKED.includes(id) || (IdbSave.data.extras || []).includes(id); },
  // What capsules can still hold: mascots and styling extras not owned yet ({ type, id }).
  left() {
    return [...IDB_MASCOTS.filter((m) => !this.isOwned(m.id)).map((m) => ({ type: 'mascot', id: m.id })),
      ...IDB_EXTRAS_LOCKED.filter((id) => !this.hasExtra(id)).map((id) => ({ type: 'extra', id }))];
  },

  // A show ended: the fans' capsules for it (fewer if few mascots are left to win). Saved at once.
  award() {
    const d = IdbSave.data;
    const want = d.shows === 0 ? IDB_GIFTS_FIRST_SHOW : IDB_GIFTS_PER_SHOW;
    const room = Math.max(0, this.left().length - d.capsules.length);
    const n = Math.min(want, room);
    IdbSave.set({ shows: d.shows + 1, capsules: [...d.capsules, ...Array(n).fill(IDB_CAPSULE_SKIN)] });
    return n;
  },

  // Opens one sealed capsule: something not owned yet, at random. A mascot is owned, NEW, and the
  // mascot maker's hint is on; an extra is unlocked, NEW on Restyle's Extras tab until seen.
  open() {
    const d = IdbSave.data;
    const left = this.left();
    if (!left.length) return null;
    const item = idbPick(left);
    if (item.type === 'mascot') IdbSave.set({ capsules: d.capsules.slice(1), owned: [...this.owned(), item.id], newMascots: [...(d.newMascots || []), item.id], mascotHint: true });
    else IdbSave.set({ capsules: d.capsules.slice(1), extras: [...(d.extras || []), item.id], newExtras: [...(d.newExtras || []), item.id] });
    return item;
  },

  seenExtras() {
    if ((IdbSave.data.newExtras || []).length) IdbSave.set({ newExtras: [] });
  },

  seen(kind) {
    const n = IdbSave.data.newMascots || [];
    if (n.includes(kind)) IdbSave.set({ newMascots: n.filter((k) => k !== kind) });
  },
};

// ---- the capsule rig
const IDB_CAP_BOUNDS = { x: -730, y: -190, w: 1460, h: 1720 };   // covers every clip, the glow included
const IDB_CAP_CENTRE_Y = 400;    // rig units: the capsule's middle, what `place` centres
const IdbCaps = {
  layer: null,

  init(layer) { this.layer = layer; },

  // A capsule on the cap overlay, playing Idle. onEvent(name) for its clip events.
  make() {
    const b = IDB_CAP_BOUNDS;
    const slot = document.createElement('div');
    slot.className = 'capSlot';
    this.layer.appendChild(slot);
    const el = document.createElement('spine-skeleton');
    el.rawData = SPINE_CAPSULE_RAW;
    el.setAttribute('overlay-id', 'cap');
    el.setAttribute('skeleton', 'capsule.skel');
    el.setAttribute('atlas', 'capsule.atlas');
    el.setAttribute('skin', IDB_CAPSULE_SKIN);
    el.setAttribute('animation', 'Idle');
    el.setAttribute('fit', 'contain');
    for (const [k, v] of Object.entries({ x: b.x, y: b.y, width: b.w, height: b.h })) el.setAttribute(`bounds-${k}`, String(v));
    slot.appendChild(el);
    const c = { slot, el, wc: null, k: 1, cx: 0, cy: 0, onEvent: null, placed: '' };
    c.ready = el.whenReady.then((wc) => {
      c.wc = wc;
      wc.state.data.defaultMix = 0.15;
      wc.state.addListener({ event: (entry, ev) => c.onEvent?.(ev.data.name) });
      return c;
    });
    return c;
  },

  // Centres the capsule on (cx, cy) stage px, `size` px for 1000 rig units (about its width).
  place(c, cx, cy, size) {
    const b = IDB_CAP_BOUNDS;
    const k = size / 1000;
    c.k = k; c.cx = cx; c.cy = cy;
    const key = `${cx.toFixed(1)},${cy.toFixed(1)},${k.toFixed(4)}`;
    if (key === c.placed) return;
    c.placed = key;
    Object.assign(c.slot.style, {
      left: `${cx + b.x * k}px`, top: `${cy - (b.y + b.h - IDB_CAP_CENTRE_Y) * k}px`, width: `${b.w * k}px`, height: `${b.h * k}px`,
    });
  },

  play(c, name, loop, then) {
    if (!c.wc) return;
    const e = c.wc.state.setAnimation(0, name, !!loop);
    e.mixDuration = 0;
    if (then) c.wc.state.addAnimation(0, then, true, 0);
  },

  // The rig's `item` bone (where the gift rides) on the stage, px.
  item(c) {
    const bone = c.wc?.skeleton.findBone('item');
    if (!bone) return [c.cx, c.cy];
    const p = bone.appliedPose;
    return [c.cx + p.worldX * c.k, c.cy - (p.worldY - IDB_CAP_CENTRE_Y) * c.k];
  },

  remove(c) { c.slot.remove(); },
  clear() { this.layer.querySelectorAll('.capSlot').forEach((s) => s.remove()); },
};

// ---- home's Fan Gifts popup
const IdbGiftPanel = {
  el: {},
  sel: new Set(),

  init() {
    for (const id of ['giftPanel', 'gpCaps', 'gpGrid', 'gpCount', 'gpOpen', 'gpHint']) this.el[id] = document.getElementById(id);
    idbButton(document.getElementById('gpClose'), () => this.close());
    idbButton(this.el.gpOpen, () => this.openSelected());
    this.el.gpCaps.addEventListener('pointerdown', (e) => {
      const c = e.target.closest('[data-i]');
      if (!c) return;
      e.stopPropagation();
      const i = Number(c.dataset.i);
      if (this.sel.has(i)) this.sel.delete(i); else this.sel.add(i);
      IdbSound.pick();
      this.render();
    });
  },

  open() {
    this.sel = new Set(IdbSave.data.capsules.map((_, i) => i));   // all picked to start: one tap opens them
    this.render();
    this.el.giftPanel.classList.add('show');
  },
  close() { this.el.giftPanel.classList.remove('show'); },

  render() {
    const d = IdbSave.data;
    const caps = d.capsules;
    this.el.gpCaps.innerHTML = caps.length
      ? caps.map((_, i) => `<button class="gpCap${this.sel.has(i) ? ' on' : ''}" data-i="${i}"><img src="idol-debut/assets/ui/capsule.webp" alt=""></button>`).join('')
      : '<p class="gpEmpty">Play a show to get fan gifts!</p>';
    const n = this.sel.size;
    this.el.gpOpen.classList.toggle('off', !n);
    this.el.gpOpen.classList.toggle('ready', !!n);
    this.el.gpOpen.lastChild.textContent = n > 1 ? `OPEN ${n}` : 'OPEN';
    this.el.gpHint.textContent = caps.length ? 'Tap gifts to choose, then OPEN' : '';
    // the collection: the mascots, then the styling extras capsules hold; won ones first in each
    const owned = IdbGifts.owned();
    const items = [...IDB_MASCOTS.map((m) => ({ own: owned.includes(m.id), fresh: (d.newMascots || []).includes(m.id), img: `idol-debut/assets/mascots/${m.id}.webp`, extra: false })),
      ...IDB_EXTRAS_LOCKED.map((id) => ({ own: IdbGifts.hasExtra(id), fresh: (d.newExtras || []).includes(id), img: IDB_LOOKS.extras.find((x) => x.id === id).thumb, extra: true }))];
    this.el.gpCount.textContent = `${items.filter((x) => x.own).length} / ${items.length}`;
    const order = [...items.filter((x) => x.own), ...items.filter((x) => !x.own)];
    this.el.gpGrid.innerHTML = order.map((x) => `<div class="gpCell${x.own ? '' : ' locked'}${x.extra ? ' extra' : ''}"><img src="${x.img}" alt="">${x.own ? '' : '<b>?</b>'}${x.fresh ? '<em>NEW</em>' : ''}</div>`).join('');
  },

  openSelected() {
    if (!this.sel.size) return;
    IdbSound.next();
    const n = this.sel.size;
    this.close();
    idbGo('unbox', { n });
  },
};

// ---- the unboxing livestream (a screen of its own)
const IDB_UNBOX_FLOAT_SEC = 0.9;   // the plushie's glide up from the open bowl, then it floats
const IDB_UNBOX_HINT_SEC = 4;      // idle this long with capsules left and the hand shows the next one again
const IDB_UNBOX_SPARKLE_SEC = 2.6; // sparkles linger round a new plushie this long
const IDB_UNBOX_SQUASH_SEC = 0.14; // a tapped capsule squashes this long before its Open clip (Unity's tapSquash)
const IDB_UNBOX_OUT_SEC = 1.4;     // after the gift comes out: the next capsule may be opened, or Done
// The livestream's camera. It starts from Home exactly as Home was: the idols glide from their Home
// spots to stand together a little left of centre while the camera pushes in on their upper bodies
// (the room and the idols through one scale about that point, IDB_UNBOX_ZOOM) and the room fades to
// its dimmed bake (bg/lounge_dim.webp, a crossfade of the two room images, no layer over the screen);
// it stays so after the last capsule until Done. Done brings the bright room straight back
// (IDB_UNBOX_UNDIM_SEC), then the camera runs out and the idols home, and Home slides its HUD in.
const IDB_UNBOX_ZOOM = 1.45;
const IDB_UNBOX_MOVE_SEC = 0.9;        // the push-in (and the way back)
const IDB_UNBOX_UNDIM_SEC = 0.3;       // Done: the dimmed room fades back to the bright one this fast
const IDB_UNBOX_GROUP_X = 0.3;         // the group's middle, a share of the stage's width (at least 32u)
const IDB_UNBOX_FOCUS_Y = 40;          // u: the camera's point, at the idols' chests
const IDB_UNBOX_SPREAD = 13;           // u: the members either side of the leader, before the zoom
const IdbUnbox = {
  el: {},
  caps: [],                   // { cap (IdbCaps), kind, phase: 'sealed' | 'opening' | 'out', gift (img), name }
  chatAt: 0,

  init() {
    for (const id of ['ubCaps', 'ubChat', 'ubDone', 'ubTip', 'ubGifts', 'ubHint']) this.el[id] = document.getElementById(id);
    this.el.ubCaps.addEventListener('pointerdown', (e) => {
      const c = e.target.closest('.ubHit');
      if (!c) return;
      e.stopPropagation();
      this.openCap(Number(c.dataset.i));
    });
    // Done: the camera runs back to Home first (frame), then Home
    idbButton(this.el.ubDone, () => {
      if (this.closing) return;
      this.closing = true;
      this.el.ubDone.classList.remove('show');
      // a last twinkle on each gift, then it swells a little and shrinks away (CSS .claimed, 0.35 s)
      const st = IDB_EL.stage.getBoundingClientRect();
      for (const g of this.el.ubGifts.children) {
        const r = g.getBoundingClientRect();
        MsFx.burst(r.left + r.width / 2 - st.left, r.top + r.height / 2 - st.top, { n: 10, kind: 'star', speed: [0.08, 0.25], colors: ['#fff', '#ffd84f', '#ff8fd0'] });
        g.classList.add('claimed');
      }
    });
  },

  enter({ n }) {
    const count = Math.max(1, Math.min(n || IdbSave.data.capsules.length, IdbSave.data.capsules.length || 1));
    this.caps = Array.from({ length: count }, () => ({ cap: IdbCaps.make(), kind: null, phase: 'sealed' }));
    this.el.ubCaps.innerHTML = this.caps.map((_, i) => `<div class="ubHit" data-i="${i}"></div>`).join('');
    this.el.ubGifts.innerHTML = '';
    this.el.ubChat.innerHTML = '';
    this.el.ubDone.classList.remove('show');
    this.el.ubTip.textContent = 'Tap a gift to open it!';
    this.ids = ['me', ...IdbSave.data.members];
    IdbCast.show(this.ids);
    for (const id of this.ids) { IdbCast.dressFor(id); IdbCast.idle(id); }
    IdbCast.toFront('me');
    IdbSound.music('main');
    this.chatAt = 1;
    this.placed = '';
    this.hitKey = '';
    this.idle = 0;
    this.tapped = false;
    // where everyone stood on Home (the cast's last placement), the way back too
    this.home = {};
    for (const id of this.ids) {
      const p = (IdbCast.get(id).placed || '').split(',').map(Number);
      if (p.length === 3 && p.every(Number.isFinite)) this.home[id] = { x: p[0], y: p[1], h: p[2] };
    }
    this.move = 0;
    this.dim = 0;
    this.closing = false;
    this.roomCam(1, 0);
  },

  // The room's camera: a scale about the focus point (stage px) on both lounge images, the dimmed one
  // faded in by `dim`.
  roomCam(z, dim, fx = 0, fy = 0) {
    const t = z === 1 ? '' : `scale(${z.toFixed(4)})`;
    const o = `${(fx + IDB_EL.stage.offsetLeft).toFixed(1)}px ${(fy + IDB_EL.stage.offsetTop).toFixed(1)}px`;
    for (const id of ['bgLounge', 'bgLoungeDim']) {
      const el = document.getElementById(id);
      if (el.style.transform !== t) { el.style.transformOrigin = o; el.style.transform = t; }
    }
    const dimEl = document.getElementById('bgLoungeDim');
    const op = dim.toFixed(2);
    if (dimEl.style.opacity !== op) dimEl.style.opacity = op;
  },

  leave() {
    this.roomCam(1, 0);
    IdbCaps.clear();
    this.caps = [];
    this.el.ubGifts.innerHTML = '';
    this.el.ubHint.classList.remove('show');
  },

  // A tap: a squash, the rig's Open clip; its open event lets the plushie out (on the item bone).
  openCap(i) {
    const c = this.caps[i];
    if (!c || c.phase !== 'sealed' || !c.cap.wc) return;
    c.phase = 'opening';
    c.t = 0;
    this.idle = 0;
    this.tapped = true;
    this.el.ubHint.classList.remove('show');
    IdbSound.tap();
    for (const id of this.ids) IdbCast.cheer(id, 'kpop pose one shots/03 pose 1');
    this.chat(idbPick(['Open it!!', 'What is it?!', 'Ooooh']));
    c.cap.onEvent = (name) => { if (name === 'SFX_CapsuleOpen') this.reveal(c); };
    c.played = false;   // frame() plays the Open clip after the squash
  },

  reveal(c) {
    if (c.kind) return;
    const item = IdbGifts.open() || { type: 'mascot', id: IDB_MASCOTS[0].id };
    c.kind = item.id;
    c.out = 0;
    const g = document.createElement('div');
    g.className = `ubGift${item.type === 'extra' ? ' extra' : ''}`;
    // a mascot's art, or the styling extra's card picture; the float moves .bob (a bob and a slight tilt
    // round its centre) and .breath (a squash and stretch from its base) so it never swings from an edge
    const img = item.type === 'extra' ? IDB_LOOKS.extras.find((x) => x.id === item.id).thumb : `idol-debut/assets/mascots/${item.id}.webp`;
    const name = item.type === 'extra' ? IDB_EXTRA_NAMES[item.id] : IDB_MASCOT_NAMES_SHORT[item.id];
    g.innerHTML = `<div class="bob"><div class="breath"><img src="${img}" alt=""></div></div><i class="ubName">${name || ''}<em>NEW</em></i>`;
    this.el.ubGifts.appendChild(g);
    c.gift = g;
    c.cols = (item.type === 'mascot' && IDB_MASCOT_COLS[item.id]) || IDB_EXTRA_COLS;
    c.spark = IDB_UNBOX_SPARKLE_SEC;
    const [x, y] = IdbCaps.item(c.cap);
    this.burstAt(x, y, c.cols);
    IdbSound.pass();
    IdbSound.cheer(1.6);
    for (const id of this.ids) IdbCast.cheer(id);
    this.chat(idbPick(IDB_UNBOX_CHAT));
    this.chat(idbPick(IDB_UNBOX_CHAT));
  },

  // IDB_UNBOX_OUT_SEC after its gift came out (frame): this capsule is done; Done once all are.
  outDone(c) {
    c.phase = 'out';
    if (this.caps.every((x2) => x2.phase === 'out')) {
      this.el.ubTip.textContent = 'Added to your collection!';
      this.el.ubDone.classList.add('show');
    } else {
      this.el.ubTip.textContent = 'Next one!';
    }
  },

  // The reveal's burst at (x, y): a white flash, a shockwave ring, a ring of sparks, stars and confetti
  // in the plushie's colours thrown up and falling, and hearts.
  burstAt(x, y, cols) {
    const { u } = IDB_LAYOUT;
    const f = document.createElement('i');
    f.className = 'ubFlash';
    Object.assign(f.style, { left: `${x}px`, top: `${y}px` });
    IDB_EL.pops.appendChild(f);
    f.addEventListener('animationend', () => f.remove());
    const all = ['#fff', '#ffd84f', ...cols];
    MsFx.add({ x, y, kind: 'ring', color: '#fff', size: 0.36, life: 0.6 });
    MsFx.add({ x, y, kind: 'ring', color: cols[0], size: 0.24, life: 0.45 });
    MsFx.burst(x, y, { n: 28, kind: 'spark', speed: [0.35, 0.6], size: [0.005, 0.01], life: [0.6, 1], colors: all, drag: 1.4, ring: true });
    MsFx.burst(x, y, { n: 26, kind: 'star', speed: [0.2, 0.7], size: [0.01, 0.024], life: [0.8, 1.5], colors: all, grav: 0.25 });
    for (let i = 0; i < 30; i++) {
      const a = (-90 + (Math.random() - 0.5) * 140) * Math.PI / 180;
      const v = (0.5 + Math.random() * 0.7) * IDB_LAYOUT.H;
      MsFx.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, kind: 'star', life: 1.3 + Math.random() * 0.8,
        size: 0.009 + Math.random() * 0.009, color: idbPick(all), grav: 0.9, drag: 1.3, spin: (Math.random() - 0.5) * 12 });
    }
    const box = document.createElement('div');
    Object.assign(box.style, { position: 'absolute', left: `${x - 12 * u}px`, top: `${y - 16 * u}px`, width: `${24 * u}px`, height: `${24 * u}px` });
    IDB_EL.pops.appendChild(box);
    idbHearts(box);
    box.remove();
  },

  // A chat line (the last few stay), with a heart rising past it.
  chat(text) {
    const who = idbPick(['Yuna', 'Mia', 'Leo', 'Ari', 'Sam', 'Jo', 'Kai', 'Rin']);
    const li = document.createElement('p');
    li.innerHTML = `<b>${who}</b> ${text}`;
    this.el.ubChat.appendChild(li);
    while (this.el.ubChat.children.length > 3) this.el.ubChat.firstChild.remove();
    const { u } = IDB_LAYOUT;
    const h = document.createElement('i');
    h.className = 'mHeart';
    h.style.left = `${(6 + Math.random() * 30) * u}px`;
    h.style.top = `${30 * u}px`;
    h.style.setProperty('--sz', `${(2.4 + Math.random() * 2) * u}px`);
    h.style.setProperty('--dx', `${(Math.random() - 0.5) * 6 * u}px`);
    h.style.setProperty('--dy', `${-(10 + Math.random() * 8) * u}px`);
    h.style.setProperty('--rot', `${(Math.random() - 0.5) * 40}deg`);
    IDB_EL.pops.appendChild(h);
    h.addEventListener('animationend', () => h.remove());
  },

  frame(dt, resized) {
    const { W, H, u } = IDB_LAYOUT;
    // the move: in from the start, and it stays in (the gifts floating, the idols cheering) until Done;
    // then back, eased both ways, and Home once it is all home
    const back = this.closing;
    this.move = Math.max(0, Math.min(1, this.move + (back ? -dt : dt) / IDB_UNBOX_MOVE_SEC));
    if (back && this.move === 0 && IdbMain.screen === 'unbox') { idbGo('home', { slideIn: true }); return; }
    const e = this.move * this.move * (3 - 2 * this.move);
    // the dim follows the push-in; on the way back the room is bright again first
    this.dim = back ? Math.max(0, Math.min(e, this.dim - dt / IDB_UNBOX_UNDIM_SEC)) : e;
    const gx = Math.max(32 * u, W * IDB_UNBOX_GROUP_X);
    const fy = IDB_UNBOX_FOCUS_Y * u;
    const zf = 1 + (IDB_UNBOX_ZOOM - 1) * e;
    const Z = (x, y) => [gx + zf * (x - gx), fy + zf * (y - fy)];
    this.roomCam(zf, this.dim, gx, fy);
    // the idols: from their Home spots to the group's (the leader in the middle a step forward), seen
    // through the camera; without a Home placement (opened straight from the URL) they start there
    const key = `${W}x${H}:${e.toFixed(4)}`;
    if (key !== this.placed) {
      this.placed = key;
      const ref = this.home.me || { x: gx, y: 0.93 * H, h: 0.54 * H };
      this.ids.forEach((id, i) => {
        const from = this.home[id] || ref;
        const to = i === 0 ? { x: gx, y: ref.y + 2 * u, h: ref.h * 1.04 } : { x: gx + (i === 1 ? -1 : 1) * IDB_UNBOX_SPREAD * u, y: from.y, h: from.h };
        const [x, y] = Z(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
        IdbCast.place(id, x, y, (from.h + (to.h - from.h) * e) * zf);
      });
    }
    // the capsules on the right, clear of the group at full zoom (its right member's shoulder), still
    // while the camera moves, fading in with it
    const groupRight = gx + IDB_UNBOX_ZOOM * (IDB_UNBOX_SPREAD * u + 0.2 * (this.home.me?.h || 0.54 * H));
    const left = groupRight + 3 * u;
    const room = W - left - 3 * u;
    const n = this.caps.length;
    const size0 = Math.min(46 * u, (room / n) * 0.95);
    const hitKey = `${W}x${H}:${size0.toFixed(1)}`;
    const hitNow = hitKey !== this.hitKey;
    this.hitKey = hitKey;
    let hintAt = null;
    this.caps.forEach((c, i) => {
      const cx = left + room * ((i + 0.5) / n);
      const cy = 56 * u;
      const size = size0;
      // the squash before it opens (Unity's tapSquash), then back
      let sq = 1;
      if (c.phase === 'opening' && c.t !== undefined) {
        c.t += dt;
        const q = IDB_UNBOX_SQUASH_SEC;
        sq = c.t < q ? 1 - (c.t / q) * 0.12 : Math.min(1, 0.88 + (c.t - q) * 1.2);
        if (!c.played && c.t >= q) { c.played = true; IdbCaps.play(c.cap, 'Open', false, 'GroundedIdle'); }
        if (c.gift && c.out >= IDB_UNBOX_OUT_SEC) this.outDone(c);
      }
      // once the plushie is out, the emptied capsule shrinks and fades away under it, then is hidden
      const gone = c.gift ? Math.max(0, Math.min(1, (c.out - 0.3) / 0.4)) : 0;
      if (gone < 1) {
        IdbCaps.place(c.cap, cx, cy + gone * size * 0.3, size * sq * (1 - 0.7 * gone));
        c.cap.slot.style.opacity = ((1 - gone) * (c.gift ? 1 : e)).toFixed(2);
      } else if (c.cap.slot.style.display !== 'none') {
        c.cap.slot.style.display = 'none';
      }
      if (!hintAt && c.phase === 'sealed') hintAt = [cx + size * 0.08, cy + size * 0.06];
      const hit = this.el.ubCaps.children[i];
      if (hit && (hitNow || resized)) Object.assign(hit.style, { left: `${cx - size * 0.45}px`, top: `${cy - size * 0.5}px`, width: `${size * 0.9}px`, height: `${size}px` });
      // the plushie: on the item bone while the clip opens it, then up over the bowl, floating
      if (c.gift) {
        const [ix, iy] = gone < 1 ? IdbCaps.item(c.cap) : [cx, cy];
        c.out += dt;
        // sparkles linger round it for a while
        if (c.spark > 0) {
          c.spark -= dt;
          if (Math.random() < dt * 14) {
            const a = Math.random() * Math.PI * 2;
            MsFx.add({ x: cx + Math.cos(a) * size * 0.45, y: cy - size * 0.2 + Math.sin(a) * size * 0.4, vx: 0, vy: -0.04 * IDB_LAYOUT.H,
              kind: Math.random() < 0.5 ? 'star' : 'spark', life: 0.9, size: 0.008 + Math.random() * 0.008, color: idbPick(['#fff', '#ffd84f', ...c.cols]) });
          }
        }
        const tt = Math.min(1, c.out / IDB_UNBOX_FLOAT_SEC);
        const e = tt * tt * (3 - 2 * tt);
        const gx = ix + (cx - ix) * e;
        const gy = iy + (cy - size * 0.2 - iy) * e;
        const s = size * (0.45 + 0.35 * e);
        Object.assign(c.gift.style, { left: `${gx}px`, top: `${gy}px`, width: `${s}px`, height: `${s}px` });
        if (tt >= 1 && !c.gift.classList.contains('float')) c.gift.classList.add('float');
      }
    });
    // the hand: on the next sealed capsule until the first tap, and again after IDB_UNBOX_HINT_SEC idle
    this.idle += dt;
    const busy = this.caps.some((c) => c.phase === 'opening');
    const want = hintAt && !busy && this.idle > (this.tapped ? IDB_UNBOX_HINT_SEC : 0.8);
    if (want && hintAt) Object.assign(this.el.ubHint.style, { left: `${hintAt[0]}px`, top: `${hintAt[1]}px` });
    if (want !== this.el.ubHint.classList.contains('show')) this.el.ubHint.classList.toggle('show', !!want);
    // now and then a chat line while the stream runs
    this.chatAt -= dt;
    if (this.chatAt <= 0) {
      this.chatAt = 2.4 + Math.random() * 2;
      this.chat(idbPick(IDB_UNBOX_CHAT));
    }
  },
};
