// consts.js — everything idol-debut tunes or lists: the flow, the player's idol's choices, the members
// to pick from, the group's words, the logo's lettering, colours and charms, the mascots, the clips,
// and the audition's dance (move-sketch's mechanic, its own consts.js loaded alongside).

// The onboarding, in order. Home is where it ends and where every editor returns to.
const IDB_FLOW = ['create', 'audition', 'members', 'name', 'logo', 'mascot', 'debut', 'home'];
// The step chips at the top during onboarding: which screens each one covers.
const IDB_STEPS = [
  { label: 'You', screens: ['create'] },
  { label: 'Audition', screens: ['audition'] },
  { label: 'Members', screens: ['members'] },
  { label: 'Group', screens: ['name', 'logo', 'mascot'] },
];

// ---- the player's idol
// Picked, never typed: the dice (or a tap on the name) gives the next one.
const IDB_NAMES = ['Lily', 'Jia', 'Rosie', 'Mia', 'Ruby', 'Coco', 'Ella', 'Suki', 'Zoe', 'Bora', 'Daisy', 'Momo'];
// Iris colours: the rig has three (Mina's, Luna's and Sora's eyes skins); two more are Luna's and
// Sora's tinted on their iris slots. `sw`: the swatch on the card.
const IDB_EYES = [
  { id: 'brown', skin: 'mina', sw: '#8a5a3c' },
  { id: 'violet', skin: 'luna', sw: '#9a6ad8' },
  { id: 'blue', skin: 'sora', sw: '#4f8fe0' },
  { id: 'pink', skin: 'luna', tint: [1, 0.62, 0.82], sw: '#e86aa8' },
  { id: 'green', skin: 'sora', tint: [0.55, 1, 0.6], sw: '#46b86c' },
];
// The idol creator's tabs, one kind of choice at a time.
const IDB_CREATE_TABS = [
  { id: 'hair', icon: 'idol-debut/assets/ui/style_tab_hairstyle.webp' },
  { id: 'eyes', icon: 'idol-debut/assets/ui/style_tab_eye_color.webp' },
  { id: 'outfit', icon: 'idol-debut/assets/ui/style_icon_outfit.webp' },
  { id: 'extra', icon: 'idol-debut/assets/ui/style_tab_hair_accessory.webp' },
  { id: 'likes', icon: 'idol-debut/assets/ui/tab_likes.webp' },   // the Fluvsies heart-eyes emoji sticker
];
// The first look, before any pick (ids in IDB_LOOKS / IDB_EYES), and what she likes and dislikes.
const IDB_START_LOOK = { hair: '13', eyes: 'violet', outfit: 'holo', extra: 'none' };
const IDB_START_LIKES = { likes: [], dislikes: [] };   // empty: the player picks them
const IDB_LOOK_KEYS = ['hair', 'eyes', 'outfit', 'extra'];

// Likes and dislikes, as on the Unity Hub's bio card: an icon (Assets/Sprites/UI/Hub/BioIcons,
// placeholder Noto emoji) and a short word. `neg`: a thing nobody likes, offered only as a dislike; the
// rest only as likes. The player's idol picks up to IDB_LIKES_MAX likes and IDB_DISLIKES_MAX dislikes;
// the members' come from their Unity bios.
const IDB_TOPICS = {
  dancing: { icon: 'dancing', word: 'Dancing' },
  singing: { icon: 'microphone', word: 'Singing' },
  music: { icon: 'headphones', word: 'Making music' },
  rock: { icon: 'black-heart', word: 'Rock style' },
  night: { icon: 'crescent-moon', word: 'Late nights' },
  tiger: { icon: 'tiger', word: 'Tiger print' },
  strawberry: { icon: 'strawberry', word: 'Strawberries' },
  letters: { icon: 'love-letter', word: 'Fan letters' },
  gaming: { icon: 'gamepad', word: 'Gaming' },
  trends: { icon: 'sparkles', word: 'New trends' },
  sweets: { icon: 'cupcake', word: 'Sweet snacks' },
  vlogs: { icon: 'video-camera', word: 'Vlogging' },
  losing: { icon: 'trophy', word: 'Losing', neg: true },
  late: { icon: 'alarm-clock', word: 'Being late', neg: true },
  rain: { icon: 'rain-cloud', word: 'Bad vibes', neg: true },
  spicy: { icon: 'hot-pepper', word: 'Spicy food', neg: true },
  mess: { icon: 'cyclone', word: 'Messy plans', neg: true },
  boring: { icon: 'zzz', word: 'Boring days', neg: true },
  no: { icon: 'no-entry', word: 'Hearing "no"', neg: true },
  waiting: { icon: 'hourglass', word: 'Sitting still', neg: true },
  veggies: { icon: 'leafy-greens', word: 'Bitter food', neg: true },
};
const IDB_LIKES_MAX = 3;
const IDB_DISLIKES_MAX = 2;

