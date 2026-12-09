// trace.js — Training's first step for a move: Tour Loop's tracing (move-sketch's pad, tour-loop/ms/
// pad.js and game.js), redrawn for the move's real swipe. The tracks are the concert's guides (IsSwipe.
// parts: an arrow each side for a two-handed move, the swirl in the middle), at the same place and size,
// so the player learns exactly what they will swipe on stage.
//
// Look (as Tour Loop's pad): a thick see-through dark track with a white rim and a dashed centre; the
// part traced so far fills with the track's colour; numbered beat dots (the last a star) pop, ring out and
// sparkle when the finger reaches them; the start dot pulses on the beat; a gold heart paces the track on
// the beat (the rim turns gold behind it) while no finger is on it.
// Rules: a finger must start near dot 1 (else `far`); it may stray IS_TRAIN.trace.tol cqh off the line,
// and moves the fill forward only (never skipping more than `look` of the track); lifting before the
// end starts that track again (`short`). Each track is its own: a two-handed move's two arrows may be
// traced one after the other or both at once. Drawn on the swipe canvas, under the trails.

const IS_TRACE_LOOK = { track: 5.2, rim: 0.9, trackAlpha: 0.6, fill: 3.4, dotR: 3.1, dotFont: 3.4, startR: 3.4, pop: 0.45, ring: 0.6, hint: '#ffc21a' };
const IS_TRACE_COLS = { L: '#ff8fd0', R: '#7ff3dd', C: '#ffe066' };

