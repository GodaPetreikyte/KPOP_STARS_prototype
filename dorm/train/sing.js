// dorm/train/sing.js — SingGame (Mina, main vocal): Sing Along. Notes scroll in from the right as bars at different
// heights (pitches). Hold a finger down and slide it up or down: a glowing mic cursor at the left follows its height
// and a sung tone plays at that pitch. Keep the cursor inside each bar as it passes. Score = time on the notes ÷
// total note time. Drawn on one canvas; timed to the hub music's beat.

const SING_ROWS = [0, 2, 4, 7, 9];      // pitch rows, semitones above C5, bottom to top (a pentatonic scale)
const SING_BASE_HZ = 523.25;            // C5
const SING_SCROLL = 240;                // px per second the notes move left (tuning guess)
const SING_CURSOR_X = 0.3;              // share of screen width where the mic cursor sits
const SING_FIELD = [0.2, 0.74];         // top and bottom of the note field, share of screen height
const SING_TOLERANCE = 0.6;             // cursor within this many row gaps of a note counts (generous, tuning guess)
const SING_COLORS = ['#ff8fc7', '#ffb36b', '#fff59d', '#9fe3c8', '#8fb8ff'];
// Phrases: [row, beats] pairs. Kid-friendly shapes: steps, small jumps, repeated notes, long held notes.
const SING_PHRASES = [
  [[0, 2], [1, 2], [2, 2], [3, 4]],
  [[2, 2], [2, 2], [4, 4]],
  [[3, 2], [2, 2], [1, 2], [0, 4]],
  [[1, 3], [3, 3], [2, 4]],
  [[0, 1], [2, 1], [4, 2], [2, 4]],
];

