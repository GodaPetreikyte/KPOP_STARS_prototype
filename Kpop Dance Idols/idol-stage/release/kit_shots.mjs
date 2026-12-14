// Idol Stage kit frames (from the html-games skill's examples/kit_shots_example.mjs): gameplay frames for make_kit.py, from the release file in headless Chrome (cdp.mjs: Chrome or Edge, port 0).
// Change only the CONFIG block. For each frame it opens a fresh page at the frame's size (a game that sizes its canvas
// once at boot draws soft or cropped after a resize), plays to the scene with real input, hides the HUD, forces an
// idle pose, stops the frame loop and redraws once, then screenshots.
//
//     node kit_shots_example.mjs PAGE.html OUT_DIR [--seed N] [--tries K]
//
// --seed N   replaces Math.random with a seeded generator before the game's scripts run, so a random level is the
//            same on every run and on every page (default 1).
// --tries K  tries seeds N .. N+K-1 for each frame and keeps the one whose PNG is smallest among those CONFIG.accept
//            passes (default 3). Fewer bytes means less fine detail, which is what fits make_kit's 65,000-byte
//            limit: a dense frame (a full-screen leaf cover, confetti) fails there even at 64 colours.
// Writes OUT_DIR/frame_5x4.png (1000x800), frame_2x1_title.png (1600x800, the title drawn in the page) and
// icon_frame.png (the icon subject captured as a small clip at scale 3), and prints the make_kit.py command.
// The icon is a clip, never a full-page deviceScaleFactor 3: that hung headless Chrome on 3 games.
// Copied to another folder, import cdp.mjs by a file:///C:/... URL (a bare C:/ path fails on Windows).
// Exit codes: 0 frames written, 1 a scene or capture failed, 2 bad arguments.
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { openChrome, input, sleep } from "file:///C:/Users/godap/.claude/plugins/synced/6bd65383-bc28-40fe-8dfe-8087bbb03e4b_36effb72-8411-4011-837f-9b53fc44c395/html-games/skills/single-file-game-release/scripts/cdp.mjs";

// ======================================= CONFIG: change this block per game =======================================
// Strings are JS run inside the game's page; scene() runs in Node. Idol Stage, the whole game: onboarding is skipped
// through the save (as adapter.mjs does), then the first concert (Seoul) is played by the game's own ?autoplay and
// framed on a wide take mid-song.
const CONFIG = {
  ready: "typeof IsConcert !== 'undefined' && document.body.dataset.phase === 'obCreate'",
  async scene({ ev, until, sleep }) {
    await ev("for (const m of IS_START_MOVES) IsSave.learnMove(m); IsSave.setOnboard('done'); IsOnboard.active = false; document.body.classList.remove('onboarding'); IsHub.enter(); true");
    await sleep(1500);
    await ev("IsConcert.enter('seoul'); true");
    if (!(await until("IsConcert.phase === 'play' && IsConcert.beat() > 11 && IsStage.take && IsStage.take.name === 'wide' && IsStage.take.b0 != null && IsConcert.beat() - IsStage.take.b0 > 3", 60000))) throw new Error("no wide take mid-song");
  },
  // the HUD, the arrows and trails, the praise words, the hint hands; the room a little soft (depth of field: the
  // full-detail stage does not fit the cover's 65,000 bytes even at 64 colours)
  hideHud: "document.head.insertAdjacentHTML('beforeend', '<style>#cHud,#cityLive,#hint,#combo,#call,#nameTag,#pops,#swipeCv,#fx,.teachHand,#hand,#tapHint,#debugBadge{display:none!important}#bg,#bgScreen{filter:blur(2px)!important}</style>')",
  idle: "",
  // stop every frame loop (the game's and the Spine overlay's): the last drawn frame holds
  freeze: true,
  redraw: "",
  accept: "true",
  // Mina's head and shoulders (the middle girl): her feet through the camera, her height on screen
  icon: "(() => { const m = IsStage.map, p = IsStage.pos[1], [x, y] = m.view(p.x, p.y), h = isStageH(p.y) * m.k * m.fit * m.z, top = y - h; return [x - 0.15 * h, top + 0.01 * h, x + 0.15 * h, top + 0.31 * h]; })()",
  iconDpr: 2,
  // the cover title in the game's headline font (Lilita One), white with the HUD's violet stroke
  titleHtml: "Idol Stage",
  titleCss: "left:0;right:0;bottom:60px;text-align:center;font:400 190px/1 'Lilita One',sans-serif;color:#fff;letter-spacing:4px;"
    + "-webkit-text-stroke:24px #6a24c8;paint-order:stroke fill;filter:drop-shadow(0 10px 0 #3a1670)",
};
// ==================================================================================================================

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i < 0 ? dflt : Number(args.splice(i, 2)[1]); };
const seed0 = opt("--seed", 1), tries = opt("--tries", 3);
const [file, out] = args;
if (!file || !out || !existsSync(file) || !Number.isInteger(seed0) || !(tries >= 1)) {
  console.error("usage: node kit_shots_example.mjs PAGE.html OUT_DIR [--seed N] [--tries K]"); process.exit(2);
}
mkdirSync(out, { recursive: true });
const url = pathToFileURL(resolve(file)).href + "?autoplay";
// mulberry32: a small seeded generator in place of Math.random, installed before any of the page's scripts
const seeded = (s) => `(() => { let a = ${s >>> 0}; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();`;

