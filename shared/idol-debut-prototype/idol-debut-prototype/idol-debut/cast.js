// cast.js — every idol on screen: the kpop_char 4.3 rig (idol-balance's bundle) drawn once per idol on
// one overlay in #idolLayer. 'me' is the player's idol; the others are IDB_CANDIDATES. Each is created
// the first time a screen needs her and kept (hidden with her slot) after that.
//
// Looks (as spotlight-mix/idols.js): every sprite in a dress-up category shares one canvas and the rig's
// meshes cover that whole canvas, so a look only gives meshes new textures. The skeletons share one
// SkeletonData, so nothing in the data changes: each idol gets her own Skin of attachment copies.
// A candidate with `star` wears that rig idol's own eyes, hair and clothes skins.
//
// Placement: `place(id, x, y, h)` puts her feet on (x, y) stage px, h px from feet to hair top; written
// only when it changes. Draw order is the overlay's widget order, so `toFront` moves one to the end.

const IdbCast = {
  layer: null,
  idols: {},
  textures: new Map(),        // data URI -> Promise<GLTexture>
  dprCapped: false,

  init(layer) { this.layer = layer; },

  // The idol with this id, created on first use. Resolves once her rig is loaded and dressed.
  get(id) {
    if (this.idols[id]) return this.idols[id];
    const b = IDB_IDOL_BOUNDS;
    const slot = document.createElement('div');
    slot.className = 'idolSlot';
    slot.style.display = 'none';
    this.layer.appendChild(slot);
    const el = document.createElement('spine-skeleton');
    el.rawData = SPINE_IDOL_RAW;
    el.setAttribute('overlay-id', 'idb');
    el.setAttribute('skeleton', 'idol.skel');
    el.setAttribute('atlas', 'idol.atlas');
    el.setAttribute('skin', 'kpop_star_01');
    el.setAttribute('animation', IDB_IDLES[0]);
    el.setAttribute('fit', 'contain');
    el.setAttribute('bounds-x', String(b.x));
    el.setAttribute('bounds-y', String(b.y));
    el.setAttribute('bounds-width', String(b.w));
    el.setAttribute('bounds-height', String(b.h));
    slot.appendChild(el);
    const idol = { id, slot, el, wc: null, sk: null, idle: IDB_IDLES[Object.keys(this.idols).length % IDB_IDLES.length], placed: '', shown: false, lookKey: '' };
    idol.ready = el.whenReady.then((wc) => {
      idol.wc = wc;
      idol.sk = wc.skeleton;
      if (!this.dprCapped) { this.dprCapped = true; idbCapDpr(el.overlay); }
      this.hideControlSquare(wc.skeleton);
      wc.state.data.defaultMix = 0.25;
      wc.state.setAnimation(0, idol.idle, true).trackTime = Math.random() * 3;
      wc.beforeUpdateWorldTransforms = () => this.healPhysics(idol);
      return idol;
    });
    this.idols[id] = idol;
    return idol;
  },

  hideControlSquare(sk) {
    const slot = sk.findSlot('square');
    if (!slot) return;
    sk.data.defaultSkin?.removeAttachment(slot.data.index, 'square');
    slot.pose.setAttachment(null);
  },

  // An idol hidden with her slot (display: none) comes back with NaN hair and skirt physics (seen on
  // hair 22: the physics-driven back hair and bangs vanished, only the head-bound base stayed). Reset
  // when that happens; checked before every world transform, a few numbers per idol.
  healPhysics(idol) {
    const list = idol.sk.physics;
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (Number.isFinite(c.cx) && Number.isFinite(c.rotateOffset)) continue;
      for (const p of list) p.reset(idol.sk);
      console.warn('[idol-debut] physics reset', idol.id);
      return;
    }
  },

  // Shows exactly these ids (their slots); every other idol is hidden.
  show(ids) {
    for (const [id, idol] of Object.entries(this.idols)) {
      const on = ids.includes(id);
      if (on !== idol.shown) {
        idol.shown = on;
        idol.slot.style.display = on ? '' : 'none';
      }
    }
    for (const id of ids) {
      const idol = this.get(id);
      if (!idol.shown) {
        idol.shown = true;
        idol.slot.style.display = '';
        if (idol.sk) this.healPhysics(idol);
      }
    }
  },

  place(id, x, y, h) {
    const idol = this.get(id);
    const key = `${x.toFixed(1)},${y.toFixed(1)},${h.toFixed(1)}`;
    if (key === idol.placed) return;
    idol.placed = key;
    const b = IDB_IDOL_BOUNDS;
    const unit = h / IDB_SPINE_H;
    const s = idol.slot.style;
    s.width = `${b.w * unit}px`;
    s.height = `${b.h * unit}px`;
    s.left = `${x + b.x * unit}px`;
    s.top = `${y - (b.y + b.h) * unit}px`;
  },

  // Draw her over the others (the overlay draws widgets in list order).
  toFront(id) {
    const el = this.get(id).el;
    const list = el.overlay?.widgets;
    if (!list) return;
    const i = list.indexOf(el);
    if (i >= 0 && i !== list.length - 1) { list.splice(i, 1); list.push(el); }
  },

  // Darkens her a little (v < 1), or back to full colour (1): unpicked girls once two are picked.
  async tint(id, v) {
    const idol = await this.get(id).ready;
    idol.sk.color.set(v, v, v * 1.04 > 1 ? 1 : v * 1.04, 1);
  },

  // ---- clips (track 0; the audition takes over her update instead, audition-idols.js)
  async idle(id) {
    const idol = await this.get(id).ready;
    const cur = idol.wc.state.tracks[0];
    if (cur && cur.animation.name === idol.idle) return;
    idol.wc.state.setAnimation(0, idol.idle, true);
  },
  async cheer(id, clip) {
    const idol = await this.get(id).ready;
    const st = idol.wc.state;
    st.setAnimation(0, clip || IDB_CHEERS[Math.floor(Math.random() * IDB_CHEERS.length)], false);
    st.addAnimation(0, idol.idle, true, 0);
  },
  async dance(id, clip, at = 0, speed = 1) {
    const idol = await this.get(id).ready;
    const cur = idol.wc.state.tracks[0];
    if (cur && cur.animation.name === clip && cur.loop) { cur.timeScale = speed; return; }
    const e = idol.wc.state.setAnimation(0, clip, true);
    e.trackTime = at;
    e.timeScale = speed;
  },

  // ---- looks
  texture(idol, uri) {
    if (!this.textures.has(uri)) {
      this.textures.set(uri, new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(new spine.GLTexture(idol.el.overlay.renderer.context, img));
        img.onerror = () => reject(new Error('idol-debut: a look texture failed to load'));
        img.src = uri;
      }));
    }
    return this.textures.get(uri);
  },

  // A copy of a mesh pointing at a new texture covering the whole image (spotlight-mix's).
  retextured(att, tex) {
    const copy = att.copy();
    const old = copy.sequence.regions[0];
    const img = tex.getImage();
    const page = Object.assign(Object.create(Object.getPrototypeOf(old.page)), old.page, { texture: tex, width: img.width, height: img.height });
    copy.sequence.regions[0] = Object.assign(Object.create(Object.getPrototypeOf(old)), old, {
      page, texture: tex, u: 0, v: 0, u2: 1, v2: 1, degrees: 0, offsetX: 0, offsetY: 0,
      width: img.width, height: img.height, originalWidth: img.width, originalHeight: img.height,
    });
    copy.updateSequence();
    return copy;
  },

  // Dresses her: `look` { hair, eyes, outfit, extra } (ids in IDB_LOOKS / IDB_EYES), or `star` (a rig
  // idol's own skins). A second call with the same look does nothing.
  async dress(id, { look = null, star = null }) {
    const idol = await this.get(id).ready;
    const key = star || IDB_LOOK_KEYS.map((k) => look[k]).join('|');
    if (key === idol.lookKey) return;
    idol.lookKey = key;
    const data = idol.sk.data;
    const skin = new spine.Skin(`${id}-${key}`);
    let tint = null;
    if (star) {
      for (const n of ['kpop_star_01', `${star}/eyes`, `${star}/hair`, `${star}/clothes`]) skin.addSkin(data.findSkin(n));
    } else {
      const hair = IDB_LOOKS.hair.find((h) => h.id === look.hair) || IDB_LOOKS.hair[0];
      const fit = IDB_LOOKS.outfits.find((o) => o.id === look.outfit) || IDB_LOOKS.outfits[0];
      const extra = IDB_LOOKS.extras.find((e) => e.id === look.extra);
      const eyes = IDB_EYES.find((e) => e.id === look.eyes) || IDB_EYES[0];
      tint = eyes.tint || null;
      const bySlot = { 'hair back': hair.back, 'hair bangs': hair.bangs, 'hair base': hair.base, 'dressup/top': fit.top, 'dressup/skirt': fit.skirt };
      const uris = [...Object.values(bySlot), fit.shoeSide, fit.shoeStraight];
      if (extra) uris.push(extra.img);
      const tex = {};
      await Promise.all(uris.map(async (u) => { tex[u] = await this.texture(idol, u); }));
      if (idol.lookKey !== key) return;   // a newer pick came in while these loaded
      skin.addSkin(data.findSkin('kpop_star_01'));
      skin.addSkin(data.findSkin(`${eyes.skin}/eyes`));
      const skins = ['hair template', 'dressup/top', 'dressup/skirt short', 'dressup/shoes'];
      if (extra) skins.push(`dressup/${extra.kind}`);
      for (const n of skins) {
        for (const e of data.findSkin(n).getAttachments()) {
          const rName = e.attachment.sequence?.regions[0]?.name || '';
          let uri = bySlot[data.slots[e.slotIndex].name];
          if (n === 'dressup/shoes') uri = rName.includes('side') ? fit.shoeSide : fit.shoeStraight;
          if (extra && n === `dressup/${extra.kind}`) uri = extra.img;
          skin.setAttachment(e.slotIndex, e.placeholder, uri ? this.retextured(e.attachment, tex[uri]) : e.attachment);
        }
      }
    }
    idol.tint = tint;
    idol.sk.setSkin(skin);
    this.resetSlots(idol);
  },

  // Slots back to their setup pose (attachments, colours, draw order), then her iris tint again.
  resetSlots(idol) {
    const sk = idol.sk;
    sk.setupPoseSlots();
    const [r, g, b] = idol.tint || [1, 1, 1];
    for (const n of ['iris R', 'iris L']) {
      const sl = sk.findSlot(n);
      if (!sl) continue;
      sl.pose.color.set(r, g, b, 1);
      sl.appliedPose.color.set(r, g, b, 1);
    }
  },

  // The candidate's or the player's look, from the save.
  dressFor(id) {
    if (id === 'me') return this.dress('me', { look: IdbSave.data.me });
    const c = IDB_CANDIDATES.find((x) => x.id === id);
    return this.dress(id, c.star ? { star: c.star } : { look: idbCandidateLook(c) });
  },
};

function idbCapDpr(o) {
  const r = window.devicePixelRatio || 1;
  if (!o || r <= IDB_DPR_CAP) return;
  o.dprScale = r / IDB_DPR_CAP;
  o.updateWidgetScales();
  o.lastCanvasBaseWidth = -1;
  o.updateCanvasSize();
}
