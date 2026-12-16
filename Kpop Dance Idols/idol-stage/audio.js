// audio.js — forked from tour-loop/audio.js (2026-12-09). It keeps the name TlAudio because Tour Loop's
// shared helpers loaded by path (TlUI.popup) call TlAudio.sfxTap. Changes from Tour Loop's:
//   - mute settings read IsSave (Music / Sound FX), applied as the two group gains;
//   - a song can play once (the concert) instead of looping;
//   - the song clock is corrected for output latency (what is heard), and runs `rate` times faster
//     with ?speed=N (the track's playback rate with it);
//   - a crowd murmur loop for the dark stage, and the concert's swipe sounds;
//   - a song can start part way in (opts.offset: Melody Keys plays one part of it);
//   - the music group runs through a low-pass filter (muffle: a part of the song not learned yet).

const TL_MUSIC_GAIN = 0.55;
const TL_SFX_GAIN = 0.5;

const TlAudio = {
  ctx: null,
  music: null, sfx: null,
  buffers: new Map(),     // key -> Promise<AudioBuffer>
  cur: null,              // { key, src, gain, start, dur, loop }
  wanted: null,
  rate: 1,
  murmurNode: null,

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC({ latencyHint: 'interactive' });
      this.music = this.ctx.createGain();
      this.muffleF = this.ctx.createBiquadFilter();
      this.muffleF.type = 'lowpass';
      this.muffleF.frequency.value = IS_SONG_LEARN.openHz;
      this.music.connect(this.muffleF).connect(this.ctx.destination);
      this.sfx = this.ctx.createGain();
      this.sfx.connect(this.ctx.destination);
      this.applySound();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.wanted && (!this.cur || this.cur.key !== this.wanted.key)) this.play(this.wanted.key, this.wanted.opts);
  },

  applySound() {
    if (!this.ctx) return;
    const s = IsSave.d.sound;
    this.music.gain.value = s.music ? TL_MUSIC_GAIN : 0;
    this.sfx.gain.value = s.sfx ? TL_SFX_GAIN : 0;
  },

  get latency() { return this.ctx ? (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0) : 0; },

  buffer(key) {
    if (!this.buffers.has(key)) {
      const b64 = BAL_MUSIC[key].split(',')[1];
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      this.buffers.set(key, new Promise((resolve, reject) => this.ctx.decodeAudioData(bytes.buffer, resolve, reject)));
    }
    return this.buffers.get(key);
  },

  // Plays a track from its start, fading the old one out. opts: { loop (default true), restart, offset
  // (song seconds in: it starts there, and songTime counts from the song's own start) }.
  // Resolves when it is scheduled (this.cur.start: when the song's start would have played).
  async play(key, opts = {}) {
    const loop = opts.loop !== false;
    this.wanted = { key, opts };
    if (!this.ctx) return;
    if (this.cur && this.cur.key === key && !opts.restart) return;
    const offset = Math.max(0, opts.offset || 0);
    this.stop(0.35, true);
    const token = {};
    this.token = token;
    const buf = await this.buffer(key);
    if (this.token !== token) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = loop;
    src.playbackRate.value = this.rate;
    const gain = this.ctx.createGain();
    gain.gain.value = loop ? 0 : 1;
    if (loop) gain.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 0.25);
    src.connect(gain).connect(this.music);
    const start = this.ctx.currentTime + 0.05;
    src.start(start, offset % buf.duration);
    this.cur = { key, src, gain, start: start - offset / this.rate, dur: buf.duration, loop };
  },

  stop(fade = 0.4, keepWanted) {
    if (!keepWanted) this.wanted = null;
    this.token = null;
    if (!this.cur || !this.ctx) { this.cur = null; return; }
    const { src, gain } = this.cur;
    const t = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + fade);
    src.stop(t + fade + 0.05);
    this.cur = null;
  },

  // Seconds into the playing song as heard (song seconds: ?speed scales it), wrapping when it loops;
  // null while nothing plays.
  get songTime() {
    if (!this.cur || !this.ctx) return null;
    const t = (this.ctx.currentTime - this.cur.start - this.latency) * this.rate;
    if (t < 0) return t;
    return this.cur.loop ? t % this.cur.dur : t;
  },

  // The music muffled (a part not learned yet) or open, eased.
  muffle(on) {
    if (!this.ctx) return;
    const f = this.muffleF.frequency;
    const t = this.ctx.currentTime;
    f.cancelScheduledValues(t);
    f.setTargetAtTime(on ? IS_SONG_LEARN.muffleHz : IS_SONG_LEARN.openHz, t, IS_SONG_LEARN.rampSec / 3);
  },

  // A soft crowd murmur under the dark stage (filtered noise, looping) — on or off.
  murmur(on) {
    if (!this.ctx) return;
    if (on && !this.murmurNode) {
      const n = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < n; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 500;
      f.Q.value = 0.6;
      const g = this.ctx.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + 1);
      src.connect(f).connect(g).connect(this.sfx);
      src.start();
      this.murmurNode = { src, g };
    } else if (!on && this.murmurNode) {
      const { src, g } = this.murmurNode;
      const t = this.ctx.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + 0.6);
      src.stop(t + 0.7);
      this.murmurNode = null;
    }
  },

  // --- synthesized sounds
  tone(freq, dur, type = 'sine', vol = 0.3, at = 0, slide = 0) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfx);
    o.start(t);
    o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.2, freq = 1800) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.sfx);
    src.start();
  },
  sfxTap() { this.tone(880, 0.08, 'triangle', 0.18); },
  sfxBack() { this.tone(520, 0.1, 'triangle', 0.15, 0, 0.7); },
  sfxNice() { [659, 880, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.15, i * 0.06)); },
  sfxCheer() { this.noise(1.4, 0.26, 2400); this.noise(1.0, 0.14, 900); },
  sfxWhoosh() { this.noise(0.5, 0.18, 600); },
  // the wardrobe's (Tour Loop's)
  sfxCoin() { this.tone(1318, 0.09, 'square', 0.08); this.tone(1976, 0.22, 'square', 0.08, 0.08); },
  sfxNo() { this.tone(220, 0.18, 'sawtooth', 0.08, 0, 0.8); this.tone(180, 0.22, 'sawtooth', 0.08, 0.12, 0.8); },
  sfxWear() { this.tone(660, 0.1, 'sine', 0.2); this.tone(990, 0.16, 'sine', 0.16, 0.06); },
  sfxPerfect() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.16, i * 0.06)); },
  // The map's flight, dur seconds: wind rising as the plane climbs and falling as it lands, under a soft
  // engine hum.
  sfxFlight(dur) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx;
    const t = c.currentTime;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(250, t);
    f.frequency.exponentialRampToValueAtTime(1500, t + dur * 0.4);
    f.frequency.exponentialRampToValueAtTime(350, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.1, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfx);
    src.start(t);
    this.tone(95, dur, 'sine', 0.09, 0, 1.5);
  },
  sfxStar(i) { this.tone(880 * Math.pow(1.26, i), 0.3, 'triangle', 0.2); },
  sfxLevel() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.3, 'square', 0.07, i * 0.09)); },
  // The lights coming on: a deep thump and a bright swell.
  sfxLightsOn() { this.tone(70, 0.5, 'sine', 0.5, 0, 0.5); this.noise(0.25, 0.2, 300); this.tone(1200, 0.6, 'sine', 0.06, 0.05, 1.5); },
  // A swipe: a soft swish, its pitch rising with the combo (a pentatonic step per hit, wrapping).
  sfxSwipe(combo, quality) {
    const steps = [0, 2, 4, 7, 9, 12, 14, 16];
    const f = 660 * Math.pow(2, steps[combo % steps.length] / 12);
    this.noise(0.12, 0.08, 3000);
    this.tone(f, 0.16, 'triangle', quality === 'perfect' ? 0.13 : 0.09);
  },
  // On the beat (a PERFECT): a bell on sfxSwipe's own pentatonic step, an octave up, with its fifth.
  sfxOnBeat(combo) {
    const steps = [0, 2, 4, 7, 9, 12, 14, 16];
    const f = 1320 * Math.pow(2, steps[combo % steps.length] / 12);
    this.tone(f, 0.35, 'sine', 0.12);
    this.tone(f * 1.5, 0.28, 'sine', 0.06, 0.03);
  },
  // The sparkle layer (combo tier 2): a high glittering chime over each hit.
  sfxSparkle() { [2093, 2637, 3136].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.05, i * 0.035)); },
  // The fans chanting with a learned part: "hey! hey!" on two beats `spb` seconds apart.
  sfxChant(spb) {
    for (const k of [0, 1]) {
      setTimeout(() => { this.noise(0.22, 0.2, 1100); this.tone(240, 0.16, 'sawtooth', 0.05, 0, 0.85); }, (k * spb * 1000) / this.rate);
    }
  },
  // The crowd singing a lyric line (IS_SING_ALONG): an unpitched "ahh" a word (noise through two vowel
  // formants, so it never clashes with the song's key). words: [{ at, len }] in beats from now; spb in
  // the song's seconds (the playback rate is applied here).
  sfxCrowdSing(words, spb, vol = 0.13) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!this.crowdBuf) {
      const n = this.ctx.sampleRate * 2;
      this.crowdBuf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = this.crowdBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    const k = spb / this.rate;
    for (const w of words) {
      const t = this.ctx.currentTime + Math.max(0, w.at * k);
      const len = Math.max(0.12, w.len * k);
      const src = this.ctx.createBufferSource();
      src.buffer = this.crowdBuf;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.06);
      g.gain.setValueAtTime(vol, t + len * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.15);
      for (const [f, q, v] of [[750, 5, 1], [1150, 6, 0.7]]) {   // "ah": its first two formants
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = f;
        bp.Q.value = q;
        const fg = this.ctx.createGain();
        fg.gain.value = v;
        src.connect(bp).connect(fg).connect(g);
      }
      g.connect(this.sfx);
      src.start(t, Math.random());
      src.stop(t + len + 0.2);
    }
  },
  // A Melody Keys tile hit: its key's note, brighter on a PERFECT.
  sfxKey(freq, perfect) {
    this.tone(freq, 0.32, 'triangle', perfect ? 0.14 : 0.1);
    if (perfect) this.tone(freq * 2, 0.22, 'sine', 0.05, 0.02);
  },
  sfxMiss() { this.tone(300, 0.18, 'sine', 0.06, 0, 0.7); },
  sfxConfetti() { this.noise(0.35, 0.16, 1500); this.tone(90, 0.2, 'sine', 0.25, 0, 0.6); },
};
