// debut.js — the debut show, played: the bright live show stage (Prototypes' own
// k-pop_bright_live_show_stage.png, in its generated/ folder) on the beat of K-Pop Dance Idol (133 bpm, the page's own music bundle), IDB_SHOW_BEATS long:
//   - the group dances in sync (one clip, started together; a new dance every 4 bars); the player puts
//     them in formations from the left rail (live-show's formations, buttons and icons: FORM_LIST-like
//     IDB_FORMS) or drags any idol, or the mascot, anywhere on the stage floor (clamped to it, sized and
//     drawn front to back by depth). Moving never touches the dance, so they stay in sync. The leader
//     takes each formation's middle spot;
//   - the right rail fires effects at once (no panel): Lights (the Unity stage lights), Lasers, Rainbow
//     confetti, Flames (blue), Sparklers (showfx.js) and Camera (a random move: a close-up, a whip pan or
//     a push-in);
//   - the rails, cooldowns, crowd wishes and the hype meters are showui.js (IdbShowUI, configured here
//     by IDB_SHOW_UI); this file owns the stage: the idols, drags, the camera, the effects' places;
//   - the HUD is tour-loop's: a city (a random one per show, with a location pin), the hype bar with its
//     three sockets (the last holds the gift's capsule), the fans, and the show's time just below;
//   - a calm camera between player moves (every 4 bars it eases to the next of IDB_DEBUT_SHOTS, each
//     framed from where the idols actually stand: the highest head a little under the HUD); it
//     holds still while a finger drags someone;
//   - at the end the final pose, confetti cannons and fireworks; then, if the hype reached the gift's
//     goal, the fans' capsules (as in Unity's gift reveal: they pop in the middle over a dim and turning
//     rays, then fly into Home), else "So close" and the goal for next time. Replays follow the same rule.
// No crowd characters and no glowsticks (playtest request).

