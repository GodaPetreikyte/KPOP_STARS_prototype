# Starlight Trio (HTML prototype)

A k-pop idol game for children around 7. The Gloom has drained the music and colour from the cities, and the people have turned into grumpy Gloom fans. The trio wins them back one show at a time.

**Loop:**
1. **Home (dorm):** the girls live their day; tap one for a close-up, or **practise** with her (her own mini-game raises her training level and her passive show skill).
2. **Tour map:** the city under the Gloom's fog.
3. **Comeback brief:** the gig's theme.
4. **Wardrobe:** style the trio for the theme.
5. **Show:** the rhythm game.
6. **Rank:** C or better passes.
7. **Blind box:** a gift for the trio or the dorm.
8. Back home.

Each map area has three gigs. Passing a gig unlocks its song in the hub jukebox and fills the area's **fan bar** with the fans won there. When every gig in the area has passed, the area is **healed**: the fog lifts, the trio gets a trophy, healing Sparkles and a Gold box, and the next area opens.

`spec.md` is the spec (revision 2). `docs/system-design.md` answers the system-design questions (name, scaling, resets, modules, player experience, comparable games) and gives the Setup / Goal / Obstacles / Decisions / Rules / Interactions breakdown.

## Run

Double-click `index.html`; it opens `dorm.html`, the home hub. There is no server, no build step and nothing to install, and it works from `file://`. Sound starts after the first tap, because browsers block audio until then.

## Pages

