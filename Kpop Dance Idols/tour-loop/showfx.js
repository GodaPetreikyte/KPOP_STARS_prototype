// showfx.js — copied from idol-debut/showfx.js (its "Porting the show"; again with its higher confetti,
// 2026-12-02), prefixes renamed to Tl / TL_SFX_. The live show's effects, fired straight from the effect buttons (no panel), on two
// canvases the size of the stage: back (under the idols) and front (over them). Scene-free: the scene
// gives init() its canvases and an edge-glow element, sets `spots` (where things stand on its stage) and
// `cam` (its camera) every frame, and calls fire(id), update(dt, beat) and clear().
//   lights    a port of the Unity LiveShowEffects lights (Assets/Scripts/LiveShow, the LiveShow scene's
//             tuning): two mirrored pairs of beams (the Unity fx_light_beam sprite) hanging from the truss,
//             each sweeping on its own (InOutSine yoyo), pulsing on the beat (1 -> 0.55 each half beat),
//             a soft pool of light at each idol's feet and a wash over the stage art, fading in and out
//             over 0.35 s, 8 s in all; the screen's edges glow on the beat while they are on
//   lasers    live-show's lasers (mv-game lights.js): thin beams fanning from the two top corners,
//             sweeping, a colour per bar, pulsing on the beat, for a few seconds
//   confetti  live-show's rainbow confetti: two cannons at the stage's front corners fire inward and up,
//             higher than live-show's (into the upper third)
//   flames    live-show's Blue Fire jets (taller here), sparklers its sparkler fountains: from the
//             front corners (front canvas) and from two spots at the back of the floor (back canvas)
// Everything lives in the stage's own space: `spots` are fractions of the stage element with the
// camera at rest, and both canvases draw through `cam` ({ z, tx, ty }: stage px = t + z * rest px, the
// same transform as the background), so a zoom or a pan carries the effects with the stage instead of
// sliding under them. Only the edge glow is the screen's. Particle numbers and speeds are live-show's;
// the lights' timings are the Unity scene's.

const TL_SFX_LIGHTS_SEC = 8;           // LiveShowConfig.lightsDuration
const TL_SFX_LIGHTS_FADE = 0.35;       // beamFadeDuration
const TL_SFX_LIGHTS_PULSE_LOW = 0.55;  // beamPulseLow
// the Unity beam pairs: colours (left, right), lean and sweep (degrees), sweep time (s); x across the
// stage image and the hang point's height are where this stage's truss is
const TL_SFX_BEAMS = [
  { l: [255, 77, 191], r: [77, 179, 255], lean: 8, sweep: 24, sec: 2.2, dx: 170 },
  { l: [166, 128, 255], r: [255, 153, 217], lean: 26, sweep: 14, sec: 1.7, dx: 550 },
];
const TL_SFX_LASER_SEC = 6;
const TL_SFX_PYRO_SEC = 0.9;
const TL_SFX_CONFETTI = ['#ff4fa3', '#ffd54f', '#80d8ff', '#b388ff', '#69f0ae', '#ffffff'];
const TL_SFX_LASER_HUES = [320, 190, 50, 280, 140];

