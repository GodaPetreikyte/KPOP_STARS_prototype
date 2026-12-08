// stage/main.js — boots stage.html?gig=: the show card (comeback, theme, Style ★, difficulty) and start button,
// the show, then the rank. A pass (C or better) gives fans, Sparkles, a photocard and a blind box, then home;
// a D gives "So close!" with retry or restyle. The song always plays to the end.

const StagePage = {
  gig: null,
  city: null,
  engine: null,
  style: null,
  state: 'ready',   // ready | countdown | show | finale | results

  build() {
    const id = Nav.param('gig') || 'harbor_1';
    const info = Progress.gig(id) || Progress.gig('harbor_1');
    StagePage.gig = info.gig; StagePage.city = info.city;
    document.querySelector('.screen-icon').textContent = StagePage.gig.icon;
    document.body.style.setProperty('--concept', StagePage.gig.color);
    const ui = document.getElementById('ui');
    Show.build(ui);
    StagePage.level = Progress.gigLevel(StagePage.gig);
    StagePage.style = Progress.style(StagePage.gig.vibe);
    StagePage.engine = new RhythmEngine({
      songId: StagePage.gig.song, layer: Show.trackLayer, level: StagePage.level, style: StagePage.style.mult,
      onHit: Show.onHit, onEnd: StagePage.end,
    });
    Show.attach(StagePage.engine);
    Show.setStyle(StagePage.style);
    Crowd.build(document.getElementById('front'), StagePage.gig.crowd);
    StagePage.bar = UI.topBar({ home: true });   // ⌂ leaves the show for the dorm at any time
    ui.appendChild(StagePage.bar.el);
    Show.drawPortraits();
    for (const idol of Object.values(Show.idols)) idol.setIdle(GAME_DATA.anims.pose[0]);
    const auto = Nav.param('autoplay');
    if (auto !== null) { StagePage.autoplay(Number(auto) || 0.8); return; }
    StagePage.startButton();
  },

  startButton() {
    const g = StagePage.gig;
    const b = UI.el('button', 'big-btn start-btn pulse', { 'data-say': 'Tap to start the show!', 'aria-label': 'Start', text: '▶' });
    const card = Show.showCard(g.concept, g.vibe, StagePage.style, StagePage.level, g.color);
    UI.tap(b, () => { b.remove(); card.remove(); StagePage.countdown(); });
    document.getElementById('ui').append(card, b);
    UI.say(g.concept + '! Tap to start the show!');
  },

  countdown() {
    StagePage.state = 'countdown';
    const words = ['3', '2', '1', '♪'];
    words.forEach((w, i) => setTimeout(() => {
      UI.shout(w, { life: 700, cls: 'shout-count' });
      Sfx.tone(i < 3 ? 660 : 990, 0.15, { type: 'triangle', vol: 0.25 });
      if (i === words.length - 1) StagePage.go();
    }, i * 600));   // countdown pace, a tuning guess
  },

  go() {
    StagePage.state = 'show';
    StagePage.engine.start();
    console.log(`[stage] show start: ${StagePage.engine.notes.length} notes, song ${StagePage.gig.song}, level ${StagePage.level}, style ★${StagePage.style.stars} (${StagePage.style.points} pts)`);
  },

  update(dt) {
    if (StagePage.state === 'show') { StagePage.engine.update(dt); Show.update(dt); }
  },

  end() {
    StagePage.state = 'finale';
    const e = StagePage.engine, gig = StagePage.gig;
    Music.fadeOut(1500);
    Show.hud();
    const passed = e.passed();
    Show.endScene(passed);
    if (passed) { UI.shout('WOW!', { life: 1600 }); Sfx.fanfare(); }
    const card = Show.photocard();
    const r = GigResults.apply(gig, StagePage.city, e, card, Crowd.newlyWon(), StagePage.style);
    console.log(`[stage] end: rank ${r.rank.id} (${e.scoreRatio().toFixed(2)}), score ${e.score}, hits ${e.hits}/${e.notes.length}, fans ${Crowd.newlyWon()}/${Crowd.members.length}, style ★${StagePage.style.stars}, ${r.passed ? 'passed, ' + r.box + ' box' : 'not passed'}`);
    Crowd.finale(passed, () => {
      StagePage.state = 'results';
      if (!passed) {
        GigResults.soClose(r, {
          onRetry: () => Nav.go('stage.html', { gig: gig.id }),
          onRestyle: () => Nav.go('wardrobe.html', { gig: gig.id }),
          onHome: () => Nav.go('dorm.html'),
        });
        return;
      }
      GigResults.show(r, StagePage.bar, tier => BlindBox.open(tier, StagePage.city.id, (gift, where) => {
        if (where === 'wear') Nav.go('wardrobe.html', { from: 'dorm' });
        else if (where === 'place') Nav.go('dorm.html', { decorate: gift.id });
        else Nav.go('dorm.html', { from: r.healed ? 'healed' : 'show', gig: gig.id, song: r.newSong ? r.newSong.id : null });
      }));
    });
  },

  autoplay(ratio) {
    const e = StagePage.engine;
    e.autoRatio = ratio;
    if (StagePage.state === 'ready') { document.querySelector('.start-btn')?.remove(); document.querySelector('.prep-card')?.remove(); StagePage.go(); }
  },
};

UI.boot('stage', () => {
  StagePage.build();
  Loop.add(StagePage.update);
  console.log(`[stage] ready: gig ${StagePage.gig.id}, ${StagePage.engine.notes.length} notes`);
}, { music: null });

// Test hook (declared after everything it touches).
window.__game = {
  save: () => Save.data,
  reset: () => { Save.reset(); Save.write(); },
  pause: on => Loop.pause(on),
  step: (dt, n) => Loop.step(dt, n),
  autoplay: ratio => StagePage.autoplay(ratio),
  page: StagePage,
};
