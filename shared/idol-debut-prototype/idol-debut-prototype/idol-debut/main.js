// main.js — boot, the screen router, layout (4:3 to 21:9), the frame loop, shared helpers and the test
// hook. Screens: create -> audition -> members -> name -> logo -> mascot -> debut -> home (IDB_FLOW);
// each is a module with init / enter(opts) / leave / frame(dt). From home, the player's idol and the
// group's name, logo and mascot open again in edit mode (Save returns home); Start over clears the save.
// URL switches (read once): ?reset (clear the save), ?screen=<name> (open that screen; the save fills
// in anything it needs), ?autoplay (plays the whole loop with no input, the audition at full score),
// ?fail (the first audition try fails), ?gifts=N (N sealed fan gift capsules waiting at home),
// ?debug (a status line). The fan gift unboxing (`unbox`) is a screen of its own, opened from home.

const IDB_Q = new URLSearchParams(location.search);
const IDB_EL = {};
const IDB_LAYOUT = { W: 0, H: 0, u: 1, key: '' };
const IDB_BG = { create: 'bgCreate', audition: 'bgStudio', members: 'bgStudio', name: 'bgRays', logo: 'bgRays', mascot: 'bgRays', debut: 'bgStage', home: 'bgLounge', unbox: 'bgLounge' };   // the unboxing fades its dimmed bake in over it (gifts.js)
const IdbMain = {
  screen: 'loading',
  edit: false,
  token: 0,                   // bumps on every screen change: late callbacks check it
  last: 0,
  autoplay: IDB_Q.has('autoplay'),
};
const IDB_SCREENS = {};

function idbBoot() {
  for (const id of ['stage', 'idolLayer', 'pops', 'fxCanvas', 'steps', 'debug', 'bgs']) IDB_EL[id] = document.getElementById(id);
  if (!IDB_Q.has('debug')) { IDB_EL.debug.remove(); IDB_EL.debug = null; }
  IdbSave.load(IDB_Q.has('reset'));
  Object.assign(IDB_SCREENS, { create: IdbCreate, audition: IdbAudition, members: IdbMembers, name: IdbIdentity, logo: IdbIdentity, mascot: IdbIdentity, debut: IdbDebut, home: IdbHome, unbox: IdbUnbox });
  IdbCast.init(IDB_EL.idolLayer);
  IdbCaps.init(document.getElementById('capLayer'));
  MsFx.init(IDB_EL.fxCanvas);
  if (IdbMain.autoplay) IdbAudition.autoplay = { hit: 1 };
  for (const m of new Set(Object.values(IDB_SCREENS))) m.init();
  IdbGiftPanel.init();
  if (IDB_Q.has('gifts')) {
    const n = Math.max(0, Math.min(IDB_MASCOTS.length, Number(IDB_Q.get('gifts')) || 0));
    IdbSave.set({ capsules: Array(n).fill(IDB_CAPSULE_SKIN) });
  }
  IDB_EL.steps.innerHTML = IDB_STEPS.map((s) => `<i>${s.label}</i>`).join('');
  // sound needs a press: the first one anywhere starts it
  window.addEventListener('pointerdown', () => IdbSound.unlock(), { capture: true });
  if (IdbMain.autoplay) IdbSound.unlock();   // tests: allowed or not, the clocks still run
  idbLayout();
  // the player's idol loads first; the page shows once she can be dressed
  IdbCast.get('me').ready.then(() => {
    const want = IDB_Q.get('screen');
    // a screen opened directly past the member pick still needs a group
    if (want && IDB_FLOW.indexOf(want) > IDB_FLOW.indexOf('members') && IdbSave.data.members.length < IDB_MEMBER_COUNT) {
      IdbSave.set({ members: ['luna', 'sora'] });
    }
    idbGo(IDB_SCREENS[want] ? want : IdbSave.data.screen || 'create');
  });
  requestAnimationFrame(idbFrame);
}

