# Hand-over: act2-2, the Crown's numbers (v0.21.1)

Workstream session for ROADMAP phase 2, second piece, on branch `claude/act2-2`. It builds `docs/design/ARC.md` §9's row for act2-2: scenes 31–37, the story contract `treasury_count`, Wren Hobb as a tracked character (M11), and Vorn's "first call" payoff in scene 32 with `first_call_refused`. Canon is in `docs/STORY.md` §5f; decisions are at the end of `docs/plan/DECISIONS.md`; every scene in full is in `docs/playtest/act2-2-samples.md`.

## What was built

- **Scenes** (`src/engine/data/act2-scenes.ts`, wired into `STORY_EVENTS` and `CONTRACT_TEMPLATES`):
  - 31 *The Crown Can't Pay* (Fenn, weeks 30–36, last week 48). Names the four answers and the Crown's Answer. Story contract *The Crown's Bonded Stores* (`count_done` / `count_failed`). A question node gives Fenn's lean as `fennLean` reads it.
  - 32 *The Next Treaty* (Vorn, weeks 32–42). Version A after `vorn_slip` (silence, expose, decide later), version B otherwise (argue for the sale, or decline). After `bank_paid_loan` the bank calls in its first call: the ask pays nothing, and every refusal costs Ostrander's −10 more and sets `first_call_refused`.
  - 33 *Marta Asks a Question* (Marta, weeks 36–46, last week 60, never at open war). Introduces Wren. `heir_isbet` / `heir_wren` / `heir_none`. After the guild killed Isbet, Marta writes coldly instead.
  - 34–37, the backers' second beats (minor, weeks 40–56, last week 60, after the backer's payoff and scene 31): the old soldiers' muster, Orme's lender votes, the co-op's strike fund, Mirela's light pennies.
