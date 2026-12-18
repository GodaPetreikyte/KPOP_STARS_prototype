# She does what I do (every minigame moves the character)

> From `/loop-revamp` 2026-12-18 (`loop-revamp-2026-12-18-character-response.md`), Direction A with two borrowings, picked by the team 2026-12-18.
> Audience: 6–12 (`design/audience.md`). Goals: immersive and interactive, "I am the idol". Ready for `/design-system`.

## The player's moment
A Vocal run. A key lights and the child taps it on the word: the girl at the side opens her mouth and sings with a hand to her chest. A hold comes: the child keeps a finger down and the girl's arm rises with the note, and on release she spreads her hand to the crowd. Switch to Rap: on every ring tap she nods and punches on the beat; a double is a double pump. In Dance, every swipe snaps her into the move's pose.

## Rules
1. **Every judged input plays a reaction on the player's character**, in all six minigames (Dance, Vocal, Rap × Training rooms and concerts). It is a short one-shot on an overlay track (track 1) over the loop on track 0, so the beat never breaks.
2. **By role and kind:** Dance: the phrase's key pose (today's concert `strikePose`). Vocal tap: a mouth-open and a singing gesture. Vocal hold: the arm rises while held, a final pose on release. Vocal slide: the head turns with it. Rap ring: a nod or a punch; double: a double pump; chain: one flowing gesture run.
3. **Quality:** a PERFECT plays the bigger variant; a GREAT or NICE the normal one. **A miss plays nothing**: her loop just goes on. Nothing on her body ever shows failure.
4. **Variants cycle** (2–4 per kind) so a 3-minute song doesn't repeat one gesture; at most one reaction per half beat (rap speed).
5. **The combo face** (secondary): her expression warms with the combo and eases back over a phrase, never at once; the floor is a smile.
6. **Signature sets** (secondary, later): sets of reactions per role earned at title levels by skill, chosen in My Show.

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Reaction layer | New: `IS_REACT` (clips per role, kind and quality), `IsReact.hit(i, role, kind, quality)`, `hold`, `release` | `react.js` (new) |
| Dance | Training rooms and lessons call it on a hit; the concert's `strikePose` moves into it | `training.js`, `concert.js` |
| Vocal and Rap rooms | Their girl reacts on each hit, hold and release (today she loops a wave) | `keys.js` |
| Concert stretches | The vocal or rap girl reacts in a concert | `sections.js` |

## Risks
- The one-shot fighting the loop (pops): a 0.08 s mix in, 0.3 s out.
- Twitchy at rap speed: the half-beat limit; a chain as one flow.
- A gesture a parent finds unsuitable: no hip or wink clips in the table.

## Test first
A one-day prototype: the reaction layer in the Vocal Training room and the hit pose in the Dance Training room; ask 5 kids "Who made her sing?" (see the brainstorm).
