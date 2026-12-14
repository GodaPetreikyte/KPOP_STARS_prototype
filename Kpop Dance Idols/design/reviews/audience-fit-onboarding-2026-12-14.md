# Audience fit: Idol Stage, onboarding

> Date: 2026-12-14 · Build: branch `idol-stage` at commit 0b977f7 · Skill: `/audience-fit review onboarding`
> Screenshots and raw audit JSON: `C:\Users\godap\AppData\Local\Temp\claude\s\292654127382\scratchpad\audience-onboard\` (temporary: it may be cleared; re-run the review to regenerate)

**Judging for:** children about 6–9 who like K-pop, music, dancing and dress-up, with parents as gatekeepers (`design/audience.md`).
**Checklist:** `lens-young-kids.md`.
**Screens walked (14):**
- Create: hair, likes, name picker
- Training: start, waiting for input
- Audition: intro, mid-play, failed try, passed try
- Meet the group, group name, logo
- Phone size (844×390): create, training, meet the group

**Verdict: FIT WITH FIXES.** The onboarding is strong for this audience on a tablet: dress-up from the first second, a forgiving audition, and no money or pressure anywhere. Two things hold it back: the key instructions are carried by text, and on a phone everything shrinks to half size.

| Dimension | Rating | Key evidence |
|---|---|---|
| Can: reading | Friction | The one instruction you must follow is text: "Trace both arrows from 1 to the star, one hand each side" (11 words, 22 px). The likes labels are 14 px. Choosing a name means reading 12 names. |
| Can: motor | Fits (tablet) / Misses (phone) | Tablet: the smallest target is 64 px, apart from the group-name word chips at 53 px. Phone: Next is **31 px** tall and the name pill is 33 px, both below the 44 px adult minimum. Labels are **8–9 px**. |
| Can: thinking and difficulty | Fits | Categories open in order, and each step teaches one thing. Tracing is one side, then "Now the other side!". The audition passes at **35% of moves hit**, with unlimited retries. |
| Want: appeal and rewards | Fits | The first screen is already a dressed idol in a dressing room, with 0 taps to the first fun. Then judges react ("So smooth!"), bandmates arrive with matching likes, and the player names the group and designs its logo. |
| Trust: money, pressure, content, data | Fits (one content check) | No prices, shop, ads, links, timers or free-text entry; names and words come from lists. Content check: the starting outfit and Luna's training outfit are crop tops. |

## Blockers
None for a tablet build. The phone sizes below become a blocker if the game ships on phones.

## Friction
1. **Phone size, all screens: the controls are half size** (audit 08a–c). The game scales its 1280×800 stage to fit the screen's height. At 844×390 that makes Next 200×31 px, the name pill 116×33 px, the category tabs 53×49 px, and Meet the group's Next 92×43 px. Labels drop to 8–9 px. Small hands miss small targets, and the checklist's floor is 44 px.
   **Fix:** if phones are a target, let the main controls (Next, tabs, cards) grow on short screens to a minimum height of about 64 CSS px. Otherwise state "tablet only" in the release notes.
2. **Training, first lesson: the instruction is text-only and doesn't match the picture.** The line says "…from 1 to the star", but the end points are drawn as **hearts** (04a). A 6-year-old can't read the line. The pointing hand's demo helps, but the words carry the "one hand each side" rule. A 7–8-year-old who can read is told to look for a star that isn't there.
   **Fix:** say "heart" (one word, in `training.js:66`), or draw a star. Ideally replace the sentence with the hand demo on both sides, plus a short voice line.
3. **Name picker: a 12-option text list with nothing picked.** The name starts empty, and Next opens the picker before training (03). Non-readers can only tap at random. The dice works, but it's small (64 px) next to the title.
   **Fix:** start with a random name already picked, the way the group name starts as StarGlow. The picker then becomes optional.
4. **Likes and dislikes: 12 topics with 14 px labels** (02). The emoji carry most of the meaning, which is good. The checklist's comfortable range for one screen is 4–6 options; 12 is a lot. It's also unclear without reading how a topic goes into DISLIKES rather than LIKES.
   **Fix:** make the labels 18 px or larger, and animate the first pick flying into its slot so the rule is shown, not told.
5. **Group name: 20 word chips that are 53 px tall** (07a). That's in the 44–63 band, and it means choosing by reading. The pre-picked StarGlow and the dice keep this from being a problem; it's minor.

## Polish
6. **"Late nights" as a like** (02). That's an odd value to suggest to 6–9-year-olds, given bedtimes. Swap it for something like "Sleepovers" or "Puppies".
7. **The step pills** ("You · Training · Audition · Group", 18 px) are text-only. Small icons would let non-readers follow their progress.
8. **The outfits are a parent check, not a finding.** The starting K-POP top and Luna's training top show the midriff, and the idols wear eyeshadow and lip colour. That's typical of the genre and not sexualised in these poses, but a quick parent check is worth it (see the playtest questions).

## Already fits well
- **Dress-up from the very first second.** The idol is fully drawn, and the hair cards are 125 px and easy to tap.
- **Locked categories open one by one, with lock icons.** That's one decision at a time.
- **Every important button is pink, large and in the same place** (bottom right).
- **Training demonstrates with a hand**, and tracing is one side at a time, not a two-hand coordination test.
- **The audition is generous:**
  - a swipe counts from 2 beats before to 1 beat after the ring closes (about 1.6 s);
  - on ↑↑ and ↓↓ one middle swipe counts for both hands;
  - 35% of moves hit passes;
  - failing replays at once while the judges say "Try again!" and "Almost!".
- **The bandmates' bios mark the likes they share with the player.** That's a nice moment of friendship.
- **The logo maker uses only pictures** (ABC styles, colours, charms), so it's ideal for non-readers.
- **Trust is clean:** no currency, prices, ads, links or free text in the whole onboarding.

## Not assessed
- **The result popups' visuals** ("SO CLOSE!" / "YOU'RE IN!"). Autoplay presses their buttons, so they couldn't be screenshotted. Their wording comes from `onboard.js:392`.
- **The debut popup and the arrival in the hub.**
- **Sound and voice.** The headless runs played no audio.

## Follow-up (2026-12-14)

- **Correction to Friction 2.** The trace's end dot *is* a star (`trace.js`, `isStar5`). The gold pacing heart rests on it for a beat at the end of each pass and covers it, and that's the moment the screenshot caught. **Fixed:** the tip no longer names a marker that can be hidden. It now reads "Trace both arrows from 1 to the end, one hand each side" (and "Trace the line from 1 to the end" for swirls). The rest of the finding stands: the tip is still text that young children can't read.
- **Fixed Friction 3.** A new save starts with a random name from the list. Next from likes still shows the name list once, with that name already ticked: one tap keeps it, and the player can also pick another or roll the dice. (A first version skipped the list altogether, which lost the naming moment. Reverted on the team's call.) Checked headless: the list opened with "Jia" ticked, and keeping it led on to the first lesson.

## Top 3 fixes (smallest change, biggest gain)
1. **Change "star" to "heart"** in the trace instruction (one word, `training.js:66`).
2. **Pre-pick a random idol name**, so no non-reader faces an empty choice.
3. **Settle the device question.** If phones are in scope, give the main controls a minimum size on short screens.

## Playtest questions (what only real players can answer)
1. Can a 6-year-old finish the first Open Arms trace from the hand demo alone, with no adult reading the line?
2. Do children understand how to put a topic in DISLIKES rather than LIKES, without help?
3. How long does the whole onboarding take a 6-year-old compared with a 9-year-old, and where do they pause?
4. On the real device, how often do children miss Next or the category tabs?
5. Do parents who look over a shoulder comment on the outfits or makeup, and how do they feel about them?
