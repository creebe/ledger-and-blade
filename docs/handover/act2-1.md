# Hand-over: act2-1, the Council engine (v0.21.0)

Workstream session for ROADMAP phase 2, first piece, on branch `claude/act2-1`. It builds `docs/design/ARC.md` §9's first row: M1, M2, M3, M4's Council helpers, the new decrees, every decree's positions for the Fourteen and Saint Oda's, the fixed spring agenda, a save bump, and late-week test fixtures. No scenes. ARC now marks what was built under "Built in act2-1" in each section.

## What was built

- **M1, seats as state** (`politics/council.ts`, `data/decrees.ts`).
  - `council.seats` replaces the `SEATS` constant. `moveSeats`, `seatHolders`, `seatedFactions`, `holderName` and `EventEffect.seat` handle seat changes.
  - Holders are any faction, `guild` or `vacant`. Empty seats abstain, and a tie fails a decree.
  - After `seat_audit_passed`, Ostrander's seats abstain on decrees marked `debt` and on the Answer.
- **M2, the Crown's Answer** (`politics/answer.ts`, `ui/panels/Answer.tsx`).
  - The Answer is posted in week 67 as the only agenda item and voted at the end of week 72.
  - `answerSetup` reads the facts into each holder's start, locks, followers and scene-fixed holders (ARC §1.2's table).
  - Lobbying uses Influence only, one holder a week, at 3, 5 and 7 Influence per step, 1 less at standing 30 or more. It closes at the end of week 71.
  - The Treasury needs 3 steps (2 after `fenn_heard`, 1 with `fenn_ally`). The lender needs 2 steps to vote to stop paying. Everyone else needs 1.
  - The Hobbs lobby for selling with their usual weekly chance, and their last move is at the end of week 70. They can undo the guild's steps on the Treasury but never move it themselves.
  - Ties go to the Treasury. The result sets `answer_*` and `answer_guild_won` or `answer_guild_lost`, applies §1.1's one-time effects, moves a Treasury seat to Ostrander's on sell, and ends replaced decrees. It also moves standing, with followers counted as being on the guild's side.
  - `vorn_carry` plus declaring another answer sets `vorn_promise_broken`, and the UI confirms first.
  - A save from before v0.21.0 that is already past week 67 gets the Answer at its next agenda.
  - The *Council Votes* Date counts the Answer.
- **The answers' effects** (`ANSWERS` in `data/decrees.ts`).
  - One-time and lasting effects per ARC §1.1. The lasting price, pay and drift mods run through week 144.
  - **Each answer moves the clocks' resting levels for good.** This is balance-long's note: a one-time hit fades within a season.
    - Sell: Leverage +10.
    - Tax: Late payments −5, Unrest +5.
    - Debase: Late payments −5, Coin Trust −12.
    - Default: Leverage +10, Coin Trust −8, with Late payments fixed at 100.
  - ARC's "Ostrander's −10 with every faction on the Council" (default) needs standing between factions, which the game doesn't model. It is left for act2-4.
- **M3, payment days.** Built on balance-long's `crownPaymentDay`, not duplicated.
  - `crownPayments` records every payment day.
  - None happen after `answer_default`, and `applyClock` keeps Late payments at 100.
  - ARC M3 now states the shipped numbers: from week 60, pays below 62, −8 / +2, misses with Leverage +4 and Unrest +3.
- **M4.** `fennTrust` and `fennLean`. `fennLean` reads *Sale of the Crown Mills* from the Council's history. `chainStrength` and `noteBlocs` need Act III and IV state, so they come in act3-3 and act4-1 as §9 lists.
- **Decrees.**
  - New: *An Audit of the Bought Seats* is a standing ruling, always on the spring agenda of year two (posted week 55) while Ostrander's holds seats. *Sale of the Crown Mills* is in the pool from week 49 to 72, once. *The Act Against Strikes* stays off the agenda until act2-3 builds the strike. *The Chain Levy* stays off until act3-2.
  - All twelve decrees have positions for the Fourteen and Saint Oda's (DECISIONS.md).
  - *Less Silver in the Penny* and *The Grain Levy* leave the pool from week 73. Replaced decrees end when the Answer passes.
  - After default, decree lines about Late payments are dropped.
