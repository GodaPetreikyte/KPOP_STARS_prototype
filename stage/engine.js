// stage/engine.js — RhythmEngine: targets pop up around the screen on the beat. Each target has a ring that shrinks
// onto it and a little comet that flies in from the edge; tap the target when the ring closes. Used by stage.html.
// Grades Perfect / Great / Good / Miss score points (× combo bonus, Formation and style); the song
// always plays to the end and the rank (score against an all-Perfect run) decides a pass. Numbers: GAME_DATA.economy.
// Difficulty (lead time, note gap) comes from opts.level. Notes inside opts.chants are fan-chant notes.

const RHYTHM_MAX_GAP = 2.4;         // s: a beat is forced after this long without a note (tuning guess)
const RHYTHM_STRENGTH = 5;          // 0..9 onset strength a beat needs to carry a note (tuning guess)
const RHYTHM_FIRST_NOTE = 3.0;      // s into the song before the first note (tuning guess)
const RHYTHM_END_PAD = 4.0;         // s before the end with no notes (tuning guess)
const RHYTHM_MUSIC_SNAP = 0.06;     // s drift before the clock snaps to the music
const RHYTHM_TARGET_VMIN = 0.15;    // target diameter as a share of the short screen side (tuning guess)
const RHYTHM_TARGET_PX = [100, 150]; // target diameter clamp in px; 64 px is the spec's minimum tap size
const RHYTHM_HIT_SLACK = 1.35;      // hit radius = target radius × this, forgiving for small fingers (tuning guess)
const RHYTHM_SAFE = { left: 0.1, right: 0.84, top: 0.2, bottom: 0.68 };  // where targets may appear, share of screen
const RHYTHM_FLOW = 0.32;           // how far the next target sits, share of screen width per second of gap (tuning guess)
const RHYTHM_ICONS = { singer: '♪', dancer: '★', rapper: '♥' };