// ---- the members: Mina, Luna and Sora in their own skins (roles, lines, likes and dislikes from their
// Unity bios, Assets/Data/Idols/IdolSkin_0*.asset), and two new girls made from the same art as the
// player's choices. `look`: a made-up look (as the player's); `star`: a rig idol's own skins. `alts`:
// the hair and outfits a made-up girl switches to when the leader wears hers (members never match her).
const IDB_CANDIDATES = [
  { id: 'mina', name: 'Mina', star: 'mina', role: 'Main Vocal', tag: 'The Pop Princess', line: 'Sweet and dependable, she shines brightest on stage.', col: '#ff4f9a',
    likes: ['singing', 'music', 'rock', 'night'], dislikes: ['mess', 'losing', 'boring'] },
  { id: 'luna', name: 'Luna', star: 'luna', role: 'Main Dancer', tag: 'The Dance Ace', line: 'Energetic and fearless, always making up new moves.', col: '#8a3ff0',
    likes: ['dancing', 'tiger', 'strawberry', 'letters'], dislikes: ['late', 'rain', 'spicy'] },
  { id: 'sora', name: 'Sora', star: 'sora', role: 'Main Rapper', tag: 'The Idea Maker', line: 'Playful, curious and a little chaotic.', col: '#1f9be8',
    likes: ['gaming', 'trends', 'sweets', 'vlogs'], dislikes: ['no', 'waiting', 'veggies'] },
  { id: 'hana', name: 'Hana', look: { hair: '19', eyes: 'pink', outfit: 'doll', extra: 'ears' }, role: 'Visual', tag: 'The Sunshine', line: 'Never stops bouncing, hugs everyone.', col: '#ff8a3d',
    likes: ['strawberry', 'sweets', 'letters'], dislikes: ['rain', 'boring'],
    alts: { hair: ['19', '10', '22'], outfit: ['doll', 'butterfly', 'denim'] } },
  { id: 'nari', name: 'Nari', look: { hair: '29', eyes: 'green', outfit: 'graffiti', extra: 'neon' }, role: 'Maknae', tag: 'The Joker', line: 'The youngest, and the funniest.', col: '#2fbf5a',
    likes: ['gaming', 'trends', 'night'], dislikes: ['veggies', 'waiting'],
    alts: { hair: ['29', '08', '22'], outfit: ['graffiti', 'denim', 'butterfly'] } },
];
const IDB_MEMBER_COUNT = 2;

// ---- group identity: a two-word name from these lists (no typing). Any pair reads as a name and is
// fine for a child (Girls and Kiss were dropped: SugarGirls, CosmicKiss).
const IDB_WORDS = [
  ['Star', 'Moon', 'Candy', 'Neon', 'Dream', 'Sugar', 'Crystal', 'Rainbow', 'Cosmic', 'Velvet'],
  ['Glow', 'Hearts', 'Pop', 'Beat', 'Wings', 'Melody', 'Sparks', 'Rays', 'Bloom', 'Wave'],
];
const IDB_START_GROUP = { w1: 'Star', w2: 'Glow' };
// Lettering styles, 8: CSS only (Fredoka in weights and shadow outlines; wavy sets each letter on a
// still wave, the logo is built letter by letter for it). Tall (stretched) and bounce (animated)
// were dropped after playtesting.
const IDB_FONTS = [
  { id: 'bubble' }, { id: 'chrome' }, { id: 'neon' }, { id: 'block' },
  { id: 'outline' }, { id: 'wavy' }, { id: 'retro' }, { id: 'glitter' },
];
// Colour gradients for the lettering (top, bottom) and the stroke.
const IDB_COLORS = [
  { id: 'sunset', a: '#ffe36b', b: '#ff7aa8', s: '#3a1670' },
  { id: 'candy', a: '#ffd2f0', b: '#ff5cb8', s: '#5a1450' },
  { id: 'ocean', a: '#b8f6ff', b: '#4f8fff', s: '#1a2a70' },
  { id: 'mint', a: '#e2ffd0', b: '#3fd6a0', s: '#0f4a40' },
  { id: 'grape', a: '#e8d0ff', b: '#9a5cff', s: '#2a1060' },
  { id: 'gold', a: '#fff4b8', b: '#ffb020', s: '#5a3000' },
];
// Badge charms over the name: stickers from Fluvsies (MaskDecorations), bracelet beads from
// Fluvsies-Care-Mochi, and the game's own star (tools/make_idol_debut_assets.py). The microphone was
// swapped for the cool-sunglasses sticker after playtesting.
const IDB_CHARMS = ['star', 'cool', 'crown', 'hearts', 'gemheart', 'wingheart', 'rainbow', 'cloud', 'moon',
  'wand', 'lolly', 'bee', 'bear', 'alien', 'stareyes'].map((id) => ({ id, img: `idol-debut/assets/charms/${id}.webp` }));
