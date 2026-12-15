# Hand-over: balance-long (v0.20.1)

This was the workstream session for the balance pass on years 2–4, on branch `claude/balance-long`. The targets are in `docs/design/ARC.md` §8, on `claude/arc-design`, which wasn't merged when this was written.

## What was done

### Diagnosis
I measured with `npm run sim:arc`, a new four-year sim: 1,000 games per bot on main at `6bab123`.

- **Silver piles up.**
  - Contract pay rises with the threat cap (`economy/board.ts` `threatCap`), which reaches 10 by about week 30–40 from renown and time, and with the squads' levels.
  - Costs barely move. Wages rise +1 a level, the bot's roster stays at 7, and building upkeep stops once the buildings are done.
  - The loan, the only scheduled outflow, ends around week 103.
  - In year two the median guild nets about +124 silver a week. Median silver: 7,870 at week 96, 12,527 at week 144, 16,675 at week 192.
- **Year two isn't where guilds die.**
  - On main, 91.8% of guilds that survive year one also survive year two. That is already inside ARC's 88–94%. The year-two deaths are weak guilds carried over, almost all in weeks 50–64.
  - Years three and four: 98.1% and 96.5%.
- **The clocks pin.**
  - The weekly drifts in `clocksPhase` only push one way. Late payments rises 0.6 a week, or 1.8 after `silver_lost`, which 73% of games set. Leverage and Unrest follow Late payments.
  - Only decrees pull a clock back.
  - Late payments and Leverage hit 100 by week 72, and Unrest hits 100 by week 96. Coin Trust slides to about 0 by week 176.

### Rules added
All constants are in `core/tuning.ts`, under "Years two to four". Year one is untouched: a state hash of 40 games over 47 weeks matches main.

- **License dues.** From week 49, the Treasury takes 3.5% a week of what a guild holds above 1,000 silver. Silver and unsold loot both count, loot at its market value. The dues are a quarter less at Treasury standing 30+.
  - The cost scales with what a guild holds, so weak guilds pay nothing and hoards pay most.
  - The dues shrink on their own when later sinks (Act III's blockade, Act IV's notes) bring silver down.
  - Comparable game: RimWorld's storytellers scale raids with colony wealth. The idea is the same: pressure grows with what you hold, not with time.
  - A dispatch announces the dues in week 49. They also show in the weekly costs line, the ledger projection (with a note), the End Week bills line, the hire and repay confirmations, the Help screen and the Treasury's perk text.
- **The clocks relax.** From week 49, each clock moves 6% of its gap to a resting level back each week. Late payments, Leverage and Unrest relax from above; Coin Trust from either side. Late payments drifts +1.4 a week, and the extra drift from `silver_lost` ends with year one (as in ARC M3).
- **The Crown's payment day.** This is the last week of each season, starting at week 60.
  - If Late payments is below 62, the Crown pays: Late payments −8, Coin Trust +2.
  - Otherwise it misses: Leverage +4, Unrest +3.
  - Each outcome is a dispatch. For the careful bot, the Crown misses 61%, 52% and 43% of payment days in years 2, 3 and 4. Decrees that lower Late payments (the Grain Levy, the Licensed Guilds Tax) make the Crown pay, so the Council now matters to it.
  - This is the stateless core of ARC M3.

### Tried and dropped
- **Renown-based dues, flat or capped:** these killed weak guilds (year two fell to 86–87%) before the median came down.
- **A cut to contract pay from year two:** same problem.
- **A bot that builds the hall and hires up to the cap from year two:** a bigger roster earns more than it costs, so silver *rose*. The bot is unchanged, as the balance reviewer's rules require.
- **Veteran wages** (+2 a level from level 5):
  - Together with the dues, they turned the margin negative in years three and four. Year-four bankruptcies went from 1 to 45 of 1,000.
  - Capping the raises at level 10 didn't help.
  - Dropped on the balance reviewer's advice. Battle Brothers-style level wages can come back if Act III or IV needs a sink.

### Door-scene foe scaling (main's request)
Polish PR #32 saw "Let them follow" take a squad from 53% to 28%.

- **How it works:** the choice sets `chain: 1.1`, which `story/scenes.ts:341` turns into foes ×1.06.
- **What I measured:** 230+ board contracts with a 35–75% job-done chance, 160 walks each, over 40 bot games.
  - Median drop: 7.5 points (57.8% → 51.1% on average).
  - p90: 14 points. Worst: 25 points. 9% of cases drop more than 15 points.
  - Foes ×1.06 equals one more point of contract threat. Adding a threat point measures 57.8% → 50.0%.
- **Cause:** the 53→28 case is the tail, where the squad's chance sits at the edge where one more lost fight turns the trip back.
- **No change.** The scaling equals one threat point, and since PR #32 the odds are recomputed after the door scene, so the player sees the real cost. If the owner wants it gentler, halve the 0.6 factor at `scenes.ts:341`.

## What was checked

1,000 games per bot, main → branch. The careful bot is the project's `minChance 0.5` bot.

