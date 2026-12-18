// closet.js — the band's clothes: every piece the girls can wear, its themes, how a look is put on the rig,
// and how well the group fits a concert's theme.
// A look per idol (IsSave.d.looks[id]): one item id per slot (IS_CLOSET_CATS: hair, the six make-up slots,
// top, jacket, bottom, shoes) or null for her own part, and acc: [] with at most one accessory per body
// spot (IS_CLOSET_SPOTS).
// Where the pieces come from (the artists' rig, tools/make_idol_stage_rig.py):
//   hair and clothes  assets/closet-art.js (IS_CLOSET_ART): each piece's images, put on the rig's template
//                     attachments (TlIdols.retextured);
//   make-up           regions of the rig's own atlas, swapped onto the makeup/* template attachments.
// An unchanged slot keeps her own part ({id}/hair, {id}/clothes, the base face); a changed one drops her own
// parts on its slots (IS_CLOSET_DROP) first.
// Themes: each piece lists the themes it suits (TL_THEMES ids): clothes by their family (a theme's
// families, else IS_CLOSET_FAMILY_TAGS), hair by IS_CLOSET_HAIR_TAGS, make-up by the words in its name.
// Prices: by slot, a tier (IS_CLOSET_PRICE, the economy plan's), spread over the tier by the piece's id.

// The slots. `group`: the wardrobe's category button it sits under (IS_CLOSET_GROUPS).
const IS_CLOSET_CATS = [
  { id: 'hair', group: 'hair', name: 'HAIR', title: 'Hairstyles' },
  { id: 'brow', group: 'makeup', name: 'BROWS', title: 'Brows' },
  { id: 'eyeshadow', group: 'makeup', name: 'SHADOW', title: 'Eyeshadow' },
  { id: 'lips', group: 'makeup', name: 'LIPS', title: 'Lips' },
  { id: 'blush', group: 'makeup', name: 'CHEEKS', title: 'Cheeks' },
  { id: 'iris', group: 'makeup', name: 'EYES', title: 'Eye colour' },
  { id: 'lashes', group: 'makeup', name: 'LASHES', title: 'Lashes' },
  { id: 'top', group: 'top', name: 'TOP', title: 'Tops' },
  { id: 'jacket', group: 'top', name: 'JACKET', title: 'Jackets' },
  { id: 'bottom', group: 'bottom', name: 'BOTTOM', title: 'Skirts & pants' },
  { id: 'shoes', group: 'shoes', name: 'SHOES', title: 'Shoes' },
  { id: 'acc', group: 'acc', name: 'BLING', title: 'Accessories' },
];
// The wardrobe's category buttons and, inside each, its tabs: a slot, or a part of one (`kind`: a bottom's
// cut; `spot`: an accessory's body spot).
const IS_CLOSET_GROUPS = [
  { id: 'hair', name: 'HAIR', tabs: [{ id: 'hair', cat: 'hair' }] },
  { id: 'makeup', name: 'MAKEUP', tabs: ['brow', 'eyeshadow', 'lips', 'blush', 'iris', 'lashes'].map((c) => ({ id: c, cat: c })) },
  { id: 'top', name: 'TOP', tabs: [{ id: 'top', cat: 'top' }, { id: 'jacket', cat: 'jacket' }] },
  { id: 'bottom', name: 'BOTTOM', tabs: [{ id: 'skirt', cat: 'bottom', kind: 'skirt', name: 'SKIRTS', title: 'Skirts' }, { id: 'pants', cat: 'bottom', kind: 'pants', name: 'PANTS', title: 'Pants' }, { id: 'shorts', cat: 'bottom', kind: 'shorts', name: 'SHORTS', title: 'Shorts' }] },
  { id: 'shoes', name: 'SHOES', tabs: [{ id: 'shoes', cat: 'shoes' }] },
  { id: 'acc', name: 'BLING', tabs: [
    { id: 'head', cat: 'acc', spot: 'head', name: 'HEAD', title: 'Hair bling' }, { id: 'ears', cat: 'acc', spot: 'ears', name: 'EARS', title: 'Earrings' },
    { id: 'eyes', cat: 'acc', spot: 'eyes', name: 'SHADES', title: 'Glasses' }, { id: 'neck', cat: 'acc', spot: 'neck', name: 'NECK', title: 'Necklaces' },
    { id: 'waist', cat: 'acc', spot: 'waist', name: 'BELT', title: 'Belts' }] },
];
// Accessory spots: the rig's template skin it is drawn on, and the slots of her own clothes it covers.
const IS_CLOSET_SPOTS = {
  head: { skin: 'dressup/accessories', drop: /^accessories$/ }, ears: { skin: 'dressup/earrings', drop: /earring/ },
  eyes: { skin: 'dressup/glasses', drop: /glasses/ }, neck: { skin: 'dressup/necklace', drop: /necklace/ },
  waist: { skin: 'dressup/belt', drop: /dressup\/belt/ },
};
// Her own parts a changed slot takes off (by slot name).
const IS_CLOSET_DROP = { top: /dressup\/top|dressup\/jacket|sleeve/, jacket: /dressup\/jacket|sleeve/, bottom: /dressup\/skirt|pants|shorts|dressup\/belt/, shoes: /shoe/ };
// Make-up: the template skin and the atlas folder of its pieces.
const IS_CLOSET_MAKEUP = { brow: 'makeup/brow', eyeshadow: 'makeup/eyeshadow', blush: 'makeup/blush', iris: 'makeup/iris', lashes: 'makeup/lashes', lips: 'makeup/mouth' };

