// audition-idols.js — `MsIdols` for the audition: move-sketch's part-by-part dancing (move-sketch/idols.js,
// adapted) on one idol, the player's ('me' in IdbCast), so ms/game.js (the copy of move-sketch's) drives her unchanged.
// Each frame: her idle clip on her own skeleton; each clip a body part dances on a hidden shared
// skeleton, at the scrub time (where the comet or the finger is on the line) and the live time (the
// song's beat grid); her bones take their part's mix of idle, scrub and live. Bones belong to a part
// by subtree (MS_BONE_ROOTS). `attach` replaces her widget's update while the audition runs, `detach`
// gives it back to her AnimationState (cast.js).

const IDB_POSE_FIELDS = 7;   // x, y, rotation, scaleX, scaleY, shearX, shearY
const IDB_CLIP_FADE_SEC = 0.3;
const IDB_PELVIS_BONES = ['body base', 'hips'];

const MsIdols = {
  list: [],                   // [the attached idol]; game.js only reads parts through the calls below
  scrubBeat: 0,
  frame: 0,
  sharedAt: -1,
  shared: null,
  clipStates: new Map(),
  snaps: new Map(),
  parts: {},

  resetParts() {
    this.parts = Object.fromEntries(MS_PART_ORDER.map((p) => [p, { clip: null, mode: 'idle', w: 0, lw: 0, learned: false, fromClip: null, fade: 1 }]));
  },

  // Takes over the player's idol (already loaded) for the audition.
  attach(idol) {
    this.detach();
    this.resetParts();
    const sk = idol.sk;
    const data = sk.data;
    if (!this.shared) this.shared = new spine.Skeleton(data);
    const sd = new spine.AnimationStateData(data);
    sd.defaultMix = 0.25;
    const a = { def: { front: true }, idol, sk, idle: new spine.AnimationState(sd), idleSnap: new Float32Array(sk.bones.length * IDB_POSE_FIELDS) };
    a.idle.setAnimation(0, IDB_IDLES[0], true);
    const rootOf = {};
    for (const [part, names] of Object.entries(MS_BONE_ROOTS)) for (const n of names) rootOf[n] = part;
    a.group = sk.bones.map((bone) => {
      for (let b = bone; b; b = b.parent) if (rootOf[b.data.name]) return rootOf[b.data.name];
      return 'body';
    });
    a.pelvis = new Set(IDB_PELVIS_BONES.map((n) => sk.findBone(n).data.index));
    idol.wc.update = (dt, s) => this.pose(a, dt, s);
    this.list = [a];
  },

  detach() {
    for (const a of this.list) {
      a.idol.wc.update = undefined;
      // her bones and slots as the audition last wrote them: clips leave unkeyed ones where they are
      a.sk.setupPoseBones();
      IdbCast.resetSlots(a.idol);
      a.idol.wc.state.setAnimation(0, a.idol.idle, true);
    }
    this.list = [];
  },

  setPartClip(part, clip) {
    const s = this.parts[part];
    if (s.clip === clip) return;
    if (s.clip && s.w > 0.01) { s.fromClip = s.clip; s.fade = 0; } else s.fade = 1;
    s.clip = clip;
  },
  setDance(segs) { for (const seg of segs) this.setPartClip(seg.part, seg.clip); },
  setPart(part, mode) {
    this.parts[part].mode = mode;
    this.parts[part].learned = mode === 'live';
  },
  setAll(mode) { for (const p of MS_PART_ORDER) this.setPart(p, mode); },
  direct(on) {
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      if (s.learned) s.mode = on ? 'scrub' : 'live';
    }
  },

  update(dt) {
    this.frame++;
    const k = Math.min(1, dt * 10);
    const kl = Math.min(1, dt * 16);
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      if (!s) continue;
      s.w += ((s.mode === 'idle' ? 0 : 1) - s.w) * k;
      s.lw += ((s.mode === 'live' ? 1 : 0) - s.lw) * kl;
      if (s.fade < 1) s.fade = Math.min(1, s.fade + dt / IDB_CLIP_FADE_SEC);
    }
  },

  pose(a, dt, sk) {
    a.idle.update(dt);
    this.sharedPoses();
    this.capture(sk, a.idle, a.idleSnap);
    this.write(a, sk);
    sk.update(dt);
    IdbCast.healPhysics(a.idol);
    sk.updateWorldTransform(spine.Physics.update);
  },

  sharedPoses() {
    if (this.sharedAt === this.frame || !this.shared) return;
    this.sharedAt = this.frame;
    const need = new Map();
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      if (!s || s.w <= 0.002) continue;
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
      if (n.live) {
        st.live.tracks[0].trackTime = ((((beat % mb) + mb) % mb) / mb) * st.dur;
        this.capture(this.shared, st.live, this.snapFor(clip, 'live'));
      }
      if (n.scrub) {
        const sb = Math.max(0, Math.min(mb - 0.001, this.scrubBeat));
        st.scrub.tracks[0].trackTime = (sb / mb) * st.dur;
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
      s.setAnimation(0, clip, true).timeScale = 0;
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
      s = new Float32Array(this.shared.bones.length * IDB_POSE_FIELDS);
      this.snaps.set(k, s);
    }
    return s;
  },

  capture(sk, state, out) {
    sk.setupPoseBones();
    state.apply(sk);
    const bones = sk.bones;
    for (let i = 0, o = 0; i < bones.length; i++, o += IDB_POSE_FIELDS) {
      const p = bones[i].pose;
      out[o] = p.x; out[o + 1] = p.y; out[o + 2] = p.rotation;
      out[o + 3] = p.scaleX; out[o + 4] = p.scaleY; out[o + 5] = p.shearX; out[o + 6] = p.shearY;
    }
  },

  write(a, sk) {
    const A = a.idleSnap;
    const bones = sk.bones;
    const src = {};
    for (const p of MS_PART_ORDER) {
      const s = this.parts[p];
      if (!s || s.w <= 0.002 || !s.clip) continue;
      src[p] = {
        s, S: this.snapFor(s.clip, 'scrub'), L: this.snapFor(s.clip, 'live'),
        PS: s.fade < 1 && s.fromClip ? this.snapFor(s.fromClip, 'scrub') : null,
        PL: s.fade < 1 && s.fromClip ? this.snapFor(s.fromClip, 'live') : null,
      };
    }
    const lg = src.legs;
    const body = this.parts.body.clip;
    const lean = lg && body && lg.s.clip !== body ? (MS_LEG_FIT[body]?.[lg.s.clip] ?? 0) * lg.s.w : 0;
    for (let i = 0, o = 0; i < bones.length; i++, o += IDB_POSE_FIELDS) {
      const g = a.group[i];
      const c = g === 'idle' ? null : src[g];
      const p = bones[i].pose;
      if (!c) {
        p.x = A[o]; p.y = A[o + 1]; p.rotation = A[o + 2];
        p.scaleX = A[o + 3]; p.scaleY = A[o + 4]; p.shearX = A[o + 5]; p.shearY = A[o + 6];
        continue;
      }
      const { s, S, L, PS, PL } = c;
      const pelvis = g === 'body' && a.pelvis.has(i);
      const v = (f) => {
        const lerp = (x, y, t) => (f === 2 ? idbLerpAngle(x, y, t) : x + (y - x) * t);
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
MsIdols.resetParts();

function idbLerpAngle(a, b, t) {
  let d = (b - a) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return a + d * t;
}
