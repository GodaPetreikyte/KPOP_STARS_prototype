// showui.js — the live show's player controls and meters. Copied from idol-debut/showui.js (its
// "Porting the show"; again with its harder hype and wish hint, 2026-12-02), prefixes renamed to Tl; the scene using it is show.js:
//   - two rails of the same buttons, mirrored: formations on the left (live-show's six, with their dot
//     diagrams), effects on the right; a tap presses with a pop, a short cooldown sweeps a dark fill
//     away round the button; a locked one (cfg.locked) shows a padlock and shakes;
//   - crowd wishes: now and then "FANS WANT" a formation or an effect (its icon, a ring running down),
//     its button pulsing; doing it in time grants the wish;
//   - hype (0..1) with its bar, three sockets that light at their levels and dim again when the hype
//     falls back under them, a gift's goal in one socket, the fans count and the show's time bar.
// The scene owns everything on stage. It calls TlShowUI.init(cfg) once, start(opts) per show,
// update(dt, progress) every frame and stop() on leaving; it reacts to cfg.onForm / onFx / onWish.
//
// cfg: {
//   forms: [{ id, name, spots: [[u, v] x3] }], fx: [{ id, name, img? | thumb? }],
//   els: { forms, fx, wish, hint, hype, fill, fans, clock },    // the rails, the wish (and its hint hand) and HUD elements
//   cooldown: s, wish: { first, every: [a, b], sec, endBefore }, // endBefore: no new wish this close to the end (0..1)
//   hype: { stars: [..3 levels], giftAt, gains: { form, fx, wish }, pressCap, repeat, drift, cool: { after, rate }, fans: [lo, hi] },
//     plain presses (and drags) only fill the bar up to pressCap; each press of the same button gives
//     less (gain / (1 + repeat * times pressed before)); only granted wishes go past the cap
//   locked(key) -> bool, onForm(id), onFx(id), onWish(key), onLocked(key), sound: { press(), star(), grant() },
// }   keys are 'form:<id>' and 'fx:<id>'.

// A formation's little diagram (live-show's formIcon): an oval floor and a dot per idol in her colour;
// order (tlShowFormOrder) says which colour stands on which spot.
function tlShowFormIcon(form, cols) {
  const order = tlShowFormOrder(form);
  return `<i class="formIcon">${form.spots.map(([u, v], i) => `<b class="formDot" style="left:${50 + u * 40}%;top:${52 + v * 30}%;background:${cols[order.indexOf(i)]};scale:${(0.8 + 0.25 * (v + 1) / 2).toFixed(2)}"></b>`).join('')}</i>`;
}

// Which spot each idol takes: [leader, member 1, member 2] -> spot index. The leader takes the middle
// one (the point of the V, the front of the arrow; the front one if tied), the members the others left
// to right.
function tlShowFormOrder(form) {
  const idx = form.spots.map((_, i) => i);
  const lead = [...idx].sort((a, b) => (Math.abs(form.spots[a][0]) - Math.abs(form.spots[b][0])) || (form.spots[b][1] - form.spots[a][1]))[0];
  return [lead, ...idx.filter((i) => i !== lead).sort((a, b) => form.spots[a][0] - form.spots[b][0])];
}

// Sets a style property (or a custom one) only when its value changes: a write every frame repaints.
function tlShowSetStyle(el, prop, v) {
  if (el.style.getPropertyValue(prop) !== v) el.style.setProperty(prop, v);
}

