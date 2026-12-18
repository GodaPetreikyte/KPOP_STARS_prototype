// debug.js — the in-game debug panel for testing on a PC: the ` key opens and closes it (no button on
// screen, so testers on touch devices never see it). Options:
//   One hand counts for both  one swipe on either side clears both arrows of a two-arrow move, ←→ too (IsMain.oneHand,
//                             remembered on this browser; a badge shows while it is on)
//   All songs learned         every part of every song at 1 star (off: none; Melody Keys, the prep)
//   All moves learned         every move, swirls too (off: nothing learned, as a fresh save); restarts
//                             the concert, or redraws the Training picker
//   All lessons open          every Training lesson open, whatever concerts were played (this visit)
//   All cities open           every city on the world map open, lessons or not (this visit)
//   City                      play another city's concert
//   Hub / World map / Comeback prep / Comeback dress-up (the shown city's) / Training / Restart concert
//   Onboarding from the start (the save kept) / Skip the onboarding (while in it)
//   +1 level: XP to the start of the next level (city level locks)
//   All tour rewards: every song, stage, effect, pose and trophy, so My Show and the albums open (kept in the save)
//   Reset game: wipes the save (tap it twice) and reloads, so the onboarding starts fresh
// It sits above the touch layer, so taps on it never reach the concert.

