// myshow.js — My Show (design/gdd/creative-showcase.md): a stage of the player's own, built live from what
// the tour gave (rewards.js). Opens from the hub once a concert has given a song, straight onto the stage:
// the show plays while the player changes it, in pictures, from the dock down the right edge (#msDock).
//   play     Watch (no prompts: the girls perform it and the player cues the show with the four big buttons,
//            #msCues, each with its own cooldown), or play a part: Vocal, Dance, Rap (each at your rank's
//            inputs), or Mix once it is open (ranks.js). Restarts the song. No fans, coins, XP, stars or
//            assets: the concert's no-reward path (onDone).
//   song     restarts the show with that song (each owned song)
//   stage    live: the stage's art on the LED wall (#msLed) and its formation, camera and poses; or the
//            house stage
//   effect   live: fires at once, then every 4 phrases, at the killing part and at the end; or none
//   outfits  live: dress the girls on stage from what the closet owns (no buying here)
//   dice     a Quick show: song, stage and effect at random, never the setup it just made
//   save     the setup (IS_MYSHOW.shows at most; at the cap, pick one to replace); the albums replay it
// Watch loops the song with its bow and ending fairy; a played part ends on a small page (its stars,
// Home, Watch, Again). ⌂ leaves at any time, back to the hub. A show's chart is seeded by its stage and
// song, so a replay is the same.

const IS_MYSHOW = {
  shows: 6,             // saved shows
  cueCooldownSec: 1.5,  // per cue (formula 4): at 0 a child can spam it, above ~3 s it feels dead
  listeners: 1000,      // the crowd's size (no fans are won: only the stage's look needs it)
};
// The cues of Watch and direct, left to right.
const IS_MYSHOW_CUES = [
  { id: 'confetti', icon: '🎉', label: 'Confetti' },
  { id: 'camera', icon: '🎥', label: 'Camera' },
  { id: 'spot', icon: '🌟', label: 'Spotlight' },
  { id: 'cheer', icon: '📣', label: 'Cheer' },
];
// The dock's tabs, top to bottom (each opens its tray); the dice and Save follow them.
const IS_MYSHOW_TABS = [
  { id: 'play', icon: '🎮', label: 'Play' },
  { id: 'song', icon: '🎵', label: 'Song' },
  { id: 'stage', icon: '🏟️', label: 'Stage' },
  { id: 'effect', icon: '✨', label: 'Effect' },
  { id: 'outfit', icon: '👗', label: 'Outfits' },
];

