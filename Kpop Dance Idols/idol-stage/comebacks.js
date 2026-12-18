// comebacks.js — the game's content: every comeback (a concert on the tour) and every song's parts, in
// one place. A comeback is the content unit (design/ideas/comeback-seasons.md): adding or changing one is
// a row here plus its assets, no code. IsContent.check() (at boot) lists anything missing or wrong in
// __game.errors, the console and a red strip on screen. See README "Adding a comeback".
// Loaded right after consts.js (it uses isLoopClip and IS_MOVES); everything else reads IS_CITIES.

// ---- songs: the audio is tour-loop's (TL_SONGS: bpm, beats, the music bundle's key); lyrics are
// IS_LYRICS (lyrics.js). A song is learned in one Melody Keys run of the whole song (one part, `lines`
// [from, to) all of its IS_LYRICS lines; a line is IS_CHART.phrase beats, the first at the lyrics'
// `start`). One star learns it and opens the concert (the `key` part); a learned song plays full on
// stage, its lyrics over the crowd. The list shape stays so a song could be split into parts again (an
// unlearned part plays muffled, IS_SONG_LEARN). `chorus`: the lyric line ranges [from, to) the crowd
// sings along with once the song has IS_SING_ALONG.stars (concert.js). `sections` (optional): line
// distribution, the song's positions by lyric lines for Mix ({ lines, role: 'vocal' | 'rap' }; the rest is
// dance; sections.js). With ?noranks only the vocal ones play, in every concert (the switching prototype).
const IS_SONG_PARTS = {
  mirror: [{ id: 'song', name: 'Song', lines: [0, 12], key: true, chorus: [[6, 12]], sections: [{ lines: [2, 4], role: 'rap' }, { lines: [6, 10], role: 'vocal' }] }],
  hearts: [{ id: 'song', name: 'Song', lines: [0, 15], key: true, chorus: [[7, 11], [12, 15]], sections: [{ lines: [5, 7], role: 'rap' }, { lines: [7, 11], role: 'vocal' }, { lines: [12, 14], role: 'rap' }] }],
  idol: [{ id: 'song', name: 'Song', lines: [0, 16], key: true, chorus: [[6, 10], [13, 16]], sections: [{ lines: [4, 6], role: 'rap' }, { lines: [6, 10], role: 'vocal' }, { lines: [11, 13], role: 'rap' }] }],
};

