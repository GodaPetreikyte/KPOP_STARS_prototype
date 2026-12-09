// dorm/train/moves.js — MovesGame (Sora, main dancer): Copy the Move. Sora dances in the middle with four big limb
// pads around her (left arm, right arm, left leg, right leg). Each move is shown a beat ahead: the limb lights on a
// stick-figure cue card and a ring closes on its pad; tap the pad on the beat. Later moves use two limbs at once.
// Score = limbs hit ÷ limbs asked.

const MOVES_EVERY_BEATS = 2;        // a move every N beats (tuning guess)
const MOVES_LEAD_BEATS = 2;         // the cue shows this many beats before the move (tuning guess)
const MOVES_PERFECT = 0.12;         // s either side of the beat for Perfect
const MOVES_GOOD = 0.32;            // s either side for Good (generous for 7-year-olds)
const MOVES_DOUBLE_FROM = 0.4;      // share of the game after which some moves use two limbs
const MOVES_LIMBS = [
  { id: 'la', icon: '🫲', color: '#ff8fc7', x: 0.2,  y: 0.34, say: 'Left arm' },
  { id: 'ra', icon: '🫱', color: '#8fb8ff', x: 0.8,  y: 0.34, say: 'Right arm' },
  { id: 'll', icon: '🦵', color: '#ffd54a', x: 0.27, y: 0.76, say: 'Left leg' },
  { id: 'rl', icon: '🦵', color: '#9fe3c8', x: 0.73, y: 0.76, say: 'Right leg', flip: true },
];
// Stick figure for the cue card; limb ids match MOVES_LIMBS.
const MOVES_FIGURE = `<svg viewBox="0 0 100 120" class="mv-fig">
  <circle cx="50" cy="18" r="12" class="mv-head"/><line x1="50" y1="30" x2="50" y2="70" class="mv-body"/>
  <line x1="50" y1="40" x2="22" y2="18" class="mv-limb" data-limb="la"/><line x1="50" y1="40" x2="78" y2="18" class="mv-limb" data-limb="ra"/>
  <line x1="50" y1="70" x2="30" y2="110" class="mv-limb" data-limb="ll"/><line x1="50" y1="70" x2="70" y2="110" class="mv-limb" data-limb="rl"/></svg>`;

const MovesGame = {
  start(idol, onDone) {
    const g = MovesGame;
    g.idol = idol; g.onDone = onDone;
    g.layer = TrainKit.layer('mg-moves');
    g.ring = TrainKit.timerRing();
    g.layer.appendChild(g.ring.el);
    g.card = UI.el('div', 'mv-card', { html: MOVES_FIGURE });
    g.layer.appendChild(g.card);
    g.pads = MOVES_LIMBS.map((l, i) => {
      const pad = UI.el('button', 'mv-pad' + (l.flip ? ' flip' : ''), { 'aria-label': l.say, 'data-say': l.say },
        UI.el('div', 'mv-approach'), UI.el('span', 'mv-ico', { text: l.icon }));
      pad.style.left = (l.x * 100) + '%'; pad.style.top = (l.y * 100) + '%';
      pad.style.setProperty('--pad', l.color);
      pad.addEventListener('pointerdown', ev => { ev.preventDefault(); g.tap(i); });
      g.layer.appendChild(pad);
      return pad;
    });
    g.clock = TrainKit.beatClock();
    g.duration = GAME_DATA.economy.miniGameSec;
    g.moves = [];
    let last = -1;
    for (let b = 4; g.clock.beatTime(b) < g.duration - 1; b += MOVES_EVERY_BEATS) {
      const t = g.clock.beatTime(b);
      let a; do { a = Math.floor(Math.random() * 4); } while (a === last);
      last = a;
      const limbs = [a];
      if (t > g.duration * MOVES_DOUBLE_FROM && Math.random() < 0.35) limbs.push(a < 2 ? 1 - a : 5 - a);   // both arms or both legs
      g.moves.push({ t, limbs, hit: limbs.map(() => false), state: 'wait' });
    }
    g.asked = g.moves.reduce((s, m) => s + m.limbs.length, 0);
    g.hits = 0; g.over = false;
    idol.setIdle(GAME_DATA.anims.pose[1]);
    UI.say('Copy Sora’s moves! Tap the arm or leg on the beat!');
  },

  update(dt) {
    const g = MovesGame;
    if (g.over) return;
    g.clock.advance(dt);
    const t = g.clock.t, lead = MOVES_LEAD_BEATS * g.clock.beat;
    g.ring.update(1 - t / g.duration);
    // The next move shows on the cue card; rings close on its pads.
    const next = g.moves.find(m => m.state !== 'done' && t < m.t + MOVES_GOOD);
    const showing = next && t > next.t - lead ? next : null;
    for (const el of g.card.querySelectorAll('.mv-limb')) el.classList.toggle('on', !!showing && showing.limbs.some(i => MOVES_LIMBS[i].id === el.dataset.limb));
    g.pads.forEach((pad, i) => {
      const k = showing ? showing.limbs.indexOf(i) : -1;
      const live = k >= 0 && !showing.hit[k];
      pad.classList.toggle('cue', live);
      if (live) pad.firstChild.style.transform = `scale(${1 + 1.4 * Math.max(0, (showing.t - t) / lead)})`;
    });
    for (const m of g.moves) if (m.state === 'wait' && t > m.t + MOVES_GOOD) { m.state = 'done'; if (m.hit.some(h => !h)) g.grade('MISS', 'miss', m); }
    if (t >= g.duration) g.finish();
  },

  tap(i) {
    const g = MovesGame;
    if (g.over) return;
    const t = g.clock.t, pad = g.pads[i];
    pad.classList.remove('press'); void pad.offsetWidth; pad.classList.add('press');
    const m = g.moves.find(x => x.state === 'wait' && Math.abs(x.t - t) <= MOVES_GOOD && x.limbs.some((l, k) => l === i && !x.hit[k]));
    if (!m) { Sfx.soft(); return; }   // an early or wrong tap never hurts
    const k = m.limbs.findIndex((l, kk) => l === i && !m.hit[kk]);
    m.hit[k] = true;
    g.hits++;
    const perfect = Math.abs(m.t - t) <= MOVES_PERFECT;
    Sfx.great();
    const r = pad.getBoundingClientRect();
    UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: perfect ? 12 : 7, colors: [MOVES_LIMBS[i].color, '#fff', '#fff59d'] });
    if (m.hit.every(h => h)) {
      m.state = 'done';
      g.grade(perfect ? 'PERFECT!' : 'GOOD!', perfect ? 'perfect' : 'good', m);
      const list = GAME_DATA.anims.moves;
      g.idol.oneShot(list[m.limbs[0] % list.length], null, 0.05);
    }
  },

  grade(text, cls, m) {
    const g = MovesGame;
    const w = UI.el('div', 'mg-grade ' + cls, { text });
    w.style.left = '50%'; w.style.top = '16%';
    g.layer.appendChild(w);
    setTimeout(() => w.remove(), 700);
    if (cls === 'miss') Sfx.soft();
  },

  finish() {
    const g = MovesGame;
    g.over = true;
    const ratio = g.asked ? g.hits / g.asked : 1;
    g.layer.remove();
    g.onDone(TrainKit.starsFor(ratio), ratio);
  },

  // Test hook: tap every limb whose beat is now.
  autoTap() {
    const g = MovesGame, t = g.clock.t;
    for (const m of g.moves) if (m.state === 'wait' && Math.abs(m.t - t) <= 0.03) m.limbs.forEach((l, k) => { if (!m.hit[k]) g.tap(l); });
  },
};
