// swipe.js — the touch layer of the concert and of Training: every finger's stroke (a glowing trail
// that fades behind it), the prompts' sparkling guide lines, and the swipe rules both share (judge:
// which prompt a stroke answers, whether its direction or shape counts). Strokes go to whoever has the
// stage (IsConcert.stroke or IsTrain.stroke), which keeps score; this draws what it is told (and, under
// the guides and trails, whatever its caller draws there: Training's tracing tracks).
//
// Guides (on #swipeCv, the stage's size):
//   basic: two arrows, one each side (one per hand: ↑↑, ↓↓ or ←→); a ring closes onto each start point
//          at the prompt's beat; twinkles run along them; a hand's arrow blinks out once it is swiped;
//   swirl: the shape in the middle; a comet runs along it from the beat over its span (draw with it).
// Guides pop in on a beat and pulse on every beat after (the song's tempo). A swiped arrow is gone at
// once (a gold blink, IS_SWIPE.hitSec) and the screen waits for the next guide; a missed one sinks and
// fades grey. A stroke's trail is pink
// while drawn, gold once it counted, grey when it went the wrong way.
// Direction (basic): IsConcert asks dirOk(); a wrong-way stroke's trail is drawn grey.
// Quality (never a miss): a straight swipe by the angle between the stroke and the guide; a swirl by the
// mean distance between the stroke and the template, both resampled and fitted to one box (either
// direction of drawing counts).

const IS_SWIPE_DPR = 1.5;
const IS_SWIPE_COLORS = { glow: '255,79,184', gold: '255,196,40', core: '255,255,255' };
// A guide's look, in stage cqh (1 = 1% of the stage's height). The head is wider than the line's widest
// layer (edge), so the line, which stops at the head's base, never shows around or through it.
const IS_GUIDE_LOOK = {
  edge: 7, edgeAlpha: 0.45,   // the dark edge under the line
  glow: 4.6, glowAlpha: 0.8,  // the pink glow (wider on each beat)
  core: 1.8,                  // the white core
  blur: 2.5,                  // the glow's soft halo
  head: 6.5, headAngle: 2.45, tip: 0.75,   // the arrowhead: its size, its back corners' angle (radians), its tip ahead of the end
  dot: 2.6,                   // the start dot's radius
};

