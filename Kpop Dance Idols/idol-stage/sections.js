// sections.js — the concert's positions (IsSections; design/ideas/pick-your-position.md). A concert is
// played in one position, chosen in the prep (IsConcert opts.position):
//   dance  the swipes (concert.js): nothing here;
//   vocal  the whole song's words as Melody Keys tiles over the stage, with the Vocal kit (holds, slides);
//   rap    the whole song as Beat Rings over the stage, with the Rap kit (doubles, chains);
//   mix    the hard mode: the song's sections (IS_SONG_PARTS[song][0].sections, [{ lines: [from, to),
//          role }], every other line dance) switch between the three, each with its own kit.
// The notes, judging and drawing are pads.js's, the Training rooms' own, so what is trained is played.
// A vocal or rap stretch takes the swipe prompts out of its beats (the girls keep dancing its phrases).
//
// The switch is shown, not told (IS_SECTIONS): cueBeats before a position starts, its icon pops in the
// middle of the stage with a count-in tick on each beat, and the camera goes to its girl (Mina sings, Luna
// raps) for a phrase, and again every followBeats while it lasts. While a vocal or rap stretch is live, a
// touch on the stage is its (IsConcert.stroke sends it here): down presses, moving slides a slide, up
// ends a hold. Hits and misses score in the concert (IsConcert.keyHit / keyMiss) like a swipe's.
// A role's first show: the hint hand taps its first notes (IsSave.d.tips 'stage:<role>').
// Off: a Dance audition, Watch and direct, and ?nosections (the onboarding audition plays its picked position). With ?noranks (the old flow), the song's vocal
// sections play in every concert (the switching prototype as it was).

const IS_SECTIONS = {
  cueBeats: 2,          // the icon and the count-in come this many beats before a position starts
  fadeBeats: 1,         // the notes' layer fades in and out over this many beats around a stretch
  followBeats: 16,      // the camera goes back to the position's girl this often
  laneFill: 'rgba(40,10,90,.14)',   // the keys' lanes on stage: light, so the girls show through
  roles: {
    vocal: { icon: 'tour-loop/assets/ui/golive.webp', girl: 1, color: '#ff8fd0' },
    rap: { icon: IS_CAP_ICON, girl: 0, color: '#3fc6f0' },
    dance: { icon: 'tour-loop/assets/ui/dance.webp', girl: null, color: '#9b6bff' },
  },
  tickHz: [988, 1319],  // the count-in: a tick on each of the cue's beats, the last one higher
  teachHits: 3,         // a role's first show: the hint hand until this many of its hits
};

