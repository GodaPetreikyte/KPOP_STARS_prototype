// consts.js — Idol Stage's numbers and names. The idols, songs, looks and stage art are Tour Loop's
// (tour-loop/consts.js: TL_IDOLS, TL_SONGS, TL_THEMES, loaded by path); everything the concert adds is here.

// ---- moves: each is one swipe the player makes and the clips the idols dance while it is up.
// kind 'basic': a straight swipe; `dirs`: an arrow per side it is shown on, its direction in screen
// space (y down, unit length): two sides (↑↑, ↓↓, ←→) or one (the Points lesson's diagonals). One hand
// is always enough: the first right swipe is the hit, and the other side's arrow, if there is one, stays
// up for a DOUBLE (IS_DOUBLE). Only the direction counts, never the straightness or where it is drawn.
// A one-sided arrow takes a stroke from either half of the screen. 'swirl': a curved one-hand shape in the
// middle; `shape`: a key of IS_SWIRLS. `clips`: a phrase dances one of them (the chart picks). Clips are
// the rig's loop dances (`kpop dance moves loop/*`, 4.18 s, 12 beats of 6 bounces). Not `01 old/*`:
// those were made for the old rig and squash the current one's face and hair (seen 2026-12-09).
// One clip per move, none shared: the dance the idols show in Training is the one they dance on stage
// (in Seoul: other cities dance their own variation, the comeback's stage.choreo, comebacks.js).
// (MS_CLIPS: move-sketch's names for the loop dances, tour-loop/ms/consts.js.)
// The rig's idles: the artists' rig (assets/rig.js) has them as `idle/<mood>/idle NN`, not Tour Loop's
// `idles/*` (tour-loop.html still loads the older rig), so each idol's loop is set here.
const IS_IDLE = { happy: 'idle/cheerful/idle 01', calm: 'idle/calm/idle 01', look: 'idle/playful/idle 01' };
for (const d of TL_IDOLS) d.idle = { luna: IS_IDLE.calm, mina: IS_IDLE.happy, sora: IS_IDLE.look }[d.id];

const IS_MOVES = {
  up: { name: 'Hands Up', kind: 'basic', dirs: { L: [0, -1], R: [0, -1] }, clips: [MS_CLIPS.high.clip] },     // ↑↑
  down: { name: 'Drop', kind: 'basic', dirs: { L: [0, 1], R: [0, 1] }, clips: [MS_CLIPS.knee.clip] },        // ↓↓
  out: { name: 'Open Arms', kind: 'basic', dirs: { L: [-1, 0], R: [1, 0] }, clips: [MS_CLIPS.star.clip] },   // ←→
  point: { name: 'Point Up', kind: 'basic', dirs: { R: [Math.SQRT1_2, -Math.SQRT1_2] }, clips: ['kpop dance moves loop/03 pose 4 dance'] },   // ↗ right
  shine: { name: 'Shine', kind: 'basic', dirs: { L: [-Math.SQRT1_2, -Math.SQRT1_2] }, clips: ['kpop dance moves loop/03 pose 3 dance'] },    // ↖ left
  swoop: { name: 'Swoop', kind: 'basic', dirs: { L: [-Math.SQRT1_2, Math.SQRT1_2] }, clips: ['kpop dance moves loop/04 pose 1 dance'] },     // ↙ left
  wave: { name: 'Wave Arm', kind: 'swirl', shape: 'wave', clips: [MS_CLIPS.wave.clip] },
  circle: { name: 'Flow', kind: 'swirl', shape: 'circle', clips: [MS_CLIPS.flow.clip] },
  spiral: { name: 'Twirl', kind: 'swirl', shape: 'spiral', clips: [MS_CLIPS.sky.clip] },
  eight: { name: 'Figure Eight', kind: 'swirl', shape: 'eight', clips: [MS_CLIPS.swing.clip] },
};
const IS_CLIP_BEATS = 12;   // a loop dance's length in beats (one bounce every 2 beats)
// The first lesson's moves: a concert with nothing learned (the ?concert test switch, the debug panel)
// falls back to them. A fresh save learns nothing: it starts in Training.
const IS_START_MOVES = ['up', 'down', 'out'];

