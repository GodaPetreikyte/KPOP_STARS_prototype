// consts.js — all tuning for Dance Builder: the song, the dance clips and their moves per body part,
// levels and unlocks, timing windows, the idols and their bone groups, the camera.

// The song: K-Pop Dance Idol (Assets/Audio/Music/KPD-soundtrack-kpopDanceIdol-full.ogg), 133 bpm, cut by
// tools/make_loop_music.py to a seamless loop of 144 beats (64.96 s) from a beat at 0 s; loopEnd is set
// to 144 beats, not the decoded length, so padded ms cannot drift the clock. (tour-loop's practice.js
// retunes this to each lesson's song.) Until 2026-12-03 the placeholder Jumper track (160 bpm, 96 beats).
const MS_SONG = { key: 'kpopDanceIdol', bpm: 133, beats: 144 };
const MS_MUSIC_GAIN = 0.8;
// Every drawing is paced in half-time: one beat dot every 2 song beats (0.9 s at 133 bpm).
const MS_DOT_BEATS = 2;
// A move dances over 12 song beats (3 bars); its clips are 4.43 s and carry ~6 half-time bounces,
// so they run at 0.82x at 133 bpm (0.98x at 160) and lock to the bar grid.
const MS_MOVE_BEATS = 12;

// Body parts, in the order the HUD shows them. `bones`: the subtrees each part owns (see idols.js).
const MS_PARTS = {
  legs: { label: 'LEGS', col: '#7ff3dd' },
  body: { label: 'BODY', col: '#ffe58a' },
  arms: { label: 'ARMS', col: '#ff8fd0' },
  head: { label: 'HEAD', col: '#a9c8ff' },
};
// Every move is taught in this order: the upper body close up first, then the legs with the whole
// band in view (main.js zooms the camera by the part being taught).
const MS_PART_ORDER = ['arms', 'body', 'head', 'legs'];

// The kpop_char rig's bones by part: every bone under one of these roots belongs to that part; the
// rest (root, body base, waist, hips, chest, skirt, body twist) are the body. Eye blinks stay on the
// idle clip whatever is learned (the idles blink, the dances do not key the lids).
const MS_BONE_ROOTS = {
  legs: ['hip R', 'hip L', 'ankle R IK Handle', 'ankle L IK Handle'],
  arms: ['clavicle R', 'clavicle L', 'arm R position setup', 'arm L position setup'],
  head: ['neck', 'face turn', 'chin setup', 'lip setup'],
  idle: ['eye R blink', 'eye L blink'],
};

// The dance clips the moves come from (current ones only, `kpop dance moves loop/*`, never `01 old/`),
// and each body part's move in it by name. A move is one body part of one clip; its drawing is in
// MS_DRAWINGS (assets/drawings.js).
const MS_CLIPS = {
  kick: { clip: 'kpop dance moves loop/04 pose 1 dance', names: { arms: 'Zigzag', body: 'Sway', head: 'Nod', legs: 'Kick Out' } },
  sky: { clip: 'kpop dance moves loop/03 pose 2 dance', names: { arms: 'Rainbow', body: 'Hip Roll', head: 'Tilt', legs: 'Cross Step' } },
  knee: { clip: 'kpop dance moves loop/04 pose 4 dance', names: { arms: 'Reach Up', body: 'Bounce', head: 'Swish', legs: 'Knee Up' } },
  swing: { clip: 'kpop dance moves loop/01 pose 2 dance', names: { arms: 'Swoosh', body: 'Wiggle', head: 'Lean', legs: 'Step Over' } },
  wave: { clip: 'kpop dance moves loop/02 pose 2 dance', names: { arms: 'Wave Arm', body: 'Dip', head: 'Nod Back', legs: 'Swirl Step' } },
  high: { clip: 'kpop dance moves loop/02 pose 4 dance', names: { arms: 'Wings', body: 'Hip Slide', head: 'Nod Up', legs: 'High Kick' } },
  star: { clip: 'kpop dance moves loop/01 pose 1 dance', names: { arms: 'Star Arms', body: 'Pop', head: 'Bob', legs: 'Slide' } },
  flow: { clip: 'kpop dance moves loop/04 pose 3 dance', names: { arms: 'Flow', body: 'Lean In', head: 'Peek', legs: 'Tap Step' } },
};

