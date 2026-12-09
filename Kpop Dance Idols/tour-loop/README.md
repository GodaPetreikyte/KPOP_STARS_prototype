# tour-loop.html — Tour Loop: the game's concert loop, cut down for TutoBits

Run `Prototypes/tour-loop.html` (double-click it). Paths here are relative to `Prototypes/`.

A playable version of the loop the Unity game has today (Design hub, *Main game loop*), cut to fit a
TutoBits upload: no onboarding, no player character, no Vocal Practice, no fan gifts, no tour map.
Luna, Mina and Sora are the group. Coins (spent in Style) are the monetization point; the player level
unlocks songs.

**Hub → Style each idol (hair, make-up, outfit) + Dance Practice (learn moves) → Dance Routine (fill the
steps) → Go Live (pick a song, perform) → results → next city, prep starts fresh.**

## Screens

Every room is decoded once at boot and kept (`TlUI.preloadRooms`), so a screen switch swaps the room in
the same frame with no blank or stale frame (a room decoded on demand flickered on phones). Only the
Live Show's stage has a shade (12 %), shown and hidden in that same frame; Dance Practice and Dance
Routine have none (their 35 % shade, faded over 0.3 s after the room had already swapped, read as a
flicker).

- **Hub** (the daylight lounge, `generated/hub_room_daylight.png`, as idol-debut's home): the three idols
  stand on the floor in front of the rug, placed in the room image's own coordinates (`TL_HUB_ROOM`)
  through the cover fit the room is drawn with, so their feet stay on its floor at every aspect; the
  group is centred in the room the right panel really leaves (`hub.js` measures the panel) and on narrow
  screens closes up to 0.34 of her height (`TL_HUB_MIN_GAP`) before it shrinks; there the panel scales down
  too (`--hz`, under ~29:20 of stage).
  Under each idol her name plate (gold, with a star, once she is stage ready); beside her head a column
  of her three styling icons on a small panel (hair, make-up, outfit; dim until styled for this concert,
  then ticked) and a star in the theme's colour while she wears the city's theme. Tap an idol or her
  plate to style her; tap an icon to open that category. The right panel: the city's banner (city name
  and stop on a chip over it), the concert's name in the theme's colour, "Bonus: wear THEME", then
  three buttons of one size: Style (opens on the idol with the lowest readiness, the first in the lineup
  on a tie; says who and how far), Dance Practice (NEW while an unlocked lesson is unopened) and Dance
  Routine (its steps, ticked when full; icon: the three idols' outlined silhouettes); then Go Live, the
  big main button, locked ("Get ready") until every idol is 3/3 and every routine step is filled (a
  locked press shakes it "no" and points at what is missing: Style, else Dance Practice, else Dance
  Routine bounces inside a pulsing glow ring while the hint hand taps it twice, about 3.8 s; for Style
  the least-ready idol's unstyled icons pulse too).
  `__game.hubOverlaps()` lists overlapping rects (plates, icon columns, bodies, panel, HUD): none at
  4:3, 16:9 or 21:9.
- **Style** (`Assets/Sprites/Backgrounds/Style/style_room_outfit.png`): all three idols on stage as a
  carousel: the one being styled in front, centred, full brightness; the other two a step behind her,
  smaller, left and right, dimmed (close up for hair and make-up they stand in closer, partly behind
  her). Picking another (her chip, or a tap
  on her) rotates the lineup, everyone easing to their new place in about 0.4 s. **Swiping** on the stage
  (not the item panel) turns the lineup with the finger; let go past 30% of a step, or with a flick,
  and it settles on the next idol that way, else it springs back; a press that moves less than 1.6 cqh
  is still a tap. Each idol's place is one number round the carousel (front, a side, behind in the
  middle), so the one going round passes behind the others. Tabs Hair / Make-up /
  Outfit on the left, idol chips (her baked face + name; a star once stage ready) on top, the item grid
  in the right panel, the next concert bottom left (just the city banner with its name, and "Wear" the
  theme: its colour and word). The camera closes on her face for hair (2.1x) and
  make-up (2.6x) and pulls back to her whole body for outfits, moving the idol and the room together.
  Cards as in the Unity Style scene: just the item's art (a haircut, an eyeshadow and blush on a face
  swatch, a top over its skirt, never her face); the worn one ringed in pink on the card's own box (an
  inset ring, so it cannot sit off the card) with a tick badge; a coin ribbon across the bottom while
  the item is not yet the group's (a coin chip over the card's bottom edge; a can't-afford shake turns
  it red only while it plays); items in the theme with a star in the theme's colour. The first card
  is her own hair / make-up / outfit, baked from the rig (see Generated files); her hair is shown on her
  faceless head (so Luna's side ponytail hangs from it instead of floating). Any pick marks that category styled (Unity
  `StyleController.MarkStyled`); tapping what she wears takes it off. An item is bought on its first tap
  for the whole group (Unity `WardrobeShop.TryBuy`); without enough coins the price shakes red and the
  coin counter shakes (no popup). **Becoming stage ready** (about 1.6 s, a tap ends it): a white flash
  and a ring in the theme's colour expand from her, her three
  category icons fly from their buttons into a big star that stamps over her head with an overshoot,
  stars, sparkles and confetti rise round her and stream from the top corners, she cheers; the ready
  star pops onto her chip. Its pieces are short-lived elements on small layers, no filters.
