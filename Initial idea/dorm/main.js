// dorm/main.js — boots dorm.html, the home hub: the girls live their day between activity spots (DormLife), tap one
// for a close-up (DormCloseup), the poster leads to the next comeback (DormHub), the room can be decorated
// (DormDecor), snacks and dragging (DormPlay), and the jukebox plays learned songs. Every page comes back here.
// ?from=show|healed plays a welcome (&song= makes the jukebox glow); ?decorate=<decor id> opens Decorate mode.

const DormPage = {
  idols: {},
  playing: null,
  from: null,

  build() {
    DormPage.from = Nav.param('from');
    const ui = document.getElementById('ui');
    const room = document.querySelector('.dorm-room');
    DormPage.bar = UI.topBar({});
    ui.appendChild(DormPage.bar.el);
    DormDecor.build(room);
    DormHub.buildProps(room);
    GAME_DATA.girls.forEach((g, i) => {
      DormPage.idols[g.id] = Rig.makeIdol(g.id, Save.data.currentLooks[g.id], { anim: GAME_DATA.anims.idle[i % 3] });
    });
    DormLife.start();
    DormHub.buildPoster(ui);
    DormHub.buildBar(ui);
    const tray = UI.el('div', 'snack-tray');
    for (const s of DORM_SNACKS) {
      const b = UI.el('button', 'snack', { 'data-say': 'Snack!', text: s, 'aria-label': 'snack' });
      b.addEventListener('pointerdown', ev => { ev.preventDefault(); Sfx.tap(); DormPlay.startSnack(ev, s, b); });
      tray.appendChild(b);
    }
    ui.appendChild(tray);
    DormPage.stopBtn = UI.tap(UI.el('button', 'round-btn big-round stop-btn hidden', { 'data-say': 'Stop', 'aria-label': 'Stop', text: '⏹' }), DormPage.stop);
    ui.appendChild(DormPage.stopBtn);
    DormPlay.bind();
    UI.parentCorner();
    DormHub.arrival(DormPage.from, Nav.param('song'));
    const gift = Nav.param('decorate');
    if (gift) setTimeout(() => DormDecor.open(gift), 500);
  },

  // The jukebox: every song unlocked by a passed gig.
  jukebox() {
    DormHub.buttons.music.classList.remove('new-song');
    const box = UI.el('div', 'jukebox');
    const songs = Progress.learnedSongs();
    if (!songs.length) box.appendChild(UI.el('div', 'jb-empty', { text: '🎵 …' }));
    songs.forEach(id => {
      const song = Progress.song(id);
      const b = UI.el('button', 'jb-song', { 'data-say': song.title, 'aria-label': song.title }, UI.el('span', 'jb-disc', { text: '♪' }), UI.el('span', 'jb-title', { text: song.title }));
      b.style.setProperty('--c', ['#ff7cc8', '#7cc8ff', '#ffd54a', '#b98fff'][GAME_DATA.songs.indexOf(song) % 4]);
      UI.tap(b, () => { pop.close(); DormPage.play(id); });
      box.appendChild(b);
    });
    const pop = UI.popup(box);
  },

  // A learned song, no notes, no score: the girls dance where they are.
  play(songId) {
    if (DormTraining.active) return;
    if (DormCloseup.idol) DormCloseup.close();
    DormPage.playing = songId;
    Music.play(Progress.song(songId).audio, { loop: true });
    GAME_DATA.girls.forEach((g, i) => { const idol = DormPage.idols[g.id]; idol.flip = false; idol.setIdle(GAME_DATA.anims.dance[(i * 2) % GAME_DATA.anims.dance.length]); });
    DormPage.stopBtn.classList.remove('hidden');
    document.body.classList.add('party');
    DormLife.clearThought();
  },

  stop() {
    DormPage.playing = null;
    Music.play(GAME_DATA.music.hub.audio);
    for (const g of GAME_DATA.girls) DormLife.hold(g.id, false);
    DormPage.stopBtn.classList.add('hidden');
    document.body.classList.remove('party');
  },
};

UI.boot('dorm', () => {
  DormPage.build();
  Loop.add(DormLife.update);
  Loop.add(DormTraining.update);
  console.log(`[dorm] ready: next ${DormHub.action.kind}, room ${Save.data.decor.room}, ${Save.data.photocards.length} photocards, ${Save.data.fansWon} fans`);
}, { music: 'hub' });

// Test hook (declared after everything it touches).
window.__game = {
  save: () => Save.data,
  reset: () => { Save.reset(); Save.write(); },
  pause: on => Loop.pause(on),
  step: (dt, n) => Loop.step(dt, n),
  page: DormPage,
  life: DormLife,
  hub: DormHub,
  closeup: DormCloseup,
  decor: DormDecor,
  training: DormTraining,
  // Play a girl's whole mini-game at frame steps with its auto-play helper (for tests).
  autoTrain(girlId) {
    DormTraining.start(girlId);
    const game = DormTraining.active;
    for (let i = 0; i < 60 * 40 && DormTraining.active; i++) {
      if (game.autoTap) game.autoTap();
      if (game.autoSteer) game.autoSteer();
      Loop.step(1 / 60, 1);
    }
  },
};
