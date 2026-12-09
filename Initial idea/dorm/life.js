// dorm/life.js — DormLife: the girls live in the dorm on their own. Each one walks between activity spots
// (GAME_DATA.hubSpots: sofa, mic, easel, mirror, window, rug) and does that activity for a while; now and then two
// chat, or one has an idea shown as a thought bubble (the next show, the wardrobe, decorating, music, a snack).
// Walking is a stand-in until the rig has a walk clip: a glide along the floor with little hops, facing the way
// she goes. Activity clips are existing ones (see GAME_DATA.anims and the README asset list).

const LIFE_STAY = [6, 12];        // s a girl stays at a spot (tuning guess)
const LIFE_WALK_SPEED = 0.22;     // share of screen width per second (tuning guess)
const LIFE_HOP_PX = 10;           // hop height while walking, px
const LIFE_HOP_HZ = 3.2;          // hops per second
const LIFE_EVENT_GAP = [5, 9];    // s between chats / ideas (tuning guess)
const LIFE_THOUGHT_SEC = 8;       // s a thought bubble stays (tuning guess)
const LIFE_WALK_CLIP = 'idles/idle happy';
const LIFE_CHAT = ['💬', '♪', '💕', '😄', '⭐'];

const DormLife = {
  state: {},         // girl id -> { mode: 'act' | 'walk' | 'held', spot, t, from, to, dur }
  next: 2.5,
  thought: null,     // { idol, el, until, kind }
  thoughts: 0,

  // Start every girl at her own spot.
  start() {
    const spots = GAME_DATA.hubSpots;
    GAME_DATA.girls.forEach((g, i) => {
      const spot = spots[[0, 1, 2][i] % spots.length];
      const idol = DormPage.idols[g.id];
      DormPlay.place(idol, spot.x * innerWidth, spot.y * innerHeight);
      DormLife.state[g.id] = { mode: 'act', spot: spot.id, t: 2 + Math.random() * 4 };
      DormLife.doActivity(idol, spot);
    });
  },

  spot(id) { return GAME_DATA.hubSpots.find(s => s.id === id); },

  // A clip for an activity name: a GAME_DATA.anims entry (string or list).
  clipFor(name) {
    const a = GAME_DATA.anims[name];
    if (Array.isArray(a)) return a[Math.floor(Math.random() * a.length)];
    return a || GAME_DATA.anims.idle[0];
  },

  doActivity(idol, spot) {
    idol.flip = false;
    idol.setIdle(DormLife.clipFor(spot.anims[Math.floor(Math.random() * spot.anims.length)]));
  },

  // Hold a girl (dragged, or in the close-up); let go resumes her day from where she is.
  hold(girlId, on) {
    const st = DormLife.state[girlId];
    if (!st) return;
    if (on) { st.mode = 'held'; return; }
    st.mode = 'act'; st.spot = null; st.t = 2 + Math.random() * 3;
  },

  // She is now at spotId (after training): claim it and send anyone else there (or walking there) elsewhere.
  claim(girlId, spotId) {
    for (const g of GAME_DATA.girls) {
      const st = DormLife.state[g.id];
      if (g.id !== girlId && st.spot === spotId) { st.spot = null; st.mode = 'act'; st.t = 0; }
    }
    const st = DormLife.state[girlId];
    st.mode = 'act'; st.spot = spotId; st.t = 4 + Math.random() * 4;
    DormLife.doActivity(DormPage.idols[girlId], DormLife.spot(spotId));
  },

  free() {
    return GAME_DATA.girls.map(g => DormPage.idols[g.id]).filter(i => DormLife.state[i.girlId] && DormLife.state[i.girlId].mode === 'act' && !i.busy());
  },

  update(dt) {
    for (const g of GAME_DATA.girls) DormLife.step(DormPage.idols[g.id], DormLife.state[g.id], dt);
    const th = DormLife.thought;
    if (th) {
      const s = Rig.toScreen(th.idol.x, th.idol.y - th.idol.height * 1.02);
      th.el.style.left = s.x + 'px'; th.el.style.top = s.y + 'px';
      if (Loop.time > th.until) DormLife.clearThought();
    }
    DormLife.next -= dt;
    if (DormLife.next > 0) return;
    DormLife.next = LIFE_EVENT_GAP[0] + Math.random() * (LIFE_EVENT_GAP[1] - LIFE_EVENT_GAP[0]);
    if (DormTraining.active) return;
    if (DormPage.playing || DormCloseup.idol) { if (!DormCloseup.idol) DormLife.chat(); return; }
    // The first idea comes quickly and always points at the next show.
    if (!DormLife.thoughts || (!DormLife.thought && Math.random() < 0.5)) DormLife.think();
    else DormLife.chat();
  },

  step(idol, st, dt) {
    if (!st || st.mode === 'held' || DormPage.playing) return;
    if (st.mode === 'act') {
      st.t -= dt;
      if (st.t <= 0) DormLife.walkTo(idol, st);
      return;
    }
    // walk
    st.t += dt;
    const k = Math.min(1, st.t / st.dur);
    const x = st.from.x + (st.to.x - st.from.x) * k, y = st.from.y + (st.to.y - st.from.y) * k;
    DormPlay.place(idol, x, y);
    idol.y -= Math.abs(Math.sin(st.t * Math.PI * LIFE_HOP_HZ)) * LIFE_HOP_PX * (1 - k * k);
    if (k >= 1) {
      DormPlay.place(idol, st.to.x, st.to.y);
      st.mode = 'act'; st.t = LIFE_STAY[0] + Math.random() * (LIFE_STAY[1] - LIFE_STAY[0]);
      DormLife.doActivity(idol, DormLife.spot(st.spot));
    }
  },

  // Pick a spot nobody is at or walking to, and set off.
  walkTo(idol, st) {
    const taken = Object.values(DormLife.state).map(s => s.spot);
    const open = GAME_DATA.hubSpots.filter(s => !taken.includes(s.id));
    if (!open.length) { st.t = 3; return; }
    const spot = open[Math.floor(Math.random() * open.length)];
    const to = { x: spot.x * innerWidth, y: spot.y * innerHeight };
    const from = { x: idol.x, y: idol.y };
    const dist = Math.hypot(to.x - from.x, to.y - from.y) / innerWidth;
    st.mode = 'walk'; st.spot = spot.id; st.t = 0; st.from = from; st.to = to;
    st.dur = Math.max(0.8, dist / LIFE_WALK_SPEED);
    idol.flip = to.x < from.x;
    idol.setIdle(LIFE_WALK_CLIP);
  },

  chat() {
    const free = DormLife.free();
    if (free.length < 2) return;
    free.sort(() => Math.random() - 0.5);
    for (const idol of free.slice(0, 2)) {
      idol.oneShot(GAME_DATA.anims.giggle);
      const s = Rig.toScreen(idol.x, idol.y - idol.height * 0.98);
      const b = UI.el('div', 'chat-pop', { text: LIFE_CHAT[Math.floor(Math.random() * LIFE_CHAT.length)] });
      b.style.left = s.x + 'px'; b.style.top = s.y + 'px';
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 1600);
    }
    Sfx.tone(880, 0.06, { type: 'triangle', vol: 0.08 }); Sfx.tone(990, 0.06, { type: 'triangle', vol: 0.08, delay: 0.12 });
  },

  // Ideas a girl can have. The next show is the most likely.
  ideas() {
    const a = DormHub.action;
    const list = [{ kind: 'show', icon: a.icon, w: 4, say: a.say, act: () => DormHub.highlight(DormHub.poster) }];
    list.push({ kind: 'dress', icon: '👗', w: 2, say: 'New outfit?', act: () => DormHub.highlight(DormHub.buttons.dress) });
    // Practice: the girl with the lowest level asks for it.
    const low = GAME_DATA.girls.slice().sort((x, y) => Progress.trainLevel(x.id) - Progress.trainLevel(y.id))[0];
    if (Progress.trainLevel(low.id) < 5) list.push({ kind: 'practice', icon: '💪', w: 3, say: low.name + ' wants to practice!', act: () => DormTraining.start(low.id) });
    list.push({ kind: 'decor', icon: '🏠', w: 1, say: 'Let’s decorate!', act: () => DormHub.highlight(DormHub.buttons.decor) });
    if (Progress.learnedSongs().length) list.push({ kind: 'music', icon: '🎵', w: 2, say: 'Music time!', act: () => DormHub.highlight(DormHub.buttons.music) });
    list.push({ kind: 'snack', icon: '🍓', w: 1, say: 'Snack time!', act: () => DormHub.highlight(document.querySelector('.snack-tray')) });
    return list;
  },

  think() {
    if (DormLife.thought) return;
    const free = DormLife.free();
    if (!free.length) return;
    const idol = free[Math.floor(Math.random() * free.length)];
    const ideas = DormLife.ideas();
    let pick = ideas[0];
    if (DormLife.thoughts) {
      let roll = Math.random() * ideas.reduce((s, x) => s + x.w, 0);
      for (const x of ideas) { roll -= x.w; if (roll <= 0) { pick = x; break; } }
    }
    DormLife.thoughts++;
    const el = UI.el('button', 'thought', { 'data-say': pick.say, 'aria-label': pick.say }, UI.el('span', '', { text: pick.icon }));
    UI.tap(el, () => { pick.act(); idol.oneShot(GAME_DATA.anims.cheer[1]); DormLife.clearThought(); });
    document.getElementById('ui').appendChild(el);
    DormLife.thought = { idol, el, until: Loop.time + LIFE_THOUGHT_SEC, kind: pick.kind };
    idol.oneShot(GAME_DATA.anims.think);
    Sfx.tone(1200, 0.08, { type: 'sine', vol: 0.12 }); Sfx.tone(1500, 0.1, { type: 'sine', vol: 0.1, delay: 0.08 });
  },

  clearThought() {
    const th = DormLife.thought;
    if (!th) return;
    th.el.classList.add('out');
    setTimeout(() => th.el.remove(), 250);
    DormLife.thought = null;
  },
};
