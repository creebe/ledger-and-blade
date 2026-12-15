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
4. **Style checker** (`bb00a78`). It ignores initials, numbers in words, dialogue tags after `!"`, letterless pieces of split strings, JSX ternaries, and the fragment rule on aria labels. A `// style: voice` marker (line end, or the line above) skips a line. Four lines carry it (Coster, Vorn twice, Isbet). Self-checks in the script stop the run if an exemption hides a real flag. Flags went from 203 to 191; I read every removed flag by hand.
5. **Sim labels** (`90cd47c`). `CAUTION = { bold: 0.35, careful: 0.5, cautious: 0.65 }` in `scripts/sim.ts`, used by `npm run sim`, `sim:long` and `playthroughs`. "Careful" is 0.5, because that's the bot the changelog has reported against the 65–75% target since v0.13.0. The v0.13.0 entry lists "careful 71%, cautious 62%", and the latest pairs 0.5 with 68.75% and 0.65 with 62.3%. The balance reviewer's brief said 0.65, and now says 0.5. CLAUDE.md names the caution.
6. **`styles.css` split** (`8fa58d5`). 18 files in `src/styles/`, cut at the old section headers and imported in order by `src/styles/index.css`. Order matters: the old file layered later rules over earlier ones.

7. **"Call them back"** (`2f15f70`, `5423369`). This is main's decision after the PR opened.
   - Every door scene ends with this choice. It follows Call off's rules: the pack returns and the job goes back on the board. Each member loses 3 morale, the existing cost for a squad withdrawn at the door.
   - The job can't go out again that week. This stops a player using call-back to draw a different door scene; the engine reviewer drew 6–7 scenes in one week before the block. The week is stored in `eventWeeks`, so saves keep their shape.
   - The bot skips the choice, so the sim and fingerprint are unchanged. The engine and story reviewers found nothing blocking, and STORY.md §5b and §5d are updated.

## What was checked

- `npm run check` after every commit; at the end: 100 tests, story checker 0 violations, 0 unreached, no unused facts, style flags 188.
- **Fingerprint.**
  - Unchanged by items 1, 2, 4, 5 and 6: `5adc4a02…` until item 3, then `bb16fb65…` after it.
  - Item 3 changes it only through text. With every string blanked, it equals the previous commit's (`d63929b5…`). With the new spellings mapped back to the old ones, it equals main's fingerprint exactly.
- **`npm run sim`:** bold 57%, careful 74%, cautious 62%, poor prep 1%, the same as main.
- **Split proof.**
  - The 18 files, put back together, are the old file byte for byte.
  - The production CSS bundle is byte-identical (`index-6u5ahh4g.css`).
  - 68 screenshots (every tab and sub-tab, the prep sheet and its odds, member, menu, journal, five door scenes, the yard, mid-trip, the log, End Week; 390 px, both themes) match within 2/255 per channel. Two runs of the same code differ by the same amount.
