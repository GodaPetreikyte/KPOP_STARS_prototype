// dorm/closeup.js — DormCloseup: tap a girl in the dorm to call her up close. The camera pushes in on her, the
// others dim, and the hub bar swaps to interactions: high five (tap the hand when the ring closes), finger heart,
// pose, photo (saves a photocard) and back. Stand-in clips until the rig has a high-five clip (README asset list).

const CLOSEUP_ZOOM = 2.1;          // camera zoom on her (tuning guess)
const CLOSEUP_FIVE_SEC = 1.1;      // s the high-five ring takes to close (tuning guess)
const CLOSEUP_FIVE_GOOD = 0.22;    // s either side of the close that counts as a perfect high five
const CLOSEUP_PHOTO = { w: 150, h: 200 };

const DormCloseup = {
  idol: null,
  poseTurn: 0,
  five: null,        // { el, t0 } while a high five waits

  open(idol) {
    if (DormCloseup.idol) return;
    DormCloseup.idol = idol;
    DormLife.hold(idol.girlId, true);
    DormLife.clearThought();
    for (const other of Object.values(DormPage.idols)) other.shade = other === idol ? 1 : 0.45;
    idol.flip = false;
    idol.setIdle(GAME_DATA.anims.pose[0]);
    idol.oneShot(GAME_DATA.anims.giggle);
    document.body.classList.add('closeup');
    DormCloseup.zoom(CLOSEUP_ZOOM);
    const g = Progress.girl(idol.girlId);
    const bar = UI.el('div', 'closeup-bar');
    bar.style.setProperty('--girl', g.color);
    const btn = (icon, say, fn) => bar.appendChild(UI.tap(UI.el('button', 'hub-btn cu-btn', { 'data-say': say, 'aria-label': say, text: icon }), fn));
    btn('🖐', 'High five!', DormCloseup.highFive);
    btn('🫰', 'Finger heart!', DormCloseup.heart);
    btn('✌️', 'Pose!', DormCloseup.pose);
    btn('📸', 'Photo!', DormCloseup.photo);
    btn('💪', 'Practice!', () => DormTraining.start(idol.girlId));
    btn('✖', 'Back', DormCloseup.close);
    document.getElementById('ui').appendChild(bar);
    DormCloseup.bar = bar;
    UI.say('Hi! It’s ' + g.name + '!');
    Sfx.whoosh();
  },

  // Zoom the rig on her face and the room with it (a lighter parallax zoom on the background).
  zoom(z) {
    const idol = DormCloseup.idol, W = innerWidth, H = innerHeight;
    const fx = idol.x, fy = idol.y - idol.height * 0.62;
    Rig.focus(fx, fy, z, false);
    // Scale about a point inside the screen so the room always covers it (no empty edge).
    const sz = 1 + (z - 1) * 0.4;
    const scene = document.getElementById('scene');
    scene.style.transformOrigin = `${Math.max(0, Math.min(W, fx))}px ${Math.max(0, Math.min(H, fy))}px`;
    scene.style.transform = `scale(${sz})`;
  },

  close() {
    const idol = DormCloseup.idol;
    if (!idol) return;
    if (DormCloseup.five) { DormCloseup.five.el.remove(); DormCloseup.five = null; }
    for (const other of Object.values(DormPage.idols)) other.shade = 1;
    Rig.resetCamera(false);
    document.getElementById('scene').style.transform = '';
    document.body.classList.remove('closeup');
    DormCloseup.bar.remove();
    DormLife.hold(idol.girlId, false);
    idol.oneShot(GAME_DATA.anims.cheer[1]);
    DormCloseup.idol = null;
  },

  // Screen point of her face / hand area (the camera moves smoothly, so read it now).
  at(share, dx) {
    const idol = DormCloseup.idol;
    const s = Rig.toScreen(idol.x, idol.y - idol.height * share);
    return { x: s.x + (dx || 0), y: s.y };
  },

  // High five: a hand appears with a ring closing on it; tap when it closes. Any tap still counts (it's friendly).
  highFive() {
    if (DormCloseup.five) return;
    const el = UI.el('button', 'five-target', { 'aria-label': 'High five' }, UI.el('div', 'five-ring'), UI.el('span', '', { text: '✋' }));
    const p = { x: innerWidth * 0.66, y: innerHeight * 0.42 };
    el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
    el.style.setProperty('--sec', CLOSEUP_FIVE_SEC + 's');
    document.getElementById('ui').appendChild(el);
    DormCloseup.five = { el, t0: performance.now() };
    DormCloseup.idol.oneShot(GAME_DATA.anims.peace);
    [0, 1, 2].forEach(i => setTimeout(() => Sfx.tone(i < 2 ? 660 : 990, 0.1, { type: 'triangle', vol: 0.2 }), i * CLOSEUP_FIVE_SEC * 500));
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      const t = (performance.now() - DormCloseup.five.t0) / 1000;
      DormCloseup.slap(Math.abs(t - CLOSEUP_FIVE_SEC) <= CLOSEUP_FIVE_GOOD, p);
    });
    DormCloseup.five.timer = setTimeout(() => { if (DormCloseup.five && DormCloseup.five.el === el) DormCloseup.slap(false, p, true); }, CLOSEUP_FIVE_SEC * 1000 + 900);
  },

  slap(perfect, p, missed) {
    const f = DormCloseup.five;
    if (!f) return;
    clearTimeout(f.timer);
    f.el.remove();
    DormCloseup.five = null;
    const idol = DormCloseup.idol;
    if (missed) { idol.oneShot(GAME_DATA.anims.giggle); UI.say('Oops! Again?'); return; }
    idol.oneShot(GAME_DATA.anims.vcheer);
    UI.burst(p.x, p.y, { n: perfect ? 26 : 12, spread: perfect ? 220 : 130, size: 34, chars: ['✦', '★', '✋'] });
    UI.shout(perfect ? 'PERFECT HIGH FIVE!' : 'High five!', { cls: 'shout-five', life: 1200 });
    Sfx.tone(perfect ? 1200 : 900, 0.08, { type: 'square', vol: 0.15 }); Sfx.noise(0.08, { freq: 3000, vol: 0.3 });
    if (perfect) Sfx.fanfare();
    UI.say(perfect ? 'Perfect!' : 'Yay!');
  },

  heart() {
    const idol = DormCloseup.idol, g = Progress.girl(idol.girlId);
    idol.oneShot(GAME_DATA.anims.heart);
    Sfx.sparkle();
    setTimeout(() => {
      const p = DormCloseup.at(0.62);
      UI.burst(p.x, p.y, { n: 20, spread: 240, size: 40, chars: ['♥', '❤', '♡'], colors: [g.color, '#ff5fb8', '#fff'], life: 1500 });
    }, 350);
    UI.say('Love you!');
  },

  pose() {
    const list = GAME_DATA.anims.poses;
    DormCloseup.idol.oneShot(list[DormCloseup.poseTurn++ % list.length]);
    Sfx.pop();
  },

  // A photo: white flash, shutter, and a photocard of her look and pose.
  photo() {
    const idol = DormCloseup.idol;
    const f = UI.el('div', 'fx-flash photo-flash');
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 500);
    Sfx.noise(0.06, { freq: 5000, vol: 0.4 }); Sfx.noise(0.08, { freq: 2500, vol: 0.3, delay: 0.08 });
    const card = { gig: 'dorm', girl: idol.girlId, at: Date.now(), look: JSON.parse(JSON.stringify(idol.look)), anim: idol.current, t: idol.clock % 2 };
    Save.addPhotocard(card);
    const g = Progress.girl(idol.girlId);
    const pc = UI.el('div', 'photo-pop');
    pc.style.setProperty('--girl', g.color);
    pc.appendChild(Rig.portrait(card.girl, card.look, card.anim, card.t, CLOSEUP_PHOTO.w, CLOSEUP_PHOTO.h));
    document.body.appendChild(pc);
    setTimeout(() => pc.remove(), 1800);
    UI.say('Cheese!');
  },
};
