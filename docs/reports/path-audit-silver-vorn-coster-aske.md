# Path audit: the Crown's silver, Ostrander's, the lender, the Fourteen

Story-path auditor, first run, on v0.19.1 (branch `claude/review-tools`). Scope: sections 1, 2, 3 and 10 of `docs/reports/story-paths.md` (threads `silver`, `vorn`, `coster`, `aske`).

## Tool summaries

Before the fixes:

- `npm run paths`: story paths: 14 threads, 63 scenes, 835 routes, 286 outcomes, 205 combinations (39 unseen in 400 games); 0 routes end without closing.
- `npm run story`: violations: 0; unreached: 0; read-never-set: none; never-set: none.

After the fixes (other sessions were editing the same files at the same time, so the route count also includes their changes):

- `npm run paths`: 14 threads, 63 scenes, 841 routes, 291 outcomes, 205 combinations (39 unseen in 400 games); 0 routes end without closing.
- `npm run story`: violations: 0; unreached: 0; read-never-set: none; never-set: none.
- `npx tsc --noEmit -p .`: clean.

## What was read

| Thread | Scenes | Variants | Paths | Routes | Combinations |
|---|---|---|---|---|---|
| 1. The Crown's silver | 7 | 21 | 40 | 228 | 56 |
| 2. Ostrander's | 3 | 5 | 19 | 98 | 96 |
| 3. The lender | 3 | 8 | 10 | 20 | 15 |
| 10. The Fourteen | 1 | 2 | 6 | 12 | 4 |
| **Total** | **14** | **36** | **75** | **358** | **171** |

I also read the scene source for every scene in scope, the three contracts (`silver_convoy`, `false_weights`, `aske_plate`), the lender, Vorn and Fenn Dates in `dates.ts`, and the two sample playthroughs that contain *Vorn Asks About the Silver*. To measure the timing findings, I ran a scratch copy of the story explorer (400 games, 30 weeks, the same seeds and the same story-contract dispatch as `npm run story`). It recorded where the silver convoy was each time `vorn_board` fired, and which story contracts were still open each time `act1_slice_end` fired. The script was kept outside the repo.

## Findings, most severe first

### 1. Critical: Vorn asks when the wagons leave after they have left. Reported.

- **Where:** thread 2, every path of `vorn_board` (Paths 2.2B.1–3, 2.2C.1–2). Trigger at `src/engine/data/cast.ts:314`. The quarter_day echo is at `src/engine/data/events.ts:447-448`.
- **What is wrong:** the trigger checks only `silver_accepted && !silver_delivered && !silver_lost`, and that is still true while the squad is on the Anselm road. In the explorer, `vorn_board` fired 189 times: 68 with the convoy still on the board and **121 (64%) with the convoy already sealed and in the field**. Sample game 1111 shows it (`docs/playthroughs/game-1111.md:449-472`): squad 2 is on its way home with the silver, Vorn asks "I'd like to know when it leaves", the player answers "Tell her when the wagons leave", and the squad walks in with a Triumph the next week. In that state the choices also don't do what their detail lines say:
  - "The convoy will meet more trouble on the road" adds a tag to `ms.extraTags`. The trip was frozen by `buildSetup` at the door (`src/engine/expeditions/run.ts:46-66`), so the tag changes nothing.
  - "Reveals a danger on the convoy" (`revealContract`) only looks at the board (`src/engine/story/scenes.ts:248`), so it reveals nothing.
  - If the trip then fails, *The Crown's Payment Day* says "You gave her the date the wagons would leave. She may have passed it on." This blames a leak for a trip that had already left when the date was given.
- **Why it matters:** this is the beat where the player decides whether to leak to the bank. Two times in three, its premise is false and its costs are fake.
- **Fix:** add `&& s.board.some((c) => c.templateId === 'silver_convoy')` to the condition. The beat then fires only while the player can still choose when to send the wagons; its window (10–14) and the contract's six-week life (posted weeks 7–9) overlap enough for that. If main wants the beat in the field case too, add a second text instead: "I hear your people are on the Anselm road with the Crown's silver. The bank has a factor waiting at Anselm." Keep only "Tell her it's guild business" and the honest question there, with no reveal. This changes when a beat fires, so it needs main's decision and a fingerprint note.

### 2. Major: Half a Year can fire while the Aske or tapestry job is still open, and those outcomes are then never mentioned. Reported.