// Opens a screen. opts.edit: from home, Save goes back there (create, name, logo, mascot).
function idbGo(screen, opts = {}) {
  const prev = IDB_SCREENS[IdbMain.screen];
  if (prev) prev.leave();
  IdbMain.token++;
  IdbMain.screen = screen;
  IdbMain.edit = !!opts.edit;
  document.body.classList.toggle('editing', IdbMain.edit);
  // onboarding progress; once home is reached it stays there (Show replays the debut from home)
  if (!IdbMain.edit && IDB_FLOW.includes(screen) && IdbSave.data.screen !== 'home') IdbSave.set({ screen });
  for (const img of IDB_EL.bgs.children) img.classList.toggle('on', img.id === IDB_BG[screen]);
  document.body.dataset.phase = screen;
  idbSteps();
  MsFx.stop();
  IDB_SCREENS[screen].enter({ ...opts, screen });
  if (IdbMain.autoplay) IdbAuto.run(screen);
}

// The next onboarding screen after this one.
function idbNext(screen) { return IDB_FLOW[IDB_FLOW.indexOf(screen) + 1] || 'home'; }

function idbSteps() {
  const i = IDB_STEPS.findIndex((s) => s.screens.includes(IdbMain.screen));
  [...IDB_EL.steps.children].forEach((el, k) => {
    el.classList.toggle('on', k === i);
    el.classList.toggle('done', k < i);
  });
}

function idbLayout() {
  const W = IDB_EL.stage.clientWidth;
  const H = IDB_EL.stage.clientHeight;
  const key = `${W}x${H}`;
  if (key === IDB_LAYOUT.key) return false;
  Object.assign(IDB_LAYOUT, { W, H, u: H / 100, key });
  MsFx.resize(W, H);
  IdbAudition.cam.snap = true;
  return true;
}

// A button that acts on press (fast for kids), with a tap sound; it never reaches the screen under it.
function idbButton(el, fn, sound = true) {
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (sound) IdbSound.tap();
    fn(e);
  });
}

// A word that pops at a stage point and floats up (move-sketch's).
function idbPop(text, color, at) {
  const el = document.createElement('div');
  el.className = 'msPop';
  el.textContent = text;
  el.style.setProperty('--c', color);
  el.style.left = `${at[0]}px`;
  el.style.top = `${at[1]}px`;
  IDB_EL.pops.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

// Restarts a CSS animation class on an element.
function idbReplay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function idbPick(list) { return list[Math.floor(Math.random() * list.length)]; }

function idbFrame(ts) {
  requestAnimationFrame(idbFrame);
  try {
    const dt = Math.min(0.05, IdbMain.last ? (ts - IdbMain.last) / 1000 : 0);
    IdbMain.last = ts;
    const resized = idbLayout();
    const scr = IDB_SCREENS[IdbMain.screen];
    if (scr) scr.frame(dt, resized);
    MsFx.update(dt);
    if (IDB_EL.debug) {
      IDB_EL.debug.textContent = `${IdbMain.screen}${IdbMain.edit ? ' (edit)' : ''} ms=${MsGame.phase} part=${MsGame.part} beat=${MsAudio.beat().toFixed(1)} ${JSON.stringify(IdbSave.data.me)}`;
    }
  } catch (err) {
    console.error('[idol-debut] frame', err.stack || err);
  }
}

// ?autoplay: each screen makes a few picks and moves on (the audition plays itself through move-sketch's
// autoplay). Buttons are pressed as a finger would: a pointerdown at the element found under the
// button's centre, so a button covered by another layer fails here too (a full-screen hit layer once
// swallowed Next while direct calls kept passing). Every step checks the screen is still the one it
// was scheduled on.
function idbTapAt(el) {
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const hit = document.elementFromPoint(x, y);
  if (!hit || !(hit === el || el.contains(hit))) {
    console.error('[idol-debut] autoplay: covered', el.id || el.className, 'by', hit && (hit.id || hit.className));
    return false;
  }
  hit.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 1 }));
  return true;
}
const idbTap = (sel) => {
  const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
  if (el) idbTapAt(el); else console.error('[idol-debut] autoplay: missing', sel);
};