- **The Licensed Guilds Tax and the dues.** From year two the tax raises license dues by 50% instead of adding a flat 10 a week. Year one is unchanged.
- **Facts.** The 26 Act II facts the engine reads are registered and listed in `PENDING_FACTS`. The story checker skips them as unused, and a test fails if a pending fact gets set in its games.
- **Save.** `SAVE_VERSION` 18 (main took 17 for dive-facts). The 17→18 step adds the start seat table and an empty `crownPayments`, with a test.
- **Fixtures** (`scripts/fixtures.ts`): `fixture26`, `fixtureBeforeVote` (week 72), `fixtureAfterAnswer(a)` (week 73) and `fixture96(a)`. Each is a seeded careful bot, built at test time, cached and deterministic. `forceAnswer` puts every voting holder on the answer in the vote week and lets the Council resolve it.
- **`sim:arc`** gains a week-71 mark (before the vote), the answer reached, and a forced-answer argument: `npm run sim:arc 600 careful tax`.
- **UI.**
  - The Council panel reads seats from state and has a *Crown's Answer* card: four options as a radio group, the count, each holder's vote, steps, lock reasons, and Lobby buttons with confirmations.
  - There is a "Standing rulings" block, and the passed Answer is shown under the votes.
  - End Week marks the last week to lobby and the vote.
  - Screenshots are in `docs/previews/v0.21.0/` at 360 and 390 px, light and dark.

## What was checked

- `npm run check`: 178 tests (council 37, later-years 13, fixtures 4, the 17→18 migration), story checker clean, 0 banned terms.
- **Year one identical to main.** A state hash over 60 games × 47 weeks matches `origin/main` once the new fields are set aside (`council.seats`, `crownPayments`, `version`, and the Fourteen and Saint Oda's keys on agenda positions).
- **Reviewers:**
  - engine: no bugs, flagged the save collision with main;
  - systems: 12 findings, 9 fixed (below);
  - UI: 4 fixes;
  - plain words: 11 string fixes, plus 4 of its suggestions applied;
  - writing: 5 string fixes;
  - story-path auditor: no Act I path changed, 3 major findings in the lever logic, 2 fixed and 1 left for act2-3 (`docs/reports/path-audit-act2-1.md`);
  - balance: no blockers and no tuning changes. Its watch items are under "Open".

### Numbers (1,000 games per bot; per-answer rows are 600 careful games with the answer forced at week 72)

| | main v0.20.4 | act2-1 | ARC §8 target |
|---|---|---|---|
| Year 1 survival, careful / cautious / bold | 68.1 / 59.7 / 52.6% | 68.1 / 59.7 / 52.6% | careful 65–75% |
| Year 2 given year 1, careful / cautious / bold | 91.0 / 91.1 / 88.2% | 90.3 / 92.0 / 87.3% | 88–94% |
| Year 3 given year 2 (careful) | 97.3% | 96.6% | 80–88% (needs Act III) |
| Year 4 given year 3 (careful) | 95.0% | 94.3% | 88–94% |
| Reach week 192 (careful) | 57.3% | 56.0% | 45–60% (week 184) |
| Median silver at weeks 96 / 144 (careful) | 3,616 / 3,632 | 3,977 / 3,931 | 2,000–4,000 / 3,000–6,000 |
| Clocks before the vote (week 71): Late payments / Leverage / Unrest / Coin Trust | (72: 68 / 65 / 63 / 37) | 71 / 61 / 58 / 38 | 55–75 / 40–65 / 40–65 / 35–55 |
| Late payments p90 before the vote | 75 | 77 | below 95 |
| Answer reached by the bots (they never lobby) | — | sell 100% | passive sells (ARC §1.2) |
| Week 120, Unrest / Coin Trust / Leverage: sell · tax · debase · default | 64 / 37 / 60 | 57/42/67 · 68/42/55 · 56/27/55 · 59/26/69 | 50–75 / 25–50 (15–35 after debase) / 50–80 |
| Week 144, same | 63 / 38 / 59 | 60/41/69 · 69/42/55 · 57/27/55 · 60/26/70 | 40–70 / 25–50 / 45–85 |
| Week 176, same | 62 / 39 / 58 | 60/36/69 · 64/41/55 · 58/28/55 · 59/26/70 | 35–65 / 25–55 / 40–85 |
| Unrest p90, weeks 120–176, worst answer (tax) | 69 | 73 | below 100 |
| Crown misses, years 2 / 3 / 4 (careful) | 60 / 49 / 41% | sell 15 / 24 / 73% · tax and debase 15 / 0 / 1% · default 60 / — / — | — |
| Feud in year one (passive, `sim:long`) | 33.7% | 33.7% | about a third |
| War by week 96, passive / provoking | 7.0 / 66.3% | 8.3 / 66.3% | rare / usual |
| War by week 144 (careful) | 22.1% | 25.1% | ≤20% (ARC §8.4) |
| Legends per game by week 96 (`sim:long`) | 1.01 | 0.98 | 1–2 |

Leverage at week 120 under tax and debase (55) is above the low end of 50; under sell it is 67. War by week 144 was over target on main too (22.1%), and act2-1 adds no feud sources; the 3-point rise is within run-to-run noise for 1,000 games at that rate, but it is worth watching in act3.

## Changed because of testing

- **The Hobbs had the last word.** They could move a holder at the end of week 71, after the guild's lobbying had closed. In the systems reviewer's probe this turned 24 to 38 winning guilds per 70 or so into losers. Their last move is now the end of week 70.
- **The Hobbs moved the Treasury's three seats in one step,** against the guild's three. The path auditor found that the passive results of §7.1 rows 3, 4, 5 and 8 then ended in sell in 350 of 400 seeds. They now only undo the guild's steps on the Treasury.
- **Default cost one lobby on the lender** (3 Influence) in most games. The lender now needs two steps to vote to stop paying.
- **The sale pinned Late payments low for good.** An early rest shift of −20 meant the Crown never missed again after a sale. Sell now has no Late payments shift, so the sale buys about a year: misses go 15%, then 24%, then 73% in years 2, 3 and 4.
- **Tax pushed Unrest to 73 at week 144** (target 40–70), and debase and default put Coin Trust just under 25. Those rest shifts were cut to the values above.
- **Text against the world.** *An Audit of the Bought Seats* was shown as lasting one season but holds for good. *The Act Against Strikes* promised a strike rule that doesn't exist yet. The Crown Mills text talked about an Answer that had already happened. Lines about Late payments made no sense after default. All are fixed.
- **Followers lost standing when they voted with the guild.** Fixed.
- **Old saves past week 67 never got the Answer.** They now get it late.

## Open for act2-2 and later

- **`coster_left` closes answers** (path audit, major). With it, tax can't win without the audit or the Fourteen's seats. With `strike_broken` as well, debase can't win either. act2-3 builds scene 40 and the braid: the scene's result should say which answers it closes, and the braid's Brune or Vorn moves can reopen them. ARC §7.1 has the note.
- **Backing sell is nearly always right.** Passive play sells, so declaring sell wins: Influence +2, Renown +2, and it meets the *Council Votes* Date. This is a real trade-off (−3 with the Treasury and the Lower Town), but act2-3's scenes should make the other answers attractive.
- **Pending facts.** Each act2 PR that adds a scene setting a `PENDING_FACTS` entry must remove it from the list. `advice_none`, `seats_bought` and `answer_guild_won`/`lost` are read by nothing yet; scene 42, 38/44 and 56 respectively should read them.
- **`FENN_TRUSTS_AT`** (3) is exported for scene 42; `answerSetup` trusts any `advice_*` it finds.
- **Vorn's first call** (main's note). ARC scene 32 now says how act2-2 pays off `bank_paid_loan`, with a new fact `first_call_refused`.
- **The promise to Vorn** breaks the first time the guild declares another answer, even if it switches back. Scene 32's text should say so.
- **Not built:**
  - *Toll Relief* leaving the pool while the river is closed (needs M5);
  - default's "Ostrander's −10 with every Council faction";
  - an arc-sim bot that lobbies for a target answer. The win rate of a lobbying guild is measured only by the reviewers' probes.