| Page | What it does |
|---|---|
| `dorm.html` | **Home hub.**<br>• The girls walk between activity spots (sofa, mic, easel, mirror, window, rug) and do that activity: singing, dancing, thinking, stretching. Walking is a stand-in glide with hops until the rig has a walk clip.<br>• Thought bubbles suggest the next comeback, the wardrobe, decorating, music or a snack.<br>• **Tap a girl** for a close-up: the camera pushes in and the bar swaps to 🖐 high five (tap the hand as the ring closes), 🫰 finger heart, ✌️ pose, 📸 photo (saves a photocard) and back.<br>• **💪 Practice** (Trio cards, a close-up's 💪, or tapping the 🎤 mic, 🪞 mirror or 🎧 DJ-pad prop): each girl's 35-second mini-game. **Sing Along** (Mina): hold and slide to keep the mic on scrolling note bars while a tone sings the pitch. **Copy the Move** (Sora): tap her arm and leg pads on the beat as the cue card shows; some moves need two limbs. **Beatbox** (Luna): tap the pad that lights up on the beat. 1–3 practice stars; LEVEL UP at 3/7/12/18/25 stars.<br>• **Bar:** 🗺 tour map, 👗 wardrobe, 💪 practice, 🎁 collection (fans won, photocards, clothes, decor), 🏠 decorate (room theme plus stickers in fixed slots), 🎵 jukebox.<br>• The poster leads to the next comeback. Dragging the girls and snacks still work. |
| `map.html` | The area under purple Gloom fog.<br>• The **area fan bar** (top) shows fans won back at its gigs out of everyone there (best per gig); the fog thins as it fills.<br>• Every passed gig clears a circle of fog and shows its best rank; gigs not yet passed have a Gloom fan.<br>• A gig opens its comeback card (concept, theme, crowd, best rank, its song once unlocked), then the wardrobe.<br>• A healed area has no fog. The area picker opens the next area once the previous one is healed (and owned). |
| `wardrobe.html?gig=` | Opens on the **comeback brief** (concept name, theme chips, venue, song).<br>• The **Style ★** box shows 0–5 stars and the score multiplier (×1.0–×1.5) live.<br>• Items show their style stars (1–3) and a theme badge.<br>• Slot tabs, Sparkles Boutique, tints and saved looks work as before.<br>• Opened with `?from=dorm`, ✔ returns home. |
| `stage.html?gig=` | **The show**, a music video you play.<br>• A card shows the comeback, theme, Style ★ and difficulty before the start.<br>• Targets pop up around the screen on the beat; tap each as its ring closes. Perfect, Great, Good and Miss give points × combo bonus × Formation × style.<br>• The **fan meter** (top) fills toward the C/B/A/S marks. As it rises, Gloom fans in the crowd are won back (horns pop, lightsticks light up) and the venue's colour returns.<br>• **Combo events:** 15 is a girl's Center Moment (a girl with the Concept badge gets a bigger one), 30 is Formation (synced dance, +20% points), 50 is the Killing Part (black bars, hero pose, fireworks). The cycle repeats every 50.<br>• **Passive skills:** at each combo event every trained girl may trigger her skill (a cut-in shows it): 🎶 Golden Voice (score up), 💫 Perfect Step (every hit Perfect for a few seconds), 🛡️ Rhyme Save (misses saved as Good, combo kept). The show card shows the skill levels; the rank screen counts skills fired.<br>• The song always plays to the end. **Rank:** S/A/B/C pass, D shows "So close!" with retry or restyle, and nothing is lost.<br>• A pass gives fans won (the area's fan bar fills on the results screen), a **new song** for the hub jukebox the first time, Sparkles, a photocard and a **blind box**: swipe along the strip to tear it open. |
| `parents.html` | Number gate, then the shop (fake purchases add the pack to the save), Restore stub and settings (music, sound, reset). |

## Scoring (all numbers in `GAME_DATA.economy`, all tuning guesses)

- **Note points:** 100 × grade (Perfect 1.0 ≤70 ms, Great 0.7 ≤150 ms, Good 0.4 ≤300 ms, Miss 0) × (1 + combo bonus: +2% per 10 combo, max +20%) × Formation (+20%) × style (×1 + 0.1 per Style ★).
- **Rank:** score ÷ (notes × 100). S ≥ 1.2, A ≥ 1.0, B ≥ 0.8, C ≥ 0.55; D (below 0.55) does not pass.
- **Style ★:** each worn item scores its style stars × 2 if it has a theme tag, or × 1 if not. The trio's total reaches ★1–5 at 24/32/40/50/60 points. A girl with 4+ matching items gets the **Concept** badge.
- **Passive skills (training level 1–5):** trigger chance 25/35/45/55/65% at each combo event (+20% at a Killing Part). Golden Voice ×1.2–1.6 points for 6 s; Perfect Step 3–7 s; Rhyme Save 1–3 saves. Skills are a bonus: every gig stays passable untrained.
- **Difficulty 1–5:** later gigs and cities bring targets faster (lead 1.6 → 1.2 s) and closer together (gap 0.8 → 0.5 s).
- **Blind boxes:**
  - C/B give a Pink box, A/S a Silver box (more 3★ odds), healing an area gives a Gold box (a piece of the area's outfit set; the other pieces join its box pool).
  - Gifts come from the city's pool of `box:<city>` clothes and decor, never a repeat; an empty pool gives Sparkles.
  - Boxes are earned only, never sold.

## Code layout

- `shared/`:
  - `game-data.js`: content tables, hand-edited.
  - `song-beats.js`: generated beat maps.
  - `save.js`: `Save` and `Progress`; save version 3, which migrates v2 saves (training stars removed, fan types become one fans count).
  - `nav.js`.
  - `audio.js`: `Music` and `Sfx`.
  - `ui.js`: `Loop`, `UI`, and `GloomFan`, the crowd people.
  - `rig.js`: the Spine trio.
  - `fanbook.js`: the collection.
  - `style.css` and the vendored Spine runtime.
- `stage/`:
  - `engine.js`: chart, targets, judging, score and rank.
  - `show.js`: HUD, combo events, camera director and show card.
  - `crowd.js`: Gloom fans and venue colour.
  - `fx.js`.
  - `skills.js`: passive skills (rolls at combo events, cut-ins, engine buffs).
  - `results.js`: rank screen, rewards and "So close!".
  - `blindbox.js`.
  - `main.js`.
- `dorm/`:
  - `life.js`: walking between spots, chats and thought bubbles.
  - `training.js` and `train/`: the Trio cards and the three mini-games (`kit.js`, `sing.js`, `moves.js`, `beatbox.js`).
  - `closeup.js`.
  - `decor.js`.
  - `hub.js`: poster, bar and props.
  - `play.js`: drag and snacks.
  - `main.js`.
- `wardrobe/`: `brief.js` (comeback card), `panel.js`, `looks.js`, `main.js`.
- `assets/spine/` holds the rig `kpop_char`. `assets/bg/` holds the room backgrounds. `assets/audio/` holds the soundtrack.

## Art and sound sources

- Characters, clothes, hair and animations come from the Spine rig in the shared Drive animation folder (`Export 4_3/kpop_char`).
- Room backgrounds come from the shared Drive backgrounds folder, resized to 1920 px wide at JPEG quality 82:
  - dorm themes: lilac, sunset, blush (mezzanine) and skyline lofts;
  - wardrobe: dressing room;
  - `dance_studio*`, `rehearsal_studio`, `mixing_studio` and `recording_studio` are unused (training now happens in the dorm).
- Music comes from the shared Drive sound folder.
- Placeholders: the show stage, the map, the Gloom fans, the hub props, decor stickers, the blind box and the icons are CSS, SVG or emoji.

## Wanted: art and animation (stand-ins in use now)

**Rig clips** (Spine; the game looks them up by name in `GAME_DATA.anims` and `hubSpots`):
- walk (side view, loop), turn to front;
- sit down, sit loop and stand up (sofa);
- draw at an easel;
- sing into a stand mic;
- dance in front of a mirror;
- high five to the camera;
- wave;
- take a selfie;
- read;
- a big "Killing Part" pose for each girl.

**Art:**
- Gloom fans: corrupted (horns, red eyes, dark lightstick) and won-back versions, several looks.
- A show stage background per area, gloomy and healed.
- The city map.
- Hub props: mic stand, easel, mirror.
- Decor stickers: poster, plants, plushies, neon heart, disco ball, lamps.
- Blind box art (pink, silver and gold, with a tear strip).
- UI icons.

## Regenerate generated files

- `python tools/build_assets.py` rebuilds `assets/spine/kpop_char.js` after a new rig export.
- `python tools/analyze_beats.py assets/audio/<song>.ogg 90` (needs numpy and ffmpeg) prints a song's bpm, offset and half-beat strengths. Paste the result into `shared/song-beats.js`.

## Checks

- `python tools/check_pages.py` checks that every script exists, that no page declares a top-level name twice, and that nothing uses fetch, XMLHttpRequest or modules.
- `tools/inspect_rig.html` dumps the rig's skins, slots and clips.
- Each page logs one ready line, for example `[stage] ready: gig harbor_1, 61 notes`. The stage also logs `[stage] end: rank B (0.96) …` and box openings log `[box] …`.

## Debug panel

Press **`** (backtick) on any page, or open any page once with `?debug` to get a small 🐞 button in the bottom-right corner (it stays until you untick it in the panel). The panel (`shared/debug.js`) has:
- **Voice & audio:** voice-over on/off, music and sound volume, the 🐞 button.
- **Save:** Sparkles, fans won, each girl's training level, area picker with pass all gigs / heal / reset area, own all areas, all clothes, all decor, open a box, export/import the save as JSON, reload, and **Reset whole game** (tap twice; keeps tuning and debug mode).
- **Show** (stage only): autoplay at 40/70/90/100%, end the show now, force all skills, trigger a Center Moment / Formation / Killing Part.
- **Tuning:** the main `GAME_DATA` numbers (timing windows, points, combo events, ranks, Style ★ thresholds, difficulty, training, skills, boxes) as editable JSON. Changes are saved (`settings.tuning`) and applied at every page load, so most take effect on the next page; ↺ resets one value, "Reset all tuning" resets them all.
- **Go to:** dorm, map, wardrobe or show for the next gig, parents.

## Test hooks and URL switches

- **Test hook:** every page has `window.__game` with `save()`, `reset()`, `pause(on)` and `step(dt, n)`.
  - The stage adds `autoplay(ratio)`.
  - The dorm adds `life`, `closeup`, `decor`, `training` and `autoTrain(girlId)` (plays her whole mini-game).
  - `BlindBox.tearAll()` opens a box without swiping.
- **URL switches** are read once at boot: `?gig=`, `?city=`, `?sparkles=500`, `?allclothes`, `?alldecor`, `?autoplay=0.8` (stage), `?brief=0` (wardrobe without the brief), `?decorate=<decor id>` (dorm), `?trainlv=0..5` (all girls' training level), `?skills=all` (every skill roll succeeds).
