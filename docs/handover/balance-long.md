# Hand-over: balance-long (v0.20.1)

Workstream session for the years 2–4 balance pass, branch `claude/balance-long`. Targets: `docs/design/ARC.md` §8 (on `claude/arc-design`, not merged when this was written).

## What was done

- **Diagnosis** (`npm run sim:arc`, a new four-year sim, 1,000 games per bot on main at `6bab123`):
  - *Silver piles up.* Contract pay rises with the threat cap (`economy/board.ts threatCap`), which reaches 10 by about week 30–40 from renown and time. The bot's squads level up and take harder, better-paid jobs. Costs barely move: wages rose +1 a level, the roster stays at 7, and building upkeep stops growing once the buildings are built. The loan, the only scheduled outflow, ends around week 103. In year two the median guild nets about +124 silver a week. Median silver: 7,870 at week 96, 12,527 at week 144, 16,675 at week 192.
  - *Year two is not where guilds die.* Year-two survival given year one was 91.8% on main (already inside ARC's 88–94%). The year-two deaths are weak guilds carried over from year one, all in weeks 50–64. Years three and four were 98.1% and 96.5%.
  - *Clocks pin.* The weekly drifts in `clocksPhase` only ever push one way (Late payments +0.6, or +1.8 after `silver_lost`, which 73% of games set). Leverage and Unrest follow Late payments. Nothing pulls any clock back except decrees. So Late payments and Leverage hit 100 by week 72, Unrest by week 96, and Coin Trust falls to about 0 by week 176.
- **Rules added** (all constants in `core/tuning.ts`, "Years two to four"; each starts at week 49 except the wage step):
  - **License dues:** each week the Treasury takes 3% of the silver held above 1,000, a quarter less at Treasury standing 30+. A cost that scales with what a guild holds leaves weak guilds alone and drains hoards. It also shrinks on its own when later sinks (the blockade, the notes) bring silver down. A dispatch in week 49 announces it. The weekly costs line, the ledger projection, the End Week sheet, the hire confirmations and the help text all include it.
  - **Veteran wages:** from level 5, each level adds 2 to the wage (was 1). The level-up line says so. Comparable game: Battle Brothers, where a brother's daily wage rises with his level.
  - **Clocks relax:** from week 49, a clock above its resting level (below it, for Coin Trust) moves 6% of the gap back each week. Late payments drifts +1.4 a week (the `silver_lost` extra ends with year one, as ARC M3 says).
  - **The Crown's payment day:** the last week of each season from week 60. If Late payments is below 75, the Crown pays: Late payments −10, Coin Trust +2. Otherwise it misses: Leverage +6, Unrest +3. Each is a dispatch. This is the stateless core of ARC M3. Act II adds the `crownPayments` record and stops payment days after `answer_default`.
- **Tried and dropped:**
  - Renown-based dues, flat or capped: these killed weak guilds (year two fell to 86–87%) before the median came down.
  - A cut to contract pay from year two: same problem.
  - A balance bot that builds the hall and hires up to the roster cap from year two: a bigger roster earns more than it costs, so silver *rose*. The balance reviewer's rule is never to change the bot to move the numbers, so the bot is unchanged.
- **Door-scene foe scaling** (main's request; polish PR #32 saw "Let them follow" take a squad from 53% to 28%). "Let them follow" sets `chain: 1.1`, which `story/scenes.ts:341` turns into foes ×1.06. I measured 230+ board contracts with a 35–75% job-done chance, 160 walks each, over 40 bot games:
  - The median drop is 7.5 points (57.8% → 51.1% on average).
  - The p90 drop is 14 points, the worst is 25 points, and 9% of cases lose more than 15 points.
  - Foes ×1.06 is the same as one more point of contract threat (`T.threat.perPoint` 0.07; +1 threat measured 57.8% → 50.0%).
  - The 53→28 case is the tail: a squad sitting where one more lost fight turns the trip back. **No change:** the scaling matches a threat point, and with PR #32 the odds are recomputed after the door scene, so the player sees the real cost. If the owner wants it gentler, halve the 0.6 factor at `scenes.ts:341`.

## What was checked

Numbers over 1,000 games per bot, main → branch. The careful bot is `minChance 0.5`.

| | main | branch | target |
|---|---|---|---|
| Year 1 survival, careful / cautious / bold (`npm run sim 1000`) | 69.3 / 61.0 / 55.1% | 69.2 / 61.0 / 55.0% | careful 65–75% |
| Year 2, given year 1 (careful) | 91.8% | 89.9% | 88–94% |
| Year 3, given year 2 | 98.1% | 96.3% | 80–88% (needs Act III) |
| Year 4, given year 3 | 96.5% | 89.8% | 88–94% |
| Reach week 192 (careful) | 60.2% | 53.8% | 45–60% reach week 184 |
| Median silver, week 48 / 96 / 144 / 192 | 1,905 / 7,870 / 12,527 / 16,675 | 1,879 / 3,745 / 3,402 / 2,668 | week 96: 2,000–4,000; week 144: 3,000–6,000 |
| Clocks at week 72, median: Late payments / Leverage / Unrest / Coin Trust | 100 / 100 / 81 / 37 | 56 / 62 / 60 / 41 | 55–75 / 40–65 / 40–65 / 35–55 |
| Late payments p90 at week 72 | 100 | 75 | below 95 |
| Unrest p90, weeks 120–192 | 100 | 62–64 | below 100 |
| Feud in year 1 (passive) | 34.7% | 34.7% | about a third |
| War by week 96: passive / provoking (`sim:long 1000`) | 9.7 / 67.3% | 8.9 / 67.0% | rare / usual |
| War by week 144 (passive, careful) | 28.7% | 23.9% | ≤20% (ARC §8.4) |
| Legends per game by week 96 (`sim:long`) | 0.97 | 0.96 | 1–2 |

The full per-bot tables, for cautious, bold and provoking too, with every clock at weeks 26, 48, 72, 96, 120, 144, 176 and 192, are in the PR description.

- `npm run check`: types, 102 tests (10 new in `tests/later-years.test.ts`), story checker clean, style flags 203 before and after.
- Reviewers: writing (three strings made plainer), balance, systems, engine, UI. See the PR for their findings.
- `GameState` is unchanged, so there is no save bump. `Projection` gains `dues`.

## What's open

- **Year-three survival is high (96%)** because the war year's pressure is Act III's blockade and company. Act III's sinks will lower it. The dues shrink as silver falls, so they won't stack badly with those sinks.
- **Years three and four drift down slowly:** median net is about −25 silver a week after week 144, from veteran wages growing with level (median level is about 10 by week 192). Year four sits at 89.8%, inside the band. If Act IV's notes need more spare silver, cap the veteran step at a level (for example no raises past level 10) rather than touch the dues.
- **Legends by week 192: about 6 per survivor** on main and on the branch (ARC target 2–3). Left alone. It's a fame-tuning question for the act sessions.
- **The provoking bot** (every operation, every week) does worse in year two: 35.9% → 25.3% survive, given year 1. Its war rates are unchanged, and those are its only targets.
- **War by week 144 for passive careful games** is 24%, against ARC's ≤20%. It was 29% on main, so this pass improves it but doesn't close it.
- **ARC M3 overlap.** act2-1 should build on `crownPaymentDay` in `core/turn.ts` (add the stored record and the default rule) rather than write a second one. The resting levels and relax rate are set for a game without the Answer, so retune them once the Answer's resets exist.