const IDB_START_LOGO = { font: 'bubble', color: 'sunset', charm: 'gemheart' };   // home's GROUP button shows the charm
const IDB_LOGO_TABS = ['letters', 'colour', 'charm'];

// ---- the mascot: a fan-gift plushie, a colour (a hue turn of its art), one accessory, a picked name.
// `hf`: how much of its square box the plushie fills from the bottom (its art's height / width, at
// most 1); `eye`: where its eyes sit, a share of its height from its top; `head`: how far below its
// art's top its head starts (a horn or a cream top rises over it, so hats start below it).
const IDB_MASCOTS = [
  { id: 'Bubbletea_Unicornsie', hf: 1, eye: 0.62, narrow: 0.77, head: 0.24 },
  { id: 'CatPink_plushie', hf: 0.92, eye: 0.56 },
  { id: 'PenguinMusic_plushie', hf: 0.86, eye: 0.5 },
  { id: 'HoneyBlob_plushie', hf: 0.87, eye: 0.55 },
  { id: 'UnicornBlob_plushie', hf: 0.79, eye: 0.66, head: 0.28 },
  { id: 'Hamster_plushie', hf: 0.91, eye: 0.6, head: 0.05 },
  { id: 'Bubbletea_Stawbie', hf: 1, eye: 0.67, narrow: 0.75, head: 0.22 },
  { id: 'CatSnow_plushie', hf: 0.85, eye: 0.55 },
  { id: 'GalaxyBlob_plushie', hf: 0.85, eye: 0.62 },
  { id: 'PenguinGlitter_plushie', hf: 1, eye: 0.6, narrow: 0.94, head: 0.06 },
  { id: 'WalrusBat_plushie', hf: 0.67, eye: 0.5 },
  { id: 'Giraffe_plushie', hf: 1, eye: 0.62, narrow: 0.94, head: 0.12 },
];
// Every plushie can wear every accessory in IDB_MASCOT_ACCS (playtesting asked for every extra on
// every mascot; the player moves and sizes them; `head` still starts them lower).
// Accessories: real wardrobe art, the KPop styling items and the Fluvsies plushie wardrobe
// (assets/acc/). slot: 'top' sits on its head (`lift`: how much of the item rises above the head),
// 'eyes' over its eyes, 'bow' on the side of its head; `w`: width as a share of the plushie's.
const IDB_MASCOT_ACCS = [
  { id: 'none' },
  { id: 'tiara', slot: 'top', w: 0.5, lift: 0.75 },
  { id: 'bunny', slot: 'top', w: 0.62, lift: 0.8 },
  { id: 'cat', slot: 'top', w: 0.72, lift: 0.6 },
  { id: 'earmuffs', slot: 'top', w: 0.95, lift: 0.55 },
  { id: 'propeller', slot: 'top', w: 0.6, lift: 0.7 },
  { id: 'starhat', slot: 'top', w: 0.62, lift: 0.7 },
  { id: 'cowgirl', slot: 'top', w: 0.82, lift: 0.7 },
  { id: 'berrybow', slot: 'bow', w: 0.42, lift: 0.5 },
  { id: 'plaid', slot: 'bow', w: 0.36, lift: 0.55 },
  { id: 'drip', slot: 'eyes', w: 0.74 },
  { id: 'pixel', slot: 'eyes', w: 0.76 },
];
const IDB_MASCOT_NAMES = ['Mochi', 'Bubbles', 'Pudding', 'Sprinkle', 'Dumpling', 'Jelly', 'Peanut', 'Biscuit', 'Tofu', 'Cupcake'];
const IDB_START_MASCOT = { kind: 'Bubbletea_Unicornsie', acc: 'tiara', name: 'Mochi', fits: {} };
const IDB_MASCOT_TABS = ['friend', 'extra'];
// ---- fan gifts: only these mascots are the player's at the start; the rest come out of fan gift
// capsules, one per capsule, a show giving IDB_GIFTS_PER_SHOW (the first show IDB_GIFTS_FIRST_SHOW,
// so opening a pair is seen early) while any mascot is still to win.
const IDB_MASCOT_START_OWNED = ['Bubbletea_Unicornsie', 'CatPink_plushie', 'HoneyBlob_plushie'];
// The styling extras won from fan gift capsules (IDB_LOOKS.extras ids): locked until a capsule brings
// them, like the mascots. A capsule holds a mascot or one of these, whichever is not owned yet.
const IDB_EXTRAS_LOCKED = ['cap', 'flowers', 'bunny', 'kitty', 'cowgirl', 'cateye'];
const IDB_EXTRA_NAMES = { cap: 'Holo Cap', flowers: 'Flower Crown', bunny: 'Bunny Ears', kitty: 'Kitty Ears', cowgirl: 'Cowgirl Hat', cateye: 'Cat-Eye Shades' };
const IDB_EXTRA_COLS = ['#ff8fd0', '#b48cff', '#7ff3dd', '#ffd84f'];
const IDB_CAPSULE_SKIN = 'Money';   // the capsule rig's skin the Unity game uses (FanGiftReveal.prefab)
const IDB_GIFTS_PER_SHOW = 1;
const IDB_GIFTS_FIRST_SHOW = 2;
const IDB_UNBOX_CHAT = ['So cute!!', 'OMG open it!', 'I sent that one!', 'Yay!!', 'Name it!', 'Best gift ever', 'Cuteeee', 'Love from Tokyo!'];
// Each plushie's own colours (its art's three main ones, measured with Pillow): the reveal's particles.
const IDB_MASCOT_COLS = {
  Bubbletea_Unicornsie: ['#c878ca', '#f8d7a0', '#a0ded1'], Bubbletea_Stawbie: ['#db3851', '#e87f8e', '#fff1e0'],
  CatPink_plushie: ['#fc7cc5', '#ed5aac', '#f89ed5'], CatSnow_plushie: ['#9cb7e3', '#cfe0ff', '#a7c1e8'],
  GalaxyBlob_plushie: ['#b891dd', '#86cfeb', '#b6c5ec'], HoneyBlob_plushie: ['#eb8516', '#f8ab2d', '#fccd4e'],
  PenguinGlitter_plushie: ['#09d5da', '#6e7dee', '#95b9c7'], PenguinMusic_plushie: ['#4fa9ec', '#8a56d5', '#9fc0c8'],
  Hamster_plushie: ['#54a5df', '#e4add4', '#ff8fb8'], Giraffe_plushie: ['#9854d4', '#c57fea', '#e1a4f8'],
  UnicornBlob_plushie: ['#d762b0', '#fed280', '#9fe3ff'], WalrusBat_plushie: ['#8a4ec6', '#fdc9be', '#829bd5'],
};
const IDB_MASCOT_NAMES_SHORT = {
  Bubbletea_Unicornsie: 'Unicorn Tea', CatPink_plushie: 'Pink Cat', PenguinMusic_plushie: 'DJ Penguin', HoneyBlob_plushie: 'Honey Blob',
  UnicornBlob_plushie: 'Unicorn', Hamster_plushie: 'Hamster', Bubbletea_Stawbie: 'Strawberry Tea', CatSnow_plushie: 'Snow Cat',
  GalaxyBlob_plushie: 'Galaxy Blob', PenguinGlitter_plushie: 'Glitter Penguin', WalrusBat_plushie: 'Bat Walrus', Giraffe_plushie: 'Giraffe',
};
// The player moves and sizes the accessory on the mascot (identity.js), within these, saved per
// plushie and accessory: dx, dy shares of the mascot's box, s a scale of the item's own width.
const IDB_ACC_FIT = { move: 0.3, sMin: 0.6, sMax: 1.6, sStep: 0.1 };

