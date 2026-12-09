// hub.js — the Hub in the daylight lounge: Luna, Mina and Sora on the floor in front of the rug, each
// with her name plate under her feet (a gold star once she is stage ready) and a small column of her
// styling icons (hair, make-up, outfit, ticked once styled for this concert) beside her head. The right
// panel holds the next concert (city, theme) and the ways on: Dance Practice, Dance Routine and Go Live
// (locked until ConcertReadiness says the concert is ready). Tap an idol, her plate or an icon to style
// her (an icon opens that category).
//
// The idols stand in the room image's own coordinates (TL_HUB_ROOM), mapped through the cover fit the
// room is drawn with, so their feet are on its floor at every aspect and they scale with it; across,
// the group is centred in the room the panel leaves, and on narrow screens closes up (then shrinks) so
// nothing reaches the panel (__game.hubOverlaps() checks).

const TL_HUB_PANEL = 52;          // cqh: the right panel's width plus its margins
const TL_HUB_ICON = 0.095;        // a styling icon's size, share of her height
const TL_HUB_ICON_X = 0.12;       // the icon column's left edge right of her centre, share of her height
const TL_HUB_MIN_GAP = 0.34;      // the closest the idols stand on a narrow screen, share of her height
const TL_HUB_CATS = ['hair', 'makeup', 'outfit'];
const TL_HUB_HINT_MS = 3800;     // a locked Go Live's hint: two of the hand's taps (TlHand.tap, 1.9 s each)

