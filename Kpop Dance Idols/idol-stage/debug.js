// debug.js — the in-game debug panel for testing on a PC: a small DEBUG button in the bottom-right
// corner (or the ` key) opens it. Options:
//   One hand counts for both  one swipe on either side completes a two-handed move (IsMain.oneHand,
//                             remembered on this browser; a badge shows while it is on)
//   All moves learned         every move, swirls too (off: nothing learned, as a fresh save); restarts
//                             the concert, or redraws the Training picker
//   All lessons open          every Training lesson open, whatever concerts were played (this visit)
//   All cities open           every city on the world map open, lessons or not (this visit)
//   City                      play another city's concert
//   Hub / World map / Comeback dress-up (the shown city's) / Training / Restart concert
// It sits above the touch layer, so taps on it never reach the concert.

const IsDebug = {
  el: null,

  init() {
    const btn = document.createElement('button');
    btn.id = 'debugBtn';
    btn.textContent = 'DEBUG';
    btn.onclick = () => this.toggle();
    const el = document.createElement('div');
    el.id = 'debugPanel';
    el.hidden = true;
    $('stage').append(btn, el);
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
      <button class="dbgWide" data-act="comeback">Comeback dress-up (${city || IsMain.nextCity()})</button>
      <button class="dbgWide" data-act="training">Training</button>
      <button class="dbgWide" data-act="restart">↻ Restart concert</button>`;
    this.el.querySelectorAll('[data-act]').forEach((n) => {
      const act = n.dataset.act;
      if (n.type === 'checkbox') n.onchange = () => this.act(act, n.checked);
      else n.onclick = () => this.act(act, n.dataset.city);
    });
  },

  act(act, v) {
    if (act === 'close') return this.toggle(false);
    if (act === 'oneHand') IsMain.setOneHand(v, true);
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
