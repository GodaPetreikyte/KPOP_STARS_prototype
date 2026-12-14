"""make_config.py: the TutoBits export of Idol Stage (the whole game: onboarding, hub, map, wardrobe, Training,
concerts) as one HTML file. Writes export_config.json for the html-games skill's export_single.py. The whole build:

    python prep_assets.py && python make_config.py && python <skill>/scripts/export_single.py export_config.json <out.html> [--draft]
    python post_pack.py <out.html> <out.html>

(build.cmd runs the four.) --baseline leaves out the host layout patches: the build the zone check must fail on.
prep_assets.py writes the trimmed rig, fonts and the songs' bundle into build/; the page's tags are pointed at them here.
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
    {"glob": "tour-loop/assets/bg/studio1.webp", "action": "drop",
     "_why": "TL_BG.routine, Tour Loop's Dance Routine room: Idol Stage never opens it (TlUI only preloads it)"},
    {"glob": "idol-stage/release/build/music-bundle.js", "action": "audio",
     "ffmpeg": ["-c:a", "libopus", "-b:a", "24k", "-ac", "1"], "ext": "ogg",
     "_why": "the three songs and the hub's loop ('main', TL_HUB_MUSIC), ~50 kbps Vorbis -> 24 kbps Opus (the WebView "
             "decodes it). The loop stays seamless: decoded in Edge, the Opus copy is exactly as long as the Vorbis "
             "one (1,536,000 samples at 48 kHz) and sounds from its first sample to its last (2026-12-11)"},
    {"glob": "idol-stage/release/build/idol-bundle.js", "action": "webp", "quality": 80, "max_px": 1400,
     "_why": "the rig's atlas page at 0.68 (spine-ts takes UVs from the atlas text, not the image): the girls stand at "
             "most about 650 px tall on a 720 px screen, where a region still has about 1.4 page px per screen px"},
    {"glob": "tour-loop/assets/looks.js", "action": "webp", "quality": 75, "max_px": 480,
     "_why": "the looks' art, mapped whole onto the rig's template regions (TlIdols.retextured): stored about 1.7x the "
             "region's size (hair back 556x786 on a 334x472 region); 480 px keeps it at or above the rig's own detail"},
    {"glob": ["idol-stage/*.png", "live-show/assets/emotes/*.png", "spotlight-mix/assets/faces/*.png"], "action": "webp", "quality": 80,
     "_why": "the hint hand, the heart and mic icons and the wardrobe's face cards: drawn as images, no pixel reads"},
    {"glob": ["tour-loop/assets/**/*.webp", "tour-loop/ms/assets/*.webp", "onboard/assets/**/*.webp"], "action": "webp", "quality": 80},
]

# Image paths the code builds at run time (`${c.banner}.webp`): one table, read through window.__asset
# (only the names the code can build: IS_CITIES' banners, the category pictures IS_WARD_CAT_ICON lacks, the likes
# rows' glyphs, every charm and topic icon), plus the icons the page names more than once (see "one copy" below)
RUNTIME_PATHS = ["tour-loop/assets/city/[!s]*.webp", "tour-loop/assets/city/s[!e]*.webp", "tour-loop/assets/city/seoul.webp",
                 "tour-loop/assets/ui/hair.webp", "tour-loop/assets/ui/makeup.webp",
                 "onboard/assets/ui/glyph_heart.webp", "onboard/assets/ui/glyph_cross.webp",
                 "onboard/assets/charms/*.webp", "onboard/assets/bio/*.webp"]
SOURCE_PATCHES = []   # [file, description, old, new]: on a source file as it is read, before asset paths are swapped
PATCHES = []          # [description, old, new]: on the combined output


def src(file, desc, old, new):
    SOURCE_PATCHES.append([file, desc, old, new])


# ---- the build: its title and the trimmed assets (prep_assets.py)
src("idol-stage.html", "build: the title",
    "<title>Idol Stage Prototype</title>", "<title>Idol Stage</title>")
src("idol-stage.html", "assets: the rig with its skeleton trimmed (prep_assets.py)",
    '<script src="tour-loop/assets/idol-bundle.js"></script>', '<script src="idol-stage/release/build/idol-bundle.js"></script>')
src("idol-stage.html", "assets: the fonts cut to the characters the page draws (prep_assets.py)",
    '<link rel="stylesheet" href="idol-stage/fonts.css">', '<link rel="stylesheet" href="idol-stage/release/build/fonts.css">')
src("idol-stage.html", "assets: the songs with quoted keys, for the audio rule (prep_assets.py)",
    '<script src="tour-loop/assets/music-bundle.js"></script>', '<script src="idol-stage/release/build/music-bundle.js"></script>')

# ---- one copy of the stage room: the page's two <img> tags take it from TL_BG when a screen opens
src("idol-stage.html", "assets: the stage room once (each screen sets the room)",
    '<img id="bg" src="tour-loop/assets/bg/stage.webp" alt="">\n<img id="bgScreen" src="tour-loop/assets/bg/stage.webp" alt="">',
    '<img id="bg" alt="">\n<img id="bgScreen" alt="">')
src("idol-stage/concert.js", "assets: the stage room from TL_BG.show",
    "    $('bg').src = 'tour-loop/assets/bg/stage.webp';", "    $('bg').src = TL_BG.show.src;")
src("idol-stage/concert.js", "assets: the LED screen from TL_BG.show",
    "    $('bgScreen').src = 'tour-loop/assets/bg/stage.webp';", "    $('bgScreen').src = TL_BG.show.src;")

# ---- one copy of each icon the page names several times (each copy was a data URI of its own): the CSS through
# custom properties, the page's other <img> tags copy the first one's src at load
src("idol-stage.html", "assets: the star and coin icons once in the CSS",
    "  :root { --ink: #3a1670; --gold: #ffd23f; }",
    "  :root { --ink: #3a1670; --gold: #ffd23f; --icoStar: url('tour-loop/assets/ui/star.webp'); --icoCoin: url('tour-loop/assets/ui/coin.webp'); }")
for old, new in [(".stars i { width: 5cqh; height: 5cqh; background: url('tour-loop/assets/ui/star.webp') center", ".stars i { width: 5cqh; height: 5cqh; background: var(--icoStar) center"),
                 (".rwCoin { width: 5.6cqh; height: 5.6cqh; background: url('tour-loop/assets/ui/coin.webp') center", ".rwCoin { width: 5.6cqh; height: 5.6cqh; background: var(--icoCoin) center"),
                 ("background-image: url('tour-loop/assets/ui/star.webp'); background-size: 70%;", "background-image: var(--icoStar); background-size: 70%;"),
                 ("#wtLabel i { width: 3.6cqh; height: 3.6cqh; border-radius: 50%; background: var(--t) url('tour-loop/assets/ui/star.webp') center", "#wtLabel i { width: 3.6cqh; height: 3.6cqh; border-radius: 50%; background: var(--t) var(--icoStar) center"),
                 ("background: var(--c) url('tour-loop/assets/ui/star.webp') center", "background: var(--c) var(--icoStar) center"),
                 (".item .price i { width: 3.8cqh; height: 3.8cqh; background: url('tour-loop/assets/ui/coin.webp') center", ".item .price i { width: 3.8cqh; height: 3.8cqh; background: var(--icoCoin) center")]:
    src("idol-stage.html", "assets: an icon from its CSS custom property", old, new)
SAME = [('<button class="pill wallet" id="wardCoinPill" aria-label="Coins"><img src="tour-loop/assets/ui/coin.webp"', '#hubTop .wallet img'),
        ('<div class="pill"><img src="tour-loop/assets/ui/level.webp" alt=""><span id="mapLevel"></span></div>\n      <button class="pill wallet" aria-label="Coins"><img src="tour-loop/assets/ui/coin.webp"', '#hubTop .wallet img'),
        ('<button class="roundBtn homeBtn" id="pickHome"><img src="tour-loop/assets/ui/home.webp"', '#wardHome img'),
        ('<button class="roundBtn homeBtn" id="lessonHome"><img src="tour-loop/assets/ui/home.webp"', '#wardHome img'),
        ('<button class="pill" id="mapHome"><img src="tour-loop/assets/ui/home.webp"', '#wardHome img'),
        ('<button class="pill" id="mapTrain"><img src="tour-loop/assets/ui/dance.webp"', '#hubTrain img'),
        ('<img class="teachHand" id="teachHandL" src="idol-stage/hint_hand.png"', '#hand'),
        ('<img class="teachHand" id="teachHandR" src="idol-stage/hint_hand.png"', '#hand')]

for old, sel in SAME:
    path = re.search(r'src="([^"]+)"', old).group(1)
    src("idol-stage.html", f"assets: {path} copied from {sel} at load", old, old.replace(f'src="{path}"', f'data-same="{sel}"'))
src("idol-stage.html", "assets: the <img data-same> tags take their src from the first copy",
    '<script src="idol-stage/consts.js"></script>',
    """<script>   /* TutoBits export: one copy of each repeated icon */
