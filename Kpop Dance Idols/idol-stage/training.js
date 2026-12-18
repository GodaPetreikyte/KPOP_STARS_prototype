// training.js — Training: the player learns each move's real concert swipe, while the idols dance that
// move in the daylight studio. The picker's cards and the lesson's popup come from Tour Loop's Dance
// Practice (tour-loop/practice.js).
//
// The picker also has the Songs shelf: Melody Keys (keys.js) for each song of a city that is open on the
// map, replayable. New stars pay XP and coins once (a move's IS_TRAIN.coinsPerMoveStar, a song's
// IS_KEYS.coinsPerNewStar); a 3-star lesson or song wins a PERFECT medal by its share of PERFECT hits.
//
// Phases: body[data-phase] 'picker' (the lesson cards) or 'lesson'. In a lesson, IsTrain.phase is
// 'loading' (the song decoding), 'on', 'done' (its popup) or 'off'; while 'on', each move goes through
// IsTrain.step (numbers in IS_TRAIN):
//   trace    the first time, Tour Loop's tracing (trace.js): the swipe's tracks where the concert puts
//            its guides, numbered dots, filled in behind the finger, a heart pacing each on the beat, the
//            hint hand when left alone; the idols' pose follows how far it is traced;
//   traced   a moment's praise, then
//   beat     the swipe three times as on stage, with the concert's rules (IsSwipe.judge: a hand per
//            side going the arrow's way; a swirl in the middle) and its timing: the ring closes on the
//            beat, the window is IS_PROMPT's; enough hits pass, else the run again;
//   learned  "HANDS UP!" and how it is swiped on stage; the move is saved (IsSave.learnMove) and is in
//            concerts from now on. Then the next move, or the lesson's popup (stars from the on-the-beat
//            hits).
// A move already learned skips the tracing (it is a tutorial once): straight to one run of
// IS_TRAIN.studioPrompts prompts, faster once the move has IS_TRAIN.fastFrom stars. Every run's share of
// hits is the move's stars (IsSave.setMoveStars); a mastered move counts more on stage (IS_MASTERY).
// Studio (opts.studio: a city id): the comeback prep's practice (prep.js) of the least practised moves;
// its popup and Back return to the prep, and it saves no lesson stars.
// The beat is the lesson song's as heard; where no audio runs (a muted headless test) a clock of its own.
//
// The positions (ranks.js, on unless ?noranks): the picker is the three positions' room cards (badge,
// title, level, level bar, the next unlock) instead of the lessons and the Songs shelf; a card opens its
// level track (IsRank.track), whose button trains toward the next level. Vocal and Rap runs are keys.js's.
// A newly unlocked input comes in the next run, early, and the run freezes on its first one (IS_NEW_INPUT):
// the bubble names it, the hint hand swipes it, the player's swipe goes on with the song (Dance here,
// Vocal and Rap in keys.js).
// The Dance room: a room run (opts.room, opts.chart) is the concert's swipes without the crowd: a chart from IsChart.build on a song of an open city (rotating),
// with every move the rank has unlocked, the idols dancing each phrase's clip. Every hit fills the rank bar
// (IS_RANK); the run's end gives each move its stars (as Studio) and the points; a new rank pops its badge
// and the girls dance its new move. The hint hand swipes a new move's first prompts (IS_RANK.handHits hits).

// An arrow's character, by its direction's signs (diagonals included).
const IS_ARROW = { '0,-1': '↑', '0,1': '↓', '-1,0': '←', '1,0': '→', '1,-1': '↗', '-1,-1': '↖', '-1,1': '↙', '1,1': '↘' };
const isArrowOf = ([dx, dy]) => IS_ARROW[`${Math.sign(Math.round(dx * 10))},${Math.sign(Math.round(dy * 10))}`];

