// wardrobe/main.js — boots wardrobe.html?gig= (or ?from=dorm): the trio on a small stage, dress the chosen girl.
// With a gig: the comeback brief first (ComebackBrief), then a live Style ★ meter for the gig's theme.

const WardrobePage = {
  gig: null,
  gigId: null,
  from: null,
  girl: 'singer',
  idols: {},

  build() {
    WardrobePage.gigId = Nav.param('gig');
    WardrobePage.from = Nav.param('from');
    const info = WardrobePage.gigId && Progress.gig(WardrobePage.gigId);
    WardrobePage.gig = info ? info.gig : null;
    const ui = document.getElementById('ui');
    WardrobePage.bar = UI.topBar({ home: true, });
    ui.appendChild(WardrobePage.bar.el);
    for (const g of GAME_DATA.girls) {
      WardrobePage.idols[g.id] = Rig.makeIdol(g.id, Save.data.currentLooks[g.id], { anim: GAME_DATA.anims.idle[0] });
    }
    if (WardrobePage.gig) WardrobePage.buildStyle(ui);
    ClosetPanel.build(ui);
    SavedLooks.build(ui);
    const go = WardrobePage.from === 'dorm'
      ? UI.el('button', 'big-btn green go-btn', { 'data-say': 'Back to the dorm', 'aria-label': 'Done', text: '✔' })
      : UI.el('button', 'big-btn green go-btn pulse', { 'data-say': 'Go on stage!', 'aria-label': 'Go on stage', text: '🎤 ▶' });
    UI.tap(go, () => WardrobePage.from === 'dorm' ? Nav.go('dorm.html') : Nav.go('stage.html', { gig: WardrobePage.gigId || 'harbor_1' }));
    ui.appendChild(go);
    // Tap a girl to dress her.
    document.getElementById('scene').addEventListener('pointerdown', ev => {
      for (const g of GAME_DATA.girls) {
        const b = WardrobePage.idols[g.id].box();
        if (ev.clientX > b.x && ev.clientX < b.x + b.w && ev.clientY > b.y && ev.clientY < b.y + b.h) { WardrobePage.select(g.id); return; }
      }
    });
    WardrobePage.layout();
    window.addEventListener('resize', WardrobePage.layout);
    WardrobePage.select('singer', true);
    UI.parentCorner();
    if (WardrobePage.gig && WardrobePage.from !== 'dorm' && Nav.param('brief') !== '0') ComebackBrief.open(WardrobePage.gig);
  },

  // Style box: the comeback's theme chips, Style ★ (0..5) with the score multiplier and a bar to the next star.
  buildStyle(ui) {
    const g = WardrobePage.gig;
    const box = UI.el('div', 'vibe-box');
    box.style.setProperty('--c', g.color);
    const chips = UI.el('div', 'vibe-chips');
    for (const v of g.vibe) chips.appendChild(UI.vibeChip(v));
    WardrobePage.starsEl = UI.el('div', 'style-stars', { 'data-say': 'Dress for the theme to get style stars!' });
    WardrobePage.nextEl = UI.el('div', 'style-next', null, UI.el('div', 'style-next-fill'));
    box.append(chips, UI.el('div', 'style-col', null, WardrobePage.starsEl, WardrobePage.nextEl));
    ui.appendChild(box);
    WardrobePage.lastStars = -1;
    WardrobePage.updateStyle();
  },

  updateStyle() {
    if (!WardrobePage.gig) return;
    const st = Progress.style(WardrobePage.gig.vibe), at = GAME_DATA.economy.styleStarAt;
    const el = WardrobePage.starsEl;
    el.innerHTML = '';
    for (let i = 0; i < 5; i++) el.appendChild(UI.el('span', 'ss' + (i < st.stars ? ' on' : ''), { text: '★' }));
    el.appendChild(UI.el('b', 'ss-mult' + (st.stars ? ' on' : ''), { text: '×' + st.mult.toFixed(1) }));
    const lo = st.stars ? at[st.stars - 1] : 15, hi = st.next || at[at.length - 1];
    WardrobePage.nextEl.firstChild.style.width = (st.next ? Math.max(0, Math.min(1, (st.points - lo) / (hi - lo))) * 100 : 100) + '%';
    if (WardrobePage.lastStars >= 0 && st.stars > WardrobePage.lastStars) {
      UI.bump(el); Sfx.sparkle();
      const r = el.getBoundingClientRect();
      UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 10, chars: ['★'], colors: ['#ffd54a', '#fff59d'] });
      UI.say('Style star!');
    }
    WardrobePage.lastStars = st.stars;
    WardrobePage.style = st;
  },

  // The chosen girl stands big in the middle of the little stage; the other two at the sides.
  layout() {
    const W = innerWidth, H = innerHeight, portrait = W < H;
    const stageW = portrait ? W : W * 0.56, floorY = portrait ? H * 0.52 : H * 0.84;
    WardrobePage.floorY = floorY;
    const order = GAME_DATA.girls.map(g => g.id).filter(id => id !== WardrobePage.girl);
    const main = WardrobePage.idols[WardrobePage.girl];
    main.x = stageW * 0.5; main.y = floorY; main.height = (portrait ? H * 0.42 : H * 0.7); main.z = 2;
    order.forEach((id, i) => {
      const idol = WardrobePage.idols[id];
      idol.x = stageW * (i === 0 ? 0.17 : 0.83); idol.y = floorY - H * 0.03; idol.height = main.height * 0.7; idol.z = 1;
    });
  },

  select(girlId, quiet) {
    WardrobePage.girl = girlId;
    document.body.style.setProperty('--girl', Progress.girl(girlId).color);
    WardrobePage.layout();
    ClosetPanel.render();
    SavedLooks.render();
    if (!quiet) {
      const idol = WardrobePage.idols[girlId];
      idol.oneShot(GAME_DATA.anims.cheer[1]);
      UI.say(Progress.girl(girlId).name);
    }
  },

  refreshIdol() {
    const idol = WardrobePage.idols[WardrobePage.girl];
    idol.setLook(Save.data.currentLooks[WardrobePage.girl]);
    WardrobePage.updateStyle();
  },

  wear(itemId) {
    const girl = WardrobePage.girl, slot = ClosetPanel.slot;
    Save.wear(girl, slot, itemId, null);
    WardrobePage.refreshIdol();
    const idol = WardrobePage.idols[girl];
    const poses = GAME_DATA.anims.cheer;
    if (!idol.busy()) idol.oneShot(poses[Math.floor(Math.random() * poses.length)]);
    const b = idol.box();
    UI.burst(b.x + b.w / 2, b.y + b.h * 0.45, { n: 8 });
    Sfx.pop();
    ClosetPanel.render();
  },

  tint(color) {
    const girl = WardrobePage.girl, slot = ClosetPanel.slot, entry = Save.data.currentLooks[girl][slot];
    Save.wear(girl, slot, entry.item, color);
    WardrobePage.refreshIdol();
    Sfx.sparkle();
    ClosetPanel.renderTints();
  },

  wearLook(look) {
    Save.setLook(WardrobePage.girl, look);
    WardrobePage.refreshIdol();
    WardrobePage.idols[WardrobePage.girl].oneShot(GAME_DATA.anims.cheer[2]);
    Sfx.whoosh();
    ClosetPanel.render();
  },

  // Boutique: Sparkles only (earned by playing). Not enough → a wiggle, nothing else.
  buy(item, cell, ev) {
    if (Save.data.sparkles < item.price) {
      cell.classList.remove('wiggle'); void cell.offsetWidth; cell.classList.add('wiggle');
      Sfx.wiggle();
      return;
    }
    Save.addSparkles(-item.price);
    Save.giveClothes([item.id]);
    Sfx.coin();
    UI.flyTo('✦', { x: ev.clientX, y: ev.clientY }, WardrobePage.bar.sparkleEl);
    WardrobePage.bar.update(); UI.bump(WardrobePage.bar.sparkleEl);
    ClosetPanel.boutique = false;
    WardrobePage.wear(item.id);
  },
};

UI.boot('wardrobe', () => {
  WardrobePage.build();
  console.log(`[wardrobe] ready: gig ${WardrobePage.gigId || '-'}, ${Save.data.ownedClothes.length} owned items, sparkles ${Save.data.sparkles}`);
}, { music: 'training' });

// Test hook (declared after everything it touches).
window.__game = {
  save: () => Save.data,
  reset: () => { Save.reset(); Save.write(); },
  pause: on => Loop.pause(on),
  step: (dt, n) => Loop.step(dt, n),
  page: WardrobePage,
  panel: ClosetPanel,
};
