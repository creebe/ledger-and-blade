# Path audit: the backers (thread `backers`)

Audited by the `story-path-auditor` agent on branch `claude/review-tools`, game v0.19.1 (2026-12-15). Scope: section 11 of `docs/reports/story-paths.md` (the old soldiers, the wool merchant, the co-op and the Arcanists; `docs/STORY.md` §5e). Each backer's thread fires only for that start, so each was read as its own story, against the start-screen text (`data/starts.ts`), the `charter` scene's backer line (`events.ts` `BACKER_LINE`) and the start Codex lines (`codex.ts` `start_*`).

## Tool summary lines

After the fixes below:

- `npm run paths`: `story paths: 14 threads, 63 scenes, 835 routes, 287 outcomes, 205 combinations (39 unseen in 400 games); 0 routes end without closing`
- `npm run story`: `violations: 0; unreached: 0; read-never-set: none; never-set: none`
- `npx tsc --noEmit -p .`: clean. `npx vitest run`: 95 passed.

## What was read

- 13 scenes (4 old soldiers, 3 wool merchant, 3 co-op, 3 Arcanists) and 1 story contract (`pension_chest`, all three endings).
- 99 variants (86 that fire, 13 "does not fire"), 142 paths, 301 routes.
- 4 thread-end combinations (2.00e+7 raw route combinations). All four were reached by explorer games (104, 92, 103, 101 of 400). Nothing outside the thread reads a backer fact, so the table can only split by backer. That is correct, and it means no backer choice is ever mentioned again after the payoff (see N1).
- Because of tool issue T1, the four payoff scenes' choice lists were read from the source (`backer-scenes.ts`), not from the report.

## Findings

### Minor

**M1. Fixed. Orme blamed the player for turning him down after a failed payment plan.** Wool merchant, `orme_board` variant 11.7D (`orme_job_refused`, set by a failed Guile check on "Agree a payment plan"). `backer-scenes.ts:376-378`. The board scene opened with `"You turned me down," Orme says.` On the failed-plan route the player tried the job and Orme was the one who rejected Varley's offer ("Orme says that is no use to him"). The line also covered `orme_refused` alone, where "turned me down" pointed back to the first visit.
Fix: `"You turned me down," Orme says.` → `"You didn't collect Varley's debt for me," Orme says.` (any `orme_job_refused`) / `"You told me the license bought me nothing," Orme says.` (`orme_refused` only). The rest of the line is unchanged.

**M2. Fixed. The co-op's "the rest of it back" when nothing had been paid back.** Co-op, `coop_meeting` variant 11.10E (`coop_stayed_out`, not `coop_repaid`). `backer-scenes.ts:532`. "Some of them want the rest of it back. That's 80 silver." The guild had paid nothing back, so "the rest" was wrong.
Fix: "the rest of it back. That's 50" after `coop_repaid`; otherwise "Some of them want it back. That's 80 silver."

**M3. Fixed. `coop_hire`'s promise was never mentioned in the payoff.** Co-op, `coop_meeting` (all variants with `coop_hire`). `backer-scenes.ts:533-536`. Promising first hire told the player "If the guild stands by the co-op, it will offer you a recruit later in the year", but the meeting text never mentioned it. With help, a third choice appeared that Nan's "Which do you want?" line didn't mention. Without help, the promise vanished.
Fix: two new lines, both based on facts the scene already reads:
- with `coop_stood` or `coop_paid`, while the hall has room: `"You promised our families first place when you hire. One of our porters is ready to join."`
- after `coop_stayed_out`: `"You promised our families first place when you hire. After the river steps, none of them want to join."`

STORY.md §5e beat 27 is updated to match.

**M4. Fixed. The wool merchant called the lender "the merchants' bank".** `orme_visit`, all variants. `backer-scenes.ts:294`. Everywhere else "the bank" means Ostrander's (for example Nan's "gone over to the bank", Jory, Vorn). The decided term for the lender is "a group of merchants who lent you the money for the hall".
Fix: "the board of the lender, the merchants' bank that holds your loan" → "the board of the lender, the group of merchants who lent you the money for the hall".

**M5. Fixed. "The bread you handed out" when the guild paid the bakers.** `riot_fed` is set by two bread-riot choices: hand out the guild's stores, or pay the bakers (`events.ts:320, 328`). `orme_debt` (11.6B, 11.6D, 11.6F) `backer-scenes.ts:335` and `coop_box` (11.8B) `backer-scenes.ts:453` both said the guild "handed out bread".
Fix: "Varley was in the bread line when your guild handed out bread." → "Varley was in the crowd your guild fed at the bread riot." In `coop_box`, "The bread you handed out helped." → "Feeding people at the bread riot helped."

