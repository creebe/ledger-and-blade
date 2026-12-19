# Hand-over: main (paused after Act II, 2026-12-19)

The owner asked: "continue through to the end of act 2, and then pause." Act II is complete and merged on `main` at **v0.22.0**. The live site is still **v0.19.1**: the owner hasn't approved a deploy, and the recap comes first.

## Where things stand
- Plan: `docs/plan/ROADMAP.md`. Progress: `docs/plan/STATUS.md`. How the owner decides: `docs/plan/DECISIONS.md`. Design for Acts II–IV and after: `docs/design/ARC.md` (§9 lists the PR-sized pieces).
- **Done this run** (all merged, none live):

| Version | Piece |
|---|---|
| v0.19.2 | review tools: plain-words-reviewer, story-path-auditor, `npm run paths`, banned terms |
| v0.20.1 | balance for years 2–4 (license dues, relaxing clocks, the Crown's payment day) |
| v0.20.2 | story lines on expeditions |
| v0.20.3 | polish: odds at the door, "Call them back", the verdict bar, spelling, styles split |
| v0.20.4 | audit fixes |
| v0.21.0 | Act II engine: Council seats, the Answer vote |
| v0.21.1 | act2-2, the Crown's numbers |
| v0.21.2 | act2-3, the Council |
| v0.21.3 | act2-4, the Answer |
| v0.22.0 | act2-5, Act II's close |

- The owner's summary of Act II: `docs/playtest/act2-summary.md`. Scene samples: `docs/playtest/act2-*-samples.md`.
- The owner approved merges for this programme (2026-12-15). Deploys still need the owner's word.

## Next, when the owner resumes
1. **act3-1, "The blockade and the company"**, from ARC §9. Pick up what `docs/handover/act2-5.md` says to carry forward, including the retainer.
2. Then act3-2 to act3-4, act4-1 to act4-4, after-1 to after-3, and the final audit (ROADMAP phase 6).
3. Then the **full recap** the owner asked for: story beats, new mechanics, a testing breakdown and how testing changed the design. Write it from the CHANGELOG entries and the handover notes for v0.19.2 onward.

## Open items
- Owner questions from act2-5: a share buy-back from Wren; whether truces also stop smears; figures for Isbet's commission.
- `docs/reports/story-paths.json` is 32 MB. Split the backers thread by backer before the later acts make it grow.
- Legends run about 6 per survivor by week 192, against a target of 1–2 by the end of year two. Address this in Act III or IV.
- Rivals pay no license dues, which matters for Act IV's bids.
- Housekeeping: `withdrawAtDoor` and the Withdrawn tier can no longer be reached (`BACKLOG.md`).
- Sessions run in auto mode. Merges go through `gh api -X PUT …/pulls/N/merge`, which is allowed now that the owner has approved them.