- **Facts**: 17 new, and 6 moved out of `PENDING_FACTS` because scenes now set them (`count_done`, `penny_sold_fenn`, `coop_fund_paid`, `treaty_exposed`, `vorn_carry`, `orme_votes_bought`). New exclusive sets for each scene. `vets_owed` is new and set in Act I's *The Old Soldiers' Half Year*.
- **Readers before payoff scenes exist**: street-talk and Jory lines in `codex.ts` (reminders stop after the vote), and a Codex entry for Wren.
- **Wren Hobb**: `NpcId` `wren`, `STORY_NAMES` gains Wren, Lotte, Joan and Pruitt. `SAVE_VERSION` 19, with the 18→19 step and a test.
- **The bank's offer** now comes only before Vorn's scene and before week 42, and its Accept line says Vorn will call the favor in.
- **Half a Year** no longer says the story ends; it sends the guild to Fenn.
- **The Answer card** confirm now says a broken promise to Vorn stays broken.
- **Story checker**: `exploreAll` adds 300 games from twenty week-26 bases (five per backer, random Act I choices) plus three seeded bases (Vorn's slip with the paid loan, version B with the paid loan, Isbet killed) to week 56, merged into one report. `npm run story`, `npm run paths` and the story test use it. The paths tool's combination limit rose to 12,000 so the backers thread isn't cut short.
- **Tests**: `tests/act2-2.test.ts` (windows and last weeks, versions, the first call, the bank's offer order, the Fenn trust table, Fenn's lean, the exclusive sets, the strike fund's lean, a run from `fixture26`), the save migration test, and an Act II block in `tests/story.test.ts`.
- **Samples**: `npx vite-node scripts/act2-samples.ts` writes `docs/playtest/act2-2-samples.md`.

## How testing changed it

- **Path audit** (`docs/reports/path-audit-act2-2.md`), two passes: 2 critical, 8 major (7 + 1 found on re-audit), 14 minor. All critical and major fixed; 9 minor fixed.
  - Critical: Marta had the quarter share backwards; Marta visited warmly after the guild killed Isbet (now a cold letter).
  - Major: Vorn's and Marta's scenes could fire after the vote (now bounded); Fenn ignored `hobbs_skim_proved`; "last year" for an event in the same year; street talk called the loan the bank's; Mirela's "before any vote" after *Less Silver in the Penny*; nothing showed Fenn's trust rising (two Jory lines); Fenn named Marta when she might be dead.
- **Plain-words review**: 15 fixes (introduced "the Crown's Answer", the chain house and the bonded stores; "retainer" became "works for the bank"; scene 34 retitled *The Old Soldiers Offer to Fight*).
- **Writing review**: 9 fixes (repeated vote timing, Vorn's "square" only where it fits, Marta's lines consistent across variants); one of its Jory lines was made plainer.
- **Story review**: 3 fixes in the scenes (Gil's absence after `vets_shut` matches §5e; seasons), 3 in STORY.md; it confirmed §5f matches the code.
- **Systems review**: the bank could be paid twice for the same favor (fixed: the offer only before Vorn's scene); Fenn's scene and the backer beats had no last week (fixed); a detail line promised a mechanic not built yet (reworded); Fenn's tax line contradicted the strike fund (reworded); the checker never saw Marta's letter or Vorn's paid-loan version A (seeded bases).

### Numbers (1,000 games per bot, final run after every fix)

| | main v0.21.0 (act2-1 hand-over) | act2-2 | target (ARC §8) |
|---|---|---|---|
| Year 1, careful / cautious / bold | 68.1 / 59.7 / 52.6% | 68.7 / 61.9 / 55.2% | careful 65–75% |
| Year 2 given year 1 (careful) | 90.3% | 91.7% | 88–94% |
| Year 3 / year 4 given the year before | 96.6 / 94.3% | 97.0 / 93.0% | 80–88 (needs Act III) / 88–94% |
| Reach week 192 (careful) | 56.0% | 56.8% | 45–60% |
| Median silver, weeks 96 / 144 | 3,977 / 3,931 | 3,967 / 3,869 | 2,000–4,000 / 3,000–6,000 |
| Clocks at week 71: Late payments / Leverage / Unrest / Coin Trust | 71 / 61 / 58 / 38 | 70 / 62 / 58 / 37 | 55–75 / 40–65 / 40–65 / 35–55 |
| Late payments p90 at week 71 | 77 | 77 | below 95 |
| Feud in year one / war by week 96 (careful) | — | 30.2 / 9.8% | about a third / rare |
| War by week 144 (careful) | 25.1% | 28.0% | ≤20% (over on main too) |
| Legends per survivor at week 96 | 0.98 (sim:long) | 1.51 (sim:arc) | 1–2 |

The year-1 rise of under a point for the careful bot comes from Act II's extra silver in weeks 30–48 (Vorn's 100–200, Mirela's 80). War by week 144 was already over target on main; act2-2 adds no feud source, and the 3-point difference is within run-to-run noise at this rate. It stays a watch item for Act III.

## Open

- **For act2-3** (the braid and scene 42):
  - `vorn_refused` says "the guild keeps what she said and can use it later": scene 44's "read Vorn's words" option is its payoff. `vorn_silence` blocks it.
  - `fenn_q_lean` should change Fenn's opening in scene 42.
  - Orme's votes make the Answer nearly free for the merchant start (systems review, accepted in ARC §7.1 row 6). Consider making the lender need one step for default even when it follows the guild.
  - The promise to Vorn: never declaring an answer keeps it with no penalty, and +100 for Ostrander's −10 net makes breaking it cheap. Consider treating `vorn_carry` without a declared sale as broken at the vote, and Ostrander's −25.
  - The Answer's posting dispatch doesn't say why each holder starts where it does (Orme, the treaty, Fenn's lean).
- **For act2-5** (scene 53):
  - Marta's question may never fire (open war, the firm closed, past week 60), so 53 needs a version with no `heir_*` fact. If Isbet is dead and no heir is named, Wren should run the firm.
  - "That's for your family to decide" leads to Isbet like "Isbet." but with Marta −5; 53 should give it a result of its own.
  - Wren as a war leader and `afterLeaderDies` setting `hobbs_isbet` (M11) were left for 53.
  - Lotte Hobb is in `STORY_NAMES`; "Wren is my younger girl" will need care if Lotte appears.
- **For Act III**:
  - Orme's wool convoy (`wool_convoy`) is owed after `orme_votes_bought` without `orme_refused`/`orme_job_refused`. There is no fact for it; the condition is exact. Orme isn't tracked, so its loss can only cost the lender.
  - `vets_ready` / `vets_home`, `penny_proof`, `vorn_first_look`, `coop_hall`, `coop_fund_refused`, `orme_votes_refused` are read only by street talk, Jory or the Codex until their scenes exist.
- **Don't deploy act2-2 alone** (systems review): several choices here pay off in act2-3 (scene 44) and Act III (the convoy). The live site waits for the owner anyway.
- **Old saves**: `vets_owed` can't be backfilled; a save that refused the old soldiers before v0.21.1 pays the lower kit price.
- **The paths tool** doesn't follow the Council code, so it lists `count_done` and four others as "read by nothing later" though `answer.ts` reads them.
- **Pre-existing**: three "first calls" can be held at once (`orme_first_call`, the lender's in `coster_bank`, the bank's); only the bank's is collected.
