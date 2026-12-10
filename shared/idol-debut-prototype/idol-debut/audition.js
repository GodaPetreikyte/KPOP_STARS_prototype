// audition.js — the audition: move-sketch's lesson (its consts, shapes, pad, audio, fx and game.js,
// loaded by path) on the player's idol alone, three body parts of one dance, a different routine each
// session (IDB_AUDITION_PICKS, never the last one again). Three mystery judges (dark idol silhouettes)
// at the side: a word as each part starts, a score card each (stars, a comment, a glow) once it is
// learned, by the try it took, and the verdict. ms/game.js (move-sketch's, copied) runs
// unchanged; this file gives it a dance, a camera (move-sketch's views with one idol; the daylight
// studio behind zooms and pans with it, as move-sketch's room does), its callbacks, and decides pass
// or fail from its stars: below IDB_AUDITION.passStars the judges say so and Try again replays it; a
// pass says YOU'RE IN! and Next goes on to picking the members. ?fail fails the first try (tests).

const IdbAudition = {
  el: {},
  on: false,
  learnedSeen: 0,
  result: null,               // { stars, pass } once the popup is up
  forceFail: false,
  cam: { z: 1, fy: 0.5, sy: 51, padY: 70, padR: 22, fx: 0, snap: true },
  handAt: '',
  tipHand: false,
  autoplay: null,
  partSeen: -1,
  sayTimers: [],
  bgKey: '',

  init() {
    this.el.bg = document.getElementById('bgStudio');
    for (const id of ['audition', 'padCanvas', 'touch', 'audTip', 'audHand', 'audChips', 'audJudges', 'audResult', 'audResTitle', 'audResStars', 'audResLine', 'audRetry', 'audNext']) {
      this.el[id] = document.getElementById(id);
    }
    MsPad.init(this.el.padCanvas);
    const root = document.documentElement.style;
    for (const p of MS_PART_ORDER) root.setProperty(`--ms-hud-${p}`, `url(${MS_ICONS.hud[p]})`);
    // silhouettes baked from the rig (tools/make_idol_debut_judges.py): three different idols and poses
    this.el.audJudges.innerHTML = IDB_JUDGES.map((j) => `<div class="idbJudge" data-id="${j.id}" style="--jc:${j.col}">
      <div class="sil"><img src="${j.img}" alt=""></div><i class="q">JUDGE</i><i class="idbJudgeSay"></i><i class="idbScore"><b></b><span></span></i></div>`).join('');
    // the game's own entry points, pointed at this screen
    MsGame.danceFor = () => ({ name: IDB_AUDITION.name, segs: IDB_AUDITION.parts.map((p) => msSegment(p, this.dance[p])) });
    MsGame.onPop = idbPop;
    MsGame.onTip = (text, hand, keep) => this.tip(text, hand, keep);
    MsGame.onHud = () => this.hud();
    MsGame.onResults = () => this.results();
    MsGame.onBuild = null;
    const t = this.el.touch;
    const pt = (e) => {
      const r = IDB_EL.stage.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    t.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { t.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capture */ }
      MsGame.press(e.pointerId, ...pt(e));
    });
    t.addEventListener('pointermove', (e) => MsGame.drag(e.pointerId, ...pt(e)));
    t.addEventListener('pointerup', (e) => MsGame.release(e.pointerId));
    t.addEventListener('pointercancel', (e) => MsGame.release(e.pointerId));
    idbButton(this.el.audRetry, () => this.retry());
    idbButton(this.el.audNext, () => { if (this.result?.pass) idbGo('members'); });
  },

  async enter() {
    this.on = true;
    this.result = null;
    this.learnedSeen = 0;
    this.partSeen = -1;
    this.cam.snap = true;
    this.forceFail = IDB_Q.has('fail');
    if (!this.dance) this.dance = this.pickDance();   // one routine per session; Try again keeps it
    this.el.audResult.classList.remove('show');
    this.quiet();
    IdbSound.music(null);
    IdbCast.show(['me']);
    const idol = await IdbCast.get('me').ready;
    await IdbCast.dressFor('me');
    if (!this.on) return;
    MsIdols.attach(idol);
    MsGame.autoplay = this.autoplay;
    MsGame.ready(1);
    if (this.autoplay) MsGame.begin();   // ?autoplay needs no first touch
  },

  leave() {
    this.on = false;
    MsAudio.stop();
    MsIdols.detach();
    MsGame.phase = 'off';
    MsPad.shape = null;
    MsFx.stop();
    this.tip('', false);
    this.el.audResult.classList.remove('show');
    this.quiet();
    this.el.bg.style.transform = '';
    this.bgKey = '';
  },

  retry() {
    if (!this.result || this.result.pass) return;
    this.result = null;
    this.learnedSeen = 0;
    this.partSeen = -1;
    this.el.audResult.classList.remove('show');
    this.quiet();
    MsGame.autoplay = this.autoplay;
    MsGame.startLevel(1);
  },

  // ---- per frame (main.js)
  frame(dt) {
    if (!this.on || !MsIdols.list.length) return;
    MsGame.update();
    MsIdols.update(dt);
    this.camera(dt);
    MsPad.draw(dt);
    this.placeHand();
    // a part's line comes up: one judge says a word; a part learned: they all react to how it went
    // (by the try it took, MS_TRY_SCORES)
    if ((MsGame.phase === 'wait' || MsGame.phase === 'draw') && MsGame.part !== this.partSeen) {
      this.partSeen = MsGame.part;
      this.say([MsGame.part % IDB_JUDGES.length], 'start');
    }
    const n = MsGame.learned.length;
    if (n > this.learnedSeen) {
      this.learnedSeen = n;
      const sc = MS_TRY_SCORES[Math.min(MsGame.tries, MS_TRY_SCORES.length) - 1];
      const kind = sc >= 0.8 ? 'great' : sc >= 0.55 ? 'good' : 'low';
      this.score(kind);
      if (kind !== 'low') IdbSound.cheer(1.1);
    }
  },

  // Judges `who` (indexes) each say a different line of IDB_JUDGE_SAYS[kind], one after another;
  // `hold` keeps the bubbles up (the verdict).
  say(who, kind, hold) {
    this.quiet();
    const lines = [...IDB_JUDGE_SAYS[kind]].sort(() => Math.random() - 0.5);
    const tok = IdbMain.token;
    who.forEach((w, i) => {
      const j = this.el.audJudges.children[w];
      this.sayTimers.push(setTimeout(() => {
        if (IdbMain.token !== tok || !this.on) return;
        j.querySelector('.idbJudgeSay').textContent = lines[i % lines.length];
        j.classList.toggle('no', kind === 'fail');
        idbReplay(j, 'say');
        if (!hold) this.sayTimers.push(setTimeout(() => j.classList.remove('say', 'no'), IDB_JUDGE_SAY_SEC * 1000));
      }, i * 350));
    });
  },

  quiet() {
    for (const t of this.sayTimers) clearTimeout(t);
    this.sayTimers = [];
    for (const j of this.el.audJudges.children) j.classList.remove('say', 'no', 'scored');
  },

  // A part learned: each judge in turn slaps up a score card (stars out of 3 round the part's score,
  // each judge a little her own), with a comment, a pop and a glow in the card's colour.
  score(kind) {
    this.quiet();
    const base = kind === 'great' ? 3 : kind === 'good' ? 2 : 1;
    const lines = [...IDB_JUDGE_SAYS[kind]].sort(() => Math.random() - 0.5);
    const tok = IdbMain.token;
    [...this.el.audJudges.children].forEach((j, i) => {
      const drift = i === 1 && Math.random() < 0.35 ? -1 : i === 2 && Math.random() < 0.35 ? 1 : 0;
      const stars = Math.max(1, Math.min(3, base + drift));
      this.sayTimers.push(setTimeout(() => {
        if (IdbMain.token !== tok || !this.on) return;
        const card = j.querySelector('.idbScore');
        card.querySelector('b').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        card.querySelector('span').textContent = lines[i % lines.length];
        j.style.setProperty('--gc', IDB_JUDGE_SCORE_COLS[stars - 1]);
        idbReplay(j, 'scored');
        MsAudio.chime([72 + stars * 4, 79 + stars * 4], 0.06, 0.1);
        this.sayTimers.push(setTimeout(() => j.classList.remove('scored'), IDB_JUDGE_SCORE_SEC * 1000));
      }, i * IDB_JUDGE_STAGGER * 1000));
    });
  },

  // A routine for this audition: one move per part from IDB_AUDITION_PICKS, not the last one played.
  pickDance() {
    const last = IdbSave.data.lastDance;
    let d;
    for (let i = 0; i < 20; i++) {
      d = Object.fromEntries(IDB_AUDITION.parts.map((p) => [p, idbPick(IDB_AUDITION_PICKS[p])]));
      if (IDB_AUDITION.parts.map((p) => d[p]).join('.') !== last) break;
    }
    IdbSave.set({ lastDance: IDB_AUDITION.parts.map((p) => d[p]).join('.') });
    return d;
  },

  view() {
    const g = MsGame;
    if (g.phase === 'full') {
      const i = Math.floor((MsAudio.beat() - g.showFrom) / 4);
      return MS_SHOWCASE_SHOTS[Math.max(0, Math.min(MS_SHOWCASE_SHOTS.length - 1, i))];
    }
    if (g.phase === 'results' || !g.dance) return 'full';
    const p = g.pdef.part;
    return MS_VIEWS[p] ? p : 'full';
  },

  // move-sketch's camera with one idol: her point fy of her height down from her hair top lands at sy,
  // centred across, zoomed by z around it; the drawing sits in front of the part taught.
  camera(dt) {
    const L = IDB_LAYOUT;
    const { W, u } = L;
    const v = MS_VIEWS[this.view()];
    const c = this.cam;
    const k = c.snap ? 1 : Math.min(1, dt * MS_CAM_EASE);
    c.z += (v.z - c.z) * k;
    c.fy += (v.fy - c.fy) * k;
    c.sy += (v.sy - c.sy) * k;
    c.padY += (v.pad.y - c.padY) * k;
    c.padR += (v.pad.r - c.padR) * k;
    const d = IDB_AUD_IDOL;
    const a = MsIdols.list[0];
    let follow = 0;
    if (v.follow) follow = a.sk.findBone(v.follow).appliedPose.worldX * (d.h * u / IDB_SPINE_H);
    c.fx += (follow - c.fx) * (c.snap ? 1 : Math.min(1, dt * MS_CAM_FOLLOW));
    c.snap = false;
    const fy = (d.top + c.fy * d.h) * u;
    const cx = W * 0.47;   // a little left of centre: the judges stand on the right
    IdbCast.place('me', cx + (-c.fx) * c.z, c.sy * u + ((d.top + d.h) * u - fy) * c.z, d.h * u * c.z);
    // the room: scaled a little around where her focus is on screen and drawn along as the camera
    // follows her sway, so it reads as a camera moving, not a wallpaper (move-sketch's MS_BG_ZOOM)
    const bs = Math.max(1.04, 1 + (c.z - 1) * MS_BG_ZOOM);   // a little over 1: the pan never shows an edge
    const st = IDB_EL.stage;
    const bgKey = `${(cx + st.offsetLeft).toFixed(1)}px ${(c.sy * u + st.offsetTop).toFixed(1)}px|${bs.toFixed(4)}|${(-c.fx * c.z * 0.12).toFixed(1)}`;
    if (bgKey !== this.bgKey) {
      this.bgKey = bgKey;
      const [origin, scale, pan] = bgKey.split('|');
      this.el.bg.style.transformOrigin = origin;
      this.el.bg.style.transform = `translateX(${pan}px) scale(${scale})`;
    }
    const r = c.padR * u;
    const y = c.padY * u;
    if (Math.abs(MsPad.cy - y) > 0.5 || Math.abs(MsPad.r - r) > 0.5 || Math.abs(MsPad.cx - cx) > 0.5) {
      MsPad.resize(cx, y, r, u, Math.max(...Object.values(MS_VIEWS).map((w) => w.pad.r)) * u);
    }
  },

  tip(text, hand, keep) {
    const el = this.el.audTip;
    if (keep && el.textContent === text) return;
    el.textContent = text;
    el.classList.toggle('show', !!text);
    el.classList.remove('pop');
    void el.offsetWidth;
    if (text) el.classList.add('pop');
    this.tipHand = !!hand;
    this.handAt = '';
    this.el.audHand.classList.toggle('show', !!hand && !!MsPad.shape);
    this.placeHand();
  },

  placeHand() {
    const S = MsPad.shape;
    if (!S || !this.tipHand) return;
    const [x, y] = MsPad.toStage(S.pts[0]);
    const key = `${Math.round(x)},${Math.round(y)}`;
    if (key === this.handAt) return;
    this.handAt = key;
    this.el.audHand.style.left = `${x}px`;
    this.el.audHand.style.top = `${y}px`;
  },

  hud() {
    const g = MsGame;
    if (!g.dance) return;
    this.el.audChips.innerHTML = g.dance.segs.map((p, i) => {
      const P = MS_PARTS[p.part];
      const on = g.learned.includes(p.part);
      const cur = !on && i === g.part && g.phase !== 'full';
      return `<div class="msChip${on ? ' on' : ''}${cur ? ' cur' : ''}" style="--pc:${P.col}"><i class="msIco ${p.part}"></i><b>${P.label}</b></div>`;
    }).join('');
  },

  results() {
    const g = MsGame;
    g.autoplay = null;   // the popup is ours: game.js would go on to its builder
    this.hud();
    let stars = g.stars();
    if (this.forceFail) { stars = 0; this.forceFail = false; }
    const pass = stars >= IDB_AUDITION.passStars;
    this.result = { stars, pass };
    IdbSave.set({ tries: IdbSave.data.tries + 1 });
    this.el.audResTitle.textContent = pass ? "YOU'RE IN!" : 'SO CLOSE!';
    this.el.audResLine.textContent = pass ? 'The judges love you!' : 'Follow the glowing heart and try again!';
    [...this.el.audResStars.children].forEach((s, i) => s.classList.toggle('on', i < stars));
    this.el.audResult.classList.toggle('pass', pass);
    this.el.audResult.classList.add('show');
    this.say([0, 1, 2], pass ? 'pass' : 'fail', true);
    MsPad.shape = null;
    this.tip('', false);
    if (pass) {
      IdbSound.pass();
      IdbSound.cheer(2.2);
      MsFx.finale(3);
    } else {
      IdbSound.fail();
    }
    if (this.autoplay) setTimeout(() => {
      if (!this.on || !this.result) return;
      if (this.result.pass) idbGo('members'); else this.retry();
    }, 1500);
  },
};
