// main.js — boot, URL switches, the frame loop, input routing, the level-up popup, ?autoplay and the
// window.__game test hook.
//
// URL switches (read once at boot):
//   ?reset            start a fresh save
//   ?coins=N ?level=N set coins / player level (test)
//   ?learned=all      every move learned (test)   ?ready  every idol styled and the routine filled (test)
//   ?screen=hub|style|practice|routine|show       open a screen directly
//   ?autoplay[=miss]  plays the whole loop with no input (miss: chance a traced point wobbles off the line)
//   ?speed=N          game clock N times faster (timers, lessons, the show; not the music or Spine clips)
//   ?showsec=N        Live Show length in seconds (default: the rest of its song's loop after the count-in)
//   ?debug            a status line

const TL_Q = new URLSearchParams(location.search);
const TL_AUTO = TL_Q.has('autoplay');
const TL_AUTO_MISS = TL_AUTO ? Math.min(1, parseFloat(TL_Q.get('autoplay')) || 0) : 0;
const TL_SPEED = Math.max(0.25, parseFloat(TL_Q.get('speed')) || 1);
const TL_SHOW_SEC = parseFloat(TL_Q.get('showsec')) || 0;   // tests: a shorter show than its song's loop

const TlMain = {
  last: 0, frame: 0, autoWait: 0, errors: [],

  async boot() {
    if (TL_Q.has('debug')) document.body.classList.add('debug');
    TlSave.load(TL_Q.has('reset'));
    const lv = parseInt(TL_Q.get('level'), 10);
    const coins = TL_Q.has('coins') ? parseInt(TL_Q.get('coins'), 10) : null;
    if (lv || coins != null) TlSave.setTest(lv || 0, coins);
    if (TL_Q.get('learned') === 'all') {
      TlSave.d.learned = TL_MOVE_ORDER.slice();
      TlSave.write();
    }
    if (TL_Q.has('ready')) {
      for (const id of Object.keys(TlSave.d.prep.styled)) TlSave.d.prep.styled[id] = { hair: true, makeup: true, outfit: true };
      if (TlSave.d.learned.length < 3) TlSave.d.learned = TL_LESSONS[0].moves.slice();
      const n = TlRules.slotCount(TlSave.d);
      TlSave.d.prep.routine = Array.from({ length: n }, (_, i) => TlSave.d.learned[i % TlSave.d.learned.length]);
      TlSave.write();
    }
    TlUI.measure();
    TlFx.init();
    TlShow.init();
    MsPad.init($('pad'));
    this.bindInput();
    window.addEventListener('resize', () => this.resize());
    const rooms = TlUI.preloadRooms();
    await TlIdols.init($('idolLayer'));
    await rooms;
    await Promise.all(TL_IDOLS.map((def, i) => TlIdols.applyLook(i, TlSave.d.looks[def.id])));
    document.body.classList.add('loaded');
    const scr = TL_Q.get('screen');
    if (scr === 'style') TlStyle.enter(0);
    else if (scr === 'practice') TlPractice.enterPicker();
    else if (scr === 'routine') TlRoutine.enter();
    else if (scr === 'show') TlShow.enter();
    else TlHub.enter();
    requestAnimationFrame((t) => this.loop(t));
  },

  resize() {
    TlUI.measure();
    TlFx.resize();
    const p = document.body.dataset.phase;
    if (p === 'hub') TlHub.layout();
    TlRoutine.layout();   // (Dance Practice lays itself out every frame: TlPractice.view)
  },

  loop(t) {
    const real = this.last ? Math.min(0.05, (t - this.last) / 1000) : 0;
    this.last = t;
    const dt = real * TL_SPEED;
    this.frame++;
    const p = document.body.dataset.phase;
    try {
      if (p === 'style') TlStyle.tick(dt);
      else if (p === 'lesson') TlPractice.tick(dt);
      else if (p === 'routine') TlRoutine.tick();
      else if (p === 'show') TlShow.tick(dt);
      TlFx.tick(real);
      if (this.frame % 30 === 0) TlIdols.checkCanvas();
      this.autoplay(dt);
      if (this.frame % 10 === 0 && document.body.classList.contains('debug')) this.debugLine();
    } catch (e) {
      this.errors.push(String(e && e.stack || e));
      console.error(e);
    }
    requestAnimationFrame((tt) => this.loop(tt));
  },

  debugLine() {
    const d = TlSave.d;
    const r = TlRules.readiness(d);
    $('debug').textContent = `${document.body.dataset.phase} lv${d.level} xp${d.xp} coins${d.coins} city${d.tour.done} ready${r.stageReady}/3 routine${r.filled}/${r.slots} `
      + `practice:${TlPractice.phase} show:${TlShow.phase} ${TlShow.hype ? `hype${TlShow.hype.value.toFixed(2)}` : ''}`;
  },

  bindInput() {
    // sound may only start from a real press
    window.addEventListener('pointerdown', () => TlAudio.unlock(), true);
    const touch = $('touch');
    const pos = (e) => {
      const r = $('stage').getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    let down = false;
    touch.addEventListener('pointerdown', (e) => {
      down = true;
      try { touch.setPointerCapture(e.pointerId); } catch (err) { /* a synthetic event has no pointer to capture */ }
      const [x, y] = pos(e);
      const p = document.body.dataset.phase;
      if (p === 'lesson') TlPractice.down(e.pointerId, x, y);
      else if (p === 'hub') TlHub.tap(x, y);
      else if (p === 'style') TlStyle.down(x, y);
      else if (p === 'show') TlShow.down(x, y);
    });
    touch.addEventListener('pointermove', (e) => {
      if (!down) return;
      const p = document.body.dataset.phase;
      if (p === 'lesson') TlPractice.move_(e.pointerId, ...pos(e));
      else if (p === 'show') TlShow.move(...pos(e));
      else if (p === 'style') TlStyle.move(...pos(e));
    });
    const up = (e) => {
      if (!down) return;
      down = false;
      if (document.body.dataset.phase === 'lesson') TlPractice.up(e.pointerId);
      else if (document.body.dataset.phase === 'style') TlStyle.up(...pos(e));
      else if (document.body.dataset.phase === 'show') TlShow.up();
    };
    touch.addEventListener('pointerup', up);
    touch.addEventListener('pointercancel', up);
  },

  // After a reward: a level-up popup naming what the new level opened, then `then`.
  afterLevel(levelBefore, then) {
    const now = TlSave.d.level;
    if (now <= levelBefore) { then(); return; }
    const opened = [];
    for (let l = levelBefore + 1; l <= now; l++) opened.push(...TlRules.unlocksAtLevel(l));
    const cards = opened.map((o) => `<div class="unlockCard" style="--c:${o.song.color}"><i>&#9835;</i><div>${o.song.name}<small>New song!</small></div></div>`).join('');
    TlAudio.sfxLevel();
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.3, 60);
    // the Hub's level star with the new level in it, then what it opened
    TlUI.popup(`<div class="luStar"><img src="tour-loop/assets/ui/level.webp" alt=""><i></i><b>${now}</b></div>
      <div class="title">LEVEL UP!</div>${cards}
      <div class="popBtns"><button class="btn" id="luOk">Yay!</button></div>`, { luOk: () => { TlUI.closePopup(); then(); } });
    if (TL_AUTO) this.autoPress('luOk', 1.5);
  },

  // ?autoplay presses things as a finger would: at the element's middle, through elementFromPoint, so
  // a layer covering a button stops it (calling the handler directly once hid such a bug). Returns
  // whether the element was hit; a miss is logged as an error.
  press(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    if (!hit || !(el === hit || el.contains(hit))) {
      this.errors.push(`autoplay: ${el.id || el.className} is covered by ${hit ? hit.id || hit.className : 'nothing'}`);
      return false;
    }
    hit.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 9 }));
    hit.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y, pointerId: 9 }));
    el.click();   // (the hit itself may be an SVG part, which has no click())
    return true;
  },
  // Presses a popup's button `sec` seconds (of game time) from now, if that popup is still open.
  autoPress(id, sec) {
    setTimeout(() => { if (TlUI.popupOpen() && $(id)) this.press($(id)); }, (sec * 1000) / TL_SPEED);
  },

  // ?autoplay: the menus. Lessons and the show drive themselves (practice.js, show.js).
  autoplay(dt) {
    if (!TL_AUTO || TlUI.popupOpen()) return;
    this.autoWait -= dt;
    if (this.autoWait > 0) return;
    this.autoWait = 0.9;
    const d = TlSave.d;
    const p = document.body.dataset.phase;
    const r = TlRules.readiness(d);
    if (p === 'hub') {
      const i = TlHub.leastReady();
      if (TlRules.hasNewLesson(d) || !r.hasMoves) this.press($('btnPractice'));
      else if (!r.allReady) this.press(i % 2 ? $('btnStyle') : $('idolPlates').children[i]);
      else if (!r.routineDone) this.press($('btnRoutine'));
      else this.press($('goLive'));
    } else if (p === 'style') {
      const def = TL_IDOLS[TlStyle.idol];
      const s = r.idols[TlStyle.idol];
      const cat = ['hair', 'makeup', 'outfit'].find((c) => !s[c]);
      if (!cat) {
        const other = r.idols.findIndex((x) => !x.ready);
        if (other >= 0) this.press($('styleIdols').children[other]);
        else this.press($('styleHome'));
        return;
      }
      if (TlStyle.cat !== cat) { this.press(document.querySelector(`.styleCat[data-c="${cat}"]`)); return; }
      const theme = TlRules.concert(d).theme;
      const items = TL_LOOKS[cat];
      const afford = (it) => TlSave.owns(it) || it.price <= d.coins;
      const pick = items.find((it) => TlRules.itemMatches(it, theme) && afford(it))
        || items.filter(afford).sort((a, b) => b.price - a.price)[0];
      const id = pick && d.looks[def.id][cat] !== pick.id ? pick.id : '';
      this.press(document.querySelector(`#styleGrid .item[data-id="${id}"]`));
    } else if (p === 'picker') {
      const open = TL_LESSONS.filter((l) => TlRules.lessonUnlocked(l, d.level));
      const l = open.find((x) => TlRules.lessonNew(x, d)) || open.find((x) => (d.lessonStars[x.id] || 0) < 3) || open[0];
      this.press(document.querySelector(`.lessonCard[data-id="${l.id}"]`));
    } else if (p === 'routine') {
      if (!r.routineDone && r.slots > 0) this.press($('btnRandom'));
      else this.press($('btnRoutineDone'));
    }
  },
};

window.__game = {
  get save() { return TlSave.d; },
  get phase() { return document.body.dataset.phase; },
  readiness: () => TlRules.readiness(TlSave.d),
  concert: () => TlRules.concert(TlSave.d),
  practice: TlPractice,
  show: TlShow,
  idols: TlIdols,
  widgetCounts: () => TlIdols.widgetCounts(),
  hubOverlaps: () => TlHub.overlaps(),
  routineOverlaps: () => TlRoutine.overlaps(),
  errors: TlMain.errors,
};
window.addEventListener('error', (e) => TlMain.errors.push(`${e.message} ${e.filename}:${e.lineno}`));
window.addEventListener('unhandledrejection', (e) => TlMain.errors.push(String(e.reason && e.reason.stack || e.reason)));

TlMain.boot();
