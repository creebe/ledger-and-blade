# Hand-over: act2-5, Act II's close (v0.22.0)

Workstream session for ROADMAP phase 2, fifth and last piece of Act II, on branch `claude/act2-5`. It builds `docs/design/ARC.md` §9's row for act2-5: scenes 53–56 and the Hobbs' succession (M11). It closes act2-4's open items for this act, including the silver watch item. **Act II is complete.** Canon is in `docs/STORY.md` §5i, with the cast in §4 and the succession in §3b. Decisions are at the end of `docs/plan/DECISIONS.md` ("Act II's close"). Every scene is in full in `docs/playtest/act2-5-samples.md`, and the owner's summary of the whole act is `docs/playtest/act2-summary.md`.

## What was built

- **Scenes** (`src/engine/data/act2-close.ts`, in `STORY_EVENTS`):
  - **53 *Marta Steps Down*** (weeks 76–90, last week 94; no `after`). Marta retires to the coast, and her status becomes gone.
    - **Isbet** (`hobbs_isbet`) keeps the bank's work. The guild can take a 16-week truce for 2 Influence, or 3 if Isbet is cold after `heir_none` or `isbet_betrayed`; `isbet_truce` is set. Or the guild congratulates her.
    - **Wren** (`hobbs_wren`) drops the bank: no Council or Answer lobbying for Ostrander's, aggression −0.2, and no Hobbs on the chain house. She offers a pact for next year (`wren_pact`). After the guild killed Isbet, Wren comes alone and the pact costs 3 Influence.
    - At open war, the scene is a report.
  - **54 *Mayne Is Offered the Bank's Money*** (84–94).
    - Match the offer for 250 silver: `ninth_ours`, a 24-week truce, and no recruiting.
    - Ask him to sit it out (Guile 15, or 11 if Mayne likes the guild): `ninth_neutral`; failure sets `ninth_bank`.
    - Tell him to take the money: `ninth_bank`, Intel +3.
    - At open war the scene is a report and sets `ninth_bank`. `ninth_bank` changes nothing in year two; Act III reads it.
  - **55 *Pask Counts the Bank's Ships*** (minor, 86–94). Thirty silver buys the count for the guild (`pask_warned`, Intel +4) or for Fenn (`fenn_warned`, Treasury +4, Fenn +5). The player can also say no.
  - **56 *Two Years*** (95–96; needs `council.answerResult`). The act's summary, in order:
    - the vote and the guild's move;
    - what led to it: parts A and B and the backer's beat;
    - each answer's aftermath and the seats;
    - next year's sides: the Hobbs, the Ninth, Pask;
    - the bank's next move.
    It ends with "This is where the scripted story ends for now." It gives a line to every fact act2-3's and act2-4's hand-overs listed.
- **The Hobbs' succession** (`rivals/hobbs.ts` `hobbsHead`, `handOverHobbs`; `afterLeaderDies` in `rivals/war.ts`, ARC M11).
  - Whoever runs the firm is the war target.
  - Isbet killed while she runs it: Wren takes over, once the guild has heard of her.
  - Wren killed: the firm closes.
  - Marta killed with Isbet alive: sets `hobbs_isbet`; after `heir_wren` the dispatch says Isbet took the firm as the eldest.
  - Isbet dying at the bank leaves Wren's firm alone.
- **New effects.** `EventEffect.hobbsHeir` and `EventEffect.truce`. A scene truce drops the hostile move already planned that week and takes the guild's operations against that rival off the board.
- **Knock-on fixes.**
  - The *Hobb's People Are Packing* door scene names whoever leads the crew.
  - The trip line about Isbet's grudge stops under Wren.
  - *Isbet Checks the Books* can sell the share back while Isbet runs the firm.
  - *Marta's Wager* has a line for her retirement.
  - The Codex entries for Marta and Wren follow the succession.
  - The lobbying dispatch names whoever runs the firm.
  - Marta's retirement takes a kill operation against her off the board.
- **Balance:** the chain house (scene 45) pays 10 silver a week, down from 25. This is act2-4's silver watch item; see Numbers below.
- **Facts:** 9 new (`hobbs_isbet`, `hobbs_wren`, `isbet_truce`, `wren_pact`, the three `ninth_*`, `pask_warned`, `fenn_warned`), with 4 new exclusive sets. No save change, since only flags were added: `SAVE_VERSION` stays 21.
- **Tools.**
  - `answerBases` in the story checker now draws the facts these scenes read: Marta's question, the Hobbs at war, Marta or Isbet dead, the Ninth, the Mudlarks.
  - `npm run paths` has an *Act II's close* thread. The export reads the `hobbsHeir` effect. `MAX_COMBOS` is now 40,000, because the backers thread passed 12,000 once *Two Years* read its facts.
  - `npx vite-node scripts/act2-close-samples.ts` writes the samples.
