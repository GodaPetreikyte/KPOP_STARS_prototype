// prep.js — the comeback prep (body[data-phase=prep]): after landing in a city (IsMap), the group gets
// ready for its concert in three steps, each a card, and everything practised shows on stage:
//   1 ♪ Learn the song   the song's parts (IS_SONG_PARTS), each with its Melody Keys stars (keys.js);
//                        the key part (the chorus) unlocks the concert; a part not learned plays muffled
//                        on stage, a learned one full, with its lyrics and the fans chanting;
//   2 💃 Learn the dance the moves the concert asks for (the learned ones), each with its stars; Studio
//                        practises the least practised (Training, IS_TRAIN.studioMoves); a mastered move
//                        counts more on stage (IS_MASTERY);
//   3 👗 Dress up        the theme and how well the group fits it; the comeback wardrobe (wardrobe.js),
//                        whose bonus is fans. Optional: never a lock.
// "Go on stage!" starts the concert once the song is unlocked (IsSave.songOpen). Back: the world map.

const IsPrep = {
  on: false,
  city: null,       // the IS_CITIES entry being prepared for

  init() {
    $('prepHome').onclick = () => { TlAudio.sfxBack(); const id = this.city?.id; this.leave(); IsMap.enter({ select: id }); };
  },

  enter(cityId) {
    const city = IS_CITIES.find((c) => c.id === cityId) || IS_CITIES[0];
    IsConcert.leave();
    IsMap.leave();
    IsHub.leave();
    IsWardrobe.leave();
    IsTrain.stop();
    IsKeys.stop();
    TlUI.closePopup();
    this.city = city;
    this.on = true;
    document.body.dataset.phase = 'prep';
    document.body.classList.remove('dark');
    const bg = $('bg');
    if (!bg.src.endsWith(TL_STUDIO.src)) bg.src = TL_STUDIO.src;
    bg.style.objectPosition = TL_STUDIO.pos;
    TlUI.bgKey = null;
    TlUI.bgZoom(0, 0, 1);
    TlIdols.hideAll();
    TlAudio.play(TL_HUB_MUSIC);
    this.render();
  },
  leave() { this.on = false; },

  // The moves Studio practises: the learned ones, the least practised first (IS_MOVES order breaks ties).
  studioMoves() {
    const order = Object.keys(IS_MOVES);
    return IsSave.d.learned.filter((m) => IS_MOVES[m])
      .sort((a, b) => IsSave.moveStarsOf(a) - IsSave.moveStarsOf(b) || order.indexOf(a) - order.indexOf(b))
      .slice(0, IS_TRAIN.studioMoves);
  },

  render() {
    const c = this.city;
    const song = TL_SONGS[c.song];
    const theme = TL_THEMES[c.vibe];
    const open = IsSave.songOpen(c.song);
    const keyPart = IS_SONG_PARTS[c.song].find((p) => p.key);
    const parts = IS_SONG_PARTS[c.song].map((p) => {
      const st = IsSave.partStars(c.song, p.id);
      return `<button class="prPart ${st ? 'done' : ''} ${p.key ? 'key' : ''}" data-part="${p.id}">
        <b>${p.name}</b>${p.key && !st ? '<em>unlocks the show</em>' : ''}${TlUI.stars(st)}<i class="prPlay">&#9654;</i></button>`;
    }).join('');
    const moves = IsSave.d.learned.filter((m) => IS_MOVES[m]).map((m) => {
      const st = IsSave.moveStarsOf(m);
      return `<span class="prMove ${IsSave.mastered(m) ? 'mastered' : ''}">${IsTrain.glyph(m)}${TlUI.stars(st)}</span>`;
    }).join('');
    const fit = IsCloset.fit(c.id).fit;
    $('prepTitle').innerHTML = `${c.name} <small>COMEBACK &middot; ${theme.concert}</small>`;
    $('prepCards').innerHTML = `
      <div class="prCard" id="prSong"><div class="prHead"><span class="prN">1</span><b>Learn the song</b></div>
        <small>&#9835; ${song.name}</small><div class="prParts">${parts}</div>
        <p>Learned parts play full on stage</p></div>
      <div class="prCard" id="prDance"><div class="prHead"><span class="prN">2</span><b>Learn the dance</b></div>
        <div class="prMoves">${moves}</div>
        <p>&#9733;&#9733;&#9733; moves shine on stage</p>
        <button class="btn violet" id="prStudio">Studio &#9654;</button></div>
      <div class="prCard" id="prLook" style="--c:${theme.color}"><div class="prHead"><span class="prN">3</span><b>Dress up</b></div>
        <span class="briefChip"><i></i>${theme.label}</span>
        <div class="prFit"><i style="width:${Math.round(fit * 100)}%"></i></div>
        <p>${fit >= 1 - 1e-6 ? 'Perfect vibe! Max bonus fans' : 'Match the theme for bonus fans'}</p>
        <button class="btn violet" id="prDress">Dress up &#9654;</button></div>`;
    $('prepGo').className = `btn ${open ? '' : 'off'}`;
    $('prepGo').innerHTML = open ? 'Go on stage! &#10024;' : `&#128274; Learn the ${keyPart.name} first`;
    $('prepGo').onclick = () => this.go();
    for (const b of $('prepCards').querySelectorAll('.prPart')) {
      b.onclick = () => { TlAudio.sfxTap(); this.leave(); IsKeys.start(c.song, b.dataset.part, { city: c.id }); };
    }
    $('prStudio').onclick = () => this.studio();
    $('prDress').onclick = () => { TlAudio.sfxTap(); this.leave(); IsWardrobe.comebackFor(c.id); };
  },

  // Studio: Training's run of the least practised moves on the city's song, back here after.
  studio() {
    const moves = this.studioMoves();
    if (!moves.length) { TlAudio.sfxBack(); return; }
    TlAudio.sfxTap();
    const c = this.city;
    this.leave();
    IsTrain.start({ id: 'studio', name: 'Studio', song: c.song, moves }, { studio: c.id });
  },

  // On stage: only with the song unlocked (else the song card shakes and says why).
  go(cityId = this.city?.id) {
    const c = IS_CITIES.find((x) => x.id === cityId);
    if (!IsSave.songOpen(c.song)) {
      if (!this.on) this.enter(c.id);
      TlAudio.sfxNo();
      tlReplay($('prSong'), 'shake');
      const key = IS_SONG_PARTS[c.song].find((p) => p.key);
      const r = $('prSong').getBoundingClientRect();
      const st = $('stage').getBoundingClientRect();
      TlUI.pop(`Learn the ${key.name} first!`, r.left - st.left + r.width / 2, r.top - st.top + TlUI.H * 0.04, '#ffe066');
      return;
    }
    TlAudio.sfxTap();
    this.leave();
    IsConcert.enter(c.id);
  },

  // For __game.state() while the prep is up.
  state() {
    const c = this.city;
    return {
      phase: 'prep', city: c?.id, song: c?.song, open: c ? IsSave.songOpen(c.song) : false,
      parts: c ? { ...IsSave.d.songParts[c.song] } : {}, moves: Object.fromEntries(IsSave.d.learned.map((m) => [m, IsSave.moveStarsOf(m)])),
      studio: this.studioMoves(), fit: c ? +IsCloset.fit(c.id).fit.toFixed(2) : 0, frames: IsMain.frames,
    };
  },
};
