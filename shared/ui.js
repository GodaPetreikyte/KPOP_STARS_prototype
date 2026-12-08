// shared/ui.js — Loop (the page's one frame clock), UI (top bar, buttons, voice lines, effects, popups)
// and GloomFan (the grumpy Gloom fans in the crowd and the fans they turn back into).

const LOOP_MAX_DT = 0.05;   // s, frame delta cap (tuning guess)

const Loop = {
  fns: [],
  paused: false,
  last: 0,
  time: 0,
  add(fn) { Loop.fns.push(fn); },
  start() {
    Loop.last = performance.now();
    const tick = now => {
      const dt = Math.min(LOOP_MAX_DT, (now - Loop.last) / 1000);
      Loop.last = now;
      if (!Loop.paused) Loop.run(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  run(dt) {
    Loop.time += dt;
    for (const fn of Loop.fns) fn(dt);
    if (typeof Rig !== 'undefined' && Rig.ready) { Rig.update(dt); Rig.render(); }
  },
  pause(on) { Loop.paused = on !== false; },
  step(dt, n) { for (let i = 0; i < (n || 1); i++) Loop.run(dt || 1 / 60); },
};

const UI = {
  // Build an element: UI.el('div', 'class names', { attrs }, children...)
  el(tag, cls, attrs, ...kids) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (const k of Object.keys(attrs)) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    for (const k of kids) if (k) e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k);
    return e;
  },

  // Tap handler: fires once per press, plays the tap sound and the element's voice line.
  tap(el, fn, opts) {
    const o = { sound: true, ...(opts || {}) };
    el.addEventListener('pointerdown', ev => {
      if (ev.button > 0) return;
      ev.stopPropagation();
      if (o.sound) Sfx.tap();
      if (el.dataset.say) UI.say(el.dataset.say);
      el.classList.remove('press'); void el.offsetWidth; el.classList.add('press');
      fn(ev);
    });
    return el;
  },

  // Voice line placeholder: speech synthesis of the data-say text (no reading needed).
  say(text) {
    if (!text || !window.speechSynthesis || !Save.data || Save.data.settings.sound <= 0 || Save.data.settings.voice === false) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05; u.pitch = 1.3; u.volume = Math.min(1, Save.data.settings.sound);
      speechSynthesis.speak(u);
    } catch (e) { /* no voices: silent */ }
  },

  icon(name) { return UI.el('span', 'ico ico-' + name, { 'aria-hidden': 'true', text: UI.ICONS[name] || '' }); },
  ICONS: {
    sparkle: '✦', fan: '♥', home: '⌂', dorm: '🛏', book: '📖', play: '▶', next: '➜', back: '↩', lock: '🔒',
    star: '★', heart: '♥', shirt: '👕', hair: '💇', shoe: '👟', skirt: '👗', bag: '👜', save: '💾', music: '🎵', snack: '🍓',
    blue: '💧', pink: '🌸', gold: '👑', stars: '⭐', hearts: '💗', sparkly: '✨', cozy: '🧣', sporty: '⚽', shop: '🛍', trophy: '🏆',
  },
  slotIcon: { hair: '💇', top: '👚', bottom: '👗', shoes: '👟', accessory: '🎀' },

  // Top bar: Sparkles, fans and optional buttons. Returns { el, update }.
  topBar(opts) {
    const o = { home: false, dorm: false, book: false, ...(opts || {}) };
    const bar = UI.el('div', 'topbar');
    const sp = UI.el('div', 'pill pill-sparkle', { 'data-say': 'Sparkles' }, UI.el('span', 'pill-ico', { text: '✦' }), UI.el('b', 'pill-num', { text: '0' }));
    const fans = UI.el('div', 'pill pill-fans', { 'data-say': 'Fans' }, UI.el('span', 'pill-ico', { text: '♥' }), UI.el('b', 'pill-num', { text: '0' }));
    const left = UI.el('div', 'topbar-left');
    const right = UI.el('div', 'topbar-right');
    if (o.home) left.appendChild(UI.tap(UI.el('button', 'round-btn btn-home', { 'data-say': 'Home', 'aria-label': 'Home', text: '⌂' }), () => Nav.go(o.homeTo || 'dorm.html')));
    left.append(sp, fans);
    if (o.book) right.appendChild(UI.tap(UI.el('button', 'round-btn btn-book', { 'data-say': 'Fan book', 'aria-label': 'Fan book', text: '📖' }), o.book));
    if (o.dorm) right.appendChild(UI.tap(UI.el('button', 'round-btn btn-dorm', { 'data-say': 'Dorm', 'aria-label': 'Dorm', text: '🛏' }), () => Nav.go('dorm.html')));
    bar.append(left, right);
    const update = () => {
      sp.querySelector('.pill-num').textContent = Save.data.sparkles;
      fans.querySelector('.pill-num').textContent = Progress.totalFans();
    };
    for (const p of [sp, fans]) UI.tap(p, () => {}, { sound: false });
    update();
    return { el: bar, update, sparkleEl: sp, fansEl: fans };
  },

  // Count a pill up with a bounce.
  bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); },

  // Burst of little symbols at a screen point.
  burst(x, y, opts) {
    const o = { n: 10, chars: ['✦', '★', '♥', '✧'], colors: ['#fff59d', '#ff8fc7', '#8fe3ff', '#c9a7ff'], spread: 120, size: 26, life: 900, ...(opts || {}) };
    for (let i = 0; i < o.n; i++) {
      const p = UI.el('div', 'particle', { text: o.chars[i % o.chars.length] });
      const a = Math.random() * Math.PI * 2, d = o.spread * (0.4 + Math.random() * 0.6);
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.color = o.colors[i % o.colors.length];
      p.style.fontSize = o.size * (0.6 + Math.random() * 0.8) + 'px';
      document.body.appendChild(p);
      p.animate([
        { transform: 'translate(-50%,-50%) scale(0.3)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 30}px)) scale(0.8)`, opacity: 0 },
      ], { duration: o.life, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove();
    }
  },

  // Fly a copy of `char` from one point to an element (e.g. a Sparkle into the top bar).
  flyTo(char, from, toEl, opts) {
    const o = { cls: 'fly', delay: 0, onArrive: null, ...(opts || {}) };
    const r = toEl.getBoundingClientRect();
    const p = UI.el('div', 'particle ' + o.cls, { text: char });
    p.style.left = from.x + 'px'; p.style.top = from.y + 'px';
    document.body.appendChild(p);
    const anim = p.animate([
      { transform: 'translate(-50%,-50%) scale(1.4)', opacity: 1 },
      { transform: `translate(calc(-50% + ${r.left + r.width / 2 - from.x}px), calc(-50% + ${r.top + r.height / 2 - from.y}px)) scale(0.6)`, opacity: 0.9 },
    ], { duration: 700, delay: o.delay, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'backwards' });
    anim.onfinish = () => { p.remove(); if (o.onArrive) o.onArrive(); };
  },

  // A centred popup over a dim. Returns { el, close }.
  popup(content, opts) {
    const o = { closable: true, cls: '', onClose: null, ...(opts || {}) };
    const dim = UI.el('div', 'dim');
    const box = UI.el('div', 'popup ' + o.cls);
    box.appendChild(content);
    dim.appendChild(box);
    const close = () => { dim.classList.add('out'); setTimeout(() => dim.remove(), 200); if (o.onClose) o.onClose(); };
    if (o.closable) {
      const x = UI.tap(UI.el('button', 'round-btn popup-x', { 'aria-label': 'Close', 'data-say': 'Close', text: '✕' }), close);
      box.appendChild(x);
      dim.addEventListener('pointerdown', ev => { if (ev.target === dim) close(); });
    }
    document.body.appendChild(dim);
    return { el: box, close };
  },

  // Big centred text pop ("New move!", "Great!"). No reading needed: always paired with a sound and effect.
  shout(text, opts) {
    const o = { cls: '', life: 1200, ...(opts || {}) };
    const s = UI.el('div', 'shout ' + o.cls, { text });
    document.body.appendChild(s);
    setTimeout(() => s.remove(), o.life);
    return s;
  },

  stars(n, max) {
    const row = UI.el('div', 'stars-row');
    for (let i = 0; i < (max || 3); i++) row.appendChild(UI.el('span', 'star ' + (i < n ? 'on' : 'off'), { text: '★' }));
    return row;
  },

  // An area's fan bar: its icon, a heart bar of fans won back out of everyone at its gigs, and the count.
  // from: { won } to start the fill from (it then grows to the area's current count). Returns the element.
  areaBar(city, from) {
    const a = Progress.areaFans(city);
    const healed = Save.data.citiesDone.includes(city.id);
    const fill = UI.el('div', 'ab-fill');
    const num = UI.el('b', 'ab-num', { text: (from ? from.won : a.won) + ' / ' + a.goal });
    const el = UI.el('div', 'area-bar' + (healed ? ' healed' : ''), { 'data-say': city.name + ': ' + a.won + ' fans of ' + a.goal },
      UI.el('span', 'ab-icon', { text: city.icon }), UI.el('div', 'ab-track', null, fill, UI.el('span', 'ab-heart', { text: '♥' })), num);
    const k0 = (from ? from.won : a.won) / Math.max(1, a.goal);
    fill.style.width = (k0 * 100) + '%';
    // Grow from the old count to the new one (frame-driven: a CSS transition stalled inside popups).
    if (from && from.won !== a.won) setTimeout(() => {
      const t0 = performance.now(), dur = 1200;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        fill.style.width = ((k0 + (a.share - k0) * e) * 100) + '%';
        num.textContent = Math.round(from.won + (a.won - from.won) * e) + ' / ' + a.goal;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      UI.bump(el); Sfx.sparkle();
    }, 900);
    return el;
  },

  vibeChip(tag) { return UI.el('div', 'vibe-chip vibe-' + tag, { 'data-say': tag, title: tag }, UI.el('span', '', { text: UI.ICONS[tag] || '?' })); },

  // Parent corner: a small icon that needs a 3-second hold to open parents.html.
  parentCorner() {
    const btn = UI.el('div', 'parent-corner', { 'aria-label': 'Grown-ups' }, UI.el('div', 'pc-ring'), UI.el('span', '', { text: '⚙' }));
    let timer = null;
    const cancel = () => { clearTimeout(timer); btn.classList.remove('holding'); };
    btn.addEventListener('pointerdown', ev => {
      ev.stopPropagation();
      btn.classList.add('holding');
      timer = setTimeout(() => { cancel(); Nav.go('parents.html'); }, 3000); // 3 s hold, from the spec
    });
    for (const e of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(e, cancel);
    document.body.appendChild(btn);
    return btn;
  },

  // Show a visible error instead of a blank page.
  fatal(msg) {
    const d = UI.el('div', 'fatal', { text: 'Oops: ' + msg });
    document.body.appendChild(d);
    console.error('[fatal]', msg);
  },

  // Shared boot: load save, build the rig canvas, start the loop. Calls ready() once the rig has loaded.
  boot(page, ready, opts) {
    const o = { rig: true, music: 'menu', ...(opts || {}) };
    Save.load();
    Debug.init(page);
    document.body.classList.add('page-' + page);
    if (o.music && GAME_DATA.music[o.music]) Music.play(GAME_DATA.music[o.music].audio);
    if (!o.rig) { ready(); Loop.start(); return; }
    const cv = document.getElementById('rig');
    const timeout = setTimeout(() => UI.fatal('the characters did not load'), 15000);
    Rig.init(cv).then(() => {
      clearTimeout(timeout);
      ready();
      Loop.start();
    }).catch(e => { clearTimeout(timeout); UI.fatal(e.message); });
  },
};

// Gloom fans: people the Gloom has made grumpy (little horns, red eyes, a dark lightstick, a purple haze).
// A show wins them back: light() warms one up bit by bit, convert() pops the horns and lights the lightstick.
// Placeholder art drawn as inline SVG from GAME_DATA.fanLooks; seed picks the look so a crowd is stable.
const GloomFan = {
  make(seed, opts) {
    const o = { size: 70, ...(opts || {}) };
    const L = GAME_DATA.fanLooks;
    const n = Math.abs(Math.floor(seed * 7919)) || 0;
    // Hash n and k so each look part varies on its own (a plain n*(k+3) mod 8 gave only two hair colours).
    const pick = (list, k) => list[(Math.imul(n + k * 40503, 2654435761) >>> 8) % list.length];
    const wrap = UI.el('div', 'gfan');
    wrap.style.width = o.size + 'px'; wrap.style.height = Math.round(o.size * 1.2) + 'px';
    wrap.style.setProperty('--hair', pick(L.hair, 1));
    wrap.style.setProperty('--shirt', pick(L.shirt, 2));
    wrap.style.setProperty('--skin', pick(L.skin, 3));
    wrap.style.setProperty('--stick', GAME_DATA.girls[n % 3].color);
    wrap.style.animationDelay = (-(n % 20) / 10).toFixed(2) + 's';
    wrap.innerHTML = GloomFan.svg((Math.imul(n, 2246822519) >>> 9) % 5, n % 2);
    return wrap;
  },
  // hairStyle 0..4 (bob, buns, short, ponytail, long); side 0/1: which hand holds the lightstick.
  // Chibi proportions and glossy pastel look to sit beside the girls; flat fills and strokes only, no SVG filters or
  // gradients (phones flickered with filters on animated fans, and gradient ids would clash across many fans).
  svg(hairStyle, side) {
    const back = [
      'M24 48 Q21 18 50 18 Q79 18 76 48 L78 68 Q71 72 65 65 L35 65 Q29 72 22 68 Z',
      'M26 46 Q26 20 50 20 Q74 20 74 46 L72 58 L28 58 Z',
      'M27 44 Q27 20 50 20 Q73 20 73 44 L71 54 L29 54 Z',
      'M27 44 Q27 20 50 20 Q73 20 73 44 L71 54 L29 54 Z',
      'M23 48 Q21 17 50 17 Q79 17 77 48 L81 94 Q71 99 66 86 L34 86 Q29 99 19 94 Z',
    ][hairStyle];
    const extra = [
      '',
      '<circle class="gf-hair" cx="29" cy="22" r="10"/><circle class="gf-hair" cx="71" cy="22" r="10"/>',
      '',
      '<path class="gf-hair" d="M68 30 Q92 32 86 70 Q80 54 70 44 Z"/><circle class="gf-scrunchie" cx="71" cy="31" r="4"/>',
      '',
    ][hairStyle];
    const locks = hairStyle === 0 || hairStyle === 4
      ? '<path class="gf-hair" d="M27 40 Q23 56 28 66 Q31 55 32 45 Z"/><path class="gf-hair" d="M73 40 Q77 56 72 66 Q69 55 68 45 Z"/>' : '';
    const sx = side ? 82 : 18;
    const heart = (x, y, k) => `M${x} ${y + 8 * k} C${x - 12 * k} ${y - k}, ${x - 9 * k} ${y - 12 * k}, ${x} ${y - 6 * k} C${x + 9 * k} ${y - 12 * k}, ${x + 12 * k} ${y - k}, ${x} ${y + 8 * k} Z`;
    // A grumpy eye at (x, 50.5): the lid slants down toward the nose.
    const grumpEye = x => {
      const inR = x < 50;   // left eye: inner corner on its right
      const l = inR ? 47.4 : 49, r = inR ? 49 : 47.4;
      return `<ellipse cx="${x}" cy="50.5" rx="5.4" ry="5.8" class="gf-white"/>
        <ellipse cx="${x}" cy="51.5" rx="3.9" ry="4.4" class="gf-iris"/><ellipse cx="${x}" cy="52" rx="1.9" ry="2.3" class="gf-pupil"/>
        <circle cx="${x + 1.5}" cy="50.2" r="1.2" class="gf-white"/>
        <path d="M${x - 6} ${l} Q${x} ${inR ? 45 : 45} ${x + 6} ${r} L${x + 6} 42 L${x - 6} 42 Z" class="gf-lid"/>
        <path d="M${x - 6} ${l} Q${x} 45 ${x + 6} ${r}" class="gf-line gf-thin"/>`;
    };
    const happyEye = x => `<ellipse cx="${x}" cy="50" rx="5.2" ry="6.2" class="gf-pupil"/>
        <ellipse cx="${x}" cy="52.2" rx="4" ry="3.6" class="gf-iris-won"/>
        <circle cx="${x - 1.6}" cy="47.6" r="2.1" class="gf-white"/><circle cx="${x + 1.9}" cy="53" r="1" class="gf-white"/>`;
    return `<svg viewBox="0 0 100 120" class="gf-svg">
      <g class="gf-stick"><circle cx="${sx}" cy="40" r="16" class="gf-halo"/>
        <rect x="${sx - 2.2}" y="46" width="4.4" height="30" rx="2.2" class="gf-stick-handle"/>
        <path class="gf-stick-top" d="${heart(sx, 40, 1)}"/>
        <path class="gf-stick-shine" d="M${sx - 6} 37 Q${sx - 5} 32 ${sx - 1.5} 33.5"/></g>
      <path class="gf-hair" d="${back}"/>${extra}
      <path class="gf-body" d="M20 120 Q20 82 50 78 Q80 82 80 120 Z"/>
      <path class="gf-collar" d="M41.5 79.5 L50 88.5 L58.5 79.5"/>
      <path class="gf-badge" d="${heart(side ? 37 : 63, 98, 0.42)}"/>
      <path class="gf-sleeve" d="M${side ? 71 : 29} 89 L${sx} 77"/><circle cx="${sx}" cy="75" r="5.2" class="gf-skin"/>
      <rect x="45" y="66" width="10" height="15" rx="3" class="gf-skin"/>
      <ellipse cx="50" cy="48" rx="23.5" ry="22.5" class="gf-skin"/>
      <ellipse cx="50" cy="69" rx="9" ry="2.2" class="gf-chin"/>
      <path class="gf-hair" d="M26.5 45 Q25 21 50 20.5 Q75 21 73.5 45 Q69 34 61 33 Q57 40 50 36.5 Q43 40 39 33 Q31 34 26.5 45 Z"/>${locks}
      <path class="gf-shine" d="M34 29 Q41 23.5 51 24"/>
      <g class="gf-horns"><path d="M37.5 25 Q29 16 32 5 Q38 14 44 21 Z"/><path d="M62.5 25 Q71 16 68 5 Q62 14 56 21 Z"/>
        <path class="gf-horn-hi" d="M34.5 16 Q33.5 11 33.5 8.5"/><path class="gf-horn-hi" d="M65.5 16 Q66.5 11 66.5 8.5"/></g>
      <g class="gf-grump">
        <path d="M35.5 41.5 L45 44.5" class="gf-line"/><path d="M64.5 41.5 L55 44.5" class="gf-line"/>
        ${grumpEye(40.5)}${grumpEye(59.5)}
        <ellipse cx="34.5" cy="58" rx="4" ry="2.2" class="gf-cheek-gloom"/><ellipse cx="65.5" cy="58" rx="4" ry="2.2" class="gf-cheek-gloom"/>
        <path d="M45.5 61 Q50 57.8 54.5 61" class="gf-line"/><path d="M51.6 60.1 l1.1 2.6 l1.2 -3.1 Z" class="gf-fang"/></g>
      <g class="gf-happy">
        ${happyEye(40.5)}${happyEye(59.5)}
        <path d="M36 43.6 Q40 41.4 44.5 43.2" class="gf-line gf-thin"/><path d="M64 43.6 Q60 41.4 55.5 43.2" class="gf-line gf-thin"/>
        <ellipse cx="34.5" cy="58" rx="4.4" ry="2.6" class="gf-cheek"/><ellipse cx="65.5" cy="58" rx="4.4" ry="2.6" class="gf-cheek"/>
        <path d="M44.5 58.6 Q50 67.5 55.5 58.6 Z" class="gf-mouth"/><ellipse cx="50" cy="63.2" rx="2.6" ry="1.6" class="gf-tongue"/>
        <path d="M${side ? 22 : 78} 14 l1.6 4.4 l4.4 1.6 l-4.4 1.6 l-1.6 4.4 l-1.6 -4.4 l-4.4 -1.6 l4.4 -1.6 Z" class="gf-sparkle"/></g>
    </svg>`;
  },
  // Warm a fan up (0..1); a little hop shows it.
  light(el, amount) {
    const lit = Math.min(1, (Number(el.dataset.lit) || 0) + amount);
    el.dataset.lit = lit;
    el.style.setProperty('--lit', lit);
    el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
    return lit;
  },
  converted(el) { return el.classList.contains('won'); },
  // Won back: the horns pop off, the lightstick lights in a trio colour, and they cheer.
  convert(el) {
    if (el.classList.contains('won')) return false;
    el.classList.add('won'); el.dataset.lit = 1; el.style.setProperty('--lit', 1);
    return true;
  },
};