// ---- Training (training.js): each move is learned by doing its concert swipe, with the concert's own
// rules (IsSwipe.judge). A lesson opens once the city in `after` has had its concert.
const IS_LESSONS = [
  { id: 'basics', name: 'First Steps', song: 'mirror', moves: ['up', 'down', 'out'], after: null },
  { id: 'swirls', name: 'Swirls', song: 'hearts', moves: ['wave', 'circle'], after: 'seoul' },
  { id: 'twirls', name: 'Twirls', song: 'idol', moves: ['spiral', 'eight'], after: 'tokyo' },
  { id: 'points', name: 'Points', song: 'hearts', moves: ['point', 'shine', 'swoop'], after: 'seoul' },   // one-hand diagonals; no city needs it
];
// A move's steps (beats are the lesson song's):
//   trace  Tour Loop's tracing (trace.js): the move's real swipe (where and how the concert's guide is)
//          as thick tracks with numbered dots, filled in behind the finger; a heart paces each track on
//          the beat and the hint hand shows it when left alone `hintBeats`. One arrow of a two-arrow
//          move is enough (either); the finger starts on dot 1, may stray `tol` cqh off the line, and
//          lifting before the end starts that track again;
//   beat   then the swipe as in a concert: `beatPrompts` prompts `beatStep` beats apart (a swirl
//          `swirlStep`), the ring closing on the beat, the first after `leadBeats`; `beatPass` hits pass,
//          else the run again (after `rounds` the move passes anyway);
//   learned the move's name and how it is swiped on stage, for `learnedBeats`; then the next move.
// Stars: the share of on-the-beat prompts hit (`stars`: 3 / 2 at or above).
// A move already learned skips the tracing (the tutorial is once): its run is `studioPrompts` prompts,
// no second round, and `fastStep` beats apart once the move has `fastFrom` stars. Each run's share
// is the move's stars (IsSave.d.moveStars, the best); `mastered` stars make it count more on stage
// (IS_MASTERY). Studio: the comeback prep's practice of a city's moves (prep.js), `studioMoves` of
// them, the least practised first.
const IS_TRAIN = {
  trace: { tol: 8, samples: { basic: 24, swirl: 64 }, dots: { basic: 3, swirl: 5 }, heartBeats: { basic: 2, swirl: 4 }, look: 0.18, reach: 0.04 },
  hintBeats: 6,
  poseEase: 0.25,   // per frame: how fast the idols' pose follows the traced share while tracing
  beatPrompts: 3, beatStep: 4, swirlStep: 8, leadBeats: 6, beatPass: 2, rounds: 2,
  learnedBeats: 8,
  stars: { three: 0.9, two: 0.7 },
  xpPerNewStar: 10,
  coinsPerMoveStar: 5,   // a move's new best stars (a lesson or Studio) pay coins once
  titles: ['Good try!', 'Good try!', 'Great job!', 'Superstar!'],
  studioPrompts: 6, fastStep: 2, fastFrom: 2, studioMoves: 3,
};
// A mastered move (IS_TRAIN's stars at `stars`) on stage: a NICE timing counts as a GREAT.
const IS_MASTERY = { stars: 3 };

