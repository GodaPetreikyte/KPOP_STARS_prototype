// show.js — the Live Show scene (Unity LiveShowController; its controls, effects, drag, formations and
// camera ported from idol-debut's show, playtest request 2026-12-02): pick a song (unlocked by level), a
// count-in, then the rest of the song's loop (about a minute) on idol-debut's bright stage.
//   - the controls and meters are showui.js (TlShowUI): live-show's formation rail on the left, the
//     effects on the right, presses that pop, a cooldown sweeping away round each button, locked ones
//     (TL_SHOW levels) greyed with a padlock, crowd wishes ("FANS WANT"), the hype bar whose star
//     sockets light at their levels and dim again below them, fans, the time bar under the hype bar;
//   - the effects are showfx.js (TlShowFx): Unity's stage lights, lasers, rainbow confetti, Blue Fire
//     flames, sparklers, drawn in the stage's own space through the camera, so they stay on the stage;
//   - the idols dance the routine in step (one routine clock for the band; a solo rejoins at its time),
//     ease to a formation's spots, and can be dragged anywhere on the stage floor (the camera holds
//     still meanwhile); a tap without a drag is a solo pose;
//   - the camera is calm (idol-debut's): a slow eased shot every 4 bars (wide, push-in, a pan each way),
//     and the Camera button's quick move (a close-up on one idol, head to waist, a whip pan, a deeper
//     push-in) for 3 s, every shot framed from where the idols stand (shot()). No beat pulse.
// Hype is idol-debut's harder meter: plain presses give a little, less for the same button again, and
// never past pressCap (under the second star); the crowd's wishes are the way to the top. Gains and fans
// are scaled by the theme bonus (+15% per idol in the city's theme). At the end the stars come from the
// average hype; the finale writes progress once (rewards, next city, prep reset).

// The camera frames the idols where they stand (idol-debut's shot()): the highest head lands
// TL_CAM_HEAD_GAP of the screen under the HUD's bottom (TL_CAM_HUD, the time bar's), the feet near the
// bottom (TL_CAM_FEET) in the wide shot; the others zoom from that. The calm shots, one per 4 bars in
// turn: wide, a push-in, the group a little left, a little right.
const TL_SHOW_SHOTS = ['wide', 'push', 'left', 'right'];
const TL_SHOW_SHOT_BEATS = 16;
const TL_CAM_HUD = 0.128;
const TL_CAM_HEAD_GAP = 0.14;
const TL_CAM_FEET = 0.93;
const TL_CAM_ZOOM = { push: 1.18, side: 1.08, whip: 1.15, deep: 1.32, close: [1.3, 1.8] };
const TL_SHOW_CAM = { rate: 0.45, moveRate: 3.2, moveSec: 3 };
// Where the floor is in the stage image (1600 wide; idol-debut's measures): spots are (u, v) on this
// ellipse; a drag may put feet in the box; an idol is 560 px tall at the front edge, smaller behind.
const TL_SHOW_FLOOR = { cx: 800, cy: 692, rx: 400, ry: 56, reach: 0.88 };
const TL_SHOW_DRAG = { x0: 330, x1: 1270, y0: 640, y1: 752 };
const TL_SHOW_MAX_H = 0.64;     // of the screen height, the front idols at most
const TL_SHOW_FEET_MAX = 0.9;   // of the screen height, feet at most this low
function tlStageH(y) { return 560 - (742 - y) * 1.6; }
// Each idol's role in a formation diagram (showui.js: [leader, member, member]): Mina leads.
const TL_SHOW_ROLE = [1, 0, 2];   // role -> idol index (TL_IDOLS: Luna, Mina, Sora)

