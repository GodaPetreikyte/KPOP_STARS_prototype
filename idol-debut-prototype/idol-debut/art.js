// art.js — the group's logo, its mascot and the idols' bio cards as HTML, shared by every screen that
// shows them: one look everywhere. The logo is a charm over the name, letter by letter (wavy and
// bounce move each one), a stroke layer under a fill layer; lettering styles are CSS classes
// (.idbLogo.f-<font>). The mascot is a fan-gift plushie wearing one
// wardrobe accessory placed on its head, eyes or side (IDB_MASCOT_ACCS). The bio card is the Unity
// Hub's: name, tag, role, a line, likes and dislikes with their icons.

function idbFind(list, id) { return list.find((x) => x.id === id) || list[0]; }

// The group's name as two words, joined (STARGLOW).
function idbGroupName(g = IdbSave.data.group) { return `${g.w1}${g.w2}`; }

// The logo: `logo` { font, color, charm }; `name` the text.
function idbLogoHtml(logo = IdbSave.data.logo, name = idbGroupName()) {
  const c = idbFind(IDB_COLORS, logo.color);
  const ch = idbFind(IDB_CHARMS, logo.charm);
  const letters = (cls) => `<span class="${cls}">${[...name].map((l, i) => `<i style="--i:${i}">${l}</i>`).join('')}</span>`;
  return `<div class="idbLogo f-${logo.font}" style="--a:${c.a};--b:${c.b};--s:${c.s}"><img class="charm" src="${ch.img}" alt="">`
    + `<div class="txt">${letters('lgS')}${letters('lgF')}</div></div>`;
}

// The player's own fit of an accessory on a plushie (identity.js), or none: { dx, dy, s }.
function idbAccFit(m) { return (m.fits || {})[`${m.kind}|${m.acc}`] || { dx: 0, dy: 0, s: 1 }; }

// The accessory's box on the mascot, as shares of the mascot's box: the plushie's default spot
// (IDB_MASCOTS shape, IDB_MASCOT_ACCS slot) moved and scaled by the player's fit. { x, y } is its
// anchor (top centre for head items, centre for glasses), w its width, ty its translate (%).
function idbAccBox(m) {
  const k = idbFind(IDB_MASCOTS, m.kind);
  const a = idbFind(IDB_MASCOT_ACCS, m.acc);
  if (!a.slot) return null;
  const f = idbAccFit(m);
  const dw = k.narrow || 1;   // the plushie's drawn width, a share of the box
  const top = 1 - k.hf + (k.head || 0) * k.hf;   // its head, from the box's top
  const w = a.w * dw * f.s;
  return {
    a, w,
    x: (a.slot === 'bow' ? 0.5 + dw * 0.26 : 0.5) + f.dx,
    y: (a.slot === 'eyes' ? top + k.eye * k.hf : top) + f.dy,
    ty: a.slot === 'eyes' ? -50 : -a.lift * 100,
  };
}

// The mascot: `m` { kind, acc, fits }. The outer box takes the reactions (jump, spin...), the inner
// one breathes (.idbMascot .breath), so a reaction never stops the breathing.
function idbMascotHtml(m = IdbSave.data.mascot, cls = '') {
  const k = idbFind(IDB_MASCOTS, m.kind);
  const b = idbAccBox(m);
  const acc = b ? `<img class="acc ${b.a.slot}" src="idol-debut/assets/acc/${b.a.id}.webp" alt="" style="width:${(b.w * 100).toFixed(1)}%;left:${((b.x - b.w / 2) * 100).toFixed(1)}%;top:${(b.y * 100).toFixed(1)}%;translate:0 ${b.ty}%">` : '';
  return `<div class="idbMascot ${cls}"><div class="breath"><img class="body" src="idol-debut/assets/mascots/${k.id}.webp" alt="">${acc}</div></div>`;
}

// A like or dislike: its icon and word.
function idbTopicHtml(id, cls = '') {
  const t = IDB_TOPICS[id];
  return t ? `<span class="idbTopic ${cls}"><img src="idol-debut/assets/bio/${t.icon}.webp" alt=""><b>${t.word}</b></span>` : '';
}

