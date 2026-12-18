// keys.js — Melody Keys (body[data-phase=keys]): the way to learn a song, from the comeback prep or
// Training's Songs shelf (opts.from 'training'). The whole song is one run (its one IS_SONG_PARTS part,
// about a minute); its sung words fall as tiles onto three big keys, one tile a word (IS_LYRICS, timed by
// the karaoke's syllables), and a tap on the key as its tile lands sings that word: it lights up gold in
// the line above. Stars from the share of words hit (IS_KEYS.stars); one star learns the song and opens
// its concert (IsSave.finishPart). New stars pay XP and coins once; a 3-star run wins a PERFECT medal by
// its share of PERFECT hits (IS_MEDAL). Replayable as often as wanted.
//
// Phases (IsKeys.phase): 'loading' (the song decoding), 'play', 'done' (its popup), 'off'.
// A tile: { beat, lane, words: [word index in its line], line (IS_LYRICS index), state 'wait'|'hit'|'miss', q }.
// The beat is the song's as heard (TlAudio.songTime); where no audio runs (a muted headless test) a clock.
//
// The positions' rooms (opts.room 'vocal' | 'rap', ranks.js): a Training run of opts.lines lyric lines
// with the position's notes at its rank (pads.js: Vocal's tiles, holds and slides; Rap's Beat Rings,
// doubles and chains). Every hit fills the level bar at the top; the end is the rank's (IsRank.runEnd),
// not the song's. The notes, judging and drawing are pads.js's, the concert's own.
// A new input (IsRank.pending) is in the run, its first one in the first line (pads.js intro). The run
// freezes as it lands (IS_NEW_INPUT): the song stops, a bubble names it and says what to do, the hint hand
// does it, and the player's own tap (both of a double's, a chain's three) or press (a hold, a slide) is
// the hit and the song goes on from there. That teaches it (IsRank.teach).

