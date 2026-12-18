// concert.js — one city's concert, start to end. The controller-owned state machine (IsConcert.phase):
//
//   intro   the stage is dark, only the LED screen glows; the crowd murmurs; the idols walk in from the
//           wings as silhouettes (tinted black against the screen) and settle into their start poses.
//           "Get into position!"
//   ready   "Tap to turn on the lights!" (the hint hand taps); a press anywhere ->
//   lights  a flash, the room and the idols lit, the stage lights sweep, the crowd cheers; the song
//           starts a moment later ->
//   play    the song: every phrase the idols dance one move and the camera cuts; prompts come in on
//           the beat (chart.js) and the player swipes them (swipe.js).
//           basic: an arrow each side (↑↑, ↓↓ or ←→) or one (the diagonals). A hand counts when its
//             stroke, started on its half inside the window (any half for a one-arrow move), goes the
//             arrow's way (within IS_SWIPE.dirDeg; straightness and position never matter); a wrong-way
//             stroke does not count and the hand may try again. The first hand is the hit; the other
//             arrow swiped too is a DOUBLE (bonus fans, IS_DOUBLE). No hand -> a miss, which resets the combo.
//           swirl: one hand in the middle; any long enough stroke there is a hit, its shape only
//             chooses the praise word.
//           Each hit wins listeners (crowd.js). Combo tiers dress the stage (IS_COMBO_TIERS).
//           The song as learned in Melody Keys (IS_SONG_PARTS, IsSave.d.songParts): a part not learned
//           plays muffled with no lyrics; a learned one plays full, its lyrics over the crowd
//           (#cKaraoke) and the fans chanting at its start. A song with IS_SING_ALONG.stars has the
//           crowd singing its chorus lines (body.crowdSings). A mastered move's NICE counts as GREAT.
//   finale  the song ends, the idols hold their ending pose: "Swipe up!" ->
//   outro   confetti from both cannons, the whole crowd won, a cheer; then
//   results the popup: stars from misses only, fans, XP, coins; play again, home (the hub), or the world map (the next city picked).
//
// The beat comes from the song as heard (TlAudio.songTime); where audio cannot run (a muted headless
// test) a clock of its own keeps the same pace.

