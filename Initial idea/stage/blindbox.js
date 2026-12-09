// stage/blindbox.js — BlindBox: the gift after a passed show. A pastel box with a perforated strip on top: drag a
// finger along the strip to tear it open, the lid pops, light rays spin and the gift rises (clothes or dorm decor,
// with its style stars). The gift is chosen and saved before the tear (Save.openBox), so leaving early loses nothing.
// Boxes are only ever earned, never sold.

const BOX_TEAR_DONE = 0.85;     // share of the strip torn that opens the box (tuning guess)
const BOX_GIFT_ICON = 170;      // px, clothing icon size

const BlindBox = {
  el: null,
  gift: null,
  torn: 0,
  opened: false,

  // tier: 'pink' | 'silver' | 'gold'; cityId: whose gift pool; onDone(gift, where): where = 'wear' | 'place' | null.
  open(tier, cityId, onDone) {
    const b = BlindBox;
    const t = GAME_DATA.boxes[tier];
    b.gift = Save.openBox(tier, cityId);
    b.torn = 0; b.opened = false; b.onDone = onDone;
    b.lo = null; b.hi = null;
    console.log(`[box] ${tier} box: ${b.gift.kind} ${b.gift.id || b.gift.amount} (${b.gift.stars}★)`);
    const dim = UI.el('div', 'dim box-dim');
    const stage = UI.el('div', 'box-stage');
    stage.style.setProperty('--c', t.color);
    stage.appendChild(UI.el('div', 'box-rays'));
    const box = UI.el('div', 'bbox');
    b.lid = UI.el('div', 'bbox-lid', null, UI.el('span', 'bbox-bow', { text: '🎀' }));
    b.strip = UI.el('div', 'bbox-strip', null, UI.el('div', 'bbox-strip-paper'), UI.el('div', 'bbox-perf'));
    b.body = UI.el('div', 'bbox-body', null, UI.el('span', 'bbox-q', { text: '?' }));
    box.append(b.lid, b.strip, b.body);
    b.hand = UI.el('div', 'bbox-hand', { text: '👆' });
    b.label = UI.el('div', 'bbox-label', { text: t.label });
    stage.append(box, b.hand, b.label);
    dim.appendChild(stage);
    document.body.appendChild(dim);
    b.el = dim; b.boxEl = box; b.stageEl = stage;
    // Tear: the strip (and a generous band around it) follows the finger.
    const band = UI.el('div', 'bbox-band');
    box.appendChild(band);
    let down = false;
    band.addEventListener('pointerdown', ev => { ev.preventDefault(); down = true; band.setPointerCapture(ev.pointerId); b.tearAt(ev.clientX); });
    band.addEventListener('pointermove', ev => { if (down) b.tearAt(ev.clientX); });
    const up = () => { down = false; };
    band.addEventListener('pointerup', up); band.addEventListener('pointercancel', up);
    Sfx.whoosh();
    UI.say('Swipe along the top to open it!');
  },

  // Track the span of x the finger has covered over the strip; that share is torn.
  tearAt(x) {
    const b = BlindBox;
    if (b.opened) return;
    const r = b.strip.getBoundingClientRect();
    const k = Math.max(0, Math.min(1, (x - r.left) / r.width));
    b.lo = b.lo === null ? k : Math.min(b.lo, k);
    b.hi = b.hi === null ? k : Math.max(b.hi, k);
    const torn = b.hi - b.lo;
    if (torn > b.torn + 0.04) { Sfx.noise(0.05, { freq: 2500 + torn * 3000, q: 1.5, vol: 0.25 }); }
    b.torn = Math.max(b.torn, torn);
    b.strip.style.setProperty('--lo', (b.lo * 100).toFixed(1) + '%');
    b.strip.style.setProperty('--hi', (b.hi * 100).toFixed(1) + '%');
    b.hand.classList.add('hidden');
    if (b.torn >= BOX_TEAR_DONE) b.reveal();
  },

  // Test hook / skip: tear the whole strip.
  tearAll() { BlindBox.lo = 0; BlindBox.tearAt(BlindBox.strip.getBoundingClientRect().right); },

  reveal() {
    const b = BlindBox, g = b.gift;
    b.opened = true;
    b.boxEl.classList.add('open');
    b.stageEl.classList.add('open');
    Sfx.pop(); Sfx.sparkle();
    setTimeout(() => Sfx.fanfare(), 300);
    const card = UI.el('div', 'gift-card' + (g.stars >= 3 ? ' rare' : ''));
    let name = '', where = null;
    if (g.kind === 'clothes') {
      const it = Progress.item(g.id);
      card.appendChild(Rig.regionIcon(it.icon, BOX_GIFT_ICON));
      name = 'New clothes!'; where = 'wear';
    } else if (g.kind === 'decor') {
      const d = Progress.decor(g.id);
      card.appendChild(UI.el('div', 'gift-emoji', { text: d.icon }));
      name = d.label + '!'; where = 'place';
    } else {
      card.appendChild(UI.el('div', 'gift-emoji', { text: '✦' }));
      name = '+' + g.amount + ' Sparkles!';
    }
    card.appendChild(UI.el('div', 'gift-stars', { text: '★'.repeat(g.stars) }));
    b.stageEl.appendChild(card);
    b.label.textContent = name;
    UI.say(name);
    const r = b.boxEl.getBoundingClientRect();
    UI.burst(r.left + r.width / 2, r.top, { n: g.stars >= 3 ? 30 : 18, spread: 260, size: 34 });
    const btns = UI.el('div', 'gift-btns');
    if (where) btns.appendChild(UI.tap(UI.el('button', 'big-btn gift-use', { 'data-say': where === 'wear' ? 'Wear it!' : 'Place it!', 'aria-label': where, text: where === 'wear' ? '👗' : '🏠' }), () => b.close(where)));
    btns.appendChild(UI.tap(UI.el('button', 'big-btn green pulse', { 'data-say': 'Yay!', 'aria-label': 'OK', text: '✔' }), () => b.close(null)));
    setTimeout(() => b.stageEl.appendChild(btns), 900);
  },

  close(where) {
    const b = BlindBox;
    b.el.classList.add('out');
    setTimeout(() => b.el.remove(), 200);
    if (b.onDone) b.onDone(b.gift, where);
  },
};
