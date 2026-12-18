// hub.js — the hub (body[data-phase=hub]): the band's daylight lounge between concerts. The idols live
// there on their own (life.js); tapping one calls her up close (closeup.js). The menu along the top goes
// to the World Tour (the map), Training, the Wardrobe and the Songs jukebox; level, coins and the sound
// settings sit on the right.
// Songs: pick a song and the three line up on the rug and dance to it (a learned move a phrase, on its
// beats) until Stop.
// Positions are the lounge image's pixels (IS_HUB, life.js), drawn through the cover fit the room has
// on screen (as Tour Loop's hub: TL_HUB_ROOM), then through the close-up's camera.

const IsHub = {
  on: false,
  jukebox: null,     // the song the idols dance to: { song, spb, clock, phrase }
  tourWish: null,    // the World Tour button pulses (an idol is excited to go)
  camB: 0,           // the close-up camera's blend, 0 (the room) .. 1 (on her face)

  init() {
    $('hubMap').onclick = () => { TlAudio.sfxTap(); IsMap.enter(); };
    $('hubTrain').onclick = () => { TlAudio.sfxTap(); IsTrain.enterPicker(); };
    $('hubWard').onclick = () => { TlAudio.sfxTap(); IsWardrobe.enter(); };
    $('hubShop').onclick = () => { TlAudio.sfxTap(); IsShop.open(); };
    $('hubSongs').onclick = () => { TlAudio.sfxTap(); this.songs(); };
    $('hubGear').onclick = () => { TlAudio.sfxTap(); this.settings(); };
    $('hubStop').onclick = () => { TlAudio.sfxBack(); this.stopSong(); };
    $('scrHub').addEventListener('pointerdown', (e) => this.down(e));
  },

  enter() {
    IsConcert.leave();
    IsTrain.stop();
    IsMap.leave();
    IsWardrobe.leave?.();
    IsKeys.stop();
    IsPrep.leave();
    TlUI.closePopup();
    document.body.dataset.phase = 'hub';
    document.body.classList.remove('dark');
    this.on = true;
    this.jukebox = null;
    IsKaraoke.stop();
    this.camB = 0;
    this.tourWish = null;
    IsCloseup.reset();
    const bg = $('bg');
    if (!bg.src.endsWith(TL_BG.hub.src)) bg.src = TL_BG.hub.src;
    bg.style.objectPosition = TL_BG.hub.pos;
    TlUI.bgKey = null;
    TlUI.bgZoom(0, 0, 1);
    TlHand.hide();
    IsSwipe.clear();
    TlFx.clear();
    TlAudio.murmur(false);
    TlAudio.play(TL_HUB_MUSIC);
    TlIdols.setRendering(true);
    TL_IDOLS.forEach((def, i) => { IsCloset.apply(i); TlIdols.tint(i, 1); });
    $('hubFx').innerHTML = '';
    $('scrHub').classList.remove('song', 'close');
    IsLife.start();
    this.renderHud();
    this.layout();
    // a fresh save: the way to go is Training
    const fresh = !IsSave.d.learned.length;
    $('hubTrain').classList.toggle('wish', fresh);
    if (fresh) setTimeout(() => { if (this.on) this.fxAt(1, 'bubble', 'Let’s learn our first move!', 3.5); }, 900 / IS_RATE);
    // a fan club unlock reached since the last visit: its popup, once the count-up has played
    setTimeout(() => { if (this.on && !TlUI.popupOpen()) IsFandom.announce(); }, (IS_WALLET.countSec * 1000 + 400) / IS_RATE);
  },
  leave() {
    if (!this.on) return;
    this.on = false;
    IsCloseup.reset();
    this.jukebox = null;
    IsKaraoke.stop();
    $('hubFx').innerHTML = '';
    TlUI.bgKey = null;
    TlUI.bgZoom(0, 0, 1);
    TlIdols.list.forEach((d) => { isFace(d.i, 1); TlIdols.tint(d.i, 1); TlIdols.idle(d.i); });
  },

  renderHud() {
    $('hubLevel').innerHTML = IsSave.levelHtml();
    IsFandom.renderCard();          // the fan club: fans, the bar to the next unlock
    IsWallet.render($('scrHub'));   // a concert's fans and coins count up here
    $('hubLogo').innerHTML = isLogoHtml();   // the group's logo (the onboarding's)
    // each part's level: its icon, Lv N, the bar to the next level (not a button)
    $('hubParts').innerHTML = !IS_RANKED ? '' : IS_POSITIONS.map((p) => `<span class="hpRole" style="--c:${IS_RANKS[p].color}" title="${IsRank.title(p)}">
      <img src="${IS_RANKS[p].icon}" alt="${IS_POS_NAMES[p]}"><span>Lv ${IsRank.level(p)}<i><i style="--p:${Math.round(IsRank.levelProgress(IsRank.pts(p), p) * 100)}%"></i></i></span></span>`).join('');
    $('hubShow').hidden = !IsMyShow.isOpen();   // My Show and the albums: once the tour has given something
  },

  // Where the room's point (x, y) (its pixels) is on #stage, before the camera; k: room px -> stage px.
  room() {
    const R = TL_HUB_ROOM;
    const st = $('stage');
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = Math.max(W / R.w, H / R.h);
    const ox = (W - R.w * k) / 2 - st.offsetLeft;
    const oy = (H - R.h * k) * R.posY - st.offsetTop;
    return { k, at: (x, y) => [ox + x * k, oy + y * k] };
  },
  // The close-up's camera: { F (focus, stage px), z, d (move, px) } for the blend camB; null in the room.
  camera() {
    const i = IsCloseup.i;
    if (i == null || this.camB < 1e-3) return null;
    const s = IsLife.st[i];
    const { k, at } = this.room();
    const [x, y] = at(s.x, s.y);
    const h = IsLife.height(s.y) * k;
    const F = [x, y - h * IS_CLOSEUP.face];
    const T = [TlUI.W * IS_CLOSEUP.at[0], TlUI.H * IS_CLOSEUP.at[1]];
    const b = this.camB;
    return { F, z: 1 + (IS_CLOSEUP.z - 1) * b, d: [(T[0] - F[0]) * b, (T[1] - F[1]) * b] };
  },
  // A stage point through the camera.
  view(p, cam = this.camera()) {
    if (!cam) return p;
    return [cam.F[0] + (p[0] - cam.F[0]) * cam.z + cam.d[0], cam.F[1] + (p[1] - cam.F[1]) * cam.z + cam.d[1]];
  },
  // Idol i on screen: { x, y (feet), h } px.
  idolBox(i) {
    const s = IsLife.st[i];
    const { k, at } = this.room();
    const cam = this.camera();
    const h0 = IsLife.height(s.y) * k;
    const [x, y] = this.view(at(s.x, s.y), cam);
    const h = h0 * (cam ? cam.z : 1);
    return { x, y: y - (s.hop || 0) * h, h };
  },

  layout() {
    const cam = this.camera();
    if (cam) TlUI.bgZoom(cam.F[0], cam.F[1], cam.z, cam.d[0], cam.d[1]);
    else TlUI.bgZoom(0, 0, 1);
    IsLife.st.forEach((s, i) => {
      const b = this.idolBox(i);
      TlIdols.place(i, b.x, b.y, b.h);
      isFace(i, s.face);
      const lit = IsCloseup.i == null || IsCloseup.i === i ? 1 : 1 - (1 - IS_CLOSEUP.dim) * this.camB;
      TlIdols.tint(i, lit);
    });
    TlIdols.sortDepth();
    IsFandom.hangPosters();   // the fan club's posters on the walls
  },

  update(dt) {
    if (!this.on || document.body.dataset.phase !== 'hub') return;
    dt *= IS_RATE;
    IsLife.update(dt);
    IsCloseup.update(dt);
    const want = IsCloseup.i == null ? 0 : 1;
    this.camB += (want - this.camB) * (1 - Math.exp(-IS_CLOSEUP.ease * dt));
    if (Math.abs(want - this.camB) < 1e-3) this.camB = want;
    if (this.jukebox) this.songStep(dt);
    // an excited idol wants to get back on tour
    const wish = IsLife.anyMood('excited');
    if (wish !== this.tourWish) { this.tourWish = wish; $('hubMap').classList.toggle('wish', wish); }
    this.layout();
  },

  // ---- little things over their heads: a chat bubble, a music note (HTML in #hubFx, at her head now)
  fxAt(i, kind, text, sec = 2) {
    if (IsCloseup.i != null && kind !== 'say') return;
    const b = this.idolBox(i);
    const el = document.createElement('div');
    el.className = `hubFx ${kind}`;
    el.textContent = text;
    el.style.left = `${b.x + (kind === 'note' ? (Math.random() - 0.5) * b.h * 0.2 : b.h * 0.12)}px`;
    el.style.top = `${b.y - b.h * (kind === 'note' ? 0.95 : 1.02)}px`;
    el.style.setProperty('--c', TL_IDOLS[i].color);
    el.style.animationDuration = `${sec / IS_RATE}s`;
    $('hubFx').appendChild(el);
    setTimeout(() => el.remove(), (sec * 1000) / IS_RATE + 50);
  },
  // A soft hummed phrase (three notes of a pentatonic) under the hub music.
  hum(i) {
    if (this.jukebox) return;
    const scale = [523, 587, 659, 784, 880];
    let at = 0;
    for (let k = 0; k < 3; k++) {
      const f = scale[Math.floor(Math.random() * scale.length)] * (i === 0 ? 0.75 : i === 2 ? 1.12 : 1);
      TlAudio.tone(f, 0.38, 'sine', 0.035, at);
      at += 0.32;
    }
  },

  // ---- taps on the room: an idol (nearest first) opens her close-up
  down(e) {
    if (e.target.closest('button, .panel, #hubTop')) return;
    if (IsCloseup.i != null) { IsCloseup.tap(e); return; }
    if (this.jukebox) return;
    const st = $('stage').getBoundingClientRect();
    const px = e.clientX - st.left;
    const py = e.clientY - st.top;
    const order = IsLife.st.map((s, i) => i).sort((a, b) => IsLife.st[b].y - IsLife.st[a].y);
    for (const i of order) {
      if (IsLife.st[i].mode === 'walk' && IsLife.st[i].walk.spot == null) continue;
      if (TlIdols.hit(i, px, py)) { IsCloseup.open(i); return; }
    }
  },

  // ---- settings: Music and Sound FX on / off
  settings() {
    const s = IsSave.d.sound;
    const row = (key, label) => `<button class="setRow ${s[key] ? 'on' : ''}" id="set_${key}"><span>${label}</span><i></i></button>`;
    TlUI.popup(`<div class="title">Settings</div>${row('music', 'Music')}${row('sfx', 'Sound FX')}
      <div class="popBtns"><button class="btn" id="setOk">OK</button></div>`, {
      set_music: () => this.toggleSound('music'),
      set_sfx: () => this.toggleSound('sfx'),
      setOk: () => TlUI.closePopup(),
    });
  },
  toggleSound(key) {
    IsSave.setSound(key, !IsSave.d.sound[key]);
    TlAudio.applySound();
    $(`set_${key}`).classList.toggle('on', IsSave.d.sound[key]);
    IsOnboard.muteShow();
    TlAudio.sfxTap();
  },

  // ---- Songs: the jukebox
  songs() {
    if (IsCloseup.i != null) IsCloseup.close();
    TlUI.popup(`<div class="title">Songs</div><p>Pick a song: the girls dance to it!</p>
      <div class="songList">${Object.entries(TL_SONGS).map(([id, s]) => `<button class="songRow" id="song_${id}" style="--c:${s.color}"><b>&#9835;</b>${s.name}<small>${s.bpm} bpm</small></button>`).join('')}</div>
      <div class="popBtns"><button class="btn violet" id="songClose">Close</button></div>`,
    Object.fromEntries([['songClose', () => TlUI.closePopup()], ...Object.keys(TL_SONGS).map((id) => [`song_${id}`, () => { TlUI.closePopup(); this.playSong(id); }])]));
  },
  async playSong(id) {
    const song = TL_SONGS[id];
    // The own clock runs at once, so they dance while the song decodes; songBeat() moves to the song's
    // time when it plays, and the phrase change that makes re-syncs the clip.
    this.jukebox = { id, song, spb: 60 / song.bpm, clock: 0, phrase: -1 };
    $('scrHub').classList.add('song');
    $('hubSongName').textContent = song.name;
    IsKaraoke.start(id);
    IsLife.gather(true);
    TlAudio.unlock();
    await TlAudio.play(song.key, { restart: true });
  },
  // The song's beat (its own clock where no audio runs, as Training's).
  songBeat() {
    const j = this.jukebox;
    const A = TlAudio;
    if (A.ctx && A.ctx.state === 'running' && A.cur && A.cur.key === j.song.key) return ((A.ctx.currentTime - A.cur.start - A.latency) * A.rate) / j.spb;
    return j.clock / j.spb;
  },
  songStep(dt) {
    const j = this.jukebox;
    j.clock += dt;
    IsKaraoke.update(this.songBeat());
    if (!IsLife.st.every((s) => s.mode === 'show')) return;   // still walking to the rug
    const phrase = Math.floor(this.songBeat() / IS_CHART.phrase);
    if (phrase === j.phrase) return;
    j.phrase = phrase;
    const clip = IsLife.danceClip();
    TL_IDOLS.forEach((_, i) => {
      const st = TlIdols.state(i);
      const dur = st?.data.skeletonData.findAnimation(clip)?.duration || 4;
      TlIdols.play(i, clip, true, (dur / (IS_CLIP_BEATS * j.spb)) * IS_RATE);
    });
    if (phrase > 0 && phrase % 2 === 0) TlFx.confetti(TlUI.W / 2, TlUI.H * 0.1, 30);
  },
  stopSong() {
    if (!this.jukebox) return;
    this.jukebox = null;
    $('scrHub').classList.remove('song');
    IsKaraoke.stop();
    TlAudio.play(TL_HUB_MUSIC);
    IsLife.gather(false);
  },

  // For __game.state() in the hub.
  state() {
    return {
      phase: `hub${IsCloseup.i != null ? ':closeup' : this.jukebox ? ':song' : ''}`, frames: IsMain.frames, camB: +this.camB.toFixed(2),
      idols: IsLife.st.map((s, i) => `${TL_IDOLS[i].id}:${s.mode}:${s.act || ''}@${s.spot?.id || '-'}:${Math.round(s.x)},${Math.round(s.y)}`),
      clips: TlIdols.list.map((d) => d.wc?.state?.tracks[0]?.animation?.name), closeup: IsCloseup.state(), song: this.jukebox?.id || null, karaoke: IsKaraoke.state(),
      bond: { ...IsSave.d.bond }, moods: IsLife.moods.map((m) => (m ? `${m.kind}:${Math.round(m.left)}` : null)), talk: IsLife.talk ? `${IsLife.talk.a}-${IsLife.talk.b}` : null,
    };
  },
};