// ---- comebacks, in unlock order (the map's route; each needs the one before it played).
//   id        unique; the save keys stars and fans by it
//   name      the city's name on the map and stage
//   banner    tour-loop/assets/city/<banner>.webp
//   backdrop  optional: the concert's stage room, tour-loop/assets/stage/<backdrop>.webp (1600x900, its floor
//             and screen where the house stage has them: isBackdrop); also My Show's stage once owned
//   at, tag   the map pin: [longitude, latitude]; which side its name card sits ('n' above, 's' below)
//   level     the player level it needs (README "Progression")
//   lesson    optional: the IS_LESSONS id whose moves it needs learned
//   rank      the Dance rank it needs in the ranks prototype (ranks.js; level and lesson are then unused)
//   song      an IS_SONG_PARTS / TL_SONGS id (songs may be shared; a new song needs its audio first)
//   vibe      the dress-up theme, a TL_THEMES id (the outfit bonus)
//   outfitNeed theme pieces a girl wears for a full match (closet.js)
//   listeners the crowd to win (fans: README "Progression")
//   swirl     the share of phrases that are a swirl, once one is learned
//   effect    its stage effect, an asset for My Show: name, icon, fx (IS_SHOW_FX ids), confetti colors
//   stage     how the show looks (isStageStyle fills in the defaults; {} is the house style):
//             formation [[x, y] x3] (units as IS_FORMATION) · choreo { move: clip } (the rig's loop dances,
//             all 12 beats, in place of the move's own) · mirror (Luna dances mirrored) · seq / fever /
//             beats (camera takes, IS_TAKES ids, and how long each holds) · poses { start, end } (3 clips each)
const IS_COMEBACKS = [
  {
    id: 'seoul', name: 'Seoul', banner: 'seoul', backdrop: 'seoul', at: [127, 37.5], tag: 'n', level: 1, rank: 1, lesson: 'basics',
    song: 'mirror', vibe: 'cutie', outfitNeed: 2, listeners: 600, swirl: 0,
    effect: { name: 'Heart rain', icon: '💖', fx: ['confetti'], colors: ['#ff6fb5', '#ff9ad5', '#ffd1ea', '#ffffff'] },
    stage: {},   // the house style
  },
  {
    id: 'tokyo', name: 'Tokyo', banner: 'tokyo', backdrop: 'tokyo', at: [139.7, 35.7], tag: 's', level: 2, rank: 2, lesson: 'swirls',
    song: 'hearts', vibe: 'rainbow', outfitNeed: 3, listeners: 900, swirl: 0.1,
    effect: { name: 'Rainbow', icon: '🌈', fx: ['confetti', 'lights'], colors: ['#ff4f6d', '#ffb02e', '#ffe066', '#69f0ae', '#80d8ff', '#b388ff'] },
    stage: {   // a straight line, the camera gliding along it
      formation: [[-0.62, 0.22], [0, 0.22], [0.62, 0.22]],
      choreo: { up: isLoopClip(1, 3), down: isLoopClip(3, 1), out: isLoopClip(2, 1), wave: isLoopClip(1, 4), circle: isLoopClip(3, 3) },
      seq: ['wide', 'pan', 'close', 'panBack', 'duo', 'pan', 'crane', 'panBack'],
      poses: { start: ['kpop pose idles/02 pose 3 loop', 'kpop pose idles/03 pose 1 loop', 'kpop pose idles/02 pose 4 loop'], end: ['kpop pose one shots/01 pose 2', 'kpop pose one shots/02 pose 1', 'kpop pose one shots/01 pose 3'] },
    },
  },
  {
    id: 'shanghai', name: 'Shanghai', banner: 'shanghai', backdrop: 'shanghai', at: [121.5, 31.2], tag: 's', level: 3, rank: 3, lesson: 'twirls',
    song: 'idol', vibe: 'sparkly', outfitNeed: 3, listeners: 1200, swirl: 0.15,
    effect: { name: 'Gold sparks', icon: '✨', fx: ['sparklers'], colors: ['#ffd23f', '#ffe9a0', '#ffffff'] },
    stage: {   // Mina at the back of a V, the side girls mirrored; cranes and close-ups
      formation: [[-0.6, 0.32], [0, 0.06], [0.6, 0.32]],
      mirror: true,
      choreo: { up: isLoopClip(4, 2), down: isLoopClip(3, 4), out: isLoopClip(1, 2), wave: isLoopClip(4, 1), circle: isLoopClip(2, 3), spiral: isLoopClip(3, 3), eight: isLoopClip(1, 4) },
      seq: ['crane', 'close', 'push', 'duo', 'crane', 'close', 'wide', 'close'],
      poses: { start: ['kpop pose idles/03 pose 2 loop', 'kpop pose idles/04 pose 1 loop', 'kpop pose idles/03 pose 2 loop'], end: ['kpop pose one shots/04 pose 2', 'kpop pose one shots/03 pose 1', 'kpop pose one shots/04 pose 2'] },
    },
  },
  {
    id: 'sydney', name: 'Sydney', banner: 'sydney', backdrop: 'sydney', at: [151.2, -33.9], tag: 's', level: 4, rank: 3,
    song: 'mirror', vibe: 'wild', outfitNeed: 4, listeners: 1500, swirl: 0.2,
    effect: { name: 'Fire', icon: '🔥', fx: ['flames'], colors: ['#ff7a1e', '#ffb02e', '#ffe066'] },
    stage: {   // spread wide, quick cuts every bar
      formation: [[-0.76, 0.18], [0, 0.32], [0.76, 0.18]],
      choreo: { up: isLoopClip(4, 1), down: isLoopClip(2, 3), out: isLoopClip(3, 1), wave: isLoopClip(1, 3), circle: isLoopClip(4, 2), spiral: isLoopClip(2, 1), eight: isLoopClip(3, 4) },
      seq: ['wide', 'push', 'pan', 'close', 'wide', 'panBack', 'duo', 'close'], beats: 4,
      poses: { start: ['kpop pose idles/04 pose 3 loop', 'kpop pose idles/02 pose 2 loop', 'kpop pose idles/04 pose 4 loop'], end: ['kpop pose one shots/02 pose 4', 'kpop pose one shots/01 pose 1', 'kpop pose one shots/03 pose 3'] },
    },
  },
  {
    id: 'paris', name: 'Paris', banner: 'paris', backdrop: 'paris', at: [2.35, 48.85], tag: 's', level: 5, rank: 3,
    song: 'hearts', vibe: 'denim', outfitNeed: 4, listeners: 1900, swirl: 0.22,
    effect: { name: 'Light show', icon: '💡', fx: ['lights', 'confetti'], colors: ['#9fb6ff', '#ffffff', '#c9a3ff'] },
    stage: {   // a staircase from the back left to the front right, slow cinematic takes
      formation: [[-0.6, 0.02], [0, 0.2], [0.6, 0.38]],
      choreo: { up: isLoopClip(3, 3), down: isLoopClip(1, 4), out: isLoopClip(4, 2), wave: isLoopClip(2, 1), circle: isLoopClip(1, 3), spiral: isLoopClip(4, 1), eight: isLoopClip(3, 1) },
      seq: ['wide', 'crane', 'pan', 'close', 'push', 'panBack'], beats: 16,
      poses: { start: ['kpop pose idles/01 pose 4 loop', 'kpop pose idles/03 pose 3 loop', 'kpop pose idles/01 pose 1 loop'], end: ['kpop pose one shots/03 pose 2', 'kpop pose one shots/04 pose 3', 'kpop pose one shots/03 pose 4'] },
    },
  },
  {
    id: 'london', name: 'London', banner: 'london', backdrop: 'london', at: [-0.1, 51.5], tag: 'n', level: 7, rank: 4,
    song: 'idol', vibe: 'rock', outfitNeed: 5, listeners: 2400, swirl: 0.25,
    effect: { name: 'Lasers', icon: '⚡', fx: ['lasers'], colors: ['#7ff3dd', '#80d8ff', '#ffffff'] },
    stage: {   // Luna and Sora up front, mirrored; Mina behind
      formation: [[-0.68, 0.36], [0, 0.04], [0.68, 0.36]],
      mirror: true,
      choreo: { up: isLoopClip(2, 1), down: isLoopClip(4, 2), out: isLoopClip(3, 4), wave: isLoopClip(3, 1), circle: isLoopClip(1, 4), spiral: isLoopClip(2, 3), eight: isLoopClip(4, 1) },
      seq: ['push', 'duo', 'close', 'crane', 'wide', 'close', 'duo', 'pan'],
      poses: { start: ['kpop pose idles/02 pose 1 loop', 'kpop pose idles/04 pose 2 loop', 'kpop pose idles/02 pose 1 loop'], end: ['kpop pose one shots/02 pose 2', 'kpop pose one shots/01 pose 4', 'kpop pose one shots/02 pose 2'] },
    },
  },
  {
    id: 'newyork', name: 'New York', banner: 'newyork', backdrop: 'newyork', at: [-74, 40.7], tag: 'n', level: 8, rank: 4,
    song: 'hearts', vibe: 'sparkly', outfitNeed: 5, listeners: 3000, swirl: 0.25,
    effect: { name: 'Fireworks', icon: '🎆', fx: ['lasers', 'sparklers', 'confetti'], colors: ['#ffd23f', '#ff4fa3', '#80d8ff', '#ffffff'] },
    stage: {   // the big finale: a wide line, every trick, fast cuts
      formation: [[-0.7, 0.28], [0, 0.12], [0.7, 0.28]],
      mirror: true,
      choreo: { up: isLoopClip(1, 2), down: isLoopClip(4, 1), out: isLoopClip(2, 3), wave: isLoopClip(3, 4), circle: isLoopClip(2, 1), spiral: isLoopClip(1, 3), eight: isLoopClip(4, 2) },
      seq: ['wide', 'crane', 'pan', 'close', 'push', 'duo', 'panBack', 'close'], beats: 4,
      poses: { start: ['kpop pose idles/04 pose 1 loop', 'kpop pose idles/01 pose 2 loop', 'kpop pose idles/04 pose 1 loop'], end: ['kpop pose one shots/04 pose 4', 'kpop pose one shots/03 pose 3', 'kpop pose one shots/04 pose 4'] },
    },
  },
];
// The rest of the game reads comebacks as the tour's cities (map, concert, prep, closet, save).
const IS_CITIES = IS_COMEBACKS;

