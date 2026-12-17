// ranks.js — pick your position (design/ideas/pick-your-position.md): three positions, Vocal, Dance and
// Rap, each with a Training room and a title ladder. A room run is the position's own concert minigame
// without the crowd (Dance: the swipes, training.js; Vocal: Melody Keys tiles and Rap: Beat Rings,
// keys.js with pads.js), every hit fills the position's rank bar, and a rank is a title with a badge
// colour. A rank unlocks new inputs on stage, and only the room unlocks them: Dance new swipes (`moves`),
// Vocal and Rap new kinds of notes (`adds`, pads.js). A concert is played in one position, chosen in the
// prep; a city opens at a rank in any position (`rank` in IS_COMEBACKS) and is played in every position
// that has it. Mix (sections.js) switches positions by the song's sections, once every position has
// IS_RANK.mixRank; its first clear is an All-Rounder (a rainbow star and a finale only Mix wins).
// The prep is the dress-up and the position: no song to learn, no Studio.
//
// On unless ?noranks (the old flow: lessons, song learning, level locks, line distribution), to compare.

const IS_RANKED = !new URLSearchParams(location.search).has('noranks');

// The rapper's cap (no picture of one in the art yet).
const IS_CAP_ICON = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <path d="M12 64 Q12 20 52 20 Q88 20 88 60 Z" fill="#3fc6f0" stroke="#3a1670" stroke-width="5" stroke-linejoin="round"/>
  <path d="M58 60 L96 63 Q93 75 58 70 Z" fill="#8a5cf0" stroke="#3a1670" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="51" cy="20" r="6" fill="#ffe066" stroke="#3a1670" stroke-width="3"/>
  <path d="M30 52 Q36 34 50 30" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`)}`;

// The positions, in the order they are shown. A ladder entry: its title, badge colour, the rank points
// (total) it needs, and what it unlocks on stage: `moves` (Dance: swipes, IS_MOVES ids) or `adds` (Vocal
// and Rap: kinds of notes, pads.js). Badge colours: bronze, silver, gold, crystal, rainbow (a child reads
// the colour, a reader the title). Vocal and Rap runs have about three times the notes of a Dance run,
// so their ladders need more points. Ranks 4 and 5 unlock nothing new yet.
const IS_POSITIONS = ['vocal', 'dance', 'rap'];
const IS_POS_NAMES = { vocal: 'Vocal', dance: 'Dance', rap: 'Rap', mix: 'Mix' };   // the map card's big labels
const IS_RANKS = {
  vocal: {
    icon: 'tour-loop/assets/ui/golive.webp', color: '#ff8fd0', girl: 1,   // Mina sings
    base: ['tap'],
    ladder: [
      { title: 'Rookie Vocalist', badge: 'bronze', need: 0, adds: [] },
      { title: 'Rising Voice', badge: 'silver', need: 90, adds: ['hold'] },
      { title: 'Star Singer', badge: 'gold', need: 220, adds: ['slide'] },
      { title: 'Crystal Voice', badge: 'crystal', need: 400, adds: [] },
      { title: 'Legend Vocalist', badge: 'rainbow', need: 640, adds: [] },
    ],
  },
  dance: {
    icon: 'tour-loop/assets/ui/dance.webp', color: '#9b6bff', girl: null,   // all three dance
    ladder: [
      { title: 'Rookie Dancer', badge: 'bronze', need: 0, moves: ['up', 'down', 'out'] },
      { title: 'Groove Maker', badge: 'silver', need: 40, moves: ['wave', 'circle'] },
      { title: 'Main Dancer', badge: 'gold', need: 100, moves: ['spiral', 'eight'] },
      { title: 'Dance Machine', badge: 'crystal', need: 180, moves: ['point', 'shine', 'swoop'] },
      { title: 'Legend Dancer', badge: 'rainbow', need: 280, moves: [] },
    ],
  },
  rap: {
    icon: IS_CAP_ICON, color: '#3fc6f0', girl: 0,   // Luna raps (the initial idea's main rapper); cyan: apart from Dance's violet
    base: ['ring'],
    ladder: [
      { title: 'Rookie Rapper', badge: 'bronze', need: 0, adds: [] },
      { title: 'Beat Starter', badge: 'silver', need: 100, adds: ['double'] },
      { title: 'Flow Rider', badge: 'gold', need: 240, adds: ['chain'] },
      { title: 'Mic Master', badge: 'crystal', need: 440, adds: [] },
      { title: 'Legend Rapper', badge: 'rainbow', need: 700, adds: [] },
    ],
  },
};
// runBeats/swirl: a Dance run (IsChart.build: 7 phrases, about 12 prompts, 35–40 s, swirls at `swirl`);
// runLines: a Vocal or Rap run's lyric lines (about 30 s). Rank points: `hit` a hit, `perfect` a PERFECT
// one, `held` a hold kept to its end. handHits: a new move's hits in its first run with the hint hand
// swiping it. mixRank: the rank every position needs for Mix.
const IS_RANK = { runBeats: 72, swirl: 0.35, runLines: 7, hit: 1, perfect: 2, held: 1, handHits: 2, mixRank: 2 };

