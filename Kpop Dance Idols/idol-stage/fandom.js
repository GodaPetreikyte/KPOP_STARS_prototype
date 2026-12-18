// fandom.js — the fan club: the group's popularity. Fans are never spent: every fan won at a concert
// joins the club (IsSave.d.fans), and the club's size unlocks things to make (IS_FAN_UNLOCKS):
//   fandom   the fandom's name and colour: the crowd is called by it ("Starlights are waiting…")
//   stick    the official light stick (every shape, every glow, the rainbow too): every fan in the crowd waves it
//   poster   the poster maker, a sticker book: up to IS_POSTER.max posters (paper, stickers dragged where
//            you like, words); they hang on the lounge's walls (IS_POSTER.spots) and fans hold them up at shows
//   tee      the fan T-shirt (colour, back print, style): every won fan in the crowd wears it
// On screen: the hub's fan club card (fans, the bar to the next unlock, NEW! when one is ready to make),
// the fan club popup (the road of unlocks), the results' bar, a popup in the hub when one opens, and a
// maker screen per unlock (body[data-phase=fanMake]; laid out as the onboarding's name and logo makers).

const IS_FAN_UNLOCKS = [
  { id: 'fandom', fans: 500, name: 'Fandom name', say: 'Give your fans a name!' },
  { id: 'stick', fans: 1500, name: 'Light stick', say: 'Design the light stick fans wave at shows!' },
  { id: 'poster', fans: 4000, name: 'Poster maker', say: 'Make posters with stickers and hang them at home!' },
  { id: 'tee', fans: 8000, name: 'Fan T-shirt', say: 'Design the T-shirt your fans wear to shows!' },
];
const IS_FANDOM_WORDS = [
  ['Star', 'Moon', 'Honey', 'Candy', 'Sunny', 'Cloud', 'Dream', 'Lucky', 'Pixie', 'Sugar'],
  ['lights', 'hearts', 'bunnies', 'drops', 'beams', 'wishes', 'petals', 'sparks', 'buds', 'bears'],
];
const IS_FANDOM_COLORS = [
  { id: 'pink', c: '#ff6fb5' }, { id: 'lilac', c: '#a77bff' }, { id: 'sky', c: '#4fc3ff' },
  { id: 'mint', c: '#3fe0b0' }, { id: 'lemon', c: '#ffd23f' }, { id: 'peach', c: '#ff9a6b' },
];
const IS_RAINBOW = { id: 'rainbow', c: '#ff5c8a' };   // the rainbow glow (its hue turns)
// Light stick tops, drawn in a 100x100 box (the T-shirt's prints use them too).
const IS_STICK_SHAPES = {
  heart: 'M50 90C20 68 5 52 5 32C5 17 16 7 30 7c10 0 16 6 20 13c4-7 10-13 20-13c14 0 25 10 25 25c0 20-15 36-45 58Z',
  star: 'M50 3l12 32 34 1-27 21 10 34-29-20-29 20 10-34L4 36l34-1Z',
  round: 'M50 8a42 42 0 1 0 .01 0Z',
  moon: 'M64 6A44 44 0 1 0 94 70A36 36 0 1 1 64 6Z',
  crown: 'M8 84L13 26l21 26L50 12l16 40 21-26 5 58Z',
  bunny: 'M33 4c-9 0-11 16-6 36A32 32 0 1 0 73 40c5-20 3-36-6-36s-11 14-11 26a32 32 0 0 0-12 0c0-12-2-26-11-26Z',
};
const IS_STICK_GLOWS = [...IS_FANDOM_COLORS, IS_RAINBOW];
// Words for a poster (g: the group's name); -1 is none.
const IS_POSTER_WORDS = [
  (g) => `We &#9829; ${g}!`, (g) => `${g} fighting!`, (g) => `Shine on, ${g}!`,
  () => `${isMeName()}, you're a star!`, () => 'Best idols ever!', (g) => `Saranghae ${g}!`,
];
// Poster papers: a plain colour, or a pattern (CSS backgrounds; cqw is the poster's width).
const IS_POSTER_PAPERS = [
  { id: 'pink', bg: '#ffb8dc' }, { id: 'lilac', bg: '#d6c2ff' }, { id: 'sky', bg: '#b8e6ff' },
  { id: 'mint', bg: '#b6f2dd' }, { id: 'lemon', bg: '#fff1a6' }, { id: 'peach', bg: '#ffd0b8' },
  { id: 'dots', bg: 'radial-gradient(circle, #fff 22%, transparent 25%) 0 0 / 14cqw 14cqw, #ff9fcf' },
  { id: 'stripes', bg: 'repeating-linear-gradient(135deg, #c9b2ff 0 7cqw, #ebe2ff 7cqw 14cqw)' },
  { id: 'sunset', bg: 'linear-gradient(180deg, #ffb3d9, #c9b2ff 55%, #9fd8ff)' },
  { id: 'night', bg: 'radial-gradient(circle, #fff 6%, transparent 9%) 0 0 / 17cqw 17cqw, linear-gradient(180deg, #3b2a7a, #7a4fd0)' },
];
// Stickers: the charms, the girls' faces, the fandom's badge and its light stick.
const IS_STICKERS = [
  ...['hearts', 'star', 'crown', 'rainbow', 'moon', 'cloud', 'gemheart', 'wingheart', 'stareyes', 'cool', 'wand', 'lolly', 'bear', 'bee', 'alien'].map((c) => `c:${c}`),
  'f:luna', 'f:mina', 'f:sora', 'badge', 'stick',
];
const IS_POSTER = {
  max: 3,          // posters
  stickers: 12,    // stickers on one poster
  sizes: [0.6, 0.8, 1, 1.3, 1.7],   // a sticker's scales (its `z` is an index)
  turn: 20,        // degrees per turn
  // The lounge's walls (its image px, TL_HUB_ROOM): poster k hangs at spot k (x, y its centre, w its
  // width; 3:4). The star panel, one taped to the window, one from the balcony: all inside what a 2.2:1
  // phone (the top cut) and a 4:3 tablet (the sides cut, room x 200-1400) show.
  spots: [{ x: 1040, y: 410, w: 118 }, { x: 700, y: 300, w: 84 }, { x: 1250, y: 272, w: 84 }],
};
// The fan T-shirt: colours, the print on its back, its style.
const IS_TEE_COLORS = [...IS_FANDOM_COLORS, { id: 'white', c: '#f7f2ff' }, { id: 'ink', c: '#3b2b66' }];
const IS_TEE_PRINTS = ['heart', 'star', 'moon', 'crown', 'bunny', 'name'];
const IS_TEE_STYLES = ['plain', 'stripe', 'raglan', 'dots'];
const IS_FANDOM = {
  posterAt: 0.25,                 // the share of the crowd won when the fans hold up the posters
  posterSpots: [0.22, 0.52, 0.8], // across the crowd
};

