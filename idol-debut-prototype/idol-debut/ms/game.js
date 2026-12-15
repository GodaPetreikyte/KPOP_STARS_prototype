// game.js — the levels and the lesson. A level teaches one dance: one move per body part (level 1's
// made up front, MS_LEVEL1; from level 2 the player's picks in the builder). For each body part in turn:
//   wait    the line is up and the player may draw at any time. On a bar line the tutorial plays: the
//           heart draws the line at MS_HEART_SPEED, the line filling behind it and the idols' part
//           moving along. After it the heart keeps going round the line on its own; with no touch for
//           MS_HINT_IDLE_BEATS the tutorial plays again. A touch on the start dot ends either at once;
//   draw    the player draws at their own pace (nothing is timed), the part following the finger; the
//           line is learned once traced to its end (lifted early: back to wait, given after MS_TRIES);
//   learned the part now dances in time with the song, and the next part's line comes on the next bar.
// After the last part the band shows the whole dance (full: the showcase, MS_SHOWCASE_BEATS, the
// camera moving round them), then the level's popup (results: its stars, Again, Next). Again replays
// the same dance; Next opens the builder (build: one body part at a time, pick a move from those
// unlocked, the idols dancing each pick at once beside it), and its last step starts that level. Every level played unlocks
// one more move per part (MS_UNLOCK). Phases: ready (before the first touch) -> wait/draw/learned
// per part -> full -> results -> build -> the next level. Everything waits on song beats (MsAudio.beat()),
// never on timers.

