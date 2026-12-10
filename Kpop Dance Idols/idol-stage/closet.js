// closet.js — the band's clothes: every piece the girls can wear, its themes, how a look is put on the rig,
// and how well the group fits a concert's theme.
// A look per idol (IsSave.d.looks[id]): { hair, makeup, top, bottom, shoes, acc: [] }, item ids or null for
// her own part; acc holds at most one accessory per body spot (IS_CLOSET_SPOTS).
// Where the pieces come from:
//   hair, makeup   Tour Loop's looks (TL_LOOKS), images put on the rig's template attachments;
//   top / bottom / shoes  each Tour Loop outfit split into its three images, so they mix freely;
//   'rig' pieces   art that is already in the rig's atlas, on its dressup/* skins (pants, shorts, the long
//                  and the tutu skirt, fairy boots and every accessory), worn as they are.
// An unchanged category keeps her own clothes ({id}/clothes); a changed one drops her own parts on its
// slots (IS_CLOSET_DROP) first.
// Themes: each piece lists the themes it suits (IS_CLOSET_TAGS; TL_THEMES ids). Every theme has two or
// more pieces in nearly every category, so the three girls can match without wearing the same thing.

const IS_CLOSET_CATS = [
  { id: 'hair', name: 'HAIR', title: 'Hairstyles' },
  { id: 'makeup', name: 'MAKEUP', title: 'Make-up' },
  { id: 'top', name: 'TOP', title: 'Tops' },
  { id: 'bottom', name: 'BOTTOM', title: 'Skirts & pants' },
  { id: 'shoes', name: 'SHOES', title: 'Shoes' },
  { id: 'acc', name: 'BLING', title: 'Accessories' },
];
// Accessory spots: one piece each, and the slots of her own clothes it covers.
const IS_CLOSET_SPOTS = { head: /^accessories$/, ears: /earring/, eyes: /glasses/, neck: /necklace/, waist: /dressup\/belt/, jacket: /dressup\/jacket|sleeve/ };
// Her own parts a changed category takes off (by slot name).
const IS_CLOSET_DROP = { top: /dressup\/top|dressup\/jacket|sleeve/, bottom: /dressup\/skirt|pants|shorts|dressup\/belt/, shoes: /shoe/ };
// An outfit's price split over its pieces (shares, rounded to 5 coins).
const IS_CLOSET_SPLIT = { top: 0.4, bottom: 0.35, shoes: 0.25 };

// The themes each piece suits. Outfit pieces by the outfit's family.
const IS_CLOSET_TAGS = {
  hair_19: ['cutie'], hair_11: ['rock', 'wild'], hair_05: ['denim', 'cutie'], hair_13: ['rainbow', 'cutie'],
  hair_22: ['denim', 'sparkly'], hair_21: ['wild', 'rock'], hair_09: ['cutie', 'sparkly'], hair_27: ['rainbow', 'sparkly'],
  makeup_natural: ['denim', 'cutie'], makeup_rosy: ['cutie', 'rainbow'], makeup_gems: ['sparkly', 'rock', 'wild'],
  makeup_starry: ['rainbow', 'sparkly'], makeup_sunset: ['wild', 'rock', 'denim'],
  graffiti: { top: ['rock', 'denim'], bottom: ['rock', 'cutie'], shoes: ['rock', 'denim'] },
  butterfly: { top: ['cutie', 'rainbow'], bottom: ['rainbow', 'cutie'], shoes: ['cutie', 'rainbow'] },
  holo: { top: ['sparkly', 'rainbow'], bottom: ['sparkly', 'rainbow'], shoes: ['sparkly', 'rainbow'] },
  rainbow: { top: ['rainbow', 'cutie'], bottom: ['rainbow', 'cutie'], shoes: ['rainbow', 'cutie'] },
  rock: { top: ['rock', 'wild'], bottom: ['rock', 'wild'], shoes: ['rock', 'wild'] },
  zebra: { top: ['wild', 'sparkly', 'rock'], bottom: ['wild'], shoes: ['wild', 'denim'] },
  doll: { top: ['cutie'], bottom: ['cutie'], shoes: ['cutie', 'sparkly'] },
  denim: { top: ['denim'], bottom: ['denim'], shoes: ['denim'] },
};
const IS_OUTFIT_NAMES = { graffiti: 'Street', butterfly: 'Butterfly', holo: 'Holo', rainbow: 'Pastel', rock: 'Rock', zebra: 'Zebra', doll: 'Doll', denim: 'Denim' };
// Pieces already in the rig (its dressup/* skins), worn as drawn.
const IS_RIG_PIECES = [
  { id: 'leopard_pants', cat: 'bottom', name: 'Plaid cargo pants', skins: ['dressup/pants'], price: 45, tags: ['denim', 'rock'], legs: true },
  { id: 'mermaid_shorts', cat: 'bottom', name: 'Mermaid shorts', skins: ['dressup/shorts'], price: 40, tags: ['sparkly', 'rainbow'] },
  { id: 'neon_skirt', cat: 'bottom', name: 'Neon skirt', skins: ['dressup/skirt long'], price: 50, tags: ['rock', 'wild'] },
  { id: 'tutu_skirt', cat: 'bottom', name: 'Tutu', skins: ['dressup/skirt short'], price: 35, tags: ['cutie', 'sparkly'] },
  { id: 'fairy_boots', cat: 'shoes', name: 'Fairy boots', skins: ['dressup/shoes'], price: 30, tags: ['sparkly', 'cutie'] },
  { id: 'cat_ears', cat: 'acc', spot: 'head', name: 'Cat ears', skins: ['dressup/accessories'], price: 25, tags: ['wild', 'cutie'] },
  { id: 'butterfly_earrings', cat: 'acc', spot: 'ears', name: 'Butterfly earrings', skins: ['dressup/earrings'], price: 20, tags: ['cutie', 'rainbow', 'sparkly'] },
  { id: 'neon_glasses', cat: 'acc', spot: 'eyes', name: 'Neon shades', skins: ['dressup/glasses'], price: 30, tags: ['rock', 'rainbow', 'denim'] },
  { id: 'choker', cat: 'acc', spot: 'neck', name: 'Choker', skins: ['dressup/necklace'], price: 25, tags: ['rock', 'wild'] },
  { id: 'chain_belt', cat: 'acc', spot: 'waist', name: 'Chain belt', skins: ['dressup/belt'], price: 20, tags: ['denim', 'rock'] },
  { id: 'gold_jacket', cat: 'acc', spot: 'jacket', name: 'Gold jacket', skins: ['dressup/jacket', 'dressup/sleeves upper', 'dressup/sleeves lower'], price: 55, tags: ['sparkly', 'rock', 'wild'] },
];
// Her own piece's art for the "her own" card: the first of these slots her clothes have.
const IS_OWN_ICON_SLOTS = { top: ['dressup/top', 'dressup/jacket'], bottom: ['dressup/skirt', 'pants', 'shorts'], shoes: ['leg R/shoe R'], acc: ['dressup/necklace', 'accessories', 'earring R'] };

