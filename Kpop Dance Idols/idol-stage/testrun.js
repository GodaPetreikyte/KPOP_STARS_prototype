// testrun.js — the concert-only test build (IS_CONCERT_ONLY, consts.js), like a playable ad: it opens
// straight on Seoul's concert, a fresh save every visit, no onboarding, hub, map or dress-up. The hint
// hand shows the first swipes of each kind; with a mouse, one swipe does a two-handed move. After a
// show: play it again, or the next song (the next city, with the moves a player would know by then).
// To hook the player the girls walk on lit (no silhouettes) in premium looks, new for every song.

const IS_TEST_RUN = {
  teach: { basic: 3, swirl: 2 },   // hits shown by the hint hand, per kind, over the whole visit
  // The group's concept per song, in turn (then round again): one palette for the three, each girl in a
  // different set of it, the way a group dresses for a stage. fit: [top, skirt, shoes] TL_LOOKS families
  // (a set mixed with another's pieces to keep the palette); acc: IS_RIG_PIECES ids, one per spot.
  // Girls: luna (left), mina (middle), sora (right). The chain belt hangs a light-blue sash: blue sets only.
  sets: [
    { name: 'Lilac Dream', looks: {   // the first song, the hook: the premium pastels
      luna: { fit: ['holo', 'holo', 'holo'], acc: ['butterfly_earrings'] },
      mina: { fit: ['butterfly', 'butterfly', 'butterfly'], acc: ['butterfly_earrings'] },
      sora: { fit: ['rainbow', 'rainbow', 'rainbow'], acc: ['butterfly_earrings'] },
    } },
    { name: 'Pink Pop', looks: {
      luna: { fit: ['rainbow', 'rainbow', 'rainbow'], acc: ['butterfly_earrings'] },
      mina: { fit: ['graffiti', 'graffiti', 'graffiti'], acc: ['butterfly_earrings', 'cat_ears'] },
      sora: { fit: ['doll', 'doll', 'doll'], acc: ['butterfly_earrings'] },
    } },
    { name: 'Black & Bold', looks: {
      luna: { fit: ['rock', 'rock', 'rock'], acc: ['choker'] },
      mina: { fit: ['zebra', 'zebra', 'rock'], acc: ['choker'] },
      sora: { fit: ['graffiti', 'rock', 'graffiti'], acc: ['choker'] },
    } },
    { name: 'Blue Jean', looks: {
      luna: { fit: ['denim', 'denim', 'denim'], acc: ['butterfly_earrings', 'chain_belt'] },
      mina: { fit: ['butterfly', 'denim', 'denim'], acc: ['butterfly_earrings', 'chain_belt'] },
      sora: { fit: ['rainbow', 'butterfly', 'rainbow'], acc: ['butterfly_earrings', 'chain_belt'] },
    } },
  ],
  // Hair and make-up: the first song's per girl (the most premium), later songs turn over these.
  hero: {
    luna: { hair: 'hair_27', makeup: 'makeup_starry' },
    mina: { hair: 'hair_21', makeup: 'makeup_sunset' },
    sora: { hair: 'hair_09', makeup: 'makeup_gems' },
  },
  // The fans add up over the visit (the save's fan club, fresh each visit): the results show the total and
  // a bar to the next of these goals, named for what the group becomes. A song wins its city's listeners
  // (Seoul 600, then 900, 1,200, 1,500 ...), so a goal falls every song or two.
  goals: [
    { fans: 1000, name: 'Rising Stars' },
    { fans: 2500, name: 'Hot Rookies' },
    { fans: 5000, name: 'Chart Toppers' },
    { fans: 10000, name: 'Megastars' },
    { fans: 20000, name: 'Legends' },
    { fans: 50000, name: 'Global Icons' },
  ],
  premiumHair: 65,     // later songs: hair and make-up at least this price
  premiumMakeup: 35,
};