const IsSwipe = {
  cv: null, g: null, W: 1, H: 1,
  strokes: new Map(),   // pointerId -> { id, pts: [[x, y, t]], zone, prompt, half ('L'|'R' basic; 'LR'|'RL' when it answers both, its own side first), good, bad }
  trails: [],           // finished strokes fading: { pts, t0, good, bad }
  fades: [],            // arrows after their answer: { p, side ('L'|'R'|'C'), t0, hit }
  now: 0,
  pulse: 0,             // 1 on each song beat, fading over it (the guides breathe with it)

  init() {
    this.cv = $('swipeCv');
    this.g = this.cv.getContext('2d');
    const touch = $('touch');
    const pos = (e) => {
      const r = $('stage').getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    // strokes go to whoever has the stage: a Training lesson or the concert
    const owner = () => (document.body.dataset.phase === 'lesson' ? IsTrain : IsConcert);
    touch.addEventListener('pointerdown', (e) => {
      try { touch.setPointerCapture(e.pointerId); } catch (err) { /* synthetic: nothing to capture */ }
      const [x, y] = pos(e);
      const s = { id: e.pointerId, pts: [[x, y, this.now]], zone: this.zoneAt(x), prompt: null, half: null, good: false, bad: false, beat0: null };   // beat0: the concert's beat at the touch (its timing grade)
      this.strokes.set(e.pointerId, s);
      owner().stroke('start', s);
    });
    touch.addEventListener('pointermove', (e) => {
      const s = this.strokes.get(e.pointerId);
      if (!s) return;
      const [x, y] = pos(e);
      s.pts.push([x, y, this.now]);
      owner().stroke('move', s);
    });
    const end = (e) => {
      const s = this.strokes.get(e.pointerId);
      if (!s) return;
      this.strokes.delete(e.pointerId);
      owner().stroke('end', s);
      if (s.pts.length > 1) this.trails.push({ pts: s.pts, t0: this.now, good: s.good, bad: s.bad });
    };
    touch.addEventListener('pointerup', end);
    touch.addEventListener('pointercancel', end);
    this.resize();
  },

  resize() {
    const r = Math.min(window.devicePixelRatio || 1, IS_SWIPE_DPR);
    this.W = TlUI.W;
    this.H = TlUI.H;
    this.cv.width = Math.round(this.W * r);
    this.cv.height = Math.round(this.H * r);
    this.g.setTransform(r, 0, 0, r, 0, 0);
  },
  clear() {
    this.strokes.clear();
    this.trails = [];
    this.fades = [];
    this.g.clearRect(0, 0, this.W, this.H);
  },

  // The middle ('C') is IS_ZONES' left..right, widened to the swirl guide's width (and a finger's
  // reach past it) where that is wider: on a 4:3 screen the swirl reaches past the middle third, and a
  // Twirl or Wave Arm drawn from its start dot must still count.
  zoneAt(x) {
    const half = Math.max((IS_ZONES.right - IS_ZONES.left) / 2 * this.W, (IS_ZONES.swirlSize / 2 + IS_ZONES.swirlReach) * this.H);
    const d = x - this.W / 2;
    return d < -half ? 'L' : d > half ? 'R' : 'C';
  },

  // ---- geometry
  // A stroke's length so far (px).
  length(s) {
    let n = 0;
    for (let i = 1; i < s.pts.length; i++) n += Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]);
    return n;
  },
  // The halves of the screen: a basic swipe belongs to the side it starts on.
  halfAt(x) { return x < this.W / 2 ? 'L' : 'R'; },
  // A basic prompt whose two arrows point the same way (↑↑, ↓↓): one stroke on either side does both.
  sameWay(p) {
    const { L, R } = IS_MOVES[p.move].dirs;
    return this.isPair(p) && L[0] === R[0] && L[1] === R[1];
  },
  // A basic prompt with an arrow on each side (↑↑, ↓↓, ←→), not a one-arrow diagonal.
  isPair(p) {
    const { L, R } = IS_MOVES[p.move].dirs;
    return !!L && !!R;
  },
  // The side a stroke from `half` answers on a basic prompt: its own, or a one-sided move's only arrow.
  sideFor(p, half) {
    const dirs = IS_MOVES[p.move].dirs;
    return dirs[half] ? half : Object.keys(dirs)[0];
  },
  // A prompt's guides: basic -> one per side it has, swirl -> the middle one; each { side, pts, start, end }.
  parts(p) {
    if (p.kind === 'swirl') return [{ side: 'C', ...this.guide(p, 'C') }];
    return ['L', 'R'].filter((side) => IS_MOVES[p.move].dirs[side]).map((side) => ({ side, ...this.guide(p, side) }));
  },
  // One guide in stage px: { pts: [[x, y]...], start, end }. side: 'L' | 'R' (basic), ignored for swirls.
  guide(p, side) {
    const H = this.H;
    if (p.kind === 'swirl') {
      const r = IS_ZONES.swirlSize * H / 2;
      const cx = this.W / 2;
      const cy = H * 0.47;
      const pts = IS_SWIRLS[IS_MOVES[p.move].shape].map(([x, y]) => [cx + x * r, cy + y * r]);
      return { pts, start: pts[0], end: pts[pts.length - 1] };
    }
    const dirs = IS_MOVES[p.move].dirs;
    const [dx, dy] = dirs[side];
    // a one-arrow move (the diagonals) is drawn in the middle, as the swirls are; a pair one each side
    const cx = (!dirs.L || !dirs.R ? 0.5 : side === 'L' ? IS_ZONES.sideX : 1 - IS_ZONES.sideX) * this.W;
    const cy = IS_ZONES.y * H;
    const L = IS_ZONES.len * H / 2;
    const start = [cx - dx * L, cy - dy * L];
    const end = [cx + dx * L, cy + dy * L];
    return { pts: [start, end], start, end };
  },

  // ---- the rules, shared by the concert and Training: which prompt a stroke answers and whether it
  // counts. kind: 'start' | 'move' | 'end'; open: the prompts a stroke starting now may answer, earliest
  // first (only read on 'start'); on: { hand(p, half, quality), wrong(p, s), swirl(p, quality, s) ->
  // false when it does not count, short(p, s) optional }.
  //   start: the middle takes an open swirl (one stroke at a time); anywhere else the half of the screen
  //          is the hand, taking the first open basic prompt whose arrow on that side (or whose only
  //          arrow) is not done yet; a stroke on a same-way pair (↑↑, ↓↓, neither hand done), from
  //          either side, answers both arrows as one hand (on.hand once; no DOUBLE), and so does one on
  //          any pair (←→ too) in the one-hand debug mode (IsMain.oneHand). Open prompts include a
  //          hit one whose other arrow is still up (p.more: the DOUBLE);
  //   basic: judged once, when the stroke is IS_SWIPE.min long: its direction (first point to last)
  //          within IS_SWIPE.dirDeg of that hand's arrow -> on.hand, else on.wrong (the hand may swipe
  //          again while the prompt is open). Straightness and position never matter;
  //   swirl: judged on lifting: IS_SWIPE.swirlMin long -> on.swirl with its shape's praise word.
  judge(kind, s, open, on) {
    if (kind === 'start') {
      const swirl = s.zone === 'C' && open.find((q) => q.kind === 'swirl' && !q.claimed);
      if (swirl) { s.prompt = swirl; swirl.claimed = s.id; return; }
      const half = this.halfAt(s.pts[0][0]);
      const p = open.find((q) => q.kind === 'basic' && !q.done[this.sideFor(q, half)]);
      if (!p) return;
      s.prompt = p;
      // one stroke answers both hands of a two-arrow move neither hand has done: on a same-way pair
      // (↑↑, ↓↓) always, on any pair (←→ too) in the one-hand debug mode. s.half: its own side first.
      const own = this.sideFor(p, half);
      const both = this.isPair(p) && !p.done.L && !p.done.R && (this.sameWay(p) || IsMain.oneHand);
      s.half = both ? own + (own === 'L' ? 'R' : 'L') : own;
      return;
    }
    const p = s.prompt;
    if (!p || (p.state !== 'wait' && !p.more)) return;
    const len = this.length(s);
    if (p.kind === 'basic') {
      const halves = s.half.split('');
      if (len < IS_SWIPE.min * this.H || halves.some((h) => p.done[h])) return;   // not a swipe yet (or a tap)
      const dir = IS_MOVES[p.move].dirs[halves[0]];
      s.prompt = null;
      if (this.dirOk(s, dir)) {
        s.good = true;
        const q = this.angleQuality(s, dir);
        if (halves.length > 1) { p.done[halves[1]] = q; this.answered(p, halves[1], true); }   // one hand for both arrows
        on.hand(p, halves[0], q);
      } else { s.bad = true; on.wrong(p, s); }
    } else if (kind === 'end') {
      p.claimed = null;
      if (len < IS_SWIPE.swirlMin * this.H) { on.short?.(p, s); return; }
      const ok = on.swirl(p, this.shapeQuality(s, IS_SWIRLS[IS_MOVES[p.move].shape]), s) !== false;
      s.good = ok;
      s.bad = !ok;
    }
  },

  // ---- direction and quality
  // The angle (degrees) between a stroke (first point to last) and a direction.
  angle(s, dir) {
    const a = s.pts[0];
    const b = s.pts[s.pts.length - 1];
    const vx = b[0] - a[0];
    const vy = b[1] - a[1];
    const len = Math.hypot(vx, vy) || 1;
    const cos = (vx * dir[0] + vy * dir[1]) / len;
    return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
  },
  dirOk(s, dir) { return this.angle(s, dir) <= IS_SWIPE.dirDeg; },
  // A straight swipe's praise word, by its angle to the arrow.
  angleQuality(s, dir) {
    const deg = this.angle(s, dir);
    return deg <= IS_SWIPE.perfectDeg ? 'perfect' : deg <= IS_SWIPE.greatDeg ? 'great' : 'nice';
  },
  // A swirl: mean distance (box units, longest side 2) between the resampled stroke and template.
  shapeQuality(s, template) {
    const best = this.shapeDist(s, template);
    return best <= IS_SWIPE.swirlPerfect ? 'perfect' : best <= IS_SWIPE.swirlGreat ? 'great' : 'nice';
  },
  shapeDist(s, template) {
    const a = isFit(isResample(s.pts.map((p) => [p[0], p[1]]), 32));
    const b = isFit(isResample(template, 32));
    const d = (u, v) => u.reduce((n, p, i) => n + Math.hypot(p[0] - v[i][0], p[1] - v[i][1]), 0) / u.length;
    return Math.min(d(a, b), d(a, b.slice().reverse()));
  },

  // ---- drawing, every frame. prompts: those to show; beat: the song beat now; under(g, u): drawn first,
  // under the guides and the trails (optional).
  draw(dt, prompts, beat, under) {
    this.now += dt;
    const g = this.g;
    g.clearRect(0, 0, this.W, this.H);
    const u = this.H / 100;
    under?.(g, u);
    // waiting guides: they pop in on their first beat (a quick swell) and pulse on every beat after;
    // a hand already swiped has no arrow left
    this.pulse = Math.exp(-(((beat % 1) + 1) % 1) * 5);   // 1 on each beat, fading over it
    for (const p of prompts) {
      const age = beat - (p.beat - IS_PROMPT.show);
      const pop = age < IS_PROMPT.popBeats ? 1.3 - 0.3 * Math.max(0, age) / IS_PROMPT.popBeats : 1;
      for (const gd of this.parts(p)) {
        if (!p.done?.[gd.side]) this.around(gd, pop, 0, () => this.drawGuide(p, gd, beat, u, 1, false));
      }
    }
    // answered arrows: a swiped one blinks out gold, a missed one sinks grey
    this.fades = this.fades.filter((f) => this.now - f.t0 < (f.hit === true ? IS_SWIPE.hitSec : IS_SWIPE.missSec));
    for (const f of this.fades) {
      const k = (this.now - f.t0) / (f.hit === true ? IS_SWIPE.hitSec : IS_SWIPE.missSec);
      const gd = this.parts(f.p).find((q) => q.side === f.side);
      if (!gd) continue;
      if (f.hit === 'gone') this.around(gd, 1, 0, () => this.drawGuide(f.p, gd, beat, u, 1 - k, 'gone'));
      else if (f.hit) this.around(gd, 1 + k * 0.15, 0, () => this.drawGuide(f.p, gd, beat, u, (1 - k) ** 2, 'hit'));
      else this.around(gd, 1 - k * 0.1, k * 3 * u, () => this.drawGuide(f.p, gd, beat, u, 1 - k, 'miss'));
    }
    // trails: live strokes and the fading ones
    const life = IS_SWIPE.trailSec;
    this.trails = this.trails.filter((t) => this.now - t.t0 < life);
    for (const s of this.strokes.values()) this.drawTrail(s.pts, u, 1, s);
    for (const t of this.trails) this.drawTrail(t.pts, u, 1 - (this.now - t.t0) / life, t);
  },

  // Draw with the canvas scaled by s around a guide's middle and moved down by dy.
  around(gd, s, dy, fn) {
    const g = this.g;
    const cx = (gd.start[0] + gd.end[0]) / 2;
    const cy = (gd.start[1] + gd.end[1]) / 2;
    g.save();
    g.translate(cx, cy + dy);
    g.scale(s, s);
    g.translate(-cx, -cy);
    fn();
    g.restore();
  },



  // One guide. answered: false (waiting), 'hit' (blinking out), 'miss' (sinking away).
  drawGuide(p, gd, beat, u, alpha, answered) {
    const g = this.g;
    const inA = Math.min(1, Math.max(0, (beat - (p.beat - IS_PROMPT.show)) / IS_PROMPT.popBeats));
    if (answered === 'gone') answered = false;   // a DOUBLE's arrow fading: drawn as waiting, no ring
    const beatGlow = answered ? 0 : this.pulse;   // waiting guides breathe with the beat
    const a = alpha * (answered ? 1 : inA);
    if (a <= 0.01) return;
    const col = answered === 'miss' ? '170,160,200' : answered ? IS_SWIPE_COLORS.gold : IS_SWIPE_COLORS.glow;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // the arrowhead's size and where the line stops: at the head's back, so no line shows around or
    // through the head (the line's widest layer, the dark edge, is narrower than the head)
    const G = IS_GUIDE_LOOK;
    const ah = G.head * u;
    const [ex, ey] = gd.end;
    const [px, py] = gd.pts[gd.pts.length - 2];
    const ang = Math.atan2(ey - py, ex - px);
    const back = -Math.cos(G.headAngle) * ah;   // the head's base, behind the end
    const line = isTrimEnd(gd.pts, back);
    const path = () => {
      g.beginPath();
      line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    };
    // a dark edge (so it reads over the bright stage), the glow, then the white core
    path();
    g.strokeStyle = `rgba(40,6,80,${G.edgeAlpha * a})`;
    g.lineWidth = G.edge * u;
    g.stroke();
    path();
    g.save();
    g.shadowColor = `rgba(${col},${0.9 * a})`;
    g.shadowBlur = G.blur * u;
    g.strokeStyle = `rgba(${col},${Math.min(1, (answered === 'hit' ? 1 : G.glowAlpha + 0.2 * beatGlow)) * a})`;
    g.lineWidth = (answered === 'hit' ? G.glow + 0.6 : G.glow + 1.2 * beatGlow) * u;
    g.stroke();
    g.restore();
    path();
    g.strokeStyle = `rgba(255,255,255,${(answered === 'hit' ? 1 : 0.95) * a})`;
    g.lineWidth = G.core * u;
    g.stroke();
    // the arrowhead: its tip ahead of the end, its base where the line stops
    g.beginPath();
    g.moveTo(ex + Math.cos(ang) * ah * G.tip, ey + Math.sin(ang) * ah * G.tip);
    g.lineTo(ex + Math.cos(ang + G.headAngle) * ah, ey + Math.sin(ang + G.headAngle) * ah);
    g.lineTo(ex + Math.cos(ang - G.headAngle) * ah, ey + Math.sin(ang - G.headAngle) * ah);
    g.closePath();
    g.lineWidth = 1.6 * u;
    g.strokeStyle = `rgba(40,6,80,${G.edgeAlpha * a})`;
    g.stroke();
    g.save();
    g.shadowColor = `rgba(${col},${0.9 * a})`;
    g.shadowBlur = G.blur * u;
    g.lineWidth = 0.9 * u;
    g.strokeStyle = `rgba(${col},${a})`;
    g.stroke();
    g.restore();
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.fill();
    // the start point and, before the beat, a ring closing onto it
    const [sx, sy] = gd.start;
    g.beginPath();
    g.arc(sx, sy, G.dot * u, 0, Math.PI * 2);
    g.fillStyle = `rgba(255,255,255,${0.95 * a})`;
    g.fill();
    g.lineWidth = 0.6 * u;
    g.strokeStyle = `rgba(${col},${0.9 * a})`;
    g.stroke();
    if (!answered) {
      const lead = p.beat - beat;
      if (lead > 0 && lead < IS_PROMPT.show) {
        const r = (2.4 + lead * 3) * u;
        g.beginPath();
        g.arc(sx, sy, r, 0, Math.PI * 2);
        g.strokeStyle = `rgba(255,255,255,${0.95 * a * (1 - 0.6 * lead / IS_PROMPT.show)})`;
        g.lineWidth = 0.7 * u;
        g.stroke();
      }
      // a swirl's comet: along the line from its beat over its span
      if (p.kind === 'swirl') {
        const k = (beat - p.beat) / p.span;
        if (k >= 0 && k <= 1) {
          const at = gd.pts[Math.min(gd.pts.length - 1, Math.round(k * (gd.pts.length - 1)))];
          g.beginPath();
          g.arc(at[0], at[1], 2 * u, 0, Math.PI * 2);
          g.fillStyle = `rgba(255,240,170,${0.95 * a})`;
          g.fill();
        }
      }
      // twinkles along the guide (a fixed few, each flickering on its own)
      const n = p.kind === 'swirl' ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const f = ((i + 0.5) / n + this.now * 0.12) % 1;
        const q = isAlong(gd.pts, f);
        const tw = 0.5 + 0.5 * Math.sin(this.now * 7 + i * 2.3 + p.id);
        isStar(g, q[0], q[1], (0.5 + tw * 0.7) * u, `rgba(255,255,255,${0.75 * a * tw})`);
      }
    }
  },

  // st: { good, bad }: gold once the swipe counted, grey when it went the wrong way, else pink.
  drawTrail(pts, u, alpha, st) {
    if (pts.length < 2 || alpha <= 0) return;
    const g = this.g;
    const life = IS_SWIPE.trailSec;
    const col = st.bad ? '150,140,175' : st.good ? IS_SWIPE_COLORS.gold : IS_SWIPE_COLORS.glow;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [w, c, k] of [[5.2, '40,6,80', 0.22], [3.6, col, 0.65], [1.3, IS_SWIPE_COLORS.core, 1]]) {
      for (let i = 1; i < pts.length; i++) {
        const age = this.now - pts[i][2];
        const f = Math.max(0, 1 - age / (life * 1.6)) * alpha;
        if (f <= 0) continue;
        g.beginPath();
        g.moveTo(pts[i - 1][0], pts[i - 1][1]);
        g.lineTo(pts[i][0], pts[i][1]);
        g.strokeStyle = `rgba(${c},${k * f})`;
        g.lineWidth = w * u * (0.4 + 0.6 * f);
        g.stroke();
      }
    }
    const [lx, ly] = pts[pts.length - 1];
    isStar(g, lx, ly, 1.4 * u * alpha, `rgba(255,255,255,${0.9 * alpha})`);
  },

  // An arrow answered: side 'L' | 'R' (one hand of a basic move) or 'C' (a swirl); hit: true (a gold
  // blink), false (sinks grey), 'gone' (a DOUBLE's arrow left unswiped: it just fades, never grey).
  answered(p, side, hit) { this.fades.push({ p, side, t0: this.now, hit }); },
  // A hit prompt's DOUBLE window closed: its arrows still up fade away.
  closeMore(p) {
    p.more = false;
    for (const gd of this.parts(p)) if (!p.done[gd.side]) this.answered(p, gd.side, 'gone');
  },
};

