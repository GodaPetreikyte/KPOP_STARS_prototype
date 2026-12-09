// shared/fanbook.js — FanBook: the collection (dorm and map). Tabs: fans won back, photocards, clothes and dorm
// decor. Things not found yet show as "?" so the child sees there is more to win from blind boxes.

const FAN_BOOK_CARD = { w: 150, h: 200 };  // px, photocard size in the binder (tuning guess)
const FAN_BOOK_FANS_DRAWN = 30;            // fans drawn in the fans tab; the rest are a number
const FAN_BOOK_ICON = 96;                  // px, clothing icon in the clothes tab

const FanBook = {
  open(tab) {
    const box = UI.el('div', 'fanbook');
    const tabs = UI.el('div', 'fb-tabs');
    const body = UI.el('div', 'fb-body');
    const list = [
      { id: 'fans', icon: '♥', say: 'Fans won back', make: FanBook.fansGrid },
      { id: 'cards', icon: '📸', say: 'Photo cards', make: FanBook.binder },
      { id: 'clothes', icon: '👗', say: 'Clothes', make: FanBook.clothes },
      { id: 'decor', icon: '🏠', say: 'Room things', make: FanBook.decor },
    ];
    const btns = {};
    for (const t of list) {
      btns[t.id] = UI.el('button', 'fb-tab', { 'data-say': t.say, text: t.icon });
      tabs.appendChild(btns[t.id]);
    }
    box.append(tabs, body);
    const show = which => {
      for (const t of list) btns[t.id].classList.toggle('on', t.id === which);
      body.innerHTML = '';
      body.appendChild(list.find(t => t.id === which).make());
    };
    for (const t of list) UI.tap(btns[t.id], () => show(t.id));
    show(list.some(t => t.id === tab) ? tab : 'fans');
    UI.popup(box, { cls: 'popup-wide' });
  },

  // Fans won back: a little crowd of happy fans and the total.
  fansGrid() {
    const n = Save.data.fansWon;
    const wrap = UI.el('div', 'fb-fans-won');
    wrap.appendChild(UI.el('div', 'fb-fans-count', { 'data-say': n + ' fans', text: '♥ ' + n }));
    const crowd = UI.el('div', 'fb-crowd');
    const drawn = Math.min(FAN_BOOK_FANS_DRAWN, n);
    for (let i = 0; i < drawn; i++) { const f = GloomFan.make((i * 13 + 5) / 97, { size: 64 }); GloomFan.convert(f); crowd.appendChild(f); }
    if (!drawn) for (let i = 0; i < 5; i++) crowd.appendChild(GloomFan.make((i * 13 + 5) / 97, { size: 64 }));
    wrap.appendChild(crowd);
    return wrap;
  },

  binder() {
    const grid = UI.el('div', 'fb-cards');
    const cards = Save.data.photocards.slice().reverse();
    if (!cards.length) {
      for (let i = 0; i < 6; i++) grid.appendChild(UI.el('div', 'fb-card empty', { text: '📸' }));
      return grid;
    }
    for (const c of cards) {
      const g = Progress.girl(c.girl);
      const card = UI.el('div', 'fb-card', { 'data-say': g.name });
      card.style.setProperty('--girl', g.color);
      card.appendChild(Rig.portrait(c.girl, c.look, c.anim, c.t, FAN_BOOK_CARD.w, FAN_BOOK_CARD.h));
      const info = Progress.gig(c.gig);
      card.appendChild(UI.el('div', 'fb-card-tag', { text: info ? info.gig.icon : '🏠' }));
      UI.tap(card, () => {});
      grid.appendChild(card);
    }
    return grid;
  },

  // Every clothing item: owned ones with their stars, the rest as "?".
  clothes() {
    const grid = UI.el('div', 'fb-items');
    for (const it of GAME_DATA.clothes) {
      const own = Save.data.ownedClothes.includes(it.id);
      const cell = UI.el('div', 'fb-item' + (own ? '' : ' unknown'));
      if (own) cell.appendChild(Rig.regionIcon(it.icon, FAN_BOOK_ICON));
      else cell.appendChild(UI.el('span', 'fb-q', { text: '?' }));
      cell.appendChild(UI.el('span', 'fb-stars', { text: '★'.repeat(Progress.itemStars(it)) }));
      grid.appendChild(cell);
    }
    return grid;
  },

  decor() {
    const grid = UI.el('div', 'fb-items');
    for (const d of GAME_DATA.decor) {
      const own = Save.data.decor.owned.includes(d.id);
      const cell = UI.el('div', 'fb-item' + (own ? '' : ' unknown'), { 'data-say': own ? d.label : 'Not found yet' });
      cell.appendChild(UI.el('span', 'fb-emoji', { text: own ? d.icon : '?' }));
      cell.appendChild(UI.el('span', 'fb-stars', { text: '★'.repeat(d.stars) }));
      grid.appendChild(cell);
    }
    return grid;
  },
};
