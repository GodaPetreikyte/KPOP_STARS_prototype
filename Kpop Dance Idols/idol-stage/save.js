// save.js — the one owner of Idol Stage's saved progress (localStorage IS_SAVE_KEY). Every write goes
// through these methods, which persist straight away.

const IsSave = {
  d: null,

  fresh() {
    return {
      level: 1, xp: 0, coins: IS_START_COINS,
      fans: 0,               // the fan club: every fan won at every concert, added up
      learned: [], lessonStars: {},   // moves learned in Training; best stars per lesson id
      moveStars: {},         // move id -> best stars of its on-the-beat runs (Training, Studio)
      ranks: {},             // position -> rank points from its Training room (ranks.js)
      taughtInputs: [],      // 'position:input' unlocks whose lesson is done (ranks.js IsRank.kit: only these are played)
      posStars: {},          // city id -> { position ('vocal', 'dance', 'rap', 'mix') -> best stars }
      medals: {},            // 'song:<id>' / 'lesson:<id>' -> best PERFECT medal, 1 bronze .. 3 gold (IS_MEDAL)
      songParts: {},         // song id -> { part id -> best stars } in Melody Keys (one star: learned)
      owned: [],             // closet item ids bought (IsCloset)
      setsDone: [],          // collections completed (IS_COLLECTIONS ids; their rewards given)
      iap: [],               // shop products bought with real money (shop.js; coin packs too, once per buy)
      looks: Object.fromEntries(TL_IDOLS.map((i) => [i.id, IsCloset.freshLook()])),   // per idol, IsCloset's look
      cities: {},            // id -> { stars, fans } best so far
      assets: [],            // what the tour gave for My Show (isAssetIds: 'song:mirror', 'stage:tokyo', ...)
      shows: [],             // My Show's saved shows (IS_MYSHOW.shows at most): { songs: [song ids], stage, effects: [ids], mode, lyrics } (older ones: effect)
      atCity: null,          // where the plane is parked (the last concert played)
      bond: Object.fromEntries(TL_IDOLS.map((i) => [i.id, 0])),   // friendship hearts from the hub's close-ups
      sound: { music: true, sfx: true },
      tips: {},              // one-time explainers seen: key -> true (the first comeback's how-to)
      teach: { ...IS_TEACH }, // concert hits per kind the hint hands still show (IsConcert.teach)
      // the first-time onboarding (onboard.js): its current step, or 'done'
      onboard: 'create',
      me: { name: '', likes: [], dislikes: [], styled: false, role: null },   // the player's girl (the rig's Mina slot); role: her audition's part
      group: { w1: 'Star', w2: 'Glow' },                          // the group's name, two words
      logo: { font: 'bubble', color: 'sunset', charm: 'gemheart' },
      // the fan club's makes (fandom.js): its name and colour, light stick, posters ({ paper, words, st:
      // [{ id, x, y, r, z }] }), T-shirt; unlocks announced, made
      fandom: { w1: 'Star', w2: 'lights', color: 'pink', stick: 'heart', stickColor: 'pink', posters: [], teeColor: 'pink', teePrint: 'heart', teeStyle: 'plain', seen: [], made: [] },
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
    out.setsDone = [...(d.setsDone || [])];
    out.iap = [...(d.iap || [])];
    // moves that no longer exist (the one-sided swipes of the first build) drop
    out.learned = [...new Set((d.learned || []).filter((m) => IS_MOVES[m]))];
    out.lessonStars = { ...d.lessonStars };
    out.moveStars = { ...d.moveStars };
    out.ranks = { ...d.ranks };
    out.taughtInputs = [...(d.taughtInputs || [])];
    out.posStars = Object.fromEntries(Object.entries(d.posStars || {}).map(([k, v]) => [k, { ...v }]));
    out.medals = { ...d.medals };
    // a song is one part now: a save from the part-by-part build keeps its best part's stars as the song's
    out.songParts = Object.fromEntries(Object.entries(d.songParts || {}).map(([k, v]) => {
      const ids = new Set((IS_SONG_PARTS[k] || []).map((p) => p.id));
      const stale = Object.keys(v).filter((id) => !ids.has(id));
      if (!stale.length) return [k, { ...v }];
      const key = (IS_SONG_PARTS[k] || []).find((p) => p.key);
      return [k, key ? { [key.id]: Math.max(0, ...Object.values(v)) } : {}];
    }));
    // a save from before song learning: a played city's song has its key part (the concert played it)
    if (!d.songParts) {
      for (const id of Object.keys(out.cities)) {
        const city = IS_CITIES.find((c) => c.id === id);
        const key = city && IS_SONG_PARTS[city.song]?.find((p) => p.key);
        if (key) out.songParts[city.song] = { ...out.songParts[city.song], [key.id]: 1 };
      }
    }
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
    // a save from the fan banners and the deluxe stick: the banner becomes the first poster (its colour
    // the paper, its slogan the words); the deluxe stick's shapes and glow are the stick's now
    const fd = out.fandom;
    const swap = (ids) => [...new Set((ids || []).map((id) => (id === 'banner' ? 'poster' : id)).filter((id) => id !== 'deluxe'))];
    if (!d.fandom?.posters && (d.fandom?.made || []).includes('banner')) fd.posters = [{ paper: fd.bannerColor || 'lemon', words: fd.slogan ?? 0, st: [] }];
    fd.made = swap(fd.made);
    fd.seen = swap(fd.seen);
    delete fd.slogan;
    delete fd.bannerColor;
    fd.posters = (fd.posters || []).map((p) => ({ ...p, st: (p.st || []).map((s) => ({ ...s })) }));
    // the tour's assets: whatever each city's best stars grant, added to what the save has (a save from
    // before them gets them silently; idempotent)
    // (the positions: what each part's stars there grant, isRoleAssetIds)
    out.assets = [...new Set([...(d.assets || []), ...Object.entries(out.cities).flatMap(([id, c]) => {
      const city = IS_CITIES.find((x) => x.id === id);
      return !city ? [] : IS_RANKED ? isRoleAssetIds(city, out.posStars?.[id]) : isAssetIds(city, c.stars || 0);
    })])];
    out.shows = (d.shows || []).map((s) => ({ ...s, songs: [...(s.songs || [])] }));
    return out;
  },

  write() {
    try { localStorage.setItem(IS_SAVE_KEY, JSON.stringify(this.d)); } catch (e) { /* private mode: play unsaved */ }
  },

  setSound(key, on) { this.d.sound[key] = on; this.write(); },
  addCoins(n) { this.d.coins += n; this.write(); },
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
  // 'owned' (nothing to pay), 'bought' (paid now), 'locked' (its collection's city not played yet) or
  // 'poor' (not enough coins).
  tryBuy(item) {
    if (this.owns(item)) return 'owned';
    if (item.iap) return 'shop';   // a star pack's piece: only the shop sells it
    if (!IsCloset.isOpen(item)) return 'locked';
    if (this.d.coins < item.price) return 'poor';
    this.d.coins -= item.price;
    this.d.owned.push(item.id);
    this.write();
    return 'bought';
  },
  // A category's piece (null: her own). Accessories: the piece goes on its spot, or comes off if worn;
  // null takes every accessory off.
  // An accessory: itemId null takes off the one on `spot` (every one, without a spot).
  setLook(idolId, cat, itemId, spot = null) {
    const look = this.d.looks[idolId];
    if (cat !== 'acc') look[cat] = itemId;
    else if (!itemId) look.acc = spot ? look.acc.filter((x) => IsCloset.byId[x]?.spot !== spot) : [];
    else if (look.acc.includes(itemId)) look.acc = look.acc.filter((x) => x !== itemId);
    else {
      const spot = IsCloset.byId[itemId].spot;
      look.acc = look.acc.filter((x) => IsCloset.byId[x]?.spot !== spot).concat(itemId);
    }
    this.write();
  },

  // A shop product bought (shop.js): coins added; closet pieces owned; My Show assets given; a city's
  // purchase is the record itself (IsShop.cityOwned).
  buyIap(p) {
    this.d.iap.push(p.id);
    if (p.coins) this.d.coins += p.coins;
    for (const id of p.ids || []) {
      if (IsCloset.byId[id]) { if (!this.d.owned.includes(id)) this.d.owned.push(id); } else if (!this.d.assets.includes(id)) this.d.assets.push(id);
    }
    this.write();
  },

  // A collection completed: marked, and its rewards (asset ids) given.
  setDone(id, ids) {
    this.d.setsDone.push(id);
    this.d.assets.push(...ids);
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

  // ---- song parts (keys.js) and move stars (Training)
  partStars(songId, partId) { return this.d.songParts[songId]?.[partId] || 0; },
  // The song's key part learned: its concert can be played.
  songOpen(songId) {
    if (IS_RANKED) return true;   // the ranks prototype: no song to learn (ranks.js)
    const key = IS_SONG_PARTS[songId]?.find((p) => p.key);
    return !key || this.partStars(songId, key.id) > 0;
  },
  // A Melody Keys game's end: the part's best stars, XP and coins for the new ones, the PERFECT medal
  // (0 none .. 3 gold). Returns what was given.
  finishPart(songId, partId, stars, medal = 0) {
    const before = this.partStars(songId, partId);
    const newStars = Math.max(0, stars - before);
    const xp = newStars * IS_KEYS.xpPerNewStar;
    const coins = newStars * IS_KEYS.coinsPerNewStar;
    const levelBefore = this.d.level;
    this.d.songParts[songId] = { ...this.d.songParts[songId], [partId]: Math.max(before, stars) };
    this.addXp(xp);
    this.d.coins += coins;
    const medalBefore = this.setMedal(`song:${songId}`, medal);
    this.write();
    return { newStars, xp, coins, before, medal, medalBefore, levelBefore, levelAfter: this.d.level };
  },
  medalOf(key) { return this.d.medals[key] || 0; },
  // Keeps the best medal for `key`. Returns the one before.
  setMedal(key, medal) {
    const before = this.medalOf(key);
    if (medal > before) this.d.medals[key] = medal;
    return before;
  },
  // Debug: every song's parts at `stars` (0 forgets them).
  setAllParts(stars) {
    this.d.songParts = stars ? Object.fromEntries(Object.entries(IS_SONG_PARTS).map(([s, parts]) => [s, Object.fromEntries(parts.map((p) => [p.id, stars]))])) : {};
    this.write();
  },
  // A concert in a position (ranks.js): its best stars there. Returns whether it is the first time the
  // position has played the city.
  setPosStars(cityId, pos, stars) {
    const c = (this.d.posStars[cityId] ||= {});
    const first = !c[pos];
    c[pos] = Math.max(c[pos] || 0, stars);
    this.write();
    return first;
  },
  posStarsOf(cityId, pos) { return this.d.posStars[cityId]?.[pos] || 0; },
  // Mix cleared in the city: the All-Rounder (its rainbow star and finale).
  allRounder(cityId) { return this.posStarsOf(cityId, 'mix') > 0; },
  // A Training room run's rank points (ranks.js). Returns the new total.
  addRankPts(pos, n) {
    this.d.ranks[pos] = (this.d.ranks[pos] || 0) + n;
    this.write();
    return this.d.ranks[pos];
  },
  moveStarsOf(id) { return this.d.moveStars[id] || 0; },
  mastered(id) { return this.moveStarsOf(id) >= IS_MASTERY.stars; },
  // A move's on-the-beat run: its best stars, coins for the new ones. Returns { before, coins }.
  setMoveStars(id, stars) {
    const before = this.moveStarsOf(id);
    const coins = Math.max(0, stars - before) * IS_TRAIN.coinsPerMoveStar;
    this.d.moveStars[id] = Math.max(before, stars);
    this.d.coins += coins;
    this.write();
    return { before, coins };
  },

  // A lesson's end: its best stars, and XP for the stars that are new. Returns what was given.
  finishLesson(lessonId, stars, medal = 0) {
    const medalBefore = this.setMedal(`lesson:${lessonId}`, medal);
    const before = this.d.lessonStars[lessonId] || 0;
    const newStars = Math.max(0, stars - before);
    const xp = newStars * IS_TRAIN.xpPerNewStar;
    const levelBefore = this.d.level;
    this.d.lessonStars[lessonId] = Math.max(before, stars);
    this.addXp(xp);
    this.write();
    return { newStars, xp, medal, medalBefore, levelBefore, levelAfter: this.d.level };
  },

  // After a concert: rewards, the fan club, the city's best, where the plane is. Returns what was given:
  // XP from the fans plus `starXp` for stars above the city's best (paid once); coins: the show's fee and
  // its fans (IS_ECON), plus `starCoins` for `partStars`, the stars above the best in this city in the
  // part played (the city's best without a part).
  completeConcert(cityId, stars, fans, partStars = null) {
    const best = this.d.cities[cityId] || { stars: 0, fans: 0 };
    const newStars = Math.max(0, stars - best.stars);
    const starXp = newStars * IS_REWARD.xpPerNewStar;
    const xp = Math.round(fans / IS_REWARD.xpPerFans) + starXp;
    const starCoins = (partStars ?? newStars) * IS_ECON.newStar;
    const coins = IS_ECON.showFee + Math.floor(fans / 100) * IS_ECON.per100 + starCoins;
    const levelBefore = this.d.level;
    this.addXp(xp);
    this.d.coins += coins;
    this.d.fans += fans;
    this.d.cities[cityId] = { stars: Math.max(best.stars, stars), fans: Math.max(best.fans, fans) };
    this.d.atCity = cityId;
    // the city's assets for its best stars: only the missing ones are new
    const city = IS_CITIES.find((c) => c.id === cityId);
    // (the positions: each part's own reward, from the stars per part, set just before: setPosStars)
    const ids = !city ? [] : IS_RANKED ? isRoleAssetIds(city, this.d.posStars[cityId]) : isAssetIds(city, this.d.cities[cityId].stars);
    const newAssets = ids.filter((a) => !this.d.assets.includes(a));
    this.d.assets.push(...newAssets);
    this.giveOutfits(newAssets);
    this.write();
    return { xp, starXp, newStars, coins, starCoins, fanClub: this.d.fans, levelBefore, levelAfter: this.d.level, newAssets };
  },

  // ---- My Show (myshow.js)
  hasAsset(id) { return this.d.assets.includes(id); },
  // Saves a show (ids only); `replace`: the index of the saved show it takes the place of.
  saveShow(show, replace) {
    const s = { songs: show.songs.slice(), stage: show.stage, effects: (show.effects || []).slice(), mode: show.mode || 'watch', lyrics: show.lyrics !== false };   // mode: Watch or the part played (My Show)
    if (replace != null && this.d.shows[replace]) this.d.shows[replace] = s;
    else this.d.shows.push(s);
    this.write();
  },
  // Debug: every asset of every city, as if each had 3 stars (?assets=all, the debug panel).
  setAllAssets() {
    const ids = IS_CITIES.flatMap((c) => [...isAssetIds(c, 3), `outfit:${c.id}`]);
    this.giveOutfits(ids.filter((a) => !this.d.assets.includes(a)));
    this.d.assets = [...new Set([...this.d.assets, ...ids])];
    this.write();
  },
  // A Mix clear's outfit piece (isGiftItem) goes into the closet, owned, free.
  giveOutfits(ids) {
    for (const id of ids) {
      if (!id.startsWith('outfit:')) continue;
      const it = isGiftItem(IS_CITIES.find((c) => c.id === id.slice(7)));
      if (it && !this.d.owned.includes(it.id)) this.d.owned.push(it.id);
    }
  },
};
