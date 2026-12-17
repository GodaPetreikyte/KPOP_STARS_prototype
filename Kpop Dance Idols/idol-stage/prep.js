// prep.js — the comeback prep (body[data-phase=prep]): after landing in a city (IsMap), the group gets
// ready for its concert in three steps, each a card, and everything practised shows on stage:
//   1 ♪ Learn the song   the whole song in one Melody Keys run (keys.js), its stars and PERFECT medal;
//                        one star unlocks the concert, where the song plays full with its lyrics;
//   2 💃 Learn the dance the moves the concert asks for (the learned ones), each with its stars; Studio
//                        practises the least practised (Training, IS_TRAIN.studioMoves); a mastered move
//                        counts more on stage (IS_MASTERY);
//   3 👗 Dress up        the theme and how well the group fits it; the comeback wardrobe (wardrobe.js),
//                        whose bonus is fans. Optional: never a lock.
// "Go on stage!" starts the concert once the song is unlocked (IsSave.songOpen). Back: the world map.
// Wordless first: each card leads with its picture (the mic, the dancer, the clothes) and says what it
// gives in pictures (★ ➜ the show, ★★★ ➜ a medal or a sparkle, a full match ➜ ♥); a locked Go on stage
// shows a lock and the mic, and a tap on it shakes the song card while the hint hand taps it.
// The positions (ranks.js): the dress-up card and "Your part", the position picker: Vocal, Dance and Rap
// (each its badge and title, its stars in this city; locked under the city's rank, with the badge it
// needs) and Mix (once every position has IS_RANK.mixRank; its rainbow star once cleared). A tap on a
// position goes on stage in it. No song to learn and no Studio: what a position plays is its rank's.
// Since 2026-12-17 the ranked flow skips this screen: the part is picked on the map's card and Prepare
// goes to the comeback dress-up, then on stage (go() with `position`). It is kept for ?prep and ?noranks.

