// stage/skills.js — Skills: the trio's passive show skills, powered by their hub training level. At every combo event
// (Center Moment, Formation, Killing Part) each girl of level ≥ 1 rolls her chance; a hit triggers her skill with no
// input from the child: Mina's Golden Voice (score up), Sora's Perfect Step (every hit is Perfect for a while), Luna's
// Rhyme Save (the next misses count as Good and keep the combo). A cut-in shows who fired; a badge on her portrait
// stays while it lasts. Numbers: GAME_DATA.economy.skills. The engine applies the effects (engine.buffs).

const SKILL_CUTIN_MS = 1500;       // how long a cut-in stays (ms)
const SKILL_STAGGER_MS = 550;      // gap between cut-ins when several fire at once (ms)
const SKILL_FACE = { w: 110, h: 110 };

const Skills = {
  engine: null,
  fired: 0,           // skills triggered this show
  forceAll: false,    // ?skills=all: every roll succeeds (tests)
  queue: 0,           // cut-ins waiting, for staggering
  badges: {},

  attach(engine) {
    Skills.engine = engine;
    engine.buffs = { goldenUntil: -1, goldenMult: 1, perfectUntil: -1, saves: 0 };
    Skills.forceAll = Nav.param('skills') === 'all';
    for (const g of GAME_DATA.girls) {
      const p = Show.portraits[g.id];
      if (!p || Skills.badges[g.id]) continue;
      const b = UI.el('div', 'pp-skill', null, UI.el('span', '', { text: g.skill.icon }), UI.el('b', 'pp-skill-n'));
      p.appendChild(b);
      Skills.badges[g.id] = b;
      p.classList.toggle('has-skill', Progress.trainLevel(g.id) > 0);
    }
  },

  // A combo event happened: every trained girl rolls.
  onEvent(kind) {
    const e = Skills.engine, eco = GAME_DATA.economy.skills;
    if (!e) return;
    let k = 0;
    for (const g of GAME_DATA.girls) {
      const lv = Progress.trainLevel(g.id);
      if (!lv) continue;
      const chance = eco.chance[lv] + (kind === 'killing' ? eco.killingBonus : 0);
      if (!Skills.forceAll && Math.random() >= chance) continue;
      Skills.trigger(g, lv, k++);
    }
  },

  trigger(g, lv, order) {
    const e = Skills.engine, eco = GAME_DATA.economy.skills, b = e.buffs;
    if (g.skill.id === 'golden') { b.goldenUntil = e.t + eco.golden.sec; b.goldenMult = eco.golden.mult[lv]; }
    else if (g.skill.id === 'perfect') { b.perfectUntil = Math.max(b.perfectUntil, e.t + eco.perfect.sec[lv]); }
    else if (g.skill.id === 'guard') { b.saves += eco.guard.saves[lv]; }
    Skills.fired++;
    console.log(`[skills] ${g.skill.id} (${g.id}, level ${lv}) at ${e.t.toFixed(1)}s`);
    setTimeout(() => Skills.cutIn(g, lv), order * SKILL_STAGGER_MS);
  },

  // The cut-in: her face, her skill icon and name slide across, with her sound and voice line.
  cutIn(g, lv) {
    const el = UI.el('div', 'skill-cutin');
    el.style.setProperty('--girl', g.color);
    const face = UI.el('div', 'sc-face');
    const idol = Show.idols[g.id];
    face.appendChild(Rig.portrait(g.id, idol.look, GAME_DATA.anims.idle[0], 0.2, SKILL_FACE.w * 2, SKILL_FACE.h * 2, { zoom: 2.3, focus: 0.86 }));
    el.append(face, UI.el('div', 'sc-text', null, UI.el('span', 'sc-icon', { text: g.skill.icon }),
      UI.el('b', '', { text: g.skill.name }), UI.el('span', 'sc-lv', { text: '★'.repeat(lv) })));
    document.body.appendChild(el);
    setTimeout(() => el.remove(), SKILL_CUTIN_MS);
    UI.say(g.skill.say);
    const sound = { golden: () => Sfx.sparkle(), perfect: () => Sfx.tone(1568, 0.3, { type: 'triangle', vol: 0.2, slide: 1.5 }), guard: () => Sfx.drum(0) };
    (sound[g.skill.id] || Sfx.sparkle)();
    if (!idol.busy()) idol.oneShot(g.center, null, 0.05);
    Crowd.wave(1);
  },

  // Every frame: portrait badges glow while a skill is active (Rhyme Save shows the saves left).
  update() {
    const e = Skills.engine;
    if (!e || !e.buffs) return;
    const b = e.buffs;
    const on = { golden: e.t < b.goldenUntil, perfect: e.t < b.perfectUntil, guard: b.saves > 0 };
    for (const g of GAME_DATA.girls) {
      const badge = Skills.badges[g.id];
      if (!badge) continue;
      badge.classList.toggle('on', !!on[g.skill.id]);
      const saves = g.skill.id === 'guard' && b.saves ? '×' + b.saves : '';
      if (badge.lastChild.textContent !== saves) badge.lastChild.textContent = saves;  // a same-value write still relays out
    }
    document.body.classList.toggle('perfect-step', !!on.perfect);
    document.body.classList.toggle('golden-voice', !!on.golden);
  },
};
