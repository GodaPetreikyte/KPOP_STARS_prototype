// pads.js — IsPad: the vocal and rap positions' minigames (design/ideas/pick-your-position.md), shared by
// their Training rooms (keys.js) and the concert (sections.js), so what is trained is what is played:
//   vocal  Melody Keys tiles (keys.js's tiles, keys and look): one a word, falling onto three keys; tap the
//          key as the tile lands. Hold notes: each line's last word is held to the line's end
//          (IS_HOLD.endBeat). Slides: every other hold ends on the next key, and the finger slides there.
//   rap    Beat Rings, the team's initial-idea mechanic (Initial idea/stage/engine.js): a ring sits on the
//          stage, a comet flies in to it and a ring closes on it; tap the ring as the comet lands. Rings on
//          the line's beats (one left out), on a flowing seeded path. Doubles: some rings come twice, half
//          a beat apart. Chains: once a line, three rings half a beat apart in a row.
// The kit (ranks.js IsRank.kit: the position's taught inputs) decides which of these a song's notes have.
// A run with a new input (intro: its ids, ranks.js IS_NEW_INPUT) has one in its first line: a double on its
// first ring, a chain, the first hold a slide.
//
// A note: { kind 'tile'|'ring', beat, line (IS_LYRICS index), state 'wait'|'held'|'hit'|'miss', q
//   ('perfect'|'good'), tiles: lane, words, len (a hold's beats), to (a slide's end lane), at (the lane the
//   finger is on while held); rings: fx, fy (0..1 of IS_RINGS.box), from { a, bend } (the comet's way
//   in), pair (a double's second), chain (its chain's id) }.
// A game (the host's): { notes, flash: [per key, seconds since pressed], held: { pointer id: note } }.
// Timing windows are Melody Keys' (IS_KEYS.perfect / good, in beats) for both.

const IS_RINGS = {
  leadBeats: 2.4,        // a ring shows this long before its beat: the comet's flight, the ring closing
  r: 0.075,              // a ring's radius, share of the stage height (the engine's 15% of the short side)
  slack: 1.35,           // the hit radius is r × this, forgiving for small fingers (the engine's)
  box: { left: 0.16, right: 0.84, top: 0.26, bottom: 0.66 },   // where rings sit, share of the stage
  flow: 0.22,            // how far the next ring sits, share of the box per beat of gap
  beats: 7,              // a line's rings are on its beats 0..6 (7 is a breath), one of 1..5 left out
  doubleShare: 0.25,     // doubles: the share of rings that come twice
  chainShare: 0.6,       // chains: the chance a line has a chain
  colors: ['#b68cff', '#ff8fd0', '#7ff3dd'],   // a line's rings (Luna's violet first)
};
const IS_HOLD = { endBeat: 7.5, minLen: 1.2, slideEvery: 2, early: 0.5 };   // early: a release this many beats before the end still holds it

