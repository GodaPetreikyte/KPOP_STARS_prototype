# It's you on stage, on the beat (concert)

> From `/audience-fit brainstorm` after the concert review (`design/reviews/audience-fit-concert-2026-12-14.md`), 2026-12-14.
> Picked: ideas A (it's you on stage) + B (feel the beat). Audience: 6–12 (`design/audience.md`). Pillar: **Be the idol**.

## The player's moment
The chorus kicks in and ↑↑ arrows glow on both sides. The child swipes both thumbs up just as the rings close. *Her* idol, the one with the little crown, throws her arms up on that very swipe, a gold "ON BEAT!" flash pulses from the arrows, and a bright note rings in the song's key. A beat later the other two girls copy her. Five moves later the camera swings onto her face, with her name and "LEADER" in the caption, and the crowd's light sticks wave in time.

## How it reads without words
- The crown or glow marks *your* idol.
- Your arms going up makes *her* arms go up, which shows cause and effect.
- On-beat is shown by a flash plus a sound. A late or early swipe still counts, with a softer flash.
- The ring closing onto the arrow already shows *when*.

## Rules
1. **Swipe makes the pose.** On a hit, the player's idol (`TL_LEAD`) plays a short accent of that move, then returns to the loop. On a full hit, the side idols echo it one beat later. A missed move gives no pose, so her loop just carries on and the difference is visible.
2. **On-beat grading.** The hit window stays [b − 2, b + 1] beats, so a 6-year-old still always hits. The praise word comes from *timing*: within ±0.25 beat of the ring is PERFECT (gold flash plus an in-key chime), within ±0.6 is GREAT, and the rest is NICE. Direction still has to be right; the angle no longer decides the word. **Stars are unchanged:** they come from missed moves only, so timing never costs a young player stars.
3. **Leader spotlight.** Her center moments come first and twice as often (a pattern of you, Luna, you, Sora), with her name and "LEADER" in the caption. She gets the killing-part hero shot and wears a small crown or glow all show.

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Swipe judging | Return each stroke's timing offset from `p.beat` | `swipe.js`, `concert.js hand()` |
| Idol poses | A one-shot accent on hit, and the side girls' echo | `concert.js`, `TlIdols.playOnce` |
| Director | A center-moment rotation weighted to `TL_LEAD`, her caption, the hero shot | `concert.js centerMoment`, `stagecam.js` |
| Audio | An in-key chime per PERFECT | `audio.js` |
| Tuning | `IS_SWIPE.beatPerfect` (0.25), `beatGreat` (0.6) | `consts.js` |

## Risks for this audience
- **The accent fighting the loop:** a one-shot over a dance loop can pop. It needs a short mix, or it looks like a glitch.
- **Timing must never cost a 6-year-old stars:** timing changes only the praise word, sound and flash.
- **The crown fighting the outfit:** keep it small so it doesn't hide the dress-up.

## Playtest questions
1. After one show, can kids say which idol was theirs, and do they say "I" when describing what she did?
2. Do 10–12-year-olds start aiming for PERFECT (on the beat) without being told? Do 6-year-olds notice the gold flash?
3. Does the pose on every hit feel like "she does what I do", or does it feel twitchy?
