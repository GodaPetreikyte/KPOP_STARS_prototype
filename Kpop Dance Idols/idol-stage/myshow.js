// myshow.js — My Show (design/gdd/creative-showcase.md): a stage of the player's own, built from what the
// tour gave (rewards.js). Opens from the hub once a concert has given a song, in two parts:
//   setup    like dressing a girl: the stage lit and still, the girls on their spots in their start poses,
//            the chosen song playing as a loop. The dock down the right edge (#msDock) opens trays:
//              song     each owned song (heard at once)
//              stage    a city's stage room (its backdrop, isBackdrop) with its formation, camera and poses;
//                       or the house stage
//              effects  pick up to IS_MYSHOW.effects (tap again to drop one); each fires when picked, to try
//              outfits  dress the girls from what the closet owns (no buying here)
//              dice     a Quick look: song, stage and effects at random, never the setup it just made
//              save     the setup (IS_MYSHOW.shows at most; at the cap, pick one to replace); the albums open it
//            ▶ Showtime (#msGo) asks how to play it: Watch, or a part (Vocal, Dance, Rap, or Mix once it is
//            open, ranks.js) at your rank's inputs.
//   the show the concert from its walk-in. No fans, coins, XP, stars or assets: the concert's no-reward
//            path (onDone). Its effects fire by themselves every 4 phrases (in turn), at the killing part and
//            at the end. Watching, one dock tab (🎉) opens the live tray: confetti and each picked effect
//            (each with its own cooldown, formula 4) and the lyrics shown or hidden.
//            It ends on a small page (a part's stars; Again, Set up). ↩ (top left) goes back to the setup.
// ⌂ (top left, in the setup) goes back to the hub. A show's chart is seeded by its stage and song, so a
// replay is the same.

const IS_MYSHOW = {
  shows: 6,             // saved shows
  effects: 3,           // effects one show may pick
  cueCooldownSec: 1.5,  // per live button (formula 4): at 0 a child can spam it, above ~3 s it feels dead
  listeners: 1000,      // the crowd's size (no fans are won: only the stage's look needs it)
};
// The setup's dock tabs, top to bottom (each opens its tray); the dice and Save follow them.
const IS_MYSHOW_TABS = [
  { id: 'song', icon: '🎵', label: 'Song' },
  { id: 'stage', icon: '🏟️', label: 'Stage' },
  { id: 'effect', icon: '✨', label: 'Effects' },
  { id: 'outfit', icon: '👗', label: 'Outfits' },
];

