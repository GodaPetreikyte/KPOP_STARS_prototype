// shared/save.js — the one save. Key and shape; migrate by version, never add a second key.
// Load = saveDefaults() deep-merged with what is stored, so new fields appear in old saves.
const SAVE_KEY = 'starlight.save';
const SAVE_VERSION = 3;

function saveDefaults() {
  const looks = {};
  for (const g of GAME_DATA.girls) {
    looks[g.id] = {};
    for (const slot of GAME_DATA.slots) looks[g.id][slot] = { item: g.start[slot], tint: null };
  }
  return {
    version: SAVE_VERSION,
    sparkles: 0,
    girls: { singer: { stars: 0 }, dancer: { stars: 0 }, rapper: { stars: 0 } },   // hub training practice stars
    ownedClothes: GAME_DATA.clothes.filter(c => c.source === 'start').map(c => c.id),
    currentLooks: looks,   // girl -> slot -> { item, tint }
    savedLooks:   { singer: [], dancer: [], rapper: [] },
    fansWon: 0,            // Gloom fans won back, all shows together
    photocards: [],        // { gig, girl, at, look, anim, t }
    city: 'city_harbor',
    gigsDone: [],          // gigs passed (rank C or better)
    gigFans: {},           // gig id -> most fans won there in one show (fills its area's fan bar)
    citiesDone: [],        // areas healed (every gig passed)
    trophies: [],          // one per healed area
    bestRanks: {},         // gig id -> best rank letter
    decor: {
      owned: GAME_DATA.decor.filter(d => d.source === 'start').map(d => d.id),
      room: 'room_lilac',
      slots: {},           // decorSlots id -> sticker id
    },
    boxesOpened: 0,
    ownedPacks: [],
    settings: { music: 0.8, sound: 1, voice: true, debug: false, tuning: {} },   // tuning: debug panel overrides of GAME_DATA
  };
}

function saveDeepMerge(base, stored) {
  if (stored === null || typeof stored !== 'object' || Array.isArray(stored)) return stored === undefined ? base : stored;
  if (base === null || typeof base !== 'object' || Array.isArray(base)) return stored;
  const out = { ...base };
  for (const k of Object.keys(stored)) out[k] = saveDeepMerge(base[k], stored[k]);
  return out;
}

// Migration steps: index = version they upgrade from.
const SAVE_MIGRATIONS = {
  // v1 (spec draft) stored looks as slot -> { item, tint } with placeholder item ids; reset looks to the trio's own.
  1: s => { delete s.currentLooks; s.savedLooks = { singer: [], dancer: [], rapper: [] }; s.ownedClothes = undefined; return s; },
  // v2 had fan types: they become one count. Its training stars (girls.*.stars) carry over to hub training.
  2: s => {
    s.fansWon = Object.values(s.fans || {}).reduce((a, b) => a + b, 0);
    delete s.fans;
    if (s.ownedPacks && s.ownedPacks.includes('dorm_decor_1')) s.decor = { owned: ['room_lilac', 'st_poster', 'st_plant', 'room_sunset'], room: 'room_sunset', slots: {} };
    return s;
  },
};

