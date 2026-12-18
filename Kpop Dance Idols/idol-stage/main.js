// main.js — boot, URL switches, the frame loop, autoplay strokes and the window.__game test hook.
//
// URL switches (read once at boot):
// Where it opens: the first-time onboarding until it is done (onboard.js; at the step it was left on),
// then the hub.
//
//   ?reset            a fresh save
//   ?onboard          a fresh save and the onboarding from the start
//   ?onboard=<step>   the onboarding at that step (create, training, training.vocal / .rap / .pick, audition, members, name, logo),
//                     the save kept
//   ?concert=<city>   which city's concert (default: the one after the last played); with nothing
//                     learned it falls back to the first lesson's moves (IS_START_MOVES)
//   ?training         Training's lesson picker
//   ?map              the world map
//   ?wardrobe         the wardrobe (dressing up at home)
//   ?shop[=looks|show|coins|cities]  the Shop over the hub (shop.js)
//   ?comeback[=<city>] the comeback dress-up before a city's concert (default: the next city)
//   ?prep[=<city>]    the comeback prep before a city's concert (default: the next city)
//   ?keys=<song>          Melody Keys: a whole song (default mirror; IS_SONG_PARTS)
//   ?songs=N          every song's parts at N stars (0 forgets them; 1 learns every song)
//   ?lesson=<id>      straight into a Training lesson (an IS_LESSONS id; opens it even if locked)
//   ?learned=all      every move learned (swirls included)
//   ?rank=N           the positions (ranks.js): every position at exactly rank N (?rank=vocal:2: one), its inputs taught
//   ?lv=N             every position at exactly level N (?lv=rap:5: one); inputs unlocked there and not taught
//                     yet are taught first (the next room run is their lesson)
//   ?position=<p>     with ?concert: play it as vocal, dance, rap or mix
//   ?noranks          the positions off: lessons, song learning, level locks and line distribution as before
//   ?autoplay[=miss]  swipes every prompt itself (miss: the share of prompts it leaves, e.g. 0.3)
//   ?speed=N          the song and every timer N times faster (tests)
//   ?coins=N ?level=N set coins / player level
//   ?timer            drive the frame loop from a timer (headless tests: animation frames stall there)
//   ?onehand          the one-hand debug mode, for this visit (see below)
//   ?assets=all       every city's rewards owned (as if each had 3 stars; My Show has everything)
//   ?myshow[=watch|vocal|dance|rap|mix] My Show's setup (a Quick look started in that mode when one is named)
//
// One-hand debug mode (testing with a mouse): one swipe on either side clears both arrows of a
// two-arrow move, ←→ too (no DOUBLE).
// Turn it on or off in the debug panel (debug.js: the ` key), or
// from the browser console with __game.oneHand(true / false); it is remembered on this browser
// (IS_ONE_HAND_KEY) and a badge shows while it is on.

const IS_Q = new URLSearchParams(location.search);
const IS_AUTO = IS_Q.has('autoplay');
const IS_AUTO_MISS = IS_AUTO ? Math.min(1, parseFloat(IS_Q.get('autoplay')) || 0) : 0;
const IS_RATE = Math.max(0.25, parseFloat(IS_Q.get('speed')) || 1);
const IS_TIMER = IS_Q.has('timer');
const IS_ONE_HAND_KEY = 'kpopIdolStage.debug.oneHand';