const IsPrep = {
  on: false,
  city: null,       // the IS_CITIES entry being prepared for
  position: null,   // the positions: the part picked on the map's card (IsMap.pos), played by go()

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
    const parts = IS_SONG_PARTS[c.song].map((p) => {
      const st = IsSave.partStars(c.song, p.id);
      return `<button class="prPart ${st ? 'done' : ''} ${p.key ? 'key' : ''}" data-part="${p.id}">
        <img class="prBtnIco" src="${IS_HINT_PIC.song}" alt=""><b>Sing it!</b>${p.key && !st ? `<em>${isShowPic()}</em>` : ''}${IsRewards.medal(`song:${c.song}`)}${TlUI.stars(st)}<i class="prPlay">&#9654;</i></button>`;
    }).join('');
    const moves = IsSave.d.learned.filter((m) => IS_MOVES[m]).map((m) => {
      const st = IsSave.moveStarsOf(m);
      return `<span class="prMove ${IsSave.mastered(m) ? 'mastered' : ''}">${IsTrain.glyph(m)}${TlUI.stars(st)}</span>`;
    }).join('');
    const fit = IsCloset.fit(c.id).fit;
    $('prepTitle').innerHTML = `${c.name} <small>COMEBACK &middot; ${theme.concert}</small>`;
    const ranked = IS_RANKED;
    $('prepCards').classList.toggle('ranked', ranked);
    $('prepCards').innerHTML = `${ranked ? '' : `
      <div class="prCard" id="prSong"><div class="prHead"><span class="prN">1</span><img class="prIco" src="${IS_HINT_PIC.song}" alt=""><b>Learn the song</b></div>
        <small>&#9835; ${song.name}</small><div class="prParts">${parts}</div>
        <p class="prGives" title="One star opens the show; three stars win a medal">${this.gives(1, null, isShowPic())}${this.gives(3, null, '&#129351;')}</p></div>
      <div class="prCard" id="prDance"><div class="prHead"><span class="prN">2</span><img class="prIco" src="${IS_HINT_PIC.train}" alt=""><b>Learn the dance</b></div>
        <div class="prMoves">${moves}</div>
        <p class="prGives" title="Three-star moves shine on stage">${this.gives(3, null, '&#10024;')}</p>
        <button class="btn violet" id="prStudio">Studio &#9654;</button></div>`}
      <div class="prCard" id="prLook" style="--c:${theme.color}"><div class="prHead">${ranked ? '' : '<span class="prN">3</span>'}<img class="prIco" src="tour-loop/assets/ui/looks.webp" alt=""><b>Dress up</b></div>
        <span class="briefChip"><i></i>${theme.label}</span>
        <div class="prFit"><i style="width:${Math.round(fit * 100)}%"></i></div>
        <p class="prGives" title="${fit >= 1 - 1e-6 ? 'Perfect vibe! Max bonus fans' : 'Match the theme for bonus fans'}"><span class="prGive"><i class="prFitIco" style="--k:${Math.max(0.15, fit).toFixed(2)}"></i><i class="hArrow">&#10140;</i><img src="${IS_HINT_PIC.fans}" alt="">${fit >= 1 - 1e-6 ? '<img src="tour-loop/assets/ui/tick.webp" alt="">' : '<b>+</b>'}</span></p>
        <button class="btn violet" id="prDress">Dress up &#9654;</button></div>${ranked ? `
      <div class="prCard" id="prPos"><div class="prHead"><img class="prIco" src="tour-loop/assets/ui/star.webp" alt=""><b>Your part</b></div>
        <div class="posBtns">${[...IS_POSITIONS, 'mix'].map((p) => this.posBtn(c, p)).join('')}</div></div>` : ''}`;
    $('prepGo').style.display = ranked ? 'none' : '';
    for (const b of $('prepCards').querySelectorAll('.posBtn')) {
      b.onclick = () => {
        if (!IsRank.canPlay(c, b.dataset.pos)) { TlAudio.sfxNo(); tlReplay(b, 'shake'); return; }
        this.go(c.id, b.dataset.pos);
      };
    }
    $('prepGo').className = `btn ${open ? '' : 'off'}`;
    $('prepGo').innerHTML = open ? `${isShowPic('prGoIco')}Go on stage! &#10024;`
      : `<img class="prGoIco" src="tour-loop/assets/ui/lock.webp" alt="Locked"><i class="hArrow">&#8592;</i><img class="prGoIco" src="${IS_HINT_PIC.song}" alt="Learn the song first">`;
    $('prepGo').onclick = () => this.go();
    for (const b of $('prepCards').querySelectorAll('.prPart')) {
      b.onclick = () => { TlAudio.sfxTap(); this.leave(); IsKeys.start(c.song, { city: c.id }); };
    }
    if ($('prStudio')) $('prStudio').onclick = () => this.studio();
    $('prDress').onclick = () => { TlAudio.sfxTap(); this.leave(); IsWardrobe.comebackFor(c.id); };
  },

  // A position's button on "Your part": playable (its badge, title, stars here) or locked (the badge the
  // city needs). Mix: the three icons, its stars, the All-Rounder's rainbow star.
  posBtn(c, pos) {
    const ok = IsRank.canPlay(c, pos);
    const st = IsSave.posStarsOf(c.id, pos);
    const need = c.rank || 1;
    if (pos === 'mix') {
      const mixNeed = Math.max(IS_RANK.mixRank, need);
      return `<button class="posBtn mix ${ok ? '' : 'locked'}" data-pos="mix" title="Mix: every position, switching (hard)">
        <span class="mixIcons">${IS_POSITIONS.map((p) => `<img src="${IS_RANKS[p].icon}" alt="">`).join('')}</span><b>MIX</b>
        ${ok ? TlUI.stars(st) : `<span class="posNeed">${IS_POSITIONS.map((p) => IsRank.badge(mixNeed, p, 'mini')).join('')}</span>`}
        ${IsSave.allRounder(c.id) ? '<i class="arStar" title="All-Rounder"></i>' : ''}</button>`;
    }
    return `<button class="posBtn ${ok ? '' : 'locked'}" data-pos="${pos}" style="--c:${IS_RANKS[pos].color}">
      ${IsRank.badge(ok ? IsRank.rank(pos) : need, pos, 'big')}<small>${ok ? IsRank.title(pos) : IsRank.entry(need, pos).title}</small>
      ${ok ? TlUI.stars(st) : '<i class="posLock"></i>'}</button>`;
  },

  // "N stars ➜ what they give", in pictures: a picture (src) or an emoji (html).
  gives(stars, src, html = '') {
    const st = `<span class="prStars">${'<img src="tour-loop/assets/ui/star.webp" alt="">'.repeat(stars)}</span>`;
    return `<span class="prGive">${st}<i class="hArrow">&#10140;</i>${src ? `<img src="${src}" alt="">` : `<b>${html}</b>`}</span>`;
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
  go(cityId = this.city?.id, position) {
    const c = IS_CITIES.find((x) => x.id === cityId);
    if (!IsSave.songOpen(c.song)) {
      if (!this.on) this.enter(c.id);
      TlAudio.sfxNo();
      tlReplay($('prSong'), 'shake');
      const btn = $('prepCards').querySelector('.prPart');
      if (btn) IsHint.demo(btn);   // shown, not told: the hand taps "Sing it!"
      return;
    }
    TlAudio.sfxTap();
    this.leave();
    IsConcert.enter(c.id, IS_RANKED ? { position: position || this.position || 'dance' } : {});
  },

  // For __game.state() while the prep is up.
  state() {
    const c = this.city;
    return {
      phase: 'prep', city: c?.id, song: c?.song, open: c ? IsSave.songOpen(c.song) : false,
      parts: c ? { ...IsSave.d.songParts[c.song] } : {}, moves: Object.fromEntries(IsSave.d.learned.map((m) => [m, IsSave.moveStarsOf(m)])),
      positions: c && IS_RANKED ? Object.fromEntries([...IS_POSITIONS, 'mix'].map((p) => [p, IsRank.canPlay(c, p)])) : null,
      studio: this.studioMoves(), fit: c ? +IsCloset.fit(c.id).fit.toFixed(2) : 0, frames: IsMain.frames,
    };
  },
};