const IsTrain = {
  lesson: null, phase: 'off', step: null, move: 0, at: 0,
  prompts: [],        // the on-the-beat guides (chart.js's prompt shape)
  round: 0, roundHits: 0,
  replay: false,      // the move was learned before this lesson: no tracing, one run (Studio)
  moveResults: [],    // per move of the lesson: { move, stars, before }
  hits: 0, total: 0,  // on-the-beat prompts hit / given, the whole lesson (the stars)
  perfects: 0,        // hits graded PERFECT, the whole lesson (the medal: IS_MEDAL)
  lastTouch: 0,       // the beat of the last finger down or track traced (the hint hand after IS_TRAIN.hintBeats)
  posing: false,      // the idols' pose follows the tracing (else they dance the move)
  poseF: 0,           // how far into the move the idols are shown (0..1, eased toward the traced share)
  clock: 0, spb: 0.5, songKey: null, token: 0, nextId: 1,
  result: null,
  allOpen: false,     // debug: every lesson open
  runPts: 0, ptsBefore: 0,   // a room run: rank points won so far, and the total before it
  phrases: [], phraseAt: -1, // a room run: the chart's phrases, the one danced now
  handKey: null,             // a room run: the prompt the hint hand is swiping
  endAt: null,               // a room run: the beat its results come up (a little after the last prompt)
  roomRuns: 0,               // room runs this session (the song rotates)
  fresh: [],                 // a room run's new moves still to show (IS_NEW_INPUT)
  intro: null,               // the run frozen on one's first prompt: { id, p, t0 (ms) }

  init() {
    $('lessonHome').onclick = () => { TlAudio.sfxBack(); this.back(); };
    $('pickHome').onclick = () => { TlAudio.sfxBack(); IsHub.enter(); };
  },

  opened(l) { return this.allOpen || !l.after || !!IsSave.d.cities[l.after]; },
  // Back from a lesson: the prep for Studio, else the picker.
  back() {
    const city = this.opts?.studio;
    if (!city) { this.enterPicker(); return; }
    this.stop();
    IsPrep.enter(city);
  },

  // A move's concert swipe as a small picture: its arrows (two, each hand's way, or one in the middle),
  // or the swirl's line.
  glyph(id, tint = '#7240e0') {
    const m = IS_MOVES[id];
    let art = '';
    if (m.kind === 'basic') {
      const sides = ['L', 'R'].filter((side) => m.dirs[side]);
      for (const side of sides) {
        const cx = sides.length === 1 ? 50 : side === 'L' ? 30 : 70;
        const [dx, dy] = m.dirs[side];
        const tip = [cx + dx * 18, 50 + dy * 18];
        const tail = [cx - dx * 18, 50 - dy * 18];
        const h = (s) => [tip[0] - dx * 12 + s * -dy * 10, tip[1] - dy * 12 + s * dx * 10];
        art += `<path d="M${tail} L${tip} M${h(1)} L${tip} L${h(-1)}"/>`;
      }
    } else {
      const pts = IS_SWIRLS[m.shape].map(([x, y]) => `${(50 + x * 32).toFixed(1)},${(50 + y * 32).toFixed(1)}`);
      const [x0, y0] = pts[0].split(',');
      art = `<polyline points="${pts.join(' ')}"/><circle cx="${x0}" cy="${y0}" r="6" fill="#fff" stroke="none"/>`;
    }
    return `<i class="mvGlyph" style="--t:${tint}"><svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${art}</svg></i>`;
  },
  // How a move is done, in words.
  howTo(id) {
    const m = IS_MOVES[id];
    if (m.kind === 'swirl') return 'Draw the line in the middle with one finger';
    if (!m.dirs.L || !m.dirs.R) return `Swipe ${isArrowOf(m.dirs.L || m.dirs.R)} with one finger`;
    return `Swipe ${isArrowOf(m.dirs.L)} ${isArrowOf(m.dirs.R)}: one hand, or both for DOUBLE`;
  },
  traceTip(id) {
    const m = IS_MOVES[id];
    if (m.kind === 'swirl') return 'Trace the line from 1 to the end';
    return m.dirs.L && m.dirs.R ? 'Trace an arrow from 1 to the end' : 'Trace the arrow from 1 to the end';
  },

  // The studio room, lit, not zoomed.
  room() {
    document.body.classList.remove('dark');
    const bg = $('bg');
    if (!bg.src.endsWith(TL_STUDIO.src)) bg.src = TL_STUDIO.src;
    bg.style.objectPosition = TL_STUDIO.pos;
    TlUI.bgKey = null;   // the concert's camera wrote the room's transform itself
    TlUI.bgZoom(0, 0, 1);
    TlIdols.list.forEach((d) => TlIdols.tint(d.i, 1));
    TlHand.hide();
  },

  // --- the picker
  enterPicker() {
    IsConcert.leave();
    IsMap.leave();
    IsHub.leave();
    IsWardrobe.leave();
    IsKeys.stop();
    IsPrep.leave();
    this.stop();
    document.body.dataset.phase = 'picker';
    this.room();
    TlIdols.hideAll();
    TlAudio.play(TL_HUB_MUSIC);
    const d = IsSave.d;
    $('pickPanel').classList.toggle('ranked', IS_RANKED);
    if (IS_RANKED) { this.renderRooms(); return; }
    $('lessonCards').innerHTML = IS_LESSONS.map((l) => {
      const open = this.opened(l);
      const isNew = open && !d.lessonStars[l.id];
      const after = IS_CITIES.find((c) => c.id === l.after);
      return `<button class="lessonCard ${open ? '' : 'locked'}${isNew ? ' isNew' : ''}" data-id="${l.id}">
        ${isNew ? '<span class="newTag">NEW</span>' : ''}${IsRewards.medal(`lesson:${l.id}`)}
        <b>${l.name}</b><small>&#9835; ${TL_SONGS[l.song].name}</small>
        <span class="glyphs">${l.moves.map((m) => this.glyph(m)).join('')}</span>
        <small>${l.moves.map((m) => IS_MOVES[m].name).join(' · ')}</small>
        ${TlUI.stars(d.lessonStars[l.id] || 0)}
        <span class="lockCover"><i></i>${after ? `Play ${after.name} first` : ''}</span></button>`;
    }).join('');
    for (const b of $('lessonCards').children) {
      b.onclick = () => {
        const l = IS_LESSONS.find((x) => x.id === b.dataset.id);
        if (!this.opened(l)) {
          TlAudio.sfxBack();
          TlUI.pop(`Play ${IS_CITIES.find((c) => c.id === l.after).name} first!`, TlUI.W / 2, TlUI.H * 0.2, '#ffe066');
          return;
        }
        TlAudio.sfxTap();
        this.start(l);
      };
    }
    this.renderSongs();
    const ready = d.learned.length > 0;
    $('pickFoot').innerHTML = `<button class="btn ${ready ? '' : 'off'}" id="pickConcert">${ready ? 'World map &#9992;' : 'Learn a move first'}</button>`;
    $('pickConcert').onclick = () => {
      if (!IsSave.d.learned.length) { TlAudio.sfxBack(); return; }
      TlAudio.sfxTap();
      IsMap.enter();
    };
  },

  // The positions' picker: a room card each (Vocal, Dance, Rap): its badge, title and bar, what it has
  // unlocked, the next rank's unlocks locked; the world map below.
  renderRooms() {
    $('lessonCards').innerHTML = IS_POSITIONS.map((pos) => {
      const pts = IsRank.pts(pos);
      const r = IsRank.rank(pos);
      const fresh = IsRank.pending(pos);
      const nx = IsRank.nextUnlock(pos);
      return `<button class="roomCard${fresh.length ? ' isNew' : ''}" data-pos="${pos}" style="--c:${IS_RANKS[pos].color}">
        ${fresh.length ? '<span class="newTag">NEW</span>' : ''}
        ${IsRank.badge(r, pos, 'big')}<b>${IsRank.entry(r, pos).title}</b>
        <span class="rkLine lvLine">${IsRank.levelBar(pts, pos)}</span>
        <span class="glyphs">${IsRank.kit(pos).map((m) => IsRank.glyph(m, pos)).join('')}${fresh.map((m) => IsRank.glyph(m, pos)).join('')}</span>
        ${fresh.length ? `<span class="rkSoon lvReady">New: ${fresh.map((m) => IsRank.inputName(m)).join(', ')}!</span>`
          : nx ? `<span class="glyphs rkSoon"><i class="lockIco"></i>${nx.ids.map((m) => IsRank.glyph(m, pos, '#9a86c0')).join('')}<small>Lv ${nx.level}</small></span>` : ''}
        <i class="roomGo">&#9654;</i></button>`;
    }).join('');
    for (const b of $('lessonCards').children) b.onclick = () => { TlAudio.sfxTap(); this.openTrack(b.dataset.pos); };
    $('songCards').innerHTML = '';
    $('pickFoot').innerHTML = '<button class="btn" id="pickConcert">World map &#9992;</button>';
    $('pickConcert').onclick = () => { TlAudio.sfxTap(); IsMap.enter(); };
  },
  // A room run's song: one of an open city's, the next one each run (all positions share the turn).
  roomSong() {
    const open = IS_CITIES.filter((c) => IsMap.played(c) || IsMap.status(c).ok);
    const songs = [...new Set((open.length ? open : [IS_CITIES[0]]).map((c) => c.song))];
    const song = songs[this.roomRuns++ % songs.length];
    return { song, city: IS_CITIES.find((c) => c.song === song) };
  },
  // A position's level track (a room card's tap): its button trains toward the next level.
  openTrack(pos) {
    IsRank.track(pos, { play: () => this.startRoom(pos) });
  },
  // A room run. Dance: the chart of the song with the taught moves and any new one (IsRank.pending), here.
  // Vocal and Rap: IS_RANK.runLines lyric lines of the song (a different stretch each run) in keys.js,
  // with the taught notes and any new kind (keys.js shows it).
  startRoom(pos = 'dance') {
    const { song, city } = this.roomSong();
    if (pos !== 'dance') {
      const lyr = IS_LYRICS[song];
      const n = IS_RANK.runLines;
      const at = (this.roomRuns * 3) % Math.max(1, lyr.lines.length - n + 1);
      IsKeys.start(song, { room: pos, lines: [at, Math.min(lyr.lines.length, at + n)] });
      return;
    }
    // every move with no star yet (a new one) is in the run, a new one as early as can be: of a few
    // seeds, the one whose first new prompt comes first
    const fresh = IsRank.pending('dance');
    const moves = [...IsRank.learned(), ...fresh];
    const starless = moves.filter((m) => !IsSave.moveStarsOf(m));
    let chart = null;
    let best = Infinity;
    for (let k = 0; k < 12; k++) {
      const c = IsChart.build({ ...city, id: `room${this.roomRuns}.${k}`, swirl: IS_RANK.swirl, stage: {} }, moves, IS_RANK.runBeats);
      if (!starless.every((m) => c.prompts.some((p) => p.move === m))) { chart ??= c; continue; }
      const at = fresh.length ? c.prompts.findIndex((p) => fresh.includes(p.move)) : 0;
      if (at < best) { best = at; chart = c; }
      if (at <= 0) break;
    }
    this.start({ id: 'room:dance', name: IsRank.title('dance'), song, moves: [] }, { room: 'dance', chart, fresh });
  },

  // The Songs shelf: one card a song, in tour order, open once a city with it is open on the map; a tap
  // plays the whole song in Melody Keys and comes back here.
  songsOpen() {
    const out = [];
    for (const c of IS_CITIES) {
      let s = out.find((x) => x.id === c.song);
      if (!s) out.push(s = { id: c.song, city: c, open: false });
      if (IsMap.played(c) || IsMap.status(c).ok) s.open = true;
    }
    return out;
  },
  renderSongs() {
    const songs = this.songsOpen();
    $('songCards').innerHTML = songs.map((s) => {
      const st = IsSave.partStars(s.id, IS_SONG_PARTS[s.id][0].id);
      return `<button class="songCard ${s.open ? '' : 'locked'}" data-id="${s.id}">
        <i class="songNote">&#9835;</i><b>${TL_SONGS[s.id].name}</b>${IsRewards.medal(`song:${s.id}`)}${TlUI.stars(st)}
        <span class="lockCover"><i></i>${s.city.name}</span></button>`;
    }).join('');
    for (const b of $('songCards').children) {
      b.onclick = () => {
        const s = songs.find((x) => x.id === b.dataset.id);
        if (!s.open) {
          TlAudio.sfxBack();
          TlUI.pop(`Fly to ${s.city.name} first!`, TlUI.W / 2, TlUI.H * 0.2, '#ffe066');
          return;
        }
        TlAudio.sfxTap();
        IsKeys.start(s.id, { from: 'training' });
      };
    }
  },

  // --- the lesson
  // opts (the onboarding): solo — only Mina's slot (the player's girl) in the studio; onDone(result) —
  // the end popup has one button that calls it, instead of Training / Home / World map; next — that
  // popup's { say, btn } (default: on to the audition).
  async start(lesson, opts = {}) {
    IsConcert.leave();
    IsMap.leave();
    IsHub.leave();
    IsWardrobe.leave();
    IsKeys.stop();
    IsPrep.leave();
    this.stop();
    Object.assign(this, { lesson, opts, move: 0, step: null, hits: 0, total: 0, perfects: 0, result: null, prompts: [], moveResults: [],
      runPts: 0, ptsBefore: opts.room ? IsRank.pts(opts.room) : 0, phrases: [], phraseAt: -1, handKey: null, endAt: null,
      fresh: (opts.fresh || []).slice(), intro: null });
    IsRank.introBubble(null, null, null);
    document.body.dataset.phase = 'lesson';
    this.room();
    IsSwipe.clear();
    $('lsName').textContent = lesson.name;
    this.callOut('', '', false);
    $('lessonReps').innerHTML = '';
    TL_IDOLS.forEach((def, i) => { IsCloset.apply(i); TlIdols.idle(i); });
    this.place();
    this.renderMoves();
    const song = TL_SONGS[lesson.song];
    this.spb = 60 / song.bpm;
    this.songKey = song.key;
    this.phase = 'loading';
    const token = ++this.token;
    TlAudio.unlock();
    await TlAudio.play(song.key, { restart: true });
    if (token !== this.token || this.phase !== 'loading') return;   // left while the song decoded
    this.phase = 'on';
    this.clock = 0;
    if (opts.room) this.startRun();
    else this.startMove(0);
  },

  // A room run starts: the chart's prompts as they are (the first a phrase into the song).
  startRun() {
    const ch = this.opts.chart;
    Object.assign(this, { step: 'beat', round: 1, roundHits: 0, replay: true, phrases: ch.phrases, phraseAt: -1 });
    this.prompts = ch.prompts.map((p) => ({ ...p, id: this.nextId++, done: p.done ? { L: null, R: null } : undefined }));
    this.total = this.prompts.length;
    this.callOut(`Lv ${IsRank.level(this.opts.room)}`, 'Swipe on the beat!', false);
    this.renderReps();
    TlAudio.sfxNice();
  },
  // The idols dance the phrase that is on (a beat early, so the move is up as its prompt shows); the hint
  // hand swipes a prompt whose move has no star yet (a new rank's swipe), until IS_RANK.handHits of it are hit.
  roomTick(beat) {
    let k = -1;
    this.phrases.forEach((ph, i) => { if (ph.beat <= beat + 1) k = i; });
    if (k >= 0 && k !== this.phraseAt) { this.phraseAt = k; this.dance(this.phrases[k].clip); }
    const guided = (q) => !IsSave.moveStarsOf(q.move) && this.prompts.filter((o) => o.move === q.move && o.state === 'hit').length < IS_RANK.handHits;
    const p = this.prompts.find((q) => q.state === 'wait' && guided(q) && beat >= q.beat - IS_PROMPT.open && beat <= this.closeBeat(q));
    const key = p ? `room${p.id}` : null;
    if (key === this.handKey) return;
    this.handKey = key;
    if (!p) { TlHand.hide(); return; }
    const gd = IsSwipe.parts(p)[0];
    const step = Math.max(1, Math.floor(gd.pts.length / 16));
    TlHand.drag(gd.pts.filter((_, i) => i % step === 0 || i === gd.pts.length - 1), key);
  },

  // ---- a new move's first prompt in a room run (IS_NEW_INPUT): frozen as it lands, the bubble and the hint
  // hand, and the player's swipe (judged on the frozen beat) goes on with the song. Returns whether frozen.
  introTick(beat) {
    if (!this.intro) {
      const p = this.fresh.length && this.prompts.find((q) => q.state === 'wait' && this.fresh.includes(q.move) && beat >= q.beat - IS_NEW_INPUT.early);
      if (!p) return false;
      this.intro = { id: p.move, p, t0: performance.now() };
      this.fresh = this.fresh.filter((m) => m !== p.move);
      p.auto = false;
      TlAudio.stop(0.15);
      this.clock = p.beat * this.spb;
      this.dance(IS_MOVES[p.move].clips[0]);
      IsRank.introBubble('dance', p.move, 'new', `${this.howTo(p.move)}, like the hand!`);
      const gd = IsSwipe.parts(p)[0];
      const step = Math.max(1, Math.floor(gd.pts.length / 16));
      this.handKey = `intro${p.id}`;
      TlHand.drag(gd.pts.filter((_, i) => i % step === 0 || i === gd.pts.length - 1), this.handKey);
      return true;
    }
    const I = this.intro;
    if (I.done) return true;   // the song starting again
    if (I.p.state === 'hit') { this.introDone(); return true; }
    if (IS_AUTO && !I.p.auto && performance.now() - I.t0 > IS_NEW_INPUT.autoSec * 1000) {
      I.p.auto = true;
      for (const gd of IsSwipe.parts(I.p).slice(0, 1)) IsMain.fakeStroke(gd.pts.map(([x, y]) => [x / TlUI.W, y / TlUI.H]), I.p.kind === 'swirl' ? 24 : 6);
    }
    return true;
  },
  async introDone() {
    const I = this.intro;
    I.done = true;
    IsRank.teach('dance', [I.id]);
    IsRank.introBubble('dance', I.id, 'nice');
    TlAudio.sfxNice();
    TlHand.hide();
    this.handKey = null;
    const token = this.token;
    await TlAudio.play(this.songKey, { restart: true, offset: I.p.beat * this.spb });
    if (token === this.token) this.intro = null;
  },

  audioLive() { return !!TlAudio.ctx && TlAudio.ctx.state === 'running'; },
  // The lesson song's beat now, counted from its start (it loops: the count does not wrap).
  beat() {
    const A = TlAudio;
    if (this.intro) return this.clock / this.spb;   // frozen on a new move (the clock holds its beat)
    if (this.audioLive() && A.cur && A.cur.key === this.songKey) return ((A.ctx.currentTime - A.cur.start - A.latency) * A.rate) / this.spb;
    return this.clock / this.spb;
  },

  // The band in a row, Mina in front (move-sketch's lineup, the whole band in view).
  place() {
    const W = TlUI.W;
    const u = TlUI.H / 100;
    const spread = Math.min(MS_SPREAD.h * u, MS_SPREAD.maxW * W);
    TL_MS_SLOT.forEach((star, i) => {
      if (this.opts?.solo && i !== TL_LEAD) { TlIdols.hide(i); return; }
      const d = MS_IDOLS.find((x) => x.star === star);
      TlIdols.place(i, W / 2 + d.side * spread, (d.top + d.h) * u, d.h * u);
    });
    TlIdols.sortDepth();
  },
  // All three dance a move's clip, its bounces on the song's beats (as the concert's danceMove).
  dance(clip) {
    TL_IDOLS.forEach((_, i) => {
      const st = TlIdols.state(i);
      if (!st) return;
      const dur = st.data.skeletonData.findAnimation(clip)?.duration || 4;
      TlIdols.play(i, clip, true, (dur / (IS_CLIP_BEATS * this.spb)) * IS_RATE);
    });
  },

  get moveId() { return this.lesson.moves[this.move]; },

  startMove(i) {
    this.move = i;
    this.round = 0;
    this.prompts = [];
    this.renderMoves();
    this.replay = IsSave.d.learned.includes(this.moveId);
    if (this.replay) {   // learned before: no tracing, the idols dance it and the run starts
      IsTrace.clear();
      this.posing = false;
      this.dance(IS_MOVES[this.moveId].clips[0]);
      this.toBeat();
      return;
    }
    this.hold(IS_MOVES[this.moveId].clips[0]);   // they learn it with the player: still until it is traced
    this.step = 'trace';
    this.lastTouch = this.beat();
    IsTrace.setup(this.moveId, this.beat(), {
      dot: (t, k) => this.traceDot(t, k),
      done: (t) => this.traceDone(t),
      short: (t) => { TlAudio.sfxMiss(); TlUI.pop('Almost! Again from 1', t.pts[0][0], t.pts[0][1] - TlUI.H * 0.07, '#ffd0f0'); },
      far: (x, y, t) => { TlAudio.sfxBack(); TlUI.pop('Start at 1!', t.pts[0][0], t.pts[0][1] - TlUI.H * 0.07, '#ffe066'); },
    });
    this.callOut(IS_MOVES[this.moveId].name, this.traceTip(this.moveId), false);
    this.renderReps();
  },

  // ---- tracing (trace.js tells)
  traceDot(t, k) {
    const notes = [523, 587, 659, 784, 880, 1047];
    TlAudio.tone(notes[Math.min(notes.length - 1, k)], 0.3, 'sine', 0.14);
    const [x, y] = t.pts[t.dots[k]];
    TlFx.burst(x, y, t.col, 6);
    if (k > 0) TlUI.pop(['NICE!', 'GREAT!', 'COOL!', 'WOW!', 'YES!'][(k - 1) % 5], x, y - TlUI.H * 0.06, '#ffe066');
  },
  // The idols stop on the move's first frame; from now on they move only as far as it is traced (pose).
  hold(clip) {
    this.posing = true;
    this.poseF = 0;
    TL_IDOLS.forEach((_, i) => {
      const e = TlIdols.state(i)?.setAnimation(0, clip, false);
      if (!e) return;
      e.timeScale = 0;
      e.trackTime = 0;
    });
  },
  traceDone(t) {
    this.lastTouch = this.beat();
    TlFx.burst(t.pts[t.pts.length - 1][0], t.pts[t.pts.length - 1][1], '#ffe066', 18);
    if (this.step !== 'trace') return;   // one traced arrow is enough (one hand is): a second finishing does nothing more
    this.step = 'traced';
    this.at = this.beat() + 3;
    this.posing = false;
    this.dance(IS_MOVES[this.moveId].clips[0]);
    TlHand.hide();
    TlAudio.sfxLevel();
    this.callOut('You got it!', this.howTo(this.moveId), false);
  },
  // While tracing, the idols hold the move as far as the furthest-traced arrow (one is enough), over its
  // first phrase (8 of its 12 beats); eased, so a finger's jumps and a track starting over glide.
  pose() {
    const target = IsTrace.tracks.reduce((n, t) => Math.max(n, t.pos / (t.pts.length - 1)), 0);
    this.poseF += (target - this.poseF) * IS_TRAIN.poseEase;
    TL_IDOLS.forEach((_, i) => {
      const e = TlIdols.state(i)?.tracks[0];
      if (e && e.timeScale === 0) e.trackTime = this.poseF * e.animation.duration * (IS_CHART.phrase / IS_CLIP_BEATS);
    });
  },

  // A guide whose ring closes on beat `b` (the concert's prompt).
  prompt(b) {
    const m = IS_MOVES[this.moveId];
    const p = { id: this.nextId++, beat: b, move: this.moveId, kind: m.kind, state: 'wait' };
    if (m.kind === 'basic') p.done = { L: null, R: null };
    else p.span = IS_CHART.swirlBeats;
    return p;
  },
  closeBeat(p) { return p.beat + (p.kind === 'swirl' ? p.span : 0) + IS_PROMPT.close; },
  // Prompts a stroke starting now may answer: those in their window (a hit one too, while its other
  // arrow is up for a DOUBLE: p.more).
  open(beat) {
    return this.prompts.filter((p) => (p.state === 'wait' || p.more) && beat >= p.beat - IS_PROMPT.open && beat <= this.closeBeat(p));
  },

  // ---- strokes (swipe.js)
  stroke(kind, s) {
    if (this.phase !== 'on') return;
    const beat = this.beat();
    if (this.step === 'trace') {
      const [x, y] = s.pts[s.pts.length - 1];
      if (kind === 'start') { this.lastTouch = beat; TlHand.hide(); IsTrace.press(s.id, x, y); }
      else if (kind === 'move') IsTrace.drag(s.id, x, y);
      else IsTrace.release(s.id);
      return;
    }
    if (kind === 'start') this.lastTouch = beat;
    IsSwipe.judge(kind, s, kind === 'start' ? this.open(beat) : [], {
      hand: (p, half, q) => this.hand(p, half, q),
      wrong: (p, st) => this.say('Other way!', st.pts[st.pts.length - 1]),
      swirl: (p, q) => this.good(p, q),
    });
  },
  // A gentle correction near where the finger is.
  say(text, at) {
    TlAudio.sfxBack();
    TlUI.pop(text, at[0], at[1] - TlUI.H * 0.06, '#ffd0f0');
  },

  // One hand of a basic move swiped the right way: the first is the hit (one hand is enough, as on
  // stage); the other arrow, if the move has two, stays up for a DOUBLE (praise only).
  hand(p, half, quality) {
    p.done[half] = quality;
    IsSwipe.answered(p, half, true);
    const gd = IsSwipe.guide(p, half);
    TlFx.burst(gd.end[0], gd.end[1], '#ffe066', 8);
    if (p.state === 'hit') {
      p.more = false;
      TlUI.pop(IS_WORDS.double, gd.end[0], Math.min(gd.end[1], gd.start[1]) - TlUI.H * 0.06, '#ffe066');
      TlFx.burst(gd.end[0], gd.end[1], '#ffe066', 18);
      TlAudio.sfxOnBeat(this.roundHits + 2);
      return;
    }
    this.good(p, quality);
    p.more = IsSwipe.parts(p).some((g) => !p.done[g.side]);
  },
  good(p, quality) {
    p.state = 'hit';
    if (p.kind === 'swirl') IsSwipe.answered(p, 'C', true);
    const col = quality === 'perfect' ? '#ffe066' : quality === 'great' ? '#8ff7ff' : '#ffb3e6';
    for (const gd of IsSwipe.parts(p).filter((g) => p.kind === 'swirl' || p.done[g.side])) {
      TlUI.pop(IS_WORDS[quality], gd.end[0], Math.min(gd.end[1], gd.start[1]) - TlUI.H * 0.06, col);
      TlFx.burst(gd.end[0], gd.end[1], quality === 'perfect' ? '#ffe066' : '#ff9ad5', quality === 'perfect' ? 18 : 10);
    }
    for (const i of p.kind === 'swirl' || this.opts?.solo ? [1] : [0, 2]) {
      const d = TlIdols.list[i];
      if (d?.shown) TlFx.burst(d.x, d.y - d.h * 0.05, TL_IDOLS[d.i].color, 8);
    }
    // she does what I do (react.js): the dancers strike the move's key pose
    const loop = this.opts?.room ? this.phrases[p.phrase]?.clip : IS_MOVES[p.move || this.moveId]?.clips[0];
    IsReact.pose(this.opts?.solo ? [1] : [0, 1, 2], loop, quality, this.spb);
    this.hits++;
    if (quality === 'perfect') this.perfects++;
    this.roundHits++;
    if (this.opts?.room && !this.opts.onDone) {   // the onboarding's taste (opts.onDone): no rank points
      const n = quality === 'perfect' ? IS_RANK.perfect : IS_RANK.hit;
      this.runPts += n;
      const gd = IsSwipe.parts(p)[0];
      TlUI.pop(`+${n}`, gd.end[0], gd.end[1] + TlUI.H * 0.05, '#ffe066');
      this.roomHud();
    }
    TlAudio.sfxSwipe(this.roundHits, quality);
    this.checkRound();
    this.renderReps();
  },

  // Traced: the swipe as on stage, on the beat; the first prompt a little over a bar away, on a bar line.
  toBeat() {
    this.step = 'beat';
    this.round++;
    this.roundHits = 0;
    IsTrace.clear();
    const T = IS_TRAIN;
    const b0 = Math.ceil((this.beat() + T.leadBeats) / 4) * 4;
    const swirl = IS_MOVES[this.moveId].kind === 'swirl';
    const fast = this.replay && IsSave.moveStarsOf(this.moveId) >= T.fastFrom;
    const step = swirl ? T.swirlStep : fast ? T.fastStep : T.beatStep;
    const n = this.replay ? T.studioPrompts : T.beatPrompts;
    this.prompts = Array.from({ length: n }, (_, k) => this.prompt(b0 + k * step));
    this.total += n;
    const title = this.replay ? `${IS_MOVES[this.moveId].name}!` : this.round > 1 ? 'Once more!' : 'Now like on stage!';
    this.callOut(title, `${this.howTo(this.moveId)} as the ring closes${fast ? ' (faster!)' : ''}`, false);
    this.renderReps();
    TlAudio.sfxNice();
  },
  miss(p) {
    p.state = 'miss';
    for (const gd of IsSwipe.parts(p)) if (!p.done?.[gd.side]) IsSwipe.answered(p, gd.side, false);
    TlAudio.sfxMiss();
    this.renderReps();
    this.checkRound();
  },
  // The run is over once every prompt is answered: enough hits (or enough runs) and the move is learned.
  checkRound() {
    if (this.prompts.some((p) => p.state === 'wait')) return;
    if (this.opts?.room) { this.endAt ??= this.beat() + 2; return; }   // a last DOUBLE may still be swiping
    if (this.replay || this.roundHits >= IS_TRAIN.beatPass || this.round >= IS_TRAIN.rounds) this.toLearned();
    else this.toBeat();
  },

  // The run is the move's stars (its best is saved); a move not learned yet is learned now.
  toLearned() {
    this.step = 'learned';
    this.at = this.beat() + IS_TRAIN.learnedBeats;
    const share = this.prompts.length ? this.roundHits / this.prompts.length : 1;
    const S = IS_TRAIN.stars;
    const stars = share >= S.three ? 3 : share >= S.two ? 2 : 1;
    const { before, coins } = IsSave.setMoveStars(this.moveId, stars);
    this.moveResults.push({ move: this.moveId, stars, before, coins });
    this.prompts = [];
    const name = IS_MOVES[this.moveId].name;
    if (this.replay) {
      const best = IsSave.moveStarsOf(this.moveId);
      const line = best >= IS_MASTERY.stars ? (before < IS_MASTERY.stars ? 'Mastered! It shines on stage &#10024;' : 'Mastered!')
        : stars > before ? 'New best! Again for three stars' : 'Three stars masters it';
      this.callOut(`${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, `${name}: ${line.replace(/&#10024;/, '✨')}`, true);
    } else {
      IsSave.learnMove(this.moveId);
      this.callOut(`${name}!`, `Learned! On stage: ${this.howTo(this.moveId).toLowerCase()}`, true);
    }
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.12, 50);
    TlAudio.sfxCheer();
    this.renderMoves(true);
    this.renderReps();
  },

  // ---- every frame
  update(dt) {
    if (document.body.dataset.phase !== 'lesson') return;
    if (this.phase !== 'off' && !this.audioLive() && !this.intro) this.clock += dt * IS_RATE;
    const beat = this.phase === 'on' || this.phase === 'done' ? this.beat() : 0;
    this.place();
    if (this.phase === 'on') this.tick(beat);
    const tracing = this.phase === 'on' && (this.step === 'trace' || this.step === 'traced');
    IsSwipe.draw(dt, this.prompts.filter((p) => (p.state === 'wait' || p.more) && beat >= p.beat - IS_PROMPT.show), beat,
      tracing ? (g, u) => IsTrace.draw(g, u, beat) : null);
  },
  tick(beat) {
    const T = IS_TRAIN;
    if (this.step === 'trace') {
      if (this.posing) this.pose();
      // left alone: the hint hand traces the first track still to do
      const t = IsTrace.tracks.find((q) => !q.done);
      if (t && !IsTrace.touching() && beat - this.lastTouch > T.hintBeats) {
        const step = Math.max(1, Math.floor(t.pts.length / 16));
        TlHand.drag(t.pts.filter((_, i) => i % step === 0 || i === t.pts.length - 1), `trace${this.move}${t.side}`);
      }
    } else if (this.step === 'traced' && beat >= this.at) {
      this.toBeat();
    } else if (this.step === 'beat') {
      if (this.opts?.room) {
        if (this.introTick(beat)) return;
        this.roomTick(beat);
        if (this.endAt != null && beat >= this.endAt) { this.finishRoom(); return; }
      }
      for (const p of this.prompts) {
        if (p.state === 'wait' && beat > this.closeBeat(p)) this.miss(p);
        if (p.more && beat > this.closeBeat(p)) IsSwipe.closeMore(p);
      }
    } else if (this.step === 'learned' && beat >= this.at) {
      if (this.move + 1 < this.lesson.moves.length) this.startMove(this.move + 1);
      else this.finish();
      return;
    }
    if (IS_AUTO) this.autoStep(beat);
  },

  // ?autoplay: does it itself through the real input path: traces each track a beat after the last
  // (one finger after the other), then swipes the prompts as the concert's autoplay (?autoplay=0.3
  // leaves that share of them).
  autoStep(beat) {
    if (this.step === 'trace') {
      const t = IsTrace.tracks.find((q) => !q.done);
      if (t && beat - this.lastTouch > 1 && !IsTrace.touching()) {
        this.lastTouch = beat;
        IsMain.fakeStroke(t.pts.map(([x, y]) => [x / TlUI.W, y / TlUI.H]), 2);
      }
      return;
    }
    for (const p of this.prompts) {
      if (p.state !== 'wait' || p.auto || beat < p.beat - 0.15) continue;
      p.auto = true;
      if (Math.random() < IS_AUTO_MISS) continue;
      const parts = IsSwipe.parts(p);
      for (const gd of IsMain.oneHand ? parts.slice(0, 1) : parts) {
        IsMain.fakeStroke(gd.pts.map(([x, y]) => [x / TlUI.W, y / TlUI.H]), p.kind === 'swirl' ? 24 : 6);
      }
    }
  },

  // ---- the lesson's HUD
  callOut(title, line, unlock) {
    const c = $('lessonCall');
    c.querySelector('.title').textContent = title;
    c.querySelector('p').textContent = line;
    c.classList.toggle('unlock', !!unlock);
    if (title) tlReplay(c, 'on');
  },
  renderMoves(doneNow = false) {
    if (this.opts?.room) { this.roomHud(); return; }
    $('lmList').innerHTML = this.lesson.moves.map((m, i) => {
      const done = i < this.move || (doneNow && i === this.move);
      return `<div class="lmRow ${i === this.move && !done ? 'cur' : ''} ${done ? 'done' : ''}">${this.glyph(m)}${IS_MOVES[m].name}</div>`;
    }).join('');
  },
  // A room run's HUD: the rank's badge and title, the bar filling with each hit.
  roomHud() {
    const pos = this.opts.room;
    const pts = this.ptsBefore + this.runPts;
    const r = IsRank.rankOf(pts, pos);
    $('lsName').innerHTML = `${IsRank.badge(r, pos)}${IsRank.entry(r, pos).title}`;
    $('lmList').innerHTML = `<span class="rkLine">${IsRank.levelBar(pts, pos)}</span>`;
  },
  // Progress dots: each on-the-beat prompt (gold hit, grey missed).
  renderReps() {
    const el = $('lessonReps');
    if (this.step === 'beat') {
      el.innerHTML = this.prompts.map((p) => `<i class="${p.state === 'hit' ? 'hit' : p.state === 'miss' ? 'miss' : ''}"></i>`).join('');
    } else el.innerHTML = '';
  },

  finish() {
    this.phase = 'done';
    this.step = 'done';
    this.prompts = [];
    const share = this.total ? this.hits / this.total : 1;
    const S = IS_TRAIN.stars;
    const stars = share >= S.three ? 3 : share >= S.two ? 2 : 1;
    const studio = !!this.opts?.studio;
    const medal = studio ? 0 : isMedalOf(stars, this.total ? this.perfects / this.total : 1);
    const coins = this.moveResults.reduce((a, r) => a + r.coins, 0);
    const got = studio ? { newStars: 0, xp: 0, medal: 0, medalBefore: 0 } : IsSave.finishLesson(this.lesson.id, stars, medal);
    this.result = { stars, share, coins, perfects: this.perfects, ...got };
    this.callOut('', '', false);
    $('lessonReps').innerHTML = '';
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 70);
    TlAudio.sfxCheer();
    const moves = this.lesson.moves;
    const onDone = this.opts?.onDone;
    if (studio) { this.studioDone(stars); return; }
    if (onDone) {   // the onboarding: on to what it says is next (opts.next: { say, btn })
      const next = this.opts.next || { say: 'Ready for your audition?', btn: 'Audition &#9654;' };
      TlUI.popup(`<div class="title">${IS_TRAIN.titles[stars]}</div>
        ${TlUI.stars(stars)}
        <p>${moves.length > 1 ? `${moves.length} new moves` : 'A new move'}! ${next.say}</p>
        <div class="popGlyphs">${moves.map((m) => `<span>${this.glyph(m)}${IS_MOVES[m].name}</span>`).join('')}</div>
        <div class="popBtns"><button class="btn" id="prOnDone">${next.btn}</button></div>`, {
        prOnDone: () => { TlUI.closePopup(); onDone(this.result); },
      });
      [0, 1, 2].slice(0, stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
      return;
    }
    TlUI.popup(`<div class="title">${IS_TRAIN.titles[stars]}</div>
      ${TlUI.stars(stars)}
      <p>${this.hits} of ${this.total} on the beat${stars === 3 ? ` &middot; ${this.perfects} PERFECT` : ''}</p>
      ${IsRewards.practiceHtml({ ...got, coins })}
      <div class="popGlyphs">${moves.map((m) => `<span>${this.glyph(m)}${IS_MOVES[m].name}</span>`).join('')}</div>
      <div class="popBtns"><button class="btn violet" id="prAgain">Training</button><button class="btn violet" id="prHome">Home</button><button class="btn" id="prConcert">World map &#9992;</button></div>`, {
      prAgain: () => { TlUI.closePopup(); this.enterPicker(); },
      prHome: () => { TlUI.closePopup(); IsHub.enter(); },
      prConcert: () => { TlUI.closePopup(); IsMap.enter(); },
    });
    [0, 1, 2].slice(0, stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
  },

  // A room run's end: each move's stars (its share of hits, as Studio), the rank points, the stars of the
  // run. A new rank: its badge pops, its title, its new swipes, and the girls dance the first of them.
  finishRoom() {
    if (this.phase !== 'on') return;
    this.phase = 'done';
    this.step = 'done';
    TlHand.hide();
    const pos = this.opts.room;
    const S = IS_TRAIN.stars;
    const onDone = this.opts.onDone;
    if (onDone) {   // the onboarding's taste: its moves learned (a star each, no coins, no XP, no rank points), on to what is next
      const share = this.total ? this.hits / this.total : 1;
      for (const m of new Set(this.prompts.map((p) => p.move))) {
        IsSave.learnMove(m);
        IsSave.d.moveStars[m] = Math.max(1, IsSave.moveStarsOf(m));
      }
      IsSave.write();
      this.prompts = [];
      this.callOut('', '', false);
      $('lessonReps').innerHTML = '';
      TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 70);
      TlAudio.sfxCheer();
      this.result = { stars: share >= S.three ? 3 : share >= S.two ? 2 : 1, share, coins: 0, perfects: this.perfects, pts: 0 };
      onDone(this.result);
      return;
    }
    const starsOf = (share) => (share >= S.three ? 3 : share >= S.two ? 2 : 1);
    const byMove = {};
    for (const p of this.prompts) {
      const m = (byMove[p.move] ||= { hit: 0, n: 0 });
      m.n++;
      if (p.state === 'hit') m.hit++;
    }
    let coins = 0;
    for (const [move, m] of Object.entries(byMove)) {
      const stars = starsOf(m.hit / m.n);
      const r = IsSave.setMoveStars(move, stars);
      coins += r.coins;
      this.moveResults.push({ move, stars, before: r.before, coins: r.coins });
    }
    const share = this.total ? this.hits / this.total : 1;
    const stars = starsOf(share);
    this.prompts = [];
    this.callOut('', '', false);
    $('lessonReps').innerHTML = '';
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 70);
    TlAudio.sfxCheer();
    const got = IsRank.runEnd({ pos, hits: this.hits, total: this.total, pts: this.runPts, coins, stars },
      { again: () => this.startRoom(pos), back: () => this.enterPicker() });
    this.result = { stars, share, coins, perfects: this.perfects, pts: this.runPts, ...got };
    if (got.fresh.length) this.dance(IS_MOVES[got.fresh[0]].clips[0]);   // the girls show the new swipe
  },

  // Studio's end: each move's stars from this run (a new best marked), then again or back to the prep.
  studioDone(stars) {
    const rows = this.moveResults.map((r) => `<span class="${r.stars > r.before ? 'best' : ''}">${this.glyph(r.move)}${TlUI.stars(r.stars)}${IsSave.mastered(r.move) ? '<small>MASTERED</small>' : r.stars > r.before ? '<small>NEW BEST</small>' : ''}</span>`).join('');
    TlUI.popup(`<div class="title">${IS_TRAIN.titles[stars]}</div>
      ${TlUI.stars(stars)}
      <p>${this.hits} of ${this.total} on the beat</p>
      <div class="popGlyphs studio">${rows}</div>
      ${IsRewards.practiceHtml({ coins: this.result.coins })}
      <p>&#9733;&#9733;&#9733; moves shine on stage</p>
      <div class="popBtns"><button class="btn violet" id="stAgain">Again</button><button class="btn" id="stBack">Back to prep</button></div>`, {
      stAgain: () => { TlUI.closePopup(); IsPrep.city = IS_CITIES.find((c) => c.id === this.opts.studio); IsPrep.studio(); },
      stBack: () => { TlUI.closePopup(); this.back(); },
    });
    [0, 1, 2].slice(0, stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
  },

  // Leaves the lesson (Back, its popup's buttons, a concert): the guides go, the song stops.
  stop() {
    if (this.phase === 'off') return;
    this.phase = 'off';
    this.step = null;
    this.token++;
    this.prompts = [];
    this.posing = false;
    this.handKey = null;
    this.intro = null;
    IsRank.introBubble(null, null, null);
    IsReact.clear([0, 1, 2]);
    IsTrace.clear();
    IsSwipe.clear();
    TlHand.hide();
    TlAudio.stop(0.3);
    TL_IDOLS.forEach((_, i) => TlIdols.idle(i));
  },

  // For __game.state() while Training is up.
  state() {
    const lesson = document.body.dataset.phase === 'lesson';
    return {
      phase: lesson ? `lesson:${this.phase === 'on' ? this.step : this.phase}` : 'picker',
      lesson: this.lesson?.id, move: this.move, moveId: this.lesson ? this.moveId : null, round: this.round,
      beat: +(lesson && this.phase !== 'off' ? this.beat() : 0).toFixed(2), audio: this.audioLive(), frames: IsMain.frames,
      traced: IsTrace.tracks.map((t) => `${t.side}:${t.done ? 'done' : `${t.pos}/${t.pts.length - 1}`}`),
      prompts: this.prompts.map((p) => `${p.state}${p.done ? `:${p.done.L ? 'L' : ''}${p.done.R ? 'R' : ''}` : ''}`),
      hits: this.hits, total: this.total, learned: IsSave.d.learned.slice(), lessonStars: { ...IsSave.d.lessonStars }, result: this.result,
      replay: this.replay, studio: this.opts?.studio || null, moveStars: { ...IsSave.d.moveStars }, moveResults: this.moveResults,
      room: this.opts?.room || null, runPts: this.runPts, ranks: IsRank.state(),
      clips: TlIdols.list.map((d) => d.wc?.state?.tracks[0]?.animation?.name),
    };
  },
};