const TlShowUI = {
  cfg: null,
  on: false,
  t: 0,
  hype: 0,
  peak: 0,
  fans: 0,
  idle: 0,           // s since the last action (the hype cools after cfg.hype.cool.after)
  uses: {},          // presses per button this show (diminishing returns)
  form: '',
  cd: {},
  wish: null,
  wishAt: 0,
  lit: -1,

  init(cfg) {
    this.cfg = cfg;
    const { els } = cfg;
    const btn = (rail, key, inner) => `<button class="showBtn" data-key="${key}"><i class="cd"></i>${inner}<i class="lockIco"></i></button>`;
    els.forms.innerHTML = cfg.forms.map((f) => btn('forms', `form:${f.id}`, `<i class="formIcon"></i><span>${f.name}</span>`)).join('');
    els.fx.innerHTML = cfg.fx.map((f) => btn('fx', `fx:${f.id}`, `${tlShowFxIcon(f)}<span>${f.name}</span>`)).join('');
    for (const b of [...els.forms.children, ...els.fx.children]) {
      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.press(b.dataset.key);
      });
    }
    els.hype.insertAdjacentHTML('beforeend', cfg.hype.stars.map((v) => `<i class="hypeStar${v === cfg.hype.giftAt ? ' gift' : ''}" style="left:${Math.min(v * 100, 93).toFixed(1)}%"></i>`).join(''));
  },

  // A new show. cols: the idols' colours for the formation diagrams; form: the starting formation.
  start({ cols, form }) {
    const { els, forms } = this.cfg;
    this.on = true;
    this.t = 0;
    this.hype = 0;
    this.peak = 0;
    this.fans = 0;
    this.idle = 0;
    this.uses = {};
    this.cd = {};
    this.lit = -1;
    this.form = form;
    this.wish = null;
    this.wishAt = this.cfg.wish.first;
    els.wish.classList.remove('show');
    for (const b of els.forms.children) b.querySelector('.formIcon').outerHTML = tlShowFormIcon(tlFind(forms, b.dataset.key.slice(5)), cols);
    for (const b of [...els.forms.children, ...els.fx.children]) {
      b.classList.remove('cooling', 'wanted', 'done');
      b.classList.toggle('locked', !!this.cfg.locked?.(b.dataset.key));
    }
    this.mark();
    this.hud(0);
  },

  // The show is over (finale) or left: no presses, no wishes; stop() also hides the wish at once.
  finish() {
    this.on = false;
    if (this.wish) this.endWish();
    for (const b of [...this.cfg.els.forms.children, ...this.cfg.els.fx.children]) b.classList.add('done');
  },
  stop() {
    this.finish();
    this.cd = {};
    for (const b of [...this.cfg.els.forms.children, ...this.cfg.els.fx.children]) b.classList.remove('cooling', 'wanted');
  },

  // The scene moved someone off the formation (a drag): no named formation selected.
  setForm(id) {
    this.form = id;
    this.mark();
  },

  addHype(v) {
    this.hype = Math.max(0, Math.min(1, this.hype + v));
    this.peak = Math.max(this.peak, this.hype);
  },

  // Anything the player did that counts (a press, a drag): the cooling clock restarts; a plain action's
  // hype stops at cfg.hype.pressCap (wish: true goes past it).
  action(gain, wish = false) {
    this.idle = 0;
    const cap = wish ? 1 : this.cfg.hype.pressCap;
    if (this.hype < cap) this.addHype(Math.min(gain, cap - this.hype));
  },

  get earned() { return this.peak >= this.cfg.hype.giftAt - 1e-6; },

  press(key) {
    const cfg = this.cfg;
    const b = this.button(key);
    if (!this.on || !b) return;
    if (cfg.locked?.(key)) {
      tlReplay(b, 'shake');
      cfg.onLocked?.(key);
      return;
    }
    if (this.cd[key] > 0) return;
    this.cd[key] = cfg.cooldown;
    cfg.sound?.press?.();
    tlReplay(b, 'pressed');
    const [kind, id] = key.split(':');
    const n = this.uses[key] || 0;
    this.uses[key] = n + 1;
    this.action(cfg.hype.gains[kind] / (1 + cfg.hype.repeat * n));
    if (kind === 'form') { this.form = id; cfg.onForm(id); } else cfg.onFx(id);
    if (this.wish?.key === key) {
      this.action(cfg.hype.gains.wish, true);
      cfg.sound?.grant?.();
      cfg.onWish?.(key, cfg.els.wish.getBoundingClientRect());
      this.endWish();
    }
    this.mark();
  },

  button(key) {
    const rail = key.startsWith('form:') ? this.cfg.els.forms : this.cfg.els.fx;
    return rail.querySelector(`[data-key="${key}"]`);
  },

  newWish() {
    const cfg = this.cfg;
    const open = (k) => !cfg.locked?.(k);
    const forms = cfg.forms.filter((f) => f.id !== this.form && open(`form:${f.id}`)).map((f) => ({ key: `form:${f.id}`, name: f.name, html: this.button(`form:${f.id}`).querySelector('.formIcon').outerHTML }));
    const fx = cfg.fx.filter((f) => open(`fx:${f.id}`)).map((f) => ({ key: `fx:${f.id}`, name: f.name, html: tlShowFxIcon(f) }));
    const pool = Math.random() < 0.5 && forms.length ? forms : fx.length ? fx : forms;
    if (!pool.length) return;
    const w = tlPick(pool);
    this.wish = { ...w, t: cfg.wish.sec };
    cfg.els.wish.querySelector('.wIco').innerHTML = w.html;
    cfg.els.wish.querySelector('.wName').textContent = w.name;
    // the bubble points toward the rail with the button, and a hand presses on that button
    cfg.els.wish.classList.toggle('toLeft', w.key.startsWith('form:'));
    cfg.els.wish.classList.toggle('toRight', w.key.startsWith('fx:'));
    cfg.els.hint?.classList.toggle('flip', w.key.startsWith('fx:'));   // the right rail's hand points from the left
    tlReplay(cfg.els.wish, 'show');
    this.placeHint();
    this.mark();
  },

  // The hint hand on the wished-for button (its fingertip on the button's middle); placed when a wish
  // starts and again only if the screen changed size.
  placeHint() {
    const h = this.cfg.els.hint;
    if (!h || !this.wish) return;
    const b = this.button(this.wish.key).getBoundingClientRect();
    const p = h.offsetParent.getBoundingClientRect();
    h.style.left = `${b.left + b.width * 0.55 - p.left}px`;
    h.style.top = `${b.top + b.height * 0.5 - p.top}px`;
    h.dataset.at = `${innerWidth}x${innerHeight}`;
    tlReplay(h, 'show');
  },

  endWish() {
    const { every } = this.cfg.wish;
    this.wish = null;
    this.wishAt = this.t + every[0] + Math.random() * (every[1] - every[0]);
    this.cfg.els.wish.classList.remove('show');
    this.cfg.els.hint?.classList.remove('show');
    this.mark();
  },

  mark() {
    for (const b of this.cfg.els.forms.children) b.classList.toggle('selected', b.dataset.key === `form:${this.form}`);
    for (const b of [...this.cfg.els.forms.children, ...this.cfg.els.fx.children]) b.classList.toggle('wanted', this.wish?.key === b.dataset.key);
  },

  // progress: the show's share done (0..1), for the time bar and the last wish.
  update(dt, progress) {
    const { cfg } = this;
    for (const [key, v] of Object.entries(this.cd)) {
      const left = Math.max(0, v - dt);
      this.cd[key] = left;
      const b = this.button(key);
      tlShowSetStyle(b, '--cd', (Math.ceil((left / cfg.cooldown) * 24) / 24).toFixed(3));   // 24 steps: few repaints
      b.classList.toggle('cooling', left > 0);
      if (!left) delete this.cd[key];
    }
    if (this.on) {
      this.t += dt;
      this.idle += dt;
      const H = cfg.hype;
      // dancing keeps a little coming; doing nothing for a while lets it cool off
      if (this.idle > H.cool.after) this.addHype(-H.cool.rate * dt);
      else if (this.hype < H.pressCap) this.addHype(H.drift * dt);
      this.fans += dt * (H.fans[0] + (H.fans[1] - H.fans[0]) * this.hype);
      if (this.wish) {
        if (cfg.els.hint && cfg.els.hint.dataset.at !== `${innerWidth}x${innerHeight}`) this.placeHint();
        this.wish.t -= dt;
        tlShowSetStyle(cfg.els.wish, '--w', Math.max(0, this.wish.t / cfg.wish.sec).toFixed(2));
        if (this.wish.t <= 0) this.endWish();
      } else if (this.t >= this.wishAt && progress < cfg.wish.endBefore) {
        this.newWish();
      }
    }
    this.hud(progress);
  },

  // The meters; each value written only when it changes. A socket is lit while the hype is at its
  // level (it dims again when the hype falls back); the gift's socket stays lit once earned.
  hud(progress) {
    const { els, hype: H } = this.cfg;
    tlShowSetStyle(els.fill, 'transform', `translateX(${((this.hype - 1) * 100).toFixed(1)}%)`);
    const lit = H.stars.filter((v) => this.hype >= v - 1e-6).length;
    if (lit !== this.lit) {
      if (lit > this.lit && this.lit >= 0) this.cfg.sound?.star?.();
      this.lit = lit;
      [...els.hype.querySelectorAll('.hypeStar')].forEach((s, i) => s.classList.toggle('on', i < lit || (s.classList.contains('gift') && this.earned)));
    }
    if (this.earned) els.hype.querySelector('.hypeStar.gift')?.classList.add('on');
    const fans = Math.floor(this.fans).toLocaleString('en-US');
    if (els.fans.textContent !== fans) els.fans.textContent = fans;
    tlShowSetStyle(els.clock, 'transform', `scaleX(${Math.min(1, progress).toFixed(3)})`);
  },
};

// An effect's button picture: an image, or one of the CSS thumbs (live-show's).
function tlShowFxIcon(f) {
  return f.img ? `<img src="${f.img}" alt="">` : `<i class="fxThumb" data-thumb="${f.thumb}"></i>`;
}