const Save = {
  data: null,

  load() {
    let stored = null;
    try { stored = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { stored = null; }
    // Firefox gives each file:// page its own storage: Nav carries the save in the hash.
    const fromHash = Save.readHash();
    if (fromHash) stored = fromHash;
    if (stored && stored.version < SAVE_VERSION) {
      for (let v = stored.version; v < SAVE_VERSION; v++) if (SAVE_MIGRATIONS[v]) stored = SAVE_MIGRATIONS[v](stored);
      stored.version = SAVE_VERSION;
      for (const k of Object.keys(stored)) if (stored[k] === undefined) delete stored[k];
    }
    Save.data = saveDeepMerge(saveDefaults(), stored || {});
    Save.applyUrlSwitches();
    if (fromHash) Save.write();
    return Save.data;
  },

  readHash() {
    const m = location.hash.match(/save=([^&]*)/);
    if (!m) return null;
    let s = null;
    try { s = JSON.parse(decodeURIComponent(m[1])); } catch (e) { s = null; }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* file:// in some browsers */ }
    return s;
  },

  // URL switches for testing, read once at boot and never used in normal play.
  applyUrlSwitches() {
    const p = new URLSearchParams(location.search);
    if (p.has('sparkles')) Save.data.sparkles = Number(p.get('sparkles')) || 0;
    if (p.has('allclothes')) Save.data.ownedClothes = GAME_DATA.clothes.map(c => c.id);
    if (p.has('alldecor')) Save.data.decor.owned = GAME_DATA.decor.map(d => d.id);
    if (p.has('trainlv')) {
      const lv = Math.max(0, Math.min(5, Number(p.get('trainlv')) || 0)), th = GAME_DATA.economy.trainLevels;
      for (const g of GAME_DATA.girls) Save.data.girls[g.id].stars = lv ? th[lv - 1] : 0;
    }
  },

  write() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(Save.data)); } catch (e) { /* private mode: keep playing */ }
  },

  reset() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    Save.data = saveDefaults();
  },

  // ---- mutators (the only writers of Save.data) ----
  addSparkles(n) { Save.data.sparkles = Math.max(0, Save.data.sparkles + n); Save.write(); },
  addFansWon(n) { Save.data.fansWon += n; Save.write(); },
  // Practice stars from a hub mini-game. Returns the training level before and after.
  addTrainStars(girlId, n) {
    const before = Progress.trainLevel(girlId);
    Save.data.girls[girlId].stars += n;
    Save.write();
    return { before, after: Progress.trainLevel(girlId) };
  },
  giveClothes(ids) {
    const fresh = ids.filter(id => !Save.data.ownedClothes.includes(id));
    Save.data.ownedClothes.push(...fresh);
    Save.write();
    return fresh;
  },
  giveDecor(ids) {
    const fresh = ids.filter(id => !Save.data.decor.owned.includes(id));
    Save.data.decor.owned.push(...fresh);
    Save.write();
    return fresh;
  },
  setRoom(id) { Save.data.decor.room = id; Save.write(); },
  // Put a sticker in a slot (null empties it). A sticker sits in one slot at a time.
  setDecorSlot(slotId, stickerId) {
    const slots = Save.data.decor.slots;
    for (const k of Object.keys(slots)) if (slots[k] === stickerId) delete slots[k];
    if (stickerId) slots[slotId] = stickerId; else delete slots[slotId];
    Save.write();
  },
  wear(girlId, slot, item, tint) { Save.data.currentLooks[girlId][slot] = { item, tint: tint || null }; Save.write(); },
  setLook(girlId, look) { Save.data.currentLooks[girlId] = JSON.parse(JSON.stringify(look)); Save.write(); },
  saveLook(girlId, index) {
    const list = Save.data.savedLooks[girlId];
    list[index] = JSON.parse(JSON.stringify(Save.data.currentLooks[girlId]));
    Save.write();
  },
  // Keep the most fans won at a gig. Returns how many more fans the area's bar gains (0 if not a new best).
  setGigFans(gigId, n) {
    const old = Save.data.gigFans[gigId] || 0;
    if (n <= old) return 0;
    Save.data.gigFans[gigId] = n; Save.write(); return n - old;
  },
  // Keep the best rank for a gig. Returns true when this is a new best.
  setBestRank(key, rank) {
    const old = Save.data.bestRanks[key];
    if (old && Progress.rankIndex(old) <= Progress.rankIndex(rank)) return false;
    Save.data.bestRanks[key] = rank; Save.write(); return true;
  },
  markGigDone(gigId) { if (!Save.data.gigsDone.includes(gigId)) Save.data.gigsDone.push(gigId); Save.write(); },
  addPhotocard(card) { Save.data.photocards.push(card); Save.write(); },
  finishCity(cityId) {
    if (!Save.data.citiesDone.includes(cityId)) Save.data.citiesDone.push(cityId);
    if (!Save.data.trophies.includes(cityId)) Save.data.trophies.push(cityId);
    Save.write();
  },
  setCity(cityId) { Save.data.city = cityId; Save.write(); },
  addPack(packId) {
    if (!Save.data.ownedPacks.includes(packId)) Save.data.ownedPacks.push(packId);
    const pack = GAME_DATA.packs.find(p => p.id === packId);
    if (pack && pack.items) Save.giveClothes(pack.items);
    if (pack && pack.decor) Save.giveDecor(pack.decor);
    Save.write();
  },

  // Open a blind box: pick one gift the player does not own yet from the city's pool, and give it.
  // tier: 'pink' | 'silver' | 'gold'. rnd: 0..1 random source (tests pass a fixed one).
  // Returns { kind: 'clothes' | 'decor' | 'sparkles', id?, amount?, stars }.
  openBox(tier, cityId, rnd) {
    const r = rnd || Math.random;
    const box = GAME_DATA.boxes[tier];
    const city = Progress.city(cityId);
    const pool = Progress.boxPool(cityId);
    let pick = null;
    if (tier === 'gold' && city) {
      const set = GAME_DATA.outfitSets[city.heal.outfitSet];
      const left = set.items.filter(id => !Save.data.ownedClothes.includes(id)).map(id => ({ kind: 'clothes', id, stars: 3 }));
      if (left.length) pick = left[Math.floor(r() * left.length)];
    }
    if (!pick && pool.length) {
      const rare = pool.filter(g => g.stars >= 3), common = pool.filter(g => g.stars < 3);
      const from = (r() < box.rare && rare.length) || !common.length ? rare : common;
      pick = from[Math.floor(r() * from.length)];
    }
    Save.data.boxesOpened++;
    if (!pick) { Save.addSparkles(GAME_DATA.boxes.emptySparkles); return { kind: 'sparkles', amount: GAME_DATA.boxes.emptySparkles, stars: 1 }; }
    if (pick.kind === 'clothes') Save.giveClothes([pick.id]); else Save.giveDecor([pick.id]);
    return pick;
  },
  setSetting(key, value) { Save.data.settings[key] = value; Save.write(); },
};

