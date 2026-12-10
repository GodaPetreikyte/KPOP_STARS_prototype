// home.js — the group's home in the daylight lounge (Prototypes' own hub_room_daylight.png, in its
// generated/ folder), after the Unity Hub (its Assets/Sprites/UI/Hub art) and kept uncluttered: everything appears once.
//   - the group stands on the rug in front of the sofa, the leader a step forward; each is placed in
//     the room image's own coordinates (IDB_HOME_ROOM), mapped through the same cover fit the room is
//     drawn with, so their feet are on the floor at every aspect and they scale with the room (the
//     Unity IdolLineupLayout's idea: a stage rect over the floor). A name plate under each (crown on
//     the leader's) opens her bio card, and so does a tap on the idol herself (she poses too);
//   - the group's logo, once, as a sign on the wall: a tap edits the group's name; GROUP (its icon
//     the group's charm, NEW until first opened) opens the Group drawer (name, logo, mascot, each its
//     maker in edit mode, and Start over with a confirm);
//   - Fan Gifts (top right, a badge counting sealed capsules) opens the gifts popup (gifts.js);
//   - the mascot, once, sitting on the pouf; it jumps with hearts when tapped;
//   - Style and Group (the drawer) bottom left (no "Tap to style" chip: it said what Style says), SHOW TIME! (the debut again) bottom right.

// The room image (assets/bg/lounge.webp) and where things stand in it, in its pixels: the rug's front
// is at y ~760-810; the pouf spans x 1070-1215, its seat's top ellipse y 620-645 (read off a grid over
// the image): the mascot sits on the seat's middle.
const IDB_HOME_ROOM = {
  w: 1599, h: 900, posY: 0.8,        // its size, and object-position 50% 80% (#bgLounge)
  leader: { x: 815, y: 812, h: 480 },
  members: [{ x: 610, y: 772, h: 430 }, { x: 1005, y: 772, h: 430 }],
  mascot: { x: 1142, y: 632, size: 124 },
};
const IDB_HOME_POSE_SEC = 7;   // now and then one of them poses by herself
// Narrower than 16:9 the HUD buttons shrink by one factor (the Unity scenes' HUD scaling), down to
// IDB_HOME_HUD_MIN, and the lineup draws in toward the leader (IDB_HOME_SPREAD_MIN), so the name
// plates and feet keep clear of both button stacks (checked with __game.homeOverlaps()).
const IDB_HOME_WIDE = 16 / 9;
const IDB_HOME_HUD_MIN = 0.72;
const IDB_HOME_SPREAD_MIN = 0.86;

