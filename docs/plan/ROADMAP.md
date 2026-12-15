# Roadmap: the whole remaining list (started 2026-12-15)

The owner's brief (2026-12-15): "carry through the entire list, slowly and methodically. Use careful workflows and test your work often." Two special reviewers: one for plain writing and the decided terms, one that plays through every combination of story choices and judges whether they are logical, consistent, interesting, and worth a player's time and emotional investment. At the end, a full recap: story beats, new mechanics, a detailed testing breakdown and how it changed the design.

**Decisions.** Issues are researched first and need a corroborated solution. Creative questions are settled by extrapolating from how the owner has decided similar ones (see `docs/plan/DECISIONS.md`). Ping the owner only if neither works.

**Merging and the live site.** Main merges each piece into `main` once it passes its checks and both special reviewers, because later phases build on earlier ones. The live site is not republished until the owner has read the recap and says so.

## Phases

| Phase | Workstream | What | Depends on |
|---|---|---|---|
| 0 | `review-tools` | Two reviewer agents: `plain-words-reviewer` (enforces §7 and the decided terms) and `story-path-auditor` (enumerates every choice path, then judges them). Includes a path-enumeration script, `npm run paths`. | — |
| 1 | `polish` | Odds recomputed after a door scene. Tier-bar colors. American spelling (Draught, Coldharbour). Style-checker false positives. Sim caution labels. Split `styles.css`. | — |
| 1 | `dive-facts` | Expedition lines that react to story facts, a deferred owner item, without changing draw counts. | — |
| 1 | `arc-design` | Design document for Acts II–IV, the endings, the cast's later scenes, council seats, and what comes after the ending. Documentation only. | — |
| 2 | `act2` | Build Act II, "Default" (year 2), from the approved design. | 0, arc-design |
| 3 | `act3` | Build Act III, "The War of Collection" (year 3). | act2 |
| 4 | `act4` | Build Act IV, "Settlement" (year 4), and the five endings. | act3 |
| 5 | `after` | After the ending: the reshaped world, generated storylines, Ambitions, and retirement and legacy. | act4 |
| 6 | `final-audit` | Whole-game path audit, plain-words sweep, balance over four years, story-doc sync, and the recap. | all |

Every story phase runs `story-path-auditor` and `plain-words-reviewer`, and fixes what they find before its PR. Main re-runs both on the merged result.

## Status
Kept current by main in `docs/plan/STATUS.md`.