// a fresh page at w x h, played to the scene, HUD hidden, idle, frozen
async function open(w, h, seed, dsf = 1) {
  const C = await openChrome(w, h, ["--allow-file-access-from-files"]);
  if (dsf !== 1) await C.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dsf, mobile: false });
  await C.send("Page.addScriptToEvaluateOnNewDocument", { source: seeded(seed) });
  const until = async (expr, ms) => { for (let t = 0; t < ms; t += 100) { if (await C.ev(expr).catch(() => false)) return true; await sleep(100); } return false; };
  await C.send("Page.navigate", { url });
  if (!(await until(CONFIG.ready, 15000))) { await C.close(); throw new Error(`seed ${seed}: the game did not get ready within 15 s`); }
  await CONFIG.scene({ C, ev: C.ev, I: input(C.send), sleep, until });
  if (CONFIG.hideHud) await C.ev(`${CONFIG.hideHud}; true`);
  if (CONFIG.idle) await C.ev(`${CONFIG.idle}; true`);
  await sleep(300);
  if (CONFIG.freeze) {
    await C.ev("window.requestAnimationFrame = () => 0; true");
    await sleep(100);   // the frame already scheduled runs once more, then the loop stops
    if (CONFIG.idle) await C.ev(`${CONFIG.idle}; true`);
    if (CONFIG.redraw) await C.ev(`${CONFIG.redraw}; true`);
  }
  return C;
}
const png = async (C, clip) => Buffer.from((await C.send("Page.captureScreenshot", clip ? { format: "png", clip } : { format: "png" })).result.data, "base64");

let failed = false, bestSeed = seed0;
for (const [name, w, h, cover] of [["frame_5x4", 1000, 800, false], ["frame_2x1_title", 1600, 800, true]]) {
  let best = null;
  for (let seed = seed0; seed < seed0 + tries; seed++) {
    let C = null;
    try {
      C = await open(w, h, seed);
      if (cover && CONFIG.accept && !(await C.ev(CONFIG.accept))) { console.log(`${name} seed ${seed}: rejected by accept`); continue; }
      if (cover) await C.ev(`(() => { const d = document.createElement("div"); d.innerHTML = ${JSON.stringify(CONFIG.titleHtml)};
        d.style.cssText = "position:fixed;z-index:2147483647;pointer-events:none;" + ${JSON.stringify(CONFIG.titleCss)}; document.body.appendChild(d); return true; })()`);
      await sleep(200);
      const buf = await png(C);
      if (C.errors.length) console.log(`${name} seed ${seed}: console errors: ${C.errors.join(" | ")}`);
      console.log(`${name} seed ${seed}: ${buf.length.toLocaleString("en")} bytes`);
      if (!best || buf.length < best.buf.length) best = { buf, seed };
    } catch (e) { console.log(`${name} seed ${seed}: ${e.message}`); }
    finally { if (C) await C.close(); }
  }
  if (!best) { failed = true; console.error(`${name}: no seed gave a frame; raise --tries or change CONFIG.accept`); continue; }
  writeFileSync(join(out, name + ".png"), best.buf);
  console.log(`wrote ${join(out, name + ".png")} (seed ${best.seed})`);
  if (!cover) bestSeed = best.seed;
}

// the icon: the subject's square, captured as a clip at scale 3 (sharp, and only a small region is rendered)
let iconBox = null;
let C = null;
try {
  C = await open(1000, 800, bestSeed, CONFIG.iconDpr || 1);
  const [x0, y0, x1, y1] = await C.ev(CONFIG.icon);
  const side = Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const clip = { x: Math.max(0, cx - side / 2), y: Math.max(0, cy - side / 2), width: side, height: side, scale: 3 };
  const buf = await png(C, clip);
  writeFileSync(join(out, "icon_frame.png"), buf);
  const px = buf.readUInt32BE(16);   // the PNG's width: side x scale x devicePixelRatio
  iconBox = `0,0,${px},${px}`;
  console.log(`wrote ${join(out, "icon_frame.png")} (${px} px square, seed ${bestSeed})`);
} catch (e) { failed = true; console.error("icon: " + e.message); }
finally { if (C) await C.close(); }

if (iconBox) console.log(`\nnext: python make_kit.py "${resolve(out)}" KIT_DIR --icon-frame "${join(resolve(out), "icon_frame.png")}" --icon-box ${iconBox}`);
process.exit(failed ? 1 : 0);