- **The UI reviewer's questions for the owner:**
  - the answer options are a flat radio group, not raised cards;
  - in the vote week the options look active (a tap explains why they are locked);
  - in the dark theme the selected ring and a losing verdict are both reddish.
- **Year 3 survival** stays at about 97% until Act III's blockade and company exist.
- **Balance watch items** (from the balance reviewer, all inside their bands now):
  - **Default:** Coin Trust sits at 26, one point above the floor of 25. If Act III pushes it under, change `ANSWERS.default.rest.cointrust` from −8 to −5.
  - **Tax:** Unrest at week 144 is 69, against a ceiling of 70.
  - **Sell:** silver at week 96 is 4,088, at the top of its band. If act2-4 adds no cost for sell, cut the sale's Ostrander's pay from ×1.15 to ×1.10.
  - **Lost guild licenses** doubled: 37 against 16 in 1,000 careful games. Every one came from Treasury standing at −60, in weeks 160–192. Higher Leverage after a sale passes *Collectors' Licenses* more often. Act III or IV should recheck it.
  - **The payment cliff is by design.** After a sale, Late payments settles at about 62, right on the payment line, so the Crown starts missing again after about a year. After tax or debase it settles at about 57, so the Crown keeps paying. If the owner wants the debt to come back after those answers too, set their `rest.arrears` to −2.
