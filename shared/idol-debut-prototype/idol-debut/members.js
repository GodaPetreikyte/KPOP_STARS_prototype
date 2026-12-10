// members.js — pick 2 members out of 5: Mina, Luna, Sora and two new girls (IDB_CANDIDATES) stand in a
// slight arc on the daylight dance studio's floor, about two thirds of the screen tall. A tap on a girl
// picks her: a spotlight and a ring light her up, she steps forward and cheers, her tag fills with her
// colour and her initial fills a slot beside Next; once two are picked the others dim. She says hello
// too: her bio card (the
// Unity Hub's) opens beside her, "Hi <leader>, I'm <name>!", her role, a line, her likes and dislikes,
// with the likes she shares with the player's idol marked. A tap on a picked girl lets her go; a third
// pick lets the first one go, so it never blocks. The made-up girls never wear the leader's haircut or
// outfit (idbCandidateLook). With two picked, Next lines the group up: the player's idol in front as
// LEADER, the two behind her either side, then Next goes on to naming the group.

const IDB_BIO_SEC = 7;   // the bio card closes by itself after this
// The studio (move-sketch's dance_studio_daylight.webp) and where the five stand in it, in its pixels
// at 1600 wide: a slight arc on the wooden floor (the wall meets it at y ~560), the middle girl a step
// back. Drawn with object-position 50% 100% here, so a wide screen keeps the floor. Their height is
// capped to IDB_MB_MAX_H of the screen (the Unity IdolLineupLayout idea: they fit the stage rect).
const IDB_MB_ROOM = { w: 1600, h: 900.4, posY: 1, cx: 800, step: 225, ys: [812, 792, 776, 792, 812], hs: [600, 585, 570, 585, 600] };
const IDB_MB_MAX_H = 0.68;
const IDB_MB_FEET_MAX = 0.86;   // share of the screen height
const IDB_MB_HEAD_MIN = 0.2;
const IDB_MB_FORWARD = 0.03;   // a picked girl steps this share of the screen height toward the front
const IDB_MB_DIM = 0.72;       // the others once two are picked
// The girls arrive one by one (left to right) on entering: each drops in onto her spot with a small
// hop, lands with a sparkle and waves; then the title and the hint come in, and taps work.
const IDB_MB_IN_GAP = 0.32;    // s between girls
const IDB_MB_IN_SEC = 0.5;     // one girl's drop
const IDB_MB_IN_HOP = 16;      // u: how far above her spot she starts

