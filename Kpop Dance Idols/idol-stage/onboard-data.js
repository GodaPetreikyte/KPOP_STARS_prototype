// onboard-data.js — what the first-time onboarding (onboard.js) shows and lets the player pick, ported
// from the Idol Debut prototype (idol-debut/consts.js and art.js; art copied to onboard/assets/): girl
// names, likes and dislikes, the members' bios, the group's words, the logo's lettering, colours and
// charms, the audition judges. Plus the HTML for a logo, a like and a bio card, shared with the hub.

// The flow, in order; IsSave.d.onboard holds the current step ('done' once finished). Training is three
// tastes and a pick (IS_OB_TASTES), saved as 'training.<taste>' so a reload resumes at the one it was on.
const IS_OB_FLOW = ['create', 'training', 'audition', 'members', 'name', 'logo'];
// The step chips at the top: which steps each covers.
const IS_OB_STEPS = [
  { label: 'You', steps: ['create'] },
  { label: 'Training', steps: ['training'] },
  { label: 'Audition', steps: ['audition'] },
  { label: 'Group', steps: ['members', 'name', 'logo'] },
];

// ---- create: a short list of each (the rest is wardrobe content). Item ids are IsCloset's; the
// categories go in this order (Next leads on), drawn as the wardrobe's (IS_CLOSET_CATS). `icon` null:
// the wardrobe's own picture for that category. Eyes: the rig's three eye skins.
const IS_OB_PIECES = {
  hair: ['hair_19', 'hair_11', 'hair_05', 'hair_13'],
  top: ['graffiti_top_1', 'butterfly_top_1', 'holo_top', 'rainbow_top'],
  bottom: ['graffiti_skirt', 'butterfly_skirt', 'holo_skirt', 'denim_skirt_1'],
  shoes: ['graffiti_shoes', 'butterfly_shoes', 'holo_shoes', 'rock_boots'],
};
const IS_OB_EYES = [
  { id: 'mina', sw: '#8a5a3c' },
  { id: 'luna', sw: '#9a6ad8' },
  { id: 'sora', sw: '#4f8fe0' },
];
const IS_OB_START_LOOK = { hair: 'hair_19', top: 'graffiti_top_1', bottom: 'graffiti_skirt', shoes: 'graffiti_shoes', eyes: 'mina' };
const IS_OB_TABS = [
  { id: 'hair', name: 'HAIR', title: 'Hairstyles', icon: null },
  { id: 'eyes', name: 'EYES', title: 'Eyes', icon: 'onboard/assets/ui/style_tab_eye_color.webp' },
  { id: 'top', name: 'TOP', title: 'Tops', icon: null },
  { id: 'bottom', name: 'BOTTOM', title: 'Skirts & pants', icon: null },
  { id: 'shoes', name: 'SHOES', title: 'Shoes', icon: null },
  { id: 'likes', name: 'LIKES', title: 'Likes & dislikes', icon: 'onboard/assets/ui/tab_likes.webp' },
];
// The camera per tab: the wardrobe's (IS_WARD_VIEW; eyes as make-up), all of her for the likes.
const IS_OB_CAMS = {
  hair: IS_WARD_VIEW.hair, eyes: IS_WARD_VIEW.makeup, top: IS_WARD_VIEW.top, bottom: IS_WARD_VIEW.bottom,
  shoes: IS_WARD_VIEW.shoes, likes: { z: 1, at: 0.5, y: 52 },
};
// Picked, never typed: the dice (or a tap on a name) gives one.
const IS_OB_NAMES = ['Lily', 'Jia', 'Rosie', 'Mia', 'Ruby', 'Coco', 'Ella', 'Suki', 'Zoe', 'Bora', 'Daisy', 'Momo'];

