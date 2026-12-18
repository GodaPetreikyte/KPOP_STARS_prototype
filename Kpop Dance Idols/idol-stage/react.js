// react.js — she does what I do (design/ideas/character-response.md): every judged input plays a short
// reaction on the player's character, over the loop she is dancing or singing, so the beat underneath
// never breaks. Track 0 is the loop (TlIdols.play), track 1 the body's reaction, track 2 the mouth.
//   dance  the move's key pose (isPoseOf the phrase's loop clip), as the concert's hit pose;
//   vocal  a tap: a singing gesture (a stretch of one of the singing loops) and the mouth opening;
//          a hold or a slide: the arm rises while the finger stays down (a slow mix into the pose),
//          the mouth open; let go at its end: she reaches to the crowd;
//   rap    a tap: a pump or a point (a stretch of a K-pop move); a PERFECT: a bigger one.
// A miss plays nothing: her loop goes on. Variants cycle so a song doesn't repeat one gesture, and a
// reaction within IS_REACT.minSec of the last one is skipped (rap rings come every half beat).

// A reaction: { clip, at (share of the clip it starts at; a static pose: 0), beats (held, then out) }.
const IS_REACT = {
  inSec: 0.08,          // mixed in over this
  outSec: 0.3,          // and out over this, after its beats
  minSec: 0.16,         // a reaction this soon after the last one on her is skipped
  mouth: { clips: ['examples/lips max chin 01', 'examples/lips max chin 02', 'examples/lips max chin 03'], beats: 0.5 },
  vocal: {
    tap: [
      { clip: '01 old/moonlet singing/singing 01', at: 0.15, beats: 1 },
      { clip: '01 old/moonlet singing/singing 03', at: 0.15, beats: 1 },
      { clip: '01 old/moonlet singing/singing 04', at: 0.15, beats: 1 },
      { clip: '01 old/moonlet singing/singing 05', at: 0.15, beats: 1 },
    ],
    perfect: [{ clip: 'examples/Arm toward the camera', at: 0, beats: 1 }],   // she reaches to the crowd
    hold: { clip: 'examples/hand up', inSec: 0.6 },                            // the arm rises with the note
    release: { clip: 'examples/Arm toward the camera', at: 0, beats: 1 },
  },
  rap: {
    tap: [
      { clip: '01 old/kpop moves/05 bang pumps', at: 0.25, beats: 0.75 },   // the fist pump
      { clip: '01 old/kpop moves/01 shoulder bounce point', at: 0.2, beats: 0.75 },
    ],
    perfect: [{ clip: '01 old/dance/02 point and cheer', at: 0.3, beats: 1 }],
  },
  dance: { beats: 0.75, perfectBeats: 1.25 },   // the move's key pose, held (a PERFECT a little longer)
  base: { vocal: IS_IDLE.happy, rap: MS_CLIPS.wave.clip },   // her loop in a Vocal or Rap room
};

const IsReact = {
  last: {},    // idol index -> performance.now() of her last reaction
  turn: 0,     // the variants' turn

  // A hit (role 'vocal' | 'rap'; kind: pads.js kindOf; quality 'perfect' | 'great' | 'nice'), spb: the song's.
  hit(i, role, kind, quality, spb) {
    const R = IS_REACT[role];
    if (!R) return;
    if (kind === 'hold' || kind === 'slide') { this.hold(i, role); return; }
    const list = quality === 'perfect' && R.perfect ? R.perfect : R.tap;
    const r = list[this.turn++ % list.length];
    if (!this.play(i, 1, r.clip, r.at, r.beats * spb)) return;
    if (role === 'vocal') this.mouth(i, IS_REACT.mouth.beats * spb);
  },
  // The dance's hit: the key pose of the loop clip she is dancing (isPoseOf), for each idol in `who`.
  pose(who, loopClip, quality, spb) {
    const clip = isPoseOf(loopClip);
    if (!clip || clip === loopClip) return;
    const D = IS_REACT.dance;
    for (const i of who) this.play(i, 1, clip, 0, (quality === 'perfect' ? D.perfectBeats : D.beats) * spb, true);
  },
  // A hold or a slide pressed: the arm rises (and stays) and the mouth opens, until release().
  hold(i, role) {
    const h = IS_REACT[role]?.hold;
    if (!h) return;
    this.play(i, 1, h.clip, 0, null, true, h.inSec);
    this.play(i, 2, IS_REACT.mouth.clips[0], 0, null, true);
  },
  // Its end: kept to the end (done), she reaches to the crowd; let go early, the arm comes down.
  release(i, role, done, spb) {
    const st = TlIdols.state(i);
    if (!st) return;
    const r = IS_REACT[role]?.release;
    if (done && r) this.play(i, 1, r.clip, r.at, r.beats * spb, true);
    else st.setEmptyAnimation(1, IS_REACT.outSec);
    st.setEmptyAnimation(2, IS_REACT.outSec);
  },
  mouth(i, sec) {
    const M = IS_REACT.mouth;
    this.play(i, 2, M.clips[this.turn % M.clips.length], 0, sec, true);
  },

  // Plays `clip` on her track from share `at`, held `sec` (null: until something replaces it), then out.
  // force: even within minSec of the last one. Returns whether it played.
  play(i, track, clip, at, sec, force = false, inSec = IS_REACT.inSec) {
    const st = TlIdols.state(i);
    if (!st || !TlIdols.list[i]?.shown) return false;
    const anim = st.data.skeletonData.findAnimation(clip);
    if (!anim) return false;
    const now = performance.now();
    if (track === 1 && !force && now - (this.last[i] || 0) < IS_REACT.minSec * 1000) return false;
    if (track === 1) this.last[i] = now;
    let e;
    if (st.tracks[track]) {
      e = st.setAnimation(track, clip, false);
    } else {   // from nothing: mix in from an empty entry, so it doesn't pop
      st.setEmptyAnimation(track, 0);
      e = st.addAnimation(track, clip, false, 0);
    }
    e.mixDuration = inSec;
    e.animationStart = at * anim.duration;
    if (sec != null) st.addEmptyAnimation(track, IS_REACT.outSec, Math.max(inSec, sec / IS_RATE));
    return true;
  },
  // Off: her reactions fade out (a run's end, leaving).
  clear(who) {
    for (const i of who) {
      const st = TlIdols.state(i);
      if (!st) continue;
      st.setEmptyAnimation(1, 0.15);
      st.setEmptyAnimation(2, 0.15);
    }
  },
};
