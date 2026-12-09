// consts.js — every number and name the loop uses. Values marked (Unity) are read from the Unity project's
// assets and scripts (Assets/Data/*, Assets/Scripts/Concerts, Training, LiveShow, Shop) on 2026-12-01;
// change them there first, then here.

// The idols, left to right as the Hub stands them (Unity HubBootstrap: Luna, Mina, Sora).
const TL_IDOLS = [
  { id: 'luna', name: 'Luna', idle: 'idles/idle calm', color: '#9b6bff' },
  { id: 'mina', name: 'Mina', idle: 'idles/idle happy', color: '#ff6fb5' },
  { id: 'sora', name: 'Sora', idle: 'idles/idle look around', color: '#3fc6f0' },
];
const TL_LEAD = 1;                  // Mina leads Dance Practice (Unity: the lead idol, in the middle)
const TL_IDOL_BOUNDS = { x: -960, y: -60, w: 1920, h: 2500 };   // spotlight-mix's box, covers the clips used
const TL_IDOL_SPINE_H = 2440;       // feet to hair top, Spine units (move-sketch's measure)
const TL_SPINE_DPR_CAP = 2;

// The songs (Assets/Audio/Music/KPD-soundtrack-*-full.ogg, since 2026-12-03; until then Unity's three
// placeholder SongConfigs): display name, bpm, the player level that unlocks it. key: the track in
// tour-loop/assets/music-bundle.js, made by tools/make_loop_music.py: each song cut to a loop of `beats`
// beats from a beat at 0 s (Mirror Mirror fades out over its last 2 bars; the others are cut where they
// loop seamlessly). A Live Show lasts its song's loop, so the finale lands on the music's end.
// `grid`: Dance Practice counts this many of move-sketch's beats per song beat; at 1 move-sketch puts a
// drawing's dot every 2 song beats. Drawing is not timed (move-sketch's rules since 2026-12-03): the
// grid only sets the pacing heart's speed (MS_HEART_SPEED per beat) and the idle wait before the
// tutorial replays (MS_HINT_IDLE_BEATS: 6.5 s at 111, 5.4 s at 133).
const TL_SONGS = {
  mirror: { key: 'mirrorMirror', name: 'Mirror Mirror', bpm: 111, beats: 112, level: 1, color: '#ff5fa8', grid: 1 },
  hearts: { key: 'threeHearts', name: 'Three Hearts', bpm: 132, beats: 132, level: 2, color: '#7e6bff', grid: 1 },
  idol: { key: 'kpopDanceIdol', name: 'Dance Idol', bpm: 133, beats: 144, level: 3, color: '#ffb02e', grid: 1 },
};
const TL_HUB_MUSIC = 'main';        // the Hub's menu loop (Unity MusicConfig)
const TL_CONCERT_SONG = 'mirror';   // (Unity) ConcertConfig.concertSong: Dance Routine's song, the show picker's default

// (Unity) DanceMoveCatalog: id, name, tint (the move's card colour; its icon is the Unity baked glyph).
// Dance Practice teaches each move part by part with move-sketch's mechanic, so every move is a dance of
// move-sketch's clips: `parts` names the MS_CLIPS id each body part dances (its drawing is that clip's
// MS_DRAWINGS entry). Seven are one clip whole; the two in Power Combo are fixed mixes (as a move-sketch
// built dance, never picked by the player). Picked by feel: Step Clap = Star (hand circles), Knee Punch =
// Knee Up, Star Jump = High Kick with wings, Shoulder Bounce = Swing, Cute Cheeks = Wave, Cupid Arrow =
// Sky (arms up in a bow), Pony Gallop = Kick. `clip`: what the Routine and Live Show play (the arms' clip).
const TL_MOVES = {
  stepclap: { name: 'Step Clap', tint: '#9fb6ff', parts: { arms: 'star', body: 'star', head: 'star', legs: 'star' } },
  kneepunch: { name: 'Knee Punch', tint: '#7ff3dd', parts: { arms: 'knee', body: 'knee', head: 'knee', legs: 'knee' } },
  starjump: { name: 'Star Jump', tint: '#ffe58a', parts: { arms: 'high', body: 'high', head: 'high', legs: 'high' } },
  shoulder: { name: 'Shoulder Bounce', tint: '#ffa3d9', parts: { arms: 'swing', body: 'swing', head: 'swing', legs: 'swing' } },
  cheeks: { name: 'Cute Cheeks', tint: '#ff8fa8', parts: { arms: 'wave', body: 'wave', head: 'wave', legs: 'wave' } },
  cupid: { name: 'Cupid Arrow', tint: '#c9a3ff', parts: { arms: 'sky', body: 'sky', head: 'sky', legs: 'sky' } },
  gallop: { name: 'Pony Gallop', tint: '#ffc27a', parts: { arms: 'kick', body: 'kick', head: 'kick', legs: 'kick' } },
  bangs: { name: 'Bang Pumps', tint: '#8fe3ff', parts: { arms: 'knee', body: 'wave', head: 'high', legs: 'swing' } },
  bodyroll: { name: 'Body Roll', tint: '#b8ff8f', parts: { arms: 'wave', body: 'sky', head: 'sky', legs: 'star' } },
};
for (const m of Object.values(TL_MOVES)) m.clip = MS_CLIPS[m.parts.arms].clip;
const TL_MOVE_ORDER = Object.keys(TL_MOVES);
// Dance Routine and the Live Show play the move clips this much faster (their 4.43 s loops at 1x looked
// slow; move-sketch's moves went to ~1.5x on 2026-12-02 for the same reason). Practice keeps its tempo.
const TL_DANCE_SPEED = 1.45;