- **Tests:** `tests/act2-5.test.ts` (28 tests):
  - wiring and last weeks;
  - every version of 53 and 54;
  - Pask's two counts;
  - the war leaders and every succession;
  - no Hobbs lobbying under Wren;
  - a line in *Two Years* for every owed fact;
  - the board-or-road check for *Holding Aske*;
  - the firm closed and the Ninth broken up;
  - the systems-review fixes;
  - a bot playing each answer's fixture to week 97.

## How testing changed it

Every reviewer ran in report-only mode, mostly in parallel, and I applied the fixes. Reports are in `docs/reports/path-audit-act2.md` (whole-act audit, both passes).

- **Story-path auditor, whole of Act II** (all Act II threads and the Act I threads they read). First pass: 0 critical, 6 major, 11 minor, 7 notes. All the majors were fixed:
  - Wren signed a free pact with the guild that killed her sister.
  - Isbet ignored `isbet_betrayed`.
  - *Two Years* said Fenn "voted his own way" after the guild lobbied the Treasury.
  - The Hobbs guarded the bank's chain house under Wren.
  - "Your people are still at Aske" appeared when nobody had gone.
  - A door scene had Isbet leading the crew after she left.

  All minors were fixed; m5 was fixed as a text change.
- **Plain-words reviewer, all Act II text.** Pass 1: 2 major (a closing dispatch that named the dead Marta; the Hobbs still lobbying on the Answer under Wren), 16 minor, all applied. Pass 2: 1 major (the door scene's choices still named Isbet), 10 minor, applied.
- **Writing reviewer:** 5 major, 16 minor, applied except Isbet's invented commission rates (no canon figure for them).
- **Story reviewer:** 0 high, 4 medium, 7 low, all applied. The medium ones:
  - The colors line could be false.
  - *Marta's Wager* said she was dead.
  - The share couldn't be bought back. Isbet can now sell it back while she runs the firm.
  - ARC was out of date on Pask's facts and Appendix A.
- **Systems reviewer:** 0 high, 4 medium, 2 low-medium, 5 low. Fixed:
  - Mayne's truce ran to week 144 and always paid for itself twice; it is now 24 weeks.
  - A scene truce didn't cancel that week's planned move.
  - The Ninth kept recruiting while on the guild's pay.
  - A kill operation against a retired Marta stayed live.
  - Operations planned before a truce could still be run.
  - The share buy-back.
  - Wren's choices didn't say the firm calms.
  - Isbet's death at the bank would have closed Wren's firm.

  Left as is: the Hobbs and the Ninth can still smear during a truce (the text now says "no raids, thefts or attacks"); one kill closes Wren's firm (ARC M11); Isbet's 16-week truce mostly ends before Act III (a recorded decision).
- **Balance reviewer** (resumed after a usage limit): no retuning needed. Its one finding was that `ninth_bank`'s +0.2 aggression did nothing, because the Ninth are at 1.0 by week 84, so the text was false. The effect and the text were removed, and Act III's chain is the payoff.
- **Second path-audit pass:** all 17 first-pass findings fixed, 0 critical, 0 major open. Of 7 new minor findings, all were applied (n5 ends Isbet's river split when she dies). 8 notes remain for later.
- **Not run:** the UI reviewer. The only UI change is one condition on an existing line in `Answer.tsx`.
- **Fingerprint:** it changes (60-week games). Act II text that can show from week 36 changed (Marta's question, Codex sources, dispatches), and killing Marta now sets `hobbs_isbet`. This is not a pure refactor.

## Numbers

Final runs at 6cf3cdc (the last commits after it change only text, `ninth_bank`'s aggression, which the balance reviewer measured has no effect, and the river split after Isbet's death, which is rare). `npm run sim` 100 games per bot, `npm run sim:long` 300, `npm run sim:arc -- 1000 careful`. Main is v0.21.3.

| | main | act2-5 | Target (ARC §8) |
|---|---|---|---|
| Year 1 survival, careful (`sim`, 100 / `sim:arc`, 1,000) | 74% / 68.7% | 74% / 68.7% (identical) | 65–75% |
| Year 2, given year 1 | 91.0% | 90.8% | 88–94% |
| Year 3 / year 4, given the year before | 97.3 / 94.6% | 96.8 / 95.0% | 80–88% (needs Act III) / 88–94% |
| **Median silver, week 96** | **4,028** | **3,972** | **2,000–4,000** |
| Median silver, week 144 | 3,831 | 4,039 | 3,000–6,000 |
| Clocks at week 71: Late payments (p90) / Leverage / Unrest / Coin Trust | 71 (78) / 61 / 58 / 37 | 71 (78) / 61 / 58 / 37 | 55–75 (below 95) / 40–65 / 40–65 / 35–55 |
| Unrest p90 at weeks 26 / 48 / 71 / 96 | 57 / 78 / 64 / 59 | 57 / 78 / 64 / 59 | below 100 |
| Feud in year one (passive, `sim:long`) | 31.7% | 31.7% | about a third |
| War by week 96: passive (`sim:long`) / careful (`sim:arc`) / provoking | 3.3 / 5.3 / 70.3% | 4.0 / 5.0 / 70.3% | rare / rare / usual |
| **War by week 144 (careful)** | **17.2%** | **18.4%** | **≤20%** |
| Legends per game by week 96 (`sim:long`) | 1.00 | 0.98 | 1–2 |

- **The silver watch item.** The pay was wrong, not the band. Measured with 200 surviving games each and the sale forced: guarding the chain house ended year two at a median of 4,078, declining it at 3,798. At 25 a week it paid about 525 over the winter, three to five times any other answer's paid choice. At 15 the median was still 4,045–4,066; at 10 it is 3,972–3,996. Isbet's truce made no difference (4,034 without it, 4,045 with it, 600 games each).
- **War by 144** is noise, according to the balance reviewer. Pairing games by seed: 113 games gained a war and 101 lost one (z = 0.82). Every war is with the Ninth, and about 70% start after week 96, as on main. It sits close to the cap on both branches, so Act III's company should be measured against it.
- **Not measured:** the bot never pays silver for a story choice, so the 250-silver match with Mayne and Pask's count only appear in the systems reviewer's 80-game probe (taken before the truce was cut to 24 weeks).

## What act3-1 must collect (scene 57 onward)

- **The retainer** (`bank_side`): owed back if the guild stands with the city, at 300 silver and Ostrander's −30 (ARC 57).
- **`bank_undecided`:** the open choice, with "the bank asks again in the spring". Jory's reminder stops at week 96.
- **`chain_guard`:** the guard ended in week 96, so ARC 57's "Your people are already on the chain" needs past-tense wording.
- **`chain_hobbs`:** read it with `!hobbs_wren`, because Wren took the firm off the chain.
- **Vorn dead under default:** no `bank_*` fact is set, so 57 needs a version for that.
- **No `seats_*` fact after default** means the seats are empty (scene 52 never came).
- **The Hobbs.**
  - `hobbs_isbet` or `hobbs_wren` (neither if the firm closed); use `hobbsHead(s)` for who runs it.
  - `wren_pact` is a flag only. ARC's 16-week pact against the company must set `pactAgainst` when the company rival exists.
  - `isbet_truce` is a flag: the truce itself has usually ended by week 97.
  - Isbet under `hobbs_wren` is the bank's collector (ARC 65 version B). Her status is alive, and she is not a Hobbs war target.
  - Marta is `gone`, not `dead`: lines gated on "Marta dead" won't fire after she retires.
- **The Ninth.**
  - `ninth_ours` is a 24-week truce today. ARC's "pact against the company" needs `pactAgainst` set to the company's id; the truce blocks the guild's own Pact action.
  - `ninth_bank` marches with the company (chain strength +2); `ninth_neutral` sits out. Mayne promised to tell the guild when the company marches ("I'll tell you when"): Act III should keep that promise. The 24-week truce ends around week 108–118; scene 57 or 58 should say so.
- **Pask's count:** `pask_warned` holds the guild's old supply price for 4 weeks when the river closes; `fenn_warned` halves the first Unrest jump (ARC M5).
- **Owed from Act II part A:** the wool convoy after `orme_votes_bought` (without `orme_refused` / `orme_job_refused`). *Two Years* tells the player Orme expects it in the spring.
- **The company rival (M6)** needs entries in `LEADERS`, `SHIPMENT`, `POACH_PROFS` and `freshRivals` in `rivals/war.ts` and `rival.ts`.

## Open (owner's call or later)

- A buy-back of the share from Wren; today only Isbet can sell it back.
- Rival smears during a truce: should a truce stop smears too? It would change year one, because the truce operation shares the rule.
- Isbet's commission rates: the writing reviewer wanted her to speak in figures, and no canon figure exists.
- "Vorn writes it down in her small book" (act2-scenes.ts) was kept from earlier passes.
- **Don't deploy without the owner's word.** The owner pauses after Act II.
