# Hand-over: arc-design

**Branch:** `claude/arc-design` · **PR:** (see below) · **Docs only:** no game code, no version bump.

## What was done

- Wrote `docs/design/ARC.md`, the design for the rest of the game:
  - **Act II, "Default"** (weeks 27–96): the Crown's four answers and how the Council chooses one; the seat-holders' starting positions, locks and lobbying; Fenn's trust and lean as computed helpers; the Fourteen split; the strike; Coster's votes; the braid (the vote on the Crown's Answer, end of week 72). 26 scenes (31–56) with windows, conditions, speakers, choices, effects and facts.
  - **Act III, "The War of Collection"** (weeks 97–144): the blockade, Roelofs and Sallis's company, the buried channel through Old Pellam (pays off the Kiln Engine), the fever, the siege of Aske, and the braid at the river chain with a computed strength for each side. 13 scenes (57–69).
  - **Act IV, "Settlement"** (weeks 145–192): seven debt notes sold every four weeks, blocs, the Settlement table, and the five endings with exact conditions in a fixed order. 16 scenes (70–85).
  - The cast's later scenes (every Act I character has an arc or a deliberate end), three new main characters (three name options each, picked by DECISIONS.md), council seats (nine seats that change hands; the Fourteen can buy two, Saint Oda's can gain one, the Mudlarks never sit), the After (the world per ending, six storyline templates, Ambitions, retirement and legacy), eleven engine pieces with their interactions and tests, a path map, balance intent for years 2–4, and 16 PR-sized implementation phases.
- Measured the current game for the balance section (§8.1): survival to week 96, silver, and the Debt clocks at weeks 26, 48, 72 and 96. The measurement scripts were throwaway and are not committed.

## What was checked

- **Story reviewer** and **systems reviewer** ran on the first draft (14 findings each). Every finding was fixed; ARC.md Appendix D lists each one and its fix. The biggest changes:
  - The notes are now the bank's own holdings and claims, because the Crown had already sold the forests, tolls and Kell rights.
  - Vorn stays in Varrow (canon).
  - Lobbying on the Answer is Influence only, at rising cost.
  - Fenn's trust can't be bought.
  - The notes market has no free-money loops, and the blocs are a partition.
  - Ruin (the realm) has clock targets and a countdown.
  - The guild license is protected on the bank side.
  - The braid can't slip past the vote.
- The vote arithmetic (§7.1) and the note counts (§7.3) were rechecked by hand after the fixes.
- No `npm run check`: the PR changes docs only.

## What's open

- The creative questions in ARC.md Appendix C, for main and the owner.
- The plain-words reviewer and the story-path auditor were not on `main` when this finished, so they did not run. Phase 2 (`act2`) should run them on this document before building.
- Act II's building session should re-run the systems reviewer on the vote rules (M2) once they are code, since the Hobbs' lobbying rule and the rising Influence cost are new.
- Two findings from the measurement that the act2 PRs must handle: the Debt clocks are pinned at 100 by week 72 (M3), and the guild has a median of 8,300 silver by week 96 with nothing to spend it on (§8.3).
