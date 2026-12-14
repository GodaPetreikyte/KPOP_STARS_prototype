# Audience fit: Idol Stage, concert (Seoul)

> Date: 2026-12-14 · Build: branch `idol-stage` (working tree after commit 0b977f7) · Skill: `/audience-fit review` (concert)
> Screenshots and raw audit JSON: `C:\Users\godap\AppData\Local\Temp\claude\s\292654127382\scratchpad\audience-concert\` (temporary: it may be cleared; re-run the review to regenerate)

**Judging for:** children 6–12 who like K-pop, music, dancing and dress-up, with parents as gatekeepers (`design/audience.md`).
**Checklist:** `lens-young-kids.md`, plus a **Fantasy** dimension for the team's three goals: immersive and interactive, a real music and rhythm game, and the kid *is* the idol.
**Moments walked (9):**
- Intro, the "It's showtime!" ready screen, the first prompt
- Combo 5 with a center moment, fever and the killing part, a run of misses
- Finale into results, results
- Phone-size play (844×390)

**Verdict: FIT WITH FIXES for "clear and fun", and it MISSES "the kid is the idol".** The concert is readable, kind and spectacular, so 6–9-year-olds will understand it and enjoy it. But the player watches from the crowd, their swipes don't move the idol, and the beat isn't judged. It plays more like cheering for an idol than being one, and 10–12-year-olds will find little to master.

| Dimension | Rating | Key evidence |
|---|---|---|
| Can: reading | Fits | Play needs no reading. The only instruction on the ready screen is "Tap when you are ready", with a tapping hand. The HUD numbers (600, 143, "+0") are abstract but not needed. |
| Can: motor | Fits | Swipe zones are whole screen halves, direction counts within ±55°, and one middle swipe counts for both hands on ↑↑ and ↓↓. Phone: the HUD text drops to 8 px, but play is unaffected. |
| Can: thinking and difficulty | Fits (6–9) / Friction (10–12) | One prompt at a time, 21 prompts in about 60 s, one every 2.2 s. Misses only reset the combo, with no fail. There's nothing to master for an older child: timing isn't graded and there are no harder modes. |
| Want: appeal and rewards | Fits, with one gap | A dark-stage reveal, a K-pop music-video camera, the crowd lighting up with light sticks, gold, sparkle and fever tiers, and confetti. But fever needs 16 moves in a row out of 21, so many players never see the best part. |
| Want: Fantasy (immersive, rhythm, "I am the idol") | **Misses** | Audience viewpoint, the idol's dance doesn't depend on the player's moves, the beat isn't judged, and the player's idol isn't singled out. |
| Trust: money, pressure, content, data | Fits | No prices, ads or timers; coins are earned only. Same outfit note as in the onboarding review (crop tops). |

## Blockers
None. Every child can finish a show, and nothing on the parent side raises a flag.

## Misses for the fantasy goal
1. **The camera puts the player in the audience, not on stage.** Two rows of silhouettes seen from behind fill the bottom quarter of every shot (c2–c9), and `crowd.js`'s own comment says "you are in the crowd". The picture says "you're watching a concert", not "you're performing one". **Fix direction:** keep the crowd, but turn it toward the player. A "stage view" shot from behind the player's idol, looking out at the cheering, light-stick-waving fans, would sell "this is *my* concert", especially for the killing part.
2. **The idol dances the same with or without the player.** All three play the phrase's loop whatever happens. A miss resets the combo and makes a sound, but the idol's body never responds (`concert.js:296` `danceMove`, `concert.js:434` `miss`). **Fix direction:** the gestures already *are* dance moves (↑↑ Hands Up, ↓↓ Drop, ←→ Open Arms). On each hit, play that pose on the player's idol, right on the swipe.
3. **It's a rhythm game where the rhythm doesn't count.** PERFECT, GREAT and NICE come from the swipe's **angle**, not its timing (`swipe.js:194`). Any swipe in a 3-beat window (about 1.6 s) counts the same. The ring that closes on the beat is drawn but never rewarded. **Fix direction:** keep the wide window for a hit, but give PERFECT for being close to the ring's beat. Add an "on the beat!" sound and flash, and optionally a harder level for older kids.
4. **The player's idol isn't singled out on stage.** She has no marker, name or crown. Center moments rotate evenly through all three girls (`concert.js:399`; Luna takes the first one, c4). The onboarding made her the LEADER, but the concert doesn't show it. **Fix direction:** give the player's idol the first and the most center moments, and the killing-part hero shot, with her name caption. A small crown or glow could show which one is her.

## Friction
5. **Most players won't see fever, the best moment.** Fever (lasers, flames, the killing part with black bars, c5) needs combo 16, and Seoul has 21 prompts. One full miss among the first 6 prompts makes it impossible. **Fix:** set fever by the share of the song played (e.g. the last chorus always gets the killing part), and let a high combo make it bigger.
6. **The show is sparse for older kids.** One gesture every 2.2 s, with only one prompt type early on. **Fix:** a difficulty that adds prompts on the off-beats and holds, for 10–12-year-olds.
7. **On phones the HUD shrinks to 8–9 px** (c9): fan counts, the outfit bonus and "MOVES". Play itself is fine.

## Polish
8. **The "+0" outfit chip next to the fan bar** has a small grey icon that doesn't explain itself (c3). For young kids, the fan bar alone is enough during play.
9. **Singing.** The game already has sing-along lyrics with word-by-word fill for the hub's jukebox (`lyrics.js`), but the concert shows none. Showing them, even just the chorus, would add a lot of "I'm the idol" for little work.

## Already fits well
- **The dark-stage reveal**, the silhouettes and "It's showtime!", ends on a tap that *turns the lights on*. The player starts the show.
- **The gestures are dance moves.** Hands Up, Drop and Open Arms are the strongest foundation for "I am the idol".
- **Forgiving input:** half screens, ±55°, one middle swipe for both hands, and a wrong-way swipe can be retried.
- **Readable feedback:** an arrow blinks gold and vanishes on a hit, and the crowd lights up one fan per hit with a light stick.
- **The music-video camera** pushes in, pans and cranes, with a different stage style per city.
- **No fail state.** Misses cost stars and fans, never the show.
- **A short show** of about 60 s plus the intro.
- **Clear results:** 3 stars and "Superstars!", with rewards shown as pictures.

## Not assessed
- **Sound.** Headless runs are silent, so whether the hit sounds sit on the beat or feel musical wasn't judged.
- **The finale's "Swipe up!" pose and the teaching hands.** Autoplay skipped them, and the onboarding uses the teaching hands up first.
- **Other cities' stages and songs.** Only Seoul was walked.
- **The player's created idol on stage.** The test save used the default Mina.

## Top 3 fixes (smallest change, biggest gain)
1. **Make the player's swipe move her idol:** play the matching pose (Hands Up, Drop or Open Arms) on the player's idol at each hit.
2. **Reward the beat:** PERFECT when close to the ring's beat, an "on the beat!" sound, and keep the wide window for a hit.
3. **Put the player's idol in the spotlight:** her first center moment and the killing-part hero shot, a crown or glow, and fever guaranteed in the last chorus.

## Playtest questions (what only real players can answer)
1. After one show, ask "Who were you in that concert?" Do kids say the idol, a fan, or "nobody"?
2. Do 10–12-year-olds want a second play, and on what difficulty? Where do 6-year-olds lose the arrows?
3. Do children swipe on the beat by themselves, or as soon as the arrow appears? Does an "on the beat!" signal change that?
4. Can kids point to *their* idol on stage without being told which one she is?
5. Does the pastel, cute style feel "for little kids" to 11–12-year-olds, or still cool?
