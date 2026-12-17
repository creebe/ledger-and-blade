# Hand-over: act2-3, the Council (v0.21.2)

Workstream session for ROADMAP phase 2, third piece, on branch `claude/act2-3`. It builds `docs/design/ARC.md` §9's row for act2-3: scenes 38, 40, 41, 42 and 44, the story contract `seat_silver`, Lord Simon Ferrers as a tracked character (M11), and the braid's moves. It also closes act2-2's open items for this act and the war watch item. Canon is in `docs/STORY.md` §5g; decisions are at the end of `docs/plan/DECISIONS.md` ("Act II part B"); every scene in full is in `docs/playtest/act2-3-samples.md`.

## What was built

- **Scenes** (`src/engine/data/act2-council.ts`, wired into `STORY_EVENTS`, `QUEUED_EVENTS` and `CONTRACT_TEMPLATES`):
  - 38 *The Fourteen Split* (weeks 50–58, last week 60). Lady Aske wants the Fourteen to buy the bank's two seats; Lord Ferrers wants the money spent on the bank's patience. Version A reads the Aske silver (free after `aske_plate_saved`, else 300 silver). Version B after `aske_betrayed`: Ferrers asks the guild to vouch for the families. Story contract *The Fourteen's Seat Money* (`seats_bought` / `seat_silver_lost`).
  - 40 *Coster Sells the Lender's Votes* (56–62, last week 64). Orme, Pask or a lender's clerk brings the proof. Ruin (`coster_ruined`), own (`coster_owned`) or leave (`coster_left`, which says what it closes).
  - 41 *The Porters Stop Work* (58–64, last week 66). Join (`strike_joined`, two weeks of no city work), break (`strike_broken`, +120, Dagny gone for good) or stay out (`strike_out`). A report for a guild that never met Dagny; cold after `dagny_refused`; more Heat under the Act Against Strikes.
  - 42 *Fenn Asks What You Would Do* (62–66). Trust 3+: four advice choices with the count each would get, or "the Crown's decision". Otherwise: hear us out (4 Influence, `fenn_heard`) or understood (`advice_none`). Opens on his lean, and on the earlier question after `fenn_q_lean`.
  - 44 *The Crown's Answer* (the braid, queued in the vote week). The seats, the count, the gallery, and one last move: Dagny's porters, Brune, Aske, Vorn's words, or 300 silver to the aldermen. Only moves that change a vote are offered, each with the count after it.
- **Engine.**
  - `successStory` / `failStory` on contract templates (`story/outcomes.ts`): seats and attitudes on a story contract's outcome.
  - `syncAnswerSeats`: seats changing hands while the Answer is posted.
  - `EventEffect.answerMove` and `braidMove` / `previewMove` / `previewAnswer` (`politics/answer.ts`).
  - The posting dispatch says where each holder starts and why (`startReason`).
  - The lender following the guild still needs one step to vote to stop paying.
  - The promise to Vorn: −25, and backing nothing by the vote breaks it (`breakVornPromise`).
  - `onPicket` (`economy/board.ts`); the Act Against Strikes is on the agenda in year two until the strike.
  - `FEUD_CONTESTED_LATER` = 8 from year two (`core/tuning.ts`).
