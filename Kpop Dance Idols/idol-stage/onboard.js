// onboard.js — the first-time onboarding: the player's own debut, before the hub. Steps (IS_OB_FLOW; the
// current one is saved in IsSave.d.onboard, so a reload resumes there):
//   create    Create your idol, drawn as the wardrobe: hair, eyes, top, bottom, shoes (a short list each,
//             the rest is wardrobe content; in order, Next leads on), her name (a random one from the list to start; the pill changes it, with a dice for a surprise) and her likes and
//             dislikes. She is the rig's Mina slot (TL_IDOLS[1]): her look is IsSave.d.looks.mina.
//   training  a taste of each position, her alone (IS_OB_TASTES): Dance, a Training room run (IsTrain) of
//             ←→, ↓↓, ↑↑ mixed, the hint hand on each one's first swipes (it counts as the First Steps lesson); Vocal and Rap, short Training room runs (IsKeys). Then "Which one felt like
//             you?": she picks one (IsSave.d.me.role; the map card's part starts on it).
//   audition  a short solo concert (IsConcert, IS_OB_AUDITION) in the picked position, in front of three
//             judges; too few hit and she tries again.
//   members   accepted: Luna and Sora walk into the lounge one at a time, each with her bio card, then
//             the line-up with the player's girl as the leader.
//   name      the group's name, two words (Idol Debut's identity maker)
//   logo      the group's logo: lettering, colour, charm
// then a debut popup and the hub (IsSave.d.onboard = 'done').
// Screens: body[data-phase] obCreate, obMembers, obName, obLogo; training and the audition keep their own
// phases ('lesson', 'concert') with body.onboarding set. ?autoplay presses through every screen.

