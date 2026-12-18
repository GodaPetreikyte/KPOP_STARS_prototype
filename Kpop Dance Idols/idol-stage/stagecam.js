// stagecam.js — the concert stage seen through a music-video camera, directed like a K-pop live stage
// (the Initial idea's Show director, stage/show.js SHOW_SHOTS): every take is a camera move over its
// beats (a push in, a pan across the girls, a crane up from the waist to the face, a drifting close-up,
// a duo shot), takes cut on the phrase with a white flash and go round the girls, combo events punch the
// zoom, and in fever the cuts come every bar and the camera pulses on the beat. The Initial idea's dutch
// and mirrored shots are left out: the Spine overlay places the idols from their boxes on screen, so a
// rotated or flipped stage would draw them in the wrong place.
// The mapping (stage-image pixels to the window through the camera) is ported from tour-loop/show.js
// (mapping(), shot(), place()). The idols stand on the image's floor (IS_FLOOR); the effects (TlShowFx)
// are told where things are and drawn through the same camera.

const IS_CAM = { hud: 0.08, headGap: 0.1, feet: 0.84, feetMax: 0.84, maxH: 0.62, close: [1.35, 1.9] };
function isStageH(y) { return 560 - (742 - y) * 1.6; }   // an idol's height in image px with her feet at y
function isLerp(a, b, k) { return a + (b - a) * k; }
function isEase(k) { return k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; }

// Turns idol i to face right (1) or left (-1) by mirroring her skeleton. The rig's hair and skirt are
// physics bones: a mirror flips every bone's world position in one frame, and physics takes that as a
// huge swing (the skirt flew out 40-90° and took ~2 s to settle). Restarting physics from her new pose
// makes the turn clean, as the rig has no turn clip and the flip is instant anyway.
function isFace(i, face) {
  const sk = TlIdols.list[i]?.wc?.skeleton;
  if (!sk || sk.scaleX === face) return;
  sk.scaleX = face;
  for (const p of sk.physics) p.reset(sk);
}

// The takes. Each gives the camera at progress p (0..1) through the take: { z, fx, fy, tx, ty } (the
// rest-image point fx, fy lands on screen at tx, ty at zoom z). F: the framing (framing()); g: the girl.
const IS_TAKES = {
  wide: (p, F) => ({ ...F.wide, z: F.wide.z * (1 + 0.05 * p) }),
  push: (p, F) => ({ fx: F.parts[1].x, fy: F.parts[1].head, tx: F.W / 2, ty: F.top, z: F.wide.z * isLerp(1.02, 1.3, isEase(p)) }),
  pan: (p, F) => IsStage.panTake(isEase(p), F),
  panBack: (p, F) => IsStage.panTake(1 - isEase(p), F),
  close: (p, F, g) => {
    const q = F.parts[g];
    return { fx: q.x + (p - 0.5) * q.h * 0.08, fy: q.head, tx: F.W / 2, ty: F.top, z: F.close[g] * (1 + 0.05 * p) };
  },
  crane: (p, F, g) => {
    const q = F.parts[g];
    const e = isEase(p);
    return { fx: q.x, fy: isLerp(q.head + q.h * 0.55, q.head, e), tx: F.W / 2, ty: isLerp(F.H * 0.5, F.top, e), z: F.wide.z * 1.45 };
  },
  duo: (p, F, g) => {
    const q = F.parts[g];
    const o = F.parts[g === 1 ? 2 : 1];
    return { fx: (q.x + o.x) / 2, fy: Math.min(q.head, o.head), tx: F.W / 2, ty: F.top, z: F.wide.z * 1.35 * (1 + 0.04 * p) };
  },
  // events: a girl's center moment (a quick push onto her face) and the killing part (a wide hero shot)
  center: (p, F, g) => {
    const q = F.parts[g];
    return { fx: q.x, fy: q.head, tx: F.W / 2, ty: F.top, z: F.close[g] * isLerp(0.85, 1.12, 1 - (1 - Math.min(1, p * 2)) ** 3) };
  },
  killing: (p, F) => ({ ...F.wide, ty: F.top + F.H * 0.05, z: F.wide.z * isLerp(1, 1.12, isEase(p)) }),
};

