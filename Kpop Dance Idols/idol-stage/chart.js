// chart.js — a concert's prompts, built once from the city, the song and the learned moves. Pure: no
// DOM. The same city and moves always give the same chart (a seeded random), so a replay is familiar.
//
// The song is cut into phrases of IS_CHART.phrase beats; the first and last IS_CHART.edge beats are free.
// A phrase dances one move (and one of its clips):
//   basic: a two-handed swipe every IS_CHART.step beats (the same move on both sides at once); every
//          IS_CHART.restEvery-th phrase only the first (a breath);
//   swirl: one swirl in the middle over IS_CHART.swirlBeats beats, then nothing until the next phrase.
// Basic moves are learned basics; a swirl phrase comes at the city's `swirl` rate once a swirl is
// learned, never twice in a row.
// A prompt: { id, beat, move, kind, phrase, state 'wait'|'hit'|'half'|'miss', span (swirl),
//             done: { L, R } (basic: each hand's praise word once swiped, else null) }.

function isRandom(seedText) {
  let h = 1779033703;
  for (let i = 0; i < seedText.length; i++) h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
  let a = h >>> 0;
  return () => {   // mulberry32
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const IsChart = {
  // city: an IS_CITIES entry; learned: move ids; beats: the song cut short to this many (the onboarding's
  // audition). Returns { phrases: [{ beat, move, clip }], prompts, beats, bpm }.
  build(city, learned, beats) {
    const song = { ...TL_SONGS[city.song] };
    if (beats) song.beats = Math.min(song.beats, beats);
    const C = IS_CHART;
    const rnd = isRandom(`${city.id}|${learned.slice().sort().join()}`);
    const basics = learned.filter((m) => IS_MOVES[m]?.kind === 'basic');
    const swirls = learned.filter((m) => IS_MOVES[m]?.kind === 'swirl');
    if (!basics.length) basics.push(...IS_START_MOVES);
    const phrases = [];
    const prompts = [];
    let id = 0;
    let lastMove = null;
    let lastSwirl = false;
    const pick = (list) => {
      const opts = list.length > 1 ? list.filter((m) => m !== lastMove) : list;
      return opts[Math.floor(rnd() * opts.length)];
    };
    const choreo = isStageStyle(city).choreo;   // this city's own clip for a move, if it has one
    const phrase = (beat, move) => {
      const clips = choreo[move] ? [choreo[move]] : IS_MOVES[move].clips;
      phrases.push({ beat, move, clip: clips[Math.floor(rnd() * clips.length)] });
      lastMove = move;
    };
    const basicAt = (beat, move, n) => prompts.push({ id: id++, beat, move, kind: 'basic', phrase: n, done: { L: null, R: null }, state: 'wait' });
    let n = 0;
    for (let b = C.edge; b + C.phrase <= song.beats - C.edge; b += C.phrase, n++) {
      const swirl = swirls.length && !lastSwirl && n > 0 && rnd() < city.swirl;
      lastSwirl = !!swirl;
      if (swirl) {
        const move = pick(swirls);
        phrase(b, move);
        prompts.push({ id: id++, beat: b, move, kind: 'swirl', phrase: n, span: C.swirlBeats, state: 'wait' });
        continue;
      }
      const move = pick(basics);
      phrase(b, move);
      const rest = (n + 1) % C.restEvery === 0;
      for (let o = 0; o < (rest ? 1 : C.phrase); o += C.step) basicAt(b + o, move, n);
    }
    return { phrases, prompts, beats: song.beats, bpm: song.bpm };
  },
};
