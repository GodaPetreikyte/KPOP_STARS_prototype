// shared/debug.js — Debug: a developer console on every page, hidden from children. Open it with the ` (backtick)
// key, or start any page with ?debug once: a small 🐞 button then stays in the corner (turn it off in the panel).
// Sections: voice and audio, save tinkering (Sparkles, fans, training levels, unlocks, area progress, reset,
// export/import), show controls on the stage (autoplay, force skills, end now), live tuning of GAME_DATA numbers
// (kept in the save under settings.tuning and applied at every page load), and page jumps.

// Tunable values: path in GAME_DATA, label. Edited as JSON, so numbers, lists and small objects all work.
const DEBUG_TUNING = [
  ['economy.timingWindowsMs', 'Timing windows (ms)'],
  ['economy.gradeMult', 'Grade points multiplier'],
  ['economy.comboBonusPer10', 'Combo bonus per 10'],
  ['economy.comboBonusCap', 'Combo bonus cap'],
  ['economy.formationBonus', 'Formation bonus'],
  ['economy.comboEvents', 'Combo events (cycle, center, formation, killing)'],
  ['economy.ranks', 'Ranks (min score ratio, pass, sparkles, box)'],
  ['economy.styleStarAt', 'Style ★ thresholds (points)'],
  ['economy.styleBonusPerStar', 'Style bonus per ★'],
  ['economy.conceptItems', 'Concept badge: matching items'],
  ['economy.levels', 'Difficulty levels (lead s, min gap s)'],
  ['economy.miniGameSec', 'Mini-game length (s)'],
  ['economy.trainStarThresholds', 'Mini-game stars thresholds'],
  ['economy.trainLevels', 'Training level thresholds (stars)'],
  ['economy.skills', 'Skills (chance, killing bonus, effects)'],
  ['boxes', 'Blind boxes (rare chance)'],
];