const IsStage = {
  pos: [], cam: null, map: null, facing: [1, 1, 1], physicsReset: 0,
  take: null,      // { name, girl, b0 (beat it started, set on its first frame), len (beats) }
  takeNo: 0,       // takes so far this concert (the sequences go round)
  F: null,         // the framing for takes (framing()), remade on a resize
  punch: 0,        // extra zoom that decays (hits, combo events)
  pulse: false,    // the beat pulse (fever)
  holdUntil: -1e9, // a forced take (an event) is not cut away before this beat
  solo: false,     // only Mina's slot on stage (set by IsConcert.enter)
  style: null,     // this show's stage (isStageStyle: formation, the director's takes; set by IsConcert.enter)
  screen: IS_SCREEN_RECT,   // the room's lit screen (image px): IS_SCREEN_RECT, or a backdrop's (setRoom)

  // Everyone on her formation spot.
  formation() { return (this.style?.formation || IS_FORMATION).map(([u, v]) => this.spot(u, v)); },
  // A floor spot in image px from formation units (u across, v toward the front).
  spot(u, v) {
    const F = IS_FLOOR;
    return { x: F.cx + u * F.rx * F.reach, y: F.cy + v * F.ry * F.reach };
  },

  // The stage image's mapping (tour-loop's mapping()); restOnly: just what framing() needs.
  mapping(restOnly) {
    const R = TL_STAGE_ROOM;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = Math.max(W / R.w, H / R.h);
    const ox = (W - R.w * k) / 2;
    const oy = (H - R.h * k) * R.posY;
    const at = (x, y) => [ox + x * k, oy + y * k];
    const lift = Math.max(0, at(0, 742)[1] - IS_CAM.feetMax * H);
    const fit = Math.min(1, (IS_CAM.maxH * H) / (560 * k), (at(0, 742)[1] - lift - H * (IS_CAM.hud + 0.04)) / (560 * k));
    const rest = (ix, iy) => [ox + (800 + (ix - 800) * fit) * k, oy + iy * k - lift];
    const [cx, cy] = at(800, 560);
    const c = this.cam;
    if (restOnly || !c) return { k, fit, rest, cy, H, ox, oy };
    const z = c.z;
    let dx = c.tx - cx - z * (c.fx - cx);
    let dy = c.ty - cy - z * (c.fy - cy);
    dx = Math.min(z * cx - cx, Math.max(W - cx - z * (W - cx), dx));
    dy = Math.min(z * cy - cy, Math.max(H - cy - z * (H - cy), dy));
    const view = (ix, iy) => {
      const bx = ox + (800 + (ix - 800) * fit) * k;
      const by = oy + iy * k - lift;
      return [cx + dx + z * (bx - cx), cy + dy + z * (by - cy)];
    };
    const restSet = (ix, iy) => [ox + ix * k, oy + iy * k];
    return { k, fit, z, cx, cy, dx, dy, ox, oy, view, rest, restSet, bgT: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${z.toFixed(4)})` };
  },

  // What the takes frame from (tour-loop's shot()): the girls' heads, feet and x on screen at rest, the
  // head line under the HUD, the wide shot (all three head to feet) and each girl's close-up zoom.
  framing() {
    const base = this.mapping(true);
    const W = window.innerWidth;
    const H = window.innerHeight;
    const top = H * (IS_CAM.hud + IS_CAM.headGap);
    const parts = this.formation().map((p) => {
      const [x, y] = base.rest(p.x, p.y);
      const h = isStageH(p.y) * base.k * base.fit;
      return { x, feet: y, head: y - h, h };
    });
    const head = Math.min(...parts.map((q) => q.head));
    const feet = Math.max(...parts.map((q) => q.feet));
    const gx = (Math.min(...parts.map((q) => q.x)) + Math.max(...parts.map((q) => q.x))) / 2;
    const wz = Math.max(1, Math.min(1.35, (H * IS_CAM.feet - top) / Math.max(1, feet - head)));
    const close = parts.map((q) => Math.max(IS_CAM.close[0], Math.min(IS_CAM.close[1], (H * IS_CAM.feet - top) / (q.h * 0.55))));
    return { W, H, top, parts, cy: base.cy, wide: { z: wz, fx: gx, fy: head, tx: W / 2, ty: top }, close };
  },

  // A pan across the girls at chest height (k: 0 at Luna, 1 at Sora).
  panTake(k, F) {
    const [L, C, R] = F.parts;
    return { fx: isLerp(L.x, R.x, k), fy: C.head + C.h * 0.1, tx: F.W / 2, ty: F.top + F.H * 0.04, z: F.wide.z * 1.5 };
  },

  // The image must cover the screen and the point fy keep under its line: zoom in less where the
  // clamped camera would push it above (the head line under the HUD).
  safe(s) {
    const F = this.F;
    const cy = F.cy;
    let z = s.z;
    for (; z > 1.001; z -= 0.01) {
      const dy = Math.min(z * cy - cy, Math.max(F.H - cy - z * (F.H - cy), s.ty - cy - z * (s.fy - cy)));
      if (cy + dy + z * (s.fy - cy) >= Math.min(s.ty, F.top) - F.H * 0.02) break;
    }
    return { ...s, z: Math.max(1, z) };
  },

  // Cut to a take. girl: 0..2 (whose shot); len: beats; flash: the white cut flash.
  cut(name, flash, girl = 1, len = IS_DIRECTOR.beats) {
    if (!this.F) this.F = this.framing();
    this.take = { name, girl, b0: null, len };
    if (flash) tlReplay($('cutFlash'), 'on');
    // a cut changes the idols' size at once; their hair physics would swing across their faces from
    // it, so it starts over in the new framing (for a few frames: the overlay applies the new size on
    // its own next frame)
    this.physicsReset = 3;
  },
  // The next take of the show (play): round the sequence and the girls, two takes each. swirl: a swirl
  // is up in the middle (no close-ups on the centre); fever: the fever sequence, a cut every bar.
  direct(beat, len, swirl, fever) {
    if (beat < this.holdUntil) return;
    const i = this.takeNo++;
    const S = this.style || isStageStyle(null);
    const seq = fever ? S.fever : S.seq;
    let name = seq[i % seq.length];
    let girl = Math.floor(i / 2) % 3;
    if (swirl && !['wide', 'push', 'pan', 'panBack'].includes(name)) name = i % 2 ? 'pan' : 'wide';
    // solo (the onboarding's audition): every take on her, none across the empty spots
    if (this.solo) {
      girl = 1;
      if (['pan', 'panBack', 'duo'].includes(name)) name = i % 2 ? 'close' : 'push';
    }
    this.cut(name, true, girl, len);
  },
  // An event's take: it holds for len beats whatever the director wants.
  force(name, girl, beat, len, punch) {
    this.cut(name, true, girl, len);
    this.holdUntil = beat + len;
    this.punch = Math.max(this.punch, punch);
  },
  resetPhysics() {
    for (const d of TlIdols.list) {
      const sk = d.wc?.skeleton;
      if (sk?.physics) for (const c of sk.physics) c.reset(sk);
    }
  },
  // The stage room: a comeback's backdrop or the house stage (isBackdrop), and the screen lit in the dark.
  setRoom(city) {
    const src = isBackdrop(city);
    if (!$('bg').src.endsWith(src)) { $('bg').src = src; $('bgScreen').src = src; }
    this.screen = city?.backdrop ? IS_BACKDROP_SCREEN : IS_SCREEN_RECT;
    document.body.style.setProperty('--roomTint', city?.tint || 'hue-rotate(0deg)');   // a shop stage re-lights a city's room (shop.js)
  },
  // A new concert: the director from the top.
  reset() { this.takeNo = 0; this.holdUntil = -1e9; this.punch = 0; this.pulse = false; },
  // The framing again (after a resize).
  reframe() { this.F = this.framing(); },

  // Every frame: the camera at its point in the take (plus the punch and the beat pulse), the idols
  // placed through it (pos: image px of their feet; facing: 1 or -1), the room, the lit screen and the
  // effects follow.
  place(dt, beat) {
    if (!this.take) this.cut('wide');
    if (this.physicsReset > 0) { this.physicsReset--; this.resetPhysics(); }
    const tk = this.take;
    if (tk.b0 == null) tk.b0 = beat;
    const p = Math.max(0, Math.min(1, (beat - tk.b0) / tk.len));
    const v = IS_TAKES[tk.name](p, this.F, tk.girl);
    this.punch *= Math.exp(-dt * IS_DIRECTOR.punchDecay);
    const ph = ((beat % 1) + 1) % 1;
    const pulse = this.pulse ? IS_DIRECTOR.beatPulse * Math.exp(-ph * 6) : 0;
    this.cam = this.safe({ ...v, z: v.z * (1 + this.punch + pulse) });
    const m = this.mapping();
    this.map = m;
    const st = $('stage');
    const SW = TlUI.W;
    const SH = TlUI.H;
    const sx = st.offsetLeft;
    const sy = st.offsetTop;
    const scale = m.k * m.fit * m.z;
    const feet = [];
    TL_IDOLS.forEach((_, i) => {
      const p = this.pos[i];
      if (!p) { TlIdols.hide(i); return; }
      const [x, y] = m.view(p.x, p.y);
      const h = isStageH(p.y) * scale;
      TlIdols.place(i, x - sx, y - sy, h);
      isFace(i, this.facing[i]);
      const [rx, ry] = m.rest(p.x, p.y);
      feet.push([(rx - sx) / SW, (ry - sy) / SH, h / m.z / SH]);
    });
    TlIdols.sortDepth();
    for (const id of ['bg', 'bgScreen']) {
      const el = $(id);
      if (el.style.transform !== m.bgT) {
        el.style.transformOrigin = `${m.cx.toFixed(1)}px ${m.cy.toFixed(1)}px`;
        el.style.transform = m.bgT;
      }
    }
    // the lit LED screen: the room's own pixels, clipped to the screen (same transform as the room)
    const R = this.screen;
    const [x0, y0] = m.restSet(R.x0, R.y0);
    const [x1, y1] = m.restSet(R.x1, R.y1);
    const W = window.innerWidth;
    const H = window.innerHeight;
    tlSet($('bgScreen'), 'clipPath', `inset(${y0.toFixed(0)}px ${(W - x1).toFixed(0)}px ${(H - y1).toFixed(0)}px ${x0.toFixed(0)}px round 0.4%)`);
    const sf = (ix, iy) => { const [x, y] = m.restSet(ix, iy); return [(x - sx) / SW, (y - sy) / SH]; };
    TlShowFx.spots = {
      front: [[...sf(400, 744), 1], [...sf(1200, 744), -1]],
      back: [sf(560, 640), sf(1040, 640)],
      beam: (dx) => sf(800 + dx, 30),
      lasers: [sf(190, 40), sf(1410, 40)],
      feet,
      wash: sf(800, 420),
      len: (isStageH(742) * m.k * m.fit * 1.25) / SH,
    };
    TlShowFx.cam = { z: m.z, tx: (1 - m.z) * (m.cx - sx) + m.dx, ty: (1 - m.z) * (m.cy - sy) + m.dy };
    TlShowFx.update(dt, beat);
  },

  // Where an idol's feet and head are on the stage element (px), for effects at her.
  idolBox(i) {
    const d = TlIdols.list[i];
    return { x: d.x, feet: d.y, head: d.y - d.h, h: d.h };
  },
};
