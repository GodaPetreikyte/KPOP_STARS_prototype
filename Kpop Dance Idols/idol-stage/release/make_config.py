"""make_config.py: the TutoBits export of Idol Stage's concert-only test build (testrun.js) as one HTML file.
Writes export_config.json for the html-games skill's export_single.py. The whole build:

    python prep_assets.py && python make_config.py && python <skill>/scripts/export_single.py export_config.json <out.html> [--draft]

(build.cmd runs the three.) --baseline leaves out the host layout patches: the build the zone check must fail on.
prep_assets.py writes the trimmed rig and looks into build/; the page's <script src> tags are pointed at them here.
"""
import json
import re
import os
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL_SCRIPTS = Path(os.environ.get('SKILL_SCRIPTS', Path.home() / '.claude/plugins/synced/6bd65383-bc28-40fe-8dfe-8087bbb03e4b_36effb72-8411-4011-837f-9b53fc44c395/html-games/skills/single-file-game-release/scripts'))
LAYOUT = '--baseline' not in sys.argv
PAGE = '../../idol-stage.html'   # relative to this file; its folder (Kpop Dance Idols/) is the page root below

# First match wins; "_why" says what the code does with the files.
ASSETS = [
    {"glob": ["tour-loop/assets/bg/lounge.webp", "tour-loop/assets/bg/style.webp", "tour-loop/assets/bg/studio1.webp",
              "tour-loop/ms/assets/*.webp", "spotlight-mix/assets/faces/*.png", "onboard/assets/**/*.webp",
              "live-show/assets/emotes/mic.png"],
     "action": "drop",
     "_why": "the hub, Training, wardrobe and onboarding rooms and art: the concert-only build never opens them"},
    {"glob": "idol-stage/release/build/music-bundle.js", "action": "audio", "keys": ["kpopDanceIdol", "mirrorMirror", "threeHearts"],
     "blank_keys": ["main"], "ffmpeg": ["-c:a", "libopus", "-b:a", "32k", "-ac", "1"], "ext": "ogg",
     "_why": "the three concert songs, 50 kbps Vorbis -> 32 kbps Opus (the WebView decodes it; a concert song plays "
             "once, so Opus's start padding is no loop gap); 'main' is the hub's loop (TL_HUB_MUSIC), never played here"},
    {"glob": "idol-stage/release/build/*.js", "action": "webp", "quality": 80,
     "_why": "the rig's atlas page (spine-ts takes UVs from the atlas text) and the looks' art, at their own size"},
    {"glob": ["idol-stage/*.png", "live-show/assets/emotes/*.png"], "action": "webp", "quality": 80,
     "_why": "the hint hand and the heart icon: drawn as images, no pixel reads"},
    {"glob": "tour-loop/assets/**/*.webp", "action": "webp", "quality": 80},
]

RUNTIME_PATHS = []
SOURCE_PATCHES = []   # [file, description, old, new]: on a source file as it is read, before asset paths are swapped
PATCHES = []          # [description, old, new]: on the combined output


def src(file, desc, old, new):
    SOURCE_PATCHES.append([file, desc, old, new])


# ---- the concert-only test build, and its trimmed assets
src("idol-stage.html", "build: the concert-only test build (testrun.js)",
    '<html lang="en">', '<html lang="en" data-mode="concert">')
src("idol-stage.html", "build: the title",
    "<title>Idol Stage Prototype</title>", "<title>Idol Stage</title>")
src("idol-stage.html", "assets: the rig with its skeleton trimmed (prep_assets.py)",
    '<script src="tour-loop/assets/idol-bundle.js"></script>', '<script src="idol-stage/release/build/idol-bundle.js"></script>')
src("idol-stage.html", "assets: the looks the test build wears (prep_assets.py)",
    '<script src="tour-loop/assets/looks.js"></script>', '<script src="idol-stage/release/build/looks.js"></script>')
src("idol-stage.html", "assets: the fonts cut to the characters the page draws (prep_assets.py)",
    '<link rel="stylesheet" href="idol-stage/fonts.css">', '<link rel="stylesheet" href="idol-stage/release/build/fonts.css">')
src("idol-stage.html", "assets: the songs with quoted keys, for the audio rule (prep_assets.py)",
    '<script src="tour-loop/assets/music-bundle.js"></script>', '<script src="idol-stage/release/build/music-bundle.js"></script>')
src("idol-stage/main.js", "build: no wardrobe icons (the test build has no wardrobe; saves boot time)",
    "  await IsCloset.makeIcons();\n", "  if (!IS_CONCERT_ONLY) await IsCloset.makeIcons();\n")

# ---- one copy of the stage room: the page's two <img> tags take it from TL_BG when the concert opens
src("idol-stage.html", "assets: the stage room once (the concert sets both images)",
    '<img id="bg" src="tour-loop/assets/bg/stage.webp" alt="">\n<img id="bgScreen" src="tour-loop/assets/bg/stage.webp" alt="">',
    '<img id="bg" alt="">\n<img id="bgScreen" alt="">')