for (const i of document.querySelectorAll('img[data-same]')) i.src = document.querySelector(i.dataset.same).src;
</script>
<script src="idol-stage/consts.js"></script>""")

# ---- image paths built at run time: through the RUNTIME_PATHS table
src("tour-loop/ui.js", "drop TlUI.glyph's pose art (Tour Loop's practice and routine screens; Idol Stage's Training has its own glyph)",
    '<img src="tour-loop/assets/ui/pose_${moveId}.webp" alt="">', '')
for f, old in [("idol-stage/concert.js", '<img src="tour-loop/assets/city/${c.banner}.webp"'),
               ("idol-stage/map.js", '<span class="pinTag"><img src="tour-loop/assets/city/${c.banner}.webp"'),
               ("idol-stage/map.js", '<img class="mcBanner" src="tour-loop/assets/city/${c.banner}.webp"'),
               ("idol-stage/onboard-data.js", 'src="onboard/assets/charms/${logo.charm}.webp"'),
               ("idol-stage/onboard-data.js", 'src="onboard/assets/bio/${t.icon}.webp"'),
               ("idol-stage/onboard.js", 'src="onboard/assets/bio/${t.icon}.webp"'),
               ("idol-stage/onboard.js", 'src="onboard/assets/ui/${icon}.webp"'),
               ("idol-stage/onboard.js", 'src="onboard/assets/charms/${c}.webp"')]:
    new = re.sub(r'src="([^"$]*)\$\{([^}]*)\}([^"]*)"', lambda m: 'src="${(window.__asset || String)(\'%s\' + %s + \'%s\')}"' % m.groups(), old)
    src(f, "assets: a run-time image path through the asset table", old, new)
for f, var in [("idol-stage/onboard.js", "t.id"), ("idol-stage/wardrobe.js", "k.id")]:
    src(f, "assets: a category picture through the asset table", ": `tour-loop/assets/ui/${%s}.webp`" % var,
        ": (window.__asset || String)(`tour-loop/assets/ui/${%s}.webp`)" % var)

# ---- no debug panel in the upload (the ` key: unlocks, cities, reset; the app has no keyboard anyway)
src("idol-stage/main.js", "controls: no debug panel", "    IsDebug.init();\n", "")

# ---- the hidden iframe: TutoBits loads the page at display:none (0x0) and shows it on {event:'ready'}.
# Build at a 1280x720 stand-in, draw the first screen's frame by hand, post ready once the fonts and the room are
# loaded, and lay out again on the first visible frame (in its own task).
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
for desc, before in [("the room", "    const R = TL_STAGE_ROOM;\n"), ("the framing", "    const base = this.mapping(true);\n"),
                     ("the LED screen", "    const [x1, y1] = m.restSet(R.x1, R.y1);\n")]:
    src("idol-stage/stagecam.js", f"host: the camera's window size (stand-in while hidden): {desc}",
        before + "    const W = window.innerWidth;\n    const H = window.innerHeight;",
        before + "    const W = isVW();\n    const H = isVH();")
src("idol-stage/hub.js", "host: the lounge's window size (stand-in while hidden)",
    "    const st = $('stage');\n    const W = window.innerWidth;\n    const H = window.innerHeight;",
    "    const st = $('stage');\n    const W = isVW();\n    const H = isVH();")
src("idol-stage/map.js", "host: the map's window size (stand-in while hidden)",
    "    this.vw = window.innerWidth;\n    this.vh = window.innerHeight;",
    "    this.vw = isVW();\n    this.vh = isVH();")
# The Spine overlay's first frame (shaders, texture upload) blocks the show: let it draw while hidden. A display:none
# iframe runs no animation frames, so until the window has a size every rAF callback runs on a 33 ms timer; the
# game's own loop keeps the real rAF (IsMain.next), so the game stays still until the show.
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
    "    document.body.classList.add('loaded');\n")
src("idol-stage/main.js", "host: ready once the first screen is open and drawn",
    "    } else {\n      IsHub.enter();\n    }\n  },\n",
    "    } else {\n      IsHub.enter();\n    }\n    this.hostReady();\n  },\n")
src("idol-stage/main.js", "host: relayout on the first visible frame, in its own task",
    "  loop(t) {\n",
    """  laidW: 0, laidH: 0,   // the window size last laid out for (host: the hidden load lays out at a stand-in)
  // The first frame by hand while hidden (it starts the loop), then {event:'ready'} once fonts and the room load.
  hostReady() {
    this.loop(performance.now());
    readyWait({ fonts: ['500 20px Fredoka', '700 20px Fredoka', '400 20px "Lilita One"'], images: [$('bg')] });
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

# ---- the left strip and the corners (filled in from the zone check)
if LAYOUT:
    # The host's slider covers the left 13 % (vw: the iframe's width), its close X and like heart the right 12 % of
    # the top and bottom 20 %. Left-anchored controls and HUD move right of the strip; right-anchored ones in a corner
    # row move left of the corner boxes (the right panels with them, and what is placed against those panels). The
    # background, the stage and the girls stay full width.
    src("idol-stage/swipe.js", "host: the side arrows clear of the slider strip (their whole length and glow)",
        "    const cx = (side === 'L' ? IS_ZONES.sideX : 1 - IS_ZONES.sideX) * this.W;",
        """    const strip = IS_HOST.strip * isVW() - ($('stage').offsetLeft || 0);
    const sx = Math.max(IS_ZONES.sideX * this.W, strip + (IS_ZONES.len / 2 + 0.07) * H);
    const cx = side === 'L' ? sx : this.W - sx;""")
    src("idol-stage.html", "host: controls and HUD clear of the left strip and the corner buttons",
        '<link rel="stylesheet" href="idol-stage/fandom.css">',
        '''<link rel="stylesheet" href="idol-stage/fandom.css">
<style>/* TutoBits host (the export's patch): left strip 13vw, corner boxes 12vw x 20% */
  /* the show's first layout: closed screens and the closed popup stay out of it (a hidden iframe never laid out) */
  .screen, #popup:not(.open) { content-visibility: hidden; }
  body[data-phase=hub] #scrHub, body[data-phase=wardrobe] #scrWard, body[data-phase=map] #scrMap,
  body[data-phase=picker] #scrPicker, body[data-phase=lesson] #scrLesson, body[data-phase=obCreate] #scrCreate,
  body[data-phase=obMembers] #scrMembers, body[data-phase=fanMake] #scrFanMake,
  body[data-phase=obName] #scrIdentity, body[data-phase=obLogo] #scrIdentity { content-visibility: visible; }
  #cHud, #mapTop { left: calc(13vw + 2cqh); right: calc(12vw + 2cqh); }
  #hubTop { left: calc(13vw + 2cqh); right: calc(12vw + 2cqh); flex-wrap: wrap; row-gap: 1.6cqh; }
  @media (max-aspect-ratio: 3/2) { #hubTop { left: calc(13vw + 2cqh); right: calc(12vw + 2cqh); } }
  #nameTag, .homeBtn, #crName, #hubLogo, .fanClub { left: calc(13vw + 3cqh); }
  #obSteps { left: calc(13vw + 2.4cqh); }
  body[data-phase=obCreate] #obSteps { left: auto; right: calc(12vw + 76cqh); }
  @media (max-aspect-ratio: 2/1) { body[data-phase=obCreate] #obSteps { left: calc(13vw + 2.4cqh); right: auto; top: 12.5cqh;
    flex-direction: column; align-items: flex-start; } }
  #wardIdols { left: calc(13vw + 17cqh); }
  #mapCard, #wardPanel, #crPanel, #mbNext { right: calc(12vw + 3cqh); }
  #wardCats, #crCats { right: calc(12vw + 60.5cqh); }
  #wardCoinPill { right: calc(12vw + 76cqh); }
  #wardTheme { left: calc(13vw + 3cqh); right: calc(12vw + 76cqh); }
  #idPanel, #fmPanel { right: calc(12vw + 4cqh); }
  #idPreview, #fmPreview { left: calc(13vw + 4cqh); width: max(20cqh, calc(100cqw - 70cqh - 10cqh - 25vw)); }
  #pickPanel { left: calc(50% + 6.5vw); width: min(150cqh, calc(87vw - 4cqh)); }
  @media (max-aspect-ratio: 3/2) {   /* 4:3: a slimmer items panel; the idol chips stacked under the home button */
    #wardPanel, #crPanel { width: 46cqh; }
    #wardCats, #crCats { right: calc(12vw + 50.5cqh); }
    #wardCoinPill { left: calc(13vw + 12cqh); right: auto; top: 3.6cqh; }
    #wardIdols { left: calc(13vw + 3cqh); top: 13cqh; flex-direction: column; align-items: flex-start; }
    #wardTheme { right: calc(12vw + 66cqh); }
  }
  #popup { padding: 0 12vw 0 13vw; box-sizing: border-box; }
  #popBox { min-width: min(70cqh, calc(75vw - 4cqh)); max-width: calc(75vw - 4cqh); }
</style>''')


def main():
    assets = [r for r in ASSETS if r['action'] != 'audio' or shutil.which('ffmpeg')]
    if len(assets) < len(ASSETS):
        print('! ffmpeg is not on PATH: audio rules left out')
    cfg = {"_usage": "generated by make_config.py: edit that, not this", "page": PAGE,
           "assets": assets, "runtime_paths": RUNTIME_PATHS, "source_patches": SOURCE_PATCHES, "patches": PATCHES,
           "cap": 8000000}   # before post_pack.py, which packs the data URIs and holds the 5,000,000-byte cap
    with open(HERE / 'export_config.json', 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(cfg, indent=1, ensure_ascii=False) + '\n')
    print(f'export_config.json: {len(SOURCE_PATCHES)} source patches, layout {"on" if LAYOUT else "off"}')


if __name__ == '__main__':
    main()