const TlShowFx = {
  back: null,
  front: null,
  parts: [],
  backParts: [],
  emitters: [],
  lightsT: -1,          // seconds into the lights, or -1
  laserT: -1,
  beam: null,           // the beam sprite, tinted per colour
  tints: {},
  glow: {},
  spots: null,          // set every frame: { front: [[x, y, dir]...], back: [[x, y]...], beam(dx) -> [x, y], lasers: [[x, y]...], feet: [[x, y, h]...], wash, len }
  cam: { z: 1, tx: 0, ty: 0 },
  edge: null,

  init(back, front, edge) {
    this.back = tlSfxLayer(back);
    this.front = tlSfxLayer(front);
    this.edge = edge;
    this.beam = new Image();
    this.beam.src = 'tour-loop/assets/ui/fx_light_beam.webp';
    this.beam.onload = () => {
      for (const b of TL_SFX_BEAMS) for (const c of [b.l, b.r]) this.tints[c.join()] = tlSfxTint(this.beam, c);
    };
    this.glow = {
      blueHot: tlSfxGlow('150,215,255'), blue: tlSfxGlow('60,170,255'), blueCool: tlSfxGlow('120,60,255'),
      spark: tlSfxGlow('255,220,120'), pool: tlSfxGlow('255,230,247'), wash: tlSfxGlow('255,179,242'),
    };
  },

  clear() {
    this.parts = [];
    this.backParts = [];
    this.emitters = [];
    this.lightsT = -1;
    this.laserT = -1;
    this.edge.classList.remove('on');
    for (const L of [this.back, this.front]) { L.ctx.clearRect(0, 0, L.w, L.h); L.dirty = false; tlSfxShow(L); }
  },

  fire(id) {
    if (id === 'lights') { this.lightsT = 0; this.edge.classList.add('on'); }
    else if (id === 'lasers') this.laserT = 0;
    else if (id === 'confetti') this.confetti();
    else this.pyro(id);
  },

  confetti() {
    for (const [x, y, dir] of this.spots.front) {
      for (let i = 0; i < 70; i++) {
        // steeper and faster than live-show's, so the pieces reach the upper third of the screen
        const a = -Math.PI / 2 + dir * (0.08 + Math.random() * 0.42);
        const v = 1.05 + Math.random() * 0.55;
        this.parts.push({ kind: 'confetti', x, y, vx: Math.cos(a) * v * 0.5, vy: Math.sin(a) * v, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14,
          s: 0.008 + Math.random() * 0.008, life: 0, max: 3.5 + Math.random() * 1.5, color: tlPick(TL_SFX_CONFETTI), wob: Math.random() * 6 });
      }
      this.parts.push({ kind: 'flash', x, y, life: 0, max: 0.3, color: '255,255,255' });
    }
  },

  pyro(style) {
    for (const [x, y] of this.spots.front) this.emitters.push({ x, y, back: false, style, t: 0 });
    for (const [x, y] of this.spots.back) this.emitters.push({ x, y, back: true, style, t: 0 });
  },

  // beat: song beats (fractional), for the pulses.
  update(dt, beat) {
    for (const e of this.emitters) { e.t += dt; this.emit(e, dt); }
    this.emitters = this.emitters.filter((e) => e.t < TL_SFX_PYRO_SEC);
    if (this.lightsT >= 0) {
      this.lightsT += dt;
      if (this.lightsT > TL_SFX_LIGHTS_SEC) { this.lightsT = -1; this.edge.classList.remove('on'); }
    }
    if (this.laserT >= 0) {
      this.laserT += dt;
      if (this.laserT > TL_SFX_LASER_SEC) this.laserT = -1;
    }
    const B = this.back;
    if (this.lightsT >= 0 || this.laserT >= 0 || this.backParts.length || B.dirty) {
      this.begin(B);
      if (this.lightsT >= 0) this.drawLights(beat);
      if (this.laserT >= 0) this.drawLasers(beat);
      this.backParts = this.drawParts(B, this.backParts, dt);
      B.ctx.setTransform(1, 0, 0, 1, 0, 0);
      B.dirty = this.lightsT >= 0 || this.laserT >= 0 || this.backParts.length > 0;
    }
    tlSfxShow(B);
    const F = this.front;
    if (this.parts.length || F.dirty) {
      this.begin(F);
      this.parts = this.drawParts(F, this.parts, dt);
      F.ctx.setTransform(1, 0, 0, 1, 0, 0);
      F.dirty = this.parts.length > 0;
    }
    tlSfxShow(F);
    if (this.edge.classList.contains('on')) {
      const o = (0.45 + 0.55 * (1 - (beat % 1)) ** 2).toFixed(1);
      if (this.edge.style.opacity !== o) this.edge.style.opacity = o;
    }
  },

  // Clears a layer and sets the camera's transform on it (canvas px: r per stage px).
  begin(L) {
    const r = L.w / Math.max(1, L.canvas.clientWidth);
    const { z, tx, ty } = this.cam;
    L.ctx.setTransform(1, 0, 0, 1, 0, 0);
    L.ctx.clearRect(0, 0, L.w, L.h);
    L.ctx.setTransform(z, 0, 0, z, tx * r, ty * r);
  },

  emit(e, dt) {
    const fade = 1 - e.t / TL_SFX_PYRO_SEC;
    const out = e.back ? this.backParts : this.parts;
    if (e.style === 'flames') {
      // live-show's Blue Fire, a column about 1.5x its height
      for (let i = Math.round(dt * 220); i > 0; i--) {
        out.push({ kind: 'flame', x: e.x + (Math.random() - 0.5) * 0.012, y: e.y, vx: (Math.random() - 0.5) * 0.08, vy: -(1.15 + Math.random() * 0.6) * (0.6 + 0.4 * fade),
          s: 0.018 + Math.random() * 0.02, life: 0, max: 0.5 + Math.random() * 0.3 });
      }
      if (Math.random() < dt * 20) out.push({ kind: 'flash', x: e.x, y: e.y - 0.03, life: 0, max: 0.25, color: '80,160,255' });
    } else {
      for (let i = Math.round(dt * 220); i > 0; i--) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.45;
        const v = 0.55 + Math.random() * 0.45;
        out.push({ kind: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * v * 0.6, vy: Math.sin(a) * v, life: 0, max: 0.8 + Math.random() * 0.6, px: e.x, py: e.y });
      }
    }
  },

  // The Unity lights: beams swing round their hang point, pulse on the beat, all faded in and out.
  drawLights(beat) {
    const { ctx, w, h } = this.back;
    const t = this.lightsT;
    const fade = Math.min(1, t / TL_SFX_LIGHTS_FADE, (TL_SFX_LIGHTS_SEC - t) / TL_SFX_LIGHTS_FADE);
    const pulse = TL_SFX_LIGHTS_PULSE_LOW + (1 - TL_SFX_LIGHTS_PULSE_LOW) * (0.5 + 0.5 * Math.cos(beat * Math.PI * 2));
    const S = this.spots;
    ctx.globalCompositeOperation = 'lighter';
    // the wash over the stage art (it only fades: pulsing the whole room would flicker)
    const wr = S.len * h * 0.9;
    ctx.globalAlpha = 0.55 * fade;
    ctx.drawImage(this.glow.wash, S.wash[0] * w - wr, S.wash[1] * h - wr * 0.6, wr * 2, wr * 1.2);
    ctx.globalAlpha = fade * pulse;
    for (const b of TL_SFX_BEAMS) {
      const s = -Math.cos((t / b.sec) * Math.PI);   // InOutSine back and forth, from -1
      for (const [side, col] of [[-1, b.l], [1, b.r]]) {
        const img = this.tints[col.join()];
        if (!img) continue;
        const [ox, oy] = S.beam(side * b.dx);
        const dir = -side;                            // the left beam leans in to the right, the right one mirrored
        const ang = ((b.lean + b.sweep * s) * dir) * Math.PI / 180;
        const len = S.len * h;
        ctx.save();
        ctx.translate(ox * w, oy * h);
        ctx.rotate(-ang);
        // twice: the Unity beams are additive and bright over the stage art
        ctx.drawImage(img, -len * 0.19, 0, len * 0.38, len);
        ctx.drawImage(img, -len * 0.12, 0, len * 0.24, len);
        ctx.restore();
      }
    }
    // a pool of light at each idol's feet
    ctx.globalAlpha = 0.95 * fade * pulse;
    for (const [x, y, ih] of S.feet) {
      const r = ih * h * 0.42;
      ctx.drawImage(this.glow.pool, x * w - r, y * h - r * 0.32, r * 2, r * 0.64);
      ctx.drawImage(this.glow.pool, x * w - r * 0.6, y * h - r * 0.2, r * 1.2, r * 0.4);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  },

  drawLasers(beat) {
    const { ctx, w, h } = this.back;
    const t = this.laserT;
    const fade = Math.min(1, t / 0.3, (TL_SFX_LASER_SEC - t) / 0.4);
    const pulse = (1 - (beat % 1)) ** 3;
    const bar = Math.floor(beat / 4);
    const len = Math.hypot(w, h);
    ctx.globalCompositeOperation = 'lighter';
    this.spots.lasers.forEach(([ex, ey], e) => {
      const side = e ? -1 : 1;
      const hue = TL_SFX_LASER_HUES[(bar + e) % TL_SFX_LASER_HUES.length];
      for (let i = 0; i < 5; i++) {
        const angle = Math.PI / 2 - side * (0.25 + i * 0.16) + Math.sin(t * 1.4 + i * 0.5 + e) * 0.35;
        const x1 = ex * w + Math.cos(angle) * len;
        const y1 = ey * h + Math.sin(angle) * len;
        for (const [lw, alpha] of [[h * 0.018, 0.12], [h * 0.004, 0.75]]) {
          ctx.strokeStyle = `hsla(${hue}, 100%, 65%, ${alpha * fade * (0.7 + 0.3 * pulse)})`;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(ex * w, ey * h);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
      const r = h * 0.06;
      ctx.globalAlpha = 0.9 * fade;
      ctx.fillStyle = `hsl(${hue}, 100%, 80%)`;
      ctx.beginPath();
      ctx.arc(ex * w, ey * h, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    ctx.globalCompositeOperation = 'source-over';
  },

  // Moves and draws one list of particles (live-show's showfx.js); returns the ones still alive.
  drawParts(L, list, dt) {
    const { ctx, w: W, h: H } = L;
    const next = [];
    for (const p of list) {
      p.life += dt;
      if (p.life >= p.max) continue;
      next.push(p);
      const t = p.life / p.max;
      if (p.kind === 'confetti') {
        p.vy += 1.4 * dt;
        p.vx *= 1 - 1.6 * dt;
        if (p.vy > 0.09) p.vy = 0.09;
        p.x += (p.vx + Math.sin(p.life * 3 + p.wob) * 0.02) * dt * (H / W);
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        ctx.globalAlpha = t < 0.85 ? 1 : (1 - t) / 0.15;
        ctx.save();
        ctx.translate(p.x * W, p.y * H);
        ctx.rotate(p.rot);
        const s = p.s * H;
        const flip = Math.abs(Math.cos(p.life * 6 + p.wob));
        ctx.fillStyle = p.color;
        ctx.fillRect(-s * 0.5, -s * flip, s, s * 2 * flip + 1);
        ctx.restore();
        continue;
      }
      if (p.kind === 'flash') {
        const r = H * (0.05 + 0.1 * t);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.9 * (1 - t);
        ctx.drawImage(p.color === '255,255,255' ? this.glow.pool : this.glow.blue, p.x * W - r, p.y * H - r, r * 2, r * 2);
        ctx.globalCompositeOperation = 'source-over';
        continue;
      }
      p.x += p.vx * dt * (H / W);
      p.y += p.vy * dt;
      ctx.globalCompositeOperation = 'lighter';
      if (p.kind === 'flame') {
        p.vy *= 1 - 1.2 * dt;
        const key = t < 0.2 ? 'blueHot' : t < 0.5 ? 'blue' : 'blueCool';
        const s = p.s * H * (0.7 + 0.9 * Math.sin(Math.PI * Math.min(1, t * 1.2)));
        ctx.globalAlpha = (1 - t) * 0.6;
        ctx.drawImage(this.glow[key], p.x * W - s, p.y * H - s, s * 2, s * 2);
      } else {
        p.vy += 1.1 * dt;
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = t < 0.4 ? '#fffbe6' : '#ffc94d';
        ctx.lineWidth = Math.max(1, H * 0.0035);
        ctx.beginPath();
        ctx.moveTo(p.px * W, p.py * H);
        ctx.lineTo(p.x * W, p.y * H);
        ctx.stroke();
        const s = H * 0.008;
        ctx.drawImage(this.glow.spark, p.x * W - s, p.y * H - s, s * 2, s * 2);
        p.px = p.x;
        p.py = p.y;
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
    return next;
  },
};

// A canvas that follows its CSS size (device pixels capped at 1.5x); dirty: one more clear is due.
function tlSfxLayer(canvas) {
  const layer = { canvas, ctx: canvas.getContext('2d'), w: 1, h: 1, dirty: false };
  const fit = () => {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    layer.w = canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    layer.h = canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
  };
  new ResizeObserver(fit).observe(canvas);
  fit();
  return layer;
}

// An empty canvas is hidden, so it is no layer for the GPU to composite every frame.
function tlSfxShow(L) {
  const v = L.dirty ? 'visible' : 'hidden';
  if (L.canvas.style.visibility !== v) L.canvas.style.visibility = v;
}

// A soft round glow of one colour, drawn once and stamped with drawImage.
function tlSfxGlow(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${rgb}, 1)`);
  g.addColorStop(0.4, `rgba(${rgb}, .6)`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}

// The white beam sprite in one colour (the Unity lights tint an additive material the same way).
function tlSfxTint(img, rgb) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = `rgb(${rgb.join()})`;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}