src("idol-stage/concert.js", "assets: the stage room from TL_BG.show",
    "    $('bg').src = 'tour-loop/assets/bg/stage.webp';", "    $('bg').src = TL_BG.show.src;")
src("idol-stage/concert.js", "assets: the LED screen from TL_BG.show",
    "    $('bgScreen').src = 'tour-loop/assets/bg/stage.webp';", "    $('bgScreen').src = TL_BG.show.src;")


# ---- image paths the onboarding, map and level-up build at run time: never shown by this build (no data URI for them),
# written as one ${...} so no relative src= is left in the file (check_release.py)
for f, old in [("idol-stage/concert.js", '<img src="tour-loop/assets/city/${c.banner}.webp"'),
               ("idol-stage/map.js", '<span class="pinTag"><img src="tour-loop/assets/city/${c.banner}.webp"'),
               ("idol-stage/map.js", '<img class="mcBanner" src="tour-loop/assets/city/${c.banner}.webp"'),
               ("idol-stage/onboard-data.js", 'src="onboard/assets/charms/${logo.charm}.webp"'),
               ("idol-stage/onboard-data.js", 'src="onboard/assets/bio/${t.icon}.webp"'),
               ("idol-stage/onboard.js", 'src="onboard/assets/bio/${t.icon}.webp"'),
               ("idol-stage/onboard.js", 'src="onboard/assets/ui/${icon}.webp"'),
               ("idol-stage/onboard.js", 'src="onboard/assets/charms/${c}.webp"')]:
    new = re.sub(r'src="([^"$]*)\$\{([^}]*)\}([^"]*)"', lambda m: 'src="${\'%s\' + %s + \'%s\'}"' % m.groups(), old)
    src(f, "assets: a run-time image path as one expression (not shown by this build)", old, new)

# ---- no debug UI in the upload (the ` key opened the debug panel: one-hand mode, cities, unlocks)
src("idol-stage/main.js", "controls: no debug panel",
    "    IsDebug.init();\n", "    if (!IS_CONCERT_ONLY) IsDebug.init();\n")

# ---- the hidden iframe: TutoBits loads the page at display:none (0x0) and shows it on {event:'ready'}.
# Build at a 1280x720 stand-in, draw the concert's first frame by hand, post ready once the fonts and the room
# are loaded, and lay out again on the first visible frame (in its own task).
src("idol-stage/consts.js", "host: the window size, a 1280x720 stand-in while the hidden iframe is 0x0",
    "const IS_FLOOR = {",
    """// TutoBits host (the export's patch): the left `strip` is its scroll slider, the right `corner` share its close X
// and like buttons (top and bottom 20 %); while the page loads hidden (0x0) layout uses a 1280x720 stand-in.
const IS_HOST = { strip: 0.13, corner: 0.12, standW: 1280, standH: 720 };
const isVW = () => (innerWidth >= 50 ? innerWidth : IS_HOST.standW);
const isVH = () => (innerWidth >= 50 ? innerHeight : IS_HOST.standH);
const IS_FLOOR = {""")
src("tour-loop/ui.js", "host: the stage's size, the stand-in while hidden",
    "    this.W = s.clientWidth;\n    this.H = s.clientHeight;",
    "    this.W = innerWidth >= 50 ? s.clientWidth : isVW();\n    this.H = innerWidth >= 50 ? s.clientHeight : isVH();")
src("idol-stage/stagecam.js", "host: the camera's window size (stand-in while hidden): the room",
    "    const R = TL_STAGE_ROOM;\n    const W = window.innerWidth;\n    const H = window.innerHeight;",
    "    const R = TL_STAGE_ROOM;\n    const W = isVW();\n    const H = isVH();")
src("idol-stage/stagecam.js", "host: the camera's window size (stand-in while hidden): the framing",
    "    const base = this.mapping(true);\n    const W = window.innerWidth;\n    const H = window.innerHeight;",
    "    const base = this.mapping(true);\n    const W = isVW();\n    const H = isVH();")
src("idol-stage/stagecam.js", "host: the camera's window size (stand-in while hidden): the LED screen",
    "    const [x1, y1] = m.restSet(R.x1, R.y1);\n    const W = window.innerWidth;\n    const H = window.innerHeight;",
    "    const [x1, y1] = m.restSet(R.x1, R.y1);\n    const W = isVW();\n    const H = isVH();")