const IsPad = {
  autoId: -1,

  // kit: the inputs the notes may use (IsRank.kit, plus a run's new ones); intro: the new ones (one of
  // each in the first line).
  notesFor(role, songId, lines, kit = [], intro = []) {
    const has = new Set(kit);
    const first = new Set(intro);
    return role === 'rap' ? this.ringsFor(songId, lines, has, first) : this.tilesFor(songId, lines, has, first);
  },
  // A note's kind of input (IS_NEW_INPUT, the kinds count): tap, hold, slide, ring, double, chain.
  kindOf(n) { return n.kind === 'ring' ? (n.chain ? 'chain' : n.pair || n.dbl ? 'double' : 'ring') : n.to != null ? 'slide' : n.len ? 'hold' : 'tap'; },
  // The notes that are one input with n: a double's two rings, a chain's three, else n.
  groupOf(notes, n) {
    if (n.chain) return notes.filter((q) => q.chain === n.chain);
    if (n.dbl) { const i = notes.indexOf(n); return [n, notes[i + 1]].filter(Boolean); }
    return [n];
  },

  tilesFor(songId, lines, has, first) {
    const notes = IsKeys.tilesFor(songId, { lines }).map((n) => ({ ...n, kind: 'tile' }));
    if (!has.has('hold')) return notes;
    const lyr = IS_LYRICS[songId];
    let k = 0;
    for (let li = lines[0]; li < lines[1]; li++) {
      const last = notes.filter((n) => n.line === li).pop();
      if (!last) continue;
      last.len = Math.max(IS_HOLD.minLen, lyr.start + li * IS_CHART.phrase + IS_HOLD.endBeat - last.beat);
      if (has.has('slide') && ((first.has('slide') && li === lines[0]) || k++ % IS_HOLD.slideEvery === 1)) last.to = last.lane === 0 ? 1 : last.lane === 2 ? 1 : isRandom(`${songId}|slide|${li}`)() < 0.5 ? 0 : 2;
    }
    return notes;
  },

  ringsFor(songId, lines, has, first) {
    const lyr = IS_LYRICS[songId];
    const R = IS_RINGS;
    const out = [];
    let chains = 0;
    for (let li = lines[0]; li < lines[1]; li++) {
      if (!lyr.lines[li]) continue;
      const rnd = isRandom(`${songId}|rap|${li}`);
      const base = lyr.start + li * IS_CHART.phrase;
      const skip = 1 + Math.floor(rnd() * 5);
      // a chain takes two beats in a row (b, b + 1) for three rings
      const starts = [];
      for (let b = 0; b + 1 < R.beats; b++) if (b !== skip && b + 1 !== skip) starts.push(b);
      const lead = li === lines[0];   // the first line: a new input's first one
      const chainAt = has.has('chain') && ((lead && first.has('chain')) || rnd() < R.chainShare) ? starts[lead && first.has('chain') ? 0 : Math.floor(rnd() * starts.length)] : -1;
      let wantDouble = lead && first.has('double');
      for (let b = 0; b < R.beats; b++) {
        if (b === skip) continue;
        if (b === chainAt) {
          chains++;
          for (let s = 0; s < 3; s++) out.push({ kind: 'ring', beat: base + b + s * 0.5, line: li, state: 'wait', q: null, chain: chains, link: s });
          b++;
          continue;
        }
        out.push({ kind: 'ring', beat: base + b, line: li, state: 'wait', q: null });
        if (has.has('double') && b + 1 !== chainAt && (wantDouble || rnd() < R.doubleShare)) {
          wantDouble = false;
          out[out.length - 1].dbl = true;   // a double's first ring
          out.push({ kind: 'ring', beat: base + b + 0.5, line: li, state: 'wait', q: null, pair: true });
        }
      }
    }
    this.layout(out, `${songId}|${lines[0]}`);
    return out;
  },

  // Positions that flow from one ring to the next (the engine's layoutNotes, per beat): a double sits on
  // its first ring, a chain's rings in a short row.
  layout(notes, seed) {
    const rnd = isRandom(`rings|${seed}`);
    let x = 0.5;
    let y = 0.5;
    let dir = rnd() * Math.PI * 2;
    notes.forEach((n, k) => {
      if (n.pair || n.link > 0) {
        if (n.link > 0) {
          x = Math.max(0, Math.min(1, x + Math.cos(dir) * 0.15));
          y = Math.max(0, Math.min(1, y + Math.sin(dir) * 0.2));
        }
      } else {
        const gap = k ? n.beat - notes[k - 1].beat : 1;
        dir += (rnd() - 0.5) * 1.6;
        const step = Math.max(0.18, Math.min(0.36, gap * IS_RINGS.flow));
        x += Math.cos(dir) * step;
        y += Math.sin(dir) * step * 1.4;
        if (x < 0 || x > 1) { dir = Math.PI - dir; x = Math.max(0, Math.min(1, x)); }
        if (y < 0 || y > 1) { dir = -dir; y = Math.max(0, Math.min(1, y)); }
      }
      n.fx = x;
      n.fy = y;
      n.from = { a: Math.atan2(y - 0.5, x - 0.5) + (rnd() - 0.5) * 0.8, bend: (rnd() < 0.5 ? -1 : 1) * (0.15 + rnd() * 0.2) };
    });
  },

  // ---- where things are (stage px)
  ringR() { return IS_RINGS.r * TlUI.H; },
  ringXY(n) {
    const b = IS_RINGS.box;
    return [TlUI.W * (b.left + n.fx * (b.right - b.left)), TlUI.H * (b.top + n.fy * (b.bottom - b.top))];
  },
  laneX(lane) { return IsKeys.lanesX(lane) + IsKeys.laneW() / 2; },
  // Where a finger goes for note n (the hint hand, autoplay).
  at(n) { return n.kind === 'ring' ? this.ringXY(n) : [this.laneX(n.lane), IS_KEYS.hitY * TlUI.H]; },
  color(n) { return n.kind === 'ring' ? IS_RINGS.colors[n.line % IS_RINGS.colors.length] : IS_KEYS.colors[n.lane]; },

  // ---- input: a finger down (pointer id), moving, up
  // Returns { note, quality } for the note it hits (a hold is then 'held'), or null.
  press(game, id, x, y, beat) {
    const K = IS_KEYS;
    const lane = IsKeys.laneAt(x);
    if (lane >= 0 && game.notes.some((n) => n.kind === 'tile')) game.flash[lane] = 0;
    const r = this.ringR() * IS_RINGS.slack;
    let best = null;
    for (const n of game.notes) {
      if (n.state !== 'wait') continue;
      const off = Math.abs(n.beat - beat);
      if (off > K.good || (best && off >= Math.abs(best.beat - beat))) continue;
      if (n.kind === 'tile' ? n.lane !== lane : Math.hypot(this.ringXY(n)[0] - x, this.ringXY(n)[1] - y) > r) continue;
      best = n;
    }
    if (!best) return null;
    const quality = Math.abs(best.beat - beat) <= K.perfect ? 'perfect' : 'good';
    best.q = quality;
    if (best.len) {
      best.state = 'held';
      best.holdId = id;
      best.at = lane;
      game.held[id] = best;
    } else best.state = 'hit';
    return { note: best, quality };
  },
  drag(game, id, x) {
    const n = game.held[id];
    if (!n) return;
    const lane = IsKeys.laneAt(x);
    if (lane >= 0) { n.at = lane; game.flash[lane] = 0; }
  },
  // A finger up: a hold it had ends (done if near enough its end and, for a slide, on its end key).
  release(game, id, beat) {
    const n = game.held[id];
    if (!n) return null;
    delete game.held[id];
    return this.endHold(n, beat);
  },
  endHold(n, beat) {
    const done = beat >= n.beat + n.len - IS_HOLD.early && (n.to == null || n.at === n.to);
    n.state = 'hit';
    n.done = done;
    return { note: n, done };
  },

  // Every frame: notes past their window are missed; holds that reached their end are done.
  // Returns { missed: [notes], holds: [{ note, done }] }.
  tick(game, beat) {
    const out = { missed: [], holds: [] };
    for (const n of game.notes) {
      if (n.state === 'wait' && beat > n.beat + IS_KEYS.good) { n.state = 'miss'; out.missed.push(n); }
      if (n.state === 'held' && beat >= n.beat + n.len) {
        delete game.held[n.holdId];
        out.holds.push(this.endHold(n, beat));
      }
    }
    for (let l = 0; l < game.flash.length; l++) if (game.notes.some((n) => n.state === 'held' && n.at === l)) game.flash[l] = 0;
    return out;
  },

  // ?autoplay: a finger on each note on its beat (miss: the share it leaves), sliding a slide halfway
  // through; input(kind, id, x, y) is the host's own touch path.
  autoStep(game, beat, miss, input) {
    for (const n of game.notes) {
      if (n.state === 'held' && n.autoId != null && n.to != null && !n.slid && beat >= n.beat + n.len * 0.5) {
        n.slid = true;
        input('move', n.autoId, this.laneX(n.to), IS_KEYS.hitY * TlUI.H);
      }
      if (n.state !== 'wait' || n.auto || beat < n.beat - 0.05) continue;
      n.auto = true;
      if (Math.random() < miss) continue;
      const id = this.autoId--;
      const [x, y] = this.at(n);
      input('start', id, x, y);
      if (n.len) n.autoId = id;
      else input('end', id, x, y);
    }
  },

  // The next note to show the hint hand on (a role's first game), or null.
  teachNote(game, beat) {
    const n = game.notes.find((q) => q.state === 'wait');
    return n && beat >= n.beat - 1.5 ? n : null;
  },

  // ---- drawing on canvas cv (stage size): the tiles (keys.js's drawing, holds and slides too) and the
  // rings; alpha fades it all; laneFill: the keys' lanes (lighter on stage).
  draw(cv, notes, songId, flash, beat, alpha = 1, laneFill) {
    const tiles = notes.filter((n) => n.kind === 'tile');
    const rings = notes.filter((n) => n.kind === 'ring');
    if (tiles.length) IsKeys.drawTiles(cv, beat, tiles, songId, flash, alpha, laneFill);
    else this.clear(cv);
    if (rings.length) this.drawRings(cv.getContext('2d'), rings, beat, alpha);
  },
  clear(cv) {
    const W = TlUI.W;
    const H = TlUI.H;
    const r = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    const g = cv.getContext('2d');
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, W, H);
  },
  // A ring: its target (fading in), the ring closing on it, the comet flying in on a curve to land on
  // the beat (the engine's draw); a double's ring says ×2, a chain's rings are joined by dots.
  drawRings(g, rings, beat, alpha) {
    const R = IS_RINGS;
    const W = TlUI.W;
    const H = TlUI.H;
    const u = H / 100;
    const r = this.ringR();
    const shown = (n) => n.state === 'wait' && n.beat - beat < R.leadBeats && beat - n.beat < IS_KEYS.good + 0.3;
    // the chains' dots under their rings
    g.save();
    g.setLineDash([0.4 * u, 1.6 * u]);
    g.lineCap = 'round';
    for (const n of rings) {
      if (!n.chain || n.link === 2 || !shown(n)) continue;
      const m = rings.find((o) => o.chain === n.chain && o.link === n.link + 1);
      if (!m) continue;
      const [x1, y1] = this.ringXY(n);
      const [x2, y2] = this.ringXY(m);
      g.globalAlpha = alpha * 0.9;
      g.strokeStyle = '#fff';
      g.lineWidth = 0.9 * u;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
    g.restore();
    // the later rings first, so the next one is on top
    for (const n of rings.slice().reverse()) {
      if (!shown(n)) continue;
      if (n.pair && rings.some((o) => !o.pair && o.state === 'wait' && Math.abs(o.beat + 0.5 - n.beat) < 0.01 && o.fx === n.fx)) continue;   // a double's second shows once the first is done
      const p = Math.max(0, Math.min(1, 1 - (n.beat - beat) / R.leadBeats));   // 0 = just shown, 1 = on the beat
      const [x, y] = this.ringXY(n);
      const col = this.color(n);
      const late = Math.max(0, beat - n.beat);
      g.globalAlpha = alpha * Math.min(1, p * 2.5) * (1 - late / (IS_KEYS.good + 0.3));
      const s = 0.6 + 0.4 * Math.min(1, p * 3);
      // the target
      g.beginPath();
      g.arc(x, y, r * s, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
      g.lineWidth = 0.7 * u;
      g.strokeStyle = '#fff';
      g.stroke();
      g.beginPath();
      g.arc(x, y, r * s * 0.55, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.fill();
      // the ring closing on it
      g.beginPath();
      g.arc(x, y, r * (1 + 1.6 * (1 - p)), 0, Math.PI * 2);
      g.lineWidth = 0.6 * u;
      g.strokeStyle = '#ffe066';
      g.stroke();
      // a double's mark
      const twin = !n.pair && rings.find((o) => o.pair && Math.abs(o.beat - n.beat - 0.5) < 0.01 && o.state === 'wait');
      if (twin) {
        g.fillStyle = '#3a1670';
        g.font = `800 ${3.4 * u}px Fredoka, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('×2', x, y + 0.2 * u);
      }
      // the comet: in from the stage's edge on the far side, along a curve, landing on the beat
      if (p < 0.98) {
        const D = Math.hypot(W, H) * 0.6;
        const sx = W / 2 + Math.cos(n.from.a) * D;
        const sy = H / 2 + Math.sin(n.from.a) * D;
        const mx = (sx + x) / 2 - (y - sy) * n.from.bend;
        const my = (sy + y) / 2 + (x - sx) * n.from.bend;
        const q = 1 - (1 - p) ** 2;
        const cx = (1 - q) ** 2 * sx + 2 * (1 - q) * q * mx + q * q * x;
        const cy = (1 - q) ** 2 * sy + 2 * (1 - q) * q * my + q * q * y;
        g.globalAlpha = alpha;
        this.star(g, cx, cy, 2.2 * u, beat * 2.5, col);
      }
    }
    g.globalAlpha = 1;
  },
  star(g, x, y, r, rot, col) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * Math.PI) / 5;
      const k = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    g.closePath();
    g.fillStyle = '#fff';
    g.fill();
    g.lineWidth = r * 0.25;
    g.strokeStyle = col;
    g.stroke();
  },
};