// Price tiers (coins, lowest..highest; rounded to 5) by slot or accessory spot: the economy plan's
// (design/ideas/coin-economy.md). Free: the starter pieces.
const IS_CLOSET_PRICE = {
  makeup: [10, 25], shoes: [20, 35], acc: [20, 35], top: [35, 60], bottom: [35, 60], hair: [50, 80], jacket: [80, 120],
};
const IS_CLOSET_FREE = ['hair_19', 'hair_11', 'hair_05', 'graffiti_top_1', 'graffiti_skirt', 'graffiti_shoes'];

// Themes of the clothing families no theme lists (TL_THEMES[].families covers the rest).
const IS_CLOSET_FAMILY_TAGS = {
  y2k: ['sparkly', 'rainbow'], burgundy: ['rock'], butterfly: ['cutie', 'rainbow'], cowgirl: ['denim', 'wild'],
  fairy: ['cutie', 'sparkly'], graffiti: ['rock', 'denim'], mermaid: ['sparkly', 'rainbow'], neon: ['rock', 'rainbow'],
  newspaper: ['denim', 'rock'], school: ['cutie', 'denim'], skirt: ['cutie'],
};
const IS_CLOSET_HAIR_TAGS = {
  hair_19: ['cutie'], hair_11: ['rock', 'wild'], hair_05: ['denim', 'cutie'], hair_13: ['rainbow', 'cutie'],
  hair_22: ['denim', 'sparkly'], hair_21: ['wild', 'rock'], hair_09: ['cutie', 'sparkly'], hair_27: ['rainbow', 'sparkly'],
};
// Make-up themes by a word in its name (the first matches win; none: two themes in turn).
const IS_CLOSET_MAKEUP_TAGS = [
  [/pink|bow|heart|strawberry|lilac|magenta|butterfly/, 'cutie'], [/rainbow|pastel|unicorn|ombre|iridescent|gradient/, 'rainbow'],
  [/gem|diamond|sparkl|silver|gold|star|pearl|crystal|flowers/, 'sparkly'], [/smokey|black|red|burgundy|plum|eggplant|spiky|grey/, 'rock'],
  [/green|leopard|tiger|sunset|freckles|bushy|flared|yellow|neon/, 'wild'], [/blue|cobalt|indigo|natural|nude|muted|brown|ocean|default/, 'denim'],
];
// Pieces an older save may hold, by their new id (null: gone).
const IS_CLOSET_RENAMED = {
  tutu_skirt: 'fairy_skirt_1', fairy_boots: 'fairy_shoes', cat_ears: 'leopard_accessories', choker: 'tiger_necklace',
  chain_belt: 'denim_skirt_1_belt', gold_jacket: 'zebra_jacket', rainbow_bottom: 'rainbow_skirt', doll_bottom: 'doll_skirt',
};
// Collections (design/ideas/coin-economy.md): every piece is in one set. A comeback's (`city`) opens once
// the city is played in any part; the others are open from the start. Clothes by family; then `hair`
// hairstyles and `makeup` make-up pieces in the set's theme (the city's vibe; lips, shadow, cheeks and
// brows first), shared out in this order. Hair no set takes goes to the open sets in turn; make-up to the
// palettes, by its first theme (`themes`). A comeback's complete set gives its city's finale effect and
// ending pose for My Show (`IS_SET_REWARD`, the ones not yet won).
const IS_COLLECTIONS = [
  { id: 'seoul', city: 'seoul', families: ['bow', 'plushy'], hair: 3, makeup: 4 },
  { id: 'tokyo', city: 'tokyo', families: ['rainbow', 'unicorn'], hair: 3, makeup: 4 },
  { id: 'shanghai', city: 'shanghai', families: ['sparkle', 'holo'], hair: 3, makeup: 4 },
  { id: 'sydney', city: 'sydney', families: ['tiger', 'leopard'], hair: 3, makeup: 4 },
  { id: 'paris', city: 'paris', families: ['denim', 'cowgirl'], hair: 3, makeup: 4 },
  { id: 'london', city: 'london', families: ['rock', 'burgundy'], hair: 3, makeup: 4 },
  { id: 'newyork', city: 'newyork', families: ['mermaid', 'neon'], hair: 3, makeup: 4 },
  { id: 'street', name: 'STREET', families: ['graffiti', 'school', 'skirt'], icon: 'graffiti_top_1' },
  { id: 'party', name: 'PARTY', families: ['newspaper', 'zebra'], icon: 'zebra_top_1' },
  { id: 'dreamy', name: 'DREAMY', families: ['doll', 'butterfly', 'fairy'], icon: 'fairy_top_1' },
  { id: 'sweet', name: 'SWEET', palette: true, themes: ['cutie', 'rainbow'] },
  { id: 'glam', name: 'GLAM', palette: true, themes: ['sparkly', 'denim'] },
  { id: 'bold', name: 'BOLD', palette: true, themes: ['rock', 'wild'] },
];
const IS_SET_REWARD = ['effect', 'pose'];
// The wardrobe's last button: the sets, a tab each.
IS_CLOSET_GROUPS.push({ id: 'sets', name: 'SETS', tabs: IS_COLLECTIONS.map((c) => ({ id: `set:${c.id}`, set: c.id })) });
const IS_SET_MAKEUP_ORDER = ['lips', 'eyeshadow', 'blush', 'brow', 'iris', 'lashes'];

