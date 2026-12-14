# The ending: bow, then the ending fairy (concert)

> From `/audience-fit brainstorm` on more immersion, 2026-12-14. Picked: ideas #7 (ending fairy) + #9 (bow).
> Audience: 6–12 (`design/audience.md`). Pillar: **Be the idol**. Builds on the existing "tap to turn on the lights" and "swipe up for the final pose" moments: a single gesture at each turning point of the show.

## The player's moment
The song ends, she swipes up, and the girls hit their final pose under confetti. The three turn to the crowd with their hands on their hearts. A big ↓ glows; she swipes down and they bow together while the applause swells. Then the lights dim to one spotlight, and the camera glides to a close-up of *her* idol. Three round bubbles pop up: 😉, 🫶 and ✌️. She taps 🫶, her idol makes a finger heart at the camera, a camera flash goes off and sparkles frame the shot. "Mina ♥ LEADER" slides in, the crowd screams, and the results appear.

## How it reads without words
- Each gesture is drawn: the ↓ arrow with the hint hand, then three picture bubbles of 96 px or more. There's nothing to read.
- Cause and effect are immediate: swipe down and they bow; tap a bubble and she does that pose.
- Nothing can fail. If she does nothing for about 4 beats, the group bows anyway, and her idol picks a pose.

## Rules
1. **Final pose, then the bow.** After the "Thank you!", a ↓ prompt appears and swiping down makes the group bow. With no swipe, they bow on their own after 4 beats.
2. **Ending fairy.** A close-up on the player's idol only, with 3 pose bubbles. The tap picks the pose, then a camera flash and a sparkle frame for about 2.5 s. Every bubble is a good ending.
3. **Then the results**, as now.
4. **No score.** The bow and the pose never change stars or fans.

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Show flow | New outro steps: `bow` (↓ prompt, auto after 4 beats), then `fairy` (bubbles, close-up), then results | `concert.js` |
| Camera | A close-up take on `TL_LEAD` that holds, the other girls dimmed | `stagecam.js` |
| Animation | A bow clip (the rig has none: a stand-in until an animator makes one); the three fairy poses from the rig's still poses | Spine rig; `consts.js` |
| Effects | Camera flash, sparkle frame, crowd scream | `idol-stage.html`, `audio.js` |
| Optional later | Save the fairy shot as a photocard in a collection | a separate design |

## Risks for this audience
- **No bow animation.** A stand-in may look stiff; an animator's clip is best.
- **Length.** The ending gets about 5 s longer. Keep it snappy, and let a tap skip to the results for replaying kids.
- **The wink.** If the rig can't close one eye, use another cute pose rather than a stiff one.

## Playtest questions
1. Do kids swipe down for the bow on their own, or does the hint hand have to show them?
2. Do kids pick different ending poses across shows, or always the same one?
3. Do kids ask to see their ending shot again? If they do, that's the case for photocards.