const IDB_DEBUT_BPM = 133;
const IDB_DEBUT_ROOM = {
  w: 1600, h: 900.4, posY: 0.7,      // the stage image at 1600 wide; object-position 50% 70% (#bgStage)
  leader: { x: 800, y: 742, h: 560 },
  mascot: { x: 410, y: 738, size: 150 },
};
// The stage floor in the image's pixels (read off a grid over it): the front edge at y ~745, the back
// wall at ~600. Spots are (u, v) on this ellipse, u -1 left .. 1 right, v -1 back .. 1 front.
const IDB_FLOOR = { cx: 800, cy: 692, rx: 400, ry: 56 };
const IDB_FLOOR_DRAG = { x0: 330, x1: 1270, y0: 640, y1: 752 };   // where a drag may put feet
const IDB_FORM_REACH = 0.88;
// An idol's height (image px) by how far forward she stands: 560 at the front edge, smaller further back.
function idbStageH(y) { return 560 - (742 - y) * 1.6; }
const IDB_DEBUT_MAX_H = 0.64;          // of the screen height
const IDB_DEBUT_FEET_MAX = 0.9;
const IDB_DEBUT_DANCE_BEATS = 16;      // a new dance every 4 bars
// The dance clips run this much faster in the show (at 1x their 4.43 s loops looked slow; move-sketch's
// moves went to ~1.5x on 2026-12-02): about 3 s a loop, its ~6 bounces landing near the beat.
const IDB_DEBUT_DANCE_SPEED = 1.45;
const IDB_SHOW_BEATS = 64;             // the show (29 s at 133 bpm), then the final pose
const IDB_DEBUT_GIFT_BEATS = 6;        // then the gift (or "so close"), and Home
const IDB_DEBUT_POSE = 'kpop pose one shots/02 pose 1';
// live-show's formations (formations.js FORM_LIST), all open here
const IDB_FORMS = [
  { id: 'line', name: 'Line', spots: [[-0.62, 0.1], [0, 0.1], [0.62, 0.1]] },
  { id: 'arrow', name: 'Arrow', spots: [[0, 0.8], [-0.5, -0.55], [0.5, -0.55]] },
  { id: 'vee', name: 'V Shape', spots: [[0, -0.75], [-0.58, 0.6], [0.58, 0.6]] },
  { id: 'stairs', name: 'Stairs', spots: [[-0.62, -0.75], [0, 0], [0.62, 0.75]] },
  { id: 'huddle', name: 'Huddle', spots: [[-0.2, -0.3], [0.2, -0.3], [0, 0.55]] },
  { id: 'wide', name: 'Wide', spots: [[-0.92, 0.35], [0, -0.7], [0.92, 0.35]] },
];
const IDB_FX_LIST = [
  { id: 'lights', name: 'Lights', img: 'idol-debut/assets/ui/icon_effect_light.webp' },
  { id: 'lasers', name: 'Lasers', thumb: 'lasers' },
  { id: 'confetti', name: 'Confetti', img: 'idol-debut/assets/ui/icon_effect_confetti.webp' },
  { id: 'flames', name: 'Flames', img: 'idol-debut/assets/ui/icon_effect_flame.webp' },
  { id: 'sparklers', name: 'Sparklers', thumb: 'sparklers' },
  { id: 'camera', name: 'Camera', thumb: 'camera' },
];
// The show UI's settings (showui.js): hype from presses and drags (less for the same button again, and
// never past pressCap, a little under the second star), from granted wishes (well past it) and a
// little from dancing; it cools off after a couple of seconds with nothing done, so the sockets dim
// again. The gift needs full hype (the last socket): only granting the crowd's wishes gets there.
const IDB_SHOW_HYPE = {
  stars: [1 / 3, 2 / 3, 1], giftAt: 1,
  gains: { form: 0.045, fx: 0.04, wish: 0.28 }, drag: 0.015, pressCap: 0.62, repeat: 0.35,
  drift: 0.002, cool: { after: 2.5, rate: 0.04 }, fans: [6, 70],
};
const IDB_SHOW_COOLDOWN = 2.5;         // s, every formation and effect button
const IDB_SHOW_WISH = { first: 4, every: [7, 10], sec: 7, endBefore: 0.85 };
const IDB_SHOW_CITIES = ['Seoul', 'Tokyo', 'Shanghai', 'Paris', 'London', 'New York', 'Sydney'];
// The camera frames the idols where they stand (debut.js shot()): the highest head lands
// IDB_CAM_HEAD_GAP of the screen under the HUD's bottom (IDB_CAM_HUD), the feet near the bottom
// (IDB_CAM_FEET) in the wide shot; the others zoom from that. The calm shots, one per 4 bars in turn:
// wide, a push-in, the group a little left, a little right. The Camera button's moves: a close-up on
// one idol (head to waist), a whip pan to a side, a deeper push-in.
const IDB_DEBUT_SHOTS = ['wide', 'push', 'left', 'right'];
const IDB_CAM_HUD = 0.128;             // the HUD's bottom (its time bar), a share of the screen height
const IDB_CAM_HEAD_GAP = 0.14;
const IDB_CAM_FEET = 0.93;
const IDB_CAM_ZOOM = { push: 1.18, side: 1.08, whip: 1.15, deep: 1.32, close: [1.3, 1.8] };
const IDB_DEBUT_SHOT_BEATS = 16;
const IDB_DEBUT_CAM_RATE = 0.45;       // per second: a calm shot change takes a few seconds
const IDB_CAM_MOVE_RATE = 3.2;         // the Camera button's moves are quick
const IDB_CAM_MOVE_SEC = 3;
const IDB_CONFETTI_COLS = ['#ff5cb8', '#ffe066', '#7ff3dd', '#b48cff', '#fff', '#5fc8ff'];
const IDB_BEAMS = [
  { x: 14, c: '#ff7cc8', a0: '-28deg', a1: '6deg', d: '3.1s' },
  { x: 36, c: '#8fd8ff', a0: '-14deg', a1: '18deg', d: '2.6s' },
  { x: 64, c: '#c49bff', a0: '14deg', a1: '-18deg', d: '2.9s' },
  { x: 86, c: '#ffe066', a0: '28deg', a1: '-6deg', d: '3.4s' },
];