// ---- Comeback prep (prep.js): before a city's concert the group learns its song (Melody Keys,
// keys.js), practises its dance (Training's Studio) and dresses for its theme (the wardrobe). A song is
// one part, the whole song (IS_SONG_PARTS, comebacks.js); a part not learned yet would play muffled
// (`muffleHz`, a low-pass on the music), ramped over `rampSec`.
const IS_SONG_LEARN = { muffleHz: 650, openHz: 20000, rampSec: 0.25 };
// The crowd sings along: a song with `stars` Melody Keys stars has its chorus lines (IS_SONG_PARTS
// `chorus`) sung by the fans on stage: a voiced "ahh" on each word (`vol`), light sticks up in unison,
// the lyric line in gold, and "SING ALONG!" as a chorus starts.
const IS_SING_ALONG = { stars: 3, vol: 0.13 };
// Melody Keys (keys.js): the part's sung words fall as tiles onto `lanes` keys, one tile a word (its
// start from the karaoke's syllable timing; a word less than `minGap` beats after the last tile joins
// it). The song plays from `leadBeats` before the part; a tile falls for `fallBeats`, from `topY` to the
// hit line at `hitY` (shares of the stage height). A tap within `perfect` beats of its word is PERFECT,
// within `good` GOOD; later it is missed. Stars: the share of tiles hit (`stars`); one star learns the
// part. `laneW`: a key's width (share of the height, at most `maxW` of the width each); `teachHits`:
// the hint hand taps the next tile's key until this many are hit (a save's first game only);
// `xpPerNewStar` for stars above the part's best.
const IS_KEYS = {
  lanes: 3, minGap: 0.5, leadBeats: 4, fallBeats: 2.5, topY: 0.16, hitY: 0.8, perfect: 0.18, good: 0.45,
  stars: { one: 0.4, two: 0.7, three: 0.9 }, laneW: 0.27, maxW: 0.2, teachHits: 3, xpPerNewStar: 5,
  coinsPerNewStar: 15,   // a song's new best stars pay coins once (a way to earn besides the tour)
  colors: ['#ff8fd0', '#ffe066', '#7ff3dd'], tones: [587, 740, 880],
  titles: ['Almost!', 'Song learned!', 'Great singing!', 'Superstar!'],
};
// The PERFECT medal: a 3-star run's share of PERFECT hits wins bronze, silver or gold (`at`, the least
// share for each). The best is kept per song ('song:<id>') and lesson ('lesson:<id>'); it pays nothing,
// it is the goal after three stars.
const IS_MEDAL = { at: [0.4, 0.65, 0.85], names: ['', 'Bronze', 'Silver', 'Gold'], icons: ['', '&#129353;', '&#129352;', '&#129351;'] };
function isMedalOf(stars, perfectShare) {
  if (stars < 3) return 0;
  let m = 0;
  IS_MEDAL.at.forEach((a, i) => { if (perfectShare >= a - 1e-9) m = i + 1; });
  return m;
}

// Swirl templates: points in a box of longest side 2 around (0, 0), y down, in drawing order.
function isSwirlPoints(kind, n = 64) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    if (kind === 'circle') {
      const a = -Math.PI / 2 + t * Math.PI * 2 * 0.97;   // a ring from the top, clockwise, not quite closed
      pts.push([Math.cos(a), Math.sin(a)]);
    } else if (kind === 'wave') {
      pts.push([-1 + 2 * t, -0.45 * Math.sin(t * Math.PI * 3)]);
    } else if (kind === 'spiral') {
      const a = t * Math.PI * 4;
      const r = 1 - 0.8 * t;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    } else if (kind === 'eight') {
      const a = t * Math.PI * 2;
      pts.push([Math.sin(a) * 0.6, Math.sin(a * 2) * -0.5 + 0]);
    }
  }
  // fit: longest side 2, centred
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const s = 2 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return pts.map(([x, y]) => [(x - cx) * s, (y - cy) * s]);
}
const IS_SWIRLS = { wave: isSwirlPoints('wave'), circle: isSwirlPoints('circle'), spiral: isSwirlPoints('spiral'), eight: isSwirlPoints('eight') };

// The world map (map.js). Map units: 10 per degree of longitude (Miller projection), the world
// 3600 wide. The camera shows `span` map units of height: `span` while browsing (`min`..`max` with the
// mouse wheel), `land` zoomed into a city on arrival; it eases at `ease` per second. A flight takes
// `flySec` + distance / `flyPerSec` seconds (at most `flyMax`), its arc bowed `bow` of its length; the
// plane climbs to `climb` times its size. Landed, `landSec` on the city, then `fadeSec` to the concert.
// `dragPx`: a press that moves this far pans instead of tapping.
const IS_MAP = {
  span: 820, min: 350, max: 1500, land: 170, ease: 3.5,
  flySec: 1.4, flyPerSec: 900, flyMax: 4, bow: 0.22, climb: 1.5,
  landSec: 1.6, fadeSec: 0.5, dragPx: 10,
  tipSec: 4,   // a locked part's bubble on the card (IsMap.lockTip), seconds
  sparkles: 70, clouds: 7,
};

