// myshow.js — My Show (design/gdd/creative-showcase.md): the player builds a concert from what the tour
// gave (rewards.js) and puts it on. Opens from the hub once a concert has given a song.
//   builder  picture steps in a popup: 1 to IS_MYSHOW.setMax songs (in the order tapped), a stage, an
//            effect (or none). The dice fills every step (a Quick show), never the setup it just made.
//   watch    Watch and direct: the girls perform each song with no prompts (IsConcert's myShow mode) and
//            the player cues the show with four big buttons (#msCues), each with its own cooldown.
//   perform  the songs as concerts, with the swipes, timing words and combo, but no fans, coins, XP,
//            stars or assets: the concert's no-reward path (onDone), and no results screen.
//   show page after the last song: again, save (IS_MYSHOW.shows at most; at the cap, pick one to
//            replace), change, home. ■ Stop leaves at any time, back to the builder; nothing is saved.
// The set list plays song after song, each a concert with its walk-in; the last ends with the bow and
// the ending fairy. A show's chart is seeded by the show (its stage and song), so a replay is the same.

const IS_MYSHOW = {
  setMax: 3,            // songs in a show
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

const IsMyShow = {
  sel: null,         // the builder's show: { songs: [song ids], stage: comeback id, effect: comeback id | null }
  lastKey: '',       // the dice's last setup (it never deals the same one twice running)
  run: null,         // the show on stage: { show, mode, i (the set list's song) }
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
  },
  // The hub's button shows once a concert gave a song (before that there is nothing to build with).
  isOpen() { return IsRewards.owned('song').length > 0; },

  // ---- the builder
  songs() { return IsRewards.owned('song').map((id) => id.slice(5)); },
  stages() { return IsRewards.owned('stage').map((id) => id.slice(6)); },
  effects() { return IsRewards.owned('effect').map((id) => id.slice(7)); },
  // A show with only what is owned now (a saved show's data may be older): songs owned, else the first.
  fix(show) {
    const songs = (show?.songs || []).filter((s) => this.songs().includes(s));
    return {
      songs: songs.length ? [...new Set(songs)].slice(0, IS_MYSHOW.setMax) : this.songs().slice(0, 1),
      stage: this.stages().includes(show?.stage) ? show.stage : this.stages().at(-1),
      effect: this.effects().includes(show?.effect) ? show.effect : show ? null : this.effects().at(-1) || null,
    };
  },
  open(preset) {
    if (!this.isOpen()) return;
    this.sel = this.fix(preset || this.sel);
    this.render();
  },
  render() {
    const S = this.sel;
    const tile = (id, on, inner, extra = '') => `<button class="msTile ${on ? 'on' : ''}" id="${id}">${inner}${extra}</button>`;
    const songs = this.songs().map((s) => {
      const n = S.songs.indexOf(s);
      return tile(`ms_song_${s}`, n >= 0, IsRewards.chip(`song:${s}`), n >= 0 ? `<em>${n + 1}</em>` : '');
    }).join('');
    const stages = this.stages().map((c) => tile(`ms_stage_${c}`, S.stage === c, IsRewards.chip(`stage:${c}`))).join('');
    const effects = this.effects();
    const fx = effects.length
      ? tile('ms_fx_none', !S.effect, '<span class="asChip"><i class="asPic">&#8856;</i><small>None</small></span>')
        + effects.map((c) => tile(`ms_fx_${c}`, S.effect === c, IsRewards.chip(`effect:${c}`))).join('')
      : '<span class="msEmpty">&#11088;&#11088; in a city for its effect</span>';
    const ready = S.songs.length > 0;
    const handlers = {
      msDice: () => this.dice(),
      msWatch: () => { if (ready) this.start('watch'); },
      msPerform: () => { if (ready) this.start('perform'); },
      msClose: () => TlUI.closePopup(),
      ms_fx_none: () => { S.effect = null; this.render(); },
    };
    for (const s of this.songs()) handlers[`ms_song_${s}`] = () => this.toggleSong(s);
    for (const c of this.stages()) handlers[`ms_stage_${c}`] = () => { S.stage = c; this.render(); };
    for (const c of effects) handlers[`ms_fx_${c}`] = () => { S.effect = c; this.render(); };
    TlUI.popup(`<div class="title">My Show</div>
      <div class="msBuild">
        <div class="msRow"><span class="msHead"><b>&#9835;</b>Songs<small>${S.songs.length}/${IS_MYSHOW.setMax}</small></span><div class="msTiles">${songs}</div></div>
        <div class="msRow"><span class="msHead"><b>&#127908;</b>Stage</span><div class="msTiles">${stages}</div></div>
        <div class="msRow"><span class="msHead"><b>&#10024;</b>Effect</span><div class="msTiles">${fx}</div></div>
      </div>
      <div class="popBtns msBtns">
        <button class="btn violet msRound" id="msClose" aria-label="Close">&#10005;</button>
        <button class="btn violet msRound" id="msDice" aria-label="Quick show"><img src="onboard/assets/ui/glyph_dice.webp" alt=""></button>
        <button class="btn msGo ${ready ? '' : 'off'}" id="msWatch"><b>&#127916;</b>Watch</button>
        <button class="btn msGo ${ready ? '' : 'off'}" id="msPerform"><b>&#128131;</b>Perform</button>
      </div>`, handlers);
  },
  toggleSong(s) {
    const L = this.sel.songs;
    const n = L.indexOf(s);
    if (n >= 0) L.splice(n, 1);
    else if (L.length < IS_MYSHOW.setMax) L.push(s);
    else { TlAudio.sfxBack(); return; }
    this.render();
  },
  key(show) { return JSON.stringify([show.songs, show.stage, show.effect]); },
  // A Quick show: every step filled at random from what is owned, never the setup just dealt.
  dice() {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    let show = null;
    for (let tries = 0; tries < 12; tries++) {
      const pool = this.songs().slice().sort(() => Math.random() - 0.5);
      show = {
        songs: pool.slice(0, 1 + Math.floor(Math.random() * Math.min(IS_MYSHOW.setMax, pool.length))),
        stage: pick(this.stages()),
        effect: pick([null, ...this.effects()]),
      };
      if (this.key(show) !== this.lastKey) break;
    }
    this.lastKey = this.key(show);
    this.sel = show;
    TlAudio.sfxSparkle();
    this.render();
  },

  // ---- the show on stage
  start(mode, show = this.sel) {
    TlUI.closePopup();
    this.run = { show: this.fix(show), mode, i: 0 };
    this.cueAt = {};
    this.playSong();
  },
  playSong() {
    const R = this.run;
    const song = R.show.songs[R.i];
    const stage = IS_CITIES.find((c) => c.id === R.show.stage) || IS_CITIES[0];
    const fxCity = R.show.effect && IS_CITIES.find((c) => c.id === R.show.effect);
    const city = {
      id: `myshow:${stage.id}:${song}`, name: '★ My Show', banner: stage.banner, song, vibe: stage.vibe, listeners: IS_MYSHOW.listeners,
      swirl: stage.swirl, stage: stage.stage, hello: [R.i ? 'NEXT SONG!' : 'MY SHOW!', TL_SONGS[song].name], thanks: 'Thank you! ♥',
    };
    IsConcert.enter(city, {
      onDone: () => this.songDone(),
      myShow: { mode: R.mode, fx: fxCity ? () => this.fire(fxCity.effect) : null, last: R.i === R.show.songs.length - 1 },
    });
  },
  songDone() {
    const R = this.run;
    if (!R) return;
    R.i++;
    if (R.i < R.show.songs.length) this.playSong();
    else this.showPage();
  },
  // ■ Stop: off the stage, back to the builder in the hub. Nothing is saved.
  stop() {
    if (!this.run) return;
    const show = this.run.show;
    this.run = null;
    IsHub.enter();
    this.open(show);
  },

  // The show's effect: its stage effects, and confetti in its colours from both sides.
  fire(effect) {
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
    const fxCity = this.run.show.effect && IS_CITIES.find((c) => c.id === this.run.show.effect);
    if (id === 'confetti') {
      TlShowFx.fire('confetti');
      TlFx.confetti(TlUI.W / 2, TlUI.H * 0.12, 60, 1.4, 0, fxCity?.effect.colors);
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
  // Every frame: the cue buttons and ■ Stop show while a show is on; each cue's cooldown ring.
  update(dt) {
    this.t += dt;
    const P = IsConcert.phase;
    const on = !!this.run && P !== 'off' && document.body.dataset.phase === 'concert';
    if (!on && this.run && P === 'off') this.run = null;   // left some other way (the debug panel)
    $('msStop').classList.toggle('on', on && P !== 'results');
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

  // ---- the show page: again, save, change, home
  saved(show) { return IsSave.d.shows.some((s) => this.key(s) === this.key(show)); },
  showPage() {
    const R = this.run;
    const show = R.show;
    const mode = R.mode;
    const isSaved = this.saved(show);
    TlUI.popup(`<div class="title">What a show!</div>
      ${this.coverHtml(show, true)}
      <div class="popBtns">
        <button class="btn violet" id="spAgain">&#8635; Again</button>
        <button class="btn ${isSaved ? 'off' : ''}" id="spSave">${isSaved ? '&#10003; Saved' : '&#11088; Save'}</button>
        <button class="btn violet" id="spChange">Change</button>
        <button class="btn violet" id="spHome">Home</button>
      </div>`, {
      spAgain: () => this.start(mode, show),
      spSave: () => { if (!isSaved) this.save(show); },
      spChange: () => { this.run = null; IsHub.enter(); this.open(show); },
      spHome: () => { this.run = null; IsHub.enter(); },
    });
  },
  save(show) {
    if (IsSave.d.shows.length < IS_MYSHOW.shows) {
      IsSave.saveShow(show);
      TlAudio.sfxNice();
      this.showPage();
      return;
    }
    // full: which saved show does this one replace? (Cancel keeps all of them)
    const handlers = { spCancel: () => this.showPage() };
    IsSave.d.shows.forEach((s, k) => { handlers[`spRep${k}`] = () => { IsSave.saveShow(show, k); TlAudio.sfxNice(); this.showPage(); }; });
    TlUI.popup(`<div class="title">Swap a show</div><p>Tap the one to replace</p>
      <div class="msShows">${IsSave.d.shows.map((s, k) => `<button class="msShowTile" id="spRep${k}">${this.coverHtml(s)}</button>`).join('')}</div>
      <div class="popBtns"><button class="btn violet" id="spCancel">Cancel</button></div>`, handlers);
  },
  // A show's cover: its stage's banner with its songs' notes (and its effect); big on the show page.
  coverHtml(show, big) {
    const stage = IS_CITIES.find((c) => c.id === show.stage) || IS_CITIES[0];
    const fx = show.effect && IS_CITIES.find((c) => c.id === show.effect);
    return `<span class="msCover ${big ? 'big' : ''}"><img src="tour-loop/assets/city/${stage.banner}.webp" alt="">
      <span class="msCoverSongs">${show.songs.map((s) => `<i style="--c:${TL_SONGS[s]?.color || '#ff5fa8'}">&#9835;</i>`).join('')}${fx ? `<i class="fx">${fx.effect.icon}</i>` : ''}</span>
      ${big ? `<span class="msCoverNames">${show.songs.map((s) => TL_SONGS[s]?.name).join(' · ')}</span>` : ''}</span>`;
  },

  state() {
    return { run: this.run ? { ...this.run } : null, sel: this.sel, saved: IsSave.d.shows.length, cues: $('msCues').classList.contains('on'), concert: IsConcert.phase };
  },
};
