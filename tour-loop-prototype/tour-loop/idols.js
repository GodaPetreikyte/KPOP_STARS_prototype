// idols.js — Luna, Mina and Sora: the current kpop_char rig (Spine 4.3, TL_IDOL_RAW) drawn three times on
// one overlay in #idolLayer. Screens place each idol by her feet (place) or park her off screen (hide).
//
// Looks (as spotlight-mix): wardrobe art covers a template mesh's whole canvas (UVs 0..1), so wearing an
// item gives a copy of the template's attachment a new texture. The three skeletons share one
// SkeletonData, so nothing in the data changes: each idol gets her own Skin of attachment copies.
// A category with no item shows her original part (Unity OriginalLook): her own hair skin, her own clothes,
// her base eyeshadow. An outfit replaces her top, jacket, sleeves, belt, bottom and shoes, and keeps her
// earrings and accessory.

const TL_OUTFIT_SLOTS = /sleeve|dressup\/top|dressup\/jacket|dressup\/belt|dressup\/skirt|pants|shorts|shoe/;

const TlIdols = {
  list: [],
  textures: new Map(),     // data URI -> Promise<GLTexture>
  ready: null,

  init(layer) {
    const b = TL_IDOL_BOUNDS;
    const waits = TL_IDOLS.map((def, i) => {
      const slot = document.createElement('div');
      slot.className = 'idolSlot';
      layer.appendChild(slot);
      const el = document.createElement('spine-skeleton');
      el.rawData = TL_IDOL_RAW;
      el.setAttribute('overlay-id', 'tl');
      el.setAttribute('skeleton', 'idol.skel');
      el.setAttribute('atlas', 'idol.atlas');
      el.setAttribute('skin', `kpop_star_01,${def.id}/eyes,${def.id}/hair,${def.id}/clothes`);
      el.setAttribute('animation', def.idle);
      el.setAttribute('fit', 'contain');
      el.setAttribute('bounds-x', String(b.x));
      el.setAttribute('bounds-y', String(b.y));
      el.setAttribute('bounds-width', String(b.w));
      el.setAttribute('bounds-height', String(b.h));
      slot.appendChild(el);
      const idol = { i, def, slot, el, wc: null, placed: '', x: 0, y: 0, h: 0, shown: false, clip: null, scrubbing: false, lookKey: '' };
      this.list.push(idol);
      return el.whenReady.then((wc) => {
        idol.wc = wc;
        if (i === 0) tlCapDpr(el.overlay);
        this.hideControlSquare(wc.skeleton);
        wc.state.data.defaultMix = 0.2;
        wc.state.tracks[0].trackTime = i * 1.3;
        this.ownUpdate(idol);
      });
    });
    this.hideAll();
    this.ready = Promise.all(waits);
    return this.ready;
  },

  // Every frame from the setup pose, then her clips (as Unity's IdolRenderer): a clip that does not key
  // a bone would otherwise leave it where the last one did (a dance mixed per part in Dance Practice
  // left an idol stuck in its pose). Dance Practice replaces this while it drives the idols.
  ownUpdate(idol) {
    idol.wc.update = (dt, sk, st) => {
      st.update(dt);
      sk.update(dt);
      sk.setupPoseBones();
      st.apply(sk);
      sk.updateWorldTransform(spine.Physics.update);
    };
  },

  // The default skin holds an animator's slider panel under the feet (as move-sketch).
  hideControlSquare(sk) {
    const slot = sk.findSlot('square');
    if (!slot) return;
    sk.data.defaultSkin?.removeAttachment(slot.data.index, 'square');
    slot.pose.setAttachment(null);
  },

  // Feet at (x, y) px in #stage, `h` px from feet to hair top. Written only when it changed.
  place(i, x, y, h) {
    const d = this.list[i];
    d.x = x; d.y = y; d.h = h; d.shown = true;
    const key = `${x.toFixed(1)},${y.toFixed(1)},${h.toFixed(1)}`;
    if (key === d.placed) return;
    d.placed = key;
    const b = TL_IDOL_BOUNDS;
    const u = h / TL_IDOL_SPINE_H;
    const s = d.slot.style;
    s.width = `${b.w * u}px`;
    s.height = `${b.h * u}px`;
    s.left = `${x + b.x * u}px`;
    s.top = `${y - (b.y + b.h) * u}px`;
  },
  // Parked above and left of the screen (never below: that would make the page scrollable).
  hide(i) {
    const d = this.list[i];
    d.shown = false;
    d.placed = '';
    d.slot.style.left = '-200vw';
    d.slot.style.top = '-200vh';
  },
  hideAll() { this.list.forEach((d) => this.hide(d.i)); },

  // Her brightness (1 = as drawn): the Style carousel dims the idols behind.
  tint(i, k) {
    const sk = this.list[i].wc?.skeleton;
    if (!sk || Math.abs(sk.color.r - k) < 0.002) return;
    sk.color.r = sk.color.g = sk.color.b = k;
  },

  // The overlay draws widgets in the order they were added: far (feet higher up) first, near last.
  sortDepth() {
    const sorted = [...this.list].sort((a, b) => a.y - b.y || a.i - b.i);
    const key = sorted.map((d) => d.i).join();
    const ov = this.list[0].el.overlay;
    if (key === this.order || !ov || this.list.some((d) => !d.el.overlay)) return;
    this.order = key;
    for (const d of sorted) { ov.removeWidget(d.el); ov.addWidget(d.el); }
  },

  // The box she covers on screen, for taps: her body, not the rig's bounds (hidden slots above the head).
  hit(i, px, py) {
    const d = this.list[i];
    if (!d.shown) return false;
    const w = d.h * 0.26;
    return px > d.x - w && px < d.x + w && py < d.y + d.h * 0.02 && py > d.y - d.h * 0.98;
  },

  // --- clips
  state(i) { return this.list[i].wc?.state; },
  idle(i) {
    const st = this.state(i);
    const d = this.list[i];
    if (!st) return;
    d.scrubbing = false;
    if (d.clip === d.def.idle) return;
    d.clip = d.def.idle;
    st.setAnimation(0, d.def.idle, true);
  },
  // Returns its length in seconds at `speed`.
  play(i, clip, loop, speed = 1) {
    const st = this.state(i);
    if (!st) return 0;
    const d = this.list[i];
    d.scrubbing = false;
    d.clip = clip;
    const e = st.setAnimation(0, clip, !!loop);
    e.timeScale = speed;
    return e.animation.duration / speed;
  },
  // Plays a clip once, then back to her idle. Returns its length.
  playOnce(i, clip, speed = 1) {
    const st = this.state(i);
    if (!st) return 0;
    const len = this.play(i, clip, false, speed);
    st.addAnimation(0, this.list[i].def.idle, true, 0);
    this.list[i].clip = null;
    return len;
  },
  playMove(i, moveId) { return this.playOnce(i, TL_MOVES[moveId].clip, TL_DANCE_SPEED); },
  // Holds a move at a share of its length (the trace steers the lead idol).
  scrub(i, moveId, frac) {
    const st = this.state(i);
    if (!st) return;
    const d = this.list[i];
    const clip = TL_MOVES[moveId].clip;
    if (!d.scrubbing || d.clip !== clip) {
      d.scrubbing = true;
      d.clip = clip;
      const e = st.setAnimation(0, clip, false);
      e.timeScale = 0;
    }
    const e = st.tracks[0];
    e.trackTime = Math.max(0, Math.min(0.999, frac)) * e.animation.duration;
  },
  // Seconds left in her current non-looping clip (0 when idle or looping).
  timeLeft(i) {
    const e = this.state(i)?.tracks[0];
    if (!e || e.loop) return 0;
    return Math.max(0, e.animation.duration - e.trackTime) / (e.timeScale || 1);
  },

  // --- looks
  texture(uri) {
    if (!this.textures.has(uri)) {
      const gl = this.list[0].el.overlay.renderer.context;
      this.textures.set(uri, new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(new spine.GLTexture(gl, img));
        img.onerror = () => reject(new Error('tour-loop: a look texture failed to load'));
        img.src = uri;
      }));
    }
    return this.textures.get(uri);
  },
  // A copy of a template attachment pointing at a texture covering the whole image (mesh UVs are
  // computed against region.page's size, so the region gets a page of its own).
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

  // look: { hair, makeup, outfit } item ids (null = her original part).
  async applyLook(i, look) {
    const d = this.list[i];
    const key = `${look.hair}|${look.makeup}|${look.outfit}`;
    if (key === d.lookKey) return;
    d.lookKey = key;
    const id = d.def.id;
    const sk = d.wc.skeleton;
    const data = sk.data;
    const hair = TlRules.item('hair', look.hair);
    const mk = TlRules.item('makeup', look.makeup);
    const of = TlRules.item('outfit', look.outfit);
    // template skin -> slot name or region name -> texture uri
    const jobs = [];
    if (hair) jobs.push(['hair template', (slot) => ({ 'hair back': hair.back, 'hair base': hair.base, 'hair bangs': hair.bangs })[slot]]);
    if (mk) {
      jobs.push(['makeup/eyeshadow', () => mk.eyeshadow]);
      jobs.push(['makeup/blush', () => mk.blush]);
    }
    if (of) {
      jobs.push([of.long ? 'dressup/skirt long' : 'dressup/skirt short', () => of.skirt]);
      jobs.push(['dressup/top', () => of.top]);
      jobs.push(['dressup/shoes', (slot, region) => (region.includes('side') ? of.shoeSide : of.shoeStraight)]);
      if (of.sleeveUpper) jobs.push(['dressup/sleeves upper', () => of.sleeveUpper]);
      if (of.sleeveLower) jobs.push(['dressup/sleeves lower', () => of.sleeveLower]);
    }
    const uris = new Set();
    const plan = [];
    for (const [skinName, pick] of jobs) {
      for (const e of data.findSkin(skinName).getAttachments()) {
        const slot = data.slots[e.slotIndex].name;
        const u = pick(slot, e.attachment.sequence?.regions[0]?.name || '');
        if (!u) continue;
        uris.add(u);
        plan.push({ e, u });
      }
    }
    const tex = {};
    await Promise.all([...uris].map(async (u) => { tex[u] = await this.texture(u); }));
    if (d.lookKey !== key) return;   // a newer look was asked for while these loaded
    const skin = new spine.Skin(`${id}-${key}`);
    skin.addSkin(data.findSkin('kpop_star_01'));
    skin.addSkin(data.findSkin(`${id}/eyes`));
    if (!hair) skin.addSkin(data.findSkin(`${id}/hair`));
    for (const e of data.findSkin(`${id}/clothes`).getAttachments()) {
      if (of && TL_OUTFIT_SLOTS.test(data.slots[e.slotIndex].name)) continue;
      skin.setAttachment(e.slotIndex, e.placeholder, e.attachment);
    }
    for (const { e, u } of plan) skin.setAttachment(e.slotIndex, e.placeholder, this.retextured(e.attachment, tex[u]));
    sk.setSkin(skin);
    sk.setupPoseSlots();
  },

  // The overlay misses pixel-ratio-only changes: rebuild a stale canvas (as spotlight-mix).
  checkCanvas() {
    const o = this.list[0]?.el?.overlay;
    if (!o || !o.canvas || !o.parentElement || !o.renderer) return;
    const par = o.parentElement;
    const w = Math.round(o.screenToWorldLength(par.clientWidth * (1 + o.overflowLeft + o.overflowRight)));
    const h = Math.round(o.screenToWorldLength(par.clientHeight * (1 + o.overflowTop + o.overflowBottom)));
    if (Math.abs(o.canvas.width - w) > 1 || Math.abs(o.canvas.height - h) > 1) {
      o.lastCanvasBaseWidth = -1;
      o.updateCanvasSize();
    }
  },
  // With no idol on screen the overlay still clears its canvas every frame: pause it.
  setRendering(on) {
    const o = this.list[0]?.el?.overlay;
    if (!o || document.hidden) return;
    if (on && !o.visible) {
      o.visible = true;
      o.startRenderingLoop();
    } else if (!on && o.visible) {
      o.visible = false;
    }
  },
  widgetCounts() {
    const o = this.list[0]?.el?.overlay;
    return this.list.map((d) => (o ? o.widgets.filter((w) => w === d.el).length : -1));
  },
};

// Phones report a pixel ratio up to ~3; cap the Spine overlay at 2x (as spotlight-mix).
function tlCapDpr(o) {
  const r = window.devicePixelRatio || 1;
  if (!o || r <= TL_SPINE_DPR_CAP) return;
  o.dprScale = r / TL_SPINE_DPR_CAP;
  o.updateWidgetScales();
  o.lastCanvasBaseWidth = -1;
  o.updateCanvasSize();
}
