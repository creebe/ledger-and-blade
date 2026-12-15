# Path audit: do the first-audit fixes hold? (silver, vorn, coster, aske, hall)

Scope: commit `e3377ce` on `claude/audit-fixes` (findings 1-4 of `path-audit-silver-vorn-coster-aske.md`, findings 1-2 of `path-audit-hall-world-road.md`), judged against the working tree as it stood during this audit. Other sessions were editing the same tree, and several lines changed between the commit and this audit. Where that happened it is noted, so main can check which version lands. No file under `src/`, `scripts/` or `docs/STORY.md` was edited, and nothing was committed.

## Tool summaries

- `npm run paths` (first run): `story paths: 14 threads, 63 scenes, 817 routes, 291 outcomes, 160 combinations (62 unseen in 400 games); 0 routes end without closing`. A parallel rerun during the audit changed this to 840 routes, 303 outcomes, 166 combinations (70 unseen). The extra routes came from the Lower Town thread (Dagny), which is outside this scope.
- `npm run story`: `violations: 0; unreached: 0; read-never-set: none; never-set: none`.
- `npx tsc --noEmit -p .`: clean. `tests/audit-fixes.test.ts`: 5 of 5 pass.
- Coverage (`docs/reports/story-coverage.md`): `vorn_board` fired in 28% of games (weeks 8 / 10 / 14), with `silver_accepted` in 52%. `act1_slice_end` fired in 100% (weeks 22 / 23 / 28, 8 after the window). `quarter_day` fired in 99% (max week 21). `coster_bank` fired once, `coster_page` 8 times, `bank_offer` 14 times, `volunteer` 15 times.

## What was read

| Thread | Scenes | Routes | Combinations |
|---|---|---|---|
| 1. The Crown's silver | 7 | 228 | 56 |
| 2. Ostrander's | 3 | 112 | 48 |
| 3. The lender | 3 | 20 | 20 |
| 10. The Fourteen | 1 | 12 | 4 |
| 12. The hall | 7 | 18 | 1 |
| **Total** | **21** | **390** | **129** |