const IdbAuto = {
  run(screen) {
    const tok = IdbMain.token;
    const at = (sec, fn) => setTimeout(() => { if (IdbMain.token === tok) fn(); }, sec * 1000);
    const any = (sel) => idbTap(idbPick([...document.querySelectorAll(sel)]));
    if (screen === 'create') {
      at(0.8, () => idbTap('#crTabs [data-tab="hair"]'));
      at(1.4, () => any('#crGrid .idbCard'));
      at(2.0, () => idbTap('#crTabs [data-tab="outfit"]'));
      at(2.6, () => any('#crGrid .idbCard'));
      at(3.2, () => idbTap('#crTabs [data-tab="likes"]'));
      at(3.8, () => any('#crGrid .idbCard.topic:not(.on)'));
      at(4.4, () => idbTap('#crGrid [data-side="dislikes"]'));
      at(5.0, () => any('#crGrid .idbCard.topic:not(.on):not(.other)'));
      at(5.6, () => idbTap('#crName'));
      at(6.4, () => any('#crNameGrid .idbCard'));
      at(7.4, () => idbTap('#crNext'));
    } else if (screen === 'members') {
      const ids = IDB_CANDIDATES.map((c) => c.id).sort(() => Math.random() - 0.5);
      at(3.2, () => idbTap(`#mbHits [data-id="${ids[0]}"]`));
      at(4.7, () => idbTap(`#mbHits [data-id="${ids[1]}"]`));
      at(6.2, () => idbTap('#mbNext'));
      at(9.2, () => idbTap('#mbNext'));
    } else if (screen === 'name' || screen === 'logo' || screen === 'mascot') {
      at(0.8, () => idbTap('#idDice'));
      at(1.6, () => any('#idBody .idbCard'));
      at(2.6, () => idbTap('#idNext'));
    } else if (screen === 'debut') {
      // a button every few seconds, the crowd's wish first when there is one (?fail: none, so the
      // gift's goal is missed; ?nowish: never the wished-for one, so presses alone stop short of it)
      if (!IDB_Q.has('fail')) {
        for (let s = 2.5; s < 31; s += 2.7) {
          at(s, () => {
            const w = IdbShowUI.wish;
            const ready = [...document.querySelectorAll('#dbForms .showBtn:not(.cooling), #dbFx .showBtn:not(.cooling)')];
            const want = w && document.querySelector(`.showBtn[data-key="${w.key}"]`);
            if (IDB_Q.has('nowish')) { idbTap(idbPick(ready.filter((b) => b !== want))); return; }
            idbTap(want && !want.classList.contains('cooling') ? want : idbPick(ready));
          });
        }
      }
      at(IDB_DEBUT_SEC + 0.5, () => idbTap('#dbHome'));
    } else if (screen === 'home') {
      // the fan gifts first (once, if any are waiting), then the drawer, a bio card and the mascot
      if (IdbSave.data.capsules.length && !this.giftsDone) {
        this.giftsDone = true;
        at(1.5, () => idbTap('#hmGifts'));
        at(2.6, () => idbTap('#gpOpen'));
        return;
      }
      at(1.5, () => idbTap('#hmGroupBtn'));
      at(3.0, () => idbTap('#hmShade'));
      at(4.0, () => idbTap('#hmPlates .hmPlate button'));
      at(5.5, () => idbTap('#hmBioX'));
      at(6.5, () => idbTap('#hmMascot'));
    } else if (screen === 'unbox') {
      const n = document.querySelectorAll('#ubCaps .ubHit').length;
      for (let i = 0; i < n; i++) at(2 + i * 3, () => idbTap(`#ubCaps .ubHit[data-i="${i}"]`));
      at(3.5 + n * 3, () => idbTap('#ubDone'));
    }
  },
};

window.__game = {
  main: IdbMain, save: IdbSave, cast: IdbCast, homeOverlaps: () => IdbHome.overlaps(), ms: MsGame, audio: MsAudio, audition: IdbAudition, go: idbGo,
  widgetCounts() {
    const o = document.querySelector('spine-overlay');
    return Object.values(IdbCast.idols).map((i) => (o && o.widgets ? o.widgets.filter((w) => w === i.el).length : 0));
  },
};

idbBoot();