// Likes and dislikes (the Unity Hub's bio card). `neg`: offered only as a dislike; the rest only as likes.
const IS_OB_TOPICS = {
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
const IS_OB_LIKES_MAX = 3;
const IS_OB_DISLIKES_MAX = 2;

// ---- the members she meets (their Unity bios, as Idol Debut's IDB_CANDIDATES)
const IS_OB_BIOS = {
  luna: { tag: 'The Dance Ace', line: 'Energetic and fearless, always making up new moves.', col: '#8a3ff0',
    likes: ['dancing', 'tiger', 'strawberry', 'letters'], dislikes: ['late', 'rain', 'spicy'] },
  sora: { tag: 'The Idea Maker', line: 'Playful, curious and a little chaotic.', col: '#1f9be8',
    likes: ['gaming', 'trends', 'sweets', 'vlogs'], dislikes: ['no', 'waiting', 'veggies'] },
};

// ---- group identity: a two-word name (no typing); the logo's lettering, colours and charms
const IS_OB_WORDS = [
  ['Star', 'Moon', 'Candy', 'Neon', 'Dream', 'Sugar', 'Crystal', 'Rainbow', 'Cosmic', 'Velvet'],
  ['Glow', 'Hearts', 'Pop', 'Beat', 'Wings', 'Melody', 'Sparks', 'Rays', 'Bloom', 'Wave'],
];
const IS_OB_FONTS = ['bubble', 'chrome', 'neon', 'block', 'outline', 'wavy', 'retro', 'glitter'];
const IS_OB_COLORS = [
  { id: 'sunset', a: '#ffe36b', b: '#ff7aa8', s: '#3a1670' },
  { id: 'candy', a: '#ffd2f0', b: '#ff5cb8', s: '#5a1450' },
  { id: 'ocean', a: '#b8f6ff', b: '#4f8fff', s: '#1a2a70' },
  { id: 'mint', a: '#e2ffd0', b: '#3fd6a0', s: '#0f4a40' },
  { id: 'grape', a: '#e8d0ff', b: '#9a5cff', s: '#2a1060' },
  { id: 'gold', a: '#fff4b8', b: '#ffb020', s: '#5a3000' },
];
const IS_OB_CHARMS = ['star', 'cool', 'crown', 'hearts', 'gemheart', 'wingheart', 'rainbow', 'cloud', 'moon',
  'wand', 'lolly', 'bee', 'bear', 'alien', 'stareyes'];
const IS_OB_ID_TEXT = {
  name: { title: 'Name your group', sub: 'Pick one word from each list' },
  logo: { title: 'Group logo', sub: 'Letters, colour and a charm' },
};

// ---- training: a taste of each position, her alone, in order; then she picks the one that felt like
// her, and auditions in it. Dance is the first lesson (←→, ↓↓, ↑↑); Vocal and Rap are short Training room
// runs (keys.js) on the audition's song: `lines` its lyric lines (3 lines, about 20 s; rank 1's notes:
// taps, rings). `say`/`btn`: the popup before it (the last taste's leads to the pick).
const IS_OB_TASTES = [
  { pos: 'dance', say: 'Dancers swipe the moves!', title: 'Nice moves!', btn: 'Next: Dance' },
  { pos: 'vocal', say: 'Singers tap the words!', title: 'Lovely voice!', btn: 'Next: Vocal' },
  { pos: 'rap', say: 'Rappers tap the beat!', title: 'Great flow!', btn: 'Next: Rap' },
];
const IS_OB_TASTE = { song: 'mirror', lines: [0, 3], beats: 40 };   // Vocal/Rap: lyric lines; Dance: song beats (3 phrases)
// The pick, a tile per position (IS_RANKS: icon, colour) with a line under its name.
const IS_OB_ROLE_SAY = { vocal: 'Sing the words', dance: 'Swipe the moves', rap: 'Tap the beat' };
// The audition's "so close" tip, per position.
const IS_OB_RETRY = {
  dance: 'Swipe both arrows as the ring closes. You can do it!',
  vocal: 'Tap the key as each word lands. You can do it!',
  rap: 'Tap each ring as the star lands. You can do it!',
};

// ---- the audition: a short solo concert in front of three judges (Idol Debut's silhouettes), in the
// position she picked (IsSave.d.me.role)
const IS_OB_AUDITION = {
  city: { id: 'audition', name: 'Audition', song: 'mirror', vibe: 'cutie', listeners: 120, swirl: 0,
    hello: ['Show them!', 'The judges are watching'], thanks: 'Thank you, judges! ♥' },
  beats: 48,          // the song cut short: 4 phrases (~26 s at 111 bpm)
  passShare: 0.35,    // the share of moves hit that passes
};
const IS_OB_JUDGES = [
  { img: 'onboard/assets/judges/j1.webp', col: '#ff7cc8' },
  { img: 'onboard/assets/judges/j2.webp', col: '#7ff3dd' },
  { img: 'onboard/assets/judges/j3.webp', col: '#ffe066' },
];
const IS_OB_SAYS = {
  start: ['Show us!', 'Good luck!', "Let's see!", 'Ready?'],
  great: ['Wow!', 'So smooth!', 'Perfect beat!', 'Star moves!', 'Amazing!'],
  low: ['Feel the beat!', 'You can do it!', 'Keep going!'],
  pass: ["You're in!", 'A real star!', 'Welcome!'],
  fail: ['So close!', 'Try again!', 'Almost!'],
};

function isObPick(list) { return list[Math.floor(Math.random() * list.length)]; }
function isObFind(list, id) { return list.find((x) => x.id === id) || list[0]; }

// The player's girl's name (she is the rig's Mina slot) and the group's name.
function isMeName() { return IsSave.d.me?.name || TL_IDOLS[1].name; }
function isGroupName(g = IsSave.d.group) { return g ? `${g.w1}${g.w2}` : IS_GROUP; }
// TL_IDOLS[1] carries her name everywhere the game says it (close-up, center moments).
function isObApplyName() { if (IsSave.d.me?.name) TL_IDOLS[1].name = IsSave.d.me.name; }

// The logo: { font, color, charm } and the name, letter by letter (a stroke layer under a fill layer).
function isLogoHtml(logo = IsSave.d.logo, name = isGroupName()) {
  const c = isObFind(IS_OB_COLORS, logo.color);
  const letters = (cls) => `<span class="${cls}">${[...name].map((l, i) => `<i style="--i:${i}">${l}</i>`).join('')}</span>`;
  return `<div class="idbLogo f-${logo.font}" style="--a:${c.a};--b:${c.b};--s:${c.s}"><img class="charm" src="onboard/assets/charms/${logo.charm}.webp" alt="">`
    + `<div class="txt">${letters('lgS')}${letters('lgF')}</div></div>`;
}

// A like or dislike: its icon and word.
function isTopicHtml(id, cls = '') {
  const t = IS_OB_TOPICS[id];
  return t ? `<span class="idbTopic ${cls}"><img src="onboard/assets/bio/${t.icon}.webp" alt=""><b>${t.word}</b></span>` : '';
}

// A member's bio card (luna, sora) greeting the player's girl; likes they share are marked.
function isBioHtml(id) {
  const me = IsSave.d.me;
  const c = { ...IS_OB_BIOS[id], name: TL_IDOLS.find((d) => d.id === id).name };
  const shared = c.likes.filter((l) => me.likes.includes(l));
  const both = shared.length ? `<p class="both">We both love ${IS_OB_TOPICS[shared[0]].word.toLowerCase()}!</p>` : '';
  return `<div class="idbBio" style="--tc:${c.col}"><p class="hi">Hi ${me.name}, I'm ${c.name}!</p><h3>${c.name}<img src="onboard/assets/ui/glyph_heart.webp" alt=""></h3>`
    + `<em>${c.tag}</em><p class="line">${c.line}</p>${both}`
    + `<div class="cols"><div><h4><img src="onboard/assets/ui/glyph_heart.webp" alt="">Likes</h4>${c.likes.map((l) => isTopicHtml(l, shared.includes(l) ? 'shared' : '')).join('')}</div>`
    + `<div><h4><img src="onboard/assets/ui/glyph_cross.webp" alt="">Dislikes</h4>${c.dislikes.map((l) => isTopicHtml(l)).join('')}</div></div></div>`;
}