// Level 1 is a dance made up front (all four parts from one clip); from level 2 the player builds the
// dance: one move per body part, picked in the builder from the moves unlocked so far. Unlock order per
// part: the first MS_UNLOCK_START are there after level 1, and every level played adds the next one
// (NEW in the builder). Level 1's own moves come last: they are already learned.
const MS_LEVEL1 = { name: 'KICK OUT', pick: { arms: 'kick', body: 'kick', head: 'kick', legs: 'kick' } };
const MS_UNLOCK = {
  arms: ['sky', 'knee', 'high', 'swing', 'wave', 'star', 'flow', 'kick'],
  body: ['sky', 'swing', 'high', 'wave', 'knee', 'star', 'kick'],
  head: ['high', 'sky', 'swing', 'knee', 'wave', 'star', 'flow', 'kick'],
  legs: ['knee', 'high', 'wave', 'sky', 'swing', 'star', 'flow', 'kick'],
};
const MS_UNLOCK_START = 3;

// Each move's drawing per body part is one of move-sketch's symbols (a heart, an 8, a spiral, a crown
// ...) turned and timed to follow this copy's move (MS_DRAWINGS in assets/drawings.js, by
// tools/move_sketch_drawings.js --ms <page>/ms; the moves themselves are unchanged clips): it covers
// 8 beats of the move from `from`, inside the move.
// The drawing steers the move: its dots stand on the move's beats (`from`, then every MS_DOT_BEATS),
// and the line between two dots maps evenly onto the clip between their beats, so drawing at the
// comet's pace plays the move at its tempo, slower slows it, stopping holds it.

// One body part's move from one clip: everything the lesson needs to teach it.
function msSegment(part, id) {
  const c = MS_CLIPS[id];
  const d = MS_DRAWINGS[id][part];
  return { key: `${id}.${part}`, id, part, name: c.names[part], clip: c.clip, from: d.from || 0, pts: d.pts, keys: d.keys, dots: d.dots, curve: !!d.curve, round: d.round || 0, closed: !!d.closed };
}

// The pacing heart runs along every line at one speed (pad units, longest side 2, per song beat), so
// a long line takes longer than a short one, and it never speeds up between far-apart dots (3.1-9.4
// units: 4-12 beats). Drawing is not timed: a line is learned once traced to its end. (move-sketch's
// rules since 2026-12-03: no forced demo before each line, no timing per dot.)
const MS_HEART_SPEED = 0.8;
const MS_HEART_GAP_BEATS = 1;        // the looping heart rests this long at the end before going round again
const MS_HINT_IDLE_BEATS = 12;       // no touch for this long (5.4 s at 133 bpm): the whole tutorial again
// A part's score by the try it was learned on (1st, 2nd, ...); given after MS_TRIES short tries: the last.
const MS_TRY_SCORES = [1, 0.75, 0.5, 0.35];
const MS_DOT_WORDS = ['NICE!', 'GREAT!', 'COOL!', 'WOW!', 'YES!'];
const MS_DOT_COL = '#ffe066';
const MS_PASS_COVER = 0.92;   // share of the path drawn, in order, for a lift to count as traced (the end dot
                              // itself counts MS_TRACK.reach early: lifting there is fine)
const MS_TRIES = 3;           // after this many short tries the part is learned anyway ("You got it!")
const MS_TRACK = {
  samples: 72,                // the path resampled to this many points
  tol: 0.3,                   // how far from the line still counts, in pad radii
  look: 7,                    // how many points ahead the finger may skip
  reach: 2.5,                 // a beat dot (and the line's end) counts this many points before it:
                              // about a dot's radius, so the finger need not hit its centre (was 0.05)
};
const MS_STARS = [0.4, 0.65, 0.85];   // share of the best score for 1 / 2 / 3 stars

