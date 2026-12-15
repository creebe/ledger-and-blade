# Hand-over: audit-fixes

Branch `claude/audit-fixes`, merged with main at v0.20.3. Version **v0.20.4**: the brief said v0.19.4, but main had moved to v0.20.3 by the time this was ready. Not merged and not deployed.

## What was done

The first story-path audit left 55 findings open. The full disposition, with before-and-after counts by severity, is in `docs/reports/path-audit-after-fixes.md`.

- **Critical: Vorn.** *Vorn Asks About the Silver* fires only while the convoy is on the board. Its window is now 8–14 and it fires at 90% a week, so she usually comes the week after the guild accepts. In the explorer it fired with the convoy on the board in 101 of 101 firings.
- **Majors.**
  - Half a Year waits for open Act I story jobs. It stops waiting at week 32 and then names any job still open.
  - `coster_squeezed` stops *Coster Takes It Personally*.
  - The bank's offer says Vorn pays 200 silver of the loan to the lender, in return for first call on the guild's time. No bank loan exists. The offer comes once and needs at least 200 owed.
  - The Volunteer needs room in the hall. They arrive Lower Town Born and are never a veteran, a drunkard or greedy (new effect `recruitNoTraits`).
- **Dagny.** *Dagny Asks* now fires after every riot outcome.
  - Every guild that meets her sets `met_dagny`, the fact Act II reads. Barring the doors sets the new fact `riot_barred`.
  - She starts at a different attitude for each outcome, with its own opening.
  - Freeing Ansel turns on her dock news. Refusing her sends Ansel to the galleys (`ansel_lost`, `dagny_refused`), which Half a Year reports.
- **Door scenes** (STORY.md §5b, "Tense").
  - A door choice's result gives the squad's order.
  - A check that plays out on the road shows its odds with "The trip log will say how it went".
  - The outcome, and any effect line that would give it away, goes into the trip log.
- **Minors and notes.** Most are fixed. The ones not fixed each have a reason in the report.
- **Path tool.**
  - `npm run paths` lists every place a character who can leave play is named without a check.
  - The explorer records where each open story job is (on the board or on the road) whenever a scene fires, and `npm run paths` prints it.
  - A choice that tags or reveals a job that has left the board is a `job-gone` violation, so `npm run check` fails.
  - Both checks catch their original bugs: the old Marta case and the old Vorn case, which gives 117 violations.
- **Main's additions.**
  - No Hobbs quarter share is taken on an operation against the Hobbs (`run.ts`, with a test).
  - New fact `dagny_refused`, read by Half a Year.
  - I skipped `coop_made_good`, failure versus expiry, and the Hobbs closing. None of the threads I touched needed them, so they would have had no reader.

## What was checked

- **`npm run check`:** 133 tests pass, including 8 new ones in `tests/audit-fixes.test.ts`, one of which fails on any merge-conflict marker. The story checker has 0 violations. Banned terms: 0. Negation flags went from 27 to 25.
- **`npm run paths`:** 0 unchecked character names, 0 choices on a job that had left.
- **Reviewers:**
  - The plain-words reviewer ran twice and the path auditor four times: group 1, group 2, and the two final auditors.
  - The engine, story, writing and balance reviewers also ran.
  - Every reviewer ran report-only, and I applied their fixes.
- **Sim and balance:**
  - `npm run sim` (100 games) on the branch: 49/70/61/0, against 57/74/62/1 on main.
  - The balance reviewer ran 2,000 to 6,000 games per setting at eb5344e: caution 0.5 gave 68.4% on main and 67.2% on the branch (about 1.3 standard errors), 0.35 gave 55.0% and 54.5%, and 0.65 gave 61.2% on both. That is noise.
  - The later commits add the Hobbs-share fix (it doesn't move the fingerprint), the once-only bank offer and Coster's silver fallback. They weren't re-measured at that scale.
- **Fingerprint (every non-id string blanked):** main is `d5b4108b…`, the branch `86ab4441…`.
  - Each content commit moves it, for a known gate or timing change: the Vorn and Half a Year gates, the Volunteer, Coster, Dagny firing after every riot, *Watched*'s gate, the Bad Nights member, Marta's cake, the bank offer, and the new Jory lines changing the remark draw.
  - The path-tool commit left it identical.
  - Removing the Hobbs-share fix alone leaves it identical, because the bot never raids the Hobbs while they hold a share in those 40 games.
- **Story export:** regenerated. The owner's doc snapshot was not touched.
- **Not checked:**
  - A phone.
  - The playthroughs, which were not regenerated.
  - The door-scene card in a browser. The odds note is plain text in the transcript.

## Open: for main or the owner

1. **"First call"** is promised by Vorn, Coster and Orme, and nothing ever calls on it. Either give `bank_paid_loan` a payoff in Act II, or drop the words.
2. **Door checks still apply their world effects in the yard.** Heat and a wound show up on the HUD and roster as soon as the order is given. Fixing this means holding the effects until the trip settles (option (b) in the engine review), which is an engine change.
3. **ARC.md.** `met_dagny` is now true in nearly every game. Should Act II beats 41 and 61, and 48's speaker rule, also require `!dagny_refused` or Dagny's attitude ≥ 0? Coster's votes beat (40) also needs a ruling after `coster_squeezed`. Both are noted in ARC.md.
4. **The ten minors still open in the final audit** are listed in the report: Mayne's "Let them decide", *Fresh Tracks*, and backer details.
5. **Path tool limits still open:**
   - It doesn't drop cross-backer or `EXCLUSIVE_FACTS` combinations before grouping, so it reports 297 unseen combinations, almost all impossible.
   - It shows no `log` effects and no failed door results.
   - It can't see rival intel lines or faction blurbs, which is where the Plaice finding was.
6. **Intermediate reports.** `path-audit-fixes-group1.md`, `-group2.md`, `path-audit-final-1.md` and `-2.md` are kept in `docs/reports/` as the record.