**M6. Fixed. "Half a year" at weeks 18–21.** `vets_year`, all variants. `backer-scenes.ts:211`. "It is half a year since the four of them paid for your guild license." The beat fires in weeks 18–21, and Half a Year (beat 17) comes after it in weeks 22–26.
Fix: "It is half a year since" → "It is almost half a year since".

**M7. Fixed. Mirela's tests took "six weeks", but the results came 10 to 17 weeks later.** `college_note` → `college_proof`. `backer-scenes.ts:608, 616`. She asks in weeks 4–8 and reports in weeks 18–21 at the earliest. The text never said why it took longer.
Fix: "six weeks of tests" → "a few months of tests". "I'll have results in six weeks" → "I'll have results in a few months". STORY.md §5e beat 28 is updated to match.

**M8. Reported. Sending Tobin's comrade to Mayne is never mentioned again.** Old soldiers, Path 11.3A.3 / 11.3C.3 / 11.3E.3 ("Send them to Captain Mayne"). `backer-scenes.ts:183-189`. That choice sets no fact, so `vets_year` has no comrade line (Tobin talks about the comrade in the other three cases).
Proposed fix: add a fact `vets_comrade_ninth` to that choice (and to the `EXCLUSIVE_FACTS` group with the other three), and give `vets_year` the line "Tobin says his comrade is with Captain Mayne's Ninth now." when Mayne is alive.

**M9. Reported. The +15 silver from the payment plan isn't explained.** `orme_debt` "Agree a payment plan" `backer-scenes.ts:345-351`. Orme pays "a third of whatever you bring back", and the result says Varley pays 10 silver a month. The guild gets +15 at once, which neither line explains.
Proposed fix (text only, but it adds a story detail, so for main): resultText "Varley pays 45 silver now and agrees to pay Orme 10 silver a month after that. Orme accepts the plan."

**M10. Reported. Orme's "You charged me the posted rate" has nothing to point to.** `orme_board` variants 11.7E/11.7F (`orme_fair`). `backer-scenes.ts:379`. The guild never charged Orme anything. Its only job for him paid a third of a debt, not the posted rate.
Proposed fix: `"You kept to the terms you set," Orme says.` Or have `orme_debt` pay the posted rate after `orme_fair`.

**M11. Reported. "Send her back to her tests" leads nowhere.** `college_proof`, `college_brew` with `assay_licensed`. `backer-scenes.ts:574`. Mirela "goes back to testing the college's reagents", but the tests never report and the choice gives only Renown +1. On this route she never started the tests ("back" is also off).
Proposed fix: resultText "Mirela packs up her still and starts testing the college's reagents." Better still, the result could set `college_tests` late for a line in a later beat (a new beat is for main).

**M12. Reported. The speaker is shown as Mirela when she doesn't speak.** `college_proof`, the `college_brew` variants 11.13E–J. `backer-scenes.ts:675`. The scene is about an Assay Office clerk finding the still, and Mirela says nothing.
Proposed fix: add a line for her in those branches, e.g. `"The clerk has my still," Mirela says.` Or make `speaker` depend on `college_tests` (the speaker is static today).