// Her own piece's art for the "her own" card: the first of these slots her clothes have.
const IS_OWN_ICON_SLOTS = {
  top: ['dressup/top', 'dressup/jacket'], jacket: ['dressup/jacket'], bottom: ['dressup/skirt', 'pants', 'shorts'], shoes: ['leg R/shoe R'],
  'acc:head': ['accessories'], 'acc:ears': ['earring R'], 'acc:eyes': ['glasses'], 'acc:neck': ['dressup/necklace'], 'acc:waist': ['dressup/belt'],
};

// Theme fit (comeback dress-up): each girl wants the comeback's `outfitNeed` pieces in its theme; a piece worn by
// more than one girl counts `dupe` for each. The group's fit (0..1) is the mean of the girls' shares; the
// concert's fans are times 1 + fit * `fanBonus`, above the city's listeners (so more coins and XP), and a full
// fit unlocks the theme's finale effect.
const IS_STYLE = { dupe: 0.5, fanBonus: 0.5, words: [[1, 'PERFECT VIBE!'], [0.67, 'Almost there!'], [0.34, 'Getting there'], [0, 'Dress for the theme']] };

const IsCloset = {
  items: [],      // { id, cat, kind, spot?, fam, name, price, tags, art | regions, pic (icon) }
  byId: {},
  icons: {},      // id (or `own:<idol>:<cat>`) -> data URL, made once the rig is loaded
  keys: [],       // per idol: the look last put on
  slots: IS_CLOSET_CATS.filter((c) => c.id !== 'acc').map((c) => c.id),

  // The catalogue (at load: it reads only data).
  build() {
    const A = IS_CLOSET_ART;
    const famTags = {};
    for (const [theme, t] of Object.entries(TL_THEMES)) for (const f of t.families) (famTags[f] = famTags[f] || []).push(theme);
    const themes = Object.keys(TL_THEMES);
    const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    const price = (id, tier) => {
      if (IS_CLOSET_FREE.includes(id)) return 0;
      const [lo, hi] = IS_CLOSET_PRICE[tier];
      return lo + Math.round((((hash(id) % 1000) / 999) * (hi - lo)) / 5) * 5;
    };
    const add = (it) => { this.items.push(it); this.byId[it.id] = it; };
    const name = (id) => id.replace(/_/g, ' ');
    for (const p of A.items) {
      const n = +(p.id.match(/^hair_(\d+)/) || [])[1];
      const tags = p.cat === 'hair' ? IS_CLOSET_HAIR_TAGS[p.id] || [themes[n % themes.length], themes[(n * 5 + 2) % themes.length]]
        : (famTags[p.fam] || IS_CLOSET_FAMILY_TAGS[p.fam] || [themes[hash(p.id) % themes.length]]);
      add({ id: p.id, cat: p.cat, kind: p.kind, spot: p.spot, fam: p.fam, long: !!p.long, name: name(p.id), price: price(p.id, p.cat === 'acc' ? 'acc' : p.cat),
        tags: [...new Set(tags)], art: Object.fromEntries(Object.entries(p.art).map(([k, v]) => [k, A.pics[v]])), pic: A.pics[p.icon] });
    }
    const M = A.makeup;
    const mkTags = (id) => {
      const hit = IS_CLOSET_MAKEUP_TAGS.filter(([re]) => re.test(id)).map(([, t]) => t).slice(0, 2);
      return hit.length ? hit : [themes[hash(id) % themes.length], themes[(hash(id) >> 3) % themes.length]];
    };
    for (const cat of ['brow', 'eyeshadow', 'blush', 'iris', 'lashes']) {
      for (const r of M[cat]) add({ id: `${cat}:${r}`, cat, kind: cat, name: name(r), price: price(`${cat}:${r}`, 'makeup'), tags: mkTags(r), region: `${cat === 'brow' ? 'makeup/brow' : `makeup/${cat}`}/${r}` });
    }
    // lips: one colour on all four mouth shapes (the export spells one 'omble')
    for (const c of M.lips) {
      const regions = {};
      for (const [shape, list] of Object.entries(M.mouth)) {
        const r = list.find((x) => x === `${shape}_${c}`) || list.find((x) => x === `${shape}_${c.replace('ombre', 'omble')}`);
        if (r) regions[shape] = `makeup/mouth_${shape}/${r}`;
      }
      add({ id: `lips:${c}`, cat: 'lips', kind: 'lips', name: name(c), price: price(`lips:${c}`, 'makeup'), tags: mkTags(c), regions, region: regions.soft_smile });
    }
  },
  inCat(cat) { return this.items.filter((it) => it.cat === cat && (!it.iap || IsSave.owns(it))); },
  // A wardrobe tab's pieces (IS_CLOSET_GROUPS).
  inTab(tab) {
    if (tab.set) return this.items.filter((it) => it.set === tab.set);
    // a shop piece shows once bought (no buy prompt in the wardrobe)
    return this.items.filter((it) => it.cat === tab.cat && (!tab.kind || it.kind === tab.kind) && (!tab.spot || it.spot === tab.spot) && (!it.iap || IsSave.owns(it)));
  },

  // ---- collections (IS_COLLECTIONS): each piece's `set`, worked out once the catalogue is built
  shareSets() {
    // the shop's star packs (IS_SHOP_STARS) first: their families are not for coins, in no set, every theme
    for (const s of IS_SHOP_STARS) for (const it of this.items) if (s.families.includes(it.fam)) Object.assign(it, { iap: s.id, allTheme: true });
    const free = (it) => !it.set && !it.iap;
    const city = (c) => c.city && IS_CITIES.find((x) => x.id === c.city);
    for (const c of IS_COLLECTIONS) for (const it of this.items) if (c.families && c.families.includes(it.fam)) it.set = c.id;
    for (const c of IS_COLLECTIONS) {
      const vibe = city(c)?.vibe;
      const hair = this.items.filter((it) => it.cat === 'hair' && free(it));
      for (const it of [...hair.filter((h) => h.tags.includes(vibe)), ...hair].slice(0, c.hair || 0)) it.set = c.id;
      for (let k = 0; k < (c.makeup || 0); k++) {
        const cat = IS_SET_MAKEUP_ORDER[k];
        const mk = this.items.filter((it) => it.cat === cat && free(it));
        const it = mk.find((m) => m.tags.includes(vibe)) || mk[0];
        if (it) it.set = c.id;
      }
    }
    const open = IS_COLLECTIONS.filter((c) => !c.city && !c.palette);
    this.items.filter((it) => it.cat === 'hair' && free(it)).forEach((it, k) => { it.set = open[k % open.length].id; });
    const palettes = IS_COLLECTIONS.filter((c) => c.palette);
    for (const it of this.items.filter(free)) it.set = (palettes.find((p) => p.themes.includes(it.tags[0])) || palettes[0]).id;
  },
  set(id) { return IS_COLLECTIONS.find((c) => c.id === id); },
  // A set is open once its city is played (in any part); sets with no city always.
  setOpen(id) { const c = this.set(id); return !c?.city || !!IsSave.d.cities[c.city]; },
  isOpen(it) { return this.setOpen(it.set); },
  // { have, total } of a set: pieces the band owns (free ones count).
  progress(id) {
    const list = this.items.filter((it) => it.set === id);
    return { have: list.filter((it) => IsSave.owns(it)).length, total: list.length };
  },
  // A set's tab picture: its city's banner, else one of its pieces.
  setIcon(c) {
    if (c.city) return `tour-loop/assets/city/${IS_CITIES.find((x) => x.id === c.city).banner}.webp`;
    const it = (c.icon && this.byId[c.icon]) || this.items.find((x) => x.set === c.id);
    return it ? this.icon(it) : '';
  },
  setName(c) { return c.name || IS_CITIES.find((x) => x.id === c.city).name.toUpperCase(); },
  // After a buy: a set just completed is marked (once) and, for a comeback's, its rewards are given.
  // Returns { set, ids } or null.
  completeSets() {
    for (const c of IS_COLLECTIONS) {
      if (IsSave.d.setsDone.includes(c.id)) continue;
      const p = this.progress(c.id);
      if (p.have < p.total) continue;
      const ids = c.city ? IS_SET_REWARD.map((k) => `${k}:${c.city}`).filter((a) => !IsSave.d.assets.includes(a)) : [];
      IsSave.setDone(c.id, ids);
      return { set: c, ids };
    }
    return null;
  },
  suits(it, theme) { return !!it && (it.allTheme || it.tags.includes(theme)); },   // a star pack's piece suits every theme
  // A category button's or tab's picture: a piece of it, or Tour Loop's for hair and make-up.
  groupIcon(id) {
    const pick = IS_WARD_CAT_ICON[id] && this.byId[IS_WARD_CAT_ICON[id]];
    return pick ? this.icon(pick) : `tour-loop/assets/ui/${id}.webp`;
  },
  tabIcon(tab) { const it = this.inTab(tab)[0]; return it ? this.icon(it) : ''; },
  catIcon(cat) {
    const g = IS_CLOSET_CATS.find((c) => c.id === cat)?.group || cat;
    if (g === cat) return this.groupIcon(g);
    return this.tabIcon({ cat });
  },

  // A fresh look, and an older save's turned into today's pieces.
  freshLook() { return { ...Object.fromEntries(this.slots.map((c) => [c, null])), acc: [] }; },
  // An id from an older catalogue: today's id, or null when it is gone.
  renamed(id) {
    if (!id || this.byId[id]) return id || null;
    if (id in IS_CLOSET_RENAMED) return IS_CLOSET_RENAMED[id];
    const m = id.match(/^(.+)_(top|bottom|shoes)$/);
    if (m) {
      const cat = m[2];
      const it = this.items.find((x) => x.cat === cat && x.fam === m[1] && (cat !== 'bottom' || x.kind === 'skirt')) || this.items.find((x) => x.cat === cat && x.fam === m[1]);
      return it ? it.id : null;
    }
    return null;
  },
  upgradeLook(l = {}) {
    const out = this.freshLook();
    if (l.eyes) out.eyes = l.eyes;
    for (const c of this.slots) out[c] = this.renamed(l[c]);
    if (l.outfit) {
      const fam = l.outfit.replace(/_outfit$/, '');
      for (const c of ['top', 'bottom', 'shoes']) out[c] = out[c] || this.renamed(`${fam}_${c}`);
    }
    for (const id of Array.isArray(l.acc) ? l.acc : []) {
      const it = this.byId[this.renamed(id)];
      if (!it) continue;
      if (it.cat === 'jacket') out.jacket = out.jacket || it.id;
      else if (it.cat === 'acc' && !out.acc.some((x) => this.byId[x].spot === it.spot)) out.acc.push(it.id);
    }
    return out;
  },
  upgradeOwned(list) {
    const out = [];
    for (const id of list || []) {
      if (/_outfit$/.test(id)) { const fam = id.replace(/_outfit$/, ''); out.push(...['top', 'bottom', 'shoes'].map((c) => this.renamed(`${fam}_${c}`))); } else out.push(this.renamed(id));
    }
    return [...new Set(out.filter(Boolean))];
  },

  // Everything she wears from the closet (ids), accessories included.
  worn(look) { return this.slots.map((c) => look[c]).filter(Boolean).concat(look.acc || []); },
  wears(look, id) { return this.worn(look).includes(id); },

  // ---- theme fit for a city: { fit 0..1, need, girls: [{ have (counted pieces), share 0..1 }] }
  fit(cityId) {
    const city = IS_CITIES.find((x) => x.id === cityId) || IS_CITIES[0];   // the audition: the first city's
    const theme = city.vibe;
    const need = city.outfitNeed;
    const looks = TL_IDOLS.map((def) => IsSave.d.looks[def.id]);
    const count = {};
    looks.forEach((l) => this.worn(l).forEach((id) => { count[id] = (count[id] || 0) + 1; }));
    const girls = looks.map((l) => {
      let have = 0;
      for (const id of this.worn(l)) if (this.suits(this.byId[id], theme)) have += count[id] > 1 ? IS_STYLE.dupe : 1;
      return { have, share: Math.min(1, have / need) };
    });
    return { theme, need, girls, fit: girls.reduce((a, g) => a + g.share, 0) / girls.length };
  },
  fitWord(fit) { return IS_STYLE.words.find(([at]) => fit >= at - 1e-6)[1]; },

  // ---- on the rig
  async apply(i) {
    const d = TlIdols.list[i];
    const sk = d?.wc?.skeleton;
    if (!sk) return;
    const look = IsSave.d.looks[d.def.id];
    const key = JSON.stringify(look);
    if (this.keys[i] === key) return;
    this.keys[i] = key;
    const data = sk.data;
    const it = (id) => (id ? this.byId[id] || null : null);
    const on = Object.fromEntries(this.slots.map((c) => [c, it(look[c])]));
    const accs = (look.acc || []).map(it).filter(Boolean);
    // retextured template attachments: [template skin, (slot, region) -> image]; later ones win a slot
    const jobs = [];
    const left = (slot) => / L( top)?$/.test(slot);
    const sleeves = (a) => {
      if (a.upperL) jobs.push(['dressup/sleeves upper', (slot) => (left(slot) ? a.upperL : a.upperR)]);
      if (a.lowerL) jobs.push(['dressup/sleeves lower', (slot) => (left(slot) ? a.lowerL : a.lowerR)]);
    };
    const { hair, top, jacket, bottom, shoes } = on;
    if (hair) jobs.push(['hair template', (slot) => ({ 'hair back': hair.art.back, 'hair base': hair.art.base, 'hair bangs': hair.art.bangs })[slot]]);
    if (top) { jobs.push(['dressup/top', () => top.art.top]); sleeves(top.art); }
    if (jacket) { jobs.push(['dressup/jacket', () => jacket.art.jacket]); sleeves(jacket.art); }
    if (bottom?.kind === 'skirt') jobs.push([bottom.long ? 'dressup/skirt long' : 'dressup/skirt short', () => bottom.art.skirt]);
    else if (bottom) jobs.push([`dressup/${bottom.kind}`, (slot) => (/ L$/.test(slot) ? bottom.art.legL : / R$/.test(slot) ? bottom.art.legR : bottom.art.base)]);
    if (shoes) jobs.push(['dressup/shoes', (slot, region) => (region.includes('side') ? shoes.art.side : shoes.art.straight)]);
    for (const a of accs) jobs.push([IS_CLOSET_SPOTS[a.spot].skin, () => a.art.img]);
    // make-up: atlas regions on the makeup/* templates (lips by the mouth shape the template is)
    const swaps = [];
    for (const [cat, skinName] of Object.entries(IS_CLOSET_MAKEUP)) {
      const m = on[cat];
      if (m) swaps.push([skinName, (region) => (m.regions ? m.regions[(region.match(/template_mouth_(\w+?)(00)?$/) || [])[1]] : m.region)]);
    }
    // her own parts the pieces replace
    const drop = [];
    for (const c of ['top', 'jacket', 'bottom', 'shoes']) if (on[c]) drop.push(IS_CLOSET_DROP[c]);
    for (const a of accs) drop.push(IS_CLOSET_SPOTS[a.spot].drop);
    const regionOf = (e) => e.attachment.sequence?.regions[0]?.name || e.attachment.region?.name || '';
    const uris = new Set();
    const plan = [];
    for (const [skinName, pick] of jobs) {
      for (const e of data.findSkin(skinName).getAttachments()) {
        const u = pick(data.slots[e.slotIndex].name, regionOf(e));
        if (!u) continue;
        uris.add(u);
        plan.push({ e, u });
      }
    }
    const atlas = d.wc.textureAtlas;
    const swapPlan = [];
    for (const [skinName, pick] of swaps) {
      for (const e of data.findSkin(skinName).getAttachments()) {
        const r = atlas.findRegion(pick(regionOf(e)) || '');
        if (r) swapPlan.push({ e, r });
      }
    }
    const tex = {};
    await Promise.all([...uris].map(async (u) => { tex[u] = await TlIdols.texture(u); }));
    if (this.keys[i] !== key) return;   // a newer look was asked for while these loaded
    const skin = new spine.Skin(`${d.def.id}-${key}`);
    skin.addSkin(data.findSkin('kpop_star_01'));
    skin.addSkin(data.findSkin(`${look.eyes || d.def.id}/eyes`));   // eyes: an idol's eye skin (the onboarding's pick)
    if (!hair) skin.addSkin(data.findSkin(`${d.def.id}/hair`));
    for (const e of data.findSkin(`${d.def.id}/clothes`).getAttachments()) {
      const slot = data.slots[e.slotIndex].name;
      if (drop.some((re) => re.test(slot))) continue;
      skin.setAttachment(e.slotIndex, e.placeholder, e.attachment);
    }
    for (const { e, u } of plan) skin.setAttachment(e.slotIndex, e.placeholder, TlIdols.retextured(e.attachment, tex[u]));
    for (const { e, r } of swapPlan) skin.setAttachment(e.slotIndex, e.placeholder, isRegionSwapped(e.attachment, r));
    sk.setSkin(skin);
    sk.setupPoseSlots();
  },
  applyAll() { return Promise.all(TL_IDOLS.map((_, i) => this.apply(i))); },

  // ---- icons: make-up cut from the rig's atlas, and each girl's own pieces for the "her own" cards.
  // Data URLs (the atlas page is a data URI, so the canvas stays readable from file://). Hair and clothes
  // come with theirs (IS_CLOSET_ART).
  async makeIcons() {
    const wc = TlIdols.list[0]?.wc;
    const data = wc?.skeleton?.data;
    if (!data) return;
    const jobs = [];
    for (const it of this.items) {
      if (!it.region) continue;
      const r = wc.textureAtlas.findRegion(it.region);
      if (r) jobs.push(isTrim(isRegionCanvas({ region: r })).then((u) => { this.icons[it.id] = u; }));
    }
    for (const def of TL_IDOLS) {
      const own = data.findSkin(`${def.id}/clothes`).getAttachments();
      for (const [cat, slots] of Object.entries(IS_OWN_ICON_SLOTS)) {
        let e = null;
        for (const s of slots) {
          e = own.find((x) => data.slots[x.slotIndex].name === s && !/side/.test(x.attachment.sequence?.regions[0]?.name || ''));
          if (e) break;
        }
        if (!e) continue;
        const kind = (data.slots[e.slotIndex].name.match(/pants/) || [])[0];   // pants with their legs; shorts read best as the hips alone
        const c = kind ? isLegsCanvas(own.filter((x) => (x.attachment.sequence?.regions[0]?.name || '').includes(kind))) : isRegionCanvas(e.attachment);
        jobs.push(isTrim(c).then((u) => { this.icons[`own:${def.id}:${cat}`] = u; }));
      }
    }
    await Promise.all(jobs);
  },
  icon(it) { return this.icons[it.id] || it.pic || ''; },
  // Her own part's picture for a slot (an accessory spot: `acc:<spot>`); '' when she has none there.
  ownIcon(idolId, cat) {
    const g = IS_CLOSET_CATS.find((c) => c.id === cat)?.group;
    if (cat === 'hair' || g === 'makeup') return TL_LOOKS.own[idolId][g];
    if (cat.startsWith('acc:') || cat === 'jacket') return this.icons[`own:${idolId}:${cat}`] || '';
    return this.icons[`own:${idolId}:${cat}`] || TL_LOOKS.own[idolId].outfit;
  },
};