const IdbHome = {
  el: {},
  poseIn: 0,
  at: {},                     // written styles, so the frame loop only writes what moved

  init() {
    this.el.scr = document.getElementById('scrHome');
    for (const id of ['hmHits', 'hmPlates', 'hmMascot', 'hmSign', 'hmSignLogo', 'hmGroupDot', 'hmGroupIco', 'hmGifts', 'hmGiftN',
      'hmBio', 'hmBioBody', 'hmDrawerLogo', 'hmNameTxt', 'hmLogoIco', 'hmMascotIco', 'hmMascotTxt', 'hmConfirm']) this.el[id] = document.getElementById(id);
    const on = (id, fn) => idbButton(document.getElementById(id), fn);
    on('hmStyle', () => idbGo('create', { edit: true }));
    on('hmGroupBtn', () => this.openDrawer());
    // the sign is the group's name: a tap edits it straight away; GROUP opens the whole drawer
    on('hmSign', () => idbGo('name', { edit: true }));
    on('hmGifts', () => IdbGiftPanel.open());
    on('hmShade', () => this.closeDrawer());
    on('hmName', () => idbGo('name', { edit: true }));
    on('hmLogo', () => idbGo('logo', { edit: true }));
    on('hmMascotBtn', () => idbGo('mascot', { edit: true }));
    on('hmShow', () => idbGo('debut'));
    on('hmRestart', () => this.el.hmConfirm.classList.add('show'));
    on('hmNo', () => this.el.hmConfirm.classList.remove('show'));
    on('hmYes', () => this.restart());
    on('hmBioX', () => this.closeBio());
    idbButton(this.el.hmMascot, () => this.pokeMascot(), false);
  },

  enter({ slideIn } = {}) {
    const d = IdbSave.data;
    // back from the unboxing: the HUD starts off screen and slides in (CSS transitions on .hmUiOut)
    const scr = document.getElementById('scrHome');
    scr.classList.toggle('hmUiOut', !!slideIn);
    this.ids = ['me', ...d.members];
    this.at = {};
    this.el.hmSignLogo.innerHTML = idbLogoHtml();
    // NEW on GROUP until its drawer is first opened, and again (with a pulse, and on the drawer's Mascot
    // row) after a capsule won a mascot, until the mascot maker is opened
    this.el.hmGroupDot.style.display = d.seenGroup && !d.mascotHint ? 'none' : '';
    document.getElementById('hmGroupBtn').classList.toggle('hint', !!d.mascotHint);
    document.getElementById('hmMascotBtn').classList.toggle('hint', !!d.mascotHint);
    // a styling extra was won: STYLE calls out until its Extras tab is opened
    document.getElementById('hmStyle').classList.toggle('hint', !!(d.newExtras || []).length);
    this.el.hmGroupIco.src = idbFind(IDB_CHARMS, d.logo.charm).img;   // GROUP shows the group's own charm
    this.giftCount();
    IdbGiftPanel.close();
    this.el.hmMascot.innerHTML = idbMascotHtml(d.mascot);
    this.el.hmDrawerLogo.innerHTML = idbLogoHtml();
    this.el.hmNameTxt.textContent = `Name: ${idbGroupName()}`;
    this.el.hmLogoIco.src = idbFind(IDB_CHARMS, d.logo.charm).img;
    this.el.hmMascotIco.src = `idol-debut/assets/mascots/${idbFind(IDB_MASCOTS, d.mascot.kind).id}.webp`;
    this.el.hmMascotTxt.textContent = `Mascot: ${d.mascot.name}`;
    this.el.hmConfirm.classList.remove('show');
    this.closeBio();
    this.closeDrawer();
    this.el.hmHits.innerHTML = this.ids.map((id) => `<div class="idbHit" data-id="${id}"></div>`).join('');
    // a tap on an idol opens her info card (and she poses), as her name plate does
    for (const h of this.el.hmHits.children) idbButton(h, () => this.openBio(h.dataset.id));
    this.el.hmPlates.innerHTML = this.ids.map((id) => {
      const c = id === 'me' ? { name: d.me.name, col: '#ff5cb8' } : IDB_CANDIDATES.find((x) => x.id === id);
      return `<div class="hmPlate${id === 'me' ? ' leader' : ''}" data-id="${id}" style="--tc:${c.col}"><button>${c.name}<img src="idol-debut/assets/ui/glyph_heart.webp" alt=""></button></div>`;
    }).join('');
    for (const p of this.el.hmPlates.children) idbButton(p.firstElementChild, () => this.openBio(p.dataset.id));
    IdbCast.show(this.ids);
    for (const id of this.ids) { IdbCast.dressFor(id); IdbCast.idle(id); }
    IdbCast.toFront('me');
    IdbSound.music('main');
    this.poseIn = 2;
    // place everything just rebuilt (mascot, plates, hit boxes) now: entered from inside another
    // screen's frame (the unboxing's return), the next frame() would come only after a paint, and the
    // mascot showed one frame at its unsized default
    this.frame(0);
    if (slideIn) {
      void scr.offsetWidth;   // the off-screen state takes effect before the transitions start
      scr.classList.remove('hmUiOut');
    }
  },

  leave() {
    this.closeDrawer();
    this.closeBio();
  },

  openDrawer() {
    document.body.classList.add('hmDrawerOpen');
    if (!IdbSave.data.seenGroup) {
      IdbSave.set({ seenGroup: true });
      if (!IdbSave.data.mascotHint) this.el.hmGroupDot.style.display = 'none';
    }
  },
  closeDrawer() { document.body.classList.remove('hmDrawerOpen'); },

  openBio(id) {
    this.el.hmBioBody.innerHTML = idbBioHtml(id, false);
    idbReplay(this.el.hmBio, 'show');
    IdbCast.cheer(id);
  },
  closeBio() { this.el.hmBio.classList.remove('show'); },

  pokeMascot() { idbMascotReact(this.el.hmMascot.firstElementChild); },

  // The gifts button's badge: how many sealed capsules wait.
  giftCount() {
    const n = IdbSave.data.capsules.length;
    this.el.hmGiftN.textContent = String(n);
    this.el.hmGiftN.style.display = n ? '' : 'none';
    this.el.hmGifts.classList.toggle('has', n > 0);
  },

  // Every pair of a name plate, an idol's feet or the mascot with a HUD button that overlaps (tests).
  overlaps() {
    const rect = (el) => el.getBoundingClientRect();
    const hud = [...document.querySelectorAll('#hmActs .hmAct, #hmShow, #hmSign, #hmGifts')].map((el) => [el.id, rect(el)]);
    const things = [...this.el.hmPlates.querySelectorAll('button')].map((b) => [`plate ${b.parentElement.dataset.id}`, rect(b)]);
    for (const h of this.el.hmHits.children) {
      const r = rect(h);
      things.push([`feet ${h.dataset.id}`, { left: r.left, right: r.right, top: r.bottom - r.height * 0.12, bottom: r.bottom }]);
    }
    things.push(['mascot', rect(this.el.hmMascot.firstElementChild)]);
    const out = [];
    for (const [a, ra] of things) {
      for (const [b, rb] of hud) {
        if (ra.left < rb.right && rb.left < ra.right && ra.top < rb.bottom && rb.top < ra.bottom) out.push(`${a} x ${b}`);
      }
    }
    return out;
  },

  restart() {
    IdbSave.clear();
    idbGo('create');
  },

  // A point of the room image on the stage: the room covers the window (object-fit: cover, centred
  // across, IDB_HOME_ROOM.posY down), and the stage sits inside the safe area.
  room() {
    const R = IDB_HOME_ROOM;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = Math.max(W / R.w, H / R.h);
    const ox = (W - R.w * k) / 2 - IDB_EL.stage.offsetLeft;
    const oy = (H - R.h * k) * R.posY - IDB_EL.stage.offsetTop;
    return { k, at: (x, y) => [ox + x * k, oy + y * k] };
  },

  put(el, key, styles) {
    const v = JSON.stringify(styles);
    if (this.at[key] === v) return;
    this.at[key] = v;
    for (const [k, val] of Object.entries(styles)) el.style.setProperty(k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), val);
  },

  frame(dt) {
    const { u } = IDB_LAYOUT;
    const R = IDB_HOME_ROOM;
    const { k, at } = this.room();
    const narrow = Math.min(1, IDB_LAYOUT.W / IDB_LAYOUT.H / IDB_HOME_WIDE);   // 1 at 16:9 and wider, 0.75 at 4:3
    const hud = Math.max(IDB_HOME_HUD_MIN, narrow);
    const spread = IDB_HOME_SPREAD_MIN + (1 - IDB_HOME_SPREAD_MIN) * Math.max(0, (narrow - 0.75) / 0.25);
    this.put(this.el.scr, 'hud', { '--hs': hud.toFixed(3) });
    const places = {};
    const spot = (p) => [...at(R.leader.x + (p.x - R.leader.x) * spread, p.y), p.h * k];
    places.me = spot(R.leader);
    this.ids.slice(1).forEach((id, i) => { places[id] = spot(R.members[i]); });
    for (const [id, [x, y, h]] of Object.entries(places)) IdbCast.place(id, x, y, h);
    for (const hit of this.el.hmHits.children) {
      const [x, y, h] = places[hit.dataset.id];
      const w = h * 0.3;
      this.put(hit, `hit${hit.dataset.id}`, { left: `${x - w / 2}px`, top: `${y - h * 0.95}px`, width: `${w}px`, height: `${h * 0.95}px` });
    }
    for (const p of this.el.hmPlates.children) {
      const [x, y] = places[p.dataset.id];
      this.put(p, `plate${p.dataset.id}`, { left: `${x}px`, top: `${y + 0.8 * u}px` });
    }
    const [mx, my] = at(R.mascot.x, R.mascot.y);
    const ms = R.mascot.size * k;
    this.put(this.el.hmMascot, 'mascot', { left: `${mx}px`, top: `${my}px` });
    this.put(this.el.hmMascot.firstElementChild, 'mascotSize', { '--ms': `${ms}px` });
    this.poseIn -= dt;
    if (this.poseIn <= 0) {
      this.poseIn = IDB_HOME_POSE_SEC;
      IdbCast.cheer(idbPick(this.ids));
    }
  },
};
