// practice.js — Dance Practice. The picker is ours (Unity's three lessons, unlocked by their songs' levels);
// the lesson is move-sketch's mechanic, its files loaded by path and run unchanged (consts, shapes, pad,
// audio, idols and game.js): each of the lesson's three moves is taught in two drawings, UPPER (arms and
// head together: the arms' drawing) and LOWER (body and legs together: the legs' drawing), the line up at
// once for the player to draw at their own pace (a heart shows the way, its tutorial replaying when
// left alone), the idols learning those parts, then a
// short showcase of the whole move (half of move-sketch's). Two drawings, not four, keep a lesson near a
// minute. No builder: each move's dance is fixed (TL_MOVES[id].parts). This file is the bridge:
//   - MsIdols drives our three idols' skeletons (their own looks) while a lesson runs (attach/detach);
//   - MsAudio plays on our AudioContext, the lesson's song on its own beat grid (MS_SONG is retuned);
//   - MsGame's hooks show its tips, pops and part chips in our lesson panels; each move is one of its
//     levels (danceFor), and its results go straight on to the next move, the last to our popup;
//   - the camera is move-sketch's (MS_VIEWS: close on Mina's arms, hips, face; the whole band for the
//     legs), and the daylight studio behind zooms with it.

const TL_LESSON_POPUP_TITLES = ['GOOD TRY!', 'GOOD TRY!', 'GREAT JOB!', 'SUPERSTAR!'];
// The two drawings per move: the part whose drawing is taught, and the part learned along with it.
const TL_LESSON_PAIRS = { arms: 'head', legs: 'body' };
const TL_LESSON_LABELS = { arms: 'UPPER', legs: 'LOWER' };
const TL_SHOWCASE_SEC = 3;     // the showcase after each move, about (move-sketch's is 16 of its beats)
// A learned part dances one move per this many song beats (move-sketch's MS_MOVE_BEATS is 12, in
// half-time, which looked slow): a bounce on every beat, about 1.4x at 111 bpm and 1.6x at 132-133.
// Drawing a line still scrubs over MS_MOVE_BEATS.
const TL_LESSON_LIVE_BEATS = 6;

