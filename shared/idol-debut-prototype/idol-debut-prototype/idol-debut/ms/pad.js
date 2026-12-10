// pad.js — the drawing pad: one canvas over the pad's square only (not the whole stage), redrawn every
// frame. The line is a thick dark track (opaque, white-rimmed) that fills with the part's colour up to
// where the coach's comet or the player's finger has come (`drawnTo`); the player's raw stroke is not
// drawn, the fill is their line. On the track: the beat dots (numbered, the last one a star), which
// pop, ring out and throw sparkles when reached; the pulsing start dot; the comet that paces the line;
// a glow at the fingertip and sparkles. Glows are wide translucent strokes under a white core; no
// shadowBlur (a blurred stroke per frame is costly on phones). Pad units: -1..1 from the centre, scaled
// by the pad radius; sizes are in cqh (`U`, 1% of the stage height), so the line keeps its thickness
// whatever the pad's radius in each camera view.

const MS_PAD_LOOK = {
  track: 5.2,            // track width (cqh)
  rim: 0.9,              // white rim each side of it
  trackAlpha: 0.6,       // the dark channel's opacity: the idol shows through
  fill: 3.4,             // the colour fill inside it
  dotR: 3.1,             // beat dot radius
  dotFont: 3.4,
  startR: 3.4,           // the start dot
  pop: 0.45,             // a reached dot's pop (s)
  ring: 0.6,             // its ring running out (s)
  hint: '#ffc21a',       // the pacing heart, and the rim behind it: gold (red read as an error)
};