// ---- the chart (chart.js): a phrase is 8 beats (two bars) with one move; basic phrases put a
// two-handed swipe on the first beat of each bar (every `step` beats), a breather phrase only one; a
// swirl phrase is one swirl over `swirlBeats`. The first and last `edge` beats of the song are free
// (the intro and the ending pose).
const IS_CHART = { phrase: 8, step: 4, swirlBeats: 4, edge: 8, restEvery: 4 };
// A prompt's life in beats around its beat b (one at a time, all on the song's beats): the guide pops
// in on beat b - show and pulses on every beat; a ring closes onto it at b; a stroke starting in
// [b - open, b + close] answers it (a swirl: until b + swirlBeats + close); after that it is missed.
// With step 4, show 2 and close 1 the guide is gone a beat before the next one pops in.
const IS_PROMPT = { show: 2, open: 2, close: 1, popBeats: 0.35 };
// Screen zones (shares of the stage width). A basic swipe's side is the half of the screen it starts
// in; while a swirl is open, a stroke starting between `left` and `right` goes to the swirl. Guides: a
// basic arrow is drawn at `sideX` from each edge, `len` of the stage height long; a swirl `swirlSize`.
// Where the swirl is wider than left..right (4:3 screens), the middle widens to it plus `swirlReach`.
const IS_ZONES = { left: 0.36, right: 0.64, sideX: 0.19, y: 0.5, len: 0.3, swirlSize: 0.42, swirlReach: 0.06 };
// A stroke is a swipe once this long (share of stage height); a swirl needs `swirlMin` drawn. A
// basic swipe counts when its direction (first point to last) is within `dirDeg` of the arrow's; a
// wrong direction does not count (the hand may swipe again inside the window). perfectDeg/greatDeg choose
// Training's praise word; in a concert the word is the timing's: a stroke starting within beatPerfect
// beats of the prompt's beat is PERFECT (a gold ring and a chime), within beatGreat GREAT, else NICE.
// hitSec: a swiped arrow's quick gold blink out (it is gone at once: the next one is awaited);
// missSec: how long a missed one takes to sink away grey.
const IS_SWIPE = { min: 0.06, swirlMin: 0.3, trailSec: 0.32, hitSec: 0.18, missSec: 0.6, dirDeg: 55, perfectDeg: 22, greatDeg: 38, swirlPerfect: 0.28, swirlGreat: 0.45, beatPerfect: 0.25, beatGreat: 0.6 };
const IS_WORDS = { perfect: 'PERFECT!', great: 'GREAT!', nice: 'NICE!', double: 'DOUBLE!' };
// Two hands on a two-arrow move: the second arrow swiped inside the window is a DOUBLE, worth `fans` of
// a hit's fans on top (never stars: one hand is a full hit).
const IS_DOUBLE = { fans: 0.25 };
// Be the idol: on a hit the whole group strikes, together, the key pose of the dance they are doing
// ('kpop dance moves loop/0A pose B dance' -> 'kpop poses/0A pose B'), on track 1 over the dance: in
// `inSec`, held `holdBeats`, out over `outSec`, back into the dance where it is.
const IS_HIT_POSE = { inSec: 0.08, holdBeats: 0.75, outSec: 0.3 };
const isPoseOf = (loopClip) => loopClip?.replace(/^kpop dance moves loop\/(\d+ pose \d+) dance$/, 'kpop poses/$1');

// ---- the combo ("moves hit"): it only resets on a prompt left with no right swipe at all (one hand is
// a full hit). Tiers change the show, never the score.
const IS_COMBO_TIERS = [
  { at: 5, name: 'gold' },       // a golden, brighter stage
  { at: 10, name: 'sparkle' },    // a sparkle layer on every hit, confetti every 4th swipe
  { at: 16, name: 'fever' },      // lasers and flames on phrase ends, the screen pulses
];

