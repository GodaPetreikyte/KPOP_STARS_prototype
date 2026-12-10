// fx.js — confetti and sparkle bursts on #fx, a stage-sized canvas drawn only while particles live (a
// cleared canvas still uploads a full-screen texture, so it is left alone when empty).

const TL_FX_DPR = 1.5;
const TL_CONFETTI = ['#ff6fb5', '#ffd23f', '#7ff3dd', '#9fb6ff', '#c9a3ff', '#ffffff'];
const TlFx = {
  cv: null, g: null, parts: [], dirty: false,

  init() {
    this.cv = $('fx');
    this.g = this.cv.getContext('2d');
    this.resize();
  },
  resize() {
    const r = Math.min(window.devicePixelRatio || 1, TL_FX_DPR);
    this.cv.width = Math.round(TlUI.W * r);
    this.cv.height = Math.round(TlUI.H * r);
    this.g.setTransform(r, 0, 0, r, 0, 0);
  },
  clear() {
    this.parts.length = 0;
    this.dirty = true;
  },

  // Confetti cards falling from (x, y) px, thrown up and out (tilted by `tilt` radians: + leans right).
  confetti(x, y, n = 60, spread = 1, tilt = 0, colors = TL_CONFETTI) {
    const u = TlUI.H / 100;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + tilt + (Math.random() - 0.5) * 1.6 * spread;
      const v = (40 + Math.random() * 60) * u;
      this.parts.push({ kind: 'card', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14,
        w: (0.9 + Math.random() * 0.8) * u, h: (1.6 + Math.random()) * u, c: colors[k % colors.length], life: 2.6 + Math.random(), age: 0, drag: 1.4, grav: 60 * u });
    }
  },
  // A ring of sparkles from (x, y).
  burst(x, y, color, n = 18) {
    const u = TlUI.H / 100;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + Math.random() * 0.3;
      const v = (25 + Math.random() * 30) * u;
      this.parts.push({ kind: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (0.8 + Math.random() * 0.8) * u, c: color || '#ffe066',
        life: 0.6 + Math.random() * 0.4, age: 0, drag: 3, grav: 0 });
    }
  },

  // A celebration: n stars, sparkles and confetti cards appear over a w x h box standing on (x, y) (its
  // bottom middle) and float up, swaying, fading as they go.
  rise(x, y, w, h, colors, n = 40) {
    const u = TlUI.H / 100;
    for (let k = 0; k < n; k++) {
      const card = k % 3 === 0;
      const p = {
        kind: card ? 'card' : 'star', x: x + (Math.random() - 0.5) * w, y: y - Math.random() * h,
        vx: (Math.random() - 0.5) * 12 * u, vy: -(10 + Math.random() * 22) * u, c: colors[k % colors.length],
        life: 1.1 + Math.random() * 0.9, age: -Math.random() * 0.35, drag: 0.6, grav: -14 * u,
      };
      if (card) Object.assign(p, { rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, w: (0.8 + Math.random() * 0.6) * u, h: (1.4 + Math.random() * 0.8) * u });
      else p.r = (0.9 + Math.random() * 1.1) * u;
      this.parts.push(p);
    }
  },

  tick(dt) {
    if (!this.parts.length) {
      if (this.dirty) { this.g.clearRect(0, 0, TlUI.W, TlUI.H); this.dirty = false; }
      return;
    }
    const g = this.g;
    g.clearRect(0, 0, TlUI.W, TlUI.H);
    this.dirty = true;
    const keep = [];
    for (const p of this.parts) {
      p.age += dt;
      if (p.age >= p.life) continue;
      if (p.age < 0) { keep.push(p); continue; }   // not yet out (a staggered start)
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vy = p.vy * d + p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const fade = Math.min(1, (p.life - p.age) / 0.4);
      g.globalAlpha = fade;
      g.fillStyle = p.c;
      if (p.kind === 'card') {
        p.rot += p.vr * dt;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.scale(1, Math.cos(p.rot * 1.7));
        g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        g.restore();
      } else {
        const r = p.r * (1 - p.age / p.life * 0.5);
        g.beginPath();
        for (let k = 0; k < 8; k++) {
          const rr = k % 2 ? r * 0.4 : r;
          const a = k * Math.PI / 4;
          g.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
        }
        g.fill();
      }
      keep.push(p);
    }
    g.globalAlpha = 1;
    this.parts = keep;
  },
};