const TlHub = {
  r: null,

  enter() {
    this.clearHint();
    TlPractice.stop();
    TlUI.setPhase('hub');
    TlAudio.play(TL_HUB_MUSIC);
    TlIdols.setRendering(true);
    TL_IDOLS.forEach((def, i) => {
      TlIdols.applyLook(i, TlSave.d.looks[def.id]);
      TlIdols.idle(i);
    });
    this.refresh();
    this.layout();
  },

  // Where the room's point (x, y) (its pixels) is on the stage.
  room() {
    const R = TL_HUB_ROOM;
    const st = $('stage');
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = Math.max(W / R.w, H / R.h);
    const ox = (W - R.w * k) / 2 - st.offsetLeft;
    const oy = (H - R.h * k) * R.posY - st.offsetTop;
    return { k, at: (x, y) => [ox + x * k, oy + y * k] };
  },

  layout() {
    if (document.body.dataset.phase !== 'hub') return;
    const u = TlUI.H / 100;
    const R = TL_HUB_ROOM;
    const { k, at } = this.room();
    const left = 3 * u;
    // the panel's real left edge (a host build moves it), else its usual place (a hidden page has no layout)
    const pr = $('hubPanel').getBoundingClientRect();
    const right = pr.width ? pr.left - $('stage').getBoundingClientRect().left - 3 * u : TlUI.W - TL_HUB_PANEL * u;
    const free = right - left;
    let h = R.idolH * k;
    let gap = R.spacing * k;
    // the group's width: two gaps, half a body each side and the icon column on the right; on a narrow
    // screen the idols close up first (down to TL_HUB_MIN_GAP of their height), and only then shrink
    const width = (g, hh) => 2 * g + hh * (0.33 + TL_HUB_ICON + 0.05);
    if (width(gap, h) > free) gap = Math.max(h * TL_HUB_MIN_GAP, (free - h * (0.38 + TL_HUB_ICON)) / 2);
    if (width(gap, h) > free) { const s = free / width(gap, h); h *= s; gap *= s; }
    const cx = left + free / 2 - h * TL_HUB_ICON / 2;
    const feet = at(0, R.feetY)[1];
    const plates = $('idolPlates').children;
    const icons = $('idolIcons').children;
    TL_IDOLS.forEach((_, i) => {
      const x = cx + (i - 1) * gap;
      TlIdols.place(i, x, feet, h);
      const p = plates[i];
      if (p) { p.style.left = `${x}px`; p.style.top = `${feet + 0.8 * u}px`; }
      const c = icons[i];
      if (c) {
        c.style.left = `${x + h * TL_HUB_ICON_X}px`;
        c.style.top = `${feet - h * 0.93}px`;
        c.style.setProperty('--s', `${h * TL_HUB_ICON}px`);
      }
    });
    TlIdols.sortDepth();
  },

  refresh() {
    const d = TlSave.d;
    const r = this.r = TlRules.readiness(d);
    const c = TlRules.concert(d);
    TlUI.hud();
    $('idolPlates').innerHTML = TL_IDOLS.map((def, i) => {
      const s = r.idols[i];
      return `<button class="hubPlate${s.ready ? ' ready' : ''}" data-i="${i}" style="--c:${def.color}">${def.name}${s.ready ? '<i class="readyStar"></i>' : ''}</button>`;
    }).join('');
    $('idolIcons').innerHTML = TL_IDOLS.map((def, i) => {
      const s = r.idols[i];
      return `<div class="hubIcons" data-i="${i}">${TL_HUB_CATS.map((k) =>
        `<button class="hubIco${s[k] ? ' done' : ''}" data-i="${i}" data-c="${k}"><img src="tour-loop/assets/ui/${k}.webp" alt="${k}"></button>`).join('')}${
        s.themed ? `<i class="hubTheme" style="background-color:${c.theme.color}" title="${c.theme.label}"></i>` : ''}</div>`;
    }).join('');
    for (const b of $('idolPlates').children) b.onclick = () => { TlAudio.sfxTap(); TlStyle.enter(+b.dataset.i); };
    for (const b of $('idolIcons').querySelectorAll('.hubIco')) b.onclick = () => { TlAudio.sfxTap(); TlStyle.enter(+b.dataset.i, b.dataset.c); };
    // the panel: the next concert, then the ways on
    tlBanner($('ccBanner'), c, `${c.city} · ${c.cityIndex + 1}/${TL_TOUR_CITIES}`);
    const nm = $('ccName');
    nm.textContent = c.theme.concert;
    nm.style.background = c.theme.color;
    $('ccBonus').innerHTML = `Bonus: wear <span style="color:${c.theme.color}">${c.theme.label}</span>`;
    $('hbPracticeSub').textContent = TlRules.hasNewLesson(d) ? 'NEW lesson!' : `${d.learned.length}/${TL_MOVE_ORDER.length} moves`;
    const li = this.leastReady();
    $('hbStyleSub').textContent = r.allReady ? 'All 3 ready!' : `${TL_IDOLS[li].name} ${r.idols[li].n}/3`;
    $('btnStyle').classList.toggle('done', r.allReady);
    $('btnPractice').classList.toggle('isNew', TlRules.hasNewLesson(d));
    $('hbRoutineSub').textContent = !r.hasMoves ? 'Learn 3 moves first' : r.routineDone ? 'Ready!' : `${r.filled}/${r.slots} steps`;
    $('btnRoutine').classList.toggle('done', r.routineDone);
    const go = $('goLive');
    go.classList.toggle('locked', !r.concertReady);
    go.classList.toggle('ready', r.concertReady);
    $('goLiveTxt').textContent = r.concertReady ? 'GO LIVE!' : 'Get ready';
  },

  leastReady() {
    const r = this.r || TlRules.readiness(TlSave.d);
    let best = 0;
    r.idols.forEach((s, i) => { if (s.n < r.idols[best].n) best = i; });
    return best;
  },

  // A locked Go Live shakes no and points at what is still missing: that button bounces inside a
  // pulsing glow ring while the hand taps it twice; for Style, the least-ready idol's unstyled icons
  // pulse too. Tapping again restarts it.
  hintNext() {
    const r = this.r;
    const target = !r.allReady ? $('btnStyle') : !r.hasMoves ? $('btnPractice') : $('btnRoutine');
    const icons = target.id === 'btnStyle'
      ? [...$('idolIcons').querySelectorAll(`.hubIco[data-i="${this.leastReady()}"]:not(.done)`)] : [];
    this.clearHint();
    const go = $('goLive');
    void go.offsetWidth;   // restart the animations on a repeat tap
    go.classList.add('nope');
    target.classList.add('hint');
    for (const el of icons) el.classList.add('hint');
    TlUI.handAt(target);
    this.handTimer = setTimeout(() => {
      this.clearHint();
      if (document.body.dataset.phase === 'hub') TlUI.hand(null);
    }, TL_HUB_HINT_MS);
  },
  clearHint() {
    clearTimeout(this.handTimer);
    for (const el of document.querySelectorAll('#scrHub .hint, #scrHub .nope')) el.classList.remove('hint', 'nope');
  },

  tap(x, y) {
    for (let i = 0; i < TL_IDOLS.length; i++) {
      if (TlIdols.hit(i, x, y)) { TlAudio.sfxTap(); TlStyle.enter(i); return; }
    }
  },

  // Rect pairs that overlap among the Hub's plates, icon columns, idols' bodies, the panel and the HUD
  // (tests: none should).
  overlaps() {
    const s = $('stage').getBoundingClientRect();
    const rect = (el) => { const b = el.getBoundingClientRect(); return [b.left - s.left, b.top - s.top, b.right - s.left, b.bottom - s.top]; };
    const items = [['panel', rect($('hubPanel'))], ['hud', rect($('hud'))]];
    [...$('idolPlates').children].forEach((el, i) => items.push([`plate${i}`, rect(el)]));
    [...$('idolIcons').children].forEach((el, i) => items.push([`icons${i}`, rect(el)]));
    TlIdols.list.forEach((d) => items.push([`idol${d.i}`, [d.x - d.h * 0.17, d.y - d.h * 0.98, d.x + d.h * 0.13, d.y]]));
    const out = [];
    for (let a = 0; a < items.length; a++) {
      for (let b = a + 1; b < items.length; b++) {
        const [na, A] = items[a];
        const [nb, B] = items[b];
        if (na.slice(-1) === nb.slice(-1) && /\d$/.test(na)) continue;   // an idol's own plate and icons
        if (/^idol/.test(na) && /^idol/.test(nb)) continue;
        if (A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3]) out.push(`${na}/${nb}`);
      }
    }
    for (const [n, A] of items) if (A[0] < 0 || A[1] < 0 || A[2] > s.width + 0.5 || A[3] > s.height + 0.5) out.push(`${n} off stage`);
    return out;
  },
};