**M13. Reported (another thread's file). College starts with a stillroom never hear Plaice say he wrote the fire report.** `plaice_inspection` `cast.ts:424-427` picks the stillroom text before the college text. The college thread (`college_proof`: "The Office reopens its report on the fire") and STORY.md §5e ("Plaice wrote the report on it (beat 14)") rely on the player having heard it.
Proposed fix: in the stillroom branch, add "I knew your founders at the college. I wrote the report on the fire." when `s.start?.backer === 'college'`. That belongs to the Assay Office thread's auditor or owner.

**M14. Reported. The seat at the wool merchants' table promises weekly work that never comes.** `orme_board`, `backer-scenes.ts:380` ("where the merchants hand out work every week"). The choice gives the lender +8 and Influence +2, and no work appears.
Proposed fix: drop the promise: "...a seat at the wool merchants' table." Or tie the seat to lender contracts on the board.

### Notes

- **N1.** No backer fact is read after the payoff (combinations table: 4 groups, by backer only). Half a Year has no backer lines, which STORY.md §5e already lists as open. The old soldiers' threat "we'll tell every old soldier in Varrow" (refusing after `vets_shut`) and the co-op's "gone over to the bank" have nothing behind them later. Half a Year lines for each payoff would close this.
- **N2.** `orme_first_call` ("Orme will ask for favors") and `orme_fair` lead to the same single favor. They differ only in standing, the refusal penalty (−8 vs −3) and one line. That is a real but thin choice.
- **N3.** For the Arcanists, the tests usually beat brewing (40 silver in, then +120, or Renown +2 and less Assay competition). Brewing without an Assay license ends in a 50-silver fine or a feud. That is for `balance-reviewer` if it matters.
- **N4.** "Turn them away" (`vets_comrade`) adds +1 renown to the Hobbs even when the firm has closed (`rivalRenown` defaults to `hobbs`). This is harmless because the rival is inactive, and the detail line already drops the Hobbs.
- **N5.** Elsie Varley is a dyer on Tallow Street, which is the guild's own street (STORY.md §2), and no line says so. That is a missed chance, not an error.
- **N6.** The bible's "Open (for main)" note said the start screen still read "The Exchequer likes old soldiers." `starts.ts` no longer has that line, so the bible note is updated (**Fixed**, `docs/STORY.md` §5e).

Checked and sound: each thread's first beat matches its start text, charter line and Codex line (four soldiers from the lost war; a wool merchant who belongs to the lender; Lower Town porters and small traders; two Arcanists expelled over a fire, with the Assay Office's record). Every scene has an affordable choice in every state: each money choice has a free alternative, and the recruit choices fall away when the hall is full while others remain. Exclusive facts hold. Gil's "Tobin made me come" after `vets_shut`, the pension outcomes in `vets_comrade` and `vets_year`, the loan-paid-off fallbacks, and Plaice alive or dead in `college_surety` and `college_proof` all read correctly. College beat 29 always comes after Plaice's own visit: `plaice_inspection` is forced at the end of its window, so the college thread can't stall.

## Tool issues

**T1. Payoff choices from the wrong branch (all four payoff scenes).** `scripts/story-export.ts:385` collects only top-level `return` statements in a choices function: `fn.body.statements.filter(ts.isReturnStatement)`. A `return` inside `if (...) return [...]` is skipped. So `vetsYearChoices`, `ormeBoardChoices`, `coopMeetingChoices` and `collegeProofChoices` show only their last (default) branch in every variant:
- 11.4M (`vets_share`) shows "Take their 60 silver off the loan" instead of "Pay them the 100 silver" / "Tell them the guild has no silver".
- 11.7D (`orme_job_refused`) shows "Ask him to cut your loan" instead of "Pay Orme 60 silver" / "Let the board decide".
- 11.10B (`coop_stood`) shows "Pay back {owed} silver" instead of the Intel, supplies and recruit choices.
- 11.13E (`college_brew` with a license) shows "Pay the Office's fine" instead of "Keep her brewing" / "Send her back to her tests".

The route and outcome counts for these scenes are wrong too (`vets_year` has 108 routes = 37 variants × 3 default choices). Other threads with the same `if (...) return` pattern will be affected the same way.
Fix: in `rawChoices`, walk `IfStatement`s, taking the `thenStatement`'s returns with `shownIf` + the condition, and the statements after it with `not (condition)`.

**T2. Local template values are not resolved.** In 11.10B–F, `coopMeetingChoices` shows "Pay back {owed} silver · −{owed} silver" (`const owed = ...`). In 11.13, `collegeProofChoices` shows `[IF (college_bond ? 30 : 0)]` although `college_bond` is known in that variant. In 11.12B, the difficulty shows as `s.flags.assay_licensed ? 11 : 15` and the detail has stray spaces ("Guile check , easier because you hold a license .") although `assay_licensed` is known.

**T3. A merged variant leaves an `[IF]` unresolved.** 11.10B merges `coop_stood` / `coop_paid` and then prints `[IF coop_stood or coop_paid] … [ELSE] …` in the opening, although the condition is true in both merged cases. (The per-path script below it is resolved correctly.)

**T4. Impossible input combinations are shown.** 11.5B/11.5C split `coster_job`, `weights_exposed` and `weights_failed` as independent facts, which gives combinations like "not `coster_job`, `weights_failed`" (the weights contract only exists after `coster_job`). This is harmless here because the text is the same, but it inflates the variant list.

**T5. The Effects line shows only facts and contracts.** Silver, standing, morale, renown, intel, recruits and items are left out. For example, Path 11.1A.1 shows "sets `vets_books`" but leaves out Treasury +3, and payoff paths have no Effects line at all. The `detail` text usually carries them. Even so, a check of what a choice really does has to go to the source.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 0 | 0 | 0 |
| Minor | 14 | 7 | 7 |
| Note | 6 | 1 | 5 |
| **Total** | **20** | **8** | **12** |

Tool issues: 5 (T1 makes the report unreliable for every payoff scene that picks its choices with `if … return`).