const IsMain = {
  last: 0, frames: 0, errors: [], fakeId: 100,
  oneHand: false,   // the debug mode above

  async boot() {
    window.addEventListener('error', (e) => this.errors.push(String(e.message)));
    window.addEventListener('unhandledrejection', (e) => this.errors.push(String(e.reason)));
    const obStep = IS_Q.get('onboard');
    IsContent.report(IsContent.check());
    IsSave.load(IS_Q.has('reset') || (IS_Q.has('onboard') && !obStep));
    if (obStep && !IsSave.d.me.name && obStep !== 'create') IsSave.setMe({ name: IS_OB_NAMES[0] });   // a later step needs a name
    isObApplyName();
    const lv = parseInt(IS_Q.get('level'), 10);
    const coins = IS_Q.has('coins') ? parseInt(IS_Q.get('coins'), 10) : null;
    if (lv || coins != null) IsSave.setTest(lv || 0, coins);
    if (IS_Q.get('learned') === 'all') IsSave.setLearned(Object.keys(IS_MOVES));
    if (IS_Q.has('rank')) {   // ?rank=2 (every position) or ?rank=vocal:2
      const [a, b] = IS_Q.get('rank').split(':');
      if (b) IsRank.set(parseInt(b, 10) || 1, a); else IsRank.set(parseInt(a, 10) || 1);
    }
    if (IS_Q.has('lv')) {   // ?lv=5 (every position) or ?lv=rap:5: that level, its new inputs not taught yet
      const [a, b] = IS_Q.get('lv').split(':');
      if (b) IsRank.setLevel(parseInt(b, 10) || 1, a); else IsRank.setLevel(parseInt(a, 10) || 1);
    }
    IsRank.sync();
    if (IS_Q.has('songs')) IsSave.setAllParts(parseInt(IS_Q.get('songs'), 10) || 0);
    if (IS_Q.get('assets') === 'all') IsSave.setAllAssets();
    TlAudio.rate = IS_RATE;
    let saved = false;
    try { saved = localStorage.getItem(IS_ONE_HAND_KEY) === '1'; } catch (e) { /* private mode */ }
    this.setOneHand(IS_Q.has('onehand') || saved, false);
    TlUI.measure();
    TlFx.init();
    TlShowFx.init($('showBack'), $('showFront'), $('showEdge'));
    IsSwipe.init();
    IsTrain.init();
    IsMap.init();
    IsHub.init();
    IsWallet.init();
    IsFandom.init();
    IsCloseup.init();
    IsWardrobe.init();
    IsShop.build();
    IsShop.init();
    IsPrep.init();
    IsKeys.init();
    IsMyShow.init();
    IsAlbums.init();
    IsDebug.init();
    IsOnboard.init();
    window.addEventListener('pointerdown', () => TlAudio.unlock(), true);
    window.addEventListener('resize', () => this.resize());
    await TlIdols.init($('idolLayer'));
    IsContent.checkClips(TlIdols.list[0].wc.skeleton.data);
    await IsCloset.applyAll();
    await IsCloset.makeIcons();
    document.body.classList.add('loaded');
    this.next();
    const lesson = IS_LESSONS.find((l) => l.id === IS_Q.get('lesson'));
    if (IS_Q.has('onboard')) {
      IsOnboard.enter(obStep || 'create');
    } else if (lesson) {
      IsTrain.allOpen = true;
      IsTrain.start(lesson);
    } else if (IS_Q.has('concert')) {
      IsConcert.enter(IS_Q.get('concert') || this.nextCity(), IS_Q.has('position') ? { position: IS_Q.get('position') } : {});
    } else if (IS_Q.has('training')) {
      IsTrain.enterPicker();
    } else if (IS_Q.has('map')) {
      IsMap.enter();
    } else if (IS_Q.has('prep')) {
      IsPrep.enter(IS_Q.get('prep') || this.nextCity());
    } else if (IS_Q.has('keys')) {
      const song = IS_Q.get('keys') || 'mirror';
      IsKeys.start(IS_SONG_PARTS[song] ? song : 'mirror');
    } else if (IS_Q.has('comeback')) {
      IsWardrobe.comebackFor(IS_Q.get('comeback') || this.nextCity());
    } else if (IS_Q.has('wardrobe')) {
      IsWardrobe.enter();
    } else if (IS_Q.has('myshow')) {
      IsHub.enter();
      const mode = IS_Q.get('myshow');
      if (mode) IsMyShow.dice(mode === 'perform' ? 'dance' : mode); else IsMyShow.open();
    } else if (IS_Q.has('shop')) {
      IsHub.enter();
      IsShop.open(IS_Q.get('shop') || 'looks');
    } else if (IsSave.d.onboard !== 'done') {
      IsOnboard.enter(IsSave.d.onboard);
    } else {
      IsHub.enter();
    }
  },

  // The first city not played yet, else the one after the last played.
  nextCity() {
    const fresh = IS_CITIES.find((c) => !IsSave.d.cities[c.id]);
    if (fresh) return fresh.id;
    const i = IS_CITIES.findIndex((c) => c.id === IsSave.d.atCity);
    return IS_CITIES[(i + 1) % IS_CITIES.length].id;
  },

  resize() {
    TlUI.measure();
    TlFx.resize();
    IsSwipe.resize();
    IsStage.reframe();
    TlIdols.checkCanvas();
    if (document.body.dataset.phase === 'map') { IsMap.resize(); IsMap.layout(); }
    if (document.body.dataset.phase === 'hub') IsHub.layout();
    IsOnboard.layout();
  },

  loop(t) {
    const dt = Math.min(0.05, this.last ? (t - this.last) / 1000 : 0.016);
    this.last = t;
    this.frames++;
    try {
      IsConcert.update(dt);
      IsMyShow.update(dt * IS_RATE);
      IsMap.update(dt);
      IsHub.update(dt);
      IsWardrobe.update(dt);
      IsTrain.update(dt);
      IsKeys.update(dt);
      IsOnboard.update(dt);
      IsHint.update(dt);
      TlFx.tick(dt);
    } catch (e) {
      this.errors.push(String(e && e.stack || e));
      console.error(e);
    }
    this.next();
  },
  // The one-hand debug mode on or off (remember: keep it for later visits).
  setOneHand(on, remember) {
    this.oneHand = !!on;
    if (remember) {
      try { localStorage.setItem(IS_ONE_HAND_KEY, this.oneHand ? '1' : '0'); } catch (e) { /* private mode */ }
    }
    let badge = $('debugBadge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'debugBadge';
      badge.textContent = 'DEBUG · one hand';
      $('stage').appendChild(badge);
    }
    badge.hidden = !this.oneHand;
    return this.oneHand;
  },

  // ?timer (headless tests, where animation frames stall under virtual time): a 60 Hz timer instead.
  next() {
    if (IS_TIMER) setTimeout(() => this.loop(performance.now()), 16);
    else requestAnimationFrame((tt) => this.loop(tt));
  },

  // A stroke through the real input path: pointer events on whatever is under each point (as a finger),
  // pts in stage shares. steps: points between each pair.
  fakeStroke(pts, steps = 6) {
    const st = $('stage').getBoundingClientRect();
    const id = this.fakeId++;
    const at = ([fx, fy]) => [st.left + fx * st.width, st.top + fy * st.height];
    const send = (type, [x, y]) => {
      const el = type === 'pointerdown' ? document.elementFromPoint(x, y) : $('touch');
      if (type === 'pointerdown' && el !== $('touch')) this.errors.push(`autoplay: covered at ${Math.round(x)},${Math.round(y)} by ${el?.id || el?.className}`);
      el?.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: id, pointerType: 'touch' }));
    };
    const path = [];
    for (let i = 0; i < pts.length - 1; i++) {
      for (let k = 0; k < steps; k++) {
        const f = k / steps;
        path.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]);
      }
    }
    path.push(pts[pts.length - 1]);
    send('pointerdown', at(path[0]));
    for (const p of path.slice(1)) send('pointermove', at(p));
    send('pointerup', at(path[path.length - 1]));
  },
};

