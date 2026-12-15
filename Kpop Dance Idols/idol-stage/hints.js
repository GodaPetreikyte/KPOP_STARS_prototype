// hints.js — gentle "what next" hints (IsHint): a small bubble with an arrow at the button to press next,
// so the player doesn't have to remember. Never in the way: no tapping needed, taps go through it, it
// fades in after a moment, bobs, and goes as soon as its reason is gone (or another screen opens).
// One hint at a time, picked by screen (IS_HINT_RULES order: the first that applies wins):
//   hub     a new lesson to learn → Training; a city to play for the first time → World Tour ("Go on
//           your first concert!"); the next city waits for a level → World Tour ("replay to reach Lv N")
//   map     the next city needs a lesson → the Training button; it is open → its pin ("Tap Tokyo");
//           it needs a level → the level pill; with its card open → the card's Training or Go button
//   prep    the song not unlocked → its key part ("Learn the Chorus to open the show!"); unlocked and
//           the city never played → Go on stage
//   (the training picker has no bubble: a lesson not tried yet glows, with its NEW tag)
// Nothing while the onboarding runs (it leads the way itself), during a close-up or the hub's songs.

const IS_HINT = { delay: 0.8, recheck: 0.5 };   // seconds before it shows; how often the rules are read

const IsHint = {
  cur: null,          // { key, el, text, side } shown (or waiting to show)
  t: 0,               // seconds the current one has waited
  check: 0,

  // The hint for this screen, or null. el: the element pointed at; side: the bubble 'below' it (arrow
  // up) or 'above' it (arrow down).
  pick() {
    if (IsOnboard.active || TlUI.popupOpen()) return null;
    const ph = document.body.dataset.phase;
    const d = IsSave.d;
    const newLesson = IS_LESSONS.find((l) => IsTrain.opened(l) && !d.lessonStars[l.id]);
    const next = IS_CITIES.find((c) => !d.cities[c.id]);   // the next city never played
    const st = next && IsMap.status(next);
    if (ph === 'hub') {
      if ($('scrHub').classList.contains('close') || $('scrHub').classList.contains('song')) return null;
      const make = IsFandom.ready()[0];   // a fan club unlock waiting to be made
      if (make) return { key: `hub:fans:${make.id}`, el: $('hubFans'), side: 'above', text: `New: ${make.name}! Tap to make it &#10024;` };
      if (newLesson) {
        return { key: `hub:lesson:${newLesson.id}`, el: $('hubTrain'), side: 'below',
          text: d.learned.length ? `New training: ${newLesson.name}! &#10024;` : 'Learn your first moves here!' };
      }
      if (next && st.ok) {
        return { key: `hub:city:${next.id}`, el: $('hubMap'), side: 'below',
          text: Object.keys(d.cities).length ? `${next.name} is waiting for you! &#9992;` : 'Go on your first concert! &#9835;' };
      }
      if (next && st.level) {
        return { key: `hub:level:${st.level}`, el: $('hubMap'), side: 'below',
          text: `Play a concert again to reach Lv ${st.level} &#9733;` };
      }
      return null;
    }
    if (ph === 'map') {
      if (IsMap.phase !== 'browse' || !next) return null;
      if (IsMap.sel) {   // a card open: its button, when it is the next city's
        if (IsMap.sel !== next) return null;
        if (st.lesson && $('mcTrain')) return { key: `map:card:lesson:${st.lesson.id}`, el: $('mcTrain'), side: 'below', text: `Learn ${st.lesson.name} first!` };
        if (st.ok && $('mcGo')) return { key: `map:card:go:${next.id}`, el: $('mcGo'), side: 'below', text: Object.keys(d.cities).length ? 'Ready for the next show?' : 'Your first concert! &#9835;' };
        return null;
      }
      if (st.lesson) return { key: `map:lesson:${st.lesson.id}`, el: $('mapTrain'), side: 'below', text: `Learn ${st.lesson.name} to fly to ${next.name}` };
      if (st.ok) {
        const pin = $('mapPins').querySelector(`[data-id="${next.id}"] .pinTag`);
        return pin && { key: `map:city:${next.id}`, el: pin, side: next.tag === 'n' ? 'above' : 'below', text: `Tap ${next.name} to start! &#9992;` };
      }
      if (st.level) return { key: `map:level:${st.level}`, el: $('mapLevel').parentElement, side: 'below', text: `Replay a city to reach Lv ${st.level}` };
      return null;
    }
    if (ph === 'prep' && IsPrep.city) {
      const c = IsPrep.city;
      if (!IsSave.songOpen(c.song)) {
        const key = IS_SONG_PARTS[c.song].find((p) => p.key);
        const el = $('prepCards').querySelector(`[data-part="${key.id}"]`);
        return el && { key: `prep:song:${c.song}`, el, side: 'below', text: `Learn the ${key.name} to open the show! &#9835;` };
      }
      if (!d.cities[c.id]) return { key: `prep:go:${c.id}`, el: $('prepGo'), side: 'above', text: 'Ready? Go on stage! &#10024;' };
      return null;
    }
    return null;   // the training picker: its NEW card glows instead (training.js)
  },

  update(dt) {
    this.check -= dt;
    if (this.check <= 0) {
      this.check = IS_HINT.recheck;
      const h = this.pick();
      if ((h && h.key) !== (this.cur && this.cur.key)) this.set(h);
      else if (h) this.cur.el = h.el;   // the same hint, its element redrawn (pins, cards)
    }
    if (!this.cur) return;
    if (this.cur.el && !this.cur.el.isConnected) { this.check = 0; return; }   // redrawn: pick again next frame
    this.t += dt;
    const el = $('hint');
    if (this.t >= IS_HINT.delay && !el.classList.contains('show')) el.classList.add('show');
    this.place();
  },

  set(h) {
    this.cur = h;
    this.t = 0;
    const el = $('hint');
    el.classList.remove('show');
    if (!h) return;
    el.className = h.side;
    el.querySelector('span').innerHTML = h.text;
  },

  // At its element (stage px), kept inside the stage.
  place() {
    const el = $('hint');
    const st = $('stage').getBoundingClientRect();
    const r = this.cur.el.getBoundingClientRect();
    if (!r.width) { el.classList.remove('show'); return; }
    const u = st.height / 100;
    const w = el.offsetWidth;
    const cx = r.left + r.width / 2 - st.left;
    const x = Math.max(w / 2 + u, Math.min(st.width - w / 2 - u, cx));
    const y = this.cur.side === 'below' ? r.bottom - st.top + 1.4 * u : r.top - st.top - 1.4 * u;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--ax', `${cx - x}px`);   // the arrow stays on the element when the bubble is clamped
  },

  state() { return this.cur && { key: this.cur.key, shown: $('hint').classList.contains('show') }; },
};
