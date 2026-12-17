// sections.js — line distribution in the concert (IsSections), the switching prototype of
// design/ideas/line-distribution.md: a song's sections each belong to a position, and the concert's
// minigame changes with them. Built so far: dance (the swipes, concert.js) and vocal (Melody Keys
// tiles over the stage, the same tiles and keys as keys.js, so what is trained is what is played).
// Rap (the beat rings) is the next step.
//
// A song's sections are data: IS_SONG_PARTS[song][0].sections, [{ lines: [from, to), role }] (lyric
// lines, as the part's `lines`); every line not in a section is dance. A vocal section takes the swipe
// prompts out of its beats (the girls keep dancing its phrases) and puts its words' tiles in.
//
// The switch is shown, not told (IS_SECTIONS): IS_SECTIONS.cueBeats before a section starts, its
// position's icon pops in the middle of the stage with a count-in tick on each beat, and for vocal the
// camera goes to the vocalist (Mina, the centre) for a phrase. While a vocal section is on, a touch on
// the stage is a key press (IsConcert.stroke sends it here); hits and misses score in the concert
// (IsConcert.keyHit / keyMiss) like a swipe's: the same combo, fans and stars.
// Off (no sections): the audition, Watch and direct, a song with none, and ?nosections (to compare).

const IS_SECTIONS = {
  cueBeats: 2,         // the icon and the count-in come this many beats before a section starts
  fadeBeats: 1,
  laneFill: 'rgba(40,10,90,.14)',   // the keys' lanes on stage: light, so the girls show through        // the tiles' lanes fade in and out over this many beats around a vocal section
  roles: {
    vocal: { icon: 'tour-loop/assets/ui/golive.webp', girl: 1, color: '#ff8fd0' },   // Mina sings (the initial idea's main vocal)
    dance: { icon: 'tour-loop/assets/ui/dance.webp', girl: null, color: '#9b6bff' },
  },
  tickHz: [988, 1319],   // the count-in: a tick on each of the cue's beats, the last one higher
};

