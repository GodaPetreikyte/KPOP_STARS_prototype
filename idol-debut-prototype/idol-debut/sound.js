// sound.js — music and UI sounds on move-sketch's audio context (MsAudio, which the audition's song
// clock needs): one AudioContext for the page. Menus loop the `main` placeholder track, the debut
// `kpopDanceIdol`; the audition stops them and MsAudio plays the same song on its beat grid.
// Everything starts from the first press (no sound can start before one).

const IDB_MUSIC_GAIN = 0.55;
const IDB_MUSIC_FADE = 0.6;   // s

const IdbSound = {
  buffers: {},          // key -> Promise<AudioBuffer>
  cur: null,            // { key, src, gain }
  want: null,           // the track asked for before sound was unlocked

  get ctx() { return MsAudio.ctx; },

  // From a press: makes the context (and decodes the audition's song), then plays any track asked for.
  unlock() {
    const first = !MsAudio.ctx;
    Promise.resolve(MsAudio.unlock()).then(() => {
      if (first && this.want) this.music(this.want);
    });
  },

  decode(key) {
    if (!this.buffers[key]) {
      const uri = BAL_MUSIC[key];
      const bin = atob(uri.slice(uri.indexOf(',') + 1));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      this.buffers[key] = new Promise((resolve) => this.ctx.decodeAudioData(bytes.buffer, resolve, (err) => {
        console.error('[idol-debut] decode failed', key, err);
        resolve(null);
      }));
    }
    return this.buffers[key];
  },

  // Loops a track (fading out the one before); null stops the music.
  music(key) {
    this.want = key;
    if (!this.ctx) return;
    if (this.cur && this.cur.key === key) return;
    if (this.cur) {
      // a track still decoding has no nodes yet: dropping it is enough (its decode checks cur)
      const { src, gain } = this.cur;
      if (gain) {
        const t = this.ctx.currentTime;
        gain.gain.setTargetAtTime(0, t, IDB_MUSIC_FADE / 4);
        src.stop(t + IDB_MUSIC_FADE * 2);
      }
      this.cur = null;
    }
    if (!key) return;
    const entry = { key, src: null, gain: null };
    this.cur = entry;
    this.decode(key).then((buf) => {
      if (!buf || this.cur !== entry) return;
      const c = this.ctx;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0, c.currentTime);
      gain.gain.setTargetAtTime(IDB_MUSIC_GAIN, c.currentTime, IDB_MUSIC_FADE / 4);
      gain.connect(MsAudio.master);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start();
      entry.src = src;
      entry.gain = gain;
      entry.startAt = c.currentTime;
    });
  },

  // Seconds into the track now playing (looping), for effects on its beat; before it starts, page time.
  songTime() {
    const e = this.cur;
    if (!e || !e.src) return performance.now() / 1000;
    return (this.ctx.currentTime - e.startAt) % e.src.buffer.duration;
  },

  tap() { MsAudio.chime([79], 0, 0.08); },
  pick() { MsAudio.chime([76, 83], 0.05, 0.1); },
  dice() { MsAudio.chime([72, 79, 76, 84], 0.04, 0.08); },
  next() { MsAudio.chime([72, 76, 79], 0.06, 0.11); },
  pass() { MsAudio.chime([72, 76, 79, 84, 88, 91, 96], 0.07, 0.13); },
  fail() { MsAudio.miss(); },

  // A crowd's cheer: band-passed noise swelling and fading, with a few claps on top.
  cheer(len = 1.6) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const clap = Math.random() < 0.0009 ? 6 : 1;
      d[i] = (Math.random() * 2 - 1) * clap;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1600;
    bp.Q.value = 0.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(bp).connect(g).connect(MsAudio.master);
    src.start(t);
    const live = { src, g };
    this.cheers.add(live);
    src.onended = () => this.cheers.delete(live);
  },
  cheers: new Set(),

  // Stops every cheer still sounding (a quick fade): leaving a screen leaves its crowd behind.
  hush() {
    const c = this.ctx;
    if (!c) return;
    for (const { src, g } of this.cheers) {
      g.gain.cancelScheduledValues(c.currentTime);
      g.gain.setTargetAtTime(0, c.currentTime, 0.04);
      src.stop(c.currentTime + 0.2);
    }
    this.cheers.clear();
  },
};
