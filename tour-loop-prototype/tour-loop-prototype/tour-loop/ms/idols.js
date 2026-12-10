// idols.js — Mina, Luna and Sora (the kpop_char 4.3 rig from idol-balance's bundle, in their own eyes,
// hair and clothes skins, as spotlight-mix's named idols) dancing part by part, each body part from a
// clip of its own (a built dance takes its arms from one dance, its legs from another).
// Every frame: each idol's idle clip is applied to her own skeleton; each clip a body part dances is
// applied once to a hidden shared skeleton, in two times: scrub (set straight from where the coach's
// comet or the player's finger is on the line, no easing) and live (on the song's beat grid). Their
// bone poses are copied out (the dance clips key bones only, no constraints) and every idol's bones take
// their part's mix: idle -> scrub/live by the part's weight, scrub -> live by its live weight, and a
// part that changes clip fades from the old one. The dance poses are the same for all three idols (one
// rig), so they are worked out once a frame, not three times. While a line is drawn the parts already
// learned are steered by it too (`direct`), so the whole idol moves with the hand. Bones belong to a part
// by subtree (MS_BONE_ROOTS); the widget's own update is replaced (`wc.update`).
// A body from one clip and legs from another can stretch the legs or flip a knee (the feet are planted
// by the legs' clip, the pelvis moves as the body's has it): once the legs dance, the pelvis (`body
// base`, `hips`) leans toward the legs' clip by that pair's fit (MS_LEG_FIT, tools/move_sketch_legs.js).

const MS_POSE_FIELDS = 7;   // x, y, rotation, scaleX, scaleY, shearX, shearY
const MS_CLIP_FADE_SEC = 0.3;   // a part changing clip (a new pick in the builder) fades over this
const MS_PELVIS_BONES = ['body base', 'hips'];   // what leans toward the legs' clip (as tools/move_sketch_legs.js)