const IsDebug = {
  el: null,

  init() {
    const el = document.createElement('div');
    el.id = 'debugPanel';
    el.hidden = true;
    $('stage').append(el);
    this.el = el;
    window.addEventListener('keydown', (e) => { if (e.key === '`') this.toggle(); });
  },

  toggle(open = this.el.hidden) {
    this.el.hidden = !open;
    if (open) this.render();
  },

  render() {
    const allLearned = Object.keys(IS_MOVES).every((m) => IsSave.d.learned.includes(m));
    const city = IsConcert.city?.id;
    this.el.innerHTML = `
      <div class="dbgHead"><b>Debug</b><button class="dbgX" data-act="close">✕</button></div>
      <label class="dbgRow"><input type="checkbox" data-act="oneHand" ${IsMain.oneHand ? 'checked' : ''}>
        <span>One hand counts for both<small>Swipe on one side only (mouse testing)</small></span></label>
      <label class="dbgRow"><input type="checkbox" data-act="songs" ${Object.keys(IS_SONG_PARTS).every((sg) => IsSave.songOpen(sg)) ? 'checked' : ''}>
        <span>All songs learned<small>Every part at one star (off: none)</small></span></label>
      <label class="dbgRow"><input type="checkbox" data-act="learned" ${allLearned ? 'checked' : ''}>
        <span>All moves learned<small>Off: nothing learned (a fresh save)</small></span></label>
      <label class="dbgRow"><input type="checkbox" data-act="lessons" ${IsTrain.allOpen ? 'checked' : ''}>
        <span>All lessons open<small>Training, without playing their cities</small></span></label>
      <label class="dbgRow"><input type="checkbox" data-act="cities" ${IsMap.allOpen ? 'checked' : ''}>
        <span>All cities open<small>The world map, without the lessons or the city before</small></span></label>
      <div class="dbgRow dbgCol"><span>City</span><div class="dbgCities">${IS_CITIES.map((c) =>
        `<button data-act="city" data-city="${c.id}" class="${c.id === city ? 'on' : ''}">${c.name}</button>`).join('')}</div></div>
      <button class="dbgWide" data-act="hub">Hub</button>
      <button class="dbgWide" data-act="map">World map</button>
      <button class="dbgWide" data-act="prep">Comeback prep (${city || IsMain.nextCity()})</button>
      <button class="dbgWide" data-act="comeback">Comeback dress-up (${city || IsMain.nextCity()})</button>
      <button class="dbgWide" data-act="training">Training</button>
      <button class="dbgWide" data-act="onboard">Onboarding from the start</button>
      ${IsOnboard.active ? '<button class="dbgWide" data-act="skipOnboard">Skip the onboarding</button>' : ''}
      <button class="dbgWide" data-act="restart">↻ Restart concert</button>
      <button class="dbgWide" data-act="rewards">${IsMyShow.isOpen() && IS_CITIES.every((c) => IsRewards.owned('stage').includes(`stage:${c.id}`)) ? '✓ All tour rewards (My Show open)' : 'All tour rewards (opens My Show)'}</button>
      <button class="dbgWide" data-act="levelUp">+1 level (Lv ${IsSave.d.level})</button>
      <button class="dbgWide" data-act="resetGame">⚠ Reset game (wipe the save)</button>`;
    this.el.querySelectorAll('[data-act]').forEach((n) => {
      const act = n.dataset.act;
      if (n.type === 'checkbox') n.onchange = () => this.act(act, n.checked);
      else n.onclick = () => this.act(act, n.dataset.city);
    });
  },

  act(act, v) {
    if (act === 'close') return this.toggle(false);
    if (act === 'oneHand') IsMain.setOneHand(v, true);
    else if (act === 'songs') {
      IsSave.setAllParts(v ? 1 : 0);
      if (document.body.dataset.phase === 'prep') IsPrep.render();
      this.again();
    } else if (act === 'prep') { this.toggle(false); IsPrep.enter(IsConcert.city?.id || IsMain.nextCity()); return; }
    else if (act === 'learned') {
      IsSave.setLearned(v ? Object.keys(IS_MOVES) : []);
      this.again();
    } else if (act === 'lessons') {
      IsTrain.allOpen = v;
      this.again();
    } else if (act === 'cities') {
      IsMap.allOpen = v;
      this.again();
    } else if (act === 'map') IsMap.enter();
    else if (act === 'comeback') { IsDebug.toggle(false); IsWardrobe.comebackFor(IsConcert.city?.id || IsMain.nextCity()); }
    else if (act === 'hub') IsHub.enter();
    else if (act === 'city') this.restart(v);
    else if (act === 'restart') this.restart(IsConcert.city?.id);
    else if (act === 'training') { TlUI.closePopup(); IsTrain.enterPicker(); }
    else if (act === 'levelUp') {
      IsSave.addXp(isXpForLevel(IsSave.d.level) - IsSave.d.xp);   // to the start of the next level
      IsSave.write();
      IsHub.renderHud();
      this.again();   // the map redrawn with its new locks
    } else if (act === 'rewards') {
      IsSave.setAllAssets();
      if (document.body.dataset.phase === 'hub') IsHub.enter();   // the My Show button shows
    } else if (act === 'resetGame') {
      // tap twice: a confirm() box is blocked where the page runs sandboxed (a shared Claude artifact)
      const b = document.querySelector('[data-act="resetGame"]');
      if (b && !b.classList.contains('sure')) {
        b.classList.add('sure');
        b.textContent = '⚠ Tap again to wipe all progress';
        return;
      }
      try { localStorage.removeItem(IS_SAVE_KEY); } catch (e) { /* private mode: nothing saved */ }
      location.href = location.pathname;   // reload without test switches: a fresh boot
      return;
    } else if (act === 'onboard') { this.toggle(false); IsOnboard.enter('create'); return; }
    else if (act === 'skipOnboard') {
      // as if done: a name if none, the first lesson's moves, then the hub
      if (!IsSave.d.me.name) IsSave.setMe({ name: IS_OB_NAMES[0] });
      isObApplyName();
      for (const m of IS_START_MOVES) IsSave.learnMove(m);
      IsSave.setOnboard('done');
      IsOnboard.muteShow();
      IsOnboard.active = false;
      document.body.classList.remove('onboarding');
      IsHub.enter();
    }
    this.render();
  },

  // After a change of what is learned or open: the picker redrawn, or the concert restarted.
  again() {
    if (document.body.dataset.phase === 'picker') IsTrain.enterPicker();
    else if (document.body.dataset.phase === 'concert') this.restart(IsConcert.city?.id);
    else if (document.body.dataset.phase === 'map' && IsMap.phase === 'browse') IsMap.enter({ select: IsMap.sel?.id });
  },

  restart(cityId) {
    TlUI.closePopup?.();
    IsConcert.enter(cityId || IS_CITIES[0].id);
  },
};