const IsConcert = {
  phase: 'off', t: 0, city: null, chart: null, spb: 0.5,
  combo: 0, best: 0, hits: 0, misses: 0, doubles: 0, tier: 0, quality: { perfect: 0, great: 0, nice: 0 },
  phraseIdx: -1, clock: 0, songStarted: false, vibeMult: 1, fanShare: 0, liveFans: 0, fanMax: 1, fanBonusPopped: false, outcome: null, posed: false,
  style: null,       // this city's stage (isStageStyle): formation, choreography, camera, poses
  teaching: false,   // the save still has hint-hand hits to show (IsSave.d.teach); off in an autoplayed show
  cheer: null,         // the final cheer while it runs: per girl { e (track entry), at, from, to }
  walk: [],
  cutAt: 0,            // the beat of the director's next take
  centerTurn: 0,       // whose center moment is next (an index into IS_DIRECTOR.centerOrder)
  killingUntil: -1,    // the beat the killing part's letterbox lifts
  callTimer: 0,
  ending: null,        // the bow and the ending fairy while they run: { bowed, bowAt, from (positions), picked, pickedAt }
  look: { name: null, stick: null, banner: null },   // the fan club's (IsFandom.concertLook) for this show
  parts: null,         // the song's IS_SONG_PARTS (null in the audition: it plays full, no lyrics)
  curPart: undefined,  // the part playing now (null between parts), to notice a new one
  muffled: false,      // the music muffled now (a part not learned)
  singAlong: false,    // the song has IS_SING_ALONG.stars: the crowd sings its chorus lines
  singLine: null,      // the lyric line index last looked at for the sing-along (to notice a new one)

  // cityId: an IS_CITIES id, or a city-shaped object (the onboarding's audition). opts (the onboarding):
  //   solo     only Mina's slot (the player's girl) on stage, every take on her
  //   beats    the song cut short to this many beats
  //   onDone   called with the outcome instead of the results popup; nothing is saved
  //   myShow   My Show (myshow.js), with onDone: { mode 'setup' (the stage lit and still, the girls on
  //            their spots, no song: setupStage) | 'watch' (no prompts: the girls dance it, the player
  //            fires effects) | 'perform', position (perform: the part played), fx (fires the show's
  //            effects), last (the bow and the ending fairy) }. The song plays in full with its lyrics; no fans show.
  //   position the positions (ranks.js): 'dance' (the default), 'vocal', 'rap' or 'mix' (sections.js);
  //            its stars are kept per city and position, and Mix's first clear is an All-Rounder. With
  //            onDone (the onboarding's audition) it is played the same, and nothing is saved
  enter(cityId, opts = {}) {
    const city = typeof cityId === 'object' ? cityId : IS_CITIES.find((c) => c.id === cityId) || IS_CITIES[0];
    IsTrain.stop();
    IsMap.leave();
    IsHub.leave();
    IsWardrobe.leave();
    IsKeys.stop();
    IsPrep.leave();
    TlUI.closePopup();
    IsLife.clearMoods();
    this.city = city;
    this.opts = opts;
    this.teaching = !IS_AUTO && !opts.myShow;
    IsStage.solo = !!opts.solo;
    this.chart = IsChart.build(city, IsRank.learned(), opts.beats);   // the ranks prototype: the Dance rank's moves
    if (this.watching()) this.chart.prompts = [];   // Watch and direct: the girls dance every phrase alone
    this.parts = opts.onDone && !opts.myShow ? null : IS_SONG_PARTS[city.song] || null;
    // the position (sections.js): vocal and rap play the song as tiles or rings, mix switches by section
    // (My Show plays a part with no rewards: its onDone path, myShow.position)
    this.position = !IS_RANKED ? null : opts.myShow ? opts.myShow.position || null : !opts.onDone ? opts.position || 'dance' : opts.position || null;
    IsSections.build(city, this.chart, this.watching() || (opts.onDone && !opts.myShow && !opts.position), this.position || 'dance');
    this.curPart = undefined;
    this.muffled = false;
    this.singAlong = !!this.parts && this.parts.some((p) => p.chorus && IsSave.partStars(city.song, p.id) >= IS_SING_ALONG.stars);
    this.singLine = null;
    document.body.classList.remove('crowdSings');
    this.spb = 60 / this.chart.bpm;
    Object.assign(this, { cheer: null, t: 0, combo: 0, best: 0, hits: 0, misses: 0, doubles: 0, tier: 0, phraseIdx: -1, clock: 0, songStarted: false, songStarting: false, fanShare: 0, liveFans: 0, outcome: null, posed: false, centerTurn: 0, killingUntil: -1 });
    this.cutAt = this.chart.phrases[0]?.beat ?? 0;
    document.body.classList.remove('killing');
    // this city's stage: its formation, choreography, camera and poses (the comeback's `stage`, comebacks.js)
    this.style = isStageStyle(city);
    IsStage.style = this.style;
    IsStage.facing = [1, 1, 1];
    IsStage.reset();
    IsStage.reframe();
    this.quality = { perfect: 0, great: 0, nice: 0 };
    // the comeback dress-up's bonus: how well the group fits the city's theme (IsCloset.fit)
    const style = IsCloset.fit(city.id);
    this.styleFit = style.fit;
    this.vibeMult = opts.plainBar ? 1 : 1 + style.fit * IS_STYLE.fanBonus;   // a plain bar has no outfit part
    this.vibeFull = style.fit >= 1 - 1e-6;

    document.body.dataset.phase = 'concert';
    document.body.classList.add('dark');
    document.body.classList.toggle('myshow', !!opts.myShow);   // no fan bar or count: My Show wins nothing
    this.setTier(0);
    IsStage.setRoom(city);   // the city's own stage (the audition and Training's runs: the house one)
    $('bg').style.objectPosition = '';   // Training's studio sets its own
    $('cityName').textContent = city.name;
    $('fanNum').textContent = '0';
    $('crowd').classList.toggle('off', !!opts.noCrowd);   // the audition: the judges, no crowd
    this.buildFanBar();
    $('combo').classList.remove('on');
    // the fan club's look (its name, light stick, banners); the audition's judges' room has none
    this.look = this.opts?.onDone && !this.opts.myShow ? { name: null, stick: null, posters: null, tee: null } : IsFandom.concertLook();
    IsCrowd.build(this.look);
    IsCrowd.light(0.12);
    IsCrowd.setBeat(this.spb);
    IsSwipe.clear();
    TlShowFx.clear();
    TlFx.clear();
    TlAudio.stop(0.3);
    TlAudio.murmur(true);
    // the walk-in: Luna and Mina from the left wing, Sora from the right
    const spots = IsStage.formation();
    const from = [-260, -480, 1860];
    this.walk = spots.map((to, i) => ({ from: { x: from[i], y: to.y }, to, delay: IS_INTRO.walkDelay + [0.35, 0, 0.2][i], arrived: false, off: this.solo(i) }));
    IsStage.pos = this.walk.map((w) => (w.off ? null : { ...w.from }));   // null: not on stage (IsStage.place hides her)
    TlIdols.setRendering(true);
    TL_IDOLS.forEach((def, i) => {
      IsCloset.apply(i);
      TlIdols.play(i, this.style.poses.walk, true);
      TlIdols.tint(i, 0.04);
    });
    IsStage.cut('wide');
    this.call(this.look.name ? `The ${this.look.name} are waiting…` : IS_LINES.intro[1], IS_LINES.intro[0]);
    $('cityLive').textContent = `${city.name} · LIVE`;
    this.phase = 'intro';
    if (opts.myShow?.mode === 'setup') this.setupStage();
  },

  // My Show's setup: no walk-in and no song; the stage lit, every girl on her spot in her start pose. It
  // holds there (phase 'setup') until My Show starts the show; called again when the stage changes.
  setupStage() {
    this.chart.prompts = [];
    IsStage.facing = [1, 1, 1];
    if (this.style.mirror) IsStage.facing[0] = -1;   // a mirrored show: Luna is Sora's reflection
    IsStage.pos = IsStage.formation();
    TL_IDOLS.forEach((_, i) => {
      TlIdols.play(i, this.style.poses.start[i], true);
      TlIdols.tint(i, 1);
    });
    document.body.classList.remove('dark');
    IsCrowd.light(1);
    TlAudio.murmur(false);
    this.call(null, null);
    this.phase = 'setup';
  },

  // A solo concert leaves idol i off the stage.
  solo(i) { return !!this.opts?.solo && i !== TL_LEAD; },
  // My Show's Watch and direct: no prompts, the player cues the show (myshow.js).
  watching() { return this.opts?.myShow?.mode === 'watch'; },
  // What the show calls the group: the player's girl alone in a solo show.
  groupName() { return this.opts?.solo ? isMeName() : isGroupName(); },

  // Off to Training (its picker or a lesson): the song, the murmur and the stage's dress stop.
  leave() {
    if (this.phase === 'off') return;
    this.phase = 'off';
    this.cheer = null;
    this.call(null, null);
    this.setTier(0);
    document.body.classList.remove('dark', 'killing', 'myshow');
    for (const id of ['swipeUp', 'tapHint', 'combo', 'nameTag', 'fairyPicks']) $(id).classList.remove('on');
    $('swipeUp').classList.remove('down');
    this.ending = null;
    this.clearPoses();
    this.unmuffle();
    TlAudio.stop(0.3);
    TlAudio.murmur(false);
    IsSwipe.clear();
    IsTeachHands.hide();
    TlShowFx.clear();
    TlFx.clear();
    IsSections.clear();
  },

  // Everything to hit: the swipe prompts and the vocal sections' tiles (fans and stars share it).
  total() { return this.chart.prompts.length + IsSections.count(); },

  // The big centred call: a small line under a big one (null fades it out); hold: seconds before it
  // fades by itself (song beats are not needed: a call is read, not danced); high: near the top (over
  // the girls' raised arms).
  call(small, big, hold, high = false) {
    const el = $('call');
    clearTimeout(this.callTimer);
    if (big != null) el.classList.toggle('high', high);
    if (big == null) {
      if (el.classList.contains('on')) { el.classList.remove('on'); tlReplay(el, 'off'); }
      return;
    }
    el.classList.remove('off');
    el.querySelector('small').textContent = small || '';
    el.querySelector('b').textContent = big;
    tlReplay(el, 'on');
    if (hold) this.callTimer = setTimeout(() => this.call(null, null), (hold * 1000) / IS_RATE);
  },

  // ---- the clock
  // The song's beat now (fractional; negative before it starts).
  beat() {
    const st = TlAudio.ctx && TlAudio.ctx.state === 'running' ? TlAudio.songTime : null;
    if (st != null && this.songStarted) return st / this.spb;
    return this.clock / this.spb;
  },

  update(dt) {
    if (this.phase === 'off') return;
    const sdt = dt * IS_RATE;
    this.t += sdt;
    let beat = 0;
    if (this.phase === 'intro') this.intro(sdt);
    else if (this.phase === 'ready') {
      if ((IS_AUTO || this.watching()) && this.t > 0.8) this.lightsOn();   // My Show's Watch starts by itself
    } else if (this.phase === 'lights') {
      if (this.t > 0.8 && !this.songStarting) this.startSong();
      if (this.songStarted) this.clock += sdt;
      beat = this.beat();
      if (this.songStarted && beat >= 0) this.phase = 'play';
    } else if (this.phase === 'play') {
      this.dtLast = dt;
      this.clock += sdt;
      beat = this.beat();
      this.play(beat);
    } else if (this.phase === 'finale') {
      if (IS_AUTO && this.t > 1) IsMain.fakeStroke([[0.5, 0.75], [0.5, 0.35]], 1);
    } else if (this.phase === 'outro' || this.phase === 'results') {
      if (this.cheer) this.cheerUpdate();
      if (this.phase === 'outro' && this.t > IS_CHEER.outroSec) {
        if (this.opts?.onDone && !this.opts.myShow?.last) this.results();   // the audition, a set list's song: no bow or fairy
        else this.toBow();
      }
    } else if (this.phase === 'bow' || this.phase === 'fairy') {
      this.endingUpdate();
    }
    if (this.phase !== 'play' && this.phase !== 'lights') beat = this.t / this.spb;
    IsStage.place(dt, beat);
    const show = this.phase === 'play' ? this.chart.prompts.filter((p) => (p.state === 'wait' || p.more) && beat >= p.beat - IS_PROMPT.show) : [];
    IsSwipe.draw(dt, show, beat);
  },

  intro(dt) {
    let all = true;
    this.walk.forEach((w, i) => {
      if (w.off) return;
      const k = Math.max(0, Math.min(1, (this.t - w.delay) / IS_INTRO.walkSec));
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;   // in-out
      const hop = k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * 7)) * IS_INTRO.bob * 900 : 0;
      IsStage.pos[i] = { x: w.from.x + (w.to.x - w.from.x) * e, y: w.to.y - hop * 0.15 };
      if (k >= 1 && !w.arrived) {
        w.arrived = true;
        if (i === 0 && this.style.mirror) IsStage.facing[0] = -1;   // a mirrored show: Luna is Sora's reflection
        TlIdols.play(i, this.style.poses.start[i], true);
      }
      if (!w.arrived) all = false;
    });
    if (all && this.t > this.walk.reduce((m, w) => Math.max(m, w.delay), 0) + IS_INTRO.walkSec + 0.5) {
      this.phase = 'ready';
      this.t = 0;
      this.call(IS_LINES.ready[1], IS_LINES.ready[0]);
      $('tapHint').classList.add('on');
      TlHand.tap(TlUI.W / 2, TlUI.H * 0.62);
    }
  },

  lightsOn() {
    this.phase = 'lights';
    this.t = 0;
    TlHand.hide();
    $('tapHint').classList.remove('on');
    const hello = this.city.hello || IS_LINES.hello(this.city.name);
    if (!this.city.hello && this.look.name) hello[1] = `Hi, ${this.look.name}! Dance with us!`;
    this.call(hello[1], hello[0], 2.4);
    tlReplay($('lightsFlash'), 'on');
    document.body.classList.remove('dark');
    TL_IDOLS.forEach((_, i) => TlIdols.tint(i, 1));
    IsCrowd.light(1);
    TlShowFx.fire('lights');
    TlAudio.murmur(false);
    TlAudio.sfxLightsOn();
    TlAudio.sfxCheer();
    IsStage.cut('push', false, 1, Math.max(4, this.cutAt + 1));
  },

  // The song is decoded on first use: the beat starts counting once it is scheduled (no jump back).
  startSong() {
    this.songStarting = true;
    TlAudio.play(TL_SONGS[this.city.song].key, { loop: false, restart: true }).then(() => {
      if (this.phase !== 'lights') return;
      this.songStarted = true;
      this.clock = -0.05;
      if (this.parts) IsKaraoke.start(this.city.song, $('cKaraoke'), { lineOk: (i) => this.lineLearned(i) });
    });
  },

  // ---- the song as learned (Melody Keys)
  // The part a lyric line is in, or null (the intro, the outro, a line in no part).
  partOfLine(i) { return this.parts?.find((p) => i >= p.lines[0] && i < p.lines[1]) || null; },
  partLearned(part) { return !!this.opts?.myShow || IS_RANKED || IsSave.partStars(this.city.song, part.id) > 0; },   // My Show: the whole song
  lineLearned(i) {
    const part = this.partOfLine(i);
    return !part || this.partLearned(part);
  },
  // At `beat`: a new part muffles the music (not learned) or opens it and the fans chant (learned).
  songPart(beat) {
    const lyr = IS_LYRICS[this.city.song];
    if (!this.parts || !lyr) return;
    if (beat < this.chart.beats) IsKaraoke.update(beat);
    const li = Math.floor((beat - lyr.start) / IS_CHART.phrase);
    if (this.singAlong) this.crowdSing(li, beat, lyr);
    const part = beat < this.chart.beats ? this.partOfLine(li) : null;
    if (part === this.curPart) return;
    this.curPart = part;
    const muffle = !!part && !this.partLearned(part);
    if (muffle !== this.muffled) { this.muffled = muffle; TlAudio.muffle(muffle); }
    if (part && !muffle) TlAudio.sfxChant(this.spb);
  },
  // The crowd sings along (IS_SING_ALONG): on a new chorus line, an "ahh" on each of its words, the
  // light sticks up in unison (body.crowdSings); off again between choruses and after the song.
  crowdSing(li, beat, lyr) {
    if (li === this.singLine) return;
    this.singLine = li;
    const inChorus = (i) => beat < this.chart.beats && this.parts.some((p) => p.chorus?.some(([a, b]) => i >= a && i < b));
    const on = inChorus(li) && !!lyr.lines[li];
    document.body.classList.toggle('crowdSings', on);
    if (!on) return;
    const words = lyr.lines[li].split(' ');
    const syl = words.map(isSyllables);
    const total = syl.reduce((a, n) => a + n, 0);
    let at = lyr.start + li * IS_CHART.phrase - beat;
    TlAudio.sfxCrowdSing(words.map((w, k) => {
      const len = (lyr.sing * syl[k]) / total;
      const out = { at, len };
      at += len;
      return out;
    }), this.spb, IS_SING_ALONG.vol);
    if (!inChorus(li - 1)) TlUI.pop('SING ALONG! &#9835;', TlUI.W / 2, TlUI.H * 0.72, '#ffe066');
  },
  unmuffle() {
    document.body.classList.remove('crowdSings');
    IsKaraoke.stop();
    if (this.muffled) TlAudio.muffle(false);
    this.muffled = false;
  },

  // ---- the song
  play(beat) {
    const C = this.chart;
    this.songPart(beat);
    IsSections.update(beat, this.dtLast || 0);
    // a new phrase: the idols' move and a camera cut
    const next = C.phrases[this.phraseIdx + 1];
    if (next && beat >= next.beat) {
      this.phraseIdx++;
      this.danceMove(next.clip);
      if (this.tier >= 3) TlShowFx.fire(['lasers', 'flames', 'lights'][this.phraseIdx % 3]);
      if (this.phraseIdx % 4 === 3) this.opts?.myShow?.fx?.();   // My Show: its effect every 4 phrases
    }
    if (this.watching()) this.watchStep(beat);
    // the director: a take per phrase, one per bar in fever (until the ending pose takes over)
    const fever = this.tier >= 3;
    IsStage.pulse = fever;
    if (!this.posed && beat >= this.cutAt) {
      const len = fever ? IS_DIRECTOR.feverBeats : this.style.beats;
      const swirl = C.prompts.some((p) => p.kind === 'swirl' && p.beat - IS_PROMPT.show < this.cutAt + len && this.closeBeat(p) > this.cutAt);
      IsStage.direct(this.cutAt, len, swirl, fever);
      this.cutAt += len;
    }
    if (this.killingUntil > 0 && beat >= this.killingUntil) {
      this.killingUntil = -1;
      document.body.classList.remove('killing');
    }
    if (this.teaching) this.teach(beat);
    // prompts left unanswered past their window are missed
    for (const p of C.prompts) {
      if (p.state === 'wait' && beat > this.closeBeat(p)) this.miss(p);
      if (p.more && beat > this.closeBeat(p)) IsSwipe.closeMore(p);
    }
    // autoplay: answer each prompt near its beat (?autoplay=miss leaves some)
    if (IS_AUTO) {
      for (const p of C.prompts) {
        if (p.state !== 'wait' || p.auto || beat < p.beat - 0.15) continue;
        p.auto = true;
        if (Math.random() < IS_AUTO_MISS) continue;
        const parts = IsSwipe.parts(p);
        for (const gd of IsMain.oneHand ? parts.slice(0, 1) : parts) {
          IsMain.fakeStroke(gd.pts.map(([x, y]) => [x / TlUI.W, y / TlUI.H]), p.kind === 'swirl' ? 24 : 6);
        }
      }
    }
    // the ending pose, then the finale when the song is over
    if (!this.posed && beat >= C.beats - 3) {
      this.posed = true;
      this.clearPoses();
      TL_IDOLS.forEach((_, i) => TlIdols.play(i, this.style.poses.end[i], false));
      IsStage.cut('wide', true, 1, 6);
      IsStage.pulse = false;
      document.body.classList.remove('killing');
    }
    if (beat >= C.beats) this.finale();
  },

  // All three dance a move from its start, its bounces locked to the song's beats (a loop dance is
  // IS_CLIP_BEATS beats; a phrase shows its first IS_CHART.phrase of them).
  danceMove(clip) {
    TL_IDOLS.forEach((_, i) => {
      const st = TlIdols.state(i);
      if (!st) return;
      const dur = st.data.skeletonData.findAnimation(clip)?.duration || 4;
      TlIdols.play(i, clip, true, (dur / (IS_CLIP_BEATS * this.spb)) * IS_RATE);
    });
  },

  // The hint hand swipes along the earliest open prompt's first arrow (one hand is enough; a swirl's
  // line) while the save has hits of its kind left to teach (IsSave.d.teach: the first IS_TEACH of each
  // kind, basic and swirl); off a prompt, it hides. It never shows the DOUBLE: that is for finding.
  teach(beat) {
    const p = this.open(beat).find((q) => q.state === 'wait');
    if (!p || !(IsSave.d.teach[p.kind] > 0)) { IsTeachHands.hide(); return; }
    const gds = IsSwipe.parts(p).filter((g) => !p.done?.[g.side]).slice(0, 1);
    if (!gds.length) { IsTeachHands.hide(); return; }
    const guides = gds.map((gd) => ({
      side: gd.side,
      pts: gd.pts.length > 2 ? gd.pts.filter((_, i) => i % 3 === 0 || i === gd.pts.length - 1)
        : [0, 0.25, 0.5, 0.75, 1].map((k) => [gd.start[0] + (gd.end[0] - gd.start[0]) * k, gd.start[1] + (gd.end[1] - gd.start[1]) * k]),
    }));
    IsTeachHands.show(guides, `teach${p.id}${gds.map((g) => g.side).join('')}`);
  },

  closeBeat(p) { return p.beat + (p.kind === 'swirl' ? p.span : 0) + IS_PROMPT.close; },
  // Prompts a stroke starting now may answer, earliest first.
  // A hit two-arrow prompt stays open for its other arrow (p.more: the DOUBLE) until its window closes.
  open(beat) {
    return this.chart.prompts.filter((p) => (p.state === 'wait' || p.more) && (p.kind === 'basic' || !p.claimed) && beat >= p.beat - IS_PROMPT.open && beat <= this.closeBeat(p));
  },

  // ---- strokes (swipe.js): kind 'start' | 'move' | 'end'
  stroke(kind, s) {
    if (this.phase === 'ready' && kind === 'start') { this.lightsOn(); return; }
    if (this.phase === 'bow') {   // a swipe down: the bow
      if (kind === 'start' || this.ending.bowed) return;
      const a = s.pts[0];
      const b = s.pts[s.pts.length - 1];
      const dy = b[1] - a[1];
      if (dy > TlUI.H * 0.1 && Math.abs(b[0] - a[0]) < dy) this.bow();
      return;
    }
    if (this.phase === 'finale') {
      if (kind === 'start') return;
      const a = s.pts[0];
      const b = s.pts[s.pts.length - 1];
      const dy = b[1] - a[1];
      if (dy < -TlUI.H * 0.1 && Math.abs(b[0] - a[0]) < -dy) this.celebrate();
      return;
    }
    if (this.phase !== 'play') return;
    if (kind === 'start') s.beat0 = this.beat();
    // a vocal or rap stretch: a touch is the pads' (sections.js); the stroke is not a swipe
    if (IsSections.padLive(s.beat0 ?? this.beat())) {
      IsSections.input(kind, s);
      return;
    }
    // the rules are IsSwipe.judge's (shared with Training); any long enough swirl counts here. Its
    // praise (the angle's or the shape's) is Training's: here the word is the stroke's timing.
    IsSwipe.judge(kind, s, kind === 'start' ? this.open(s.beat0) : [], {
      hand: (p, half) => this.hand(p, half, this.onBeat(s, p)),
      wrong: () => TlAudio.sfxBack(),
      swirl: (p) => this.hit(p, this.onBeat(s, p)),
    });
  },

  // The praise for a stroke answering prompt p: how near its start was to the prompt's beat (the ring
  // closing). Timing changes only the word, the flash and the sound, never the stars.
  onBeat(s, p) {
    const off = Math.abs((s.beat0 ?? this.beat()) - p.beat);
    const q = off <= IS_SWIPE.beatPerfect ? 'perfect' : off <= IS_SWIPE.beatGreat ? 'great' : 'nice';
    return q === 'nice' && IsSave.mastered(p.move) ? 'great' : q;   // a mastered move (Training's stars)
  },

  // One hand of a basic prompt swiped the right way: its arrow blinks out. The first hand is the hit
  // (one hand is always enough); the other arrow, if the move has two, stays up for a DOUBLE.
  hand(p, half, quality) {
    p.done[half] = quality;
    IsSwipe.answered(p, half, true);   // this hand's arrow is gone at once
    const gd = IsSwipe.guide(p, half);
    TlFx.burst(gd.end[0], gd.end[1], '#ffe066', 8);
    if (p.state === 'hit') { this.double(p, gd); return; }
    this.hit(p, quality);
    p.more = IsSwipe.parts(p).some((g) => !p.done[g.side]);
  },
  // Both hands on a two-arrow move: a bonus pop and a quarter hit's fans more (IS_DOUBLE); no stars.
  double(p, gd) {
    p.more = false;
    this.doubles++;
    TlUI.pop(IS_WORDS.double, gd.end[0], Math.min(gd.end[1], gd.start[1]) - TlUI.H * 0.06, '#ffe066');
    TlFx.burst(gd.end[0], gd.end[1], '#ffe066', 18);
    TlAudio.sfxOnBeat(this.combo + 2);
    this.winFans();
  },

  hit(p, quality) {
    p.state = 'hit';
    if (this.teaching && IsSave.d.teach[p.kind] > 0 && IsSave.taught(p.kind) === 0) IsTeachHands.hide();
    this.hits++;
    this.combo++;
    this.best = Math.max(this.best, this.combo);
    this.quality[quality]++;
    if (p.kind === 'swirl') IsSwipe.answered(p, 'C', true);
    const col = quality === 'perfect' ? '#ffe066' : quality === 'great' ? '#8ff7ff' : '#ffb3e6';
    const parts = IsSwipe.parts(p).filter((gd) => p.kind === 'swirl' || p.done[gd.side]);
    parts.forEach((gd) => {
      const [x, y] = gd.end;
      TlUI.pop(IS_WORDS[quality], x, Math.min(y, gd.start[1]) - TlUI.H * 0.06, col);
      TlFx.burst(x, y, quality === 'perfect' ? '#ffe066' : '#ff9ad5', quality === 'perfect' ? 18 : 10);
      if (quality === 'perfect') this.beatRing(x, y);
    });
    this.strikePose(p);
    // a sparkle at the idols: Luna and Sora for a two-handed move, Mina for a swirl (and when alone)
    for (const i of p.kind === 'swirl' || this.opts?.solo ? [1] : [0, 2]) {
      const d = TlIdols.list[i];
      if (d?.shown) TlFx.burst(d.x, d.y - d.h * 0.05, TL_IDOLS[d.i].color, 8);
    }
    TlAudio.sfxSwipe(this.combo, quality);
    if (quality === 'perfect') TlAudio.sfxOnBeat(this.combo);
    if (this.tier >= 2) {
      TlAudio.sfxSparkle();
      if (this.combo % 4 === 0) { TlShowFx.fire('confetti'); TlAudio.sfxConfetti(); }
    }
    IsStage.punch = Math.max(IsStage.punch, IS_DIRECTOR.punch.hit);
    this.setTier(IS_COMBO_TIERS.filter((t) => this.combo >= t.at).length);
    const D = IS_DIRECTOR;
    // a center moment on its combos, unless the killing part is on (it may have started on this hit)
    if (this.combo >= D.centerAt && (this.combo - D.centerAt) % D.centerEvery === 0 && this.killingUntil < 0) this.centerMoment();
    this.showCombo();
    this.winFans();
  },

  // A vocal section's tile sung (sections.js): scored as a swipe's hit (the combo, fans, crowd, tiers),
  // its praise word at the key. quality: 'perfect' or 'great'.
  keyHit(n, quality, x, y) {
    this.hits++;
    this.combo++;
    this.best = Math.max(this.best, this.combo);
    this.quality[quality]++;
    TlUI.pop(IS_WORDS[quality], x, y - TlUI.H * 0.1, quality === 'perfect' ? '#ffe066' : '#8ff7ff');
    TlFx.burst(x, y, IsPad.color(n), quality === 'perfect' ? 16 : 9);
    if (quality === 'perfect') this.beatRing(x, y);
    if (n.kind === 'ring') TlAudio.sfxSwipe(this.combo, quality);
    const d = TlIdols.list[IS_SECTIONS.roles[n.kind === 'ring' ? 'rap' : 'vocal'].girl];   // a sparkle at the singer or the rapper
    if (d?.shown) TlFx.burst(d.x, d.y - d.h * 0.6, TL_IDOLS[d.i].color, 6);
    if (this.tier >= 2 && this.combo % 4 === 0) { TlShowFx.fire('confetti'); TlAudio.sfxConfetti(); }
    IsStage.punch = Math.max(IsStage.punch, IS_DIRECTOR.punch.hit * 0.5);
    this.setTier(IS_COMBO_TIERS.filter((t) => this.combo >= t.at).length);
    this.showCombo();
    this.winFans();
  },
  keyMiss() {
    this.misses++;
    if (this.combo > 0) TlAudio.sfxMiss();
    this.combo = 0;
    this.setTier(0);
    this.showCombo();
  },

  // Watch and direct: with no hits, the song's progress lights the crowd and dresses the stage (the
  // combo tiers at a fifth, nearly half and 70 % of the song; fever brings the killing part).
  watchStep(beat) {
    const k = Math.max(0, beat / this.chart.beats);
    IsCrowd.update(Math.min(0.9, k));
    const tier = k > 0.7 ? 3 : k > 0.45 ? 2 : k > 0.2 ? 1 : 0;
    if (tier > this.tier) this.setTier(tier);
  },

  // A center moment (the Initial idea's): one girl takes the camera, her name, hearts at her face.
  // Over a swirl in the middle the camera stays on its take (the swirl needs the centre clear).
  centerMoment() {
    const order = IS_DIRECTOR.centerOrder;
    const g = this.opts?.solo ? TL_LEAD : order[this.centerTurn++ % order.length];
    const def = TL_IDOLS[g];
    const beat = this.beat();
    const swirlUp = this.chart.prompts.some((p) => p.kind === 'swirl' && p.state === 'wait' && beat >= p.beat - IS_PROMPT.show);
    if (!swirlUp) IsStage.force('center', g, beat, IS_DIRECTOR.centerBeats, IS_DIRECTOR.punch.center);
    const [big, small] = g === TL_LEAD ? IS_LINES.leader(isMeName() || def.name) : IS_LINES.center(def.name);
    const tag = $('nameTag');
    tag.querySelector('b').textContent = big;
    tag.querySelector('small').textContent = small;
    tag.style.setProperty('--c', def.color);
    tag.style.animationDuration = `${2.2 / IS_RATE}s`;
    tlReplay(tag, 'on');
    setTimeout(() => {
      const d = TlIdols.list[g];
      if (d?.shown) TlFx.burst(d.x, d.y - d.h * 0.8, def.color, 26);
    }, 250 / IS_RATE);
    TlAudio.sfxSparkle();
  },

  // Be the idol: on a hit the group strikes, as one, the key pose of the dance they are doing
  // (IS_HIT_POSE: track 1, over the dance on track 0, which keeps its beat underneath). The pose is the
  // prompt's own phrase's, so a late hit just after the dance changed still strikes its move.
  strikePose(p) {
    if (this.posed) return;
    const phrase = this.chart.phrases[p.phrase];
    const clip = isPoseOf(phrase?.clip);
    if (!clip || clip === phrase.clip) return;
    TL_IDOLS.forEach((_, i) => this.pose(i, clip));
  },
  pose(i, clip) {
    const st = TlIdols.state(i);
    if (!st || !TlIdols.list[i]?.shown || !st.data.skeletonData.findAnimation(clip)) return;
    const P = IS_HIT_POSE;
    st.setEmptyAnimation(1, 0);
    st.addAnimation(1, clip, false, 0).mixDuration = P.inSec;
    st.addEmptyAnimation(1, P.outSec, (P.holdBeats * this.spb) / IS_RATE);
  },
  // Off: the pose layer fades out (the end pose, leaving the show).
  clearPoses() {
    TL_IDOLS.forEach((_, i) => TlIdols.state(i)?.setEmptyAnimation(1, 0.15));
  },
  // A PERFECT: a gold ring opens from the arrow's end.
  beatRing(x, y) {
    const el = document.createElement('div');
    el.className = 'beatRing';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    $('pops').appendChild(el);
    setTimeout(() => el.remove(), 600);
  },
  // The killing part (the Initial idea's), when fever starts: black bars, the group's name, a wide hero
  // shot, sparklers and confetti.
  killingPart() {
    const beat = this.beat();
    this.killingUntil = beat + IS_DIRECTOR.killingBeats;
    $('kpBanner').textContent = `★ ${this.groupName()} ★`;
    tlReplay(document.body, 'killing');
    IsStage.force('killing', 1, beat, IS_DIRECTOR.killingBeats, IS_DIRECTOR.punch.killing);
    TlShowFx.fire('sparklers');
    TlShowFx.fire('confetti');
    this.opts?.myShow?.fx?.();
    TlAudio.sfxConfetti();
    TlAudio.sfxCheer();
  },

  // A prompt's window closed with no right swipe: a miss (the combo resets). (One hand is a hit, so
  // there is no half-done move any more.)
  miss(p) {
    p.state = 'miss';
    this.misses++;
    for (const gd of IsSwipe.parts(p)) if (!p.done?.[gd.side]) IsSwipe.answered(p, gd.side, false);
    if (this.combo > 0) TlAudio.sfxMiss();
    this.combo = 0;
    this.setTier(0);
    this.showCombo();
  },

  // The fan bar's scale is a full outfit match's most (listeners x (1 + IS_STYLE.fanBonus)): the listeners
  // (the usual most, a white mark), then the bonus this outfit can add (gold stripes, its number under
  // it), and the rest of a full match (dim). No percentages: kids read numbers of fans.
  buildFanBar() {
    const L = this.city.listeners;
    const plain = !!this.opts?.plainBar;   // the audition: no dress-up, so no outfit part
    const max = plain ? L : L * (1 + IS_STYLE.fanBonus);
    const bonus = Math.round(L * (this.vibeMult - 1));
    const pct = (n) => `${((n / max) * 100).toFixed(2)}%`;
    this.fanMax = max;
    this.fanBonusPopped = false;
    $('fbBonus').style.left = pct(L);
    $('fbBonus').style.width = pct(bonus);
    $('fbCap').style.left = pct(L);
    $('fbCapNum').style.left = pct(L);
    $('fbCapNum').innerHTML = `<img src="${IS_WALLET.heart}" alt="" style="height:2.6cqh">${isFmt(L)}`;
    const tag = $('fbBonusTag');
    tag.style.left = pct(bonus < 1 ? L + (max - L) / 2 : L + bonus / 2);
    tag.classList.toggle('none', bonus < 1);
    tag.querySelector('b').textContent = bonus < 1 ? '+0' : `+${isFmt(bonus)}`;
    $('fbFill').style.width = '0%';
    $('fbGold').style.left = pct(L);
    $('fbGold').style.width = '0%';
    $('fanBar').classList.remove('bonus');
    $('fanBar').classList.toggle('plain', plain);
  },

  // Fans: each hit wins the same number (listeners / prompts, times the outfit's bonus). The bar fills
  // to the listeners, then on into the outfit's gold; a "+N" rises from its tip. The crowd shows the
  // share of listeners won, keeping the last tenth for the finale.
  winFans() {
    const total = this.total();
    const L = this.city.listeners;
    const fans = ((this.hits + this.doubles * IS_DOUBLE.fans) / total) * L * this.vibeMult;   // the pill: DOUBLEs too
    const bar = (this.hits / total) * L * this.vibeMult;   // the bar: hits and the outfit (its gold means the outfit's bonus)
    this.liveFans = fans;
    this.fanShare = Math.min(1, fans / L);
    IsCrowd.update(this.fanShare * 0.9);
    $('fanNum').textContent = isFmt(Math.round(fans));
    tlReplay($('fanPill'), 'bump');
    const pct = (n) => `${((n / this.fanMax) * 100).toFixed(2)}%`;
    $('fbFill').style.width = pct(Math.min(bar, L));
    $('fbGold').style.width = pct(Math.max(0, bar - L));
    const gold = bar > L + 0.5;
    const plus = $('fbPlus');
    plus.textContent = `+${Math.round((L * this.vibeMult) / total)}`;
    plus.style.left = pct(bar);
    plus.classList.toggle('gold', gold);
    tlReplay(plus, 'go');
    if (gold && !this.fanBonusPopped) {
      this.fanBonusPopped = true;
      $('fanBar').classList.add('bonus');
      TlUI.pop(IS_LINES.outfitBonus, TlUI.W / 2, TlUI.H * 0.2, '#ffe066');
      TlAudio.sfxLevel();
    }
  },

  showCombo() {
    const el = $('combo');
    el.classList.toggle('on', this.combo >= 3);
    el.querySelector('b').textContent = String(this.combo);
    if (this.combo >= 3) tlReplay(el.querySelector('b'), 'pulse');
  },

  // The stage's dress for the combo tier (0 none .. 3 fever); a drop fades out (CSS transitions).
  setTier(n) {
    const up = n > this.tier;
    this.tier = n;
    for (let k = 1; k <= IS_COMBO_TIERS.length; k++) document.body.classList.toggle(`tier${k}`, n >= k);
    if (up && this.phase === 'play') {
      TlUI.pop(IS_LINES.tiers[n], TlUI.W / 2, TlUI.H * 0.26, '#ffe066');
      TlAudio.sfxLevel();
      IsStage.punch = Math.max(IsStage.punch, IS_DIRECTOR.punch.tier);
      if (n >= 3) { TlShowFx.fire('lasers'); TlShowFx.fire('flames'); this.killingPart(); }
    }
  },

  // ---- the end
  finale() {
    this.phase = 'finale';
    this.t = 0;
    this.unmuffle();
    IsTeachHands.hide();
    for (const p of this.chart.prompts) {
      if (p.state === 'wait') this.miss(p);
      if (p.more) IsSwipe.closeMore(p);
    }
    $('combo').classList.remove('on');
    $('swipeUp').classList.add('on');
    $('swipeUp').querySelector('b').textContent = `${IS_LINES.finale[1]}!`;
    this.call(null, IS_LINES.finale[0]);
    // the one write: rewards and the city's best
    const total = this.total();
    const missShare = this.misses / Math.max(1, total);
    const stars = missShare <= IS_STARS.three ? 3 : missShare <= IS_STARS.two ? 2 : 1;
    const showFans = Math.round(((this.hits + this.doubles * IS_DOUBLE.fans) / Math.max(1, total)) * this.city.listeners);   // the dancing alone (DOUBLEs too)
    const fans = Math.round(showFans * this.vibeMult);                                     // plus the outfit's bonus
    if (this.opts?.onDone) {   // the onboarding's audition: nothing saved
      this.outcome = { stars, fans, showFans, total, xp: 0, coins: 0 };
      return;
    }
    // the positions: stars per city and part first (each part's reward reads them); Mix's first clear is an All-Rounder
    const partStars = this.position ? Math.max(0, stars - IsSave.posStarsOf(this.city.id, this.position)) : null;   // pay once per part
    const setOpened = !IsSave.d.cities[this.city.id] && IS_COLLECTIONS.some((c) => c.city === this.city.id);   // its wardrobe set opens now
    const firstHere = this.position ? IsSave.setPosStars(this.city.id, this.position, stars) : false;
    this.outcome = { stars, fans, showFans, total, setOpened, ...IsSave.completeConcert(this.city.id, stars, fans, partStars) };
    if (this.position) {
      this.outcome.position = this.position;
      this.outcome.allRounder = firstHere && this.position === 'mix';
    }
    IsWallet.gain(fans, this.outcome.coins);   // the wallet pills count it up back home
    IsLife.setMood(stars);   // they come home excited or tired
  },

  celebrate() {
    this.phase = 'outro';
    this.t = 0;
    // the girls' cheer: arms up (each jumps into her clip just before its arms-up moment)
    this.cheer = IS_CHEER.clips.map(([clip, at], i) => {
      if (this.solo(i)) return null;
      const st = TlIdols.state(i);
      const e = st?.setAnimation(0, clip, false);
      if (e) {
        e.trackTime = Math.max(0, at - IS_CHEER.reach);
        e.timeScale = IS_RATE;
        e.mixDuration = 0.12;
      }
      return { e, at, from: { ...IsStage.pos[i] }, to: IsStage.spot(...IS_CHEER.huddle[i]) };
    });
    IsStage.cut('push', false, 1, 8);
    $('swipeUp').classList.remove('on');
    this.call(this.groupName(), this.city.thanks || IS_LINES.thanks(this.look.name || this.city.name), 0, true);
    TlShowFx.fire('confetti');
    TlShowFx.fire('lights');
    if (this.opts?.myShow) this.opts.myShow.fx?.();
    else if (this.vibeFull) TlShowFx.fire(this.city.vibe === 'rock' ? 'flames' : 'sparklers');
    if (this.position && IsSave.allRounder(this.city.id)) { TlShowFx.fire('lasers'); TlShowFx.fire('sparklers'); }   // the All-Rounder finale (only Mix wins it)
    TlFx.confetti(TlUI.W * 0.2, TlUI.H * 0.9, 70, 1, 0.35);
    TlFx.confetti(TlUI.W * 0.8, TlUI.H * 0.9, 70, 1, -0.35);
    TlAudio.sfxConfetti();
    TlAudio.sfxCheer();
    IsCrowd.all();
    $('fanNum').textContent = isFmt(this.outcome.fans);
  },

  // Every frame of the outro: hold each girl's arms-up moment, glide into the huddle, hop together.
  cheerUpdate() {
    const C = IS_CHEER;
    const t = this.t;
    this.cheer.forEach((c, i) => {
      if (!c) return;   // not on stage (solo)
      if (c.e && c.e.timeScale > 0 && c.e.trackTime >= c.at) { c.e.trackTime = c.at; c.e.timeScale = 0; }
      const k = Math.max(0, Math.min(1, (t - C.huddleAt) / C.huddleSec));
      const e = isEase(k);
      const h = t - C.huddleAt - C.huddleSec;
      const hop = h > 0 && h < C.hops * C.hopSec ? Math.abs(Math.sin((h / C.hopSec) * Math.PI)) * C.hopPx * (1 - h / (C.hops * C.hopSec * 1.3)) : 0;
      IsStage.pos[i] = { x: isLerp(c.from.x, c.to.x, e), y: isLerp(c.from.y, c.to.y, e) - hop };
    });
    if (t > C.huddleAt + C.huddleSec + C.hops * C.hopSec) this.cheer = null;   // done: they hold the huddle
  },

  // ---- the ending: the bow, then the ending fairy (IS_ENDING)
  toBow() {
    this.phase = 'bow';
    this.t = 0;
    this.ending = { bowed: false, bowAt: 0, from: IsStage.pos.map((p) => ({ ...p })), picked: false, pickedAt: 0 };
    const up = $('swipeUp');
    up.classList.add('down', 'on');
    up.querySelector('b').textContent = `${IS_LINES.bow[1]}!`;
    this.call(null, IS_LINES.bow[0]);
  },
  // The group bows together (the stand-in clip, and a dip down and back up), the crowd applauds.
  bow() {
    const E = this.ending;
    E.bowed = true;
    E.bowAt = this.t;
    $('swipeUp').classList.remove('on');
    this.call(null, null);
    TL_IDOLS.forEach((_, i) => {
      if (this.solo(i)) return;
      TlIdols.state(i)?.setEmptyAnimation(1, 0.1);
      const st = TlIdols.state(i);
      const e = st?.setAnimation(0, IS_ENDING.bowClip, true);
      if (e) e.mixDuration = 0.25;
    });
    TlAudio.sfxCheer();
    IsCrowd.all();
  },
  // The ending fairy: the camera on the player's idol alone, three pose bubbles to pick her pose.
  toFairy() {
    this.phase = 'fairy';
    this.t = 0;
    this.ending.picked = false;
    TL_IDOLS.forEach((_, i) => TlIdols.tint(i, i === TL_LEAD ? 1 : IS_ENDING.dim));
    TlIdols.idle(TL_LEAD);
    IsStage.cut('center', false, TL_LEAD, 4);   // it pushes in over 2 beats, then holds (no director outside the song)
    const el = $('fairyPicks');
    el.innerHTML = IS_ENDING.poses.map((p, k) => `<button data-k="${k}" aria-label="pose ${k + 1}">${p.icon}</button>`).join('');
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (b) this.pickFairy(+b.dataset.k);
    };
    el.classList.add('on');
    TlAudio.sfxWhoosh();
  },
  // She holds the picked pose; a camera flash, sparkles round her face, her name as the leader.
  pickFairy(k) {
    const E = this.ending;
    if (this.phase !== 'fairy' || E.picked) return;
    E.picked = true;
    E.pickedAt = this.t;
    $('fairyPicks').classList.remove('on');
    TlIdols.play(TL_LEAD, IS_ENDING.poses[k].clip, true);
    tlReplay($('cutFlash'), 'on');
    TlAudio.noise(0.08, 0.3, 5000);   // the camera's click
    TlAudio.sfxSparkle();
    setTimeout(() => TlAudio.sfxCheer(), 250 / IS_RATE);
    IsStage.punch = Math.max(IsStage.punch, IS_DIRECTOR.punch.center);
    const d = TlIdols.list[TL_LEAD];
    if (d?.shown) {
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        TlFx.burst(d.x + Math.cos(ang) * d.h * 0.16, d.y - d.h * 0.8 + Math.sin(ang) * d.h * 0.12, '#ffe066', 8);
      }
    }
    const [big, small] = IS_LINES.leader(isMeName() || TL_IDOLS[TL_LEAD].name);
    const tag = $('nameTag');
    tag.querySelector('b').textContent = big;
    tag.querySelector('small').textContent = small;
    tag.style.setProperty('--c', TL_IDOLS[TL_LEAD].color);
    tag.style.animationDuration = `${IS_ENDING.fairyHoldSec / IS_RATE}s`;
    tlReplay(tag, 'on');
  },
  // Every frame of the bow and the fairy: the dip, the waits (nothing is needed: it goes on by itself).
  endingUpdate() {
    const E = this.ending;
    const C = IS_ENDING;
    const wait = (beats) => this.t > beats * this.spb;
    if (this.phase === 'bow') {
      if (!E.bowed) {
        if (wait(C.bowWaitBeats) || (IS_AUTO && this.t > 1)) {
          if (IS_AUTO) IsMain.fakeStroke([[0.5, 0.35], [0.5, 0.75]], 1);
          else this.bow();
        }
        return;
      }
      const k = Math.min(1, (this.t - E.bowAt) / C.bowSec);
      const dip = Math.sin(k * Math.PI) * C.dipPx;
      TL_IDOLS.forEach((_, i) => { if (E.from[i]) IsStage.pos[i] = { x: E.from[i].x, y: E.from[i].y + dip }; });
      if (k >= 1) this.toFairy();
      return;
    }
    if (!E.picked) {
      if (IS_AUTO && this.t > 1) $('fairyPicks').querySelectorAll('button')[Math.floor(Math.random() * C.poses.length)]?.click();
      else if (wait(C.fairyWaitBeats)) this.pickFairy(Math.floor(Math.random() * C.poses.length));
      return;
    }
    if (this.t - E.pickedAt > C.fairyHoldSec) this.results();
  },

  results() {
    this.phase = 'results';
    $('fairyPicks').classList.remove('on');
    $('swipeUp').classList.remove('down');
    TL_IDOLS.forEach((_, i) => { if (!this.solo(i)) TlIdols.tint(i, 1); });
    this.setTier(0);          // the combo's gold shimmer settles (it fades out under the popup)
    IsStage.pulse = false;
    // the finale's lights (8 s, pulsing on the beat) fade out now instead of beating behind the popup
    if (TlShowFx.lightsT >= 0) TlShowFx.lightsT = Math.max(TlShowFx.lightsT, TL_SFX_LIGHTS_SEC - TL_SFX_LIGHTS_FADE);
    TlShowFx.laserT = -1;
    const o = this.outcome;
    if (this.opts?.onDone) {   // the onboarding shows its own result
      this.call(null, null);
      this.opts.onDone(o);
      return;
    }
    const i = IS_CITIES.indexOf(this.city);
    const next = IS_CITIES[(i + 1) % IS_CITIES.length];
    const head = IS_LINES.results[o.stars];
    this.call(null, null);
    TlAudio.sfxNice();
    const bonus = o.fans - o.showFans;
    const fansWhy = bonus > 0 ? `new fans (outfit +${isFmt(bonus)})` : 'new fans';
    const xpWhy = o.starXp ? `+${o.starXp} new star${o.newStars > 1 ? 's' : ''}` : '';
    const levelUp = o.levelAfter > o.levelBefore && !IS_RANKED;   // the positions: levels open nothing
    const btns = {
      rsAgain: () => { TlUI.closePopup(); this.enter(this.city.id, this.position ? { position: this.position } : {}); },
      rsHome: () => { TlUI.closePopup(); IsHub.enter(); },
      rsNext: () => { TlUI.closePopup(); IsMap.enter({ select: next.id }); },
    };
    const btnRow = `<div class="popBtns">
        <button class="btn violet" id="rsAgain">&#8635; Again</button>
        <button class="btn violet" id="rsHome">Home</button>
        <button class="btn" id="rsNext">World map &#9992;</button>
      </div>`;
    TlUI.popup(`<div class="title">${head}</div>
      ${TlUI.stars(o.stars)}
      <p>${this.hits} of ${o.total} moves · best combo ${this.best}</p>
      <div class="rewards">
        <div class="reward"><span class="rwCol"><span class="rwNum"><img class="rwIco" src="${IS_WALLET.heart}" alt="fans"><b id="rwFans">+0</b></span><small>${fansWhy}</small></span></div>
        <div class="reward"><span class="rwCol"><span class="rwNum"><i class="rwCoin"></i><b id="rwCoins">+0</b></span><small>${o.starCoins ? `${o.starCoins / IS_ECON.newStar} new &#9733;` : 'coins'}</small></span></div>
        <div class="reward"><img class="rwIco" src="tour-loop/assets/ui/level.webp" alt="XP">+${o.xp}${xpWhy ? `<small>${xpWhy}</small>` : ''}</div>
      </div>
      ${this.clubHtml(o)}
      ${o.allRounder ? `<div class="rwAllRound"><i class="arStar"></i><b>All-Rounder!</b><small>A rainbow finale in ${this.city.name}</small></div>` : ''}
      ${IsRewards.newHtml(o.newAssets)}
      ${o.setOpened ? `<div class="rwSetOpen"><img src="${IsCloset.setIcon(IS_COLLECTIONS.find((c) => c.city === this.city.id))}" alt=""><b>&#128087; New set in the wardrobe!</b></div>` : ''}
      ${levelUp ? '<div class="popBtns"><button class="btn" id="rsLevel">Next &#9654;</button></div>' : btnRow}`,
      levelUp ? { rsLevel: () => this.levelUp(o, btnRow, btns) } : btns);
    [0, 1, 2].slice(0, o.stars).forEach((k) => setTimeout(() => TlAudio.sfxStar(k), 300 + k * 250));
    // the new fans count up and join the club (its bar fills), then the coins
    IsWallet.countUp($('rwFans'), 0, o.fans, IS_WALLET.countSec, '+');
    requestAnimationFrame(() => { const f = $('rwClubFill'); if (f) f.style.width = f.dataset.to; });
    setTimeout(() => { if ($('rwCoins')) { IsWallet.countUp($('rwCoins'), 0, o.coins, 0.6, '+'); TlAudio.sfxCoin(); } }, IS_WALLET.countSec * 1000);
  },

  // The results' fan club line: its size, a bar from before the show to now toward the next unlock, and
  // what this show unlocked (made in the hub).
  clubHtml(o) {
    const before = o.fanClub - o.fans;
    const opened = IS_FAN_UNLOCKS.filter((u) => before < u.fans && o.fanClub >= u.fans);
    const n = IsFandom.next();
    // the bar starts where the club was (or empty when this show crossed an unlock)
    const from = opened.length ? 0 : IsFandom.progress(before);
    const bar = n ? `<span class="rwClubBar"><i id="rwClubFill" style="width:${Math.round(from * 100)}%" data-to="${Math.round(IsFandom.progress() * 100)}%"></i></span>
        <span class="rwClubNext">${IsFandom.icon(n.id)}${isFmt(n.fans - o.fanClub)} to go</span>` : '';
    const got = opened.map((u) => `<span class="rwUnlock">${IsFandom.icon(u.id)}<b>${u.name}</b> unlocked!</span>`).join('');
    return `<div class="rwClub"><span class="rwClubHead"><img src="${IS_WALLET.heart}" alt="">Fan club <b>${isFmt(o.fanClub)}</b></span>${bar}</div>${got ? `<div class="rwUnlocks">${got}</div>` : ''}`;
  },

  // A new level: what it opened (cities whose `level` it reached), or what the next one opens; then the
  // results' buttons.
  levelUp(o, btnRow, btns) {
    const opened = IS_CITIES.filter((c) => c.level > o.levelBefore && c.level <= o.levelAfter);
    const ahead = IS_CITIES.find((c) => c.level > o.levelAfter);
    const what = opened.length
      ? opened.map((c) => `<div class="lvOpen"><img src="tour-loop/assets/city/${c.banner}.webp" alt=""><b>${c.name}</b><span>unlocked!</span></div>`).join('')
      : ahead ? `<p>Next: <b>${ahead.name}</b> at Lv ${ahead.level}</p>` : '<p>Every city is open!</p>';
    TlUI.popup(`<div class="lvBadge"><img src="tour-loop/assets/ui/level.webp" alt=""><b>${o.levelAfter}</b></div>
      <div class="title">LEVEL ${o.levelAfter}!</div>
      <div class="lvList">${what}</div>
      ${btnRow}`, btns);
    TlFx.confetti(TlUI.W / 2, TlUI.H * 0.15, 80);
    TlAudio.sfxPerfect();
    TlAudio.sfxCheer();
  },

  state() {
    const clip = (i) => TlIdols.state(i)?.tracks[0]?.animation?.name;
    const pose = (i) => TlIdols.state(i)?.tracks[1]?.animation?.name || null;
    return { phase: this.phase, clips: [0, 1, 2].map(clip), poses: [0, 1, 2].map(pose), t: +this.t.toFixed(2), frames: IsMain.frames, city: this.city?.id, beat: +this.beat().toFixed(2), combo: this.combo, best: this.best, hits: this.hits, misses: this.misses, doubles: this.doubles, tier: this.tier, prompts: this.chart?.prompts.length, fans: this.outcome?.fans ?? Math.round(this.liveFans), crowdWon: IsCrowd.won, quality: this.quality, outcome: this.outcome, part: this.curPart?.id ?? null, muffled: this.muffled, singAlong: this.singAlong, crowdSings: document.body.classList.contains('crowdSings'), karaoke: IsKaraoke.state(), sections: IsSections.state(this.beat()), position: this.position };
  },
};