// Small seeded random so a song always lays out the same way.
function RhythmRng(seedText) {
  let a = 0;
  for (const ch of seedText) a = (a * 31 + ch.charCodeAt(0)) | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class RhythmEngine {
  // opts: { songId, lengthSec?, layer (DOM element for targets), onHit(note, grade, pos), onMiss(note, pos),
  //         onCombo(n), onEnd(), noteFrom?, noteTo?, level? 1..5, style? score multiplier, chants? [{ t0, t1 }] }
  constructor(opts) {
    this.opts = opts;
    const eco = GAME_DATA.economy, lv = Math.max(1, Math.min(5, opts.level || 1)) - 1;
    this.level = lv + 1;
    this.lead = eco.levels.leadSec[lv];
    this.minGap = eco.levels.minGap[lv];
    this.style = opts.style || 1;
    const w = eco.timingWindowsMs;
    this.win = { perfect: w.perfect / 1000, great: w.great / 1000, good: w.good / 1000 };
    this.score = 0;
    this.counts = { perfect: 0, great: 0, good: 0, miss: 0 };
    this.formationUntil = -1;   // song time a Formation (combo event) bonus lasts to
    // Passive skill effects (stage/skills.js sets them): Golden Voice points × goldenMult until goldenUntil;
    // Perfect Step makes every hit Perfect until perfectUntil; Rhyme Save turns the next `saves` misses into Goods.
    this.buffs = { goldenUntil: -1, goldenMult: 1, perfectUntil: -1, saves: 0 };
    this.song = Progress.song(opts.songId);
    this.beats = SONG_BEATS[opts.songId];
    this.length = opts.lengthSec || this.song.lengthSec;
    this.beat = 60 / this.beats.bpm;
    this.t = 0;
    this.running = false;
    this.ended = false;
    this.autoRatio = null;
    this.hits = 0;
    this.greats = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.notes = this.buildChart();
    this.layoutNotes();
    for (const n of this.notes) n.chant = !!(opts.chants && opts.chants.some(c => n.t >= c.t0 && n.t < c.t1));
    this.layer = opts.layer;
  }

  // Notes on beats with strong onsets, at least this.minGap apart, at most RHYTHM_MAX_GAP apart.
  buildChart() {
    const b = this.beats, notes = [];
    const from = Math.max(RHYTHM_FIRST_NOTE, this.opts.noteFrom || 0);
    const to = Math.min(this.length - RHYTHM_END_PAD, this.opts.noteTo || Infinity);
    let last = -Infinity;
    for (let i = 0; i < b.halfBeats.length; i += 2) {          // whole beats only
      const t = b.offset + i * this.beat / 2;
      if (t < from) continue;
      if (t > to) break;
      const strength = Number(b.halfBeats[i]);
      const gap = t - last;
      if (gap < this.minGap) continue;
      if (strength >= RHYTHM_STRENGTH || gap >= RHYTHM_MAX_GAP) {
        notes.push({ t, i: notes.length, state: 'wait', girl: GAME_DATA.girls[Math.floor(notes.length / 4) % 3].id, el: null });
        last = t;
      }
    }
    return notes;
  }

  // Positions (fx, fy in 0..1 of the safe box) that flow from one target to the next, with a circle now and then.
  layoutNotes() {
    const rnd = RhythmRng(this.opts.songId + (this.opts.noteFrom || ''));
    let x = 0.5, y = 0.5, dir = rnd() * Math.PI * 2, circle = null;
    this.notes.forEach((n, k) => {
      const gap = k ? n.t - this.notes[k - 1].t : 1;
      if (circle) {
        circle.a += Math.PI / 3;
        x = circle.cx + Math.cos(circle.a) * circle.r; y = circle.cy + Math.sin(circle.a) * circle.r * 1.4;
        if (--circle.left <= 0) circle = null;
      } else if (k % 12 === 6 && rnd() < 0.6) {
        circle = { cx: 0.5, cy: 0.5, r: 0.2, a: rnd() * Math.PI * 2, left: 5 };
        x = circle.cx + Math.cos(circle.a) * circle.r; y = circle.cy + Math.sin(circle.a) * circle.r * 1.4;
      } else {
        dir += (rnd() - 0.5) * 1.6;
        const step = Math.max(0.16, Math.min(0.34, gap * RHYTHM_FLOW));
        x += Math.cos(dir) * step; y += Math.sin(dir) * step * 1.4;
        if (x < 0 || x > 1) { dir = Math.PI - dir; x = Math.max(0, Math.min(1, x)); }
        if (y < 0 || y > 1) { dir = -dir; y = Math.max(0, Math.min(1, y)); }
      }
      n.fx = x; n.fy = y;
      // The comet comes in from the screen edge on the far side of the centre.
      const a = Math.atan2(y - 0.5, x - 0.5) + (rnd() - 0.5) * 0.8;
      n.from = { a, bend: (rnd() < 0.5 ? -1 : 1) * (0.15 + rnd() * 0.2) };
    });
  }

  targetSize() {
    const d = Math.min(innerWidth, innerHeight) * RHYTHM_TARGET_VMIN;
    return Math.max(RHYTHM_TARGET_PX[0], Math.min(RHYTHM_TARGET_PX[1], d));
  }

  // Screen position (CSS px) of a note.
  pos(n) {
    const W = innerWidth, H = innerHeight, s = RHYTHM_SAFE;
    return { x: W * (s.left + n.fx * (s.right - s.left)), y: H * (s.top + n.fy * (s.bottom - s.top)) };
  }

  start() {
    this.running = true;
    Music.play(this.song.audio, { loop: false, startAt: 0 });
    Music.lastTime = 0;
  }

  // Song clock: frame time, pulled onto the music when it is playing (and the loop is not being stepped by hand).
  advance(dt) {
    this.t += dt;
    const el = Music.el;
    if (el && !el.paused && !Loop.paused && this.autoRatio === null) {
      const mt = Music.time();
      if (Math.abs(mt - this.t) > RHYTHM_MUSIC_SNAP) this.t = mt;
    }
  }

  update(dt) {
    if (!this.running || this.ended) return;
    this.advance(dt);
    const t = this.t, good = this.win.good;
    for (const n of this.notes) {
      if (n.state !== 'wait') continue;
      if (n.t - t > this.lead) break;
      if (!n.el) this.spawn(n);
      this.draw(n, t);
      if (this.autoRatio !== null && t >= n.t) {
        if (((n.i * 0.6180339) % 1) < this.autoRatio) this.judge(n, 0); else this.miss(n);
      } else if (t > n.t + good) this.miss(n);
    }
    if (t >= this.length) this.finish();
  }

  spawn(n) {
    const g = Progress.girl(n.girl), size = this.targetSize();
    n.el = UI.el('div', 'rh-target' + (this.formation() ? ' fever' : '') + (n.chant ? ' chant' : ''), null,
      UI.el('div', 'rh-approach'), UI.el('div', 'rh-core', null, UI.el('span', '', { text: RHYTHM_ICONS[n.girl] || '★' })));
    n.el.style.setProperty('--c', g.color);
    n.el.style.width = n.el.style.height = size + 'px';
    n.comet = UI.el('div', 'rh-comet', { text: RHYTHM_ICONS[n.girl] || '★' });
    n.comet.style.setProperty('--c', g.color);
    if (n.i < 2 && !Save.data.gigsDone.length) n.el.appendChild(UI.el('div', 'rh-hand', { text: '👆' }));   // first show: tap the target itself
    this.layer.append(n.el, n.comet);
    n.size = size;
  }

  // Per frame: the target fades in, its ring shrinks onto it, the comet flies along a curve and lands on the beat.
  draw(n, t) {
    const p = Math.max(0, Math.min(1, 1 - (n.t - t) / this.lead));   // 0 = just spawned, 1 = on the beat
    const { x, y } = this.pos(n);
    n.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.6 + 0.4 * Math.min(1, p * 3)})`;
    n.el.style.opacity = Math.min(1, p * 2.5);
    n.el.firstChild.style.transform = `scale(${1 + 1.6 * (1 - p)})`;
    const R = Math.hypot(innerWidth, innerHeight) * 0.6;
    const sx = innerWidth / 2 + Math.cos(n.from.a) * R, sy = innerHeight / 2 + Math.sin(n.from.a) * R;
    const mx = (sx + x) / 2 - (y - sy) * n.from.bend, my = (sy + y) / 2 + (x - sx) * n.from.bend;
    const q = 1 - Math.pow(1 - p, 2);
    const cx = (1 - q) * (1 - q) * sx + 2 * (1 - q) * q * mx + q * q * x, cy = (1 - q) * (1 - q) * sy + 2 * (1 - q) * q * my + q * q * y;
    n.comet.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%) rotate(${t * 400}deg)`;
    n.comet.style.opacity = p < 0.98 ? 1 : 0;
  }

  // A tap at (x, y): the waiting target under the finger that is closest in time, inside the good window.
  tap(x, y) {
    if (!this.running || this.ended) return null;
    const good = this.win.good;
    let best = null;
    for (const n of this.notes) {
      if (n.state !== 'wait' || !n.el) continue;
      if (n.t - this.t > good) break;
      const d = Math.abs(n.t - this.t);
      const p = this.pos(n);
      if (Math.hypot(p.x - x, p.y - y) > n.size / 2 * RHYTHM_HIT_SLACK) continue;
      if (d <= good && (!best || d < Math.abs(best.t - this.t))) best = n;
    }
    if (!best) return null;
    return this.judge(best, Math.abs(best.t - this.t));
  }

  judge(n, d) {
    const eco = GAME_DATA.economy;
    let grade = d <= this.win.perfect ? 'perfect' : (d <= this.win.great ? 'great' : 'good');
    if (this.t < this.buffs.perfectUntil) grade = 'perfect';
    n.state = 'hit';
    n.grade = grade;
    this.hits++;
    if (grade !== 'good') this.greats++;
    this.counts[grade]++;
    this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    n.points = Math.round(eco.notePoints * eco.gradeMult[grade] * this.multiplier());
    this.score += n.points;
    this.removeNote(n, 'pop');
    if (this.opts.onHit) this.opts.onHit(n, grade, this.pos(n));
    if (this.opts.onCombo) this.opts.onCombo(this.combo);
    return grade;
  }

  // Point multiplier now: combo bonus × Formation × style.
  multiplier() {
    const eco = GAME_DATA.economy;
    const combo = Math.min(eco.comboBonusCap, Math.floor(this.combo / 10) * eco.comboBonusPer10);
    const golden = this.t < this.buffs.goldenUntil ? this.buffs.goldenMult : 1;
    return (1 + combo) * (this.formation() ? 1 + eco.formationBonus : 1) * golden * this.style;
  }

  // Formation: a combo event that boosts points for formationBeats.
  startFormation() { this.formationUntil = this.t + GAME_DATA.economy.formationBeats * this.beat; }
  formation() { return this.t < this.formationUntil; }

  miss(n) {
    // Rhyme Save: the miss is saved as a Good and the combo goes on.
    if (this.buffs.saves > 0) { this.buffs.saves--; n.saved = true; this.judge(n, this.win.good); return; }
    n.state = 'miss';
    this.counts.miss++;
    this.removeNote(n, 'fade');
    if (this.combo && this.opts.onCombo) { this.combo = 0; this.opts.onCombo(0); }
    this.combo = 0;
    if (this.opts.onMiss) this.opts.onMiss(n, this.pos(n));
  }

  removeNote(n, cls) {
    if (n.comet) n.comet.remove();
    if (!n.el) return;
    n.el.classList.add(cls);
    const el = n.el;
    setTimeout(() => el.remove(), 400);
  }

  ratio() { return this.notes.length ? this.hits / this.notes.length : 1; }

  // Score against a plain all-Perfect run (no bonuses); bonuses push it past 1. The fan meter shows this.
  maxBase() { return this.notes.length * GAME_DATA.economy.notePoints; }
  scoreRatio() { return this.maxBase() ? this.score / this.maxBase() : 1; }
  rank() { return Progress.rankFor(this.scoreRatio()); }
  passed() { return this.rank().pass; }

  finish() {
    if (this.ended) return;
    this.ended = true;
    this.running = false;
    for (const n of this.notes) { if (n.el) n.el.remove(); if (n.comet) n.comet.remove(); }
    if (this.opts.onEnd) this.opts.onEnd();
  }

  destroy() { for (const n of this.notes) { if (n.el) n.el.remove(); if (n.comet) n.comet.remove(); } }
}
