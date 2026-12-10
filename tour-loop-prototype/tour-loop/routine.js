// routine.js — Dance Routine: fill the routine's steps with learned moves. How many steps are open comes
// from the learned-move count (RoutineSlotRules: 3 moves -> 3 steps, 6 -> 4, 9 -> 5). Tapping a move puts
// it in the first empty step, tapping a step clears it. Test Play dances the routine in order.

// cqh; the idols fill the room between the panels, feet just above the step slots (which start at ~79)
const TL_ROUTINE_VIEW = { feet: 78, h: 66, gap: 27 };

const TlRoutine = {
  playing: null,     // { step, left } while Test Play runs

  enter() {
    TlUI.setPhase('routine');
    TlAudio.play(TL_SONGS[TL_CONCERT_SONG].key);
    TlIdols.setRendering(true);
    TL_IDOLS.forEach((def, i) => { TlIdols.applyLook(i, TlSave.d.looks[def.id]); TlIdols.idle(i); });
    this.playing = null;
    this.normalize();
    this.layout();
    this.render();
  },

  // The saved routine has one entry per open step ('' = empty).
  normalize() {
    const n = TlRules.slotCount(TlSave.d);
    const r = TlSave.d.prep.routine.slice(0, n);
    while (r.length < n) r.push('');
    if (r.join() !== TlSave.d.prep.routine.join()) TlSave.setRoutine(r);
  },

  layout() {
    if (document.body.dataset.phase !== 'routine') return;
    const u = TlUI.H / 100;
    const v = TL_ROUTINE_VIEW;
    // between the two panels (their inner edges, with a margin); on narrow screens the band closes up,
    // then shrinks, so nobody stands behind a panel (__game.routineOverlaps() checks)
    const left = $('routineMoves').offsetLeft + $('routineMoves').offsetWidth + 1.5 * u;
    const right = $('routineSide').offsetLeft - 1.5 * u;
    const cx = (left + right) / 2;
    let h = v.h * u;
    let gap = v.gap * u;
    const width = () => 2 * gap + h * 0.34;
    if (width() > right - left) gap = Math.max(h * 0.3, (right - left - h * 0.34) / 2);
    if (width() > right - left) { const k = (right - left) / width(); h *= k; gap *= k; }
    TL_IDOLS.forEach((_, i) => TlIdols.place(i, cx + (i - 1) * gap, (v.feet - (i === 1 ? 0 : 3)) * u, i === 1 ? h : h * 0.94));
    TlIdols.sortDepth();
  },

  // Rect pairs that overlap among the idols' bodies, the panels, the steps and the title (tests).
  overlaps() {
    const s = $('stage').getBoundingClientRect();
    const rect = (el) => { const b = el.getBoundingClientRect(); return [b.left - s.left, b.top - s.top, b.right - s.left, b.bottom - s.top]; };
    const ui = ['routineMoves', 'routineSide', 'routineSlots', 'routineTitle', 'routineHome', 'hud'].map((id) => [id, rect($(id))]);
    const out = [];
    for (const d of TlIdols.list) {
      const A = [d.x - d.h * 0.17, d.y - d.h * 0.98, d.x + d.h * 0.13, d.y];
      for (const [n, B] of ui) if (A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3]) out.push(`idol${d.i}/${n}`);
    }
    return out;
  },

  render() {
    const d = TlSave.d;
    const n = TlRules.slotCount(d);
    const routine = d.prep.routine;
    $('rmGrid').innerHTML = TL_MOVE_ORDER.map((m) => (d.learned.includes(m)
      ? `<button class="rm" data-m="${m}">${TlUI.glyph(m)}${TL_MOVES[m].name}</button>`
      : '<div class="rm locked"><i></i>Not learned</div>')).join('');
    for (const b of $('rmGrid').querySelectorAll('button')) b.onclick = () => this.add(b.dataset.m);
    const slots = [];
    for (let i = 0; i < TL_MAX_SLOTS; i++) {
      if (i < n) {
        const m = routine[i];
        slots.push(m
          ? `<button class="slot filled ${this.playing?.step === i ? 'playing' : ''}" data-i="${i}"><em>${i + 1}</em>${TlUI.glyph(m)}${TL_MOVES[m].name}</button>`
          : `<button class="slot" data-i="${i}"><em>${i + 1}</em>Add a<br>move</button>`);
      } else {
        const need = TL_SLOT_UNLOCKS.find((u) => u.slots >= i + 1);
        slots.push(`<div class="slot locked"><em>${i + 1}</em>Learn ${need ? need.learned : '?'} moves</div>`);
      }
    }
    $('routineSlots').innerHTML = slots.join('');
    for (const b of $('routineSlots').querySelectorAll('button')) b.onclick = () => this.clear(+b.dataset.i);
    const filled = routine.filter(Boolean).length;
    const next = TlRules.nextSlotNeed(d);
    $('routineInfo').innerHTML = n === 0
      ? 'Learn <b>3 moves</b> in Dance Practice to open the routine.'
      : `Build the dance your band performs on stage. <b style="color:#ffe066">${filled}/${n}</b> steps filled.${next ? ` Learn <b>${next.learned}</b> moves to open step ${next.slots}.` : ''}`;
    $('btnRandom').classList.toggle('off', n === 0);
    $('btnTest').classList.toggle('off', filled === 0);
    $('btnTest').innerHTML = this.playing ? '&#9632; Stop' : '&#9654; Test Play';
    const done = $('btnRoutineDone');
    done.innerHTML = n === 0 ? 'Dance Practice' : '&#10003; Done';
  },

  add(m) {
    const r = TlSave.d.prep.routine.slice();
    const i = r.indexOf('');
    if (i < 0) {
      TlAudio.sfxNo();
      TlUI.pop('Tap a step to swap it', TlUI.W / 2, TlUI.H * 0.72, '#ffe066');
      return;
    }
    r[i] = m;
    TlSave.setRoutine(r);
    TlAudio.sfxWear();
    if (!this.playing) TL_IDOLS.forEach((_, k) => TlIdols.playMove(k, m));
    if (!r.includes('')) TlUI.pop('ROUTINE READY!', TlUI.W / 2, TlUI.H * 0.2, '#ffe066');
    this.render();
  },
  clear(i) {
    const r = TlSave.d.prep.routine.slice();
    if (!r[i]) { TlAudio.sfxTap(); return; }
    r[i] = '';
    TlSave.setRoutine(r);
    TlAudio.sfxBack();
    this.render();
  },
  randomize() {
    const d = TlSave.d;
    const n = TlRules.slotCount(d);
    if (!n) { TlAudio.sfxNo(); return; }
    const r = [];
    for (let i = 0; i < n; i++) {
      const pool = d.learned.filter((m) => m !== r[i - 1]);
      r.push(pool[Math.floor(Math.random() * pool.length)] || d.learned[0]);
    }
    TlSave.setRoutine(r);
    TlAudio.sfxWear();
    this.render();
  },

  test() {
    if (this.playing) { this.stopTest(); return; }
    if (!TlSave.d.prep.routine.some(Boolean)) { TlAudio.sfxNo(); return; }
    this.playing = { step: -1, left: 0 };
    this.render();
  },
  stopTest() {
    this.playing = null;
    TL_IDOLS.forEach((_, i) => TlIdols.idle(i));
    this.render();
  },
  tick() {
    const p = this.playing;
    if (!p || document.body.dataset.phase !== 'routine') return;
    if (TlIdols.timeLeft(TL_LEAD) > 0.05 && p.step >= 0) return;
    const r = TlSave.d.prep.routine;
    let s = p.step + 1;
    while (s < r.length && !r[s]) s++;
    if (s >= r.length) { this.stopTest(); return; }
    p.step = s;
    TL_IDOLS.forEach((_, i) => TlIdols.playMove(i, r[s]));
    this.render();
  },
};

$('routineHome').onclick = () => { TlAudio.sfxBack(); TlRoutine.playing = null; TlHub.enter(); };
$('btnRandom').onclick = () => TlRoutine.randomize();
$('btnTest').onclick = () => { TlAudio.sfxTap(); TlRoutine.test(); };
$('btnRoutineDone').onclick = () => {
  TlAudio.sfxTap();
  TlRoutine.playing = null;
  if (TlRules.slotCount(TlSave.d) === 0) TlPractice.enterPicker();
  else TlHub.enter();
};