const MsIdols = {
  list: [],
  ready: 0,
  scrubBeat: 0,               // the scrub's time, in beats of the move (game.js steers it)
  frame: 0,                   // counts frames (update), so the shared poses are worked out once each
  sharedAt: -1,
  shared: null,               // the hidden skeleton the dance clips are applied to
  clipStates: new Map(),      // clip -> { live, scrub } AnimationStates on the shared skeleton
  snaps: new Map(),           // `${clip}|live` / `|scrub` -> bone poses this frame
  // per part: clip; mode 'idle' | 'scrub' | 'live'; eased weights w (idle -> moving), lw (scrub ->
  // live); learned (dances live, joins the scrub while a line is drawn); fromClip / fade (0..1) while
  // it changes clip
  parts: Object.fromEntries(MS_PART_ORDER.map((p) => [p, { clip: null, mode: 'idle', w: 0, lw: 0, learned: false, fromClip: null, fade: 1 }])),

  init(layer) {
    const b = MS_IDOL_BOUNDS;
    const order = [...MS_IDOLS].sort((a, c) => (a.front ? 1 : 0) - (c.front ? 1 : 0));
    order.forEach((def, i) => {
      const slot = document.createElement('div');
      slot.className = 'idolSlot';
      layer.appendChild(slot);
      const el = document.createElement('spine-skeleton');
      el.rawData = SPINE_IDOL_RAW;
      el.setAttribute('overlay-id', 'ms');
      el.setAttribute('skeleton', 'idol.skel');
      el.setAttribute('atlas', 'idol.atlas');
      el.setAttribute('skin', `kpop_star_01,${def.star}/eyes,${def.star}/hair,${def.star}/clothes`);
      el.setAttribute('animation', def.idle);
      el.setAttribute('fit', 'contain');
      el.setAttribute('bounds-x', String(b.x));
      el.setAttribute('bounds-y', String(b.y));
      el.setAttribute('bounds-width', String(b.w));
      el.setAttribute('bounds-height', String(b.h));
      slot.appendChild(el);
      const idol = { def, slot, el, wc: null, sk: null, idle: null, idleSnap: null, group: null, pelvis: null, placed: '' };
      el.whenReady.then((wc) => {
        idol.wc = wc;
        idol.sk = wc.skeleton;
        if (i === 0) msCapDpr(el.overlay);
        this.hideControlSquare(wc.skeleton);
        this.setup(idol, i);
        wc.update = (dt, sk) => this.pose(idol, dt, sk);
        this.ready++;
      });
      this.list.push(idol);
    });
  },

  setup(idol, i) {
    const sk = idol.sk;
    const data = sk.data;
    if (!this.shared) this.shared = new spine.Skeleton(data);
    const sd = new spine.AnimationStateData(data);
    sd.defaultMix = 0.25;
    idol.idle = new spine.AnimationState(sd);
    idol.idle.setAnimation(0, idol.def.idle, true).trackTime = i * 1.3;
    // each bone's part, by its nearest listed ancestor
    const rootOf = {};
    for (const [part, names] of Object.entries(MS_BONE_ROOTS)) for (const n of names) rootOf[n] = part;
    idol.group = sk.bones.map((bone) => {
      for (let b = bone; b; b = b.parent) if (rootOf[b.data.name]) return rootOf[b.data.name];
      return 'body';
    });
    idol.idleSnap = new Float32Array(sk.bones.length * MS_POSE_FIELDS);
    idol.pelvis = new Set(MS_PELVIS_BONES.map((n) => sk.findBone(n).data.index));
  },

  hideControlSquare(sk) {
    const slot = sk.findSlot('square');
    if (!slot) return;
    sk.data.defaultSkin?.removeAttachment(slot.data.index, 'square');
    slot.pose.setAttachment(null);
  },

  // Feet at (x, y) px in the stage, `h` px from feet to hair top. Called every frame by the camera;
  // written only when it moved.
  place(idol, x, y, h) {
    const key = `${x.toFixed(1)},${y.toFixed(1)},${h.toFixed(1)}`;
    if (key === idol.placed) return;
    idol.placed = key;
    const b = MS_IDOL_BOUNDS;
    const unit = h / MS_IDOL_SPINE_H;
    const s = idol.slot.style;
    s.width = `${b.w * unit}px`;
    s.height = `${b.h * unit}px`;
    s.left = `${x + b.x * unit}px`;
    s.top = `${y - (b.y + b.h) * unit}px`;
  },

  // The clip a body part dances; a visible part fades over from its old one.
  setPartClip(part, clip) {
    const s = this.parts[part];
    if (s.clip === clip) return;
    if (s.clip && s.w > 0.01) {
      s.fromClip = s.clip;
      s.fade = 0;
    } else {
      s.fade = 1;
    }
    s.clip = clip;
  },
  // A whole dance: one segment per part (game.js `dance.segs`).
  setDance(segs) { for (const seg of segs) this.setPartClip(seg.part, seg.clip); },

  setPart(part, mode) {
    this.parts[part].mode = mode;
    this.parts[part].learned = mode === 'live';
  },
  setAll(mode) { for (const p of MS_PART_ORDER) this.setPart(p, mode); },

  // A line is being drawn (or demonstrated): learned parts follow it too; off, they follow the song.
  direct(on) {
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      if (s.learned) s.mode = on ? 'scrub' : 'live';
    }
  },

  // Eases every part's weights toward its mode and its clip fades (once per frame, from main.js).
  update(dt) {
    this.frame++;
    // fast, so a touch-down hands the idol to the finger within ~0.15 s
    const k = Math.min(1, dt * 10);
    const kl = Math.min(1, dt * 16);
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      s.w += ((s.mode === 'idle' ? 0 : 1) - s.w) * k;
      s.lw += ((s.mode === 'live' ? 1 : 0) - s.lw) * kl;
      if (s.fade < 1) s.fade = Math.min(1, s.fade + dt / MS_CLIP_FADE_SEC);
    }
  },

  pose(idol, dt, sk) {
    if (!idol.idle) return;
    idol.idle.update(dt);
    this.sharedPoses();
    this.capture(sk, idol.idle, idol.idleSnap);
    this.write(idol, sk);
    sk.update(dt);
    sk.updateWorldTransform(spine.Physics.update);
  },

  // The dance poses this frame: each clip a visible part needs, at the times it needs (once a frame).
  sharedPoses() {
    if (this.sharedAt === this.frame || !this.shared) return;
    this.sharedAt = this.frame;
    const need = new Map();
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      if (s.w <= 0.002) continue;
      for (const clip of [s.clip, s.fade < 1 ? s.fromClip : null]) {
        if (!clip) continue;
        const n = need.get(clip) || { live: false, scrub: false };
        if (s.lw > 0.002) n.live = true;
        if (s.lw < 0.998) n.scrub = true;
        need.set(clip, n);
      }
    }
    const beat = MsAudio.beat();
    const mb = MS_MOVE_BEATS;
    for (const [clip, n] of need) {
      const st = this.statesFor(clip);
      const dur = st.dur;
      if (n.live) {
        // live: locked to the song, one move per MS_MOVE_BEATS
        st.live.tracks[0].trackTime = ((((beat % mb) + mb) % mb) / mb) * dur;
        this.capture(this.shared, st.live, this.snapFor(clip, 'live'));
      }
      if (n.scrub) {
        const sb = Math.max(0, Math.min(mb - 0.001, this.scrubBeat));
        st.scrub.tracks[0].trackTime = (sb / mb) * dur;
        this.capture(this.shared, st.scrub, this.snapFor(clip, 'scrub'));
      }
    }
  },

  statesFor(clip) {
    let st = this.clipStates.get(clip);
    if (st) return st;
    const data = this.shared.data;
    const mk = () => {
      const s = new spine.AnimationState(new spine.AnimationStateData(data));
      s.setAnimation(0, clip, true).timeScale = 0;   // times are written every frame
      return s;
    };
    st = { live: mk(), scrub: mk(), dur: data.findAnimation(clip).duration };
    this.clipStates.set(clip, st);
    return st;
  },

  snapFor(clip, kind) {
    const k = `${clip}|${kind}`;
    let s = this.snaps.get(k);
    if (!s) {
      s = new Float32Array(this.shared.bones.length * MS_POSE_FIELDS);
      this.snaps.set(k, s);
    }
    return s;
  },

  capture(sk, state, out) {
    sk.setupPoseBones();
    state.apply(sk);
    const bones = sk.bones;
    for (let i = 0, o = 0; i < bones.length; i++, o += MS_POSE_FIELDS) {
      const p = bones[i].pose;
      out[o] = p.x; out[o + 1] = p.y; out[o + 2] = p.rotation;
      out[o + 3] = p.scaleX; out[o + 4] = p.scaleY; out[o + 5] = p.shearX; out[o + 6] = p.shearY;
    }
  },

  write(idol, sk) {
    const A = idol.idleSnap;
    const bones = sk.bones;
    // per part this frame: its clip's scrub and live poses, and the old clip's while it fades
    const src = {};
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      if (s.w <= 0.002 || !s.clip) continue;
      src[p] = {
        s, S: this.snapFor(s.clip, 'scrub'), L: this.snapFor(s.clip, 'live'),
        PS: s.fade < 1 && s.fromClip ? this.snapFor(s.fromClip, 'scrub') : null,
        PL: s.fade < 1 && s.fromClip ? this.snapFor(s.fromClip, 'live') : null,
      };
    }
    // the pelvis leans toward the legs' clip by the pair's fit, as far as the legs are shown
    const lg = src.legs;
    const body = this.parts.body.clip;
    const lean = lg && body && lg.s.clip !== body ? (MS_LEG_FIT[body]?.[lg.s.clip] ?? 0) * lg.s.w : 0;
    for (let i = 0, o = 0; i < bones.length; i++, o += MS_POSE_FIELDS) {
      const g = idol.group[i];
      const c = g === 'idle' ? null : src[g];
      const p = bones[i].pose;
      if (!c) {
        p.x = A[o]; p.y = A[o + 1]; p.rotation = A[o + 2];
        p.scaleX = A[o + 3]; p.scaleY = A[o + 4]; p.shearX = A[o + 5]; p.shearY = A[o + 6];
        continue;
      }
      const { s, S, L, PS, PL } = c;
      const pelvis = g === 'body' && idol.pelvis.has(i);
      const v = (f) => {
        const ang = f === 2;
        const lerp = (a, b, t) => (ang ? msLerpAngle(a, b, t) : a + (b - a) * t);
        let m = lerp(S[o + f], L[o + f], s.lw);
        if (PS) m = lerp(lerp(PS[o + f], PL[o + f], s.lw), m, s.fade);
        if (lean > 0 && pelvis) m = lerp(m, lerp(lg.S[o + f], lg.L[o + f], lg.s.lw), lean);
        return lerp(A[o + f], m, s.w);
      };
      p.x = v(0); p.y = v(1); p.rotation = v(2);
      p.scaleX = v(3); p.scaleY = v(4); p.shearX = v(5); p.shearY = v(6);
    }
  },
};

function msLerpAngle(a, b, t) {
  let d = (b - a) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return a + d * t;
}

function msCapDpr(o) {
  const r = window.devicePixelRatio || 1;
  if (!o || r <= MS_SPINE_DPR_CAP) return;
  o.dprScale = r / MS_SPINE_DPR_CAP;
  o.updateWidgetScales();
  o.lastCanvasBaseWidth = -1;
  o.updateCanvasSize();
}
