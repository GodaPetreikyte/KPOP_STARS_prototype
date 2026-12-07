// stage/fx.js — StageFx: power-move effects and the stage light show, drawn as DOM over the rig canvas.

const StageFx = {
  // A big effect at a screen point for a power move fx kind.
  power(kind, x, y, color) {
    const sets = {
      notes:  { chars: ['♪', '♫', '♬'], colors: ['#fff', color, '#fff59d'] },
      rings:  { chars: ['◯'], colors: [color, '#fff', '#8fe3ff'] },
      stars:  { chars: ['★', '✦', '✧'], colors: ['#ffe35a', '#fff', color] },
      swirl:  { chars: ['✺', '✦', '❋'], colors: [color, '#fff', '#8fb8ff'] },
      hearts: { chars: ['♥', '❤', '♡'], colors: ['#ff5fb8', '#fff', color] },
      comets: { chars: ['☄', '✦', '★'], colors: ['#fff59d', color, '#fff'] },
    };
    const s = sets[kind] || sets.stars;
    UI.burst(x, y, { n: 22, spread: 260, size: 44, chars: s.chars, colors: s.colors, life: 1400 });
    const ring = UI.el('div', 'fx-ring');
    ring.style.left = x + 'px'; ring.style.top = y + 'px';
    ring.style.setProperty('--c', color);
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 900);
    StageFx.flash(color);
  },

  flash(color) {
    const f = UI.el('div', 'fx-flash');
    f.style.setProperty('--c', color || '#fff');
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 500);
  },

  // Hit feedback: a word that floats up from the ring (always with a sound; no reading needed).
  grade(text, x, y, cls) {
    const w = UI.el('div', 'fx-grade ' + (cls || ''), { text });
    w.style.left = x + 'px'; w.style.top = y + 'px';
    document.body.appendChild(w);
    setTimeout(() => w.remove(), 700);
  },
};