const IdbDebut = {
  el: {},
  on: false,
  lastBeat: -1,
  dance: 0,
  finale: false,

  init() {
    for (const id of ['dbLogo', 'dbMascot', 'dbHome', 'dbBeams', 'dbStrobe', 'dbDim', 'dbRays', 'dbBanner', 'dbHits', 'dbCity']) this.el[id] = document.getElementById(id);
    this.el.bg = document.getElementById('bgStage');
    this.el.dbBeams.insertAdjacentHTML('afterbegin', IDB_BEAMS.map((b) => `<i class="dbBeam" style="left:${b.x}%;--c:${b.c};--a0:${b.a0};--a1:${b.a1};--d:${b.d}"></i>`).join(''));
    IdbShowFx.init(document.getElementById('dbBack'), document.getElementById('dbFront'), document.getElementById('dbEdge'));
    const $ = (id) => document.getElementById(id);
    IdbShowUI.init({
      forms: IDB_FORMS, fx: IDB_FX_LIST, cooldown: IDB_SHOW_COOLDOWN, wish: IDB_SHOW_WISH, hype: IDB_SHOW_HYPE,
      els: { forms: $('dbForms'), fx: $('dbFx'), wish: $('dbWish'), hint: $('dbWishHand'), hype: $('dbHype'), fill: $('dbHypeFill'), fans: $('dbFans'), clock: $('dbClock') },
      locked: () => false,                  // idol-debut: everything open (tour-loop locks by level)
      onForm: (id) => this.toForm(id),
      onFx: (id) => this.fireFx(id),
      onWish: (key, r) => this.wishGranted(r),
      sound: { press: () => IdbSound.tap(), star: () => IdbSound.pick(), grant: () => { IdbSound.cheer(1.8); IdbSound.pass(); } },
    });
    this.el.dbHits.innerHTML = '<div class="idbHit" data-id="me"></div><div class="idbHit" data-id="m0"></div><div class="idbHit" data-id="m1"></div>';
    for (const h of this.el.dbHits.children) h.addEventListener('pointerdown', (e) => this.dragStart(e, h.dataset.id));
    this.el.dbMascot.addEventListener('pointerdown', (e) => this.dragStart(e, 'mascot'));
    window.addEventListener('pointermove', (e) => this.dragMove(e));
    window.addEventListener('pointerup', () => this.dragEnd());
    window.addEventListener('pointercancel', () => this.dragEnd());
    idbButton(this.el.dbHome, () => this.home());
  },

  enter() {
    this.on = true;
    this.lastBeat = -1;
    this.t = 0;
    this.dance = Math.floor(Math.random() * IDB_DANCES.length);
    this.finale = false;
    this.giftsGiven = false;
    this.reveal = null;
    this.camMove = null;
    this.drag = null;
    this.order = '';
    this.el.dbDim.classList.remove('show');
    this.el.dbRays.classList.remove('show');
    this.el.dbHome.classList.remove('hasGift');
    this.el.dbBanner.classList.remove('show');
    this.el.dbLogo.classList.remove('away');
    this.cam = null;   // set from the first shot on the first frame
    const d = IdbSave.data;
    this.ids = ['me', ...d.members];
    this.cols = ['#ff5cb8', ...d.members.map((id) => IDB_CANDIDATES.find((c) => c.id === id)?.col || '#b48cff')];
    this.el.dbCity.textContent = idbPick(IDB_SHOW_CITIES);
    this.el.dbLogo.innerHTML = idbLogoHtml();
    idbReplay(this.el.dbLogo, 'in');
    this.el.dbMascot.innerHTML = idbMascotHtml(d.mascot, 'bounce');
    this.el.dbHome.classList.remove('show');
    // everyone on the line, the mascot at its corner
    this.form = 'line';
    this.pos = {};
    this.target = {};
    this.toForm('line', true);
    this.pos.mascot = { x: IDB_DEBUT_ROOM.mascot.x, y: IDB_DEBUT_ROOM.mascot.y };
    this.target.mascot = { ...this.pos.mascot };
    IdbShowUI.start({ cols: this.cols, form: 'line' });
    IdbShowFx.clear();
    IdbCast.show(this.ids);
    for (const id of this.ids) IdbCast.dressFor(id);
    this.danceAll();
    IdbSound.music('kpopDanceIdol');
    IdbSound.cheer(2.5);
  },

  // Leaving (Home, or any screen change) stops everything the show started: effects, particles, the
  // gift reveal, the wish and the buttons' cooldowns, the crowd's cheers, words and hearts still
  // floating, the edge glow; nothing carries into the next screen.
  leave() {
    this.on = false;
    this.drag = null;
    if (this.reveal?.cap) IdbCaps.remove(this.reveal.cap);
    this.reveal = null;
    this.camMove = null;
    IdbShowUI.stop();
    IdbShowFx.clear();
    MsFx.stop();
    MsFx.parts = [];
    IdbSound.hush();
    IDB_EL.pops.replaceChildren();
    for (const id of ['dbDim', 'dbRays', 'dbBanner', 'dbStrobe']) this.el[id].classList.remove('show', 'flash');
    this.el.bg.style.transform = '';
    for (const id of this.ids || []) IdbCast.idle(id);
  },

  home() {
    if (!this.on) return;
    idbGo('home');
  },

  danceAll() {
    const clip = IDB_DANCES[this.dance % IDB_DANCES.length];
    for (const id of this.ids) IdbCast.dance(id, clip, 0, IDB_DEBUT_DANCE_SPEED);
  },

  // ---- formations, effects, wishes, hype

  // The idols' targets for a formation (instant on entering).
  toForm(id, snap) {
    const form = idbFind(IDB_FORMS, id);
    const order = idbFormOrder(form);
    const F = IDB_FLOOR;
    this.ids.forEach((who, i) => {
      const [u, v] = form.spots[order[i]];
      this.target[who] = { x: F.cx + u * F.rx * IDB_FORM_REACH, y: F.cy + v * F.ry * IDB_FORM_REACH };
      if (snap || !this.pos[who]) this.pos[who] = { ...this.target[who] };
    });
  },

  // An effect button: the camera's move, or an effect on stage.
  fireFx(id) {
    if (id === 'camera') this.cameraMove();
    else IdbShowFx.fire(id);
    if (id === 'confetti' || id === 'flames') IdbSound.cheer(1.2);
  },

  // A random camera move (live-show's camera moments, on this stage's camera): a close-up on one idol,
  // a whip pan to one side or a push-in on the group, held a few seconds, then back to the calm shots.
  cameraMove() {
    const kind = idbPick(['close', 'whip', 'deep']);
    this.whipSide = -(this.whipSide || 1);
    this.camMove = { kind, id: idbPick(this.ids), t: IDB_CAM_MOVE_SEC };
  },

  // A shot from where the idols stand now (window px with the camera at rest, base: the mapping's
  // rest): { z, fx, fy } the base point that lands on the screen point { tx, ty }.
  shot(kind, base, id) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const top = H * (IDB_CAM_HUD + IDB_CAM_HEAD_GAP);
    const parts = this.ids.map((who) => {
      const p = this.pos[who];
      const [x, y] = base.rest(p.x, p.y);
      return { who, x, feet: y, head: y - idbStageH(p.y) * base.k * base.fit };
    });
    const head = Math.min(...parts.map((q) => q.head));
    const feet = Math.max(...parts.map((q) => q.feet));
    const gx = (Math.min(...parts.map((q) => q.x)) + Math.max(...parts.map((q) => q.x))) / 2;
    const wide = Math.max(1, Math.min(1.35, (H * IDB_CAM_FEET - top) / Math.max(1, feet - head)));
    const Z = IDB_CAM_ZOOM;
    const s = { z: wide, fx: gx, fy: head, tx: W / 2, ty: top };
    if (kind === 'push') s.z = wide * Z.push;
    else if (kind === 'left' || kind === 'right') { s.z = wide * Z.side; s.tx = W * (kind === 'left' ? 0.44 : 0.56); }
    else if (kind === 'whip') { s.z = wide * Z.whip; s.tx = W * (0.5 + 0.12 * (this.whipSide || 1)); }
    else if (kind === 'deep') s.z = wide * Z.deep;
    else if (kind === 'close') {
      // head to waist: about 55% of her height fills the screen from the head line down
      const q = parts.find((x) => x.who === id) || parts[0];
      s.z = Math.max(Z.close[0], Math.min(Z.close[1], (H * IDB_CAM_FEET - top) / ((q.feet - q.head) * 0.55)));
      s.fx = q.x;
      s.fy = q.head;
    }
    // the image must cover the screen, which limits how far down it can slide: where that would push
    // the head line up under the HUD, zoom in less (a very wide screen)
    const cy = base.cy;
    for (; s.z > 1.001; s.z -= 0.01) {
      const dy = Math.min(s.z * cy - cy, Math.max(H - cy - s.z * (H - cy), s.ty - cy - s.z * (s.fy - cy)));
      if (cy + dy + s.z * (s.fy - cy) >= top - H * 0.02) break;
    }
    s.z = Math.max(1, s.z);
    return s;
  },

  // A wish granted (showui.js gave the bonus): a pop under the wish and stars over it.
  wishGranted(r) {
    const st = IDB_EL.stage.getBoundingClientRect();
    idbPop('WISH GRANTED!', '#ffe066', [r.left + r.width / 2 - st.left, r.bottom - st.top + 2 * IDB_LAYOUT.u]);
    MsFx.burst(r.left + r.width / 2 - st.left, r.top + r.height / 2 - st.top, { n: 18, kind: 'star', speed: [0.15, 0.45], colors: ['#fff', '#ffd84f', '#ff8fd0'] });
  },

  // ---- dragging an idol or the mascot over the floor

  dragStart(e, who) {
    if (!this.on || this.finale || this.reveal) return;
    e.stopPropagation();
    e.preventDefault();
    const id = who === 'mascot' ? 'mascot' : who === 'me' ? 'me' : this.ids[1 + Number(who[1])];
    if (!id) return;
    // the finger keeps its offset from the feet (or the mascot's base) as it moves
    const p = this.pos[id];
    this.drag = { id, x0: e.clientX, y0: e.clientY, moved: false, offX: (p.wx ?? e.clientX) - e.clientX, offY: (p.wy ?? e.clientY) - e.clientY };
  },

  dragMove(e) {
    const d = this.drag;
    if (!d || !this.map) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8) return;
    if (!d.moved) {
      d.moved = true;
      if (d.id !== 'mascot') IdbShowUI.setForm('free');
    }
    const { u, W } = IDB_LAYOUT;
    const st = IDB_EL.stage.getBoundingClientRect();
    // keep the finger between the rails, then into the image's pixels, clamped to the floor
    const wx = Math.max(st.left + 22 * u, Math.min(st.left + W - 22 * u, e.clientX + d.offX));
    const [ix, iy] = this.map.unview(wx, e.clientY + d.offY);
    const F = IDB_FLOOR_DRAG;
    const p = { x: Math.max(F.x0, Math.min(F.x1, ix)), y: Math.max(F.y0, Math.min(F.y1, iy)) };
    this.pos[d.id] = p;
    this.target[d.id] = { ...p };
  },

  dragEnd() {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    if (!d.moved) {
      // a tap: hearts (and the mascot's reaction); nobody stops dancing
      if (d.id === 'mascot') idbMascotReact(this.el.dbMascot.firstElementChild);
      else this.heartsOn(d.id);
      return;
    }
    IdbShowUI.action(IDB_SHOW_HYPE.drag);
    IdbSound.pick();
  },

  heartsOn(id) {
    const h = this.el.dbHits.querySelector(`[data-id="${id === 'me' ? 'me' : `m${this.ids.indexOf(id) - 1}`}"]`);
    if (h) idbHearts(h);
  },

  // A beat of the song: the dance changes every 4 bars; the final pose; then the gift or "so close".
  onBeat(b) {
    const { W, u } = IDB_LAYOUT;
    if (b % 4 === 0) idbReplay(this.el.dbStrobe, 'flash');
    if (b % 8 === 4 && !this.finale) MsFx.firework(W * (0.25 + Math.random() * 0.5), u * (22 + Math.random() * 14), Math.random() < 0.5 ? ['#ffd84f', '#ff4fb8', '#fff'] : ['#7ff3dd', '#b48cff', '#fff']);
    if (b === IDB_SHOW_BEATS) {
      this.finale = true;
      IdbShowUI.finish();
      this.camMove = null;
      for (const id of this.ids) IdbCast.cheer(id, IDB_DEBUT_POSE);
      this.cannons();
      IdbShowFx.fire('confetti');
      IdbSound.cheer(3);
      IdbSound.pass();
    } else if (b === IDB_SHOW_BEATS + IDB_DEBUT_GIFT_BEATS) {
      if (IdbShowUI.earned) this.gifts();
      else this.missed();
    } else if (b > 0 && b % IDB_DEBUT_DANCE_BEATS === 0 && b < IDB_SHOW_BEATS) {
      this.dance++;
      this.danceAll();
    } else if (b === IDB_SHOW_BEATS + 4) {
      this.dance++;
      this.danceAll();
    }
  },

  // The goal was missed: no capsule this time, and how to get one.
  missed() {
    if (this.giftsGiven) return;
    this.giftsGiven = true;
    const ban = this.el.dbBanner;
    ban.querySelector('h2').textContent = 'So close!';
    ban.querySelector('p').textContent = 'Fill the hype bar up to the gift to win one next time';
    idbReplay(ban, 'show');
    this.el.dbLogo.classList.add('away');
    this.el.dbHome.classList.add('show');
    IdbSound.cheer(1.6);
  },

  // The fans' gift, after Unity's FanGiftRevealView: the screen dims, rays turn, and each capsule (the
  // capsule rig, Money skin) pops into the middle with a star burst and a wiggle, then shrinks along an
  // arc into the Home button, which bumps and counts it. IdbGifts.award saves them now (sealed, for
  // Fan Gifts at home). No capsule once every mascot is won: "The fans loved it!" only.
  gifts() {
    if (this.giftsGiven) return;
    this.giftsGiven = true;
    const n = IdbGifts.award();
    const ban = this.el.dbBanner;
    ban.querySelector('h2').textContent = n ? (n > 1 ? 'Fans sent you gifts!' : 'Fans sent you a gift!') : 'The fans loved it!';
    ban.querySelector('p').textContent = n ? 'Open them in Fan Gifts at home' : '';
    idbReplay(ban, 'show');
    this.el.dbLogo.classList.add('away');
    this.el.dbHome.classList.add('show');
    IdbSound.cheer(2.4);
    if (!n) return;
    this.reveal = { left: n, got: 0, cap: null, t: 0 };
    this.nextCapsule();
  },

  nextCapsule() {
    const r = this.reveal;
    r.cap = IdbCaps.make();
    r.t = 0;
    r.flying = false;
    this.el.dbDim.classList.add('show');
    this.el.dbRays.classList.add('show');
    r.wiggled = false;
    const { W, u } = IDB_LAYOUT;
    MsFx.burst(W / 2, 52 * u, { n: 22, kind: 'star', speed: [0.2, 0.6], colors: ['#fff', '#ffd84f', '#ff8fd0', '#7ff3dd'] });
    IdbSound.pass();
  },

  // Per frame while the gifts are shown: pop in, hold (a wiggle), fly to Home.
  revealFrame(dt) {
    const r = this.reveal;
    if (!r || !r.cap) return;
    const { W, u } = IDB_LAYOUT;
    r.t += dt;
    const size = 36 * u;
    const home = this.el.dbHome;
    const hx = home.offsetLeft + home.offsetWidth / 2;
    const hy = home.offsetTop + home.offsetHeight / 2;
    const POP = 0.55; const HOLD = 1.7; const FLY = 0.7;
    if (r.t < POP) {
      const t = r.t / POP;   // OutBack
      const c1 = 1.70158; const e = 1 + (c1 + 1) * (t - 1) ** 3 + c1 * (t - 1) ** 2;
      IdbCaps.place(r.cap, W / 2, 52 * u, size * Math.max(0.01, e));
    } else if (r.t < HOLD) {
      IdbCaps.place(r.cap, W / 2, 52 * u, size);
      if (!r.wiggled && r.t > 0.9) { r.wiggled = true; IdbCaps.play(r.cap, 'Tap', false, 'Idle'); }
    } else if (r.t < HOLD + FLY) {
      if (!r.flying) {
        // the rays and the dim go the moment it leaves the centre (they would stay behind it)
        r.flying = true;
        this.el.dbDim.classList.remove('show');
        this.el.dbRays.classList.remove('show');
      }
      const t = (r.t - HOLD) / FLY;
      const e = t * t;
      const x = W / 2 + (hx - W / 2) * e;
      const y = 52 * u + (hy - 52 * u) * e - Math.sin(t * Math.PI) * 14 * u;   // an arc up, then in
      IdbCaps.place(r.cap, x, y, size * (1 - 0.85 * e));
    } else {
      IdbCaps.remove(r.cap);
      r.cap = null;
      r.got++;
      r.left--;
      const badge = home.querySelector('.giftN');
      badge.textContent = String(r.got);
      home.classList.add('hasGift');
      idbReplay(home, 'bump');
      MsFx.burst(hx, hy, { n: 12, kind: 'star', speed: [0.1, 0.3], colors: ['#fff', '#ffd84f'] });
      IdbSound.pick();
      if (r.left > 0) {
        this.nextCapsule();
      } else {
        this.reveal = null;
      }
    }
  },

  // Confetti cannons from both bottom corners, and a burst of fireworks over the group.
  cannons() {
    const { W, H, u } = IDB_LAYOUT;
    // each cannon shoots up and in, 55-85 degrees over the floor (dir: +1 from the left, -1 from the right)
    for (const [x, dir] of [[0.04, 1], [0.96, -1]]) {
      for (let i = 0; i < 26; i++) {
        const a = (55 + Math.random() * 30) * Math.PI / 180;
        const v = (0.9 + Math.random() * 0.6) * H;
        MsFx.add({ x: W * x, y: H * 0.98, vx: dir * Math.cos(a) * v, vy: -Math.sin(a) * v, kind: 'star',
          life: 1.4 + Math.random(), size: 0.012 + Math.random() * 0.01, color: idbPick(IDB_CONFETTI_COLS), grav: 0.9, drag: 1.1, spin: (Math.random() - 0.5) * 12 });
      }
    }
    MsFx.firework(W * 0.3, 22 * u, ['#ffd84f', '#ff4fb8', '#fff']);
    MsFx.firework(W * 0.7, 20 * u, ['#7ff3dd', '#b48cff', '#fff']);
  },


  // The stage's mapping this frame: stage-image pixels <-> window pixels through the room's cover fit,
  // the height cap (fit, squeezing x round the middle) and the camera (zoom z about the stage's middle,
  // shifted by d and clamped so the image always covers the window).
  mapping(restOnly) {
    const R = IDB_DEBUT_ROOM;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = Math.max(W / R.w, H / R.h);
    const ox = (W - R.w * k) / 2;
    const oy = (H - R.h * k) * R.posY;
    const at = (x, y) => [ox + x * k, oy + y * k];
    const c = restOnly ? null : this.cam;
    const lift = Math.max(0, at(0, R.leader.y)[1] - IDB_DEBUT_FEET_MAX * H);
    // the leader's height: at most IDB_DEBUT_MAX_H of the screen, and short enough that her head clears
    // the HUD with the camera at rest (a very wide screen crops the stage image's top and bottom)
    const feetY = at(0, R.leader.y)[1] - lift;
    const fit = Math.min(1, (IDB_DEBUT_MAX_H * H) / (R.leader.h * k), (feetY - H * (IDB_CAM_HUD + 0.06)) / (R.leader.h * k));
    const rest = (ix, iy) => [ox + (800 + (ix - 800) * fit) * k, oy + iy * k - lift];
    const [cx, cy] = at(800, 560);
    if (!c) return { k, fit, rest, cy, H };
    const z = c.z;
    // the shot's base point (fx, fy) lands on its screen point (tx, ty), clamped so the image covers
    let dx = c.tx - cx - z * (c.fx - cx);
    let dy = c.ty - cy - z * (c.fy - cy);
    dx = Math.min(z * cx - cx, Math.max(W - cx - z * (W - cx), dx));
    dy = Math.min(z * cy - cy, Math.max(H - cy - z * (H - cy), dy));
    // an image point -> window px (the floor squeezed round the middle by fit, lifted by lift)
    const view = (ix, iy) => {
      const bx = ox + (800 + (ix - 800) * fit) * k;
      const by = oy + iy * k - lift;
      return [cx + dx + z * (bx - cx), cy + dy + z * (by - cy)];
    };
    // a fixed point of the stage set (a corner, the truss): the image's own place, never squeezed or
    // lifted (only the idols are), so it stays on the background
    const restSet = (ix, iy) => [ox + ix * k, oy + iy * k];
    const unview = (wx, wy) => {
      const bx = cx + (wx - cx - dx) / z;
      const by = cy + (wy - cy - dy) / z;
      return [800 + ((bx - ox) / k - 800) / fit, (by + lift - oy) / k];
    };
    return { k, fit, z, cx, cy, dx, dy, ox, oy, view, rest, restSet, unview, bgT: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${z.toFixed(4)})` };
  },

  frame(dt) {
    if (!this.on) return;
    this.revealFrame(dt);
    this.t += dt;
    const { H: SH, W: SW } = IDB_LAYOUT;
    // the show's own clock for its beats (the song starts with it); the song's for the pulses
    const b = Math.floor((this.t * IDB_DEBUT_BPM) / 60);
    if (b !== this.lastBeat) {
      for (let i = this.lastBeat + 1; i <= b; i++) this.onBeat(i);
      this.lastBeat = b;
    }
    const beat = (IdbSound.songTime() * IDB_DEBUT_BPM) / 60;
    IdbShowUI.update(dt, (this.t * IDB_DEBUT_BPM) / 60 / IDB_SHOW_BEATS);
    // the camera: a player's move for a few seconds, else the calm shot of this phrase, both framed from
    // the idols' places now; it holds still while a finger drags
    const base = this.mapping(true);
    if (!this.cam || !this.drag?.moved) {
      let kind = IDB_DEBUT_SHOTS[Math.floor(b / IDB_DEBUT_SHOT_BEATS) % IDB_DEBUT_SHOTS.length];
      let id = null;
      let rate = IDB_DEBUT_CAM_RATE;
      if (this.camMove) {
        this.camMove.t -= dt;
        if (this.camMove.t <= 0) this.camMove = null;
        else { kind = this.camMove.kind; id = this.camMove.id; rate = IDB_CAM_MOVE_RATE; }
      }
      const shot = this.shot(kind, base, id);
      if (!this.cam) this.cam = { ...shot };
      const c = this.cam;
      const e = Math.min(1, dt * rate);
      for (const key of ['z', 'fx', 'fy', 'tx', 'ty']) c[key] += (shot[key] - c[key]) * e;
    }
    const m = this.mapping();
    this.map = m;
    const st = { x: IDB_EL.stage.offsetLeft, y: IDB_EL.stage.offsetTop };
    const scale = m.k * m.fit * m.z;
    // the mascot's own corner stays clear of the left rail on a narrow screen (until it is dragged)
    if (this.drag?.id !== 'mascot' && this.target.mascot.x <= IDB_DEBUT_ROOM.mascot.x) {
      const half = (IDB_DEBUT_ROOM.mascot.size * scale) / 2;
      const minX = m.unview(IDB_EL.stage.getBoundingClientRect().left + 17 * IDB_LAYOUT.u + half, 0)[0];
      this.target.mascot.x = Math.max(IDB_DEBUT_ROOM.mascot.x, minX);
    }
    // everyone eases to their target (a formation), the dragged one is where the finger is
    const ease = Math.min(1, dt * 5);
    const feet = [];
    for (const id of [...this.ids, 'mascot']) {
      const p = this.pos[id];
      const t = this.target[id];
      if (this.drag?.id !== id) { p.x += (t.x - p.x) * ease; p.y += (t.y - p.y) * ease; }
      const [x, y] = m.view(p.x, p.y);
      const h = (id === 'mascot' ? IDB_DEBUT_ROOM.mascot.size * idbStageH(p.y) / idbStageH(IDB_DEBUT_ROOM.mascot.y) : idbStageH(p.y)) * scale;
      p.wx = x; p.wy = y; p.h = h;
      if (id === 'mascot') continue;
      IdbCast.place(id, x - st.x, y - st.y, h);
      const [rx, ry] = m.rest(p.x, p.y);
      feet.push([(rx - st.x) / SW, (ry - st.y) / SH, h / m.z / SH]);
    }
    // front to back: whoever stands further forward draws over the others
    const order = [...this.ids].sort((a, c2) => this.pos[a].y - this.pos[c2].y);
    if (order.join() !== this.order) {
      this.order = order.join();
      for (const id of order) IdbCast.toFront(id);
    }
    // hit boxes over the bodies
    this.ids.forEach((id, i) => {
      const hb = this.el.dbHits.children[i];
      const p = this.pos[id];
      const w = p.h * 0.3;
      const hk = `${p.wx.toFixed(0)},${p.wy.toFixed(0)},${p.h.toFixed(0)}`;
      if (hb.dataset.at === hk) return;
      hb.dataset.at = hk;
      Object.assign(hb.style, { display: '', left: `${p.wx - st.x - w / 2}px`, top: `${p.wy - st.y - p.h * 0.9}px`, width: `${w}px`, height: `${p.h * 0.9}px` });
    });
    for (let i = this.ids.length; i < this.el.dbHits.children.length; i++) this.el.dbHits.children[i].style.display = 'none';
    const mp = this.pos.mascot;
    const ms = this.el.dbMascot;
    // the mascot is one element and the idols one canvas: it draws behind them all when someone
    // overlapping it stands further forward, else in front
    const behind = this.ids.some((id) => { const p = this.pos[id]; return p.y > mp.y + 2 && Math.abs(p.wx - mp.wx) < p.h * 0.17 + mp.h * 0.45; });
    const layer = behind ? this.el.dbBeams : this.el.dbHits.parentElement;
    if (ms.parentElement !== layer) layer.insertBefore(ms, behind ? null : this.el.dbHits.nextSibling);
    const key = `${mp.wx.toFixed(0)},${mp.wy.toFixed(0)},${mp.h.toFixed(0)}`;
    if (ms.dataset.at !== key) {
      ms.dataset.at = key;
      ms.style.left = `${mp.wx - st.x}px`;
      ms.style.top = `${mp.wy - st.y}px`;
      ms.firstElementChild?.style.setProperty('--ms', `${mp.h}px`);
    }
    if (this.el.bg.style.transform !== m.bgT) {
      this.el.bg.style.transformOrigin = `${m.cx.toFixed(1)}px ${m.cy.toFixed(1)}px`;
      this.el.bg.style.transform = m.bgT;
    }
    // where the effects stand (stage fractions with the camera at rest) and the camera they are drawn
    // through, the background's own: stage px = t + z * rest px
    const sf = (ix, iy) => { const [x, y] = m.restSet(ix, iy); return [(x - st.x) / SW, (y - st.y) / SH]; };
    IdbShowFx.spots = {
      front: [[...sf(400, 744), 1], [...sf(1200, 744), -1]],
      back: [sf(560, 640), sf(1040, 640)],
      beam: (dx) => sf(800 + dx, 30),
      lasers: [sf(190, 40), sf(1410, 40)],
      feet,
      wash: sf(800, 420),
      len: (idbStageH(742) * m.k * m.fit * 1.25) / SH,
    };
    IdbShowFx.cam = { z: m.z, tx: (1 - m.z) * (m.cx - st.x) + m.dx, ty: (1 - m.z) * (m.cy - st.y) + m.dy };
    IdbShowFx.update(dt, beat);
  },
};
