// wardrobe/looks.js — SavedLooks: up to economy.savedLooksPerGirl saved looks per girl, shown as little photos.

const LOOK_THUMB = { w: 84, h: 112 };   // px (tuning guess)

const SavedLooks = {
  el: null,

  build(parent) {
    const s = SavedLooks;
    s.el = UI.el('div', 'saved-looks');
    s.slots = UI.el('div', 'sl-slots');
    s.saveBtn = UI.el('button', 'round-btn sl-save', { 'data-say': 'Save this look', 'aria-label': 'Save look', text: '📷' });
    UI.tap(s.saveBtn, () => s.save());
    s.el.append(s.saveBtn, s.slots);
    parent.appendChild(s.el);
    s.render();
  },

  render() {
    const s = SavedLooks, girl = WardrobePage.girl, list = Save.data.savedLooks[girl];
    s.slots.innerHTML = '';
    for (let i = 0; i < GAME_DATA.economy.savedLooksPerGirl; i++) {
      const look = list[i];
      const slot = UI.el('button', 'sl-slot' + (look ? '' : ' empty'), { 'data-say': look ? 'Wear this look' : 'Empty', 'aria-label': 'Saved look ' + (i + 1) });
      slot.style.setProperty('--girl', Progress.girl(girl).color);
      if (look) slot.appendChild(Rig.portrait(girl, look, GAME_DATA.anims.pose[i % 4], 0.3, LOOK_THUMB.w, LOOK_THUMB.h));
      else slot.appendChild(UI.el('span', '', { text: '+' }));
      UI.tap(slot, () => { if (look) WardrobePage.wearLook(look); else s.save(i); });
      s.slots.appendChild(slot);
    }
  },

  // Save into slot i, or the first empty one, or replace the oldest when all are full.
  save(i) {
    const girl = WardrobePage.girl, list = Save.data.savedLooks[girl], max = GAME_DATA.economy.savedLooksPerGirl;
    let index = i;
    if (index === undefined) index = list.length < max ? list.length : -1;
    if (index === -1) { list.shift(); index = list.length; }
    Save.saveLook(girl, index);
    Sfx.sparkle();
    const r = SavedLooks.el.getBoundingClientRect();
    UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 8, chars: ['📷', '✦'] });
    SavedLooks.render();
  },
};