| | main | branch | target |
|---|---|---|---|
| Year-1 survival, careful / cautious / bold (`npm run sim 1000`) | 69.3 / 61.0 / 55.1% | 69.3 / 61.0 / 55.1% | careful 65–75% |
| Year 2, given year 1: careful / cautious / bold | 91.8 / 93.4 / 88.4% | 90.9 / 93.3 / 85.5% | 88–94% |
| Year 3, given year 2 (careful) | 98.1% | 96.8% | 80–88% (needs Act III) |
| Year 4, given year 3 (careful) | 96.5% | 95.6% | 88–94% |
| Reach week 192 (careful) | 60.2% | 58.3% | 45–60% (week 184) |
| Median silver at weeks 48 / 96 / 144 / 192 (careful) | 1,905 / 7,870 / 12,527 / 16,675 | 1,905 / 3,781 / 3,739 / 3,426 | 96: 2,000–4,000; 144: 3,000–6,000 |
| Median net a week at weeks 96 / 144 / 192 | +97 / +84 / +65 | +1 / −27 / −27 | — |
| Clocks at week 72: Late payments / Leverage / Unrest / Coin Trust | 100 / 100 / 81 / 37 | 68 / 65 / 63 / 37 | 55–75 / 40–65 / 40–65 / 35–55 |
| Late payments p90 at week 72 | 100 | 75 | below 95 |
| Clocks at week 120: Unrest / Coin Trust / Leverage | 100 / 20 / 100 | 64 / 37 / 61 | 50–75 / 25–50 / 50–80 |
| Clocks at week 144 | 100 / 12 / 100 | 64 / 37 / 60 | 40–70 / 25–50 / 45–85 |
| Clocks at week 176 | 100 / 2 / 100 | 62 / 39 / 58 | 35–65 / 25–55 / 40–85 |
| Unrest p90, weeks 72–192 | 100 | 66–71 | below 100 |
| Crown misses, years 2 / 3 / 4 (careful) | — | 61 / 52 / 43% | — |
| Feud in year one (passive, `sim:long`) | 34.7% | 34.7% | about a third |
| War by week 96: passive / provoking (`sim:long`) | 9.7 / 67.3% | 8.3 / 67.4% | rare / usual |
| War by week 144 (careful, passive) | 28.7% | 23.3% | ≤20% (ARC §8.4) |
| Legends per game by week 96 (`sim:long`) | 0.97 | 0.98 | 1–2 |
| Provoking bot: year 2, given year 1 | 35.9% | 29.6% | (its target is war rates) |

Other checks:
- `npm run check` passes: types, tests (including `tests/later-years.test.ts`), the story checker clean, and the same style-flag count as main.
- Reviewers:
  - writing: three strings made plainer;
  - engine: no bugs; the Dates helper renamed;
  - UI: the costs breakdown wraps cleanly at 360 px; screenshots were taken;
  - systems: payment days could never miss after week 72, so they were retuned; Coin Trust climbed without limit, so it now relaxes both ways;
  - balance: veteran wages dropped, loot counted in the dues, Leverage on a miss lowered.
- `GameState` is unchanged, so there is no save bump. `Projection` gains `dues`.

## What's open

- **Year three stays high (96.8%).** Act III's blockade and company are the war year's pressure. Act IV's notes should bring year four (95.6%) down into its band.
- **ARC M3 overlap.**
  - act2-1 should build on `crownPaymentDay` in `core/turn.ts` rather than write a second one. It needs to add the `crownPayments` record and stop payment days after `answer_default`.
  - ARC M3's draft numbers (payment days from week 36, −12) differ from what shipped (from week 60, −8, a threshold of 62). ARC should be updated to match.
- **The Answer has to move the resting levels.** With `CLOCK_RELAX` at 0.06, a one-off clock hit fades within a season, and a lasting weekly drift d only moves the clock's balance by d / 0.06. The Answer's effects (§1.1) and the debase and tax targets (§8.3) need `CLOCK_REST` shifts, for example a `rest` key on decree mods. Otherwise the Answer barely shows on the clocks, and Ruin (the realm) can't happen.
- **Rivals pay no dues.** Their silver grows untaxed. Act IV's AI bidders will have an edge over a taxed guild. Charge the dues on rival silver, or give the guild a dues-free escrow for a declared bid (an M8 dependency).
- **The Licensed Guilds Tax decree** (`data/decrees.ts`, `guild_tax`) still adds a flat 10 a week on top of the dues. Consider having it raise the dues rate from year two, with reworded effect text. The dues also don't lower Late payments themselves.
- **Legends by week 192:** about 6 per survivor on main and the branch, against ARC's 2–3. This is fame tuning (`FAME_LEGENDARY` is the owner's choice), for a separate PR.
- **The provoking bot dies more in year two** (35.9% → 29.6%). Escalating a feud from year two now costs more. Its war rates are unchanged.
- **Minor:**
  - A save loaded already past week 49 gets no dues dispatch. The Hall projection note and the Help screen still explain the dues.
  - The End Week "Bills" figure works out dues before squads coming home that week are paid. The projected balance is correct.
  - Street-talk clock thresholds (`data/codex.ts`) sit below the new resting levels, so all four Debt lines stay eligible.