// A stage room's image: the comeback's backdrop, or the house stage (no city, or one without its own).
// Through window.__asset: the release keeps run-time paths in one table.
function isBackdrop(city) {
  return city?.backdrop ? (window.__asset || String)(`tour-loop/assets/stage/${city.backdrop}.webp`) : TL_BG.show.src;
}

// ---- what a comeback gives (design/gdd/creative-showcase.md): the concert's best stars there grant its
// assets, for My Show (myshow.js) and the albums. Ids: 'song:<song id>' (a shared song is owned once),
// '<kind>:<comeback id>' for the rest. Assets are never spent, sold or lost; My Show grants none.
const IS_ASSET_TIERS = { song: 1, stage: 1, effect: 2, pose: 2, trophy: 3 };   // best stars each kind needs
const IS_SHOW_FX = ['confetti', 'lights', 'lasers', 'flames', 'sparklers'];   // TlShowFx.fire ids an effect may use
function isAssetIds(city, stars) {
  return Object.entries(IS_ASSET_TIERS).filter(([, t]) => stars >= t).map(([kind]) => (kind === 'song' ? `song:${city.song}` : `${kind}:${city.id}`));
}
// The positions (ranks.js): each part gives its own reward. The song for a first clear in any part; the
// stage (the background) for Vocal at 3 stars, the effect (confetti and lights) for Rap at 3, the ending
// pose for Dance at 3; a first Mix clear gives the city's trophy and an outfit piece (isGiftItem), with
// the All-Rounder title. Each entry: the stars it needs per part ('any': the best of them).
const IS_ROLE_REWARDS = { song: { any: 1 }, stage: { vocal: 3 }, effect: { rap: 3 }, pose: { dance: 3 }, trophy: { mix: 1 }, outfit: { mix: 1 } };
// The asset ids a city's stars per part (IsSave.d.posStars[city]) grant.
function isRoleAssetIds(city, ps = {}) {
  const any = Math.max(0, ...Object.values(ps));
  return Object.entries(IS_ROLE_REWARDS)
    .filter(([, need]) => Object.entries(need).every(([p, n]) => (p === 'any' ? any : ps[p] || 0) >= n))
    .map(([kind]) => (kind === 'song' ? `song:${city.song}` : `${kind}:${city.id}`));
}
// The reward one part gives in a city (the map card's tiles): { ids, stars }. Mix: the trophy and the outfit.
function isRoleReward(city, pos) {
  const kinds = Object.entries(IS_ROLE_REWARDS).filter(([k, need]) => need[pos] && k !== 'song').map(([k]) => k);
  return { ids: kinds.map((k) => `${k}:${city.id}`), stars: IS_ROLE_REWARDS[kinds[0]][pos] };
}
// The closet piece a city's Mix gives: its theme's priciest clothes or accessory no earlier city gives (IsCloset is built
// by then; worked out once, in tour order).
const IS_GIFTS = {};
const IS_GIFT_CATS = ['top', 'bottom', 'shoes', 'acc'];   // clothes and accessories (no hair or make-up)
function isGiftItem(city) {
  if (!Object.keys(IS_GIFTS).length) {
    const used = new Set();
    for (const c of IS_CITIES) {
      const it = IsCloset.items.filter((x) => IS_GIFT_CATS.includes(x.cat) && x.price && !x.iap && x.tags.includes(c.vibe) && !used.has(x.id)).sort((a, b) => b.price - a.price)[0];
      if (it) { IS_GIFTS[c.id] = it; used.add(it.id); }
    }
  }
  return IS_GIFTS[city.id] || null;
}

