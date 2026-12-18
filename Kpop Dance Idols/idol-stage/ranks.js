// ranks.js — pick your position (design/ideas/pick-your-position.md): three positions, Vocal, Dance and
// Rap, each with a Training room and a level track. A room run is the position's own concert minigame
// without the crowd (Dance: the swipes, training.js; Vocal: Melody Keys tiles and Rap: Beat Rings,
// keys.js with pads.js), and every hit fills the position's level bar. Levels (IS_LEVEL_RUNS) are the
// grind, and they never end: past the last title they go on (Legend Vocalist Lv 50), IS_LEVEL_ENDLESS runs
// each. Most only raise the number; a new title and every IS_LEVEL_COINS.every-th endless level pay coins. A few unlock a new input (`unlocks`: Dance new swipes, Vocal and
// Rap new kinds of notes, pads.js), spread out so a player is at home with one before the next. A rank
// is a title with a badge colour, reached at a level (`ladder[].level`); cities open by rank. A new
// input comes in the next room run, early, and the run stops on its first one (IS_NEW_INPUT): a bubble
// names it, the hint hand shows it, and the player's own tap or swipe teaches it and the run goes on.
// Only taught inputs are in concerts (IsRank.kit). The level track (IsRank.track) shows every level,
// title and unlock. A concert is played in one position, chosen in the
// prep; a city opens at a rank in any position (`rank` in IS_COMEBACKS) and is played in every position
// that has it. Mix (sections.js) switches positions by the song's sections; it opens in a city once
// Vocal, Dance and Rap each have IS_RANK.mixStars there. Its first clear is an All-Rounder (a rainbow star
// and a finale only Mix wins).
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

