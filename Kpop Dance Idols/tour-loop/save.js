// save.js — the one owner of saved progress (localStorage, TL_SAVE_KEY). Every write goes through
// TlSave's methods, which persist straight away. Mirrors the Unity save records: PlayerProgress (level, xp,
// coins), TourProgress (cities cleared, each city's theme), ConcertPrep (per-idol styled flags, the
// routine), TrainingProgress (learned moves, best stars, seen lessons), WardrobeOwnership and IdolLook.

const TlSave = {
  d: null,

  fresh() {
    return {
      level: 1, xp: 0, coins: TL_START_COINS,
      tour: { index: 0, done: 0, themes: [] },
      prep: { styled: Object.fromEntries(TL_IDOLS.map((i) => [i.id, { hair: false, makeup: false, outfit: false }])), routine: [] },
      learned: [], lessonStars: {}, seenLessons: [],
      owned: [],
      looks: Object.fromEntries(TL_IDOLS.map((i) => [i.id, { hair: null, makeup: null, outfit: null }])),
      sound: { music: true, sfx: true },   // the Hub's sound settings (false = muted)
    };
  },

  load(reset) {
    let d = null;
    if (!reset) {
      try { d = JSON.parse(localStorage.getItem(TL_SAVE_KEY) || 'null'); } catch (e) { d = null; }
    }
    this.d = d && d.prep ? this.withDefaults(d) : this.fresh();
    if (!this.d.tour.themes.length) this.d.tour.themes = TlRules.pickThemes(null);
    this.write();
  },

  // A save from an older build: every field it lacks (a new category, a new list) comes from the
  // defaults, per idol too, so nothing reads undefined; what it has is kept.
  withDefaults(d) {
    const f = this.fresh();
    const out = { ...f, ...d, tour: { ...f.tour, ...d.tour }, prep: { ...f.prep, ...d.prep }, sound: { ...f.sound, ...d.sound } };
    for (const def of TL_IDOLS) {
      out.prep.styled[def.id] = { ...f.prep.styled[def.id], ...(d.prep.styled || {})[def.id] };
      out.looks[def.id] = { ...f.looks[def.id], ...(d.looks || {})[def.id] };
    }
    return out;
  },

  write() {
    try { localStorage.setItem(TL_SAVE_KEY, JSON.stringify(this.d)); } catch (e) { /* private mode: play unsaved */ }
  },

  // --- player progress
  addXp(n) {
    const total = this.d.xp + n;
    const gained = Math.floor(total / TL_PROGRESS.xpPerLevel);
    this.d.level += gained;
    this.d.xp = total % TL_PROGRESS.xpPerLevel;
    this.write();
    return gained;
  },
  addCoins(n) { this.d.coins += n; this.write(); },
  setTest(level, coins) {
    if (level) this.d.level = level;
    if (coins != null) this.d.coins = coins;
    this.write();
  },

  // --- shop (Unity WardrobeShop.TryBuy): 'owned' | 'bought' | 'poor'
  tryBuy(item) {
    if (item.price === 0 || this.d.owned.includes(item.id)) return 'owned';
    if (this.d.coins < item.price) return 'poor';
    this.d.coins -= item.price;
    this.d.owned.push(item.id);
    this.write();
    return 'bought';
  },
  owns(item) { return item.price === 0 || this.d.owned.includes(item.id); },

  // --- looks and prep
  setLook(idolId, cat, itemId) {
    this.d.looks[idolId][cat] = itemId;
    this.d.prep.styled[idolId][cat] = true;
    this.write();
  },
  setRoutine(list) { this.d.prep.routine = list.slice(); this.write(); },

  // --- settings: key 'music' | 'sfx'
  setSound(key, on) { this.d.sound[key] = on; this.write(); },

  // --- training
  finishLesson(lesson, stars) {
    const best = this.d.lessonStars[lesson.id] || 0;
    for (const m of lesson.moves) if (!this.d.learned.includes(m)) this.d.learned.push(m);
    this.d.lessonStars[lesson.id] = Math.max(best, stars);
    this.write();
    return Math.max(0, stars - best);   // new stars
  },
  seeLesson(id) {
    if (!this.d.seenLessons.includes(id)) { this.d.seenLessons.push(id); this.write(); }
  },

  // --- after a concert (Unity ConcertCompletion: rewards, advance, prep reset)
  completeConcert(stars, fans) {
    const xp = stars * TL_PROGRESS.xpPerConcertStar;
    const coins = Math.floor(fans / 100) * TL_PROGRESS.coinsPerHundredFans;
    const levelBefore = this.d.level;
    this.d.coins += coins;
    const gained = this.addXp(xp);
    const t = this.d.tour;
    let newTour = false;
    if (t.done + 1 < TL_TOUR_CITIES) {
      t.done += 1;
    } else {
      newTour = true;
      t.index = ((t.index || 0) + 1) % TL_TOURS.length;
      t.done = 0;
      t.themes = TlRules.pickThemes(t.themes[t.themes.length - 1]);
    }
    for (const id of Object.keys(this.d.prep.styled)) this.d.prep.styled[id] = { hair: false, makeup: false, outfit: false };
    this.d.prep.routine = [];
    this.write();
    return { xp, coins, gained, levelBefore, levelAfter: this.d.level, newTour };
  },
};