- **Ferrers** (`NpcId` `ferrers`, `STORY_NAMES` gains Simon and Ferrers), a Codex entry, `SAVE_VERSION` 20 with the 19→20 step and a test.
- **Facts**: 9 new (`seat_silver_lost`, `fourteen_ferrers`, `fourteen_out`, `strike_out`, and the five braid moves); every remaining `PENDING_FACTS` entry is now set by a scene or the vote, so the list is empty. New exclusive sets per scene. Street-talk and Jory readers for each fact whose payoff comes later.
- **Story checker**: Act II games now run to week 73 (through the vote), back a random answer and lobby once the Answer is posted, and use three more seeded bases (Fenn's trust twice, once with the promise to Vorn; Dagny and Brune as friends). The story test and `npm run story` use the new horizon.
- **Tests**: `tests/act2-3.test.ts` (44): wiring and bounds, every version, the seat money and its expiry, the late seat sync, the picket, Fenn's two versions, `vorn_promise_broken` three ways, every ARC §7.1 row through the scenes, `coster_left` closing the tax and Brune/Vorn reopening it, every braid move and its absence, the posting's reasons, and a real game from a week-48 fixture through the vote.
- **Samples**: `npx vite-node scripts/act2-council-samples.ts` writes `docs/playtest/act2-3-samples.md`.

## How testing changed it

Every reviewer ran in report-only mode (several ran in parallel) and I applied the fixes. Reports: `docs/reports/path-audit-act2-3.md` (both passes).

- **Story-path auditor**, first pass: 0 critical, 7 major, 11 minor, all fixed. Second pass: all 18 confirmed fixed, 4 new minor and 1 note, fixed. No critical or major left.
  - Leaving Coster misstated what reopens the closed answers and missed thinner pennies after a broken strike. The line is now computed (`closedAnswers`) and names only the holders whose silence reopens it.
  - Jory and street talk contradicted Orme's promise; Orme's version of Coster's scene was a false choice; Aske said the silver was lost "on the road" after a lapse; three backer beats said "next summer" in the spring of the vote's year; the guild's 300 silver vanished silently on a lapse; Dagny ignored Ansel on the galleys.
  - The braid offered Dagny's and Aske's moves to a guild backing the sale, Dagny's after `dagny_refused`, and Vorn's papers when they couldn't be used. Staying out of the seat money now loses Aske's move.
- **Plain-words reviewer**, two passes: 26, then 8 findings (no critical), all applied. Introduced "the chain stairs, the steps up from the quays by the river chain" (my wording; the owner may want another). `politics/answer.ts` is now in the style checker.
- **Systems reviewer**: 1 major (backing no answer broke the promise to Vorn with no warning until the vote week: the posting dispatch and the Answer card now warn), 8 minor, 7 fixed (the Fourteen locked against selling, the Act withdrawn after the strike, the contested-feud warning, seat-change lines, constants).
- **Writing reviewer**: 3 major, 9 minor, all applied (Dagny's strike line, "stay where they were" before the Answer exists, the braid's "backs X: to Y").
- **Engine reviewer**: nothing blocking; 1 medium (the Act withdrawn with the wrong reason) and the small ones fixed; a v19 save with the Answer posted gets the Fourteen's lock.
- **Story reviewer**: 1 major (Orme's offer could come after Coster's scene: it now needs Coster's scene not to have fired), 5 minor fixed, and it brought STORY.md §5g, DECISIONS and ARC in line with the code itself.
- **The story checker** needed more seeded bases and a weighted random declaration to keep every braid move reached (`seededBases`, `exploreStory`).
- **Not run:** the UI reviewer. The only UI changes are one cost string and one warning line on the Answer card (`answer-vorn-promise`, the existing `tiny muted` style). No screenshots.

## Numbers

Final runs on the last commit (`npm run sim:arc -- 1000 careful`; `npm run sim` 100 games; `npm run sim:long` and the 300-game `sim:arc` for the other bots ran earlier in this branch with the same tuning).

| | main v0.21.1 (act2-2 hand-over) | act2-3 | target (ARC §8) |
|---|---|---|---|
| Year 1 survival, careful (sim:arc 1,000 / sim 100) | 68.7% | 68.7% / 74% | 65–75% |
| Year 2 given year 1 (careful) | 91.7% | 90.7% | 88–94% |
| Year 2 given year 1, cautious / bold (300) | — | 89.5 / 85.2% | — |
| Year 3 / year 4 given the year before | 97.0 / 93.0% | 97.3 / 95.4% | 80–88 (needs Act III) / 88–94% |
| Clocks at week 71: Late payments / Leverage / Unrest / Coin Trust (p90) | 70 / 62 / 58 / 37 | 71 (78) / 61 (69) / 58 (64) / 37 (46) | 55–75 (p90 < 95) / 40–65 / 40–65 / 35–55 |
| Clocks at week 144: same | — | 62 / 70 / 60 / 39 | — / 45–85 / 40–70 / 25–50 |
| Median silver, weeks 96 / 144 | 3,967 / 3,869 | 3,820 / 3,973 | 2,000–4,000 / 3,000–6,000 |
| Feud in year one / war by week 96 (careful) | 30.2 / 9.8% | 30.2 / 5.8% | about a third / rare |
| **War by week 144 (careful)** | **28.0%** | **17.2%** | **≤20%** |
| War by week 144, cautious / bold (300) | — | 13.3 / 15.3% | ≤20% |
| Passive (sim:long): feud in year one / war by 96 | — | 31.7 / 4.3% | about a third / rare |
| Provoking (sim:long): war by 96 | — | 70.3% | usual |
| Legends per survivor at week 96 | 1.51 | 1.49 | 1–2 |
| Answer at week 72 (bots don't lobby) | sell ~100% | sell 586, debase 31, tax 11, default 1 of 629 | — |

**The war item, diagnosed** (temporary feud logging, 300 careful games, not committed): 74 of 76 first wars by week 144 were with the Ninth, 58 of them in year 3. From year two the guild out-earns every rival, so all three sit at full aggression and their weekly resentment holds a feud near 17. The four or so contested jobs a year the guild wins against the Ninth (+9 each) carried it past 60. A contested job now costs 8 from year two (`FEUD_CONTESTED_LATER`); 7 gave 8.3%, 6 gave 3.7%. Year one is unchanged.

## Open

- **For main / the owner (design proposals the reviewers left open):**
  - A cost for *Leave it* in Orme's version of Coster's scene (it changes nothing there).
  - An `aske_plate_lapsed` fact, so Aske can say the guild never went for her silver.
  - A refund of the guild's 300 silver if the seat money lapses unsent.
  - Freezing Fenn's lean at scene 42 (today it is read again at the posting, and the detail lines say so).
  - "The chain stairs" is introduced in my words; the owner may want another place or gloss.
- **For act2-4 / act2-5:**
  - Scene 56 should give a line to the facts only street talk reads now: `fourteen_out`, `seat_silver_lost`, `strike_out`, `advice_none`, the five braid moves, `answer_guild_won`/`lost`.
  - Nothing has Vorn speak after the vote when the promise is kept (path audit N3).
  - Ferrers appears again in 46 and 73.
- **Rules left as they are (documented):**
  - The picket takes city postings off the board but members can still labor in the city (systems minor 8).
  - A follower lender counts as "started on the guild's side" for standing even before its one step for stopping payment.
  - The braid's choices are built when it is queued; a seat change later that week (rare) leaves its detail lines stale.
  - A contested trip sent out in weeks 47–48 that returns after week 48 is warned +9 and charged +8.
  - A playtest save from v0.21.1 that had already declared "stop paying" with Orme's votes sees the lender back on selling until lobbied once (act2-2 isn't live).
  - A v19 save loaded during its vote week never sees the braid.
- **The story checker** still loses most of its Act II games to bankruptcy before the vote (about 140 of 300 reach week 72), as it did before this branch. The seeded bases cover the rare versions.
- **Don't deploy act2-3 alone:** act2-4 builds the scenes for each answer.
