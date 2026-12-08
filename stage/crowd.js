// stage/crowd.js — Crowd: the audience of Gloom fans (people the Gloom has made grumpy) in front of the stage.
// As the fan meter rises they are won back one by one (horns pop, lightsticks light up), combo events win a few
// more at once, and the venue's colour comes back with them (--heal on <body>: 0 grey … 1 full colour).
// Used by stage.html.

const CROWD_ROW_MAX = 12;          // fans per row (tuning guess)
const CROWD_MIST_PARTS = 14;       // drifting gloom wisps over the venue

const Crowd = {
  el: null,
  members: [],       // GloomFan elements, in the order they are won (front row first, shuffled within a row)
  bonus: 0,          // extra fans won by combo events
  won: 0,
  preWon: 0,         // fans already won before the show (none in a normal show)

  // count: crowd size. opts: { won: fans already won (front rows), size: fan width px }
  build(parent, count, opts) {
    const o = { won: 0, ...(opts || {}) };
    Crowd.el = UI.el('div', 'crowd');
    parent.appendChild(Crowd.el);
    Crowd.members = [];
    Crowd.bonus = 0; Crowd.won = 0; Crowd.preWon = Math.min(count, o.won);
    const rows = Math.max(1, Math.ceil(count / CROWD_ROW_MAX));
    const perRow = Math.ceil(count / rows);
    const size = o.size || Math.min(96, Math.max(58, innerWidth / (perRow + 1.5)));
    const byRow = [];
    for (let r = rows - 1; r >= 0; r--) {            // back rows first in the DOM, so front rows draw on top
      const row = UI.el('div', 'crowd-row r' + r);
      row.style.setProperty('--row', r);
      Crowd.el.appendChild(row);
      const n = Math.min(perRow, count - r * perRow);
      const list = [];
      for (let i = 0; i < n; i++) {
        const f = GloomFan.make((r * 31 + i * 7 + 1) / 97, { size: size * (1 - r * 0.12) });
        row.appendChild(f);
        list.push(f);
      }
      byRow[r] = list;
    }
    // Win order: front row first, from the middle out.
    for (const list of byRow) {
      const mid = (list.length - 1) / 2;
      Crowd.members.push(...list.slice().sort((a, b) => Math.abs(list.indexOf(a) - mid) - Math.abs(list.indexOf(b) - mid)));
    }
    for (let i = 0; i < Crowd.preWon; i++) GloomFan.convert(Crowd.members[i]);
    Crowd.won = Crowd.preWon;
    Crowd.buildMist();
    Crowd.setHeal(Crowd.won / Math.max(1, Crowd.members.length));
  },

  // Gloom wisps drifting over the venue; they fade as the venue heals.
  buildMist() {
    const scene = document.getElementById('scene');
    if (!scene || scene.querySelector('.gloom-mist')) return;
    const mist = UI.el('div', 'gloom-mist');
    for (let i = 0; i < CROWD_MIST_PARTS; i++) {
      const w = UI.el('div', 'gm-wisp');
      w.style.left = (Math.random() * 100) + '%';
      w.style.top = (Math.random() * 70) + '%';
      w.style.animationDelay = (-Math.random() * 12) + 's';
      w.style.animationDuration = (9 + Math.random() * 8) + 's';
      mist.appendChild(w);
    }
    scene.appendChild(mist);
  },

  // Written only on change: --heal sits on <body>, so every write restyles the whole page (it was every frame).
  setHeal(k) {
    const v = Math.max(0, Math.min(1, k)).toFixed(3);
    if (document.body.style.getPropertyValue('--heal') !== v) document.body.style.setProperty('--heal', v);
  },

  // ratio: the fan meter (score against an all-Perfect run). Everyone is won at rank A.
  update(ratio) {
    const all = GAME_DATA.economy.ranks.find(r => r.id === 'A').min;
    const n = Crowd.members.length;
    const target = Math.min(n, Crowd.preWon + Math.floor((n - Crowd.preWon) * Math.min(1, ratio / all)) + Crowd.bonus);
    while (Crowd.won < target) Crowd.winNext();
    const next = Crowd.members[Crowd.won];
    if (next) {
      // In steps of 0.25, written only on change: --lit drives a filter on the fan, and rewriting it every frame
      // re-rasterised the crowd each frame, which flickered on phones.
      const part = (Math.floor(((n - Crowd.preWon) * Math.min(1, ratio / all)) % 1 * 4) / 4).toFixed(2);
      if (next.style.getPropertyValue('--lit') !== part) next.style.setProperty('--lit', part);
    }
    Crowd.setHeal(Crowd.won / Math.max(1, n));
  },

  winNext() {
    const f = Crowd.members[Crowd.won++];
    if (!f || !GloomFan.convert(f)) return;
    const r = f.getBoundingClientRect();
    UI.burst(r.left + r.width / 2, r.top + r.height * 0.2, { n: 7, spread: 60, chars: ['✦', '♥'], colors: ['#fff59d', f.style.getPropertyValue('--stick') || '#ff8fc7'] });
    Sfx.tone(700 + (Crowd.won % 6) * 90, 0.12, { type: 'triangle', vol: 0.12 });
  },

  // A hit: a won fan waves their lightstick.
  onHit() {
    if (!Crowd.won) return;
    const f = Crowd.members[Math.floor(Math.random() * Crowd.won)];
    f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop');
  },

  // A miss: a gloomy fan grumbles.
  onMiss() {
    const left = Crowd.members.slice(Crowd.won);
    if (!left.length) return;
    const f = left[Math.floor(Math.random() * left.length)];
    f.classList.remove('grr'); void f.offsetWidth; f.classList.add('grr');
  },

  // Combo event: win `extra` more fans now and make every won fan jump.
  wave(extra) {
    Crowd.bonus += extra || 0;
    Crowd.members.slice(0, Crowd.won + (extra || 0)).forEach((f, i) => setTimeout(() => {
      f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop');
    }, i * 30));
  },

  wonCount() { return Crowd.won; },
  newlyWon() { return Crowd.won - Crowd.preWon; },

  // End of show: won fans cheer in a ripple; then onDone.
  finale(passed, onDone) {
    const won = Crowd.members.slice(0, Crowd.won);
    won.forEach((f, i) => setTimeout(() => {
      const r = f.getBoundingClientRect();
      if (passed) UI.burst(r.left + r.width / 2, r.top + r.height / 3, { n: 5, spread: 60 });
    }, 80 * i));
    setTimeout(onDone, Math.min(2500, 80 * won.length + 700));
  },
};
