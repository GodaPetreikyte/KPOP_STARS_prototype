// life.js — the idols' own life in the hub (after the Initial idea's DormLife, dorm/life.js). Each one
// settles at a spot of the lounge (IS_HUB.spots) for a good while doing what that spot is for:
//   lounge  a calm resting loop, and now and then a little something (a stretch, a shy look) once;
//           two lounging idols near each other have a talk (bubbles in turn, facing each other);
//   hum     a singing idle, music notes floating up and a soft hummed phrase under the hub music;
//   dance   practising a move she has learned (or a basic one), at half energy.
// Only one strolls to another spot at a time, unhurried, with a soft step bob, facing the way she goes
// (the rig has no walk clip). After a concert each comes home in a mood (IS_MOOD): excited or tired.
// Per idol, IsLife.st[i].mode: 'act' (at her spot), 'walk', 'held' (the close-up has her) or 'show' (the
// jukebox has her). Positions are the room image's pixels; hub.js draws them.

const isRand = (a, b) => a + Math.random() * (b - a);
const isPick = (list) => list[Math.floor(Math.random() * list.length)];

const IsLife = {
  st: [],          // per idol: { mode, spot, act, x, y, face, until, accentAt, noteAt, humAt, walk, hop }
  t: 0,
  strollAt: 0,     // when the next one may set off for another spot
  chatAt: 0,
  talk: null,      // a talk going on: { a, b, left (bubbles), at, turn (0: a speaks, 1: b) }
  moods: [null, null, null],   // per idol: { kind: 'excited' | 'tired', left (s) } or null; kept between visits
  greeted: true,   // the moods' hello has been said
  emoteAt: 0,

  // Everyone at her own spot, doing its first thing.
  start() {
    this.t = 0;
    this.talk = null;
    this.strollAt = isRand(...IS_LIFE.strollGap);
    this.chatAt = isRand(4, 8);
    this.emoteAt = isRand(...IS_MOOD.emoteGap);
    const first = ['sofa', 'rug', 'pouf'];
    this.st = TL_IDOLS.map((_, i) => {
      const spot = IS_HUB.spots.find((s) => s.id === first[i]);
      return { mode: 'act', spot, act: null, x: spot.x, y: spot.y, face: 1, until: 0, accentAt: 0, noteAt: 0, humAt: 0, walk: null, hop: 0 };
    });
    this.st.forEach((s, i) => this.doAct(i, s.spot, i === 1 ? 'dance' : null));
    if (!this.greeted) this.greet();
  },

  // Her height at feet y (room px): smaller further back.
  height(y) {
    const R = TL_HUB_ROOM;
    return (R.idolH * (y - IS_HUB.horizon)) / (R.feetY - IS_HUB.horizon);
  },

  // The moves she may practise: learned ones, else the first lesson's.
  danceClip() {
    const learned = IsSave.d.learned.filter((m) => IS_MOVES[m]);
    return IS_MOVES[isPick(learned.length ? learned : IS_START_MOVES)].clips[0];
  },

  // ---- moods
  // After a concert: each idol excited or tired, more of them excited the more stars.
  setMood(stars) {
    const share = IS_MOOD.excitedShare[stars] ?? 0.5;
    this.moods = TL_IDOLS.map(() => ({ kind: Math.random() < share ? 'excited' : 'tired', left: IS_MOOD.sec }));
    // a great show has at least one bouncing, a rough one at least one worn out
    if (stars >= 3 && !this.moods.some((m) => m.kind === 'excited')) this.moods[1].kind = 'excited';
    if (stars <= 1 && !this.moods.some((m) => m.kind === 'tired')) this.moods[0].kind = 'tired';
    this.greeted = false;
  },
  clearMoods() { this.moods = [null, null, null]; this.greeted = true; },
  mood(i) { return this.moods[i]?.kind || null; },
  anyMood(kind) { return this.moods.some((m) => m?.kind === kind); },
  // Her clips and pace: her mood's, else the everyday ones.
  clips(i) {
    const m = IS_MOOD[this.mood(i)];
    return m ? { rest: m.rest, accents: m.accents, speed: m.speed } : { rest: IS_LIFE_CLIPS.rest, accents: IS_LIFE_CLIPS.accents, speed: 1 };
  },
  // Home from a concert: each says how she feels, one after another.
  greet() {
    this.greeted = true;
    let k = 0;
    this.moods.forEach((m, i) => {
      if (!m) return;
      const at = (1 + 1.1 * k++) * 1000;
      setTimeout(() => {
        if (!IsHub.on || this.st[i]?.mode !== 'act') return;
        IsHub.fxAt(i, 'bubble', isPick(IS_MOOD[m.kind].greet), 2.4);
        this.accent(i);
      }, at / IS_RATE);
    });
  },

  // ---- clips: blended slowly, so she shifts rather than snaps
  loop(i, clip, speed = 1) {
    TlIdols.play(i, clip, true, speed);
    const tr = TlIdols.state(i)?.tracks[0];
    if (tr) tr.mixDuration = IS_LIFE.mix;
  },
  // Her resting loop.
  rest(i) {
    const c = this.clips(i);
    this.loop(i, isPick(c.rest), c.speed);
  },
  // A little something once (or the given clip), then back to resting.
  accent(i, clip) {
    const c = this.clips(i);
    this.loop(i, clip || isPick(c.accents), c.speed);
    const st = TlIdols.state(i);
    if (!st) return;
    st.tracks[0].loop = false;
    const next = st.addAnimation(0, isPick(c.rest), true, 0);
    next.mixDuration = IS_LIFE.mix;
    next.timeScale = c.speed;
    this.st[i].accentAt = this.t + isRand(...IS_LIFE.accentEvery);
  },

  doAct(i, spot, act) {
    const s = this.st[i];
    const tired = this.mood(i) === 'tired';
    const acts = spot.acts.map((a) => (a === 'chat' ? 'lounge' : a));
    s.mode = 'act';
    s.spot = spot;
    s.act = tired ? 'lounge' : act || isPick(acts);
    s.until = this.t + isRand(...IS_LIFE.stay);
    s.accentAt = this.t + isRand(...IS_LIFE.accentEvery);
    s.noteAt = this.t + 0.8;
    s.humAt = this.t + 1.2;
    // she turns toward the room's middle
    s.face = s.x > TL_HUB_ROOM.w / 2 ? -1 : 1;
    this.resume(i);
  },
  // Back to what her spot is for.
  resume(i) {
    const s = this.st[i];
    if (s.act === 'dance') TlIdols.play(i, this.danceClip(), true, IS_LIFE.danceRate);
    else if (s.act === 'hum') this.loop(i, isPick(IS_LIFE_CLIPS.hum));
    else this.rest(i);
  },

  // Off to (x, y) room px; then: a spot to act at, or null (the jukebox's place: she waits there, 'show').
  walkTo(i, x, y, spot) {
    const s = this.st[i];
    const dist = Math.hypot(x - s.x, y - s.y);
    s.mode = 'walk';
    s.walk = { from: [s.x, s.y], to: [x, y], t: 0, dur: Math.max(0.5, dist / IS_LIFE.walkSpeed), spot };
    if (Math.abs(x - s.x) > 4) s.face = x > s.x ? 1 : -1;
    this.loop(i, this.mood(i) === 'excited' ? 'idles/idle happy' : IS_LIFE_CLIPS.walk);
  },
  freeSpots(i) {
    const taken = this.st.filter((s, k) => k !== i).map((s) => (s.mode === 'walk' ? s.walk.spot : s.spot));
    return IS_HUB.spots.filter((sp) => !taken.includes(sp) && sp !== this.st[i].spot);
  },

  // The close-up holds her (or lets her go: she carries on where she is for a while).
  hold(i, on) {
    const s = this.st[i];
    if (this.talk && (this.talk.a === i || this.talk.b === i)) this.talk = null;
    if (on) { s.mode = 'held'; return; }
    s.mode = 'act';
    s.until = Math.max(s.until, this.t + isRand(8, 14));
    s.accentAt = this.t + isRand(...IS_LIFE.accentEvery);
    this.resume(i);
  },
  // The jukebox: all three to their places on the rug ('show' once there), or back to their day.
  gather(on) {
    this.talk = null;
    if (on) {
      IS_HUB.rug.forEach(([x, y], i) => this.walkTo(i, x, y, null));
      return;
    }
    this.st.forEach((s, i) => {
      s.spot = null;
      const sp = isPick(this.freeSpots(i));
      this.walkTo(i, sp.x, sp.y, sp);
    });
  },

  update(dt) {
    this.t += dt;
    this.st.forEach((s, i) => {
      if (s.mode === 'walk') {
        const w = s.walk;
        w.t += dt;
        const f = Math.min(1, w.t / w.dur);
        const e = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
        s.x = w.from[0] + (w.to[0] - w.from[0]) * e;
        s.y = w.from[1] + (w.to[1] - w.from[1]) * e;
        s.hop = f < 1 ? Math.abs(Math.sin(Math.PI * IS_LIFE.steps * w.t)) * IS_LIFE.stepShare : 0;
        if (f >= 1) {
          s.hop = 0;
          if (w.spot) this.doAct(i, w.spot);
          else { s.mode = 'show'; s.face = 1; TlIdols.play(i, 'idles/idle happy', true); }
        }
        return;
      }
      if (s.mode !== 'act') return;
      const talking = this.talk && (this.talk.a === i || this.talk.b === i);
      if (s.act === 'lounge' && !talking && this.t >= s.accentAt) this.accent(i);
      if (s.act === 'hum') {
        if (this.t >= s.noteAt) { s.noteAt = this.t + IS_LIFE.noteSec; IsHub.fxAt(i, 'note', isPick(['♪', '♫', '♬'])); }
        if (this.t >= s.humAt) { s.humAt = this.t + IS_LIFE.humSec; IsHub.hum(i); }
      }
    });
    this.stroll();
    this.moodStep(dt);
    if (this.talk) this.talkStep();
    else if (this.t >= this.chatAt) this.chat();
  },

  // One at a time, now and then, one who has been at her spot long enough moves to another.
  stroll() {
    if (this.t < this.strollAt || this.st.some((s) => s.mode === 'walk')) return;
    const ready = this.st.map((s, i) => i).filter((i) => {
      const s = this.st[i];
      const talking = this.talk && (this.talk.a === i || this.talk.b === i);
      return s.mode === 'act' && this.t >= s.until && !talking && this.mood(i) !== 'tired';
    });
    if (!ready.length) return;
    const i = isPick(ready);
    const sp = isPick(this.freeSpots(i));
    this.strollAt = this.t + isRand(...IS_LIFE.strollGap);
    if (sp) this.walkTo(i, sp.x, sp.y, sp);
  },

  // Moods wear off in the hub; meanwhile one of them says how she feels now and then.
  moodStep(dt) {
    this.moods.forEach((m, i) => {
      if (!m) return;
      m.left -= dt;
      if (m.left > 0) return;
      this.moods[i] = null;
      if (this.st[i]?.mode !== 'act') return;
      if (m.kind === 'tired') IsHub.fxAt(i, 'bubble', IS_MOOD.tired.rested, 2.2);
      this.resume(i);
    });
    if (this.t < this.emoteAt) return;
    this.emoteAt = this.t + isRand(...IS_MOOD.emoteGap);
    const who = this.st.map((s, i) => i).filter((i) => this.mood(i) && this.st[i].mode === 'act' && !(this.talk && (this.talk.a === i || this.talk.b === i)));
    if (!who.length) return;
    const i = isPick(who);
    IsHub.fxAt(i, 'bubble', isPick(IS_MOOD[this.mood(i)].says), 2.2);
    if (this.st[i].act === 'lounge') this.accent(i);
  },

  // Two lounging idols near each other turn to each other and talk: bubbles in turn.
  chat() {
    this.chatAt = this.t + isRand(...IS_LIFE.chatGap);
    const ok = (s) => s.mode === 'act' && s.act === 'lounge';
    const near = [];
    for (let a = 0; a < this.st.length; a++) {
      for (let b = a + 1; b < this.st.length; b++) {
        const A = this.st[a];
        const B = this.st[b];
        if (ok(A) && ok(B) && Math.abs(A.x - B.x) < IS_LIFE.chatNear) near.push([a, b]);
      }
    }
    if (!near.length) return;
    const [a, b] = isPick(near);
    const A = this.st[a];
    const B = this.st[b];
    A.face = B.x > A.x ? 1 : -1;
    B.face = -A.face;
    const left = Math.round(isRand(...IS_LIFE.chatLines));
    this.talk = { a, b, left, at: this.t + 0.4, turn: Math.random() < 0.5 ? 0 : 1 };
    // nobody leaves in the middle of a talk
    A.until = Math.max(A.until, this.t + left * IS_LIFE.chatEvery + 4);
    B.until = Math.max(B.until, this.t + left * IS_LIFE.chatEvery + 4);
  },
  talkStep() {
    const T = this.talk;
    const ok = (k) => this.st[k].mode === 'act' && this.st[k].act === 'lounge';
    if (!ok(T.a) || !ok(T.b)) { this.talk = null; return; }
    if (this.t < T.at) return;
    const i = T.turn ? T.b : T.a;
    const m = this.mood(i);
    const line = m && Math.random() < 0.4 ? isPick(IS_MOOD[m].says) : isPick(IS_CHAT);
    IsHub.fxAt(i, 'bubble', line, IS_LIFE.chatEvery + 0.3);
    if (Math.random() < 0.6) this.accent(i, isPick(IS_LIFE_CLIPS.talk));
    T.turn = 1 - T.turn;
    T.at = this.t + IS_LIFE.chatEvery;
    if (--T.left <= 0) {
      this.talk = null;
      this.st[T.a].accentAt = this.st[T.b].accentAt = this.t + isRand(...IS_LIFE.accentEvery);
    }
  },
};
