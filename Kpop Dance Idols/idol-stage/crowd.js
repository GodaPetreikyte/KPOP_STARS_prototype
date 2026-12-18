// crowd.js — the audience in front of the stage: two rows of listeners, seen from behind, along the
// bottom of the screen (you are in the crowd). They start passive: dark, still, arms down. Each win
// turns the next one into a fan: she lights up in a colour, a heart pops over her, and from then on she
// bounces on the beat waving a light stick. The front row is won first, from the middle out (as the
// Initial idea's Crowd). The idea of the count: `won` of `n` silhouettes stand for fans / listeners.

const IS_CROWD = { back: 14, front: 11 };
const IS_FAN_COLORS = ['#ff6fb5', '#9b6bff', '#3fc6f0', '#ffd23f', '#7ff3dd', '#ff8fa8'];

const IsCrowd = {
  el: null, fans: [], order: [], won: 0, posters: [],

  // look: the fan club's (IsFandom.concertLook): its light stick for every fan, its T-shirt on every won
  // fan, its posters held up; none in the audition.
  build(look = null) {
    this.el = $('crowd');
    this.el.replaceChildren();
    this.fans = [];
    this.posters = [];
    const stick = look?.stick;
    const tee = look?.tee ? isTeeSvg(look.tee, 'teeBack') : '';
    const rows = [['back', IS_CROWD.back], ['front', IS_CROWD.front]];
    for (const [row, n] of rows) {
      for (let i = 0; i < n; i++) {
        const f = document.createElement('div');
        f.className = `fan ${row}`;
        const x = (i + 0.5 + (row === 'back' ? 0 : 0.0)) / n;
        const jitter = ((i * 37) % 11) / 11 - 0.5;
        f.style.left = `${(x * 100 + jitter * 2).toFixed(2)}%`;
        f.style.setProperty('--s', (0.9 + ((i * 53) % 7) / 30).toFixed(2));
        // the official light stick: one glow for the whole crowd (an ocean of one colour)
        f.style.setProperty('--c', stick ? isFanColor(stick.color).c : IS_FAN_COLORS[(i * 5 + (row === 'back' ? 2 : 0)) % IS_FAN_COLORS.length]);
        f.style.setProperty('--d', `${(((i * 29) % 10) / 10).toFixed(1)}`);
        f.innerHTML = `${stick ? isStickSvg(stick.shape, stick.color, 'stick') : '<i class="stick"></i>'}<i class="head"></i><i class="body"></i>${tee}`;
        this.el.appendChild(f);
        this.fans.push({ el: f, row, x });
      }
    }
    // the win order: front row middle-out, then the back row middle-out
    const mid = (row) => this.fans.filter((f) => f.row === row).sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5));
    this.order = [...mid('front'), ...mid('back')];
    this.won = 0;
    // the fan club's posters: held up behind the back row once enough of the crowd is won (in turn when
    // there are fewer posters than spots)
    if (look?.posters) {
      for (const [k, x] of IS_FANDOM.posterSpots.entries()) {
        const b = document.createElement('div');
        b.className = 'crowdPoster';
        b.style.left = `${x * 100}%`;
        b.style.setProperty('--d', `${k * 0.37}`);
        b.innerHTML = `<i class="pole l"></i><i class="pole r"></i>${isPosterHtml(look.posters[k % look.posters.length], 'held')}`;
        this.el.append(b);
        this.posters.push(b);
      }
    }
  },

  // The beat for the fans' bounce (seconds per beat).
  setBeat(spb) { this.el.style.setProperty('--spb', `${spb.toFixed(3)}s`); },

  // Wins fans until `share` (0..1) of the crowd is won.
  update(share) {
    const want = Math.min(this.order.length, Math.floor(share * this.order.length + 1e-6));
    while (this.won < want) this.winNext();
    if (share >= IS_FANDOM.posterAt) for (const b of this.posters) b.classList.add('up');
  },
  winNext() {
    const f = this.order[this.won++];
    if (!f) return;
    f.el.classList.add('won');
    const h = document.createElement('i');
    h.className = 'fanHeart';
    f.el.appendChild(h);
    setTimeout(() => h.remove(), 1200);
  },
  // The finale: everyone goes wild.
  all() {
    while (this.won < this.order.length) this.winNext();
    for (const b of this.posters) b.classList.add('up');
  },
  // Lit by the stage (0 dark .. 1 lit).
  light(k) { this.el.style.setProperty('--lit', k.toFixed(2)); },
};
