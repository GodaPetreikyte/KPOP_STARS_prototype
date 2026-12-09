// closeup.js — tap an idol in the hub to call her up close (after the Initial idea's DormCloseup,
// dorm/closeup.js): the camera pushes in on her face, the other two dim, she says hi, and the bar along
// the bottom has what to do with her:
//   High five   she raises her hand and a ring closes onto it: tap as it closes (IS_CLOSEUP.five*);
//   Hand heart  she makes a finger heart and hearts float up;
//   Pose        she strikes the next pose and the camera flashes;
//   Back        the camera pulls back and she carries on with her day.
// Each one done well is a friendship heart for her (IsSave.addBond), shown on her name tag. The rig has
// no high-five or hand-heart clip: the nearest poses stand in (IS_LIFE_CLIPS).

const IsCloseup = {
  i: null,          // the idol up close, or null
  five: null,       // a high five waiting for the tap: { t }
  busyUntil: 0,     // her current action plays until then (seconds of IsLife.t); the bar waits
  poseTurn: 0,

  init() {
    $('cuFive').onclick = () => this.highFive();
    $('cuHeart').onclick = () => this.heart();
    $('cuPose').onclick = () => this.pose();
    $('cuBack').onclick = () => { TlAudio.sfxBack(); this.close(); };
  },

  reset() {
    if (this.five) this.endFive();
    this.i = null;
    this.five = null;
    $('scrHub').classList.remove('close');
    $('fiveRing').classList.remove('on');
  },

  open(i) {
    if (this.i != null) return;
    this.i = i;
    this.five = null;
    // the room's bubbles and notes stay where they were while the camera zooms: clear them
    for (const el of [...$('hubFx').children]) el.remove();
    this.busyUntil = IsLife.t + 1.2;
    IsLife.hold(i, true);
    IsLife.st[i].face = 1;
    TlIdols.play(i, IS_LIFE_CLIPS.giggle, false);
    TlIdols.state(i)?.addAnimation(0, 'idles/idle happy', true, 0);
    $('scrHub').classList.add('close');
    $('cuBar').style.setProperty('--c', TL_IDOLS[i].color);
    this.renderName(`Hi! I’m ${TL_IDOLS[i].name}!`);
    TlAudio.sfxWhoosh();
    TlAudio.sfxNice();
  },
  close() {
    if (this.i == null) return;
    const i = this.i;
    this.reset();
    IsLife.hold(i, false);
  },

  renderName(line) {
    const def = TL_IDOLS[this.i];
    $('cuName').innerHTML = `<b style="--c:${def.color}">${def.name}</b><small>&#10084; ${IsSave.d.bond[def.id] || 0}</small>${line ? `<p>${line}</p>` : ''}`;
    tlReplay($('cuName'), 'on');
  },
  ready() { return this.i != null && !this.five && IsLife.t >= this.busyUntil; },
  // A friendship heart for her, with a pop at her face.
  bond(word) {
    const def = TL_IDOLS[this.i];
    IsSave.addBond(def.id, 1);
    this.renderName(word);
    const b = IsHub.idolBox(this.i);
    TlFx.burst(b.x, b.y - b.h * 0.8, def.color, 16);
  },
  // A still pose (it keys only some bones; the rig poses from its setup pose every frame, TlIdols.ownUpdate).
  still(clip) { TlIdols.play(this.i, clip, true); },
  // Back to her happy idle after `sec`.
  settle(sec) {
    const i = this.i;
    this.busyUntil = IsLife.t + sec;
    setTimeout(() => { if (this.i === i && !this.five) TlIdols.play(i, 'idles/idle happy', true); }, (sec * 1000) / IS_RATE);
  },

  // ---- High five: her hand up, the ring closing on it; the tap is judged against the close
  highFive() {
    if (!this.ready()) return;
    TlAudio.sfxTap();
    this.still(IS_LIFE_CLIPS.handUp);
    this.five = { t: 0 };
    $('fiveRing').classList.add('on');
    this.renderName('High five!');
  },
  // Where her raised palm is on screen (IS_LIFE_CLIPS.handUp: her right hand, our left, above her head;
  // measured on a screenshot as shares of her height).
  handAt() {
    const b = IsHub.idolBox(this.i);
    return [b.x - b.h * 0.2, b.y - b.h * 0.9];
  },
  tap() {
    if (!this.five) return;
    const off = this.five.t - IS_CLOSEUP.fiveSec;
    const [x, y] = this.handAt();
    if (Math.abs(off) <= IS_CLOSEUP.fiveOk) {
      const perfect = Math.abs(off) <= IS_CLOSEUP.fivePerfect;
      TlAudio.noise(0.12, 0.5, 2600);
      TlAudio.tone(180, 0.12, 'sine', 0.35, 0, 0.5);
      if (perfect) TlAudio.sfxSparkle();
      TlFx.burst(x, y, '#ffe066', perfect ? 26 : 14);
      TlUI.pop(perfect ? 'PERFECT HIGH FIVE!' : 'High five!', x, y - TlUI.H * 0.08, perfect ? '#ffe066' : '#fff');
      this.endFive();
      TlIdols.play(this.i, IS_LIFE_CLIPS.giggle, true);
      this.bond(perfect ? 'Yay! Perfect!' : 'Yay!');
      this.settle(1.6);
    } else if (off < 0) {
      TlAudio.sfxBack();
      TlUI.pop('Wait for the ring!', x, y - TlUI.H * 0.08, '#ffd0f0');
    }
  },
  endFive() {
    this.five = null;
    $('fiveRing').classList.remove('on');
  },

  // ---- Hand heart: her finger heart, hearts floating up
  heart() {
    if (!this.ready()) return;
    TlAudio.sfxTap();
    this.still(IS_LIFE_CLIPS.heart);
    const b = IsHub.idolBox(this.i);
    for (let k = 0; k < 7; k++) {
      setTimeout(() => {
        if (this.i == null) return;
        const el = document.createElement('i');
        el.className = 'hubHeart';
        el.style.left = `${b.x + (Math.random() - 0.5) * b.h * 0.3}px`;
        el.style.top = `${b.y - b.h * 0.62}px`;
        el.style.setProperty('--dx', `${(Math.random() - 0.5) * 14}cqh`);
        $('hubFx').appendChild(el);
        setTimeout(() => el.remove(), 1700);
        TlAudio.tone(1047 + k * 120, 0.15, 'sine', 0.06);
      }, (k * 140) / IS_RATE);
    }
    this.bond('Love you!');
    this.settle(2.2);
  },

  // ---- Pose: the next pose, a camera flash
  pose() {
    if (!this.ready()) return;
    const clip = IS_LIFE_CLIPS.poses[this.poseTurn++ % IS_LIFE_CLIPS.poses.length];
    this.still(clip);
    setTimeout(() => {
      if (this.i == null) return;
      TlUI.flash('cutFlash', 'on');
      TlAudio.noise(0.08, 0.3, 3500);
      TlAudio.tone(2400, 0.05, 'square', 0.05);
    }, 250 / IS_RATE);
    this.bond(['Say cheese!', 'Cute?', 'Star pose!', 'Wink!'][(this.poseTurn - 1) % 4]);
    this.settle(1.8);
  },

  update(dt) {
    if (this.i == null) return;
    const bar = $('cuBar');
    bar.classList.toggle('busy', !this.ready());
    if (!this.five) return;
    this.five.t += dt;
    const f = this.five.t / IS_CLOSEUP.fiveSec;
    const [x, y] = this.handAt();
    const ring = $('fiveRing');
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.setProperty('--s', Math.max(1, 3 - 2 * f).toFixed(3));
    ring.classList.toggle('hot', Math.abs(this.five.t - IS_CLOSEUP.fiveSec) <= IS_CLOSEUP.fiveOk);
    if (this.five.t > IS_CLOSEUP.fiveSec + IS_CLOSEUP.fiveOk) {
      TlAudio.sfxMiss();
      TlUI.pop('Too slow!', x, y - TlUI.H * 0.08, '#ffd0f0');
      this.endFive();
      this.renderName('Again?');
      this.settle(0.4);
    }
  },

  state() {
    return this.i == null ? null : { idol: TL_IDOLS[this.i].id, five: this.five ? +this.five.t.toFixed(2) : null, ready: this.ready() };
  },
};