// The positions, in the order they are shown. `perRun`: the points a good room run wins (Vocal and Rap
// runs have about three times the notes of a Dance run); a level's points are IS_LEVEL_RUNS runs of it.
// `base`: the inputs a position starts with; `unlocks`: level -> the inputs it adds (Dance: swipes,
// IS_MOVES ids; Vocal and Rap: kinds of notes, pads.js). A ladder entry: its title, badge colour, and the
// level it is reached at (`need`, its points, is filled in from that). Badge colours: bronze, silver,
// gold, crystal, rainbow (a child reads the colour, a reader the title).
const IS_POSITIONS = ['vocal', 'dance', 'rap'];
const IS_POS_NAMES = { vocal: 'Vocal', dance: 'Dance', rap: 'Rap', mix: 'Mix' };   // the map card's big labels
const IS_RANKS = {
  vocal: {
    icon: 'tour-loop/assets/ui/golive.webp', color: '#ff8fd0', girl: 1,   // Mina sings
    perRun: 55, base: ['tap'], unlocks: { 5: ['hold'], 9: ['slide'] },
    ladder: [
      { title: 'Rookie Vocalist', badge: 'bronze', level: 1 },
      { title: 'Rising Voice', badge: 'silver', level: 4 },
      { title: 'Star Singer', badge: 'gold', level: 7 },
      { title: 'Crystal Voice', badge: 'crystal', level: 10 },
      { title: 'Legend Vocalist', badge: 'rainbow', level: 13 },
    ],
  },
  dance: {
    icon: 'tour-loop/assets/ui/dance.webp', color: '#9b6bff', girl: null,   // all three dance
    perRun: 20, base: ['up', 'down', 'out'], unlocks: { 3: ['wave', 'circle'], 6: ['spiral', 'eight'], 9: ['point', 'shine', 'swoop'] },
    ladder: [
      { title: 'Rookie Dancer', badge: 'bronze', level: 1 },
      { title: 'Groove Maker', badge: 'silver', level: 4 },
      { title: 'Main Dancer', badge: 'gold', level: 7 },
      { title: 'Dance Machine', badge: 'crystal', level: 10 },
      { title: 'Legend Dancer', badge: 'rainbow', level: 13 },
    ],
  },
  rap: {
    icon: IS_CAP_ICON, color: '#3fc6f0', girl: 0,   // Luna raps (the initial idea's main rapper); cyan: apart from Dance's violet
    perRun: 60, base: ['ring'], unlocks: { 5: ['double'], 9: ['chain'] },
    ladder: [
      { title: 'Rookie Rapper', badge: 'bronze', level: 1 },
      { title: 'Beat Starter', badge: 'silver', level: 4 },
      { title: 'Flow Rider', badge: 'gold', level: 7 },
      { title: 'Mic Master', badge: 'crystal', level: 10 },
      { title: 'Legend Rapper', badge: 'rainbow', level: 13 },
    ],
  },
};
// runBeats/swirl: a Dance run (IsChart.build: 7 phrases, about 12 prompts, 35–40 s, swirls at `swirl`);
// runLines: a Vocal or Rap run's lyric lines (about 30 s). Rank points: `hit` a hit, `perfect` a PERFECT
// one, `held` a hold kept to its end. handHits: a new move's hits in its first run with the hint hand
// swiping it. mixStars: the stars every position needs in a city for its Mix.
const IS_RANK = { runBeats: 72, swirl: 0.35, runLines: 7, hit: 1, perfect: 2, held: 1, handHits: 2, mixStars: 3 };
// The level track: Level n needs IS_LEVEL_RUNS[n - 1] good runs' points (the position's perRun), rounded
// to 5. A level or two a run at first, then slower, so the grind grows between unlocks.
const IS_LEVEL_RUNS = [0, 1, 2, 3, 4.2, 5.4, 6.6, 8, 9.4, 10.8, 12.4, 14, 15.6];
// Past the table (the last title's level), every level is this many more runs: training never ends.
const IS_LEVEL_ENDLESS = 1.6;
// Coins for the big steps: a new title (by its rank: silver, gold, crystal, rainbow), and every `every`-th
// level past the last title (Lv 20, 30, 40...). `ahead`: endless levels the track shows past hers.
const IS_LEVEL_COINS = { title: [0, 30, 60, 90, 150], every: 10, endless: 50, ahead: 6 };   // tools/coin_sim.py
// A new input's first one in a room run (keys.js for Vocal and Rap, training.js for Dance): the run
// freezes `early` beats before it lands (on its beat), a bubble names it and says what to do (`say`;
// Dance: IsTrain.howTo), the hint hand does it, and the player's own tap, press or swipe goes on with the
// song from there. That teaches it (IsRank.teach). ?autoplay does it after `autoSec`. `niceSec`: the
// bubble's "Nice!" after.
const IS_NEW_INPUT = {
  early: 0.3, autoSec: 0.8, niceSec: 1.2,
  say: {
    hold: 'Press and keep holding to the star!',
    slide: 'Hold, then slide over to the star!',
    double: 'Tap the ring twice, quick!',
    chain: 'Tap, tap, tap along the line!',
  },
};
const isLevelRuns = (level) => (level <= IS_LEVEL_RUNS.length ? IS_LEVEL_RUNS[level - 1]
  : IS_LEVEL_RUNS[IS_LEVEL_RUNS.length - 1] + (level - IS_LEVEL_RUNS.length) * IS_LEVEL_ENDLESS);