- Before/after previews for items 1 and 2: `docs/previews/v0.19.3/`.
- **Reviewers.** `plain-words-reviewer` isn't on main (it arrives with PR #30), so `writing-reviewer` also covered the decided terms and American spelling.
  - **Engine** (`6974ea3`): nothing blocking. Determinism, no mutation, cache keys, `doorChanges` against `buildSetup`, no leak of hidden dangers, and the import loop all checked. Wound shares are now exactly equal, and a test checks that asking for the odds changes neither the state nor the mission.
  - **Writing** (`4d669ce`): seven line fixes; style flags went from 191 to 188.
    - One more "afterward" (Lady Aske's Codex entry).
    - Fragments out of the Drafts and stillroom text.
    - One log line's ", and" tail.
    - Two report lines that described by negation.
    - Isbet's buy-back reply is now full sentences, without the voice marker. I rewrote the reviewer's version because it added that her mother had bet against you, which isn't canon.
  - **UI** (`2290ce0`): nothing blocking at 360 and 390 px in both themes; no sideways scroll and no console errors.
    - Smaller odds slices: a 4×-throttled phone no longer gets a 50–80 ms long task when a door card opens.
    - A check that leaves the trip unchanged says "the odds stay the same".
    - The colored death phrase stays on one line.
    - A waiting odds line holds its two lines, so the orders no longer jump when the figures arrive. Measured at 0 px; it was about 100 px.

## What's open

- **"Call them back": main's decisions are built** (`HEAD`).
  - In the Hobbs race, the Hobbs take the job: renown +1 and a job won, the existing rule for a rival taking a job. No feud change exists for a rival winning, so none was added.
  - Once-a-game scenes are un-fired when the squad is called back.
  - The carter, the deserter and the clerk each get a result line. The carter "limps off to find help at the market", not "drives on", because his wagon is overturned on the road.
- **From the story-path audit** (`docs/reports/path-audit-field.md`). Fixed: in a job's last week, calling back now warns that the job will expire, and the Set out block says so (for the silver convoy, expiring sets `silver_abandoned` and `silver_lost`). Isbet rides past the door when the guild calls back after betraying her. The Wagons clerk stays at the ford. Left open:
  - *The Crown's Wagons* and *A Treasury Writ* each have a second opening for when they come up again after a call-back ("The Treasury clerk is back with the same request."). The choices are the same; main's decision.
  - Calling back a short trip saves the writ for a longer one, at 3 morale per member. Main accepted this.
  - `withdrawAtDoor` and its Withdrawn tier can't be reached any more. They're noted in BACKLOG under Housekeeping, for the final audit.
- **Rebased onto #30.** The fingerprint is identical to main's (`5e095368…`), raw and with text blanked. The banned-terms check passes. `plain-words-reviewer` and `story-path-auditor` ran from their briefs, because they arrived after this session loaded its agent list.
- **Earlier notes from the story review, kept for the record:**
  - In *Hobb's People Are Packing*, calling back leaves the Hobbs' race without effect: the job just goes back on our board.
  - *The Crown's Wagons* and *A Treasury Writ* fire once a game, so calling back from them uses them up.
  - The carter, the deserter and the Treasury clerk are left in the yard without a line.
  - Calling back has no confirmation, because −3 morale isn't a spend; the cost is in the choice's detail line.

- **There is no withdrawing at the door.** The brief asked for odds "while the player can still withdraw", but no door scene offers that choice (the `withdraw` effect exists, unused), and Call off is blocked once the door scene fires (the owner's call in v0.13: the choice is the squad's last order). So the odds help choose the order, and help re-gear in the yard. Whether a door scene should offer "call them back" is a design question for main.
- **Foe strength is steep for a marginal squad.** On a two-person risky trip, "Let them follow" (enemies 6% stronger) takes the job-done odds from about 50% to about 30%. The text says "the fights there will be harder". The numbers are the real rules (checked: the road line has no effect, and difficulty alone moves about 5 points per 3%). Worth a balance look at the door scenes' `chain` values, or plainer detail text now that the odds show it.
- **Overlap with PR #30 (`review-tools`).** It makes the same Draught/Coldharbour edits, identical on the shared lines, so they should merge cleanly. `pries` and `afterward` are only here. Both PRs edit `STORY.md` §7, so expect a small conflict there. Main asked to skip item 3; it was already committed when the message came, so the plan agreed with main is to rebase once #30 merges, which leaves only `pries` and `afterward` and the writing fixes.
- **Door card length.** A three-order scene at 360 px is about 990 px tall in a 774 px card, so it scrolls. No save had a four-order scene to measure.
- **Reported by the engine reviewer, not fixed:** in `dive.ts:179-180` a door scene with a mistyped tag would crash the trip, because `TAG_DIVE[t].fatigue` is read without `?.`. The door odds pick the squad from the plan and the scene from `squadOf`; they're the same people in practice.
- **Not checked:** a real phone. The owner hasn't yet seen Failure in red (it was orange).
- **For the backlog:** remove the "Housekeeping … 0.5 careful" line, the "Draught/Coldharbour" line, the two v0.16.0 watch items on door odds and the tier bar, and the "split styles.css" line.
