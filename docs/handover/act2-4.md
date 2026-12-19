# Hand-over: act2-4, the Answer (v0.21.3)

Workstream session for ROADMAP phase 2, fourth piece, on branch `claude/act2-4`. It builds `docs/design/ARC.md` §9's row for act2-4: scenes 45–52 (two per answer, each firing only on its answer), the story contract `hold_aske`, the answers' remaining lasting effects and the seat changes. It also closes the act2-3 items main listed. Canon is in `docs/STORY.md` §5h; decisions are at the end of `docs/plan/DECISIONS.md` ("Act II part C"); every scene in full is in `docs/playtest/act2-4-samples.md`.

## What was built

- **Scenes** (`src/engine/data/act2-answer.ts`, wired into `STORY_EVENTS` and `CONTRACT_TEMPLATES`):
  - Sale: 45 *The Bank Buys the Chain House* (Vorn; guard the chain house for 25 a week through week 96, send her to the Hobbs, or no) and 46 *The Assessors Come for Aske* (hold it with the **Holding Aske** contract, help her leave, or help the assessors; Ferrers writes asking the guild to keep out, or brings the news after `aske_betrayed`).
  - Tax: 47 *A Council Seat for Saint Oda's* (Brune; the seat for a sermon, the seat and a sermon against the tax, or refuse) and 48 *The Tax Collectors on Tallow Street* (Dagny or the narrator at Unrest 55 or more; a report in week 90 otherwise).
  - Thinner pennies: 49 *Plaice Tests the New Penny* (guard him, ask him to wait until week 110, or sell the weights to the lender; a report if he is dead) and 50 *The Lender Weighs Every Penny* (Coster, Orme or Alderman Joan Pruitt; guard the scales, take pennies by count, or stay out).
  - Stopping payment: 51 *Notice of Collection* (Vorn's retainer, no, or a guile check for time) and 52 *The Empty Seats* (Fenn; the bank's seats to the Fourteen or the Lower Town for 3 Influence, or left empty).
