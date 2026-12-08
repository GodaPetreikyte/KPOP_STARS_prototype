// shared/rig.js — Rig: the Spine trio (assets/spine/kpop_char, Spine 4.3) drawn by one WebGL canvas behind the page UI.
// Built on spine-webgl from the vendored spine-webcomponents 4.3.13 bundle (global `spine`), driven by our own
// Loop rather than <spine-skeleton> widgets so pages control order, camera, pause and step.
// Positions are CSS pixels with y down; an idol's (x, y) is the point between her feet.

const RIG_MAX_DPR = 2;               // not from the source: tuning guess, caps GPU cost on phones
const RIG_MIX = 0.2;                 // s, default mix between clips (tuning guess)
const RIG_BLINK_EVERY = [2.5, 5.5];  // s, random gap between blinks (tuning guess)

const Rig = {
  ready: false,
  data: null,           // spine.SkeletonData
  atlas: null,          // spine.TextureAtlas
  atlasImage: null,     // HTMLImageElement of the atlas page (for item icons)
  canvas: null,
  renderer: null,
  dpr: 1,
  idols: [],
  bodyHeight: 1,        // skeleton units from feet to top of head in the setup pose
  feetY: 0,             // skeleton units: lowest point of the setup pose
  camera: { x: 0, y: 0, zoom: 1, tx: 0, ty: 0, tzoom: 1, speed: 4 },  // CSS px focus + zoom, eased toward t*
  skinCache: {},
  onAfterRender: null,  // hook: called after each render (for same-frame canvas captures)

  // Loads the rig. Resolves when the atlas page has decoded. canvas: the page's <canvas id="rig">.
  init(canvas) {
    Rig.canvas = canvas;
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try { Rig.setup(img); resolve(); } catch (e) { reject(e); }
      };
      img.onerror = () => reject(new Error('atlas page failed to load'));
      img.src = SPINE_KPOP.pages['kpop_char.png'];
    });
  },

  setup(img) {
    Rig.atlasImage = img;
    const gl = Rig.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!gl) throw new Error('WebGL is not available');
    Rig.renderer = new spine.SceneRenderer(Rig.canvas, gl, true);
    Rig.atlas = new spine.TextureAtlas(SPINE_KPOP.atlas);
    for (const page of Rig.atlas.pages) page.setTexture(new spine.GLTexture(Rig.renderer.context, img));
    const b64 = SPINE_KPOP.skel.slice(SPINE_KPOP.skel.indexOf(',') + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    Rig.data = new spine.SkeletonBinary(new spine.AtlasAttachmentLoader(Rig.atlas)).readSkeletonData(bytes);
    Rig.measure();
    Rig.resize();
    window.addEventListener('resize', Rig.resize);
    Rig.ready = true;
  },

  // Setup-pose bounds of a dressed girl, in skeleton units: the reference for sizing every idol.
  measure() {
    const sk = new spine.Skeleton(Rig.data);
    sk.setSkin(Rig.lookSkin('singer', Rig.defaultLook('singer')));
    sk.setupPose();
    Rig.hideHelpers(sk);
    sk.updateWorldTransform(spine.Physics.none);
    const offset = new spine.Vector2(), size = new spine.Vector2();
    sk.getBounds(offset, size, []);
    Rig.feetY = offset.y;
    Rig.bodyHeight = size.y;
  },

  resize() {
    Rig.dpr = Math.min(RIG_MAX_DPR, window.devicePixelRatio || 1);
    const w = Rig.canvas.clientWidth, h = Rig.canvas.clientHeight;
    const cw = Math.max(1, Math.round(w * Rig.dpr)), ch = Math.max(1, Math.round(h * Rig.dpr));
    // Assigning width or height clears the GL canvas even to the same value; phones fire resize often (toolbar
    // show/hide), and each clear showed as a blank frame of the trio.
    if (Rig.canvas.width !== cw) Rig.canvas.width = cw;
    if (Rig.canvas.height !== ch) Rig.canvas.height = ch;
    if (!Rig.camera.x && !Rig.camera.tx) Rig.resetCamera(true);
  },

  // ---- looks → skins ----
  defaultLook(girlId) {
    const g = Progress.girl(girlId), look = {};
    for (const slot of GAME_DATA.slots) look[slot] = { item: g.start[slot], tint: null };
    return look;
  },

  // The rig's 'square' slot is an editor helper drawn by the default skin: never show or measure it.
  hideHelpers(sk) {
    const sq = sk.findSlot('square');
    if (sq) sq.pose.setAttachment(null);
  },

  slotIndex(name) {
    const s = Rig.data.findSlot(name);
    return s ? s.index : -1;
  },

  // An attachment copy that shows another atlas region (dress-up items share the template meshes).
  // A trimmed atlas region mapped onto a template mesh samples its atlas neighbours (the packer cut the
  // transparent margin the mesh still covers), so a swapped region gets its own untrimmed texture.
  paddedCache: {},
  paddedRegion(regionName) {
    if (Rig.paddedCache[regionName]) return Rig.paddedCache[regionName];
    const src = Rig.atlas.findRegion(regionName);
    if (!src) return null;
    const ow = src.originalWidth, oh = src.originalHeight;
    const cv = document.createElement('canvas');
    cv.width = ow; cv.height = oh;
    cv.getContext('2d').drawImage(Rig.atlasImage, src.x, src.y, src.width, src.height,
      src.offsetX, oh - src.offsetY - src.height, src.width, src.height);
    const r = new spine.TextureRegion();
    r.texture = new spine.GLTexture(Rig.renderer.context, cv);
    r.u = 0; r.v = 0; r.u2 = 1; r.v2 = 1;
    r.width = r.originalWidth = ow; r.height = r.originalHeight = oh;
    r.name = regionName;
    Rig.paddedCache[regionName] = r;
    return r;
  },

  swapped(att, regionName) {
    const region = Rig.paddedRegion(regionName);
    if (!region) { console.warn('[rig] missing region', regionName); return att; }
    const copy = att instanceof spine.MeshAttachment ? att.newLinkedMesh() : att.copy();
    copy.sequence.regions[0] = region;
    copy.sequence.update(copy);
    return copy;
  },

  regionOf(att) {
    const r = att && att.sequence && att.sequence.regions[0];
    return r ? r.name : null;
  },

  // A skin for one girl wearing `look` (slot -> { item }). Cached by content.
  lookSkin(girlId, look) {
    const key = girlId + '|' + GAME_DATA.slots.map(s => (look[s] && look[s].item) || '-').join(',');
    if (Rig.skinCache[key]) return Rig.skinCache[key];
    const g = Progress.girl(girlId);
    const skin = new spine.Skin('look:' + key);
    const add = name => { const s = Rig.data.findSkin(name); if (s) skin.addSkin(s); else console.warn('[rig] missing skin', name); };
    add('kpop_star_01');
    for (const name of GAME_DATA.makeup) add(name);
    add(g.eyes);
    for (const slot of GAME_DATA.slots) {
      const entry = look[slot];
      const item = entry && Progress.item(entry.item);
      if (!item) continue;
      const own = GAME_DATA.rigSlots[slot].map(Rig.slotIndex);
      const sources = [item.rig.skin].concat(item.rig.also || []);
      for (const srcName of sources) {
        const src = Rig.data.findSkin(srcName);
        if (!src) { console.warn('[rig] missing skin', srcName); continue; }
        for (const e of src.getAttachments()) {
          if (!own.includes(e.slotIndex)) continue;
          let att = e.attachment;
          const to = item.rig.swap && item.rig.swap[Rig.regionOf(att)];
          if (to) att = Rig.swapped(att, to);
          skin.setAttachment(e.slotIndex, e.placeholder, att);
        }
      }
    }
    Rig.skinCache[key] = skin;
    return skin;
  },

  // ---- idols ----
  // opts: { x, y, height (CSS px, feet to head), flip, anim }
  makeIdol(girlId, look, opts) {
    const idol = new RigIdol(girlId, look || Save.data.currentLooks[girlId], opts || {});
    Rig.idols.push(idol);
    return idol;
  },
  removeIdol(idol) { Rig.idols = Rig.idols.filter(i => i !== idol); },
  findAnim(name) { return Rig.data.findAnimation(name); },

  // ---- camera ----
  resetCamera(snap) {
    const c = Rig.camera;
    c.tx = Rig.canvas.clientWidth / 2; c.ty = Rig.canvas.clientHeight / 2; c.tzoom = 1;
    if (snap) { c.x = c.tx; c.y = c.ty; c.zoom = 1; }
  },
  focus(x, y, zoom, snap) {
    const c = Rig.camera;
    c.tx = x; c.ty = y; c.tzoom = zoom;
    if (snap) { c.x = x; c.y = y; c.zoom = zoom; }
  },

  // ---- frame ----
  update(dt) {
    const c = Rig.camera, k = 1 - Math.exp(-c.speed * dt);
    c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k; c.zoom += (c.tzoom - c.zoom) * k;
    for (const idol of Rig.idols) idol.update(dt);
  },

  render() {
    if (!Rig.ready) return;
    const r = Rig.renderer, cv = Rig.canvas, gl = r.context.gl;
    const c = Rig.camera, dpr = Rig.dpr;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    r.camera.setViewport(cv.width, cv.height);
    r.camera.position.x = c.x * dpr;
    r.camera.position.y = (cv.clientHeight - c.y) * dpr;
    r.camera.zoom = 1 / c.zoom;
    r.begin();
    const order = Rig.idols.filter(i => i.visible).sort((a, b) => a.z - b.z || a.y - b.y);
    for (const idol of order) r.drawSkeleton(idol.skeleton, -1, -1);
    r.end();
    if (Rig.onAfterRender) Rig.onAfterRender();
  },

  // Screen-space (CSS px) point of a CSS-space world point under the current camera.
  toScreen(x, y) {
    const c = Rig.camera, w = Rig.canvas.clientWidth, h = Rig.canvas.clientHeight;
    return { x: (x - c.x) * c.zoom + w / 2, y: (y - c.y) * c.zoom + h / 2 };
  },

  // ---- 2D captures ----
  // A canvas showing a girl's upper body in a look and pose, drawn through the shared GL canvas.
  // opts.zoom (1 = waist up), opts.focus: body height share (0 feet .. 1 head top) at the card centre.
  portrait(girlId, look, animName, animTime, w, h, opts) {
    const o = { zoom: 1, focus: 0.73, ...(opts || {}) };
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    if (!Rig.ready) return out;
    const sk = new spine.Skeleton(Rig.data);
    sk.setSkin(Rig.lookSkin(girlId, look));
    sk.setupPose();
    Rig.hideHelpers(sk);
    const anim = animName && Rig.findAnim(animName);
    if (anim) {
      const st = new spine.AnimationState(new spine.AnimationStateData(Rig.data));
      st.setAnimation(0, anim.name, true);
      st.update(animTime || 0.5); st.apply(sk);
    }
    // Frame: head and shoulders fill the card. Skeleton units → px.
    const scale = (h * 1.9 * o.zoom) / Rig.bodyHeight;
    const r = Rig.renderer, gl = r.context.gl, cv = Rig.canvas;
    if (cv.width < w || cv.height < h) return out;
    sk.x = w / 2; sk.y = h / 2 - (Rig.feetY + o.focus * Rig.bodyHeight) * scale; sk.scaleX = scale; sk.scaleY = scale;
    sk.updateWorldTransform(spine.Physics.pose);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    r.camera.setViewport(w, h);
    r.camera.position.x = w / 2; r.camera.position.y = h / 2; r.camera.zoom = 1;
    r.begin(); r.drawSkeleton(sk, -1, -1); r.end();
    out.getContext('2d').drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
    gl.viewport(0, 0, cv.width, cv.height);
    Rig.render(); // restore the scene in the same task so nothing flickers
    return out;
  },

  // An item icon cut from the atlas page.
  regionIcon(regionName, size) {
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const reg = Rig.atlas && Rig.atlas.findRegion(regionName);
    if (!reg) return cv;
    const sw = reg.width, sh = reg.height;
    const k = Math.min((size - 8) / sw, (size - 8) / sh);
    const dw = sw * k, dh = sh * k;
    cv.getContext('2d').drawImage(Rig.atlasImage, reg.x, reg.y, sw, sh, (size - dw) / 2, (size - dh) / 2, dw, dh);
    return cv;
  },
};