const IsTrace = {
  tracks: [],        // { side, kind, pts (stage px), dots (indices into pts), pos (index reached), next (dot), done, finger, marks, col }
  on: null,          // { dot(t, k), done(t), short(t), far(x, y, t) } the lesson's reactions
  beat0: 0,          // the beat the hearts set off from

  // The tracks for a move's swipe; `on` gets told what the fingers do.
  setup(moveId, beat, on) {
    const kind = IS_MOVES[moveId].kind;
    const T = IS_TRAIN.trace;
    this.on = on;
    this.beat0 = Math.ceil(beat);
    this.tracks = IsSwipe.parts({ move: moveId, kind }).map((gd) => {
      const n = T.samples[kind];
      const pts = isResample(gd.pts, n);
      const nd = T.dots[kind];
      const dots = Array.from({ length: nd }, (_, k) => Math.round((k * (n - 1)) / (nd - 1)));
      return { side: gd.side, kind, pts, dots, pos: 0, next: 0, done: false, finger: null, marks: [], col: IS_TRACE_COLS[gd.side] };
    });
  },
  clear() { this.tracks = []; },
  allDone() { return this.tracks.length > 0 && this.tracks.every((t) => t.done); },
  touching() { return this.tracks.some((t) => t.finger != null); },
  // How far the whole swipe is traced, 0..1 (the idols' pose follows it).
  share() {
    if (!this.tracks.length) return 0;
    return this.tracks.reduce((n, t) => n + t.pos / (t.pts.length - 1), 0) / this.tracks.length;
  },

  // ---- fingers (stage px)
  press(id, x, y) {
    const tol = IS_TRAIN.trace.tol * TlUI.H / 100;
    const free = this.tracks.filter((t) => !t.done && t.finger == null);
    if (!free.length) return;
    const near = free.map((t) => ({ t, d: Math.hypot(t.pts[0][0] - x, t.pts[0][1] - y) })).sort((a, b) => a.d - b.d)[0];
    if (near.d > tol * 1.4) { this.on.far(x, y, near.t); return; }
    const t = near.t;
    t.finger = id;
    t.pos = 0;
    t.next = 0;
    t.marks = [];
    this.reach(t);
  },
  drag(id, x, y) {
    const t = this.tracks.find((q) => q.finger === id);
    if (!t) return;
    const T = IS_TRAIN.trace;
    const tol = T.tol * TlUI.H / 100;
    const n = t.pts.length;
    const look = Math.max(2, Math.round(T.look * (n - 1)));
    let best = -1;
    let bd = tol;
    for (let i = t.pos; i <= Math.min(n - 1, t.pos + look); i++) {
      const d = Math.hypot(t.pts[i][0] - x, t.pts[i][1] - y);
      if (d <= bd) { bd = d; best = i; }
    }
    if (best > t.pos) t.pos = best;
    this.reach(t);
  },
  release(id) {
    const t = this.tracks.find((q) => q.finger === id);
    if (!t) return;
    t.finger = null;
    if (t.done) return;
    t.pos = 0;
    t.next = 0;
    t.marks = [];
    this.on.short(t);
  },
  // Dots the fill has come to (each a little early: `reach`), and the end.
  reach(t) {
    const n = t.pts.length;
    const early = IS_TRAIN.trace.reach * (n - 1);
    while (t.next < t.dots.length && t.pos >= t.dots[t.next] - early) {
      t.marks[t.next] = IsSwipe.now;
      this.on.dot(t, t.next);
      t.next++;
    }
    if (!t.done && t.next >= t.dots.length) {
      t.pos = n - 1;
      t.done = true;
      t.finger = null;
      this.on.done(t);
    }
  },

  // ---- drawing (under the swipe canvas's trails); beat: the song's
  draw(g, u, beat) {
    const L = IS_TRACE_LOOK;
    const now = IsSwipe.now;
    for (const t of this.tracks) {
      const P = t.pts;
      const n = P.length;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      // the heart's place on the track: it sets off on the beat, a beat's rest at the end
      const hb = IS_TRAIN.trace.heartBeats[t.kind];
      const hk = (((beat - this.beat0) % (hb + 1)) + hb + 1) % (hb + 1) / hb;
      const heart = !t.done && t.finger == null && t.pos === 0 && hk <= 1 ? hk : -1;
      // the white rim (gold behind the heart), the see-through dark channel, the dashed centre
      this.path(g, P, n);
      g.globalAlpha = 0.9;
      g.strokeStyle = '#fff';
      g.lineWidth = (L.track + L.rim * 2) * u;
      g.stroke();
      if (heart > 0) {
        this.path(g, P, Math.max(2, Math.round(heart * (n - 1)) + 1));
        g.strokeStyle = L.hint;
        g.stroke();
        this.path(g, P, n);
      }
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 1;
      g.lineWidth = L.track * u;
      g.stroke();
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = L.trackAlpha;
      g.strokeStyle = '#1d0838';
      g.stroke();
      g.save();
      g.setLineDash([0.2 * u, 2.2 * u]);
      g.globalAlpha = 0.45;
      g.strokeStyle = '#fff';
      g.lineWidth = 0.7 * u;
      g.stroke();
      g.restore();
      // the fill: the track's colour as far as it is traced
      if (t.pos > 0) {
        this.path(g, P, t.pos + 1);
        g.globalAlpha = 0.35;
        g.strokeStyle = t.col;
        g.lineWidth = (L.track + L.rim * 2 + 2) * u;
        g.stroke();
        g.globalAlpha = 1;
        g.lineWidth = L.fill * u;
        g.stroke();
        g.globalAlpha = 0.9;
        g.strokeStyle = '#fff';
        g.lineWidth = L.fill * 0.3 * u;
        g.stroke();
      }
      g.globalAlpha = 1;
      // the dots: numbered from 1, the last a star; reached ones pop and ring out
      const end = t.dots.length - 1;
      t.dots.forEach((idx, i) => {
        const [x, y] = P[idx];
        const at = t.marks[i];
        const age = at == null ? Infinity : now - at;
        let s = 1;
        if (age < L.pop) {
          const k = age / L.pop;
          s = 1 + 0.55 * Math.sin(k * Math.PI) * (1 - k * 0.4);
        }
        if (age < L.ring) {
          const k = age / L.ring;
          g.globalAlpha = 1 - k;
          g.strokeStyle = t.col;
          g.lineWidth = 0.9 * u * (1 - k) + 0.2 * u;
          g.beginPath();
          g.arc(x, y, L.dotR * u * (1 + k * 1.8), 0, Math.PI * 2);
          g.stroke();
          g.globalAlpha = 1;
        }
        const r = L.dotR * u * s;
        g.fillStyle = at != null ? t.col : '#2a0e52';
        g.strokeStyle = '#fff';
        g.lineWidth = 0.6 * u;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        if (i === end) {
          isStar5(g, x, y, r * 0.62, at != null ? '#3a1670' : '#fff');
        } else {
          g.fillStyle = at != null ? '#3a1670' : '#fff';
          g.font = `800 ${L.dotFont * u * s}px Fredoka, sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(String(i + 1), x, y + 0.2 * u);
        }
      });
      // the start dot pulses on the beat while the track waits
      if (!t.done && t.finger == null) {
        const [x0, y0] = P[0];
        const pulse = 1 + 0.4 * Math.exp(-((((beat % 1) + 1) % 1) * 4));
        g.globalAlpha = 0.3;
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(x0, y0, L.startR * 1.6 * u * pulse, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      }
      // the pacing heart
      if (heart >= 0) {
        const [x, y] = isAlong(P, heart);
        const hs = 3.6 * u * (1 + 0.18 * Math.exp(-((((beat % 1) + 1) % 1) * 4)));
        g.globalAlpha = 0.3;
        g.fillStyle = L.hint;
        g.beginPath();
        g.arc(x, y, 1.15 * hs, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
        isHeart(g, x, y + 0.3 * u, hs * 1.3, '#fff');
        isHeart(g, x, y + 0.3 * u, hs, L.hint);
      }
    }
    g.globalAlpha = 1;
  },
  path(g, pts, n) {
    g.beginPath();
    for (let i = 0; i < Math.min(n, pts.length); i++) (i ? g.lineTo : g.moveTo).call(g, pts[i][0], pts[i][1]);
  },
};

// A heart `s` px across centred on (x, y) (move-sketch's pad.js).
function isHeart(g, x, y, s, fill) {
  g.save();
  g.translate(x, y);
  g.scale(s / 16, s / 16);
  g.beginPath();
  g.moveTo(0, 6);
  g.bezierCurveTo(-14, -4, -8, -16, 0, -8);
  g.bezierCurveTo(8, -16, 14, -4, 0, 6);
  g.fillStyle = fill;
  g.fill();
  g.restore();
}
// A five-pointed star of radius r.
function isStar5(g, x, y, r, fill) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