const MsPad = {
  canvas: null,
  g: null,
  cx: 0, cy: 0, r: 1, u: 1,   // stage px
  box: { x: 0, y: 0, s: 1 },  // the canvas square in stage px
  dpr: 1,
  // what to draw (game.js sets these)
  shape: null,
  col: '#fff',
  guide: 0,                   // the track's opacity (0 hides it)
  drawnTo: -1,                // the fill runs up to this share of the line, -1 none
  comet: -1,                  // comet at this share, -1 none
  cometGhost: false,          // a faint comet (the pacer while waiting)
  startPulse: 0,              // 0..1 pulse of the start dot
  showStart: false,
  dotMarks: [],               // per dot: { col, t } once reached (t: performance.now() then)
  stroke: [],                 // the player's stroke, pad units (its tip glows)
  drawing: false,
  parts: [],                  // sparkles, pad units
  flash: 0,
  alpha: 1,                   // the whole line's opacity: fades out once a part is learned
  fading: false,

  init(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
  },

  // Centre (cx, cy) and radius r in stage px; u = 1% of the stage height; rMax the largest radius any
  // camera view gives the pad. The canvas is sized once for rMax and only moved after that: the camera
  // eases the pad's radius every frame of a zoom, and resizing a canvas reallocates its backing store.
  resize(cx, cy, r, u, rMax) {
    this.cx = cx; this.cy = cy; this.r = r; this.u = u;
    const s = rMax * 2 + u * 24;  // room for the track, the dots, their rings and the sparkles
    this.box = { x: cx - s / 2, y: cy - s / 2, s };
    const c = this.canvas;
    c.style.left = `${this.box.x}px`;
    c.style.top = `${this.box.y}px`;
    const dpr = Math.min(MS_CANVAS_DPR_CAP, window.devicePixelRatio || 1);
    const w = Math.round(s * dpr);
    if (w === c.width && dpr === this.dpr) return;
    this.dpr = dpr;
    c.style.width = `${s}px`;
    c.style.height = `${s}px`;
    c.width = w;
    c.height = w;
  },

  // stage px <-> pad units
  toPad(x, y) { return [(x - this.cx) / this.r, (y - this.cy) / this.r]; },
  toStage(p) { return [this.cx + p[0] * this.r, this.cy + p[1] * this.r]; },

  // A new line: fully shown, no dots reached.
  reset() {
    this.dotMarks = [];
    this.alpha = 1;
    this.fading = false;
  },

  // Dot k reached (in colour `col`): it pops, rings and throws sparkles.
  markDot(k, col) {
    this.dotMarks[k] = { col, t: performance.now() };
    if (!this.shape) return;
    const [x, y] = this.shape.pts[this.shape.dots[k]];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const v = 0.7 + Math.random() * 0.5;
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5, max: 0.5, col: i % 2 ? '#fff' : col, heart: false, star: true });
    }
  },

  // The part is learned: the filled line glows on, then fades away.
  vanish() { this.fading = true; },

  burst(big) {
    if (!this.shape) return;
    const P = this.shape.pts;
    const step = big ? 2 : 4;
    for (let i = 0; i < P.length; i += step) {
      const [x, y] = P[i];
      this.parts.push({ x, y, vx: x * 1.3 + (Math.random() - 0.5) * 0.8, vy: y * 1.3 + (Math.random() - 0.5) * 0.8 - 0.3,
        life: 0.9, max: 0.9, col: Math.random() < 0.5 ? '#fff' : this.col, heart: Math.random() < 0.35 });
    }
    this.flash = 1;
  },

  trail(p) {
    if (Math.random() < 0.5) {
      this.parts.push({ x: p[0], y: p[1], vx: (Math.random() - 0.5) * 0.4, vy: -0.2 - Math.random() * 0.4,
        life: 0.55, max: 0.55, col: this.col, heart: Math.random() < 0.3 });
    }
  },

  draw(dt) {
    const g = this.g;
    const k = this.dpr;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, this.box.s, this.box.s);
    const half = this.box.s / 2;
    g.setTransform(k * this.r, 0, 0, k * this.r, k * half, k * half);
    const U = this.u / this.r;    // 1 cqh in pad units
    const L = MS_PAD_LOOK;
    const S = this.shape;
    const now = performance.now();
    if (this.fading) this.alpha = Math.max(0, this.alpha - dt * 1.6);

    if (S && this.alpha > 0 && (this.guide > 0 || this.drawnTo >= 0)) {
      const a = this.alpha * Math.max(this.guide, this.drawnTo >= 0 ? 1 : 0);
      const P = S.pts;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      // the track: a white rim, the dark channel (see-through, so the idol shows through it), a faint
      // dashed centre showing the way. The rim is stroked only outside the channel (a channel-wide
      // stroke cleared out of it first), so the see-through channel does not show the rim beneath.
      // Behind the heart the rim turns its colour, so the rim shows how far the line should be by now.
      this.path(P, P.length);
      g.globalAlpha = 0.9 * a;
      g.strokeStyle = '#fff'; g.lineWidth = (L.track + L.rim * 2) * U; g.stroke();
      if (this.comet > 0) {
        this.pathTo(S, this.comet);
        g.globalAlpha = (this.cometGhost ? 0.6 : 1) * a;
        g.strokeStyle = L.hint; g.stroke();
        this.path(P, P.length);
      }
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 1;
      g.lineWidth = L.track * U; g.stroke();
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = L.trackAlpha * a;
      g.strokeStyle = '#1d0838'; g.stroke();
      g.save();
      g.setLineDash([0.2 * U, 2.2 * U]);
      g.globalAlpha = 0.45 * a;
      g.strokeStyle = '#fff'; g.lineWidth = 0.7 * U; g.stroke();
      g.restore();
      // the fill: the part's colour up to where the line has been drawn
      if (this.drawnTo > 0) {
        this.pathTo(S, this.drawnTo);
        g.globalAlpha = 0.35 * this.alpha; g.strokeStyle = this.col; g.lineWidth = (L.track + L.rim * 2 + 2) * U; g.stroke();
        g.globalAlpha = this.alpha; g.lineWidth = L.fill * U; g.stroke();
        g.globalAlpha = 0.9 * this.alpha; g.strokeStyle = '#fff'; g.lineWidth = L.fill * 0.3 * U; g.stroke();
      }
      g.globalAlpha = 1;
      // the beat dots: numbered from 1 at the start, the last one a star; reached ones pop and ring
      // out. A closed shape ends where it starts: that dot shows 1 until the line is on its way (its
      // first dot past the start reached), then the star it has to come back to. (It showed the last
      // dot's number, so a loop read as starting from 4.)
      const end = S.dots.length - 1;
      S.dots.forEach((idx, i) => {
        if (i === end && S.closed) return;   // drawn as the start dot
        const [x, y] = P[idx];
        const mark = S.closed && i === 0 ? this.dotMarks[end] : this.dotMarks[i];
        const goal = S.closed && i === 0 ? end > 1 && !!this.dotMarks[1] : i === end;
        const age = mark ? (now - mark.t) / 1000 : Infinity;
        // pop: up to 1.55x and back with a little overshoot
        let s = 1;
        if (age < L.pop) {
          const t = age / L.pop;
          s = 1 + 0.55 * Math.sin(t * Math.PI) * (1 - t * 0.4);
        }
        if (age < L.ring) {
          const t = age / L.ring;
          g.globalAlpha = (1 - t) * this.alpha;
          g.strokeStyle = mark.col;
          g.lineWidth = 0.9 * U * (1 - t) + 0.2 * U;
          g.beginPath(); g.arc(x, y, L.dotR * U * (1 + t * 1.8), 0, Math.PI * 2); g.stroke();
        }
        g.globalAlpha = this.alpha;
        const r = L.dotR * U * s;
        g.fillStyle = mark ? mark.col : '#2a0e52';
        g.strokeStyle = '#fff';
        g.lineWidth = 0.6 * U;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        if (goal) {
          this.star(x, y, r * 0.62, mark ? '#3a1670' : '#fff');
        } else {
          g.fillStyle = mark ? '#3a1670' : '#fff';
          g.font = `800 ${L.dotFont * U * s}px Fredoka, sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(String(i + 1), x, y + 0.2 * U);
        }
      });
      // the start dot pulses on the half-time beat
      if (this.showStart) {
        const [x0, y0] = P[0];
        const pulse = 1 + 0.4 * this.startPulse;
        g.globalAlpha = 0.3 * this.alpha;
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(x0, y0, L.startR * 1.6 * U * pulse, 0, Math.PI * 2); g.fill();
        g.globalAlpha = this.alpha;
        g.beginPath(); g.arc(x0, y0, L.startR * U, 0, Math.PI * 2); g.fill();
        g.fillStyle = this.col;
        g.beginPath(); g.arc(x0, y0, L.startR * 0.62 * U, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1;
      }
    }
    // the fingertip
    if (this.drawing && this.stroke.length) {
      const [x, y] = this.stroke[this.stroke.length - 1];
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.beginPath(); g.arc(x, y, 3.6 * U, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(x, y, 1.8 * U, 0, Math.PI * 2); g.fill();
    }
    // the comet: where the line should be on this beat; a white-edged gold heart that beats on the
    // half-time dots (startPulse)
    if (S && this.comet >= 0 && this.alpha > 0) {
      const [x, y] = MsShapes.at(S, this.comet);
      const a = (this.cometGhost ? 0.6 : 1) * this.alpha;
      const s = (1 + 0.18 * this.startPulse) * 3.6 * U;
      g.globalAlpha = 0.3 * a;
      g.fillStyle = L.hint;
      g.beginPath(); g.arc(x, y, 1.15 * s, 0, Math.PI * 2); g.fill();
      g.globalAlpha = a;
      this.heart(x, y + 0.3 * U, s * 1.3, '#fff');
      this.heart(x, y + 0.3 * U, s, L.hint);
      g.globalAlpha = 1;
    }
    // flash
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 2.2);
      const grd = g.createRadialGradient(0, 0, 0, 0, 0, 1.35);
      grd.addColorStop(0, `rgba(255,255,255,${0.5 * this.flash})`);
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(0, 0, 1.35, 0, Math.PI * 2); g.fill();
    }
    // sparkles
    let n = 0;
    for (const p of this.parts) {
      p.life -= dt;
      if (p.life <= 0) continue;
      this.parts[n++] = p;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.8 * dt;
      g.globalAlpha = p.life / p.max;
      if (p.heart) this.heart(p.x, p.y, 1.6 * U, p.col);
      else if (p.star) this.star(p.x, p.y, 1.1 * U, p.col);
      else { g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, 0.6 * U, 0, Math.PI * 2); g.fill(); }
    }
    this.parts.length = n;
    g.globalAlpha = 1;
  },

  // The line from its start to share t (0..1) of the way.
  pathTo(S, t) {
    const P = S.pts;
    const n = Math.min(P.length, Math.max(1, Math.floor(t * (P.length - 1)) + 1));
    this.path(P, n);
    const [x, y] = MsShapes.at(S, t);
    this.g.lineTo(x, y);
  },

  path(pts, n) {
    const g = this.g;
    g.beginPath();
    for (let i = 0; i < n; i++) (i ? g.lineTo : g.moveTo).call(g, pts[i][0], pts[i][1]);
  },

  heart(x, y, s, fill) {
    const g = this.g;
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
  },

  star(x, y, r, fill) {
    const g = this.g;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  },
};