// The bio card of a candidate (from IDB_CANDIDATES) or of the player's idol ('me'). `hello`: a
// greeting to the player's idol first; likes shared with her are marked. No role line (Main Vocal,
// Maknae...): playtesting asked for it gone; the tag (The Dance Ace...) and the line stay.
function idbBioHtml(id, hello) {
  const me = IdbSave.data.me;
  const c = id === 'me'
    ? { name: me.name, role: 'Leader', tag: 'Our Leader', line: 'The one who started it all!', col: '#ff5cb8', likes: me.likes, dislikes: me.dislikes }
    : IDB_CANDIDATES.find((x) => x.id === id);
  const shared = id === 'me' ? [] : c.likes.filter((l) => me.likes.includes(l));
  const greet = hello ? `<p class="hi">Hi ${me.name}, I'm ${c.name}!</p>` : '';
  const both = shared.length ? `<p class="both">We both love ${IDB_TOPICS[shared[0]].word.toLowerCase()}!</p>` : '';
  return `<div class="idbBio" style="--tc:${c.col}">${greet}<h3>${c.name}<img src="idol-debut/assets/ui/glyph_heart.webp" alt=""></h3>`
    + `<em>${c.tag}</em><p class="line">${c.line}</p>${both}`
    + `<div class="cols"><div><h4><img src="idol-debut/assets/ui/glyph_heart.webp" alt="">Likes</h4>${c.likes.map((l) => idbTopicHtml(l, shared.includes(l) ? 'shared' : '')).join('')}</div>`
    + `<div><h4><img src="idol-debut/assets/ui/glyph_cross.webp" alt="">Dislikes</h4>${c.dislikes.map((l) => idbTopicHtml(l)).join('')}</div></div></div>`;
}

// A made-up candidate's look, never the leader's haircut or outfit (nor the other made-up girl's):
// each part falls to the first of her `alts` that is free.
function idbCandidateLook(c) {
  if (!c.look) return null;
  const me = IdbSave.data.me;
  const look = { ...c.look };
  const others = IDB_CANDIDATES.filter((o) => o.look && o.id !== c.id);
  for (const key of ['hair', 'outfit']) {
    const taken = new Set([me[key]]);
    // the girl listed first keeps hers; a later one also steps around the earlier one's pick
    for (const o of others) if (IDB_CANDIDATES.indexOf(o) < IDB_CANDIDATES.indexOf(c)) taken.add(idbCandidateLook(o)[key]);
    look[key] = c.alts[key].find((v) => !taken.has(v)) || look[key];
  }
  return look;
}

// ---- the mascot's reactions to a tap: one of several, never the same twice running, with hearts.
// (a mirror flip was dropped: it looked odd; the spin jump turns it upside down in the air)
const IDB_MASCOT_REACTIONS = ['r-jump', 'r-spin', 'r-wobble', 'r-hop', 'r-trio'];
let idbLastReaction = '';
function idbMascotReact(el) {
  const pick = idbPick(IDB_MASCOT_REACTIONS.filter((r) => r !== idbLastReaction));
  idbLastReaction = pick;
  for (const r of IDB_MASCOT_REACTIONS) el.classList.remove(r);
  void el.offsetWidth;
  el.classList.add(pick);
  IdbSound.pick();
  idbHearts(el);
}

// Hearts and a few sparkles that float up from over the mascot with a drift, in mixed sizes, and fade.
function idbHearts(el) {
  const st = IDB_EL.stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const x0 = r.left + r.width / 2 - st.left;
  const y0 = r.top + r.height * 0.25 - st.top;
  const u = IDB_LAYOUT.u;
  for (let i = 0; i < 9; i++) {
    let h;
    if (i < 6) {
      h = document.createElement('i');
      h.className = 'mHeart';
    } else {
      const img = document.createElement('img');
      img.className = 'mSpark';
      img.src = 'idol-debut/assets/ui/icon_sparkle.webp';
      h = img;
    }
    h.style.left = `${x0 + (Math.random() - 0.5) * r.width * 0.6}px`;
    h.style.top = `${y0 + (Math.random() - 0.5) * r.height * 0.2}px`;
    h.style.setProperty('--sz', `${(2.4 + Math.random() * 3) * u}px`);
    h.style.setProperty('--dx', `${(Math.random() - 0.5) * 14 * u}px`);
    h.style.setProperty('--dy', `${-(12 + Math.random() * 14) * u}px`);
    h.style.setProperty('--rot', `${(Math.random() - 0.5) * 50}deg`);
    h.style.animationDelay = `${i * 0.06}s`;
    IDB_EL.pops.appendChild(h);
    h.addEventListener('animationend', () => h.remove());
  }
}