function isFanColor(id) { return id === 'rainbow' ? IS_RAINBOW : isObFind(IS_FANDOM_COLORS, id); }
// A light stick, its top over a handle; `glow` its colour (rainbow: the hue turns, by CSS).
function isStickSvg(shape, colorId, cls = '') {
  const c = isFanColor(colorId).c;
  return `<svg class="lstick ${colorId === 'rainbow' ? 'rainbow' : ''} ${cls}" viewBox="0 0 100 210" style="--g:${c}">`
    + `<rect x="41" y="96" width="18" height="108" rx="8" fill="#f4eefc"/><rect x="36" y="92" width="28" height="12" rx="5" fill="#d9c9f5"/>`
    + `<path d="${IS_STICK_SHAPES[shape] || IS_STICK_SHAPES.heart}" fill="${c}" stroke="#fff" stroke-width="5" stroke-opacity=".75"/></svg>`;
}

// A sticker's picture (HTML).
function isStickerHtml(id) {
  const f = IsSave.d.fandom;
  if (id.startsWith('c:')) return `<img src="onboard/assets/charms/${id.slice(2)}.webp" alt="">`;
  if (id.startsWith('f:')) return `<img class="face" src="${IS_FACES[id.slice(2)]}" alt="">`;
  if (id === 'badge') return `<i class="fdBadge" style="--b:${isFanColor(f.color).c}"></i>`;
  return isStickSvg(f.stick, f.stickColor, 'sticker');
}
// A poster (HTML): its paper, stickers and words; sized by its box (cqw: its width). sel: a selected sticker's index.
function isPosterHtml(p, cls = '', sel = -1) {
  const paper = isObFind(IS_POSTER_PAPERS, p?.paper) || IS_POSTER_PAPERS[0];
  const st = (p?.st || []).map((s, k) => `<span class="pSticker ${k === sel ? 'sel' : ''}" data-k="${k}" style="left:${(s.x * 100).toFixed(1)}%;top:${(s.y * 100).toFixed(1)}%;`
    + `--z:${IS_POSTER.sizes[s.z] ?? 1};rotate:${s.r || 0}deg">${isStickerHtml(s.id)}</span>`).join('');
  const words = p?.words >= 0 && IS_POSTER_WORDS[p.words] ? `<b class="pWords">${IS_POSTER_WORDS[p.words](isGroupName())}</b>` : '';
  return `<div class="poster ${cls}"><div class="pPaper" style="background:${paper.bg}"></div>${st}${words}</div>`;
}
// The T-shirt seen from the back (SVG, a 100x100 box): its colour, style and print.
function isTeeSvg(t, cls = '') {
  const col = (isObFind(IS_TEE_COLORS, t.color) || IS_TEE_COLORS[0]).c;
  const ink = t.color === 'white' ? isFanColor(IsSave.d.fandom.color).c : '#fff';
  const body = 'M30 8L42 4Q50 12 58 4L70 8L94 24L84 42L74 36L74 96L26 96L26 36L16 42L6 24Z';
  const style = {
    stripe: `<rect x="26" y="52" width="48" height="12" fill="${ink}" opacity=".9"/>`,
    raglan: `<path d="M30 8L6 24L16 42L26 36Z M70 8L94 24L84 42L74 36Z" fill="${ink}" opacity=".9"/>`,
    dots: [[34, 70], [50, 84], [66, 70], [38, 88], [62, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${ink}" opacity=".8"/>`).join(''),
  }[t.style] || '';
  const print = t.print === 'name'
    ? `<text x="50" y="44" text-anchor="middle" font-size="9" font-weight="900" fill="${ink}" font-family="inherit">${isFandomName().toUpperCase()}</text><text x="50" y="72" text-anchor="middle" font-size="24" font-weight="900" fill="${ink}" font-family="inherit">07</text>`
    : `<path d="${IS_STICK_SHAPES[t.print] || IS_STICK_SHAPES.heart}" fill="${ink}" transform="translate(36 30) scale(.28)"/>`;
  return `<svg class="tee ${cls}" viewBox="0 0 100 100"><path d="${body}" fill="${col}" stroke="rgba(40,10,90,.35)" stroke-width="1.5"/>${style}${print}</svg>`;
}

const IsFandom = {
  kind: null,         // the maker open ('fandom' | 'stick' | 'poster' | 'tee'), or null
  tab: null,
  pi: 0,              // the poster being made (its index)
  sel: -1,            // the poster's selected sticker, or -1
  drag: null,         // a sticker being dragged: { k, id (pointer), x0, y0, sx, sy, moved }
  wallKey: '',        // the hub's posters as last hung (rehung when the room's fit changes)

  init() {
    $('fmDone').onclick = () => { TlAudio.sfxNice(); this.closeMaker(); };
    $('fmDice').onclick = () => this.dice();
    $('fmTabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { TlAudio.sfxTap(); this.openTab(b.dataset.tab); } };
    $('fmBody').onclick = (e) => { const b = e.target.closest('[data-key]'); if (b) this.choose(b.dataset.key, b.dataset.id); };
    $('fmPreview').addEventListener('pointerdown', (e) => this.posterDown(e));
    window.addEventListener('pointermove', (e) => this.posterMove(e));
    window.addEventListener('pointerup', (e) => this.posterUp(e));
    window.addEventListener('pointercancel', (e) => this.posterUp(e));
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
  // Unlocks reached but never opened in their maker.
  ready() { return IS_FAN_UNLOCKS.filter((u) => this.has(u.id) && !IsSave.d.fandom.made.includes(u.id)); },
  name() { return this.has('fandom') && IsSave.d.fandom.made.includes('fandom') ? isFandomName() : null; },
  // The posters made (the hub's walls, the crowd), once the maker is unlocked.
  posters() { return this.has('poster') ? IsSave.d.fandom.posters : []; },
  // The concert's look: the crowd's light stick, posters and T-shirt, or null for each not unlocked yet.
  concertLook() {
    const f = IsSave.d.fandom;
    return {
      name: this.name(),
      stick: this.has('stick') ? { shape: f.stick, color: f.stickColor } : null,
      posters: this.posters().length ? this.posters() : null,
      tee: this.has('tee') && f.made.includes('tee') ? { color: f.teeColor, print: f.teePrint, style: f.teeStyle } : null,
    };
  },
  tee() { const f = IsSave.d.fandom; return { color: f.teeColor, print: f.teePrint, style: f.teeStyle }; },

  icon(id) {
    const f = IsSave.d.fandom;
    if (id === 'fandom') return `<i class="fdBadge" style="--b:${isFanColor(f.color).c}"></i>`;
    if (id === 'stick') return isStickSvg(f.stick, f.stickColor === 'rainbow' ? 'pink' : f.stickColor, 'icon');
    if (id === 'poster') return isPosterHtml(f.posters[0] || this.starter(), 'icon');
    return isTeeSvg(this.tee(), 'icon');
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
  openMaker(kind) {
    this.kind = kind;
    if (!IsSave.d.fandom.made.includes(kind)) IsSave.setFandom({ made: [...IsSave.d.fandom.made, kind] });
    if (kind === 'poster' && !IsSave.d.fandom.posters.length) this.newPoster();
    this.pi = 0;
    this.sel = -1;
    IsHub.leave();
    TlUI.closePopup();
    document.body.dataset.phase = 'fanMake';
    $('scrFanMake').dataset.kind = kind;
    TlIdols.hideAll();
    const T = {
      fandom: ['Name your fandom', 'Your fans\' name and colour'], stick: ['Light stick', 'The crowd waves it at every show'],
      poster: ['Poster maker', 'Stick stickers on! They hang at home'], tee: ['Fan T-shirt', 'Your fans wear it to every show'],
    }[kind];
    $('fmTitle').textContent = T[0];
    $('fmSub').textContent = T[1];
    const tabs = {
      fandom: [['name', 'Name'], ['colour', 'Colour']], stick: [['shape', 'Shape'], ['glow', 'Glow']],
      poster: [['stickers', 'Stickers'], ['paper', 'Paper'], ['words', 'Words']], tee: [['teeColor', 'Colour'], ['print', 'Print'], ['style', 'Style']],
    }[kind];
    $('fmTabs').innerHTML = tabs.map(([k, l]) => `<button class="idbTab" data-tab="${k}">${l}</button>`).join('');
    this.preview();
    this.openTab(tabs[0][0]);
  },
  closeMaker() {
    this.kind = null;
    this.drag = null;
    IsHub.enter();
  },
  preview(pop) {
    const f = IsSave.d.fandom;
    const p = $('fmPreview');
    if (this.kind === 'fandom') {
      p.innerHTML = `<div class="fmFandom" style="--b:${isFanColor(f.color).c}"><i class="fdBadge big"></i><b>${isFandomName()}</b><small>Fans of ${isGroupName()}</small></div>`;
    } else if (this.kind === 'stick') {
      p.innerHTML = `<div class="fmStick">${isStickSvg(f.stick, f.stickColor, 'big')}</div>`;
    } else if (this.kind === 'tee') {
      const fan = `<span class="fmFan">${isTeeSvg(this.tee())}</span>`;
      p.innerHTML = `<div class="fmTee">${isTeeSvg(this.tee(), 'big')}<div class="fmFans">${fan.repeat(5)}</div></div>`;
    } else {
      this.posterPreview();
      return;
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
    const P = f.posters[this.pi];
    if (tab === 'colour') html = colours('color', IS_FANDOM_COLORS);
    else if (tab === 'glow') html = colours('stickColor', IS_STICK_GLOWS);
    else if (tab === 'shape') html = Object.keys(IS_STICK_SHAPES).map((s) => card('stick', s, isStickSvg(s, f.stickColor, 'card'), f.stick === s)).join('');
    else if (tab === 'stickers') html = IS_STICKERS.map((id) => card('sticker', id, `<span class="stk">${isStickerHtml(id)}</span>`, false, 'stkCard')).join('');
    else if (tab === 'paper') html = IS_POSTER_PAPERS.map((x) => card('paper', x.id, `<i class="paperSw" style="background:${x.bg}"></i>`, P?.paper === x.id)).join('');
    else if (tab === 'words') {
      html = card('words', -1, '<span>No words</span>', !(P?.words >= 0), 'slogan')
        + IS_POSTER_WORDS.map((w, i) => card('words', i, `<span>${w(isGroupName())}</span>`, P?.words === i, 'slogan')).join('');
    } else if (tab === 'teeColor') html = colours('teeColor', IS_TEE_COLORS);
    else if (tab === 'print') html = IS_TEE_PRINTS.map((x) => card('teePrint', x, isTeeSvg({ ...this.tee(), print: x }, 'card'), f.teePrint === x)).join('');
    else if (tab === 'style') html = IS_TEE_STYLES.map((x) => card('teeStyle', x, isTeeSvg({ ...this.tee(), style: x }, 'card'), f.teeStyle === x)).join('');
    $('fmBody').innerHTML = `<div class="idbGrid">${html}</div>`;
  },
  choose(key, id) {
    if (key === 'sticker') { this.addSticker(id); return; }
    if (key === 'paper' || key === 'words') {
      this.editPoster((p) => { p[key] = key === 'words' ? +id : id; });
      this.markCards(key, id);
      TlAudio.sfxWear();
      return;
    }
    IsSave.setFandom({ [key]: id });
    this.markCards(key, id);
    if (key === 'stickColor' || key.startsWith('tee')) this.openTab(this.tab);   // the cards redrawn in the new look
    TlAudio.sfxWear();
    this.preview(true);
  },
  markCards(key, id) {
    for (const c of $('fmBody').querySelectorAll(`.idbCard[data-key="${key}"]`)) {
      const on = c.dataset.id === String(id);
      c.classList.toggle('on', on);
      if (on) tlReplay(c, 'pop');
    }
  },
  dice() {
    const pick = isObPick;
    if (this.kind === 'fandom') IsSave.setFandom({ w1: pick(IS_FANDOM_WORDS[0]), w2: pick(IS_FANDOM_WORDS[1]), color: pick(IS_FANDOM_COLORS).id });
    else if (this.kind === 'stick') IsSave.setFandom({ stick: pick(Object.keys(IS_STICK_SHAPES)), stickColor: pick(IS_STICK_GLOWS).id });
    else if (this.kind === 'tee') IsSave.setFandom({ teeColor: pick(IS_TEE_COLORS).id, teePrint: pick(IS_TEE_PRINTS), teeStyle: pick(IS_TEE_STYLES) });
    else {
      this.sel = -1;
      this.editPoster((p) => Object.assign(p, this.randomPoster()));
    }
    tlReplay($('fmDice'), 'roll');
    TlAudio.sfxWear();
    this.preview(true);
    this.openTab(this.tab);
  },

  // ---- the poster maker (a sticker book): pick a poster, tap a sticker to stick it on, drag it about,
  // drag it off the poster to peel it away; a tapped sticker gets turn, bigger, smaller and bin buttons.
  starter() { return { paper: 'pink', words: 0, st: [{ id: 'c:hearts', x: 0.28, y: 0.26, r: -12, z: 2 }, { id: 'c:star', x: 0.72, y: 0.4, r: 10, z: 3 }, { id: 'f:mina', x: 0.42, y: 0.58, r: 0, z: 3 }] }; },
  randomPoster() {
    const n = 3 + Math.floor(Math.random() * 4);
    const st = Array.from({ length: n }, () => ({ id: isObPick(IS_STICKERS), x: 0.15 + Math.random() * 0.7, y: 0.12 + Math.random() * 0.62, r: Math.round((Math.random() - 0.5) * 50), z: 1 + Math.floor(Math.random() * 3) }));
    return { paper: isObPick(IS_POSTER_PAPERS).id, words: Math.random() < 0.8 ? Math.floor(Math.random() * IS_POSTER_WORDS.length) : -1, st };
  },
  newPoster() {
    const list = IsSave.d.fandom.posters;
    if (list.length >= IS_POSTER.max) return false;
    IsSave.setFandom({ posters: [...list, list.length ? { paper: isObPick(IS_POSTER_PAPERS).id, words: -1, st: [] } : this.starter()] });
    return true;
  },
  // Changes the open poster (fn edits a copy) and saves it.
  editPoster(fn) {
    const list = IsSave.d.fandom.posters.map((p) => ({ ...p, st: p.st.map((s) => ({ ...s })) }));
    const p = list[this.pi];
    if (!p) return;
    fn(p);
    IsSave.setFandom({ posters: list });
    this.posterPreview();
  },
  addSticker(id) {
    const p = IsSave.d.fandom.posters[this.pi];
    if (!p) return;
    if (p.st.length >= IS_POSTER.stickers) { TlAudio.sfxNo(); tlReplay($('fmPreview').querySelector('.poster'), 'shake'); return; }
    this.editPoster((q) => { q.st.push({ id, x: 0.3 + Math.random() * 0.4, y: 0.25 + Math.random() * 0.4, r: Math.round((Math.random() - 0.5) * 30), z: 2 }); });
    this.sel = p.st.length;   // the new one (p is the old copy: its length is the new index)
    this.posterPreview();
    const el = $('fmPreview').querySelector(`.pSticker[data-k="${this.sel}"]`);
    if (el) tlReplay(el, 'pop');
    TlAudio.sfxSparkle();
  },
  posterPreview() {
    const list = IsSave.d.fandom.posters;
    const tabs = list.map((p, k) => `<button class="fmPosterTab ${k === this.pi ? 'on' : ''}" data-poster="${k}">${isPosterHtml(p, 'thumb')}</button>`).join('')
      + (list.length < IS_POSTER.max ? '<button class="fmPosterTab add" data-poster="new">+</button>' : '');
    const tools = [['turn', '&#8635;'], ['big', '&#10133;'], ['small', '&#10134;'], ['del', '&#128465;']].map(([a, t]) => `<button class="fmTool" data-tool="${a}">${t}</button>`).join('');
    $('fmPreview').innerHTML = `<div class="fmPosters">${tabs}</div><div class="fmPosterBox">${isPosterHtml(list[this.pi], 'big', this.sel)}</div>
      <div class="fmTools ${this.sel >= 0 ? 'on' : ''}">${tools}</div>`;
  },
  posterDown(e) {
    if (this.kind !== 'poster') return;
    const tab = e.target.closest('[data-poster]');
    if (tab) {
      TlAudio.sfxTap();
      if (tab.dataset.poster === 'new') { if (this.newPoster()) this.pi = IsSave.d.fandom.posters.length - 1; } else this.pi = +tab.dataset.poster;
      this.sel = -1;
      this.posterPreview();
      this.openTab(this.tab);
      return;
    }
    const tool = e.target.closest('[data-tool]');
    if (tool) { this.tool(tool.dataset.tool); return; }
    const el = e.target.closest('.pSticker');
    if (!el) {
      if (this.sel >= 0) { this.sel = -1; this.posterPreview(); }
      return;
    }
    e.preventDefault();
    const k = +el.dataset.k;
    const s = IsSave.d.fandom.posters[this.pi].st[k];
    this.drag = { k, id: e.pointerId, x0: e.clientX, y0: e.clientY, sx: s.x, sy: s.y, moved: false, el };
    el.classList.add('drag');
  },
  posterMove(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    const box = $('fmPreview').querySelector('.poster.big')?.getBoundingClientRect();
    if (!box) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    d.x = d.sx + dx / box.width;
    d.y = d.sy + dy / box.height;
    d.off = d.x < -0.08 || d.x > 1.08 || d.y < -0.08 || d.y > 1.08;   // off the poster: let go to peel it away
    d.el.style.left = `${(d.x * 100).toFixed(1)}%`;
    d.el.style.top = `${(d.y * 100).toFixed(1)}%`;
    d.el.classList.toggle('off', d.off);
  },
  posterUp(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    if (!d.moved) {   // a tap: select it (or let it go)
      TlAudio.sfxTap();
      this.sel = this.sel === d.k ? -1 : d.k;
      this.posterPreview();
      return;
    }
    if (d.off) { this.peel(d.k); return; }
    this.sel = d.k;
    this.editPoster((p) => { Object.assign(p.st[d.k], { x: Math.max(0, Math.min(1, d.x)), y: Math.max(0, Math.min(1, d.y)) }); });
    TlAudio.sfxWear();
  },
  peel(k) {
    this.sel = -1;
    this.editPoster((p) => { p.st.splice(k, 1); });
    TlAudio.sfxBack();
  },
  tool(a) {
    const k = this.sel;
    if (k < 0) return;
    if (a === 'del') { this.peel(k); return; }
    this.editPoster((p) => {
      const s = p.st[k];
      if (a === 'turn') s.r = ((s.r || 0) + IS_POSTER.turn + 180) % 360 - 180;
      if (a === 'big') s.z = Math.min(IS_POSTER.sizes.length - 1, (s.z ?? 2) + 1);
      if (a === 'small') s.z = Math.max(0, (s.z ?? 2) - 1);
    });
    const el = $('fmPreview').querySelector(`.pSticker[data-k="${k}"]`);
    if (el) tlReplay(el, 'pop');
    TlAudio.sfxTap();
  },

  // ---- the posters on the lounge's walls (#bgDeco: moved with the room by TlUI.bgZoom). Rehung when
  // they or the room's fit on screen change; called by IsHub.layout every frame.
  hangPosters() {
    const el = $('bgDeco');
    const list = this.posters();
    const { k, at } = IsHub.room();
    const st = $('stage');
    const key = `${JSON.stringify(list)}|${k.toFixed(4)}|${st.offsetLeft}|${st.offsetTop}|${window.innerWidth}x${window.innerHeight}`;
    if (key === this.wallKey) return;
    this.wallKey = key;
    el.innerHTML = list.slice(0, IS_POSTER.spots.length).map((p, i) => {
      const s = IS_POSTER.spots[i];
      const [x, y] = at(s.x, s.y);
      const w = s.w * k;
      return `<div class="wallPoster" style="left:${(x + st.offsetLeft).toFixed(1)}px;top:${(y + st.offsetTop).toFixed(1)}px;width:${w.toFixed(1)}px">${isPosterHtml(p, 'wall')}</div>`;
    }).join('');
  },

  state() { return { fans: IsSave.d.fans, next: this.next()?.id || null, ready: this.ready().map((u) => u.id), maker: this.kind, tab: this.tab, poster: this.pi, sel: this.sel, fandom: IsSave.d.fandom }; },
};

function isFandomName(f = IsSave.d.fandom) { return `${f.w1}${f.w2}`; }
