// shared/audio.js — Music (one <audio> element; file:// can play media files but cannot fetch them for
// Web Audio decoding) and Sfx (small synth voices through Web Audio, no files).
// Nothing sounds until the first tap: browsers block audio before a user gesture.

const Music = {
  el: null,
  wanted: null,        // { src, loop, startAt }
  unlocked: false,
  lastTime: 0,         // audio.currentTime at lastStamp
  lastStamp: 0,        // performance.now() when currentTime last changed
  onEnded: null,       // hook: called when a non-looping track ends

  ensure() {
    if (Music.el) return Music.el;
    Music.el = new Audio();
    Music.el.preload = 'auto';
    Music.el.addEventListener('ended', () => { if (Music.onEnded) Music.onEnded(); });
    return Music.el;
  },
  // Start (or queue until the first tap) a track. Same src keeps playing.
  play(src, opts) {
    const o = { loop: true, startAt: 0, ...(opts || {}) };
    Music.wanted = { src, ...o };
    if (!Music.unlocked) return;   // the source is only attached once a tap allows playback
    const el = Music.ensure();
    el.loop = o.loop;
    el.volume = Save.data ? Save.data.settings.music : 0.8;
    const full = new URL(src, location.href).href;
    if (el.src !== full) { el.src = src; el.currentTime = o.startAt; }
    el.play().catch(() => {});
  },
  stop() { if (Music.el) Music.el.pause(); Music.wanted = null; },
  fadeOut(ms) {
    const el = Music.el; if (!el) return;
    const v0 = el.volume, t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      el.volume = v0 * (1 - k);
      if (k < 1) requestAnimationFrame(step); else el.pause();
    };
    step();
  },
  setVolume(v) { if (Music.el) Music.el.volume = v; },
  // Smoothed song time in seconds: currentTime only updates every few frames.
  time() {
    const el = Music.el;
    if (!el || el.paused) return el ? el.currentTime : 0;
    const now = performance.now();
    if (el.currentTime !== Music.lastTime) { Music.lastTime = el.currentTime; Music.lastStamp = now; }
    return Music.lastTime + Math.min(0.25, (now - Music.lastStamp) / 1000);
  },
  unlock() {
    if (Music.unlocked) return;
    Music.unlocked = true;
    if (Music.wanted) Music.play(Music.wanted.src, Music.wanted);
  },
};