window.__game = {
  state: () => {
    const ph = document.body.dataset.phase;
    if (IsShop.on) return { phase: 'shop', shop: IsShop.state() };
    if (ph?.startsWith('ob')) return IsOnboard.state();
    if (ph === 'hub') return IsHub.state();
    if (ph === 'wardrobe') return IsWardrobe.state();
    if (ph === 'prep') return IsPrep.state();
    if (ph === 'keys') return IsKeys.state();
    if (IsMyShow.run) return { ...IsConcert.state(), myshow: IsMyShow.state() };
    return ph === 'map' ? IsMap.state() : ['picker', 'lesson'].includes(ph) ? IsTrain.state() : IsConcert.state();
  },
  hub: () => IsHub.enter(),
  onboard: (step) => IsOnboard.enter(step),
  onboarding: () => IsOnboard.state(),
  closeup: (i) => IsCloseup.open(i),
  map: (select) => IsMap.enter({ select }),
  fly: (city) => IsMap.fly(IS_CITIES.find((c) => c.id === city)),
  errors: IsMain.errors,
  stroke: (pts, steps) => IsMain.fakeStroke(pts, steps),
  enter: (city) => IsConcert.enter(city),
  training: () => IsTrain.enterPicker(),
  prep: (city) => IsPrep.enter(city || IsMain.nextCity()),
  keys: (song, opts) => IsKeys.start(song, opts),
  // a tap at a share of the stage (0..1 each way), as a finger: Melody Keys' keys take these
  press: (fx, fy) => {
    const st = $('stage').getBoundingClientRect();
    const x = st.left + fx * st.width;
    const y = st.top + fy * st.height;
    const el = document.elementFromPoint(x, y);
    el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: IsMain.fakeId++, pointerType: 'touch' }));
    return el?.id || el?.className || null;
  },
  // a tap on the element `sel` (a CSS selector) as a finger would: on whatever is on top at its middle
  tap: (sel) => {
    const t = document.querySelector(sel);
    const r = t?.getBoundingClientRect();
    if (!r) return 'missing';
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const el = document.elementFromPoint(x, y);
    if (!el || !(el === t || t.contains(el))) return `covered by ${el?.id || el?.className}`;
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y }));   // el may be an svg part
    return 'ok';
  },
  oneHand: (on = true) => IsMain.setOneHand(on, true),
  // My Show: its stage (a saved show's index opens that one), a Quick show in a mode (watch or a part), a cue
  myshow: (k) => IsMyShow.open(k != null ? IsSave.d.shows[k] : undefined),
  quickShow: (mode = 'watch') => IsMyShow.dice(mode === 'perform' ? 'dance' : mode),
  cue: (id) => IsMyShow.cue(id),   // My Show's live tray: 'confetti', 'fx:<city>', 'lyrics'
  showtime: (mode = 'watch') => IsMyShow.start(mode),   // from My Show's setup
  albums: () => IsAlbums.open(),
};

IsMain.boot();