const MsGame = {
  phase: 'loading',
  level: 1,
  dance: null,            // { name (level 1 only), segs: one msSegment per part, in MS_PART_ORDER }
  picks: {},              // the builder's pick per part (clip ids)
  buildLevel: 0,          // the level the builder is building
  buildStep: 0,           // the body part it is on (index into MS_PART_ORDER)
  part: 0,
  at: 0,                  // beat the current phase's timed event starts at
  b0: 0,                  // the beat the finger came down on (?autoplay paces itself from it)
  pos: 0,                 // how far along the line the finger is (fractional sample index)
  nextDot: 1,
  tries: 0,
  tutorAt: null,          // the beat the tutorial (re)starts on while waiting, null when it is not playing
  loopFrom: 0,            // the looping heart's start beat
  idleFrom: 0,            // the beat the line was last left alone from (for the tutorial's replay)
  pointer: null,
  score: 0,               // the level's: a part scores by its try (MS_TRY_SCORES)
  best: 0,
  firstTries: 0,          // parts learned on the first try (the popup says so)
  showFrom: 0,            // the showcase's first beat (main.js runs its camera from it)
  demoDot: -1,            // the last dot the heart reached in the tutorial
  autoplay: null,         // { hit } when ?autoplay
  auto: null,
  learned: [],            // the parts learned this level
  onPop: null,            // (text, color, stagePoint) main.js shows a word
  onTip: null,            // (text, hand) main.js shows the tip line and the hint finger
  onHud: null,
  onResults: null,
  onBuild: null,          // the builder opened or a pick changed: main.js draws it

  get def() { return this.dance; },
  get pdef() { return this.dance.segs[this.part]; },
  get shape() { return MsShapes.get(this.pdef); },

  // ---- levels and the builder
  // How many moves per part are open when building `level` (0 for level 1: it is made up front).
  // (per part: a part's list can be shorter, and then it simply stops growing)
  unlockedCount(level, part = 'arms') {
    return level <= 1 ? 0 : Math.min(MS_UNLOCK[part].length, MS_UNLOCK_START + level - 2);
  },
  options(part, level) { return MS_UNLOCK[part].slice(0, this.unlockedCount(level, part)); },
  // The move this level's builder unlocked (NEW), if any.
  newOption(part, level) {
    const n = this.unlockedCount(level, part);
    return n > MS_UNLOCK_START && n > this.unlockedCount(level - 1, part) ? MS_UNLOCK[part][n - 1] : null;
  },
  // Picks for `level`: the ones kept from before where still open, else each part's first option.
  defaultPicks(level) {
    const out = {};
    for (const p of MS_PART_ORDER) {
      const o = this.options(p, level);
      out[p] = o.includes(this.picks[p]) ? this.picks[p] : o[0];
    }
    return out;
  },
  // A built dance has no name: the HUD says LEVEL n, the showcase SHOWTIME!
  danceFor(level) {
    const pick = level <= 1 ? MS_LEVEL1.pick : this.picks;
    return { name: level <= 1 ? MS_LEVEL1.name : null, segs: MS_PART_ORDER.map((p) => msSegment(p, pick[p])) };
  },

  // Opens level `level`'s first line, the coach drawing it silently, and waits for a touch.
  ready(level = 1) {
    this.phase = 'ready';
    this.level = level;
    if (level > 1) this.picks = this.defaultPicks(level);
    this.dance = this.danceFor(level);
    this.part = 0;
    this.resetScore();
    this.learned = [];
    this.showPart();
    MsIdols.setDance(this.dance.segs);
    MsIdols.setAll('idle');
    MsIdols.setPart(this.pdef.part, 'scrub');
    this.at = Math.ceil(MsAudio.beat() / 4) * 4;
    this.onTip?.('TOUCH TO DANCE!', true);
    this.onHud?.();
  },

  // The first touch: sound and song start, the first demo comes on bar 2.
  begin() {
    if (this.phase !== 'ready') return;
    this.phase = 'starting';
    this.onTip?.('', false);
    Promise.resolve(MsAudio.unlock()).then(() => {
      MsAudio.start();
      this.toPart(4);
    });
  },

  resetScore() {
    this.score = 0;
    this.best = 0;
    this.firstTries = 0;
  },

  // The popup's Next: the builder for the next level, the idols dancing the picks behind it.
  toBuild() {
    if (this.phase !== 'results') return;
    this.phase = 'build';
    this.at = MsAudio.beat();
    this.buildLevel = this.level + 1;
    this.buildStep = 0;
    this.picks = this.defaultPicks(this.buildLevel);
    MsIdols.setDance(MS_PART_ORDER.map((p) => msSegment(p, this.picks[p])));
    MsIdols.setAll('live');
    this.onTip?.('', false);
    this.onBuild?.();
  },

  // A pick in the builder: the idols dance it at once.
  pick(part, id) {
    if (this.phase !== 'build' || !this.options(part, this.buildLevel).includes(id)) return;
    this.picks[part] = id;
    MsIdols.setPartClip(part, MS_CLIPS[id].clip);
    this.onBuild?.();
  },

  // The builder's NEXT (the next body part) or, on the last, DANCE! (the level); back.
  buildNext() {
    if (this.phase !== 'build') return;
    if (this.buildStep < MS_PART_ORDER.length - 1) {
      this.buildStep++;
      this.at = MsAudio.beat();
      this.onBuild?.();
    } else {
      this.startLevel(this.buildLevel);
    }
  },
  buildBack() {
    if (this.phase !== 'build' || this.buildStep === 0) return;
    this.buildStep--;
    this.onBuild?.();
  },

  // The popup's Again (`level` the same) or the builder's GO. The song plays on; the level's first
  // tutorial comes on the next bar line (half a bar away at least). A tap, so it can unlock sound too
  // (never unlocked on a ?results page).
  startLevel(level) {
    if (this.phase !== 'results' && this.phase !== 'build') return;
    this.phase = 'starting';
    this.pointer = null;
    this.auto = null;
    this.level = level;
    this.dance = this.danceFor(level);
    this.part = 0;
    this.resetScore();
    this.learned = [];
    MsIdols.setDance(this.dance.segs);
    MsIdols.setAll('idle');
    this.onTip?.('', false);
    this.onHud?.();
    Promise.resolve(MsAudio.unlock()).then(() => {
      if (!MsAudio.src) MsAudio.start();
      this.toPart(Math.ceil((MsAudio.beat() + 2) / 4) * 4);   // the next bar line at least half a bar away
    });
  },

  showPart() {
    const P = MS_PARTS[this.pdef.part];
    MsPad.shape = this.shape;
    MsPad.col = P.col;
    MsPad.stroke = [];
    MsPad.reset();
    MsPad.drawnTo = -1;
    MsPad.comet = -1;
    MsPad.guide = 1;
    MsPad.showStart = true;
    this.tries = 0;
  },

  // The current part's line, its tutorial on beat `at` (a bar line). The player may draw from now on.
  toPart(at) {
    this.showPart();
    this.toWait('FOLLOW THE HEART!', false);
    this.tutor(at);
    this.onHud?.();
  },

  // Waiting for a touch on the line's start dot (the heart going round the line meanwhile).
  toWait(tip, hand = true) {
    this.phase = 'wait';
    this.auto = null;
    MsPad.guide = 1;
    MsPad.showStart = true;
    MsPad.stroke = [];
    this.toLoop(MsAudio.beat());
    this.onTip?.(tip, hand);
  },

  // The tutorial from beat `at`: the heart draws the line, the line fills behind it and the dance follows.
  tutor(at) {
    this.tutorAt = at;
    this.demoDot = -1;
    MsPad.comet = -1;
    MsPad.reset();
    MsIdols.setPart(this.pdef.part, 'scrub');
    MsIdols.direct(true);   // the heart steers every learned part too
    this.steer(0);
  },

  // The tutorial over (or never on): the heart goes round the line by itself from beat `at`, the line
  // plain again, the learned parts dancing to the song and the part being taught back on her idle
  // (held on the line's start it looked stuck).
  toLoop(at) {
    this.tutorAt = null;
    this.loopFrom = at;
    this.idleFrom = at;
    MsPad.drawnTo = -1;
    MsPad.reset();
    MsIdols.direct(false);
    MsIdols.setPart(this.pdef.part, 'idle');
    this.steer(0);
  },

  // How long the heart takes over the current line, in beats.
  heartBeats() { return this.shape.len / MS_HEART_SPEED; },
  // The heart's share of the line `b` beats after it set off.
  heartShare(b) { return Math.max(0, Math.min(1, b / this.heartBeats())); },

  // Beats into the drawing at line position `pos`: each dot on its beat, evenly between dots.
  lineBeats(pos) {
    const d = this.shape.dots;
    for (let k = 0; k < d.length - 1; k++) {
      if (pos <= d[k + 1]) return (k + Math.max(0, pos - d[k]) / Math.max(1e-6, d[k + 1] - d[k])) * MS_DOT_BEATS;
    }
    return (d.length - 1) * MS_DOT_BEATS;
  },

  // Sets the idols' scrub to `beats` into the drawing.
  steer(beats) { MsIdols.scrubBeat = (this.pdef.from || 0) + beats; },

  // ---- input (main.js forwards pointer events in stage px)
  press(id, x, y) {
    if (this.phase === 'ready') { this.begin(); return; }
    if (this.phase !== 'wait' || this.pointer !== null) return;
    const p = MsPad.toPad(x, y);
    const S = this.shape;
    const s0 = S.pts[0];
    if (Math.hypot(p[0] - s0[0], p[1] - s0[1]) > MS_TRACK.tol * 1.8) {
      this.onPop?.('START HERE!', '#ffe066', MsPad.toStage(s0));
      return;
    }
    this.pointer = id;
    this.b0 = MsAudio.beat();
    this.tutorAt = null;     // a touch ends the tutorial at once
    this.phase = 'draw';
    this.pos = 0;
    MsIdols.setPart(this.pdef.part, 'scrub');   // the finger takes the part being taught ...
    MsIdols.direct(true);   // ... and the whole learned dance
    this.steer(0);
    this.nextDot = 1;
    MsPad.stroke = [p];
    MsPad.drawing = true;
    MsPad.reset();
    MsPad.drawnTo = 0;
    MsPad.showStart = false;
    MsPad.comet = -1;        // the finger draws at its own pace: no heart to keep up with
    this.onTip?.('', false);
    this.reachDot(0);
  },

  drag(id, x, y) {
    if (this.phase !== 'draw' || id !== this.pointer) return;
    const p = MsPad.toPad(x, y);
    // a tiny move is not stored or sparkled, but still tracked: skipping it whole left a finger
    // creeping the last bit onto the end dot short of it (learned only on lifting, last dot unreached)
    const last = MsPad.stroke[MsPad.stroke.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= 0.012) {
      MsPad.stroke.push(p);
      MsPad.trail(p);
    }
    const S = this.shape;
    this.pos = MsShapes.advance(S, this.pos, p);
    this.steer(this.lineBeats(this.pos));
    MsPad.drawnTo = this.pos / (S.pts.length - 1);   // the track fills up to the finger
    // a dot counts a little before the finger is on it (MS_TRACK.reach)
    while (this.nextDot < S.dots.length && this.pos >= S.dots[this.nextDot] - MS_TRACK.reach) {
      this.reachDot(this.nextDot);
      this.nextDot++;
    }
    if (this.pos >= S.pts.length - 1 - MS_TRACK.reach) this.finish(true);   // the end dot reached
  },

  release(id) {
    if (id !== this.pointer) return;
    this.pointer = null;
    MsPad.drawing = false;
    if (this.phase !== 'draw') return;
    const cover = this.pos / (this.shape.pts.length - 1);
    this.finish(cover >= MS_PASS_COVER);
  },

  // Dot k reached by the finger: it pops with a note and, past the start, a cheer.
  reachDot(k) {
    MsPad.markDot(k, MS_DOT_COL);
    MsAudio.dot(k);
    const S = this.shape;
    if (k > 0) this.onPop?.(MS_DOT_WORDS[(k - 1) % MS_DOT_WORDS.length], MS_DOT_COL, MsPad.toStage(S.pts[S.dots[k]]));
  },

  finish(ok) {
    this.pointer = null;
    MsPad.drawing = false;
    MsPad.comet = -1;
    this.tries++;
    if (!ok && this.tries < MS_TRIES) {
      MsAudio.miss();
      this.onPop?.('ALMOST!', '#ffd0f0', MsPad.toStage([0, -1.15]));
      this.toWait('FOLLOW THE HEART!');
      return;
    }
    // learned: scored by the try it took (given after the last short try: that try's score)
    this.score += MS_TRY_SCORES[Math.min(this.tries, MS_TRY_SCORES.length) - 1];
    this.best += 1;
    if (ok && this.tries === 1) this.firstTries++;
    this.learned.push(this.pdef.part);
    MsIdols.setPart(this.pdef.part, 'live');
    MsIdols.direct(false);
    MsPad.burst(true);
    MsPad.drawnTo = 1;
    MsPad.vanish();
    MsPad.showStart = false;
    MsPad.stroke = [];
    MsAudio.learned();
    this.onPop?.(ok ? `${MS_PARTS[this.pdef.part].label} ✓` : 'YOU GOT IT!', '#fff', MsPad.toStage([0, -1.2]));
    this.phase = 'learned';
    this.at = Math.ceil((MsAudio.beat() + 3) / 4) * 4;   // the next line on a bar line, a bar's rest at least
    this.onHud?.();
  },

  // ---- the beat-driven part
  update() {
    const beat = MsAudio.beat();
    const S = MsPad.shape;
    const half = (((beat / MS_DOT_BEATS) % 1) + 1) % 1;
    MsPad.startPulse = 1 - half;
    MsPad.cometGhost = false;
    if (this.phase === 'ready' && S) {
      // the heart draws the line again and again, silently, a bar's rest between
      const len = this.heartBeats();
      const cyc = len + 4;
      const b = (((beat - this.at) % cyc) + cyc) % cyc;
      const f = this.heartShare(b);
      MsPad.drawnTo = b <= len ? f : -1;
      MsPad.comet = b <= len ? f : -1;
      this.steer(b <= len ? this.lineBeats(f * (S.pts.length - 1)) : 0);
    } else if (this.phase === 'wait' && this.tutorAt !== null) {
      const b = beat - this.tutorAt;
      if (b >= 0) {
        const f = this.heartShare(b);
        const pos = f * (S.pts.length - 1);
        MsPad.drawnTo = f;
        MsPad.comet = f;
        this.steer(this.lineBeats(pos));   // the dance follows the heart, as it follows a finger
        // a soft note per dot the heart reaches
        while (this.demoDot + 1 < S.dots.length && pos >= S.dots[this.demoDot + 1] - 1e-6) {
          const k = ++this.demoDot;
          if (!(S.closed && k === 0)) MsAudio.demoDot(k);
          MsPad.markDot(k, '#ffffff');
        }
        if (b >= this.heartBeats() + 1) {
          this.toLoop(beat);
          this.onTip?.('YOUR TURN!', this.tries > 0 || (this.level === 1 && this.part === 0));
        }
      }
      if (this.autoplay) this.autoStep(beat);
    } else if (this.phase === 'wait') {
      // the heart goes round the line on its own; left alone long enough, the tutorial again
      const len = this.heartBeats();
      const cyc = len + MS_HEART_GAP_BEATS;
      const b = (((beat - this.loopFrom) % cyc) + cyc) % cyc;
      MsPad.comet = b <= len ? this.heartShare(b) : -1;
      if (beat - this.idleFrom > MS_HINT_IDLE_BEATS) {
        this.onTip?.('START AT THE BIG DOT!', true, true);
        this.tutor(beat);
      }
      if (this.autoplay) this.autoStep(beat);
    } else if (this.phase === 'draw') {
      if (this.autoplay) this.autoStep(beat);
    } else if (this.phase === 'learned' && beat >= this.at) {
      if (this.part < this.dance.segs.length - 1) {
        this.part++;
        this.toPart(this.at);
      } else {
        this.toFull(this.at);
      }
    } else if (this.phase === 'full' && beat >= this.at) {
      this.toResults();
    } else if (this.phase === 'full' && beat >= this.showFrom + 4) {
      this.onTip?.('', false, true);   // the move's name for the first bar only: then just the camera
    } else if (this.phase === 'results' && this.autoplay && beat >= this.at + 4) {
      this.toBuild();   // ?autoplay presses Next itself
    } else if (this.phase === 'build' && this.autoplay && beat >= this.at + 2) {
      // ?autoplay picks each part's newest move and presses NEXT, then DANCE!
      const p = MS_PART_ORDER[this.buildStep];
      const o = this.options(p, this.buildLevel);
      this.pick(p, o[o.length - 1]);
      this.buildNext();
    }
  },

  // All parts learned: the showcase, the band dancing the whole dance while the camera moves round them.
  toFull(at) {
    this.phase = 'full';
    this.showFrom = at;
    this.at = at + MS_SHOWCASE_BEATS;
    MsIdols.setAll('live');
    MsPad.shape = null;
    MsAudio.fullMove();
    this.onTip?.(this.def.name ? `${this.def.name}!` : 'SHOWTIME!', false);
    this.onHud?.();
  },

  // The level's popup; the band keeps dancing behind it.
  toResults() {
    this.phase = 'results';
    this.at = MsAudio.beat();
    MsIdols.setAll('live');
    MsAudio.fullMove();
    this.onTip?.('', false);
    this.onResults?.();
  },

  share() { return this.best ? this.score / this.best : 0; },
  stars() { const s = this.share(); return MS_STARS.filter((t) => s >= t).length; },

  // ?autoplay: a finger that touches the start a beat or so in and draws at the heart's speed, now and
  // then slower (`hit`: the chance it keeps the heart's pace).
  autoStep(beat) {
    const S = this.shape;
    if (this.phase === 'wait') {
      if (!this.auto) this.auto = { at: Math.ceil((beat + 2) / MS_DOT_BEATS) * MS_DOT_BEATS };
      if (beat >= this.auto.at) {
        const pace = Math.random() < this.autoplay.hit ? 1 : 0.6;
        const [x, y] = MsPad.toStage(S.pts[0]);
        this.press('auto', x, y);
        this.auto = { pace };
      }
      return;
    }
    // from where the finger was to where it should be, in hops of at most 2 samples: one move a frame
    // jumped past the tracking's look-ahead after a frame hitch or at ?speed, and left dots unreached
    const f = this.heartShare((beat - this.b0) * this.auto.pace);
    const from = this.auto.f ?? 0;
    const hops = Math.max(1, Math.ceil(((f - from) * (S.pts.length - 1)) / 2));
    for (let i = 1; i <= hops && this.phase === 'draw'; i++) {
      const [x, y] = MsPad.toStage(MsShapes.at(S, from + ((f - from) * i) / hops));
      this.drag('auto', x, y);
    }
    if (this.auto) this.auto.f = f;
    if (this.phase !== 'draw') this.auto = null;
  },
};