const IsSections = {
  list: null,          // this concert's stretches: [{ role, from, to (beats), lines, whole }]; null: off
  game: null,          // pads.js's game: { notes (each with `sec`), flash, held }
  flash: [9, 9, 9],
  cues: [],            // the switches still to show: { at (beat the cue starts), role, beat, ticks }
  song: null,
  position: 'dance',
  shownRole: 'dance',  // the role whose input is up now
  followAt: 0,         // the beat the camera next goes back to the position's girl
  roleHits: {},        // hits per role this show (the hint hand)
  holds: 0,            // holds kept to their end this show

  // A concert's stretches from its song and position (chart: IsChart.build's; its prompts in them go).
  // Off for `off`. Returns whether any is on.
  build(city, chart, off, position = 'dance') {
    this.clear();
    const part = IS_SONG_PARTS[city.song]?.[0];
    const lyr = IS_LYRICS[city.song];
    if (off || !lyr || IS_Q.has('nosections')) return false;
    let secs;
    if (!IS_RANKED) secs = (part?.sections || []).filter((s) => s.role === 'vocal');
    else if (position === 'mix') secs = part?.sections || [];
    else if (position === 'vocal' || position === 'rap') secs = [{ lines: [0, lyr.lines.length], role: position, whole: true }];
    else secs = [];
    if (!secs.length) return false;
    const P = IS_CHART.phrase;
    this.song = city.song;
    this.position = position;
    this.list = secs.map((s) => ({ role: s.role, lines: s.lines, whole: !!s.whole, from: lyr.start + s.lines[0] * P, to: Math.min(lyr.start + s.lines[1] * P, chart.beats - IS_CHART.edge) }))
      .filter((s) => s.from < chart.beats);
    const notes = [];
    for (const s of this.list) {
      // its beats are the pads'; the first swipe after it goes too (a breath to switch back: a swipe
      // opening while the last notes are live would be a press)
      chart.prompts = s.whole ? [] : chart.prompts.filter((p) => p.beat < s.from || p.beat >= s.to + IS_PROMPT.open + IS_KEYS.good);
      const kit = IS_RANKED ? IsRank.kit(s.role) : IS_RANKS[s.role].base;   // the taught inputs
      for (const n of IsPad.notesFor(s.role, city.song, s.lines, kit)) if (n.beat < s.to) notes.push({ ...n, sec: s });
    }
    this.game = { notes, flash: this.flash, held: {} };
    // a cue at each change of role: into a stretch, and back to dance after it (unless the next starts there)
    let prev = 'dance';
    const edges = [];
    for (const s of this.list) {
      if (s.role !== prev) edges.push({ beat: s.from, role: s.role });
      const next = this.list.find((o) => o.from === s.to);
      if (!next && s.to < chart.beats - IS_CHART.edge) edges.push({ beat: s.to, role: 'dance' });
      prev = next ? next.role : 'dance';
    }
    this.cues = edges.map((e) => ({ at: e.beat - IS_SECTIONS.cueBeats, role: e.role, beat: e.beat, ticks: IS_SECTIONS.cueBeats }));
    return true;
  },
  on() { return !!this.list; },
  notes() { return this.game?.notes || []; },
  // The stretch at `beat`, or null (dance).
  at(beat) { return this.list?.find((s) => beat >= s.from && beat < s.to) || null; },
  role(beat) { return this.at(beat)?.role || 'dance'; },
  // Touches go to the pads from just before a stretch to just after it (a late last note still counts).
  padLive(beat) {
    return !!this.list?.some((s) => beat >= s.from - IS_PROMPT.open && beat < s.to + IS_KEYS.good);
  },
  keysLive(beat) { return this.padLive(beat); },
  // The number of things to hit that are not swipe prompts (the concert's totals add it).
  count() { return this.notes().length; },

  // ---- every frame of the play (concert.js play)
  update(beat, dt) {
    if (!this.list) return;
    for (let l = 0; l < this.flash.length; l++) this.flash[l] += dt;
    for (const c of this.cues) {
      if (beat < c.at || c.done) continue;
      if (!c.shown) { c.shown = true; this.cue(c); }
      const tick = IS_SECTIONS.cueBeats - c.ticks;
      if (c.ticks > 0 && beat >= c.at + tick) {
        c.ticks--;
        TlAudio.tone(IS_SECTIONS.tickHz[c.ticks === 0 ? 1 : 0], 0.09, 'square', 0.06);
      }
      if (beat >= c.beat) c.done = true;
    }
    const s = this.at(beat);
    const role = s?.role || 'dance';
    if (role !== this.shownRole) {
      this.shownRole = role;
      document.body.dataset.role = role;
      this.followAt = beat + IS_SECTIONS.followBeats;
    }
    // the camera back to the position's girl now and then (a whole song in one position)
    const girl = IS_SECTIONS.roles[role].girl;
    if (s && girl != null && beat >= this.followAt && beat + IS_CHART.phrase <= s.to && !IsConcert.opts?.solo) {
      this.followAt = beat + IS_SECTIONS.followBeats;
      IsStage.force('center', girl, beat, IS_CHART.phrase, IS_DIRECTOR.punch.center * 0.6);
    }
    const ev = IsPad.tick(this.game, beat);
    for (const n of ev.missed) IsConcert.keyMiss(n);
    for (const h of ev.holds) this.holdEnd(h);
    if (IS_AUTO) IsPad.autoStep(this.game, beat, IS_AUTO_MISS, (kind, id, x, y) => this.touch(kind, id, x, y, IsConcert.beat()));
    this.teach(beat, role);
    this.draw(beat);
  },

  // A switch: the role's icon pops in the middle; the camera goes to its girl.
  cue(c) {
    const R = IS_SECTIONS.roles[c.role];
    const el = $('roleCue');
    el.querySelector('img').src = R.icon;
    el.style.setProperty('--c', R.color);
    el.style.setProperty('--sec', `${((IS_SECTIONS.cueBeats + 0.5) * IsConcert.spb) / IS_RATE}s`);
    tlReplay(el, 'on');
    if (R.girl != null && !IsConcert.opts?.solo) IsStage.force('center', R.girl, c.beat, IS_CHART.phrase, IS_DIRECTOR.punch.center);
    TlAudio.sfxSparkle();
  },

  // A stroke from the stage (swipe.js's s) while the pads are live.
  input(kind, s) {
    const [x, y] = kind === 'start' ? s.pts[0] : s.pts[s.pts.length - 1];
    this.touch(kind, s.id, x, y, kind === 'start' ? s.beat0 ?? IsConcert.beat() : IsConcert.beat());
  },
  touch(kind, id, x, y, beat) {
    if (kind === 'move') { IsPad.drag(this.game, id, x); return; }
    if (kind === 'end') { const h = IsPad.release(this.game, id, beat); if (h) this.holdEnd(h); return; }
    const got = IsPad.press(this.game, id, x, y, beat);
    if (!got) {
      const lane = IsKeys.laneAt(x);
      if (lane >= 0 && this.role(beat) === 'vocal') TlAudio.tone(IS_KEYS.tones[lane] / 2, 0.12, 'sine', 0.05);   // a soft empty key
      return;
    }
    const { note: n, quality } = got;
    const role = n.sec.role;
    this.roleHits[role] = (this.roleHits[role] || 0) + 1;
    if (n.kind === 'tile') TlAudio.sfxKey(IS_KEYS.tones[n.lane], quality === 'perfect');
    IsConcert.keyHit(n, quality === 'perfect' ? 'perfect' : 'great', ...IsPad.at(n));
  },
  holdEnd({ note: n, done }) {
    const [x, y] = [IsPad.laneX(n.to ?? n.lane), IS_KEYS.hitY * TlUI.H];
    if (!done) return;
    this.holds++;
    TlFx.burst(x, y, '#ffe066', 18);
    TlAudio.sfxSparkle();
    TlUI.pop(n.to != null ? 'SLIDE!' : 'HOLD!', x, y - TlUI.H * 0.18, '#ffe066');
  },

  // A role's first show: the hint hand taps its next note until it has a few hits.
  teach(beat, role) {
    if (role === 'dance' || IS_AUTO) { if (this.teaching) { TlHand.hide(); this.teaching = false; } return; }
    const tip = `stage:${role}`;
    if (IsSave.d.tips[tip]) return;
    if ((this.roleHits[role] || 0) >= IS_SECTIONS.teachHits) { IsSave.seeTip(tip); TlHand.hide(); this.teaching = false; return; }
    const n = IsPad.teachNote({ notes: this.notes().filter((q) => q.sec.role === role) }, beat);
    if (!n) { if (this.teaching) TlHand.hide(); this.teaching = false; return; }
    this.teaching = true;
    TlHand.tap(...IsPad.at(n));
  },

  // The notes over the stage (pads.js's drawing), faded in around each stretch.
  draw(beat) {
    const cv = $('cKeysCv');
    const F = IS_SECTIONS.fadeBeats;
    const C = IS_SECTIONS.cueBeats;
    const s = this.list.find((q) => beat >= q.from - C - F && beat < q.to + F + IS_KEYS.good);
    if (!s) {
      if (cv.dataset.drawn) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); delete cv.dataset.drawn; }
      return;
    }
    const alpha = Math.max(0, Math.min(1, (beat - (s.from - C - F)) / F, (s.to + F + IS_KEYS.good - beat) / F));
    cv.dataset.drawn = '1';
    IsPad.draw(cv, this.notes().filter((n) => n.sec === s), this.song, this.flash, beat, alpha, IS_SECTIONS.laneFill);
  },

  clear() {
    this.list = null;
    this.game = null;
    this.cues = [];
    this.flash = [9, 9, 9];
    this.shownRole = 'dance';
    this.position = 'dance';
    this.roleHits = {};
    this.holds = 0;
    if (this.teaching) TlHand.hide();
    this.teaching = false;
    delete document.body.dataset.role;
    const cv = $('cKeysCv');
    if (cv) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); delete cv.dataset.drawn; }
    $('roleCue')?.classList.remove('on');
  },

  // For __game.state() in the concert.
  state(beat) {
    if (!this.list) return null;
    const N = this.notes();
    return {
      position: this.position, role: this.role(beat), sections: this.list.map((s) => `${s.role}:${s.from}-${s.to}`),
      notes: N.length, hit: N.filter((n) => n.state === 'hit').length, missed: N.filter((n) => n.state === 'miss').length, holds: this.holds,
      kinds: N.reduce((o, n) => { const k = n.kind === 'ring' ? (n.chain ? 'chain' : n.pair ? 'double' : 'ring') : n.to != null ? 'slide' : n.len ? 'hold' : 'tap'; o[k] = (o[k] || 0) + 1; return o; }, {}),
      tiles: N.length,
    };
  },
};
