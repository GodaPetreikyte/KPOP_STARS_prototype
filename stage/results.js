// stage/results.js — GigResults: the rank screen (rank letter, score, grade counts, best combo, Style ★), a passed
// show's rewards (fans won and the area's fan bar filling, a newly unlocked song, Sparkles by rank, photocard, then
// the blind box) and "So close!" for a D (retry or restyle; nothing is lost). Passing the area's last gig heals the
// area: trophy, healing Sparkles, a Gold box and the next area.

const RESULT_CARD = { w: 150, h: 200 };

const GigResults = {
  // Apply a finished show and return what happened. e: the RhythmEngine; card: the photocard pick;
  // fans: fans won in this show; style: Progress.style() result.
  apply(gig, city, e, card, fans, style) {
    const rank = e.rank();
    const r = { rank, passed: rank.pass, score: e.score, counts: e.counts, bestCombo: e.bestCombo, style, card, fans: 0, sparkles: 0, box: null,
      newBest: false, city, areaFrom: null, newSong: null, healed: false, next: null };
    if (!rank.pass) return r;
    r.areaFrom = Progress.areaFans(city);
    const knew = Progress.learnedSongs().includes(gig.song);
    r.newBest = Save.setBestRank(gig.id, rank.id);
    r.sparkles = rank.sparkles;
    r.fans = fans;
    r.box = rank.box;
    Save.setGigFans(gig.id, fans);
    Save.addFansWon(fans);
    Save.addPhotocard({ gig: gig.id, girl: card.girl, at: Date.now(), look: card.look, anim: card.anim, t: card.t });
    Save.markGigDone(gig.id);
    if (!knew) r.newSong = Progress.song(gig.song);
    // The area's last gig: the area is healed.
    if (Progress.cityGigsDone(city) && !Save.data.citiesDone.includes(city.id)) {
      r.healed = true;
      r.box = 'gold';
      r.sparkles += city.heal.sparkles;
      Save.addSparkles(city.heal.sparkles);
      Save.finishCity(city.id);
      const next = GAME_DATA.cities[GAME_DATA.cities.indexOf(city) + 1];
      if (next && Progress.cityOwned(next)) { Save.setCity(next.id); r.next = next; }
    }
    Save.addSparkles(rank.sparkles);
    return r;
  },

  // The rank letter, score and grade counts.
  rankBlock(r) {
    const head = UI.el('div', 'res-head');
    const letter = UI.el('div', 'rank-letter rank-' + r.rank.id, { 'data-say': 'Rank ' + r.rank.id, text: r.rank.id });
    const info = UI.el('div', 'res-info');
    const score = UI.el('div', 'res-score', { text: '0' });
    info.appendChild(score);
    if (r.newBest) info.appendChild(UI.el('div', 'res-best', { text: '★ NEW BEST ★' }));
    const counts = UI.el('div', 'res-counts');
    for (const [k, label] of [['perfect', 'PERFECT'], ['great', 'GREAT'], ['good', 'GOOD'], ['miss', 'MISS']])
      counts.appendChild(UI.el('div', 'rc rc-' + k, null, UI.el('span', '', { text: label }), UI.el('b', '', { text: String(r.counts[k]) })));
    counts.appendChild(UI.el('div', 'rc rc-combo', null, UI.el('span', '', { text: 'COMBO' }), UI.el('b', '', { text: String(r.bestCombo) })));
    if (r.style) counts.appendChild(UI.el('div', 'rc rc-style', null, UI.el('span', '', { text: 'STYLE' }), UI.el('b', '', { text: '★' + r.style.stars })));
    if (Skills.fired) counts.appendChild(UI.el('div', 'rc rc-skill', null, UI.el('span', '', { text: 'SKILLS' }), UI.el('b', '', { text: '×' + Skills.fired })));
    info.appendChild(counts);
    head.append(letter, info);
    // The score counts up, then the letter stamps down.
    const t0 = performance.now(), dur = 1100;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur);
      score.textContent = Math.round(r.score * (1 - Math.pow(1 - k, 3))).toLocaleString('en');
      if (k < 1) requestAnimationFrame(tick);
      else { letter.classList.add('stamp'); if (r.rank.pass) Sfx.fanfare(); else Sfx.soft(); UI.say('Rank ' + r.rank.id + '!'); }
    };
    requestAnimationFrame(tick);
    return head;
  },

  // A passed show: rank, fans won, Sparkles, photocard, and the blind box button.
  // onBox(tier): open the box (the page decides what comes after).
  show(r, bar, onBox) {
    const box = UI.el('div', 'results');
    box.appendChild(GigResults.rankBlock(r));
    const row = UI.el('div', 'res-row');
    const fan = GloomFan.make(0.37, { size: 54 }); GloomFan.convert(fan);
    const fansBox = UI.el('div', 'res-fans', { 'data-say': r.fans + ' fans won back!' }, fan, UI.el('b', '', { text: '+' + r.fans }));
    const sp = UI.el('div', 'res-sparkles', { 'data-say': 'Sparkles!' }, UI.el('span', 'res-sp-ico', { text: '✦' }), UI.el('b', '', { text: '+' + r.sparkles }));
    const g = Progress.girl(r.card.girl);
    const card = UI.el('div', 'res-card', { 'data-say': 'Photo card of ' + g.name });
    card.style.setProperty('--girl', g.color);
    card.appendChild(Rig.portrait(r.card.girl, r.card.look, r.card.anim, r.card.t, RESULT_CARD.w, RESULT_CARD.h));
    row.append(fansBox, sp, card);
    box.appendChild(row);
    // The area's fan bar fills; a new song for the hub jukebox; an area healed.
    box.appendChild(UI.areaBar(r.city, r.areaFrom));
    const extras = UI.el('div', 'res-row');
    if (r.newSong) extras.appendChild(UI.el('div', 'res-song', { 'data-say': 'New song: ' + r.newSong.title }, UI.el('span', 'res-song-disc', { text: '♪' }), UI.el('b', '', { text: r.newSong.title }), UI.el('span', 'res-new', { text: 'NEW' })));
    if (r.healed) extras.appendChild(UI.el('div', 'res-healed', { 'data-say': r.city.name + ' is shining again!' }, UI.el('span', '', { text: '🏆' }), UI.el('b', '', { text: r.city.icon + ' ✨' }), r.next ? UI.el('span', 'res-next', { text: '➜ ' + r.next.icon }) : null));
    if (extras.children.length) box.appendChild(extras);
    const tier = GAME_DATA.boxes[r.box];
    const open = UI.el('button', 'big-btn box-btn pulse', { 'data-say': 'Open your ' + tier.label + '!', 'aria-label': 'Open box', text: '🎁' });
    open.style.setProperty('--c', tier.color);
    let pop = null;
    UI.tap(open, () => { pop.close(); onBox(r.box); });
    box.appendChild(open);
    pop = UI.popup(box, { closable: false, cls: 'popup-results' });
    const r0 = sp.getBoundingClientRect();
    for (let i = 0; i < 6; i++) UI.flyTo('✦', { x: r0.left + 30, y: r0.top + 20 }, bar.sparkleEl, { delay: 500 + i * 90, onArrive: () => { bar.update(); UI.bump(bar.sparkleEl); Sfx.coin(); } });
    const f0 = fansBox.getBoundingClientRect();
    for (let i = 0; i < 4; i++) UI.flyTo('♥', { x: f0.left + 40, y: f0.top + 20 }, bar.fansEl, { delay: 900 + i * 90, cls: 'fly fly-heart', onArrive: () => { bar.update(); UI.bump(bar.fansEl); } });
    UI.say(r.healed ? r.city.name + ' is shining again! A golden box!' : (r.newSong ? 'New song: ' + r.newSong.title + '! Open your box!' : 'The fans love you! Open your box!'));
  },

  // Rank D: the show did not pass. opts: { onRetry, onRestyle?, onHome }
  soClose(r, opts) {
    const box = UI.el('div', 'results fail-box');
    box.appendChild(GigResults.rankBlock(r));
    const g = GloomFan.make(0.61, { size: 80 });
    box.appendChild(UI.el('div', 'fail-title', null, g, UI.el('span', '', { text: 'So close!' })));
    box.appendChild(UI.el('div', 'fail-hint', { text: '♥ → C' }));
    const row = UI.el('div', 'fail-btns');
    row.appendChild(UI.tap(UI.el('button', 'big-btn green pulse', { 'data-say': 'Try again!', 'aria-label': 'Try again', text: '↻' }), opts.onRetry));
    if (opts.onRestyle) row.appendChild(UI.tap(UI.el('button', 'big-btn fail-tip', { 'data-say': 'Dress for the theme for more points!', 'aria-label': 'Wardrobe', text: '👗' }), opts.onRestyle));
    row.appendChild(UI.tap(UI.el('button', 'round-btn big-round', { 'data-say': 'Home', 'aria-label': 'Home', text: '⌂' }), opts.onHome));
    box.appendChild(row);
    UI.popup(box, { closable: false, cls: 'popup-results' });
    setTimeout(() => UI.say('So close! The fans need a C. Try again, or dress for the theme!'), 1400);
  },
};