const Debug = {
  page: null,
  defaults: {},     // path -> value before any tuning (for reset)
  el: null,

  // Called by UI.boot right after Save.load: apply saved tuning, wire the opener.
  init(page) {
    Debug.page = page;
    const s = Save.data.settings;
    if (!s.tuning) s.tuning = {};
    for (const [path] of DEBUG_TUNING) Debug.defaults[path] = JSON.parse(JSON.stringify(Debug.get(path)));
    for (const path of Object.keys(s.tuning)) Debug.set(path, s.tuning[path]);
    if (Nav.param('debug') !== null) { s.debug = true; Save.write(); }
    window.addEventListener('keydown', ev => { if (ev.key === '`' || ev.key === '~') Debug.toggle(); });
    if (s.debug) Debug.bug();
    if (Object.keys(s.tuning).length) console.log(`[debug] tuning applied: ${Object.keys(s.tuning).join(', ')}`);
  },

  get(path) { return path.split('.').reduce((o, k) => o && o[k], GAME_DATA); },
  set(path, value) {
    const keys = path.split('.'), last = keys.pop();
    const obj = keys.reduce((o, k) => o[k], GAME_DATA);
    obj[last] = value;
  },

  // The small 🐞 corner button (debug mode on).
  bug() {
    if (document.querySelector('.dbg-bug')) return;
    const b = UI.el('button', 'dbg-bug', { 'aria-label': 'Debug', text: '🐞' });
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); Debug.toggle(); });
    document.body.appendChild(b);
  },

  toggle() { if (Debug.el) Debug.close(); else Debug.open(); },
  close() { if (Debug.el) Debug.el.remove(); Debug.el = null; },

  open() {
    const p = UI.el('div', 'dbg');
    p.addEventListener('pointerdown', ev => ev.stopPropagation());
    p.appendChild(UI.el('div', 'dbg-head', null, UI.el('b', '', { text: '🐞 Debug · ' + Debug.page }),
      Debug.btn('✕', Debug.close)));
    p.append(Debug.audio(), Debug.saveSection());
    if (Debug.page === 'stage') p.appendChild(Debug.showSection());
    p.append(Debug.tuning(), Debug.pages());
    document.body.appendChild(p);
    Debug.el = p;
  },

  // Rebuild the panel (after a change that alters what it shows).
  refresh() { if (Debug.el) { const top = Debug.el.scrollTop; Debug.close(); Debug.open(); Debug.el.scrollTop = top; } },

  // ---- little widgets ----
  btn(text, fn, cls) { const b = UI.el('button', 'dbg-btn ' + (cls || ''), { text }); b.addEventListener('click', fn); return b; },
  section(title) { const s = UI.el('div', 'dbg-sec'); s.appendChild(UI.el('div', 'dbg-title', { text: title })); return s; },
  row(label, ...kids) { return UI.el('div', 'dbg-row', null, UI.el('span', 'dbg-label', { text: label }), ...kids); },
  check(on, fn) { const c = UI.el('input', '', { type: 'checkbox' }); c.checked = !!on; c.addEventListener('change', () => fn(c.checked)); return c; },
  number(v, fn, step) {
    const i = UI.el('input', 'dbg-num', { type: 'number', step: step || 1 }); i.value = v;
    i.addEventListener('change', () => fn(Number(i.value))); return i;
  },
  range(v, fn) {
    const i = UI.el('input', '', { type: 'range', min: 0, max: 1, step: 0.05 }); i.value = v;
    i.addEventListener('input', () => fn(Number(i.value))); return i;
  },

  // ---- sections ----
  audio() {
    const s = Debug.section('Voice & audio'), st = Save.data.settings;
    s.appendChild(Debug.row('Voice-over', Debug.check(st.voice !== false, on => { Save.setSetting('voice', on); if (!on && window.speechSynthesis) speechSynthesis.cancel(); })));
    s.appendChild(Debug.row('Music', Debug.range(st.music, v => { Save.setSetting('music', v); if (Music.el) Music.el.volume = v; })));
    s.appendChild(Debug.row('Sound', Debug.range(st.sound, v => { Save.setSetting('sound', v); Sfx.setVolume(v); })));
    s.appendChild(Debug.row('🐞 corner button', Debug.check(st.debug, on => { Save.setSetting('debug', on); if (on) Debug.bug(); else document.querySelector('.dbg-bug')?.remove(); })));
    return s;
  },

  saveSection() {
    const s = Debug.section('Save'), d = Save.data;
    const after = () => { Save.write(); Debug.refresh(); };
    s.appendChild(Debug.row('Sparkles', Debug.number(d.sparkles, v => { d.sparkles = Math.max(0, v); after(); })));
    s.appendChild(Debug.row('Fans won', Debug.number(d.fansWon, v => { d.fansWon = Math.max(0, v); after(); })));
    for (const g of GAME_DATA.girls) {
      const sel = UI.el('select', 'dbg-num');
      for (let l = 0; l <= 5; l++) sel.appendChild(UI.el('option', '', { value: l, text: 'Lv ' + l }));
      sel.value = Progress.trainLevel(g.id);
      sel.addEventListener('change', () => { const l = Number(sel.value), th = GAME_DATA.economy.trainLevels; d.girls[g.id].stars = l ? th[l - 1] : 0; after(); });
      s.appendChild(Debug.row(g.name + ' ' + g.skill.icon + ' (' + d.girls[g.id].stars + '★)', sel));
    }
    // Areas: pick, pass all gigs (with full fans), heal, reset.
    const city = Progress.city(d.city) || GAME_DATA.cities[0];
    const pick = UI.el('select', 'dbg-num');
    for (const c of GAME_DATA.cities) pick.appendChild(UI.el('option', '', { value: c.id, text: c.icon + ' ' + c.name }));
    pick.value = city.id;
    pick.addEventListener('change', () => { d.city = pick.value; after(); });
    const a = Progress.areaFans(city);
    s.appendChild(Debug.row('Area (' + a.won + '/' + a.goal + ' fans)', pick));
    s.appendChild(UI.el('div', 'dbg-btns', null,
      Debug.btn('Pass all gigs', () => { for (const g of city.gigs) { if (!d.gigsDone.includes(g.id)) d.gigsDone.push(g.id); d.gigFans[g.id] = g.crowd; d.bestRanks[g.id] = d.bestRanks[g.id] || 'A'; } after(); }),
      Debug.btn('Heal area', () => { for (const g of city.gigs) { if (!d.gigsDone.includes(g.id)) d.gigsDone.push(g.id); d.gigFans[g.id] = g.crowd; } Save.finishCity(city.id); after(); }),
      Debug.btn('Reset area', () => { for (const g of city.gigs) { d.gigsDone = d.gigsDone.filter(x => x !== g.id); delete d.gigFans[g.id]; delete d.bestRanks[g.id]; } d.citiesDone = d.citiesDone.filter(x => x !== city.id); d.trophies = d.trophies.filter(x => x !== city.id); after(); }),
      Debug.btn('Own all areas', () => { if (!d.ownedPacks.includes('full_tour')) d.ownedPacks.push('full_tour'); after(); })));
    s.appendChild(UI.el('div', 'dbg-btns', null,
      Debug.btn('All clothes', () => { d.ownedClothes = GAME_DATA.clothes.map(c => c.id); after(); }),
      Debug.btn('All decor', () => { d.decor.owned = GAME_DATA.decor.map(x => x.id); after(); }),
      Debug.btn('Open a box', () => { const g = Save.openBox('pink', city.id); console.log('[debug] box', g); UI.shout(g.kind === 'sparkles' ? '✦' : (g.kind === 'decor' ? Progress.decor(g.id).icon : '👗'), { life: 900 }); after(); })));
    // Export / import the save as JSON.
    const ta = UI.el('textarea', 'dbg-json');
    s.appendChild(UI.el('div', 'dbg-btns', null,
      Debug.btn('Export save', () => { ta.value = JSON.stringify(d); ta.select(); }),
      Debug.btn('Import save', () => { try { Save.data = saveDeepMerge(saveDefaults(), JSON.parse(ta.value)); Save.write(); location.reload(); } catch (e) { ta.value = 'Bad JSON: ' + e.message; } }),
      Debug.btn('Reload page', () => { Save.write(); location.reload(); })));
    s.appendChild(ta);
    // Reset: tap twice.
    let armed = false;
    const reset = Debug.btn('Reset whole game', () => {
      if (!armed) { armed = true; reset.textContent = 'Tap again to reset everything'; reset.classList.add('armed'); return; }
      const keep = { tuning: Save.data.settings.tuning, debug: Save.data.settings.debug };
      Save.reset(); Object.assign(Save.data.settings, keep); Save.write();
      location.href = 'dorm.html';
    }, 'danger');
    s.appendChild(reset);
    return s;
  },

  // Stage only: drive the show.
  showSection() {
    const s = Debug.section('Show');
    const e = () => StagePage.engine;
    s.appendChild(UI.el('div', 'dbg-btns', null,
      ...[0.4, 0.7, 0.9, 1].map(r => Debug.btn('Autoplay ' + Math.round(r * 100) + '%', () => { StagePage.autoplay(r); Debug.close(); })),
      Debug.btn('End show now', () => { if (e() && e().running) e().finish(); Debug.close(); })));
    s.appendChild(Debug.row('Force all skills', Debug.check(Skills.forceAll, on => { Skills.forceAll = on; })));
    s.appendChild(UI.el('div', 'dbg-btns', null,
      Debug.btn('Combo event: center', () => Show.centerMoment(15)),
      Debug.btn('Formation', () => Show.formation(30)),
      Debug.btn('Killing Part', () => Show.killingPart(50))));
    return s;
  },

  tuning() {
    const s = Debug.section('Tuning (saved; most apply on the next page)'), t = Save.data.settings.tuning;
    for (const [path, label] of DEBUG_TUNING) {
      const ta = UI.el('textarea', 'dbg-tune' + (path in t ? ' changed' : ''));
      ta.value = JSON.stringify(Debug.get(path));
      ta.rows = Math.min(6, Math.ceil(ta.value.length / 46));
      ta.addEventListener('change', () => {
        try {
          const v = JSON.parse(ta.value);
          Debug.set(path, v); t[path] = v; Save.write();
          ta.classList.add('changed'); ta.classList.remove('bad');
          console.log(`[debug] tuning ${path} = ${ta.value}`);
        } catch (e) { ta.classList.add('bad'); }
      });
      const reset = Debug.btn('↺', () => { Debug.set(path, JSON.parse(JSON.stringify(Debug.defaults[path]))); delete t[path]; Save.write(); Debug.refresh(); }, 'small');
      s.appendChild(UI.el('div', 'dbg-tune-row', null, UI.el('div', 'dbg-tune-label', null, UI.el('span', '', { text: label }), reset), ta));
    }
    s.appendChild(Debug.btn('Reset all tuning', () => { for (const p of Object.keys(t)) Debug.set(p, JSON.parse(JSON.stringify(Debug.defaults[p]))); Save.data.settings.tuning = {}; Save.write(); Debug.refresh(); }));
    return s;
  },

  pages() {
    const s = Debug.section('Go to');
    const city = Progress.city(Save.data.city) || GAME_DATA.cities[0];
    const gig = Progress.nextGig(city) || city.gigs[0];
    s.appendChild(UI.el('div', 'dbg-btns', null,
      Debug.btn('Dorm', () => Nav.go('dorm.html')),
      Debug.btn('Map', () => Nav.go('map.html')),
      Debug.btn('Wardrobe ' + gig.id, () => Nav.go('wardrobe.html', { gig: gig.id })),
      Debug.btn('Show ' + gig.id, () => Nav.go('stage.html', { gig: gig.id })),
      Debug.btn('Parents', () => Nav.go('parents.html'))));
    return s;
  },
};
