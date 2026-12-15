// lyrics.js — the hub jukebox's karaoke: original sing-along lyrics for each song, shown at the bottom
// of the hub while the girls dance to it. Each line takes one phrase (IS_CHART.phrase beats) from the
// song's `start` beat; its words are sung over the first `sing` beats, each word's share weighted by its
// syllables, and the word fills with colour as it is sung. An empty line is an instrumental break (♪).
// The songs loop (their audio is exactly TL_SONGS[id].beats long), so the lyrics loop with them.
// The concert shows them too (its own box, #cKaraoke), only the lines of the parts learned (opts.lineOk);
// there the song plays once, so past the end it shows nothing.

const IS_LYRICS = {
  mirror: { start: 8, sing: 6.5, lines: [        // 112 beats: lines at 8..96, outro from 104
    'Mirror mirror on the wall',
    "Who's the one to shine tonight",
    'Spin around and catch the light',
    'Glitter on my fingertips',
    "Hold my hand, don't let it go",
    'One more step and here we go',
    'Mirror mirror, look at me',
    "Dancing like we're meant to be",
    'Shining brighter, one two three',
    'Mirror mirror, look at me',
    'Oh oh oh, shine on, shine on',
    'Mirror mirror, oh oh oh',
  ] },
  hearts: { start: 8, sing: 6.5, lines: [        // 132 beats: lines at 8..120
    'Three hearts beating as one',
    'Under city lights we run',
    'Hand in hand and side by side',
    'Nothing left for us to hide',
    '',
    'Count it up, one, two, three',
    'You and you and you and me',
    'Three hearts, boom boom boom',
    'Lighting up the whole room',
    'Three hearts, never apart',
    'Every beat straight from the heart',
    '',
    'Say it loud, say it proud',
    'Sing it with the crowd',
    'Three hearts, boom boom boom',
  ] },
  idol: { start: 8, sing: 6.5, lines: [          // 144 beats: lines at 8..128, outro from 136
    'Lights go up, the stage is ours',
    'Shining like a sky of stars',
    'Every move and every beat',
    'Feel the rhythm in your feet',
    'Step to the left, step to the right',
    "We're gonna dance all night",
    'Dance, dance, dance idol',
    'Spin it round and make it viral',
    'Dance, dance, hands up high',
    "Touch the sky, don't be shy",
    '',
    'From Seoul to Tokyo',
    'Everybody, here we go',
    'Dance, dance, dance idol',
    'Spin it round and make it viral',
    'Dance idol, oh oh oh',
  ] },
};
const IS_KARAOKE = {
  lead: 1.5,          // beats a line shows (unsung) before its first word
  intro: 'Sing along!',
  rest: '♪ ♪ ♪',
};

// Syllables in a word, roughly (vowel groups, a silent final e dropped): a word's share of its line.
function isSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  const n = (w.match(/[aeiouy]+/g) || []).length;
  return Math.max(1, n - (n > 1 && /[^l]e$/.test(w) ? 1 : 0));
}

const IsKaraoke = {
  root: null,         // the box shown (#karaoke in the hub, #cKaraoke on stage): .kNow and .kNext in it
  lineOk: null,       // (line index) -> show it? (null: every line)
  lyr: null,          // IS_LYRICS entry of the playing song, or null
  beats: 0,           // the song's length in beats (the loop)
  shown: null,        // the line index shown (-1 intro, lines.length outro), null before the first update
  words: [],          // the shown line's words: { el, at, len, p } (at, len in beats from the song's start)

  // root: the box (default the hub's); opts.lineOk(idx): whether a line shows (its box hides else).
  start(id, root = $('karaoke'), opts = {}) {
    this.root?.classList.remove('on');
    this.root = root;
    this.lineOk = opts.lineOk || null;
    this.lyr = IS_LYRICS[id] || null;
    this.beats = TL_SONGS[id].beats;
    this.shown = null;
    this.words = [];
    root.classList.toggle('on', !!this.lyr && !this.lineOk);   // with lineOk, a line shows it once checked
  },
  stop() {
    this.lyr = null;
    this.root?.classList.remove('on');
  },

  // beat: the song's beat (unwrapped; it loops here).
  update(beat) {
    const L = this.lyr;
    if (!L) return;
    const b = ((beat % this.beats) + this.beats) % this.beats;
    const per = IS_CHART.phrase;
    const idx = Math.max(-1, Math.min(L.lines.length, Math.floor((b - L.start + IS_KARAOKE.lead) / per)));
    if (idx !== this.shown) this.show(idx);
    for (const w of this.words) {
      const p = Math.min(1, Math.max(0, (b - w.at) / w.len));
      if (p !== w.p) { w.p = p; w.el.style.setProperty('--p', `${(p * 100).toFixed(1)}%`); w.el.classList.toggle('sung', p >= 1); }
    }
  },
  show(idx) {
    const L = this.lyr;
    this.shown = idx;
    this.words = [];
    const now = this.root.querySelector('.kNow');
    now.textContent = '';
    now.classList.remove('pop');
    const text = idx >= 0 && idx < L.lines.length ? L.lines[idx] : '';
    if (this.lineOk) this.root.classList.toggle('on', !!text && this.lineOk(idx));
    if (!text) {
      now.classList.add('rest');
      now.textContent = idx < 0 ? IS_KARAOKE.intro : IS_KARAOKE.rest;
    } else {
      now.classList.remove('rest');
      const parts = text.split(' ');
      const syl = parts.map(isSyllables);
      const total = syl.reduce((a, n) => a + n, 0);
      let at = L.start + idx * IS_CHART.phrase;
      parts.forEach((word, k) => {
        const el = document.createElement('span');
        el.className = 'kw';
        el.textContent = word;
        el.style.setProperty('--p', '0%');
        now.append(el, ' ');
        const len = (L.sing * syl[k]) / total;
        this.words.push({ el, at, len, p: 0 });
        at += len;
      });
    }
    void now.offsetWidth;   // restart the pop-in
    now.classList.add('pop');
    // The line after (the first one again past the end, as the song loops).
    let n = idx + 1;
    while (n < L.lines.length && !L.lines[n]) n++;
    const next = n < L.lines.length ? L.lines[n] : this.lineOk ? '' : L.lines[0];
    this.root.querySelector('.kNext').textContent = this.lineOk && !this.lineOk(n) ? '' : next;
  },

  state() {
    return this.lyr ? { line: this.shown, on: this.root.classList.contains('on'), text: this.root.querySelector('.kNow').textContent.trim(), sung: this.words.filter((w) => w.p >= 1).length, words: this.words.length } : null;
  },
};