// A city's stage with the defaults filled in. `city` may be a city-shaped object with no `stage` (the
// onboarding's audition): it gets the house style.
function isStageStyle(city) {
  const s = city?.stage || {};
  return {
    formation: s.formation || IS_FORMATION,
    choreo: s.choreo || {},
    mirror: !!s.mirror,
    seq: s.seq || IS_DIRECTOR.seq,
    fever: s.fever || IS_DIRECTOR.fever,
    beats: s.beats || IS_DIRECTOR.beats,
    poses: { ...IS_POSES, ...(s.poses || {}) },
  };
}

// ---- the content check: everything a comeback names must exist. Runs at boot (main.js), after every
// script has loaded (IS_LYRICS, IS_TAKES); the animation names are checked once the rig has loaded.
const IsContent = {
  problems: [],   // strings, one per problem

  check() {
    const bad = (where, what) => this.problems.push(`content: ${where}: ${what}`);
    const ids = new Set();
    let prevLevel = 0;
    IS_COMEBACKS.forEach((c, i) => {
      const at = `comeback ${c.id || '#' + i}`;
      if (!c.id) bad(at, 'no id');
      else if (ids.has(c.id)) bad(at, 'id used twice');
      ids.add(c.id);
      for (const f of ['name', 'banner', 'song', 'vibe']) if (typeof c[f] !== 'string' || !c[f]) bad(at, `no ${f}`);
      if (!Array.isArray(c.at) || c.at.length !== 2 || Math.abs(c.at[0]) > 180 || Math.abs(c.at[1]) > 90) bad(at, 'at must be [longitude, latitude]');
      if (c.tag !== 'n' && c.tag !== 's') bad(at, "tag must be 'n' or 's'");
      if (!(c.level >= 1)) bad(at, 'level must be 1 or more');
      else if (c.level < prevLevel) bad(at, `level ${c.level} is below the one before it (${prevLevel}): the route is in unlock order`);
      prevLevel = c.level || prevLevel;
      if (!(c.rank >= 1 && c.rank <= IS_RANKS.dance.ladder.length)) bad(at, `rank ${c.rank} is not a Dance rank (ranks.js)`);
      if (c.lesson && !IS_LESSONS.some((l) => l.id === c.lesson)) bad(at, `lesson '${c.lesson}' is not in IS_LESSONS`);
      if (!TL_THEMES[c.vibe]) bad(at, `vibe '${c.vibe}' is not a TL_THEMES id (${Object.keys(TL_THEMES).join(', ')})`);
      if (!(c.outfitNeed >= 1)) bad(at, 'outfitNeed must be 1 or more');
      if (!(c.listeners > 0)) bad(at, 'listeners must be more than 0');
      if (!(c.swirl >= 0 && c.swirl <= 1)) bad(at, 'swirl must be 0..1');
      if (!c.effect?.icon || !c.effect.fx?.length || !c.effect.colors?.length) bad(at, 'effect needs an icon, fx and colors');
      else for (const f of c.effect.fx) if (!IS_SHOW_FX.includes(f)) bad(at, `effect fx '${f}' is not one of ${IS_SHOW_FX.join(', ')}`);
      if (!TL_SONGS[c.song]) bad(at, `song '${c.song}' is not in TL_SONGS (its audio)`);
      if (!IS_SONG_PARTS[c.song]) bad(at, `song '${c.song}' has no IS_SONG_PARTS`);
      this.checkStage(at, c.stage, bad);
    });
    for (const l of IS_LESSONS) if (l.after && !ids.has(l.after)) bad(`lesson ${l.id}`, `after '${l.after}' is not a comeback`);
    for (const [song, parts] of Object.entries(IS_SONG_PARTS)) this.checkSong(song, parts, bad);
    this.checkBanners(bad);
    return this.problems;
  },

  checkStage(at, s, bad) {
    if (!s || typeof s !== 'object') return bad(at, 'no stage (use {} for the house style)');
    if (s.formation && (s.formation.length !== 3 || s.formation.some((p) => p.length !== 2))) bad(at, 'stage.formation must be 3 [x, y]');
    for (const m of Object.keys(s.choreo || {})) if (!IS_MOVES[m]) bad(at, `stage.choreo: '${m}' is not a move`);
    for (const k of ['seq', 'fever']) for (const t of s[k] || []) if (!IS_TAKES[t]) bad(at, `stage.${k}: '${t}' is not a camera take (${Object.keys(IS_TAKES).join(', ')})`);
    for (const k of ['start', 'end']) if (s.poses?.[k] && s.poses[k].length !== 3) bad(at, `stage.poses.${k} must name 3 clips`);
  },

  checkSong(song, parts, bad) {
    const at = `song ${song}`;
    const lyr = IS_LYRICS[song];
    if (!TL_SONGS[song]) bad(at, 'not in TL_SONGS (its audio)');
    else if (!BAL_MUSIC[TL_SONGS[song].key]) bad(at, `audio '${TL_SONGS[song].key}' is not in the music bundle`);
    if (!lyr) return bad(at, 'no IS_LYRICS');
    if (parts.filter((p) => p.key).length !== 1) bad(at, 'needs exactly one key part (it opens the concert)');
    const pids = new Set();
    parts.forEach((p) => {
      if (pids.has(p.id)) bad(at, `part '${p.id}' used twice`);
      pids.add(p.id);
      const [a, b] = p.lines || [];
      if (!(a >= 0 && b > a && b <= lyr.lines.length)) bad(at, `part '${p.id}' lines [${a}, ${b}) outside the ${lyr.lines.length} lyric lines`);
      for (const s of p.sections || []) {
        if (!IS_SECTIONS.roles[s.role] || s.role === 'dance') bad(at, `section role '${s.role}' (vocal or rap; the rest is dance)`);
        const [s0, s1] = s.lines || [];
        if (!(s0 >= a && s1 > s0 && s1 <= b)) bad(at, `section lines [${s0}, ${s1}) outside the part's [${a}, ${b})`);
      }
      for (const [c0, c1] of p.chorus || []) if (!(c0 >= a && c1 > c0 && c1 <= b)) bad(at, `part '${p.id}' chorus [${c0}, ${c1}) outside its lines [${a}, ${b})`);
    });
  },

  // A missing banner or backdrop only shows as a broken picture: load each once (works from file://).
  checkBanners(bad) {
    for (const c of IS_COMEBACKS) {
      const img = new Image();
      img.onerror = () => this.report([`content: comeback ${c.id}: banner tour-loop/assets/city/${c.banner}.webp did not load`]);
      img.src = (window.__asset || String)(`tour-loop/assets/city/${c.banner}.webp`);   // the release's asset table
      if (!c.backdrop) continue;
      const room = new Image();
      room.onerror = () => this.report([`content: comeback ${c.id}: backdrop tour-loop/assets/stage/${c.backdrop}.webp did not load`]);
      room.src = isBackdrop(c);
    }
  },

  // Every clip a comeback names, against the rig's animations (once TlIdols has loaded).
  checkClips(skeletonData) {
    const out = [];
    for (const c of IS_COMEBACKS) {
      const s = c.stage || {};
      const clips = [...Object.values(s.choreo || {}), ...(s.poses?.start || []), ...(s.poses?.end || [])];
      for (const clip of new Set(clips)) if (!skeletonData.findAnimation(clip)) out.push(`content: comeback ${c.id}: the rig has no clip '${clip}'`);
    }
    this.report(out);
  },

  // Problems go to __game.errors (the headless checks), the console and a red strip on screen.
  report(list) {
    if (!list.length) return;
    if (list !== this.problems) this.problems.push(...list);
    for (const p of list) { IsMain.errors.push(p); console.error(p); }
    let el = document.getElementById('contentProblems');
    if (!el) {
      el = document.createElement('div');
      el.id = 'contentProblems';
      el.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#c4002b;color:#fff;font:13px/1.35 monospace;padding:6px 10px;white-space:pre-wrap;pointer-events:none;max-height:40vh;overflow:hidden';
      document.body.appendChild(el);
    }
    el.textContent = this.problems.join('\n');
  },
};
