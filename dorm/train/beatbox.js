// dorm/train/beatbox.js — BeatboxGame (Luna, main rapper): three big beatbox pads light up on the beat; tap the lit
// pad to make its sound (boom, tss, ka) while Luna raps. Reuses the old dance-pad game.

const BEATBOX_EVERY_BEATS = 2;     // a pad lights every N beats (tuning guess)
const BEATBOX_LIT_BEATS = 1.6;     // how long a pad stays lit, in beats (tuning guess; wide for 7-year-olds)
const BEATBOX_PADS = [
  { icon: '🥁', color: '#ff7cc8', drum: 0, say: 'Boom' },
  { icon: '✨', color: '#7cc8ff', drum: 2, say: 'Tss' },
  { icon: '👄', color: '#ffd54a', drum: 1, say: 'Ka' },
];

const BeatboxGame = {
  start(idol, onDone) {
    const g = BeatboxGame;
    g.idol = idol; g.onDone = onDone;
    g.layer = TrainKit.layer('mg-beatbox');
    g.ring = TrainKit.timerRing();
    g.layer.appendChild(g.ring.el);
    g.padsEl = UI.el('div', 'dance-pads');
    g.pads = BEATBOX_PADS.map((p, i) => {
      const pad = UI.el('button', 'dance-pad', { 'aria-label': p.say }, UI.el('span', '', { text: p.icon }));
      pad.style.setProperty('--pad', p.color);
      pad.addEventListener('pointerdown', ev => { ev.preventDefault(); g.tap(i, pad); });
      g.padsEl.appendChild(pad);
      return pad;
    });
    g.layer.appendChild(g.padsEl);
    g.clock = TrainKit.beatClock();
    g.duration = GAME_DATA.economy.miniGameSec;
    g.prompts = [];
    let n = 0, last = -1;
    for (let b = 2; g.clock.beatTime(b) < g.duration - 1; b += BEATBOX_EVERY_BEATS) {
      let pad; do { pad = Math.floor(Math.random() * 3); } while (pad === last && Math.random() < 0.7);
      last = pad;
      g.prompts.push({ t: g.clock.beatTime(b), pad, state: 'wait', n: n++ });
    }
    g.hits = 0;
    g.over = false;
    idol.setIdle(GAME_DATA.anims.rap);
    UI.say('Beatbox with Luna! Tap the shiny pad!');
  },

  update(dt) {
    const g = BeatboxGame;
    if (g.over) return;
    g.clock.advance(dt);
    const t = g.clock.t, beat = g.clock.beat;
    g.ring.update(1 - t / g.duration);
    for (const p of g.prompts) {
      if (p.state === 'wait' && t >= p.t - 0.05) { p.state = 'lit'; g.light(p.pad, true); }
      else if (p.state === 'lit' && t > p.t + BEATBOX_LIT_BEATS * beat) { p.state = 'gone'; g.light(p.pad, false); }
    }
    if (t >= g.duration) g.finish();
  },

  light(i, on) { BeatboxGame.pads[i].classList.toggle('lit', on); },

  tap(i, pad) {
    const g = BeatboxGame;
    if (g.over) return;
    const p = g.prompts.find(x => x.state === 'lit' && x.pad === i);
    pad.classList.remove('press'); void pad.offsetWidth; pad.classList.add('press');
    Sfx.drum(BEATBOX_PADS[i].drum);
    if (!p) return;   // tapping a dark pad never hurts; it still makes its sound
    p.state = 'hit';
    g.hits++;
    g.light(i, false);
    const r = pad.getBoundingClientRect();
    UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 8, chars: ['♪', '✦', BEATBOX_PADS[i].icon] });
    if (g.hits % 5 === 0 && !g.idol.busy()) g.idol.oneShot(GAME_DATA.anims.cheer[1]);
  },

  finish() {
    const g = BeatboxGame;
    g.over = true;
    const ratio = g.prompts.length ? g.hits / g.prompts.length : 1;
    g.layer.remove();
    g.onDone(TrainKit.starsFor(ratio), ratio);
  },

  // Test hook: hit every lit pad.
  autoTap() {
    const g = BeatboxGame;
    for (const p of g.prompts) if (p.state === 'lit') g.tap(p.pad, g.pads[p.pad]);
  },
};