const TlShow = {
  phase: 'off', time: 0, duration: 60, songId: null, themeMult: 1, avgSum: 0,
  pos: [], target: [], drag: null, map: null, order: '', solo: {}, lastBeat: -1, moments: [],
  dance: { step: -1, t: 0, dur: 0, clip: null },
  cam: null, camMove: null,

  init() {
    TlShowFx.init($('showBack'), $('showFront'), $('showEdge'));
    TlShowUI.init({
      forms: TL_SHOW.formations, fx: TL_SHOW.effects, cooldown: TL_SHOW.cooldown, wish: TL_SHOW.wish,
      hype: { ...TL_SHOW.meter, stars: TL_SHOW.hypeLevels, giftAt: 2, gains: { ...TL_SHOW.meter.gains }, fans: [...TL_SHOW.meter.fans] },
      els: { forms: $('formRail'), fx: $('fxRail'), wish: $('wishBox'), hint: $('wishHand'), hype: $('hypeWrap'), fill: $('hypeFill'), fans: $('fanNum'), clock: $('showClock') },
      // tour-loop: formations and effects open by player level (TL_SHOW, the README's table)
      locked: (key) => {
        const [kind, id] = key.split(':');
        const it = (kind === 'form' ? TL_SHOW.formations : TL_SHOW.effects).find((x) => x.id === id);
        return !!it && TlSave.d.level < it.level;
      },
      onForm: (id) => this.toForm(id),
      onFx: (id) => this.fireFx(id),
      onWish: (key, r) => this.wishGranted(r),
      onLocked: (key) => this.lockedTap(key),
      sound: { press: () => TlAudio.sfxTap(), star: () => TlAudio.sfxStar(1), grant: () => { TlAudio.sfxCheer(); TlAudio.sfxPerfect(); } },
    });
  },

  enter() {
    const r = TlRules.readiness(TlSave.d);
    if (!r.concertReady) { TlHub.enter(); return; }
    TlUI.setPhase('show');
    TlAudio.stop(0.5);
    TlIdols.setRendering(true);
    TL_IDOLS.forEach((def, i) => { TlIdols.applyLook(i, TlSave.d.looks[def.id]); TlIdols.idle(i); });
    this.phase = 'pick';
    this.themeMult = 1 + r.themed * TL_SHOW.themeBonusPerIdol;
    // the theme bonus scales every gain and the fans (not the presses' cap)
    const H = TlShowUI.cfg.hype;
    for (const [k, v] of Object.entries(TL_SHOW.meter.gains)) H.gains[k] = v * this.themeMult;
    H.fans = TL_SHOW.meter.fans.map((f) => f * this.themeMult);
    $('showCityName').textContent = TlRules.concert(TlSave.d).city;
    this.cam = null;
    this.camMove = null;
    this.drag = null;
    this.solo = {};
    this.order = '';
    this.pos = [];
    this.target = [];
    this.toForm('line', true);
    TlShowUI.start({ cols: TL_SHOW_ROLE.map((i) => TL_IDOLS[i].color), form: 'line' });
    TlShowUI.finish();    // no presses until the count-in is over
    TlShowFx.clear();
    this.pickSong();
  },

  pickSong() {
    const lv = TlSave.d.level;
    const cards = TlRules.songChoices(lv).map((s) =>
      `<button class="songCard ${s.unlocked ? '' : 'locked'} ${s.id === TL_CONCERT_SONG ? 'def' : ''}" data-s="${s.id}" style="--c:${s.song.color}">
        <i>&#9835;</i>${s.song.name}<small>${s.unlocked ? `${s.song.bpm} bpm` : `Level ${s.song.level}`}</small></button>`).join('');
    TlUI.popup(`<div class="title">Pick a song!</div><div class="songRow">${cards}</div>`, {});
    for (const b of document.querySelectorAll('.songCard')) {
      b.onclick = (e) => {
        e.stopPropagation();
        const s = TL_SONGS[b.dataset.s];
        if (lv < s.level) { TlAudio.sfxNo(); return; }
        TlAudio.sfxTap();
        TlUI.closePopup();
        this.start(b.dataset.s);
      };
    }
    if (TL_AUTO) {
      setTimeout(() => {
        if (this.phase !== 'pick') return;
        const open = TlRules.songChoices(lv).filter((s) => s.unlocked);
        TlMain.press(document.querySelector(`.songCard[data-s="${open[open.length - 1].id}"]`));
      }, 1200 / TL_SPEED);
    }
  },

  start(songId) {
    this.songId = songId;
    this.phase = 'count';
    this.time = 0;
    this.avgSum = 0;
    this.lastBeat = -1;
    this.moments = [];
    this.count = TL_SHOW.countInBeats + 1;
    this.dance = { step: -1, t: 0, dur: 0, clip: null };
    TlAudio.play(TL_SONGS[songId].key, true);
    // the live part lasts the rest of the song's loop after the count-in, so the finale lands on its end
    const s = TL_SONGS[songId];
    this.duration = TL_SHOW_SEC || ((s.beats - TL_SHOW.countInBeats) * 60) / s.bpm;
  },
  bpm() { return TL_SONGS[this.songId]?.bpm || 120; },
  live() { return this.phase === 'live'; },

  // ---- formations, effects, wishes

  // Everyone's target for a formation (snap: placed there at once).
  toForm(id, snap) {
    const form = tlFind(TL_SHOW.formations, id);
    const order = tlShowFormOrder(form);
    const F = TL_SHOW_FLOOR;
    TL_SHOW_ROLE.forEach((idol, role) => {
      const [u, v] = form.spots[order[role]];
      this.target[idol] = { x: F.cx + u * F.rx * F.reach, y: F.cy + v * F.ry * F.reach };
      if (snap || !this.pos[idol]) this.pos[idol] = { ...this.target[idol] };
    });
    if (!snap) TlAudio.sfxWhoosh();
  },

  fireFx(id) {
    if (id === 'camera') this.cameraMove();
    else TlShowFx.fire(id);
    if (id === 'confetti' || id === 'flames') TlAudio.sfxCheer();
    else if (id === 'lasers') TlAudio.tone(2400, 0.3, 'sawtooth', 0.05, 0, 0.3);
    else if (id === 'lights') TlAudio.tone(1600, 0.4, 'sine', 0.1, 0, 0.5);
    else if (id === 'sparklers') TlAudio.noise(0.6, 0.08, 4000);
  },

  // The Camera button (idol-debut's moves): a close-up on one idol, a whip pan or a push-in, 3 s.
  cameraMove() {
    this.whipSide = -(this.whipSide || 1);
    this.camMove = { kind: tlPick(['close', 'whip', 'deep']), i: Math.floor(Math.random() * TL_IDOLS.length), t: TL_SHOW_CAM.moveSec };
    TlAudio.sfxWhoosh();
  },

  // A shot from where the idols stand now (idol-debut's shot(); window px with the camera at rest, base:
  // the mapping's rest): { z, fx, fy } the base point that lands on the screen point { tx, ty }.
  shot(kind, base, idol) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const top = H * (TL_CAM_HUD + TL_CAM_HEAD_GAP);
    const parts = this.pos.map((p) => {
      const [x, y] = base.rest(p.x, p.y);
      return { x, feet: y, head: y - tlStageH(p.y) * base.k * base.fit };
    });
    const head = Math.min(...parts.map((q) => q.head));
    const feet = Math.max(...parts.map((q) => q.feet));
    const gx = (Math.min(...parts.map((q) => q.x)) + Math.max(...parts.map((q) => q.x))) / 2;
    const wide = Math.max(1, Math.min(1.35, (H * TL_CAM_FEET - top) / Math.max(1, feet - head)));
    const Z = TL_CAM_ZOOM;
    const s = { z: wide, fx: gx, fy: head, tx: W / 2, ty: top };
    if (kind === 'push') s.z = wide * Z.push;
    else if (kind === 'left' || kind === 'right') { s.z = wide * Z.side; s.tx = W * (kind === 'left' ? 0.44 : 0.56); }
    else if (kind === 'whip') { s.z = wide * Z.whip; s.tx = W * (0.5 + 0.12 * (this.whipSide || 1)); }
    else if (kind === 'deep') s.z = wide * Z.deep;
    else if (kind === 'close') {
      // head to waist: about 55% of her height fills the screen from the head line down
      const q = parts[idol] || parts[0];
      s.z = Math.max(Z.close[0], Math.min(Z.close[1], (H * TL_CAM_FEET - top) / ((q.feet - q.head) * 0.55)));
      s.fx = q.x;
      s.fy = q.head;
    }
    // the image must cover the screen, which limits how far down it can slide: where that would push
    // the head line up under the HUD, zoom in less (a very wide screen)
    const cy = base.cy;
    for (; s.z > 1.001; s.z -= 0.01) {
      const dy = Math.min(s.z * cy - cy, Math.max(H - cy - s.z * (H - cy), s.ty - cy - s.z * (s.fy - cy)));
      if (cy + dy + s.z * (s.fy - cy) >= top - H * 0.02) break;
    }
    s.z = Math.max(1, s.z);
    return s;
  },

  wishGranted(r) {
    const st = $('stage').getBoundingClientRect();
    const x = r.left + r.width / 2 - st.left;
    TlUI.pop('WISH GRANTED!', x, r.bottom - st.top + TlUI.H * 0.03, '#ffe066');
    TlFx.burst(x, r.top + r.height / 2 - st.top, '#ff8fd0', 18);
  },

  lockedTap(key) {
    const [kind, id] = key.split(':');
    const it = (kind === 'form' ? TL_SHOW.formations : TL_SHOW.effects).find((x) => x.id === id);
    const b = TlShowUI.button(key);
    const r = b.getBoundingClientRect();
    const s = $('stage').getBoundingClientRect();
    TlAudio.sfxNo();
    TlUI.pop(`Level ${it.level}`, r.left - s.left + r.width / 2, r.top - s.top + r.height * 0.3, '#ffe066');
  },

  // ---- dragging an idol (main.js routes the stage's pointer events here, stage px)

  down(x, y) {
    if (!this.live()) return;
    const order = [...TlIdols.list].sort((a, b) => b.y - a.y);   // the nearest first
    const d = order.find((o) => TlIdols.hit(o.i, x, y));
    if (!d) return;
    // the finger keeps its offset from her feet as it moves
    this.drag = { i: d.i, x0: x, y0: y, moved: false, offX: d.x - x, offY: d.y - y };
  },
  move(x, y) {
    const D = this.drag;
    if (!D || !this.map || !this.live()) return;
    if (!D.moved && Math.hypot(x - D.x0, y - D.y0) < 8) return;
    if (!D.moved) { D.moved = true; TlShowUI.setForm('free'); }
    const u = TlUI.H / 100;
    const st = $('stage');
    // keep the finger between the rails, then into the image's pixels, clamped to the floor
    const wx = Math.max(22 * u, Math.min(TlUI.W - 22 * u, x + D.offX)) + st.offsetLeft;
    const [ix, iy] = this.map.unview(wx, y + D.offY + st.offsetTop);
    const F = TL_SHOW_DRAG;
    const p = { x: Math.max(F.x0, Math.min(F.x1, ix)), y: Math.max(F.y0, Math.min(F.y1, iy)) };
    this.pos[D.i] = p;
    this.target[D.i] = { ...p };
  },
  up() {
    const D = this.drag;
    this.drag = null;
    if (!D || !this.live()) return;
    if (!D.moved) { this.doSolo(D.i); return; }
    TlShowUI.action(TL_SHOW.meter.drag * this.themeMult);
    TlAudio.sfxPop();
  },
  doSolo(i) {
    const d = TlIdols.list[i];
    TlShowUI.action(TL_SHOW.meter.drag * this.themeMult);
    this.solo[i] = true;
    TlIdols.play(i, TL_SHOW.soloClips[i % TL_SHOW.soloClips.length], false);
    TlAudio.sfxPop();
    TlFx.burst(d.x, d.y - d.h * 0.6, TL_IDOLS[i].color, 14);
    TlUI.pop(`${TL_IDOLS[i].name}!`, d.x, d.y - d.h * 1.02, TL_IDOLS[i].color);
  },

  // One routine clock for the whole band: each move at its own length (as in Unity), everyone starting
  // it together; an idol coming out of a solo rejoins at the band's time, so nobody is out of step.
  danceRoutine(dt) {
    const r = TlSave.d.prep.routine.filter(Boolean);
    const D = this.dance;
    D.t += dt;
    if (D.step < 0 || D.t >= D.dur) {
      D.step = (D.step + 1) % r.length;
      D.t = 0;
      D.clip = TL_MOVES[r[D.step]].clip;
      TL_IDOLS.forEach((_, i) => { if (!this.solo[i]) D.dur = TlIdols.play(i, D.clip, false, TL_DANCE_SPEED) || D.dur; });
      if (!D.dur) D.dur = 4;
    }
    TL_IDOLS.forEach((_, i) => {
      if (this.solo[i] && TlIdols.timeLeft(i) <= 0.05) {
        this.solo[i] = false;
        TlIdols.play(i, D.clip, false, TL_DANCE_SPEED);
        TlIdols.state(i).tracks[0].trackTime = D.t * TL_DANCE_SPEED;
      }
    });
  },

  // ---- the frame

  // The stage image's mapping (idol-debut's mapping()): window px for an image point through the
  // camera (view), the same with the camera at rest (rest, restSet), and back (unview). The floor is
  // squeezed round the middle (fit) so the front idols are at most TL_SHOW_MAX_H of the screen tall and
  // their heads clear the HUD at rest (a very wide screen crops the image's top and bottom), and lifted
  // so their feet stay on screen. restOnly: just what shot() needs.
  mapping(restOnly) {
    const R = TL_STAGE_ROOM;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = Math.max(W / R.w, H / R.h);
    const ox = (W - R.w * k) / 2;
    const oy = (H - R.h * k) * R.posY;
    const at = (x, y) => [ox + x * k, oy + y * k];
    const lift = Math.max(0, at(0, 742)[1] - TL_SHOW_FEET_MAX * H);
    const fit = Math.min(1, (TL_SHOW_MAX_H * H) / (560 * k), (at(0, 742)[1] - lift - H * (TL_CAM_HUD + 0.06)) / (560 * k));
    const rest = (ix, iy) => [ox + (800 + (ix - 800) * fit) * k, oy + iy * k - lift];
    const [cx, cy] = at(800, 560);
    const c = this.cam;
    if (restOnly || !c) return { k, fit, rest, cy, H };
    const z = c.z;
    // the shot's base point (fx, fy) lands on its screen point (tx, ty), clamped so the image covers
    let dx = c.tx - cx - z * (c.fx - cx);
    let dy = c.ty - cy - z * (c.fy - cy);
    dx = Math.min(z * cx - cx, Math.max(W - cx - z * (W - cx), dx));
    dy = Math.min(z * cy - cy, Math.max(H - cy - z * (H - cy), dy));
    const view = (ix, iy) => {
      const bx = ox + (800 + (ix - 800) * fit) * k;
      const by = oy + iy * k - lift;
      return [cx + dx + z * (bx - cx), cy + dy + z * (by - cy)];
    };
    const restSet = (ix, iy) => [ox + ix * k, oy + iy * k];
    const unview = (wx, wy) => {
      const bx = cx + (wx - cx - dx) / z;
      const by = cy + (wy - cy - dy) / z;
      return [800 + ((bx - ox) / k - 800) / fit, (by + lift - oy) / k];
    };
    return { k, fit, z, cx, cy, dx, dy, view, rest, restSet, unview, bgT: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${z.toFixed(4)})` };
  },

  tick(dt) {
    if (document.body.dataset.phase !== 'show' || this.phase === 'off') return;
    const bpm = this.bpm();
    const st0 = TlAudio.songTime;
    const beat = st0 == null ? 0 : (st0 * bpm) / 60;
    if (this.phase === 'count') {
      this.time += dt;
      const left = TL_SHOW.countInBeats - Math.floor(this.time / (60 / bpm));
      if (left !== this.count) {
        this.count = left;
        const c = $('countIn');
        c.textContent = left > 0 ? String(left) : 'SHOWTIME!';
        tlReplay(c, 'show');
        TlAudio.tone(left > 0 ? 660 : 990, 0.15, 'triangle', 0.2);
        if (left <= 0) {
          this.phase = 'live';
          this.time = 0;
          TlShowUI.start({ cols: TL_SHOW_ROLE.map((i) => TL_IDOLS[i].color), form: TlShowUI.form || 'line' });
        }
      }
    } else if (this.phase === 'live') {
      this.time += dt;
      const progress = this.time / this.duration;
      TlShowUI.update(dt, progress);
      this.avgSum += TlShowUI.hype * dt;
      this.danceRoutine(dt / TL_SPEED);
      for (const at of [0.5, 0.9]) {
        if (!this.moments.includes(at) && progress >= at) {
          this.moments.push(at);
          TlShowFx.fire('confetti');
          TlUI.pop('BIG MOMENT!', TlUI.W / 2, TlUI.H * 0.32, '#ffe066');
          TlAudio.sfxCheer();
        }
      }
      this.autoAct(dt);
      if (this.time >= this.duration) this.finale();
    } else if (this.phase === 'finale' || this.phase === 'results') {
      TlShowUI.update(dt, 1);
      this.time += dt;
      if (this.phase === 'finale' && this.time >= TL_SHOW.resultsDelay + 1) this.results();
    }
    this.place(dt, beat);
  },

  // The camera, everyone's place, the background and the effects' frame of reference.
  place(dt, beat) {
    // the calm shot of this phrase, or the Camera button's move for a few seconds, framed from where the
    // idols are now; it holds still while a finger drags
    if (!this.cam || !this.drag?.moved) {
      const b = Math.floor(this.time * this.bpm() / 60);
      let kind = this.phase === 'live' ? TL_SHOW_SHOTS[Math.floor(Math.max(0, b) / TL_SHOW_SHOT_BEATS) % TL_SHOW_SHOTS.length] : 'wide';
      let idol = 0;
      let rate = TL_SHOW_CAM.rate;
      if (this.camMove) {
        this.camMove.t -= dt;
        if (this.camMove.t <= 0) this.camMove = null;
        else { kind = this.camMove.kind; idol = this.camMove.i; rate = TL_SHOW_CAM.moveRate; }
      }
      const shot = this.shot(kind, this.mapping(true), idol);
      if (!this.cam) this.cam = { ...shot };
      const c = this.cam;
      const e = Math.min(1, dt * rate);
      for (const key of ['z', 'fx', 'fy', 'tx', 'ty']) c[key] += (shot[key] - c[key]) * e;
    }
    const m = this.mapping();
    this.map = m;
    const st = $('stage');
    const SW = TlUI.W;
    const SH = TlUI.H;
    const sx = st.offsetLeft;
    const sy = st.offsetTop;
    const scale = m.k * m.fit * m.z;
    const ease = Math.min(1, dt * 5);
    const feet = [];
    TL_IDOLS.forEach((_, i) => {
      const p = this.pos[i];
      const t = this.target[i];
      if (this.drag?.i !== i || !this.drag.moved) { p.x += (t.x - p.x) * ease; p.y += (t.y - p.y) * ease; }
      const [x, y] = m.view(p.x, p.y);
      const h = tlStageH(p.y) * scale;
      TlIdols.place(i, x - sx, y - sy, h);
      const [rx, ry] = m.rest(p.x, p.y);
      feet.push([(rx - sx) / SW, (ry - sy) / SH, h / m.z / SH]);
    });
    TlIdols.sortDepth();
    const bg = $('bg');
    if (bg.style.transform !== m.bgT) {
      bg.style.transformOrigin = `${m.cx.toFixed(1)}px ${m.cy.toFixed(1)}px`;
      bg.style.transform = m.bgT;
      TlUI.bgKey = 'show';    // written here: setPhase resets it on leaving
    }
    // where the effects stand (stage fractions, camera at rest) and the camera they are drawn through
    const sf = (ix, iy) => { const [x, y] = m.restSet(ix, iy); return [(x - sx) / SW, (y - sy) / SH]; };
    TlShowFx.spots = {
      front: [[...sf(400, 744), 1], [...sf(1200, 744), -1]],
      back: [sf(560, 640), sf(1040, 640)],
      beam: (dx) => sf(800 + dx, 30),
      lasers: [sf(190, 40), sf(1410, 40)],
      feet,
      wash: sf(800, 420),
      len: (tlStageH(742) * m.k * m.fit * 1.25) / SH,
    };
    TlShowFx.cam = { z: m.z, tx: (1 - m.z) * (m.cx - sx) + m.dx, ty: (1 - m.z) * (m.cy - sy) + m.dy };
    TlShowFx.update(dt / TL_SPEED, beat);
  },

  // ?autoplay: every couple of seconds the crowd's wish, else a random open button; now and then a
  // press on an idol (a solo) or a drag. &nowish: never the wished-for button; &fail: nothing at all.
  autoAct(dt) {
    if (!TL_AUTO || TL_Q.has('fail')) return;
    this.autoNext = (this.autoNext ?? 0) - dt;
    if (this.autoNext > 0) return;
    this.autoNext = 1.4 + Math.random() * 1.4;
    const wished = TlShowUI.wish && TlShowUI.button(TlShowUI.wish.key);
    const open = (rail) => [...$(rail).children].filter((b) => !b.classList.contains('locked') && !b.classList.contains('cooling') && !(TL_Q.has('nowish') && b === wished));
    const roll = Math.random();
    if (TlShowUI.wish && roll < 0.8 && !TL_Q.has('nowish')) TlMain.press(TlShowUI.button(TlShowUI.wish.key));
    else if (roll < 0.45 && open('fxRail').length) TlMain.press(tlPick(open('fxRail')));
    else if (roll < 0.8 && open('formRail').length) TlMain.press(tlPick(open('formRail')));
    else {
      const d = tlPick(TlIdols.list);
      const st = $('stage').getBoundingClientRect();
      const x = st.left + d.x;
      const y = st.top + d.y - d.h * 0.5;
      const ev = (type, dx) => document.elementFromPoint(x, y)?.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x + dx, clientY: y, pointerId: 9 }));
      ev('pointerdown', 0);
      if (Math.random() < 0.5) ev('pointermove', (Math.random() - 0.5) * TlUI.H * 0.3);
      ev('pointerup', 0);
    }
  },

  finale() {
    this.phase = 'finale';
    this.time = 0;
    this.drag = null;
    TlShowUI.finish();
    this.camMove = null;
    TL_IDOLS.forEach((_, i) => TlIdols.play(i, TL_SHOW.finalPose, false));
    TlShowFx.fire('confetti');
    TlAudio.sfxCheer();
    // stars from the average hype (Unity: ShowHype's average against starThresholds)
    const avg = this.avgSum / this.duration;
    const stars = TL_SHOW.starThresholds.filter((t) => avg >= t).length;
    const fans = Math.floor(TlShowUI.fans);
    // the one write: rewards, the next city (or a new tour), the prep reset (Unity ConcertCompletion)
    const c = TlRules.concert(TlSave.d);
    this.outcome = { stars, fans, city: c.city, ...TlSave.completeConcert(stars, fans) };
    TlUI.hud();
  },

  results() {
    this.phase = 'results';
    const o = this.outcome;
    const next = TlRules.concert(TlSave.d);
    const head = o.stars === 3 ? 'SUPERSTARS!' : o.stars >= 1 ? 'GREAT SHOW!' : 'SO CLOSE!';
    TlAudio.sfxNice();
    TlUI.popup(`<div class="title">${head}</div>
      ${TlUI.stars(o.stars)}
      <div class="rewards">
        <div class="reward"><img class="rwIco" src="live-show/assets/emotes/heart.png" alt="fans">${o.fans}</div>
        <div class="reward"><img class="rwIco" src="tour-loop/assets/ui/level.webp" alt="XP">+${o.xp}</div>
        <div class="reward"><i class="rwCoin"></i>+${o.coins}</div>
      </div>
      <button class="btn rsNextBtn" id="rsNext"><img src="${next.banner}" alt="">${next.city} &#9654;</button>`, {
      rsNext: () => { TlUI.closePopup(); this.leave(o.levelBefore); },
    });
    o.stars && [0, 1, 2].slice(0, o.stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
    if (TL_AUTO) TlMain.autoPress('rsNext', 2);
  },

  // Leaving (the results, or Home mid-show) stops everything the show started: the buttons and wish,
  // effects and particles, words still floating, the song; nothing carries into the Hub.
  stopAll() {
    this.phase = 'off';
    this.drag = null;
    this.camMove = null;
    TlShowUI.stop();
    TlShowFx.clear();
    TlFx.clear();
    $('pops').replaceChildren();
    $('countIn').classList.remove('show');
    TlAudio.stop(0.3);
  },
  leave(levelBefore) {
    this.stopAll();
    TlMain.afterLevel(levelBefore ?? TlSave.d.level, () => TlHub.enter());
  },
  // Home mid-show: nothing is written (Unity: leaving before the finale writes nothing).
  quit() {
    if (this.phase === 'results') return;
    if (this.phase === 'finale') { this.leave(this.outcome?.levelBefore); return; }
    TlUI.closePopup();
    this.stopAll();
    TlHub.enter();
  },
};

$('showHome').onclick = () => { TlAudio.sfxBack(); TlShow.quit(); };