const IsMyShow = {
  sel: null,         // the show: { songs: [song id], stage: comeback id | null, effect: comeback id | null, mode }
                     //   mode: 'watch' or a position (vocal, dance, rap, mix)
  lastKey: '',       // the dice's last setup (it never deals the same one twice running)
  run: null,         // the show on stage: { show, mode }
  tab: null,         // the dock's open tray, or null
  idol: 1,           // the girl being dressed (outfits)
  cat: 'top',        // the closet category shown (outfits)
  cueAt: {},         // cue id -> the time (s) it was last used
  t: 0,

  init() {
    $('hubShow').onclick = () => { TlAudio.sfxTap(); this.open(); };
    $('msStop').onclick = (e) => { e.stopPropagation(); TlAudio.sfxBack(); this.stop(); };
    const btn = (c) => `<button data-cue="${c.id}" aria-label="${c.label}"><b>${c.icon}</b><i></i></button>`;
    $('msCues').innerHTML = `${IS_MYSHOW_CUES.slice(0, 2).map(btn).join('')}<span class="msGap"></span>${IS_MYSHOW_CUES.slice(2).map(btn).join('')}`;
    $('msCues').onpointerdown = (e) => {
      const b = e.target.closest('button');
      e.stopPropagation();
      if (b) this.cue(b.dataset.cue);
    };
    $('msDock').innerHTML = `${IS_MYSHOW_TABS.map((t) => `<button class="msTab" data-tab="${t.id}" aria-label="${t.label}"><b>${t.icon}</b></button>`).join('')}
      <button class="msTab act" id="msDice" aria-label="Quick show"><img src="onboard/assets/ui/glyph_dice.webp" alt=""></button>
      <button class="msTab act" id="msSave" aria-label="Save"><b>⭐</b></button>`;
    $('msDock').onpointerdown = (e) => e.stopPropagation();
    $('msTray').onpointerdown = (e) => e.stopPropagation();
    $('msDock').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'msDice') { this.dice(); return; }   // (a click passes no mode)
      if (b.id === 'msSave') { this.saveHere(); return; }
      TlAudio.sfxTap();
      this.tab = this.tab === b.dataset.tab ? null : b.dataset.tab;
      this.renderTray();
    };
    $('msTray').onclick = (e) => this.trayTap(e);
  },
  // The hub's button shows once a concert gave a song (before that there is nothing to build with).
  isOpen() { return IsRewards.owned('song').length > 0; },

  // ---- what is owned
  songs() { return IsRewards.owned('song').map((id) => id.slice(5)); },
  stages() { return IsRewards.owned('stage').map((id) => id.slice(6)); },
  effects() { return IsRewards.owned('effect').map((id) => id.slice(7)); },
  modes() { return IS_RANKED ? ['watch', ...IS_POSITIONS, 'mix'] : ['watch', 'dance']; },
  modeOpen(m) { return m !== 'mix' || IsRank.mixOpen(); },
  // A show with only what is owned now (a saved show's data may be older). No show: the newest of each.
  fix(show) {
    const song = (show?.songs || []).find((s) => this.songs().includes(s));
    const mode = this.modes().includes(show?.mode) && this.modeOpen(show.mode) ? show.mode : 'watch';
    return {
      songs: [song || this.songs().at(-1)],
      stage: this.stages().includes(show?.stage) ? show.stage : show ? null : this.stages().at(-1) || null,
      effect: this.effects().includes(show?.effect) ? show.effect : show ? null : this.effects().at(-1) || null,
      mode,
    };
  },

  // ---- the scene
  open(preset) {
    if (!this.isOpen()) return;
    this.sel = this.fix(preset || this.sel);
    this.tab = null;
    this.cueAt = {};
    this.play();
  },
  stageCity() { return IS_CITIES.find((c) => c.id === this.sel?.stage) || null; },
  fxCity() { return this.sel?.effect ? IS_CITIES.find((c) => c.id === this.sel.effect) || null : null; },
  // (Re)starts the song on stage in the show's mode.
  play() {
    const S = this.sel;
    const song = S.songs[0];
    const stage = this.stageCity();
    const look = stage || IS_CITIES[0];
    const city = {
      id: `myshow:${stage?.id || 'home'}:${song}`, name: '★ My Show', banner: look.banner, song, vibe: look.vibe,
      listeners: IS_MYSHOW.listeners, swirl: look.swirl, stage: stage?.stage, hello: ['MY SHOW!', TL_SONGS[song].name], thanks: 'Thank you! ♥',
    };
    this.run = { show: S, mode: S.mode };
    const watch = S.mode === 'watch';
    IsConcert.enter(city, {
      onDone: (o) => this.songDone(o),
      myShow: { mode: watch ? 'watch' : 'perform', position: watch ? null : S.mode, fx: () => this.fire(), last: true },
    });
    this.showLed();
    this.renderTray();
  },
  songDone(o) {
    if (!this.run) return;
    if (this.run.mode === 'watch') { this.play(); return; }   // Watch loops the song
    this.tab = null;
    this.renderTray();
    const pos = this.run.mode;
    const stars = o?.stars || 1;
    TlUI.popup(`<div class="title">What a show!</div>${TlUI.stars(stars)}
      <div class="msPlayed">${(pos === 'mix' ? IS_POSITIONS : [pos]).map((p) => IsRank.badge(IsRank.rank(p), p)).join('')}</div>
      <div class="popBtns">
        <button class="btn violet" id="spHome">&#8962; Home</button>
        <button class="btn violet" id="spWatch">&#127916; Watch</button>
        <button class="btn" id="spAgain">&#8635; Again</button>
      </div>`, {
      spAgain: () => { TlUI.closePopup(); this.play(); },
      spWatch: () => { TlUI.closePopup(); this.sel.mode = 'watch'; this.play(); },
      spHome: () => { TlUI.closePopup(); this.stop(); },
    });
    [0, 1, 2].slice(0, stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
  },
  // ⌂: off the stage, back to the hub. The setup is kept for next time (Save keeps it for good).
  stop() {
    if (!this.run) return;
    this.run = null;
    this.tab = null;
    this.renderTray();
    IsHub.enter();
  },

  // The stage's art on the LED wall (IsStage.place keeps it on the screen as the camera moves).
  showLed() {
    const c = this.stageCity();
    const el = $('msLed');
    el.classList.toggle('on', !!c);
    if (c) el.src = `tour-loop/assets/city/${c.banner}.webp`;
  },
  // A new stage, live: its art, and its formation, camera and poses from the next frame.
  setStage(id) {
    this.sel.stage = id;
    this.showLed();
    IsConcert.city.stage = this.stageCity()?.stage;
    IsConcert.style = isStageStyle(IsConcert.city);
    IsStage.style = IsConcert.style;
    IsStage.reframe();
    TlShowFx.fire('lights');
    TlAudio.sfxSparkle();
  },
  setEffect(id) {
    this.sel.effect = id;
    if (id) this.fire();
  },
  setSong(s) {
    if (this.sel.songs[0] === s) return;
    this.sel.songs = [s];
    this.play();
  },
  setMode(m) {
    if (!this.modeOpen(m)) return false;
    this.sel.mode = m;
    this.tab = null;
    this.play();
    return true;
  },
  // Dress a girl on stage from what the closet owns; the worn one tapped again gives her own part back.
  wear(id) {
    const def = TL_IDOLS[this.idol];
    const look = IsSave.d.looks[def.id];
    const worn = !!id && (this.cat === 'acc' ? look.acc.includes(id) : look[this.cat] === id);
    IsSave.setLook(def.id, this.cat, worn && this.cat !== 'acc' ? null : id);
    IsCloset.apply(this.idol);
    TlAudio.sfxWear();
    const d = TlIdols.list[this.idol];
    if (d) TlFx.burst(d.x, d.y - d.h * 0.55, '#ffe066', 14);
    this.renderTray();
  },

  // ---- the dock's tray: the open tab's picture tiles
  renderTray() {
    const tray = $('msTray');
    for (const b of $('msDock').querySelectorAll('[data-tab]')) b.classList.toggle('on', b.dataset.tab === this.tab);
    $('msSave').classList.toggle('done', !!this.sel && this.saved(this.sel));
    if (!this.run || !this.tab) { tray.classList.remove('on'); return; }
    const S = this.sel;
    const tile = (key, on, inner, cls = '') => `<button class="msTile ${on ? 'on' : ''} ${cls}" data-k="${key}">${inner}</button>`;
    let body = '';
    if (this.tab === 'song') body = this.songs().map((s) => tile(s, S.songs[0] === s, IsRewards.chip(`song:${s}`))).join('');
    else if (this.tab === 'stage') {
      body = tile('', !S.stage, '<span class="asChip"><img class="asPic asStage" src="tour-loop/assets/bg/stage.webp" alt=""><small>Home stage</small></span>')
        + this.stages().map((c) => tile(c, S.stage === c, IsRewards.chip(`stage:${c}`))).join('');
    } else if (this.tab === 'effect') {
      body = tile('', !S.effect, '<span class="asChip"><i class="asPic">&#8856;</i><small>None</small></span>')
        + this.effects().map((c) => tile(c, S.effect === c, IsRewards.chip(`effect:${c}`))).join('');
    } else if (this.tab === 'play') {
      body = this.modes().map((m) => {
        const open = this.modeOpen(m);
        const pic = m === 'watch' ? '<i class="asPic">🎬</i>'
          : m === 'mix' ? `<i class="asPic msMix">${IS_POSITIONS.map((p) => IsRank.badge(IsRank.rank(p), p, 'mini')).join('')}</i>`
            : `<i class="asPic msPos" style="--c:${IS_RANKS[m].color}">${IsRank.badge(IsRank.rank(m), m)}</i>`;
        return tile(m, S.mode === m, `<span class="asChip">${pic}<small>${m === 'watch' ? 'Watch' : IS_POS_NAMES[m]}</small></span>${open ? '' : '<i class="mcLockIco"></i>'}`, open ? '' : 'locked');
      }).join('');
    } else if (this.tab === 'outfit') {
      const def = TL_IDOLS[this.idol];
      const look = IsSave.d.looks[def.id];
      const girls = TL_IDOLS.map((x, i) => `<button class="msGirl ${i === this.idol ? 'on' : ''}" data-girl="${i}" style="--c:${x.color}"><img src="${IS_FACES[x.id]}" alt="${x.name}"></button>`).join('');
      const cats = IS_CLOSET_CATS.map((k) => {
        const pic = IS_WARD_CAT_ICON[k.id] ? IsCloset.icon(IsCloset.byId[IS_WARD_CAT_ICON[k.id]]) : `tour-loop/assets/ui/${k.id}.webp`;
        return `<button class="msCat ${k.id === this.cat ? 'on' : ''}" data-cat="${k.id}"><img src="${pic}" alt="${k.name}"></button>`;
      }).join('');
      const ownWorn = this.cat === 'acc' ? !look.acc.length : !look[this.cat];
      const items = [tile('', ownWorn, `<img class="msItem" src="${IsCloset.ownIcon(def.id, this.cat)}" alt="her own">`)]
        .concat(IsCloset.inCat(this.cat).filter((it) => IsSave.owns(it)).map((it) => {
          const worn = this.cat === 'acc' ? look.acc.includes(it.id) : look[this.cat] === it.id;
          return tile(it.id, worn, `<img class="msItem" src="${IsCloset.icon(it)}" alt="">`);
        }));
      body = `<div class="msGirls">${girls}</div><div class="msCats">${cats}</div><div class="msItems">${items.join('')}</div>`;
    }
    tray.className = `panel on ${this.tab}`;
    tray.innerHTML = `<div class="msTrayBody">${body}</div>`;
  },
  trayTap(e) {
    const girl = e.target.closest('[data-girl]');
    if (girl) { TlAudio.sfxTap(); this.idol = +girl.dataset.girl; this.renderTray(); return; }
    const cat = e.target.closest('[data-cat]');
    if (cat) { TlAudio.sfxTap(); this.cat = cat.dataset.cat; this.renderTray(); return; }
    const b = e.target.closest('.msTile');
    if (!b || !this.run) return;
    const k = b.dataset.k || null;
    if (this.tab === 'song') { TlAudio.sfxTap(); this.setSong(k); }
    else if (this.tab === 'stage') { this.setStage(k); this.renderTray(); }
    else if (this.tab === 'effect') { TlAudio.sfxTap(); this.setEffect(k); this.renderTray(); }
    else if (this.tab === 'play') {
      if (this.setMode(k)) TlAudio.sfxTap();
      else { TlAudio.sfxNo(); tlReplay(b, 'shake'); }
    } else if (this.tab === 'outfit') this.wear(k);
  },

  key(show) { return JSON.stringify([show.songs, show.stage, show.effect, show.mode || 'watch']); },
  // A Quick show: song, stage and effect at random from what is owned (the part kept), never the setup just dealt.
  // mode: the part to play (default: the one on now, else Watch).
  dice(mode = this.sel?.mode || 'watch') {
    if (!this.isOpen()) return;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    let show = null;
    for (let tries = 0; tries < 12; tries++) {
      show = { songs: [pick(this.songs())], stage: pick([null, ...this.stages()]), effect: pick([null, ...this.effects()]), mode };
      if (this.key(show) !== this.lastKey && (!this.sel || this.key(show) !== this.key(this.sel))) break;
    }
    this.lastKey = this.key(show);
    TlAudio.sfxSparkle();
    this.open(show);
  },

  // The show's effect: its stage effects, and confetti in its colours from both sides.
  fire() {
    const effect = this.fxCity()?.effect;
    if (!effect) return;
    for (const f of effect.fx) TlShowFx.fire(f);
    TlFx.confetti(TlUI.W * 0.2, TlUI.H * 0.9, 40, 1, 0.35, effect.colors);
    TlFx.confetti(TlUI.W * 0.8, TlUI.H * 0.9, 40, 1, -0.35, effect.colors);
  },

  // ---- Watch and direct: the cues (formula 4: a cue still cooling down is ignored; cues don't block
  // each other)
  cue(id) {
    if (!this.run || !IsConcert.watching() || IsConcert.phase !== 'play') return;
    if (this.t - (this.cueAt[id] ?? -99) < IS_MYSHOW.cueCooldownSec) return;
    this.cueAt[id] = this.t;
    if (id === 'confetti') {
      TlShowFx.fire('confetti');
      TlFx.confetti(TlUI.W / 2, TlUI.H * 0.12, 60, 1.4, 0, this.fxCity()?.effect.colors);
      TlAudio.sfxConfetti();
    } else if (id === 'camera') {
      IsConcert.cutAt = IsConcert.beat();   // the director cuts to its next take on the next frame
      TlAudio.sfxWhoosh();
    } else if (id === 'spot') {
      IsConcert.centerMoment();
    } else if (id === 'cheer') {
      TlShowFx.fire('lights');
      TlAudio.sfxCheer();
      for (let k = 0; k < 5; k++) TlUI.pop('♥', TlUI.W * (0.15 + 0.7 * Math.random()), TlUI.H * (0.75 + 0.1 * Math.random()), '#ff7cc8');
      IsStage.punch = Math.max(IsStage.punch, IS_DIRECTOR.punch.tier);
    }
  },
  // Every frame: the dock, ⌂ and the LED art show while the show is on; each cue's cooldown ring.
  update(dt) {
    this.t += dt;
    const P = IsConcert.phase;
    const on = !!this.run && P !== 'off' && document.body.dataset.phase === 'concert';
    if (!on && this.run) { this.run = null; this.tab = null; this.renderTray(); }   // left some other way (the debug panel)
    document.body.classList.toggle('msScene', on);
    $('msStop').classList.toggle('on', on);
    const cues = on && IsConcert.watching() && P === 'play';
    $('msCues').classList.toggle('on', cues);
    if (cues) {
      for (const b of $('msCues').querySelectorAll('button')) {
        const left = Math.max(0, 1 - (this.t - (this.cueAt[b.dataset.cue] ?? -99)) / IS_MYSHOW.cueCooldownSec);
        b.style.setProperty('--k', left.toFixed(2));
        b.classList.toggle('cool', left > 0);
      }
    }
  },

  // ---- saving the setup, for the albums
  saved(show) { return IsSave.d.shows.some((s) => this.key(s) === this.key(show)); },
  saveHere() {
    const show = { ...this.sel };
    if (this.saved(show)) { TlAudio.sfxNo(); tlReplay($('msSave'), 'shake'); return; }
    if (IsSave.d.shows.length < IS_MYSHOW.shows) { this.saveDone(show); return; }
    // full: which saved show does this one replace? (Cancel keeps all of them)
    const handlers = { spCancel: () => TlUI.closePopup() };
    IsSave.d.shows.forEach((s, k) => { handlers[`spRep${k}`] = () => { TlUI.closePopup(); this.saveDone(show, k); }; });
    TlUI.popup(`<div class="title">Swap a show</div><p>Tap the one to replace</p>
      <div class="msShows">${IsSave.d.shows.map((s, k) => `<button class="msShowTile" id="spRep${k}">${this.coverHtml(s)}</button>`).join('')}</div>
      <div class="popBtns"><button class="btn violet" id="spCancel">Cancel</button></div>`, handlers);
  },
  saveDone(show, at) {
    IsSave.saveShow(show, at);
    TlAudio.sfxNice();
    const r = $('msSave').getBoundingClientRect();
    const st = $('stage').getBoundingClientRect();
    TlFx.burst(r.left - st.left + r.width / 2, r.top - st.top + r.height / 2, '#ffe066', 18);
    this.renderTray();
  },
  // A show's cover: its stage's banner (or the house stage) with its songs' notes and its effect.
  coverHtml(show, big) {
    const stage = IS_CITIES.find((c) => c.id === show.stage);
    const fx = show.effect && IS_CITIES.find((c) => c.id === show.effect);
    return `<span class="msCover ${big ? 'big' : ''}"><img src="${stage ? `tour-loop/assets/city/${stage.banner}.webp` : 'tour-loop/assets/bg/stage.webp'}" alt="">
      <span class="msCoverSongs">${show.songs.map((s) => `<i style="--c:${TL_SONGS[s]?.color || '#ff5fa8'}">&#9835;</i>`).join('')}${fx ? `<i class="fx">${fx.effect.icon}</i>` : ''}</span>
      ${big ? `<span class="msCoverNames">${show.songs.map((s) => TL_SONGS[s]?.name).join(' · ')}</span>` : ''}</span>`;
  },

  state() {
    return { run: this.run ? { ...this.run } : null, sel: this.sel, tab: this.tab, saved: IsSave.d.shows.length, cues: $('msCues').classList.contains('on'), concert: IsConcert.phase, led: $('msLed').classList.contains('on') };
  },
};