const SingGame = {
  start(idol, onDone) {
    const g = SingGame;
    g.idol = idol; g.onDone = onDone;
    g.layer = TrainKit.layer('mg-sing');
    g.cv = UI.el('canvas', 'sing-cv');
    g.layer.appendChild(g.cv);
    g.ring = TrainKit.timerRing();
    g.layer.appendChild(g.ring.el);
    g.ctx = g.cv.getContext('2d');
    g.resize();
    g.clock = TrainKit.beatClock();
    g.duration = GAME_DATA.economy.miniGameSec;
    // Lay out phrases on the beat, one beat apart, two beats between phrases.
    g.notes = [];
    let b = 4, k = 0;
    while (true) {
      const ph = SING_PHRASES[k++ % SING_PHRASES.length];
      const len = ph.reduce((s, n) => s + n[1] + 1, 0);
      if (g.clock.beatTime(b + len) > g.duration - 1.5) break;
      for (const [row, beats] of ph) { g.notes.push({ row, t0: g.clock.beatTime(b), t1: g.clock.beatTime(b + beats), on: 0 }); b += beats + 1; }
      b += 1;
    }
    g.total = g.notes.reduce((s, n) => s + (n.t1 - n.t0), 0);
    g.onTime = 0;
    g.holding = false; g.fingerY = g.rowY(2); g.cursorY = g.fingerY;
    g.singing = false; g.over = false;
    g.layer.addEventListener('pointerdown', ev => { ev.preventDefault(); g.holding = true; g.fingerY = ev.clientY; });
    g.layer.addEventListener('pointermove', ev => { if (g.holding) g.fingerY = ev.clientY; });
    const up = () => { g.holding = false; Sfx.voice.stop(); };
    g.layer.addEventListener('pointerup', up); g.layer.addEventListener('pointercancel', up);
    idol.setIdle(GAME_DATA.anims.idle[1]);
    UI.say('Sing with Mina! Hold and slide to follow the notes!');
  },

  resize() {
    const g = SingGame, dpr = Math.min(2, devicePixelRatio || 1);
    g.cv.width = innerWidth * dpr; g.cv.height = innerHeight * dpr;
    g.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },

  // Screen y of a pitch row (0 = lowest).
  rowY(row) {
    const top = innerHeight * SING_FIELD[0], bottom = innerHeight * SING_FIELD[1];
    return bottom - (bottom - top) * row / (SING_ROWS.length - 1);
  },
  rowGap() { return innerHeight * (SING_FIELD[1] - SING_FIELD[0]) / (SING_ROWS.length - 1); },

  // Frequency for a screen y: rows map to the scale, in between slides smoothly.
  freqAt(y) {
    const r = Math.max(0, Math.min(SING_ROWS.length - 1, (SingGame.rowY(0) - y) / SingGame.rowGap()));
    const i = Math.min(SING_ROWS.length - 2, Math.floor(r)), f = r - i;
    const semi = SING_ROWS[i] + (SING_ROWS[i + 1] - SING_ROWS[i]) * f;
    return SING_BASE_HZ * Math.pow(2, semi / 12);
  },

  update(dt) {
    const g = SingGame;
    if (g.over) return;
    g.clock.advance(dt);
    const t = g.clock.t;
    g.ring.update(1 - t / g.duration);
    const top = g.rowY(SING_ROWS.length - 1) - g.rowGap() * 0.4, bottom = g.rowY(0) + g.rowGap() * 0.4;
    g.cursorY += (Math.max(top, Math.min(bottom, g.fingerY)) - g.cursorY) * Math.min(1, dt * 18);
    if (g.holding) Sfx.voice.start(g.freqAt(g.cursorY));
    // The note under the cursor now.
    const cur = g.notes.find(n => t >= n.t0 && t < n.t1);
    let onNote = false;
    if (cur && g.holding && Math.abs(g.cursorY - g.rowY(cur.row)) <= g.rowGap() * SING_TOLERANCE) {
      onNote = true; cur.on += dt; g.onTime += dt;
      if (Math.random() < dt * 14) UI.burst(innerWidth * SING_CURSOR_X, g.cursorY, { n: 2, spread: 40, size: 20, chars: ['✦', '♪'], colors: [SING_COLORS[cur.row], '#fff'] });
    }
    if (onNote !== g.singing) {
      g.singing = onNote;
      if (!g.idol.busy()) g.idol.setIdle(onNote ? GAME_DATA.anims.sing[0] : GAME_DATA.anims.idle[1]);
    }
    g.draw(t, cur, onNote);
    if (t >= g.duration) g.finish();
  },

  draw(t, cur, onNote) {
    const g = SingGame, c = g.ctx, W = innerWidth, H = innerHeight, cx = W * SING_CURSOR_X;
    c.clearRect(0, 0, W, H);
    const gap = g.rowGap(), barH = gap * 0.55;
    // Pitch rows.
    for (let r = 0; r < SING_ROWS.length; r++) {
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, g.rowY(r)); c.lineTo(W, g.rowY(r)); c.stroke();
    }
    // Note bars.
    for (const n of g.notes) {
      const x0 = cx + (n.t0 - t) * SING_SCROLL, x1 = cx + (n.t1 - t) * SING_SCROLL;
      if (x1 < -20 || x0 > W + 20) continue;
      const y = g.rowY(n.row), live = n === cur && onNote;
      c.fillStyle = SING_COLORS[n.row];
      c.globalAlpha = x1 < cx ? (n.on > (n.t1 - n.t0) * 0.5 ? 0.9 : 0.35) : 1;
      c.shadowColor = live ? '#fff' : SING_COLORS[n.row]; c.shadowBlur = live ? 30 : 12;
      g.roundRect(x0, y - barH / 2, Math.max(barH, x1 - x0), barH, barH / 2);
      c.fill();
      c.shadowBlur = 0; c.globalAlpha = 1;
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    }
    // The cursor line and the mic.
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.setLineDash([8, 10]);
    c.beginPath(); c.moveTo(cx, H * SING_FIELD[0] - gap); c.lineTo(cx, H * SING_FIELD[1] + gap); c.stroke(); c.setLineDash([]);
    c.globalAlpha = g.holding ? 1 : 0.55;
    c.fillStyle = onNote ? '#fff59d' : '#fff';
    c.shadowColor = onNote ? '#ffd54a' : '#ff8fc7'; c.shadowBlur = onNote ? 34 : 14;
    c.beginPath(); c.arc(cx, g.cursorY, 30, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.font = '34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('🎤', cx, g.cursorY + 2);
    c.globalAlpha = 1;
    if (!g.holding && t < 6) { c.font = '56px sans-serif'; c.fillText('👆', cx + 70, g.cursorY + 40 + Math.sin(t * 6) * 10); }
  },

  roundRect(x, y, w, h, r) {
    const c = SingGame.ctx;
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    c.lineTo(x + r, y + h); c.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); c.closePath();
  },

  finish() {
    const g = SingGame;
    g.over = true;
    Sfx.voice.stop();
    const ratio = g.total ? g.onTime / g.total : 1;
    g.layer.remove();
    g.onDone(TrainKit.starsFor(ratio), ratio);
  },

  // Test hook: hold on the current (or next) note's row.
  autoSteer() {
    const g = SingGame, t = g.clock.t;
    const n = g.notes.find(x => t < x.t1);
    g.holding = !!n;
    if (n) { g.fingerY = g.rowY(n.row); g.cursorY = g.fingerY; }
  },
};
