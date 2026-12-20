# Hand-over: playtest-fixes-3 (v0.22.1)

**Done.** The owner's notes 25–53 (docs/playtest/2026-12-19-notes.md), one row each in docs/playtest/playtest-fixes-3-samples.md, plus main's four story-summary §8 mismatches. Decisions with reasons are in docs/plan/DECISIONS.md, "Playtest fixes 3".

**Checked.** `npm run check` passes: 339 tests, story checker at 0 violations with nothing unreached or unused, 0 banned terms. `npm run paths` has 0 routes ending without closing. `npm run sim` gives careful survival of 73% (100 games). `sim:arc` at 1,000 careful games (balance reviewer): year 1 70.7%, year 2 92.4%, median silver 3,733 at week 96 and 3,916 at week 144; all ARC §8 bands hold. Reviewers: plain-words, writing, story-path-auditor (docs/reports/path-audit-playtest-fixes-3.md) and balance; their fixes are in.

**Not checked.** No browser check of the UI lines; ui-reviewer not run (the UI changes are text only, plus one muted line on the board). `sim:arc` was run before the last small change (story contracts lose their ±10% spread); `sim` after it is unchanged within noise.

**Open.**
- Owner to confirm the line added after their note-49 text ("Her papers are open on the table…"), which keeps `vorn_slip` true.
- Coster quotes the full first payment even after an early payment (path audit m4, older than this branch).
- Fenn's quote is computed before Accept adds Treasury +3, so at standing 22–24 the posted pay can be 15% higher than he said.
- Year-one feud rate is 27% (target about a third); main wasn't measured at 1,000 for comparison.