// (Unity) TrainingConfig lessons: a lesson unlocks with its song's level (DanceLessonRules) and is danced
// to that song. `beats`: the song's loop length on its beat grid (beat 0 at 0 s), from its decoded length.
const TL_LESSONS = [
  { id: 'm1', name: 'First Steps', song: 'mirror', moves: ['stepclap', 'kneepunch', 'starjump'] },
  { id: 'm2', name: 'Idol Classics', song: 'hearts', moves: ['shoulder', 'cheeks', 'cupid'] },
  { id: 'm3', name: 'Power Combo', song: 'idol', moves: ['gallop', 'bangs', 'bodyroll'] },
];
// (Unity) TrainingConfig.experiencePerNewStar. Stars are move-sketch's: the share of the lesson's best
// score (MS_STARS; each line scores by the try it took, MS_TRY_SCORES), at least 1 for finishing.
const TL_XP_PER_NEW_STAR = 10;
// The idols in move-sketch's lineup (MS_IDOLS): Mina in front, Luna left, Sora right (TL_IDOLS order).
const TL_MS_SLOT = ['luna', 'mina', 'sora'];

// The Hub's daylight lounge (assets/bg/lounge.webp, 1599 x 900, drawn cover with object-position
// 50% 80%): the floor in front of the rug is at y ~770-800 in its pixels; an idol there stands `h` tall.
const TL_HUB_ROOM = { w: 1599, h: 900, posY: 0.8, feetY: 792, idolH: 515, spacing: 245 };

// (Unity) StageTheme_*.asset: a wardrobe item matches a theme when its id is <family>_<part>.
const TL_THEMES = {
  cutie: { label: 'CUTIE', concert: 'CUTIE POP', color: '#ff6fb5', families: ['bow', 'doll', 'plushy'] },
  denim: { label: 'DENIM', concert: 'DENIM DAYS', color: '#3f7fd9', families: ['denim'] },
  rainbow: { label: 'RAINBOW', concert: 'RAINBOW DREAM', color: '#9b5cf6', families: ['rainbow', 'unicorn'] },
  rock: { label: 'ROCK', concert: 'ROCK STAR NIGHT', color: '#e0314f', families: ['rock'] },
  sparkly: { label: 'SPARKLY', concert: 'GLITTER PARTY', color: '#ffb300', families: ['sparkle', 'holo', 'diva'] },
  wild: { label: 'WILD', concert: 'JUNGLE BEAT', color: '#f07c1e', families: ['tiger', 'zebra', 'leopard'] },
};
// Tours of three cities (Unity: one tour, AsiaDreamTour, Seoul -> Tokyo -> Bangkok, then the same tour again
// with new themes). The prototype uses the cities the generated city banners exist for
// (generated/city_banners.png, no Bangkok), and moves on to the next tour after each; after the last it
// starts again from the first. `banner`: assets/city/<banner>.webp.
const TL_TOURS = [
  { name: 'Asia Dream Tour', cities: [{ name: 'Seoul', banner: 'seoul' }, { name: 'Tokyo', banner: 'tokyo' }, { name: 'Shanghai', banner: 'shanghai' }] },
  { name: 'World Star Tour', cities: [{ name: 'Paris', banner: 'paris' }, { name: 'London', banner: 'london' }, { name: 'New York', banner: 'newyork' }] },
  { name: 'Starlight Tour', cities: [{ name: 'Sydney', banner: 'sydney' }, { name: 'Seoul', banner: 'seoul2' }, { name: 'Tokyo', banner: 'tokyo' }] },
];
const TL_TOUR_CITIES = 3;

// (Unity) ProgressionConfig, ConcertConfig.routineSlotUnlocks
const TL_PROGRESS = { xpPerLevel: 100, xpPerConcertStar: 25, coinsPerHundredFans: 5 };
const TL_SLOT_UNLOCKS = [{ learned: 3, slots: 3 }, { learned: 6, slots: 4 }, { learned: 9, slots: 5 }];
const TL_MAX_SLOTS = 5;
// Unity starts at 0 coins (nothing to buy before the first concert pays); the prototype gives a little so
// the shop can be tried on the first concert. ?coins=N overrides it on a fresh save.
const TL_START_COINS = 100;