// ---- the show
// Stars come only from missed prompts: at most `three` of them missed -> 3, at most `two` -> 2, else 1.
const IS_STARS = { three: 0.1, two: 0.3 };
// A show's XP, from its fans (the outfit's bonus included): 1 XP per `xpPerFans` fans; plus `xpPerNewStar`
// for each star above the city's best (once).
const IS_REWARD = { xpPerFans: 10, xpPerNewStar: 25 };
// Coins (design/ideas/coin-economy.md; tools/coin_sim.py checks them against the closet's 10,445):
//   a show       `showFee` every time, plus `per100` per full hundred fans, plus `newStar` per star above
//                the best in that city in that part (Vocal, Dance, Rap and Mix each earn their own, once);
//   a Training run  `run` times its share of hits (the same in every room, whatever its points);
//   levels       a new title's and every 10th endless level's (IS_LEVEL_COINS, ranks.js).
// An average player makes about 18 a minute in either mode and can afford the whole closet in about 10
// hours (4-6 weeks of short days).
const IS_ECON = { showFee: 12, per100: 1, newStar: 12, run: 14 };
// The level curve: XP from level L to L+1 = base + step * (L - 1) (100, 150, 200, ...).
const IS_LEVEL = { base: 100, step: 50 };
function isXpForLevel(level) { return IS_LEVEL.base + IS_LEVEL.step * (level - 1); }
const IS_INTRO = { walkSec: 3.2, walkDelay: 0.6, bob: 0.012, dark: 0.16 };
const IS_POSES = {
  start: ['kpop pose idles/01 pose 2 loop', 'kpop pose idles/02 pose 1 loop', 'kpop pose idles/01 pose 3 loop'],
  end: ['kpop pose one shots/03 pose 4', 'kpop pose one shots/04 pose 1', 'kpop pose one shots/02 pose 3'],
  walk: IS_IDLE.happy,
};
// The final cheer, on the player's swipe up: each girl reaches both arms up (the rig has no cheer or hug
// clip; these are the dance one-shots' moments with both wrists highest above the head, measured from
// the skeleton 2026-12-09: `at` seconds into the clip) and holds it; then Luna and Sora glide in
// shoulder to shoulder with Mina (`huddle`: formation units like IS_FORMATION) and all three hop
// together. Times in seconds; the results pop up at `outroSec`.
const IS_CHEER = {
  clips: [
    ['kpop dance moves one shots/04 pose 3 dance', 1.89],
    ['kpop dance moves one shots/02 pose 1 dance', 1.89],
    ['kpop dance moves one shots/03 pose 2 dance', 1.89],
  ],
  reach: 0.4,                                          // from the jump-in to arms up
  huddle: [[-0.3, 0.22], [0, 0.32], [0.3, 0.22]],
  huddleAt: 0.7, huddleSec: 0.6,
  hops: 3, hopSec: 0.38, hopPx: 22,                    // hops after the huddle (image px high)
  outroSec: 3.6,
};
// The ending, after the cheer (concert.js): the bow (a ↓ prompt; swiping down, or `bowWaitBeats` with
// none, makes the group bow: `bowClip` and a dip of `dipPx` image px over `bowSec`), then the ending
// fairy: the camera on the player's idol alone (the others tinted `dim`), three pose bubbles; a tap (or
// `fairyWaitBeats` with none, a random one) and she holds it, a camera flash, for `fairyHoldSec`; then
// the results. The rig has no bow: `bowClip` is a stand-in (hands together, head down) until it has one.
const IS_ENDING = {
  bowWaitBeats: 6, bowSec: 1.6, dipPx: 16, bowClip: '01 old/moonlet idles/shy (social 09)',
  fairyWaitBeats: 6, fairyHoldSec: 2.8, dim: 0.06,   // dim: near a silhouette (a half tint reads as a different skin tone)
  poses: [
    { icon: '😉', clip: '01 old/poses/hands behind head wink' },
    { icon: '✌️', clip: '01 old/poses/peace sign' },
    { icon: '🫶', clip: 'kpop poses/01 pose 3' },
  ],
};
// The camera director (stagecam.js, after the Initial idea's SHOW_SEQUENCE): a take per phrase (`beats`),
// in fever one per bar (`feverBeats`) from the `fever` sequence; the girl changes every second take.
// punch: extra zoom on a hit / a tier up / a center moment / the killing part, decaying at punchDecay
// per second; beatPulse: the zoom bump on every beat in fever.
const IS_DIRECTOR = {
  seq: ['wide', 'close', 'pan', 'push', 'crane', 'close', 'duo', 'panBack', 'close', 'wide', 'crane', 'duo'],
  fever: ['close', 'push', 'close', 'pan', 'crane', 'duo', 'close', 'panBack'],
  beats: 8, feverBeats: 4,
  punch: { hit: 0.025, tier: 0.12, center: 0.15, killing: 0.25 }, punchDecay: 4, beatPulse: 0.035,
  centerEvery: 8, centerAt: 5,   // a center moment at combo 5, 13, 21, ... (not on the fever one)
  centerOrder: [TL_LEAD, 0, TL_LEAD, 2],   // whose: the player's idol first and every other time
  centerBeats: 4, killingBeats: 6,
};