const IsTestRun = {
  teach: null,   // what is left of IS_TEST_RUN.teach this visit (the concert counts it down)
  song: 0,       // songs dressed for this visit

  start() {
    IsSave.setOnboard('done');
    this.teach = { ...IS_TEST_RUN.teach };
    // A mouse has one hand (one swipe does a two-handed move), a touchscreen two. The first guess is the
    // device's main pointer; then every press decides by what made it, so a touchscreen laptop played
    // by touch is two-handed, and one played with its trackpad is one-handed.
    IsMain.setOneHand(matchMedia('(pointer: fine)').matches, false);
    window.addEventListener('pointerdown', (e) => {
      const mouse = e.pointerType === 'mouse';
      if (mouse !== IsMain.oneHand) IsMain.setOneHand(mouse, false);
    }, true);
    this.next(null);
  },

  // The moves known when playing this city: the lessons opened by the cities before it.
  learnedFor(cityId) {
    const at = IS_CITIES.findIndex((c) => c.id === cityId);
    return IS_LESSONS.filter((l) => !l.after || IS_CITIES.findIndex((c) => c.id === l.after) < at).flatMap((l) => l.moves);
  },

  play(cityId) {
    IsSave.setLearned(this.learnedFor(cityId));
    // fanBase: the heart pill counts on from the visit's fans so far
    IsConcert.enter(cityId, { teach: this.teach, plainBar: true, lit: true, fanBase: IsSave.d.fans });
  },

  async next(cityId) {
    const i = IS_CITIES.findIndex((c) => c.id === cityId);   // null: the first song
    const city = IS_CITIES[(i + 1) % IS_CITIES.length];
    await this.dress();
    this.play(city.id);
  },

  // A new song, a new group concept (IS_TEST_RUN.sets, in turn): one palette, a different set on each
  // girl. Hair and make-up: the first song IS_TEST_RUN.hero, then the premium ones turning over.
  async dress() {
    const n = this.song++;
    const T = IS_TEST_RUN;
    const set = T.sets[n % T.sets.length];
    const hair = TL_LOOKS.hair.filter((h) => h.price >= T.premiumHair).map((h) => h.id);
    const makeup = TL_LOOKS.makeup.filter((m) => m.price >= T.premiumMakeup).map((m) => m.id);
    TL_IDOLS.forEach((def, k) => {
      const l = set.looks[def.id];
      const look = IsSave.d.looks[def.id];
      look.hair = n === 0 ? T.hero[def.id].hair : hair[(n + k) % hair.length];
      look.makeup = n === 0 ? T.hero[def.id].makeup : makeup[(n + k) % makeup.length];
      look.acc = l.acc.slice();
      ['top', 'bottom', 'shoes'].forEach((cat, i) => { look[cat] = `${l.fit[i]}_${cat}`; });
    });
    IsSave.write();
    await IsCloset.applyAll();
  },

  // ---- the visit's fans, adding up
  // The goal after `fans`, and the one before it (its start): { prev, next } (next null past the last).
  goalAt(fans) {
    const G = IS_TEST_RUN.goals;
    const k = G.findIndex((g) => g.fans > fans);
    return { prev: k > 0 ? G[k - 1].fans : k < 0 ? G[G.length - 1].fans : 0, next: k < 0 ? null : G[k] };
  },
  // The results' total line: all fans this visit, a bar from before this song to now toward the next
  // goal (empty first when this song reached one), and the goals this song reached. o: the outcome.
  totalHtml(o) {
    const total = o.fanClub;
    const before = total - o.fans;
    const reached = IS_TEST_RUN.goals.filter((g) => before < g.fans && total >= g.fans);
    const { prev, next } = this.goalAt(total);
    const share = (n) => Math.max(0, Math.min(1, next ? (n - prev) / (next.fans - prev) : 1));
    const from = reached.length ? 0 : share(before);
    const bar = next ? `<span class="rwClubBar"><i id="rwClubFill" style="width:${Math.round(from * 100)}%" data-to="${Math.round(share(total) * 100)}%"></i></span>
        <span class="rwClubNext">${isFmt(next.fans - total)} to <b>${next.name}</b></span>` : '';
    const got = reached.map((g) => `<span class="rwUnlock">&#11088; <b>${g.name}</b> reached!</span>`).join('');
    return `<div class="rwClub"><span class="rwClubHead"><img src="${IS_WALLET.heart}" alt="">Total fans <b id="rwTotal">${isFmt(before)}</b></span>${bar}</div>${got ? `<div class="rwUnlocks">${got}</div>` : ''}`;
  },
};
