// fandom.js — the fan club: the group's popularity. Fans are never spent: every fan won at a concert
// joins the club (IsSave.d.fans), and the club's size unlocks things to make (IS_FAN_UNLOCKS), each one
// used at concerts:
//   fandom   the fandom's name and colour: the crowd is called by it ("Starlights are waiting…")
//   stick    the official light stick (shape, glow): every fan in the crowd waves it
//   banner   fans bring banners with a slogan to every show
//   deluxe   more light stick shapes and a rainbow glow
// On screen: the hub's fan club card (fans, the bar to the next unlock, NEW! when one is ready to make),
// the fan club popup (the road of unlocks), the results' bar, a popup in the hub when one opens, and a
// maker screen per unlock (body[data-phase=fanMake]; laid out as the onboarding's name and logo makers).

const IS_FAN_UNLOCKS = [
  { id: 'fandom', fans: 500, name: 'Fandom name', say: 'Give your fans a name!' },
  { id: 'stick', fans: 1500, name: 'Light stick', say: 'Design the light stick fans wave at shows!' },
  { id: 'banner', fans: 4000, name: 'Fan banners', say: 'Fans bring banners to every show!' },
  { id: 'deluxe', fans: 8000, name: 'Deluxe stick', say: 'New light stick shapes and a rainbow glow!' },
];
const IS_FANDOM_WORDS = [
  ['Star', 'Moon', 'Honey', 'Candy', 'Sunny', 'Cloud', 'Dream', 'Lucky', 'Pixie', 'Sugar'],
  ['lights', 'hearts', 'bunnies', 'drops', 'beams', 'wishes', 'petals', 'sparks', 'buds', 'bears'],
];
const IS_FANDOM_COLORS = [
  { id: 'pink', c: '#ff6fb5' }, { id: 'lilac', c: '#a77bff' }, { id: 'sky', c: '#4fc3ff' },
  { id: 'mint', c: '#3fe0b0' }, { id: 'lemon', c: '#ffd23f' }, { id: 'peach', c: '#ff9a6b' },
];
const IS_RAINBOW = { id: 'rainbow', c: '#ff5c8a' };   // the deluxe glow (its hue turns)
// Light stick tops, drawn in a 100x100 box.
const IS_STICK_SHAPES = {
  heart: 'M50 90C20 68 5 52 5 32C5 17 16 7 30 7c10 0 16 6 20 13c4-7 10-13 20-13c14 0 25 10 25 25c0 20-15 36-45 58Z',
  star: 'M50 3l12 32 34 1-27 21 10 34-29-20-29 20 10-34L4 36l34-1Z',
  round: 'M50 8a42 42 0 1 0 .01 0Z',
  moon: 'M64 6A44 44 0 1 0 94 70A36 36 0 1 1 64 6Z',
  crown: 'M8 84L13 26l21 26L50 12l16 40 21-26 5 58Z',
  bunny: 'M33 4c-9 0-11 16-6 36A32 32 0 1 0 73 40c5-20 3-36-6-36s-11 14-11 26a32 32 0 0 0-12 0c0-12-2-26-11-26Z',
};
const IS_STICK_BASIC = ['heart', 'star', 'round', 'moon'];
const IS_STICK_DELUXE = ['crown', 'bunny'];
const IS_BANNER_SLOGANS = [
  (g) => `We &#9829; ${g}!`, (g) => `${g} fighting!`, (g) => `Shine on, ${g}!`,
  () => `${isMeName()}, you're a star!`, () => 'Best idols ever!', (g) => `Saranghae ${g}!`,
];
const IS_FANDOM = {
  bannerAt: 0.25,                 // the share of the crowd won when the banners go up
  bannerSpots: [0.22, 0.52, 0.8], // across the crowd
};

function isFanColor(id) { return id === 'rainbow' ? IS_RAINBOW : isObFind(IS_FANDOM_COLORS, id); }
// A light stick, its top over a handle; `glow` its colour (rainbow: the hue turns, by CSS).
function isStickSvg(shape, colorId, cls = '') {
  const c = isFanColor(colorId).c;
  return `<svg class="lstick ${colorId === 'rainbow' ? 'rainbow' : ''} ${cls}" viewBox="0 0 100 210" style="--g:${c}">`
    + `<rect x="41" y="96" width="18" height="108" rx="8" fill="#f4eefc"/><rect x="36" y="92" width="28" height="12" rx="5" fill="#d9c9f5"/>`
    + `<path d="${IS_STICK_SHAPES[shape] || IS_STICK_SHAPES.heart}" fill="${c}" stroke="#fff" stroke-width="5" stroke-opacity=".75"/></svg>`;
}
function isBannerHtml(sloganIdx, colorId, cls = '') {
  const c = isFanColor(colorId).c;
  const text = (IS_BANNER_SLOGANS[sloganIdx] || IS_BANNER_SLOGANS[0])(isGroupName());
  return `<div class="fanBanner ${cls}" style="--b:${c}"><i class="pole l"></i><i class="pole r"></i><span>${text}</span></div>`;
}