# The Spine overlay's first frame (shaders, texture upload) blocked the show ~500 ms at --cpu 6: let it draw while
# hidden. A display:none iframe runs no animation frames, so until the window has a size every rAF callback runs on a
# 33 ms timer; the game's own loop keeps the real rAF (IsMain.next), so the concert stays still until the show.
src("idol-stage.html", "host: animation frames on a timer while hidden (the Spine overlay draws before ready)",
    '<script src="ribbon-dance/vendor/spine-webcomponents-4.3.13.min.js"></script>',
    """<script>
(function () {   // TutoBits host (the export's patch): see IsMain.next
  var real = window.requestAnimationFrame.bind(window);
  window.__rafReal = real;
  window.requestAnimationFrame = function (cb) {
    return innerWidth < 50 ? setTimeout(function () { cb(performance.now()); }, 33) : real(cb);
  };
})();
</script>
<script src="ribbon-dance/vendor/spine-webcomponents-4.3.13.min.js"></script>""")
src("idol-stage/main.js", "host: the game loop on the real animation frames (still while hidden)",
    "    else requestAnimationFrame((tt) => this.loop(tt));",
    "    else (window.__rafReal || requestAnimationFrame)((tt) => this.loop(tt));")
src("idol-stage/main.js", "host: no frame loop at boot (a hidden iframe runs no animation frames); hostReady starts it",
    "    document.body.classList.add('loaded');\n    this.next();\n",
    "    document.body.classList.add('loaded');\n    if (!IS_CONCERT_ONLY) this.next();\n")
src("idol-stage/testrun.js", "host: start() resolves once the first concert is open",
    "    this.next(null);\n", "    return this.next(null);\n")
src("idol-stage/main.js", "host: ready once the first concert is open and drawn",
    "      IsTestRun.start();\n", "      await IsTestRun.start();\n      this.hostReady();\n")
src("idol-stage/main.js", "host: relayout on the first visible frame, in its own task",
    "  loop(t) {\n",
    """  laidW: 0, laidH: 0,   // the window size last laid out for (host: the hidden load lays out at a stand-in)
  // The first frame by hand while hidden (it starts the loop), then {event:'ready'} once fonts and the room load.
  hostReady() {
    this.loop(performance.now());
    readyWait({ fonts: ['700 20px Fredoka', '400 20px "Lilita One"'], images: [$('bg'), $('bgScreen')] });
  },
  loop(t) {
    if (innerWidth >= 50 && (innerWidth !== this.laidW || innerHeight !== this.laidH)) {
      const first = !this.laidW;
      this.laidW = innerWidth;
      this.laidH = innerHeight;
      if (first) setTimeout(() => this.resize(), 0);
    }
""")
src("idol-stage/main.js", "host: the ready helper (html-games single-file-game-release, scripts/ready_wait.js)",
    "\nIsMain.boot();\n", "\n" + (SKILL_SCRIPTS / 'ready_wait.js').read_text(encoding='utf-8').rstrip() + "\n\nIsMain.boot();\n")

src("idol-stage.html", "host: the screens this build never shows out of layout (the show's first layout laid out every one, ~420 ms at --cpu 6)",
    "  .screen > * { pointer-events: auto; }",
    "  .screen > * { pointer-events: auto; }\n  html[data-mode=concert] .screen { display: none; }   /* the concert-only build shows none (export patch) */")

# ---- the left strip and the corners
if LAYOUT:
    src("idol-stage.html", "host: the HUD right of the slider strip and left of the close X; the name caption off the strip",
        "  html[data-mode=concert] #crowd { display: none; }",
        """  html[data-mode=concert] #crowd { display: none; }
  /* TutoBits host (the export's patch): its slider takes the left 13 %, its close X and like buttons the right
     12 % of the top and bottom 20 % */
  #cHud { left: calc(13vw + 1.5cqh); right: calc(12vw + 1.5cqh); }
  #nameTag { left: calc(13vw + 2cqh); }""")
    src("idol-stage/swipe.js", "host: the side arrows clear of the slider strip (their whole length and glow)",
        "    const cx = (side === 'L' ? IS_ZONES.sideX : 1 - IS_ZONES.sideX) * this.W;",
        """    const strip = IS_HOST.strip * isVW() - ($('stage').offsetLeft || 0);
    const sx = Math.max(IS_ZONES.sideX * this.W, strip + (IS_ZONES.len / 2 + 0.07) * H);
    const cx = side === 'L' ? sx : this.W - sx;""")


def main():
    assets = [r for r in ASSETS if r['action'] != 'audio' or shutil.which('ffmpeg')]
    if len(assets) < len(ASSETS):
        print('! ffmpeg is not on PATH: audio rules left out')
    cfg = {"_usage": "generated by make_config.py: edit that, not this", "page": PAGE,
           "assets": assets, "runtime_paths": RUNTIME_PATHS, "source_patches": SOURCE_PATCHES, "patches": PATCHES,
           "cap": 5000000}
    with open(HERE / 'export_config.json', 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(cfg, indent=1, ensure_ascii=False) + '\n')
    print(f'export_config.json: {len(SOURCE_PATCHES)} source patches, layout {"on" if LAYOUT else "off"}')


if __name__ == '__main__':
    main()