// Theme fit (comeback dress-up): each girl wants `need[city index]` pieces in the theme; a piece worn by
// more than one girl counts `dupe` for each. The group's fit (0..1) is the mean of the girls' shares; the
// concert's fans are times 1 + fit * `fanBonus`, above the city's listeners (so more coins and XP), and a full
// fit unlocks the theme's finale effect.
const IS_STYLE = { need: [2, 3, 3, 4, 4, 5, 5], dupe: 0.5, fanBonus: 0.5, words: [[1, 'PERFECT VIBE!'], [0.67, 'Almost there!'], [0.34, 'Getting there'], [0, 'Dress for the theme']] };

const IsCloset = {
  items: [],      // { id, cat, name, price, tags, src: 'tl' | 'rig', ... }
  byId: {},
  icons: {},      // id (or `own:<idol>:<cat>`) -> data URL, made once the rig is loaded
  keys: [],       // per idol: the look last put on

  // The catalogue (at load: it reads only data).
  build() {
    const add = (it) => { this.items.push(it); this.byId[it.id] = it; };
    for (const h of TL_LOOKS.hair) add({ id: h.id, cat: 'hair', name: 'Hairstyle', price: h.price, tags: IS_CLOSET_TAGS[h.id] || [], src: 'tl', tl: h, icon: h.icon });
    for (const m of TL_LOOKS.makeup) add({ id: m.id, cat: 'makeup', name: m.name, price: m.price, tags: IS_CLOSET_TAGS[m.id] || [], src: 'tl', tl: m, icon: m.icon });
    for (const cat of ['top', 'bottom', 'shoes']) {
      for (const o of TL_LOOKS.outfit) {
        const id = `${o.family}_${cat}`;
        const price = Math.round((o.price * IS_CLOSET_SPLIT[cat]) / 5) * 5;
        const art = cat === 'top' ? o.top : cat === 'bottom' ? o.skirt : o.shoeStraight;
        add({ id, cat, name: `${IS_OUTFIT_NAMES[o.family] || o.family} ${cat === 'bottom' ? 'skirt' : cat}`, price, tags: (IS_CLOSET_TAGS[o.family] || {})[cat] || [], src: 'tl', tl: o, icon: art });
      }
    }
    for (const p of IS_RIG_PIECES) add({ ...p, src: 'rig', icon: null });
  },
  inCat(cat) { return this.items.filter((it) => it.cat === cat); },
  suits(it, theme) { return !!it && it.tags.includes(theme); },

  // A fresh look, and an old save's { hair, makeup, outfit } turned into pieces.
  freshLook() { return { hair: null, makeup: null, top: null, bottom: null, shoes: null, acc: [] }; },
  upgradeLook(l = {}) {
    const out = { ...this.freshLook(), ...l, acc: Array.isArray(l.acc) ? l.acc.slice() : [] };
    if (l.outfit) {
      const fam = l.outfit.replace(/_outfit$/, '');
      out.top = out.top || `${fam}_top`;
      out.bottom = out.bottom || `${fam}_bottom`;
      out.shoes = out.shoes || `${fam}_shoes`;
    }
    delete out.outfit;
    return out;
  },
  upgradeOwned(list) {
    const out = [];
    for (const id of list || []) {
      if (/_outfit$/.test(id)) { const fam = id.replace(/_outfit$/, ''); out.push(`${fam}_top`, `${fam}_bottom`, `${fam}_shoes`); } else out.push(id);
    }
    return [...new Set(out)];
  },

  // Everything she wears from the closet (ids), accessories included.
  worn(look) { return ['hair', 'makeup', 'top', 'bottom', 'shoes'].map((c) => look[c]).filter(Boolean).concat(look.acc || []); },
  wears(look, id) { return this.worn(look).includes(id); },

  // ---- theme fit for a city: { fit 0..1, need, girls: [{ have (counted pieces), share 0..1 }] }
  fit(cityId) {
    const c = IS_CITIES.findIndex((x) => x.id === cityId);
    const theme = IS_CITIES[Math.max(0, c)].vibe;
    const need = IS_STYLE.need[Math.min(Math.max(0, c), IS_STYLE.need.length - 1)];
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
    const hair = it(look.hair);
    const mk = it(look.makeup);
    const top = it(look.top);
    const bottom = it(look.bottom);
    const shoes = it(look.shoes);
    const accs = (look.acc || []).map(it).filter(Boolean);
    // retextured template attachments: [template skin, (slot, region) -> image]
    const jobs = [];
    // rig skins worn as they are
    const asIs = [];
    if (hair) jobs.push(['hair template', (slot) => ({ 'hair back': hair.tl.back, 'hair base': hair.tl.base, 'hair bangs': hair.tl.bangs })[slot]]);
    if (mk) { jobs.push(['makeup/eyeshadow', () => mk.tl.eyeshadow]); jobs.push(['makeup/blush', () => mk.tl.blush]); }
    if (top) {
      jobs.push(['dressup/top', () => top.tl.top]);
      if (top.tl.sleeveUpper) jobs.push(['dressup/sleeves upper', () => top.tl.sleeveUpper]);
      if (top.tl.sleeveLower) jobs.push(['dressup/sleeves lower', () => top.tl.sleeveLower]);
    }
    if (bottom?.src === 'tl') jobs.push([bottom.tl.long ? 'dressup/skirt long' : 'dressup/skirt short', () => bottom.tl.skirt]);
    else if (bottom) asIs.push(...bottom.skins);
    if (shoes?.src === 'tl') jobs.push(['dressup/shoes', (slot, region) => (region.includes('side') ? shoes.tl.shoeSide : shoes.tl.shoeStraight)]);
    else if (shoes) asIs.push(...shoes.skins);
    for (const a of accs) asIs.push(...a.skins);
    // her own parts the pieces replace
    const drop = [];
    if (top) drop.push(IS_CLOSET_DROP.top);
    if (bottom) drop.push(IS_CLOSET_DROP.bottom);
    if (shoes) drop.push(IS_CLOSET_DROP.shoes);
    for (const a of accs) drop.push(IS_CLOSET_SPOTS[a.spot]);
    const uris = new Set();
    const plan = [];
    for (const [skinName, pick] of jobs) {
      for (const e of data.findSkin(skinName).getAttachments()) {
        const u = pick(data.slots[e.slotIndex].name, e.attachment.sequence?.regions[0]?.name || '');
        if (!u) continue;
        uris.add(u);
        plan.push({ e, u });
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
    for (const name of asIs) for (const e of data.findSkin(name).getAttachments()) skin.setAttachment(e.slotIndex, e.placeholder, e.attachment);
    sk.setSkin(skin);
    sk.setupPoseSlots();
  },
  applyAll() { return Promise.all(TL_IDOLS.map((_, i) => this.apply(i))); },

  // ---- icons: the rig's own pieces cut from its atlas, the outfits' shoes trimmed (their art is a whole
  // leg), and each girl's own pieces for the "her own" cards. Data URLs (the atlas page is a data URI,
  // so the canvas stays readable from file://).
  async makeIcons() {
    const data = TlIdols.list[0]?.wc?.skeleton?.data;
    if (!data) return;
    const jobs = [];
    for (const it of this.items) {
      if (it.src === 'rig') {
        const all = data.findSkin(it.skins[0]).getAttachments();
        const e = all.find((x) => !/side/.test(x.attachment.sequence?.regions[0]?.name || '')) || all[0];
        const c = it.legs ? isLegsCanvas(all) : isRegionCanvas(e.attachment);
        jobs.push(isTrim(c).then((u) => { this.icons[it.id] = u; }));
      } else if (it.cat === 'shoes') jobs.push(isTrimUri(it.icon).then((u) => { this.icons[it.id] = u; }));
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
  icon(it) { return this.icons[it.id] || it.icon || ''; },
  ownIcon(idolId, cat) {
    if (cat === 'hair' || cat === 'makeup') return TL_LOOKS.own[idolId][cat];
    return this.icons[`own:${idolId}:${cat}`] || TL_LOOKS.own[idolId].outfit;
  },
};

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
function isTrimUri(uri) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 512 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(isTrim(c));
    };
    img.onerror = () => resolve(uri);
    img.src = uri;
  });
}

IsCloset.build();
