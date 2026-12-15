// create.js — Create your idol: her name (picked, never typed: the name pill opens a window of names,
// with a dice in it for a surprise) and her look, one kind of choice at a time (tabs on the left: hair,
// eyes, outfit, extras, likes; cards on the right). Likes: a LIKES row of IDB_LIKES_MAX slots and a
// DISLIKES row of IDB_DISLIKES_MAX (tap a row to pick for it, tap a filled slot to empty it), and under
// them only that side's topics (nice things for likes, `neg` ones for dislikes); one more than fits
// lets the oldest go. She stands in the room between them and strikes a pose on every pick; the camera
// moves in on what the tab is about (IDB_CREATE_CAMS: her face for hair and eyes, her upper body for
// extras, all of her for outfits and likes, her head always just under the title), the room zooming
// a little with her. Every pick is saved
// at once. From home (edit) the title says Restyle and Next becomes Save (no back: Save goes home).

// Camera per tab, framed like the Unity Style scene: zoom z, and her hair top at `top`% of the screen,
// just under the title (a camera aimed at a point on her left a big empty band above her head).
// Face close-ups for hair and eyes, the upper body for extras, all of her for outfits and likes.
const IDB_CREATE_CAMS = {
  hair: { z: 2.1, top: 13 },
  eyes: { z: 2.5, top: 10 },
  outfit: { z: 1.1, top: 13 },
  extra: { z: 1.6, top: 12 },
  likes: { z: 1.1, top: 13 },
};
const IDB_CREATE_H = 72;        // her height at zoom 1, % of the screen
const IDB_CREATE_BG_ZOOM = 0.3; // the room's scale is 1 + (z - 1) * this

