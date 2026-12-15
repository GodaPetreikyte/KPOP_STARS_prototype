// identity.js — the group's identity, three short makers on one screen (the preview on the left, the
// choices on the right, one kind of choice at a time):
//   name    two words, one from each list (IDB_WORDS); no typing
//   logo    the name in a lettering style (10), a colour and a charm (Fluvsies stickers, Care-Mochi
//           beads, the game's star and microphone) (tabs)
//   mascot  a plushie friend (only the ones won: the rest show locked, won from fan gifts) and one
//           wardrobe accessory (tabs), its name from a list (dice); on the Extras tab the player drags
//           the accessory on the mascot to move it and drags the handle on its bottom-left corner to
//           size it (a reset puts it back), clamped by IDB_ACC_FIT, saved per plushie and accessory
// The dice picks everything on the screen at random. Every pick is saved at once. In onboarding Next
// goes on (name -> logo -> mascot -> debut); from home (edit) it is Save and returns home.

const IDB_ID_TEXT = {
  name: { title: 'Name your group', sub: 'Pick one word from each list' },
  logo: { title: 'Group logo', sub: 'Letters, colour and a charm' },
  mascot: { title: 'Group mascot', sub: 'A plushie friend for the group' },
};

const IdbIdentity = {
  el: {},
  kind: 'name',
  tab: '',

  init() {
    for (const id of ['idTitle', 'idSub', 'idPreview', 'idTabs', 'idBody', 'idNext', 'idDice', 'idPanel']) this.el[id] = document.getElementById(id);
    this.el.idBody.addEventListener('pointerdown', (e) => {
      const card = e.target.closest('.idbCard');
      if (!card) return;
      e.stopPropagation();
      this.choose(card.dataset.key, card.dataset.id);
    });
    this.el.idTabs.addEventListener('pointerdown', (e) => {
      const t = e.target.closest('.idbTab');
      if (!t) return;
      e.stopPropagation();
      IdbSound.tap();
      this.openTab(t.dataset.tab);
    });
    idbButton(this.el.idNext, () => this.next());
    idbButton(this.el.idDice, () => this.dice(), false);
    this.el.idPreview.addEventListener('pointerdown', (e) => {
      if (e.target.closest('#idMascotName')) { e.stopPropagation(); this.rollMascotName(); return; }
      const ctl = e.target.closest('[data-fit]');
      if (ctl) { e.stopPropagation(); IdbSound.tap(); this.fitStep(ctl.dataset.fit); return; }
      const m = this.el.idPreview.querySelector('.idbMascot');
      if (!m) return;
      if (this.editing()) { this.dragStart(e, m, !!e.target.closest('#idAccSize')); return; }
      idbMascotReact(m);
    });
    window.addEventListener('pointermove', (e) => this.dragMove(e));
    window.addEventListener('pointerup', () => this.dragEnd());
    window.addEventListener('pointercancel', () => this.dragEnd());
  },

  enter({ screen, edit }) {
    this.kind = screen;
    if (screen === 'mascot' && IdbSave.data.mascotHint) IdbSave.set({ mascotHint: false });
    const t = IDB_ID_TEXT[screen];
    this.el.idTitle.textContent = t.title;
    this.el.idSub.textContent = t.sub;
    this.el.idNext.firstChild.textContent = edit ? 'Save ' : 'Next ';
    IdbCast.show([]);
    IdbSound.music('main');
    const tabs = screen === 'logo' ? IDB_LOGO_TABS : screen === 'mascot' ? IDB_MASCOT_TABS : [];
    this.el.idTabs.style.display = tabs.length ? '' : 'none';
    const label = { letters: 'Letters', colour: 'Colour', charm: 'Charm', friend: 'Friend', extra: 'Extras' };
    this.drag = null;
    this.el.idTabs.innerHTML = tabs.map((k) => `<button class="idbTab" data-tab="${k}">${label[k]}</button>`).join('');
    this.preview();
    this.openTab(tabs[0] || 'words');
  },

  leave() { this.drag = null; },

  // The Extras tab with an accessory on: the mascot's accessory can be moved and sized.
  editing() {
    return this.kind === 'mascot' && this.tab === 'extra' && idbFind(IDB_MASCOT_ACCS, IdbSave.data.mascot.acc).slot;
  },

  // The fit, clamped to IDB_ACC_FIT, saved for this plushie and accessory.
  setFit(f) {
    const m = IdbSave.data.mascot;
    const F = IDB_ACC_FIT;
    const c = (v, a, b) => Math.max(a, Math.min(b, v));
    const r = (v) => Math.round(v * 1000) / 1000;
    const fit = { dx: r(c(f.dx, -F.move, F.move)), dy: r(c(f.dy, -F.move, F.move)), s: c(Math.round(f.s * 100) / 100, F.sMin, F.sMax) };
    IdbSave.set({ mascot: { fits: { ...(m.fits || {}), [`${m.kind}|${m.acc}`]: fit } } });
  },

  fitStep(kind) {
    if (kind === 'reset') this.setFit({ dx: 0, dy: 0, s: 1 });
    this.placeAcc();
  },

  // Dragging: anywhere on the mascot moves the accessory (a big target); the corner handle sizes it,
  // by how far the finger is from the accessory's centre against where it started.
  dragStart(e, m, size) {
    e.preventDefault();
    e.stopPropagation();
    const r = m.getBoundingClientRect();
    const acc = m.querySelector('.acc').getBoundingClientRect();
    const c = [acc.left + acc.width / 2, acc.top + acc.height / 2];
    this.drag = { x: e.clientX, y: e.clientY, size: r.width, from: { ...idbAccFit(IdbSave.data.mascot) }, resize: size,
      c, d0: Math.max(8, Math.hypot(e.clientX - c[0], e.clientY - c[1])) };
    this.el.idPreview.classList.add('dragging');
  },
  dragMove(e) {
    if (!this.drag) return;
    const d = this.drag;
    if (d.resize) {
      const dist = Math.hypot(e.clientX - d.c[0], e.clientY - d.c[1]);
      this.setFit({ ...d.from, s: d.from.s * (dist / d.d0) });
    } else {
      this.setFit({ ...d.from, dx: d.from.dx + (e.clientX - d.x) / d.size, dy: d.from.dy + (e.clientY - d.y) / d.size });
    }
    this.placeAcc();
  },
  dragEnd() {
    if (!this.drag) return;
    this.drag = null;
    this.el.idPreview.classList.remove('dragging');
    IdbSound.pick();
  },

  // Moves the shown accessory to the saved fit without rebuilding the preview, and its size handle to
  // its bottom-right corner.
  placeAcc() {
    const img = this.el.idPreview.querySelector('.idbMascot .acc');
    const b = idbAccBox(IdbSave.data.mascot);
    if (!img || !b) return;
    img.style.width = `${(b.w * 100).toFixed(1)}%`;
    img.style.left = `${((b.x - b.w / 2) * 100).toFixed(1)}%`;
    img.style.top = `${(b.y * 100).toFixed(1)}%`;
    const h = this.el.idPreview.querySelector('#idAccSize');
    if (!h) return;
    const ih = img.naturalWidth ? (img.naturalHeight / img.naturalWidth) * b.w : b.w * 0.6;
    const bottom = b.y + ih * (1 + b.ty / 100);   // the item's bottom edge, a share of the mascot's box
    h.style.left = `${((b.x + b.w / 2) * 100).toFixed(1)}%`;
    h.style.top = `${(bottom * 100).toFixed(1)}%`;
  },

  preview(pop) {
    const d = IdbSave.data;
    if (this.kind === 'mascot') {
      const edit = this.editing();
      const ctl = edit ? `<div id="idAccCtl"><b>Drag to move<br>Pull the corner to size</b><button data-fit="reset" aria-label="Reset"><svg viewBox="0 0 24 24"><path fill="#7a4fe0" d="M12 4a8 8 0 1 0 7.75 10h-2.1A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35A7.96 7.96 0 0 0 12 4z"/></svg></button></div>` : '';
      this.el.idPreview.innerHTML = `${idbMascotHtml(d.mascot)}<div class="idbPill" id="idMascotName"><span>${d.mascot.name}</span><button class="dice" aria-label="Another name"><img src="idol-debut/assets/ui/glyph_dice.webp" alt=""></button></div>${ctl}`;
      // the size handle lives inside the mascot's box, so it moves and scales with it
      const mbox = this.el.idPreview.querySelector('.idbMascot .breath');
      if (edit && mbox) {
        mbox.insertAdjacentHTML('beforeend', '<i id="idAccSize" aria-label="Size"><svg viewBox="0 0 24 24"><path d="M8 8L16 16" stroke="#ff5cb8" stroke-width="2.8" stroke-linecap="round"/><path fill="#ff5cb8" d="M4 4h8.2L4 12.2zM20 20h-8.2L20 11.8z"/></svg></i>');
        const img = mbox.querySelector('.acc');
        if (img && !img.complete) img.addEventListener('load', () => this.placeAcc(), { once: true });
        this.placeAcc();
      }
      this.el.idPreview.classList.toggle('editAcc', !!edit);
    } else {
      this.el.idPreview.innerHTML = idbLogoHtml(d.logo, idbGroupName(d.group));
    }
    const first = this.el.idPreview.firstElementChild;
    if (pop && first && this.kind !== 'mascot') idbReplay(first, 'pop');
    if (pop && first && this.kind === 'mascot') idbMascotReact(first);
    // a long name must still fit the preview: shrink the lettering to its width
    const logo = this.el.idPreview.querySelector('.idbLogo');
    if (logo) {
      logo.style.removeProperty('--ls');
      const room = this.el.idPreview.clientWidth * 0.86;
      const w = logo.scrollWidth;
      if (w > room) logo.style.setProperty('--ls', `${(11 * room) / w}cqh`);
    }
  },

  openTab(tab) {
    this.tab = tab;
    this.el.idPanel.dataset.tab = tab;
    if (this.kind === 'mascot') this.preview();   // the Extras tab shows the drag and size controls
    for (const b of this.el.idTabs.children) b.classList.toggle('on', b.dataset.tab === tab);
    const d = IdbSave.data;
    const card = (key, id, html, on, cls = '') => `<button class="idbCard ${cls}${on ? ' on' : ''}" data-key="${key}" data-id="${id}">${html}</button>`;
    let html = '';
    if (tab === 'words') {
      const col = (i, key) => `<div><h4>${i ? 'SECOND' : 'FIRST'}</h4><div class="idbGrid">${IDB_WORDS[i].map((w) => card(key, w, w, d.group[key] === w, 'word')).join('')}</div></div>`;
      html = `<div class="idWords">${col(0, 'w1')}${col(1, 'w2')}</div>`;
    } else if (tab === 'letters') {
      const c = idbFind(IDB_COLORS, d.logo.color);
      const aa = (cls) => `<span class="${cls}"><i style="--i:0">A</i><i style="--i:1">b</i><i style="--i:2">c</i></span>`;
      html = IDB_FONTS.map((f) => card('font', f.id, `<div class="idbLogo f-${f.id}" style="--ls:4.6cqh;--a:${c.a};--b:${c.b};--s:${c.s}"><div class="txt">${aa('lgS')}${aa('lgF')}</div></div>`, d.logo.font === f.id)).join('');
    } else if (tab === 'colour') {
      html = IDB_COLORS.map((c) => card('color', c.id, `<i class="sw" style="background:linear-gradient(180deg, ${c.a}, ${c.b});box-shadow:0 0 0 .6cqh ${c.s}"></i>`, d.logo.color === c.id)).join('');
    } else if (tab === 'charm') {
      html = IDB_CHARMS.map((c) => card('charm', c.id, `<img src="${c.img}" alt="">`, d.logo.charm === c.id)).join('');
    } else if (tab === 'friend') {
      // the ones not won yet: their silhouette and a padlock (won from fan gifts after shows)
      const fresh = d.newMascots || [];
      // won ones first, packed together; the locked ones after them
      const order = [...IDB_MASCOTS.filter((m) => IdbGifts.isOwned(m.id)), ...IDB_MASCOTS.filter((m) => !IdbGifts.isOwned(m.id))];
      html = order.map((m) => (IdbGifts.isOwned(m.id)
        ? card('kind', m.id, `<img src="idol-debut/assets/mascots/${m.id}.webp" alt="">${fresh.includes(m.id) ? '<em class="idNew">NEW</em>' : ''}`, d.mascot.kind === m.id)
        : card('locked', m.id, `<img class="sil" src="idol-debut/assets/mascots/${m.id}.webp" alt=""><img class="lock" src="idol-debut/assets/ui/icon_lock.webp" alt="">`, false, 'lockedCard'))).join('');
    } else if (tab === 'extra') {
      html = IDB_MASCOT_ACCS.map((a) => card('acc', a.id, a.id === 'none' ? '<i class="none"></i>' : `<img src="idol-debut/assets/acc/${a.id}.webp" alt="">`, d.mascot.acc === a.id)).join('');
    }
    this.el.idBody.innerHTML = tab === 'words' ? html : `<div class="idbGrid">${html}</div>`;
  },

  // A card: which part of the save it sets (`key`) and to what.
  choose(key, id) {
    const d = IdbSave.data;
    if (key === 'locked') {
      IdbSound.fail();
      const r = this.el.idBody.querySelector(`[data-id="${id}"]`).getBoundingClientRect();
      const st = IDB_EL.stage.getBoundingClientRect();
      idbPop('WIN IT AT SHOWS!', '#ffe066', [r.left + r.width / 2 - st.left, r.top - st.top]);
      return d;
    }
    if (key === 'kind') IdbGifts.seen(id);
    if (key === 'w1' || key === 'w2') IdbSave.set({ group: { [key]: id } });
    else if (key === 'font' || key === 'color' || key === 'charm') IdbSave.set({ logo: { [key]: id } });
    else IdbSave.set({ mascot: { [key]: id } });
    for (const c of this.el.idBody.querySelectorAll(`.idbCard[data-key="${key}"]`)) {
      const on = c.dataset.id === id;
      c.classList.toggle('on', on);
      if (on) idbReplay(c, 'pop');
    }
    if (key === 'kind' || key === 'color') this.openTab(this.tab);   // the cards that show it change too
    IdbSound.pick();
    this.preview(true);
    return d;
  },

  dice() {
    const r = idbPick;
    if (this.kind === 'name') {
      IdbSave.set({ group: { w1: r(IDB_WORDS[0]), w2: r(IDB_WORDS[1]) } });
    } else if (this.kind === 'logo') {
      IdbSave.set({ logo: { font: r(IDB_FONTS).id, color: r(IDB_COLORS).id, charm: r(IDB_CHARMS).id } });
    } else {
      const kind = r(IdbGifts.owned());
      IdbSave.set({ mascot: { kind, acc: r(IDB_MASCOT_ACCS.slice(1)).id, name: r(IDB_MASCOT_NAMES) } });
    }
    idbReplay(this.el.idDice, 'roll');
    IdbSound.dice();
    this.preview(true);
    this.openTab(this.tab);
  },

  rollMascotName() {
    const name = idbPick(IDB_MASCOT_NAMES.filter((n) => n !== IdbSave.data.mascot.name));
    IdbSave.set({ mascot: { name } });
    IdbSound.dice();
    this.preview(true);
  },

  next() {
    IdbSound.next();
    idbGo(IdbMain.edit ? 'home' : idbNext(this.kind));
  },

  frame() {},
};