// ---- what the show says to the player (the idols and the stage talking to you, not instructions)
const IS_GROUP = 'Starlight Trio';
const IS_LINES = {
  intro: ['Places, everyone!', 'The crowd is waiting…'],   // [big, small] while they walk on
  ready: ["It's showtime!", 'Tap when you are ready'],
  hello: (city) => [`Hello, ${city}!`, 'Dance with us!'],
  tiers: ['', 'They love you!', 'Feel the crowd!', 'FEVER TIME!'],
  outfitBonus: 'Outfit bonus fans!',   // the fan bar passing the listeners into the outfit's gold
  center: (name) => [`${name} ♥`, 'Center stage'],
  leader: (name) => [`${name} ♥`, 'LEADER'],   // the player's idol's center moment
  finale: ['Final pose!', 'Swipe up'],
  bow: ['Take a bow!', 'Swipe down'],
  results: { 3: 'Superstars!', 2: 'What a show!', 1: 'Nice show!' },
  thanks: (city) => `Thank you, ${city}! ♥`,
};
// The stage floor in the stage image (tour-loop's TL_SHOW_FLOOR) and where the band stands on it.
const IS_FLOOR = { cx: 800, cy: 692, rx: 400, ry: 56, reach: 0.88 };
const IS_FORMATION = [[-0.62, 0.1], [0, 0.35], [0.62, 0.1]];   // Luna, Mina (front), Sora

// Each comeback's stage (formation, choreography, camera, poses) is content: comebacks.js, `stage`.
const isLoopClip = (n, pose) => `kpop dance moves loop/0${n} pose ${pose} dance`;
// The LED screen in the stage image (pixels): it stays lit while the stage is dark. The comebacks'
// backdrops (isBackdrop) light their centre set piece instead.
const IS_SCREEN_RECT = { x0: 448, y0: 262, x1: 1152, y1: 568 };
const IS_BACKDROP_SCREEN = { x0: 520, y0: 90, x1: 1080, y1: 550 };

const IS_SAVE_KEY = 'kpopIdolStage.v1';
const IS_START_COINS = 100;
// The hint hands (teachhands.js) swipe a save's first hits of each kind with the player: two-handed moves, swirls.
const IS_TEACH = { basic: 3, swirl: 2 };