const IsKeys = {
  phase: 'off', song: null, part: null, opts: null, token: 0,
  notes: [], from: 0, to: 0, spb: 0.5, clock: 0,
  hits: 0, perfect: 0, flash: [0, 0, 0],   // flash: per key, IsMain-frame seconds since it was pressed
  lineShown: null, result: null,
  game: null,         // pads.js's game: { notes, flash, held }
  girl: TL_LEAD,      // the idol at the side, who reacts to each note (react.js)
  held: 0, runPts: 0, ptsBefore: 0,   // a room run: holds kept to their end, rank points won, the total before
  fresh: [],          // a room run's new inputs still to show (IS_NEW_INPUT)
  intro: null,        // the run frozen on one: { id, notes (its group), beat (frozen), t (seconds) }
  guide: null,        // after it: the hold or slide being held, the hint hand still on it

  init() {
    $('keysHome').onclick = () => { TlAudio.sfxBack(); this.back(); };
    const at = (e) => { const st = $('stage').getBoundingClientRect(); return [e.clientX - st.left, e.clientY - st.top]; };
    const t = $('keysTouch');
    t.addEventListener('pointerdown', (e) => { t.setPointerCapture?.(e.pointerId); this.input('start', e.pointerId, ...at(e)); });
    t.addEventListener('pointermove', (e) => this.input('move', e.pointerId, ...at(e)));
    for (const k of ['pointerup', 'pointercancel']) t.addEventListener(k, (e) => this.input('end', e.pointerId, ...at(e)));
  },

  // ---- the part's tiles
  // One tile a word (a word under IS_KEYS.minGap beats after the last tile joins it); the keys walk a
  // little melody line by line (seeded: the same part is always the same tune).
  tilesFor(songId, part) {
    const lyr = IS_LYRICS[songId];
    const K = IS_KEYS;
    const out = [];
    for (let li = part.lines[0]; li < part.lines[1]; li++) {
      const text = lyr.lines[li];
      if (!text) continue;
      const words = text.split(' ');
      const syl = words.map(isSyllables);
      const total = syl.reduce((a, n) => a + n, 0);
      const rnd = isRandom(`${songId}|${li}`);
      let at = lyr.start + li * IS_CHART.phrase;
      let lane = 1;
      let same = 0;
      words.forEach((w, k) => {
        const last = out[out.length - 1];
        if (last && last.line === li && at - last.beat < K.minGap) last.words.push(k);
        else {
          if (last && last.line === li) {
            const r = rnd();
            let step = r < 0.35 ? 0 : r < 0.68 ? 1 : -1;
            if (step === 0 && same >= 1) step = lane === 0 ? 1 : -1;
            if (lane + step < 0 || lane + step >= K.lanes) step = -step;   // off the edge: back the other way
            const next = lane + step;
            same = next === lane ? same + 1 : 0;
            lane = next;
          }
          out.push({ beat: at, lane, words: [k], line: li, state: 'wait', q: null });
        }
        at += (lyr.sing * syl[k]) / total;
      });
    }
    return out;
  },

  // ---- in and out
  // opts.city: the comeback prep's city (Back and the popup return there); opts.from 'training': the
  // Songs shelf (back there); else the hub.
  async start(songId, opts = {}) {
    IsConcert.leave();
    IsMap.leave();
    IsHub.leave();
    IsWardrobe.leave();
    IsTrain.stop();
    IsPrep.leave();
    TlUI.closePopup();
    const room = opts.room;
    const part = room ? { id: `room:${room}`, lines: opts.lines } : IS_SONG_PARTS[songId][0];
    const lyr = IS_LYRICS[songId];
    const song = TL_SONGS[songId];
    Object.assign(this, { song: songId, part, opts, hits: 0, perfect: 0, flash: [9, 9, 9], lineShown: null, result: null, held: 0, runPts: 0, ptsBefore: room ? IsRank.pts(room) : 0 });
    const kit = room ? IsRank.kit(room) : IS_RANKS.vocal.base;
    this.fresh = room && !opts.solo ? IsRank.pending(room) : [];   // new inputs: in the run, the first one shown
    this.intro = null;
    this.guide = null;
    this.game = { notes: IsPad.notesFor(room || 'vocal', songId, part.lines, [...kit, ...this.fresh], this.fresh), flash: this.flash, held: {} };
    this.notes = this.game.notes;
    this.spb = 60 / song.bpm;
    this.from = lyr.start + part.lines[0] * IS_CHART.phrase;
    this.to = lyr.start + part.lines[1] * IS_CHART.phrase;
    document.body.dataset.phase = 'keys';
    this.room();
    $('keysTitle').innerHTML = `&#9835; ${song.name}`;
    $('keysLine').innerHTML = '';
    $('keysNext').textContent = '';
    document.body.classList.toggle('padRap', room === 'rap');
    IsRank.introBubble(null, null, null);
    if (room) { this.hud(); this.call(`Lv ${IsRank.level(room)}`, this.fresh.length ? `Something new is coming: ${IsRank.inputName(this.fresh[0])}!` : room === 'rap' ? 'Tap each ring as the star lands!' : 'Tap the key as each word lands!'); }
    else this.call(song.name, 'Tap the key as each word lands!');
    this.phase = 'loading';
    const token = ++this.token;
    const startBeat = Math.max(0, this.from - IS_KEYS.leadBeats);
    this.clock = startBeat * this.spb;
    TlAudio.unlock();
    await TlAudio.play(song.key, { loop: false, restart: true, offset: startBeat * this.spb });
    if (token !== this.token || this.phase !== 'loading') return;   // left while the song decoded
    this.phase = 'play';
  },
  // The studio, Mina (the player's girl) singing at the side; the keys in the middle.
  room() {
    document.body.classList.remove('dark');
    const bg = $('bg');
    if (!bg.src.endsWith(TL_STUDIO.src)) bg.src = TL_STUDIO.src;
    bg.style.objectPosition = TL_STUDIO.pos;
    TlUI.bgKey = null;
    TlUI.bgZoom(0, 0, 1);
    TlIdols.hideAll();
    TlIdols.setRendering(true);
    const W = TlUI.W;
    const H = TlUI.H;
    const girl = this.opts?.room && !this.opts.solo ? IS_RANKS[this.opts.room].girl : TL_LEAD;   // the rapper raps her room (the onboarding: the player's girl)
    this.girl = girl;
    IsCloset.apply(girl);
    TlIdols.tint(girl, 1);
    TlIdols.place(girl, Math.min(W * 0.13, this.lanesX(0) - H * 0.12), H * 0.98, H * 0.72);
    TlIdols.play(girl, IS_REACT.base[this.role()], true, 0.8);
  },
  // Whose reactions her girl plays (react.js): the Rap room's, or singing (a Vocal room, Melody Keys).
  role() { return this.opts?.room === 'rap' ? 'rap' : 'vocal'; },
  // A room run's title: the rank's badge and title, the level bar filling with each hit.
  hud() {
    const pos = this.opts.room;
    const pts = this.ptsBefore + this.runPts;
    const r = IsRank.rankOf(pts, pos);
    $('keysTitle').innerHTML = `${IsRank.badge(r, pos)}${IsRank.entry(r, pos).title}<span class="rkLine">${IsRank.levelBar(pts, pos)}</span>`;
  },

  // ---- a new input's first one (IS_NEW_INPUT)
  // Every frame of play: freezes on the first note of a new kind as it lands.
  introWatch(beat) {
    if (!this.fresh.length || this.intro) return;
    const n = this.notes.find((q) => q.state === 'wait' && this.fresh.includes(IsPad.kindOf(q)) && beat >= q.beat - IS_NEW_INPUT.early);
    if (!n) return;
    const id = IsPad.kindOf(n);
    this.intro = { id, notes: IsPad.groupOf(this.notes, n), beat: n.beat, t: 0 };
    this.fresh = this.fresh.filter((x) => x !== id);
    TlAudio.stop(0.15);
    this.clock = n.beat * this.spb;
    IsRank.introBubble(this.opts.room, id, 'new');
    this.introHand();
  },
  // The hint hand on what to do now: a tap on the next ring, a long press, a press and slide.
  introHand() {
    const I = this.intro;
    const n = I.notes.find((q) => q.state === 'wait');
    if (!n) return;
    const [x, y] = IsPad.at(n);
    if (n.to != null) TlHand.drag([[x, y], [x, y], [x, y], [IsPad.laneX(n.to), y], [IsPad.laneX(n.to), y]], `intro${n.beat}`);
    else if (n.len) TlHand.drag(Array.from({ length: 6 }, () => [x, y]), `intro${n.beat}`);   // a long press
    else TlHand.tap(x, y);
  },
  // A finger down while frozen: on the next ring of the group (a tap input), or on the hold's key (it is
  // held, and the song goes on while it is). Anything else waits.
  introInput(kind, id, x, y) {
    const I = this.intro;
    if (kind !== 'start') return;
    const n = I.notes.find((q) => q.state === 'wait');
    if (n.len) {
      const got = IsPad.press(this.game, id, x, y, I.beat);
      if (got?.note !== n) return;
      this.scored(n, 'perfect');
      if (IS_AUTO) n.autoId = id;
      this.guide = n;
      this.introDone();
      return;
    }
    const [nx, ny] = IsPad.at(n);
    if (Math.hypot(x - nx, y - ny) > IsPad.ringR() * IS_RINGS.slack * 1.3) return;
    n.state = 'hit';
    n.q = 'perfect';
    this.scored(n, 'perfect');
    if (I.notes.every((q) => q.state === 'hit')) this.introDone();
    else this.introHand();
  },
  // Done: taught, "Nice!", and the song on from the frozen beat.
  async introDone() {
    const I = this.intro;
    IsRank.teach(this.opts.room, [I.id]);
    IsRank.introBubble(this.opts.room, I.id, 'nice');
    TlAudio.sfxNice();
    if (!this.guide) TlHand.hide();
    const beat = I.notes[I.notes.length - 1].beat;   // the song goes on from the group's last note (a double's second, a chain's third)
    this.clock = beat * this.spb;
    const token = this.token;
    await TlAudio.play(TL_SONGS[this.song].key, { loop: false, restart: true, offset: beat * this.spb });
    if (token === this.token) this.intro = null;
  },
  back() {
    const city = this.opts?.city;
    const training = this.opts?.from === 'training' || !!this.opts?.room;
    this.stop();
    if (city) IsPrep.enter(city); else if (training) IsTrain.enterPicker(); else IsHub.enter();
  },
  stop() {
    if (this.phase === 'off') return;
    this.phase = 'off';
    this.token++;
    TlHand.hide();
    TlAudio.stop(0.3);
    IsReact.clear([0, 1, 2]);
    TlIdols.idle(TL_LEAD);
    TlIdols.idle(0);
    document.body.classList.remove('padRap');
    IsRank.introBubble(null, null, null);
    this.intro = null;
    const cv = $('keysCv');
    cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
  },

  audioLive() { return !!TlAudio.ctx && TlAudio.ctx.state === 'running'; },
  beat() {
    const A = TlAudio;
    if (this.intro) return this.clock / this.spb;   // frozen on a new input (the clock holds its beat)
    if (this.audioLive() && A.cur && A.cur.key === TL_SONGS[this.song].key) return A.songTime / this.spb;
    return this.clock / this.spb;
  },

  // ---- the keys (stage px)
  laneW() { return Math.min(IS_KEYS.laneW * TlUI.H, IS_KEYS.maxW * TlUI.W); },
  lanesX(lane) { return TlUI.W / 2 - (IS_KEYS.lanes * this.laneW()) / 2 + lane * this.laneW(); },
  laneAt(x) {
    const l = Math.floor((x - this.lanesX(0)) / this.laneW());
    return l >= 0 && l < IS_KEYS.lanes ? l : -1;
  },

  // A finger on the screen (stage px): down sings the note under it (pads.js judges: a tile's key, a
  // ring's circle), moving slides a held slide, up ends a hold.
  input(kind, id, x, y) {
    if (this.phase !== 'play') return;
    if (this.intro && !this.guide) { this.introInput(kind, id, x, y); return; }
    const beat = this.beat();
    if (kind === 'move') { IsPad.drag(this.game, id, x); return; }
    if (kind === 'end') { const h = IsPad.release(this.game, id, beat); if (h) this.holdEnd(h); return; }
    const got = IsPad.press(this.game, id, x, y, beat);
    const lane = this.laneAt(x);
    if (!got) {
      if (lane >= 0 && this.notes.some((n) => n.kind === 'tile')) TlAudio.tone(IS_KEYS.tones[lane] / 2, 0.12, 'sine', 0.05);   // a soft empty key
      return;
    }
    this.scored(got.note, got.quality);
  },
  // A note hit: the count, its sound, burst and word, the points in a room, the line's word lit.
  scored(n, quality) {
    const perfect = quality === 'perfect';
    this.hits++;
    if (perfect) this.perfect++;
    const [cx, cy] = IsPad.at(n);
    if (n.kind === 'tile') TlAudio.sfxKey(IS_KEYS.tones[n.lane], perfect);
    else TlAudio.sfxSwipe(this.hits, perfect ? 'perfect' : 'great');
    TlFx.burst(cx, cy, IsPad.color(n), perfect ? 16 : 9);
    TlUI.pop(perfect ? 'PERFECT!' : 'GOOD!', cx, cy - TlUI.H * 0.1, perfect ? '#ffe066' : '#8ff7ff');
    IsReact.hit(this.girl, this.role(), IsPad.kindOf(n), quality, this.spb);   // she sings (or raps) it
    if (this.opts?.room) this.addPts(perfect ? IS_RANK.perfect : IS_RANK.hit, cx, cy);
    this.markWords(n);
    const tip = this.tipKey();
    if (!IsSave.d.tips[tip] && this.hits >= IS_KEYS.teachHits) { IsSave.seeTip(tip); TlHand.hide(); }
  },
  // A hold's end: kept to the end (a star burst, a rank point in a room), or let go early.
  holdEnd({ note: n, done }) {
    const [x, y] = [IsPad.laneX(n.to ?? n.lane), IS_KEYS.hitY * TlUI.H];
    IsReact.release(this.girl, this.role(), done, this.spb);
    if (!done) { TlUI.pop('Hold it!', x, y - TlUI.H * 0.18, '#ffd0f0'); return; }
    this.held++;
    TlFx.burst(x, y, '#ffe066', 18);
    TlAudio.sfxSparkle();
    TlUI.pop(n.to != null ? 'SLIDE!' : 'HOLD!', x, y - TlUI.H * 0.18, '#ffe066');
    if (this.opts?.room) this.addPts(IS_RANK.held, x, y);
  },
  addPts(n, x, y) {
    if (this.opts?.onDone) return;   // the onboarding's taste: no rank points (it gives the Rookie title only)
    this.runPts += n;
    TlUI.pop(`+${n}`, x + TlUI.H * 0.07, y, '#ffe066');
    this.hud();
  },
  // The one-time hint hand's tip: Melody Keys' (and the Vocal room's) or the Rap room's.
  tipKey() { return this.opts?.room === 'rap' ? 'rings' : 'keys'; },

  // ---- every frame
  update(dt) {
    if (document.body.dataset.phase !== 'keys' || this.phase === 'off') return;
    for (let l = 0; l < this.flash.length; l++) this.flash[l] += dt;
    if (this.phase === 'play') {
      if (!this.audioLive() && !this.intro) this.clock += dt * IS_RATE;
      if (this.intro && !this.guide) {   // frozen on a new input: the player (or ?autoplay) does it
        this.intro.t += dt;
        if (IS_AUTO && this.intro.t > IS_NEW_INPUT.autoSec) {
          const n = this.intro.notes.find((q) => q.state === 'wait');
          if (n) { n.auto = true; this.introInput('start', IsPad.autoId--, ...IsPad.at(n)); }
        }
        this.draw(this.beat());
        return;
      }
      const beat = this.beat();
      this.introWatch(beat);
      if (this.intro) { this.draw(this.beat()); return; }
      const ev = IsPad.tick(this.game, beat);
      for (const n of ev.missed) this.markWords(n);
      for (const h of ev.holds) this.holdEnd(h);
      if (this.guide && this.guide.state !== 'held') { this.guide = null; TlHand.hide(); }
      this.showLine(beat);
      if (!this.guide) this.teach(beat);
      if (IS_AUTO) this.autoStep(beat);
      if (beat > this.to + 1) this.finish();
    }
    this.draw(this.phase === 'play' ? this.beat() : this.to + 1);
  },

  // The hint hand taps the next tile's key, a save's first game (IsSave.d.tips.keys).
  teach(beat) {
    if (IsSave.d.tips[this.tipKey()]) return;
    const n = IsPad.teachNote(this.game, beat);
    if (!n) { TlHand.hide(); return; }
    TlHand.tap(...IsPad.at(n));
  },
  // ?autoplay: taps each tile on its beat (?autoplay=0.3 leaves that share).
  autoStep(beat) {
    IsPad.autoStep(this.game, beat, IS_AUTO_MISS, (kind, id, x, y) => this.input(kind, id, x, y));
  },

  // The sung line above the keys: its words, gold once sung, grey once missed; the next line under it.
  showLine(beat) {
    const lyr = IS_LYRICS[this.song];
    const li = Math.max(this.part.lines[0], Math.min(this.part.lines[1] - 1, Math.floor((beat + 1.5 - lyr.start) / IS_CHART.phrase)));
    if (li === this.lineShown) return;
    this.lineShown = li;
    const el = $('keysLine');
    el.innerHTML = (lyr.lines[li] || '♪ ♪ ♪').split(' ').map((w, k) => `<span data-k="${k}">${w}</span>`).join(' ');
    for (const n of this.notes) if (n.line === li && n.state !== 'wait') this.markWords(n);
    let next = li + 1;
    while (next < this.part.lines[1] && !lyr.lines[next]) next++;
    $('keysNext').textContent = next < this.part.lines[1] ? lyr.lines[next] : '';
    tlReplay(el, 'pop');
  },
  markWords(n) {
    if (n.line !== this.lineShown || !n.words) return;
    for (const k of n.words) $('keysLine').querySelector(`[data-k="${k}"]`)?.classList.add(n.state === 'hit' ? 'sung' : 'missed');
  },

  draw(beat) { IsPad.draw($('keysCv'), this.notes, this.song, this.flash, beat); },
  // The keys and their falling tiles on canvas cv (stage size): Melody Keys' own, and the concert's
  // vocal sections (sections.js), so the stage's tiles are the trained ones. alpha fades it all;
  // laneFill: the lanes' colour (lighter on stage, so the singer shows through).
  drawTiles(cv, beat, notes, songId, flash, alpha = 1, laneFill = 'rgba(40,10,90,.42)') {
    const W = TlUI.W;
    const H = TlUI.H;
    const r = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    const g = cv.getContext('2d');
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, W, H);
    g.globalAlpha = alpha;
    const K = IS_KEYS;
    const lw = this.laneW();
    const top = K.topY * H;
    const hit = K.hitY * H;
    const u = H / 100;
    // the lanes: see-through columns, the key at the hit line (lit for a moment when pressed)
    for (let l = 0; l < K.lanes; l++) {
      const x = this.lanesX(l);
      g.fillStyle = laneFill;
      this.round(g, x + lw * 0.06, top - 4 * u, lw * 0.88, hit - top + 16 * u, 2.4 * u);
      g.fill();
      const lit = Math.max(0, 1 - flash[l] / 0.25);
      g.fillStyle = K.colors[l];
      g.globalAlpha = alpha * (0.55 + 0.45 * lit);
      this.round(g, x + lw * 0.1, hit - 4 * u, lw * 0.8, 9 * u, 2.4 * u);
      g.fill();
      g.globalAlpha = alpha;
      g.lineWidth = 0.5 * u;
      g.strokeStyle = '#fff';
      g.stroke();
    }
    // the hit line
    g.fillStyle = 'rgba(255,230,120,.9)';
    g.fillRect(this.lanesX(0) + lw * 0.06, hit - 0.3 * u, K.lanes * lw - lw * 0.12, 0.6 * u);
    // the tiles, falling onto the line on their word's beat
    const lyr = IS_LYRICS[songId];
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // a hold's body (pads.js): a ribbon up to its end beat, bending to the next key for a slide; held, its
    // head stays on the line and the ribbon shortens
    const yOf = (b) => hit - ((b - beat) / K.fallBeats) * (hit - top);
    const xOf = (n, b) => {
      const c = (l) => this.lanesX(l) + lw / 2;
      if (n.to == null) return c(n.lane);
      const t = Math.max(0, Math.min(1, ((b - n.beat) / n.len - 0.35) / 0.5));
      return c(n.lane) + (c(n.to) - c(n.lane)) * t * t * (3 - 2 * t);
    };
    for (const n of notes) {
      if (!n.len || n.state === 'hit') continue;
      const b0 = n.state === 'held' ? Math.max(n.beat, beat) : n.beat;
      const b1 = n.beat + n.len;
      if ((b0 - beat) / K.fallBeats > 1.05 || (b1 - beat) / K.fallBeats < -0.25) continue;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const b = b0 + ((b1 - b0) * i) / 14;
        if ((b - beat) / K.fallBeats > 1.05) break;
        pts.push([xOf(n, b), yOf(b)]);
      }
      if (pts.length < 2) continue;
      g.globalAlpha = alpha * (n.state === 'miss' ? 0.3 : n.state === 'held' ? 0.95 : 0.7);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = '#fff';
      g.lineWidth = lw * 0.36 + 0.9 * u;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.strokeStyle = n.state === 'miss' ? '#8a80a8' : K.colors[n.to ?? n.lane];
      g.lineWidth = lw * 0.36;
      g.stroke();
      // its end: a star where the finger lets go (on the slide's key)
      const [ex, ey] = pts[pts.length - 1];
      if ((b1 - beat) / K.fallBeats <= 1.05) IsPad.star(g, ex, ey, 2.6 * u, 0, K.colors[n.to ?? n.lane]);
      if (n.state === 'held') {   // the head glowing on the line
        g.globalAlpha = alpha;
        g.beginPath();
        g.arc(xOf(n, beat), hit, lw * 0.3, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,240,170,.85)';
        g.fill();
      }
    }
    g.globalAlpha = alpha;
    for (const n of notes) {
      if (n.state === 'hit' || n.state === 'held') continue;
      const k = (n.beat - beat) / K.fallBeats;   // 1 at the top, 0 on the line
      if (k > 1.05 || k < -0.25) continue;
      const y = hit - k * (hit - top);
      const x = this.lanesX(n.lane) + lw * 0.14;
      const w = lw * 0.72;
      const h = 7 * u;
      g.globalAlpha = alpha * (n.state === 'miss' ? 0.35 : Math.min(1, (1.05 - k) * 5));
      g.fillStyle = n.state === 'miss' ? '#8a80a8' : K.colors[n.lane];
      this.round(g, x, y - h / 2, w, h, 2 * u);
      g.fill();
      g.lineWidth = 0.45 * u;
      g.strokeStyle = '#fff';
      g.stroke();
      g.fillStyle = '#3a1670';
      g.font = `800 ${2.6 * u}px Fredoka, sans-serif`;
      const word = n.words.map((i) => lyr.lines[n.line].split(' ')[i]).join(' ');
      g.fillText(word.length > 12 ? `${word.slice(0, 11)}…` : word, x + w / 2, y + 0.2 * u, w * 0.92);
    }
    g.globalAlpha = 1;
  },
  round(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  },

  // The call at the top: the part's name and a line, fading.
  call(big, small) {
    const el = $('keysCall');
    el.querySelector('b').textContent = big;
    el.querySelector('small').textContent = small;
    tlReplay(el, 'on');
  },

  // ---- the end
  finish() {
    this.phase = 'done';
    TlHand.hide();
    TlAudio.stop(0.8);
    if (this.opts?.room) { this.finishRoom(); return; }
    const K = IS_KEYS;
    const total = this.notes.length;
    const share = total ? this.hits / total : 1;
    const stars = share >= K.stars.three ? 3 : share >= K.stars.two ? 2 : share >= K.stars.one ? 1 : 0;
    const perfectShare = total ? this.perfect / total : 1;
    const medal = isMedalOf(stars, perfectShare);
    const got = IsSave.finishPart(this.song, this.part.id, stars, medal);
    this.result = { stars, share, perfectShare, hits: this.hits, total, ...got };
    if (stars) { TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 60); TlAudio.sfxCheer(); } else TlAudio.sfxMiss();
    const learnedNow = stars > 0 && got.before === 0;
    const line = learnedNow ? `Song learned!${this.opts?.city ? ' The concert is open &#10024;' : ''}`
      : stars === 3 && medal < 3 ? `${this.perfect} of ${total} PERFECT: more for a ${IS_MEDAL.names[medal + 1]} medal!`
      : stars ? `${this.hits} of ${total} words sung` : `Sing ${Math.ceil(total * K.stars.one)} of ${total} words to learn it`;
    const backTo = this.opts?.city ? 'Back to prep' : this.opts?.from === 'training' ? 'Training' : 'Home';
    TlUI.popup(`<div class="title">${K.titles[stars]}</div>
      ${TlUI.stars(stars)}
      <p>${line}</p>${IsRewards.practiceHtml(got)}
      <div class="popBtns"><button class="btn violet" id="kyAgain">Again</button><button class="btn" id="kyBack">${backTo}</button></div>`, {
      kyAgain: () => { TlUI.closePopup(); this.start(this.song, this.opts); },
      kyBack: () => { TlUI.closePopup(); this.back(); },
    });
    [0, 1, 2].slice(0, stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
  },

  // A room run's end: its stars (the share of notes hit, as Melody Keys'), the rank's popup. The
  // onboarding's taste (opts.onDone): no points (the Rookie title only), and the onboarding says what is next.
  finishRoom() {
    const K = IS_KEYS;
    const pos = this.opts.room;
    const total = this.notes.length;
    const share = total ? this.hits / total : 1;
    const stars = share >= K.stars.three ? 3 : share >= K.stars.two ? 2 : 1;
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 60);
    TlAudio.sfxCheer();
    if (this.opts.onDone) {
      this.result = { stars, share, hits: this.hits, total, held: this.held, pts: 0 };
      this.opts.onDone(this.result);
      return;
    }
    const got = IsRank.runEnd({ pos, hits: this.hits, total, pts: this.runPts, stars },
      { again: () => IsTrain.startRoom(pos), back: () => { this.stop(); IsTrain.enterPicker(); } });
    this.result = { stars, share, hits: this.hits, total, held: this.held, pts: this.runPts, ...got };
  },
  // For __game.state() while Melody Keys is up.
  state() {
    return {
      phase: `keys:${this.phase}`, song: this.song, part: this.part?.id, beat: +(this.phase === 'off' ? 0 : this.beat()).toFixed(2),
      from: this.from, to: this.to, audio: this.audioLive(), frames: IsMain.frames,
      tiles: this.notes.length, hits: this.hits, perfect: this.perfect, missed: this.notes.filter((n) => n.state === 'miss').length,
      line: $('keysLine').textContent, result: this.result, parts: { ...IsSave.d.songParts[this.song] },
      room: this.opts?.room || null, runPts: this.runPts, held: this.held,
      intro: this.intro ? { id: this.intro.id, beat: this.intro.beat, notes: this.intro.notes.length } : null, fresh: this.fresh.slice(),
      kinds: this.notes.reduce((o, n) => { const k = IsPad.kindOf(n); o[k] = (o[k] || 0) + 1; return o; }, {}),
    };
  },
};
