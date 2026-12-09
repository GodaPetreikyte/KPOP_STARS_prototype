// audio.js — one AudioContext: the looping music (idol-balance's Unity placeholder songs, our own copy,
// BAL_MUSIC, decoded on first use) and short synthesized sounds. The song clock (TlAudio.songTime) is what
// beat-timed things read. The context starts on the first press anywhere (browsers block it before).
// Muting (the Hub's settings, TlSave.d.sound) zeroes the music or the sfx group gain; the song clock keeps
// running, so beat-timed play works the same muted. Move-sketch's lesson sounds go through these groups too.

const TL_MUSIC_GAIN = 0.55;
const TL_SFX_GAIN = 0.5;

const TlAudio = {
  ctx: null,
  music: null, sfx: null,
  buffers: new Map(),     // key -> Promise<AudioBuffer>
  cur: null,              // { key, src, gain, start }
  wanted: null,

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC({ latencyHint: 'balanced' });
      this.music = this.ctx.createGain();
      this.music.connect(this.ctx.destination);
      this.sfx = this.ctx.createGain();
      this.sfx.connect(this.ctx.destination);
      this.applySound();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.wanted && (!this.cur || this.cur.key !== this.wanted)) this.play(this.wanted);
  },

  // Sets the two group gains from the saved settings (call after TlSave.setSound).
  applySound() {
    if (!this.ctx) return;
    const s = TlSave.d.sound;
    this.music.gain.value = s.music ? TL_MUSIC_GAIN : 0;
    this.sfx.gain.value = s.sfx ? TL_SFX_GAIN : 0;
  },

  buffer(key) {
    if (!this.buffers.has(key)) {
      const b64 = BAL_MUSIC[key].split(',')[1];
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      this.buffers.set(key, new Promise((resolve, reject) => this.ctx.decodeAudioData(bytes.buffer, resolve, reject)));
    }
    return this.buffers.get(key);
  },

  // Loops a track from its start, fading the old one out. Replaying the playing track keeps it going
  // unless `restart`.
  async play(key, restart) {
    this.wanted = key;
    if (!this.ctx) return;
    if (this.cur && this.cur.key === key && !restart) return;
    this.stop(0.35);
    const token = {};
    this.token = token;
    const buf = await this.buffer(key);
    if (this.token !== token) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 0.25);
    src.connect(gain).connect(this.music);
    const start = this.ctx.currentTime + 0.05;
    src.start(start);
    this.cur = { key, src, gain, start, dur: buf.duration };
  },

  stop(fade = 0.4) {
    this.wanted = null;
    this.token = null;
    if (!this.cur) return;
    const { src, gain } = this.cur;
    const t = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + fade);
    src.stop(t + fade + 0.05);
    this.cur = null;
  },

  // Seconds into the playing song (wrapping with its loop), or null while nothing plays.
  get songTime() {
    if (!this.cur || !this.ctx) return null;
    const t = this.ctx.currentTime - this.cur.start;
    return t < 0 ? 0 : t % this.cur.dur;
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
  sfxCoin() { this.tone(1318, 0.09, 'square', 0.08); this.tone(1976, 0.22, 'square', 0.08, 0.08); },
  sfxNo() { this.tone(220, 0.18, 'sawtooth', 0.08, 0, 0.8); this.tone(180, 0.22, 'sawtooth', 0.08, 0.12, 0.8); },
  sfxWear() { this.tone(660, 0.1, 'sine', 0.2); this.tone(990, 0.16, 'sine', 0.16, 0.06); },
  sfxPerfect() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.16, i * 0.06)); },
  sfxNice() { [659, 880, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.15, i * 0.06)); },
  sfxMiss() { this.tone(330, 0.25, 'triangle', 0.15, 0, 0.6); },
  sfxStroke() { this.tone(1200, 0.05, 'sine', 0.05); },
  sfxCheer() { this.noise(1.1, 0.22, 2400); this.noise(0.8, 0.12, 900); },
  sfxPop() { this.tone(520, 0.12, 'sine', 0.25, 0, 2.2); },
  sfxWhoosh() { this.noise(0.5, 0.18, 600); },
  sfxStar(i) { this.tone(880 * Math.pow(1.26, i), 0.3, 'triangle', 0.2); },
  sfxLevel() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.3, 'square', 0.07, i * 0.09)); },
};
