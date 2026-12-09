// parents/gate.js — ParentGate: "Type the number seventy-three" on a keypad. A wrong answer goes back to the map.

const GATE_ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const GATE_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const ParentGate = {
  open(onPass) {
    const n = 21 + Math.floor(Math.random() * 78);   // 21..98, skips teens (tuning guess)
    if (n % 10 === 0) return ParentGate.open(onPass);
    const words = GATE_TENS[Math.floor(n / 10)] + '-' + GATE_ONES[n % 10];
    const box = UI.el('div', 'gate');
    box.appendChild(UI.el('h1', '', { text: 'Grown-ups only' }));
    box.appendChild(UI.el('p', 'gate-q', { text: 'Type the number ' + words + '.' }));
    const shown = UI.el('div', 'gate-input', { text: '' });
    box.appendChild(shown);
    const pad = UI.el('div', 'gate-pad');
    let typed = '';
    const key = (label, fn) => { const b = UI.el('button', 'gate-key', { text: label }); UI.tap(b, fn); pad.appendChild(b); };
    for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9]) key(String(d), () => { if (typed.length < 2) typed += d; shown.textContent = typed; });
    key('⌫', () => { typed = typed.slice(0, -1); shown.textContent = typed; });
    key('0', () => { if (typed.length < 2) typed += '0'; shown.textContent = typed; });
    key('OK', () => {
      if (Number(typed) === n) { box.remove(); onPass(); }
      else Nav.go('dorm.html');
    });
    box.appendChild(pad);
    const back = UI.tap(UI.el('button', 'gate-back', { text: '← Back to the game' }), () => Nav.go('dorm.html'));
    box.appendChild(back);
    document.getElementById('ui').appendChild(box);
    ParentGate.answer = n;
  },
};
