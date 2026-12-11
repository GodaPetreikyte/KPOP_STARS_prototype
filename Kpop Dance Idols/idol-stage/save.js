// save.js — the one owner of Idol Stage's saved progress (localStorage IS_SAVE_KEY). Every write goes
// through these methods, which persist straight away.

const IsSave = {
  d: null,

  fresh() {
    return {
      level: 1, xp: 0, coins: IS_START_COINS,
      fans: 0,               // the fan club: every fan won at every concert, added up
      learned: [], lessonStars: {},   // moves learned in Training; best stars per lesson id
      owned: [],             // closet item ids bought (IsCloset)
      looks: Object.fromEntries(TL_IDOLS.map((i) => [i.id, IsCloset.freshLook()])),   // per idol, IsCloset's look
      cities: {},            // id -> { stars, fans } best so far
      atCity: null,          // where the plane is parked (the last concert played)
      bond: Object.fromEntries(TL_IDOLS.map((i) => [i.id, 0])),   // friendship hearts from the hub's close-ups
      sound: { music: true, sfx: true },
      tips: {},              // one-time explainers seen: key -> true (the first comeback's how-to)
      teach: { ...IS_TEACH }, // concert hits per kind the hint hands still show (IsConcert.teach)
      // the first-time onboarding (onboard.js): its current step, or 'done'
      onboard: 'create',
      me: { name: '', likes: [], dislikes: [], styled: false },   // the player's girl (the rig's Mina slot)
      group: { w1: 'Star', w2: 'Glow' },                          // the group's name, two words
      logo: { font: 'bubble', color: 'sunset', charm: 'gemheart' },
      // the fan club's makes (fandom.js): its name and colour, light stick, banners; unlocks announced, made
      fandom: { w1: 'Star', w2: 'lights', color: 'pink', stick: 'heart', stickColor: 'pink', slogan: 0, bannerColor: 'lemon', seen: [], made: [] },
    };
  },

  load(reset) {
    let d = null;
    if (!reset) {
      try { d = JSON.parse(localStorage.getItem(IS_SAVE_KEY) || 'null'); } catch (e) { d = null; }
    }
    this.d = d && d.learned ? this.withDefaults(d) : this.fresh();
    this.write();
  },

  // A save from an older build: what it lacks comes from the defaults, per idol too.
  withDefaults(d) {
    const f = this.fresh();
    const out = { ...f, ...d, sound: { ...f.sound, ...d.sound }, cities: { ...d.cities } };
    // looks from before the closet ({ hair, makeup, outfit }): the outfit becomes its top, skirt and shoes
    for (const def of TL_IDOLS) out.looks[def.id] = IsCloset.upgradeLook((d.looks || {})[def.id]);
    out.owned = IsCloset.upgradeOwned(d.owned);
    // moves that no longer exist (the one-sided swipes of the first build) drop
    out.learned = [...new Set((d.learned || []).filter((m) => IS_MOVES[m]))];
    out.lessonStars = { ...d.lessonStars };
    out.bond = { ...f.bond, ...d.bond };
    out.tips = { ...d.tips };
    out.teach = { ...f.teach, ...d.teach };   // a save from before the hint hands: they show from the start
    // a save from before the fan club: it starts from each city's best show
    if (typeof d.fans !== 'number') out.fans = Object.values(out.cities).reduce((a, c) => a + (c.fans || 0), 0);
    // a save from before the onboarding that has played: it skips it, the girls keep their names
    out.onboard = d.onboard || (out.learned.length ? 'done' : 'create');
    out.me = { ...f.me, ...d.me };
    if (out.onboard === 'done' && !out.me.name) Object.assign(out.me, { name: 'Mina', styled: true });
    out.group = { ...f.group, ...d.group };
    out.logo = { ...f.logo, ...d.logo };
    out.fandom = { ...f.fandom, ...d.fandom };
    return out;
  },

  write() {
    try { localStorage.setItem(IS_SAVE_KEY, JSON.stringify(this.d)); } catch (e) { /* private mode: play unsaved */ }
  },

  setSound(key, on) { this.d.sound[key] = on; this.write(); },
  seeTip(key) { this.d.tips[key] = true; this.write(); },
  // A hit of `kind` the hint hands showed: one fewer to show. Returns how many are left.
  taught(kind) {
    this.d.teach[kind] = Math.max(0, (this.d.teach[kind] || 0) - 1);
    this.write();
    return this.d.teach[kind];
  },
  setLearned(list) { this.d.learned = list.slice(); this.write(); },
  setTest(level, coins) {
    if (level) this.d.level = level;
    if (coins != null) this.d.coins = coins;
    this.write();
  },

  // XP in; d.xp is the XP into the current level, which takes isXpForLevel(level) to finish (not written:
  // the callers write once).
  addXp(xp) {
    this.d.xp += xp;
    while (this.d.xp >= isXpForLevel(this.d.level)) {
      this.d.xp -= isXpForLevel(this.d.level);
      this.d.level++;
    }
  },

  // The level pill's text: "Lv N" and a bar of the XP into this level.
  levelHtml() {
    const pct = Math.round((this.d.xp / isXpForLevel(this.d.level)) * 100);
    return `Lv ${this.d.level}<i class="xpBar" title="${this.d.xp} / ${isXpForLevel(this.d.level)} XP"><i style="width:${pct}%"></i></i>`;
  },

  // ---- the wardrobe (Tour Loop's TlSave.owns / tryBuy / setLook)
  owns(item) { return !item.price || this.d.owned.includes(item.id); },
  // 'owned' (nothing to pay), 'bought' (paid now) or 'poor' (not enough coins).
  tryBuy(item) {
    if (this.owns(item)) return 'owned';
    if (this.d.coins < item.price) return 'poor';
    this.d.coins -= item.price;
    this.d.owned.push(item.id);
    this.write();
    return 'bought';
  },
  // A category's piece (null: her own). Accessories: the piece goes on its spot, or comes off if worn;
  // null takes every accessory off.
  setLook(idolId, cat, itemId) {
    const look = this.d.looks[idolId];
    if (cat !== 'acc') look[cat] = itemId;
    else if (!itemId) look.acc = [];
    else if (look.acc.includes(itemId)) look.acc = look.acc.filter((x) => x !== itemId);
    else {
      const spot = IsCloset.byId[itemId].spot;
      look.acc = look.acc.filter((x) => IsCloset.byId[x]?.spot !== spot).concat(itemId);
    }
    this.write();
  },

  // Eyes: one of the rig's eye skins (an idol id); her own when unset.
  setEyes(idolId, eyes) { this.d.looks[idolId].eyes = eyes; this.write(); },
  // Closet pieces given (the onboarding's first look): owned from now on.
  own(ids) {
    for (const id of ids) if (!this.d.owned.includes(id)) this.d.owned.push(id);
    this.write();
  },

  // ---- the onboarding (onboard.js)
  setOnboard(step) { this.d.onboard = step; this.write(); },
  setMe(patch) { Object.assign(this.d.me, patch); this.write(); },
  setGroup(patch) { Object.assign(this.d.group, patch); this.write(); },
  setLogo(patch) { Object.assign(this.d.logo, patch); this.write(); },
  setFandom(patch) { Object.assign(this.d.fandom, patch); this.write(); },

  // A friendship heart (or n) for idol id, from the hub's close-up.
  addBond(id, n) { this.d.bond[id] = (this.d.bond[id] || 0) + n; this.write(); },

  // The plane landed in a city (the map): it is parked there from now on.
  flyTo(cityId) { this.d.atCity = cityId; this.write(); },

  // A move traced in Training (all three body parts): it is in concerts from now on.
  learnMove(id) {
    if (this.d.learned.includes(id)) return;
    this.d.learned.push(id);
    this.write();
  },

  // A lesson's end: its best stars, and XP for the stars that are new. Returns what was given.
  finishLesson(lessonId, stars) {
    const before = this.d.lessonStars[lessonId] || 0;
    const newStars = Math.max(0, stars - before);
    const xp = newStars * IS_TRAIN.xpPerNewStar;
    const levelBefore = this.d.level;
    this.d.lessonStars[lessonId] = Math.max(before, stars);
    this.addXp(xp);
    this.write();
    return { newStars, xp, levelBefore, levelAfter: this.d.level };
  },

  // After a concert: rewards, the fan club, the city's best, where the plane is. Returns what was given:
  // XP from the fans plus `starXp` for stars above the city's best (paid once), coins from the fans.
  completeConcert(cityId, stars, fans) {
    const best = this.d.cities[cityId] || { stars: 0, fans: 0 };
    const newStars = Math.max(0, stars - best.stars);
    const starXp = newStars * IS_REWARD.xpPerNewStar;
    const xp = Math.round(fans / IS_REWARD.xpPerFans) + starXp;
    const coins = Math.floor(fans / 100) * IS_REWARD.coinsPerHundredFans;
    const levelBefore = this.d.level;
    this.addXp(xp);
    this.d.coins += coins;
    this.d.fans += fans;
    this.d.cities[cityId] = { stars: Math.max(best.stars, stars), fans: Math.max(best.fans, fans) };
    this.d.atCity = cityId;
    this.write();
    return { xp, starXp, newStars, coins, fanClub: this.d.fans, levelBefore, levelAfter: this.d.level };
  },
};
