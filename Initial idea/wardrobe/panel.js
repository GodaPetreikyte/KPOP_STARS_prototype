// wardrobe/panel.js — ClosetPanel: slot tabs, the item grid (owned or Boutique), tint swatches.

const CLOSET_ICON_PX = 120;   // item icon canvas size (tuning guess)

const ClosetPanel = {
  el: null,
  slot: 'top',
  boutique: false,
  iconCache: {},

  build(parent) {
    const p = ClosetPanel;
    p.el = UI.el('div', 'closet-panel');
    p.tabs = UI.el('div', 'closet-tabs');
    for (const slot of GAME_DATA.slots) {
      const t = UI.el('button', 'closet-tab', { 'data-say': slot === 'accessory' ? 'Accessories' : slot, 'data-slot': slot, text: UI.slotIcon[slot] });
      UI.tap(t, () => { p.slot = slot; p.render(); });
      p.tabs.appendChild(t);
    }
    p.shopTab = UI.el('button', 'closet-tab shop-tab', { 'data-say': 'Boutique', text: '🛍' });
    UI.tap(p.shopTab, () => { p.boutique = !p.boutique; p.render(); });
    p.tabs.appendChild(p.shopTab);
    p.grid = UI.el('div', 'closet-grid');
    p.tints = UI.el('div', 'closet-tints');
    const right = UI.el('div', 'closet-right', null, p.grid, p.tints);
    p.el.append(p.tabs, right);
    parent.appendChild(p.el);
    p.render();
  },

  icon(item) {
    if (!ClosetPanel.iconCache[item.id]) ClosetPanel.iconCache[item.id] = Rig.regionIcon(item.icon, CLOSET_ICON_PX);
    const src = ClosetPanel.iconCache[item.id];
    const cv = document.createElement('canvas');
    cv.width = src.width; cv.height = src.height;
    cv.getContext('2d').drawImage(src, 0, 0);
    return cv;
  },

  render() {
    const p = ClosetPanel, girl = WardrobePage.girl, look = Save.data.currentLooks[girl];
    for (const t of p.tabs.querySelectorAll('[data-slot]')) t.classList.toggle('on', t.dataset.slot === p.slot);
    p.shopTab.classList.toggle('on', p.boutique);
    p.el.classList.toggle('boutique', p.boutique);
    p.grid.innerHTML = '';
    const vibe = WardrobePage.gig ? WardrobePage.gig.vibe : [];
    const items = GAME_DATA.clothes.filter(c => c.slot === p.slot &&
      (p.boutique ? c.source === 'boutique' && !Save.data.ownedClothes.includes(c.id) : Save.data.ownedClothes.includes(c.id)));
    for (const item of items) {
      const worn = look[p.slot] && look[p.slot].item === item.id;
      const cell = UI.el('button', 'closet-item' + (worn ? ' worn' : ''), { 'aria-label': item.id });
      cell.appendChild(p.icon(item));
      const match = item.tags.filter(t => vibe.includes(t));
      if (match.length) cell.appendChild(UI.el('span', 'ci-vibe', { text: UI.ICONS[match[0]] }));
      cell.appendChild(UI.el('span', 'ci-stars' + (match.length ? ' match' : ''), { text: '★'.repeat(Progress.itemStars(item)) }));
      if (p.boutique) cell.appendChild(UI.el('span', 'ci-price', { text: '✦' + item.price }));
      if (worn) cell.appendChild(UI.el('span', 'ci-check', { text: '✔' }));
      UI.tap(cell, ev => p.boutique ? WardrobePage.buy(item, cell, ev) : WardrobePage.wear(item.id), { sound: !p.boutique });
      p.grid.appendChild(cell);
    }
    if (!items.length) p.grid.appendChild(UI.el('div', 'closet-empty', { text: p.boutique ? '✔' : '…' }));
    p.renderTints();
  },

  renderTints() {
    const p = ClosetPanel, girl = WardrobePage.girl, entry = Save.data.currentLooks[girl][p.slot];
    const item = entry && Progress.item(entry.item);
    p.tints.innerHTML = '';
    if (p.boutique || !item || !item.tint) { p.tints.classList.add('off'); return; }
    p.tints.classList.remove('off');
    for (const c of GAME_DATA.tints) {
      const sw = UI.el('button', 'tint' + (((entry.tint || '#ffffff') === c) ? ' on' : ''), { 'aria-label': 'colour ' + c });
      sw.style.background = c;
      UI.tap(sw, () => WardrobePage.tint(c === '#ffffff' ? null : c));
      p.tints.appendChild(sw);
    }
  },
};
