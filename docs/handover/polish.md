# Hand-over: Phase 1 polish (claude/polish, v0.19.3)

Main's brief (2026-12-15) listed six small open items from the backlog and the odds hand-over. Each is its own commit, tested on its own.

## What was done

1. **Odds at the door** (`aef0a80`).
   - Engine (`expeditions/odds.ts`): `oddsRunner` takes optional `TripChanges` (extra tags, foe scale, a delay, road lines, fatigue, a wound). `doorChanges(s, ms, effect?)` reads what earlier door choices did to the mission and adds a choice's `MissionEffect` on top. `doorOdds` / `doorOddsRunner` estimate from that. `changesTrip(effect)` says whether an effect moves the odds. `doorFoeScale` is the one sum both the scene and the estimate use for chain and difficulty.
   - A wound in the estimate falls on each member for an equal share of the walks, since the real victim is drawn from `state.rng` and the estimate never reads it.
   - UI: on a door scene the squad header shows "The odds as things stand", and each order that changes the trip shows "After this order: …", or "If it works / If it fails" for an order with a check. An order whose odds read the same says "the odds stay the same". The scene's ending shows "The odds now", and the Field yard panel shows the odds while the squad is in the yard.
   - Tests: with nothing changed, the door odds equal the prep-sheet odds; for four orders, the odds before choosing equal the odds after the order is applied; `state.rng` is untouched.
2. **Verdict bar colors** (`be86d1b`). Each verdict has its own fill and texture: Triumph solid green, Success green with a light / stripe, Costly Success orange with a light | stripe, Failure red with a light \ stripe, Disaster red crosshatched. The key's swatches match. Failure moved from orange to red (it's a bad outcome). Recorded in `docs/DESIGN-TOKENS.md` §3.
3. **American spelling** (`e43b9f5`). Healing Draft, the Drafts supply, Fever at Coldharbor, "pries" (3 log lines), "afterward" (2 report lines). Ids keep the old spelling. Log line versions: 1,403 before and after. `STORY.md` §7 records the rule.
4. **Style checker** (`bb00a78`). It ignores initials, numbers in words, dialogue tags after `!"`, letterless pieces of split strings, JSX ternaries, and the fragment rule on aria labels. A `// style: voice` marker (line end, or the line above) skips a line. Four lines carry it (Coster, Vorn twice, Isbet). Self-checks in the script stop the run if an exemption hides a real flag. Flags went from 203 to 191; every removed flag was read by hand.
5. **Sim labels** (`90cd47c`). `CAUTION = { bold: 0.35, careful: 0.5, cautious: 0.65 }` in `scripts/sim.ts`, used by `npm run sim`, `sim:long` and `playthroughs`. "Careful" is 0.5, because that's the bot the changelog has reported against the 65–75% target since v0.13.0. The v0.13.0 entry lists "careful 71%, cautious 62%", and the latest pairs 0.5 with 68.75% and 0.65 with 62.3%. The balance reviewer's brief said 0.65, and now says 0.5. CLAUDE.md names the caution.
6. **`styles.css` split** (`8fa58d5`). 18 files in `src/styles/`, cut at the old section headers and imported in order by `src/styles/index.css`. Order matters: the old file layered later rules over earlier ones.

## What was checked

- `npm run check` after every commit: 99 tests; story checker 0 violations, 0 unreached, no unused facts; style flags 191.
- **Fingerprint.**
  - Unchanged by items 1, 2, 4, 5 and 6: `5adc4a02…` until item 3, then `bb16fb65…` after it.
  - Item 3 changes it only through text. With every string blanked, it equals the previous commit's (`d63929b5…`). With the new spellings mapped back to the old ones, it equals main's fingerprint exactly.
- **`npm run sim`:** bold 57%, careful 74%, cautious 62%, poor prep 1%, the same as main.
- **Split proof.**
  - The 18 files, put back together, are the old file byte for byte.
  - The production CSS bundle is byte-identical (`index-6u5ahh4g.css`).
  - 68 screenshots (every tab and sub-tab, the prep sheet and its odds, member, menu, journal, five door scenes, the yard, mid-trip, the log, End Week; 390 px, both themes) match within 2/255 per channel. Two runs of the same code differ by the same amount.
- Before/after previews for items 1 and 2: `docs/previews/v0.19.3/`.
- Reviewers: REVIEWERS_PLACEHOLDER

## What's open

- **There is no withdrawing at the door.** The brief asked for odds "while the player can still withdraw", but no door scene offers that choice (the `withdraw` effect exists, unused), and Call off is blocked once the door scene fires (the owner's call in v0.13: the choice is the squad's last order). So the odds help choose the order, and help re-gear in the yard. Whether a door scene should offer "call them back" is a design question for main.
- **Foe strength is steep for a marginal squad.** On a two-person risky trip, "Let them follow" (enemies 6% stronger) takes the job-done odds from about 50% to about 30%. The text says "the fights there will be harder". The numbers are the real rules (checked: the road line has no effect, and difficulty alone moves about 5 points per 3%). Worth a balance look at the door scenes' `chain` values, or plainer detail text now that the odds show it.
- **Overlap with PR #30 (`review-tools`).** It makes the same Draught/Coldharbour edits, identical on the shared lines, so they should merge cleanly. `pries` and `afterward` are only here. Both PRs edit `STORY.md` §7, so expect a small conflict there.
- **Not checked:** a real phone; Failure's new red against the owner's taste (it was orange).
- **For the backlog:** remove the "Housekeeping … 0.5 careful" line, the "Draught/Coldharbour" line, the two v0.16.0 watch items on door odds and the tier bar, and the "split styles.css" line.
