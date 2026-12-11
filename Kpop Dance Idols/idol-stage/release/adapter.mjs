// adapter.mjs: Idol Stage's concert-only test build for the html-games skill's check_host.mjs (TutoBits host flow).
// Every expression runs inside the game's window. The game is DOM HUD over canvases: the controls and HUD are
// elements; the swipe arrows are drawn on #swipeCv from IsSwipe.parts (stage px), so their rects come from there.

// the first concert is open (the boot ends in IsConcert.enter)
export const ready = "document.body.dataset.phase === 'concert' && !!IsConcert.city";

// Controls and HUD (tested against the strip and both corners), then what the player watches (strip only): the
// arrows on screen with their glow, the praise words and the hint hands.
export const boxes = `(() => {
  const vis = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const rect = (el) => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  const out = [];
  for (const el of document.querySelectorAll('#cHud .pill, #fbTrack, #fbCapNum, #fbBonusTag, #combo, #nameTag, #popup.open #popBox, button')) {
    if (!vis(el) || (el.tagName === 'BUTTON' && getComputedStyle(el).pointerEvents === 'none')) continue;
    out.push({ name: el.id || el.className, rect: rect(el) });
  }
  const st = $('stage').getBoundingClientRect();
  const pad = TlUI.H * 0.03;
  const beat = IsConcert.beat();
  if (IsConcert.phase === 'play') for (const p of IsConcert.chart.prompts) {
    if (p.state !== 'wait' || beat < p.beat - IS_PROMPT.show) continue;
    for (const g of IsSwipe.parts(p)) {
      const xs = g.pts.map((q) => q[0]), ys = g.pts.map((q) => q[1]);
      out.push({ name: 'arrow ' + p.move + ' ' + g.side, kind: 'watch',
        rect: [st.left + Math.min(...xs) - pad, st.top + Math.min(...ys) - pad, st.left + Math.max(...xs) + pad, st.top + Math.max(...ys) + pad] });
    }
  }
  for (const el of document.querySelectorAll('.tlPop, .teachHand')) if (vis(el)) out.push({ name: el.className, kind: 'watch', rect: rect(el) });
  return out.filter((b) => b.rect[2] > b.rect[0] && b.rect[3] > b.rect[1]);
})()`;

// The room as drawn: #bg is object-fit: cover under the camera's transform (the LED screen is a clipped copy).
export const background = `[...document.querySelectorAll('#bg')]
  .map((b) => { const r = b.getBoundingClientRect(); return { name: b.id, rect: [r.left, r.top, r.right, r.bottom] }; })`;

export const state = "({ screen: [innerWidth, innerHeight], phase: IsConcert.phase, city: IsConcert.city?.id, beat: +IsConcert.beat().toFixed(1), hits: IsConcert.hits, misses: IsConcert.misses })";

// Plays the first song with real input: the tap that turns the lights on, each arrow swiped along its guide (both
// sides: a touch run is two-handed), the final swipe up; then the results and the next song.
export async function play({ G, P, I, sleep, check }) {
  const until = async (expr, ms) => { for (let t = 0; t < ms && !(await G(expr)); t += 200) await sleep(200); return G(expr); };
  if (!(await until("IsConcert.phase === 'ready'", 20000))) throw new Error('the concert never reached "tap to start"');
  // silent: headless Edge plays through the computer's speakers (the save's sound settings, as the game's own toggles)
  await G("IsSave.d.sound.music = false; IsSave.d.sound.sfx = false; TlAudio.applySound(); true");
  await check('2_tap_to_start');
  await I.tap(await P("(() => { const r = $('stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.62 }; })()"));
  if (!(await until("IsConcert.phase === 'play'", 15000))) throw new Error('the song did not start');
  let shot = false;
  const strokes = `(() => {
    const st = $('stage').getBoundingClientRect();
    const p = IsConcert.open(IsConcert.beat())[0];
    if (!p || IsConcert.beat() < p.beat - 0.5) return [];
    return IsSwipe.parts(p).filter((g) => !p.done?.[g.side]).map((g) => g.pts.map(([x, y]) => ({ x: st.left + x, y: st.top + y })));
  })()`;
  for (let t = 0; t < 150000; t += 120) {
    const phase = await G('IsConcert.phase');
    if (phase !== 'play') break;
    const list = await G(strokes);
    if (list.length && !shot && (await G('IsConcert.hits')) >= 6) { await check('3_play_arrows'); shot = true; }
    for (const pts of list) {
      const path = pts.length > 2 ? pts : I.line(pts[0], pts[1], 8);
      await I.drag(path, 12);
    }
    await sleep(120);
  }
  if (!(await until("IsConcert.phase === 'finale'", 10000))) throw new Error('the song did not reach the finale');
  await sleep(600);
  await check('4_swipe_up');
  const mid = await P("(() => { const r = $('stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.7 }; })()");
  await I.drag(I.line(mid, { x: mid.x, y: mid.y - 250 }, 10), 12);
  if (!(await until("IsConcert.phase === 'results' && !!document.querySelector('#popup.open #rsNext')", 20000))) throw new Error('no results');
  await sleep(2500);
  await check('5_results');
  await I.tap(await P("(() => { const r = $('rsNext').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()"));
  if (!(await until("IsConcert.city?.id === 'tokyo' && IsConcert.phase === 'ready'", 20000))) throw new Error('the next song did not open');
  await check('6_next_song');
  return G("({ hits: IsConcert.hits, errors: __game.errors })");
}
