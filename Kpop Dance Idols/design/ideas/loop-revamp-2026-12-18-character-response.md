# Loop revamp: Idol Stage, the core (every minigame moves the character)

> Date: 2026-12-18 · Build: branch `design-market-loop` at 5459c4a (plus uncommitted onboarding changes) · Skill: `/loop-revamp` (focus: core, whole loop checked)
> Evidence: `design/reviews/market-fit-whole-game-2026-12-15.md` (3 days old) · `design/audience.md` · ideas `be-the-idol-concert.md`, `loop-revamp-2026-12-17-*` · the code · the idol rig's animation list (230 clips, read in headless Chrome)
> Defaults used: as the 2026-12-17 brainstorm (no licensed IP, TutoBits, small team). They barely touch a core-feel question.
> The ask (2026-12-18): "every minigame of each role [should] affect the characters in some way, to bring in immersion, so that players feel they are controlling those characters. For example when the player plays as a dancer, each swipe moves the character in response."

## Today's loop

```
 tap / swipe ──► judged ──► bursts, praise word, +pts      (the body plays on its own clock)
      ▲                                         │
      └──────────── next note ◄─────────────────┘
 WANTED:  tap / swipe ──► judged ──► HER BODY ANSWERS (pose / mouth / punch) ──► her face, the group ──► the crowd
```

| Minigame | Input | What the character does today | Weak link (source) |
|---|---|---|---|
| Dance, concert | swipe | On a hit the group strikes the phrase's key pose (`concert.js strikePose`, track 1 over the dance) | The dance itself runs on a timer: a miss shows nothing on her |
| Dance, Training room and lesson | swipe | The phrase's clip on a timer; no hit pose (lesson tracing only: the pose follows the traced share, `IS_TRAIN.poseEase`) | Input gives bursts and words, nothing on the body |
| Vocal, Training and concert | tap, hold, slide | The girl at the side loops a wave clip at 0.8 (`keys.js` `MS_CLIPS.wave`); in a concert's vocal stretch she keeps dancing | Nothing answers the player: she doesn't sing when you sing |
| Rap, Training and concert | ring tap, double, chain | As Vocal | Nothing |

Session, meta and live layers are as in `loop-revamp-2026-12-17-positions.md`; this brainstorm only touches them through the core.
The weak link is the team's goal "what the player does visibly changes what happens on stage" (`audience.md`), and market-fit need #1 (cause and effect is learned by seeing it).

**What the rig already has** (no new art): one-shot poses (`kpop poses/*`, `kpop pose one shots/*`, `kpop dance moves one shots/*`), six singing loops (`01 old/moonlet singing/singing 01–06`), mouth shapes (`examples/lips max chin 01–04`), K-pop gestures (`01 old/kpop moves/*`: bang pumps, shoulder bounce point, cupid arrow, TT cheeks), cheers (`01 old/poses/*`), and slider tracks (`sliders/arm L/R position setup`, `face turn horizontal/vertical`, `lip setup`, `eye blink`, `hip twist`).

## Seeds
1. Every hit is a pose: in every role and every mode.
2. Live puppet: the finger drags her arm along the swipe; letting go snaps the pose.
3. Lip sync: each Vocal note opens her mouth; a hold keeps the note and raises her arm; a slide turns her head.
4. Rap flow: a ring tap is a nod or a punch; a double a double pump; a chain a shoulder-bounce run.
5. A miss shows on her kindly: a little "oops", then back on the beat (never a fall).
6. Your energy is her dance: hits lift her from a sway to the full choreo; misses cool her.
7. A face meter: nervous to beaming with the combo (brows, eyes, blush, mouth).
8. The members echo your hit a beat later; the crowd copies your gesture.
9. Choose a flourish: on a marked beat, the swipe's direction picks one of two poses.
10. A PERFECT pushes the camera in on her.

## Direction A: She does what I do (a reaction on every input)
**Pitch:** Tap and she sings, swipe and she dances, hit the beat and she raps.