// Mina in front in the middle, Luna and Sora behind her either side, as laid out with the whole band
// in view (the 'full' camera). side: -1 left, 1 right; top: hair top, h: feet to hair top, both in % of
// the stage height. The side idols stand `MS_SPREAD` from Mina (% of the height, at most 22% of the
// width).
const MS_IDOLS = [
  { star: 'mina', front: true, side: 0, top: 10, h: 82, idle: 'idles/idle happy' },
  { star: 'luna', side: -1, top: 15, h: 72, idle: 'idles/idle calm' },
  { star: 'sora', side: 1, top: 15, h: 72, idle: 'idles/idle look around' },
];
const MS_SPREAD = { h: 36, maxW: 0.22 };
const MS_IDOL_BOUNDS = { x: -960, y: -60, w: 1920, h: 2500 };   // spotlight-mix's, covers these clips
// Camera views (main.js eases between them), one per part taught plus the whole band: `z` zoom; the
// point `fy` of Mina's height down from her hair top (in the full layout) is shown at `sy` % of the
// stage height, centred across.
//   arms: her hair top to the hips, arms out of frame only at their widest;
//   body: chin to mid-thigh, the hips in the middle;
//   head: her face and shoulders;
//   full: the legs, the full move, the routine and the results: the whole band.
// `pad`: where the drawing sits in each view, in front of the body part it teaches (centre in % of the
// height below the top, centred across; radius in % of the height). `follow`: the bone of Mina's the
// camera keeps centred across as she sways (close up, her learned parts dance; at 3x a hip sway would
// carry her face out from behind the drawing).
const MS_VIEWS = {
  arms: { z: 2, fy: 0.3, sy: 52, pad: { y: 54, r: 28 }, follow: 'chest' },
  body: { z: 2.3, fy: 0.45, sy: 56, pad: { y: 58, r: 26 }, follow: 'hips' },
  head: { z: 3.2, fy: 0.13, sy: 42, pad: { y: 44, r: 26 }, follow: 'head' },
  full: { z: 1, fy: 0.5, sy: 51, pad: { y: 70, r: 22 } },
  // showcase shots only (no drawing in them; their pad is where it was)
  mid: { z: 1.5, fy: 0.32, sy: 47, pad: { y: 70, r: 22 }, follow: 'chest' },
  face: { z: 2.4, fy: 0.15, sy: 42, pad: { y: 70, r: 22 }, follow: 'head' },
  low: { z: 1.45, fy: 0.72, sy: 62, pad: { y: 70, r: 22 }, follow: 'hips' },
  // the builder, one per step: close on the part being picked, centred in the room its panel leaves on
  // the left (`sx`: where across the screen the focus lands, a share of the width, 'auto' = that room's
  // middle; 0.5 in every other view)
  build_arms: { z: 1.6, fy: 0.3, sy: 50, sx: 'auto', pad: { y: 70, r: 22 }, follow: 'chest' },
  build_body: { z: 1.8, fy: 0.45, sy: 52, sx: 'auto', pad: { y: 70, r: 22 }, follow: 'hips' },
  build_head: { z: 2.5, fy: 0.14, sy: 44, sx: 'auto', pad: { y: 70, r: 22 }, follow: 'head' },
  build_legs: { z: 0.9, fy: 0.55, sy: 52, sx: 'auto', pad: { y: 70, r: 22 } },
};
// The showcase once every part is learned: the band dances the whole move for MS_SHOWCASE_BEATS while
// the camera moves through its shots, a bar each (eased, so each reads as a camera zooming in or
// out; no pulse on the beat, tried and removed). Then the move's popup.
const MS_SHOWCASE_BEATS = 16;
const MS_SHOWCASE_SHOTS = ['full', 'mid', 'face', 'low'];
const MS_CAM_FOLLOW = 2.5;   // per second: how fast the camera catches up with her sway
const MS_CAM_EASE = 3.5;   // per second: a zoom takes about 0.8 s
// The room zooms with the camera, a little: its scale is 1 + (z - 1) * this, around the same point
// the idols zoom around, so the zoom reads as a camera moving in, not the idols growing.
const MS_BG_ZOOM = 0.14;
// The kpop_char rig from an idol's feet to her hair top, in Spine units (as piano-vocal's idols.js):
// turns a height on screen into px per Spine unit.
const MS_IDOL_SPINE_H = 2440;
const MS_SPINE_DPR_CAP = 2;
const MS_CANVAS_DPR_CAP = 2;
