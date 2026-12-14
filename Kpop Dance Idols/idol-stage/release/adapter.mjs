// adapter.mjs: Idol Stage (the whole game) for the html-games skill's check_host.mjs (TutoBits host flow).
// Every expression runs inside the game's window. The game is a DOM HUD over canvases: controls and HUD are
// elements; the swipe arrows are drawn on #swipeCv from IsSwipe.parts (stage px), so their rects come from there.
// The play visits every screen through the game's own entry points (a fresh save boots into the onboarding), and
// plays the first concert with real input to its results.

// the first screen is open: the onboarding's create screen (a fresh save) or the hub
export const ready = "document.body.classList.contains('loaded') && ['obCreate', 'hub'].includes(document.body.dataset.phase)";

// Controls and HUD (tested against the strip and both corners), then what the player watches (strip only): the
// arrows on screen with their glow, the praise words and the hint hands.
export const boxes = `(() => {
  const vis = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const rect = (el) => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  const out = [];
  const sel = 'button, [role=button], input, .pill, #fbTrack, #fbCapNum, #fbBonusTag, #combo, #nameTag, #popup.open #popBox, #obSteps, #lessonReps, #lessonMoves, #mapCard, #wardPanel, #pickPanel, #hubLogo, #cityLive';
  for (const el of document.querySelectorAll(sel)) {
    if (!vis(el)) continue;
    if (el.closest('#popup:not(.open)')) continue;
    const pe = getComputedStyle(el).pointerEvents;
    if ((el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') && pe === 'none') continue;
    out.push({ name: el.id || el.className || el.tagName, rect: rect(el) });
  }
  const st = $('stage').getBoundingClientRect();
  if (document.body.dataset.phase === 'concert' && IsConcert.phase === 'play') {
    const pad = TlUI.H * 0.03;
    const beat = IsConcert.beat();
    for (const p of IsConcert.chart.prompts) {
      if (p.state !== 'wait' || beat < p.beat - IS_PROMPT.show) continue;
      for (const g of IsSwipe.parts(p)) {
        const xs = g.pts.map((q) => q[0]), ys = g.pts.map((q) => q[1]);
        out.push({ name: 'arrow ' + p.move + ' ' + g.side, kind: 'watch',
          rect: [st.left + Math.min(...xs) - pad, st.top + Math.min(...ys) - pad, st.left + Math.max(...xs) + pad, st.top + Math.max(...ys) + pad] });
      }
    }
  }
  for (const el of document.querySelectorAll('.tlPop, .teachHand')) if (vis(el)) out.push({ name: el.className, kind: 'watch', rect: rect(el) });
  return out.filter((b) => b.rect[2] > b.rect[0] && b.rect[3] > b.rect[1]);
})()`;

// The room as drawn: #bg is object-fit: cover under the camera's transform; the map draws its own sea.
export const background = `[...document.querySelectorAll('#bg, #mapSvg')]
  .filter((b) => b.checkVisibility())
  .map((b) => { const r = b.getBoundingClientRect(); return { name: b.id, rect: [r.left, r.top, r.right, r.bottom] }; })`;

export const state = "({ screen: [innerWidth, innerHeight], phase: document.body.dataset.phase, ob: IsSave.d.onboard, concert: IsConcert.phase, errors: __game.errors.length })";