const Sfx = {
  ctx: null,
  master: null,

  ensure() {
    if (Sfx.ctx) return Sfx.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    Sfx.ctx = new AC();
    Sfx.master = Sfx.ctx.createGain();
    Sfx.master.gain.value = Save.data ? Save.data.settings.sound : 1;
    Sfx.master.connect(Sfx.ctx.destination);
    return Sfx.ctx;
  },
  unlock() { const c = Sfx.ensure(); if (c && c.state === 'suspended') c.resume(); },
  setVolume(v) { if (Sfx.master) Sfx.master.gain.value = v; },

  // One enveloped oscillator. freq in Hz, dur in s, vol 0..1.
  tone(freq, dur, opts) {
    const c = Sfx.ensure(); if (!c || c.state !== 'running') return;
    const o = { type: 'sine', vol: 0.25, slide: 0, delay: 0, ...(opts || {}) };
    const t = c.currentTime + o.delay;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type;
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * o.slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(Sfx.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  },
  noise(dur, opts) {
    const c = Sfx.ensure(); if (!c || c.state !== 'running') return;
    const o = { vol: 0.3, freq: 3000, q: 1, delay: 0, type: 'bandpass', ...(opts || {}) };
    const t = c.currentTime + o.delay;
    const len = Math.ceil(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = o.type; f.frequency.value = o.freq; f.Q.value = o.q;
    const g = c.createGain(); g.gain.value = o.vol;
    src.connect(f); f.connect(g); g.connect(Sfx.master);
    src.start(t);
  },

  // ---- named sounds ----
  tap()     { Sfx.tone(660, 0.08, { type: 'triangle', vol: 0.18 }); },
  pop()     { Sfx.tone(520, 0.12, { type: 'sine', vol: 0.3, slide: 2.2 }); },
  great()   { Sfx.tone(880, 0.1, { type: 'triangle', vol: 0.25 }); Sfx.tone(1320, 0.14, { type: 'triangle', vol: 0.2, delay: 0.05 }); },
  good()    { Sfx.tone(740, 0.12, { type: 'triangle', vol: 0.22 }); },
  soft()    { Sfx.tone(300, 0.12, { type: 'sine', vol: 0.12, slide: 0.8 }); },
  sparkle() { [1568, 2093, 2637, 3136].forEach((f, i) => Sfx.tone(f, 0.18, { type: 'sine', vol: 0.12, delay: i * 0.05 })); },
  coin()    { Sfx.tone(988, 0.08, { type: 'square', vol: 0.1 }); Sfx.tone(1319, 0.2, { type: 'square', vol: 0.1, delay: 0.07 }); },
  whoosh()  { Sfx.noise(0.4, { freq: 1200, q: 0.7, vol: 0.25 }); },
  wiggle()  { Sfx.tone(220, 0.08, { type: 'triangle', vol: 0.15 }); Sfx.tone(200, 0.08, { type: 'triangle', vol: 0.15, delay: 0.09 }); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => Sfx.tone(f, 0.35, { type: 'triangle', vol: 0.22, delay: i * 0.12 })); },
  power()   { Sfx.tone(220, 0.6, { type: 'sawtooth', vol: 0.12, slide: 4 }); Sfx.sparkle(); },
  // Drum kit for the beat maker (index 0..3).
  drum(i) {
    if (i === 0) { Sfx.tone(150, 0.35, { type: 'sine', vol: 0.7, slide: 0.3 }); }
    else if (i === 1) { Sfx.noise(0.18, { freq: 1800, q: 0.8, vol: 0.5 }); Sfx.tone(220, 0.1, { type: 'triangle', vol: 0.2 }); }
    else if (i === 2) { Sfx.noise(0.06, { freq: 8000, q: 1.2, vol: 0.35, type: 'highpass' }); }
    else { Sfx.noise(0.12, { freq: 1200, q: 2, vol: 0.4 }); Sfx.noise(0.12, { freq: 1300, q: 2, vol: 0.3, delay: 0.015 }); }
  },
  note(semitone) { Sfx.tone(523.25 * Math.pow(2, semitone / 12), 0.25, { type: 'triangle', vol: 0.18 }); },

  // A held "singing" voice for the Sing Along game: start(freq), glide(freq) while held, stop() on release.
  // One triangle oscillator with a little vibrato and a soft attack/release.
  voice: {
    osc: null, gain: null, lfo: null,
    start(freq) {
      const c = Sfx.ensure(); if (!c || c.state !== 'running') return;
      const v = Sfx.voice;
      if (v.osc) { v.glide(freq); return; }
      const t = c.currentTime;
      v.osc = c.createOscillator(); v.osc.type = 'triangle'; v.osc.frequency.setValueAtTime(freq, t);
      v.lfo = c.createOscillator(); v.lfo.frequency.value = 5.5;
      const depth = c.createGain(); depth.gain.value = 6;       // vibrato depth in Hz
      v.lfo.connect(depth); depth.connect(v.osc.frequency);
      v.gain = c.createGain(); v.gain.gain.setValueAtTime(0.0001, t); v.gain.gain.exponentialRampToValueAtTime(0.2, t + 0.06);
      v.osc.connect(v.gain); v.gain.connect(Sfx.master);
      v.osc.start(t); v.lfo.start(t);
    },
    glide(freq) {
      const v = Sfx.voice; if (!v.osc) return;
      v.osc.frequency.setTargetAtTime(freq, Sfx.ctx.currentTime, 0.03);
    },
    stop() {
      const v = Sfx.voice; if (!v.osc) return;
      const t = Sfx.ctx.currentTime;
      v.gain.gain.cancelScheduledValues(t); v.gain.gain.setValueAtTime(v.gain.gain.value, t); v.gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      v.osc.stop(t + 0.15); v.lfo.stop(t + 0.15);
      v.osc = null; v.lfo = null; v.gain = null;
    },
  },
};

// The first tap anywhere unlocks both.
window.addEventListener('pointerdown', () => { Music.unlock(); Sfx.unlock(); }, { capture: true });