I also read the source behind each fix:
- the story scheduler (`story/scenes.ts:62-100`: a window's end forces the beat; it does not close it);
- board expiry (`economy/board.ts:107,142-152`: story jobs stay six weeks);
- mission settle and withdraw (`expeditions/run.ts:539-597`, `core/turn.ts:237-259`);
- the rivals' board takes (`rivals/rival.ts:34`: story jobs are excluded);
- `createMember` and `TRAITS`.

## Do the fixes hold?

| Fix | Holds? | Evidence |
|---|---|---|
| Vorn only while the convoy is on the board | **Yes** | `cast.ts:315`. Events trigger after `missionPhase` (`turn.ts:439`), so a convoy sent this week is already off the board. Rivals never take story jobs. After week 14 the beat is forced, and it stops when the job expires (board filter). `addTag` and `revealContract` now always act on a board contract, so both detail lines are true. The `quarter_day` echo (`vorn_told and not silver_abandoned`) is consistent. |
| Half a Year waits for open Act I jobs | **Yes** | `events.ts:494`. All five jobs set a fact when they succeed, fail, are withdrawn or expire, so every waiting case ends with a line. The window's end forces the beat once the condition holds, so the scene can't be lost, only delayed (max week 28 in the explorer). Silver is covered through `after: ['quarter_day']`. |
| `coster_squeezed` blocks *Coster Takes It Personally* | **Yes** | `cast.ts:620`, set at `cast.ts:690,702`. The fact is registered, read and set. |
| The bank offer no longer promises a bank debt | **Mostly.** One knock-on line is left (finding 2). | `events.ts:768`. |
| The Volunteer needs room and can't be a veteran | **Yes** | `events.ts:739,742`. `scenes.ts:262-266` removes `veteran` and refunds its wage. The test runs 60 rolls. |
| `salts_accepted` retired | **Yes** | It has no readers or setters left in `src/`, `scripts/`, `tests/` or the bible. |

## Findings, most severe first

### 1. Major: the commit's new `aske_betrayed` line was wrong. Fixed in the working tree (uncommitted, by a parallel session).

- Thread 10 → 1.5. Path 10.1A.2 / 10.1B.2 → Half a Year. `src/engine/data/events.ts:508`.
- Commit `e3377ce` changed the line to "Lady Aske tells the other families of the Fourteen that your guild sold her silver to the bank." On that path the guild sold nothing. The choice is "Tell the bank's assessors", and the result is "The assessors reach Aske two days early and list every spoon." The commit's `docs/STORY.md:186` repeats the same claim.
- The working tree now reads "…that your guild told the bank's assessors about her silver.", and STORY.md says the same. That is correct.
- **Action for main:** make sure this version, not the commit's, is what lands.

### 2. Major: Coster's reply still treats the bank's payment as a loan with a rate. Reported.

- Thread 3, Paths 3.2B.1 / 3.2C.1 / 3.2D.1 (route 2). `src/engine/data/cast.ts:633-637`.
- After fix 4, the player has just read "Vorn pays 200 silver of your loan to the lender." Nothing was borrowed from the bank. Then the choice "Tell him the bank offered a better rate" leads to Coster's reply "Their rate is better this quarter. Next quarter, ask them what first call on your time is costing you." The bank has no rate. The fix removed the debt but left the loan language in the follow-up that echoes it.
- **Why it matters:** this is the only scene that reacts to `bank_paid_loan`. It contradicts the result the player read a few weeks earlier.
- **Fix:**
  - label: `Tell him the bank made a better offer`
  - result: `"The bank's money is cheap this quarter. Next quarter, ask them what first call on your time is costing you."`

### 3. Minor: "first call" is promised to three parties and nothing ever calls on it. Reported.

- `bank_offer` (`events.ts:766,768`): Vorn's offer and result now both say "first call" (the parallel tree changed "first refusal" to "first call", so the terms now match).
- `coster_bank` route 1 (`cast.ts:629`): "promise the lender first call on your work … You write it out and you both sign it."
- The merchant backer's `orme_first_call` (STORY.md:383) also promises first call.
- No rule or later scene reads any of these promises, and the two signed promises conflict without anyone noticing. Before the fix this was a debt that never existed. Now it is an obligation that never comes.
- **Fix (pick one):**
  - (a) Give `bank_paid_loan` a payoff. For example, Vorn's bank contracts get a "the bank calls on its first call" line, or a later Vorn scene asks for a squad with a cost if refused.
  - (b) Make the offer a plain favor. Offer text: `…In return, she says, the bank would like to be remembered when it needs a guild.` Result: `Vorn pays 200 silver of your loan to the lender.` Then fix finding 2's reply to match: `"Next quarter, ask them what they want for it."`
  - Either way, add `bank_paid_loan` to the bible's Vorn row and §5 as a payment, not a debt.

### 4. Minor: the bank offer says "200 silver" when the loan may be smaller. Reported.

- Thread 2, Path 2.3.1. `src/engine/data/events.ts:764` (condition `loans.length > 0`), `story/scenes.ts:325-327` (`max(0, principal − 200)`, but the line always says "reduced by 200 silver").
- The fix's new result names the sum outright: "Vorn pays 200 silver of your loan." With 120 left on the note, the player reads 200 and sees 120 come off.
- **Fix:** add `&& s.loans[0].principal >= 200` to `bank_offer`'s condition, as `loan_review` does (`dates.ts:225`).

### 5. Minor: the Volunteer can still be a sixteen-year-old Drunkard or a Greedy kid who "works for a small wage". Reported.

- Thread 12, Path 12.5.1. `src/engine/data/events.ts:738-742`, `people/members.ts:24-31`.
- The new `recruitNoTraits` mechanism is there. Only `veteran` is excluded. `drunkard` (1 in 12 a slot) sits badly with "sixteen at most". `greedy` (wage +2, "Loyalty falls twice as fast when unpaid") contradicts "They'll work for a bed and a small wage."
- **Fix:** `recruitNoTraits: ['veteran', 'drunkard', 'greedy']`.

### 6. Minor: the Volunteer's detail line omits the wage. Reported.

- Same place. "Take them in" reads "A free recruit joins, Lower Town Born. Lower Town +2". The recruit costs a weekly wage (profession wage −3, minimum 4). The co-op's matching choice says "A recruit joins at a low wage" (`backer-scenes.ts:407`).
- **Fix:** detail `A recruit joins at a low wage, Lower Town Born. Lower Town +2.`

### 7. Minor: `coster_exposed` and `coster_squeezed` are not registered as exclusive. Reported.

- `src/engine/data/facts.ts` `EXCLUSIVE_FACTS`. In the lender combinations table (3.4), rows 12, 16, 18, 19 and 20 pair `coster_exposed` with `coster_squeezed`. That pairing can't happen: both come from different choices of one fire-once scene (`coster_page`), and `coster_page` stops firing once `coster_exposed` is set. That is 84 phantom route combinations, all "Seen 0".
- **Fix:** add `['coster_exposed', 'coster_squeezed']` to `EXCLUSIVE_FACTS`.

### 8. Minor: the bible doesn't record the Volunteer and bank-offer changes. Reported.

- `docs/STORY.md` has no entry for *A Volunteer* (room check, Lower Town Born, never a veteran). The Vorn cast row (`STORY.md:113`) still says only "Offers to buy part of your loan", without saying that the bank pays the lender and holds no debt.
- **Fix:** add one line each in the hall/world events section and the Vorn row.

### 9. Note: Vorn's beat now reaches only about half of the players who take the silver.

- Coverage: `vorn_board` fired in 28% of games against 52% `silver_accepted`. A player who sends the convoy the week they accept it never meets the beat, so `vorn_told` and `vorn_honest` (and their payment-day lines) never come up for them. The bot sends early. Human players who prepare first will see it more often.
- If main wants every accepting player to meet Vorn, the first audit's alternative still applies: an on-the-road variant ("I hear your people are on the Anselm road with the Crown's silver…") with only the refusal and the honest question, and no reveal. That is new content, so it is main's call.

### 10. Note: Half a Year can now land up to about week 30.

- The latest case: `aske_plate` fires at week 22-23, sits on the board for six weeks and then goes out on a trip. In the explorer the max was week 28, and the 30-week explorer can't see later. "Half a year has passed since the Treasury issued your guild license" still reads fine at week 30. No change needed. Keep it in mind if a later beat assumes Half a Year comes by week 26.

### 11. Note: older saves.

- A save in which the page was already used before v0.19.4 lacks `coster_squeezed`, so Coster can still come to ask "what did I do wrong". This is rare (it needs `bank_paid_loan` too), and a migration isn't worth it. A save carrying the retired `salts_accepted` flag is harmless, because nothing reads it.

### Still open from the first audit (not part of these fixes, unchanged)

- Finding 10: a successful lie to Vorn ("Give her the wrong date") sets nothing, which makes it the always-right refusal. `cast.ts:330-337`. Proposal: on a pass, set a fact that removes the Soldiers danger Vorn's leak would add, or makes the convoy's ambush phase easier.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 2 | 1 (in the working tree, by a parallel session) | 1 |
| Minor | 6 | 0 | 6 |
| Note | 3 | n/a | 3 |
| **Total** | **11** | **1** | **10** |

All five fixes under audit hold: Vorn's timing, Half a Year's wait, Coster's block, the bank's non-debt, and the Volunteer's room and no-veteran rule. No dead text, unset fact or stuck scene came out of them. The one wrong line they introduced (`aske_betrayed`) is already corrected in the working tree. The bank-offer fix leaves Coster's "rate" reply out of step (finding 2).
