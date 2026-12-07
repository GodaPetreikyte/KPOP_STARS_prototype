// dorm/decor.js — DormDecor: the room theme (background) and the stickers in the fixed decor slots
// (GAME_DATA.decorSlots), plus Decorate mode: pick a room theme, pick a sticker and tap an empty slot to place it,
// tap a placed sticker to take it off. Gifts from blind boxes arrive here (?decorate=<id>).

const DECOR_STICKER_PX = 84;   // sticker size (tuning guess)

const DormDecor = {
  room: null,
  layer: null,
  selected: null,   // sticker id picked in Decorate mode
  on: false,

  build(room) {
    DormDecor.room = room;
    DormDecor.layer = UI.el('div', 'decor-layer');
    room.appendChild(DormDecor.layer);
    DormDecor.render();
  },

  render() {
    const d = Save.data.decor;
    const theme = Progress.decor(d.room) || Progress.decor('room_lilac');
    DormDecor.room.style.backgroundImage = `url(${theme.bg})`;
    const layer = DormDecor.layer;
    layer.innerHTML = '';
    for (const slot of GAME_DATA.decorSlots) {
      const id = d.slots[slot.id];
      const el = UI.el('button', 'decor-slot kind-' + slot.kind + (id ? ' filled' : ''), { 'aria-label': slot.id, 'data-slot': slot.id });
      el.style.left = (slot.x * 100) + '%'; el.style.top = (slot.y * 100) + '%';
      el.style.setProperty('--size', DECOR_STICKER_PX + 'px');
      if (id) el.appendChild(UI.el('span', 'decor-sticker', { text: Progress.decor(id).icon }));
      else el.appendChild(UI.el('span', 'decor-plus', { text: '+' }));
      el.addEventListener('pointerdown', ev => { if (DormDecor.on) { ev.stopPropagation(); DormDecor.tapSlot(slot); } });
      layer.appendChild(el);
    }
  },

  // Decorate mode. pick: a decor id to start with (a fresh gift).
  open(pick) {
    if (DormDecor.on) return;
    if (DormCloseup.idol) DormCloseup.close();
    DormDecor.on = true;
    document.body.classList.add('decorating');
    const panel = UI.el('div', 'decor-panel');
    DormDecor.rooms = UI.el('div', 'dp-row dp-rooms');
    DormDecor.stickers = UI.el('div', 'dp-row dp-stickers');
    const done = UI.tap(UI.el('button', 'big-btn green dp-done', { 'data-say': 'Done!', 'aria-label': 'Done', text: '✔' }), DormDecor.close);
    panel.append(DormDecor.rooms, DormDecor.stickers, done);
    document.getElementById('ui').appendChild(panel);
    DormDecor.panel = panel;
    const d = pick && Progress.decor(pick);
    if (d && d.kind === 'room') DormDecor.setRoom(d.id);
    DormDecor.selected = d && d.kind === 'sticker' ? d.id : null;
    DormDecor.renderPanel();
    UI.say(DormDecor.selected ? 'Tap a spot to put it there!' : 'Let’s decorate!');
  },

  renderPanel() {
    const d = Save.data.decor;
    DormDecor.rooms.innerHTML = '';
    for (const r of GAME_DATA.decor.filter(x => x.kind === 'room' && d.owned.includes(x.id))) {
      const b = UI.el('button', 'dp-room' + (d.room === r.id ? ' on' : ''), { 'data-say': r.label, 'aria-label': r.label });
      b.style.backgroundImage = `url(${r.bg})`;
      UI.tap(b, () => { DormDecor.setRoom(r.id); DormDecor.renderPanel(); });
      DormDecor.rooms.appendChild(b);
    }
    DormDecor.stickers.innerHTML = '';
    for (const s of GAME_DATA.decor.filter(x => x.kind === 'sticker' && d.owned.includes(x.id))) {
      const placed = Object.values(d.slots).includes(s.id);
      const b = UI.el('button', 'dp-sticker' + (DormDecor.selected === s.id ? ' on' : '') + (placed ? ' placed' : ''), { 'data-say': s.label, 'aria-label': s.label, text: s.icon });
      UI.tap(b, () => { DormDecor.selected = DormDecor.selected === s.id ? null : s.id; DormDecor.renderPanel(); DormDecor.markSlots(); });
      DormDecor.stickers.appendChild(b);
    }
    DormDecor.markSlots();
  },

  // Slots the selected sticker fits glow.
  markSlots() {
    const s = DormDecor.selected && Progress.decor(DormDecor.selected);
    for (const el of DormDecor.layer.querySelectorAll('.decor-slot')) {
      const slot = GAME_DATA.decorSlots.find(x => x.id === el.dataset.slot);
      el.classList.toggle('fits', !!s && s.kinds.includes(slot.kind));
    }
  },

  setRoom(id) {
    Save.setRoom(id);
    DormDecor.render();
    Sfx.whoosh();
  },

  tapSlot(slot) {
    const placed = Save.data.decor.slots[slot.id];
    const s = DormDecor.selected && Progress.decor(DormDecor.selected);
    if (s && s.kinds.includes(slot.kind)) {
      Save.setDecorSlot(slot.id, s.id);
      Sfx.pop();
      const el = DormDecor.layer.querySelector(`[data-slot="${slot.id}"]`).getBoundingClientRect();
      DormDecor.render(); DormDecor.renderPanel();
      UI.burst(el.left + el.width / 2, el.top + el.height / 2, { n: 10 });
      DormDecor.selected = null; DormDecor.renderPanel();
    } else if (placed) {
      Save.setDecorSlot(slot.id, null);
      Sfx.soft();
      DormDecor.render(); DormDecor.renderPanel();
    } else {
      Sfx.wiggle();
    }
  },

  close() {
    DormDecor.on = false;
    DormDecor.selected = null;
    document.body.classList.remove('decorating');
    DormDecor.panel.remove();
    DormDecor.markSlots();
    Sfx.sparkle();
  },
};
