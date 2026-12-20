# Changelog

Newest first. Each entry says what changed for a player, why (quoting the owner's feedback where it came from playtesting), and what was and wasn't checked. The live site is https://creebe.github.io/ledger-and-blade/ and is only republished on the owner's word; each entry notes whether it is live.

## v0.22.3 (2026-12-20): Two loan fixes
- **Coster quotes what's still due.** If you've paid some of the first payment early, he says how much you paid and how much is still due, not the full payment.
- **The amount owed is a whole number** in the opening scene and Jory's tour. The owner's notes had shown "772.7257500000001 owed". The Hall, the repay confirmation, the start screen and the playtest notes already rounded it.
- **Checked:** `npm run check` (342 tests, 3 new in `tests/loan-fixes.test.ts`), the build and the sim (careful 73%).
- **Live** (deployed on the owner's word, 2026-12-20).

## v0.22.2 (2026-12-20): The Crown's debt includes interest
- The prologue now says the Crown repays "four million silver, interest included, over fifty years". The owner asked whether the story supports twenty-eight years left after note 26: it does (20,000 a quarter × 200 quarters = four million). Saying "interest included" gives the bank a reason to lend. The Crown's debt runs on a fixed treaty schedule and can't be paid early. The guild's own loan is separate and charges weekly interest, so paying it early still saves money.
- **Checked:** `npm run check` (339 tests). Text only.
- **Live** (deployed with v0.22.3 on the owner's word, 2026-12-20).

## v0.22.1 (2026-12-20): Playtest fixes 3

**What changed for a player**
- **The owner's rewrites, word for word** (notes 31–35, 44–49, 51–53): the prologue's guilds and your-guild pages, the grain-tax start, Jory's notice board, Vorn's visit and Coster's lines, and *A Letter for Lord Harl*.
- **The prologue says plainly what the Debt is** (notes 26–30): four million silver over fifty years, at 20,000 silver four times a year, with twenty-eight years left. The river tolls were sold to the bank for one sum, and the bank now collects them for itself. "Silver plate" is now the palaces' silver dishes and candlesticks, and the chain sentence is plainer.
- **Facts agree:** Hobb & Daughters "won a big new client" when they start strong (note 25). Isbet's pact now covers every contract, matching what the board does. The Dean, the writ and Fenn's quote now match the code.
- **The start choices show what they give and cost** (note 36): the hauberk's protection, what Fire Oil does and the shop value; the Arcanist's weekly wage; and how many weeks of wages the 80 silver covers.
- **No "ward" for something protected** (note 38): the enemy tag is now *Protective Spells*, the Wardstone is the *Spell Breaker*, and Saint Oda's has fever beds. The word is a banned term, with 0 hits.
- **Exact numbers** (notes 37, 39, 40): the loan payment names its week instead of "on the day". The send-off confirm gives the planned weeks and the real wages. Recruits are "available for N more weeks", or "will be unavailable after this week" in their last week. Silver is rounded everywhere, so the loan shows "773 owed", not 772.7257500000001.
- **Clarity** (notes 41, 43, 50): the Guildmaster's Notes say the Treasury pays new guilds a bounty for them, with rewards unchanged. "News included" is cut. The Saint Oda's confirm explains what a Sink change is.
- **Contract pay makes sense with time away** (note 42): each week on the road, out and back, now pays 40 silver (it was 22.5), and the base pay scale is 1.55 (it was 1.65). The board says pay rises with threat and road weeks. Story contracts pay a fixed sum, so Fenn quotes the convoy's real pay.

**Why.** These are the owner's playtest notes 25–53, for example: "We shouldn't say 'about' when writing of important details that could instead be exactly specific" and "Why would a 3wk contract only pay 180 when we have… a 2wk paying 315?". Main's story-summary mismatches were fixed by the rule that the code wins.

**Note 42 diagnosis.** Pay was `(base + perThreat × threat) × 1.65 + 45 × travel`. One travel unit is two road weeks, so a road week paid 22.5, less than a small squad's wages. A threat-1 cull on Drover's Road (3 weeks) paid about 180, while a threat-3 Pellam job (2 weeks) paid 315. Now a road week pays 40, and the lower scale keeps survival in band. The same examples now pay about 205 and 295, and the gap left is the threat, which the pips show.

**Balance (careful bot)**

| | main v0.22.0 | v0.22.1 | Target |
|---|---|---|---|
| Year 1 survival (`sim` 100 / `sim:arc` 1,000) | 74% / 68.7% | 73% / 70.7% | 65–75% |
| Year 2 given year 1 | 90.8% | 92.4% | 88–94% |
| Year 3 / 4 given the year before | 96.8 / 95.0% | 97.2 / 93.2% | needs Act III / 88–94 |
| Median silver, week 96 / 144 | 3,972 / 4,039 | 3,733 / 3,916 | 2,000–4,000 / 3,000–6,000 |
| War by week 144 | 18.4% | 14.7% | ≤20% |
| Clocks at week 71 | 71 (78) / 61 / 58 / 37 | 71 (77) / 61 / 57 / 37 | unchanged |

**Checked.**
- `npm run check`: 339 tests pass, and the story checker has 0 violations, nothing unreached and no unused facts.
- Banned terms: 0. Style flags: 214 before, 212 after.
- `npm run paths`: 0 routes end without closing.
- Reviewers: plain-words, writing, story-path-auditor (`docs/reports/path-audit-playtest-fixes-3.md`) and balance. Their fixes are in.
- The fixture test that plays from week 48 to the vote now picks a seed whose game lasts to week 73. The first seed went bankrupt in week 56 after the pay change, and the test is about the scenes firing, not about surviving.

**Not checked.**
- No browser check of the UI wording.
- `sim:arc` at 1,000 games was run before story contracts lost their ±10% spread. `sim` after that change is the same within noise.

**For the owner.**
- Your note-49 text replaces the node where the Guile check used to reveal the bank's treaty plan, and later scenes read that plan. So one line follows your paragraphs: "Her papers are open on the table. One page is the bank's own draft of a new treaty, for the day the Crown misses a payment." Later lines now say the guild saw the draft. Please confirm or reword it.

**Live?** No. It waits for the owner's word.

## Open
- Coster quotes the full first payment even after an early payment (path audit m4, older than this branch).
- Fenn's quote is computed before Accept gives Treasury +3, so at standing 22–24 the posted pay can come out 15% higher.

## v0.22.0 (2026-12-19): Act II's close

**What changed for a player**
- **Marta Steps Down** (year two, weeks 76–90). Marta retires to the coast and an heir runs Hobb & Daughters.
  - **Isbet** keeps the bank's work. The guild can buy a 16-week truce from her for 2 Influence, or 3 if the guild wouldn't answer Marta's question or told Marta about Isbet's river offer.
  - **Wren** drops the bank. Her firm stops lobbying the Council for Ostrander's, calms down and leaves the chain house. She offers a pact against whoever the bank hires next year. If the guild killed Isbet, Wren comes alone and the pact costs Influence.
  - At open war, the scene is a report.
  - Whoever runs the firm is now its leader in a guild war. Isbet killed while she runs it hands the firm to Wren; Wren killed closes it.
- **Mayne Is Offered the Bank's Money** (weeks 84–94). The bank offers the Ninth a year's pay to march with its hired company. The guild can match it for 250 silver (a 24-week truce, and Mayne stops recruiting from the guild), talk Mayne into sitting out (a Guile check), or tell him to take it (Intel +3).
- **Pask Counts the Bank's Ships** (minor). The bank has hired ships to close the river in the spring. The guild can buy her count for itself, or for Fenn's grain.
- **Two Years** (weeks 95–96) sums up the act. It covers the vote, what led to it, each answer's aftermath, the sides for next year, and the bank's next move. It ends the scripted story for now.
- **Other changes**
  - The chain house pays 10 silver a week after a sale, down from 25.
  - Isbet can sell the quarter share back while she runs the firm.
  - Codex entries, *Marta's Wager*, the Hobbs door scene and the trip lines follow the succession.
  - A scene truce holds from the week it is agreed.

**Why.** It finishes ARC's Act II. It closes act2-3's and act2-4's open items: a line for every Act II outcome that only street talk read, Wren as a war leader, and `hobbs_isbet` on Marta's death. It also settles act2-4's watch item: median silver at week 96 was 4,028, over the 2,000–4,000 band.

**What was checked**
- **`npm run check`:** 339 tests, including `tests/act2-5.test.ts` with 28. Story checker: 0 violations, no unreached nodes, no unused facts. 0 banned terms.
- **`npm run paths`:** 21 threads, 5,580 routes, 0 routes that end without closing, 0 unchecked names.
- **Story-path auditor, all of Act II** and every Act I thread it reads (docs/reports/path-audit-act2.md):
  - First pass: 0 critical, 6 major, 11 minor, 7 notes.
  - Second pass: all 17 fixed; 7 new minor, all applied.
  - **Open: 0 critical, 0 major, 0 minor, 8 notes.**
- **Plain-words reviewer, all Act II text.** Pass 1: 2 major and 16 minor. Pass 2: 1 major and 10 minor. All applied.
- **Writing reviewer:** 5 major and 16 minor, applied except invented commission rates for Isbet.
- **Story reviewer:** 4 medium and 7 low, applied.
- **Systems reviewer:** 4 medium, 2 low-medium and 5 low. Fixed:
  - Mayne's truce had run to week 144 and always paid for itself; it is now 24 weeks.
  - A scene truce didn't cancel that week's planned move.
  - The Ninth recruited while on the guild's pay.
  - A kill operation against a retired Marta stayed live.
  - The share buy-back was lost after Marta retired.

  Left as recorded: smears during a truce, and the one-kill end of Wren's firm.
- **Balance reviewer:** no retuning needed. `ninth_bank`'s +0.2 aggression had no effect (the Ninth are at 1.0 by week 84), so it was removed with its text.
- **Not run:** the UI reviewer. The only UI change is one condition on an existing line in `Answer.tsx`.
- **Fingerprint changes.** Act II text from week 36 changed, and killing Marta now sets `hobbs_isbet`. Year-one survival is identical.

**Live:** no. Nothing is deployed until the owner says so.

## Balance (careful bot; main is v0.21.3)

| | main | act2-5 | Target |
|---|---|---|---|
| Year 1 survival (`sim` 100 / `sim:arc` 1,000) | 74% / 68.7% | 74% / 68.7% | 65–75% |
| Year 2 given year 1 | 91.0% | 90.8% | 88–94% |
| Year 3 / 4 given the year before | 97.3 / 94.6% | 96.8 / 95.0% | 80–88 (needs Act III) / 88–94 |
| **Median silver, week 96** | **4,028** | **3,972** | **2,000–4,000** |
| Median silver, week 144 | 3,831 | 4,039 | 3,000–6,000 |
| Clocks at week 71: Late payments (p90) / Leverage / Unrest / Coin Trust | 71 (78) / 61 / 58 / 37 | same | 55–75 (<95) / 40–65 / 40–65 / 35–55 |
| Unrest p90 at weeks 26 / 48 / 71 / 96 | 57 / 78 / 64 / 59 | same | <100 |
| Feud in year one (passive) | 31.7% | 31.7% | about a third |
| War by week 96: passive / careful / provoking | 3.3 / 5.3 / 70.3% | 4.0 / 5.0 / 70.3% | rare / rare / usual |
| **War by week 144** | **17.2%** | **18.4%** | **≤20%** |
| Legends per game by week 96 | 1.00 | 0.98 | 1–2 |

**Silver: the pay was wrong, not the band.**
- With the sale forced, guarding the chain house ended year two at a median of 4,078, and declining it at 3,798.
- At 25 a week the guard paid about 525 over the winter, three to five times any other answer's paid choice.
- At a pay of 10 the median is inside the band.

**War by week 144** is noise, according to the balance reviewer. Pairing games by seed, 113 gained a war and 101 lost one (z = 0.82). It sits close to the 20% cap on main too.

## For act3-1
These are listed in docs/handover/act2-5.md:
- the retainer `bank_side`, which is owed back if the guild stands with the city;
- `bank_undecided`;
- `chain_guard`, which ended in week 96;
- `chain_hobbs` together with `!hobbs_wren`;
- Wren's pact and the Ninth's truce as pacts against the company;
- Pask's two facts in M5;
- Orme's wool convoy.

## v0.21.3 (2026-12-19): The Answer
**v0.21.3: Act II, part C: what each answer to the bank costs.** *Live with v0.22.3.*

- **What changed for a player.** After the vote, two scenes in weeks 74–92 follow from whichever answer passed.
  - **If the Council sold:**
    - Vorn asks the guild to guard the bank's chain house for 25 silver a week through the winter.
    - The bank's assessors come for Lady Aske's castle. The guild can hold the gate (a new story job, *Holding Aske*), help her leave, or help the assessors. Lord Ferrers writes asking the guild to keep out; if the guild betrayed Aske, he brings the news himself.
  - **If the Council taxed every household:**
    - Fenn offers Saint Oda's one of the Treasury's Council seats if Sister Brune blesses the tax from the pulpit. She can take it, take it and preach against the tax, or refuse.
    - The tax collectors meet a crowd on Tallow Street, outside the hall. Dagny asks for help if she still deals with the guild.
  - **If the Council put less silver in the penny:**
    - Plaice finds the new penny lighter than the decree allows. He can publish with the guild guarding the door, wait until next summer at Fenn's request, or the guild can sell the weights to the lender.
    - The lender's moneychangers weigh every penny, and the guild can guard the scales or take pennies by count.
  - **If the Crown stopped paying:**
    - Vorn brings the bank's notice and offers a 300-silver retainer.
    - The bank's members walk out of the Council, and Fenn asks whom the guild would back for their seats. Until then the bank's seats don't vote, and through year three the other seat-holders lean against whatever the bank backs.
  - **Changes to earlier scenes:**
    - Leaving Coster alone in Orme's version now costs a lobby step.
    - A guild that never sent anyone for Aske's silver is told so.
    - The guild's 300 silver for the seat money comes back if the job lapses unsent.
    - Fenn settles his own vote in *Fenn Asks What You Would Do* and doesn't change it later.
    - Keeping the promise to Vorn earns Ostrander's +5, with a note from her.
  - **The sale's bank contracts** pay 10% more, down from 15%.
- **Why.**
  - The roadmap's Act II, built from the approved arc design (ARC §1.8, §4).
  - Main's open items from act2-3, decided as DECISIONS.md asks: choices cost something and pay off, and the player is never cheated (path audit M3, M4, M6, m5 and N3).
  - The balance watch item from act2-1: with no new cost for the sale, its bank pay comes down.
- **What was checked.**
  - 311 tests pass, including 35 new ones (`tests/act2-4.test.ts`):
    - each answer's scenes fire only on that answer, checked on the week-73 and week-96 fixtures;
    - the seat changes and the exclusive facts;
    - the closed items;
    - the save migration to version 21.
  - The story checker now plays weeks 73–96 from a base per answer: 0 violations, nothing unreached, no unused facts.
  - Path audit (two passes), plain words (two passes), writing, story, systems and engine reviewers all ran. No critical or major finding is left.
  - Sims: below.
- **What wasn't checked.**
  - No UI screenshots: the UI is unchanged.
  - Act II's close (act2-5) and Act III aren't built. The bank's retainer, the chain house and the guild's other choices here are paid off there, so act2-4 shouldn't be deployed alone.

## v0.21.2 (2026-12-17): The Council
**v0.21.2: Act II, part B: the Council votes on the Crown's Answer.** *Live with v0.22.3.*

- **What changed for a player.** Five new scenes run in weeks 50–72 and end in the vote.
  - **The Fourteen split.** Lady Aske wants the noble families to buy back the bank's two Council seats. Lord Simon Ferrers, who leads the families who would rather pay the bank than lose their land, wants the money paid to the bank instead. If the guild saved Aske's silver, carrying it is free; otherwise the guild puts in 300 silver. A new story job carries the money, and the seats pass to the Fourteen if it gets through. A guild that betrayed Aske meets Lord Ferrers instead.
  - **Coster sells the lender's votes** to the bank. Orme, Pask or a lender's clerk brings the proof. The guild can ruin him, own him or leave him, and the choice says which answers leaving him closes.
  - **The porters stop work.** Dagny asks the guild onto the picket; the lender pays to open the quays. Joining keeps city work off the board for two weeks; breaking the strike ends Dagny for good.
  - **Fenn asks what the guild would do.** If he trusts the guild, he takes its advice, and each choice shows the count it would get. Otherwise the guild can pay to be heard.
  - **The Crown's Answer.** In the week of the vote, the guild sees every seat, the count and the gallery, and makes one last move: Dagny's porters, Sister Brune, Lady Aske, Vorn's words read into the record, or 300 silver to the lender's aldermen. Only moves that would change a vote are offered.
  - **The posting** now says where each seat-holder starts and why. Breaking the promise to Vorn costs Ostrander's −25 (was −20), and backing no answer breaks it too; the Answer card warns beforehand.
  - **A lender that follows the guild** (Orme or Coster) still needs one lobby step before it votes to stop paying.
  - **Contested jobs** cost 8 feud from year two (9 in year one).
- **Why.**
  - The roadmap's Act II, built from the approved arc design (ARC §1.7).
  - The open items from act2-1 and act2-2: what leaving Coster closes, Vorn's "decide later", the promise to Vorn, Orme's free votes, the posting's reasons.
  - Main's watch item: war by week 144 was 28% against a target of 20% or less. 74 of 76 first wars were with the Ninth in year 3, fed by contested jobs while every rival sits at full aggression.
- **What was checked.**
  - 275 tests pass, including 49 new ones (`tests/act2-3.test.ts`) and a save migration to version 20.
  - The story checker now plays Act II through the vote: 0 violations, nothing unreached, no unused facts; `PENDING_FACTS` is empty.
  - Path audit (two passes), plain words (two passes), writing, story, systems and engine reviewers all ran; every critical and major finding is fixed.
  - The sims are below.
- **What wasn't checked.**
  - No UI screenshots. The UI changes are one cost string and one warning line on the Answer card.
  - The answers' own scenes (act2-4) and the act's close (act2-5) aren't built, so the vote's result can't be played through further yet.

## v0.21.1 (2026-12-16): The Crown's numbers
**v0.21.1: Act II begins: the Crown's numbers.** *Live with v0.22.3.*

- **What changed for a player.** The story no longer ends at *Half a Year*. Seven new scenes run in weeks 30–56.
  - **Lord Treasurer Fenn** comes to the hall. The Crown can't make next year's payments, and the Council will vote next summer on how it answers the bank. That vote is the Crown's Answer, with four options. He asks the guild to count the Crown's bonded stores at night (a new story job). Done well, the count makes Fenn trust the guild more.
  - **Factor Vorn** wants the bank's plan for the next treaty kept from the Council, or the guild's voice for the sale. If the bank paid 200 silver of the loan earlier, she calls that favor in: saying yes earns nothing more, and saying no costs standing with Ostrander's.
  - **Marta Hobb** is ill. She asks whether Isbet or her younger daughter, Wren, should run the firm when she steps down next year.
  - **Each backer comes back once:**
    - the old soldiers offer to turn out if the bank collects by force;
    - Orme offers the lender's two votes on the Answer;
    - the co-op collects a strike fund;
    - Mirela proves the Treasury's new pennies are already light.
  - **The Council reads these choices on the Answer.** They change Fenn's trust and lean, whether the lender is undecided, and whether the lender follows the guild.
  - **Choices whose payoff comes in a later act** get a street-talk line or a Jory remark now.
  - **The bank's offer to pay off part of the loan** now comes only before Vorn's scene, and says she will call the favor in.
- **Why.**
  - The roadmap's Act II, built from the approved arc design.
  - The owner's brief to fill the empty half year after *Half a Year*.
  - Main's request that the bank's first call should pay off.
  - DECISIONS: "Story choices should matter later."
- **What was checked.**
  - 224 tests pass, including 44 new ones and a save migration to version 19.
  - The story checker now also plays from week-26 starts (all four backers) to week 56, and reaches every new node: 0 violations, nothing unreached, no unused facts.
  - The path audit (two passes), plain words, writing, story and systems reviewers all ran.
  - The sims are below.
- **What wasn't checked.**
  - No UI screenshots. The only UI change is one sentence in the Answer card's confirmation.
  - The payoffs that come in act2-3 and Act III aren't built yet, so these choices can't be played through to their end.

## v0.21.0 (2026-12-15): The Council engine
The first piece of Act II (`docs/design/ARC.md`). It adds the systems Act II's scenes build on. Year one plays exactly as before.
- **Council seats can change hands.** The nine seats are now part of the game state. The Fourteen and Saint Oda's can hold seats and vote, and so can the guild. Empty seats don't vote, and a tie fails a decree. The Council panel shows who holds the seats.
- **The Crown's Answer.** The summer vote of year two (posted in week 67, voted at the end of week 72) is one question with four answers:
  - *Sell what the Crown still owns*
  - *Tax every household in Varrow*
  - *Put less silver in the penny*
  - *Stop paying the bank*

  The guild backs one answer and lobbies the seat-holders with Influence only, one a week, at 3, 5 and 7 Influence per step. The Treasury takes three steps, and the lender two to vote to stop paying. Some holders won't vote for some answers, and the card says why. Hobb & Daughters lobby for the sale until week 70, and a tie goes to the Treasury. Left alone, the Council sells.
- **Each answer changes the realm** at once and for the rest of the game, through the clocks' resting levels:
  - a sale gives Ostrander's a Treasury seat and buys the Crown about a year;
  - a tax raises supplies and Unrest;
  - less silver lowers Coin Trust;
  - stopping payment fixes Late payments at 100 and ends the Crown's payment days.
- **Year two's new decrees:**
  - *An Audit of the Bought Seats*: always on the spring agenda. Once it passes, Ostrander's seats don't vote on the Crown's debt.
  - *Sale of the Crown Mills*.
  - *The Act Against Strikes* and *The Chain Levy* wait for the scenes they act on.
- **The Licensed Guilds Tax** raises the license dues by half from year two, instead of adding 10 silver a week on top of them.
- **Save version 18.** Older saves get the starting seats. A save already past week 67 gets the Answer at its next agenda.
- **Why:** the roadmap's Act II. The Council is the act's battleground, and balance-long noted that the Answer must move the clocks' resting levels or its effect fades within a season.
- **Checked:**
  - `npm run check` (178 tests, including ARC §7.1 rows 1–9 as engine tests) and the build.
  - Year one is identical to v0.20.4: a state hash over 60 games, and the same survival for every bot (careful 68.1%).
  - `sim`, `sim:long` and `sim:arc`, 1,000 games per bot, plus 600 per forced answer. Every ARC §8.3 clock target is inside its band before the vote and after each answer (table below).
  - Reviewers: engine, systems, UI, balance, plain words, writing, and the story-path auditor. Their findings were fixed or listed in the hand-over.
  - Screenshots at 360 and 390 px in both themes: `docs/previews/v0.21.0/`.
- **Not checked:** a real phone. A bot that lobbies; the bots never lobby, so the sims always see the sale.
- Main re-ran `npm run check` (178 tests), the build, the sim and `npm run sim:arc` (careful: year 1 69.3%, year 2 88.5%, year 3 96.7%, year 4 95.5%).
- **Live** (deployed with v0.22.3 on the owner's word, 2026-12-20).

## v0.20.4 (2026-12-15): Story-path audit fixes
The first story-path audit (v0.19.1) left 55 findings open. This fixes them or records why not (`docs/reports/path-audit-after-fixes.md`).
- **Vorn asks about the silver only while the convoy is still on the board.** Before, in 64% of her visits the wagons had already left, so her question and its costs were fake. She now usually comes the week after you accept.
- **Dagny comes to the hall after every bread-riot outcome.** Before, three of the four ended her thread, and 210 of 400 games never met her. A guild that held the line, broke the crowd or barred its doors meets her when she asks about her brother. She starts warmer or colder depending on what you did. Freeing Ansel gets you her dock news; refusing her sends him to the galleys, and Half a Year says so.
- **Door scenes are news in the yard.** A choice's result gives the squad's last order. A check that plays out on the road shows its odds and "The trip log will say how it went"; the outcome is in the trip log (STORY.md §5b).
- **Half a Year waits** for any open Act I story job (up to week 32), so the Aske silver and the tapestry always get their ending.
- **Smaller fixes:**
  - Coster no longer asks "what did I do wrong" after you blackmailed him.
  - The bank's offer says plainly that Vorn pays 200 silver of your loan to the lender, and no bank debt is implied.
  - A Volunteer needs room in the hall, and a sixteen-year-old can't be a veteran of the war.
  - The roll of the dead is remembered.
  - Story jobs' detail lines show their failure costs.
  - About thirty smaller text and logic fixes.
- **Rules:** Hobb & Daughters take no quarter share from an operation against them.
- **Path tool:** `npm run paths` lists any scene that names Marta, Isbet, Mayne, Plaice or Coster without checking they are alive, and shows where each story job was when each scene fired. `npm run check` fails if a choice acts on a story job that has left the board.
- **Checked:**
  - `npm run check`: 133 tests, the story checker clean, 0 banned terms.
  - `npm run paths`: 0 unchecked names, 0 choices on a job that had left.
  - Final re-audit of all 14 threads: 0 critical, 3 majors (all fixed), 20 minors (10 fixed, 10 listed as open), 13 notes. The first audit had 2 critical, 9 major, 55 minor and 20 notes.
  - Plain-words, story, writing, engine and balance reviewers.
  - Balance is neutral. At caution 0.5 over 6,000 games each, survival was 68.4% on main and 67.2% on the branch, which is noise. `npm run sim` (100 games): 49/70/61/0 against main's 57/74/62/1.
  - The fingerprint (text blanked) changes because scene gates and timing changed; each change is listed in the hand-over.
- **Not checked:** a phone, the playthroughs, and the door-scene card in a browser.
- Main re-ran `npm run check` (133 tests), the build and the sim on the PR head.
- **Live** (deployed with v0.22.3 on the owner's word, 2026-12-20).

## v0.20.3 (2026-12-15): Odds at the door, "Call them back", a clearer verdict bar, and clean-up
Built as v0.19.3 and merged after v0.20.2.
- **Odds at the door.** When a scene at the door asks for the squad's last order, the card shows the odds as they stand and what each order does to them ("After this order: job done 28%, chance of a death 65%"). The scene's ending and the squad's card in the Field show the odds after the order.
- **"Call them back."** Every door scene can now call the squad back. The pack goes back to the stores, the job goes back on the board, and each member loses 3 morale. In a job's last week the choice warns that the job will expire. Calling back from *Hobb's People Are Packing* hands Hobb & Daughters the job. A once-a-game scene that you call back from can come up again, with an opening that says it's the same request. Each person left in the yard gets a line saying what they do.
- **Every verdict looks different.** In "The odds", each verdict has its own shade and texture, and Failure is red.
- **American spelling** fixes the style check found (pries, afterward). A few lines are plainer.
- **For the team:** the style checker skips initials, numbers in words and lines marked as a character's voice; the sim names its bots (careful is caution 0.5); styles.css is split into 18 files by area.
- **Why:** follow-ups from v0.16.0 (the odds left out door scenes; neighbouring tiers shared colors), and main's decision that new odds should lead to a real choice.
- **Checked:** `npm run check` (125 tests with main merged; story checker clean, 0 banned terms) and the build. Sim unchanged (careful 74%). The fingerprint changes only through text. The split styles build byte-identical CSS. Engine, UI, writing and plain-words reviewers, and the story-path auditor (`docs/reports/path-audit-field.md`: 1 major fixed).
- **Live** (deployed with v0.22.3 on the owner's word, 2026-12-20).

## v0.20.2 (2026-12-15): The story shows up on expeditions
Expedition logs used to read the same whatever happened in the story. Reacting to story facts was an owner item deferred earlier and now on the roadmap.
- **58 story lines on trips,** at four points: setting out, starting work at the site, the first group the squad meets, and the walk home. Each line is tied to a story fact and sometimes to the world as well: a beaten boss, a feud, Lower Town unrest, who is alive. Examples: the squad passes the Copper Kettle, where the guild paid out the Cassel Ford pensions; Elsie Varley's dye shop is still open, or empty, depending on how you collected her debt for Orme.
- **Same outcomes.** The lines are chosen when the squad leaves and use none of the trip's random draws. With text blanked, the fingerprint and the sim are identical.
- **Saves:** version 17. Trips already out get no story lines.
- **Checked:** `npm run check` (112 tests with main merged; story checker clean, 0 banned terms) and the build; sim careful 74%. Engine, story, writing and plain-words reviewers, and the story-path auditor (`docs/reports/path-audit-dive-facts.md`). The auditor moved some lines behind scene conditions, so that Marta's share is no longer announced on the trip sent to kill her. Samples: `docs/playtest/dive-facts-samples.md`.
- **Found, for later:** a rules bug where a raid on the Hobbs' own shipment still pays them their quarter share. It's a separate fix, because it changes outcomes.
- **Live** (deployed with v0.22.3 on the owner's word, 2026-12-20).

## v0.20.1 (2026-12-15): Pressure in years two to four
A four-year sim (`npm run sim:arc`) showed that a guild that survives year one grows rich with nothing to spend on (median 7,870 silver at week 96, 12,527 at week 144), almost never dies afterwards, and the Debt clocks sit at 100 from week 72. Main asked for a balance pass before Act II.
- **License dues.** From the second year the Treasury charges a weekly due of 3.5% of what the guild holds above 1,000 silver, counting unsold loot. Treasury standing of 30 or more takes a quarter off. Shown in weekly costs, the ledger projection, the End Week sheet, Help and the Treasury's perks.
- **The Debt clocks swing instead of pinning.** From the second year they relax toward resting levels, and the Crown's payment day at the end of each season moves them: the Crown pays (Late payments −8, Coin Trust +2) when Late payments is below 62, or misses (Leverage +4, Unrest +3). Council decrees that cut Late payments make it pay.
- **Year one is unchanged** (identical play to v0.20.0 for 47 weeks).
- **Checked:** 1,000 games per bot. Careful bot: year 1 69.3%; year 2 90.9% (was 91.8%); year 3 96.8%; year 4 95.6%; median silver 3,781 at week 96 and 3,739 at week 144; clocks at week 72: 68 / 65 / 63 / 37, all inside ARC §8.3. Feud and war rates unchanged. `npm run check` (102 tests), build, writing, engine, UI, systems and balance reviewers. Door-scene foe scaling measured (equal to one threat point), not changed.
- **Not checked:** a real phone. Year 3 stays above its target until Act III's blockade exists.
- Main re-ran `npm run check` (105 tests), the build and the sim on the merged result.
- **Live** (deployed with v0.22.3 on the owner's word, 2026-12-20).

## v0.19.2 (2026-12-15): Two special reviewers, and the first full story audit
The owner asked for "a special agent [to] review writing style to enforce plain terms and words we've already decided on" and another to "play through all combinations of our story choices and review if they are logical, consistent, interesting, worth a player's time and emotional investment".
- **Plain-words reviewer** (`.claude/agents/plain-words-reviewer.md`), backed by a banned-terms check in `npm run check`. A decided-against term in player text (crowns, Weighhouse, Exchequer, charter, arrears, payday, British spellings) now fails the build.
- **Story-path auditor** (`.claude/agents/story-path-auditor.md`) and `npm run paths`. Every route through every scene, following facts across threads, is written to `docs/reports/story-paths.md`.
- **First audit of v0.19.1:** 14 threads, 63 scenes, 803 routes and 150 thread-end combinations. It found 86 problems (2 critical, 9 major, 55 minor, 20 notes); 31 are fixed here and 55 go to the audit-fixes workstream. Plain words made 38 fixes, mostly introducing a name the first time you meet it, and 9 British spellings were corrected ("Healing Draft", Coldharbor).
- **Fixes in play:** two Hobb scenes can no longer fire after Marta is dead, and four backer payoff scenes now show all their choices in the story export.
- **Checked:** `npm run check` (95 tests, 0 banned terms) and the build. With text blanked, the fingerprint matches v0.19.1. Main re-ran both checks and the sim (careful 74%).
- **Live** (deployed with v0.22.3 on the owner's word, 2026-12-20). The site stays at v0.19.1 until the owner has read the full recap.

## v0.19.1 (2026-12-04): Gil Hendry
- **The old soldiers' spokesman is now Gil Hendry** (was Hamo Prentice), the owner's pick from four proposed names.
- **Backer characters' names** (Gil, Tobin, Matthias, Nan, Mirela, Amos and their surnames) are now on the list random recruits can never draw, so a recruit can't share a name with one of them.
- **Checked:** `npm run check` (92 tests, story checker clean). Text only. The owner's story document is updated to match.
- **Live** (deployed on the owner's word, 2026-12-04).

## v0.19.0 (2026-12-04): The backers' story
The owner's playtest note 18: "Shouldn't the fact that 4 soldiers bought the charter factor into story beats?" Whoever paid for the guild license now comes back during the first half year.
- **Each backer has a thread of 3 or 4 scenes**, which fire only in that start. Every choice states its effect, and every thread ends in a payoff that reads what you chose earlier.
  - **The four old soldiers.** Hamo Prentice asks to see the books. He brings the Treasury's overdue Cassel Ford pensions as a new story contract (*The Cassel Ford Pensions*). Tobin Moss asks you to take on an old comrade, who joins as a Veteran of the Lost War. At the half year they collect the share you promised, ask for their money back, or put 60 silver toward your loan or their names at the Treasury.
  - **The wool merchant.** Matthias Orme wants first call on your people. He asks you to collect a dyer's debt on Tallow Street. At the lender's half-year board he cuts your loan or charges you for crossing him.
  - **The Lower Town co-op.** Nan Tolley asks what the co-op's money bought. She calls you to the river steps when the bank's collectors take three porters' handcarts. At the co-op meeting the porters offer to watch the river or carry for you, or they want their money back.
  - **The two Arcanists.** Mirela Dask wants to prove the college's own reagents started the fire, or she brews for the guild. Amos Kettering is summoned by the Assay Office after Plaice's visit. The payoff is the proof or an inspection of her still.
- **Act I keeps its timing.** The backers' opening and middle scenes only take a week no Act I scene wants. Act I is no later than on main (Plaice's visit late in 7–8 of 400 games, as on main). Each payoff lands before Half a Year.
- **New text uses the owner's 2026-12-04 terms:** silver, the Treasury, the lender, guild license. Rebased on v0.18.1, so the engine's own result lines use them too.
- **Engine:** an optional `minor` flag on story beats, and an optional `recruitTrait` on the free-recruit effect. `GameState` is unchanged, so there is no save bump. A thread only opens up to week 20, so an older save further on never gets one late.
- **Checked:**
  - Story checker: 0 violations, 0 unreached, no unused facts. Each thread fires in 23–31% of games, as expected for one backer in four.
  - Story, writing, systems, balance and engine reviewers.
  - After rebasing on v0.18.1: `npm run check` passes (92 tests, story checker clean), and `npm run sim` gives the same 57% / 74% / 62% / 1%.
  - Balance is unchanged. Over 4,000 games the bot at caution 0.65 survives 62.3% on the branch against 62.2% on main; over 2,000 games at caution 0.5 it is 68.75% against 69.5%. `npm run sim` (100 games): 57% / 74% / 62% / 1%. War by week 96 is about 10% for the passive bot and 71% for the provoking bot.
  - One real effect: in Arcanist games the passive bot starts a feud with the Assay Office more often (year-one feuds 30% → 44%), because the two Assay choices raise it. The overall feud and war rates stay on target.
- **Not checked:** a real phone, and the owner's story document isn't synced. Samples for the owner: `docs/playtest/backer-story-samples.md`.
- **Main's check:** re-ran `npm run check` (92 tests), the build and the sim on the PR head; CI passed.
- **Live** (deployed on the owner's word, 2026-12-04).

## v0.18.1 (2026-12-04): Plain words for new players
The owner's playtest notes 18–24: "Exchequer, Charter, The Crown, Weighhouse… these terms are confusing to new players." "crowns and The Crown - confusing mix of shared names." "What's 'The Kell?'" "New players don't know who The Hobbs are." On the opening scene: "Soooo many terms and careless language used here. Speak plainly." The owner chose "silver" for the money and plain words over a glossary.
- **Money is silver** ("200 silver"). "The Crown" only means the government.
- **Plain words for the jargon:** the Weighhouse is the lender, the Exchequer is the Treasury, a charter is a guild license, arrears are late payments, quarter-day is the Crown's payment day (the owner's choice over "payday"), and the Kell is the Kell mines. Every other invented name (Hobb & Daughters, Ostrander's, Saint Oda's, the Lower Town, the council) is introduced the first time you meet it.
- **Start screen and opening rewritten.** Each start option names its effect in plain words. "The Exchequer likes old soldiers" is gone. The opening scene is now *A Guild License and a Debt*.
- **The top of the start screen** no longer hides under the iPhone notch.
- **Recruit names** never match a story character, so no second "Jory".
- **Only display text changed.** Ids and saves are untouched.
- **Checked:** main re-ran `npm run check` (92 tests; story checker clean), the build and the sim (careful 67%). With every non-id string blanked, the fingerprint is identical to v0.18.0. Writing, story and UI reviewers; the notch was checked with a simulated 59px inset. Samples: `docs/playtest/plain-terms-samples.md`.
- **Not checked:** a real iPhone.
- **Live** (deployed on the owner's word, 2026-12-04).

## v0.18.0 (2026-11-29): Plain writing
The owner, after a week of play: "Please take these comments to heart and make meaningful, sweeping changes." They called the old writing "AI nonsense" and "fluffy, meaningless nonsense", and asked for plain text in which every sentence tells the player something. Two pull requests carry this: plain-story (#26, everything except the expeditions) and plain-expeditions (#25). The rules are in `docs/STORY.md` §7, "Plain writing".
- **Your notes, done as written.**
  - Start options say what changes in your game: "A coin nobody trusts" is now **Prices start high** ("about 15% dearer than usual"). "Iron costs 50% more for the whole game." Friends below the walls says "so the Lower Town likes you". "Business as usual" is now **The Hobbs are at their usual strength**. Every start option and backer now names its effect.
  - The Coster sentence in *The Weighhouse Collects* is deleted.
  - *Under the Toll Chain* now reads: "Ostrander's owns the river tolls now, and the millers can't pay them, so the Lower Town's grain is stuck at the toll chain. Get it past the chain at night without paying."
  - The title screen's tagline is now "Run a guild for hire in a city sinking in debt." The owner's own v0.16.1 lines in the opening and the silver are made plain at their request ("Adjust them all to fit the new rules").
  - Vorn's first visit opens "You catch her reading the notice board." The dog, the pause and the "the way a clerk reads out a date" line are gone. So is the spelling mistake: its fact and the later greeting that depended on it are removed, and that later scene is now *Vorn Asks About the Silver*.
- **Every scene, contract, door scene, Codex entry, street-talk line, Jory remark, Date, tutorial note, Legend and week-report line, and all screen text including How to play,** is rewritten the same way. Flavor asides, ", and …" tails, "does not" descriptions, narrated subtext and pauses are cut. Explanations now name the effect: missed wages say "At 4, the guild goes bankrupt"; the Council hint says who gains and loses standing; a renowned member's line says their loyalty rises. Each character keeps their own way of speaking. A few lines that promised things the game never did are corrected: the Ninth's colors, Plaice's wax and two event details that hid a morale or Lower Town change. Samples: `docs/playtest/plain-story-samples.md`.
- **Expedition logs in plain words** (#25). Every line in the expedition log, Watch together and the expedition report is rewritten, about 1,100 lines, along with the monster, place, goods and mutation descriptions and the Codex's Foes entries. Each line now says what happens and what it means for the squad: who is hit, what is found, how tired or exposed they are. The asides and jokes are gone, as are the ", and…" tails and the "does not" statements. The owner: "minding their own business very hard… what the hell does this even mean?", "Enough with these '…and…' statements", "please stop with these negation statements." Monster descriptions now say what each one does in a fight. Every situation keeps the same number of versions, so trips in progress and every result are unchanged. Samples: `docs/playtest/plain-expeditions-samples.md`.
- **Style checker** (`npm run style`) now flags the patterns the owner rejected: negation descriptions, short ", and …" tails, "the kind of", "the way a", "as if", beats, and sentences chaining three "and"s. It reads every engine text file and the UI. Story and UI flags: 211 on main, 70 now (negation 84 → 14, ", and" tails 82 → 20, subtext 5 → 0, beats 1 → 0, and-chains 2 → 0). Expedition flags: 381 → 135. Most of what remains is two real facts joined by "and", or negative facts.
- **Checked:** `npm run check` (91 tests; story checker 0 violations, 0 unreached, no unused facts). Coverage is unchanged, except that the retired `vorn_fixed_board` fact is gone from its list. The fingerprint changes because saved state holds text (reports, logs and the removed flag). With every string blanked, 40 seeded games of 60 weeks are identical to main on both branches, so no rule, number or roll changed. The sim wasn't run for plain-story, which is text only; plain-expeditions ran it: careful-bot survival 67%. The writing and story reviewers ran with the new rules. The story export and sample playthroughs are regenerated.
- **Not checked:** a real phone. No screenshots, since text lengths are about the same as before. The owner's story document (Claude Doc) isn't synced to this text yet.
- **Main's check:** re-ran `npm run check` and the build on #25 and #26 combined, and the sim (careful 67%). Both merged cleanly.
- **Live** (deployed on the owner's word, 2026-11-29).

## v0.17.0 (2026-11-28): Playtest notes
The owner: "pause the game and leave comments that you can read... share my thoughts as I see things happen in real time and with real context during play." They chose the share menu, and no separate playtest copy of the game.
- **A Note button, off by default.** Turn it on from Menu › Display › Playtest notes. A small Note tab then sits on the left edge of the screen, over every screen, panel, scene and confirmation. It can be dragged up or down and stays clear of the top bar and End Week, notch included.
- **Write a note anywhere.** Tapping the tab opens a note over whatever is on screen, and the game waits behind it. Save keeps the note, Cancel throws it away, and Back keeps the draft for later. You land exactly where you were.
- **Context is recorded automatically:** the version, week and date; the tab and the open panels; an open scene's ID (`scene/node`), its text and the choices shown; the contract being prepped and the plan as it stands; the treasury, loan due, next Date, squads away and roster in brief. The IDs match `docs/story/README.md`.
- **The notes list** (Menu › Open the notes): edit or delete each note; Copy all as Markdown; Share through the phone's share menu, or as a `.md` file; Delete all asks first. An option, off by default, attaches the save code to new notes, so main can load the exact moment through Menu › Transfer › Import.
- **Storage.** Notes are kept on the device in their own storage, apart from the game and its saves. No save change.
- How main reads a pasted note and loads its save: `docs/playtest-notes.md`.
- **Checked:** main re-ran `npm run check` (91 tests, story checker clean) and the build on the merged result. The fingerprint matches main, so the rules are unchanged. Playwright at 360 and 390 px in both themes: the tab and the note sheet over a scene, the prep sheet and a confirmation, and Copy all read back from the clipboard. UI and writing reviewers.
- **Not checked:** a real phone, so not the iOS share sheet, the clipboard in the installed app, or tap against drag on the tab.
- **Live** (deployed on the owner's word, 2026-11-28).

## v0.16.1 (2026-11-28): The owner's edits to the opening and the silver
The owner edited the story document by hand, rewriting lines in the opening walk round the hall and in the Crown's silver. Their wording goes in as written.
- **A Charter and a Debt is shorter.** The opening no longer says what the Weighhouse loan paid for, and each backer's line stops after who paid for the charter. Jory's tour drops several of his asides (the leak in the roof, "I'd find them work", the chairs, the roof eating the money), says "show you round", and ends the notice board with "Try to get them ready so they all make it back home." The narrator's how-to lines are shorter: badly hurt people "must rest", and the board says only that you pick a job and the people for it. The two free-Arcanist results are shorter as well.
- **Summoned to the Exchequer.** Fenn sees you "in a cold and bare office". He says "I'm sorry to ask" before asking you to see the silver to Port Anselm, without the aside about his unpaid guard. On the route he says "If someone wanted to rob it, they'd try the ford", and that the road can't be seen "from either bank". When you pass on what Vorn let slip, he opens with "That explains a few things." If you decline, the commission "will have gone" to Hobb & Daughters.
- **The Crown's Last Silver.** The description drops "Someone does not want it to arrive" and reads "If delivery fails, the Crown defaults." The last phase now reads "Hand the silver to the bank's factor, and watch who else is on the quay."
- **Owner's answers to the questions on this pull request:** Jory's new notice-board line stays. The owner: "It's not really actionable advice; he's just expressing the seriousness of the risks." The story bible now lets Jory say how serious the risks are, but he still never coaches. Jory's Codex entry no longer mentions the leak in the roof. With the Lower Town backers, the porters' street talk now says "who paid for your charter", which matches who paid for what.
- **Checked:** `npm run check`, re-run by main on the merged result with a build, (87 tests; story checker: 0 violations, 0 unreached, no unused facts; style flags unchanged at 40). Re-exported the story document and compared it with the owner's copy: every owner edit is now in the code. The only exception is a curly apostrophe in "they'd", which is straight to match the rest of the code. The owner then accepted all seven of the writing reviewer's wording notes: "get them ready", "goes on", "a large number, underlined twice", "round" throughout, "from either bank", Fenn's apology, and a hint of cunning at the quay. Fenn's line and the Harbor phase are Claude's wording, written to the owner's brief and checked by the writing reviewer. Story and writing reviewers were told that the owner's wording stands. The story bible notes that the scene no longer spells out what the loan bought, though the canon is unchanged. Text only, so the sim and fingerprint weren't run.
- **Not checked:** a playthrough on a phone.
- **Live** (deployed on the owner's word, 2026-11-28).

## v0.16.0 (2026-11-28): The odds are back
The owner: "I'd like you to bring back the success odds based on party composition in the contracts/expeditions." They asked for the death risk to show as well.
- **Odds that follow the plan.** The prep sheet's footer shows "Job done NN%" and "Chance of a death NN%" above Set out. Both change as you change the squad, the positions, the pack or the standing orders. They come from walking the trip a few hundred times on paper with the real rules and only the dangers you know about. A "?" danger is tried each way it could turn out, so some odds show as a range. Shown odds stay between 3% and 97%, because a scene at the door can still change things.
- **Why?** opens "The odds": the odds for each thing a "?" could be, how the walks ended (Triumph through Disaster), how often the squad turned back or was lost, and who was most likely to die.
- **On the board.** Each posting shows the odds for the squad the plan would start with ("Suggested squad NN%"), or says there aren't enough people free.
- **How to play** and the tutorial note on planning now describe expeditions and the odds instead of the old phases.
- **Checked:** main re-ran `npm run check` (87 tests, story checker clean) and the build, merged with the latest main. The fingerprint matches v0.15.2, so the rules are unchanged; careful first-year survival 67%. The balance reviewer compared the estimate with 1744 real trips: job 90% estimated against 91% real, death 7% against 6%, with every band within a few points. Engine (no hidden dangers leak), UI (360/390 px, both themes), writing and balance reviewers.
- **Not checked:** a real phone. On desktop an estimate takes about 50 ms, spread over frames.
- **Live** (deployed on the owner's word, 2026-11-28).

## v0.15.2 (2026-11-26): A ledger you can trust
The Hall's money forecast now matches what the week will actually do, and the Date targets read from it. This is UI/UX Part 2, batch 2.
- **The forecast follows the Weighhouse.** When the coin will be short on the day, the forecast does what the Weighhouse does. It sells goods first, then waits if a squad is still away (up to three weeks). Otherwise the payment is missed and no coin leaves; before, it always subtracted the payment. The Loan column shows "waits" or "missed", with a short note under the table.
- **No phantom supply bill.** The forecast no longer charges crowns for supplies the game never buys. Instead, a warning says when supplies run out and people at home will go hungry.
- **Squad pay** still counts in the week a trip is planned to end, as if the job succeeds, so the forecast doesn't give away how the trip went. A squad that's overdue counts as still away.
- **Date targets use one forecast.** "Pay the Weighhouse" and "Have N crowns" both forecast from the same projection. When short, they say by how much, e.g. "about 30 short by then, if no new pay comes in". That explains the red figure a new guild sees in week 1.
- **Backers paid for the charter.** Each backer's line in the opening scene now says so, which no longer clashes with the Weighhouse loan. With the college backers, the start choice is "Hire a second Arcanist".
- **Checked:** main re-ran `npm run check` (81 tests, story checker clean) on the PR head. The fingerprint matches v0.15.1, so the rules are unchanged. Sim: careful first-year survival 68%. The engine reviewer's projection matched the real week's loan outcome in 120 of 120 cases. Story and UI reviewers (360/390 px, both themes).
- **Not checked:** a real iPhone.
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.15.1 (2026-11-26): Easier to tap, safer to choose
The first batch of UI/UX Part 2, plus two choices the owner made: confirmation on story choices that cost something (A), and keeping ✕/Back while adding swipe-down to close (A).
- **Scene choices that cost anything ask first.** A choice that spends crowns, supplies, Intel, Influence, Renown or goods now asks you to confirm. On a check, a cost that only applies if you fail also counts.
- **Swipe a panel down to close it.** It closes one level, like ✕ or Back. It only starts from the header, or from the body when it's scrolled to the top. It never starts on the footer, so End Week's press-and-hold is safe. Confirmations and scenes can't be swiped away.
- **Bigger touch areas.** Small buttons, the date pill, icon buttons and segmented controls are now about 44px to the finger. Rows of small buttons that wrap are spaced so a tap lands on the one you meant.
- **Roster.** A long status like "Away · due back in 2 wk" drops below the name instead of squeezing it onto two lines.
- **Date crowns target.** "Have N crowns ... after the bills" now uses the same forecast as the ledger, so it can't show a tick while the ledger says you'll fall short. It reads "about N by then".
- **Prologue dots** are readable in light mode.
- **Checked:** main re-ran `npm run check` (79 tests, story checker clean) and the build on the PR head. The fingerprint matches v0.15.0, so the rules are unchanged. UI reviewer (360/390 px, both themes, touch tests of the swipe), engine reviewer and writing reviewer.
- **Not checked:** a real iPhone. Rubber-band and momentum scrolling can't be emulated, so swipe-down needs trying by hand.
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.15.0 (2026-11-26): The opening
The owner: "We should begin a new guild with more of a story and setting intro. It's confusing to begin the way we do now." They chose a prologue plus a guided first scene, shown on the first new guild only, with a button to read it again.
- **A prologue.** Four short pages before your first start screen: the Debt, Varrow, the guilds and your guild. Skip is top right, and Back and Next stay at the bottom. Read it again from the title screen ("Read the prologue") or the start screen.
- **A walk round the hall.** "A Charter and a Debt" is now a tour with Jory Abbot: your people and their wages, the strongbox and the loan, the empty notice board, then the last of the coin with the same three starting choices. Each step can be cut short and names the tab that holds what you just saw.
- **Story bible:** a canon line on chartered guilds and a paragraph on the opening.
- **Checked:** `npm run check` (78 tests, story checker clean, every tour step reached); story, writing and UI reviewers (360/390 px, both themes). Main re-ran check and the sim on the combined v0.14.4 + v0.15.0 build: careful first-year survival 67%.
- **Not checked:** iOS Safari on a real device.
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.14.4 (2026-11-26): Five playtest fixes
Fixes from the owner's iPhone playtest of v0.14.3. Shipped together with v0.15.0.
- **Scene endings stay on screen.** "I just chose 'humiliate her in front of her daughters' and the story UI vanished... I didn't even get to read the final exchange." A scene's last exchange now stays on screen with a Continue button, for every kind of scene.
- **Resting members say why.** "I couldn't select them to assign anything for the week... we need to display that and make it clear." Below 40 health, or in bed with the Sink fever, a member can't take orders or go out. The Roster card shows "Resting, 2 weeks", and a tap explains why and when they'll be fit.
- **The At Home list keeps still.** "It's a jarring change." Each row is now always two lines, with 44px position buttons.
- **"Home lately" is now "Contracts recently completed"** on the Field tab.
- **Early loan payments count.** "I had just paid 100 early and then the collection week came and I got docked." Early repayments are credited to the next collection; any leftover counts toward the one after. The Hall, the repay confirmation, End Week and the Date card show what's still due.
- **Lineup wording.** "Rank" is now "position" (the owner's call); standing orders say "Front line" and "Back line".
- **New Guild** asks for confirmation in the game's own panel instead of the phone's system dialog.
- **Saves:** version 16; older saves start with no early-payment credit.
- **Checked:** `npm run check` (78 tests); sim careful 67–68%; the fingerprint matches main for a player who never prepays; balance reviewer found no prepayment exploit (keep credit uncapped); engine, writing and UI reviewers; before/after phone screenshots.
- **Not checked:** iOS Safari on a real device.
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.14.3 (2026-11-26): Old Gullet, and the house style
The owner answered four questions from the story pass.
- **Old Gullet.** The great pike of Harrowmere is called Old Gullet now, for its appetite; the owner didn't want "the Bailiff". The hunt still comes from the Mudlarks.
- **Anvil Row is the armorers' street.** Bog oak goes to an armorer for a presentation shield, not to a cabinet-maker.
- **American spelling** in every line the player reads: colors, gray, harbor and the rest (the owner's call). Saves are untouched. "Draught" and the place name "Coldharbour" are kept for now.
- **The salt-cutters** were changed by the pans and are proud of it, rather than driven feral by the fever, which in this world ends in a gift.
- **The story document** (the owner's Claude Doc) covers all of v0.14, and the story bible agrees with the game again.
- **Checked:** `npm run check` (72 tests, story checker clean), re-run by main; story and writing reviewers; the fingerprint with strings blanked is unchanged, so only text moved; the doc compared word for word with the snapshot.
- **Not checked:** a browser pass (no UI changed).
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.14.2 (2026-11-26): Legends a little rarer
Legends need 115 fame (was 105), with the same level and missions. The owner's call after v0.14.1: "Let's change the legends threshold to 115."
- **Checked:** 1000 games. Legends per game by week 96 went from 1.44 to 1.04, none before week 63. Survival and feud rates unchanged (careful 69.5%). `npm run check` passed (72 tests), also re-run by main.
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.14.1 (2026-11-26): Feuds that settle, and more Legends
Rival feuds now rise and fall with what the guild does, and Legends come a little more often. The balance brief asked for about a third of passive games to reach a feud in year one, with open war rare unless the player escalates; the owner set the Legend target at one or two per game by the end of year two.
- **Feuds fade.** Every week a feud cools in proportion to its size. Left alone, a rivalry settles short of a feud. A rival's own moves against you add less (+1, was +3), so a feud no longer feeds itself into war.
- **Contested jobs matter.** Beating a rival to a job they wanted raises the feud by 9 (was 3). The prep sheet warns you first, and the report says so.
- **Stages hold.** A feud or war, once reached, lasts until the feud is clearly below its line. A truce or payment ends it at once. Each rival card on the Realm screen shows whether its feud is rising or cooling, and a feud that cools on its own is announced.
- **Story.** Humiliating Marta makes it a feud if it lands. The new Master Assayer starts at feud 40. Street talk no longer names the dead. A war started by killing a rival's leader now ends after about 23 weeks of open war, then a long feud.
- **Legends** need 105 fame (was 120).
- **Saves:** version 15; older saves are upgraded.
- **Checked:** 1000 games each. Passive feuds in year one went from 3% to 31%; open war by week 96 from 61% to 9%. A bot that provokes rivals still reaches war in every game that lasts. Legends per game went from 0.77 to 1.44, none before week 58. Careful first-year survival 69.5% (was 71.1%); main's own 100-game check 67%. `npm run check` (72 tests) passed; balance, systems, engine, writing, story and UI reviewers ran.
- **Not checked:** iOS Safari.
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.14.0 (2026-11-26): Every site at full depth
Each of the six thin sites now goes as deep as Old Pellam, with the names the owner approved. Shipped together with the owner's playtest fixes (v0.13.3 and v0.13.4 were never released on their own).
- **Six full sites.** Varrow, Kell Mines, the Saltfens, Drover's Road, Harrowmere and Port Anselm each have three zones and a boss: Lew Rudd, Gaffer Moyle, the Dean, Sergeant Crewe, the Bailiff and Mags Tull. There are 16 new postings and about 300 new log lines. Each boss is beaten once; after that a long return job ends in the boss's old room with a lesser fight.
- **The Ninth's colours.** Bring them home from Skell Gap and Mayne comes to the hall: give them back, sell them to him, or hang them in the hall.
- **Fixes.** A squad beaten with nobody dead no longer gets the "short of people" line. The tutorial note on hidden dangers no longer mentions odds.
- **Playtest fixes (owner's reports).**
  - "Pressing the X from a details view closes the entire weekly results view": a panel opened from another panel now has only Back, and the ✕ is on the bottom panel only.
  - "There's no ? to tap for intel anymore": the dashed "?" tags are back on posting cards and the prep sheet, with a confirmation before spending Intel.
  - "Lower the very top HUD info": the top bar, panel tops, toasts and story scenes now clear the iPhone status bar.
  - A garbled sentence in The Crown's Wagons is fixed.
- **Saves:** version 14 (bosses beaten per site); trips already out replay as before.
- **Checked:** `npm run check` (68 tests, story checker clean); sim careful 74%, cautious 70%, bold 58% on main's check; engine, story, writing, balance, systems and UI reviewers; phone screenshots at 360/390 px and a simulated iPhone 15 inset.
- **Not checked:** iOS Safari on a real device.
- **Live** (deployed on the owner's word, 2026-11-26).

## v0.13.2 (2026-11-25): Loose ends from Act I
The owner chose which of the proposed payoffs to build: Half a Year lines for every Act I outcome, two door scenes and a colder Isbet. Site lines that read story facts are on the backlog.
- **Half a Year remembers more.** Abandoning the Crown's silver, taking a seat at the Exchequer's table, failing to prove Hesketh's short weights, telling Marta about Isbet, and the fate of the Siege of Carrow and the Aske silver all get a line.
- **New at the door.** If the guild abandoned the silver, a squad bound for Port Anselm can bring home the Exchequer clerk who has been living in an empty Crown wagon at Wenmouth ford (Exchequer +3, Fenn +10, fatigue +8). With a seat at the Exchequer's table, Fenn can send a writ for the Crown's post-houses (fatigue −15, Lower Town −2). Each happens at most once.
- **Isbet remembers.** If you told Marta about her offer, Isbet's crew leaves for the same job without a word to yours.
- **The almshouse fever is the Sink fever** (the owner's call). Sister Brune now says so, and the story bible agrees. The abandoned silver's expiry text now matches the door scene.
- **Checked:** `npm run check` (61 tests, story checker 0 violations, 0 unreached, no unused facts); `npm run sim` against main, identical (careful 72%, cautious 65%, bold 52%, poor prep 1%); story and writing reviewers. The Crown's wagons are rare (about 4% of games abandon the silver) and are covered by a test.
- **Not checked:** a browser pass (no UI changed).
- **Live** (republished on the owner's word, 2026-11-25).

## v0.13.1 (2026-11-25): Expedition writing, joined to the story
Expedition text now agrees with the rest of the story, and the owner's story document covers it.
- **Fevers fit their place.** Fever and Sink-change lines on Varrow, Kell Mines and the overland roads no longer mention the Sink or the fen. Each site has its own version, and the Lower Town's version blames the wells, so a fever never passes from person to person.
- **No false recall.** The message after a squad's last orders no longer suggests it can still be called back.
- **Writing pass:** six log lines that opened with fragments are now sentences.
- **Story bible and story document:** `docs/STORY.md` covers expeditions in full (sites, zones, monsters and people, Exposure and the Sink fever, how the dives tie to factions, cast and acts). `npm run story-export` has an Expeditions part, and the owner's Claude Doc has a new Expeditions tab, with the other tabs brought up to v0.13.0. The doc had no comments or edits to keep.
- **Checked:** `npm run check` (59 tests, story checker at 0 violations and 0 unreached nodes). The fingerprint is the same as v0.13.0, so game outcomes are unchanged. Story and writing reviewers.
- **Not checked:** the balance bot (no numbers changed); iOS Safari.
- **Live** (republished on the owner's word, 2026-11-25).

## v0.13.0 (2026-11-25): Expeditions
Contracts are walked as expeditions. The owner asked to "make our game feel a lot more like Darkest Dungeon. More about actual dungeon dives. Monsters. Outfitting a squad and managing THEM as a resource", wanted the whole trip "auto played" and read "live" line by line, and approved the plan for bringing the trial into the full game with every classic system kept.
- **Postings.** Each contract names a site, a route length and a goal. Old Pellam, the buried town under the Lower Town, has its own work: rats, a survey, Pellam plate, eel oil, Assay seals, reagent salts, an account of the Sink and the Kiln Engine. Varrow, Kell Mines, the Saltfens, Drover's Road, Harrowmere and Port Anselm have one zone each for now.
- **Preparation is the game.** Pick two to four members in ranks, fill a 12-slot pack and set five standing orders. Once the squad leaves, nobody can send it orders.
- **The Field tab** shows the squads in the yard and away. **Watch together** plays every squad's week as one numbered feed, and **Down below** in the week report says who came home and what they carried.
- **Several squads at once:** two, or three with a Muster room. Each trip is revealed one week at a time at End Week.
- **The roster is the resource.** Members carry Fatigue, Exposure, scars and habits home. Going down tired raises the risk of death, and the prep sheet says so. Deaths are permanent: the family is paid eight weeks of wages, and recruits cost more for a while. Envoys and Infiltrators have their own uses down there.
- **Door scenes** are now news brought to the yard on Tallow Street as the squad gets ready, and the choice is the squad's last order (the owner's call).
- **Kept:** the Council, factions, Dates, the Debt, rivals and wars, the story, Legends, the market, materials and the Workshop. The Weighhouse waits up to three weeks for a squad that's away. Rivals can wait on the road home.
- **Saves:** version 13. Older saves carry over, and a squad already out comes home when it was due.
- **Checked:**
  - `npm run check`: 59 tests, story checker at 0 violations and 0 unreached nodes.
  - Balance bot, first-year survival. The engine session's 300 games: careful 71%, cautious 62%, bold 60%, poor prep 1%. Main's own 100 games: careful 72%, cautious 65%, bold 52%, poor prep 1%. Recklessness no longer pays better than care.
  - Engine, story, writing, systems, balance and UI reviewers; phone screenshots at 360 and 390 px; a private playable preview for the owner.
- **Not checked:** iOS Safari.
- **Live** (republished on the owner's word, 2026-11-25).

## Story document (docs only, 2026-11-25)
No change to the game. The owner asked for "an organized document with all of the writing in the game, preferably with ways for me to view and follow potential story threads and connections", which they can edit and comment on.
- **`npm run story-export`** (`scripts/story-export.ts`) reads the scene, content, rules and interface source and writes `docs/story/all-writing.md`: every scene by story thread in act order, with what triggers it, what each choice sets, and which later scenes read those facts; then contracts, the Codex, street talk, Dates, tutorial objectives, starts, Legends, names, report lines and interface text. Templated text keeps its placeholders, and text that changes with the story shows every version.
- **The owner's copy** is a Claude Doc with comments and inline editing. `docs/story/README.md` says how a later session reads the comments and edits and turns them into code, and why re-running the export never wipes them (`docs/story/doc-snapshot/` is the baseline).
- **Found:** seven story outcomes that nothing reacts to yet, such as `tapestry_sold` and `isbet_betrayed`. No broken or unreachable conversation nodes.
- **Checked:** `npm run check`. The game's behavior is untouched: no file under `src/` changed.
- **No version of its own:** docs and a script only, merged alongside v0.13.0. The export doesn't cover expedition text yet; that is the next story workstream.

## v0.12.2 (2026-11-24): The look, decided
The owner asked to "take a good look at typography and the major colors such as the dark mode background color ... I want to make sure it's intentionally decided at this point." Every color and type choice is now written down with its reason in `docs/DESIGN-TOKENS.md`, and a test guards it.
- **Light theme.** Small grey notes, the Story gold and the good green are a shade darker, so all text reads at 4.5:1 or better. The look barely changes.
- **Dark theme.** Primary buttons (End Week, Dispatch, Hire) are a deeper red with light text: 5.7:1, up from 4.1. Red text and outlines, such as the active tab, are a touch brighter, so they read on cards.
- **Fonts.**
  - Italics use the body face's real italic instead of a slanted fake. That covers contract descriptions, street talk and empty states.
  - Bold is named as what it already rendered as: 600 for the body face, 700 for headings.
- **No change:** the dark background (#17130f, a warm near-black like an unlit hall), the surfaces, the faces and the size scale. They're now recorded as decisions.
- **Checked:**
  - `npm run check`.
  - A new theme test checks that every text color is 4.5:1 or better in both themes and that the two copies of the dark theme match.
  - Screenshots in both themes.
- **Not checked:** iOS Safari.
- **Live** (republished on the owner's word, 2026-11-24).

## v0.12.1 (2026-11-24): Colors in the Armory, and a new Heat icon
Materials and prices carry their colors in the Armory, and Heat has a new icon. The owner said: "I was thinking the icon colors would be present in the Armory views too. And can we change the Heat icon? The thermometer seems too silly."
- **Materials.** Iron, Leather, Timber and Reagents each have their own icon and color:
  - Iron: a slate ingot;
  - Leather: a tan hide;
  - Timber: a wooden log;
  - Reagents: a rose mortar.

  They show wherever materials appear: the Materials tab, recipe costs and building costs. The new drawings mean the colors never land on the Rough terrain tag, the Forge or consumables, which used to share those icons.
- **Prices.** Prices in the Armory and the Workshop show a small gold coin instead of the ◉ text. On red buy buttons, the coin sits on a pale disc so it stays readable. Cost chips put the coin after the number, as prices do.
- **Materials tab.** Its rows no longer squeeze: the buy and sell buttons sit on their own line.
- **Heat.** Heat is now a gauge creeping toward the red. The owner picked it from a third round of drawings, after the lantern and a rising chart didn't work.
- **Checked:**
  - `npm run check`.
  - Browser screenshots of the Shop, Materials and Workshop tabs, in dark and light.
  - The UI reviewer at 390 and 360 px: the new colors are 4.9–9.1:1 against the background, and nothing else picked up a material color.
- **Not checked:** iOS Safari.
- **Live** (republished on the owner's word, 2026-11-24).

## v0.12.0 (2026-11-24): Dates, and a careful end of week
A checkpoint you can reach in one sitting, a harder-to-fumble End Week, shortcuts to whatever you're short of, and colored resource icons. The owner asked for "a more tangible goal the player can strive for in shorter terms than the entire 4-year campaign ... something that the player can reasonably reach in a single play session", for missing-resource alerts to "bring us to a place where we can acquire the resource", for "a confirmation loop when ending a week", and for color on the resource icons.
- **Dates.** One dated checkpoint is always 3–6 weeks ahead, and the next is already in view.
  - **Where you see it:**
    - a pill under the week in the top bar;
    - a card at the top of the Hall;
    - a progress line under any resource it asks about;
    - the end-week summary and the week report;
    - a full Dates sheet with stakes and past results.
  - **How it resolves:** meet every target and it pays; miss one and it costs, and the dispatch says which target failed. The story can call one off.
  - **What's in it:** twelve Dates, from the Weighhouse's first collection to Marta Hobb's wager.
  - **Supporting changes:**
    - a Guildmaster's Note introduces them;
    - Council stances now lock in the week of the vote;
    - saves move to version 12.
- **Ending the week.** End Week opens a summary of what's locked in: warnings, squads leaving and returning, orders, bills, and the next Date. You confirm by pressing and holding, so a stray or double tap can't end the week.
- **Shortfalls lead somewhere.** When an action is blocked for lack of crowns, supplies, Intel, Influence or a material, the notice offers one tap to where you can get it, such as "Buy Iron" on the Materials tab. Short cost chips on buildings and crafts are links too.
- **Resource icons have color:** gold crowns, green supplies, blue Intel, violet Influence, teal Renown and orange Heat. The numbers keep their warning colors.
- **Also:**
  - the notice now shows inside the open sheet, just above its footer, instead of over the title;
  - the "Rewards (N)" pill no longer cuts off;
  - in the light theme, bad states are crimson, so they stand apart from the warning orange.
- **Checked:**
  - `npm run check`: 42 tests, the story checker clean, and no style flags in the new text.
  - The engine, story, writing, UI, balance and systems reviewers all ran, and their fixes are in.
  - Careful-bot first-year survival is 72% over 400 games, against 69% on main. That's within noise, and inside the 65–75% target.
  - Browser checks at 390 and 360 px in both themes, including touch, mouse and keyboard on the hold button.
- **Not checked:** iOS Safari and VoiceOver.
- **Live** (republished on the owner's word, 2026-11-24).

## v0.11.0 (2026-11-24): The UI audit, built
Fewer taps for the things you do every week, and colors, icons and type that mean one thing each. The owner asked for a UI/UX audit (`docs/audits/ui-ux.md`) and then to build every recommendation in it: "Go with all of your recommendations and proposals".
- **Fewer taps:**
  - The planner has a Best squad button, which takes a three-person contract from 6 taps to 4. When supplies are short, the planner offers to buy them and keeps the squad picked.
  - Weekly orders can be set from a chip on each Roster row, and the member sheet shows orders first.
  - The Realm has sub-tabs: Council, Powers, Rivals and The Debt.
  - Hall alerts, and "N to check" on the End Week bar, take you where they point.
  - Squads in the field are one-line rows on Contracts, so the Board stays on the first screen.
- **Clearer at a glance:**
  - Gold now means Story only, warnings are orange, and titles are ink instead of red.
  - Every icon has one meaning, and "Guard the hall" has its own.
  - Nine type sizes replace 30, and numbers in the heading font read correctly.
  - Crowns, weeks, minus signs and dates are written one way everywhere.
  - Resources are labelled in the first season, and Roster and Hall have badges.
- **Rules kept:** every purchase asks for confirmation, blocked buttons say why, small controls have bigger tap areas, and the notice no longer covers sheet content.
- **Renamed:** the Hall's "Debt" section is now The Loan.
- **Fixes:** the hire confirmation now uses the real upkeep, and "(s)" plurals are gone from game messages.
- Checked:
  - `npm run check` and the build pass.
  - The UI, writing and engine reviewers ran, and their fixes are in.
  - Browser checks at 390 and 360 px in both themes, on early, mid and late saves, with no console errors.
- Not checked:
  - iOS Safari.
  - The balance sim, because no numbers changed.
- Still open: while a sheet is open, the notice covers its title for about 3 seconds. In the light theme, the warning orange is still fairly close to the bad red.
- **Live** (republished on the owner's word, 2026-11-24).

## v0.10.2 (2026-11-24): A little more pay
Every contract pays about 10% more, which makes the first year a little more forgiving. The owner asked to ease difficulty back toward where it was before the new cast and rivals: "Yes, please ease it back toward 70%."
- Contract pay goes from ×1.5 to ×1.65 (`REWARD_SCALE` in `core/tuning.ts`). Nothing else changes. The target range in the guide and the balance reviewer moves from 55–65% to 65–75%.
- Checked:
  - Balance bot over 400 games: careful bot's first-year survival went from 58% to 69%, and the middle bot's from 54% to 64%. Average deaths stay low (0.06 a year for the careful bot).
  - A sweep over 300 games put ×1.6 at 67% and ×1.7 at 75%.
  - Tests, the story checker and the build pass.
- Not checked: a real player's feel for it. Bankruptcy is still the main way to lose.
- **Live** (republished on the owner's word, 2026-11-24). This deploy also brought v0.8.2 to v0.10.1 to the live site.

## v0.10.1 (2026-11-24): Clean house
No change to how the game plays. The owner asked for "a thorough code clean up pass and reorganize anything necessary to make it easier to continue development".
- The engine is in area folders (core, people, missions, economy, politics, rivals, story, data), and the screens are in kit, screens, sheets and panels. The two catch-all files (`world.ts` and `turn.ts`) are split up, and the weekly turn is a list of named phases.
- Headline balance numbers live in `src/engine/core/tuning.ts`. One scene registry replaces three copies. Dead code removed.
- New tooling: `npm run check` (types, tests, story checker, style checker) and `npm run fingerprint` (proves a refactor changed nothing). GitHub runs the checks on every pull request.
- A project guide (`CLAUDE.md`), an architecture map, this changelog, a backlog, the version on the title screen, and reviewer agents for each area of the game.
- Two small visible fixes found by the UI reviewer: confirming a rival operation now says what you have as well as what it costs, and the version line on the title screen wraps neatly on narrow phones.
- Checked:
  - The behaviour fingerprint over 40 seeded 60-week games is identical before and after.
  - Tests, the story checker and the build pass.
  - The engine reviewer and the UI reviewer both reviewed the change. The UI reviewer compared every screen with the previous version at 390 and 360 wide: they match pixel for pixel apart from the title line, with no console errors.
- Not live.

## v0.10.0 (2026-11-24): Starts, Legends and wars
- **Varied starts.** Each campaign rolls a backer (old soldiers, a Weighhouse merchant, a Lower Town co-op or disgraced Arcanists) and four circumstances (the Debt, the market, politics and the rivals' mood), with a re-roll and a seed on the new-guild screen. Scenes react to the start.
- **Legends.** Members earn fame from deeds; Known, Renowned and Legendary tiers; the street names a Legend and they gain a signature ability. About one per campaign, in year two.
- **Guild wars.** Feuds with each rival (competition, feud, open war). Your operations: spies, smears, hiring away their people, hitting their jobs, raids and assassinations of their leaders. Their moves: spies, ambushes, theft, bribes, arson and murder. Defenses: guarding the hall, the Spymaster's Den, scouts, loyalty, searching for spies, truces and pacts.
- The owner asked for these ("legendary heroes", "inter-guild wars", "randomness to the start of each new campaign"), with no limits on who can be killed and fully random starts.
- Checked: tests, story checker, balance bot (first-year survival 59–63%). Not live.

## v0.9.0 (2026-11-24): A deeper cast, in a new voice
- Every faction and rival has a face: Alderman Coster, Sister Brune, Wenna Pask, Lady Aske, Captain Mayne, Master Assayer Plaice and Jory Abbot, the hall's clerk. Act I grows from 7 to 17 scenes, plus follow-ups that react to earlier choices.
- Saint Oda's, the Fourteen and the Mudlarks become active factions once met; the Ninth and the Assay Office join Hobb & Daughters as rivals.
- All game text rewritten in complete sentences with dry wit (the owner: "I do enjoy Darkest Dungeon, but I do not want you to resort to overusing sentence fragments").
- Checked: tests, story checker, style checker. Not live.

## v0.8.2 (2026-11-23)
Collectable note rewards, sticky odds in the planner, full-height panels with Back, and a writing-style pass. Not live.

## v0.8.1 (2026-11-23)
Clearer tap targets, bulk supply discounts, renamed Armory tabs. Was the live version until v0.10.2.

## v0.8.0 (2026-11-23)
The Journal (notes, Codex, Chronicle), lore through play and street talk, a compact roster and a sortable strength grid.

## v0.7.0 (2026-11-23)
Guildmaster's Notes: guided objectives that introduce every system.

## v0.6.0 (2026-11-23)
The Council of Varrow: seasonal decrees, lobbying and votes.

## v0.5.0 (2026-11-23)
Buildings and crafting; color reserved for meaning.

## v0.4.0 (2026-11-23)
Decisions in the field: road encounters and arrival reports.

## v0.3.0 (2026-11-23)
Story safeguards (typed facts, the story checker) and the icon set.

## v0.2.0 (2026-11-23)
Story conversations, expedition journals, dark mode by default.

## v0.1.0 (2026-11-23)
The first playable slice: the weekly loop, members, contracts, the squad planner, gear, missions, factions, the Debt clocks and Hobb & Daughters.