const IdbMembers = {
  el: {},
  picks: [],
  team: false,
  pos: {},                    // id -> { x, y, h } as shown, eased toward the target
  bioFor: null,
  bioT: 0,

  init() {
    for (const id of ['mbHits', 'mbTags', 'mbBio', 'mbNext', 'mbTitle', 'mbSub', 'mbCount', 'mbGlows']) this.el[id] = document.getElementById(id);
    this.el.bg = document.getElementById('bgStudio');
    this.el.mbHits.innerHTML = IDB_CANDIDATES.map((c) => `<div class="idbHit" data-id="${c.id}"></div>`).join('');
    for (const h of this.el.mbHits.children) idbButton(h, () => this.tap(h.dataset.id), false);
    // a name tag (no role under it: playtesting found Main Vocal, Maknae... noise); the leader's says LEADER
    const tag = (id, name, sub, col) => `<div class="idbTag" data-id="${id}" style="--tc:${col}"><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}<img class="check" src="idol-debut/assets/ui/style_check_badge.webp" alt=""></div>`;
    this.el.mbTags.innerHTML = IDB_CANDIDATES.map((c) => tag(c.id, c.name, '', c.col)).join('') + tag('me', '', 'LEADER', '#ffb020');
    this.el.mbTags.lastChild.classList.add('leader');
    this.el.mbGlows.innerHTML = IDB_CANDIDATES.map((c) => `<div class="idbCone" data-id="${c.id}" style="--tc:${c.col}"></div><div class="idbGlow" data-id="${c.id}" style="--tc:${c.col}"></div>`).join('');
    idbButton(this.el.mbNext, () => this.next());
  },

  enter() {
    this.team = false;
    this.picks = IdbSave.data.members.filter((id) => IDB_CANDIDATES.some((c) => c.id === id));
    this.pos = {};
    this.intro = this.picks.length ? null : { t: 0, landed: 0 };   // a returning pick skips the entrance
    this.closeBio();
    this.el.bg.style.objectPosition = '50% 100%';
    IdbSound.music('main');
    for (const c of IDB_CANDIDATES) IdbCast.dressFor(c.id);
    IdbCast.dressFor('me');
    this.showPick();
  },

  leave() {
    document.body.dataset.team = '';
    this.closeBio();
    this.el.bg.style.objectPosition = '';
    for (const c of IDB_CANDIDATES) IdbCast.tint(c.id, 1);
  },

  showPick() {
    document.body.dataset.team = '';
    this.el.mbTitle.textContent = 'Pick 2 members';
    this.el.mbSub.textContent = 'Tap a girl to meet her';
    IdbCast.show(this.intro ? [] : IDB_CANDIDATES.map((c) => c.id));
    for (const c of IDB_CANDIDATES) IdbCast.idle(c.id);
    const scr = document.getElementById('scrMembers');
    scr.classList.toggle('intro', !!this.intro);
    if (this.intro) scr.classList.remove('introDone');
    this.refresh();
  },

  // The entrance: girl i drops in at i * IDB_MB_IN_GAP; a landing sparkles and she waves. Returns
  // her drop progress (0..1, or -1 not yet there) for frame() to place her.
  introFrame(dt) {
    const it = this.intro;
    it.t += dt;
    const shown = [];
    const prog = {};
    IDB_CANDIDATES.forEach((c, i) => {
      const p = (it.t - i * IDB_MB_IN_GAP) / IDB_MB_IN_SEC;
      prog[c.id] = p < 0 ? -1 : Math.min(1, p);
      if (p >= 0) shown.push(c.id);
      if (p >= 1 && it.landed <= i) {
        it.landed = i + 1;
        const q = this.pos[c.id];
        if (q) MsFx.burst(q.x, q.y, { n: 14, kind: 'star', speed: [0.12, 0.35], colors: ['#fff', '#ffd84f', c.col] });
        IdbCast.cheer(c.id);
        MsAudio.chime([67 + i * 2, 74 + i * 2], 0.05, 0.08);
      }
    });
    IdbCast.show(shown);
    if (it.landed === IDB_CANDIDATES.length && it.t > (IDB_CANDIDATES.length - 1) * IDB_MB_IN_GAP + IDB_MB_IN_SEC + 0.3) {
      this.intro = null;
      const scr = document.getElementById('scrMembers');
      scr.classList.remove('intro');
      idbReplay(scr, 'introDone');
    }
    return prog;
  },

  tap(id) {
    if (this.team || this.intro) return;
    const i = this.picks.indexOf(id);
    if (i >= 0) {
      // she steps back to the row (the frame eases her there), with a soft falling note
      this.picks.splice(i, 1);
      MsAudio.chime([72, 67], 0.09, 0.09);
      const p = this.pos[id];
      if (p) idbPop('MAYBE LATER!', '#ffffff', [p.x, p.y - p.h * 1.02]);
      this.closeBio();
    } else {
      this.picks.push(id);
      if (this.picks.length > IDB_MEMBER_COUNT) this.picks.shift();
      IdbSound.pick();
      IdbCast.cheer(id);
      this.openBio(id);
    }
    IdbSave.set({ members: [...this.picks] });
    this.refresh();
  },

  openBio(id) {
    this.el.mbBio.innerHTML = idbBioHtml(id, true);
    this.bioFor = id;
    this.bioT = IDB_BIO_SEC;
    this.placeBio();
    idbReplay(this.el.mbBio, 'show');
  },
  closeBio() {
    this.bioFor = null;
    this.el.mbBio.classList.remove('show');
  },

  // Beside her: to her right when she stands left of centre, else to her left; kept on screen.
  placeBio() {
    const p = this.pos[this.bioFor];
    if (!p) return;
    const { W, u } = IDB_LAYOUT;
    const w = this.el.mbBio.offsetWidth;
    const x = p.x < W / 2 ? p.x + 9 * u : p.x - 9 * u - w;
    this.el.mbBio.style.left = `${Math.max(2 * u, Math.min(W - w - 2 * u, x))}px`;
  },

  refresh() {
    const n = this.picks.length;
    const ready = n === IDB_MEMBER_COUNT;
    for (const t of this.el.mbTags.children) {
      t.classList.toggle('on', !this.team && this.picks.includes(t.dataset.id));
      t.classList.toggle('dim', !this.team && ready && t.dataset.id !== 'me' && !this.picks.includes(t.dataset.id));
    }
    for (const g of this.el.mbGlows.children) g.classList.toggle('on', this.picks.includes(g.dataset.id));
    for (const c of IDB_CANDIDATES) IdbCast.tint(c.id, ready && !this.picks.includes(c.id) ? IDB_MB_DIM : 1);
    // the slots under Next: each pick's initial on her colour and her name, or a "?"
    [...this.el.mbCount.children].forEach((d, i) => {
      const c = IDB_CANDIDATES.find((x) => x.id === this.picks[i]);
      d.classList.toggle('on', !!c);
      d.style.setProperty('--tc', c ? c.col : '');
      d.innerHTML = c ? `${c.name[0]}<b>${c.name}</b>` : '?';
    });
    this.el.mbNext.classList.toggle('off', !ready);
    this.el.mbNext.classList.toggle('ready', ready);
  },

  next() {
    if (this.picks.length !== IDB_MEMBER_COUNT) {
      idbReplay(this.el.mbCount, 'pop');
      return;
    }
    if (!this.team) {
      this.team = true;
      document.body.dataset.team = '1';
      this.closeBio();
      const [a, b] = this.picks.map((id) => IDB_CANDIDATES.find((c) => c.id === id).name);
      this.el.mbTitle.textContent = 'Meet your group!';
      this.el.mbSub.textContent = `${IdbSave.data.me.name}, ${a} and ${b}`;
      this.el.mbTags.lastChild.querySelector('b').textContent = IdbSave.data.me.name;
      IdbCast.show(['me', ...this.picks]);
      IdbCast.toFront('me');
      // she walks in from below, the members slide over from the row
      const { W, u } = IDB_LAYOUT;
      this.pos.me = { x: W / 2, y: 130 * u, h: 70 * u };
      for (const id of ['me', ...this.picks]) IdbCast.cheer(id);
      IdbSound.pass();
      IdbSound.cheer(1.8);
      MsFx.firework(W * 0.3, 30 * u, ['#ffd84f', '#ff4fb8', '#fff']);
      MsFx.firework(W * 0.7, 26 * u, ['#ffd84f', '#ff4fb8', '#fff']);
      this.refresh();
      return;
    }
    IdbSound.next();
    idbGo(idbNext('members'));
  },

  // Where everyone should stand now: in the row, on the studio floor (mapped from the image as the
  // room is drawn), a picked girl a step forward and a little bigger.
  targets() {
    const { W, H, u } = IDB_LAYOUT;
    const out = {};
    if (!this.team) {
      const R = IDB_MB_ROOM;
      const k = Math.max(window.innerWidth / R.w, window.innerHeight / R.h);
      const ox = (window.innerWidth - R.w * k) / 2 - IDB_EL.stage.offsetLeft;
      const oy = (window.innerHeight - R.h * k) * R.posY - IDB_EL.stage.offsetTop;
      // the front feet no lower than IDB_MB_FEET_MAX (room for the name tags under them), and the
      // tallest no taller than reaching IDB_MB_HEAD_MIN from the top (clear of the title, Next and its slots)
      const lift = Math.max(0, oy + Math.max(...R.ys) * k - IDB_MB_FEET_MAX * H);
      const fit = Math.min(1, (IDB_MB_MAX_H * H) / (Math.max(...R.hs) * k),
        (IDB_MB_FEET_MAX - IDB_MB_HEAD_MIN) * H / (Math.max(...R.hs) * k));
      // narrower than the row: draw them in so the outer two stay on screen
      const step = Math.min(R.step * k * fit, (W - 22 * u) / 4.4);
      IDB_CANDIDATES.forEach((c, i) => {
        const on = this.picks.includes(c.id);
        const y = oy + R.ys[i] * k - lift + (on ? IDB_MB_FORWARD * H : 0);
        out[c.id] = { x: ox + R.cx * k + (i - 2) * step, y, h: R.hs[i] * k * fit * (on ? 1.05 : 1) };
      });
    } else {
      out.me = { x: W / 2, y: 86 * u, h: 64 * u };
      const gap = Math.min(W * 0.2, 27 * u);
      this.picks.forEach((id, i) => { out[id] = { x: W / 2 + (i ? 1 : -1) * gap, y: 78 * u, h: 56 * u }; });
    }
    return out;
  },

  frame(dt, resized) {
    const { u } = IDB_LAYOUT;
    if (resized || !this.hsSet) {
      this.hsSet = true;
      const narrow = Math.min(1, IDB_LAYOUT.W / IDB_LAYOUT.H / IDB_HOME_WIDE);
      document.getElementById('scrMembers').style.setProperty('--hs', Math.max(IDB_HOME_HUD_MIN, narrow).toFixed(3));
    }
    const tg = this.targets();
    const k = Math.min(1, dt * 5);
    const prog = this.intro ? this.introFrame(dt) : null;
    for (const [id, t] of Object.entries(tg)) {
      const p = this.pos[id] || (this.pos[id] = { ...t });
      p.x += (t.x - p.x) * k; p.y += (t.y - p.y) * k; p.h += (t.h - p.h) * k;
      const q = prog ? prog[id] : 1;
      if (q === undefined || q >= 1) IdbCast.place(id, p.x, p.y, p.h);
      else if (q >= 0) {
        // a drop that eases in (gravity) onto her spot, squashing a little as she lands
        const fall = 1 - q * q;
        const squash = q > 0.85 ? 1 - (1 - (q - 0.85) / 0.15) * 0.06 : 0.92 + q * 0.08;
        IdbCast.place(id, p.x, p.y - fall * IDB_MB_IN_HOP * u, p.h * squash);
      }
    }
    // tags under the feet, hit boxes over the bodies, glows on the floor (written as they move)
    for (const t of this.el.mbTags.children) {
      const p = this.pos[t.dataset.id];
      const on = !!p && (this.team ? t.dataset.id === 'me' || this.picks.includes(t.dataset.id) : t.dataset.id !== 'me' && (!prog || prog[t.dataset.id] >= 1));
      t.style.display = on ? '' : 'none';
      if (on) { t.style.left = `${p.x}px`; t.style.top = `${p.y + 1.5 * u}px`; }
    }
    for (const h of this.el.mbHits.children) {
      const p = this.pos[h.dataset.id];
      if (!p) continue;
      const w = p.h * 0.32;
      Object.assign(h.style, { left: `${p.x - w / 2}px`, top: `${p.y - p.h * 0.95}px`, width: `${w}px`, height: `${p.h * 0.95}px` });
    }
    for (const g of this.el.mbGlows.children) {
      const p = this.pos[g.dataset.id];
      const on = !!p && (!this.team || this.picks.includes(g.dataset.id));
      g.style.display = on ? '' : 'none';
      if (!on) continue;
      g.style.left = `${p.x}px`;
      if (g.classList.contains('idbCone')) g.style.height = `${p.y + 2 * u}px`;
      else g.style.top = `${p.y}px`;
    }
    if (this.bioFor) {
      if (resized) this.placeBio();
      this.bioT -= dt;
      if (this.bioT <= 0) this.closeBio();
    }
  },
};