const IsFandom = {
  kind: null,         // the maker open ('fandom' | 'stick' | 'banner'), or null
  tab: null,
  from: 'hub',        // where the maker goes back to

  init() {
    $('fmDone').onclick = () => { TlAudio.sfxNice(); this.closeMaker(); };
    $('fmDice').onclick = () => this.dice();
    $('fmTabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { TlAudio.sfxTap(); this.openTab(b.dataset.tab); } };
    $('fmBody').onclick = (e) => { const b = e.target.closest('[data-key]'); if (b) this.choose(b.dataset.key, b.dataset.id); };
    $('hubFans').onclick = () => { TlAudio.sfxTap(); this.openClub(); };
  },

  // ---- what the club has reached
  has(id) { return IsSave.d.fans >= IS_FAN_UNLOCKS.find((u) => u.id === id).fans; },
  next() { return IS_FAN_UNLOCKS.find((u) => IsSave.d.fans < u.fans) || null; },
  // The share of the way from the last unlock to the next (1 when all are reached).
  progress(fans = IsSave.d.fans) {
    const i = IS_FAN_UNLOCKS.findIndex((u) => fans < u.fans);
    if (i < 0) return 1;
    const from = i ? IS_FAN_UNLOCKS[i - 1].fans : 0;
    return (fans - from) / (IS_FAN_UNLOCKS[i].fans - from);
  },
  // Unlocks reached but never opened in their maker (deluxe opens the stick's maker).
  ready() { return IS_FAN_UNLOCKS.filter((u) => this.has(u.id) && !IsSave.d.fandom.made.includes(u.id)); },
  name() { return this.has('fandom') && IsSave.d.fandom.made.includes('fandom') ? isFandomName() : null; },
  // The concert's look: the crowd's light stick and banners, or null for each not unlocked yet.
  concertLook() {
    const f = IsSave.d.fandom;
    return {
      name: this.name(),
      stick: this.has('stick') ? { shape: f.stick, color: f.stickColor } : null,
      banner: this.has('banner') ? { slogan: f.slogan, color: f.bannerColor } : null,
    };
  },

  icon(id) {
    const f = IsSave.d.fandom;
    if (id === 'fandom') return `<i class="fdBadge" style="--b:${isFanColor(f.color).c}"></i>`;
    if (id === 'stick') return isStickSvg(f.stick, f.stickColor === 'rainbow' ? 'pink' : f.stickColor, 'icon');
    if (id === 'banner') return isBannerHtml(f.slogan, f.bannerColor, 'icon');
    return isStickSvg('crown', 'rainbow', 'icon');
  },

  // ---- the hub's card
  renderCard() {
    const d = IsSave.d;
    const n = this.next();
    const ready = this.ready().length > 0;
    $('hubFans').classList.toggle('new', ready);
    $('hubFans').innerHTML = `<span class="fcTop"><img src="${IS_WALLET.heart}" alt=""><b data-w="fans">${isFmt(d.fans)}</b><small>${this.name() || 'fans'}</small></span>
      <span class="fcBar"><i style="width:${Math.round(this.progress() * 100)}%"></i></span>
      <span class="fcNext">${n ? `${this.icon(n.id)}<em>${n.name} at ${isFmt(n.fans)}</em>` : '<em>Every unlock reached!</em>'}</span>
      ${ready ? '<b class="fcNew">NEW!</b>' : ''}`;
  },

  // ---- the fan club popup: the road of unlocks
  openClub() {
    const d = IsSave.d;
    const nodes = IS_FAN_UNLOCKS.map((u) => {
      const got = this.has(u.id);
      const isNext = this.next() === u;
      const st = got ? 'got' : isNext ? 'next' : 'locked';
      const act = got ? `<button class="btn ${this.ready().includes(u) ? '' : 'violet'} fcGo" data-make="${u.id}">${this.ready().includes(u) ? 'Make it!' : 'Edit'}</button>`
        : isNext ? `<span class="fcBar"><i style="width:${Math.round(this.progress() * 100)}%"></i></span><small>${isFmt(u.fans - d.fans)} more fans</small>`
          : `<small><i class="fcLock"></i>${isFmt(u.fans)} fans</small>`;
      return `<div class="fcNode ${st}"><div class="fcIco">${this.icon(u.id)}</div><b>${u.name}</b><em>${isFmt(u.fans)} &#9829;</em>${act}</div>`;
    }).join('<i class="fcLink"></i>');
    TlUI.popup(`<div class="title">${this.name() ? `The ${this.name()}` : 'Fan club'}</div>
      <div class="fcCount"><img src="${IS_WALLET.heart}" alt=""><b>${isFmt(d.fans)}</b> fans love ${isGroupName()}</div>
      <div class="fcRoad">${nodes}</div>
      <p class="fcSay">Fans never leave! Win more at concerts to unlock more.</p>
      <div class="popBtns"><button class="btn" id="fcOk">OK!</button></div>`, { fcOk: () => TlUI.closePopup() });
    for (const b of document.querySelectorAll('[data-make]')) b.onclick = (e) => { e.stopPropagation(); TlAudio.sfxTap(); TlUI.closePopup(); this.openMaker(b.dataset.make); };
  },

  // In the hub: an unlock reached and not announced yet gets its popup.
  announce() {
    const u = IS_FAN_UNLOCKS.find((x) => this.has(x.id) && !IsSave.d.fandom.seen.includes(x.id));
    if (!u) return false;
    IsSave.setFandom({ seen: [...IsSave.d.fandom.seen, u.id] });
    TlUI.popup(`<div class="fcUnlockTag">UNLOCKED!</div>
      <div class="fcIco big">${this.icon(u.id)}</div>
      <div class="title">${u.name}</div>
      <p>${u.say}</p>
      <div class="fcCount small"><img src="${IS_WALLET.heart}" alt="">${isFmt(IsSave.d.fans)} fans</div>
      <div class="popBtns"><button class="btn violet" id="fuLater">Later</button><button class="btn" id="fuMake">Let's make it! &#10024;</button></div>`, {
      fuLater: () => { TlUI.closePopup(); this.renderCard(); },
      fuMake: () => { TlUI.closePopup(); this.openMaker(u.id); },
    });
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 70);
    TlAudio.sfxPerfect();
    TlAudio.sfxCheer();
    return true;
  },

  // ---- the makers
  openMaker(id) {
    const kind = id === 'deluxe' ? 'stick' : id;
    this.kind = kind;
    if (!IsSave.d.fandom.made.includes(id)) IsSave.setFandom({ made: [...IsSave.d.fandom.made, id] });
    if (kind === 'stick' && this.has('deluxe') && !IsSave.d.fandom.made.includes('deluxe')) IsSave.setFandom({ made: [...IsSave.d.fandom.made, 'deluxe'] });
    IsHub.leave();
    TlUI.closePopup();
    document.body.dataset.phase = 'fanMake';
    TlIdols.hideAll();
    const T = { fandom: ['Name your fandom', 'Your fans\' name and colour'], stick: ['Light stick', 'The crowd waves it at every show'], banner: ['Fan banners', 'Fans hold them up at your shows'] }[kind];
    $('fmTitle').textContent = T[0];
    $('fmSub').textContent = T[1];
    const tabs = { fandom: [['name', 'Name'], ['colour', 'Colour']], stick: [['shape', 'Shape'], ['glow', 'Glow']], banner: [['slogan', 'Slogan'], ['colour', 'Colour']] }[kind];
    $('fmTabs').innerHTML = tabs.map(([k, l]) => `<button class="idbTab" data-tab="${k}">${l}</button>`).join('');
    this.preview();
    this.openTab(tabs[0][0]);
  },
  closeMaker() {
    this.kind = null;
    IsHub.enter();
  },
  preview(pop) {
    const f = IsSave.d.fandom;
    const p = $('fmPreview');
    if (this.kind === 'fandom') {
      p.innerHTML = `<div class="fmFandom" style="--b:${isFanColor(f.color).c}"><i class="fdBadge big"></i><b>${isFandomName()}</b><small>Fans of ${isGroupName()}</small></div>`;
    } else if (this.kind === 'stick') {
      p.innerHTML = `<div class="fmStick">${isStickSvg(f.stick, f.stickColor, 'big')}</div>`;
    } else {
      p.innerHTML = `<div class="fmBanner">${isBannerHtml(f.slogan, f.bannerColor, 'big')}</div>`;
    }
    if (pop) tlReplay(p.firstElementChild, 'pop');
  },
  openTab(tab) {
    this.tab = tab;
    for (const b of $('fmTabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    const f = IsSave.d.fandom;
    const card = (key, id, html, on, cls = '') => `<button class="idbCard ${cls}${on ? ' on' : ''}" data-key="${key}" data-id="${id}">${html}</button>`;
    const colours = (key, list) => list.map((c) => card(key, c.id, `<i class="sw ${c.id === 'rainbow' ? 'rainbow' : ''}" style="background:${c.c}"></i>`, f[key] === c.id)).join('');
    let html = '';
    if (tab === 'name') {
      const col = (i, key) => `<div><h4>${i ? 'SECOND' : 'FIRST'}</h4><div class="idbGrid">${IS_FANDOM_WORDS[i].map((w) => card(key, w, w, f[key] === w, 'word')).join('')}</div></div>`;
      $('fmBody').innerHTML = `<div class="idWords">${col(0, 'w1')}${col(1, 'w2')}</div>`;
      return;
    }
    if (tab === 'colour' && this.kind === 'fandom') html = colours('color', IS_FANDOM_COLORS);
    else if (tab === 'colour') html = colours('bannerColor', IS_FANDOM_COLORS);
    else if (tab === 'glow') html = colours('stickColor', this.has('deluxe') ? [...IS_FANDOM_COLORS, IS_RAINBOW] : IS_FANDOM_COLORS);
    else if (tab === 'shape') {
      const shapes = this.has('deluxe') ? [...IS_STICK_BASIC, ...IS_STICK_DELUXE] : IS_STICK_BASIC;
      html = shapes.map((s) => card('stick', s, isStickSvg(s, f.stickColor, 'card'), f.stick === s)).join('')
        + (this.has('deluxe') ? '' : IS_STICK_DELUXE.map(() => `<div class="idbCard locked"><i class="fcLock"></i><small>${isFmt(IS_FAN_UNLOCKS[3].fans)}</small></div>`).join(''));
    } else if (tab === 'slogan') html = IS_BANNER_SLOGANS.map((s, i) => card('slogan', i, `<span>${s(isGroupName())}</span>`, f.slogan === i, 'slogan')).join('');
    $('fmBody').innerHTML = `<div class="idbGrid">${html}</div>`;
  },
  choose(key, id) {
    IsSave.setFandom({ [key]: key === 'slogan' ? +id : id });
    for (const c of $('fmBody').querySelectorAll(`.idbCard[data-key="${key}"]`)) {
      const on = c.dataset.id === String(id);
      c.classList.toggle('on', on);
      if (on) tlReplay(c, 'pop');
    }
    if (key === 'stickColor') this.openTab(this.tab);   // the shapes redrawn in the new glow
    TlAudio.sfxWear();
    this.preview(true);
  },
  dice() {
    const pick = isObPick;
    if (this.kind === 'fandom') IsSave.setFandom({ w1: pick(IS_FANDOM_WORDS[0]), w2: pick(IS_FANDOM_WORDS[1]), color: pick(IS_FANDOM_COLORS).id });
    else if (this.kind === 'stick') {
      const shapes = this.has('deluxe') ? [...IS_STICK_BASIC, ...IS_STICK_DELUXE] : IS_STICK_BASIC;
      const cols = this.has('deluxe') ? [...IS_FANDOM_COLORS, IS_RAINBOW] : IS_FANDOM_COLORS;
      IsSave.setFandom({ stick: pick(shapes), stickColor: pick(cols).id });
    } else IsSave.setFandom({ slogan: Math.floor(Math.random() * IS_BANNER_SLOGANS.length), bannerColor: pick(IS_FANDOM_COLORS).id });
    tlReplay($('fmDice'), 'roll');
    TlAudio.sfxWear();
    this.preview(true);
    this.openTab(this.tab);
  },

  state() { return { fans: IsSave.d.fans, next: this.next()?.id || null, ready: this.ready().map((u) => u.id), maker: this.kind, fandom: IsSave.d.fandom }; },
};

function isFandomName(f = IsSave.d.fandom) { return `${f.w1}${f.w2}`; }