// (Unity) LiveShowConfig
const TL_SHOW = {
  duration: 60, countInBeats: 3, resultsDelay: 1.5,
  hypeLevels: [0.3, 0.6, 0.9], startHype: 0.15,
  newEffectGain: 0.14, repeatEffectGain: 0.07, formationGain: 0.1, soloGain: 0.03,
  repeatFade: 0.5, repeatWindow: 6, drainPerSecond: 0.018, levelDownMargin: 0.08,
  boredHintTime: 12, boredHintHype: 0.12,
  fansPerSecond: 60, starThresholds: [0.2, 0.4, 0.6], themeBonusPerIdol: 0.15,
  lightsDuration: 8,
  // live-show's six formations (live-show/formations.js FORM_LIST), Mina's spot in the middle of each.
  // A spot is (u, v) on the stage floor: u -1 left .. 1 right, v -1 back .. 1 front. `level`: the player
  // level that opens it (prototype; Unity has Line, Arrow, V Shape only).
  formations: [
    { id: 'line', name: 'Line', level: 1, spots: [[-0.62, 0.1], [0, 0.1], [0.62, 0.1]] },
    { id: 'arrow', name: 'Arrow', level: 1, spots: [[-0.5, -0.55], [0, 0.8], [0.5, -0.55]] },
    { id: 'vee', name: 'V Shape', level: 1, spots: [[-0.58, 0.6], [0, -0.75], [0.58, 0.6]] },
    { id: 'stairs', name: 'Stairs', level: 2, spots: [[-0.62, -0.75], [0, 0], [0.62, 0.75]] },
    { id: 'huddle', name: 'Huddle', level: 3, spots: [[-0.2, -0.3], [0, 0.55], [0.2, -0.3]] },
    { id: 'wide', name: 'Wide', level: 4, spots: [[-0.92, 0.35], [0, -0.7], [0.92, 0.35]] },
  ],
  // Effects fire at once from their buttons (no tray; showfx.js): Unity's stage lights, live-show's lasers,
  // rainbow confetti, Blue Fire flames and sparklers, and a random camera move. `img` or a CSS `thumb`.
  effects: [
    { id: 'lights', name: 'Lights', level: 1, img: 'tour-loop/assets/ui/lights.webp' },
    { id: 'confetti', name: 'Confetti', level: 1, img: 'tour-loop/assets/ui/confetti.webp' },
    { id: 'flames', name: 'Flames', level: 1, img: 'tour-loop/assets/ui/flames.webp' },
    { id: 'lasers', name: 'Lasers', level: 2, thumb: 'lasers' },
    { id: 'camera', name: 'Camera', level: 2, thumb: 'camera' },
    { id: 'sparklers', name: 'Sparklers', level: 3, thumb: 'sparklers' },
  ],
  cooldown: 2.5,          // s: a formation or effect button rests after a press
  // Crowd wishes (showui.js): the first at `first` s, then every `every` s; `sec` to answer; none in the
  // show's last stretch (`endBefore`, a share of it).
  wish: { first: 4, every: [7, 10], sec: 7, endBefore: 0.85 },
  // The hype meter (showui.js, idol-debut's harder tuning): gains per press, per wish granted, per drag
  // or solo; a press of the same button again gives less (gain / (1 + repeat x presses before)); plain
  // presses, drags and the drift from dancing never take it past `pressCap` (under the second socket),
  // only granted wishes do; it cools after `cool.after` s with nothing done; fans per second from
  // `fans[0]` (no hype) to `fans[1]` (full). Gains and fans are times the theme bonus each show (the
  // cap is not). Stars at the end come from the average hype (Unity: starThresholds on ShowHype's average).
  meter: { gains: { form: 0.045, fx: 0.04, wish: 0.28 }, drag: 0.015, pressCap: 0.55, repeat: 0.35, drift: 0.002, cool: { after: 2.5, rate: 0.04 }, fans: [6, 70] },
  finalPose: 'kpop pose one shots/04 pose 1',
  soloClips: ['kpop pose one shots/01 pose 3', 'kpop pose one shots/02 pose 2', 'kpop pose one shots/03 pose 4'],
};

const TL_SAVE_KEY = 'kpopTourLoop.v1';

// The Live Show stage: idol-debut's bright stage (generated/k-pop_bright_live_show_stage.png ->
// assets/bg/stage.webp, 1600 wide, drawn cover with object-position 50% 70%); its floor is in show.js.
const TL_STAGE_ROOM = { w: 1600, h: 900.4, posY: 0.7 };