- **Lasting effects** (`politics/aftermath.ts`, `data/decrees.ts`, `politics/council.ts`): the chain-house pay (only while Ostrander's standing is 0 or more; a dispatch ends it in week 96), the week-110 Coin Trust −15 after `penny_delayed`, supplies +10% through week 96 after `pennies_by_count`, and after default the bank's walkout (its seats don't vote; after week 90 they are declared empty if 52 never came) and every other faction leaning one step against the bank's decrees through week 144 (ARC §1.1's "−10 with every faction"). The sale's bank pay is ×1.10 (was ×1.15; act2-1's watch item).
- **act2-3's open items, closed:** Orme's *Leave it* costs a lobby step; `aske_plate_lapsed` (read in 38); the seat money refunds 300 on a lapse when the guild paid (`expireRefund`); Fenn's lean is settled in 42 (`council.fennLean`, save version 21 with the 20→21 step); keeping the promise to Vorn earns Ostrander's +5 with Vorn's note (path audit N3); Ferrers appears in 46.
- **Facts:** 25 new (24 in part C, plus `aske_plate_lapsed`), 12 new exclusive sets, each with a street-talk or Jory reader or an engine reader.
- **Story checker:** 240 more games from week-73 bases per answer (`answerBases` in `scripts/story-check.ts`) to week 96. `npm run paths` has one thread per answer (`answer_sell`, `answer_tax`, `answer_debase`, `answer_default` in `scripts/story-export.ts`).
- **Tests:** `tests/act2-4.test.ts` (35): wiring and last weeks, each answer's scenes only on that answer (week-73 and week-96 fixtures), the exclusive sets, every scene's effects, the seat changes, the walkout and the lean against the bank, the act2-3 items, the v20 migration, and a bot playing each answer's fixture to week 97.
- **Samples:** `npx vite-node scripts/act2-answer-samples.ts` writes `docs/playtest/act2-4-samples.md`.

## How testing changed it

Every reviewer ran in report-only mode in parallel, and I applied the fixes.

- **Story-path auditor** (`docs/reports/path-audit-act2-4.md`): first pass 0 critical, 1 major (no §5h yet; written), 11 minor (10 fixed; m10, the calm tax report being rare, kept as a rare fallback), 5 notes. Second pass: 0 critical, 0 major, 3 minor (all applied: the chain-house detail warns when the bank won't pay, the failed stall's text, doc drift), 3 notes.
- **Plain-words reviewer**: 15 minor; applied, except keeping "takes a penny as a penny". Second pass: 0 critical, 0 major, 3 minor, all applied.
- **Writing reviewer**: 30 (10 medium, 20 minor), nearly all applied.
- **Story reviewer**: 3 medium (Dagny contradicting herself after `dagny_refused` plus `strike_joined`; "clause eleven" clashing with Act I's Clause Eleven, now clause four; Coster visiting after `coster_squeezed`, now a letter) and 10 low, all fixed. It also listed the canon in §2–§5g this branch changed; all updated.
- **Systems reviewer**: 2 high, 5 medium, 7 low.
  - Fixed: selling the weights now costs Coin Trust −10, because Plaice publishes anyway; new seat-holders vote at once (the text now says so); the chain pay stops while the guild is below 0 with the bank; the Mudlarks are only named and charged once met; the agenda dispatch explains the lean against the bank; the bank's seats can't stay walked out for good; a failed guile check costs the same as no; the tax report waits for week 90; Vorn's note checks she is alive.
  - Left for Act III: the retainer (`bank_side`) is 300 silver now with its cost in scene 57.
  - Accepted: the v20-save edges.
- **Engine reviewer**: nothing blocking; 5 low. I fixed a shared-reference bug found by my own test: `againstTheBank` returned the decree's own positions object, so lobbying would have changed the decree data. It now always copies. The fingerprint changes only by `aske_plate_lapsed` and the seat-money lapse text (dumped and compared by the engine reviewer).
- **Not run:** the UI and balance reviewers (no UI changes; the sims below are reported instead).

## Numbers

Final runs on the last mechanics: `npm run sim` (100 games per bot), `npm run sim:arc -- 1000 careful`, and `npm run sim:arc -- 300 careful <answer>` with each answer forced at week 72.

| | main v0.21.2 (act2-3 hand-over) | act2-4 | target (ARC §8) |
|---|---|---|---|
| Year 1 survival, careful (sim:arc 1,000 / sim 100) | 68.7% / 74% | 68.7% / 74% | 65–75% |
| Year 2 given year 1 (careful) | 90.7% | 91.0% | 88–94% |
| Year 2 given year 1, forced sell / tax / debase / default (300) | — | 93.5 / 92.6 / 93.0 / 92.1% | 88–94% |
| Year 3 / year 4 given the year before | 97.3 / 95.4% | 97.3 / 94.6% | 80–88 (needs Act III) / 88–94% |
| Clocks at week 71: Late payments / Leverage / Unrest / Coin Trust (p90) | 71 (78) / 61 (69) / 58 (64) / 37 (46) | 71 (78) / 61 (69) / 58 (64) / 37 (46) | 55–75 (p90 < 95) / 40–65 / 40–65 / 35–55 |
| Week 120, Unrest / Coin Trust / Leverage: sell · tax · debase · default | — | 57/42/67 · 68/42/55 · 56/26/56 · 56/26/65 | 50–75 / 25–50 (15–35 after debase) / 50–80 |
| Unrest p90 at week 120, worst answer (tax) | — | 72 | below 100 |
| Median silver, week 96 (all games / sell · tax · debase · default) | 3,820 | 4,028 / 4,021 · 3,702 · 3,651 · 3,593 | 2,000–4,000 |
| Median silver, week 144 | 3,973 | 3,831 | 3,000–6,000 |
| Feud in year one / war by week 96 (careful) | 30.2 / 5.8% | 30.2 / 5.3% | about a third / rare |
| **War by week 144 (careful)** | **17.2%** | **17.2%** (forced answers 13.3–17.3%) | **≤20%** |
| Legends per survivor at week 96 | 1.49 | 1.48 | 1–2 |
| Answer at week 72 (bots don't lobby) | sell 586 of 629 | sell 586, debase 32, tax 10, default 1 | — |

Median silver at week 96 is 28 over the band's top. The bot always takes the first choice, so it always guards the chain house (about 525 silver); a sale with the old ×1.15 bank pay was at 4,136. Year one is unchanged (the scenes start in week 74).

## Open: what act2-5 (Act II's close, scenes 53–56) must pick up

- **Scene 56 *Two Years*** must give one line to each fact that only street talk or Jory reads today:
  - from act2-3: `fourteen_out`, `seat_silver_lost`, `strike_out`, `advice_none`, the five braid moves (`gallery_porters`, `brune_spoke`, `aske_spoke`, `vorn_words_read`, `aldermen_paid`), `answer_guild_won` / `answer_guild_lost`;
  - from act2-4: `chain_declined`, `aske_castle_lost` / `aske_evicted` / `aske_castle_held`, `oda_refused`, the three of 48, `penny_sold_lender`, the three of 50, `seats_fourteen` / `seats_lowertown` / `seats_empty`.
  - Its window must come after the week-94 last weeks here and after `hold_aske` resolves (path audit note).
- **For act3-1 (scene 57):**
  - collect `bank_side` (the retainer is owed back if the guild stands with the city: 300 silver and Ostrander's −30, ARC 57);
  - give `bank_undecided` its open choice, with "the bank asks again in the spring";
  - read `chain_guard`. ARC 57's "Your people are already on the chain" no longer fits, because the guard ends in week 96.
  - If Vorn is dead under default, none of the `bank_*` facts is set, and 57 needs a version for that.
- **Not built (owner's call or later):**
  - `hold_aske` carries no Heat, though the guild fights the bank's assessors.
  - The 10% supply mark-up after `pennies_by_count` shows only in street talk, not beside the decrees in force.
  - The chain pay stops silently when standing drops below 0 (the detail lines say so).
- **Balance watch:** median silver at week 96 sits at the top of ARC §8.3's band, because the bot always guards the chain house.
- **Notes from the second path audit:** if scene 52 never fires, the seats go vacant with a dispatch but no `seats_*` fact is set: 56 and Act III should treat none set as `seats_empty`. The chain-house pay held back below 0 has no dispatch of its own (the detail lines say so).
- **Don't deploy act2-4 alone:** the retainer and several part C choices are paid off in act2-5 and Act III.