// ---- small geometry helpers
function isResample(pts, n) {
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = d[d.length - 1] || 1;
  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const t = (k / (n - 1)) * total;
    while (j < d.length - 2 && d[j + 1] < t) j++;
    const seg = d[j + 1] - d[j] || 1;
    const f = Math.min(1, Math.max(0, (t - d[j]) / seg));
    const a = pts[j];
    const b = pts[Math.min(j + 1, pts.length - 1)];
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}
function isFit(pts) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const s = 2 / (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1);
  return pts.map(([x, y]) => [(x - cx) * s, (y - cy) * s]);
}
// The point a share f (0..1) of the way along a polyline.
// pts with `d` px cut off its end (a polyline; at least its first point stays).
function isTrimEnd(pts, d) {
  const out = pts.slice();
  let left = d;
  while (out.length > 1 && left > 0) {
    const [x1, y1] = out[out.length - 1];
    const [x0, y0] = out[out.length - 2];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len > left) {
      const k = (len - left) / len;
      out[out.length - 1] = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
      return out;
    }
    left -= len;
    out.pop();
  }
  return out;
}

function isAlong(pts, f) {
  if (pts.length === 2) return [pts[0][0] + (pts[1][0] - pts[0][0]) * f, pts[0][1] + (pts[1][1] - pts[0][1]) * f];
  return pts[Math.min(pts.length - 1, Math.round(f * (pts.length - 1)))];
}
// A small four-pointed sparkle.
function isStar(g, x, y, r, color) {
  if (r <= 0) return;
  g.beginPath();
  g.moveTo(x, y - r * 2);
  g.quadraticCurveTo(x, y, x + r * 2, y);
  g.quadraticCurveTo(x, y, x, y + r * 2);
  g.quadraticCurveTo(x, y, x - r * 2, y);
  g.quadraticCurveTo(x, y, x, y - r * 2);
  g.fillStyle = color;
  g.fill();
}