const IsOnboard = {
  active: false, step: null,
  tab: 'hair', side: 'likes',
  reached: 0,          // create: the furthest category opened (IS_OB_TABS index); Next leads on, those up to it reopen
  namesShown: false,   // create: the name list has been shown this visit (Next from likes shows it once)
  cam: null,          // the create screen's camera, eased to IS_OB_CAMS[tab] (null: snap)
  mb: null,            // the members scene: { stage 'luna'|'sora'|'team', t, arrived: {}, shown }
  idKind: 'name', idTab: '',
  seen: { hits: 0, misses: 0, lowAt: -9 },   // the audition's judges react to changes
  autoT: 0,

  init() {
    // the music button, for the whole onboarding
    $('obMute').onclick = () => { IsSave.setSound('music', !IsSave.d.sound.music); TlAudio.applySound(); TlAudio.sfxTap(); this.muteShow(); };
    this.muteShow();
    // create
    $('crCats').onclick = (e) => {
      const b = e.target.closest('[data-tab]');
      if (!b) return;
      if (IS_OB_TABS.findIndex((t) => t.id === b.dataset.tab) > this.reached) {   // not reached yet: Next leads there
        TlAudio.sfxNo();
        tlReplay($('crNext'), 'nudge');
        return;
      }
      TlAudio.sfxTap();
      this.openTab(b.dataset.tab);
    };
    $('crGrid').onclick = (e) => {
      const slot = e.target.closest('[data-slot]');
      if (slot) { this.dropLike(slot.dataset.side, slot.dataset.slot); return; }
      const row = e.target.closest('[data-side]');
      if (row) { TlAudio.sfxTap(); this.side = row.dataset.side; this.openTab('likes'); return; }
      const card = e.target.closest('.item');
      if (!card) return;
      if (this.tab === 'likes') this.toggleLike(card.dataset.id);
      else this.choose(card.dataset.id);
    };
    $('crName').onclick = () => { TlAudio.sfxTap(); this.openNames(); };
    $('crNameGrid').innerHTML = IS_OB_NAMES.map((n) => `<button class="item" data-name="${n}">${n}</button>`).join('');
    $('crNames').onclick = (e) => {
      const b = e.target.closest('[data-name]');
      if (b) this.setName(b.dataset.name, true);
      else if (e.target === $('crNames')) this.closeNames();   // a tap outside the window
    };
    $('crNameDice').onclick = (e) => { e.stopPropagation(); this.rollName(); };
    $('crNext').onclick = () => this.createNext();
    // members
    $('mbNext').onclick = () => this.membersNext();
    // name and logo
    $('idBody').onclick = (e) => {
      const card = e.target.closest('.idbCard');
      if (card) this.idChoose(card.dataset.key, card.dataset.id);
    };
    $('idTabs').onclick = (e) => {
      const t = e.target.closest('.idbTab');
      if (!t) return;
      TlAudio.sfxTap();
      this.idOpenTab(t.dataset.tab);
    };
    $('idDice').onclick = () => this.idDice();
    $('idNext').onclick = () => { TlAudio.sfxNice(); this.next(); };
    // the audition's judges
    $('obJudges').innerHTML = IS_OB_JUDGES.map((j) => `<div class="idbJudge" style="--jc:${j.col}"><div class="sil"><img src="${j.img}" alt=""></div><i class="idbJudgeSay"></i></div>`).join('');
  },

  // ---- the flow
  // the music button: shown until the onboarding is done (IsSave.d.onboard), crossed out when the music is off
  muteShow() {
    document.body.classList.toggle('obMuteOn', IsSave.d.onboard !== 'done');
    $('obMute').classList.toggle('off', !IsSave.d.sound.music);
  },

  enter(step = 'create') {
    this.active = true;
    document.body.classList.add('onboarding');
    const [base, sub] = String(step).split('.');   // 'training.rap': training, at its rap taste
    this.go(IS_OB_FLOW.includes(base) ? base : 'create', sub);
  },
  go(step, sub) {
    this.step = step;
    this.autoT = 0;
    IsSave.setOnboard(step);
    this.muteShow();
    this.renderSteps();
    if (step === 'create') this.enterCreate();
    else if (step === 'training') this.taste(sub);
    else if (step === 'audition') this.startAudition();
    else if (step === 'members') this.enterMembers();
    else this.enterIdentity(step);
  },
  next() {
    const i = IS_OB_FLOW.indexOf(this.step);
    if (i + 1 < IS_OB_FLOW.length) this.go(IS_OB_FLOW[i + 1]);
    else this.finish();
  },

  // The debut: the logo, a cheer, then home.
  finish() {
    IsSave.setOnboard('done');
    this.muteShow();
    this.step = 'done';
    this.renderSteps();
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.2, 90);
    TlAudio.sfxCheer();
    TlUI.popup(`<div class="obDebutLogo">${isLogoHtml()}</div>
      <div class="title">${isGroupName()} debuts!</div>
      <p>${isMeName()} · Luna · Sora</p>
      <div class="popBtns"><button class="btn" id="obHome">Let's go! &#9654;</button></div>`, {
      obHome: () => {
        TlUI.closePopup();
        this.active = false;
        document.body.classList.remove('onboarding');
        IsHub.enter();
      },
    });
  },

  // Every other screen off (the onboarding's own screens are shown by body[data-phase]).
  leaveOthers() {
    IsConcert.leave();
    IsTrain.stop();
    IsMap.leave();
    IsHub.leave();
    IsWardrobe.leave();
    IsKeys.stop();
    IsPrep.leave();
    TlUI.closePopup();
    TlHand.hide();
    IsSwipe.clear();
    TlFx.clear();
    this.hideJudges();
    document.body.classList.remove('dark');
    TlIdols.setRendering(true);
  },
  room(src, pos) {
    const bg = $('bg');
    if (!bg.src.endsWith(src)) bg.src = src;
    bg.style.objectPosition = pos;
    TlUI.bgKey = null;
    TlUI.bgZoom(0, 0, 1);
  },

  renderSteps() {
    const at = IS_OB_STEPS.findIndex((s) => s.steps.includes(this.step));
    $('obSteps').innerHTML = IS_OB_STEPS.map((s, k) => `<i class="${k === at ? 'on' : k < at || at < 0 ? 'done' : ''}">${s.label}</i>`).join('');
  },

  // ---- create
  enterCreate() {
    this.leaveOthers();
    document.body.dataset.phase = 'obCreate';
    this.room(TL_BG.style.src, TL_BG.style.pos);   // the wardrobe's room
    const d = IsSave.d;
    if (!d.me.styled) {   // her first look
      const L = IS_OB_START_LOOK;
      IsSave.setLook('mina', 'hair', L.hair);
      for (const cat of ['top', 'bottom', 'shoes']) IsSave.setLook('mina', cat, L[cat]);
      IsSave.setEyes('mina', L.eyes);
      IsSave.setMe({ styled: true });
    }
    // a name from the start (a random one), so no one meets an empty choice; the pill still changes it
    if (!d.me.name) {
      IsSave.setMe({ name: isObPick(IS_OB_NAMES) });
      isObApplyName();
    }
    TlAudio.play(TL_HUB_MUSIC);
    TlIdols.hide(0);
    TlIdols.hide(2);
    IsCloset.apply(1);
    TlIdols.tint(1, 1);
    isFace(1, 1);
    TlIdols.idle(1);
    this.renderName();
    this.closeNames();
    this.cam = null;
    this.side = 'likes';
    this.reached = 0;
    this.renderCats();
    this.openTab('hair');
  },

  // The category buttons, with the wardrobe's pictures where it has the category.
  renderCats() {
    $('crCats').innerHTML = IS_OB_TABS.map((t) => {
      const pic = t.icon || IsCloset.groupIcon(t.id);
      return `<button class="wardCat" data-tab="${t.id}"><img src="${pic}" alt="">${t.name}</button>`;
    }).join('');
  },

  renderName() {
    const name = IsSave.d.me.name;
    $('crNameTxt').textContent = name || 'Pick her name';
    $('crName').classList.toggle('need', !name);
  },

  openTab(id) {
    this.tab = id;
    const at = IS_OB_TABS.findIndex((t) => t.id === id);
    this.reached = Math.max(this.reached, at);
    IS_OB_TABS.forEach((t, k) => {
      const b = $('crCats').children[k];
      b.classList.toggle('on', t.id === id);
      b.classList.toggle('locked', k > this.reached);
    });
    const last = at === IS_OB_TABS.length - 1;
    $('crNext').innerHTML = last ? 'Training &#9654;' : 'Next &#9654;';
    $('crGrid').dataset.tab = id;
    $('crTitle').textContent = IS_OB_TABS.find((t) => t.id === id).title;
    const me = IsSave.d.me;
    const look = IsSave.d.looks.mina;
    if (id === 'likes') {
      // two rows of slots, the open one lit; then only that side's topics
      const row = (side, icon, label, max) => {
        const list = me[side];
        const slots = Array.from({ length: max }, (_, i) => {
          const t = IS_OB_TOPICS[list[i]];
          return t ? `<button class="lkSlot on" data-side="${side}" data-slot="${list[i]}"><img src="onboard/assets/bio/${t.icon}.webp" alt=""></button>` : '<i class="lkSlot"></i>';
        }).join('');
        return `<div class="lkRow ${side}${this.side === side ? ' cur' : ''}" data-side="${side}" role="button"><b><img src="onboard/assets/ui/${icon}.webp" alt="">${label}</b><span>${slots}</span></div>`;
      };
      const neg = this.side === 'dislikes';
      const topics = Object.keys(IS_OB_TOPICS).filter((t) => !!IS_OB_TOPICS[t].neg === neg);
      const list = me[this.side];
      $('crGrid').innerHTML = row('likes', 'glyph_heart', 'LIKES', IS_OB_LIKES_MAX) + row('dislikes', 'glyph_cross', 'DISLIKES', IS_OB_DISLIKES_MAX)
        + `<div class="lkGrid ${this.side}">${topics.map((t) => `<button class="item topic${list.includes(t) ? ' worn' : ''}" data-id="${t}">${isTopicHtml(t)}</button>`).join('')}</div>`;
      return;
    }
    let cards = [];
    let sel = null;
    if (id === 'eyes') {
      cards = IS_OB_EYES.map((e) => ({ id: e.id, html: `<i class="sw" style="background:radial-gradient(circle at 50% 45%, #111 0 22%, ${e.sw} 24% 70%, #fff 72%)"></i>` }));
      sel = look.eyes || 'mina';
    } else {
      cards = IS_OB_PIECES[id].map((p) => ({ id: p, html: `<img src="${IsCloset.icon(IsCloset.byId[p])}" alt="">` }));
      sel = look[id];
    }
    $('crGrid').innerHTML = cards.map((c) => `<button class="item${c.id === sel ? ' worn' : ''}" data-id="${c.id}">${c.html}</button>`).join('');
  },

  // A card picked in the open tab: saved, worn, she poses.
  choose(val) {
    const look = IsSave.d.looks.mina;
    const cur = this.tab === 'eyes' ? (look.eyes || 'mina') : look[this.tab];
    if (cur === val) { this.cheer(); return; }   // something is always worn: a tap on it just poses
    if (this.tab === 'eyes') IsSave.setEyes('mina', val);
    else IsSave.setLook('mina', this.tab, val);
    for (const c of $('crGrid').children) {
      const on = c.dataset.id === val;
      c.classList.toggle('worn', on);
      if (on) tlReplay(c, 'pop');
    }
    TlAudio.sfxWear();
    IsCloset.apply(1);
    this.cheer();
    this.sparkle(isObPick(['CUTE!', 'WOW!', 'LOVE IT!', 'STAR!']), '#ffe066');
  },
  cheer() { TlIdols.playOnce(1, isObPick(IS_WARD_REACT)); },
  // A word and a burst by her head, as the wardrobe does on a new piece.
  sparkle(word, col) {
    const idol = TlIdols.list[1];
    const head = [idol.x, Math.max(TlUI.H * 0.2, idol.y - idol.h * 0.9)];
    TlFx.burst(head[0], head[1] + TlUI.H * 0.12, col, 14);
    TlUI.pop(word, head[0], head[1], col);
  },

  // A like or dislike on the open side: on or off; one too many lets the oldest go; it leaves the other side.
  toggleLike(t) {
    const me = IsSave.d.me;
    const side = this.side;
    const other = side === 'likes' ? 'dislikes' : 'likes';
    const max = side === 'likes' ? IS_OB_LIKES_MAX : IS_OB_DISLIKES_MAX;
    let list = me[side].filter((x) => x !== t);
    const on = list.length === me[side].length;
    if (on) {
      list.push(t);
      if (list.length > max) list = list.slice(list.length - max);
    }
    IsSave.setMe({ [side]: list, [other]: me[other].filter((x) => x !== t) });
    this.openTab('likes');
    if (on) {
      TlAudio.sfxWear();
      this.cheer();
      this.sparkle(side === 'likes' ? 'LOVE IT!' : 'NO THANKS!', side === 'likes' ? '#ffe066' : '#bfe3ff');
    } else TlAudio.sfxTap();
  },
  dropLike(side, t) {
    IsSave.setMe({ [side]: IsSave.d.me[side].filter((x) => x !== t) });
    this.side = side;
    TlAudio.sfxTap();
    this.openTab('likes');
  },

  openNames() {
    this.namesShown = true;
    for (const b of $('crNameGrid').children) b.classList.toggle('worn', b.dataset.name === IsSave.d.me.name);
    $('crNames').classList.add('show');
  },
  closeNames() { $('crNames').classList.remove('show'); },
  setName(name, close) {
    IsSave.setMe({ name });
    isObApplyName();
    this.renderName();
    tlReplay($('crNameTxt'), 'pop');
    for (const b of $('crNameGrid').children) b.classList.toggle('worn', b.dataset.name === name);
    TlAudio.sfxWear();
    this.cheer();
    if (close) setTimeout(() => this.closeNames(), 250);
  },
  rollName() {
    this.setName(isObPick(IS_OB_NAMES.filter((n) => n !== IsSave.d.me.name)), false);
    tlReplay($('crNameDice'), 'roll');
  },
  // Next: on to the next category; from the last one (likes), on to training once the name list has been
  // shown (she already has a random name in it, so one tap on it keeps it).
  createNext() {
    const at = IS_OB_TABS.findIndex((t) => t.id === this.tab);
    if (at < IS_OB_TABS.length - 1) {
      TlAudio.sfxTap();
      const b = $('crCats').children[at + 1];
      this.openTab(IS_OB_TABS[at + 1].id);
      tlReplay(b, 'pop');
      return;
    }
    if (!IsSave.d.me.name || !this.namesShown) {
      TlAudio.sfxTap();
      this.openNames();
      return;
    }
    const look = IsSave.d.looks.mina;
    IsSave.own([look.hair, look.top, look.bottom, look.shoes].filter(Boolean));   // hers to keep
    TlAudio.sfxNice();
    this.closeNames();
    this.next();
  },

  // As the wardrobe (IsWardrobe.target/update): she stands between the category buttons and the panel,
  // the camera easing to the tab's view (IS_OB_CAMS), the room zooming with her.
  createFrame(dt) {
    const u = TlUI.H / 100;
    const v = IS_OB_CAMS[this.tab] || IS_OB_CAMS.likes;
    const x = (2 * u + (TlUI.W - IS_WARD_LEFT_OF * u)) / 2;
    const t = { z: v.z, fy: (IS_WARD_BODY.feet - IS_WARD_BODY.h * v.at) * u, ty: v.y * u };
    if (!this.cam) this.cam = { ...t };
    const c = this.cam;
    const k = 1 - Math.exp(-dt * IS_RATE * 6);
    for (const key of ['z', 'fy', 'ty']) c[key] += (t[key] - c[key]) * k;
    TlIdols.place(1, x, c.ty + (IS_WARD_BODY.feet * u - c.fy) * c.z, IS_WARD_BODY.h * u * c.z);
    TlUI.bgZoom(x, c.fy, c.z, 0, c.ty - c.fy);
  },

  // ---- training: a taste of each position, then the pick; and the audition
  // A taste (an IS_OB_TASTES position, or 'pick'); none: the first. Each one's end leads to the next.
  taste(pos = IS_OB_TASTES[0].pos) {
    if (pos === 'pick') { this.pickRole(); return; }
    const k = Math.max(0, IS_OB_TASTES.findIndex((t) => t.pos === pos));
    const T = IS_OB_TASTES[k];
    IsSave.setOnboard(k ? `training.${T.pos}` : 'training');
    const after = IS_OB_TASTES[k + 1];
    const goOn = () => this.taste(after ? after.pos : 'pick');
    const done = (r) => this.tasteDone(T, after, r, goOn);
    if (T.pos === 'dance') {   // a Dance room run of the three basics, mixed (a seed that has all three)
      const moves = ['out', 'down', 'up'];
      const song = IS_OB_TASTE.song;
      const city = { ...(IS_CITIES.find((c) => c.song === song) || IS_CITIES[0]), song, swirl: 0, stage: {} };
      let chart = null;
      for (let k = 0; k < 12; k++) {
        chart = IsChart.build({ ...city, id: `onboard.${k}` }, moves, IS_OB_TASTE.beats);
        if (moves.every((m) => chart.prompts.some((p) => p.move === m))) break;
      }
      IsTrain.start({ id: 'room:dance', name: IsRank.title('dance'), song, moves: [] }, { room: 'dance', chart, fresh: [], solo: true, onDone: done });
      return;
    }
    IsKeys.start(IS_OB_TASTE.song, { room: T.pos, lines: IS_OB_TASTE.lines, solo: true, onDone: done });
  },
  // A taste's end: its stars, and on to the next (or the pick).
  tasteDone(T, after, r, goOn) {
    const rk = IsRank.rank(T.pos);
    TlUI.popup(`<div class="title">${T.title}</div>${TlUI.stars(r.stars)}
      <p class="obRookie">${IsRank.badge(rk, T.pos)}<span>You're a <b>${IsRank.entry(rk, T.pos).title}</b>!</span></p>
      <p>${after ? `${after.say} Try it!` : 'You tried all three!'}</p>
      <div class="popBtns"><button class="btn" id="obTasteNext">${after ? after.btn : 'Next'} &#9654;</button></div>`, {
      obTasteNext: () => { TlUI.closePopup(); IsKeys.stop(); goOn(); },
    });
    [0, 1, 2].slice(0, r.stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
  },
  // "Which one felt like you?": a tile per position; the pick is her audition's (and the map card's first) part.
  pickRole() {
    IsSave.setOnboard('training.pick');
    const tiles = IS_POSITIONS.map((p) => `<button class="obRole" id="obRole${p}" style="--c:${IS_RANKS[p].color}">
      <i class="obRoleIco"><img src="${IS_RANKS[p].icon}" alt=""></i><b>${IS_POS_NAMES[p]}</b><small>${IS_OB_ROLE_SAY[p]}</small></button>`).join('');
    const handlers = {};
    for (const p of IS_POSITIONS) {
      handlers[`obRole${p}`] = () => {
        TlAudio.sfxNice();
        TlUI.closePopup();
        IsSave.setMe({ role: p });
        IsMap.pos = p;
        this.next();
      };
    }
    TlUI.popup(`<div class="title">Which one felt like you?</div><p>Pick your part for the audition!</p>
      <div class="obRoles">${tiles}</div>`, handlers);
  },

  startAudition() {
    const A = IS_OB_AUDITION;
    const role = IsSave.d.me.role;
    if (IS_RANKED && !role) { this.pickRole(); return; }   // a save from before the pick: pick first
    this.seen = { hits: 0, misses: 0, lowAt: -9 };
    IsConcert.enter(A.city, { solo: true, plainBar: true, noCrowd: true, beats: A.beats, position: IS_RANKED ? role : null, onDone: (o) => this.auditionResult(o) });
    $('obJudges').classList.add('on');
    setTimeout(() => { if (this.step === 'audition') this.say('start'); }, 1200 / IS_RATE);
  },
  hideJudges() { $('obJudges').classList.remove('on'); },

  // One judge (k) or all of them says a line of `kind` in a bubble.
  say(kind, k = null) {
    const js = [...$('obJudges').children];
    const who = k == null ? [Math.floor(Math.random() * js.length)] : k === 'all' ? js.map((_, i) => i) : [k];
    who.forEach((i, n) => setTimeout(() => {
      const j = js[i];
      j.querySelector('.idbJudgeSay').textContent = isObPick(IS_OB_SAYS[kind]);
      j.classList.toggle('no', kind === 'fail');
      tlReplay(j, 'say');
      clearTimeout(j.sayTimer);
      j.sayTimer = setTimeout(() => j.classList.remove('say'), 2400 / IS_RATE);
    }, (n * 280) / IS_RATE));
  },
  // While she dances: a "wow" every few moves hit, a cheer-up after a miss (not too often).
  judgeWatch() {
    const C = IsConcert;
    const s = this.seen;
    if (C.hits > s.hits) {
      s.hits = C.hits;
      if (C.combo > 0 && C.combo % 3 === 0) this.say('great');
    }
    if (C.misses > s.misses) {
      s.misses = C.misses;
      if (C.t - s.lowAt > 3) { s.lowAt = C.t; this.say('low'); }
    }
  },

  auditionResult(o) {
    const share = IsConcert.hits / Math.max(1, o.total);
    const pass = share >= IS_OB_AUDITION.passShare;
    this.say(pass ? 'pass' : 'fail', 'all');
    if (pass) { TlAudio.sfxCheer(); TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 70); } else TlAudio.sfxMiss();
    TlUI.popup(`<div class="title">${pass ? "YOU'RE IN!" : 'SO CLOSE!'}</div>
      ${TlUI.stars(pass ? o.stars : 0)}
      <p>${pass ? `The judges loved you, ${isMeName()}!` : IS_OB_RETRY[IsConcert.position || 'dance']}</p>
      <div class="popBtns">${pass ? '<button class="btn" id="obAudNext">Next &#9654;</button>' : '<button class="btn violet" id="obAudRetry">&#8635; Try again</button>'}</div>`, {
      obAudNext: () => { TlUI.closePopup(); this.next(); },
      obAudRetry: () => { TlUI.closePopup(); this.startAudition(); },
    });
    if (pass) [0, 1, 2].slice(0, o.stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
  },

  // ---- meet the group
  enterMembers() {
    this.leaveOthers();
    document.body.dataset.phase = 'obMembers';
    this.room(TL_BG.hub.src, TL_BG.hub.pos);
    TlAudio.play(TL_HUB_MUSIC);
    TL_IDOLS.forEach((_, i) => { IsCloset.apply(i); TlIdols.tint(i, 1); isFace(i, 1); TlIdols.idle(i); });
    TlIdols.hide(0);
    TlIdols.hide(2);
    $('mbTags').innerHTML = '';
    $('mbBio').classList.remove('show');
    $('mbNext').classList.remove('show');
    $('mbTitle').textContent = "You're in the group!";
    $('mbSub').textContent = 'Meet your bandmates';
    this.mb = { stage: 'luna', t: 0, arrived: {}, shown: false };
  },
  // Where each girl stands (stage px): Luna left, the player's girl in the middle (in front), Sora right.
  mbSpots() {
    const W = TlUI.W;
    const H = TlUI.H;
    return [
      { x: W * 0.24, y: H * 0.93, h: H * 0.64 },
      { x: W * 0.5, y: H * 0.97, h: H * 0.7 },
      { x: W * 0.76, y: H * 0.93, h: H * 0.64 },
    ];
  },
  membersFrame(dt) {
    const m = this.mb;
    if (!m) return;
    m.t += dt * IS_RATE;
    const S = this.mbSpots();
    TlIdols.place(1, S[1].x, S[1].y, S[1].h);
    const walkSec = 1.8;
    for (const [i, id, from] of [[0, 'luna', -0.2], [2, 'sora', 1.2]]) {
      const mine = m.stage === id;
      const k = mine ? Math.min(1, m.t / walkSec) : (m.arrived[id] ? 1 : 0);
      if (!mine && !m.arrived[id]) { TlIdols.hide(i); continue; }
      const e = isEase(k);
      const x0 = from * TlUI.W;
      const hop = k < 1 ? Math.abs(Math.sin(k * Math.PI * 6)) * TlUI.H * 0.012 : 0;
      TlIdols.place(i, x0 + (S[i].x - x0) * e, S[i].y - hop, S[i].h);
      if (mine && k >= 1 && !m.arrived[id]) {
        m.arrived[id] = true;
        TlIdols.playOnce(i, isObPick(IS_WARD_REACT));
        TlAudio.sfxWear();
        TlFx.burst(S[i].x, S[i].y - S[i].h * 0.8, TL_IDOLS[i].color, 20);
        this.showBio(id, i);
      }
    }
    TlIdols.sortDepth();
    if (m.stage === 'team') this.placeTags(S);
  },
  showBio(id, i) {
    const bio = $('mbBio');
    bio.innerHTML = isBioHtml(id);
    // over the empty side of the room: Luna's card on the right, Sora's on the left
    bio.style.left = i === 0 ? 'auto' : '3cqh';
    bio.style.right = i === 0 ? '3cqh' : 'auto';
    tlReplay(bio, 'show');
    $('mbNext').classList.add('show');
    this.mb.shown = true;
  },
  membersNext() {
    const m = this.mb;
    if (!m || !m.shown) return;
    TlAudio.sfxNice();
    $('mbBio').classList.remove('show');
    m.shown = false;
    if (m.stage === 'luna') {
      Object.assign(m, { stage: 'sora', t: 0 });
      $('mbNext').classList.remove('show');
    } else if (m.stage === 'sora') {
      Object.assign(m, { stage: 'team', t: 0, shown: true });
      $('mbTitle').textContent = 'Meet your group!';
      $('mbSub').textContent = `${isMeName()} is the leader`;
      $('mbTags').innerHTML = TL_IDOLS.map((d, i) => `<div class="idbTag ${i === 1 ? 'leader' : ''}" style="--tc:${d.color}"><b>${i === 1 ? '&#9733; ' : ''}${d.name}</b><small>${i === 1 ? 'LEADER' : IS_OB_BIOS[d.id].tag}</small></div>`).join('');
      TL_IDOLS.forEach((_, i) => TlIdols.playOnce(i, IS_CHEER.clips[i][0]));
      TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 70);
      TlAudio.sfxCheer();
    } else {
      this.mb = null;
      this.next();
    }
  },
  placeTags(S) {
    [...$('mbTags').children].forEach((t, i) => {
      t.style.left = `${S[i].x}px`;
      t.style.top = `${S[i].y - S[i].h * 0.22}px`;
    });
  },

  // ---- the group's name and logo
  enterIdentity(kind) {
    this.leaveOthers();
    this.idKind = kind;
    document.body.dataset.phase = kind === 'name' ? 'obName' : 'obLogo';
    TlIdols.hideAll();
    TlAudio.play(TL_HUB_MUSIC);
    const t = IS_OB_ID_TEXT[kind];
    $('idTitle').textContent = t.title;
    $('idSub').textContent = t.sub;
    const tabs = kind === 'logo' ? ['letters', 'colour', 'charm'] : [];
    $('idTabs').style.display = tabs.length ? '' : 'none';
    const label = { letters: 'Letters', colour: 'Colour', charm: 'Charm' };
    $('idTabs').innerHTML = tabs.map((k) => `<button class="idbTab" data-tab="${k}">${label[k]}</button>`).join('');
    this.idPreview();
    this.idOpenTab(tabs[0] || 'words');
  },
  idPreview(pop) {
    const p = $('idPreview');
    p.innerHTML = isLogoHtml();
    const logo = p.firstElementChild;
    if (pop) tlReplay(logo, 'pop');
    // a long name must still fit: shrink the lettering to the preview's width
    logo.style.removeProperty('--ls');
    const room = p.clientWidth * 0.86;
    const w = logo.scrollWidth;
    if (w > room) logo.style.setProperty('--ls', `${(11 * room) / w}cqh`);
  },
  idOpenTab(tab) {
    this.idTab = tab;
    $('idPanel').dataset.tab = tab;
    for (const b of $('idTabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    const d = IsSave.d;
    const card = (key, id, html, on, cls = '') => `<button class="idbCard ${cls}${on ? ' on' : ''}" data-key="${key}" data-id="${id}">${html}</button>`;
    let html = '';
    if (tab === 'words') {
      const col = (i, key) => `<div><h4>${i ? 'SECOND' : 'FIRST'}</h4><div class="idbGrid">${IS_OB_WORDS[i].map((w) => card(key, w, w, d.group[key] === w, 'word')).join('')}</div></div>`;
      html = `<div class="idWords">${col(0, 'w1')}${col(1, 'w2')}</div>`;
    } else if (tab === 'letters') {
      const c = isObFind(IS_OB_COLORS, d.logo.color);
      const aa = (cls) => `<span class="${cls}"><i>A</i><i>b</i><i>c</i></span>`;
      html = IS_OB_FONTS.map((f) => card('font', f, `<div class="idbLogo f-${f}" style="--ls:4.6cqh;--a:${c.a};--b:${c.b};--s:${c.s}"><div class="txt">${aa('lgS')}${aa('lgF')}</div></div>`, d.logo.font === f)).join('');
    } else if (tab === 'colour') {
      html = IS_OB_COLORS.map((c) => card('color', c.id, `<i class="sw" style="background:linear-gradient(180deg, ${c.a}, ${c.b});box-shadow:0 0 0 .6cqh ${c.s}"></i>`, d.logo.color === c.id)).join('');
    } else if (tab === 'charm') {
      html = IS_OB_CHARMS.map((c) => card('charm', c, `<img src="onboard/assets/charms/${c}.webp" alt="">`, d.logo.charm === c)).join('');
    }
    $('idBody').innerHTML = tab === 'words' ? html : `<div class="idbGrid">${html}</div>`;
  },
  idChoose(key, id) {
    if (key === 'w1' || key === 'w2') IsSave.setGroup({ [key]: id });
    else IsSave.setLogo({ [key]: id });
    for (const c of $('idBody').querySelectorAll(`.idbCard[data-key="${key}"]`)) {
      const on = c.dataset.id === id;
      c.classList.toggle('on', on);
      if (on) tlReplay(c, 'pop');
    }
    TlAudio.sfxWear();
    this.idPreview(true);
  },
  idDice() {
    if (this.idKind === 'name') IsSave.setGroup({ w1: isObPick(IS_OB_WORDS[0]), w2: isObPick(IS_OB_WORDS[1]) });
    else IsSave.setLogo({ font: isObPick(IS_OB_FONTS), color: isObPick(IS_OB_COLORS).id, charm: isObPick(IS_OB_CHARMS) });
    tlReplay($('idDice'), 'roll');
    TlAudio.sfxWear();
    this.idPreview(true);
    this.idOpenTab(this.idTab);
  },

  // ---- every frame
  update(dt) {
    if (!this.active) return;
    const ph = document.body.dataset.phase || '';
    if (!ph.startsWith('ob') && ph !== 'lesson' && ph !== 'keys' && ph !== 'concert') {   // left for another screen (the debug panel)
      this.active = false;
      document.body.classList.remove('onboarding');
      return;
    }
    if (ph === 'obCreate') this.createFrame(dt);
    else if (ph === 'obMembers') this.membersFrame(dt);
    else if (ph === 'concert' && this.step === 'audition') this.judgeWatch();
    if (IS_AUTO) this.autoStep(dt, ph);
  },
  // ?autoplay: presses on through every screen and popup (training and the audition play themselves).
  autoStep(dt, ph) {
    this.autoT += dt * IS_RATE;
    if (this.autoT < 1.5) return;
    this.autoT = 0;
    if (TlUI.popupOpen()) { $('popBox').querySelector('.btn')?.click(); return; }
    if (ph === 'obCreate') {
      if (!IsSave.d.me.name) this.setName(IS_OB_NAMES[0], true);
      this.createNext();
    } else if (ph === 'obMembers') this.membersNext();
    else if (ph === 'obName' || ph === 'obLogo') $('idNext').click();
  },

  layout() {
    if (['obName', 'obLogo'].includes(document.body.dataset.phase)) this.idPreview();
  },

  state() {
    return { phase: document.body.dataset.phase, step: this.step, active: this.active, me: IsSave.d.me, group: isGroupName(), logo: IsSave.d.logo, members: this.mb?.stage || null };
  },
};