// ---- idols on screen
const IDB_IDOL_BOUNDS = { x: -960, y: -60, w: 1920, h: 2500 };   // as move-sketch (covers these clips)
const IDB_SPINE_H = 2440;     // the rig from her feet to her hair top, Spine units
const IDB_DPR_CAP = 2;
const IDB_IDLES = ['idles/idle happy', 'idles/idle calm', 'idles/idle look around'];
// A short pose when something is picked for her, then back to her idle.
const IDB_CHEERS = ['kpop pose one shots/01 pose 2', 'kpop pose one shots/02 pose 3', 'kpop pose one shots/03 pose 1',
  'kpop pose one shots/04 pose 2', 'kpop pose one shots/02 pose 1'];
// Dances for the debut and the home room (current clips only, never `01 old/`).
const IDB_DANCES = ['kpop dance moves loop/04 pose 1 dance', 'kpop dance moves loop/03 pose 2 dance',
  'kpop dance moves loop/01 pose 1 dance', 'kpop dance moves loop/02 pose 4 dance'];

// ---- the audition: move-sketch's lesson, one dance, three body parts, her alone
const IDB_AUDITION = {
  name: 'AUDITION',
  parts: ['arms', 'body', 'legs'],
  passStars: 1,               // stars (MS_STARS) needed to pass: 40% of the best score (MS_TRY_SCORES:
                              // fails only when every part took all MS_TRIES tries)
};
// Each audition (a new session, or Start over) dances a different routine: one move per part, picked
// from these MS_CLIPS ids, the more interesting drawings first (Star Arms' circle, Rainbow, the hip roll
// loop, the swirl step, the boomerang flick, the sliding curl...), never the same routine twice running
// (the last one is saved). Every one is a move-sketch drawing kids have played.
const IDB_AUDITION_PICKS = {
  arms: ['star', 'sky', 'flow', 'knee', 'wave'],
  body: ['sky', 'knee', 'swing', 'high'],
  legs: ['wave', 'sky', 'star', 'flow', 'knee'],
};
// The judges: three mystery idols (silhouettes baked from the rig by tools/make_idol_debut_judges.py,
// each a different idol's hair and outfit in a different pose) at the right edge,
// each saying a word about the performance in a bubble: when a part starts, when it is learned (by the
// try it took) and the verdict at the end. `pose`: which silhouette, `flip` mirrors.
const IDB_JUDGES = [
  { id: 'j1', img: 'idol-debut/assets/judges/j1.webp', col: '#ff7cc8' },
  { id: 'j2', img: 'idol-debut/assets/judges/j2.webp', col: '#7ff3dd' },
  { id: 'j3', img: 'idol-debut/assets/judges/j3.webp', col: '#ffe066' },
];
const IDB_JUDGE_SAYS = {
  start: ['Show us!', 'Good luck!', "Let's see!", 'Ready?'],
  great: ['Wow!', 'So smooth!', 'Perfect beat!', 'Star moves!', 'Amazing!'],
  good: ['Nice!', 'Good job!', 'Keep going!', 'Cute move!'],
  low: ['Follow the heart!', 'Feel the beat!', 'You can do it!'],
  pass: ["You're in!", 'A real star!', 'Welcome!'],
  fail: ['So close!', 'Try again!', 'Almost!'],
};
const IDB_JUDGE_SAY_SEC = 2.4;
// After each body part every judge holds up a score card in turn: stars out of 3 by the try it took
// (MS_TRY_SCORES), a comment, and a glow round the judge in the card's colour.
const IDB_JUDGE_SCORE_COLS = ['#ff8fd0', '#7ff3dd', '#ffd84f'];   // 1, 2, 3 stars
const IDB_JUDGE_SCORE_SEC = 2.8;
const IDB_JUDGE_STAGGER = 0.28;
// One idol, so the camera views are move-sketch's with her standing alone (feet at `top + h`).
const IDB_AUD_IDOL = { top: 10, h: 82 };

// ---- the debut show
const IDB_DEBUT_SEC = 42;     // ?autoplay presses Home after this (the 32 s show, its finale and the gifts flown into Home)
const IDB_SAVE_KEY = 'kps-idol-debut-v1';