const isLevelNeed = (pos, level) => Math.round((isLevelRuns(level) * IS_RANKS[pos].perRun) / 5) * 5;
for (const pos of Object.keys(IS_RANKS)) for (const e of IS_RANKS[pos].ladder) e.need = isLevelNeed(pos, e.level);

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
  // ---- levels
  // The last title's level: the levels after it are endless (no more titles or unlocks, coins every 10).
  titledLevels() { return IS_LEVEL_RUNS.length; },
  levelNeed(pos, level) { return isLevelNeed(pos, level); },
  levelOf(pts, pos = 'dance') {
    let l = 1;
    while (pts >= isLevelNeed(pos, l + 1)) l++;
    return l;
  },
  level(pos = 'dance') { return this.levelOf(this.pts(pos), pos); },
  // Share of the way from this level to the next.
  levelProgress(pts, pos = 'dance') {
    const l = this.levelOf(pts, pos);
    const a = isLevelNeed(pos, l);
    return (pts - a) / (isLevelNeed(pos, l + 1) - a);
  },
  // The coins reaching `level` pays, and why: a new title's, or an endless milestone's. Or null.
  levelReward(pos, level) {
    const t = IS_RANKS[pos].ladder.findIndex((e) => e.level === level);
    if (t > 0) return { coins: IS_LEVEL_COINS.title[t] || 0, why: IS_RANKS[pos].ladder[t].title, title: true };
    if (level > this.titledLevels() && level % IS_LEVEL_COINS.every === 0) return { coins: IS_LEVEL_COINS.endless, why: `Level ${level}` };
    return null;
  },
  // The rank (title) a level is in.
  rankAtLevel(level, pos = 'dance') {
    let r = 1;
    IS_RANKS[pos].ladder.forEach((e, i) => { if (level >= e.level) r = i + 1; });
    return r;
  },

  // ---- inputs: unlocked by a level, played once taught
  // The swipes the stage uses: the taught Dance ones. Off (?noranks): the learned moves.
  learned() {
    if (!IS_RANKED) return IsSave.d.learned;
    return this.kit('dance');
  },
  // What a level has unlocked in a position: its swipes (Dance) or its kinds of notes.
  inputs(pos, level = this.level(pos)) {
    const P = IS_RANKS[pos];
    return [...P.base, ...Object.entries(P.unlocks).filter(([l]) => +l <= level).flatMap(([, ids]) => ids)];
  },
  // What reaching `level` unlocks (only that level's).
  newAt(pos, level) { return IS_RANKS[pos].unlocks[level] || []; },
  // The next level with an unlock after `level`: { level, ids }, or null.
  nextUnlock(pos, level = this.level(pos)) {
    const l = Object.keys(IS_RANKS[pos].unlocks).map(Number).sort((a, b) => a - b).find((x) => x > level);
    return l ? { level: l, ids: IS_RANKS[pos].unlocks[l] } : null;
  },
  taught(pos, id) { return IS_RANKS[pos].base.includes(id) || IsSave.d.taughtInputs.includes(`${pos}:${id}`); },
  // What is played: the unlocked inputs that were taught.
  kit(pos) { return this.inputs(pos).filter((id) => this.taught(pos, id)); },
  // Unlocked, not taught yet (the next room run brings them in, IS_NEW_INPUT).
  pending(pos) { return this.inputs(pos).filter((id) => !this.taught(pos, id)); },
  teach(pos, ids) {
    for (const id of ids) if (!this.taught(pos, id)) IsSave.d.taughtInputs.push(`${pos}:${id}`);
    IsSave.write();
    this.sync();
  },
  // The taught moves are learned (IsSave.d.learned: life.js's dancing and the hints read it).
  sync() {
    if (!IS_RANKED || IsSave.d.onboard !== 'done') return;
    for (const m of this.learned()) IsSave.learnMove(m);
  },
  // Adds a run's points, and pays the coins of the levels it reached (levelReward). Returns { before,
  // after, rankBefore, rankAfter, levelBefore, levelAfter, rewards: [{ level, coins, why }], coins }.
  add(n, pos = 'dance') {
    const before = this.pts(pos);
    const after = IsSave.addRankPts(pos, n);
    this.sync();
    const levelBefore = this.levelOf(before, pos);
    const levelAfter = this.levelOf(after, pos);
    const rewards = [];
    for (let l = levelBefore + 1; l <= levelAfter; l++) { const w = this.levelReward(pos, l); if (w?.coins) rewards.push({ level: l, ...w }); }
    const coins = rewards.reduce((a, w) => a + w.coins, 0);
    if (coins) IsSave.addCoins(coins);
    return { before, after, rankBefore: this.rankOf(before, pos), rankAfter: this.rankOf(after, pos), levelBefore, levelAfter, rewards, coins };
  },
  // Debug (?rank=N, ?rank=vocal:2): exactly that rank's points (every position, or the one named), its
  // inputs taught.
  set(rank, pos) {
    for (const p of pos ? [pos] : IS_POSITIONS) {
      const e = this.entry(Math.max(1, Math.min(rank, IS_RANKS[p].ladder.length)), p);
      IsSave.d.ranks = { ...IsSave.d.ranks, [p]: e.need };
      this.teach(p, this.inputs(p));
    }
    IsSave.write();
    this.sync();
  },
  // Debug (?lv=N, ?lv=rap:5): exactly that level's points; the inputs it unlocked wait for their lesson.
  setLevel(level, pos) {
    for (const p of pos ? [pos] : IS_POSITIONS) IsSave.d.ranks = { ...IsSave.d.ranks, [p]: isLevelNeed(p, Math.max(1, level)) };
    IsSave.write();
    this.sync();
  },

  // ---- the stage's locks
  // A position may play city c once its rank is the city's.
  canPlay(c, pos) {
    if (pos === 'mix') return IS_POSITIONS.every((p) => IsSave.posStarsOf(c.id, p) >= IS_RANK.mixStars);
    return this.rank(pos) >= (c.rank || 1);
  },
  // Mix open anywhere (My Show's Mix mode).
  mixOpen() { return IS_CITIES.some((c) => this.canPlay(c, 'mix')); },
  // A locked Mix's need, in pictures: each part's icon and its stars here out of IS_RANK.mixStars, a tick
  // once it has them.
  mixNeedHtml(c) {
    return IS_POSITIONS.map((p) => {
      const st = Math.min(IS_RANK.mixStars, IsSave.posStarsOf(c.id, p));
      const ok = st >= IS_RANK.mixStars;
      return `<span class="mixNeed ${ok ? 'ok' : ''}"><img src="${IS_RANKS[p].icon}" alt=""><small>${ok ? '&#10003;' : `${st}/${IS_RANK.mixStars}&#9733;`}</small></span>`;
    }).join('');
  },
  // The first part still short of its Mix stars in c (or null).
  mixNext(c) { return IS_POSITIONS.find((p) => IsSave.posStarsOf(c.id, p) < IS_RANK.mixStars) || null; },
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
    return { ok: false, why: `${this.badge(need, pos)}${e.title}`, rank: need, pos, lesson: { id: `rank${need}`, name: e.title, moves: [] } };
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
  // The bar toward the next level, with its numbers: "Lv 4 ▮▮▮▯ Lv 5".
  levelBar(pts, pos = 'dance') {
    const l = this.levelOf(pts, pos);
    return `<i class="lvTag">Lv ${l}</i><i class="rkBar lvBar" title="${pts} / ${isLevelNeed(pos, l + 1)}"><i style="width:${Math.round(this.levelProgress(pts, pos) * 100)}%"></i></i><i class="lvTag next">Lv ${l + 1}</i>`;
  },
  // A line about what comes next: the next unlock ("Doubles at Lv 5 · 1 level to go"), else the next
  // title or coin milestone ("Crystal Voice at Lv 10 · +300").
  soonHtml(pos, level = this.level(pos)) {
    const togo = (l) => `at Lv ${l} &middot; ${l - level} level${l - level > 1 ? 's' : ''} to go`;
    const nx = this.nextUnlock(pos, level);
    if (nx) return `<span class="lvSoon">${nx.ids.map((m) => this.glyph(m, pos, '#9a86c0')).join('')}<b>${nx.ids.map((m) => this.inputName(m)).join(', ')}</b> ${togo(nx.level)}</span>`;
    let l = level + 1;
    while (!this.levelReward(pos, l)) l++;
    const w = this.levelReward(pos, l);
    return `<span class="lvSoon">${this.coinHtml(w.coins)}<b>${w.title ? w.why : 'Coins'}</b> ${togo(l)}</span>`;
  },
  coinHtml(n, cls = '') { return `<i class="lvCoin ${cls}"><img src="${IS_WALLET.coin}" alt="">+${n}</i>`; },
  // The level track: every level a dot on a road (done, the one she is on, to come), each title's badge
  // and name under the level it starts at, each unlock's pictures and each reward's coins over its level.
  // It shows every title and unlock, then the endless levels up to a few past hers and the next coin
  // milestone, and an ∞ at the end. pts: the points shown (a run's end shows the new total).
  trackHtml(pos, pts = this.pts(pos)) {
    const now = this.levelOf(pts, pos);
    const P = IS_RANKS[pos];
    const E = IS_LEVEL_COINS;
    const ahead = Math.max(this.titledLevels(), now) + E.ahead;
    const last = Math.ceil(ahead / E.every) * E.every;   // up to a milestone
    const nodes = [];
    for (let l = 1; l <= last; l++) {
      const title = P.ladder.findIndex((e) => e.level === l);
      const adds = l === 1 ? [] : this.newAt(pos, l);
      const w = l === 1 ? null : this.levelReward(pos, l);
      const cls = l < now ? 'done' : l === now ? 'now' : 'soon';
      const endless = l > this.titledLevels();
      nodes.push(`<span class="trkNode ${cls}${adds.length ? ' unlock' : ''}${title >= 0 ? ' titled' : ''}${endless ? ' endless' : ''}${w ? ' paid' : ''}">
        <span class="trkAdds">${adds.map((m) => this.glyph(m, pos, l <= now ? null : '#9a86c0')).join('')}${w ? this.coinHtml(w.coins, l <= now ? 'got' : '') : ''}</span>
        <i class="trkDot">${title >= 0 ? this.badge(title + 1, pos, 'trkBadge') : l}</i>
        <span class="trkTitle">${title >= 0 ? P.ladder[title].title : l === this.titledLevels() + 1 ? 'Endless levels' : ''}</span></span>`);
    }
    nodes.push('<span class="trkNode soon trkMore"><span class="trkAdds"></span><i class="trkDot">&infin;</i><span class="trkTitle">and on</span></span>');
    const fill = this.trackFill(pts, pos, last);
    return `<div class="trkWrap"><button class="trkArrow l" aria-label="Back">&#10094;</button><div class="trkScroll"><div class="trk" data-last="${last}" style="--c:${P.color};--f:${fill.toFixed(3)}">${nodes.join('')}</div></div><button class="trkArrow r" aria-label="On">&#10095;</button></div>`;
  },
  // Its road's fill for `pts` (the share of the way from Lv 1 to the ∞ dot).
  trackFill(pts, pos, last) { return Math.min(1, (this.levelOf(pts, pos) - 1 + this.levelProgress(pts, pos)) / last); },
  // The shown track (wider than the popup): centred on her level; it scrolls with a finger, the mouse
  // wheel, a mouse drag and the arrow buttons at its ends (shown while there is more that way).
  centerTrack(smooth = false) {
    requestAnimationFrame(() => {
      const box = document.querySelector('#popBox .trkScroll');
      const now = box?.querySelector('.trkNode.now');
      if (!now) return;
      box.scrollTo({ left: now.offsetLeft + now.offsetWidth / 2 - box.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' });
      this.bindTrack(box);
    });
  },
  bindTrack(box) {
    const wrap = box.parentElement;
    const arrows = () => {
      wrap.classList.toggle('atStart', box.scrollLeft < 4);
      wrap.classList.toggle('atEnd', box.scrollLeft > box.scrollWidth - box.clientWidth - 4);
    };
    if (box.dataset.bound) { setTimeout(arrows, 500); return; }
    box.dataset.bound = '1';
    box.addEventListener('scroll', arrows, { passive: true });
    box.addEventListener('wheel', (e) => {   // a vertical wheel scrolls it sideways
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      box.scrollLeft += e.deltaY;
    }, { passive: false });
    let drag = null;   // a mouse drags it (a finger scrolls it natively)
    box.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') drag = { x: e.clientX, left: box.scrollLeft }; });
    box.addEventListener('pointermove', (e) => { if (drag && e.buttons) box.scrollLeft = drag.left - (e.clientX - drag.x); });
    for (const k of ['pointerup', 'pointerleave']) box.addEventListener(k, () => { drag = null; });
    const step = (k) => () => { TlAudio.sfxTap(); box.scrollBy({ left: k * box.clientWidth * 0.7, behavior: 'smooth' }); };
    wrap.querySelector('.trkArrow.l').onclick = step(-1);
    wrap.querySelector('.trkArrow.r').onclick = step(1);
    arrows();
    setTimeout(arrows, 500);
  },
  // The new inputs waiting for the next run: "NEW ×2 Doubles: in your next run!".
  newHtml(pos) {
    const fresh = this.pending(pos);
    return `<span class="lvSoon new">${fresh.map((m) => this.glyph(m, pos)).join('')}<b>New: ${fresh.map((m) => this.inputName(m)).join(', ')}!</b> In your next run</span>`;
  },
  // The bubble over the stage while a new input's first one waits (IS_NEW_INPUT): its picture, name and what
  // to do; 'nice' once done; null hides it. say: the line (Vocal and Rap: IS_NEW_INPUT.say).
  introBubble(pos, id, stage, say = IS_NEW_INPUT.say[id]) {
    const el = $('introBubble');
    clearTimeout(this.bubbleT);
    if (!stage) { el.classList.remove('on'); return; }
    el.innerHTML = `${this.glyph(id, pos)}<b>${stage === 'nice' ? 'Nice!' : `NEW: ${this.inputName(id)}!`}</b><small>${stage === 'nice' ? `${this.inputName(id)} learned` : say}</small>`;
    el.classList.toggle('nice', stage === 'nice');
    el.classList.add('on');
    tlReplay(el, 'pop');
    if (stage === 'nice') this.bubbleT = setTimeout(() => el.classList.remove('on'), IS_NEW_INPUT.niceSec * 1000);
  },
  // The track's popup (a room card's tap): the road, the next unlock (or the new one waiting), and the
  // run toward the next level. btns: { play, back }.
  track(pos, btns) {
    const l = this.level(pos);
    const teach = this.pending(pos).length > 0;
    TlUI.popup(`<div class="title trkHead">${this.badge(this.rank(pos), pos)}${IS_POS_NAMES[pos]} &middot; ${this.title(pos)} <small class="trkLv">Lv ${l}</small></div>
      ${this.trackHtml(pos)}
      <span class="rkLine lvLine">${this.levelBar(this.pts(pos), pos)}</span>
      ${teach ? this.newHtml(pos) : this.soonHtml(pos)}
      <div class="popBtns"><button class="btn violet" id="trkBack">Back</button>
        <button class="btn" id="trkPlay">Train for Lv ${l + 1} &#9654;</button></div>`, {
      trkBack: () => { TlUI.closePopup(); btns.back?.(); },
      trkPlay: () => { TlUI.closePopup(); btns.play(); },
    });
    this.centerTrack();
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

  // ---- a room run's end (every position's): stars, the points, the level track with its road filling;
  // a new level says so, a new rank pops its badge and title, a new input is marked NEW (it comes in the
  // next run). The next run is "Train for Lv n", not "again".
  // r: { pos, hits, total, pts, coins, stars }; btns: { again, back }. Returns the change (add's).
  runEnd(r, btns) {
    const got = this.add(r.pts, r.pos);
    const runCoins = Math.round((IS_ECON.run * r.hits) / Math.max(1, r.total));   // the run's own pay (IS_ECON)
    if (runCoins) IsSave.addCoins(runCoins);
    got.runCoins = runCoins;
    const up = got.rankAfter > got.rankBefore;
    const lvUp = got.levelAfter > got.levelBefore;
    const e = this.entry(got.rankAfter, r.pos);
    const fresh = this.pending(r.pos);
    const head = up
      ? `<div class="rkUp">${this.badge(got.rankAfter, r.pos, 'big pop')}<div class="title">${e.title}!</div><small class="lvUp">Level ${got.levelAfter}</small></div>`
      : lvUp ? `<div class="title lvUpTitle">Level ${got.levelAfter}!</div>${TlUI.stars(r.stars)}`
        : `<div class="title">${IS_TRAIN.titles[r.stars]}</div>${TlUI.stars(r.stars)}`;
    const news = fresh.length
      ? `<div class="popGlyphs lvNew">${fresh.map((m) => `<span>${this.glyph(m, r.pos)}${this.inputName(m)}<small>NEW &middot; next run</small></span>`).join('')}</div>`
      : this.soonHtml(r.pos, got.levelAfter);
    const next = `Train for Lv ${got.levelAfter + 1} &#9654;`;
    const paid = got.rewards.map((w) => `<span class="lvPaid">${this.coinHtml(w.coins)}<b>${w.why}!</b></span>`).join('');
    TlUI.popup(`${head}
      <p>${r.hits} of ${r.total} on the beat &middot; <b class="lvPts">+${r.pts}</b></p>
      <div id="rkTrack">${this.trackHtml(r.pos, got.before)}</div>
      <span class="rkLine lvLine" id="rkGainBar">${this.levelBar(got.before, r.pos)}</span>
      ${paid}${news}
      ${IsRewards.practiceHtml({ coins: (r.coins || 0) + runCoins })}
      <div class="popBtns"><button class="btn violet" id="rmBack">Training</button><button class="btn violet" id="rmMap">World map &#9992;</button><button class="btn" id="rmAgain">${next}</button></div>`, {
      rmBack: () => { TlUI.closePopup(); btns.back(); },
      rmMap: () => { TlUI.closePopup(); btns.map ? btns.map() : IsMap.enter(); },
      rmAgain: () => { TlUI.closePopup(); btns.again(); },
    });
    this.centerTrack();
    // the road and the bar fill from the run's start to its end (a new level redraws them at the end)
    setTimeout(() => {
      const t = document.querySelector('#rkTrack .trk');
      if (lvUp) { $('rkTrack').innerHTML = this.trackHtml(r.pos, got.after); $('rkGainBar').innerHTML = this.levelBar(got.after, r.pos); tlReplay($('rkTrack').querySelector('.trkNode.now'), 'pop'); this.centerTrack(true); return; }
      if (t) t.style.setProperty('--f', this.trackFill(got.after, r.pos, +t.dataset.last).toFixed(3));
      const b = document.querySelector('#rkGainBar .rkBar > i');
      if (b) b.style.width = `${Math.round(this.levelProgress(got.after, r.pos) * 100)}%`;
    }, 450);
    if (got.coins) IsWallet.gain(0, got.coins);   // the coin pills count them up (shown above with why)
    if (up || lvUp) TlAudio.sfxLevel();
    [0, 1, 2].slice(0, r.stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
    return { ...got, up, lvUp, fresh };
  },

  // For __game.state().
  state() {
    return {
      on: IS_RANKED, mix: this.mixOpen(),
      ...Object.fromEntries(IS_POSITIONS.map((p) => [p, { pts: this.pts(p), level: this.level(p), rank: this.rank(p), title: this.title(p), inputs: this.inputs(p), kit: this.kit(p), pending: this.pending(p) }])),
    };
  },
};
