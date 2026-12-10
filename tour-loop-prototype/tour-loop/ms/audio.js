// audio.js — Web Audio: the song looping on its beat grid (BAL_MUSIC[MS_SONG.key], the page's own
// assets/music-bundle.js), the song clock, and short synthesized sounds: a rising chime per
// dot reached, sparkles, a fanfare when a part is learned.
// Graph: track -> music gain -> master -> compressor -> out; effects -> master.

const MsAudio = {
  ctx: null,
  master: null,
  music: null,
  buffer: null,
  ready: null,
  src: null,
  startAt: 0,         // ctx time beat 0 plays at
  latency: 0,
  // ?speed=N (tests only): the song clock and the track run N times faster (the track's pitch with
  // it), so a full autoplay check takes a fraction of the lesson's 2.5 minutes. Everything waits on
  // song beats, so the whole lesson speeds up with it.
  speed: 1,

  // From the first touch (no sound can start before one). Returns a promise for the decoded track.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state !== 'running') this.ctx.resume();
      return this.ready;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC({ latencyHint: 'balanced' });
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    comp.connect(this.ctx.destination);
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(comp);
    this.music = this.ctx.createGain();
    this.music.gain.value = MS_MUSIC_GAIN;
    this.music.connect(this.master);
    this.latency = (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0);
    const uri = BAL_MUSIC[MS_SONG.key];
    const bin = atob(uri.slice(uri.indexOf(',') + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    this.ready = new Promise((resolve) => this.ctx.decodeAudioData(bytes.buffer, (buf) => {
      this.buffer = buf;
      console.log(`[move-sketch] ${MS_SONG.key} decoded: ${buf.duration.toFixed(3)} s`);
      resolve();
    }, (err) => {
      console.error('[move-sketch] decode failed', err);
      resolve();
    }));
    return this.ready;
  },

  // Starts the loop now; without a decoded track (or sound) the clock still runs on ctx time.
  start() {
    this.stop();
    const now = this.ctx ? this.ctx.currentTime : 0;
    this.startAt = now + 0.05;
    if (!this.ctx || !this.buffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = Math.min(this.buffer.duration, (MS_SONG.beats * 60) / MS_SONG.bpm);
    src.playbackRate.value = this.speed;
    src.connect(this.music);
    src.start(this.startAt);
    this.src = src;
  },

  stop() {
    if (!this.src) return;
    try { this.src.stop(); } catch (e) { /* already stopped */ }
    this.src = null;
  },

  // Seconds since beat 0 as heard; before the first touch a clock of its own, so the pad still pulses.
  time() {
    if (!this.ctx) return (performance.now() / 1000) * this.speed;
    return (this.ctx.currentTime - this.startAt - this.latency) * this.speed;
  },

  beat() { return (this.time() * MS_SONG.bpm) / 60; },

  // A soft bell per midi note, `gap` s apart.
  chime(midis, gap = 0.07, vol = 0.16) {
    if (!this.ctx) return;
    const c = this.ctx;
    midis.forEach((m, i) => {
      const t = c.currentTime + i * gap;
      const f = 440 * 2 ** ((m - 69) / 12);
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.5);
      g.connect(this.master);
      for (const [mul, v] of [[1, 1], [2.01, 0.35]]) {
        const o = c.createOscillator();
        o.type = 'sine';
        o.frequency.value = f * mul;
        const og = c.createGain();
        og.gain.value = v;
        o.connect(og).connect(g);
        o.start(t);
        o.stop(t + 0.55);
      }
    });
  },

  // A dot reached by the finger: a bright note up the pentatonic scale per dot.
  dot(k) {
    const scale = [72, 74, 76, 79, 81, 84, 86];
    const m = scale[Math.min(scale.length - 1, k)];
    this.chime([m, m + 12], 0.04, 0.14);
  },

  // The coach's demo dots: quieter, no sparkle.
  demoDot(k) {
    const scale = [72, 74, 76, 79, 81, 84, 86];
    this.chime([scale[Math.min(scale.length - 1, k)]], 0, 0.07);
  },

  learned() { this.chime([72, 76, 79, 84], 0.07, 0.13); },
  fullMove() { this.chime([72, 76, 79, 84, 88, 91], 0.06, 0.13); },
  results(stars) { this.chime(stars >= 2 ? [72, 76, 79, 84, 88] : [72, 76, 79], 0.11, 0.15); },

  // Too short: a soft falling "bwoop", low-passed so it tells without scolding.
  miss() {
    if (!this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.25);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1200;
    const g = c.createGain();
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(lp).connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.32);
  },
};