// ---- the hub (hub.js, life.js, closeup.js): the lounge (tour-loop/assets/bg/lounge.webp, TL_HUB_ROOM),
// positions in its own pixels. An idol is `TL_HUB_ROOM.idolH` tall with her feet on `TL_HUB_ROOM.feetY`
// and smaller further back: her height scales with (feet y - `horizon`). The spots she goes to, each with
// what she does there (`acts`); `rug`: the three places the jukebox lines them up on.
const IS_HUB = {
  horizon: 430,
  spots: [
    { id: 'window', x: 300, y: 748, acts: ['lounge', 'hum'] },
    { id: 'sofa', x: 560, y: 712, acts: ['lounge', 'chat'] },
    { id: 'rug', x: 905, y: 772, acts: ['dance'] },
    { id: 'pouf', x: 1185, y: 738, acts: ['lounge', 'chat', 'hum'] },
    { id: 'front', x: 700, y: 846, acts: ['hum', 'lounge'] },
    { id: 'shelf', x: 1290, y: 700, acts: ['dance', 'lounge'] },
  ],
  rug: [[700, 770], [905, 800], [1110, 770]],
};
// Idle life (life.js), seconds unless named. An idol stays at least `stay` at a spot; only one strolls at a
// time, the next one `strollGap` after the last set off, at `walkSpeed` room px a second with a soft step
// bob (`steps` a second, `stepShare` of her height). Lounging, she rests in a calm loop (`rest`) and now and
// then (`accentEvery`) does a little something once (`accents`) and goes back to it; clips blend over
// `mix`. Two lounging idols on neighbouring spots (within `chatNear` px) have a talk now and then
// (`chatGap`): `chatLines` bubbles in turn, one every `chatEvery`. A humming one sends a note up every
// `noteSec` and hums a soft phrase every `humSec`. A dancing one practises at `danceRate`.
const IS_LIFE = {
  stay: [28, 50], strollGap: [16, 30], walkSpeed: 115, steps: 1.7, stepShare: 0.004, mix: 0.6,
  accentEvery: [9, 16], chatGap: [12, 22], chatNear: 520, chatLines: [3, 5], chatEvery: 1.6,
  noteSec: 1.3, humSec: 3.4, danceRate: 0.6,
};
// handUp, heart and poses are still poses that key only some bones (the rest stays in her setup pose).
const IS_LIFE_CLIPS = {
  walk: IS_IDLE.calm,
  rest: ['01 old/moonlet idles/calm breathing (solo 00)', IS_IDLE.calm, IS_IDLE.look],
  accents: ['01 old/moonlet idles/hand behind head (social 03)', '01 old/moonlet idles/shy (social 09)',
    '01 old/moonlet idles/yawn stretch (solo 01)', '01 old/moonlet idles/giggle (social 02)'],
  talk: ['01 old/moonlet idles/giggle (social 02)', '01 old/moonlet idles/hand behind head (social 03)', IS_IDLE.happy],
  hum: ['01 old/moonlet singing/singing 01', '01 old/moonlet singing/singing 02', '01 old/moonlet singing/singing 03',
    '01 old/moonlet singing/singing 04', '01 old/moonlet singing/singing 05', '01 old/moonlet singing/singing 06'],
  giggle: '01 old/moonlet idles/giggle (social 02)',
  handUp: 'examples/hand up',   // her right palm up high: ready for the high five
  heart: '01 old/poses/finger heart',
  poses: ['01 old/poses/peace sign', '01 old/poses/double V cheer', '01 old/poses/hip point', '01 old/poses/hands behind head wink'],
};
const IS_CHAT = ['💬', '♪', '💕', '😄', '⭐', '✨', '👗', '🎤', 'Hehe', 'Really?!', 'No way!'];
// After a concert each idol comes home in a mood, for `sec` seconds in the hub (or till the next concert):
// `excited` (more likely the more stars: `excitedShare[stars]`) or `tired`. A mood swaps her resting loop,
// her little somethings and their pace (`speed`); now and then (`emoteGap`) one of them says how she feels.
// Tired ones don't stroll, dance or hum. Excited ones make the World Tour button wish.
const IS_MOOD = {
  sec: 150, emoteGap: [7, 12], excitedShare: [0.2, 0.3, 0.55, 0.8],
  excited: {
    rest: [IS_IDLE.happy],
    accents: ['01 old/dance/02 point and cheer', '01 old/moonlet idles/giggle (social 02)', '01 old/kpop moves/01 shoulder bounce point'],
    says: ['Yay!', 'We did it!', 'Next city?', '🎉', 'Again, again!', 'So fun!', '✨'],
    greet: ['We did it!!', 'Best show ever!', 'Yay!'],
    speed: 1.1,
  },
  tired: {
    rest: ['01 old/moonlet idles/calm breathing (solo 00)', IS_IDLE.calm],
    accents: ['01 old/moonlet idles/yawn stretch (solo 01)'],
    says: ['So tired…', 'Zzz…', '😴', 'My feet…', '*yawn*', 'Nap time?'],
    greet: ['Phew…', 'So tired…', '*yawn*'],
    rested: 'Feeling better!',
    speed: 0.75,
  },
};
// The close-up (closeup.js): the camera zooms `z` onto her face (`face`: share of her height up from her
// feet), shown at (`at` shares of the stage), easing `ease` a second; the others dim to `dim`. A high five's
// ring closes in `fiveSec`; a tap within `fivePerfect` seconds of it is perfect, within `fiveOk` good.
const IS_CLOSEUP = { z: 1.9, face: 0.74, at: [0.38, 0.4], ease: 5, dim: 0.4, fiveSec: 1.2, fivePerfect: 0.12, fiveOk: 0.3 };