- **Where:** thread 1, Paths 1.5A–C. Source `src/engine/data/events.ts:485-515`. Contracts `aske_plate` and `last_tapestry` (story contracts last six weeks, `src/engine/economy/board.ts:107`).
- **What is wrong:** *The Family Silver* fires in weeks 17–24 (median 19) and *The Last Tapestry* in weeks 15–23. Half a Year fires in weeks 22–26 (median 23). In the explorer, Half a Year fired 249 times. In 42 of them the Aske job was still open (26 on the board, 16 in the field), and in 27 the tapestry job was still open (14 on the board, 13 in the field). Roughly two in three accepted Aske jobs are still open when Half a Year comes. Half a Year has a "still waiting" line for the salts but none for these two jobs. It is also the only scene that reads `aske_plate_saved`, `aske_plate_lost`, `tapestry_sold` and `tapestry_lost`, so a job that ends after it gets nothing beyond its own contract report.
- **Why it matters:** the act's summary says "This is where the scripted story ends for now" while a story job the player accepted is half done, and Lady Aske and Fenn's endings go unacknowledged.
- **Fix (either):**
  - (a) Add to `act1_slice_end`'s condition that no `aske_plate`, `last_tapestry` (or `salts`) story contract is on the board or in `s.missions`. The beat may then slip a week or two past 26.
  - (b) Add open-job lines, reading board and missions:
    - "Lady Aske's silver is still in her castle, waiting for your squad."
    - "The Siege of Carrow is still in the Treasury, waiting for your squad."
  - (a) is better, because the closing lines then always have a result to report.

### 3. Major: Coster can ask "what did I do wrong" after you have blackmailed him or sold his page to Vorn. Reported.

- **Where:** thread 3, `coster_page` Path 3.3A.1 or 3.3B.1 followed by `coster_bank` (any variant). Source `src/engine/data/cast.ts:592-616` and `cast.ts:668-683`.
- **What is wrong:** both are random follow-ups with no order between them. "Lean on him" ("Coster will never forgive you", attitude −30) and "Sell it to Vorn" (−20) set no fact. A later *Coster Takes It Personally* then has him come to the hall hurt that the bank bought part of the note: "I'd like to know what I did wrong." Half a Year's `coster_terms` line ("Coster still mentions the twenty silver he took off your note, usually when he wants something") also reads oddly after a blackmail. The combination is rare, because it needs `bank_paid_loan` and `coster_ledger`, and the explorer did not reach it.
- **Fix:** register a fact `coster_squeezed`, set by "Lean on him" and "Sell it to Vorn", and add `!s.flags.coster_squeezed` to `coster_bank`'s condition. Optionally, add a Half a Year line: "Alderman Coster crosses the street when he sees your people." This needs a new fact, so it is main's call.

### 4. Major: the bank's loan offer says you now owe the bank, and that debt never exists. Reported.

- **Where:** thread 2, Path 2.3.1 (`bank_offer`, `src/engine/data/events.ts:762`). The rule is at `src/engine/story/scenes.ts:320-323`. Coster's echo is in `coster_bank` ("once you owe them two hundred silver").
- **What is wrong:** "Accept" only takes 200 off the lender's loan. No bank loan is created and no "first refusal" rule exists. The result text ("Your debt is lighter, and you now owe some of it to the bank") and Coster's warning both promise a debt to Ostrander's. A careful player will look for it on the Hall screen and never find it.
- **Fix:** decide which one it is.
  - If it is a gift for loyalty, reword the result: "Vorn pays 200 silver of your loan to the lender. The bank will expect first call on your time." Then soften Coster's line to "Ask them what their favors cost next quarter."
  - If it is a debt, add a second loan held by the bank (an engine change).

### 5. Major: "She may have passed it on" when no squad went. Fixed.

- **Where:** thread 1, Paths 1.3B/1.3C with `vorn_told` and `silver_abandoned`. `src/engine/data/events.ts:448`.
- **What was wrong:** if the player told Vorn the date and then never sent the convoy, the default scene suggested Vorn's leak caused the loss. The contract's own expiry text says the wagons waited at Wenmouth ford for a squad that never came.
- **Fixed:** the sentence now shows only when the convoy was not abandoned (`s.flags.vorn_told && !s.flags.silver_abandoned`). STORY.md §5 (quarter_day) now records this.

### 6. Minor: missing costs on the silver commission's choices. Fixed.

- **Where:** thread 1, every path of `silver_summons`. `src/engine/data/events.ts:547, 558-559, 565`.
- **What was wrong:** "Accept the commission" gives Treasury +3 and its detail line didn't say so. "Decline" also adds Late payments +4 and Hobb & Daughters renown +4. A failed "Haggle" costs Treasury −2 and Fenn −5, and its detail named only the success.
- **Fixed:**
  - Haggle: `Guile check. Success: +60 silver on the contract.` → `Guile check. Success: +60 silver on the contract. Failure: Treasury −2, Fenn −5.`
  - Accept: `Adds "The Crown's Last Silver". …` → `Treasury +3. Adds "The Crown's Last Silver". …` (both versions of the line).
  - Decline: `Treasury −12. The Crown will find someone else, probably Hobb & Daughters.` → `Treasury −12, Late payments +4. The Crown will find someone else, probably Hobb & Daughters. Hobb & Daughters gain renown.`