const IsRank = {
  pts(pos = 'dance') { return IsSave.d.ranks?.[pos] || 0; },
  // The rank (1-based) for `pts` points.
  rankOf(pts, pos = 'dance') {
    const L = IS_RANKS[pos].ladder;
    let r = 1;
    L.forEach((e, i) => { if (pts >= e.need) r = i + 1; });
    return r;
  },
  rank(pos = 'dance') { return this.rankOf(this.pts(pos), pos); },
  entry(rank, pos = 'dance') { return IS_RANKS[pos].ladder[rank - 1]; },
  title(pos = 'dance') { return this.entry(this.rank(pos), pos).title; },
  // Share of the way from this rank to the next (1 at the top).
  progress(pts, pos = 'dance') {
    const L = IS_RANKS[pos].ladder;
    const r = this.rankOf(pts, pos);
    if (r >= L.length) return 1;
    return (pts - L[r - 1].need) / (L[r].need - L[r - 1].need);
  },
  // The swipes the stage uses: every Dance rank's up to this one. Off (?noranks): the learned moves.
  learned() {
    if (!IS_RANKED) return IsSave.d.learned;
    return IS_RANKS.dance.ladder.slice(0, this.rank('dance')).flatMap((e) => e.moves);
  },
  // What a rank has unlocked in a position: its swipes (Dance) or its kinds of notes.
  inputs(pos, rank = this.rank(pos)) {
    const P = IS_RANKS[pos];
    return pos === 'dance' ? P.ladder.slice(0, rank).flatMap((e) => e.moves) : [...P.base, ...P.ladder.slice(0, rank).flatMap((e) => e.adds)];
  },
  // What reaching `rank` unlocks (only that rank's).
  newAt(pos, rank) { const e = this.entry(rank, pos); return e ? e.moves || e.adds : []; },
  // The ranked moves are learned (IsSave.d.learned: life.js's dancing and the hints read it).
  sync() {
    if (!IS_RANKED || IsSave.d.onboard !== 'done') return;
    for (const m of this.learned()) IsSave.learnMove(m);
  },
  // Adds a run's points. Returns { before, after, rankBefore, rankAfter }.
  add(n, pos = 'dance') {
    const before = this.pts(pos);
    const after = IsSave.addRankPts(pos, n);
    this.sync();
    return { before, after, rankBefore: this.rankOf(before, pos), rankAfter: this.rankOf(after, pos) };
  },
  // Debug (?rank=N, ?rank=vocal:2): exactly that rank's points (every position, or the one named).
  set(rank, pos) {
    for (const p of pos ? [pos] : IS_POSITIONS) {
      const e = this.entry(Math.max(1, Math.min(rank, IS_RANKS[p].ladder.length)), p);
      IsSave.d.ranks = { ...IsSave.d.ranks, [p]: e.need };
    }
    IsSave.write();
    this.sync();
  },

  // ---- the stage's locks
  // A position may play city c once its rank is the city's.
  canPlay(c, pos) {
    if (pos === 'mix') return this.mixOpen() && IS_POSITIONS.every((p) => this.canPlay(c, p));
    return this.rank(pos) >= (c.rank || 1);
  },
  mixOpen() { return IS_POSITIONS.every((p) => this.rank(p) >= IS_RANK.mixRank); },
  // The position nearest a rank: the one with the most of its way there (the lock's picture).
  best() {
    return IS_POSITIONS.slice().sort((a, b) => (this.rank(b) + this.progress(this.pts(b), b)) - (this.rank(a) + this.progress(this.pts(a), a)))[0];
  },
  // A city's lock as IsMap.status reports it, or null when some position has its rank.
  cityLock(c) {
    const need = c.rank || 1;
    if (IS_POSITIONS.some((p) => this.rank(p) >= need)) return null;
    const pos = this.best();
    const e = this.entry(need, pos);
    // `lesson` in the shape hints.js and the map card read (its swipes, a Training button)
    return { ok: false, why: `${this.badge(need, pos)}${e.title}`, rank: need, pos, lesson: { id: `rank${need}`, name: e.title, moves: pos === 'dance' ? e.moves : [] } };
  },

  // ---- pictures
  badge(rank, pos = 'dance', cls = '') {
    const e = this.entry(rank, pos);
    return `<i class="rkBadge ${e.badge} ${cls}" title="${e.title}"><img src="${IS_RANKS[pos].icon}" alt=""></i>`;
  },
  // The bar toward the next rank (full at the top), its numbers in a tooltip, the next badge after it.
  // The bar toward a rank this position doesn't have yet (the map card's part tiles): its points out of that rank's.
  needBar(pos, rank) {
    const need = this.entry(rank, pos).need;
    return `<i class="rkBar" title="${this.pts(pos)} / ${need}"><i style="width:${Math.round(Math.min(1, this.pts(pos) / need) * 100)}%"></i></i>`;
  },
  bar(pts, pos = 'dance') {
    const r = this.rankOf(pts, pos);
    const next = IS_RANKS[pos].ladder[r];
    return `<i class="rkBar" title="${next ? `${pts} / ${next.need}` : 'Top rank!'}"><i style="width:${Math.round(this.progress(pts, pos) * 100)}%"></i></i>${next ? this.badge(r + 1, pos, 'next') : ''}`;
  },
  // An input's picture: a swipe (IsTrain.glyph), or a kind of note.
  glyph(id, pos, tint) {
    if (pos === 'dance' || IS_MOVES[id]) return IsTrain.glyph(id, tint);
    const art = {
      tap: '<rect x="28" y="22" width="44" height="22" rx="8" fill="#fff"/><path d="M20 78 H80" stroke="#ffe066" stroke-width="7" stroke-linecap="round"/>',
      hold: '<path d="M50 14 V66" stroke="#fff" stroke-width="16" stroke-linecap="round"/><rect x="28" y="60" width="44" height="20" rx="8" fill="#fff"/>',
      slide: '<path d="M30 76 C30 46 70 46 70 16" stroke="#fff" stroke-width="14" stroke-linecap="round" fill="none"/><rect x="10" y="68" width="40" height="18" rx="7" fill="#fff"/>',
      ring: '<circle cx="50" cy="50" r="18" fill="#fff"/><circle cx="50" cy="50" r="32" stroke="#ffe066" stroke-width="6" fill="none"/>',
      double: '<circle cx="50" cy="50" r="24" fill="#fff"/><text x="50" y="60" font-size="28" font-weight="800" text-anchor="middle" fill="#3a1670" font-family="sans-serif">×2</text>',
      chain: '<path d="M18 70 L50 50 L82 30" stroke="#fff" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="18" cy="70" r="12" fill="#fff"/><circle cx="50" cy="50" r="12" fill="#fff"/><circle cx="82" cy="30" r="12" fill="#fff"/>',
    }[id] || '';
    return `<i class="mvGlyph" style="--t:${tint || IS_RANKS[pos].color}"><svg viewBox="0 0 100 100">${art}</svg></i>`;
  },
  // The name of an input, for the rank-up's "NEW" row.
  inputName(id) { return IS_MOVES[id]?.name || { tap: 'Tap', hold: 'Hold notes', slide: 'Slides', ring: 'Rings', double: 'Doubles', chain: 'Chains' }[id] || id; },

  // ---- a room run's end (every position's): stars, the points with the bar filling, the coins; a new
  // rank pops its badge, its title and its new inputs. r: { pos, hits, total, pts, coins, stars };
  // btns: { again, back }. Returns the rank change (add's).
  runEnd(r, btns) {
    const got = this.add(r.pts, r.pos);
    const up = got.rankAfter > got.rankBefore;
    const e = this.entry(got.rankAfter, r.pos);
    const fresh = up ? IS_RANKS[r.pos].ladder.slice(got.rankBefore, got.rankAfter).flatMap((x) => x.moves || x.adds) : [];
    const head = up
      ? `<div class="rkUp">${this.badge(got.rankAfter, r.pos, 'big pop')}<div class="title">${e.title}!</div>
          ${fresh.length ? `<div class="popGlyphs">${fresh.map((m) => `<span>${this.glyph(m, r.pos)}${this.inputName(m)}<small>NEW</small></span>`).join('')}</div>` : ''}</div>`
      : `<div class="title">${IS_TRAIN.titles[r.stars]}</div>${TlUI.stars(r.stars)}`;
    TlUI.popup(`${head}
      <p>${r.hits} of ${r.total} on the beat</p>
      <div class="rkGain">${this.badge(up ? got.rankAfter : got.rankBefore, r.pos)}<span class="rkLine" id="rkGainBar">${this.bar(up ? got.after : got.before, r.pos)}</span><b>+${r.pts}</b></div>
      ${IsRewards.practiceHtml({ coins: r.coins || 0 })}
      <div class="popBtns"><button class="btn violet" id="rmBack">Training</button><button class="btn violet" id="rmMap">World map &#9992;</button><button class="btn" id="rmAgain">Again &#9654;</button></div>`, {
      rmBack: () => { TlUI.closePopup(); btns.back(); },
      rmMap: () => { TlUI.closePopup(); btns.map ? btns.map() : IsMap.enter(); },
      rmAgain: () => { TlUI.closePopup(); btns.again(); },
    });
    if (up) TlAudio.sfxLevel();
    else {   // the bar fills from the run's start to its end
      setTimeout(() => { const b = document.querySelector('#rkGainBar .rkBar > i'); if (b) b.style.width = `${Math.round(this.progress(got.after, r.pos) * 100)}%`; }, 450);
      [0, 1, 2].slice(0, r.stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
    }
    return { ...got, up, fresh };
  },

  // For __game.state().
  state() {
    return {
      on: IS_RANKED, mix: this.mixOpen(),
      ...Object.fromEntries(IS_POSITIONS.map((p) => [p, { pts: this.pts(p), rank: this.rank(p), title: this.title(p), inputs: this.inputs(p) }])),
    };
  },
};
