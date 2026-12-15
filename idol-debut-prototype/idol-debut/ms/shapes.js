// shapes.js — the drawings (pure, no DOM): each part's key points become a dense line in pad units
// (-1..1, longest side 2), resampled to MS_TRACK.samples points, with the index of every beat dot.
// Also the tracking maths: how far along the line a finger has come.

const MsShapes = {
  cache: new Map(),

  // { pts: [[x, y]...] (MS_TRACK.samples, evenly spaced), dots: [index...], closed }
  // `def`: a move (msSegment: `keys`, the beat dots among them as key indexes in `dots`, `curve`), or
  // hand-made key points (`pts`, every key a dot). Cached by `def.key` when it has one.
  get(def) {
    const ck = def.key || def;
    if (this.cache.has(ck)) return this.cache.get(ck);
    const keys = def.keys || def.pts;
    const s = this.fromKeys(keys, def.curve, def.round);
    const fit = this.fit(s.line);
    const marks = def.dots ? def.dots.map((k) => s.marks[k]) : s.marks;
    const out = this.resample(fit, marks, MS_TRACK.samples);
    out.closed = !!def.closed;
    this.cache.set(ck, out);
    return out;
  },

  // A dense line through the key points, and the dense index of each key point. `round` (0..1): straight
  // strokes whose corners are rounded off (a curve from that share of the shorter stroke's half before
  // the corner to as far after it); a corner's key point marks the middle of its curve.
  fromKeys(keys, curve, round) {
    if (round && !curve) return this.rounded(keys, round);
    const line = [];
    const marks = [0];
    const steps = 24;
    for (let i = 0; i < keys.length - 1; i++) {
      const p1 = keys[i];
      const p2 = keys[i + 1];
      // Catmull-Rom (centripetal enough for these few points); ends repeat their point
      const p0 = keys[i - 1] || p1;
      const p3 = keys[i + 2] || p2;
      for (let k = i === 0 ? 0 : 1; k <= steps; k++) {
        const t = k / steps;
        if (!curve) {
          line.push([p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t]);
          continue;
        }
        const t2 = t * t;
        const t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        line.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
      marks.push(line.length - 1);
    }
    return { line, marks };
  },

  rounded(keys, round) {
    const line = [keys[0]];
    const marks = [0];
    const steps = 18;
    const n = keys.length;
    // where each stroke starts and ends once its corners are cut
    const cut = keys.map((k, i) => {
      if (i === 0 || i === n - 1) return 0;
      const a = Math.hypot(k[0] - keys[i - 1][0], k[1] - keys[i - 1][1]);
      const b = Math.hypot(keys[i + 1][0] - k[0], keys[i + 1][1] - k[1]);
      return (round * Math.min(a, b)) / 2;
    });
    const toward = (p, q, d) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [p[0] + ((q[0] - p[0]) / l) * d, p[1] + ((q[1] - p[1]) / l) * d];
    };
    for (let i = 1; i < n; i++) {
      const k = keys[i];
      if (i === n - 1) {
        line.push(k);
        marks.push(line.length - 1);
        break;
      }
      const a = toward(k, keys[i - 1], cut[i]);
      const b = toward(k, keys[i + 1], cut[i]);
      line.push(a);
      // a quadratic curve round the corner, the key at its middle
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const u = 1 - t;
        line.push([u * u * a[0] + 2 * u * t * k[0] + t * t * b[0], u * u * a[1] + 2 * u * t * k[1] + t * t * b[1]]);
        if (s === steps / 2) marks.push(line.length - 1);
      }
    }
    return { line, marks };
  },

  // Centred on its box, longest side 2.
  fit(line) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of line) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const s = 2 / Math.max(x1 - x0, y1 - y0);
    return line.map(([x, y]) => [(x - cx) * s, (y - cy) * s]);
  },

  // Even spacing along the line; each mark keeps its place as a share of the length.
  resample(line, marks, n) {
    const acc = [0];
    for (let i = 1; i < line.length; i++) acc.push(acc[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const len = acc[acc.length - 1];
    const pts = [];
    let j = 0;
    for (let k = 0; k < n; k++) {
      const d = (k / (n - 1)) * len;
      while (j < line.length - 2 && acc[j + 1] < d) j++;
      const t = (d - acc[j]) / Math.max(1e-9, acc[j + 1] - acc[j]);
      pts.push([line[j][0] + (line[j + 1][0] - line[j][0]) * t, line[j][1] + (line[j + 1][1] - line[j][1]) * t]);
    }
    const dots = marks.map((m) => Math.round((acc[m] / len) * (n - 1)));
    return { pts, dots, len };
  },

  // The point a share `f` (0..1) along the resampled line.
  at(shape, f) {
    const P = shape.pts;
    const x = Math.max(0, Math.min(1, f)) * (P.length - 1);
    const i = Math.min(P.length - 2, Math.floor(x));
    const t = x - i;
    return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t];
  },

  // How far along the line a finger at `p` (pad units) has come, as a fractional sample index, given
  // it had reached `pos`: the finger projected onto the nearest of the next few segments, if within
  // reach, never back. Fractional, so the idols move smoothly with the finger rather than in sample
  // steps. (Taking the furthest point within reach ran ahead of the finger by the whole tolerance, so
  // dots were judged most of a beat early.) Only segments ahead are searched, so a closed shape's end,
  // at its start, cannot be reached early.
  advance(shape, pos, p) {
    const P = shape.pts;
    let best = pos;
    let bestD = Infinity;
    const first = Math.floor(pos);
    const last = Math.min(P.length - 2, first + MS_TRACK.look);
    for (let i = first; i <= last; i++) {
      const [ax, ay] = P[i];
      const dx = P[i + 1][0] - ax;
      const dy = P[i + 1][1] - ay;
      const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / Math.max(1e-9, dx * dx + dy * dy)));
      const d = Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]);
      if (d < MS_TRACK.tol && d < bestD) { bestD = d; best = i + t; }
    }
    return Math.max(pos, best);
  },
};