const IsSections = {
  list: null,          // this concert's sections: [{ role, from, to (beats), lines }], in song order; null: off
  tiles: [],           // the vocal sections' tiles (keys.js shape, plus `sec`: its section)
  flash: [9, 9, 9],    // per key, seconds since pressed (keys.js draws the press)
  cues: [],            // the switches still to show: { at (beat the cue starts), role, ticks: beats left to tick }
  song: null,
  shownRole: 'dance',  // the role whose input is up now (changes at a section's start and end)

  // A concert's sections from its song (chart: IsChart.build's; its prompts in vocal beats go). Off for
  // opts.off. Returns whether line distribution is on.
  build(city, chart, off) {
    this.clear();
    const part = IS_SONG_PARTS[city.song]?.[0];
    const lyr = IS_LYRICS[city.song];
    if (off || !part?.sections?.length || !lyr || IS_Q.has('nosections')) return false;
    const P = IS_CHART.phrase;
    this.song = city.song;
    this.list = part.sections.map((s) => ({ role: s.role, lines: s.lines, from: lyr.start + s.lines[0] * P, to: lyr.start + s.lines[1] * P }))
      .filter((s) => s.from < chart.beats);
    for (const s of this.list) {
      if (s.role !== 'vocal') continue;
      // its beats are the keys'; the first swipe after it goes too (a breath to switch back: a swipe
      // opening while the last tiles are live would be a key press)
      chart.prompts = chart.prompts.filter((p) => p.beat < s.from || p.beat >= s.to + IS_PROMPT.open + IS_KEYS.good);
      for (const n of IsKeys.tilesFor(city.song, { lines: s.lines })) this.tiles.push({ ...n, sec: s });
    }
    // a cue at each change of role: into a section, and back to dance after it (unless the next one starts there)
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
  // The section at `beat`, or null (dance).
  at(beat) { return this.list?.find((s) => beat >= s.from && beat < s.to) || null; },
  role(beat) { return this.at(beat)?.role || 'dance'; },
  // Taps go to the keys from just before a vocal section to just after it (a late last tile still counts).
  keysLive(beat) {
    return !!this.list?.some((s) => s.role === 'vocal' && beat >= s.from - IS_PROMPT.open && beat < s.to + IS_KEYS.good);
  },
  // The number of things to hit that are not swipe prompts (the concert's totals add it).
  count() { return this.tiles.length; },

  // ---- every frame of the play (concert.js play)
  update(beat, dt) {
    if (!this.list) return;
    for (let l = 0; l < this.flash.length; l++) this.flash[l] += dt;
    // the switch cues: the icon at the cue's start, a tick on each beat up to the section
    for (const c of this.cues) {
      if (beat < c.at || c.done) continue;
      if (!c.shown) { c.shown = true; this.cue(c, beat); }
      const tick = IS_SECTIONS.cueBeats - c.ticks;
      if (c.ticks > 0 && beat >= c.at + tick) {
        c.ticks--;
        TlAudio.tone(IS_SECTIONS.tickHz[c.ticks === 0 ? 1 : 0], 0.09, 'square', 0.06);
      }
      if (beat >= c.beat) c.done = true;
    }
    const role = this.role(beat);
    if (role !== this.shownRole) {
      this.shownRole = role;
      document.body.dataset.role = role;
    }
    // tiles left unhit past their window are missed
    for (const n of this.tiles) {
      if (n.state === 'wait' && beat > n.beat + IS_KEYS.good) { n.state = 'miss'; IsConcert.keyMiss(n); }
    }
    if (IS_AUTO) {   // ?autoplay: taps each tile on its beat (?autoplay=0.3 leaves that share)
      for (const n of this.tiles) {
        if (n.state !== 'wait' || n.auto || beat < n.beat - 0.05) continue;
        n.auto = true;
        if (Math.random() >= IS_AUTO_MISS) this.press(IsKeys.lanesX(n.lane) + IsKeys.laneW() / 2, beat);
      }
    }
    this.draw(beat);
  },

  // A switch: the role's icon pops in the middle; for vocal the camera goes to the vocalist for a phrase.
  cue(c, beat) {
    const R = IS_SECTIONS.roles[c.role];
    const el = $('roleCue');
    el.querySelector('img').src = R.icon;
    el.style.setProperty('--c', R.color);
    el.style.setProperty('--sec', `${((IS_SECTIONS.cueBeats + 0.5) * IsConcert.spb) / IS_RATE}s`);
    tlReplay(el, 'on');
    if (R.girl != null && !IsConcert.opts?.solo) IsStage.force('center', R.girl, c.beat, IS_CHART.phrase, IS_DIRECTOR.punch.center);
    TlAudio.sfxSparkle();
  },

  // A touch at stage x while the keys are live: its key sings the nearest waiting tile within
  // IS_KEYS.good beats (as keys.js press). Returns true (the touch was the keys').
  press(x, beat) {
    const lane = IsKeys.laneAt(x);
    if (lane < 0) return true;
    this.flash[lane] = 0;
    const K = IS_KEYS;
    let best = null;
    for (const n of this.tiles) {
      if (n.state !== 'wait' || n.lane !== lane) continue;
      const off = Math.abs(n.beat - beat);
      if (off <= K.good && (!best || off < Math.abs(best.beat - beat))) best = n;
    }
    if (!best) { TlAudio.tone(K.tones[lane] / 2, 0.12, 'sine', 0.05); return true; }
    const perfect = Math.abs(best.beat - beat) <= K.perfect;
    best.state = 'hit';
    best.q = perfect ? 'perfect' : 'good';
    TlAudio.sfxKey(K.tones[lane], perfect);
    IsConcert.keyHit(best, perfect ? 'perfect' : 'great', IsKeys.lanesX(lane) + IsKeys.laneW() / 2, K.hitY * TlUI.H);
    return true;
  },

  // The tiles over the stage (keys.js's drawing), faded in around each vocal section.
  draw(beat) {
    const cv = $('cKeysCv');
    const s = this.list.find((q) => q.role === 'vocal' && beat >= q.from - IS_SECTIONS.cueBeats - IS_SECTIONS.fadeBeats && beat < q.to + IS_SECTIONS.fadeBeats + IS_KEYS.good);
    if (!s) {
      if (cv.dataset.drawn) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); delete cv.dataset.drawn; }
      return;
    }
    const F = IS_SECTIONS.fadeBeats;
    const alpha = Math.max(0, Math.min(1, (beat - (s.from - IS_SECTIONS.cueBeats - F)) / F, (s.to + F + IS_KEYS.good - beat) / F));
    cv.dataset.drawn = '1';
    IsKeys.drawTiles(cv, beat, this.tiles.filter((n) => n.sec === s), this.song, this.flash, alpha, IS_SECTIONS.laneFill);
  },

  clear() {
    this.list = null;
    this.tiles = [];
    this.cues = [];
    this.flash = [9, 9, 9];
    this.shownRole = 'dance';
    delete document.body.dataset.role;
    const cv = $('cKeysCv');
    if (cv) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); delete cv.dataset.drawn; }
    $('roleCue')?.classList.remove('on');
  },

  // For __game.state() in the concert.
  state(beat) {
    if (!this.list) return null;
    return {
      role: this.role(beat), sections: this.list.map((s) => `${s.role}:${s.from}-${s.to}`),
      tiles: this.tiles.length, hit: this.tiles.filter((n) => n.state === 'hit').length, missed: this.tiles.filter((n) => n.state === 'miss').length,
    };
  },
};