// Settings (top left): a popup with the Music and Sound FX switches; each flips in place and is saved.
const TL_SOUND_ROWS = [['music', 'Music'], ['sfx', 'Sound FX']];
$('hubSettings').onclick = () => {
  TlAudio.sfxTap();
  const rows = TL_SOUND_ROWS.map(([k, label]) =>
    `<button class="sndRow${TlSave.d.sound[k] ? ' on' : ''}" id="snd_${k}"><i class="sndIco ${k}"></i><span>${label}</span><b class="sndSw"></b></button>`).join('');
  const handlers = { sndOk: () => TlUI.closePopup() };
  for (const [k] of TL_SOUND_ROWS) {
    handlers[`snd_${k}`] = () => {
      const on = !TlSave.d.sound[k];
      TlSave.setSound(k, on);
      TlAudio.applySound();
      $(`snd_${k}`).classList.toggle('on', on);
      if (k === 'sfx' && on) TlAudio.sfxTap();   // the tap sound before this one was muted
    };
  }
  TlUI.popup(`<div class="title">Settings</div><div class="sndRows">${rows}</div>
    <div class="popBtns"><button class="btn" id="sndOk">OK</button></div>`, handlers);
};

$('btnPractice').onclick = () => { TlAudio.sfxTap(); TlPractice.enterPicker(); };
// Style opens on the idol with the lowest readiness (the first in the lineup on a tie)
$('btnStyle').onclick = () => { TlAudio.sfxTap(); TlStyle.enter(TlHub.leastReady()); };
$('btnRoutine').onclick = () => { TlAudio.sfxTap(); TlRoutine.enter(); };
$('goLive').onclick = () => {
  if (!TlHub.r.concertReady) { TlAudio.sfxNo(); TlHub.hintNext(); return; }
  TlAudio.sfxTap();
  TlShow.enter();
};
