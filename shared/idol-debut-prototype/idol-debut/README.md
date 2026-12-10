# idol-debut.html — Idol Debut: create your idol, audition, pick your group, name it, debut

Run `Prototypes/idol-debut.html` (double-click it). Paths here are relative to `Prototypes/`.

A game-loop prototype (not a mechanic test) for the design hub's **Onboarding** and **Group
identity** ideas (`Docs/kpop-design-hub.html`): the player makes their own idol, passes an
audition, picks two members, gives the group a name, a logo and a mascot, debuts on stage, and lands
in a home where all of it can be changed again, or started over. Every show ends with fan gift
capsules from the crowd; opened at home in a livestream, they unlock the group's mascots.

## The loop

1. **Create your idol** (Style outfit room). Her name is picked, never typed: the name pill opens a
   window of 12 names (a dice beside its title picks one at random). Her look, one kind of choice at a time,
   tabs on the left (glossy art icons alike, the Likes tab's the Fluvsies heart-eyes emoji sticker), cards on the
   right: Hair (6), Eyes (5 iris colours), Outfit (6 top + skirt + shoes sets), Extras (none + 11 in a
   3 x 4 grid that fits without scrolling: star clips, rainbow clips, bear ears, 2 glasses, and six
   won from fan gift capsules: a holo cap, a flower crown, bunny ears, kitty ears, a cowgirl hat and
   cat-eye shades; until won they are padlocked silhouettes, "WIN IT AT SHOWS!", after the open ones;
   a won one has NEW, and the Extras tab and Home's STYLE call out until the tab is opened), and **Likes** (empty at the start): a LIKES row of 3 slots and a DISLIKES row of 2
   (tap a row to pick for it, tap a filled slot to empty it) over a grid of only that side's topics:
   nice things for likes, the `neg` ones (being late, bad vibes, bitter food...) only for dislikes.
   She strikes a short pose on every pick. **The camera moves in on what the tab is about**, framed
   like the Unity Style scene (`IDB_CREATE_CAMS`: a zoom and where her hair top lands, just under the
   title: her face for hair and eyes, her upper body for extras, all of her for outfits and likes),
   the room zooming a little with her, eased. (Aiming the camera at a point on her left a big band of
   room above her head.) Next. From Home this is **Restyle**: the same
   screen with Save only (no back arrow).
2. **Audition** (the daylight dance studio, move-sketch's). Move-sketch's mechanic, on her alone: one
   dance of three parts, each drawn at her own pace (move-sketch's rules since 2026-12-03: the line
   is up at once, a heart's tutorial draws it on the next bar and replays after 12 beats untouched; a
   line is learned once traced to its end, lifted early is ALMOST!, given after 3 tries). **A different routine each audition**
   (a new session or Start over; Try again keeps it): one move per part picked from
   `IDB_AUDITION_PICKS`, the more interesting drawings (Star Arms' circle, Rainbow, the hip roll loop,
   the swirl step, the sliding curl...), never the last routine again (`lastDance` is saved and kept
   through Start over). The room zooms and pans with the camera (move-sketch's `MS_BG_ZOOM`, at least
   1.04 so the pan never shows an edge), so it reads as a camera, not a wallpaper. Three **mystery
   judges** at the right comment in speech bubbles: dark idol silhouettes in round frames, each a
   different idol (Mina's ponytail, Luna's hood and finger hearts, Sora's buns) in a different pose,
   baked from the rig by `tools/make_idol_debut_judges.py`, filling their frames to the white ring.
   One says "Show us!" as each part starts. **When a part is learned each judge in turn (0.28 s
   apart) slaps up a score card**: 1-3 stars by the try it took (first: 3, second: 2, later: 1; each judge may be
   a star off the others), a comment (Wow! / Nice! / Feel the beat!...), the card swinging in with an
   overshoot, the judge popping, and a glow ring round her in the card's colour (pink, mint, gold).
   They also give the verdict. Below 1 star (40% of the best score: only when every part took all 3 tries) it is SO CLOSE! with Try again (the dance
   from the top); a pass is **YOU'RE IN!**, fireworks, Next.
3. **Pick 2 members** (the same studio). **The girls arrive one by one**, left to right: each drops
   onto her spot with a little squash, lands with a sparkle in her colour and a chime, and waves; then
   the title, the hint and Next come in, and taps work (skipped when picks are already saved).
   Mina, Luna, Sora (their own skins) and two new girls stand in a slight arc on the studio floor, about two thirds of the screen tall (placed in the studio
   image's pixels through its cover fit, `IDB_MB_ROOM`, their height capped like the Unity
   IdolLineupLayout so the feet keep room for the tags and the heads stay clear of the title and Next).
   **A pick is obvious**: a soft spotlight in her colour rises from an elliptical pool on the floor and
   fades out upward, a ring pulses under her, she steps forward and cheers, her name tag fills with
   her colour and a check sits above it, and her initial fills one of
   the two slots beside Next; once two are picked the others dim (a darker skeleton tint and faded
   tags). No role text (Main Vocal, Maknae...) under the names or in the card. A tap on a picked
   girl lets her go: she steps back with a soft falling note and "MAYBE
   LATER!". A third pick lets the first go. She also says hello with her bio card (the Unity Hub's):
   "Hi Ruby, I'm Hana!", her tag and line, her likes and dislikes; likes she shares with the
   player's idol are marked and named ("We both love sweet snacks!"). Mina, Luna and Sora's roles,
   lines, likes and dislikes are their Unity bios (`Assets/Data/Idols/IdolSkin_0*.asset`); Hana's and
   Nari's are made up. With two, Next lines up the group: her in front with a LEADER tag, the two
   behind, a cheer, fireworks. **The new girls never wear the leader's haircut or outfit**: each falls
   to the first free one of her `alts` (`idbCandidateLook`), and they never match each other either.
4. **Name your group**: one word from each list of 10 (Star / Moon / Candy ... + Glow / Hearts /
   Pop / Melody / Rays ...), shown live as the logo. Dice for random. Every pair reads as a name a
   child can say (Girls and Kiss were dropped: SugarGirls, CosmicKiss).
5. **Group logo**: tabs Letters (8 CSS styles: bubble, chrome, neon, block, outline, wavy, retro,
   glitter; the stretched and the animated ones were dropped), Colour (6 gradients), Charm (15: the
   game's star, Fluvsies stickers (crown, hearts, rainbow, wand, moon, lollipop, bee, alien, star-eyes,
   cool sunglasses) and Fluvsies-Care-Mochi bracelet beads (gem heart, winged heart, cloud, bear); the
   microphone was dropped).
   Outlines are rings of text-shadows, never `-webkit-text-stroke`: a stroke traces every contour of
   the font, and Fredoka's overlapping ones (the joins of W, M, K, A, V) showed as short dark strikes
   inside the letters. Checked zoomed on WMAKV in all 8 styles.
6. **Group mascot**: tabs Friend (12 fan-gift plushies: 3 to start, Unicorn Tea (Bubbletea_Unicornsie),
   Pink Cat and Honey Blob; Giraffe and Hamster are among the rest (Axolotl, Tutti Frutti and Space
   Blob were swapped out for these three; a save that had them drops them, its starter's replacement
   owned); the rest show as padlocked silhouettes, "WIN IT AT SHOWS!", until a fan gift brings them,
   then NEW; the won ones come first, packed together, the locked ones after) and Extras (none + 11 real wardrobe items on every plushie: the KPop styling bunny ears,
   plaid bow, cowgirl hat, drip glasses and the Fluvsies plushie wardrobe's tiara, cat ears, propeller
   cap, star beanie, pixel glasses, bunny earmuffs, strawberry bow); its name from a list. Each
   accessory starts on the plushie's head, eyes or the side of its head by its shape (`IDB_MASCOTS`
   hf / eye / head: the unicorn's horn and the bubble tea's cream start hats lower), and **the player
   moves and sizes it**: on the Extras tab dragging anywhere on the mascot moves the accessory (a
   dashed outline marks it), and dragging the round handle (one diagonal line with an arrowhead at
   each end) on its bottom-right corner sizes it (by the
   finger's distance from the item's centre); a reset puts it back. Clamped by `IDB_ACC_FIT` (±0.3 of
   the mascot, 0.6-1.6x) and saved per plushie and accessory (`mascot.fits`).
   **The mascot breathes** (a soft squish) wherever it shows, and **a tap plays a reaction**: a
   squash-and-stretch jump, a spin jump (a squash, the leap, one full turn round its centre only while
   it is off the ground, a squash on landing), a wobble, a tall hop or
   three bounces, never the same twice running (a mirror flip was dropped), with hearts in mixed sizes
   and colours and a few sparkles floating up and fading.
7. **Debut: the live show, played** (the bright live show stage, `generated/k-pop_bright_live_show_stage.png`),
   on K-Pop Dance Idol (133 bpm, the audition's song too), 64 beats (29 s), in a random city. The logo flies
   in big over the stage and settles on its front lip (the top is the HUD's). The group dances **in
   sync** (one clip started together, a new dance every 4 bars), and the player runs the show:
   - **Formations** (left rail, live-show's six formations, buttons and dot diagrams: Line, Arrow,
     V Shape, Stairs, Huddle, Wide; all open here, no level locks): the idols glide to their spots on
     the stage floor (an ellipse in the stage image's pixels, `IDB_FLOOR`); the leader takes the middle
     spot (the V's point, the arrow's head), the members the others.
   - **Drag** any idol or the mascot anywhere on the floor (clamped to it and between the rails):
     sized by depth and drawn front to back (the mascot behind everyone when an idol overlapping it
     stands further forward), never touching the dance, so all three stay on the same clip time; the
     camera holds still while a finger drags. A tap without a drag gives hearts (the mascot reacts).
   - **Effects** (right rail, each fires at once, no panel): **Lights**, a port of the Unity
     LiveShowEffects lights with the LiveShow scene's tuning (two mirrored pairs of beams, the Unity
     `fx_light_beam` sprite tinted pink/blue and lilac/pink, hanging from the truss and sweeping
     InOutSine at 24 deg / 2.2 s and 14 deg / 1.7 s, pulsing 1 -> 0.55 on the beat, a pool of light at
     each idol's feet, a wash over the stage, 0.35 s fades, 8 s, the screen's edges glowing on the
     beat); **Lasers**, **Confetti** (rainbow), **Flames** (live-show's Blue Fire, about 1.5x taller)
     and **Sparklers** from live-show (`showfx.js`, from the stage's front corners and, for the pyro,
     two spots at the back, behind the idols); **Camera**, a random move (a close-up on one idol, a
     whip pan to a side, or a push-in) held 3 s before the calm shots take over again. **The effects
     belong to the stage**: they are placed on the stage set and drawn through the background's own
     camera transform, so a zoom or pan carries them with it (only the edge glow is the screen's).
   - **Both rails are the same buttons, mirrored** (live-show's formation button: size, top, spacing),
     and **every button has a 2.5 s cooldown** (a dark fill sweeping away round it).
   - **Crowd wishes**: after 4 s, then every 7-10 s, "FANS WANT" a formation or an effect (its icon
     and name, a ring running down 7 s); **the hint**: a pink arrow off the bubble's side nudging
     toward that rail, the wished-for button pulsing with an inner glow, and move-sketch's hand pressing
     on it with a ripple (mirrored on the right rail; opacity and transform only). Granting it gives a
     big hype bonus, a cheer, WISH GRANTED! and stars.
   - **The HUD is tour-loop's**: the city with a location pin (Seoul, Tokyo, Shanghai, Paris, London,
     New York or Sydney), the hype bar with three sockets, the fans in a fixed-width box, and the
     show's time just under the bar. Hype comes from formations (+0.045), effects (+0.04), drags
     (+0.015), each less for the same button again (1 / (1 + 0.35 x presses before)), and a little
     from dancing, **but presses alone stop at 0.62** (short of the second star); only granted
     **wishes (+0.28) go past it**; it **cools off** (0.04/s) after 2.5 s with nothing done; fans from
     hype. A socket lights gold while the hype is at its level and **fades back
     to grey when the hype falls under it**. **The gift's goal is the last socket**: a small capsule
     instead of a star, so the gift needs a full bar once in the show (it stays lit once reached).
   - **Confetti** shoots higher than live-show's (steeper and faster, into the upper third).
   - At the end the final pose, confetti cannons, fireworks and the rainbow confetti; 6 beats later,
     **if the hype reached the gift's goal, the fans' gift**: "Fans sent you gifts!" (2 capsules after
     the first earned show, 1 after each later one, none once every mascot is won: "The fans loved
     it!"), each capsule shown like the Unity reveal (`FanGiftRevealView`: the stage dims, rays spin,
     the capsule rig in its `Money` skin pops into the centre with a star burst, wiggles with its Tap
     clip, then flies in an arc into Home, which bumps and counts it; the rays and dim fade out in 0.2 s
     the moment it leaves the centre). **Missed, "So close!"** and how to get it next time, no capsule.
     Replays from Home follow the same rule. Home shows; the dancing goes on until it is pressed.
   - **A camera framed on the idols**: every shot is computed from where they stand now (`shot()`):
     the highest head lands 14% of the screen under the HUD's bottom, the feet near the bottom in the
     wide shot (zoom from the group's head-to-feet height), and the others zoom from that. The calm
     shots, one per 4 bars, eased over a few seconds: wide, a push-in (x1.18), the group a little left
     and a little right (x1.08); the Camera button's quick moves: a close-up on one idol (head to
     waist, 1.3-1.8x, her face centred), a whip pan to a side (x1.15) or a deeper push-in (x1.32).
     The image always covers the screen: where its edge would stop the head line (a very wide screen)
     the shot zooms in less, and there the idols are sized so their heads clear the HUD at rest. The
     stage image, the idols and the effects move through one mapping. Soft beams sweep from the truss, a strobe flashes
     every bar, fireworks every 2 bars. No crowd characters and no glowsticks (asked for).
8. **Home** (the daylight lounge, `generated/hub_room_daylight.png`), after the Unity Hub (its
   `Assets/Sprites/UI/Hub` art) and kept uncluttered: everything shows once.
   - **The group stands on the rug**, the leader a step forward. Each idol is placed in the room
     image's own pixels (`IDB_HOME_ROOM` in `home.js`: the rug's front edge, read off a grid over the
     image) and mapped through the same cover fit the room is drawn with (`object-position: 50% 80%`),
     and scaled with the room: the Unity `IdolLineupLayout` idea of a stage rect over the floor, so
     their feet are on the floor at every aspect. A name plate under each (a crown on the leader's)
     opens her bio card (the leader's likes and dislikes are the player's picks), and so does a tap on
     the idol herself (she poses too).
   - **The logo, once, as a sign on the wall** (top centre, a pencil badge): a tap edits the
     group's name straight away. **GROUP** (its icon the group's own charm, a NEW dot until first
     opened, and again, pulsing with a glow, after a capsule won a mascot: then the drawer's Mascot row
     glows with NEW too, until the mascot maker is opened) opens the **Group drawer**: the logo, rows for Name, Logo and Mascot (each opens its maker
     in edit mode) and **Start over** (with a confirm). A tap outside closes it.
   - **Fan Gifts** (top right, the Hub's gift art, a badge counting sealed capsules) opens the gifts
     popup (while capsules wait the button wobbles now and then with a glow, its badge hops and a
     sparkle twinkles): "From your fans", the sealed capsules (all picked to start; tap to pick or unpick), OPEN,
     and the collection: the 12 mascots and the 6 capsule extras in a row of nine each (won ones in
     colour with NEW, the rest as silhouettes with "?").
   - **The mascot, once, sitting on the pouf** (on the middle of its seat, x 1142 y 632 in the room
     image, read off a grid); it reacts with hearts when tapped.
   - **STYLE** (hair icon) and **GROUP** (the group's charm) bottom left, bigger, on the Unity Hub's
     activity-button art at its own 423 x 156 aspect, labels in caps like SHOW; **SHOW** bottom right plays the debut again: the Go Live art at its
     own 446 x 113 aspect (sized by height, never stretched), a play icon and a short label that fits
     it, breathing, two twinkling sparkles.
9. **Fan Mail Opening** (a livestream in the lounge, opened by OPEN), **in a dimmer room**: the lounge
   baked darker and less saturated with a soft vignette (`bg/lounge_dim.webp`, by the asset tool) so the
   idols, capsules and chat stand out, swapped in with the screen (no dimming layer over the screen:
   those flicker on devices). **A camera push-in from Home**: it starts on Home exactly as it was; over
   0.9 s (eased) the idols glide from their Home spots to stand together a little left of centre (the
   leader in the middle, a step forward) while the camera pushes in 1.45x on their upper bodies (the
   room and the idols through one scale about that point) and the room crossfades to its dimmed bake.
   It stays so after the last capsule (the gifts floating, the idols cheering) until **Done**; Done
   runs it all back (camera out, idols home, room bright, 0.9 s), the gifts twinkling once, swelling
   a touch and shrinking away in 0.35 s (a back-in ease), and then Home follows, looking
   exactly as before (the same idol placements and no room transform, checked). LIVE and chat lines top left; **the idols
   vlogging it**, cut at the thighs by the screen's bottom; the picked capsules on the right, clear of
   the group at full zoom, fading in with the push-in (the Unity capsule
   rig, `Money` skin only, playing its Idle clip). **A hand** (move-sketch's pressing hand with a
   ripple) shows on the next capsule until the first tap, and again after 4 s idle. A tap squashes a
   capsule and plays its Open clip (the idols pose, the chat goes "Open it!!"); on the clip's
   `SFX_CapsuleOpen` event the plushie comes out on the rig's `item` bone with **a burst**: a white
   flash, a shockwave ring, a ring of sparks, stars and confetti in the plushie's own colours
   (`IDB_MASCOT_COLS`, measured from its art) and hearts, then sparkles that linger 2.6 s. It glides
   up while the emptied capsule shrinks, fades and is hidden, then **levitates**: a bob with a slight
   tilt round its centre and a breathing squash from its base, with its name and NEW; the idols cheer,
   the chat cheers. When all are open, Done goes home. What a capsule holds is
   decided when it opens: a mascot or a capsule extra not owned yet (an extra shows its card picture
   floating with its name and NEW); no capsule once everything is owned.

Step chips (You, Audition, Members, Group) sit top left during onboarding. Everything is saved on
every pick (`save.js`, localStorage), and a reload resumes at the last onboarding screen, or home.

## Changes from the design hub (and why)

- **Group of three, not four**: the player's idol plus two picked members (the hub's open question
  "a group of 3 or 4?"): the game's readiness, formations and screens are built for three.
- **Members are picked from five**, not fixed: Mina, Luna, Sora and two new girls (Hana, Visual, and
  Nari, Maknae), made from the same art as the player's choices (no extra art). Like the Unity Hub
  they show bio cards with likes and dislikes, so the player can pick by personality.
- **The player's idol has likes and dislikes** too (the Unity bio card's), picked in the creator and
  shown on her bio card at home; the members' greeting marks the likes they share.
- **The audition can be failed** (the hub's version always ended "You're in!"): asked for in the
  brief. It stays gentle: a friendly SO CLOSE!, the judges asking AGAIN?, one button to retry.
  The audition is dance only (move-sketch's trace); the hub also had a short singing part.
- **No typing anywhere**: idol, group and mascot names are all picked (answers the hub's "typed or
  picked name?" with "picked").
- **No back button anywhere**: onboarding only goes forward, since everything can be changed from
  home, and the editors opened from home (Restyle, name, logo, mascot) have Save only.
- **Home shows each thing once**: the first redesign had a group badge and a stage card that both
  showed the logo, a mascot on the card and one in the room, and a settings button; playtesting
  found it messy. Now the logo is the wall sign (which opens the drawer), the mascot sits in the
  room, Start over is in the drawer, and a "Tap to style" chip was dropped (Restyle says the same).
- **The members say hello in a bio card beside them** rather than in a speech bubble: the card has
  room for likes and dislikes, as the Unity Hub's does.
- **The group name screen shows both word lists at once** (two columns of chips) rather than tabs:
  the two words make one choice, and the logo preview spells it as you pick.
- **No "draw your own badge"** in the logo maker and no playlists: out of scope for this loop.
- **Fan gifts unlock mascots and are opened in a livestream at home**, the idols on the left and the
  capsules on the right; the capsules come at the end of the show rather than before the results
  (the prototype has no results card).
- **Only the player's idol is the leader**: Mina's tag is "The Pop Princess" (it was "The Rock Star" and before that "The Polished
  Leader", from her Unity bio).
- **The leader is introduced in a line-up** after the members are picked (Meet your group!), not by
  each member welcoming her in turn.

## Controls

Tap only. Buttons act on press. In the audition, press the big dot and follow the glowing heart.

## URL switches (read once)

`?reset` (clear the save), `?gifts=N` (N sealed capsules waiting at home), `?screen=create|audition|members|name|logo|mascot|debut|home|unbox` (open a
screen; past the member pick, an empty save gets Luna and Sora), `?autoplay` (plays the whole loop
with no input: a few picks per screen, likes and a name included, the audition through move-sketch's
autoplay at full score; on home it opens the drawer, a bio card and pokes the mascot. Every button is
pressed as a finger would: a pointerdown at `elementFromPoint` of its centre, so a covered button
logs `autoplay: covered` instead of passing), `?fail` (the first audition try fails whatever the score; in the show, autoplay presses nothing, so the gift's goal is missed), `?debug` (a status line).
`window.__game` exposes the save, the cast, move-sketch's game and audio, and `go(screen)`.

## Files

| File | What |
|---|---|
| `consts.js` | every list and number: the flow, names, eyes, tabs, candidates, words, lettering, colours, charms, mascots, clips, the audition's dance, judges |
| `save.js` | `IdbSave`, the one owner of saved progress |
| `sound.js` | menu music (the `main` placeholder loop; the debut's `kpopDanceIdol`) and synthesized UI sounds, on move-sketch's audio context (one per page) |
| `cast.js` | `IdbCast`: every idol on one Spine overlay, created on first use; placing by the feet, clips (idle, a pose, a dance), looks as per-idol skins of retextured mesh copies (spotlight-mix's method), iris tints |
| `audition-idols.js` | `MsIdols` for one idol: move-sketch's part-by-part mixing (its `idols.js`, adapted), attached to the player's idol only while the audition runs |
| `audition.js` | the audition: drives `ms/game.js` (move-sketch's, copied) unchanged (its dance, callbacks, camera with one idol, the room zooming with it), the judges' comments, pass or fail |
| `gifts.js` | fan gifts: `IdbGifts` (owned mascots, capsules awarded and opened), `IdbCaps` (the capsule rig on its own Spine overlay, `#capLayer`: make, place by size, play a clip, the `item` bone on screen), home's gifts popup (`IdbGiftPanel`) and the unboxing livestream screen (`IdbUnbox`) |
| `art.js` | the logo (letter by letter), the mascot with its accessory, the bio card, and the new girls' looks that never match the leader's, shared by every screen |
| `create.js`, `members.js`, `identity.js`, `debut.js`, `home.js` | the screens (`debut.js`: the live show: formations, drags, effects' buttons, wishes, hype, camera, the gift's goal) |
| `showui.js` | the show's controls and meters, scene-free (`IdbShowUI`): both rails, cooldowns, crowd wishes, hype with its sockets and the gift's goal, fans, the time bar; configured by the scene (see Porting the show) |
| `showfx.js` | the show's effects on two canvases (under and over the idols), in the stage's space through the scene's camera: the Unity lights, live-show's lasers, confetti, blue flames and sparklers |
| `main.js` | boot, the router (`idbGo`), layout, the frame loop, shared helpers, `?autoplay`, `window.__game` |
| `assets/look-bundle.js` | generated: `IDB_LOOKS` (hair, outfits, extras as WebP data URIs, card thumbs) |
| `assets/capsule-bundle.js` | generated: `SPINE_CAPSULE_RAW`, the Unity capsule rig (skel, atlas, its texture as a WebP holding only the `Money` skin's regions) |
| `assets/bg/`, `assets/mascots/`, `assets/ui/` | generated: rooms, plushies, UI icons and Hub art (WebP) |
| `assets/charms/`, `assets/acc/`, `assets/bio/`, `assets/judges/` | generated: logo charms, mascot accessories, likes / dislikes icons, judge silhouettes (WebP) |

Loaded from other prototypes by path (unchanged): `ribbon-dance/vendor/spine-webcomponents-4.3.13.min.js`,
`idol-balance/assets/spine/idol-bundle.js` (the rig),
`piano-vocal/assets/ui/hint_finger.png` and `star.png`, `live-show/assets/fonts/Fredoka-500.ttf`.
Changing those files changes this page too. The songs are this page's own,
`idol-debut/assets/music-bundle.js` (0.8 MB), made by `tools/make_loop_music.py`: the menus' `main`
placeholder loop and **K-Pop Dance Idol** (`Assets/Audio/Music/KPD-soundtrack-kpopDanceIdol-full.ogg`,
133 bpm) cut to a seamless 144-beat loop (1:05), for both the audition and the debut (since
2026-12-03; before, the Jumper and Dance Battle placeholders). The audition's moves still last 12 beats,
so at 133 bpm their clips run at 0.82x (0.98x at Jumper's 160).

move-sketch's scripts and assets are **copied** into `idol-debut/ms/` (2026-12-02, from move-sketch as it
was then), so later changes to `move-sketch/` don't reach this page. Update the copy on purpose, if ever. The copy: `ms/consts.js`, `shapes.js`, `audio.js`, `pad.js`, `fx.js`,
`game.js`, `ms/assets/leg-fit.js`, `icons.js` (part chips), `drawings.js` and `dance_studio_daylight.webp` (audition and members room).
Since 2026-12-02 the copy's drawings are move-sketch's symbols (a heart, an 8, a spiral, a crown ...)
fitted to this copy's own moves, which did not change (each one whole loop clip over 12 beats): they
are `ms/assets/drawings.js`, written by `node tools/move_sketch_drawings.js --ms idol-debut/ms` (each drawing
covers 8 beats inside its move, as this copy doesn't wrap the scrub round the move's end); `ms/shapes.js`
is move-sketch's again (rounded corners for the zigzag). The same file serves both loop prototypes.
The debut show plays its dance clips 1.45x (`IDB_DEBUT_DANCE_SPEED`, about 3 s a loop; move-sketch's moves
went to ~1.5x the same day). Done on the unboxing brings the bright room back in 0.3 s before the camera
runs out, and Home's HUD then slides in from its edges (`home.js` `enter({ slideIn })`).

## Reused art and its source

| Asset | Source |
|---|---|
| Idol rig, Mina / Luna / Sora skins, poses and dances | `Assets/SpineAssets/kpop_char/` via idol-balance's bundle |
| Hair 13, 19, 08, 10, 29, 22 (back, bangs, base) | `Assets/Sprites/Hair/`; card pictures from `Assets/Sprites/UI/Style/HairIcons/` |
| Outfits holo, doll, denim, graffiti, butterfly (top, short skirt, shoes) | `Assets/Sprites/DressUp/05_tops`, `03_skirts`, `01_shoes` |
| Extras: holo and rainbow clips, plushy ears, unicorn and neon glasses; capsule extras: Y2K cap, fairy flower crown, plushy bunny ears, leopard ears, cowgirl hat, butterfly glasses | `Assets/Sprites/DressUp/10_accessories`, `09_glasses` |
| Mascots (12 plushies, Bubbletea_Unicornsie, Giraffe and Hamster among them) | `Assets/Sprites/FanGifts/` |
| Rooms | `Assets/Sprites/Backgrounds/Style/style_room_outfit.png` (create); `Prototypes/generated/k-pop_bright_live_show_stage.png` (debut); `Prototypes/generated/k-pop_dance_studio_daylight_02.png` via move-sketch's `dance_studio_daylight.webp` (audition, members); `Prototypes/generated/hub_room_daylight.png` (home; `lounge_dim.webp`, the unboxing's, is it darker: brightness 0.78, saturation 0.8, a 0.35 vignette) |
| Tab icons, check badge, dice, menu icons | `Assets/Sprites/UI/Style/`, `Hub/`, `DanceRoutine/`, `LiveShow/` |
| Home HUD: activity buttons, Go Live button, notification dot, bio glyphs (heart, cross, crown), close button | `Assets/Sprites/UI/Hub/` (`hub_button_activity`, `hub_button_go_live`, `notification`, `Bio/glyph_*`, `x_btn`); Restyle's hair icon is `UI/Style/style_tab_hairstyle`, Group's star `UI/Hub/icon_star` |
| Fan gift capsule | this repo's `Assets/SpineAssets/capsule/` (`Capsule.skel.bytes`, `Capsule.atlas.txt`, `Capsule.png`): the Unity rig with its clips and events, the `Money` skin only (the one `FanGiftReveal.prefab` uses); the popup's thumbnail `ui/capsule.webp` is the lid over the bowl's front from the same atlas, each region cut to the shape connected to its middle (a bounds crop also caught packed neighbours' edges, which showed as specks) |
| Fan Gifts button, padlock | `Assets/Sprites/UI/Hub/hub_icon_gifts`, `icon_lock` |
| Show: effect icons, city pin, light beam | `Assets/Sprites/UI/LiveShow/icon_effect_light`, `icon_effect_confetti`, `icon_effect_flame`; `UI/Hub/hub_icon_pin`; `Effects/LiveShow/fx_light_beam` (the Unity lights' sprite, 48 x 192). Lasers', sparklers' and camera's thumbs are CSS (live-show's) |
| Likes / dislikes icons | `Assets/Sprites/UI/Hub/BioIcons/KPS-bio-placeholder-*.png` (placeholder Noto emoji, as in the game) |
| Likes tab icon (`ui/tab_likes.webp`) | the Fluvsies repo's `Assets/Sprites/MaskDecorations/Bundled/Stickers/sticker60` (heart-eyes emoji) |
| Logo charms | the Fluvsies repo's `Assets/Sprites/MaskDecorations/Bundled/Stickers/sticker25, 35, 41, 45, 51, 58, 62, 65, 69`; the Fluvsies-Care-Mochi repo's `Assets/Sprites/Bracelet/Centeripiece/center_bead_heartGem, wingedHeart, cloud, whiteBear`; this repo's `UI/Hub/icon_star`, `icon_microphone` |
| Mascot accessories | this repo's `DressUp/10_accessories` (plushy_accessories_2, school_accessories_2, cowgirl_accessories), `09_glasses/unicorn_glasses`; the Fluvsies repo's plushie wardrobe (`DressUp/Bundled/Clothes/**`: tiara_41, tiara_39, hat_29, hat_19, glasses_17, headphones_2, bow_12), each cropped to the item |
| Judge silhouettes | baked from the rig (Mina's, Luna's and Sora's skins, three poses) by `tools/make_idol_debut_judges.py` + `tools/idol_debut_judges_bake.html` into `assets/judges/` |

Drawn in code: the mascot's reactions and hearts, the identity makers' violet ray backdrop, the lettering styles, the bio cards,
confetti, buttons and panels.

**Size**: `assets/` 1.70 MB in all (1.08 MB at the first build, 1.37 MB before the fan gift capsules
and icons, 1.46 MB with the cut capsule pieces, 1.50 MB before the live show's icons and beam, 1.53 MB
before the six capsule extras and the dim room; the capsule rig bundle is 141 KB): `look-bundle.js`
672 KB (the six extras added 172 KB: each is a full template-sized sprite), rooms 317 KB, mascot accessories 148 KB, charms
132 KB, bio icons 116 KB, mascots 112 KB, UI and Hub art ~130 KB. The wardrobe is kept small on
purpose (6 hair, 5 eye colours at no cost, 6 outfits, 11 extras). The page also loads the rig bundle
(4.8 MB) and the music bundle (1.1 MB) shared with other prototypes; the studio (72 KB) is in `ms/assets/`.

## Porting the show

The show's controls and effects are meant to be copied into another page (tour-loop's show):
- `showui.js` (`IdbShowUI`; needs `idbFind`, `idbPick`, `idbReplay` from `main.js`, all one-liners) and
  `showfx.js` (`IdbShowFx`; needs `idbPick`), plus the CSS between `SHOW UI` and `end of SHOW UI` in
  `idol-debut.html` and the markup of `#dbTop`, `#dbClockBar`, `#dbForms`, `#dbFx`, `#dbWish`,
  `#dbBack` / `#dbFront` canvases and `#dbEdge` (the ids can be renamed: only `cfg.els` names them);
  that CSS uses two keyframes defined earlier in the page, `idbCardPop` and `idbJudgeShake`, and the
  icons in `assets/ui/` (`icon_star`, `capsule`, `icon_lock`, `glyph_heart`, `hub_icon_pin`, `icon_effect_*`, `fx_light_beam`).
- `IdbShowUI.init(cfg)` once: `forms` (live-show's `{ id, name, spots }`), `fx` (`{ id, name, img | thumb }`),
  `els`, `cooldown`, `wish { first, every, sec, endBefore }`, `hype { stars, giftAt, gains { form, fx,
  wish }, drift, cool { after, rate }, fans }`, `locked(key)` (keys `form:<id>` / `fx:<id>`: tour-loop's
  level locks; a locked button greys, shows a padlock and shakes, and is never wished for),
  `onForm(id)`, `onFx(id)`, `onWish(key, wishRect)`, `onLocked(key)`, `sound { press, star, grant }`.
  Per show: `start({ cols, form })`, `update(dt, progress)` every frame, `action(gain)` for anything
  else that counts (a drag), `setForm('free')` when someone leaves the formation, `finish()` at the
  finale, `stop()` on leaving; read `hype`, `peak`, `earned`, `wish`.
- `IdbShowFx.init(backCanvas, frontCanvas, edgeEl)`; every frame set `spots` (stage fractions with the
  camera at rest: `front [[x, y, dir]x2]`, `back [[x, y]x2]`, `beam(dx)`, `lasers [[x, y]x2]`, `feet
  [[x, y, h]]`, `wash`, `len`) and `cam { z, tx, ty }` (the background's transform), then
  `update(dt, beat)`; `fire('lights' | 'lasers' | 'confetti' | 'flames' | 'sparklers')`; `clear()` on
  leaving. `debut.js`'s `frame()` and `mapping()` show how a scene with a cover-fitted stage image
  fills them; `toForm()`, `dragStart/Move/End` and the depth sort are its formation and drag code.

## Regenerating

`python tools/make_idol_debut_judges.py` (Node 22+, Chrome, Pillow) bakes the judges' silhouettes.
`python tools/make_idol_debut_assets.py [--src <Assets/Sprites>] [--fluvsies <repo>] [--mochi <repo>]`
(Pillow) writes all of `assets/`. The two Fluvsies checkouts are looked for next to this repo
(`../Fluvsies`, `../Fluvsies-Care-Mochi`) unless given. Pick other hair, outfits, extras, mascots,
charms, accessories or rooms in the lists at its top; a mascot accessory's placement is in
`IDB_MASCOT_ACCS`, a plushie's shape in `IDB_MASCOTS` (`consts.js`).
`node tools/move_sketch_drawings.js --ms idol-debut/ms` rewrites the audition's drawings (`ms/assets/drawings.js`).

## Not built

Singing in the audition, typing names, drawing a badge, playlists and photo covers, the logo or
mascot on the Live Show stage of the real loop, the main game loop after home (concerts, training),
sound effects beyond synthesized chimes and a noise "cheer".

## Shared build

claude.ai artifact (private until shared from its Share menu): https://claude.ai/artifact/W15h4yjgRTKBqodmgpJvRe

It publishes exactly what the page loads, at the
same paths (root `Prototypes/`), 125 files, 8,618,321 bytes (8.2 MB):
- `idol-debut.html`;
- every file in `idol-debut/` itself (`*.js`, 16 files), in `idol-debut/ms/` (move-sketch's copied
  scripts and `ms/assets/`: 10 files) and in `idol-debut/assets/` (all 92, every subfolder, `music-bundle.js` included);
- from other prototypes: `ribbon-dance/vendor/spine-webcomponents-4.3.13.min.js`,
  `idol-balance/assets/spine/idol-bundle.js` (4.8 MB, the largest),
  `live-show/assets/fonts/Fredoka-500.ttf`, `piano-vocal/assets/ui/hint_finger.png` and `star.png`.

Every file is under the artifact limits (16 MB a text file, 15 MB a binary), and the set is within one
publish (255 files, 64 MB). The list was proved on 2026-12-02 by copying only these into an empty folder
and playing there from `file://` through cdp.mjs: `?reset&autoplay` at 1920x1080 and 1280x960 (the
whole loop, the gift earned, both capsules opened, home overlaps empty) and a tour of every screen and
tab (Restyle's five tabs with likes and dislikes, the five girls' bio cards, the logo's three tabs,
the mascot maker's two, the group drawer, the gifts popup and an unboxing, all six show effects, the
audition): no `LOADFAIL` line, no error, the Fredoka font `loaded`.

| Date | Version | What changed |
|---|---|---|
| 2026-12-02 | 1 | First publish, after the code review |
| 2026-12-02 | 2 | Move-sketch's symbol drawings in the audition (`ms/assets/drawings.js`, the 124th file), the show's dances 1.45x, the bright room back first after the unboxing and Home's HUD sliding in, STYLE. Proved again from a copy of only the listed files: `?reset&autoplay` to Home, no `LOADFAIL`, the font loaded |
| 2026-12-03 | 3 | The Likes tab's heart-eyes emoji sticker (`assets/ui/tab_likes.webp`, the 125th file) |
| 2026-12-03 | 4 | Move-sketch's new tracing rules in the audition (judges score by tries), the songs from this page's own `assets/music-bundle.js` (idol-balance's bundle removed from the artifact). Checked locally: `?reset&autoplay` through the audition (3 stars) to the debut, no errors |
| 2026-12-03 | 5 | K-Pop Dance Idol for the audition and the debut (`tools/make_loop_music.py`). Checked locally: `?reset&autoplay` through the audition (3 stars) and the debut to Home, no errors |
| 2026-12-04 | 6 | The member pick's hint is only "Tap a girl to meet her" (no "Who joins ...?"); 1 file updated (`members.js`). Checked locally: the same text in the TutoBits build's play-through, no errors |

## TutoBits export

`python tools/build_idol_debut_single.py <out.html>` (Pillow and Node) builds the single-file upload, 4,845,177
bytes on 2026-12-04 (cap 5,000,000). Upload files, titled "Prod2 K-Pop Idol Debut", are in `idol-debut-release/`;
the check adapter is `tools/idol_debut_host_adapter.mjs` (the whole loop on `?autoplay`'s steps, every screen
checked, then home and its group drawer), the kit frames come from `tools/idol_debut_kit_shots.mjs`.
- **Size.** A plain inline came to 6,156,607 bytes. The shared `kpop_char` skeleton carries 227 animations
  (1.25 MB of its 1.43 MB) and this page plays three folders of them (`idles/`, `kpop pose one shots/`,
  `kpop dance moves loop/`): `tools/trim_skel.mjs` (the release skill's, vendored) cuts the rest, 1,434,943 ->
  448,748 bytes, every skin kept (names read by `tools/spine_rig_names.mjs`). A new clip from another folder
  must be added to `KEEP_ANIMS` in the build script, or it is missing from the upload.
- **One copy per image.** Every image is in one table (`IDB_DATA`); the scripts' paths (most built at run
  time) are rewritten to read it, the page's CSS `url()`s become custom properties and its `<img src>`s
  `data-idb-img`, both set from the table at boot.
- **Host zones.** The stage starts right of the slider strip (13 %), the rooms and the idols' layer still run
  under it. Right-corner controls (Next buttons, home's gifts and Show, the members' slots) stand left of the
  close X and like heart; the wardrobe and identity panels too, scaled down on stages narrower than ~17:10
  (container queries) so the idol and the preview keep their room; the debut's effect rail moves in whole (it
  spans 79 % of the height). The group drawer runs under the slider with its rows right of it, and so do the
  full-screen dims (the gift reveal's, the drawer's shade, the popups'). The capsule layer is not shifted:
  the reveal's rays, the unboxing's hint hand and the reward all place themselves at its stage position.
- The build fails when an asset path is left outside the table (a mascot icon once was: its `${}` held a call).
- Headroom left: ~155 KB. Next savings if art is added: the menu track `main` (282 KB in the page) at a lower
  bitrate, the atlas page cleared outside the skins the page uses, the four room backgrounds re-encoded.

## Code review (2026-12-02)

`html-games:web-game-code-review` on `idol-debut.html`, `idol-debut/*.js`, `idol-debut/ms/*` (copied,
read lightly) and the tools (`make_idol_debut_assets.py`, `make_idol_debut_judges.py`,
`idol_debut_judges_bake.html`): `check_scripts.py` (load order ok), ESLint (clean), the TypeScript
check and `headless_check.py` (loads from disk, no console errors), then a reading.
- Fixed:
  - `debut.js` and `home.js` were never load-checked: their first comment line mentions the
    `generated/` art folder, so `check_scripts.py` skipped them as generated data (reworded; both
    checked now).
  - `idbAccsFor(kind)` took no parameter any more but four callers passed one (TS2554): removed, the
    callers read `IDB_MASCOT_ACCS` (every plushie wears every accessory), with its dead "can this
    plushie wear it" branch in `identity.js`.
  - Game time on `setTimeout` in the unboxing: the 0.14 s squash before a capsule's Open clip and the
    1.4 s until its gift counts as out (Done, "Next one!") now run on the frame clock
    (`IDB_UNBOX_SQUASH_SEC`, `IDB_UNBOX_OUT_SEC`), as the camera and the gifts' glide already did.
  - TypeScript findings of our own making: the hearts' sparkle `src` on an element typed as either
    tag (`art.js`), `cast.dress()`'s options now optional by default, the collection items' `extra`
    flag declared on both kinds, `hintAt` checked where it is read, the beam colours read without a
    mixed tuple (`showfx.js`).
  - A stale tool comment (the studio art is now `idol-debut/ms/assets/`'s copy).
- Left, with why:
  - 9 TypeScript findings that are typing, not bugs: the Spine element's run-time `rawData`,
    `whenReady`, `overlay` and its overlay's `widgets` (custom elements typed as `HTMLElement`),
    `window.__game` (the test hook), `webkitAudioContext` (the copied `ms/audio.js`); 17 more in the
    vendored Spine runtime. The same set the other prototypes carry.
  - The `@font-face` loads Fredoka by file path, which the offline rule warns against: measured to load
    from `file://` in Chrome here (`document.fonts`: loaded); an artifact serves it from its own origin;
    kept as in move-sketch and live-show.
  - Presentation timers still on `setTimeout`, each guarded by the screen token or cleared on leave: the
    judges' cards and words (`audition.js`), the names window closing (`create.js`) and `?autoplay`
    itself (`main.js`).
  - `main.js` holds `?autoplay`'s per-screen scripts (test tooling, not game logic), and many layout
    and feel numbers are invented tuning (named constants, most with a comment); the measured ones
    cite their source (the stage and room grids, the Unity scene's lights, the capsule rig).
- Re-run after the fixes: the four checks (load order ok, ESLint clean, the same 9 + 17 known TypeScript
  findings, `headless_check.py` clean) and the shared-build proof above (both autoplays, the gift flow,
  no errors).

## Checks (2026-12-01)

Cameras (2026-12-02): the unboxing's push-in from Home and back; the show's shots framed on the idols.
- Unboxing at 1920x1080, 1280x960 and 2100x900, hit-tested from Home's Fan Gifts: at full zoom
  (room scale(1.45), dim room opacity 1) the idols' bodies end at 944 / 711 / 980 px and the capsules
  start at 1012 / 761 / 1089 px; after both capsules still zoomed (scale(1.45), dim room 1, Done
  shown) until Done; 0.45 s after Done halfway back (scale(1.22)), then Home with every idol's
  placement equal to before the unboxing (strings compared) and no room transform. A claimed gift's
  scale every third frame after Done: 1, 1.003, 1.04, 1.09, 1.09, 1.01, 0.79, 0.38, 0.
- The mascot's one-frame jump on returning Home was real: sampled every frame from Done, Home's
  first frame showed it at its unsized default (324 px at 1920x1080, 288 at 1280x960, up and left
  of the pouf), the next at its place (149 / 132 px). Cause: Home is entered from inside the
  unboxing's frame, and Home rebuilds the mascot (and plates, hit boxes) in enter() but sized and
  placed them only in its next frame(), after a paint. Home's enter() now runs frame(0) itself: every
  sampled Home frame, the first included, at 1297,609 149 px (16:9) and 939,542 132 px (4:3).
- Show camera, each of wide, push, left, right, close-up, whip and deep forced and settled at all
  three sizes: the highest head 0.142 of the screen under the HUD's time bar in every one (screenshots
  read); the first 21:9 run had heads under the HUD (the stage image's edge stops the camera there:
  idols sized to clear it, zoom reduced where it would). Effects still on the stage: during a close-up
  push (1.36 -> 1.79) the flames' emitter sat 0.0 px from its background point.
- ESLint clean, `check_scripts.py` ok; `?reset&autoplay` at 1920x1080 and 1280x960: the whole loop,
  the gift, both capsules opened, home overlaps empty; no errors, no covered button.

Capsule extras, harder hype, wish hints (2026-12-02): six extras won from capsules, hype that needs
the crowd's wishes, the wish hint hand and arrow, higher confetti, the unboxing's camera and dim room,
three new plushies.
- Hype, autoplay at a button every 2.7 s (each run alone): granting wishes -> peak 1.00 at ~26 s, the
  gift; `&nowish` (presses only, never the wished-for one) -> peak 0.41 (1 star), "So close!";
  `&fail` (no presses) -> 0, "So close!". Plain presses can never pass 0.62.
- Wish hints at 1920x1080 and 1280x960 (screenshots read): a formation wish's arrow points left and
  the hand presses the Arrow button; an effect wish's points right, the hand mirrored on Flames.
- Capsules with every mascot owned, at 1920x1080, 1280x960 and 2100x900, hit-tested: the popup's 18
  collection cells, OPEN 3, three extras revealed (Bunny Ears, Kitty Ears, Cat-Eye Shades...) with
  NEW; the camera at 1.096 while opening (room transform scale(1.096), the dim room on, no shade
  layer), back to 1.01 and easing out once all were open; Done; RESTYLE hinting; Restyle's Extras tab:
  12 cards inside the panel, no scrolling, 3 padlocked, 3 NEW; a locked tap says WIN IT AT SHOWS!;
  a won hat worn (screenshot).
- The three new plushies with all 12 mascot accessories in one grid, read.
- gpu_profile at 854x393 dpr 2.75: the unboxing zooming in 126 ms/s GPU (1.2 s), zoomed and idle 60,
  opening a capsule 212; 12 layers, 62 MB.
- ESLint clean, `check_scripts.py` ok; `?reset&autoplay` at 1920x1080 and 1280x960: the whole loop,
  the gift earned through wishes, 2 capsules opened (a mascot and an extra in one run, two mascots in
  the other), home overlaps empty; no errors, no covered button.

Show polish (2026-12-02): rails mirrored, the time bar just under the hype bar, the gift in the last
socket at full hype, sockets dimming as hype cools, blue and taller flames, effects locked to the
stage, nothing left after leaving; the show UI split into `showui.js`.
- Rect check at 1920x1080, 1280x960, 2100x900 and 1024x768: both rails 6 buttons with the same tops,
  sizes and mirrored margins; HUD, time bar, wish and rails overlap nothing, nothing off screen.
- Locked to the stage: during a Camera push-in (zoom 1.03 -> 1.50 at 16:9, -> 1.20 at 21:9) the
  flames' front-left emitter, drawn through the effects' transform, sat exactly (0.0 px) on the same
  stage-image point of the background, sampled six times.
- Hype: seven presses at once lit the first socket (0.47); 12 s later, with nothing done, 0.25 and
  all sockets grey again. Autoplay at its usual pace (a button every 2.7 s, wishes first) filled the
  bar at about 30 s: the gift, 2 capsules; with `&fail` (no presses) peak 0.01, "So close!".
- Leaving mid-show with lights, lasers, flames, confetti and sparklers running and a wish up: on Home
  no particles, emitters, lights or lasers left, both effect canvases hidden, no MsFx particles, no
  floating words or hearts, no cheers playing, no edge glow, no wish, no cooldowns.
- gpu_profile at 854x393 dpr 2.75 (alone): show idle GPU 106-126 ms/s, four effects at once 253-295
  ms/s while they run, 57+ main frames/s.
- ESLint clean, `check_scripts.py` ok; `?reset&autoplay` at 1920x1080 and 1280x960: the whole loop,
  the gift earned, opened in the livestream (owned 3 -> 5), home overlaps empty; no errors, no
  covered button.

Live show rework (2026-12-02): formations and drags, the effect buttons (Unity lights, lasers, rainbow
confetti, flames, sparklers, camera), cooldowns, crowd wishes, tour-loop's HUD with the city, the
gift's goal, "So close".
- Hit-tested at 1920x1080, 1280x960 and 2100x900: every effect and Arrow / V Shape (screenshots read);
  dragging the leader, the mascot and a member with real pointer events at `elementFromPoint` (form
  turns free; positions clamped to the floor and between the rails; the leader dragged back draws
  behind the others and smaller, the mascot behind a member standing in front of it); all three on
  the same clip at the same track time (7.076 s each) after the drags.
- Rect check of the HUD, the time bar, the wish and both rails' 12 buttons at 1920x1080, 1280x960,
  2100x900 and 1024x768: no overlaps, nothing off screen.
- The whole show with autoplay (a button every 2.7 s, the wish first): peak hype 0.82, the 2 capsules
  revealed and flown into Home; with `&fail` (no presses): peak 0.10, "So close!", no capsule, shows
  still 0.
- gpu_profile at 854x393 dpr 2.75: the show idle GPU 116 ms/s (home 81), firing lights, lasers, flames
  and confetti at once 292 ms/s for those seconds, 58 main frames/s. Found: the wished-for button's
  pulsing box-shadow repainted the rail every frame (~200 ms/s more); now an opacity and scale pulse.
  The HUD writes only changed values, the cooldown sweep steps in 24, empty effect canvases are hidden.
- ESLint clean, `check_scripts.py` ok; `?reset&autoplay` at 1920x1080, 1280x960 and (after the last
  performance changes) 2100x900: the whole loop, the show's goal reached, 2 capsules, opened in the livestream (owned 3 -> 5), home overlaps empty;
  no errors, no covered button.

Feedback round 8 (2026-12-02): the mascot on the pouf, the spin jump, the resize arrow, the show's
rays leaving with the capsule, the popup's capsule icon, the vlogging unboxing.
- The pouf measured on a grid over `lounge.webp` (x 1070-1215, seat 620-645); the mascot zoomed on it
  at 1920x1080, 1280x960 and 2100x900: sitting on the seat at all three.
- The spin measured every 100 ms: squash (base down), airborne, rotate 0 -> 360 only while up, back
  to its spot with a landing squash.
- The resize handle and the popup's capsules zoomed: one double-headed arrow; no specks round the
  capsule on the popup's violet.
- Debut: rays and dim opacity 1 -> 0.07 -> 0 within 0.3 s of the capsule taking off.
- Unboxing at all three sizes, hit-tested: the hand on the first capsule, gone on the tap, back after
  4 s idle on the next; the burst (flash, rings, sparks, stars, hearts) drawn over the capsule and
  plushie (it drew under them first: the unboxing now lifts the fx canvas and pops over the capsule
  layer); both capsules hidden after opening (`display: none`); Done; home overlaps empty.
- ESLint clean, `check_scripts.py` ok; `?reset&autoplay` at 1920x1080 and 1280x960: the whole loop,
  2 capsules from the show opened in the livestream (owned 3 -> 5), home overlaps empty; no errors,
  no covered button.

Feedback round 7 (2026-12-02): a different audition routine each time, the judges' score cards, the
members' entrance, owned mascots first, the extras handle bottom right with arrows, the Unity capsule
(rig and `Money` skin), the debut's centre reveal flying into Home, the Fan Gifts call-out, the
unboxing with the real idols and the floating plushie, the mascot-won hint, no back buttons.
- Routines: `lastDance` saved and the next pick differs (e.g. wave.high.sky).
- Hit-tested at 1920x1080, 1280x960 and 2100x900: the judges' cards (3 stacked cards, read), the
  members' entrance (title in after the fifth girl lands; taps ignored until then), `?gifts=2`
  unboxing: both capsules tapped at `elementFromPoint` (found first: their hit boxes were never sized
  until a resize, so taps fell through to the stage; fixed), owned 3 -> 5, Done, home with the GROUP
  hint, the drawer's Mascot row with NEW, the mascot maker (hint cleared, won mascots first, Save
  only), a tiara's handle bottom right. Home overlaps empty at all three.
- The debut reveal over 19-23 s: centre pop with rays and dim, wiggle, the arc into Home, badge 2.
  Found: the group logo came back over the gifts banner (the fade had no CSS); fixed.
- ESLint clean, `check_scripts.py` ok, `node --check`; `?reset&autoplay` at 1920x1080 and 1280x960:
  the whole loop with the members' entrance and a new routine, the debut's 2 capsules flown into
  Home, both opened in the livestream (owned 3 -> 5), home; no errors, no covered button.

Feedback round 6 (2026-12-02): the creator's framing, the rainbow clips, empty likes, the name
window's dice, judge frames, the centred audition popup, Mina's tag, mascot reactions, the extras
handle and every extra on every plushie, the stage mascot, GROUP's icon, the sign editing the name,
and fan gifts (mascot unlocks, the show's gift, the gifts popup, the unboxing livestream).
- Hit-tested at 1920x1080, 1280x960 and 2100x900: the creator's four camera views; the names window
  (rect check: the dice touches no name chip, ~20 px clear); a locked mascot ("WIN IT AT SHOWS!");
  dragging the extra's corner handle (the tiara to 1.36-1.44x); the audition popup's centre exactly
  on the screen's; ?gifts: Fan Gifts, OPEN 2, both capsules opened (owned 3 -> 5, two NEW), Done,
  the collection at 5/12; the sign opening the name editor. Fixed: the gifts popup caught taps while
  fading out (now `pointer-events: none` once closed). Home overlaps empty at all three.
- The debut at all three: 2 capsules after the first show, landing at the front of the stage, the
  banner, Home, and the Hub badge at 2. The banner now takes the top while the logo fades (it covered
  the idols' heads under the logo).
- Judges zoomed at all three: silhouettes to the white ring, no band of background.
- ESLint clean, `check_scripts.py` ok; `?reset&autoplay` (now including the gifts popup and the
  unboxing) at 1920x1080 and 1280x960: the whole loop, the first show's 2 capsules opened in the
  livestream (owned 3 -> 5), home; no errors, no covered button, one Spine widget per idol, home
  overlaps empty.

Feedback round 5 (2026-12-01): Home buttons, Restyle without back, the Likes tab and panel, 6
outfits and 5 extras, the creator's camera, charms, 12 plushies without recolouring, moving and
sizing extras, mascot breathing and reactions, idol taps on Home, baked judges, the member
spotlight, the check and roles, the debut camera.
- Hit-tested at 1920x1080, 1280x960 and 2100x900: the creator's tabs (camera zooms to face, upper
  body, full), the dislikes row and a dislike, emptying a slot (a likes panel bug: slot buttons nested
  in a row button were split by the HTML parser; the row is a div now), dragging the accessory on the
  mascot (fit dx 0.15, dy 0.1 saved) and +, two member picks, an idol tap on Home opening her card,
  Restyle without its back arrow. Home overlaps empty at all three.
- Grids of all 12 plushies x their accessories, read; glasses anchors tuned on 6 of them.
- Debut camera at 1920x1080, 1280x960, 2100x900 over 27 s: shots change every 4 bars, the stage
  image covers the screen mid-pan (rect check); the pans narrowed after the mascot slid off at 4:3.
- gpu_profile at 854x393 dpr 2.75: debut GPU 98 ms/s, creator 80, 60 frames/s.
- ESLint clean, `check_scripts.py` ok; `?reset&autoplay` at 1920x1080 and 1280x960: the whole loop
  with likes and dislikes picked, no errors, no covered button, one Spine widget per idol, home
  overlaps empty.

Feedback round 4 (2026-12-01): name words, 8 letterings and the letter strikes, mascot accessories,
the debut, the member pick, Home's SHOW button.
- Letterings: WMAKV in all 8 styles side by side, zoomed: no inner strikes, no drips under letter
  points (the drop is a second ring, not the glyph shape).
- Mascots: all 7 plushies x their allowed accessories in one grid, read: every item on the head, eyes
  or side of the head; none floating.
- Member pick at 1280x960, 1600x720, 1920x1080, 2100x900, hit-tested: pick, a third pick replacing
  the first, a deselect; two picks dim the rest and fill both slots. Rect checks: no tag or idol hit
  box over Next or the slots, no tag off screen, no slot over the title's text (measured with a text
  Range: the title's box is full width).
- Debut at 1920x1080, 1280x960, 2100x900: the dance changes every 4 bars, the final pose at beat 32
  with Home shown; feet on the stage floor; gpu_profile at 854x393 dpr 2.75: GPU 80 ms/s, 60 frames/s.
  The member pick settles to 1 paint/s (258/s only while a pick's bio card and tags animate in).
- Home: `__game.homeOverlaps()` empty at 1280x960, 1600x720, 1920x1080, 2100x900; SHOW measured at
  3.95:1 (the art's) and hit-tested.
- `?reset&autoplay` at 1920x1080 and 1280x960: the whole loop, no errors, no covered button, one
  Spine widget per idol, home overlaps empty. ESLint clean; `check_scripts.py` ok.

Home at 4:3 (2026-12-01): SHOW TIME! covered Sora's name plate and the left buttons nearly touched
Luna's legs. Narrower than 16:9 the HUD buttons and the sign now shrink by one factor (`--hs`, CSS
`zoom`, down to 0.72; 0.75 at 4:3) and the lineup draws in toward the leader (to 0.86 of its spread
at 4:3), both in `home.js`. `__game.homeOverlaps()` lists every name plate, idol's feet or the mascot
that intersects a HUD button (bounding rects): empty at 1280x960, 1024x768, 1440x1080, 1600x900,
1600x720 and 2100x900, and after a full `?reset&autoplay` at 1280x960 (no errors; ESLint clean).

Home clean-up round (2026-12-01):
- Home at 1600x720, 1920x1080, 1280x960 and 2100x900, screenshots and crops of the feet read: every
  idol's feet on the rug, the leader a step forward, nobody floating; plates clear of the buttons;
  the mascot on the pouf beside Sora without covering her (moved apart after the first look);
  "SHOW TIME!" touched its art's edge (button widened, text a little smaller).
- Hit-tested: the sign opens the drawer, the shade closes it, a name plate opens a bio card, Group
  -> Start over -> No, SHOW TIME! opens the debut.
- `?reset&autoplay` at 1920x1080: the whole loop and home's sign, drawer, bio card and mascot, no
  errors, no covered button; ESLint clean; `check_scripts.py` ok. The asset tool re-run gives the
  same files (15 UI images) after pruning the unused Hub art from its lists.


Playtest feedback round (2026-12-01): name window, likes and dislikes, the zooming studio and the
judges' silhouettes and comments, bio cards on the member pick, members never matching the leader,
the pick dots, 10 letterings, art charms and accessories, the Home redesign.
- `node --check`, `check_scripts.py` (ok), ESLint (clean).
- `?reset&autoplay` at 1600x720 and 1280x960, every button pressed by hit-testing: create (hair,
  outfit, a like, the No thanks side, a name from the window) -> audition (3 stars) -> members ->
  name -> logo -> mascot -> debut -> home (drawer, a bio card, the mascot); no errors, no covered
  button, one Spine widget per idol.
- Hit-tested by hand at 4:3 and 21:9: likes and dislikes (a dislike tap once landed as a like: the
  side tabs' taps never reached their handler; fixed), the names window, two members and Next twice,
  the badge, the shade, Tap to style (covered for 0.25 s by the drawer's fading shade; fixed with
  `pointer-events: none` once it closes), settings, No, SHOW TIME!.
- Screens at 1600x720, 1280x960, 2100x900 read: likes grid fits in 5 columns; at 4:3 the fifth
  girl stood under Next (moved top right); the judges' silhouettes were dark on dark (lighter frames,
  a mask size per judge).
- Fixed: switching music while a track was still decoding threw in `sound.js` (seen when the audition
  opened before the menu music had decoded) and left the audition half entered.
- Leader with Hana's hair (19) and Nari's outfit (graffiti): Hana wore hair 10, Nari the denim set.
- `gpu_profile.mjs` at 854x393, dpr 2.75: home GPU 51 ms/s, members 53, the audition 155 (the room
  zooming with the camera, as in move-sketch), 60 main frames/s.

First build:

- `node --check idol-debut/*.js`; `check_scripts.py idol-debut.html`: ok; ESLint (js-classic-lint
  config): clean.
- `?reset&autoplay` through `cdp.mjs` at 1600x720: create -> audition (3 stars) -> members -> name ->
  logo -> mascot -> debut -> home in ~66 s, no console errors, one Spine widget per idol (6).
- `?reset&screen=audition&autoplay&fail`: SO CLOSE! with 0 stars, Try again, then a pass and on.
- Real input (PointerEvents at `elementFromPoint`): the name dice, a tab, a card and Next on create.
  Fixed after playtesting: the members screen's full-screen hit layer (`#mbHits`) sat over Next and
  swallowed its tap (autoplay called `next()` directly, so it never showed). The hit layers (`#mbHits`,
  `#hmHits`) now let taps through and only their idol boxes catch them; checked by tapping two
  members and Next twice at `elementFromPoint` (on to the group name).
- Every screen at 1600x720, 1280x960 (4:3) and 2100x900 (21:9), screenshots read: fixed the word
  chips wrapping, the back arrow under the step chips, Restyle's title running into the panel at 4:3
  and the leader's tag cut at the bottom.
- `gpu_profile.mjs` at 854x393, dpr 2.75: GPU 26-102 ms/s (debut highest: confetti and fireworks),
  JS up to 190 ms/s on members (five live idols), 60 main frames/s.
- Found on the 21:9 run and worked around: an idol hidden with her slot (`display: none`) comes back
  with NaN hair and skirt physics, so the physics-driven back hair and bangs vanish (hair 22 showed
  only its cap). `IdbCast.healPhysics` resets the physics when shown again and whenever a NaN turns
  up (logged as `physics reset`). The root cause in the runtime was not traced.
- Not verified: sound by ear, a real phone, safe-area insets on a notched phone, the host app.
