// dorm/play.js — DormPlay: drag the girls around the room and feed them snacks; a tap (not a drag) calls a girl
// up for the close-up (DormCloseup). No rewards, no needs.

const DORM_FLOOR = [0.7, 0.93];   // floor band as a share of the window height (tuning guess)
const DORM_HEIGHT = 0.52;         // girl height at the front of the floor, share of window height (tuning guess)
const DORM_SNACKS = ['🍓', '🍪', '🧁', '🍦'];

const DormPlay = {
  drag: null,   // { idol, dx, dy } or { snack, el, home }

  bind() {
    const scene = document.getElementById('scene');
    scene.addEventListener('pointerdown', DormPlay.down);
    window.addEventListener('pointermove', DormPlay.move);
    window.addEventListener('pointerup', DormPlay.up);
    window.addEventListener('pointercancel', DormPlay.up);
  },

  // Depth: a girl further back (higher on the floor) is smaller and drawn behind.
  place(idol, x, y) {
    const H = innerHeight;
    const yy = Math.max(H * DORM_FLOOR[0], Math.min(H * DORM_FLOOR[1], y));
    const k = (yy - H * DORM_FLOOR[0]) / (H * (DORM_FLOOR[1] - DORM_FLOOR[0]));
    idol.x = Math.max(60, Math.min(innerWidth - 60, x));
    idol.y = yy;
    idol.height = H * DORM_HEIGHT * (0.78 + 0.22 * k);
    idol.z = yy;
  },

  hitIdol(x, y) {
    let best = null;
    for (const idol of Object.values(DormPage.idols)) {
      const b = idol.box();
      if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h && (!best || idol.z > best.z)) best = idol;
    }
    return best;
  },

  down(ev) {
    if (DormCloseup.idol || DormDecor.on || DormTraining.active) return;
    const idol = DormPlay.hitIdol(ev.clientX, ev.clientY);
    if (!idol) return;
    DormLife.hold(idol.girlId, true);
    idol.flip = false;
    DormPlay.drag = { idol, dx: idol.x - ev.clientX, dy: idol.y - ev.clientY, moved: 0, x0: ev.clientX, y0: ev.clientY };
    idol.oneShot(GAME_DATA.anims.shy[0]);
    Sfx.pop();
  },

  startSnack(ev, char, el) {
    const s = UI.el('div', 'snack-drag', { text: char });
    document.body.appendChild(s);
    DormPlay.drag = { snack: char, el: s, home: el };
    DormPlay.move(ev);
  },

  move(ev) {
    const d = DormPlay.drag;
    if (!d) return;
    if (d.snack) { d.el.style.left = ev.clientX + 'px'; d.el.style.top = ev.clientY + 'px'; return; }
    d.moved = Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0);
    DormPlay.place(d.idol, ev.clientX + d.dx, ev.clientY + d.dy);
  },

  up(ev) {
    const d = DormPlay.drag;
    if (!d) return;
    DormPlay.drag = null;
    if (d.snack) {
      const idol = DormPlay.hitIdol(ev.clientX, ev.clientY);
      if (idol) {
        d.el.remove();
        idol.oneShot(GAME_DATA.anims.cheer[0]);
        UI.burst(ev.clientX, ev.clientY, { n: 10, chars: ['♥', d.snack, '✦'], colors: ['#ff5fb8', '#fff', '#fff59d'] });
        Sfx.sparkle();
        UI.say('Yummy!');
      } else {
        const r = d.home.getBoundingClientRect();
        d.el.animate([{ left: ev.clientX + 'px', top: ev.clientY + 'px' }, { left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px' }],
          { duration: 300, easing: 'ease-in' }).onfinish = () => d.el.remove();
      }
      return;
    }
    if (d.moved < 8) { DormCloseup.open(d.idol); return; }   // a tap, not a drag: call her up close
    d.idol.oneShot(GAME_DATA.anims.cheer[2]);
    DormLife.hold(d.idol.girlId, false);
  },
};
