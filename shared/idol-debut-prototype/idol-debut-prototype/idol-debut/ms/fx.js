// fx.js — the level's finale: fireworks over the band as the popup comes up, as idol-balance's (its
// FX.firework from ribbon-dance/fx.js: a ring of sparks, twinkling stars and a ring). One canvas over
// the whole stage, under the popup; drawn only while particles live, cleared once when the last one
// goes. Positions in stage px, sizes in stage heights (`h`). Numbers invented for the prototype.

const MS_FX = {
  shells: 18,            // fireworks per finale
  every: 0.12,           // s between them
  xs: [0.12, 0.62],      // where they burst: across the band (the popup sits right), stage widths
  ys: [0.22, 0.48],      // stage heights from the top, below the HUD
  // colours by stars: 2-3 gold, pink and white; fewer softer pinks and lilacs
  colors: [['#ff9be0', '#c49bff'], ['#ffd84f', '#ff4fb8', '#fff']],
  max: 700,              // particle cap; the oldest go first
  gravity: 1.05,         // stage heights per second squared, times a particle's grav
};

const MsFx = {
  canvas: null,
  g: null,
  w: 0, h: 0, dpr: 1,
  parts: [],
  queue: [],             // shells still to fire: { t (s from now), x, y, colors }
  dirty: false,          // something is on the canvas

  init(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
  },

  // The stage's size in px (called on every layout change).
  resize(w, h) {
    this.w = w; this.h = h;
    this.dpr = Math.min(MS_CANVAS_DPR_CAP, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.dirty = true;
  },

  // The finale: MS_FX.shells fireworks in quick succession.
  finale(stars) {
    const F = MS_FX;
    const colors = F.colors[stars >= 2 ? 1 : 0];
    this.queue = Array.from({ length: F.shells }, (_, i) => ({
      t: i * F.every,
      x: (F.xs[0] + Math.random() * (F.xs[1] - F.xs[0])) * this.w,
      y: (F.ys[0] + Math.random() * (F.ys[1] - F.ys[0])) * this.h,
      colors,
    }));
  },

  // Leaving the popup stops shells not yet fired (sparks in the air finish).
  stop() { this.queue = []; },

  add(p) {
    if (this.parts.length >= MS_FX.max) this.parts.shift();
    this.parts.push({ vx: 0, vy: 0, life: 1, age: 0, size: 0.01, rot: 0, spin: 0, color: '#fff', kind: 'star', grav: 0, drag: 0, ...p });
  },

  burst(x, y, { n = 12, kind = 'star', speed = [0.15, 0.45], size = [0.008, 0.018], life = [0.5, 1.1], colors = ['#fff'], grav = 0, drag = 1.5, ring = false } = {}) {
    for (let i = 0; i < n; i++) {
      const a = ring ? (Math.PI * 2 * i) / n : Math.random() * Math.PI * 2;
      const v = (speed[0] + Math.random() * (speed[1] - speed[0])) * this.h;
      this.add({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, kind, grav, drag,
        size: size[0] + Math.random() * (size[1] - size[0]),
        life: life[0] + Math.random() * (life[1] - life[0]),
        rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 6,
        color: colors[(Math.random() * colors.length) | 0],
      });
    }
  },

  firework(x, y, colors) {
    this.burst(x, y, { n: 26, kind: 'spark', speed: [0.25, 0.42], size: [0.005, 0.009], life: [0.8, 1.3], colors, grav: 0.18, drag: 1.2, ring: true });
    this.burst(x, y, { n: 14, kind: 'star', speed: [0.05, 0.25], size: [0.008, 0.016], life: [0.9, 1.6], colors: ['#fff', ...colors], grav: 0.08 });
    this.add({ x, y, kind: 'ring', color: colors[0], size: 0.16, life: 0.45 });
  },

  update(dt) {
    for (const s of this.queue) {
      s.t -= dt;
      if (s.t <= 0) this.firework(s.x, s.y, s.colors);
    }
    this.queue = this.queue.filter((s) => s.t > 0);
    if (!this.parts.length) {
      if (this.dirty) {
        this.g.setTransform(1, 0, 0, 1, 0, 0);
        this.g.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.dirty = false;
      }
      return;
    }
    const h = this.h;
    for (const p of this.parts) {
      p.age += dt;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vy = p.vy * k + p.grav * MS_FX.gravity * h * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
    }
    this.parts = this.parts.filter((p) => p.age < p.life);
    this.draw();
  },

  draw() {
    const g = this.g;
    const h = this.h;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    this.dirty = true;
    g.globalCompositeOperation = 'lighter';
    for (const p of this.parts) {
      const t = p.age / p.life;
      const s = p.size * h;
      g.globalAlpha = Math.max(0, t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
      if (p.kind === 'star') {
        this.star(p.x, p.y, s * (0.8 + 0.4 * Math.sin(p.age * 18)), p.rot, p.color);
      } else if (p.kind === 'spark') {
        g.strokeStyle = p.color;
        g.lineWidth = s * 0.6;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05);
        g.stroke();
      } else {
        g.strokeStyle = p.color;
        g.lineWidth = h * 0.008 * (1 - t);
        g.beginPath();
        g.arc(p.x, p.y, s * (0.2 + t), 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  },

  // A four-point twinkle with a white core.
  star(x, y, s, rot, color) {
    const g = this.g;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? s * 0.22 : s;
      const a = (i * Math.PI) / 4;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(0, 0, s * 0.22, 0, Math.PI * 2);
    g.fill();
    g.restore();
  },
};