const TlPractice = {
  lesson: null, phase: 'off', move: 0, score: 0, best: 0, attached: false,
  cam: { z: 1, fy: 0.5, sy: 51, padY: 70, padR: 22, fx: 0, snap: true },
  tipHand: false,

  // --- picker
  enterPicker() {
    this.stop();
    TlUI.setPhase('picker');
    TlAudio.play(TL_HUB_MUSIC);
    TlIdols.hideAll();   // the picker panel would hide all but their legs
    const d = TlSave.d;
    $('lessonCards').innerHTML = TL_LESSONS.map((l) => {
      const song = TL_SONGS[l.song];
      const open = TlRules.lessonUnlocked(l, d.level);
      const isNew = TlRules.lessonNew(l, d);
      return `<button class="lessonCard ${open ? '' : 'locked'}" data-id="${l.id}">
        ${isNew ? '<span class="newTag">NEW</span>' : ''}
        <b>${l.name}</b><small>&#9835; ${song.name}</small>
        <span class="glyphs">${l.moves.map((m) => TlUI.glyph(m)).join('')}</span>
        <small>${l.moves.map((m) => TL_MOVES[m].name).join(' · ')}</small>
        ${TlUI.stars(d.lessonStars[l.id] || 0)}
        <span class="lockCover"><i></i>Level ${song.level}</span></button>`;
    }).join('');
    for (const b of $('lessonCards').children) {
      b.onclick = () => {
        const l = TL_LESSONS.find((x) => x.id === b.dataset.id);
        if (!TlRules.lessonUnlocked(l, TlSave.d.level)) {
          TlAudio.sfxNo();
          TlUI.pop(`Reach level ${TL_SONGS[l.song].level}!`, TlUI.W / 2, TlUI.H * 0.2, '#ffe066');
          return;
        }
        TlAudio.sfxTap();
        this.start(l);
      };
    }
  },

  // --- the bridge
  // While a lesson runs, move-sketch's objects are wrapped (restored by detach): a part set learned or
  // dancing takes its pair along, a dance sets the pair's clips too, the showcase is shorter, and the
  // part chips and tips say UPPER / LOWER; learned parts dance faster (TL_LESSON_LIVE_BEATS: only the
  // live poses read the beat in sharedPoses, so it runs on a faster beat).
  attach() {
    if (this.attached) return;
    this.attached = true;
    const I = MsIdols;
    const G = MsGame;
    this.orig = { setPart: I.setPart, setDance: I.setDance, sharedPoses: I.sharedPoses, toFull: G.toFull, labels: { arms: MS_PARTS.arms.label, legs: MS_PARTS.legs.label } };
    I.sharedPoses = () => {
      const beat = MsAudio.beat;
      MsAudio.beat = () => (beat.call(MsAudio) * MS_MOVE_BEATS) / TL_LESSON_LIVE_BEATS;
      try { this.orig.sharedPoses.call(I); } finally { MsAudio.beat = beat; }
    };
    I.setPart = (part, mode) => {
      this.orig.setPart.call(I, part, mode);
      if (TL_LESSON_PAIRS[part]) this.orig.setPart.call(I, TL_LESSON_PAIRS[part], mode);
    };
    I.setDance = (segs) => {
      this.orig.setDance.call(I, segs);
      const parts = this.lesson && TL_MOVES[this.lesson.moves[Math.max(0, G.level - 1)]]?.parts;
      if (parts) for (const p of Object.values(TL_LESSON_PAIRS)) I.setPartClip(p, MS_CLIPS[parts[p]].clip);
    };
    G.toFull = (at) => {
      this.orig.toFull.call(G, at);
      G.at = G.showFrom + Math.max(4, Math.round((TL_SHOWCASE_SEC * MS_SONG.bpm) / 60 / 4) * 4);
    };
    for (const [p, l] of Object.entries(TL_LESSON_LABELS)) MS_PARTS[p].label = l;
    for (const p of MS_PART_ORDER) Object.assign(MsIdols.parts[p], { clip: null, mode: 'idle', w: 0, lw: 0, learned: false, fromClip: null, fade: 1 });
    MsIdols.list = TlIdols.list;
    TlIdols.list.forEach((idol, i) => {
      idol.sk = idol.wc.skeleton;
      MsIdols.setup(idol, i);
      idol.wc.update = (dt, sk) => MsIdols.pose(idol, dt, sk);
    });
  },
  detach() {
    if (!this.attached) return;
    this.attached = false;
    MsIdols.setPart = this.orig.setPart;
    MsIdols.setDance = this.orig.setDance;
    MsIdols.sharedPoses = this.orig.sharedPoses;
    MsGame.toFull = this.orig.toFull;
    for (const [p, l] of Object.entries(this.orig.labels)) MS_PARTS[p].label = l;
    // the idols' own update again; their bones still hold the last mixed pose, which their idle clip
    // does not key everywhere: TlIdols' update starts every frame from the setup pose
    for (const idol of TlIdols.list) {
      TlIdols.ownUpdate(idol);
      idol.clip = null;
      TlIdols.idle(idol.i);
    }
  },
  // MsAudio on our context, the lesson's song as its track.
  async audio(songId) {
    TlAudio.unlock();
    const song = TL_SONGS[songId];
    const buf = await TlAudio.buffer(song.key);
    MS_SONG.key = song.key;
    MS_SONG.bpm = song.bpm * song.grid;
    MS_SONG.beats = Math.floor((buf.duration * song.bpm) / 60 / 4) * 4 * song.grid;
    const A = MsAudio;
    A.ctx = TlAudio.ctx;
    A.master = TlAudio.sfx;
    A.music = TlAudio.music;
    A.latency = (A.ctx.outputLatency || 0) + (A.ctx.baseLatency || 0);
    A.buffer = buf;
    A.ready = Promise.resolve();
    A.speed = TL_SPEED;
  },

  // --- the lesson
  async start(lesson) {
    this.lesson = lesson;
    this.move = 0;
    this.score = 0;
    this.best = 0;
    TlSave.seeLesson(lesson.id);
    TlUI.setPhase('lesson');
    TlAudio.stop(0.3);
    $('lsName').textContent = lesson.name;
    TL_IDOLS.forEach((def, i) => TlIdols.applyLook(i, TlSave.d.looks[def.id]));
    this.attach();
    this.cam.snap = true;
    this.phase = 'loading';
    await this.audio(lesson.song);
    if (this.phase !== 'loading' || this.lesson !== lesson) return;   // left while the song decoded
    this.phase = 'on';
    const G = MsGame;
    G.danceFor = (level) => this.danceFor(level);
    G.onPop = (text, col, at) => TlUI.pop(text, at[0], at[1], col);
    G.onTip = (text, hand, keep) => this.tip(text, hand, keep);
    G.onHud = () => this.hud();
    G.onResults = () => this.moveDone();
    G.onBuild = null;
    G.autoplay = TL_AUTO ? { hit: 1 - TL_AUTO_MISS } : null;
    G.pointer = null;
    G.ready(1);
    G.begin();
    this.renderMoves();
  },

  // A move as a move-sketch dance: one segment per part with a drawing (level n = the lesson's move n).
  danceFor(level) {
    const id = this.lesson.moves[level - 1];
    const parts = TL_MOVES[id].parts;
    return { name: TL_MOVES[id].name.toUpperCase(), segs: Object.keys(TL_LESSON_PAIRS).map((p) => msSegment(p, parts[p])) };
  },

  // A move's showcase is over: on to the next move, or the lesson's popup.
  moveDone() {
    this.score += MsGame.score;
    this.best += MsGame.best;
    this.move++;
    this.renderMoves();
    if (this.move < this.lesson.moves.length) {
      MsGame.startLevel(this.move + 1);
      return;
    }
    MsGame.phase = 'done';   // nothing more for it to do (its autoplay would open the builder)
    this.finish();
  },

  renderMoves() {
    $('lmList').innerHTML = this.lesson.moves.map((m, i) =>
      `<div class="lmRow ${i === this.move ? 'cur' : ''} ${i < this.move ? 'done' : ''}">${TlUI.glyph(m)}${TL_MOVES[m].name}</div>`).join('');
    this.setScore();
  },
  setScore() {
    const share = this.best + MsGame.best ? (this.score + MsGame.score) / (this.best + MsGame.best) : 0;
    tlSet($('scoreBar').firstElementChild, 'width', `${Math.round(share * 100)}%`);
  },
  // move-sketch's part chips: the part being taught glows, learned ones fill in.
  hud() {
    const g = MsGame;
    if (!g.def) return;
    $('lsChips').innerHTML = g.def.segs.map((s, i) => {
      const P = MS_PARTS[s.part];
      const on = g.learned.includes(s.part);
      const cur = !on && i === g.part && g.phase !== 'full';
      return `<div class="msChip${on ? ' on' : ''}${cur ? ' cur' : ''}" style="--pc:${P.col}"><i class="msIco" style="--m:url(${MS_ICONS.hud[s.part === 'arms' ? 'head' : s.part]})"></i><b>${P.label}</b></div>`;
    }).join('');
    this.setScore();
  },
  tip(text, hand, keep) {
    const c = $('lessonCall');
    if (keep && c.querySelector('.title').textContent === text) return;
    c.querySelector('.title').textContent = text;
    c.querySelector('p').textContent = MsGame.def && MsGame.phase !== 'full' ? `${MsGame.def.name} · ${MS_PARTS[MsGame.pdef.part].label}` : '';
    this.tipHand = !!hand;
    if (!hand) TlUI.hand(null);
  },

  tick(dt) {
    if (document.body.dataset.phase !== 'lesson' || this.phase !== 'on') return;
    MsGame.update();
    MsIdols.update(dt / TL_SPEED);
    this.camera(dt / TL_SPEED);
    MsPad.draw(dt / TL_SPEED);
    // the hint: press on the start dot and draw the line; restarted only when the pad has moved a fair way
    if (this.tipHand && MsPad.shape) {
      const S = MsPad.shape;
      const step = Math.max(1, Math.floor(S.pts.length / 16));
      const pts = S.pts.filter((_, i) => i % step === 0 || i === S.pts.length - 1).map((p) => MsPad.toStage(p));
      const g = TlUI.H * 0.05;
      TlHand.drag(pts, `${MsGame.part}|${MsGame.level}|${Math.round(MsPad.cx / g)},${Math.round(MsPad.cy / g)},${Math.round(MsPad.r / g)}`);
    }
  },

  // move-sketch's camera (its main.js msCamera) for our stage: the view eased in, Mina's point `fy` of
  // her height at `sy`, the band zoomed by `z` around it; the room behind scaled a little with it.
  view() {
    const g = MsGame;
    if (g.phase === 'full') {
      const i = Math.floor((MsAudio.beat() - g.showFrom) / 4);
      return MS_SHOWCASE_SHOTS[Math.max(0, Math.min(MS_SHOWCASE_SHOTS.length - 1, i))];
    }
    const p = g.dance ? g.pdef.part : 'legs';
    return MS_VIEWS[p] ? p : 'full';
  },
  camera(dt) {
    const W = TlUI.W;
    const u = TlUI.H / 100;
    const C = this.cam;
    const v = MS_VIEWS[this.view()];
    const k = C.snap ? 1 : Math.min(1, dt * MS_CAM_EASE);
    for (const key of ['z', 'fy', 'sy']) C[key] += (v[key] - C[key]) * k;
    C.padY += (v.pad.y - C.padY) * k;
    C.padR += (v.pad.r - C.padR) * k;
    const mina = MS_IDOLS.find((d) => d.front);
    const lead = TlIdols.list[TL_LEAD];
    let follow = 0;
    if (v.follow && lead.sk) follow = lead.sk.findBone(v.follow).appliedPose.worldX * (mina.h * u / MS_IDOL_SPINE_H);
    C.fx += (follow - C.fx) * (C.snap ? 1 : Math.min(1, dt * MS_CAM_FOLLOW));
    C.snap = false;
    const spread = Math.min(MS_SPREAD.h * u, MS_SPREAD.maxW * W);
    const fx = W / 2 + C.fx;
    const fy = (mina.top + C.fy * mina.h) * u;
    TL_MS_SLOT.forEach((star, i) => {
      const d = MS_IDOLS.find((x) => x.star === star);
      const x = W / 2 + d.side * spread;
      TlIdols.place(i, W / 2 + (x - fx) * C.z, C.sy * u + ((d.top + d.h) * u - fy) * C.z, d.h * u * C.z);
    });
    TlIdols.sortDepth();
    const r = C.padR * u;
    const y = C.padY * u;
    if (Math.abs(MsPad.cy - y) > 0.5 || Math.abs(MsPad.r - r) > 0.5 || Math.abs(MsPad.cx - W / 2) > 0.5) {
      MsPad.resize(W / 2, y, r, u, Math.max(...Object.values(MS_VIEWS).map((w) => w.pad.r)) * u);
    }
    const bs = Math.max(1, 1 + (C.z - 1) * MS_BG_ZOOM);
    TlUI.bgZoom(W / 2, C.sy * u, bs);
  },

  // --- input (main.js, stage px)
  down(id, x, y) { if (this.phase === 'on') MsGame.press(id, x, y); },
  move_(id, x, y) { if (this.phase === 'on') MsGame.drag(id, x, y); },
  up(id) { if (this.phase === 'on') MsGame.release(id); },

  finish() {
    this.phase = 'done';
    TlUI.hand(null);
    const share = this.best ? this.score / this.best : 0;
    const stars = Math.max(1, MS_STARS.filter((t) => share >= t).length);
    const learnedBefore = TlSave.d.learned.length;
    const slotsBefore = TlRules.slotCount(TlSave.d);
    const newStars = TlSave.finishLesson(this.lesson, stars);
    const xp = newStars * TL_XP_PER_NEW_STAR;
    const levelBefore = TlSave.d.level;
    if (xp) TlSave.addXp(xp);
    TlUI.hud();
    const newMoves = TlSave.d.learned.length - learnedBefore;
    const slotsAfter = TlRules.slotCount(TlSave.d);
    MsIdols.setAll('live');
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 70);
    TlAudio.sfxCheer();
    const lines = [];
    if (newMoves) lines.push(`${newMoves} new moves for your routine!`);
    if (slotsAfter > slotsBefore) lines.push(`Routine step ${slotsAfter} unlocked!`);
    TlUI.popup(`<div class="title">${TL_LESSON_POPUP_TITLES[stars]}</div>
      ${TlUI.stars(stars)}
      <p>${Math.round(share * 100)}% on the beat</p>
      <div class="rewards"><div class="reward">+${xp} XP<small>${newStars ? `${newStars} new star${newStars > 1 ? 's' : ''}` : 'no new stars'}</small></div></div>
      ${lines.length ? `<p>${lines.join('<br>')}</p>` : ''}
      <div class="popBtns"><button class="btn violet" id="prAgain">Practice</button><button class="btn" id="prHub">Hub</button></div>`, {
      prAgain: () => { TlUI.closePopup(); TlMain.afterLevel(levelBefore, () => this.enterPicker()); },
      prHub: () => { TlUI.closePopup(); this.stop(); TlMain.afterLevel(levelBefore, () => TlHub.enter()); },
    });
    if (TL_AUTO) TlMain.autoPress(TlRules.slotCount(TlSave.d) > 0 ? 'prHub' : 'prAgain', 1.5);
  },

  // Leaves the lesson (Home, or its popup's buttons): the song stops, the idols are ours again.
  stop() {
    if (this.phase === 'off') return;
    this.phase = 'off';
    MsGame.phase = 'off';
    MsGame.pointer = null;
    MsAudio.stop();
    MsPad.shape = null;
    TlUI.hand(null);
    this.detach();
  },
  quit() {
    this.stop();
    TlHub.enter();
  },
};

$('pickHome').onclick = () => { TlAudio.sfxBack(); TlHub.enter(); };
$('lessonHome').onclick = () => { TlAudio.sfxBack(); TlPractice.quit(); };
