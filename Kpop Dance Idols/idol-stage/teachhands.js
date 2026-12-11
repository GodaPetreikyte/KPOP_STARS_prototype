// teachhands.js — the concert's teaching hint: a hand on each arrow of a two-handed move, swiping it
// together with the other (a swirl gets the right hand alone). The art (hint_hand.png) is a right hand
// seen from the player's side; the left hand is the same image mirrored about its fingertip, so both
// fingers point inward-up the way the player's own hands do. Animated with the Web Animations API, in
// the timing of TlHand.drag (tour-loop/ui.js): glide in, press, trace, lift, fade; then again. Each
// hand's dotted trail shows as its finger passes. TlHand (one hand) is still the tap hint.

// The finger pad in hint_hand.png (265x246 px) at the image's CSS width IS_TEACH_HAND.w (cqh).
const IS_TEACH_HAND = { w: 14, tip: [1.27, 0.69], glideIn: [6, 8], lift: [2, 3] };

const IsTeachHands = {
  key: '', anims: [],

  hide() {
    if (!this.key) return;
    this.key = '';
    for (const a of this.anims) a.cancel();
    this.anims = [];
    for (const id of ['teachHandL', 'teachHandR']) $(id).style.opacity = '0';
    $('teachTrail').innerHTML = '';
  },

  // guides: [{ side: 'L' | 'R' | 'C', pts: [[x, y]...] stage px }]; key names them (the same key keeps
  // the running hint). 'L' is the left hand; 'R' and 'C' the right.
  show(guides, key) {
    if (key === this.key) return;
    this.hide();
    this.key = key;
    const n = Math.max(...guides.map((g) => g.pts.length));
    const dur = 1400 + n * 90;
    for (const g of guides) this.hand(g.side === 'L' ? 'L' : 'R', g.pts, dur);
  },

  // One hand along pts (all hands share dur, so a pair moves as one).
  hand(side, pts, dur) {
    const el = $(side === 'L' ? 'teachHandL' : 'teachHandR');
    const u = TlUI.H / 100;
    const T = IS_TEACH_HAND;
    const flip = side === 'L' ? -1 : 1;   // the left hand's offsets mirror too
    const at = ([x, y], [dx, dy] = [0, 0]) => `${(x - T.tip[0] * u + flip * dx * u).toFixed(1)}px ${(y - T.tip[1] * u + dy * u).toFixed(1)}px`;
    const n = pts.length;
    const io = 'cubic-bezier(.45,0,.25,1)';
    const a = 0.22;   // the press, after the glide in
    const b = 0.78;   // the end of the trace
    const frames = [
      { translate: at(pts[0], T.glideIn), scale: 1, opacity: 0, offset: 0, easing: io },
      { translate: at(pts[0]), scale: 1, opacity: 1, offset: a - 0.07, easing: 'ease-out' },
      { translate: at(pts[0]), scale: 0.82, opacity: 1, offset: a },
    ];
    pts.forEach((p, i) => { if (i) frames.push({ translate: at(p), scale: 0.82, opacity: 1, offset: a + ((b - a) * i) / (n - 1) }); });
    frames.push({ translate: at(pts[n - 1]), scale: 1.06, opacity: 1, offset: b + 0.05, easing: 'ease-in' });
    frames.push({ translate: at(pts[n - 1], T.lift), scale: 1, opacity: 0, offset: b + 0.14 });
    frames.push({ translate: at(pts[n - 1], T.lift), scale: 1, opacity: 0, offset: 1 });
    this.anims.push(el.animate(frames, { duration: dur, iterations: Infinity }));
    // the dotted trail: each dot shows as the finger passes it, all fade with the lift
    const svg = $('teachTrail');
    pts.forEach(([x, y], i) => {
      const d = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      d.setAttribute('cx', x);
      d.setAttribute('cy', y);
      d.setAttribute('r', TlUI.H * 0.007);
      d.setAttribute('class', 'handDot');
      svg.appendChild(d);
      const t = a + ((b - a) * i) / (n - 1);
      this.anims.push(d.animate([
        { opacity: 0, offset: 0 }, { opacity: 0, offset: t }, { opacity: 1, offset: Math.min(b + 0.05, t + 0.02) },
        { opacity: 1, offset: b + 0.06 }, { opacity: 0, offset: b + 0.16 }, { opacity: 0, offset: 1 },
      ], { duration: dur, iterations: Infinity }));
    });
  },
};
