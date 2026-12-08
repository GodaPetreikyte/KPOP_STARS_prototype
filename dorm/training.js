// dorm/training.js — DormTraining: hub training. 💪 opens the Trio cards (level, stars to the next level, skill, ▶
// practice); a close-up's 💪 or tapping a training prop (mic, mirror, DJ pad) starts that girl's own mini-game
// (dorm/train/*). She steps to her spot, the hub UI hides, the game runs over the room, then practice stars and maybe
// a LEVEL UP: her passive show skill (stage/skills.js) gets stronger and more likely to trigger.

const TRAIN_GAMES = { sing: SingGame, moves: MovesGame, beatbox: BeatboxGame };
// Where the girl stands during her game: share of screen (x, feet y) and height.
const TRAIN_STAND = { sing: { x: 0.12, y: 0.97, h: 0.62 }, moves: { x: 0.5, y: 0.9, h: 0.56 }, beatbox: { x: 0.85, y: 0.97, h: 0.62 } };
const TRAIN_CARD_FACE = { w: 120, h: 120 };

const DormTraining = {
  active: null,     // the running game object
  girl: null,

  // The Trio cards.
  open() {
    if (DormTraining.active) return;
    if (DormCloseup.idol) DormCloseup.close();
    const box = UI.el('div', 'trio-cards');
    for (const g of GAME_DATA.girls) {
      const lv = Progress.trainLevel(g.id), prog = Progress.trainProgress(g.id);
      const card = UI.el('div', 'trio-card', { 'data-say': g.name + ', ' + g.skill.name + ', level ' + lv });
      card.style.setProperty('--girl', g.color);
      const face = UI.el('div', 'tc-face');
      face.appendChild(Rig.portrait(g.id, DormPage.idols[g.id].look, GAME_DATA.anims.idle[0], 0.2, TRAIN_CARD_FACE.w * 2, TRAIN_CARD_FACE.h * 2, { zoom: 2.3, focus: 0.86 }));
      const pips = UI.el('div', 'tc-pips');
      for (let i = 0; i < 5; i++) pips.appendChild(UI.el('span', i < lv ? 'on' : '', { text: '★' }));
      const bar = UI.el('div', 'tc-bar', null, UI.el('div', 'tc-fill'));
      bar.firstChild.style.width = (prog ? (prog.have - prog.from) / (prog.to - prog.from) * 100 : 100) + '%';
      const play = UI.tap(UI.el('button', 'big-btn green tc-play', { 'data-say': 'Practice with ' + g.name + '!', 'aria-label': 'Practice', text: '▶' }), () => { pop.close(); DormTraining.start(g.id); });
      card.append(face, UI.el('div', 'tc-skill', null, UI.el('span', 'tc-skill-ico', { text: g.skill.icon }), pips), bar, play);
      box.appendChild(card);
    }
    const pop = UI.popup(box, { cls: 'popup-wide' });
    UI.say('Who wants to practice?');
  },

  // Start a girl's mini-game.
  start(girlId) {
    if (DormTraining.active || DormPage.playing) return;
    if (DormCloseup.idol) DormCloseup.close();
    if (DormDecor.on) DormDecor.close();
    const g = Progress.girl(girlId), game = TRAIN_GAMES[g.miniGame], stand = TRAIN_STAND[g.miniGame];
    const idol = DormPage.idols[girlId];
    DormTraining.girl = girlId;
    DormTraining.active = game;
    DormLife.hold(girlId, true);
    DormLife.clearThought();
    document.body.classList.add('training');
    for (const other of Object.values(DormPage.idols)) other.visible = other === idol;
    idol.flip = false;
    idol.x = innerWidth * stand.x; idol.y = innerHeight * stand.y; idol.height = innerHeight * stand.h; idol.z = 1000;
    UI.burst(idol.x, idol.y - idol.height * 0.5, { n: 12, spread: 120 });
    Sfx.whoosh();
    console.log(`[train] start ${girlId} (${g.miniGame}), level ${Progress.trainLevel(girlId)}`);
    game.start(idol, (stars, ratio) => DormTraining.finish(stars, ratio));
    // ⌂ quits back to the hub with no stars; it lives in the game's layer, so finish() removes it too.
    game.layer.appendChild(UI.tap(UI.el('button', 'round-btn btn-home mg-home', { 'data-say': 'Home', 'aria-label': 'Home', text: '⌂' }), DormTraining.quit));
  },

  // Leave a mini-game early: no stars, the girl goes back to her spot.
  quit() {
    const game = DormTraining.active, girlId = DormTraining.girl;
    if (!game || game.over) return;
    game.over = true;
    Sfx.voice.stop();   // Sing Along's held note
    game.layer.remove();
    DormTraining.restoreHub(girlId);
    DormLife.claim(girlId, Progress.girl(girlId).spot);
    console.log(`[train] ${girlId} quit`);
  },

  // Undo start(): hub UI back, every girl visible, this girl at her spot.
  restoreHub(girlId) {
    const g = Progress.girl(girlId), idol = DormPage.idols[girlId];
    DormTraining.active = null;
    document.body.classList.remove('training');
    for (const other of Object.values(DormPage.idols)) other.visible = true;
    const spot = DormLife.spot(g.spot);
    DormPlay.place(idol, spot.x * innerWidth, spot.y * innerHeight);
  },

  update(dt) { if (DormTraining.active) DormTraining.active.update(dt); },

  finish(stars, ratio) {
    const girlId = DormTraining.girl, g = Progress.girl(girlId), idol = DormPage.idols[girlId];
    DormTraining.restoreHub(girlId);
    const lv = Save.addTrainStars(girlId, stars);
    console.log(`[train] ${girlId} result ${ratio.toFixed(2)} -> +${stars} stars, level ${lv.before} -> ${lv.after}`);
    idol.oneShot(GAME_DATA.anims.cheer[Math.floor(Math.random() * GAME_DATA.anims.cheer.length)]);
    Sfx.fanfare();
    const box = UI.el('div', 'train-result');
    box.appendChild(UI.stars(stars));
    const prog = Progress.trainProgress(girlId);
    if (prog) {
      const bar = UI.el('div', 'tc-bar', null, UI.el('div', 'tc-fill'));
      bar.firstChild.style.width = ((prog.have - prog.from) / (prog.to - prog.from) * 100) + '%';
      box.appendChild(bar);
    }
    const pop = UI.popup(box, { onClose: () => {
      DormLife.claim(girlId, g.spot);
      if (lv.after > lv.before) DormTraining.levelUp(girlId, lv.after);
    } });
    UI.say(['Good try!', 'Great practice!', 'Amazing!'][stars - 1]);
    setTimeout(() => { if (document.body.contains(pop.el)) pop.close(); }, 2400);
  },

  // LEVEL UP: she shows off and her skill gets a star.
  levelUp(girlId, level) {
    const g = Progress.girl(girlId), idol = DormPage.idols[girlId];
    UI.shout('★ LEVEL UP! ★', { cls: 'shout-level', life: 2000 });
    setTimeout(() => UI.shout(g.skill.icon + ' ' + g.skill.name + ' ' + '★'.repeat(level), { cls: 'shout-skill', life: 2000 }), 1200);
    UI.say(g.name + ' leveled up! ' + g.skill.name + ' is stronger now!');
    Sfx.power();
    idol.oneShot(g.center, null, 0.05);
    const s = Rig.toScreen(idol.x, idol.y - idol.height * 0.6);
    UI.burst(s.x, s.y, { n: 24, spread: 220, size: 34, colors: [g.color, '#fff59d', '#fff'] });
  },
};