// One girl on screen.
class RigIdol {
  constructor(girlId, look, opts) {
    this.girlId = girlId;
    this.skeleton = new spine.Skeleton(Rig.data);
    const sd = new spine.AnimationStateData(Rig.data);
    sd.defaultMix = RIG_MIX;
    this.state = new spine.AnimationState(sd);
    this.x = opts.x || 0;
    this.y = opts.y || 0;
    this.height = opts.height || 300;
    this.flip = !!opts.flip;
    this.z = opts.z || 0;
    this.visible = true;
    this.alpha = 1;
    this.shade = 1;           // 0..1 brightness (dimmed girls in a solo)
    this.blinkIn = 1 + Math.random() * 2;
    this.current = null;      // current base clip name
    this.oneShotUntil = 0;    // s: a one-shot owns track 0 until this clock time
    this.clock = 0;
    this.idleName = opts.anim || GAME_DATA.anims.idle[0];
    this.setLook(look);
    this.play(this.idleName, true, 0);
    this.state.update(Math.random() * 2); // desync the trio's idles
  }

  setLook(look) {
    this.look = JSON.parse(JSON.stringify(look));
    this.skeleton.setSkin(Rig.lookSkin(this.girlId, this.look));
    this.skeleton.setupPoseSlots();
  }

  // Loop a clip on track 0 (no-op when it already plays).
  play(name, loop, mix) {
    if (!Rig.findAnim(name)) { console.warn('[rig] missing clip', name); return; }
    if (this.current === name) return;
    this.current = name;
    const e = this.state.setAnimation(0, name, loop !== false);
    e.mixDuration = mix === undefined ? RIG_MIX : mix;
    return e;
  }

