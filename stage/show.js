// stage/show.js — Show: what stage.html builds around the RhythmEngine: the trio on stage, the tap
// catcher, hit reactions, the HUD (fan meter with rank marks, score, Style ★), the girls' portraits with Concept
// badges, the combo events (Center Moment, Formation, Killing Part), the music-video camera director, the show
// card before the start, and the photocard pick. The crowd lives in stage/crowd.js (Crowd).

const SHOW_PORTRAIT = { w: 96, h: 96 };
const SHOW_SHOT_BEATS = 8;          // beats per camera shot (tuning guess)
const SHOW_FORMATION_SHOT_BEATS = 4; // faster cuts during a Formation (tuning guess)
const SHOW_KILLING_SEC = 3.2;       // how long the Killing Part freeze lasts (tuning guess)
const SHOW_GRADE_TEXT = { perfect: 'PERFECT!', great: 'GREAT!', good: 'GOOD' };

function showLerp(a, b, k) { return a + (b - a) * k; }
function showEase(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }

// Camera shots. Each returns the view at progress p (0..1) through the shot: { x, y, zoom, rot (deg), mirror }.
// s.g = the girl the shot is about; s.L, s.C, s.R = the left, centre and right idols.
const SHOW_SHOTS = {
  wide:    (p, s) => ({ x: s.W / 2, y: s.H / 2, zoom: 1 + 0.06 * p }),
  push:    (p, s) => ({ x: s.C.x, y: s.C.y - s.C.height * 0.5, zoom: 1.05 + 0.35 * showEase(p) }),
  pan:     (p, s) => ({ x: showLerp(s.L.x, s.R.x, showEase(p)), y: s.C.y - s.C.height * 0.62, zoom: 1.6 }),
  panBack: (p, s) => ({ x: showLerp(s.R.x, s.L.x, showEase(p)), y: s.C.y - s.C.height * 0.62, zoom: 1.6 }),
  close:   (p, s) => ({ x: s.g.x + (p - 0.5) * 24, y: s.g.y - s.g.height * 0.76, zoom: 2.15 + 0.1 * p }),
  center:  (p, s) => ({ x: s.g.x, y: s.g.y - s.g.height * 0.74, zoom: 2.0 + 0.5 * showEase(Math.min(1, p * 2)) }),
  dutch:   (p, s) => ({ x: s.g.x, y: s.g.y - s.g.height * 0.62, zoom: 1.75, rot: -6 + 2 * p }),
  crane:   (p, s) => ({ x: s.g.x, y: s.g.y - s.g.height * showLerp(0.28, 0.74, showEase(p)), zoom: 1.65 }),
  duo:     (p, s) => ({ x: (s.g.x + s.C.x) / 2 + 1, y: s.C.y - s.C.height * 0.6, zoom: 1.45 + 0.08 * p }),
  mirror:  (p, s) => ({ x: s.W / 2, y: s.C.y - s.C.height * 0.5, zoom: 1.25 + 0.1 * p, mirror: true }),
  killing: (p, s) => ({ x: s.W / 2, y: s.C.y - s.C.height * 0.55, zoom: 1.15 + 0.12 * showEase(p) }),
};
const SHOW_SEQUENCE = ['wide', 'close', 'pan', 'dutch', 'push', 'crane', 'mirror', 'close', 'duo', 'panBack', 'close', 'wide'];
const SHOW_SOLO_SEQUENCE = ['close', 'crane', 'dutch', 'wide', 'close', 'mirror'];
const SHOW_FORMATION_SEQUENCE = ['close', 'dutch', 'mirror', 'close', 'push', 'close', 'duo', 'wide'];