// ---- derived reads, shared by every page ----
const Progress = {
  girl(id) { return GAME_DATA.girls.find(g => g.id === id); },
  item(id) { return GAME_DATA.clothes.find(c => c.id === id); },
  decor(id) { return GAME_DATA.decor.find(d => d.id === id); },
  city(id) { return GAME_DATA.cities.find(c => c.id === id); },
  song(id) { return GAME_DATA.songs.find(s => s.id === id); },
  gig(id) {
    for (const c of GAME_DATA.cities) { const g = c.gigs.find(x => x.id === id); if (g) return { gig: g, city: c }; }
    return null;
  },
  cityOwned(city) { return city.free || Save.data.ownedPacks.includes(city.pack); },
  // The next gig to play in a city, or null when all are passed.
  nextGig(city) { return city.gigs.find(g => !Save.data.gigsDone.includes(g.id)) || null; },
  cityGigsDone(city) { return city.gigs.every(g => Save.data.gigsDone.includes(g.id)); },
  // Songs learned so far: every song of a passed gig.
  learnedSongs() {
    const ids = [];
    for (const c of GAME_DATA.cities) for (const g of c.gigs) if (Save.data.gigsDone.includes(g.id) && !ids.includes(g.song)) ids.push(g.song);
    return ids;
  },

  // Style power of a clothing item, 1..3: set in data, else by source.
  itemStars(item) {
    if (item.stars) return item.stars;
    const src = item.source.split(':')[0];
    return { start: 1, boutique: 2, box: 2, set: 3, pack: 3 }[src] || 1;
  },
  // Style ★ for a theme (SuperStar-style): each worn item scores stars × 2 if it has a theme tag, else × 1.
  // vibe: tag list; looks: girl -> look (default: what they wear now).
  // Returns { points, stars 0..5, mult, matches: girl -> matching items, concept: girl ids with the Concept badge, next }.
  style(vibe, looks) {
    const eco = GAME_DATA.economy;
    let points = 0;
    const matches = {}, concept = [];
    for (const g of GAME_DATA.girls) {
      const look = (looks && looks[g.id]) || Save.data.currentLooks[g.id];
      matches[g.id] = 0;
      for (const slot of GAME_DATA.slots) {
        const it = look[slot] && Progress.item(look[slot].item);
        if (!it) continue;
        const hit = it.tags.some(t => vibe.includes(t));
        points += Progress.itemStars(it) * (hit ? 2 : 1);
        if (hit) matches[g.id]++;
      }
      if (matches[g.id] >= eco.conceptItems) concept.push(g.id);
    }
    const stars = eco.styleStarAt.filter(p => points >= p).length;
    const next = eco.styleStarAt[stars] || null;
    return { points, stars, mult: 1 + stars * eco.styleBonusPerStar, matches, concept, next };
  },

  // Blind-box gifts the player does not own yet for a city: its box clothes, box decor and the pieces of its
  // outfit set (rare; the Gold box for healing the area gives one for sure).
  boxPool(cityId) {
    const src = 'box:' + cityId, city = Progress.city(cityId);
    const set = city ? GAME_DATA.outfitSets[city.heal.outfitSet].items : [];
    const clothes = GAME_DATA.clothes.filter(c => (c.source === src || set.includes(c.id)) && !Save.data.ownedClothes.includes(c.id))
      .map(c => ({ kind: 'clothes', id: c.id, stars: Progress.itemStars(c) }));
    const decor = GAME_DATA.decor.filter(d => d.source === src && !Save.data.decor.owned.includes(d.id))
      .map(d => ({ kind: 'decor', id: d.id, stars: d.stars }));
    return clothes.concat(decor);
  },

  // Training level 0..5 from practice stars (economy.trainLevels).
  trainLevel(girlId) {
    const stars = Save.data.girls[girlId].stars;
    return GAME_DATA.economy.trainLevels.filter(t => stars >= t).length;
  },
  // Stars needed for the next level, or null at the top: { have, from, to }.
  trainProgress(girlId) {
    const th = GAME_DATA.economy.trainLevels, lv = Progress.trainLevel(girlId), stars = Save.data.girls[girlId].stars;
    return lv >= th.length ? null : { have: stars, from: lv ? th[lv - 1] : 0, to: th[lv] };
  },

  // An area's fan bar: fans won (best per gig) out of everyone at its gigs.
  areaFans(city) {
    const goal = city.gigs.reduce((n, g) => n + g.crowd, 0);
    const won = city.gigs.reduce((n, g) => n + Math.min(g.crowd, Save.data.gigFans[g.id] || 0), 0);
    return { won, goal, share: goal ? won / goal : 0 };
  },
  // The area a city opens after (null for the first).
  prevCity(city) { const i = GAME_DATA.cities.indexOf(city); return i > 0 ? GAME_DATA.cities[i - 1] : null; },

  // Difficulty 1..5: later gigs in an area and later areas are harder.
  gigLevel(gig) {
    for (let ci = 0; ci < GAME_DATA.cities.length; ci++) {
      const gi = GAME_DATA.cities[ci].gigs.indexOf(gig);
      if (gi >= 0) return Math.min(5, 1 + Math.floor(gi / 2) + ci);
    }
    return 1;
  },
  rankFor(ratio) { return GAME_DATA.economy.ranks.find(r => ratio >= r.min); },
  rankIndex(id) { return GAME_DATA.economy.ranks.findIndex(r => r.id === id); },
  totalFans() { return Save.data.fansWon; },
};