  // Play a clip once, then go back to `after` (default: her idle).
  oneShot(name, after, mix) {
    const anim = Rig.findAnim(name);
    if (!anim) { console.warn('[rig] missing clip', name); return; }
    this.current = name;
    const e = this.state.setAnimation(0, name, false);
    e.mixDuration = mix === undefined ? 0.1 : mix;
    const back = after || this.idleName;
    const q = this.state.addAnimation(0, back, true, 0);
    q.mixDuration = RIG_MIX;
    this.oneShotUntil = this.clock + Math.max(0.1, anim.duration);
    this.afterOneShot = back;
  }

  busy() { return this.clock < this.oneShotUntil; }

  setIdle(name) { this.idleName = name; if (!this.busy()) this.play(name, true); }

  update(dt) {
    this.clock += dt;
    if (this.afterOneShot && !this.busy()) { this.current = this.afterOneShot; this.afterOneShot = null; }
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) {
      this.blinkIn = RIG_BLINK_EVERY[0] + Math.random() * (RIG_BLINK_EVERY[1] - RIG_BLINK_EVERY[0]);
      if (Rig.findAnim(GAME_DATA.anims.blink)) {
        this.state.setAnimation(1, GAME_DATA.anims.blink, false).mixDuration = 0;
        this.state.addEmptyAnimation(1, 0.05, 0);
      }
    }
    const sk = this.skeleton, dpr = Rig.dpr;
    const scale = (this.height * dpr) / Rig.bodyHeight;
    this.state.update(dt);
    this.state.apply(sk);
    sk.scaleX = this.flip ? -scale : scale;
    sk.scaleY = scale;
    sk.x = this.x * dpr;
    sk.y = (Rig.canvas.clientHeight - this.y) * dpr - Rig.feetY * scale;
    this.applyTints();
    Rig.hideHelpers(sk);
    sk.color.r = sk.color.g = this.shade; sk.color.b = Math.min(1, this.shade + 0.08); sk.color.a = this.alpha;
    sk.update(dt);
    sk.updateWorldTransform(spine.Physics.update);
  }

  applyTints() {
    for (const slot of GAME_DATA.slots) {
      const t = this.look[slot] && this.look[slot].tint;
      if (!t) continue;
      const r = parseInt(t.slice(1, 3), 16) / 255, g = parseInt(t.slice(3, 5), 16) / 255, b = parseInt(t.slice(5, 7), 16) / 255;
      for (const name of GAME_DATA.rigSlots[slot]) {
        const s = this.skeleton.findSlot(name);
        if (s) { s.pose.color.r = r; s.pose.color.g = g; s.pose.color.b = b; }
      }
    }
  }

  // Bounding box on screen in CSS px (for hit tests and effects), from the size rule, not the pose.
  box() {
    const w = this.height * 0.42;
    return { x: this.x - w / 2, y: this.y - this.height, w, h: this.height };
  }
}