const Show = {
  engine: null,
  idols: {},
  portraits: {},
  spot: null,            // girl id in the spotlight (solo sections), or null
  shot: null,            // { name, girl, i, t0, len }
  force: null,           // a shot to cut to next: { name, girl, until }
  view: { rot: 0, mirror: false },
  punch: 0,              // extra zoom that decays (combo events)
  formationOn: false,
  centerTurn: 0,         // whose Center Moment is next
  concept: [],           // girl ids with the Concept badge (Style)
  scoreBase: 0,          // points from earlier songs (multi-song shows)
  meterNotes: 0,         // notes in the whole show for the fan meter (0 = this engine's notes)
  shownScore: 0,
  best: null,            // best close-up so far: { girl, hits, anim, t, look }
  onEvent: null,         // optional hook (kind) for each combo event
  shotHits: 0,

  build(ui) {
    Show.catcher = UI.el('div', 'tap-catcher');
    Show.catcher.addEventListener('pointerdown', ev => { ev.preventDefault(); Show.tap(ev); });
    ui.appendChild(Show.catcher);
    Show.trackLayer = UI.el('div', 'target-layer');
    ui.appendChild(Show.trackLayer);
    Show.comboEl = UI.el('div', 'combo-meter hidden', { 'data-say': 'Combo' },
      UI.el('div', 'cm-num', { text: '0' }), UI.el('div', 'cm-next'), UI.el('div', 'cm-bar', null, UI.el('div', 'cm-fill')));
    ui.appendChild(Show.comboEl);
    // Fan meter (top middle): score against an all-Perfect run, with the rank marks. Reaching C passes the show.
    const eco = GAME_DATA.economy, top = eco.ranks[0].min;
    Show.meterFill = UI.el('div', 'fm-fill');
    const bar = UI.el('div', 'fm-bar', null, Show.meterFill);
    for (const r of eco.ranks) if (r.min > 0) {
      const mark = UI.el('div', 'fm-mark' + (r.id === 'C' ? ' pass' : ''), null, UI.el('span', 'rank-' + r.id, { text: r.id }));
      mark.style.left = (r.min / top * 100) + '%';
      bar.appendChild(mark);
    }
    Show.meterEl = UI.el('div', 'fan-meter hidden', { 'data-say': 'Fan meter. Reach the C to win the show!' },
      UI.el('span', 'fm-ico', { text: '♥' }), bar);
    Show.scoreNum = UI.el('div', 'score-num', { text: '0' });
    Show.styleChip = UI.el('div', 'score-style');
    Show.scoreEl = UI.el('div', 'score-box hidden', { 'data-say': 'Score' }, Show.scoreNum, Show.styleChip);
    ui.append(Show.meterEl, Show.scoreEl);
    Show.letterbox = UI.el('div', 'letterbox');
    ui.appendChild(Show.letterbox);
    // The girls' faces; a Concept badge when a girl is dressed fully for the theme.
    Show.portraitsEl = UI.el('div', 'power-portraits');
    ui.appendChild(Show.portraitsEl);
    for (const g of GAME_DATA.girls) {
      Show.idols[g.id] = Rig.makeIdol(g.id, Save.data.currentLooks[g.id], { anim: GAME_DATA.anims.idle[1] });
      const p = UI.el('div', 'power-portrait', { 'data-say': g.name });
      p.style.setProperty('--girl', g.color);
      p.append(UI.el('div', 'pp-face'), UI.el('div', 'pp-concept', { text: 'CONCEPT' }));
      Show.portraits[g.id] = p;
      Show.portraitsEl.appendChild(p);
    }
    Show.layout();
    window.addEventListener('resize', Show.layout);
  },

  // Faces for the portraits, drawn once the rig can render.
  drawPortraits() {
    for (const g of GAME_DATA.girls) {
      const face = Show.portraits[g.id].querySelector('.pp-face');
      face.innerHTML = '';
      face.appendChild(Rig.portrait(g.id, Show.idols[g.id].look, GAME_DATA.anims.idle[0], 0.2, SHOW_PORTRAIT.w * 2, SHOW_PORTRAIT.h * 2, { zoom: 2.3, focus: 0.86 }));
    }
  },

  // style: a Progress.style() result for the current looks.
  setStyle(style) {
    Show.concept = style.concept;
    for (const g of GAME_DATA.girls) Show.portraits[g.id].classList.toggle('concept', style.concept.includes(g.id));
    Show.styleChip.textContent = '★'.repeat(style.stars) + '☆'.repeat(5 - style.stars) + '  ×' + style.mult.toFixed(1);
    Show.styleChip.classList.toggle('on', style.stars > 0);
  },

  layout() {
    const W = innerWidth, H = innerHeight;
    const solo = Show.spot;
    const others = GAME_DATA.girls.map(g => g.id).filter(id => id !== solo);
    GAME_DATA.girls.forEach((g, i) => {
      const idol = Show.idols[g.id], isSpot = solo === g.id;
      idol.x = W * (!solo ? [0.3, 0.5, 0.7][i] : (isSpot ? 0.5 : (others.indexOf(g.id) === 0 ? 0.27 : 0.73)));
      idol.y = H * (solo && !isSpot ? 0.69 : 0.72);
      idol.height = H * (isSpot ? 0.56 : (solo ? 0.42 : 0.5));
      idol.z = isSpot ? 2 : (i === 1 ? 1 : 0);
      idol.shade = solo && !isSpot ? 0.6 : 1;
    });
  },

  setSpot(girlId) { Show.spot = girlId; Show.layout(); Show.shot = null; },

  attach(engine) {
    Show.engine = engine;
    engine.opts.onCombo = Show.onCombo;
    engine.opts.onMiss = Show.onMiss;
    Show.shot = null;
    for (const el of [Show.comboEl, Show.meterEl, Show.scoreEl]) el.classList.remove('hidden');
    Skills.attach(engine);
    Show.onCombo(0);
    Show.hud();
  },

  // Fan meter and score, every frame.
  hud() {
    const e = Show.engine;
    if (!e) return;
    const top = GAME_DATA.economy.ranks[0].min;
    const ratio = Show.ratio();
    // Every write below is skipped when nothing changed: the HUD ran each frame and rewrote unchanged text and
    // widths, relaying out the HUD every frame, which showed as UI flicker on phones.
    const fill = Math.min(100, ratio / top * 100).toFixed(1) + '%';
    if (Show.meterFill.style.width !== fill) Show.meterFill.style.width = fill;
    const passed = Progress.rankFor(ratio).pass;
    if (Show.meterEl.classList.contains('passed') !== passed) Show.meterEl.classList.toggle('passed', passed);
    const target = Show.scoreBase + e.score;
    Show.shownScore = Math.round(Show.shownScore + (target - Show.shownScore) * 0.25);
    const text = Show.shownScore.toLocaleString('en');
    if (Show.scoreNum.textContent !== text) Show.scoreNum.textContent = text;
  },

  // Score against an all-Perfect run of the whole show (meterNotes: every song's notes in a multi-song show), so the meter
  // fills over the song and ends on the rank.
  ratio() {
    const e = Show.engine, notes = Show.meterNotes || e.notes.length;
    return notes ? (Show.scoreBase + e.score) / (notes * GAME_DATA.economy.notePoints) : 0;
  },

  tap(ev) {
    const e = Show.engine;
    if (!e || !e.running) return;
    if (!e.tap(ev.clientX, ev.clientY)) {
      const r = UI.el('div', 'tap-ripple');
      r.style.left = ev.clientX + 'px'; r.style.top = ev.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 350);
    }
  },

  // ---- engine callbacks ----
  onHit(note, grade, at) {
    const g = Progress.girl(note.girl), big = Show.formationOn;
    if (grade === 'good') Sfx.good(); else Sfx.great();
    if (grade === 'perfect') Sfx.tone(1320, 0.08, { type: 'sine', vol: 0.12 });
    StageFx.grade(note.saved ? 'SAVE!' : SHOW_GRADE_TEXT[grade], at.x, at.y - 50, note.saved ? 'save' : grade);
    UI.burst(at.x, at.y, { n: big ? 12 : 7, spread: big ? 120 : 80, colors: [g.color, '#fff', '#fff59d'] });
    const ring = UI.el('div', 'hit-ring');
    ring.style.left = at.x + 'px'; ring.style.top = at.y + 'px'; ring.style.setProperty('--c', g.color);
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 450);
    Crowd.onHit(g.color);
    if (Show.shot && Show.shot.name === 'close') Show.shotHits++;
  },

  onMiss(note, at) {
    StageFx.grade('MISS', at.x, at.y - 30, 'miss');
    Sfx.soft();
    document.body.classList.remove('hurt'); void document.body.offsetWidth; document.body.classList.add('hurt');
    Crowd.onMiss();
  },

  // ---- combo events ----
  // Next event at or after combo n: { at, kind }.
  nextEvent(n) {
    const ev = GAME_DATA.economy.comboEvents;
    const marks = [ev.center, ev.formation, ev.cycle].sort((a, b) => a - b);
    const base = Math.floor(n / ev.cycle) * ev.cycle;
    for (const m of marks) if (base + m > n) return { at: base + m, kind: m === ev.cycle ? 'killing' : (m === ev.center ? 'center' : 'formation') };
    return { at: base + ev.cycle + marks[0], kind: 'center' };
  },

  onCombo(n) {
    const el = Show.comboEl, ev = GAME_DATA.economy.comboEvents;
    el.querySelector('.cm-num').textContent = n;
    const next = Show.nextEvent(n), prevAt = Math.max(0, [0, ev.center, ev.formation].map(m => Math.floor(n / ev.cycle) * ev.cycle + m).filter(m => m <= n).pop() || 0);
    el.querySelector('.cm-fill').style.width = Math.min(100, (n - prevAt) / Math.max(1, next.at - prevAt) * 100) + '%';
    el.querySelector('.cm-next').textContent = { center: '🫰', formation: '💫', killing: '👑' }[next.kind];
    el.classList.toggle('hot', n >= ev.center);
    if (n === 0) return;
    UI.bump(el);
    const m = n % ev.cycle;
    if (m === ev.killing) Show.killingPart(n);
    else if (m === ev.formation) Show.formation(n);
    else if (m === ev.center) Show.centerMoment(n);
  },

  // Combo 15, 65, …: one girl steps to the centre and does her signature to the camera.
  // A girl with the Concept badge gets the bigger version (more hearts, more fans won).
  centerMoment(n) {
    const e = Show.engine;
    const g = GAME_DATA.girls[Show.centerTurn++ % 3], idol = Show.idols[g.id];
    const concept = Show.concept.includes(g.id);
    idol.oneShot(g.center, null, 0.05);
    Show.force = { name: 'center', girl: g.id, until: e.t + 2.6 };
    Show.shot = null;
    Show.punch = 0.15;
    UI.shout(g.name + ' ♥', { cls: 'shout-center', life: 1500 });
    if (concept) setTimeout(() => UI.shout('✦ CONCEPT! ✦', { cls: 'shout-concept', life: 1300 }), 500);
    UI.say(g.name + '!');
    Sfx.sparkle(); Sfx.fanfare();
    setTimeout(() => {
      const s = Show.toScreen(idol.x, idol.y - idol.height * 0.75);
      UI.burst(s.x, s.y, { n: concept ? 30 : 16, spread: concept ? 300 : 200, size: 38, chars: ['♥', '❤', '♡'], colors: [g.color, '#fff', '#ff5fb8'], life: 1400 });
    }, 300);
    Crowd.wave(concept ? 3 : 1, g.color);
    if (Show.onEvent) Show.onEvent('center');
    Skills.onEvent('center');
  },

  // Combo 30, 80, …: Formation. All three dance the same choreography, rainbow lights, fast cuts, +20% points.
  formation(n) {
    const e = Show.engine;
    e.startFormation();
    Show.formationOn = true;
    document.body.classList.add('fever');
    UI.shout('✦ FORMATION! ✦', { cls: 'shout-fever', life: 1600 });
    Sfx.power();
    Show.confetti(50);
    Show.punch = 0.25;
    Show.syncDance(GAME_DATA.anims.dance[Math.floor(n / GAME_DATA.economy.comboEvents.cycle) % GAME_DATA.anims.dance.length]);
    Show.shot = null;
    Crowd.wave(2);
    if (Show.onEvent) Show.onEvent('formation');
    Skills.onEvent('formation');
    UI.say('Formation!');
  },

  endFormation() {
    Show.formationOn = false;
    document.body.classList.remove('fever');
    Show.shot = null;
  },

  // Combo 50, 100, …: the Killing Part. Black bars, a wide hero shot, all three hit the pose together, fireworks,
  // a name banner and a big crowd wave.
  killingPart(n) {
    const e = Show.engine;
    document.body.classList.add('killing');
    Show.letterbox.innerHTML = '';
    Show.letterbox.appendChild(UI.el('div', 'kp-banner', { text: '★ KPOP STARS ★' }));
    setTimeout(() => document.body.classList.remove('killing'), SHOW_KILLING_SEC * 1000);
    UI.say('Killing part!');
    Sfx.power(); Sfx.fanfare();
    GAME_DATA.girls.forEach((g, i) => {
      const idol = Show.idols[g.id];
      idol.oneShot(GAME_DATA.anims.vcheer, null, 0.05);
      setTimeout(() => idol.oneShot(GAME_DATA.anims.poses[i % GAME_DATA.anims.poses.length], null, 0.1), 1300);
    });
    for (let i = 0; i < 7; i++) setTimeout(() => {
      const x = innerWidth * (0.12 + Math.random() * 0.76), y = innerHeight * (0.14 + Math.random() * 0.32);
      UI.burst(x, y, { n: 24, spread: 180, size: 34, chars: ['✦', '★', '✧', '•'], colors: ['#fff59d', '#ff8fc7', '#8fe3ff', '#c9a7ff', '#fff'], life: 1300 });
      Sfx.tone(300 + Math.random() * 300, 0.4, { type: 'sawtooth', vol: 0.06, slide: 3 });
    }, 300 + i * 260);
    StageFx.flash('#fff59d');
    Show.confetti(70);
    Show.punch = 0.3;
    Show.force = { name: 'killing', girl: 'dancer', until: e.t + SHOW_KILLING_SEC };
    Show.shot = null;
    Crowd.wave(4);
    if (Show.onEvent) Show.onEvent('killing');
    Skills.onEvent('killing');
  },

  confetti(count) {
    const colors = ['#ff8fc7', '#8fe3ff', '#fff59d', '#c9a7ff', '#b6f29a', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const c = UI.el('div', 'confetti');
      c.style.left = (Math.random() * 100) + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
      c.style.animationDelay = (Math.random() * 0.4) + 's';
      c.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
      c.style.setProperty('--spin', (Math.random() * 900 - 450) + 'deg');
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3500);
    }
  },

  // All three girls start the same clip at the same moment: synchronised choreography.
  syncDance(name) {
    for (const g of GAME_DATA.girls) {
      const idol = Show.idols[g.id];
      idol.idleName = name;
      idol.current = null;
      idol.play(name, true, 0.1);
    }
  },

  // ---- the music-video director ----
  update(dt) {
    const e = Show.engine;
    Show.hud();
    Skills.update();
    if (!e || !e.running) return;
    Crowd.update(Show.ratio(), dt);
    if (Show.formationOn && !e.formation()) Show.endFormation();
    const len = (Show.formationOn ? SHOW_FORMATION_SHOT_BEATS : SHOW_SHOT_BEATS) * e.beat;
    if (!Show.shot || e.t >= Show.shot.t0 + Show.shot.len) Show.nextShot(e.t, len);
    const sh = Show.shot;
    const p = Math.max(0, Math.min(1, (e.t - sh.t0) / sh.len));
    const byX = GAME_DATA.girls.map(g => Show.idols[g.id]).sort((a, b) => a.x - b.x);
    const s = { W: innerWidth, H: innerHeight, L: byX[0], C: byX[1], R: byX[2], g: Show.idols[sh.girl] };
    const v = SHOW_SHOTS[sh.name](p, s);
    // Beat pulse in a Formation, punch from combo events.
    Show.punch *= Math.exp(-dt * 4);
    let pulse = 0;
    if (Show.formationOn) { const ph = (((e.t - e.beats.offset) / e.beat) % 1 + 1) % 1; pulse = 0.05 * Math.exp(-ph * 6); }
    const zoom = v.zoom * (1 + Show.punch + pulse);
    Rig.focus(v.x, v.y, zoom, true);
    Show.applyView(v.rot || 0, !!v.mirror, zoom, v.x, v.y);
  },

  nextShot(t, len) {
    const prev = Show.shot;
    const i = prev ? prev.i + 1 : 0;
    let name, girl, forced = false;
    if (Show.force && t < Show.force.until) { name = Show.force.name; girl = Show.force.girl || 'dancer'; len = Show.force.until - t; Show.force = null; forced = true; }
    else {
      const seq = Show.formationOn ? SHOW_FORMATION_SEQUENCE : (Show.spot ? SHOW_SOLO_SEQUENCE : SHOW_SEQUENCE);
      name = seq[i % seq.length];
      girl = Show.spot || GAME_DATA.girls[Math.floor(i / 2) % 3].id;
    }
    // A close-up that just ended can become the photocard.
    if (prev && (prev.name === 'close' || prev.name === 'center') && (!Show.best || Show.shotHits >= Show.best.hits)) {
      const idol = Show.idols[prev.girl];
      Show.best = { girl: prev.girl, hits: Show.shotHits, anim: idol.current, t: idol.clock % 2, look: JSON.parse(JSON.stringify(idol.look)) };
    }
    Show.shotHits = 0;
    Show.shot = { name, girl, i, t0: t, len };
    // Clips change on the cut, staggered between the girls (a Formation keeps them in sync; events play their own).
    if (!Show.formationOn && !forced) GAME_DATA.girls.forEach((g, k) => {
      const list = g.id === 'singer' && i % 2 ? GAME_DATA.anims.sing : GAME_DATA.anims.dance;
      Show.idols[g.id].setIdle(list[(i + k * 2) % list.length]);
    });
    // No white flash on the cut: on phones a full-screen flash every few seconds read as flicker.
  },

  // Dutch angle and mirrored reverse shots turn the scenery and the rig canvas together; the scenery also follows
  // the camera a little (parallax), so cuts read as a real camera moving.
  applyView(rot, mirror, zoom, fx, fy) {
    const W = innerWidth, H = innerHeight;
    Show.view = { rot, mirror };
    const turn = `translate(${W / 2}px, ${H / 2}px) rotate(${rot}deg) scaleX(${mirror ? -1 : 1}) translate(${-W / 2}px, ${-H / 2}px)`;
    Rig.canvas.style.transform = turn;
    const sz = 1 + (zoom - 1) * 0.35, cx = W / 2 + (fx - W / 2) * 0.35, cy = H / 2 + (fy - H / 2) * 0.35;
    document.getElementById('scene').style.transform = `${turn} translate(${W / 2}px, ${H / 2}px) scale(${sz}) translate(${-cx}px, ${-cy}px)`;
  },

  resetView() {
    Rig.resetCamera(false);
    Rig.canvas.style.transform = '';
    document.getElementById('scene').style.transform = '';
    Show.view = { rot: 0, mirror: false };
  },

  // A rig point on screen, including the dutch angle and the mirror.
  toScreen(x, y) {
    const s = Rig.toScreen(x, y), W = innerWidth, H = innerHeight;
    let dx = s.x - W / 2;
    const dy = s.y - H / 2;
    if (Show.view.mirror) dx = -dx;
    const a = Show.view.rot * Math.PI / 180;
    return { x: W / 2 + dx * Math.cos(a) - dy * Math.sin(a), y: H / 2 + dx * Math.sin(a) + dy * Math.cos(a) };
  },

  photocard() {
    if (Show.best) return Show.best;
    const g = GAME_DATA.girls[Math.floor(Math.random() * 3)].id, idol = Show.idols[g];
    return { girl: g, anim: idol.current, t: 0.5, look: JSON.parse(JSON.stringify(idol.look)) };
  },

  // The show card before the start: the comeback, its theme, Style ★ with the multiplier, and the difficulty.
  // concept: name; vibe: tag list; style: Progress.style() result; level: difficulty 1..5; color: concept colour.
  showCard(concept, vibe, style, level, color) {
    const box = UI.el('div', 'prep-card');
    box.style.setProperty('--c', color || '#ff8fc7');
    box.appendChild(UI.el('div', 'prep-concept', { 'data-say': concept, text: concept }));
    const row = UI.el('div', 'prep-style', { 'data-say': 'Style ' + style.stars + ' stars' });
    const chips = UI.el('div', 'prep-chips');
    for (const v of vibe) chips.appendChild(UI.vibeChip(v));
    row.append(chips, UI.el('div', 'prep-stars', { text: '★'.repeat(style.stars) + '☆'.repeat(5 - style.stars) }),
      UI.el('b', 'prep-mult', { text: '×' + style.mult.toFixed(1) }),
      UI.el('div', 'prep-level', { 'data-say': 'Difficulty ' + level, text: '⚡'.repeat(level) }));
    box.appendChild(row);
    // The trio's passive skills and their training levels.
    const skills = UI.el('div', 'prep-skills');
    for (const g of GAME_DATA.girls) {
      const lv = Progress.trainLevel(g.id);
      const s = UI.el('div', 'prep-skill' + (lv ? '' : ' off'), { 'data-say': g.skill.name + ' level ' + lv });
      s.style.setProperty('--girl', g.color);
      s.append(UI.el('span', 'ps-ico', { text: g.skill.icon }), UI.el('span', 'ps-lv', { text: lv ? '★'.repeat(lv) : '—' }));
      skills.appendChild(s);
    }
    box.appendChild(skills);
    return box;
  },

  // The end of a show: cheer when passed, a little sad when not.
  endScene(passed) {
    if (Show.formationOn) Show.endFormation();
    document.body.classList.remove('killing');
    GAME_DATA.girls.forEach((g, i) => {
      const idol = Show.idols[g.id];
      idol.setIdle(GAME_DATA.anims.pose[i]);
      idol.oneShot(passed ? GAME_DATA.anims.cheer[i % GAME_DATA.anims.cheer.length] : GAME_DATA.anims.shy[0]);
    });
    Show.resetView();
    Show.comboEl.classList.add('hidden');
  },

  cheerAll() { Show.endScene(true); },
};