export async function play({ G, P, I, sleep, check }) {
  const until = async (expr, ms) => { for (let t = 0; t < ms && !(await G(expr)); t += 200) await sleep(200); return G(expr); };
  const go = async (label, expr, waitMs = 2500) => {
    await G(`TlUI.closePopup?.(); ${expr}; true`);
    await sleep(waitMs);
    await check(label);
  };
  // silent: headless Edge plays through the computer's speakers (the save's sound settings, as the game's own toggles)
  await G("IsSave.d.sound.music = false; IsSave.d.sound.sfx = false; TlAudio.applySound?.(); true");
  await check('1_ob_create');
  await go('2_ob_training', "IsOnboard.enter('training')", 4000);
  await go('3_ob_audition', "IsOnboard.enter('audition')", 1000);
  if (!(await until("IsConcert.phase === 'ready'", 20000))) throw new Error('the audition never reached "tap to start"');
  await playConcert({ G, P, I, sleep, check }, '4_ob_audition_play', 25000);
  await go('5_ob_members', "IsOnboard.enter('members')", 4000);
  await go('6_ob_name', "IsOnboard.enter('name')");
  await go('7_ob_logo', "IsOnboard.enter('logo')");
  // as the onboarding's end (debug.js skipOnboard): the hub
  await go('8_hub', "for (const m of IS_START_MOVES) IsSave.learnMove(m); IsSave.setOnboard('done'); IsOnboard.active = false; document.body.classList.remove('onboarding'); IsHub.enter()", 3000);
  await go('9_hub_club', 'IsFandom.openClub()', 1500);
  await go('10_hub_settings', 'IsHub.settings()', 1500);
  await go('11_hub_closeup', '__game.closeup(1)', 3000);
  await go('12_map', "IsHub.enter(); IsMap.enter({ select: 'seoul' })", 4000);
  await go('13_wardrobe', 'IsWardrobe.enter()', 3000);
  await go('14_comeback', "IsWardrobe.comebackFor('seoul')", 3000);
  await go('15_training_picker', 'IsTrain.enterPicker()', 2500);
  await go('16_lesson', 'IsTrain.start(IS_LESSONS[0])', 4000);
  await go('17_concert_ready', "IsTrain.leave?.(); IsConcert.enter('seoul')", 1000);
  if (!(await until("IsConcert.phase === 'ready'", 20000))) throw new Error('the concert never reached "tap to start"');
  await playConcert({ G, P, I, sleep, check }, '18_concert_play', 150000);
  if (!(await until("IsConcert.phase === 'finale'", 10000))) throw new Error('the song did not reach the finale');
  await sleep(600);
  await check('19_swipe_up');
  const mid = await P("(() => { const r = $('stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.7 }; })()");
  await I.drag(I.line(mid, { x: mid.x, y: mid.y - 250 }, 10), 12);
  if (!(await until("IsConcert.phase === 'results' && !!document.querySelector('#popup.open')", 20000))) throw new Error('no results');
  await sleep(3000);
  await check('20_results');
  return G("({ hits: IsConcert.hits, misses: IsConcert.misses, errors: __game.errors })");
}

// Plays the open concert with real input from "tap to start": the tap, then each arrow swiped along its guide (both
// sides: a touch run is two-handed), for at most ms or until the song ends. A screenshot once six moves are hit.
async function playConcert({ G, P, I, sleep, check }, label, ms) {
  const until = async (expr, t0) => { for (let t = 0; t < t0 && !(await G(expr)); t += 200) await sleep(200); return G(expr); };
  await I.tap(await P("(() => { const r = $('stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.62 }; })()"));
  if (!(await until("IsConcert.phase === 'play'", 15000))) throw new Error('the song did not start');
  let shot = false;
  const strokes = `(() => {
    const st = $('stage').getBoundingClientRect();
    const p = IsConcert.open(IsConcert.beat())[0];
    if (!p || IsConcert.beat() < p.beat - 0.5) return [];
    return IsSwipe.parts(p).filter((g) => !p.done?.[g.side]).map((g) => g.pts.map(([x, y]) => ({ x: st.left + x, y: st.top + y })));
  })()`;
  for (let t = 0; t < ms; t += 120) {
    if ((await G('IsConcert.phase')) !== 'play') break;
    const list = await G(strokes);
    if (list.length && !shot && (await G('IsConcert.hits')) >= 6) { await check(label); shot = true; }
    for (const pts of list) await I.drag(pts.length > 2 ? pts : I.line(pts[0], pts[1], 8), 12);
    await sleep(120);
  }
  if (!shot) await check(label);
}