- **Dance Practice**: the lesson picker is ours (Unity's three lessons, each unlocked by its song's
  level, `DanceLessonRules`). The lesson is **move-sketch's mechanic, its scripts copied unchanged into
  `tour-loop/ms/`** (`consts`, `shapes`, `audio`, `pad`, `idols`, `game.js`), on move-sketch's daylight
  studio with its camera (close on Mina's arms, hips, face; the whole band for the legs; the room
  zooming with it). Each of the lesson's three moves is taught in **two drawings**: UPPER (arms and head
  together, the arms' drawing) and LOWER (body and legs together, the legs' drawing). Move-sketch's rules
  since 2026-12-03: the line is up at once and the player may draw straight away; a heart's tutorial
  draws it on the next bar line, then the heart keeps going round it, and with no touch for 12 beats
  the tutorial plays again. Drawing is not timed: a line is learned once traced to its end (lifted
  early: ALMOST!, given after 3 tries), and scores by the try it took (1, 0.75, 0.5, 0.35), the stars
  from that share. The idols learn both parts,
  and after LOWER a short showcase of the whole move (about 3 s); then the next move. **Pacing** (now only the
  heart's speed and the idle wait, as nothing is timed): a dot every 2 song beats on every song (`grid` 1 in `TL_SONGS`): 1.08 s on Mirror Mirror (First
  Steps), 0.91 s on Three Hearts (Idol Classics), 0.9 s on Dance Idol (Power Combo, level 3). The pairing is done by
  wrapping move-sketch's `MsIdols.setPart` / `setDance` and `MsGame.toFull` while a lesson runs; they
  are put back on leaving. **Learned parts dance faster** than move-sketch's: one move per 6 song beats
  (`TL_LESSON_LIVE_BEATS`, a bounce on every beat; move-sketch's 12 in half-time looked slow), about
  1.3x the clip's speed on Mirror Mirror and 1.6x on the others, by wrapping `MsIdols.sharedPoses` on a
  faster beat (a line being drawn still scrubs over 12 beats). No builder: each
  move's dance is fixed in `TL_MOVES[id].parts` (seven are one move-sketch clip whole, Bang Pumps and
  Body Roll fixed mixes). The lesson panels show the three moves (current, ticked), move-sketch's
  two part chips (UPPER, LOWER: icon over label) and the dance score. The hint hand glides to the
  line's start, presses and holds, traces the whole line with a dotted trail appearing behind it, lifts
  and fades, then again. The lesson is danced to its own song (Mirror Mirror 111 bpm, Three
  Hearts 132, Dance Idol 133: move-sketch's beat grid retuned to it). Stars: the share of the best dot
  score (move-sketch's 0.4 / 0.65 / 0.85), at least 1. Finishing teaches the 3 moves for good and pays
  10 XP per star not earned on that lesson before.
- **Dance Routine** (the image generator's daylight studio, `generated/k-pop_dance_studio_daylight_01.png`):
  the band bigger, filling the room between the two panels above the steps (on narrow screens it closes
  up, then shrinks, so nobody stands behind a panel); the 9 moves (each shown as Mina's outlined
  silhouette in the move's pose) (learned ones tappable),
  the 5 steps (open by learned count: 3 → 3 steps, 6 → 4, 9 → 5). Tapping a move fills the first empty
  step, tapping a step clears it. Randomize, Test Play, Done.
- **Live Show** (Unity `LiveShowController`, `LiveShowConfig`; the show itself is **idol-debut's**, copied
  from `idol-debut/showui.js`, `showfx.js` and its SHOW UI CSS as its README's "Porting the show"
  describes, prefixes renamed `Tl…` / `tl…`, not loaded by path): song picker (by level), count-in,
  then the rest of the song's loop (59-64 s, so the finale lands on the music's end; `?showsec=N` sets
  it) on idol-debut's bright stage (`generated/k-pop_bright_live_show_stage.png`; the idols stand on
  its floor ellipse, `TL_STAGE_ROOM`, mapped through the room's cover fit at every aspect, narrowed so
  the band stays clear of the rails). No crowd characters; the crowd shows only as its wishes (the emote
  bubbles along the bottom were removed on 2026-12-04, as idol-debut has none).
  - **Dancing in step**: one routine clock for the band (each move at its own length, everyone starting
    it together); an idol back from a solo rejoins the move at the band's time.
  - **Formations** (left rail) and **effects** (right rail), idol-debut's buttons: each rests 2.5 s
    after a press (a shade drains from it), locked ones show a padlock (a shake and "Level N" on a tap).
    Effects: idol-debut's stage lights with the screen-edge glow, lasers, confetti from the stage's
    front corners (steep and fast, into the upper third), **blue** flame jets (taller than idol-debut's), sparkler fountains, and a Camera
    button (close-up, whip or push). The effects are drawn on two canvases through the camera, at spots
    fixed on the stage floor, so they move with the stage. Opened by player level (prototype; Unity
    has Line, Arrow, V Shape, confetti, flames, lights):

    | Level | Formations | Effects |
    |---|---|---|
    | 1 | Line, Arrow, V Shape | Lights, Confetti, Flames |
    | 2 | Stairs | Lasers, Camera |
    | 3 | Huddle | Sparklers |
    | 4 | Wide | |
  - **Drag an idol** anywhere on the stage floor (clamped to the ellipse; her size and draw order follow
    her depth); she keeps dancing in step; the formation becomes free; the camera holds still while she
    is dragged. A press without a drag is a solo.
  - **Crowd wishes** (idol-debut's "FANS WANT" box): an open formation or effect with a timer ring (7 s;
    the first at 4 s, then every 7-10 s, none in the last 15% of the show). The hint: that button glows,
    the bubble has a pink arrow nudging toward its rail, and move-sketch's hint hand presses on it with
    a ripple (mirrored on the right rail).
  - **Hype**: idol-debut's harder meter (`TL_SHOW.meter`). A press gives a little (formation 0.045,
    effect 0.04, drag or solo 0.015), less for the same button again (gain / (1 + 0.35 x presses before));
    presses, drags and the drift from dancing never take it past 0.55, under the second socket (0.6).
    Only a granted wish goes past (+0.28): the wishes are the way to 3 stars. It cools at 0.04/s after
    2.5 s with nothing done. Gains and fans are times the theme bonus (the cap is not). The sockets stay
    dim until the hype reaches them. Stars at the finale come from the show's **average** hype against
    `TL_SHOW.starThresholds` (0.2 / 0.4 / 0.6), so XP (+25 a star) and coins follow. Big moments at 50%
    and 90% of the show: confetti and a "BIG MOMENT!" pop.
  - **The camera** (idol-debut's): every shot is framed from where the idols stand. In the wide shot the
    highest head is 14% of the screen under the HUD's time bar and the feet near the bottom; the calm
    shots (one per 16 beats: wide, a push-in, a little left, a little right) zoom from that, and so do
    the Camera button's moves (a close-up on one idol, head to waist, her face in the middle; a whip pan;
    a deeper push-in). The stage image always covers the screen; where that would push heads under the
    HUD (a very wide screen) the idols are sized smaller and the camera zooms in less. No beat pulse.
    Top HUD: the city with a pin, the hype bar, the fan count; the time bar just under the hype bar.
  - **Home** mid-show stops everything: effects, canvases, edge glow, the wish, music; the Hub
    shows none of it.
- **Results**, written once at the finale (Unity `ConcertCompletion`): +25 XP per star, +5 coins per 100
  fans, the next city, styled flags and routine reset. The popup is a headline, the stars, fans / XP /
  coins as icons and numbers, and one button showing the next city's banner. Leaving mid-show writes
  nothing. **Level up**: the Hub's level star (Unity `hub_icon_level_star`, `level.webp`) big, the new
  level inside it, popping in over turning rays with a shine across it, then the song it opens.
- **Tours**: Asia Dream Tour (Seoul, Tokyo, Shanghai) → World Star Tour (Paris, London, New York) →
  Starlight Tour (Sydney, Seoul at night, Tokyo) → again; each city with new random themes. **This differs
  from Unity**, whose one tour is Seoul → Tokyo → Bangkok repeated: the prototype uses the cities the
  generated city banners exist for (there is no Bangkok banner).

## Rules and numbers

Ports of the Unity code in `rules.js` (`ConcertSchedule`, `ConcertReadiness`, `RoutineSlotRules`,
`DanceLessonRules`; hype is idol-debut's meter in `showui.js`); numbers in `consts.js`, each block marked with the Unity asset it came
from. Unity starts at 0 coins; the prototype gives 100 (`TL_START_COINS`).

Wardrobe (about 1.2 MB): 8 hairstyles (3 free), 5 make-up looks (eyeshadow + blush, 1 free), 8 outfits
(top + skirt + shoes; one free, a cheap Butterfly one, one per stage theme). Prices are Unity `WardrobePriceConfig`'s.

**Hint hand** (`TlHand` in `ui.js`, Web Animations): a tap glides in on an ease-in-out, presses
(shrinks, a ring ripples out from the fingertip), springs back with a little overshoot, lingers and
fades, then pauses and loops; a drag presses and holds at the start, traces the path with a dotted
trail, lifts and fades.

## Controls and switches

Tap everything; in Dance Practice press on the big dot and draw along the line. Home (top left) goes
back to the Hub. On the Hub the gear (top left) opens Settings: Music and Sound FX switches, saved
(`sound` in the save) and applied as the music / sfx group gains in `audio.js` (move-sketch's lesson
sounds go through the same groups; the song clock runs on when muted). URL: `?reset`, `?coins=N`, `?level=N`, `?learned=all`, `?ready`,
`?screen=hub|style|practice|routine|show`, `?autoplay[=miss]` (plays the whole loop after one tap;
in the show `&nowish` never presses the wished-for button and `&fail` presses nothing;
menus are pressed through `elementFromPoint` like a finger, and a covered button is logged in
`__game.errors`), `?speed=N`, `?showsec=N`, `?debug`. Save: localStorage `kpopTourLoop.v1`, owned by
`save.js`.

## Not built

Vocal Practice, fan gifts, the tour map, bio cards, the Hub progress reveal, drag-to-reorder in the routine, jackets/pants/accessories as separate items, volume sliders (only on/off). The
Routine and Live Show play each move's arms clip, so the two mixed moves look a little different there
than in practice.

## Files

| File | What |
|---|---|
| `consts.js` | numbers and names, with their Unity sources; the moves' move-sketch dances; the lounge's floor |
| `rules.js` | the Unity rules ported |
| `save.js` | the one save owner |
| `audio.js` | the looping songs and synthesized sounds (one AudioContext, shared with move-sketch's audio in lessons) |
| `idols.js` | the three idols on one Spine overlay: placement, clips, looks |
| `ui.js` | stage size, rooms per screen and their zoom, HUD, pop words, hint hand, popups, move glyphs |
| `fx.js` | confetti and sparkles |
| `hub.js`, `style.js`, `practice.js`, `routine.js`, `show.js` | the screens (`practice.js` bridges move-sketch's lesson) |
| `showui.js`, `showfx.js` | idol-debut's show UI (rails, cooldowns, wishes, hype meter) and effects (lights, lasers, confetti, flames, sparklers), copied and renamed |
| `main.js` | boot, switches, frame loop, input, level-up popup, autoplay, `__game` |

## Reused art and sound (sources)

- Idols: `Assets/SpineAssets/kpop_char/` → `assets/idol-bundle.js`; runtime `ribbon-dance/vendor/`.
- Wardrobe: `Assets/Sprites/Hair/`, `MakeUp/`, `DressUp/`, `UI/Style/HairIcons/` → `assets/looks.js`.
- The coin (everywhere: HUD, price chips, rewards): the Unity coin with its embossed star, cut from
  `Assets/Sprites/UI/Hub/hub_coin_bar.png` → `assets/ui/coin.webp`.
- City banners: `generated/city_banners.png` (2 x 4 sheet) → `assets/city/<city>.webp`.
- Move icons and the Dance Routine icon: baked from the rig (`pose_<move>.webp`: Mina at the widest moment
  of the move's clip; `routine3.webp`: the three idols standing), as outlined white silhouettes.
- Rooms: lounge `generated/hub_room_daylight.png` → `assets/bg/lounge.webp`; `Assets/Sprites/Backgrounds/`
  `generated/k-pop_dance_studio_daylight_01.png` → `studio1.webp` (Dance Routine), `Style/style_room_outfit.png` → `style.webp`,
  the bright stage `generated/k-pop_bright_live_show_stage.png` → `stage.webp` (Live Show, as idol-debut's
  debut); the dance studio `ms/assets/dance_studio_daylight.webp` (move-sketch's, copied).
- UI: `Assets/Sprites/UI/Hub/` (category icons, dance practice, singing mic for Go Live, star, level, lock,
  pin), `UI/Style/` (home, check badge), `UI/LiveShow/icon_effect_*`,
  `Sprites/Effects/LiveShow/fx_light_beam.png` (the stage lights' beam),
  `UI/DanceRoutine/Moves/*` → `assets/ui/*.webp`. Idol faces: `spotlight-mix/assets/faces/` by path.
- Dance Practice: move-sketch's scripts and assets are **copied** into `tour-loop/ms/` (2026-12-02, from move-sketch as it
  was then), so later changes to `move-sketch/` don't reach this page. Update the copy on purpose, if ever.
  The copy: `ms/consts.js`, `shapes.js`, `audio.js`, `pad.js`, `idols.js`, `game.js`, `ms/assets/leg-fit.js`,
  `icons.js`, `drawings.js`, `dance_studio_daylight.webp`; `tools/tour_loop_bake.js` reads `ms/consts.js`.
  Since 2026-12-02 the copy's drawings are move-sketch's symbols (a heart, an 8, a spiral, a crown ...)
  fitted to this copy's own moves, which did not change (each one whole loop clip over 12 beats): they
  are `ms/assets/drawings.js`, written by `node tools/move_sketch_drawings.js --ms tour-loop/ms` (each drawing
  covers 8 beats inside its move, as this copy doesn't wrap the scrub round the move's end); `ms/shapes.js`
  is move-sketch's again (rounded corners for the zigzag). The same file serves both loop prototypes.
- Dance Routine and the Live Show play the move clips 1.45x (`TL_DANCE_SPEED`, ~2.9 s a move; move-sketch's
  moves went to ~1.5x the same day). Dance Practice keeps its tempo.
- Songs (since 2026-12-03, levels 1-3): **Mirror Mirror** (111 bpm), **Three Hearts One Beat** (132)
  and **K-Pop Dance Idol** (133), `Assets/Audio/Music/KPD-soundtrack-*-full.ogg`, cut by
  `tools/make_loop_music.py` into `tour-loop/assets/music-bundle.js` (mono Ogg, 1.8 MB with the Hub's
  `main` placeholder loop). Each is a loop of whole beats starting on a beat at 0 s: Three Hearts cut at
  its section change at 1:00 (132 beats) and Dance Idol at 1:05 (144 beats), both seamless by ear;
  Mirror Mirror (112 beats, 1:00.5) has no seamless point there and fades over its last 2 bars, with
  0.4 s of silence in front so its first beat (a quarter beat into the file) lands on 0. Picked from
  rendered seams; Hip Pop's seamless point is 98 beats (half a bar over), so it lost out. The old
  placeholders (Dance Battle, Room Groove, Jump Up!) are gone. Emotes `live-show/assets/emotes/`, font
  `live-show/assets/fonts/`, hint finger `piano-vocal/assets/ui/hint_finger.png`, by path.

## Generated files

`python tools/make_tour_loop_assets.py [--assets <Unity Assets folder>]` (Python + Pillow, and Node for
the bake) writes `tour-loop/assets/`. The "her own" Style cards are baked from the rig: it runs
`tools/tour_loop_bake.js` (each idol in her own skins, setup pose: the triangles of her hair slots, her
eyeshadow slots, her clothes slots without shoes) and rasterizes them from the atlas page; her hair
card is the back hair, her head and ears (eye holes filled with skin), then base and bangs. The move
and routine icons are outlined silhouettes made from one clean mask: the figure's coverage rendered
from the atlas alpha only (fast), thresholded, small blobs dropped and holes filled (scipy), then a
round outline grown from it, smoothed, and only then scaled down. The tool needs Pillow, numpy and
scipy, and Node; it takes a few minutes (the colour cards still render triangle by triangle). City
banners are cut from their sheet by measured boxes with a rounded mask. Sizes (2026-12-01): `idol-bundle.js` 3.1 MB, `looks.js` 1.0 MB, rooms 0.3 MB, UI
0.1 MB, city banners 0.1 MB; `looks.js` 1.3 MB since the extra items. With everything loaded by path the page is about 6.9 MB.
`node tools/move_sketch_drawings.js --ms tour-loop/ms` rewrites Dance Practice's drawings (`ms/assets/drawings.js`).

## Code review (2026-12-02)

`html-games:web-game-code-review` over `tour-loop.html`, `tour-loop/*.js`, `tour-loop/ms/*` (copied from
move-sketch, read lightly), `tools/make_tour_loop_assets.py` and `tools/tour_loop_bake.js`. Checks:
`check_scripts.py` (load order ok), ESLint (clean after one fix), the TypeScript check (65 findings, all
known noise, nothing acted on: `Element` from `children` / `querySelectorAll` lacking `style`, `onclick`,
`dataset`; mixed tuples in `hubOverlaps()` and the beam table; numbers given to `setAttribute`;
`webkitAudioContext`; the Spine element's `rawData`, `whenReady`, `overlay`; `window.__game`; and
`SPINE_IDOL_RAW` in `ms/idols.js`, whose `init()` tour-loop never calls) and `headless_check.py`
(clean after the first fix). Then the checklist.

Fixed:
- **Critical:** `main.js` `resize()` called `TlPractice.layout()`, which does not exist, so every window
  resize threw (the file:// check's only console line) and `TlRoutine.layout()` after it never ran.
  Dance Practice lays itself out every frame; the call is gone.
- **Important:** a save from an older build loaded as it was, so a field added since (make-up in
  `looks` and the styled flags, `seenLessons`) read `undefined`. `TlSave.withDefaults` fills every
  missing field from the defaults, per idol too (checked: a level-2 save without make-up or
  `seenLessons` kept its level and flags and gained the missing ones; no errors).
- Two calls passing an argument their function ignores (`TlRoutine.tick(dt)`, `celebrate(el)`).
- `tools/tour_loop_bake.js` used Node's `__dirname` without declaring it to the page lint config.
- Two generated icons nothing used (`routine.webp`, `sparkle.webp`, 9 KB): dropped from the generator
  and deleted.

Left, and why:
- The font is an `@font-face` rule with a file path (`live-show/assets/fonts/Fredoka-500.ttf`), which
  the offline rules advise against. Chrome loads it from file:// (`document.fonts`: loaded) and every
  prototype here shares it; the single-file export would inline it as a data URI.
- Cosmetic timers on `setTimeout` (crowd bubbles, the hub hint hand, result-star sounds, a celebration
  burst, autoplay presses): each checks its screen is still up, none is game time.
- `practice.js` wraps move-sketch's `MsIdols` / `MsGame` functions while a lesson runs: a deliberate
  bridge onto copied code, restored when the lesson ends.
- Many layout literals (cqh sizes, shot zooms) sit inline or in per-file constants, without a source:
  they are tuned by eye on screenshots, as the README's playtest rounds record.

After the fixes: the four checks again (load order ok, ESLint clean, the same 65 known TypeScript
findings, file:// clean), and `?reset&autoplay&speed=4&showsec=25` from the publish copy below: tour 1
and Sydney (seven concerts), level 5, no errors.

## Shared build (artifact)

claude.ai artifact (private until shared from its Share menu): https://claude.ai/artifact/W6KpF9vuDeRoKX8k5Cuyka

The page loads exactly these 85 files, 7,535,367 bytes, paths relative to `Prototypes/` (the publish
root); the `files` map publishes each at its own path. Proved 2026-12-02 by copying only these into an
empty folder and playing it there: from file:// at 2100x900, `?reset&autoplay&speed=4&showsec=25` ran
tour 1 and Sydney to level 5 with no `LOADFAIL`, the font loaded and no errors; served over HTTP at
1024x768, the network log held 82 of them (the two banners for cities it did not reach, `seoul2` and
`sydney`, are the rest) and nothing outside the list but the browser's `favicon.ico`. Within the
artifact limits: the largest file is `tour-loop/assets/idol-bundle.js` (3.2 MB; 16 MB per file), 84
files and 7.5 MB in one publish (255 and 64 MB).

- `tour-loop.html`, `tour-loop/*.js` (15), `tour-loop/assets/**` (43: `idol-bundle.js`, `looks.js`, `music-bundle.js`,
  4 rooms, 8 city banners, 28 UI icons), `tour-loop/ms/*.js` (6) and `tour-loop/ms/assets/` (`icons.js`,
  `leg-fit.js`, `drawings.js`, `dance_studio_daylight.webp`);
- from other prototypes, by path: `ribbon-dance/vendor/spine-webcomponents-4.3.13.min.js`, `piano-vocal/assets/ui/hint_finger.png`, `live-show/assets/fonts/Fredoka-500.ttf`, `spotlight-mix/assets/faces/purple.png`, `spotlight-mix/assets/faces/pink.png`, `spotlight-mix/assets/faces/blue.png`, `live-show/assets/emotes/bubble.png`, `live-show/assets/emotes/heart.png`, `live-show/assets/emotes/happy.png`, `live-show/assets/emotes/hearteyes.png`, `live-show/assets/emotes/cool.png`, `live-show/assets/emotes/laugh.png`, `live-show/assets/emotes/crown.png`, `live-show/assets/emotes/mic.png`, `live-show/assets/emotes/meh.png`, `live-show/assets/emotes/sleepy.png`.

Rebuild the list after adding a file the page loads, and prove it again the same way.

| Date | Version | What changed |
|---|---|---|
| 2026-12-02 | 1 | First publish, after the code review |
| 2026-12-02 | 2 | Move-sketch's symbol drawings in Dance Practice (`ms/assets/drawings.js`, the 85th file), Dance Battle back to a dot every 2 beats, Routine and Live Show dances 1.45x. Proved again from a copy of only the listed files: `?reset&autoplay&speed=4&showsec=25` to level 4, no `LOADFAIL`, no errors, the font loaded |
| 2026-12-03 | 3 | Move-sketch's new tracing rules in Dance Practice, the locked Go Live hint, the songs from this page's own `assets/music-bundle.js` (idol-balance's bundle removed from the artifact). Checked locally: `?reset&autoplay&speed=3` through two lessons to level 2, no errors |
| 2026-12-03 | 4 | The new songs (Mirror Mirror, Three Hearts, Dance Idol; `tools/make_loop_music.py`), each Live Show lasting its song's loop. Checked locally: `?reset&autoplay&speed=4` to level 4, no errors |
| 2026-12-04 | 5 | Fewer crowd bubbles in the Live Show (at most 4 at once, smaller bursts, 60% fewer random ones). `node --check` only, not played |
| 2026-12-04 | 6 | Rooms decoded at boot (no flicker on a screen switch); no dark shade on Dance Practice and Dance Routine, the Live Show's shade switched with its room; learned parts dance one move per 6 beats instead of 12. Checked in Chrome: each room decoded when it swaps in, an autoplayed lesson into its second move with no errors, learned parts at ~1.3x clip speed on Mirror Mirror |
| 2026-12-04 | 7 | The Hub lays the group out against the panel's real edge, the icon columns closer to the idols and the idols closing up (to 0.34 of their height) before shrinking on narrow screens, where the panel scales down too; no crowd bubbles in the Live Show (9 emote images removed from the artifact). 3 files updated (`tour-loop.html`, `hub.js`, `show.js`). Checked in Chrome: the Hub at 2.1:1 and 4:3, a lesson starting, every screen through the Live Show's results |

## TutoBits export

`python tools/build_tour_loop_single.py <out.html>` (Pillow, Node, and ffmpeg on PATH or from
`pip install imageio-ffmpeg`) builds the single-file upload: 4,834,618 bytes on 2026-12-04 (cap 5,000,000; a
plain inline is ~7.9 MB). Upload files, titled "Prod2 K-Pop Tour Loop", are in `tour-loop-release/`; the check
adapter is `tools/tour_loop_host_adapter.mjs` (each screen opened through its entry point, the Live Show
played to its results), the kit frames come from `tools/tour_loop_kit_shots.mjs`. Shared steps with
idol-debut's exporter are in `tools/single_file_tools.py`; encodes are cached by their input (a first build
takes ~3 minutes, then seconds, the same bytes).
- **Rig** (3.2 MB -> 0.87 MB in the page). The skeleton keeps only the clips this page plays (`idles/`,
  `kpop pose one shots/`, `kpop dance moves loop/`: 72 of 227 animations, 1,420,380 -> 441,136 bytes); a new
  clip from another folder must be added to `KEEP_ANIMS`. The atlas page keeps only the regions the drawn skins
  use (the body and each idol's eyes, hair and clothes: 95 of 412 regions; the wardrobe templates are
  retextured with the looks' own images and never sampled), the rest made transparent: 954,660 -> 190,278 bytes.
  A look that starts drawing another skin's regions must be added to `DRAWN_SKINS`.
- **Music** as mono Ogg Vorbis at a lower bitrate, the same lengths: the songs at 32 kb/s (libvorbis's floor
  at 44.1 kHz), the Hub's menu loop at 24 kb/s resampled to 22.05 kHz (1.36 -> 0.98 MB raw). Not Opus: an
  Opus build left Dance Practice stuck on a device that did not decode it (the lesson waits for its song).
- **Images** (rooms, city banners, UI, the looks' parts) re-encoded at WebP q75 where that is smaller.
- **Hidden load.** The rooms' `decode()` never settles in a `display:none` iframe and held the boot; each room
  now also counts as ready at its `load` event. Layout uses a 1280x720 stand-in while hidden.
- **Host zones.** The stage starts right of the slider strip (13 %), the room and the idols' layer still run
  under it. The level and coin pills and the Hub's panel stand left of the close X / like heart; the show's
  effect rail moves in whole; the show's top bar and Dance Routine's step row scale down on narrow stages
  (container queries). At 6:5 the Live Show's left idol stands partly behind the formation rail.

## Checks

- `node --check tour-loop/*.js`; `check_scripts.py tour-loop.html` (load order, move-sketch's names
  included) → ok.
- After the seventh playtest round (2026-12-02):
  - Style swipe, pointer sequences hit-tested on the stage at 16:9, 4:3 and 21:9: a slow swipe of 40% of
    a step turned to the next idol, 12% sprang back, a 6 cqh flick turned to the previous one, 80% the
    other way; a press without a move still brought the idol behind forward; mid-swipe the third idol
    passes behind (screenshot); the item panel still takes its own taps.
  - Show camera, each of wide, push, left, right, close, whip and deep forced and settled, at 1600x720,
    1024x768 and 2100x900: the highest head 0.142 of the screen under the time bar (its bottom at
    0.126) in every one, the stage image covering the screen in every one.
  - Hype at `?autoplay&speed=4` (a button every 1.4-2.8 s), four shows each: granting wishes -> average
    0.74-0.85, 3 stars (75 XP); `&nowish` -> peak 0.55, average 0.39-0.46, 1-2 stars; `&fail` -> 0,
    0 stars. The wish hint at a confetti wish: arrow to the right, the hand mirrored on Confetti.
  - Lessons at speed 1 with autoplay, start to results: First Steps 185 s (a dot every 0.5 s), Idol
    Classics 135 s (0.86 s), Power Combo 135 s (0.75 s).
  - Level Up popup at the three sizes (screenshots): the star 24 cqh with the level in it, over the popup's top edge.
- idol-debut's show ported (2026-12-02), at 16:9, 4:3 and 21:9: both rails start at the same height,
  clear of Home and the HUD; a hit-tested drag freed the formation and held the camera still, after it
  the three idols were on the same clip at the same time; V Shape rested after a press; locked Sparklers
  shook; Home mid-show left the Hub with no canvas, glow, bubble, wish or effect particle and the Hub
  music. `gpu_profile.mjs` (854x393 at 2.75x): 35 ms/s GPU with nothing firing, about 250 ms/s while
  lights, lasers, confetti and flames all run at once. `?reset&autoplay&speed=4&showsec=25`: Seoul,
  Tokyo, Shanghai, Paris, London, level 4, no errors.
- Live Show rework (2026-12-02), at 16:9, 4:3 and 21:9: a hit-tested drag of Luna (press on her body,
  ten moves, release) set her spot and freed the formation, the camera held still meanwhile; after it
  all three idols were on the same clip at the same time; a press without a drag started a solo; a
  second Lights press inside its 2.5 s rest changed nothing; Sparklers showed locked at level 1; a wish
  answered gave +0.12 hype (times the theme bonus); no page scroll, no errors. `?reset&autoplay&speed=4&showsec=25`:
  one tour plus Paris and London, level 4, 7 wishes made, 7 answered, no errors. `gpu_profile.mjs`
  (854x393 at 2.75x): the show 45 ms/s GPU with nothing firing; about 260 ms/s for the seconds lights,
  lasers, confetti and flames all run at once (a screen-blend on the light beams first made the room
  repaint every frame; the beams now have no blend mode and the room its own layer in the show).
- After the fifth playtest round (2026-12-02): Hub idols about 13% bigger at 16:9 (7% at 4:3, where
  the row is fitted to the room the panel leaves); `hubOverlaps()` and `routineOverlaps()` empty at
  16:9, 4:3 and 21:9; in Style's close-ups the two behind stand in close, partly behind the front idol;
  the coin in the HUD, the price chips and the results popup is the same `coin.webp`;
  `?reset&autoplay&speed=4&showsec=15`: one tour plus Paris, London and New York, level 3, no errors.
- After the fourth playtest round (2026-12-02): the move icons and the Dance Routine icon, zoomed 3x on
  dark and light: no specks or seams. `hubOverlaps()` empty at 16:9, 4:3 and 21:9 with the new panel.
  Style: the Style button opens Luna (least ready); a hit-tested tap on the idol behind on the right
  brings her forward (the lineup's brightness 1 / 0.45 follows); finishing her third category starts
  the celebration (7 pieces) and a tap ends it (0 left). `?reset&autoplay&speed=4&showsec=15` at 4:3:
  two whole tours plus Sydney, level 3, no page errors, one widget per idol.
- After the third playtest round (2026-12-02): `?reset&autoplay&speed=4&showsec=15` ran three lessons
  (about 42 s, 40 s and 64 s real time: Jump Up!'s lesson keeps its dot every 2 beats) and two whole
  tours plus Sydney, every menu pressed through `elementFromPoint`; no page errors, one widget per idol.
  `hubOverlaps()` empty at 16:9, 4:3 and 21:9 with the new panel; the Style button opens the least ready
  idol; the can't-afford price chip is red during its shake and back to its colour (and class) after;
  the UPPER / LOWER labels fit inside their chips; the drag hint runs with its 19-dot trail and ring.
- After the second playtest round (2026-12-01): `?reset&autoplay&speed=4&showsec=15` at 16:9 ran all
  three lessons (82 s, 69 s and 64 s of real time each, two drawings per move) and three tours' worth of
  concerts (Seoul, Tokyo, Shanghai, Paris, London, New York, Sydney, Seoul) to level 3, every menu
  pressed through `elementFromPoint`; no page errors, one Spine widget per idol. Leaving a lesson by Home
  mid-drawing and mid-showcase: the idols are back on their own update and idle clips, and move.
  Style's worn ring is the card's own box (an inset ring, checked on the element) at all three sizes;
  the fan box and the show's top HUD keep their width and place as the count grows.
- Full loop with no input (2026-12-01, after the Hub/Style/Practice rework), every menu pressed through
  `elementFromPoint`: `?reset&autoplay&speed=4&showsec=15` at 16:9 ran two tours (7 concerts) and all
  three lessons to level 3; at 4:3 with `autoplay=0.3` two lessons and four concerts. No page errors,
  one Spine widget per idol. The first run caught a closing popup taking the next screen's first tap
  (now `pointer-events: none` while it fades).
- Hit-tested taps: an idol's body opens her Style; a Hub icon opens that category; an unaffordable item
  shakes its price with no popup and no coins spent; styling all three categories pops the ready star.
- Layout at 1600x720, 1024x768 and 2100x900: every screen; `hubOverlaps()` empty at all three.
- `gpu_profile.mjs` (854x393 at 2.75x): after the rework the lounge Hub 9 layers / 51 MB, GPU 41 ms/s;
  Style (room on its own layer for the zoom) 10 layers / 61 MB, 31 ms/s; no repaints on either. Live
  Show (unchanged) about 80 ms/s with effects running.

Not verified: sound by ear, a real phone, the TutoBits host app, ESLint and the TypeScript check.
