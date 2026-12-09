// parents/main.js — boots parents.html: gate, then the shop (GAME_DATA.packs; Buy only adds the pack id in the
// prototype), a Restore stub, and settings (music, sound, reset save).

const ParentsPage = {
  build() {
    ParentGate.open(ParentsPage.area);
  },

  area() {
    const ui = document.getElementById('ui');
    const page = UI.el('div', 'parents');
    page.appendChild(UI.el('h1', '', { text: 'Parent area' }));
    page.appendChild(UI.el('p', 'note', { text: 'Prototype: purchases are fake. Buy adds the pack to the save; nothing is charged.' }));
    const shop = UI.el('section', 'shop');
    shop.appendChild(UI.el('h2', '', { text: 'Shop' }));
    for (const p of GAME_DATA.packs) shop.appendChild(ParentsPage.packCard(p));
    const restore = UI.tap(UI.el('button', 'p-btn ghost', { text: 'Restore purchases' }), () => ParentsPage.toast('Nothing to restore in the prototype.'));
    shop.appendChild(restore);
    page.appendChild(shop);
    page.appendChild(ParentsPage.settings());
    const back = UI.tap(UI.el('button', 'p-btn', { text: '← Back to the game' }), () => Nav.go('dorm.html'));
    page.appendChild(back);
    ui.appendChild(page);
  },

  packContents(p) {
    if (p.kind === 'unlock') return 'Unlocks: ' + p.unlocks.map(id => Progress.city(id).name + ' (' + Progress.city(id).gigs.length + ' shows)').join(', ');
    if (p.kind === 'outfits') return 'Clothes: ' + p.items.map(id => id.replace(/^[a-z]+_/, '').replace(/_/g, ' ')).join(', ');
    if (p.kind === 'decor') return 'Dorm decoration: ' + (p.decor || []).map(id => Progress.decor(id).label).join(', ') + '.';
    return '';
  },

  packCard(p) {
    const owned = Save.data.ownedPacks.includes(p.id);
    const card = UI.el('div', 'pack' + (owned ? ' owned' : ''));
    card.append(UI.el('h3', '', { text: p.label }), UI.el('p', '', { text: ParentsPage.packContents(p) }),
      UI.el('p', 'fixed', { text: 'Fixed contents. Nothing random. One-time purchase.' }));
    const row = UI.el('div', 'pack-row');
    row.appendChild(UI.el('span', 'price', { text: 'Price: ' + p.price }));
    const buy = UI.el('button', 'p-btn', { text: owned ? 'Owned ✓' : 'Buy' });
    if (owned) buy.disabled = true;
    UI.tap(buy, () => {
      if (Save.data.ownedPacks.includes(p.id)) return;
      Save.addPack(p.id);
      ParentsPage.toast(p.label + ' added (prototype, no charge).');
      card.replaceWith(ParentsPage.packCard(p));
    });
    row.appendChild(buy);
    card.appendChild(row);
    return card;
  },

  settings() {
    const s = UI.el('section', 'settings');
    s.appendChild(UI.el('h2', '', { text: 'Settings' }));
    const slider = (label, key, apply) => {
      const row = UI.el('label', 'set-row', null, UI.el('span', '', { text: label }));
      const input = UI.el('input', '', { type: 'range', min: '0', max: '1', step: '0.05' });
      input.value = Save.data.settings[key];
      input.addEventListener('input', () => { Save.setSetting(key, Number(input.value)); apply(Number(input.value)); });
      row.appendChild(input);
      s.appendChild(row);
    };
    slider('Music volume', 'music', v => Music.setVolume(v));
    slider('Sound volume', 'sound', v => { Sfx.setVolume(v); Sfx.tap(); });
    let armed = false;
    const reset = UI.el('button', 'p-btn danger', { text: 'Reset save' });
    UI.tap(reset, () => {
      if (!armed) { armed = true; reset.textContent = 'Tap again to erase all progress'; return; }
      Save.reset(); Save.write();
      ParentsPage.toast('Progress erased.');
      reset.textContent = 'Reset save'; armed = false;
    });
    s.appendChild(reset);
    return s;
  },

  toast(text) {
    const t = UI.el('div', 'toast', { text });
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  },
};

UI.boot('parents', () => {
  ParentsPage.build();
  console.log(`[parents] ready: ${Save.data.ownedPacks.length} packs owned`);
}, { rig: false, music: null });

// Test hook (declared after everything it touches).
window.__game = {
  save: () => Save.data,
  reset: () => { Save.reset(); Save.write(); },
  pause: on => Loop.pause(on),
  step: (dt, n) => Loop.step(dt, n),
  gateAnswer: () => ParentGate.answer,
  page: ParentsPage,
};