### 7. Minor: "Unlocks bank contracts" when they are already unlocked. Fixed.

- **Where:** thread 1, Paths 1.3B.1 and 1.3C.1 (`quarter_day`, "Offer the bank your services"). `src/engine/data/events.ts:461`.
- **What was wrong:** about half of all games already have `ostranders_open` from Vorn's first visit, so the promise was false for them.
- **Fixed:** the detail now reads `Ostrander's +8, Lower Town −6` when bank work is already open, and keeps "Unlocks bank contracts." otherwise.

### 8. Minor: Coster offers a job the player already has. Fixed.

- **Where:** thread 3, Path 3.1.1 (the "Ask for something now as well" failure). `src/engine/data/cast.ts:29`.
- **What was wrong:** the failure adds *Short Weight at Hesketh's* and sets `coster_job` with no further choice, but Coster said "The job is still yours if you want it."
- **Fixed:** `"No," he says. "The job is still yours if you want it."` → `"No," he says. "The job is still yours."`

### 9. Minor: Lady Aske's "next week" against a six-week job. Fixed.

- **Where:** thread 10, Variant 10.1A (`silver_lost`). `src/engine/data/cast.ts:517`.
- **What was wrong:** she said the assessors "reach my castle at Aske next week", but the job stays on the board for six weeks and can be done in week five. The contract's own description says "the assessors could arrive any day".
- **Fixed:** `They reach my castle at Aske next week.` → `They could reach my castle at Aske any day.` The default still reads more urgently than the other variant ("next month").

### 10. Minor: a successful lie to Vorn pays nothing, which makes it the always-right refusal. Reported.

- **Where:** thread 2, Path 2.2B.2 / 2.2C.2 (`vorn_board`, "Give her the wrong date"). `src/engine/data/cast.ts:328-335`.
- **What is wrong:** success has no effect and nothing reads it. "Tell her it's guild business" costs Vorn −3, while the lie costs nothing on success. Nothing ever mentions that the bank's factor waited at Anselm on the wrong day.
- **Fix:** have the success set `vorn_misled`. Then either have *The Crown's Payment Day* (delivered) add "Vorn's factor at Anselm missed the wagons by a week. She has not mentioned it.", or let *Ostrander's Reads the Books* open colder.

### 11. Minor: "Lend the Crown the money" is never repaid. Reported.

- **Where:** thread 1, Paths 1.4A.2–1.4C.2. `src/engine/data/cast.ts:490`.
- **What is wrong:** the label and STORY.md §5 say lend, but the 150 silver never comes back and nothing mentions it again. A player who chose "lend" will expect repayment.
- **Fix:** relabel the choice "Pay the Crown 150 and hang the tapestry here". Alternatively, a later Fenn line or Date could pay it back, if main wants the debt kept.

### 12. Minor: Fenn still says the Hobbs' silver "went missing" after you proved it and Marta repaid it. Reported.

- **Where:** thread 1, Variant 1.4C, after Path 1.3D.1 ("Prove that Hobb skimmed the silver"). `src/engine/data/cast.ts:480`.
- **What is wrong:** the proof sets no fact, so Fenn's tapestry visit can't acknowledge it.
- **Fix:** set `hobbs_skim_proved` on that choice, and use this Fenn line when it is set: "Marta Hobb paid back what went missing on the way to the coast, thanks to you."

### 13. Minor: the Half a Year line for `aske_betrayed` implies invitations that never happened. Reported.

- **Where:** thread 10 → 1.5, `src/engine/data/events.ts:504`.
- **What is wrong:** "The Fourteen have stopped inviting your guild to anything." The guild met the Fourteen for the first time in that one scene.
- **Fix:** "Lady Aske tells the other families of the Fourteen that your guild sold her silver to the bank."

### 14. Minor: the payment-day result names Marta without checking that she is alive. Reported.

- **Where:** thread 1, Variant 1.3D (`quarter_day`, declined). `src/engine/data/events.ts:449` and the "Prove that Hobb skimmed" result (`events.ts:479`).
- **What is wrong:** `quarter_day` has no `npcs`, since it must fire. In a game where Marta died in an early guild war, "the criers are praising Marta" and "Marta Hobb pays back every coin" name a dead character. This is very rare before week 18.
- **Fix:** when `s.npcs.marta.status !== 'alive'`, say "the criers are praising Hobb & Daughters" and "Hobb & Daughters pay back every coin with interest".