// A copy of a template attachment drawn with another region of the rig's atlas (make-up).
function isRegionSwapped(att, region) {
  const copy = att.copy();
  if (copy.sequence) copy.sequence.regions[0] = region;
  else copy.region = region;
  copy.updateSequence ? copy.updateSequence() : copy.updateRegion();
  return copy;
}
// An atlas region on a canvas, upright.
function isRegionCanvas(att) {
  const r = att.sequence ? att.sequence.regions[0] : att.region;
  const img = r.texture.getImage();
  const x = r.u * img.width;
  const y = r.v * img.height;
  const w = (r.u2 - r.u) * img.width;
  const h = (r.v2 - r.v) * img.height;
  const rot = r.degrees === 90;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(rot ? h : w));
  c.height = Math.max(1, Math.round(rot ? w : h));
  const g = c.getContext('2d');
  if (rot) { g.translate(c.width / 2, c.height / 2); g.rotate(-Math.PI / 2); g.drawImage(img, x, y, w, h, -w / 2, -h / 2, w, h); } else g.drawImage(img, x, y, w, h, 0, 0, w, h);
  return c;
}
// Pants for an icon: the hip part with the two legs hanging under it (the rig keeps them apart).
function isLegsCanvas(entries) {
  const by = (re) => entries.find((x) => re.test(x.attachment.sequence?.regions[0]?.name || ''));
  const base = isRegionCanvas((by(/base/) || entries[0]).attachment);
  const l = by(/left/);
  const r = by(/right/);
  if (!l || !r) return base;
  const L = isRegionCanvas(l.attachment);
  const R = isRegionCanvas(r.attachment);
  const lap = 0.25;   // the legs tuck this share of the hips' height under them
  const w = Math.max(base.width, L.width + R.width);
  const top = base.height * (1 - lap);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = Math.round(top + Math.max(L.height, R.height));
  const g = c.getContext('2d');
  const mid = w / 2;
  g.drawImage(R, mid - R.width * 0.92, top);   // her right leg on our left
  g.drawImage(L, mid - L.width * 0.08, top);
  g.drawImage(base, mid - base.width / 2, 0);
  return c;
}
// A canvas cut to its opaque pixels (a little margin), at most 256 px: a data URL.
async function isTrim(c) {
  const g = c.getContext('2d');
  const px = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (px[(y * c.width + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  if (x1 < 0) return c.toDataURL();
  const m = 4;
  const w = x1 - x0 + 1 + 2 * m;
  const h = y1 - y0 + 1 + 2 * m;
  const k = Math.min(1, 256 / Math.max(w, h));
  const o = document.createElement('canvas');
  o.width = Math.round(w * k);
  o.height = Math.round(h * k);
  o.getContext('2d').drawImage(c, x0 - m, y0 - m, w, h, 0, 0, o.width, o.height);
  return o.toDataURL();
}

IsCloset.build();
IsCloset.shareSets();