const IdbCreate = {
  el: {},
  cur: 'hair',
  cam: { z: 1.1, top: 13, snap: true },
  bgKey: '',
  side: 'likes',              // the Likes tab's open side: 'likes' or 'dislikes'
  tok: 0,

  init() {
    for (const id of ['crTabs', 'crPanel', 'crGrid', 'crName', 'crNameTxt', 'crDice', 'crNext', 'crTitle', 'crSub', 'crRug', 'crTitleBox', 'crNames', 'crNameGrid', 'crNameDice']) this.el[id] = document.getElementById(id);
    this.el.crTabs.innerHTML = IDB_CREATE_TABS.map((t) => `<button class="idbTab" data-tab="${t.id}"><img src="${t.icon}" alt=""></button>`).join('');
    for (const b of this.el.crTabs.children) idbButton(b, () => this.tab(b.dataset.tab));
    this.el.crGrid.addEventListener('pointerdown', (e) => {
      const slot = e.target.closest('[data-slot]');
      if (slot) { e.stopPropagation(); this.dropLike(slot.dataset.side, slot.dataset.slot); return; }
      const side = e.target.closest('[data-side]');
      if (side) { e.stopPropagation(); IdbSound.tap(); this.side = side.dataset.side; this.tab('likes'); return; }
      const card = e.target.closest('.idbCard');
      if (!card) return;
      e.stopPropagation();
      if (card.classList.contains('lockedCard')) {
        // an extra not won yet: where it comes from
        IdbSound.fail();
        const r = card.getBoundingClientRect();
        const st = IDB_EL.stage.getBoundingClientRect();
        idbPop('WIN IT AT SHOWS!', '#ffe066', [r.left + r.width / 2 - st.left, r.top - st.top]);
        return;
      }
      if (this.cur === 'likes') this.toggleLike(card.dataset.id);
      else this.choose(card.dataset.id);
    });
    idbButton(this.el.crName, () => this.openNames());
    this.el.crNameGrid.innerHTML = IDB_NAMES.map((n) => `<button class="idbCard word" data-name="${n}">${n}</button>`).join('');
    this.el.crNames.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const b = e.target.closest('[data-name]');
      if (b) this.setName(b.dataset.name, true);
      else if (e.target === this.el.crNames) this.closeNames();   // a tap outside the window closes it
    });
    idbButton(this.el.crNameDice, () => this.rollName(), false);
    idbButton(this.el.crNext, () => this.next());
  },

  enter({ edit }) {
    this.tok++;
    this.el.crTitle.textContent = edit ? 'Restyle your idol' : 'Create your idol';
    this.el.crSub.textContent = edit ? 'A new look for the leader' : 'Pick her name and her look';
    this.el.crNext.firstChild.textContent = edit ? 'Save ' : 'Next ';
    this.el.crNameTxt.textContent = IdbSave.data.me.name;
    this.closeNames();
    this.cam.snap = true;
    IdbCast.show(['me']);
    IdbCast.dressFor('me');
    IdbCast.idle('me');
    IdbSound.music('main');
    this.tab('hair');
    this.markTabs();
  },

  // A NEW dot on the Extras tab while a won extra has not been seen.
  markTabs() {
    const b = this.el.crTabs.querySelector('[data-tab="extra"]');
    b.classList.toggle('hasNew', !!(IdbSave.data.newExtras || []).length);
  },

  leave() {
    this.closeNames();
    document.getElementById('bgCreate').style.transform = '';
    this.bgKey = '';
  },

  tab(id) {
    this.cur = id;
    for (const b of this.el.crTabs.children) b.classList.toggle('on', b.dataset.tab === id);
    this.el.crPanel.dataset.tab = id;
    const me = IdbSave.data.me;
    let cards = [];
    if (id === 'hair') cards = IDB_LOOKS.hair.map((h) => ({ id: h.id, html: `<img src="${h.thumb}" alt="">` }));
    if (id === 'outfit') cards = IDB_LOOKS.outfits.map((o) => ({ id: o.id, html: `<img src="${o.thumb}" alt="">` }));
    if (id === 'eyes') cards = IDB_EYES.map((e) => ({ id: e.id, html: `<i class="sw" style="background:radial-gradient(circle at 50% 45%, #111 0 22%, ${e.sw} 24% 70%, #fff 72%)"></i>` }));
    if (id === 'extra') {
      // won extras first (NEW on fresh ones), the ones still in capsules after them, padlocked
      const fresh = IdbSave.data.newExtras || [];
      const own = IDB_LOOKS.extras.filter((x) => IdbGifts.hasExtra(x.id));
      const locked = IDB_LOOKS.extras.filter((x) => !IdbGifts.hasExtra(x.id));
      cards = [{ id: 'none', html: '<i class="none"></i>' },
        ...own.map((x) => ({ id: x.id, html: `<img src="${x.thumb}" alt="">${fresh.includes(x.id) ? '<em class="idNew">NEW</em>' : ''}` })),
        ...locked.map((x) => ({ id: x.id, cls: ' lockedCard', html: `<img class="sil" src="${x.thumb}" alt=""><img class="lock" src="idol-debut/assets/ui/icon_lock.webp" alt="">` }))];
      // seen now: the tags go at the next visit, and Home's hint stops
      if (fresh.length) IdbGifts.seenExtras();
      this.markTabs();
    }
    if (id === 'likes') {
      // two rows of slots, the open one lit; then only that side's topics
      const row = (side, icon, label, max) => {
        const list = me[side];
        const slots = Array.from({ length: max }, (_, i) => {
          const t = IDB_TOPICS[list[i]];
          return t ? `<button class="lkSlot on" data-side="${side}" data-slot="${list[i]}"><img src="idol-debut/assets/bio/${t.icon}.webp" alt=""></button>`
            : '<i class="lkSlot"></i>';
        }).join('');
        // a div, not a button: the slots inside it are buttons, and a button cannot hold buttons
        return `<div class="lkRow ${side}${this.side === side ? ' cur' : ''}" data-side="${side}" role="button"><b><img src="idol-debut/assets/ui/${icon}.webp" alt="">${label}</b><span>${slots}</span></div>`;
      };
      const neg = this.side === 'dislikes';
      const topics = Object.keys(IDB_TOPICS).filter((t) => !!IDB_TOPICS[t].neg === neg);
      const list = me[this.side];
      this.el.crGrid.innerHTML = row('likes', 'glyph_heart', 'LIKES', IDB_LIKES_MAX) + row('dislikes', 'glyph_cross', 'DISLIKES', IDB_DISLIKES_MAX)
        + `<div class="lkGrid ${this.side}">${topics.map((t) => `<button class="idbCard topic${list.includes(t) ? ' on' : ''}" data-id="${t}">${idbTopicHtml(t)}</button>`).join('')}</div>`;
      return;
    }
    const sel = me[id];
    this.el.crGrid.innerHTML = cards.map((c) => `<button class="idbCard${c.cls || ''}${c.id === sel ? ' on' : ''}" data-id="${c.id}">${c.html}</button>`).join('');
  },

  // A card picked in the open tab: saved, worn, she poses.
  choose(val) {
    const me = IdbSave.data.me;
    if (me[this.cur] === val) { IdbCast.cheer('me'); return; }
    IdbSave.set({ me: { [this.cur]: val } });
    for (const c of this.el.crGrid.children) {
      const on = c.dataset.id === val;
      c.classList.toggle('on', on);
      if (on) idbReplay(c, 'pop');
    }
    IdbSound.pick();
    IdbCast.dressFor('me');
    IdbCast.cheer('me');
    const L = IDB_LAYOUT;
    idbPop(idbPick(['CUTE!', 'WOW!', 'LOVE IT!', 'STAR!']), '#ffe066', [this.idolX, L.u * 22]);
  },

  // A like or dislike tapped on the open side: on or off; one too many lets the oldest go, and it
  // leaves the other side if it was there.
  toggleLike(t) {
    const me = IdbSave.data.me;
    const side = this.side;
    const other = side === 'likes' ? 'dislikes' : 'likes';
    const max = side === 'likes' ? IDB_LIKES_MAX : IDB_DISLIKES_MAX;
    let list = me[side].filter((x) => x !== t);
    const on = list.length === me[side].length;
    if (on) {
      list.push(t);
      if (list.length > max) list = list.slice(list.length - max);
    }
    IdbSave.set({ me: { [side]: list, [other]: me[other].filter((x) => x !== t) } });
    this.tab('likes');
    if (on) {
      IdbSound.pick();
      IdbCast.cheer('me');
      idbPop(side === 'likes' ? 'LOVE IT!' : 'NO THANKS!', side === 'likes' ? '#ffe066' : '#bfe3ff', [this.idolX, IDB_LAYOUT.u * 22]);
    } else {
      IdbSound.tap();
    }
  },

  // A filled slot tapped: that like or dislike goes.
  dropLike(side, t) {
    const me = IdbSave.data.me;
    IdbSave.set({ me: { [side]: me[side].filter((x) => x !== t) } });
    this.side = side;
    IdbSound.tap();
    this.tab('likes');
  },

  openNames() {
    for (const b of this.el.crNameGrid.children) b.classList.toggle('on', b.dataset.name === IdbSave.data.me.name);
    this.el.crNames.classList.add('show');
  },
  closeNames() { this.el.crNames.classList.remove('show'); },

  setName(name, close) {
    IdbSave.set({ me: { name } });
    const t = this.el.crNameTxt;
    t.textContent = name;
    idbReplay(t, 'pop');
    for (const b of this.el.crNameGrid.children) b.classList.toggle('on', b.dataset.name === name);
    IdbSound.pick();
    IdbCast.cheer('me');
    if (close) setTimeout(() => this.closeNames(), 250);
  },

  // The dice in the names window: a name at random, the window stays open to see it.
  rollName() {
    this.setName(idbPick(IDB_NAMES.filter((n) => n !== IdbSave.data.me.name)), false);
    idbReplay(this.el.crNameDice, 'roll');
    IdbSound.dice();
  },

  next() {
    IdbSound.next();
    idbGo(IdbMain.edit ? 'home' : idbNext('create'));
  },

  // She stands in the middle of the room the tabs and the panel leave; the camera eases to the tab's
  // view (IDB_CREATE_CAMS), placing her bigger rather than scaling the Spine canvas, so she stays sharp.
  frame(dt, resized) {
    const { u } = IDB_LAYOUT;
    if (resized || !this.idolX) {
      const left = this.el.crTabs.offsetLeft + this.el.crTabs.offsetWidth;
      const right = this.el.crPanel.offsetLeft;
      this.idolX = (left + right) / 2;
      // the title over her, between the tabs and the panel (centred on the stage it ran into the panel at 4:3)
      Object.assign(this.el.crTitleBox.style, { left: `${left}px`, right: 'auto', width: `${right - left}px` });
      this.el.crRug.style.left = `${this.idolX}px`;
      this.el.crRug.style.top = `${83 * u}px`;
    }
    const v = IDB_CREATE_CAMS[this.cur] || IDB_CREATE_CAMS.outfit;
    const c = this.cam;
    const k = c.snap ? 1 : Math.min(1, dt * 3.5);
    c.snap = false;
    c.z += (v.z - c.z) * k;
    c.top += (v.top - c.top) * k;
    const h = IDB_CREATE_H * u * c.z;
    IdbCast.place('me', this.idolX, c.top * u + h, h);
    const fyScreen = c.top * u + h * 0.15;   // the room zooms round her face
    const bs = 1 + (c.z - 1) * IDB_CREATE_BG_ZOOM;
    const key = `${(this.idolX + IDB_EL.stage.offsetLeft).toFixed(0)}px ${(fyScreen + IDB_EL.stage.offsetTop).toFixed(0)}px|${bs.toFixed(4)}`;
    if (key !== this.bgKey) {
      this.bgKey = key;
      const [o, sc] = key.split('|');
      const bg = document.getElementById('bgCreate');
      bg.style.transformOrigin = o;
      bg.style.transform = `scale(${sc})`;
    }
  },
};