const IsMyShow = {
  sel: null,         // the show: { songs: [song id], stage: comeback id | null, effects: [comeback id], mode, lyrics }
                     //   mode: how it was last played, 'watch' or a position (vocal, dance, rap, mix)
                     //   lyrics: shown while watching (a choice of the live tray)
  lastKey: '',       // the dice's last setup (it never deals the same one twice running)
  run: null,         // on stage: { show, mode } (mode 'setup', 'watch' or a position)
  tab: null,         // the dock's open tray, or null
  idol: 1,           // the girl being dressed (outfits)
  cat: 'top',        // the closet category shown (outfits)
  cueAt: {},         // live button id -> the time (s) it was last used
  fxTurn: 0,         // the effect that fires next by itself (in turn)
  t: 0,

  init() {
    $('hubShow').onclick = () => { TlAudio.sfxTap(); this.open(); };
    $('msStop').onclick = (e) => {
      e.stopPropagation();
      TlAudio.sfxBack();
      if (this.run?.mode === 'setup') this.stop(); else this.setup();
    };
    $('msGo').onpointerdown = (e) => e.stopPropagation();
    $('msGo').onclick = () => { TlAudio.sfxTap(); this.askMode(); };
    $('msDock').onpointerdown = (e) => e.stopPropagation();
    $('msTray').onpointerdown = (e) => e.stopPropagation();
    $('msDock').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'msDice') { this.dice(); return; }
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
  effectIds() { return IsRewards.owned('effect').map((id) => id.slice(7)); },
  modes() { return IS_RANKED ? ['watch', ...IS_POSITIONS, 'mix'] : ['watch', 'dance']; },
  modeOpen(m) { return m !== 'mix' || IsRank.mixOpen(); },
  // A show's effects (a show saved before several could be picked has one `effect`).
  effectsOf(show) { return show?.effects || (show?.effect ? [show.effect] : []); },
  // A show with only what is owned now (a saved show's data may be older). No show: the newest of each.
  fix(show) {
    const song = (show?.songs || []).find((s) => this.songs().includes(s));
    const mode = this.modes().includes(show?.mode) && this.modeOpen(show.mode) ? show.mode : 'watch';
    const effects = show ? this.effectsOf(show).filter((id) => this.effectIds().includes(id)) : this.effectIds().slice(-1);
    return {
      songs: [song || this.songs().at(-1)],
      stage: this.stages().includes(show?.stage) ? show.stage : show ? null : this.stages().at(-1) || null,
      effects: effects.slice(0, IS_MYSHOW.effects),
      mode,
      lyrics: show?.lyrics !== false,
    };
  },

  // ---- the scene
  // Opens the setup with a show (a saved one, or the last one made).
  open(preset) {
    if (!this.isOpen()) return;
    this.sel = this.fix(preset || this.sel);
    this.setup();
  },
  stageCity() { return IS_CITIES.find((c) => c.id === this.sel?.stage) || null; },
  // The concert's city for the show as it is set up.
  showCity() {
    const S = this.sel;
    const song = S.songs[0];
    const stage = this.stageCity();
    const look = stage || IS_CITIES[0];
    return {
      id: `myshow:${stage?.id || 'home'}:${song}`, name: '★ My Show', banner: look.banner, backdrop: stage?.backdrop, song, vibe: look.vibe,
      listeners: IS_MYSHOW.listeners, swirl: look.swirl, stage: stage?.stage, hello: ['MY SHOW!', TL_SONGS[song].name], thanks: 'Thank you! ♥',
    };
  },
  // The setup: the stage lit and still, the song as a loop, the stage tray open.
  setup() {
    TlUI.closePopup();
    this.run = { show: this.sel, mode: 'setup' };
    this.cueAt = {};
    IsConcert.enter(this.showCity(), { onDone: () => {}, myShow: { mode: 'setup' } });
    this.preview();
    if (!this.tab || this.tab === 'live') this.tab = 'stage';
    this.render();
  },
  // The chosen song as a loop under the setup.
  preview() { TlAudio.play(TL_SONGS[this.sel.songs[0]].key, { loop: true }); },
  // ▶ Showtime: how to play it (a popup of picture tiles).
  askMode() {
    if (this.run?.mode !== 'setup') return;
    const handlers = { spNot: () => { TlAudio.sfxTap(); TlUI.closePopup(); } };
    const tiles = this.modes().map((m) => {
      const open = this.modeOpen(m);
      handlers[`spMode${m}`] = () => {
        if (!this.modeOpen(m)) { TlAudio.sfxNo(); tlReplay($(`spMode${m}`), 'shake'); return; }
        TlAudio.sfxTap();
        TlUI.closePopup();
        this.start(m);
      };
      const pic = m === 'watch' ? '<i class="asPic msWatch">🍿</i>'
        : m === 'mix' ? `<i class="asPic msMix">${IS_POSITIONS.map((p) => IsRank.badge(IsRank.rank(p), p, 'mini')).join('')}</i>`
          : `<i class="asPic msPos" style="--c:${IS_RANKS[m].color}">${IsRank.badge(IsRank.rank(m), m)}</i>`;
      return `<button class="msTile msMode ${m} ${open ? '' : 'locked'}" id="spMode${m}"><span class="asChip">${pic}<small>${m === 'watch' ? 'Watch' : IS_POS_NAMES[m]}</small></span>${open ? '' : '<i class="mcLockIco"></i>'}</button>`;
    }).join('');
    TlUI.popup(`<div class="title">Showtime!</div><p>Watch it, or sing and dance a part</p>
      <div class="msModes">${tiles}</div>
      <div class="popBtns"><button class="btn violet" id="spNot">Not yet</button></div>`, handlers);
  },
  // The show, from the walk-in, in a mode: 'watch' or a position.
  start(mode) {
    if (!this.modeOpen(mode)) return false;
    this.sel.mode = mode;
    this.run = { show: this.sel, mode };
    this.cueAt = {};
    this.fxTurn = 0;
    const watch = mode === 'watch';
    this.tab = watch ? 'live' : null;
    IsConcert.enter(this.showCity(), {
      onDone: (o) => this.songDone(o),
      myShow: { mode: watch ? 'watch' : 'perform', position: watch ? null : mode, fx: () => this.fire(), last: true },
    });
    this.render();
    return true;
  },
  songDone(o) {
    if (!this.run || this.run.mode === 'setup') return;
    const pos = this.run.mode;
    this.tab = null;
    this.render();
    const stars = pos === 'watch' ? 0 : o?.stars || 1;
    const played = pos === 'watch' ? '' : `${TlUI.stars(stars)}
      <div class="msPlayed">${(pos === 'mix' ? IS_POSITIONS : [pos]).map((p) => IsRank.badge(IsRank.rank(p), p)).join('')}</div>`;
    TlUI.popup(`<div class="title">What a show!</div>${played}
      <div class="popBtns">
        <button class="btn violet" id="spSetup">&#9998; Set up</button>
        <button class="btn" id="spAgain">&#8635; Again</button>
      </div>`, {
      spAgain: () => { TlUI.closePopup(); this.start(pos); },
      spSetup: () => { TlUI.closePopup(); this.setup(); },
    });
    [0, 1, 2].slice(0, stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
  },
  // ⌂: off the stage, back to the hub. The setup is kept for next time (Save keeps it for good).
  stop() {
    if (!this.run) return;
    this.run = null;
    this.tab = null;
    this.render();
    IsHub.enter();
  },

  // ---- the setup's choices (each seen and heard at once)
  // A new stage: its room, its formation and poses (the girls step onto their new spots).
  setStage(id) {
    this.sel.stage = id;
    const c = IsConcert.city;
    const st = this.stageCity();
    Object.assign(c, { backdrop: st?.backdrop, stage: st?.stage });
    IsStage.setRoom(c);
    IsConcert.style = isStageStyle(c);
    IsStage.style = IsConcert.style;
    IsStage.reframe();
    IsConcert.setupStage();
    TlShowFx.fire('lights');
    TlAudio.sfxSparkle();
  },
  // An effect picked (and tried at once) or dropped; at the cap the oldest one makes room.
  toggleEffect(id) {
    const fx = this.sel.effects;
    if (fx.includes(id)) { fx.splice(fx.indexOf(id), 1); TlAudio.sfxTap(); return; }
    fx.push(id);
    if (fx.length > IS_MYSHOW.effects) fx.shift();
    this.fireOne(id);
  },
  setSong(s) {
    if (this.sel.songs[0] === s) return;
    this.sel.songs = [s];
    IsConcert.city.song = s;
    this.preview();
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

  // ---- the dock and its tray
  render() { this.renderDock(); this.renderTray(); },
  // The setup: its tabs, the dice and Save. Watching: the live tray's tab. Playing a part: none.
  renderDock() {
    const mode = this.run?.mode;
    const tab = (t) => `<button class="msTab" data-tab="${t.id}" aria-label="${t.label}"><b>${t.icon}</b></button>`;
    const html = mode === 'setup' ? `${IS_MYSHOW_TABS.map(tab).join('')}
      <button class="msTab act" id="msDice" aria-label="Quick look"><img src="onboard/assets/ui/glyph_dice.webp" alt=""></button>
      <button class="msTab act" id="msSave" aria-label="Save"><b>⭐</b></button>`
      : mode === 'watch' ? tab({ id: 'live', icon: '🎉', label: 'Effects' }) : '';
    if ($('msDock').dataset.mode !== (mode || '')) {
      $('msDock').dataset.mode = mode || '';
      $('msDock').innerHTML = html;
    }
    for (const b of $('msDock').querySelectorAll('[data-tab]')) b.classList.toggle('on', b.dataset.tab === this.tab);
    $('msSave')?.classList.toggle('done', !!this.sel && this.saved(this.sel));
    $('msStop').innerHTML = mode === 'setup' ? '&#8962;' : '&#8617;';
    $('msStop').setAttribute('aria-label', mode === 'setup' ? 'Home' : 'Back to the setup');
  },
  renderTray() {
    const tray = $('msTray');
    this.renderDock();
    if (!this.run || !this.tab) { tray.classList.remove('on'); return; }
    const S = this.sel;
    const tile = (key, on, inner, cls = '') => `<button class="msTile ${on ? 'on' : ''} ${cls}" data-k="${key}">${inner}</button>`;
    let body = '';
    if (this.tab === 'song') body = this.songs().map((s) => tile(s, S.songs[0] === s, IsRewards.chip(`song:${s}`))).join('');
    else if (this.tab === 'stage') {
      body = tile('', !S.stage, `<span class="asChip"><img class="asPic asStage" src="${TL_BG.show.src}" alt=""><small>Home stage</small></span>`)
        + this.stages().map((c) => tile(c, S.stage === c, IsRewards.chip(`stage:${c}`))).join('');
    } else if (this.tab === 'effect') {
      body = this.effectIds().map((c) => {
        const n = S.effects.indexOf(c);
        return tile(c, n >= 0, `${IsRewards.chip(`effect:${c}`)}${n >= 0 ? `<em>${n + 1}</em>` : ''}`);
      }).join('') || '<p class="msEmpty">Win 2★ in a city for its effect</p>';
    } else if (this.tab === 'live') {
      const cue = (id, pic, name) => `<button class="msTile msCue" data-cue="${id}"><span class="asChip"><i class="asPic">${pic}</i><small>${name}</small></span><i class="msRing"></i></button>`;
      body = cue('confetti', '🎉', 'Confetti')
        + S.effects.map((c) => { const e = IS_CITIES.find((x) => x.id === c)?.effect; return e ? cue(`fx:${c}`, e.icon, e.name) : ''; }).join('')
        + `<button class="msTile msLyrics ${S.lyrics ? 'on' : ''}" data-cue="lyrics"><span class="asChip"><i class="asPic">🎤</i><small>Lyrics ${S.lyrics ? 'on' : 'off'}</small></span></button>`;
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
    const c = e.target.closest('[data-cue]');
    if (c) { this.cue(c.dataset.cue, c); return; }
    const b = e.target.closest('.msTile');
    if (!b || this.run?.mode !== 'setup') return;
    const k = b.dataset.k || null;
    if (this.tab === 'song') { TlAudio.sfxTap(); this.setSong(k); this.renderTray(); }
    else if (this.tab === 'stage') { this.setStage(k); this.renderTray(); }
    else if (this.tab === 'effect') { this.toggleEffect(k); this.renderTray(); }
    else if (this.tab === 'outfit') this.wear(k);
  },

  key(show) { return JSON.stringify([show.songs, show.stage, [...this.effectsOf(show)].sort(), show.mode || 'watch']); },
  // A Quick look: song, stage and effects at random from what is owned, never the setup just dealt. With a
  // mode (the test hook, ?myshow=<mode>) the show starts in it; else it stays in the setup to look at.
  dice(mode) {
    if (!this.isOpen()) return;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const some = () => this.effectIds().filter(() => Math.random() < 0.5).slice(0, IS_MYSHOW.effects);
    let show = null;
    for (let tries = 0; tries < 12; tries++) {
      show = { songs: [pick(this.songs())], stage: pick([null, ...this.stages()]), effects: some(), mode: mode || this.sel?.mode || 'watch', lyrics: this.sel?.lyrics !== false };
      if (this.key(show) !== this.lastKey && (!this.sel || this.key(show) !== this.key(this.sel))) break;
    }
    this.lastKey = this.key(show);
    TlAudio.sfxSparkle();
    this.open(show);
    if (mode) this.start(this.modeOpen(mode) ? mode : 'watch');
    else this.sel.effects.forEach((id, k) => setTimeout(() => this.fireOne(id), 300 + k * 450));
  },

  // One effect (a comeback id): its stage effects, and confetti in its colours from both sides.
  fireOne(id) {
    const effect = IS_CITIES.find((c) => c.id === id)?.effect;
    if (!effect) return;
    for (const f of effect.fx) TlShowFx.fire(f);
    TlFx.confetti(TlUI.W * 0.2, TlUI.H * 0.9, 40, 1, 0.35, effect.colors);
    TlFx.confetti(TlUI.W * 0.8, TlUI.H * 0.9, 40, 1, -0.35, effect.colors);
    TlAudio.sfxSparkle();
  },
  // The show's effects by themselves (the concert calls it): the next one in turn.
  fire() {
    const fx = this.sel?.effects || [];
    if (!fx.length) return;
    this.fireOne(fx[this.fxTurn++ % fx.length]);
  },

  // ---- the live tray, watching (formula 4: a button still cooling down is ignored and shakes; buttons
  // don't block each other). id: 'confetti', 'fx:<comeback id>' or 'lyrics' (shown or hidden).
  cue(id, el) {
    if (this.run?.mode !== 'watch') return;
    if (id === 'lyrics') {
      this.sel.lyrics = !this.sel.lyrics;
      TlAudio.sfxTap();
      this.renderTray();
      return;
    }
    if (!['play', 'lights', 'finale', 'outro'].includes(IsConcert.phase)) return;
    if (this.t - (this.cueAt[id] ?? -99) < IS_MYSHOW.cueCooldownSec) { if (el) tlReplay(el, 'shake'); return; }
    this.cueAt[id] = this.t;
    if (id === 'confetti') {
      TlShowFx.fire('confetti');
      const first = IS_CITIES.find((c) => c.id === this.sel.effects[0])?.effect;
      TlFx.confetti(TlUI.W / 2, TlUI.H * 0.12, 60, 1.4, 0, first?.colors);
      TlAudio.sfxConfetti();
    } else if (id.startsWith('fx:')) this.fireOne(id.slice(3));
  },
  // Every frame: the scene's classes (setup, the show, the lyrics hidden) and the live buttons' cooldown rings.
  update(dt) {
    this.t += dt;
    const P = IsConcert.phase;
    const on = !!this.run && P !== 'off' && document.body.dataset.phase === 'concert';
    if (!on && this.run) { this.run = null; this.tab = null; this.render(); }   // left some other way (the debug panel)
    const mode = on ? this.run.mode : null;
    document.body.classList.toggle('msScene', on);
    document.body.classList.toggle('msSetup', mode === 'setup');
    document.body.classList.toggle('msWatch', mode === 'watch');
    document.body.classList.toggle('msNoLyrics', mode === 'watch' && !this.sel.lyrics);
    $('msStop').classList.toggle('on', on);
    $('msGo').classList.toggle('on', mode === 'setup' && !TlUI.popupOpen());
    if (mode === 'watch' && this.tab === 'live') {
      for (const b of $('msTray').querySelectorAll('.msCue')) {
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
  // A show's cover: its stage's room (or the house stage) with its songs' notes and its effects.
  coverHtml(show, big) {
    const stage = IS_CITIES.find((c) => c.id === show.stage);
    const fx = this.effectsOf(show).map((id) => IS_CITIES.find((c) => c.id === id)).filter(Boolean);
    return `<span class="msCover ${big ? 'big' : ''}"><img src="${isBackdrop(stage)}" alt="">
      <span class="msCoverSongs">${show.songs.map((s) => `<i style="--c:${TL_SONGS[s]?.color || '#ff5fa8'}">&#9835;</i>`).join('')}${fx.map((c) => `<i class="fx">${c.effect.icon}</i>`).join('')}</span>
      ${big ? `<span class="msCoverNames">${show.songs.map((s) => TL_SONGS[s]?.name).join(' · ')}</span>` : ''}</span>`;
  },

  state() {
    return { run: this.run ? { ...this.run } : null, sel: this.sel, tab: this.tab, saved: IsSave.d.shows.length, live: this.tab === 'live' ? [...$('msTray').querySelectorAll('[data-cue]')].map((b) => b.dataset.cue) : [], lyrics: !document.body.classList.contains('msNoLyrics'), go: $('msGo').classList.contains('on'), concert: IsConcert.phase, room: IsStage.screen === IS_BACKDROP_SCREEN ? IsConcert.city?.backdrop : 'house' };
  },
};