### 15. Minor: Aske's question pays nothing. Reported.

- **Where:** thread 10, every path through `why` (`src/engine/data/cast.ts`, aske_plate `why` node).
- **What is wrong:** "Why not sell it and pay the bank?" gives her motive but no Intel, fact or option (STORY.md §7, "Questions should pay off").
- **Fix:** let the answer reveal one hidden danger on *The Aske Silver* once it is accepted, with her line "The road east is watched. Take the drove road over the moor." Or give +1 Fourteen standing for hearing her out.

### 16. Note: Vorn names Marta before the player meets the Hobbs.

`ostrander_agent` → `hobbs` node (`src/engine/data/events.ts:208-212`): "Marta charges what she likes…". *Hobb & Daughters* comes later (it requires `ostrander_agent`). This is for the plain-words reviewers: the first mention could be "Marta Hobb". A parallel session has since changed it to "Marta Hobb", so this is already handled.

### 17. Note: "The quarter payment is due."

Fenn's opening (`src/engine/data/events.ts:400`). This is close to the retired "quarter-day". It is consistent with the bible ("quarterly installments"), but it is for the plain-words reviewers to judge against the decided term "the Crown's payment day".

### 18. Note: combinations no explorer game reached

- §1.8: rows 17, 30, 31, 33–35, 44–47, 49–51 and 54–56 all combine `silver_bonus`, a passed haggle (about 1 in 4), with `start_arms`, `tapestry_bought` or `ostranders_open` after a loss. They are rare, not impossible.
- §2.4: the rows with `bank_paid_loan` and `vorn_told` or `vorn_honest` are rare because that follow-up needs Ostrander's standing of 15 or more.
- §3.4: rows 4, 12 and 15 (`coster_exposed` with `coster_job`) need Pask's strongbox page.

No dead content in these four threads.

## Tool issues (`scripts/story-paths.ts`)

1. **The combination rows overlap, and "Seen" double-counts.** A follow-up that never fired and one that fired with a no-fact choice get separate rows with the same fact values. "Seen" counts every game whose final facts match the row, whatever its history.
   - §2.4 rows 1, 2 and 3 are seen 58, 1 and 57 (58 = 1 + 57).
   - §3.4 row 8 (`coster_interest#3`) is seen 270 and row 9 (`coster_interest#3 → coster_page#1`) 268. `coster_page` needs `coster_ledger`, which only a handful of games set.
   - Suggested fix: merge rows with identical fact values, or count Seen against the route history.
2. **The story-contract state (on the board or in the field) is not modelled.**
   - `vorn_board` is shown as if every choice worked. In 64% of real firings the convoy was already sealed in the field, where `addTag` and `revealContract` do nothing (finding 1).
   - The combination histories assume a contract resolves before the next beat, as in "last_tapestry done → act1_slice_end". In 11–17% of Half a Year firings it hasn't (finding 2).
   - Suggested fix: for a scene that comes after a contract-adding scene, add the conditions "job open on the board", "job in the field" and "job resolved".
3. **Half a Year's payoff lines are not resolved.** Every variant of 1.5 shows `{people.join(' ')}` unresolved. "Reads" lists only `silver_delivered` and `silver_lost`, while about 19 facts are read "in code the export cannot show as text". The thread's main payoff scene can't be audited from the report. I read `src/engine/data/events.ts:493-513` by hand.
4. **Effects show only facts and contracts.** The "Effects" lines leave out standing, clocks, renown and attitude changes. That hid finding 6: the missing Treasury +3 on accepting the commission only showed in the source. Suggested fix: print every effect, so a detail line can be checked against it.
5. **Failure branches are not written out.** A failed check appears only as "(fails)" in the other-routes list, so its `failText` is never shown. Coster's wrong failure line (finding 8) and Vorn's "That isn't true, is it?" were visible only in the source.
6. **An impossible `[IF]` is kept.** Variant 1.3B (`vorn_honest`) still shows `[IF vorn_told]`, but `vorn_told` and `vorn_honest` come from exclusive choices of one scene. This has low impact.
7. **Grouping.** `audit` (*The Treasury Audits*) is listed in the Crown's silver thread though it reads no fact of the thread. This is harmless and is a grouping by patron.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 1 | 0 | 1 |
| Major | 4 | 1 | 3 |
| Minor | 10 | 4 | 6 |
| Note | 3 | — | 3 |
| **Total** | **18** | **5** | **13** |

Plus 7 tool issues.

Files changed by this audit:

- `src/engine/data/events.ts`, lines 448, 461, 547, 558–559 and 565;
- `src/engine/data/cast.ts`, lines 29 and 517;
- `docs/STORY.md`, the §5 quarter_day line;
- this report.

Nothing was committed.
