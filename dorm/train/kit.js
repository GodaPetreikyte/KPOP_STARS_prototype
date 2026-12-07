// dorm/train/kit.js — TrainKit: pieces every hub training mini-game shares (layer, timer ring, beat clock, stars).
// A game is an object with start(idol, onDone(stars, ratio)), update(dt) and a test auto-play helper.

const TrainKit = {
  // Full-screen layer for one mini-game; the game removes it when it ends.
  layer(cls) {
    const el = UI.el('div', 'mg-layer ' + cls);
    document.getElementById('ui').appendChild(el);
    return el;
  },

  // A ring that empties as time runs out (no numbers to read). update(frac 0..1 left).
  timerRing() {
    const el = UI.el('div', 'timer-ring', { html:
      '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="tr-bg"/><circle cx="50" cy="50" r="42" class="tr-fg"/></svg><span>⏱</span>' });
    const fg = el.querySelector('.tr-fg');
    const C = 2 * Math.PI * 42;
    fg.style.strokeDasharray = C;
    return { el, update(frac) { fg.style.strokeDashoffset = C * (1 - Math.max(0, Math.min(1, frac))); } };
  },

  // A beat clock locked to the hub music when it plays, else to the frame clock.
  beatClock() {
    const m = GAME_DATA.music.hub, beat = 60 / m.bpm;
    let t = 0, firstBeat = 0;
    const playing = Music.el && !Music.el.paused;
    if (playing) {
      const mt = Music.time() - m.offset;
      firstBeat = beat - (((mt % beat) + beat) % beat);
    }
    return {
      beat,
      get t() { return t; },
      advance(dt) { t += dt; },
      beatTime(n) { return firstBeat + n * beat; },
    };
  },

  // Stars 1..3 from a 0..1 result (1 star always).
  starsFor(ratio) {
    const th = GAME_DATA.economy.trainStarThresholds;
    let s = 1;
    for (let i = 1; i < th.length; i++) if (ratio >= th[i]) s = i + 1;
    return GAME_DATA.economy.starsPerMiniGame[s - 1];
  },
};
