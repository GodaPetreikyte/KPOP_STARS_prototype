// shop.js — the Shop: things bought with real money, over whatever screen opened it (#shop). Four tabs:
//   looks   outfit packs: a theme pack (8 closet pieces in one theme, a head-to-toe look) or a star pack
//           (clothes no one can buy with coins, that count as the theme in every comeback: allTheme)
//   show    My Show packs: a stage (a city's room, re-lit: `tint`) and its finale effect
//   coins   coin packs
//   cities  tour cities sold on their own (IS_SHOP_CITIES): locked on the map until bought
// Opened from the hub's Shop button, the coin pills' + (on the coins tab) and a shop city's map card.
// Every purchase passes the parent gate first (design/audience.md: purchases only behind a parent gate,
// never on the child's path): three number words to tap on a keypad. The prototype takes no payment: a
// "store" sheet stands in for the platform's, and Buy grants at once (IsSave.d.iap).

// Prices are placeholders (USD). `ids`: what a pack gives (closet ids, or asset ids for show packs).
const IS_SHOP_PRICES = { theme: '$1.99', star: '$4.99', show: '$1.99', city: '$2.99', cityPair: '$4.99' };
// Star packs: clothing families taken out of the coin closet; each piece suits every theme.
const IS_SHOP_STARS = [
  { id: 'star_diva', name: 'Diva Superstar', families: ['diva'], color: '#ffb300' },
  { id: 'star_y2k', name: 'Y2K Icon', families: ['y2k'], color: '#9b5cf6' },
];
// My Show packs: a stage (`backdrop`: a city's room art, re-lit by the CSS filter `tint`) and an effect.
const IS_SHOP_SHOWS = [
  { id: 'show_neon', name: 'Neon Night', banner: 'london', backdrop: 'london', tint: 'hue-rotate(150deg) saturate(1.5)', vibe: 'rock',
    effect: { name: 'Neon storm', icon: '🌃', fx: ['lasers', 'lights'], colors: ['#39ff14', '#00e5ff', '#ff00e6', '#ffffff'] } },
  { id: 'show_candy', name: 'Candy Pop', banner: 'seoul', backdrop: 'seoul', tint: 'hue-rotate(-25deg) saturate(1.6) brightness(1.05)', vibe: 'cutie',
    effect: { name: 'Candy rain', icon: '🍭', fx: ['confetti', 'sparklers'], colors: ['#ff8fd1', '#ffd1ea', '#b5f5ff', '#fff3a3'] } },
  { id: 'show_galaxy', name: 'Galaxy', banner: 'newyork', backdrop: 'newyork', tint: 'hue-rotate(230deg) saturate(1.3) brightness(.9)', vibe: 'sparkly',
    effect: { name: 'Shooting stars', icon: '🌠', fx: ['sparklers', 'lights', 'lasers'], colors: ['#b388ff', '#80d8ff', '#ffffff', '#ffe066'] } },
];
const IS_SHOP_COINS = [
  { id: 'coins_s', coins: 500, price: '$0.99' },
  { id: 'coins_m', coins: 1200, price: '$1.99' },
  { id: 'coins_l', coins: 3000, price: '$4.99', tag: 'POPULAR' },
  { id: 'coins_xl', coins: 7000, price: '$9.99', tag: 'BEST VALUE' },
];
// Cities sold in the shop: locked on the map (IsMap.status) until bought; the pair costs less than both.
const IS_SHOP_CITIES = ['london', 'newyork'];
const IS_SHOP_TABS = [
  { id: 'looks', icon: '👗', name: 'LOOKS' },
  { id: 'show', icon: '🎤', name: 'SHOW' },
  { id: 'coins', icon: null, name: 'COINS' },
  { id: 'cities', icon: '✈️', name: 'CITIES' },
];
// The parent gate: `digits` number words to tap in order; a wrong tap starts a new question.
const IS_GATE = { digits: 3, words: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'] };

const IsShop = {
  on: false,
  tab: 'looks',
  products: [],     // { id, tab, kind, name, price, color?, ids?, coins?, cities?, show? } (built at load)
  gate: null,       // the open parent gate: { want: [digits], got: [], then }

  // The products, at load (after the closet: theme packs pick from it).
  build() {
    const P = this.products;
    for (const s of IS_SHOP_STARS) P.push({ id: s.id, tab: 'looks', kind: 'star', name: s.name, price: IS_SHOP_PRICES.star, color: s.color, ids: IsCloset.items.filter((it) => it.iap === s.id).map((it) => it.id) });
    const used = new Set();
    for (const [theme, t] of Object.entries(TL_THEMES)) {
      // one piece per slot, the priciest in the theme no other pack has: hair, top, bottom, shoes, two
      // accessories (two spots), lips and eyeshadow
      const pick = (f) => { const it = IsCloset.items.filter((x) => !x.iap && f(x) && x.tags.includes(theme) && !used.has(x.id)).sort((a, b) => b.price - a.price)[0]; if (it) used.add(it.id); return it; };
      const ids = [pick((x) => x.cat === 'hair'), pick((x) => x.cat === 'top'), pick((x) => x.cat === 'bottom'), pick((x) => x.cat === 'shoes'),
        pick((x) => x.cat === 'acc' && x.spot === 'ears'), pick((x) => x.cat === 'acc' && x.spot === 'head'), pick((x) => x.cat === 'lips'), pick((x) => x.cat === 'eyeshadow')]
        .filter(Boolean).map((it) => it.id);
      P.push({ id: `theme_${theme}`, tab: 'looks', kind: 'theme', name: `${t.label} pack`, theme, price: IS_SHOP_PRICES.theme, color: t.color, ids });
    }
    for (const s of IS_SHOP_SHOWS) P.push({ id: s.id, tab: 'show', kind: 'show', name: s.name, price: IS_SHOP_PRICES.show, show: s, ids: [`stage:${s.id}`, `effect:${s.id}`] });
    for (const c of IS_SHOP_COINS) P.push({ id: c.id, tab: 'coins', kind: 'coins', name: `${isFmt(c.coins)} coins`, price: c.price, coins: c.coins, tag: c.tag, repeat: true });
    for (const id of IS_SHOP_CITIES) {
      const c = IS_CITIES.find((x) => x.id === id);
      P.push({ id: `city_${id}`, tab: 'cities', kind: 'city', name: c.name, price: IS_SHOP_PRICES.city, cities: [id] });
    }
    P.push({ id: 'city_pair', tab: 'cities', kind: 'city', name: 'World Star Tour', price: IS_SHOP_PRICES.cityPair, cities: IS_SHOP_CITIES.slice(), tag: 'SAVE' });
  },
  product(id) { return this.products.find((p) => p.id === id); },
  // Bought already (coin packs never are: they can be bought again; a city or the pair: every city in it).
  owned(p) {
    if (p.repeat) return false;
    if (p.cities) return p.cities.every((c) => this.cityOwned(c));
    return IsSave.d.iap.includes(p.id);
  },
  cityOwned(id) { return !IS_SHOP_CITIES.includes(id) || IsSave.d.iap.some((x) => this.product(x)?.cities?.includes(id)); },

  init() {
    $('shopClose').onclick = () => { TlAudio.sfxBack(); this.close(); };
    $('shopTabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { TlAudio.sfxTap(); this.tab = b.dataset.tab; this.render(); } };
    $('shopGrid').onclick = (e) => { const b = e.target.closest('[data-buy]'); if (b) { TlAudio.sfxTap(); this.ask(this.product(b.dataset.buy)); } };
    // the coin pills' +: the coins tab
    for (const w of document.querySelectorAll('.pill.wallet')) {
      const plus = document.createElement('i');
      plus.className = 'coinPlus';
      plus.textContent = '+';
      plus.onclick = (e) => { e.stopPropagation(); TlAudio.sfxTap(); this.open('coins'); };
      w.append(plus);
    }
  },

  open(tab = this.tab, focus = null) {
    this.tab = tab;
    this.on = true;
    this.focus = focus;
    $('shop').classList.add('open');
    this.render();
  },
  close() {
    this.on = false;
    $('shop').classList.remove('open');
    TlUI.closePopup();
    // what was bought shows on the screen under it
    IsWallet.render(null);
    if (document.body.dataset.phase === 'map') { IsMap.renderPins(); if (IsMap.sel) IsMap.select(IsMap.sel, true); }
    if (document.body.dataset.phase === 'wardrobe') IsWardrobe.render();
  },

  render() {
    $('shopTabs').innerHTML = IS_SHOP_TABS.map((t) => `<button class="shopTab ${t.id === this.tab ? 'on' : ''}" data-tab="${t.id}">${t.icon ? `<b>${t.icon}</b>` : `<img src="${IS_WALLET.coin}" alt="">`}${t.name}</button>`).join('');
    $('shopGrid').className = `shopGrid ${this.tab}`;
    $('shopGrid').innerHTML = this.products.filter((p) => p.tab === this.tab).map((p) => this.card(p)).join('');
    const f = this.focus && $('shopGrid').querySelector(`[data-p="${this.focus}"]`);
    if (f) { f.scrollIntoView({ block: 'center' }); tlReplay(f, 'pop'); }
    this.focus = null;
  },
  // A product's card: its pictures, name, price (or a tick once owned).
  card(p) {
    const own = this.owned(p);
    const buy = own ? '<span class="shopOwned">&#10003;</span>' : `<button class="btn shopBuy" data-buy="${p.id}">${p.price}</button>`;
    const tag = p.tag && !own ? `<span class="shopTag">${p.tag}</span>` : '';
    let pics = '';
    let extra = '';
    if (p.kind === 'theme' || p.kind === 'star') {
      pics = p.ids.slice(0, 8).map((id) => `<img src="${IsCloset.icon(IsCloset.byId[id])}" alt="">`).join('');
      const worth = p.ids.reduce((a, id) => a + IsCloset.byId[id].price, 0);
      extra = p.kind === 'star' ? '<span class="shopAll">&#9733; every theme</span>' : `<span class="shopWorth"><img src="${IS_WALLET.coin}" alt="">${isFmt(worth)}</span>`;
    } else if (p.kind === 'show') {
      pics = `<img class="shopStage" src="${isBackdrop(p.show)}" style="filter:${p.show.tint}" alt=""><b class="shopFx">${p.show.effect.icon}</b>`;
    } else if (p.kind === 'coins') {
      pics = `<span class="shopCoins n${IS_SHOP_COINS.findIndex((c) => c.id === p.id)}">${'<img src="tour-loop/assets/ui/coin.webp" alt="">'.repeat(IS_SHOP_COINS.findIndex((c) => c.id === p.id) + 1)}</span>`;
    } else if (p.kind === 'city') {
      pics = p.cities.map((id) => {
        const c = IS_CITIES.find((x) => x.id === id);
        return `<span class="shopCity"><img src="tour-loop/assets/city/${c.banner}.webp" alt=""><small>&#9835; ${TL_SONGS[c.song].name} &middot; ${TL_THEMES[c.vibe].label}</small></span>`;
      }).join('');
    }
    return `<div class="shopCard ${p.kind} ${own ? 'own' : ''}" data-p="${p.id}" style="--c:${p.color || '#ff4fa3'}">${tag}
      <div class="shopPics">${pics}</div><b class="shopName">${p.name}</b>${extra}${buy}</div>`;
  },

  // ---- buying: the parent gate, then the store's sheet, then the goods
  ask(p) {
    if (!p || this.owned(p)) return;
    this.gateOpen(() => this.sheet(p));
  },
  gateOpen(then) {
    const want = Array.from({ length: IS_GATE.digits }, () => 1 + Math.floor(Math.random() * 9));
    this.gate = { want, got: [], then };
    const keys = Array.from({ length: 9 }, (_, i) => `<button class="gateKey" data-k="${i + 1}">${i + 1}</button>`).join('');
    TlUI.popup(`<div class="title">Grown-ups only</div>
      <p class="gateAsk">Tap the numbers: <b>${want.map((n) => IS_GATE.words[n].toUpperCase()).join(', ')}</b></p>
      <div class="gateDots">${want.map(() => '<i></i>').join('')}</div>
      <div class="gateKeys" id="gateKeys">${keys}</div>
      <div class="popBtns"><button class="btn violet" id="gateNo">Back</button></div>`, { gateNo: () => { this.gate = null; TlUI.closePopup(); } });
    $('gateKeys').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) this.gateTap(+b.dataset.k); };
  },
  gateTap(n) {
    const g = this.gate;
    if (!g) return;
    if (g.want[g.got.length] !== n) { TlAudio.sfxNo(); this.gateOpen(g.then); return; }   // wrong: a new question
    TlAudio.sfxTap();
    g.got.push(n);
    [...document.querySelectorAll('.gateDots i')].forEach((d, k) => d.classList.toggle('on', k < g.got.length));
    if (g.got.length === g.want.length) { this.gate = null; g.then(); }
  },
  // Stands in for the platform's purchase sheet.
  sheet(p) {
    TlUI.popup(`<div class="title">${p.name}</div>
      <p class="sheetPrice">${p.price}</p>
      <p class="sheetNote">Prototype: no real payment is taken.</p>
      <div class="popBtns"><button class="btn violet" id="sheetNo">Cancel</button><button class="btn" id="sheetBuy">Buy</button></div>`, {
      sheetNo: () => TlUI.closePopup(),
      sheetBuy: () => this.grant(p),
    });
  },
  grant(p) {
    IsSave.buyIap(p);
    TlAudio.sfxCoin();
    TlAudio.sfxCheer();
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.1, 60);
    const what = p.kind === 'coins' ? `<div class="reward"><img class="rwIco" src="${IS_WALLET.coin}" alt="">+${isFmt(p.coins)}</div>`
      : p.kind === 'city' ? p.cities.map((id) => `<img class="shopGotCity" src="tour-loop/assets/city/${IS_CITIES.find((c) => c.id === id).banner}.webp" alt="">`).join('')
        : p.kind === 'show' ? IsRewards.newHtml(p.ids)
          : `<div class="shopGotPics">${p.ids.map((id) => `<img src="${IsCloset.icon(IsCloset.byId[id])}" alt="">`).join('')}</div>`;
    TlUI.popup(`<div class="title">Yay! ${p.name}!</div><div class="rewards shopGot">${what}</div>
      <div class="popBtns"><button class="btn" id="gotOk">OK!</button></div>`, { gotOk: () => { TlUI.closePopup(); this.render(); } });
    IsWallet.render(null);
    this.render();
  },

  state() {
    return { on: this.on, tab: this.tab, iap: IsSave.d.iap.slice(), coins: IsSave.d.coins, gate: this.gate && this.gate.want.slice(), products: this.products.map((p) => ({ id: p.id, own: this.owned(p) })) };
  },
};

// A My Show place: a tour city, or a shop show pack (its room re-lit, its own effect).
function isPlace(id) { return IS_CITIES.find((c) => c.id === id) || IS_SHOP_SHOWS.find((s) => s.id === id) || null; }