| Layer | The new loop | Kept / changed / cut / new vs today |
|---|---|---|
| Core | Every judged input plays a short reaction on the player's character: Dance the move's key pose; Vocal a mouth-open and a singing gesture; Rap a nod, a punch or a pump. A PERFECT plays a bigger version. A miss: her loop goes on | Changed: the concert's hit pose becomes one layer for all six minigames. New: Vocal and Rap reactions |
| Session | As today; the run ends on the same screens | Kept |
| Meta | Reaction sets ("signature moves") earned at titles, by skill | New (secondary) |
| Live | A new set is a table row of rig clips | New, cheap |

**Trend hook:** *KPop Demon Hunters* (June 2025; still a top-10 kids' costume in Oct 2026, market-fit [10–12]): performing *is* the power. The pattern only, not the IP. What stays when it fades: "my character answers me", a plain rhythm-game virtue (Rhythm Heaven, since 2006, *memory*).
**Market gap:** no kid-safe game where *your* idol answers *your* input (the Netflix minigame is taps only; Toca's concerts have no mechanic; market-fit summary).
**Marketing:** 3-second hook: a thumb taps and the idol belts the note · store screenshot: a finger on a key, her mouth open on the beat · trailer beat: rap chain, her punches on each ring · shareable: the My Show replay with her signature set · search: "kpop singing game for kids", "kpop dance game".
**Updates:** content unit: a reaction set (2–4 clips per role and kind) · cost: data (rig clips exist; over 60 one-shots unused) · cadence: with each title or city · month 3: a city's choreo set and a "cute" and a "cool" signature set · events: a theme week's set stays earnable after it.
**Between drops:** play: city choreo sets differ per city · create: choose the signature set in My Show · master: PERFECT versions, sets earned at titles · care: in the hub she practises her signature move. Month 2, no drop: Monday a Rap room run to reach Lv 7 and its "Cool" set; Wednesday My Show with the new set; Saturday a concert in Paris with Paris's choreo.
**Lines check:** no reading (it is all bodies) · no buy prompts · no chance (sets by skill) · 0–1 steps beyond expectation.
**Risks:** pops at the blend; twitchy at rap speed (rings every half beat); a gesture a parent finds unsuitable (hip, wink). **Riskiest assumption:** a 0.2–0.3 s reaction on an overlay track reads as "she did it because of me", not as a glitch.

## Direction B: Hands on her (live puppet)
**Pitch:** Your finger is her hand.

| Layer | The new loop | Kept / changed / cut / new vs today |
|---|---|---|
| Core | While a finger is down, the rig's slider tracks follow it live: an arm along the swipe, the face with a slide, the lip with a held key, the bounce with a tap's force; letting go snaps the move's pose | New: per-frame rig driving |
| Session / meta / live | As today | Kept |

**Trend / gap:** as A. **Marketing:** strong in person, weak on a small store frame. **Updates:** every outfit needs a slider check (clipping): heavy. **Between drops:** none new.
**Lines check:** two-arm doubles are two controls at once, hard under 8 (market-fit need #5): reshaped to one arm, the other mirrors.
**Risks:** a straight swipe lasts about 0.15 s, too short for an arm to follow visibly; the sliders were made for setup, not performance. **Riskiest assumption:** slider poses look good over the real choreo.

## Direction C: Your energy is her dance (momentum)
**Pitch:** The better you play, the bigger she dances.

| Layer | The new loop | Kept / changed / cut / new vs today |
|---|---|---|
| Core | Hits in any role lift her energy tier: sway (the floor, never a stop) → groove → the full choreo → fever (beaming face, blush); misses ease her down one step over a phrase. The members join as the group's energy rises | New: an energy state; the clip families become tiers |
| Session / meta / live | As today | Kept |

**Trend / gap:** as A, weaker (energy and fever are common in rhythm games). **Updates:** tiers are data; the face needs tuning. **Between drops:** none new.
**Lines check:** "she dances less" can read as a punishment at 6: reshaped (the floor is a happy groove; one step down at most, over a phrase).
**Risks:** a step removed from each tap; the youngest may feel blamed. **Riskiest assumption:** kids link her tier to their playing at all.

## Scores
| Criterion (weight) | A | B | C |
|---|---|---|---|
| Audience fit (×2) | 5 | 3 | 4 |
| The team's goals (×2) | 4 | 5 | 4 |
| Trend | 4 | 4 | 4 |
| Market gap | 4 | 4 | 3 |
| Marketability | 5 | 4 | 4 |
| Updatability | 5 | 2 | 4 |
| Between drops (×2) | 4 | 3 | 3 |
| Build cost from today | 5 | 2 | 3 |
| Risk | 4 | 2 | 3 |
| **Weighted total** | **49** | **37** | **40** |

- **Audience fit:** A: one input, one clear answer, works at 6 with no reading. B: two-arm doubles are hard under 8. C: a cool-down can read as a punishment.
- **The team's goals:** B is the most "I control her"; A gives it on every note; C makes the whole dance depend on you but a step removed.
- **Trend:** the same "performing is power" pattern for all three.
- **Market gap:** A, B: no competitor makes your idol answer your input. C: energy and fever are common.
- **Marketability:** A's tap-and-she-belts is a 3-second hook; B is hard to see on a phone; C needs time to show.
- **Updatability:** A: new sets are data rows. B: slider checks per outfit. C: tiers are data, the face needs tuning.
- **Between drops:** A: the sets give the master and create answers. B, C: nothing new.
- **Build cost:** A generalises `strikePose`, which exists. B: new per-frame rig driving. C: an energy state and tier mixing.
- **Risk:** A: one blend question, cheap to test. B: a rig-quality unknown. C: how young kids feel about the cool-down.

## Recommendation
**A, with two borrowings.** A reaction layer on every input in all six minigames (Dance, Vocal, Rap × Training and concert). From B, only where the finger is already held down: a Vocal **hold** raises her arm while held, a **slide** turns her head with it, a Dance **swirl** pose follows the traced share (lesson tracing does this already). From C, only the face: her expression warms with the combo and never drops fast.
**Cut:** live arm-following on straight swipes (too fast to see), and dancing less on misses.

### The systems

**Essential: the reaction layer**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Reaction layer** (`IsReact`): each judged input plays a short reaction on the player's character, by role, note kind and quality |
| 2 | Scaling problem | The same reaction over a 3-minute song repeats: 2–4 variants per kind, cycled; rap speed (rings every half beat) can make it twitchy |
| 3 | Reset point | Each note; each run; each new title (a new set) |
| 4 | Variety at each reset | Variants, PERFECT versions, a city's choreo, earned sets: all data (rig clips), no new art |
| 5 | Core and secondary | Core: a hit → her reaction, in every minigame. Secondary: holds and slides following the finger, the combo face, signature sets |
| 6 | Modules | `idol-stage/react.js` (new: the table `IS_REACT` and `IsReact.hit/hold/release`); calls from `training.js` (Dance rooms, lessons), `keys.js` (Vocal and Rap rooms), `sections.js` and `concert.js` (concert stretches, `strikePose` moved in) |
| 7 | Maintenance | **Frustrated:** none (it never blocks). **Bored:** repeats → variants and sets. **Confused:** which girl is mine → the existing crown and glow; twitchy at rap speed → one reaction per half beat at most, a chain plays as one flow |
| 8 | Player experience | "She did that because of me": the body answers within about 100 ms of the input, on the beat |
| 9 | Fresh again | New sets at titles, a city's choreo, PERFECT versions to chase |
| 10 | The problem it solves | The team's goals "immersive" and "I am the idol" (`audience.md`); market-fit need #1 (shown, not told) |
| 11 | Who it entertains | 6–8 (cause and effect), 10–12 (PERFECT versions, sets to collect) |
| 12 | Games in the conversation | Rhythm Heaven Groove (every input animates a character, *memory*), the Netflix KPop Demon Hunters minigame (taps only), Just Dance 2026 (your own body) |
| 13 | What solves it | A one-shot on an overlay track (track 1) over the dance or singing loop on track 0, so the beat underneath never breaks; mixed in 0.08 s, out over 0.3 s |
| 14 | What doesn't | Depth for older kids (needs the PERFECT tiers and timing medals); the session layer; the crowd |
| 15 | Steps beyond expectation | 0–1: kids expect "my character moves when I play" |
| 16 | Who has done it | Rhythm Heaven since 2006, still going in 2025 (*memory*); most mobile tap games (Magic Tiles 3) dropped characters for a note highway |

**Secondary: held notes follow the finger**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Hold and slide control**: while a Vocal hold is held her arm rises (slider `arm R position`), a slide turns her head (`face turn horizontal`) |
| 2 | Scaling problem | Per-outfit clipping as arms rise |
| 3 | Reset point | Each held note |
| 4 | Variety | Arm, head, a final pose on release: data |
| 5 | Core and secondary | Core: hold raises. Secondary: the slide's head turn |
| 6 | Modules | `react.js` (`hold(t)`, `release`), `keys.js` and `sections.js` hold handling |
| 7 | Maintenance | **Confused:** a short hold barely moves: a minimum raise |
| 8 | Player experience | "I'm holding the note, she's holding it" |
| 9 | Fresh again | Each song's holds fall on different words |
| 10 | Problem | The held input, where the player's finger rests longest, answers continuously |
| 11 | Who | All ages |
| 12 | Games | Karaoke games' pitch bar (*memory*) |
| 13 | What solves it | The slider's track time follows the hold's share |
| 14 | What doesn't | Straight swipes (too short) |
| 15 | Steps beyond | 1 |
| 16 | Who has done it | Not seen in a kids' game (*memory*) |

**Secondary: the combo face**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Combo face**: her expression warms with the combo (blush, a smile, eyes) |
| 2 | Scaling problem | None (a fixed curve) |
| 3 | Reset point | A combo break (eases back over a phrase, never at once) |
| 4 | Variety | Fixed |
| 5 | Core and secondary | Secondary as a whole |
| 6 | Modules | `react.js` face, from the combo in `concert.js`, `keys.js`, `training.js` |
| 7 | Maintenance | **Frustrated:** a 6-year-old reading a cooler face as blame → the floor is a smile |
| 8 | Player experience | "She's having fun because I'm doing well" |
| 9 | Fresh again | Each run starts smiling |
| 10 | Problem | Emotion on the performer, not only on the crowd |
| 11 | Who | 6–8 most |
| 12 | Games | Rhythm Heaven's reactions (*memory*) |
| 13 | What solves it | The rig's face slots on an overlay track |
| 14 | What doesn't | Anything about skill |
| 15 | Steps beyond | 0 |
| 16 | Who has done it | Many character games (*memory*) |

**Secondary: signature sets**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Signature sets**: a set of reactions per role (e.g. Cute, Cool, Power), earned at title levels and chosen in My Show |
| 2 | Scaling problem | Sets run out: new ones are data rows of rig clips |
| 3 | Reset point | Each title |
| 4 | Variety | A new set: data |
| 5 | Core and secondary | Secondary as a whole (A works without it) |
| 6 | Modules | `IS_REACT` sets, `ranks.js` unlocks, `myshow.js` picker |
| 7 | Maintenance | **Confused:** what a set does → its preview plays on the girl |
| 8 | Player experience | "That's my move" |
| 9 | Fresh again | A new set changes how every run looks |
| 10 | Problem | Between drops: master and create (`references/loop-lenses.md`) |
| 11 | Who | 10–12 most |
| 12 | Games | Emote sets in kids' games (Roblox, *memory*) |
| 13 | What solves it | Earned by skill at titles, never by chance |
| 14 | What doesn't | Long-term live content |
| 15 | Steps beyond | 1 |
| 16 | Who has done it | Emote collections are common (*memory*) |

## Test first
1. **One-day prototype** (the riskiest assumption): the reaction layer in the **Vocal Training room** (she does nothing today) and the hit pose in the **Dance Training room**. Show 5 kids a build with reactions and one without; ask "Who made her sing?". Go on if most say "me" only with reactions and nobody calls it twitchy. If the Vocal reactions read as glitches: hold a singing loop while notes are live instead of per-note reactions.
2. **Stage 1:** `react.js` in all six minigames (dance poses, singing mouth and gestures, rap pumps). Proves it holds up at rap speed.
3. **Stage 2:** holds and slides follow the finger; the combo face. Proves the borrowings.
4. **Stage 3:** signature sets at titles, chosen in My Show. Proves the between-drops answer.

## Questions for playtests and parents
1. After one run, do kids say "I sang" or "she sang"?
2. At rap speed, do the punches feel cool or twitchy?
3. Does a 6-year-old notice the reaction stopping on a miss, and does it upset them?
4. Do 10–12-year-olds chase PERFECT for the bigger version?
5. Do parents find any gesture (hip, wink) unsuitable? (Common Sense flagged suggestive moves in Just Dance; market-fit.)
