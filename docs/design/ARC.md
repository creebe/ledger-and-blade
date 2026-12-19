# The arc: Acts II–IV, the endings and what comes after

> **Status: Draft design (arc-design workstream, 2026-12-15).** **Built so far:** act2-1, the Council engine (v0.21.0): M1, M2, M3, `fennTrust` and `fennLean` from M4, the new decrees and the fixed spring agenda. act2-2, the Crown's numbers (v0.21.1): scenes 31–37 (`docs/STORY.md` §5f). act2-3, the Council (v0.21.2): scenes 38, 40, 41, 42 and 44, the seat money, Ferrers and the braid (`docs/STORY.md` §5g; "Built in act2-3" below). act2-4, the Answer (v0.21.3): scenes 45–52, `hold_aske` and the answers' lasting effects (`docs/STORY.md` §5h; "Built in act2-4" below). act2-5, Act II's close (v0.22.0): scenes 53–56 and the Hobbs' succession (M11) (`docs/STORY.md` §5i; "Built in act2-5" below). **Act II is complete.** Where the build settled a detail this draft left open, the section says so under "Built in act2-1". Everything else is not in the game yet. Later sessions build from it one act at a time (`docs/plan/ROADMAP.md`, phases 2–5). When a piece is built, its scenes move into `docs/STORY.md` as **Canon** and this file is updated to say so.
>
> Read first: `CLAUDE.md`, `docs/STORY.md` (§3, §3b, §5, §5e, §6, §7), `docs/plan/DECISIONS.md`, `docs/CAST-PROPOSAL.md`.

## 0. Overview

### 0.1 The spine in one paragraph

The Crown can't make next year's payments. In **Act II** the Council chooses how it answers the bank: sell what the Crown still owns, tax every household, put less silver in the penny, or stop paying. The guild decides how hard it works the Council, and Act I decides how much help it gets. Whatever the answer, the bank stops negotiating. In **Act III** it closes the river at the chain and hires a foreign company to collect. The guild fights for the bank, for the city, or stays out, and the act turns on who holds the river chain. In **Act IV** the bank, overextended in other realms, sells Varrow's debt as seven notes. Whoever holds four of them sets the terms, and that decides the ending.

### 0.2 Calendar

A year is 48 weeks (four seasons of 12, `core/calendar.ts`). The Council posts its agenda in week 7 of each season and votes at the end of week 12. The Crown's payment day is the last week of each season.

| Span | Weeks | What happens |
|---|---|---|
| Act I | 1–26 | Canon (`docs/STORY.md` §5, §5e). Ends with *Half a Year*. |
| Act II, part A: the Crown's numbers | 27–48 | The problem is put to the guild; the backers' second beats; Marta's question. |
| Act II, part B: the Council | 49–72 | The Fourteen split, the lender's votes, the strike, Fenn's question. **Braid: the vote on the Crown's Answer, end of week 72.** |
| Act II, part C: the Answer | 73–96 | Two scenes for whichever answer passed; the Hobbs' succession; Mayne is offered the bank's money. |
| Act III | 97–144 | The chain closes; the company; the channel; the fever. **Braid: the river chain, weeks 128–132.** |
| Act IV | 145–192 | The notes are sold, every four weeks from week 152. **Braid: the Settlement, weeks 184–190.** |
| After | 193 on | The reshaped world, storylines, Ambitions, retirement. |

The weeks from 27 to 48 have no scripted story today. Act II starts there, so the year-1 lull ends and the Crown's problem has half a year to sink in before the vote.

### 0.3 Conventions used in this document

- **Scene numbers** continue the story bible's table (Act I and the backers are 1–30). Act II is 31–56, Act III 57–69, Act IV 70–85.
- Every scene is a **main beat** (`story: true`) unless marked *minor* (`minor: true`, the backers' rule from §5e: it only takes a week no main beat wants).
- **Window** is `[from, to]` in weeks; the beat is forced on the last week. **After** lists beats that must have fired (`after`). **Condition** is `condition(s)`. **NPCs** go in `npcs` (the beat does not fire if one is dead or gone).
- **Choices** are given as: label (draft) → mechanical effect → facts set. Labels and quoted lines are drafts in the §7 plain style; the building session refines them and the plain-words reviewer checks them. Every choice's detail line must show its costs (§7, "Show the cost before the choice").
- **Facts** in `code` are new unless they appear in `data/facts.ts` today. Appendix A lists every new fact with its meaning and exclusive sets.
- **Trust** and **strength** scores (Fenn's trust, the chain's sides) are computed from facts by small helpers, never stored, so they are testable and the path auditor can enumerate them.
- Player-facing terms follow DECISIONS.md: silver, the Crown, the Treasury, the lender, guild license, late payments, the Crown's payment day, the Kell mines. The four answers are shown as plain phrases (§1.1), never as "debasement" or "repudiation".

### 0.4 What Act I hands to Act II

Act II reads these Act I and backer outcomes. The right-hand column says where each one lands.

| Act I outcome | Facts | Where it matters |
|---|---|---|
| Fenn's trust | `fenn_stakes`, `fenn_ally`, `silver_delivered`, `silver_lost`, `silver_abandoned`, `silver_declined`, tapestry facts, `vets_pensions_paid` | Fenn's trust score (§1.3): whether the Treasury's three seats follow the guild's advice on the Crown's Answer. |
| What Vorn let slip | `vorn_slip`, `vorn_honest`, `ostranders_open` | *The Next Treaty* (32): sell her silence, or expose the bank's aim at the Council. The braid's "read Vorn's words" option. |
| Vorn's attitude | NPC attitude | *Vorn Warns the Guild* (59) in Act III; her end in Act IV. |
| Lower Town standing and Dagny | `dagny_friend`, `dagny_contact`, `ansel_freed`, `ansel_lost`, riot facts, standing | Whether Dagny asks the guild onto the strike (41); the porters in the braid; the porters at the chain. |
| The silver convoy | `silver_delivered` / `silver_lost` / `silver_declined` / `silver_abandoned` | Fenn's opening and his own lean on the Answer; how far behind the Crown is (late payments) when Act II starts. |
| Aske's plate | `aske_plate_saved` / `aske_plate_lost` / `aske_betrayed` | Whether the Fourteen can afford to buy the bank's two Council seats (38); who speaks for the Fourteen. |
| Coster | `coster_exposed`, `coster_ledger`, `coster_squeezed`, `coster_terms`, `weights_exposed` | Whether Coster can sell the lender's votes (40), and what the guild holds over him. |
| Isbet and Marta | `isbet_pact`, `isbet_betrayed`, `hobbs_share`, deaths | Marta's question (33); the Hobbs' succession (53); Isbet's side in Acts III–IV. |
| Saint Oda's | `met_oda`, `salts_delivered`, `salts_failed` | Brune at the braid; *A Council Seat for Saint Oda's* (47); the fever in Act III. |
| Pask | `met_mudlarks`, `pask_deal`, `pask_reported` | *The Next Treaty* lead (40); Pask's ships (55); the buried channel (60). |
| Mayne | `ninth_active`, `mayne_q_ford`, attitude (raised by returning the Ninth's colors) | *Mayne Is Offered the Bank's Money* (54). |
| Plaice | `assay_active`, `assay_licensed`, death | *Plaice Tests the New Penny* (49) or *The Bank Wants Bars* (66). |
| The Kiln Engine | `delve.bossesBeaten` includes the Kiln | The buried channel's route (60): with the Kiln still running, the channel can only be cleared by stopping it. |
| The backers | each thread's facts (§5e) | One Act II beat and one Act IV beat per backer (34–37, 80–83). |

---

## 1. Act II: "Default" (weeks 27–96)

### 1.1 The Crown's four options

The Crown owes four payments a year it can no longer make. Fenn lays out four answers in *The Crown Can't Pay* (31). The Council chooses one in the vote at the end of week 72. Each answer hurts a different group and shapes Act III differently. None of them is the right one.

| Id | Shown to the player as | Who pays | Effect when it passes (one time) | Effect while in force (through Act III) | What it does to Act III |
|---|---|---|---|---|---|
| `sell` | **Sell what the Crown still owns** | What the Crown still owns: the chain house, the Crown mills, the Treasury's buildings on Quay Street, one Treasury seat | Late payments −35, Leverage +15. One Treasury seat goes to Ostrander's (§4). | Ostrander's contracts pay 15% more. | The bank owns the chain house, so it closes the river cheaply and holds two notes back in Act IV. |
| `tax` | **Tax every household in Varrow** | The Lower Town | Late payments −25, Unrest +15. | The household tax: supplies cost 20% more; Unrest +0.4 a week. | The tax comes in short; the bank collects the rest. The Lower Town is close to rising when the chain closes. |
| `debase` | **Put less silver in the penny** | Everyone who holds pennies | Late payments −30, Coin Trust −25 (prices rise). | Coin Trust −0.2 a week more. | The bank refuses pennies and wants silver bars. The notes sell for less (×0.85). |
| `default` | **Stop paying the bank** | Whoever the bank collects from | Late payments set to 100 and frozen; the Crown's payment days stop. Coin Trust −10, Leverage +10. | Ostrander's −10 with every faction that sits on the Council. | The river closes in week 97–98, at once and hardest. The notes sell cheapest (×0.6). Free Realm is easiest to reach from here, and Ruin is likeliest. |

The display words follow DECISIONS.md: plain phrases a player understands on first read. The existing decree *Less Silver in the Penny* already uses the debase wording.

**Built in act2-1.** The one-time effects and the lasting price, pay and drift effects above are in the game (`ANSWERS` in `data/decrees.ts`); the lasting ones run through week 144. Two details were settled while building:
- **Each answer also moves the clocks' resting levels for good** (balance-long's note: with `CLOCK_RELAX` at 0.06 a one-time change fades within a season). Sell: Leverage +10. Tax: Late payments −5, Unrest +5. Debase: Late payments −5, Coin Trust −12. Default: Leverage +10, Coin Trust −8 (Late payments is fixed at 100). Tuned with `npm run sim:arc` per forced answer against §8.3.
- **"Ostrander's −10 with every faction that sits on the Council"** (default) needs standing between factions, which the game doesn't model. It is left for act2-4, which builds the default answer's scenes.

### 1.2 How the player influences the answer

There are four levers. Each one is a real cost, and each one has a cheaper route that Act I can open.

1. **Fenn's ear.** If Fenn trusts the guild (§1.3), *Fenn Asks What You Would Do* (42) lets the guild set the Treasury's three seats for free. Without his trust, the guild can still move the Treasury by lobbying it three weeks running.
2. **The Council vote.** The Crown's Answer is posted in week 67 as a single agenda item with four options and voted at the end of week 72. The guild declares an option and lobbies seat-holders one a week, as now (§6, M2).
3. **The scenes that move a seat-holder.** The Fourteen buying the bank's seats (38), Coster selling the lender's votes (40), the strike (41), Vorn's silence or exposure (32), and the spring vote on *An Audit of the Bought Seats* (39).
4. **The braid** (44). One last move on the day, chosen from what the guild has built: Dagny's porters in the gallery, Brune or Aske speaking, Vorn's words read into the record, or 300 silver to the lender's aldermen.

**Where each seat-holder starts on the Answer, and what moves it**

| Seat-holder | Seats | First choice | Lobby steps to move | Locked against | Scenes and facts that move it |
|---|---|---|---|---|---|
| The Treasury | 3 | Fenn's advice if he trusts the guild, else Fenn's lean (§1.3) | 3 (2 after `fenn_heard`, 1 with `fenn_ally`) | — | `advice_*` sets it outright. |
| The lender | 2 | Sell | 1 | Debase ("they won't vote to thin their own coin") | `treaty_exposed` or `coster_ruined`: undecided. `coster_owned` or `orme_votes_bought`: follows the guild (except debase). `strike_broken`: leans tax (§1.4, 41). |
| Ostrander's | 2 | Sell | can't be lobbied | everything but sell | Abstains if *An Audit of the Bought Seats* passed (39) or the braid reads Vorn's words. No seats if the Fourteen bought them (38). |
| The Lower Town | 2 | Default | 1 | Tax ("they'd be voting to tax themselves") | `strike_joined`: follows the guild (except tax). `strike_broken`: locked on default and can't be lobbied. |
| The Fourteen | 0 or 2 | Default (Aske's side wants the treaty torn up) | 1 | — | Only seated after `seats_bought`. |

**Lobbying on the Answer.** Only Influence moves a seat-holder on the Answer: blackmail with Intel and bribes with silver are for ordinary decrees. Each step on the same holder costs more: 3 Influence for the first, 5 for the second, 7 for the third (less 1 at standing 30 or more, as `lobbyCost` does today). Lobbying closes at the end of week 71; week 72 belongs to the braid. So silver can't buy the answer, and the scenes that move a holder for free (Orme, Coster, the strike, the Fourteen's seats) are worth what they cost.

**Counting.** Each option's votes are the seats of the holders on it; undecided and abstaining seats count for nothing. The option with the most votes wins. A tie goes to the Treasury's option: the Crown has the casting vote.

**The Hobbs on the Answer.** While Hobb & Daughters are active (M2 adds the `active` check that `rivalLobbying` lacks today), they lobby for sell through week 71: one step a week on one holder that is neither locked nor fixed. A holder is fixed when a scene set it: the Treasury after `advice_*`, the lender after `coster_owned` or `orme_votes_bought`, the Lower Town after `strike_joined`. A Hobbs step takes one of the guild's steps away from that holder; a holder the Hobbs move to sell must be lobbied back from zero. Wren can't run the firm before week 76, so the Hobbs always lobby on the Answer.

**Built in act2-1** (`politics/answer.ts`):
- **The Hobbs' step** comes with the same weekly chance as their lobbying on decrees (0.25 + aggression × 0.35), at most once a week. A certain step every week would undo every Treasury route that needs three steps, which §7.1 row 1 counts as the cheapest. Their last move is at the end of week 70, a week before lobbying closes, so the guild can answer it in week 71.
- **Ties** go to the Treasury's answer when it is one of the tied answers; otherwise to the first tied answer in the order sell, tax, debase, default.
- **The lender's facts, when several are set:** following the guild (`coster_owned`, `orme_votes_bought`) comes first, then `coster_ruined` (undecided), then `coster_left` (locked on sell), then `treaty_exposed` (undecided), then `strike_broken` (leans tax).
- **Changing the declared answer** starts every holder's steps again from zero.
- **A holder that follows the guild** (the lender after `coster_owned`, the Lower Town after `strike_joined`) stays on its first answer when the guild declares one it is locked against. When the guild wins, a holder that followed it gains standing as one that started on its side.
- **After the path audit:** the lender needs two steps to vote to stop paying (it holds Crown paper too); the Hobbs can undo the guild's steps on the Treasury but never move it to sell themselves; the guild can't lobby the Treasury away from the advice it gave Fenn.
- **A save already past week 67 with no Answer** (from before v0.21.0) gets it at its next agenda, voted at the end of that season.

**Left alone, the Council sells.** Sell starts with 4 seats (lender 2 + Ostrander's 2). Fenn's lean puts the Treasury's 3 on sell, debase or tax; the Lower Town's 2 sit on default. A guild that takes none of the Act II levers gets *sell* whatever Fenn leans, so the default world drifts toward the Bought Crown. Some outcomes the player chose change the passive count even without lobbying: the Fourteen buying the bank's seats (default, unless Fenn leans sell), breaking the strike (Fenn's lean, §7.1 row 8), exposing the treaty or ruining Coster (Fenn's lean, row 5), and passing the audit (Fenn's lean, row 4). Every other answer takes work, and §7.1 shows the cheapest route to each. **As built**, the Hobbs can move the Lower Town, the lender and the Fourteen to sell, so in many games those passive results end in sell too (§7.1, "Built in act2-1").

### 1.3 Fenn's trust and Fenn's lean

`fennTrust(s)` adds up the following. At **3 or more**, Fenn takes the guild's advice in scene 42.

| Fact | Points |
|---|---|
| `fenn_stakes` (told him the bank's real aim) | +2 |
| `fenn_ally` (a seat at the Treasury's table) | +2 |
| `silver_delivered` | +1 |
| `count_done` (the Treasury's count, scene 31) | +1 |
| `tapestry_sold` or `tapestry_bought` | +1 |
| `vets_pensions_paid` | +1 |
| `penny_sold_fenn` (scene 37) | +1 |
| `silver_declined` | −1 |
| `silver_lost` without `silver_abandoned` | −1 |
| `silver_abandoned` | −2 |
| `tapestry_lost` | −1 |

A player who delivered the silver, helped with the count and handled the tapestry reaches 3 without ever learning what Vorn let slip. A player who abandoned the convoy starts at −2 and can reach at most 2 outside the old-soldiers and Arcanist starts, so Fenn won't take that guild's advice. That is a meant consequence of leaving the Crown's wagons at Wenmouth ford. It closes no answer: scene 42's Influence route still opens the advice choices, and three weeks of lobbying move the Treasury without Fenn's trust (§1.2). Trust saves effort; it never gates an answer.

`fennLean(s)`, the Treasury's choice when he doesn't take the guild's advice: **sell** after `silver_lost` ("we have no time"); otherwise **debase** while Coin Trust is 45 or more ("the coin can stand it"); otherwise **tax**. After `coop_fund_paid`, unless the strike was broken (`strike_broken`, scene 41), a tax lean moves to debase. **Built in act2-1:** after *Sale of the Crown Mills* has passed, the lean is sell whatever the Coin Trust (§1.4). The lean, like every holder's starting place, is read once, when the Answer is posted in week 67.

### 1.4 The Council as the battleground

The seasonal Council goes on as now: two decrees each season, lobbying, Hobbs lobbying for the bank. Act II changes it in four ways.

1. **The seat table becomes state.** Seats can move between holders (§4, M1). The Council panel shows only holders with seats.
2. **New decrees join the pool from week 49** (weights rise with the clocks, like the existing eight):

| Id | Title (draft) | Sponsor | Positions (T / L / O / LT, Fourteen if seated) | If it passes |
|---|---|---|---|---|
| `seat_audit` | An Audit of the Bought Seats | Lower Town | 0 / 0 / −1 / +1, +1 | Ostrander's seats abstain on any vote about the Crown's debt, including the Crown's Answer. Sets `seat_audit_passed`. |
| `combination_act` | The Act Against Strikes | the lender | +1 / +1 / +1 / −1, 0 | Strikes are unlawful for a season: joining the strike (41) costs Heat +8 more. Unrest +4 at once. |
| `crown_mills` | Sale of the Crown Mills | Ostrander's | 0 / +1 / +1 / −1, −1 | Leverage +6 at once; market prices −5% (the bank runs the mills well). Fenn's lean becomes sell. |
| `war_levy` (Act III only) | The Chain Levy | the Treasury | +1 / −1 / −1 / 0, +1 | Every licensed guild pays 15 silver a week toward taking the chain back; the Crown's side at the chain gains 1 strength (§2.4). |

   - **Built in act2-1, with positions for the Fourteen and Saint Oda's on all twelve decrees** (`data/decrees.ts`). *The Chain Levy* is defined but stays out of the pool until act3-2 opens it with the closed river. *The Act Against Strikes* also stays out until act2-3 builds the strike it acts on (*The Porters Stop Work*). *An Audit of the Bought Seats* is a standing ruling: once passed it lasts, and the Council panel lists it under "Standing rulings". *Sale of the Crown Mills* leaves the pool after the Answer.
   - **The Licensed Guilds Tax and the license dues.** From year two the Treasury already charges license dues (balance-long). The tax no longer adds a flat 10 silver a week from week 49: it raises the dues by 50% instead, and its text says so. In year one it is unchanged.
3. **The spring vote of year 2 (week 60) has a fixed agenda.** While Ostrander's holds seats, `seat_audit` is always one of the two decrees, so the player sees the fight over the bank's seats coming. If the Fourteen have already bought them, the agenda is drawn as normal.
4. **The summer vote of year 2 (week 72) is the Crown's Answer** and nothing else (§6, M2).
5. **Decrees that overlap an answer.** *Less Silver in the Penny*, *The Grain Levy* and *Toll Relief on the River* already exist. If one of them is in force when the Answer passes, it ends that week: the Answer replaces it. From week 73 *Less Silver in the Penny* and *The Grain Levy* leave the pool (the Answer settled those questions), and *Toll Relief* leaves it while the river is closed.

### 1.5 The Fourteen split

The bank holds two Council seats it took from a merchant alderman who owed it money (the Codex says so today). The bank will sell them for silver. The Fourteen divide over what to do with the families' last money:

- **Lady Aske's side** wants to buy the two seats, so the families have a vote on the Crown's Answer. They lean toward tearing up the treaty (default).
- **Lord Simon Ferrers' side** (new character, Appendix B) wants to spend the same money buying the bank's patience on their castles. They would rather the Crown sold or taxed anything except land.

Act I decides who comes to the guild and whether Aske can afford it. After `aske_plate_saved` the Aske silver, still under straw in a barn on Drover's Road, pays for the seats; the guild only has to carry it. Without it, the guild must put in 300 silver. After `aske_betrayed`, Aske won't ask the guild for anything; Ferrers comes instead, and the seats are never bought.

### 1.6 Scenes, Act II part A: the Crown's numbers (weeks 27–48)

#### 31 `fenn_numbers` The Crown Can't Pay
- **Window** 30–36 · **after** `act1_slice_end` · **NPCs** Fenn · **speaker** Fenn.
- **Purpose:** puts the act's question to the player and names the four answers and the week of the vote. Gives every player a way to earn Fenn's trust.
- **Text gist:** Fenn comes to the hall. Next year's four payments come to more than the Crown will take in. He lists the four answers in one plain sentence each and says the Council will choose in the summer vote of next year. The opening reads the silver: after `silver_delivered`, "The payment you carried bought us this year."; after `silver_lost`, "We have already missed one payment, so the bank will want an answer sooner."; after `silver_declined`, he mentions that the Hobbs' wagons arrived light.
- **Choices**
  1. *"We'll help the Treasury count what it has."* → story contract `treasury_count` (Varrow, threat 4, medium: an inventory of the Crown's bonded stores on the Quays at night). Success `count_done`: Treasury +6, Intel +2, Fenn +10. Failure or expiry `count_failed`: Treasury −3.
  2. *"Which answer do you lean toward?"* (question node, no cost) → Fenn names his lean (§1.3) and says why. Sets `fenn_q_lean`. Returns to choices 1 and 3.
  3. *"The guild will speak when the Council votes."* → Fenn +2. No facts.

#### 32 `vorn_treaty` The Next Treaty
- **Window** 32–42 · **after** `act1_slice_end` · **condition** `vorn_slip` or `ostranders_open` · **NPCs** Vorn.
- **Purpose:** pays off `vorn_slip` (CAST-PROPOSAL, Vorn scene 3). The guild either sells its silence or uses what it knows at the Council. Without the slip, Vorn asks for the guild's voice instead, and the guild can commit itself.
- **Vorn calls in the first call (main's request, 2026-12-15; for act2-2).** Act I's bank offer (`bank_paid_loan`) gave Ostrander's "first call on the guild's time" and nothing pays it off. Here it does: after `bank_paid_loan` the scene also has an opening line, *"The bank paid 200 silver of your loan for first call on your time. I'm calling it in."*, and the condition becomes `vorn_slip` or `ostranders_open` or `bank_paid_loan`. In version A the silence is the call-in, so choice 2 (expose) and choice 3 (refuse) also cost Ostrander's −10 and set `first_call_refused`. In version B the guild has already sold its time: choice 1 pays nothing (the 200 was the price), and choice 2 costs Ostrander's −10 and sets `first_call_refused`. A new fact, `first_call_refused`, is read by scene 51 (default: the retainer offer opens "You already turned down the bank once.") and scene 57 (the bank side's detail line). Reason: DECISIONS, "Story choices should matter later"; it reuses an existing beat instead of adding a scene.
- **Version A (`vorn_slip`).** "You know the bank wants to write the next treaty. I'll pay you to keep that from the Council." She offers silver for silence.
  1. *"Agreed. We'll keep it quiet."* → +200 silver, Vorn +15, Ostrander's +5. Sets `vorn_silence`, `vorn_first_look`.
  2. *"The Council should hear it."* → Ostrander's −15, Vorn −20, Lower Town +4. Sets `treaty_exposed`: the lender's seats start undecided on the Answer.
  3. *"Keep your silver. We'll decide later what to say."* → Vorn −5. Sets `vorn_refused`. (The braid can still read her words into the record.)
- **Version B (no `vorn_slip`).** She asks the guild to argue for the sale at the Council.
  1. *"We'll argue for the sale."* → +100 silver now, Ostrander's +10. Sets `vorn_carry`, `vorn_first_look`. The guild has promised: declaring any other option on the Answer sets `vorn_promise_broken` (Ostrander's −20, Vorn −30), and the declare button says so before the player confirms.
  2. *"The guild will decide for itself."* → Vorn −3. Sets `vorn_declined`.

#### 33 `marta_succession` Marta Asks a Question
- **Window** 36–46 · **after** `hobbs_arrive` · **condition** Hobb & Daughters active · **NPCs** Marta (Isbet is not in `npcs`; the scene branches on her status).
- **Purpose:** CAST-PROPOSAL Marta scene 3, *Succession*. Introduces Wren Hobb. The answer decides who runs the Hobbs in Acts III–IV and whether the firm keeps the bank's retainer.
- **Text gist:** Marta has been ill and will step down next year. She asks the guild, which has seen both daughters work, who should run the firm: Isbet, or Wren, her younger daughter, who does the firm's kindnesses. Reads `isbet_pact` ("I hear Isbet already does business with you."), `isbet_betrayed`, `hobbs_share` ("You own a quarter of our pay, so you have a say.").
- **Choices**
  1. *"Isbet."* → Isbet +15, Marta +5. Sets `heir_isbet`. The detail line says: "Isbet keeps the bank's retainer."
  2. *"Wren."* → Marta +10, Isbet −20, Wren +15. Sets `heir_wren`. The detail line says: "Wren drops the bank's retainer. Isbet goes to work for the bank."
  3. *"That's for your family to decide."* → Marta −5. Sets `heir_none` (Marta chooses Isbet, with less goodwill toward the guild).
- If Isbet is dead, Marta runs the firm fully aggressive until she steps down, as canon says (§3b); the scene is Marta telling the guild Wren will take over then (one choice, *Continue*, sets `heir_wren`). If Marta is dead, it doesn't fire: `afterLeaderDies` sets `hobbs_isbet` when Isbet takes over (M11), so every later scene has a version.

#### 34–37 The backers' second beats (minor)

Each fires only in its backer's campaign, in a week no main beat wants (§5e rule). Window 40–56, after the thread's payoff beat (21, 24, 27, 30).

**34 `vets_muster` The Old Soldiers Count Heads** (Gil Hendry; Tobin Moss after `vets_shut`)
- **Purpose:** turns the veterans into an ally the guild can call at the chain (§2.4).
- **Gist:** about twenty Cassel Ford men in the Lower Town would turn out if it comes to fighting next year. They want to know whose side the guild is on. Reads `vets_pensions_paid` (they trust the guild more), `vets_shut` (Tobin comes instead and asks for the 80 the guild never paid back, if it didn't).
- **Choices:** *"Ask them to be ready."* → −30 silver for their kit (−60 after `vets_shut` without the payback), Treasury +2. Sets `vets_ready`. · *"Tell them to stay home."* → morale +3. Sets `vets_home`.

**35 `orme_votes` The Lender's Votes** (Matthias Orme)
- **Purpose:** a second, more expensive way to move the lender's seats, through the merchant backer.
- **Gist:** Orme can deliver the lender's two votes on the Answer, to whatever the guild declares (except debase). In return the guild carries the wool merchants' convoy in year 3: story contract `wool_convoy` (Harrowmere, threat 4, posted in week 100, upriver of the chain). Success `wool_carried`: the lender +6, +120 silver. Failure or expiry `wool_lost`: the lender −10, Orme −15. After `orme_refused` or `orme_job_refused` he wants 150 silver instead.
- **Choices:** *"Done."* → sets `orme_votes_bought` (and the year-3 convoy, or −150 silver). · *"No."* → sets `orme_votes_refused`.

**36 `coop_fund` The Strike Fund** (Nan Tolley)
- **Purpose:** feeds the strike (41) and the tax lean.
- **Gist:** the co-op is collecting a strike fund for next summer, to tell the Council the Lower Town won't be taxed.
- **Choices:** *"Put in 60 silver."* → Lower Town +4. Sets `coop_fund_paid`: the strike holds two weeks longer and a tax lean moves to debase (§1.3). · *"Lend them the hall for meetings."* → Heat +4, Lower Town +6. Sets `coop_hall`. · *"Ask them to call it off."* → Lower Town −4. Sets `coop_fund_refused`.

**37 `college_penny` Mirela Weighs a Penny** (Mirela Dask)
- **Purpose:** gives the Arcanist start a hand in the debase answer and a way to earn Fenn's trust.
- **Gist:** Mirela has weighed pennies from the Treasury's mint: the blanks are already lighter. She can prove it.
- **Choices:** *"Keep the proof."* → sets `penny_proof` (used in 49 and 66). · *"Sell the proof to Fenn so it stays quiet."* → +80 silver, Fenn +10, Treasury +4. Sets `penny_sold_fenn` (trust +1). After `college_tests` she has the method already, so neither costs anything; after `college_brew` the proof costs 30 silver in reagents.

### 1.7 Scenes, Act II part B: the Council (weeks 49–72)

**Built in act2-3** (`data/act2-council.ts`; Canon in `docs/STORY.md` §5g). Scenes 38–42 have last weeks (60, 64, 66, 66) so they always come before the Answer is posted; 44 is queued in the vote week. Settled while building (`docs/plan/DECISIONS.md`, "Act II part B"): a story contract's outcome can move seats and attitudes, so `seat_silver` does exactly what 38 says; 41 fires for every guild (a report without `met_dagny`) and Dagny asks coldly after `dagny_refused`; 40 fires after `coster_squeezed` and costs no Heat after `coster_ledger`; joining the strike adds Dagny +10 and keeps city work off the board for two weeks; the braid offers only moves that change a vote, each with the count after it, and sets one fact per move (`gallery_porters`, `brune_spoke`, `aske_spoke`, `vorn_words_read`, `aldermen_paid`); none of the people's moves is offered to a guild backing the sale, Dagny's needs `dagny_friend` without `dagny_refused` (`strike_joined` alone never changes a vote), and Aske's isn't offered after `fourteen_out`; the posting dispatch says why each holder starts where it does.

#### 38 `fourteen_split` The Fourteen Split
- **Window** 50–58 · **after** `aske_plate` · **condition** `met_fourteen` · **NPCs** Aske (version A) or Ferrers (version B, after `aske_betrayed`).
- **Purpose:** CAST-PROPOSAL Aske scene 2. The Fourteen's seats are the cleanest way to change the Council before the vote, and Act I's plate decides whether they can afford it.
- **Version A (Aske).** The text introduces Ferrers with Appendix B's line before choice 2 names him. She wants the guild's support at the families' meeting and its people to carry the money.
  1. *"We'll back you and carry the silver."* → story contract `seat_silver` (Drover's Road, threat 4, medium: bring the Aske silver from the barn to Quay Street). After `aske_plate_saved` it costs nothing; otherwise the choice also costs 300 silver (requires 300). Success `seats_bought`: Ostrander's 2 seats pass to the Fourteen, Fourteen +12, Aske +15, Ostrander's −10. Failure or expiry `seat_silver_lost`: Fourteen −6, Aske −10; the seats stay with the bank.
  2. *"Lord Ferrers has the better plan."* → Fourteen +4, Aske −25, Ferrers +20. Sets `fourteen_ferrers`: the families pay the bank for time; the seats stay with the bank; Ferrers' castles are safe in the sell answer.
  3. *"The guild stays out of the families' business."* → Fourteen −3. Sets `fourteen_out`. After `aske_plate_saved`, Aske buys the seats on her own: `seats_bought` is set with no standing gain for the guild.
- **Version B (Ferrers, after `aske_betrayed`).** The narrator introduces him with Appendix B's line. "Lady Aske won't speak to you. I will." He asks the guild to vouch for the families' payment plan at the bank.
  1. *"We'll vouch for you."* → Fourteen +6, Ostrander's +4, Ferrers +20. Sets `fourteen_ferrers`.
  2. *"No."* → Ferrers −10. Sets `fourteen_out`.

#### 39 The spring vote (system, week 60)
Not a scene. While Ostrander's holds seats, the agenda posted in week 55 always includes `seat_audit` (§1.4). The existing Date *The Council Votes* can fall on it. Passing it sets `seat_audit_passed`.

#### 40 `coster_votes` Coster Sells the Lender's Votes
- **Window** 56–62 · **condition** Coster alive and not `coster_exposed` · **NPCs** Coster.
- **Purpose:** CAST-PROPOSAL Coster scene 3 (caught selling the lender's votes to the bank). It reads how the guild got the evidence.
- **Text gist:** Coster has promised the lender's two votes to the sale, and in return the bank forgives his own debts. Who brings it: Orme (merchant start); else Pask (after `pask_deal`, she found the bank's receipt in the river); else a lender's clerk who comes to Jory.
- **Choices**
  1. *"Take it to the lender's board."* → Treasury +4, the lender −4. Coster's status becomes gone. Sets `coster_ruined`: the lender starts undecided on the Answer.
  2. *"Tell Coster the lender votes our way now."* → Coster −30, Heat +6 (none after `coster_ledger`, unless the page was sold to Vorn: the guild already holds it; open for the owner: whether Coster offers the votes at all after `coster_squeezed`). Sets `coster_owned`: the lender follows the guild's option (except debase).
  3. *"Leave it."* → sets `coster_left`: the lender's seats are locked on sell.
- After `orme_votes_bought`, choice 2 is replaced: "Orme has already counted those votes for you." Only 1 and 3 are offered.

#### 41 `dagny_strike` The Porters Stop Work
- **Window** 58–64 · **condition** `met_dagny` · **NPCs** Dagny.
- **Purpose:** CAST-PROPOSAL Dagny scene 2, *The Strike*. The Lower Town's two seats and the tax answer.
- **Text gist:** the porters stop work for a week to tell the Council there will be no tax on the Lower Town. Nothing moves on the quays. Dagny wants the guild's people on the picket. The lender wants the quays open and will pay. Reads `ansel_freed` (Ansel is on the picket), `coop_fund_paid`, `combination_act` in force.
- **Choices**
  1. *"We'll stand with you."* → Lower Town +10, the lender −8, Heat +4 (+12 under the Act Against Strikes). Varrow postings come off the board for two weeks. Sets `strike_joined`: the Lower Town's seats follow the guild (except tax).
  2. *"We'll open the quays for the lender."* → +120 silver, the lender +10, Lower Town −15, Dagny −40, Unrest +6. Sets `strike_broken`: the Lower Town is locked on default and can't be lobbied; the lender leans tax.
  3. *"The guild stays out."* → Lower Town −3. Sets `strike_out`.
- Without `met_dagny`, the strike is a dispatch, and nobody asks the guild.
- **`met_dagny`** is set in Act I's *Bread and Stones* or *Dagny Asks* (from v0.19.4 every riot outcome leads to her, so it is true in nearly every game; open for the owner: whether 41, 61 and 48's speaker rule also need `!dagny_refused` or Dagny's attitude ≥ 0). `dagny_contact` alone can't be used, because refusing her in *Dagny Asks* clears it.

#### 42 `fenn_choice` Fenn Asks What You Would Do
- **Window** 62–66 · **after** `fenn_numbers` · **NPCs** Fenn. (Forced weeks are 62, 64 and 66 for 40, 41 and 42, so the one-beat-a-week rule can't push 42 past the posting in week 67.)
- **Purpose:** CAST-PROPOSAL Fenn scene 3, *The Choice*. Pays off Fenn's trust.
- **Version A (trust ≥ 3).** Fenn asks the guild's advice. Four choices, one per answer; each detail line says "The Treasury's three seats vote for it." Sets `advice_sell`, `advice_tax`, `advice_debase` or `advice_default`. A fifth, *"That's the Crown's decision."*, sets `advice_none` (Fenn keeps his lean).
- **Version B (trust < 3).** Fenn tells the guild how the Treasury will vote and why. *"Hear us out first."* (Influence 4) → Fenn listens: the Treasury needs one lobby step fewer on the Answer (2 instead of 3). Sets `fenn_heard`. *"Understood."* sets `advice_none`. Only trust sets the Treasury's vote outright; version B makes it cheaper to move, never free.
- After `vorn_carry`, any advice other than sell sets `vorn_promise_broken`, and the detail line says so.

#### 43 The Crown's Answer is posted (system, week 67)
The summer agenda of year 2 is one item, the Crown's Answer, with four options (M2). The guild declares an option on the Realm screen. Lobbying works as in §1.2. The guild's declared option is what the braid's moves push toward.

#### 44 `answer_vote` The Crown's Answer (**braid**)
- **Week** 72, queued outside the one-beat-a-week rule (like `legend_named` and *The Ninth's Colors*), so it can't slip past the vote. It doesn't need `fenn_choice` to have fired. The vote resolves at End Week of week 72 by M2 whether or not the scene was answered.
- **Purpose:** the act's braid. It reads every lever the guild built and offers one last move. The result fires at End Week of week 72.
- **Text:** the chamber, the current count for each option, and who is in the gallery, built from the facts below.
- **Choices** (one only; each shows the seats it moves and its cost)
  1. *"Ask Dagny to fill the gallery with porters."* (`dagny_friend` or `strike_joined`, not `strike_broken`, Dagny alive) → the Lower Town moves to the guild's option (except tax); Unrest +3.
  2. *"Ask Sister Brune to speak."* (`salts_delivered`, Brune alive) → she preaches against selling the realm to a lender: if the lender is on sell, it abstains.
  3. *"Ask Lady Aske to speak for the families."* (`seats_bought`) → the Fourteen move to the guild's option.
  4. *"Read what Vorn told us into the record."* (`vorn_slip`, not `vorn_silence`, not `treaty_exposed`) → Ostrander's seats abstain; Vorn −30, Ostrander's −10.
  5. *"Pay the lender's aldermen."* (300 silver) → the lender moves to the guild's option (except debase); Heat +8.
  6. *"Let the vote stand."* → nothing.
- **Result (End Week):** sets exactly one of `answer_sell`, `answer_tax`, `answer_debase`, `answer_default`. If the guild declared an option, also sets `answer_guild_won` or `answer_guild_lost`. The one-time effects of §1.1 apply; a won vote gives Influence +2 and Renown +2, a lost one Renown −1.

### 1.8 Scenes, Act II part C: the Answer (weeks 73–96)

Two scenes per answer, then three for everyone.

**Built in act2-4** (`data/act2-answer.ts`, `politics/aftermath.ts`; Canon in `docs/STORY.md` §5h; decisions in `docs/plan/DECISIONS.md`, "Act II part C"). Each answer's two scenes fire only on that answer, and each has a last week before *Two Years*. Settled while building: the "dispatch" versions are reports with *Continue* (46 after `aske_betrayed`, 48 below Unrest 55, 49 with Plaice dead); Ferrers writes in 46 asking the guild to keep out (holding costs Ferrers −10) and brings the news after `aske_betrayed`; holding Aske also gives Aske +15; Dagny's attitude moves in 48 when she is the one asking; `penny_proof` raises the lender's price in 49 to 200; the chain house pays through week 96; after `answer_default`, Ostrander's seats stop voting until 52 and every other faction leans one step against the bank's decrees through week 144 (the §1.1 "−10 with every faction" as Council positions); the sale's bank pay is ×1.10. Scene 56 must still give a line to the facts only street talk reads (see `docs/handover/act2-4.md`).

**If the Council sold (`answer_sell`)**

#### 45 `chain_house_sold` The Bank Buys the Chain House
- **Window** 74–80 · **condition** `answer_sell` · **NPCs** Vorn.
- **Purpose:** shows what the sale bought the bank; sets up the guild's side at the chain.
- **Gist:** the sale includes the chain house and its tolls. The bank's own guards arrive next spring; until then Vorn needs people on the chain.
- **Choices:** *"We'll guard the chain."* → +25 silver a week until the chain closes, Ostrander's +10, Lower Town −8, Mudlarks −10. Sets `chain_guard`. · *"Ask the Hobbs."* → Hobb & Daughters renown +3, Isbet +10. Sets `chain_hobbs` (the Hobbs are on the bank's side at the chain). · *"No."* → sets `chain_declined`.

#### 46 `aske_foreclosure` The Assessors Come for Aske
- **Window** 80–90 · **condition** `answer_sell`, `met_fourteen`, not `seats_bought` · **NPCs** Aske.
- **Purpose:** the cost of the sale falls on someone the player has met.
- **Gist:** the sale pledged the Fourteen's castles again, and the bank is calling in Aske first. After `fourteen_ferrers`, Ferrers' castles are spared and Aske's are not.
- **Choices:** *"We'll help you hold it."* → story contract `hold_aske` (Drover's Road, threat 5, medium). Success `aske_castle_held`: Fourteen +10, Ostrander's −10. Failure or expiry `aske_castle_lost`. · *"We'll help you leave with what you can carry."* → Aske +10, Fourteen +4. Sets `aske_castle_lost`. · *"We'll help the assessors."* → +150 silver, Ostrander's +10, Aske −40, Fourteen −15. Sets `aske_castle_lost`, `aske_evicted`.
- After `aske_betrayed`, Aske asks nobody: a dispatch says the castle is gone and sets `aske_castle_lost`.

**If the Council taxed (`answer_tax`)**

#### 47 `almoner_seat` A Council Seat for Saint Oda's
- **Window** 74–80 · **condition** `answer_tax`, `met_oda` · **NPCs** Brune.
- **Purpose:** the one way Saint Oda's gains a seat (§4). Brune's want (keep the almshouse open) against her preaching.
- **Gist:** Fenn has offered the church one of the Treasury's seats if Saint Oda's tells the Lower Town from the pulpit to pay the household tax. Brune asks the guild what it would do.
- **Choices:** *"Take the seat."* → one Treasury seat passes to Saint Oda's; Saint Oda's +10, Lower Town −6, Brune +5. Sets `oda_seat`. · *"Take the seat and preach against the tax anyway."* → as above, but Fenn −15, Treasury −8, Lower Town +4. Sets `oda_seat`, `oda_defiant`. · *"Refuse it."* → Lower Town +6, Treasury −4. Sets `oda_refused`.

#### 48 `levy_riot` The Tax Collectors on Tallow Street
- **Window** 80–90 · **condition** `answer_tax`, Unrest ≥ 55 (below that, a dispatch says the tax is being paid and the scene doesn't fire) · **NPCs** none (Dagny speaks after `met_dagny` and not `strike_broken`, else the narrator).
- **Purpose:** the tax's human cost, and a choice between the Treasury's pay and the Lower Town.
- **Choices:** *"Guard the collectors."* → +150 silver, Treasury +8, Lower Town −12, Unrest −5. Sets `collectors_guarded`. · *"Shelter families in the hall."* → −20 supplies, Lower Town +10, Treasury −6, Heat +4. Sets `hall_shelter`. · *"Stay out."* → Unrest +5. Sets `levy_out`.

**If the penny was debased (`answer_debase`)**

#### 49 `plaice_penny` Plaice Tests the New Penny
- **Window** 74–82 · **condition** `answer_debase`, `assay_active` · **NPCs** none (the speaker is Plaice while he is alive, else the Master Assayer, picked by his status).
- **Purpose:** CAST-PROPOSAL Plaice scene 2, *Debased Coin*. Plaice's want (nothing in Varrow he hasn't tested) against the Crown.
- **Gist:** the new penny is lighter than the decree said: the mint is taking a second cut. Plaice reads the clause that obliges him to publish. Fenn has asked him to wait a season. He asks the guild to guard the Assay Office the day he publishes. After `penny_proof`, the guild already holds Mirela's figures.
- **Choices:** *"We'll guard you."* → Coin Trust −10, Treasury −8, the lender +8, Plaice +20, Assay Office feud −15. Sets `penny_published`. · *"Ask him to wait a season."* (Influence 3) → Treasury +6, Fenn +10, Plaice −10. Sets `penny_delayed` (in week 110 the truth comes out anyway: Coin Trust −15). · *"Sell the figures to the lender."* → +150 silver, the lender +10, Treasury −10, Plaice −15. Sets `penny_sold_lender`.
- If Plaice is dead, the new Master Assayer publishes it: a dispatch, and `penny_published` is set.

#### 50 `scales_fight` The Lender Weighs Every Penny
- **Window** 82–92 · **condition** `answer_debase` · **NPCs** Coster if alive and not ruined; else Orme (merchant start) or Alderman Joan Pruitt (minor, Appendix B).
- **Purpose:** the debased coin in the market; the lender against the Lower Town.
- **Gist:** the lender's moneychangers weigh every penny and refuse light ones. Stalls close.
- **Choices:** *"Guard the scales."* → +100 silver, the lender +10, Lower Town −8. Sets `scales_guarded`. · *"Our stores will take pennies at face value."* → Lower Town +8, the lender −6; the guild's supplies cost 10% more until week 96. Sets `pennies_by_count`. · *"Stay out."* → Unrest +3. Sets `scales_out`.

**If the Crown stopped paying (`answer_default`)**

#### 51 `notice_of_collection` Notice of Collection
- **Window** 74–78 · **condition** `answer_default` · **NPCs** Vorn.
- **Purpose:** the bank's formal answer, and an early choice of side.
- **Gist:** Vorn delivers the bank's notice: under the treaty it will collect however it likes, starting with the river. She offers the guild a retainer before the fighting starts.
- **Choices:** *"We'll take the retainer."* → +300 silver, Ostrander's +20, Lower Town −10, Treasury −10. Sets `bank_side`. · *"No."* → Ostrander's −10. Sets `bank_refused`. · *"Give us until spring."* (Guile 14) → sets `bank_undecided`; on failure Vorn −10 and `bank_refused`.

#### 52 `seats_walk` The Empty Seats
- **Window** 78–86 · **condition** `answer_default`, Ostrander's holds seats · **NPCs** Fenn.
- **Purpose:** the default answer's own seat question (§4).
- **Gist:** the bank's members have left the Council. Fenn asks the guild whom it would back to fill the two seats. Each choice costs Influence 3.
- **Choices:** *"The Fourteen."* (`met_fourteen`) → Fourteen +8, Lower Town −4. Sets `seats_fourteen`. · *"The Lower Town."* → Lower Town +8, the lender −4. Sets `seats_lowertown`. · *"Leave them empty."* (no cost) → sets `seats_empty`.

**For every answer**

**Built in act2-5** (`data/act2-close.ts`, `rivals/hobbs.ts`; Canon in `docs/STORY.md` §5i; decisions in `docs/plan/DECISIONS.md`, "Act II's close"). Settled while building: 53 has no `after` (Marta's question may never come; Marta then picks Isbet herself, Wren if Isbet is dead) and a cold Isbet (`heir_none` or `isbet_betrayed`) has her own line and a truce at 3 Influence, not 2; the truce lasts 16 weeks from the scene; after the guild killed Isbet, Wren's pact costs 3 Influence; Wren comes alone after the guild killed Isbet; at open war 53 and 54 are reports; matching Mayne's offer buys a truce with the Ninth through week 144; telling Fenn about Pask's count costs the same 30 silver and sets only `fenn_warned`; 56's window is 95–96, after every other Act II scene's last week (94), and it needs the Council's answer, not the braid's scene; the chain house (45) pays 10 a week (was 25), the balance fix for median silver at week 96; `fenn_warned` (Pask's count bought for Fenn) is what halves the blockade's first Unrest jump in M5, and `pask_warned` holds the guild's old supply price; new fact `isbet_truce` (53, read by 56).

#### 53 `hobbs_sisters` Marta Steps Down
- **Window** 76–90 · **after** `marta_succession` · **condition** Hobbs active, Marta alive · **NPCs** Marta.
- **Purpose:** CAST-PROPOSAL Isbet scene 2. Marta steps down (status gone, "retired to the coast", which is her deliberate end). The firm goes to the heir.
- **Isbet runs it** (`heir_isbet` or `heir_none`, Isbet alive; sets `hobbs_isbet`; if Isbet died after the question, Wren runs it instead). The firm keeps the bank's retainer. *"Propose a truce for next year."* (Influence 2) → 16-week truce from week 97. · *"Congratulate her."* → Isbet +5. After `isbet_pact`, both choices also renew the pact through Act III.
- **Wren runs it** (`heir_wren`; sets `hobbs_wren`). The firm drops the bank's retainer, so the Hobbs stop lobbying for the bank and their aggression falls by 0.2. Isbet leaves to work for the bank directly; she stays alive and appears in Acts III–IV as the bank's collector. *"Offer Wren a pact for next year."* → pact against the company when it arrives (16 weeks). Sets `wren_pact`. · *"Wish her well."* → Wren +10.

#### 54 `mayne_sides` Mayne Is Offered the Bank's Money
- **Window** 84–94 · **condition** `ninth_active`, the Ninth not at open war · **NPCs** Mayne.
- **Purpose:** CAST-PROPOSAL Mayne scene 3 ("the bank hires the Ninth against you, unless you got to Mayne first").
- **Gist:** the bank is hiring companies for next year and has offered the Ninth a year's pay. Mayne wants to be on the winning side for once. Reads Mayne's attitude (returning the colors raised it by 20), `mayne_q_ford`, `vets_ready` ("Gil Hendry says your lot will turn out.").
- **Choices:** *"We'll match it."* → −250 silver, Mayne +15. Sets `ninth_ours` (an ally at the chain; a pact against the company). · *"Ask him to sit it out."* (Guile 15, or 11 with Mayne at 20+) → sets `ninth_neutral`; on failure `ninth_bank`. · *"Take the bank's money."* → Mayne +5. Sets `ninth_bank` (the Ninth's aggression +0.2; they march with the company).

#### 55 `pask_ships` Pask Counts the Bank's Ships (minor)
- **Window** 86–94 · **condition** `met_mudlarks`, not `pask_reported` · **NPCs** Pask.
- **Purpose:** foreshadows the blockade and pays off `pask_deal`.
- **Gist:** the bank has hired ships at Port Anselm to close the river next spring. She asks what the count is worth.
- **Choices:** *"We'll buy your count."* → −30 silver, Intel +4. Sets `pask_warned`: for four weeks after the chain closes the guild buys supplies at the old price. · *"We'll tell Fenn."* → Treasury +4, Fenn +5. Sets `pask_warned`, `fenn_warned`: the Crown stocks grain, so the blockade's first Unrest jump is halved. · *"Keep it to ourselves."* → no effect.

#### 56 `act2_end` Two Years
- **Window** 92–96 · **after** `answer_vote` · no NPCs.
- **Purpose:** the act's summary, like *Half a Year*. One line for every Act II outcome that nothing in Act III reads, and the bank's next move for the answer that passed.
- **Choices:** *Continue*. Until Act III is built, it ends with the same plain line as *Half a Year*.

---

## 2. Act III, "The War of Collection" (weeks 97–144), and Act IV, "Settlement" (weeks 145–192)

### 2.1 Act III in brief

The bank stops negotiating. Whatever the Council answered, the Crown can't pay in full in a form the bank will take:

| Answer | Why the bank collects anyway (the line in *The Chain Is Closed*) | When the chain closes |
|---|---|---|
| sell | "The sale paid for a year. The bank wants the rest in silver it can ship. It owns the chain house now." | weeks 100–106 |
| tax | "The household tax came in short." | weeks 100–106 |
| debase | "The bank now takes only silver bars." | weeks 100–106 |
| default | "The Crown has stopped paying. Under the treaty the bank collects however it likes." | week 97–98 |

A partner from the bank's head office, **Augustin Roelofs** (new, Appendix B), takes over from Vorn. He closes the river at the chain to every ship but the bank's and hires a foreign company under **Captain Hanne Sallis** (new) to collect. The guild chooses a side in the act's first scene: the bank, the city, or neither. The act turns on the river chain (braid, §2.4).

**What the blockade does** (M5): the river's state becomes `closed`. Supplies cost 40% more and materials 25% more. Port Anselm and the Saltfens (below the chain) take one more road week each way and gain a `blockade` danger. Ostrander's contracts pay 25% more. Unrest rises 0.3 a week more. A cleared buried channel (60) halves the price rises for the guild and removes the extra road week. Breaking the chain (68) ends all of it.

### 2.2 Act III scenes

#### 57 `chain_closes` The Chain Is Closed
- **Window** 97–98 after `answer_default`; 100–106 after any other answer (two condition branches, since a window is one range) · **after** `act2_end` · **NPCs** Roelofs (Vorn appears in the text while she is alive and in Varrow).
- **Purpose:** opens the act, introduces Roelofs, sets the guild's side.
- **Gist:** Roelofs gives his name and post plainly ("a partner from Ostrander's head office"), states the bank's terms (the treaty paid in full, in silver, or the bank collects from what it holds), and asks where the guild stands.
- **Choices**
  1. *"The guild will work for the bank."* → Ostrander's +15, Lower Town −10, Treasury −10. Sets `side_bank`. The company starts in a pact with the guild. The detail line says: "The bank will protect your guild license. If the bank keeps the chain, the realm can't be freed of its debt."
  2. *"The guild stands with the city."* → Ostrander's −20, Treasury +8, Lower Town +8. Sets `side_city`. The company starts at feud 30 with the guild.
  3. *"The guild works for whoever pays."* → no change. Sets `side_none`.
- **Act II carries in:** after `bank_side` the scene opens "Your retainer was paid in the autumn." and choice 2 costs 300 silver (paying it back) and Ostrander's −30. After `chain_guard`, "Your people are already on the chain." and choice 2 says the guild walks off the chain (Ostrander's −30). After `bank_undecided`, all three are open at no extra cost. After `pask_warned`, the guild's old supply price holds four weeks.
- **Exclusive:** `side_bank` ⟂ `side_city` ⟂ `side_none`.

#### 58 `sallis_arrives` A Company on the Green
- **Window** 100–108 · **after** `chain_closes` · **NPCs** Sallis.
- **Purpose:** introduces the new rival, Sallis's company (M6), and tests the guild's people.
- **Gist:** Sallis's company has camped on the green, beside the ground where the Crown holds its muster. She tells the guild what her company is paid to do. After `ninth_bank`, Mayne is with her.
- **`side_bank`:** *"Split the work with us."* → the company and the guild never contest each other's jobs. Sets `sallis_split`. · *"Keep to your own work."* → sets `sallis_apart`.
- **`side_city` or `side_none`:** she offers to buy out the contract of the guild's most senior fighter (as Mayne did in Act I). *"Match it."* (wage +3) · *"Let them decide."* (they go if loyalty < 50) · *"Refuse."* (company feud +10). No facts; the effects are on the member and the feud.

#### 59 `vorn_aside` Vorn Warns the Guild
- **Window** 104–114 · **after** `chain_closes` · **condition** Vorn's attitude ≥ 15 or `vorn_honest` · **NPCs** Vorn.
- **Purpose:** Vorn's Act III turn. Roelofs has her office; she still works for the bank and is honest about it. Her want (a quiet collection, no riot) now runs against her own employer.
- **Gist:** she tells the guild when the company plans to move on the Lower Town. "I'm paid to collect a debt. A war in the Lower Town costs the bank more than it collects."
- **Choices:** *"Thank you."* → the company's plan is shown free for four weeks. Sets `vorn_informs`. · *"Tell Roelofs she came here."* → Ostrander's +10, Vorn −40. Roelofs moves her to a clerk's desk in the Quay Street office (she stays in Varrow: STORY §5d's postings name her). Sets `vorn_reported`. · *"Why are you telling us?"* (question node) → "Because the bank will still be here when the company leaves." Intel +2. Returns.

#### 60 `pask_channel` The Buried Channel
- **Window** 102–112 · **after** `chain_closes` · **condition** `met_mudlarks`, not `pask_reported` · **NPCs** Pask.
- **Purpose:** STORY §5d's Act III hook: Old Pellam's buried river channel is the oldest way round the chain. Pays off the Kiln Engine.
- **Gist:** the channel runs under the Lower Town from above the chain to below it. It's silted, but a boat can be dragged through. Pask wants it cleared and guarded. If the Kiln Engine is still running, the channel passes through the College Sink and its room, so the Kiln must be stopped.
- **Choices**
  1. *"We'll clear it."* → story contract `buried_channel` (Old Pellam; medium to the Buried Streets once the Kiln is beaten, otherwise long with the goal "stop the Kiln Engine"). Success `channel_open`: Mudlarks +15, +10 silver a week from Pask's share, Heat +2 a season while the chain is closed. Failure or expiry `channel_failed`.
  2. *"We'll sell the route to the bank."* → +400 silver, Ostrander's +20, Pask −60, Mudlarks −40; Pask leaves Varrow (status gone). Sets `channel_sold`.
  3. *"Not now."* → no effect.
- **`side_bank`:** choice 1's detail line says Ostrander's −15 when the bank learns of it (on success), plainly.
- **Exclusive:** `channel_open` ⟂ `channel_failed` ⟂ `channel_sold`.

#### 61 `dagny_docks` The Porters Have No Work
- **Window** 104–114 · **condition** `met_dagny`, not `strike_broken` · **NPCs** Dagny.
- **Purpose:** the blockade's cost to the Lower Town; the porters as allies at the chain.
- **Gist:** no ships means no work. She asks the guild to hire porters.
- **Choices:** *"Hire twenty porters for six weeks."* → −20 silver a week for six weeks, Lower Town +12, Unrest −0.3 a week while they work. Sets `porters_hired`. · *"Put them on the channel."* (`channel_open`) → Pask's share rises to +20 a week, Lower Town +8. Sets `porters_channel`. · *"We can't pay them."* → Lower Town −6, Dagny −10.
- After `strike_broken` the scene doesn't fire: a dispatch says the porters took the company's pay.

#### 62 `dagny_warning` Dagny's Warning (minor)
- **Window** 100–140 · **condition** `dagny_friend` or `ansel_freed`, not `strike_broken`, not `side_bank`, the company has a hostile plan this week · **NPCs** Dagny.
- **Purpose:** CAST-PROPOSAL Dagny scene 3: once, for free, before something goes badly wrong.
- **Gist:** she tells the guild what the company will do this week.
- **Choices:** *"Thank her."* → the plan is revealed and countered at no cost. Sets `dagny_warned`.

#### 63 `brune_fever` Fever in the Lower Town
- **Window** 108–120 · **condition** `met_oda` · **NPCs** Brune.
- **Purpose:** the blockade's cost to the almshouse. The salts the guild fetched in Act I come back as a harder job.
- **Gist:** the Sink fever is in the Lower Town again, and the almshouse has run out of the salts to treat it. She needs more from the Saltfens, below the chain. After `salts_delivered`: "You did this for us once." After `oda_seat`: "The church has a seat now. I'll use it for you." (the guild may name Saint Oda's vote on one decree this year).
- **Choices:** *"We'll fetch them."* → story contract `salts_past_chain` (the Saltfens, threat 5; with the `blockade` danger unless `channel_open`). Success `fever_salts_run`: Saint Oda's +15, Lower Town +8, Unrest −8. Failure or expiry `fever_salts_failed`: Unrest +10, Lower Town −4, Saint Oda's −6. · *"Buy apothecary salts for her."* → −100 silver, Saint Oda's +6, Unrest −3. Sets `fever_bought`. · *"We can't."* → Saint Oda's −4.

#### 64 `aske_siege` The Company at Aske
- **Window** 110–122 · **condition** `met_fourteen`, not `aske_castle_lost` · **NPCs** Aske.
- **Purpose:** the company collects from the Fourteen; the guild's side has a price.
- **`side_bank`:** Roelofs orders the guild to go with the company. *"Go."* → +250 silver, Ostrander's +15, Fourteen −25, Aske −50. Sets `aske_castle_lost`, `aske_evicted`. · *"Refuse."* → Ostrander's −15.
- **Otherwise, and not `aske_betrayed`:** Aske asks for help. (After `aske_betrayed`, the company takes the castle and a dispatch says so: `aske_castle_lost`.) *"We'll hold it with you."* → story contract `aske_castle_siege` (Drover's Road, threat 7, long). Success `aske_castle_held`: Fourteen +15, company feud +15. Failure or expiry `aske_castle_lost`. · *"Send supplies."* → −30 supplies, Fourteen +6; the castle holds if the Fourteen hold Council seats (`seats_bought` sets `aske_castle_held`), else it falls (`aske_castle_lost`); the detail line says which. · *"Stay out."* → sets `aske_castle_lost`.
- If `aske_castle_held` came from the sell answer's contract (46), the company comes back for it here.

#### 65 `isbet_numbers` Isbet Makes an Offer
- **Window** 112–124 · **NPCs** Isbet.
- **Purpose:** Isbet's Act III, by whichever road the succession took. She speaks mostly in figures.
- **Version A (`hobbs_isbet`).** The company is taking the Hobbs' work as well as the guild's. *"Make a pact with us against the company."* → pact for 16 weeks; Isbet +10. Sets `hobbs_vs_company`. · *"Sell us the bank's collection list."* → −100 silver, Intel +6. Sets `isbet_list`. · *"No."*
- **Version B (`hobbs_wren`).** Isbet collects for Roelofs. *"Sell us the list."* (as above, sets `isbet_list`) · *"We'll keep a place for you after the war."* → Isbet +15. Sets `isbet_owed` (Act IV: she brings the guild a note seller). · *"Tell Roelofs she's selling."* → Ostrander's +10; Isbet leaves Varrow (status gone).

#### 66 `plaice_bars` The Bank Wants Bars
- **Window** 112–126 · **condition** `assay_active`, not `answer_debase` · **NPCs** none (the speaker is Plaice while he is alive, else "the Master Assayer").
- **Purpose:** Plaice's arc on the routes where the penny wasn't debased; Coin Trust.
- **Gist:** Roelofs takes only assayed bars. The Treasury has asked Plaice to pass bars that are short. Plaice asks the guild to guard the honest assay.
- **Choices:** *"We'll guard the assay."* → Treasury −6, Ostrander's +6, Plaice +15, Coin Trust +5. Sets `assay_honest`. · *"Help the Treasury pass the short bars."* → Treasury +10, Fenn +5, Heat +8, Plaice −30. Sets `assay_short` (Act IV: the bank's reserve notes cost 15% more). · *"Stay out."*
- After `penny_proof`, choice 1 needs no fight: Mirela's figures settle it (no Heat or risk).

#### 67 `chain_call` Fenn Asks for the Chain / Roelofs Asks You to Hold It
- **Window** 118–126 · **after** `chain_closes` · **NPCs** Fenn (versions A, C) or Roelofs (version B).
- **Purpose:** sets the guild's part in the braid.
- **All versions:** the detail lines say plainly that if the bank keeps the chain, the realm can't be freed of its debt (the Free Realm needs `chain_broken`, §2.5).
- **A (`side_city`).** The Crown will take the chain house back. Fenn asks the guild to lead. *"We'll lead it."* → sets `chain_lead`. · *"We'll send people, but someone else leads."* → sets `chain_support` (smaller reward, smaller risk: a shorter route). · *"No."* → Treasury −15, Fenn −20. Sets `chain_refused`.
- **B (`side_bank`).** The Crown is coming. Roelofs asks the guild to hold the chain house. *"We'll hold it."* → sets `chain_hold`. · *"No."* → Ostrander's −20. Sets `chain_refused`.
- **C (`side_none`).** Fenn asks, as in A, and offers pay (+300 on success). Same choices and facts as A.

#### 68 `the_chain` The River Chain (**braid**)
- **Window** 128–132 · **after** `chain_call` · no NPCs required.
- **Purpose:** the act's braid. It reads who stands where and turns that into the fight's difficulty, or decides the fight if the guild sits it out.
- **The two sides' strength** (`chainStrength(s)`, computed):

| City side | + | Bank side | + |
|---|---|---|---|
| The Crown's own men | 2 | Sallis's company | 3 |
| `vets_ready` (the old soldiers) | 1 | `ninth_bank` (the Ninth march with the company) | 2 |
| `ninth_ours` | 2 | `hobbs_isbet` without `isbet_pact` or `hobbs_vs_company` | 1 |
| The porters (`strike_joined`, `porters_hired` or `dagny_friend`) | 1 | `chain_hobbs` (the Hobbs on the chain since the sale) | 1 |
| `channel_open` (the Mudlarks come in behind) | 1 | `answer_sell` (the bank has held the chain house a year) | 1 |
| The Fourteen's men (`aske_castle_held` or `seats_bought`) | 1 | Sallis dead (guild war) | −2 |
| `hobbs_vs_company` or `wren_pact` | 1 | `vorn_informs` (the bank's plans leak) | −1 |
| `war_levy` in force | 1 | | |
| Unrest ≥ 60 (the crowd) | 1 | | |

- **The guild fights** (`chain_lead`, `chain_support` or `chain_hold`): the scene offers the way in, which sets a story contract at the chain house, a new story site (M7): the river stairs, the toll house, the winch room. The difference between the sides scales the foes (each point 8%, between 0.75 and 1.4).
  - *"Attack up the river stairs."* (assault)
  - *"Go in through the buried channel."* (`channel_open`; stealth, the stairs zone is skipped)
  - *"Burn the winch that raises the chain from a boat."* (Mudlarks ≥ 20 or Pask alive and `pask_deal`; arcana, fire; the river note is worth 20% less in Act IV because the chain must be rebuilt)
  - `side_city` success, and `side_bank` failure: `chain_broken`. `side_bank` success, and `side_city` failure: `chain_held`. `chain_support` uses the medium route and earns half the standing.
  - On `chain_broken` with `side_city`: Ostrander's −30, Treasury +15, Lower Town +15, Renown +8, story-contract fame for every member in the squad. The river opens (M5). On `chain_held` with `side_bank`: Ostrander's +25, +500 silver, Lower Town −20, Treasury −20.
- **The guild sits out** (`side_none` without a lead, or `chain_refused`): the scene is a report, with one choice, *Continue*. The city wins if its strength ≥ the bank's (`chain_broken`), else `chain_held`. Both sides think less of a guild that stayed home: the winner −10 standing, the loser −5.
- **Exclusive:** `chain_broken` ⟂ `chain_held`.

#### 69 `act3_end` Three Years
- **Window** 138–144 · **after** `the_chain` · no NPCs.
- **Purpose:** the act's summary and Act IV's hook: Ostrander's has stopped paying its own investors in two other realms, and Roelofs has orders to sell the Varrow debt. If `chain_broken` and Sallis is alive, her company leaves Varrow (rival inactive); if `chain_held`, it stays as the bank's garrison through Act IV.

### 2.3 Act IV in brief: the notes

Ostrander's is overextended in other realms. Its head office orders everything it holds in Varrow sold as **seven notes**: the treaty debt itself, and the claims and property the bank has taken for it over twenty-two years (the river tolls, its rights to the Kell mines silver and the royal forests are already the bank's, STORY §2 and `contracts-sites.ts`; the college note is the one §5d names). Whoever holds a note is owed what it covers and controls it. The plain explanation for the player: "The bank is selling everything it owns or is owed in Varrow, split into seven notes. Whoever holds a note collects what it covers." **Whoever holds four notes can set the terms for all seven.** Notes come up one every four weeks from week 152 (M8).

| Note | Secured on | Reserve (silver, before the answer's multiplier) | While held |
|---|---|---|---|
| `note_river` | The river tolls the bank bought from the Crown (and the chain house, after the sell answer) | 1,800 | The holder takes the tolls: +30 a week. |
| `note_kell` | The bank's rights to the silver from the Kell mines (bought from the Crown) | 1,500 | Kell postings pay the holder 20% more. |
| `note_college` | The bank's loan to the college, secured on its buildings and stills | 900 | The holder decides the college's future (scene 77). |
| `note_aske` | The Fourteen's castles, pledged to the bank | 1,200 | The holder decides whether the families keep them. |
| `note_forests` | The royal forests the bank bought | 1,000 | Timber costs the holder 25% less. |
| `note_mills` | The bank's mortgages on the river mills and Quay Street warehouses (the Crown mills themselves after the sell answer) | 1,400 | Supplies cost the holder 10% less. |
| `note_crown` | The treaty debt itself, paid from the Crown's revenue | 2,000 | The Crown's payment to this note, each payment day. |

Every held note also pays its holder 4% of its reserve on each Crown's payment day, while the Crown pays (not after `answer_default`, until the settlement).

**Which notes are sold, and at what price**

| Condition | Effect on the sale |
|---|---|
| `answer_sell` | The bank keeps `note_crown` back. Prices ×1.25. |
| `answer_tax` | Prices ×1.0. |
| `answer_debase` | Prices ×0.85. |
| `answer_default` | Prices ×0.6. |
| `chain_held` | The bank keeps `note_river` back. |
| `chain_broken` | The Crown holds the chain house, so `note_river` starts with the Crown. |
| `assay_short` | The bank's notes cost 15% more. |
| `vorn_first_look` | The guild sees the reserve and the range of the best rival bid on the first two notes for free. |

So the bank starts Act IV holding 0, 1 or 2 notes, and the Crown 0 or 1.

**Bidders** (M8): the guild; the lender (Coster, Orme or Pruitt); the Fourteen (Aske or Ferrers); the Crown (only after `chain_broken`, from the tolls); Isbet, as her own holder (she counts for the bank or stays independent, see Blocs); Hobb & Daughters under Wren; and the bank's proxy (merchants in other realms buying for the bank). Each AI bidder has a budget set by the path and an appetite for particular notes. The guild makes one sealed bid per sale; 2 Intel shows a range the best rival bid falls in (±15%), never the bid itself. After the sales, notes can be bought from holders who will sell (M8).

**Blocs.** At the Settlement, notes count for blocs:

| Bloc | Counts | Wants |
|---|---|---|
| The guild | The guild's own notes, plus Isbet's after `isbet_partner` (while she is alive and her attitude is 0 or more). Promised notes (`notes_promised`, `merchant_bloc`) count here when the guild bloc reaches 4: the guild then chooses at the table, and the promise only sets the cost of breaking it. | Whatever the guild chooses at the table |
| The bank | Ostrander's notes, plus the notes held by `isbet` while she works for the bank (`hobbs_wren`, or `hobbs_isbet` without `isbet_pact` or `isbet_partner`) | The Bought Crown |
| The Crown | The Crown's notes, the Fourteen's under Aske (`aske_pledged`), and the guild's after `notes_promised` | Burn the notes: a Free Realm |
| The merchants | The lender's notes, plus the guild's after `merchant_bloc` | A payment plan that suits the lender: The Settlement |
| Independents | The Fourteen under Ferrers; the Hobbs under Wren; Isbet's notes after `isbet_pact` without `isbet_partner` (she sells to the guild first) | Sell to the highest bidder before the table |

Isbet bids as her own holder (`isbet`), whether she runs the Hobbs or collects for the bank; Wren's firm bids as `hobbs`. `noteBlocs` is a partition: every note is in exactly one bloc, and a test checks it for every combination of the facts above. When the guild bloc is below 4, promised notes count for the Crown (`notes_promised`) or the merchants (`merchant_bloc`).

### 2.4 Act IV scenes

#### 70 `notes_for_sale` The Bank Is Selling
- **Window** 145–150 · **after** `act3_end` · **NPCs** Vorn if she is still in Varrow, else Roelofs.
- **Purpose:** explains the notes in the scene that starts the market. The plain explanation is the narrator's detail line; Vorn's lines are her own.
- **Choices:** *"Which notes come first?"* → Intel +4, the sale order is shown. (question) · *"Give us a first look."* → free after `vorn_first_look`, else Influence 3: the reserve and the range of the best rival bid for the first two sales. · *"What will you do?"* (Vorn only) → she plans to leave the bank and work for whoever holds the most notes. Sets `vorn_leaving`. The scene closes with *Continue* after any of these.

#### 71 The sales (system, weeks 152–176)
Seven sales, one every four weeks, in an order fixed by the path (the notes the bank keeps back are skipped). Each sale is a dispatch the week before and a result dispatch after.

#### 72 `isbet_partners` Isbet Proposes a Partnership
- **Window** 150–160 · **condition** Isbet alive · **NPCs** Isbet.
- **Purpose:** Isbet's end. She can join the guild's bloc or the bank's.
- **Gist:** she'll back the guild's bids and sell it any note she wins at cost plus a tenth, if the guild puts up 200 silver now. After `isbet_owed`, she adds the name of a lender alderman who will sell his note.
- **Choices:** *"Partners."* → −200 silver, Isbet +10. Sets `isbet_partner`. · *"No."* → if Isbet works for the bank, her notes count for the bank. · *"Sell us what you hold now."* (Guile 15) → buy her notes at cost; on failure Isbet −10.

#### 73 `aske_last` The Families' Last Silver
- **Window** 152–164 · **condition** `met_fourteen`, Aske alive, Fourteen ≥ 0 · **NPCs** none (Ferrers speaks after `fourteen_ferrers` or `aske_betrayed`; otherwise Aske, who must be alive).
- **Purpose:** Aske's end; the Fourteen's note.
- **Aske:** the families will pool what's left to buy the note on their castles. She asks the guild either to step back from that sale or to buy it with them and pledge it to burning. *"We'll stay out of that sale."* → the Fourteen win `note_aske` unless outbid by more than 50%. Sets `aske_pledged`. · *"We'll buy it with you."* → the guild pays half; the note is the Fourteen's and counts for the Crown bloc. Sets `aske_pledged`. Fourteen +10. · *"We're bidding for ourselves."* → Aske −15.
- **Ferrers** (after `fourteen_ferrers` or `aske_betrayed`): he asks the guild to buy the note and sell it to him after. *"Agreed."* → the guild buys it and sells it on at cost (Fourteen +10). Sets `ferrers_deal`. · *"No."*
- If `aske_castle_lost`, Aske wants the note to get the castle back: the text says so; the choices are the same.

#### 74 `lender_bloc` The Lender's Offer
- **Window** 154–166 · **NPCs** Coster if alive and not ruined or exposed; else Orme (merchant start) or Pruitt.
- **Purpose:** the merchants' road to The Settlement; Coster's end if he is still in office. After `orme_votes_refused`, Orme (merchant start) asks the guild to make up for it: the offer is the same, but refusing costs the lender −6.
- **Choices:** *"We'll vote our notes with you."* → sets `merchant_bloc` (blocked after `notes_promised`, with the reason). · *"Buy one of our notes."* (the guild holds one or more) → the guild sells one note to the lender at what it paid (the gain is the bloc, not the silver). · *"No."*

#### 75 `fenn_free` Fenn's Proposal
- **Window** 160–172 · **NPCs** Fenn.
- **Purpose:** Fenn's end and the Free Realm's door.
- **Gist:** if the Crown's friends hold four notes and burn them, the debt is gone. The realm would be free and poor. After `chain_held`: "While the bank holds the chain, it can collect even if the notes are burned." (plain: Free Realm needs the chain broken).
- **Choices:** *"The guild will put its notes on the fire."* → sets `notes_promised` (blocked after `merchant_bloc`, with the reason). · *"We'll keep our notes."* → sets `notes_kept`. · *"What does the Crown offer?"* (question) → "The Crown will give the guild a seat on the Council." After the question, *"Then we promise."* also sets `guild_seat_offered`.

#### 76 `pask_river` Pask Wants the River Note
- **Window** 152–176 · **condition** Pask alive, `met_mudlarks` · **NPCs** Pask.
- **Purpose:** Pask's end. Her want is a city where the chain doesn't matter.
- **If the guild holds `note_river`:** *"End the tolls."* → the note pays nothing; Mudlarks +20, the lender −10. Sets `tolls_ended`. · *"The tolls stay."* → Pask −20.
- **Otherwise:** she offers what she knows about the note's other bidders (Intel +4 for 40 silver).

#### 77 `college_note_sale` The College Note
- **Window** 156–172 · **condition** `note_college` has been sold · **NPCs** none (Plaice while he is alive, else the Master Assayer; Mirela also speaks in the Arcanist start).
- **Purpose:** Plaice's end; pays off the Arcanists and the Kiln.
- **Gist:** the Assay Office wants the college under its license. The college wants its note canceled. After `college_tests`, the college owes the guild (the stillroom report).
- **If the guild holds it:** *"Give the college to the Assay Office."* → the Assay Office goes dormant as a rival for good (it has what it wanted), Plaice +20. Sets `college_to_assay`. · *"Cancel the college's note."* → Arcanist recruits arrive one level higher. Sets `college_freed`. · *"Keep collecting."* → +20 a week.
- **Otherwise:** the holder decides; the scene is Plaice's report with *Continue*.

#### 78 `mayne_last` The Ninth's Last Muster
- **Window** 164–176 · **condition** Mayne alive · **NPCs** Mayne.
- **Purpose:** Mayne's end. Article nine disbanded the Ninth; a Free Realm voids it.
- **After `chain_broken`:** Fenn will ask the Council to make the Ninth a Crown regiment again if the treaty is torn up. Mayne asks the guild to back the petition. *"We'll back it."* (Influence 3) → sets `ninth_petition`. · *"No."* → Mayne −10.
- **After `chain_held` and `ninth_bank`:** the Ninth are the bank's garrison. Mayne asks for nothing; the scene is his goodbye, with *Continue*.
- **After `chain_held` without `ninth_bank`:** the Ninth are still a free company. Mayne asks the guild to hire them for a year (−200 silver: the Ninth become a pact ally for 24 weeks, Mayne +10) or to let them go to the coast (*Continue*; the Ninth's rival goes inactive).

#### 79 `brune_last` Saint Oda's Accounts
- **Window** 166–178 · **condition** `met_oda`, Brune alive · **NPCs** Brune.
- **Purpose:** Brune's end.
- **Gist:** the almshouse owes the lender for three winters of firewood.
- **Choices:** *"We'll pay it."* → −200 silver, Saint Oda's +15. Sets `oda_debt_paid`. · *"Put it on the settlement table."* → sets `oda_on_table` (forgiven in the Settlement and the Free Realm; the almshouse closes in the Bought Crown). · *"We can't."* → Saint Oda's −8.

#### 80–83 The backers' last beats (minor, 150–176)
Each backer offers to put money into one note with the guild. If that note's sale is lost, the money comes back. If the guild's notes end in the bank's hands (the Bought Crown), the backers lose it, and the epilogue says so.
- **80 `vets_note`** (Gil): the old soldiers' savings, 300 silver toward any one bid (150 after `vets_shut`). After `vets_home` Gil opens: "You told us to stay home, so we still have our savings." and offers 400. Sets `vets_invested`.
- **81 `orme_note`** (Orme): he wants `note_forests` for his sheep runs. *"Step back from that sale."* → +200 silver. Sets `orme_forests`. · *"Bid together."* → he pays half; the note is the guild's but its timber discount is his. Sets `orme_partner`.
- **82 `coop_note`** (Nan Tolley): the co-op wants `note_mills` (the mills employ porters); 150 silver toward it (100 after `coop_fund_refused`: the co-op remembers). Sets `coop_invested`.
- **83 `college_backer_note`** (Mirela, or Amos after `college_amos_fined` brings him back from Port Anselm): 100 silver toward `note_college` if the guild will cancel it. Sets `college_invested`.

#### 84 `settlement_table` The Settlement (**braid and finale**)
- **Window** 184–190 · **after** `notes_for_sale`, every sale done · no NPCs required.
- **Purpose:** the game's last braid. The holders meet at the Treasury. The text lists who holds each note, the chain, the answer and the seats. The choices depend on what the guild holds; §2.5 is the rule.
- **Sets** exactly one ending fact: `ending_free`, `ending_bought`, `ending_settlement`, `ending_house` or `ending_ruin`; plus one term the guild asked for (§2.5).

#### 85 `epilogue` After the Settlement
- **Window** the week after 84 · no choices but *Continue*.
- **Purpose:** the epilogue (M9): what became of each character, faction, rival and member, by ending. Then the After (§5) begins.

### 2.5 The five endings: exact conditions

The checks run in this order. The first that matches decides.

| # | Ending | Exact condition | When it's decided |
|---|---|---|---|
| 1 | **Ruin (the guild)** | The guild hits game over (bankrupt, license revoked, nobody left) in any act. | At once. The epilogue screen shows Ruin, then the game ends (no After). |
| 2 | **Ruin (the realm)** | From week 97: Unrest at 100 for 6 weeks in a row, or Coin Trust at 0 for 6 weeks in a row. Each week either clock sits at its limit, a warning dispatch says how many weeks are left, as the license warning does today. | At once: the Lower Town burns the Treasury's records and the Council is suspended. Scene `realm_falls` (Continue), epilogue, then the After in a broken city. |
| 3 | **The guild decides** | The guild bloc holds 4 or more notes. Its choice at the table decides: *"The guild keeps the notes."* → **The House of Ledger & Blade**; *"Burn them."* → **Free Realm** (needs `chain_broken`); *"Take them to the table."* → **The Settlement**; *"Sell them to the bank."* → **The Bought Crown**. Rows 4–6 are not checked. | Scene 84. |
| 4 | **Free Realm** | The Crown bloc holds 4 or more and `chain_broken`. | Scene 84. |
| 5 | **The Bought Crown** | The bank bloc holds 4 or more. | Scene 84. |
| 6 | **The Settlement** | Everything else: nobody holds 4, the merchants hold 4, or the Crown bloc holds 4 with `chain_held`. | Scene 84. |

**The guild's choices at the table**

| The guild bloc holds | Choices offered |
|---|---|
| 4 or more | *"The guild keeps the notes."* (House) · *"Burn them."* (Free Realm; blocked without `chain_broken`, with the reason "The bank still holds the chain and would collect anyway.") · *"Take them to the table."* (Settlement, the guild's terms) · *"Sell them to the bank."* (Bought Crown; pays each note's reserve × the answer's multiplier, the price the bank sold at) |
| 1–3 | The ending is already decided by the other blocs. The guild chooses one **term** to ask for: a Council seat for the guild (`term_seat`; free after `guild_seat_offered` in a Free Realm, else needs 2 notes), its loan written off (`term_loan`), or pensions for its members (`term_pensions`: retired members cost nothing, §5.4). |
| 0 | The guild watches. In the Bought Crown it may *"Take the bank's commission"* (the guild becomes the bank's collector in the After) or *"Refuse it"* (Ostrander's −30). |

**Promises.** After `notes_promised`, keeping the notes or selling them breaks the promise: Fenn resigns (status gone), Treasury −30, and the epilogue says so. After `merchant_bloc`, the guild's notes count for the merchants unless the guild breaks with them at the table (the lender −30).

**Every ending is reachable** (§7.3 gives the routes and the sim target for each).
---

## 3. The cast's later scenes

Every Act I character has an arc through Acts II–IV or a deliberate end. A character who dies in a guild war loses their later scenes (`npcs` on each beat); the table says what happens instead. Scene numbers refer to §1 and §2.

| Character | Want (CAST-PROPOSAL) | Act II | Act III | Act IV and end | If dead or gone early |
|---|---|---|---|---|---|
| **Vorn** | A quiet, profitable collection | 32 *The Next Treaty*; 45 (sell) or 51 (default) | Roelofs takes her office. 57 (stands behind him); 59 *Vorn Warns the Guild* | 70 *The Bank Is Selling*. **End:** after `vorn_leaving` she works for the largest holder (the guild's factor in the House ending, Roelofs' clerk in the Bought Crown). After `vorn_reported` she was moved to a clerk's desk in Act III and speaks only in her epilogue line. | Can't die (§5d). |
| **Fenn** | Keep paying long enough for something to change, and stay decent | 31, 42, 52 (default) | 67 *Fenn Asks for the Chain* | 75 *Fenn's Proposal*. **End:** stays Lord Treasurer in the Free Realm and the Settlement; resigns in the Bought Crown or if the guild breaks `notes_promised`. | Not a war target. |
| **Marta** | Keep the firm on top after she's gone | 33 *Marta Asks a Question*; 53 *Marta Steps Down* | — | **End:** retires to the coast in 53 (status gone). One epilogue line. | Killed in a war: Isbet runs the firm (existing); 33 and 53 don't fire. |
| **Isbet** | Run the firm her own, colder way | 33, 53 | 65 *Isbet Makes an Offer* (heads the Hobbs, or collects for the bank) | 72 *Isbet Proposes a Partnership*. **End:** in the guild's bloc (`isbet_partner`), in the bank's, or gone (reported to Roelofs in 65, version B). | Killed: Marta hands the firm to Wren (33's short version). |
| **Wren Hobb** (new tracked id, named in CAST-PROPOSAL) | Run the firm her mother's way | 33 (named), 53 (runs the firm after `heir_wren`) | Her pact against the company (`wren_pact`) | An independent bidder in the note sales; sells to the guild at fair prices while her attitude is 10 or more. | A war target only while she runs the firm. |
| **Dagny** | Fair wages and bread for the docks | 41 *The Porters Stop Work*; 48 (tax) | 61 *The Porters Have No Work*; 62 *Dagny's Warning*; the porters at the chain | **End:** in the Free Realm and the Settlement she takes one of the Lower Town's Council seats (epilogue). After `strike_broken` she never speaks to the guild again (said in 56): no later scene, braid option or warning uses her. | Can't be a war target. |
| **Coster** | Honest weights and to come out richer | 40 *Coster Sells the Lender's Votes*; 50 (debase) | — | 74 *The Lender's Offer* if he is still in office. **End:** ruined (`coster_ruined`), owned, or the lender's bidder. | Gone after `coster_exposed` (Act I): Orme or Pruitt speak for the lender. |
| **Brune** | Keep the almshouse open | 47 (tax); the braid's speaker | 63 *Fever in the Lower Town* | 79 *Saint Oda's Accounts*. **End:** the almshouse open or closed by ending and `oda_on_table`. | Can't die. |
| **Pask** | A city where the chain doesn't matter | 40 (brings the receipt); 55 *Pask Counts the Bank's Ships* | 60 *The Buried Channel* | 76 *Pask Wants the River Note*. **End:** after `tolls_ended` or `chain_broken`, the low-tide market is made lawful (epilogue). After `channel_sold` she left in Act III. | Can't die. After `pask_reported` none of her later scenes fire; the epilogue says the Mudlarks went upriver. |
| **Mayne** | Pay for his men, and the winning side for once | 54 *Mayne Is Offered the Bank's Money* | At the chain with the company or the city | 78 *The Ninth's Last Muster*. **End:** a Crown regiment again (`ninth_petition` in a Free Realm), the bank's garrison, or a free company still. | Killed: the Ninth broke up (existing). |
| **Plaice** | No magic in Varrow he hasn't licensed | 49 (debase) | 66 *The Bank Wants Bars* (other answers) | 77 *The College Note*. **End:** the Office takes the college (`college_to_assay`), or keeps licensing. | Killed: the new Master Assayer speaks in 49, 66 and 77. |
| **Aske** | Keep her family's name and something to pass on | 38 *The Fourteen Split*; 46 (sell) | 64 *The Company at Aske* | 73 *The Families' Last Silver*. **End:** castle kept, lost, or bought back with the note. | Can't die. After `aske_betrayed` Ferrers speaks for the Fourteen; Aske appears only in 46's dispatch and 73's text. |
| **Jory** | (the hall's clerk) | Remarks, including on the vote and the strike | Remarks on the blockade's prices | **End:** the epilogue's last line is his remark. In the After he retires the first time the guild retires a member (§5.4) and hands the ledger to a clerk the player names. | Can't die. |
| **Gil Hendry, Tobin Moss** | Their back pay well spent | 34 *The Old Soldiers Count Heads* | At the chain (`vets_ready`) | 80 *the old soldiers' savings*. **End:** epilogue line by ending. | — |
| **Matthias Orme** | Favors owed and paid | 35 *The Lender's Votes*; speaks in 40 and 50 | Wool convoy contract (after `orme_votes_bought`) | 74 (merchant start), 81. **End:** epilogue line. | — |
| **Nan Tolley** | The co-op's money spent on "us" | 36 *The Strike Fund* | — | 82. **End:** epilogue line. | — |
| **Mirela Dask, Amos Kettering** | Proof (Mirela); a living (Amos) | 37 *Mirela Weighs a Penny* | Her figures in 49 and 66 | 77, 83. **End:** epilogue line. | — |
| **Ansel Fell** (minor) | — | On the picket (41) after `ansel_freed` | — | Epilogue line if freed. | — |

**New main characters** (Appendix B has the alternatives and the reasons):

| Id | Character | Who | Voice | Scenes |
|---|---|---|---|---|
| `roelofs` | **Augustin Roelofs**, Ostrander's | A partner sent from the bank's head office to run the collection | Courteous and unhurried; talks in dates, terms and percentages; states consequences instead of threatening | 57, 59 (mentioned), 64, 67, 70 (if Vorn is gone). End: recalled when the bank's head office fails (Settlement, Free Realm), or stays as the realm's real Treasurer (Bought Crown). Not a war target: he never leaves the bank's office without the company. |
| `sallis` | **Captain Hanne Sallis**, Sallis's company | The captain of the foreign company the bank hires | Quiet and exact about contracts; judges the guild's people like a buyer | 58, the chain. A war target (M6): killing her breaks the company. End: leaves after `chain_broken`, garrisons after `chain_held`. |
| `ferrers` | **Lord Simon Ferrers**, the Fourteen | Head of the families who would rather pay the bank than lose their land | Formal and proud; talks about land and what a family owes its tenants | 38 (version B, or named in A), 46 (named), 73 (after `fourteen_ferrers`). End: keeps his castles in the Bought Crown and the Settlement. |

---

## 4. Council seats

**Decision: the Council keeps nine seats. Seats can change hands, and three story outcomes move them. The Fourteen can gain two seats and Saint Oda's one; the Mudlarks never sit.**

### 4.1 Reasoning

- **Nine stays nine.** The existing Council (`politics/council.ts`) counts seats and passes a decree on a simple majority; nine seats with no abstentions can't tie. Keeping the total fixed means every gain is someone else's loss, which is what makes the Council a battleground. The Council panel stays short enough for a phone: at most six seat-holders appear, and usually four.
- **The Fourteen: two seats, bought from the bank (scene 38).** The Codex already says the bank's two seats were taken from an alderman who owed it money, and STORY §2 calls them a sore point. Seats that were bought can be sold. Aske buying them back is a payoff for saving her plate in Act I, the clearest way to change the Answer vote, and a real cost to the bank. It also matches how the owner decides: story choices matter later, and backers' and characters' threads pay off (DECISIONS, "Design taste").
- **Saint Oda's: one seat, only if the church blesses the household tax (scene 47).** The Crown would only give the church a vote to buy its help with the Lower Town. That puts Brune's want (keep the almshouse open) against her preaching, which is the cost CAST-PROPOSAL asks of every character. In the other answers the church has a voice through Brune (the braid, scene 44), but no vote.
- **The Mudlarks: no seat.** Pask wants "a city where the river chain doesn't matter" (CAST-PROPOSAL). A seat on the Council that voted the tolls would contradict her. Their lever is the river: the buried channel (60), the chain (68) and the river note (76).
- **The bank can gain a seat by the sell answer** (one of the Treasury's), and lose its two in the default answer (scene 52). Both follow from what the answer means.

### 4.2 Every seat change

| Trigger | From | To | Seats after (T / L / O / LT / Fourteen / Oda) |
|---|---|---|---|
| Start | — | — | 3 / 2 / 2 / 2 / 0 / 0 |
| `seats_bought` (38) | Ostrander's 2 | the Fourteen 2 | 3 / 2 / 0 / 2 / 2 / 0 |
| `answer_sell` (44) | the Treasury 1 | Ostrander's 1 | 2 / 2 / 3 / 2 / 0 / 0 (or 2 / 2 / 1 / 2 / 2 / 0 after `seats_bought`) |
| `oda_seat` (47) | the Treasury 1 | Saint Oda's 1 | 2 / 2 / 2 / 2 / 0 / 1 (or with the Fourteen) |
| `answer_default` + `seats_fourteen` (52) | Ostrander's 2 | the Fourteen 2 | 3 / 2 / 0 / 2 / 2 / 0 |
| `answer_default` + `seats_lowertown` (52) | Ostrander's 2 | the Lower Town 2 | 3 / 2 / 0 / 4 / 0 / 0 |
| `answer_default` + `seats_empty` (52) | Ostrander's 2 | vacant | 3 / 2 / 0 / 2 / 0 / 0, with 2 vacant (they count as abstaining; a tie fails the decree) |
| `term_seat` (84) | the vacant seats, else the bank's, else the Treasury's | the guild 1 | — (the After only; the guild votes its own seat each season) |
| Endings (§5.1) | as listed there | | |

New seat-holders vote on ordinary decrees too. Each new decree lists positions for the Fourteen and Saint Oda's; the existing eight get them in the same PR as M1 (the Fourteen: against anything that taxes land or helps the bank; Saint Oda's: for the Bread Dole and the Usury Cap, against Collectors' Licenses).

---

## 5. After the ending

Kept to what can be built and tested. The After is the sandbox the design document promised ("After an ending, Sandbox mode continues", DESIGN §3).

### 5.1 What each ending changes in the world

Applied once, by the epilogue (M9). All are state changes the existing systems already read.

| Ending | Factions and seats | Clocks | Economy | Rivals | Story |
|---|---|---|---|---|---|
| **Free Realm** | Ostrander's leaves the Realm screen (its contracts stop; its seats go vacant, then to the Fourteen and the Lower Town). Treasury +20. | Late payments and Leverage are retired (hidden, fixed at 0). Unrest −30. | Prices +10% for 48 weeks (a poor realm), then normal. | Sallis's company is gone. After `ninth_petition`, the Ninth become a Crown regiment: inactive as a rival, and the Treasury posts work for them. | Pask's market lawful after `tolls_ended`. |
| **The Bought Crown** | Ostrander's takes the Treasury's seats (O 5, T 0). Fenn is gone. | Leverage fixed at 100. Unrest +0.3 a week. | Ostrander's contracts pay 25% more. The guild license costs 20 silver a week. | The company stays as a garrison (a rival at feud 30 if the guild refused the commission). | After *"Take the bank's commission"*, a monthly scene: collect from a named debtor or let them off (storyline template, §5.2). |
| **The Settlement** | Seats as at the table, plus the guild's if `term_seat`. | Late payments set to 40; the Crown's payment days continue, at half the old drift. | The Settlement decree is permanently in force: loan interest −25%, supplies +5%. | The company leaves. | The guild's term applies. |
| **The House of Ledger & Blade** | Ostrander's leaves. The guild takes one seat (from the bank's or the vacant). Every faction remembers the guild as its creditor: Lower Town −10. | Late payments become *what the Crown owes the guild*. | Each Crown's payment day is a scene (§5.2, the `payment_day` template): take the payment in full (+400 silver, Unrest +6), take half (+200), or let it slide (Treasury +8, nothing paid). | Every active rival's aggression +0.2: they resent a guild that owns the realm. | — |
| **Ruin (the realm)** | The Council is suspended for 24 weeks (no agendas). The Lower Town committee issues guild licenses. | Unrest set to 70 and falling 1 a week; Coin Trust set to 20. | Prices ×1.3 for 24 weeks. | Unchanged. | — |
| **Ruin (the guild)** | — | — | — | — | Game over: the epilogue, then the title screen. |

### 5.2 Generated multi-week storylines

A small template system for After-play, so the world keeps producing short stories with the same rules as the scripted ones.

- **State:** `storylines: { active?: { template: string; roles: Record<string, string>; step: number; nextWeek: number }; done: { template: string; outcome: string; week: number }[] }`.
- **A template** is data in `data/storylines.ts`: `{ id, title(roles), needs(s), roles: RolePicker[], steps: StepDef[], outcomes: string[] }`. A role picks a real thing from state: a faction, a rival, a site, a member or a named character who is alive. A step is an `EventDef` (text and choices as functions of state and roles) with a gap in weeks before it (`[min, max]`). A step's choice can end the storyline with an outcome, unlock a contract, or move to the next step.
- **Rules:** one storyline at a time. A new one starts 4–8 weeks after the last ends, chosen by weight from those whose `needs` hold and that haven't run in the last 48 weeks. Outcomes are stored in `storylines.done`, not as story facts, so the FACTS register stays the scripted story's. Templates may read facts and the ending.
- **Six templates to start:**
  1. `debt_sold_on` A Debt Changes Hands: a rival buys a faction's debt and squeezes it; the faction asks the guild for help (3 steps).
  2. `heir_runs` The Heir Runs Off: a Fourteen family's heir leaves with the plate; find, return or keep (3 steps; Drover's Road).
  3. `new_seam` A New Seam: a vein is found in the Kell mines; a race against a rival (2 steps and a contract).
  4. `fever_season` Fever Season: Sink fever in the Lower Town; salts, the almshouse, the price (3 steps).
  5. `guild_folds` A Guild Folds: a small licensed guild goes under; its people for hire, its debts for sale (2 steps).
  6. `payment_day` The Crown's Payment Day: only in the House ending (above), or as the bank's collector in the Bought Crown; recurring every 12 weeks.
- **Tests:** the story checker gets a storyline pass. For each template and every role binding it can make over 200 seeded worlds, it walks every choice: every step reachable, every outcome reachable, no unfilled placeholder, no role pointing at someone dead, and every step offers a choice the player can afford.

### 5.3 Player-chosen Ambitions

- **When:** at the epilogue and then every 48 weeks, the player picks one of three offered Ambitions. One is active at a time.
- **Data:** `AmbitionDef { id, title, text, available(s), progress(s): { have, need }, weeks, reward: DateStakes }`, reusing the Dates' stakes type. Progress shows on the Hall screen like a Date.
- **Failing** costs Renown −3 and nothing else. **Meeting** one pays its reward and adds a line to the guild's record.
- **Ten to start:** Raise a second Legend · Clear every site's boss · Hold the river note (or any two notes, if the notes still exist) · Pay off every loan · Win five Council votes · Keep Unrest below 40 for a year · Have the Lower Town, the Treasury and Saint Oda's all at 40 · Bring every member home from ten expeditions in a row · End a guild war with a truce, not a killing · Retire a member at level 5.
- **Tests:** each Ambition's `progress` is a pure function; a test builds a state that meets it and one that doesn't.

### 5.4 Retirement and legacy

- **Who can retire:** any member at level 4 or more, or with 20 or more missions, or who joined 120 or more weeks ago. Only in the After (the scripted story needs the roster as it is).
- **How:** from the member sheet, *Retire*, with confirmation. The guild pays a pension of 50 silver per level (a spend, so it asks for confirmation; free after `term_pensions`). The member's status becomes `retired` (a new `MemberStatus`, counted as gone everywhere `left` is).
- **Legacy, by what they were:**
  - A **Legend** leaves a *hall tradition*: their signature ability at half strength for the whole guild, for as long as the hall stands. At most three traditions.
  - Anyone else leaves a *teacher*: recruits of their profession arrive with +1 to that profession's main attribute, for 48 weeks. Teachers don't stack: a second teacher of the same profession restarts the 48 weeks.
- **Record:** retired members stay in a *Retired* list on the roster with their feats; street talk can name them.
- **Without a pension** (choosing *Retire without a pension*): every member's loyalty −10.
- **Tests:** retirement removes the member from every roster count and check; the tradition's effect applies and caps at three; the pension spend asks for confirmation (UI test).

---

## 6. New mechanics

Each piece is small, deterministic and testable on its own. Every one that changes `GameState` bumps `SAVE_VERSION`, adds a `migrateSave()` step and a migration test (CLAUDE.md, "Saves").

### M1. Seats as state
- **Built in act2-1.** `council.seats`; `moveSeats`, `seatHolders`, `holderName` in `politics/council.ts`; `EventEffect.seat`. Decree positions are by faction (missing = undecided). The `guild` holder votes the guild's declared stance; `vacant` seats abstain. Ostrander's seats abstain on a decree marked `debt` after `seat_audit_passed` (the Grain Levy, Less Silver in the Penny, the Licensed Guilds Tax, Sale of the Crown Mills, the Chain Levy) as well as on the Answer.
- **Shape:** `council.seats: Partial<Record<SeatHolder, number>>` where `SeatHolder = FactionId | 'vacant' | 'guild'`. Replaces the `SEATS` constant; `tally`, `lobby`, `rivalLobbying` and the Council panel iterate the holders with seats. Decrees get positions for every faction (missing = 0).
- **Effect:** `EventEffect.seat?: { from: SeatHolder; to: SeatHolder; n: number }`.
- **Migration:** an old save gets the start table.
- **Tests:** seats always sum to 9; vacant seats abstain; a tie fails a decree; every row of §4.2 applied in turn.
- **Interactions:** factions (new seat-holders gain and lose standing from votes like the old four); rivals (the Hobbs lobby any seat-holder); economy (none directly); Legends and expeditions (none).

### M2. The Crown's Answer: a story vote with four options
- **Built in act2-1** (`politics/answer.ts`, the Council panel's *The Crown's Answer* card). The shape gained `base` (for standing after the vote), `follows` and `fixed`; the result is kept in `council.answerResult`. The *Council Votes* Date counts backing the winning answer.
- **Shape:** `council.question?: { id: 'answer'; options: AnswerId[]; positions: Partial<Record<SeatHolder, AnswerId | 'none' | 'abstain'>>; steps: Partial<Record<SeatHolder, number>>; locks: Partial<Record<SeatHolder, AnswerId[]>>; player?: AnswerId; voteWeek: number }`.
- **Rules:** posted in week 67 with the base table of §1.2; one lobby per seat-holder per week (the existing rule), Influence only, rising cost per step (§1.2); each lobby adds a step, and a holder moves to the guild's option when its steps reach its requirement (Treasury 3, 2 after `fenn_heard`, 1 with `fenn_ally`; others 1). Locks block a move with the reason shown (`Btn` `blocked`). Lobbying closes at the end of week 71. The Hobbs lobby for sell by §1.2's rule, only while active. Resolution at the end of week 72: plurality, the Treasury's option breaks ties. Sets the answer fact and the guild's won/lost fact; applies §1.1.
- **Tests:** passive play always sells (property test over the §7.1 base combinations); each cheapest route in §7.1 wins; locks hold; ties go to the Treasury; a declared option with `vorn_carry` sets `vorn_promise_broken`.
- **Interactions:** factions (won and lost votes move standing as decrees do); rivals (the Hobbs lobby; Wren's Hobbs don't); economy (§1.1's effects); Dates (*The Council Votes* counts backing the winning answer); Legends and expeditions (none).

### M3. The Crown's payment days and the clocks after Act I
- **Problem found:** in today's game (sim, 150 careful-bot games), Late payments has a median of 87 at week 48 and is pinned at 100 by week 72, Leverage reaches 100 by week 72, and Unrest by week 96. Nothing happens at 100. Act II needs clocks that still move.
- **Rule (as built; balance-long v0.20.1 and act2-1 v0.21.0):** from week 60, on the last week of each season, the Crown pays if Late payments is below 62: Late payments −8, Coin Trust +2; otherwise it misses: Leverage +4, Unrest +3. Each is a dispatch. Every payment day is stored in `crownPayments: { week: number; paid: boolean }[]` (for the epilogue and the path auditor). After `answer_default`, payment days stop and Late payments stays at 100. (The first draft had week 36, a threshold of 75, −12 and Leverage +6; balance-long measured and changed them.)
- **Drift retune (as built):** from week 49, Late payments drifts +1.4 a week (the extra drift after `silver_lost` ends with year one), and every clock relaxes 6% of the way to its resting level each week (Late payments, Leverage and Unrest from above, Coin Trust from either side). Resting levels: Late payments 50, Leverage 40, Unrest 45, Coin Trust 40, moved for good by the Answer (§1.1). All in `core/tuning.ts`.
- **Tests:** a payment day pays below 62 and misses at 62 or more; payment days are recorded; none after default; each answer's resting levels outlast a season; the sim's clock medians land inside §8.3 (`tests/later-years.test.ts`).
- **Interactions:** factions (Leverage and Unrest already drive board weights and street talk); economy (Coin Trust drives prices); the Council (decree weights read the clocks); rivals, Legends, expeditions (none).

### M4. Act-aware helpers
- `fennTrust(s)`, `fennLean(s)`, `chainStrength(s)`, `noteBlocs(s)`: pure functions of facts and state, exported for the scenes, the path auditor and tests. No state.
- **Built in act2-1:** `fennTrust` and `fennLean` (`politics/answer.ts`), and `answerSetup`, which turns the facts into each seat-holder's starting place on the Answer. `fennLean` reads *Sale of the Crown Mills* from the Council's history, so it needs no fact. `chainStrength` needs Act III's facts and is built in act3-3; `noteBlocs` needs the notes (M8) and is built in act4-1, as §9 lists.
- **Facts the engine reads before a scene sets them.** The Council reads levers (`advice_*`, `strike_*`, `coster_*` and others) whose scenes come in act2-2 to act2-5, and sets the `answer_*` facts in week 72, past the story checker's 30 weeks. They are registered now and listed in `PENDING_FACTS` (`data/facts.ts`), which the story checker doesn't count as unused. Each PR that adds a scene setting one removes it from the list; a test fails if a pending fact is set in the checker's games.

### M5. The river
- **Shape:** `river: 'open' | 'closed'` (default open).
- **Rules while closed:** supplies ×1.4, materials ×1.25 (applied like a decree's mods); Port Anselm and the Saltfens: +1 road week each way and a `blockade` danger tag (a new tag: Endurance, and a chance the bank's tidewaiters stop the squad); Ostrander's contracts ×1.25; Unrest +0.3 a week. `channel_open` halves the price rises and removes the road week and tag for the guild. `pask_warned` holds the old supply price for 4 weeks; `fenn_warned` halves the first Unrest jump when the chain closes.
- **Tests:** price multipliers; road weeks; the channel's halving; opening the river restores everything.
- **Interactions:** economy (the main sink of year 3); expeditions (road weeks, a new danger and its counters: a Scout or Infiltrator gets past the tidewaiters); factions (Unrest); the Mudlarks (their perk, 10% off supplies at 20+, stacks with the channel); rivals (none directly).

### M6. A fourth rival: Sallis's company
- **Shape:** `RivalId` gains `'company'` (inactive until scene 58). Taste: fighting work; aggression 0.7 against `side_city`, 0.4 against `side_none`, and a standing pact with `side_bank` guilds.
- **War:** feuds, operations and their moves work as for the other three. Killing Sallis (open war, a leader kill) breaks the company: inactive, and the bank side's chain strength −2. Feud starts at 30 after `side_city`.
- **Tests:** activation; pact under `side_bank`; a leader kill; it goes inactive after `chain_broken` (if Sallis alive) and stays after `chain_held`.
- **Interactions:** rivals and wars (the war targets in §8.4 apply); the Council (it doesn't lobby: it's foreign); economy (it contests fighting work, so the board thins in year 3); Legends (a Renowned member is a likely poaching target, as with the Ninth); expeditions (it waits on the road home like the others).

### M7. A bespoke story site: the chain house
- Three zones (the river stairs, the toll house, the winch room) built like the other sites (`expeditions/data/content.ts`), with its own lines under `key:chain`. No boss for the bank side's defense (the goal is to hold the winch room); for the city side, the boss is Captain Sallis's guard at the winch that raises the chain if she is alive (a person; can't be talked down), else the bank's tidewaiters.
- The braid's ally score becomes `foeScale` (§2.2, 68).
- **Tests:** the dive runs at each foe scale; the channel route skips the stairs zone; the "burn the winch that raises the chain" route uses fire.

### M8. The notes
- **Shape:** `notes: Record<NoteId, { holder: NoteHolder; paid: number }>`, `noteSales: { schedule: NoteId[]; next: number; bids: Partial<Record<NoteId, number>> }`. `NoteHolder = 'ostranders' | 'guild' | 'crown' | 'weighhouse' | 'fourteen' | 'hobbs' | 'isbet' | 'bank_proxy'`.
- **Sales:** one every 4 weeks from week 152 in the schedule's order. The guild places a sealed bid (confirmation, as every spend). AI bids: `min(budget left, reserve × multiplier × appetite × (1.0–1.4 from the rng))`. The highest bid wins; a tie goes to the guild if its Ostrander's standing is higher, and between two AI bidders to the earlier in the bidder list above. Unsold notes stay with the bank. Notes the bank keeps back count as `paid` = reserve × the answer's multiplier.
- **AI budgets (starting values for the balance session):** the lender 3,000 (−1,000 after `coster_ruined`, +1,000 after `merchant_bloc`); the Fourteen 1,500 (+1,000 if `aske_pledged`; 500 after `fourteen_ferrers`, they paid the bank); the Crown 1,500 after `chain_broken` (+500 after `answer_tax`), else 0; Hobb & Daughters and Isbet their rival silver, capped at 2,000 (rival silver is never spent today, so it is about 8,000 by week 152); the bank's proxy 2,500 after `chain_held`, else 1,000.
- **Trading:** after each sale, the guild may make one offer for a note an AI holder owns: the asking price is what they paid × max(1.1, 1.3 − their standing / 250), using the faction's standing, or the rival's attitude for the Hobbs and Isbet. The Crown never sells; the Fourteen never sell `note_aske`. 2 Intel shows a holder's asking price.
- **Interest and perks:** §2.3's table, on each payment day.
- **Tests:** a full sale schedule for each answer and chain outcome; bids and ties; the bloc count (`noteBlocs`) for every row of §2.5; trading prices; the bank keeps back the right notes.
- **Interactions:** economy (the big sink of year 4, and an income); factions (prices depend on standing; scenes 72–83 move notes); the Council (none: notes and seats stay separate, except `term_seat`); rivals (the Hobbs bid with their own silver, so a war that drains them helps the guild); Legends (none); expeditions (the Kell mines and forests notes change pay and prices).

### M9. Endings and the epilogue
- **Shape:** `ending?: { id: EndingId; week: number; term?: string }`. `checkGameOver` writes Ruin (the guild); a new weekly check writes Ruin (the realm) (§2.5, row 2).
- **Epilogue screen** (UI): one line per named character (by ending and their facts), one per faction and rival, one per living or retired member with their best feat, and Jory's remark. Built from data tables so the story checker can verify every combination has text.
- **Tests:** every ending is reachable from a constructed state; every epilogue line fills; the After begins (§5.1) for every ending but Ruin (the guild).

### M10. Retirement, Ambitions and storylines
§5.2–5.4. `MemberStatus` gains `retired`; `ambition?`; `storylines`.

### M11. New tracked characters
`NpcId` gains `wren`, `ferrers`, `roelofs`, `sallis`. Their names join `STORY_NAMES` (with Lotte, Joan and Pruitt) so recruits never draw them. War targets: the Hobbs' leaders become whoever runs the firm. Before scene 53: Marta, then Isbet (as today). After 53: the heir, then the other daughter if she is still at the firm. Isbet working for the bank is never a Hobbs target. Marta retired is never a target. `afterLeaderDies` follows the same list: the firm closes only when nobody at the firm is left, and its dispatch names who closed it. When Marta dies with Isbet alive, it also sets `hobbs_isbet`. Sallis is the company's one leader.

### What this does to systems that already exist

| System | Change |
|---|---|
| Council | Seats as state (M1); the Answer (M2); new decrees and positions (§1.4); a fixed spring agenda in year 2; suspended after Ruin (the realm). |
| Clocks | Payment days (M3); the Answer's resets (§1.1); retired in the Free Realm. |
| Factions | The Fourteen and Saint Oda's may vote; Ostrander's may leave the Realm screen after the ending. |
| Rivals and wars | A fourth rival (M6); Wren may lead the Hobbs; the Hobbs' lobbying stops under Wren. |
| Economy | The blockade (M5); notes (M8); the household tax and the debased coin as lasting mods. |
| Expeditions | The `blockade` danger; the buried channel contract; the chain house site (M7). |
| Legends | The chain and Act IV's contracts are story contracts and carry their fame; a Legend can leave a hall tradition (§5.4). |
| Dates | The existing Dates go on. Act-specific Dates are optional and listed as later work (§9). |
| The guild license | Today the license is lost at Treasury −60 (`turn.ts`). The bank side costs Treasury standing in several scenes (51, 57, 68), so from `side_bank` on, the license is held under the bank's protection: the −60 rule reads Ostrander's standing instead. In the Bought Crown the bank issues licenses for good. The detail line of 57's first choice says so. |
| Story checker | Must reach Act IV's scenes: the 400 random games need to run 192 weeks (or start from constructed mid-game states, §9). |
---

## 7. Path map

For the story-path auditor (`npm run paths`, phase 0) and for the building sessions' tests. Each act lists the fact combinations that matter and what each one produces. §7.4 checks that every route is worth the player's time.

### 7.1 Act II: what each combination of levers produces on the Crown's Answer

Seats: T = Treasury (3), L = the lender (2), O = Ostrander's (2), LT = the Lower Town (2), F = the Fourteen (2, only after `seats_bought`). "Lobby ×n" is n weeks of lobbying one seat-holder, with Influence only: 3, 5 and 7 for the first, second and third step (§1.2). Moving the Treasury without trust costs 15 Influence (8 after `fenn_heard`).

| # | Levers in play | Count before the guild lobbies | Answer if the guild does nothing more | Cheapest way to each other answer |
|---|---|---|---|---|
| 1 | None (no trust, no scenes) | sell 4 (+3 if Fenn leans sell), T's lean 3, default 2 | **sell** | default: lobby T ×3. Tax: lobby T ×3 (unless the lean is tax) + L ×1. Debase: lobby T ×3 (unless the lean is debase) + LT ×1. |
| 2 | Fenn's trust ≥ 3 | as 1, but T follows `advice_*` | the advised answer if it reaches 5, else sell | default: advise it (T3 + LT2 = 5). Tax: advise + lobby L ×1. Debase: advise + lobby LT ×1. |
| 3 | `seats_bought` | sell 2 (L), F 2 on default, LT 2 on default, T 3 | **default** (F + LT = 4 beats sell 2) unless the lean is sell (T3 + L2 = 5) | Tax: T on tax + L ×1. Debase: T on debase + LT or F ×1. Sell: T on sell. |
| 4 | `seat_audit_passed` (O abstains) | sell 2, T 3, LT 2 | **T's lean** (3 beats 2) | Every answer is one or two moves away. |
| 5 | `treaty_exposed` or `coster_ruined` (L undecided) | sell 2 (O), T 3, LT 2 | **T's lean** | As 4. |
| 6 | `coster_owned` or `orme_votes_bought` (L follows the guild) | sell 2 (O), L 2 on the guild's option, T 3, LT 2 | depends on the guild's declared option | Default: L + LT = 4 beats O 2, unless Fenn leans sell (T3 + O2 = 5, the common case after `silver_lost`); then also move the Treasury or silence the bank (39, 44). Tax or sell: L + T. |
| 7 | `strike_joined` (LT follows the guild) | — | — | LT's 2 go to whatever the guild declares (except tax). |
| 8 | `strike_broken` | LT locked on default; L leans tax | **Fenn's lean**: debase (T3 against 2, 2 and 2), tax (T3 + L2), or sell (T3 + O2) | Default: lobby T ×3 (LT is already on default). Sell, if Fenn leans otherwise: lobby T ×3. |
| 9 | Hobbs lobbying | one step a week toward sell on a holder that isn't locked or fixed | — | The guild re-lobbies whomever the Hobbs move. Scene-fixed holders are safe, which is another reason the scenes are worth taking. |

**Built in act2-1: the table checked against the code** (`answerSetup` and `answerTally`, every combination of the levers above with each lean; `docs/reports/path-audit-act2-1.md`). Without the Hobbs, rows 1–8 give the counts and passive answers above. Four corrections:
- **The lender moved to default in one step** (the audit's finding). It is locked only against debase, so in rows 1, 5 and 8, while Fenn doesn't lean sell, one lobby on the lender (3 Influence) won default: L + LT = 4 against O 2 and T 3. **Fixed:** the lender now needs two steps to vote to stop paying (3 + 5 = 8 Influence), still cheaper than the Treasury's three (15). The same single step on sell wins sell in row 8 (L + O = 4).
- **Row 6, sell:** the lender already sits on sell, so L + O = 4 wins with no lobbying.
- **`coster_left`** (the lender locked on sell, §1.2) has no row. With it, tax can't win without the audit or the Fourteen's seats (T 3 against L + O = 4; the Lower Town won't vote for a tax). With `coster_left` and `strike_broken` together, neither tax nor debase can win. With `coster_owned` and `strike_broken` together, debase can't win: the lender won't follow the guild to debase and stays on sell.
- **The Hobbs** moved a holder with none of the guild's steps straight to sell, so one Hobbs step moved the Treasury's three seats unless advice fixed them; the passive results of rows 3, 4, 5 and 8 ended in sell in 350 of 400 seeds. **Fixed:** they now only undo the guild's steps on the Treasury, never move it. They still move the Lower Town, the lender and the Fourteen.
- **`coster_left` closing answers is left for act2-3**, which builds scene 40 and the braid: scene 40's result should say which answers it closes, and the braid's Brune or Vorn moves can reopen them. **Built in act2-3:** *Leave it* says that while Ostrander's two seats vote, a household tax can't win; *open the quays* says the same for a tax or thinner pennies when the lender is already locked; Brune (the lender doesn't vote) and Vorn's words (Ostrander's doesn't vote) reopen both, and paying the aldermen can't move a lender Coster promised to the bank (`tests/act2-3.test.ts`).
- **Built in act2-3: the lender following the guild** (`coster_owned`, `orme_votes_bought`) still needs one lobby step before it votes to stop paying (it holds Crown paper too), so row 6's default costs 3 Influence. Breaking the promise to Vorn costs Ostrander's −25, and backing no answer by the vote breaks it too.

**The braid (44) adds one move on the day:** LT (Dagny), L to abstain (Brune), F (Aske), O to abstain (Vorn's words), or L for 300 silver. A guild one seat short on the day can still win if it built one of these in Acts I–II.

**What each answer leads to** (Act III's opening state):

| Answer | Seats after | Clocks | Chain closes | Notes in Act IV |
|---|---|---|---|---|
| sell | O +1 from T | Late payments −35, Leverage +15 | 100–106 (cheap for the bank) | bank keeps `note_crown`; ×1.25 |
| tax | Oda +1 from T (if `oda_seat`) | Late payments −25, Unrest +15 and rising | 100–106 | ×1.0 |
| debase | — | Late payments −30, Coin Trust −25 | 100–106 | ×0.85 |
| default | O's seats to F, LT or vacant (52) | Late payments frozen; Coin Trust −10 | 97–98 (hardest) | ×0.6 |

### 7.2 Act III: side × the chain

| Side | Allies built (typical) | Strength (city : bank) | Guild's part | Likely result | What it costs or gains |
|---|---|---|---|---|---|
| `side_city` | `vets_ready`, `ninth_ours`, porters, `channel_open` | 7 : 3 | leads (`chain_lead`) | `chain_broken`, foes at ×0.75 | Ostrander's −30; Treasury and Lower Town +15; Free Realm reachable |
| `side_city` | none; `ninth_bank`; the Hobbs with the bank | 2 : 6 | leads | foes at ×1.32; failure likely → `chain_held` | Members can die; Free Realm closed; the bank's bloc keeps `note_river` |
| `side_city` | some | 4 : 4 | supports (`chain_support`) | medium route; even fight | Half the standing; no Legend-making fight |
| `side_bank` | `chain_guard`, `sallis_split` | 2 : 5 | holds (`chain_hold`) | `chain_held` | +500 silver, Ostrander's +25; the Lower Town and the Treasury −20; Free Realm closed |
| `side_bank` | the city built many allies anyway (Unrest ≥ 60, `war_levy`) | 5 : 4 | holds | foes at ×1.08; may fail → `chain_broken` | The bank pays less; Ostrander's −10 |
| `side_none` | — | computed | sits out | the stronger side wins | −10 with the winner, −5 with the loser; no notes discount, no fame |
| any | Sallis killed in a war | bank −2 | — | the city usually wins | A guild war buys the city its river |

### 7.3 Act IV: blocs → endings

| Typical route | Notes at the table (guild / bank / Crown / merchants / independent) | Ending |
|---|---|---|
| sell, `chain_held`, the guild passive | 1 / 4 (bank kept 2 + Isbet 2) / 0 / 2 / 0 | **The Bought Crown** |
| default, `chain_broken`, the guild rich and buying | 4 / 0 / 1 / 1 / 1 | guild's choice: **House**, **Free Realm** (allowed: chain broken), Settlement or Bought Crown |
| tax, `chain_broken`, `notes_promised`, `aske_pledged` | 2 (promised) / 1 / 1 + 1 (Aske) / 2 / 0 | Crown bloc 4 → **Free Realm** |
| debase, `chain_held`, `notes_promised` | 2 (promised) / 2 / 0 + 1 / 2 / 0 | nobody 4 → **The Settlement** |
| tax or debase, `chain_broken`, `merchant_bloc` | 2 / 1 / 1 / 2 + 2 / 1 | merchants 4 → **The Settlement** (the lender's terms) |
| guild 4+, `chain_held` | 4 / 2 / 0 / 1 / 0 | House, Settlement or Bought Crown (burning is blocked, with the reason) |
| Unrest at 100 for 6 weeks in Act III or IV (tax, the fever failed, the porters unpaid) | — | **Ruin (the realm)** |
| the guild bankrupt or disbanded | — | **Ruin (the guild)** |

**Each ending's reachability and its sim target** (§8.6): The House needs 4 notes, which a careful guild reaches with a scene ally or the default answer's low prices. The Free Realm needs the chain broken and four notes in friendly hands. The Bought Crown is the drift of a passive or bank-side game. The Settlement is the common middle. Ruin needs neglect or bad luck in the war year.

### 7.4 Is every route worth the player's time?

**No false choices.** Every choice in §1–§2 changes at least one thing a later scene, the Council, the chain or the notes reads, or it costs or pays something immediately. Checked pair by pair; the ones that looked weak were fixed in this draft:
- Scene 31's third choice ("The guild will speak when the Council votes") pays almost nothing; it is the choice to keep the guild's squads free. That is a real choice because the count is a contract that takes a squad off the board.
- Scene 55's two paying choices differ: buying the count protects the guild's own prices, telling Fenn protects the Lower Town (halves the first Unrest jump).
- Scene 58's poaching offer sets no fact but moves a member and the feud.
- Scene 70 is informational (its choices are questions) and then closes; it is not presented as a decision.

**Losses that mean something.**

| Loss | What it costs later |
|---|---|
| `count_failed` | One less point of Fenn's trust; the Treasury −3. |
| `seat_silver_lost` | The bank keeps its seats; the Fourteen can't vote; the Aske note's sale is harder (the families spent their silver). |
| A lost Answer vote (`answer_guild_lost`) | The answer the guild fought becomes the shape of Act III; Renown −1; the guild faces the bank with the factions it beat resenting it. |
| `aske_castle_lost` | Aske wants the note to win it back; the Fourteen's men are missing at the chain. |
| `channel_failed` | Full blockade prices for the rest of the act; the Mudlarks are missing at the chain. |
| `fever_salts_failed` | Unrest +10, which pushes toward Ruin (the realm) on a tax route. |
| `chain_held` (city side) | Free Realm is impossible; the bank keeps the river note. |
| Losing a note sale | The bloc count shifts; backers' money returns, so the loss is the note, not the silver. |

**Every route has a payoff someone else's route lacks.** Sell gives the guild the richest bank work; tax gives the church a vote and the Lower Town a grievance the guild can champion; debase gives Plaice and the Arcanists their moment and cheaper notes; default gives the hardest war and the clearest road to a Free Realm.

---

## 8. Balance intent (years 2–4)

Consistent with DECISIONS.md's year-1 targets. The building sessions tune against these; the balance reviewer checks them. A four-year sim (`npm run sim:arc`, new in act2-1) reports every number below.

### 8.1 What the sim shows today (measured for this design, 150–200 careful-bot games, main at `6bab123`)

| | Week 26 | Week 48 | Week 72 | Week 96 |
|---|---|---|---|---|
| Survived | — | ~70% | — | 68% (passive bot) |
| Median silver | 669 | 1,871 | 5,420 | 8,322 |
| Median net a week (last 12 weeks) | +17 | +62 | +143 | +118 |
| Late payments, median (p90) | 58 (69) | 87 (100) | 100 (100) | 100 (100) |
| Leverage, median | 50 | 74 | 100 | 100 |
| Unrest, median | 39 | 59 | 83 | 100 |
| Coin Trust, median | 50 | 45 | 37 | 29 |
| `silver_lost` share at week 48 | | 73% | | |

So today: once a guild survives year 1 it almost never dies in year 2 (68% to week 96 against about 70% to week 48), it grows rich with nothing to spend on, and the Debt clocks are pinned at their limits before Act II's vote. All three are fixed by the targets below.

### 8.2 Survival (careful bot)

| Year | Target | Why |
|---|---|---|
| 1 | 65–75% (unchanged) | DECISIONS.md. |
| 2, given year 1 survived | 88–94% | The Answer's costs (the tax's prices, the debased coin, a sale that favors the bank) give year 2 some pressure, without making the vote a death sentence. |
| 3, given year 2 survived | 80–88% | The war year: the blockade's prices and the company. |
| 4, given year 3 survived | 88–94% | The notes are a choice of where to spend, not a threat. |
| Reaching the Settlement (week 184), of all careful games started | 45–60% | |

### 8.3 Money and clocks

- **Silver:** median at week 96, 2,000–4,000; at week 144 (before the notes), 3,000–6,000. The sinks that bring today's 8,300 down are the answer's lasting effects, the strike, the blockade, the company and Act III's contracts' costs, plus the bids.
- **Notes:** a careful guild alone can afford two or three notes at its answer's prices; four needs a scene ally (`isbet_partner`, the backers' money, Aske) or the default answer's low prices. The reserve table (§2.3) is a starting point: the whole set should cost about 1.6 times the measured median silver at week 144, and the building session scales it to the measured figure.
- **Clocks at week 72, before the vote:** Late payments median 55–75 (p90 below 95); Leverage 40–65; Unrest 40–65; Coin Trust 35–55. Today they are pinned at 100.
- **Clocks later** (medians; the p90 of Unrest must stay below 100 at each mark, or Ruin (the realm) becomes routine):

| Week | Unrest | Coin Trust | Leverage |
|---|---|---|---|
| 120 (the blockade) | 50–75 | 25–50 (15–35 after debase) | 50–80 |
| 144 (after the chain) | 40–70 (30–60 after `chain_broken`) | 25–50 | 45–85 |
| 176 (the notes) | 35–65 | 25–55 | 40–85 |

- **Ways up for Coin Trust**, which today only falls: each Crown's payment day that is met (+2, M3); `assay_honest` (+5); the river reopening after `chain_broken` (+8); and a weekly drift that turns to +0.1 while Late payments is below 50. Unrest comes down through the existing Lower Town standing rule, the Bread Dole, `fever_salts_run`, `porters_hired` and `chain_broken` (M5).
- **Ruin (the realm):** at most 10% of careful games; at most 25% when the Lower Town is ignored and tax passes.

### 8.4 Wars

- **Year 2:** the year-1 targets carry on for the three existing rivals: a feud in about a third of passive games, open war rare unless provoked (by week 96 today: 11.5% passive, 70.5% provoking).
- **Year 3:** Sallis's company. `side_city`: a feud in 70–90% of games, open war in 20–40% of passive ones. `side_bank`: no feud unless the guild starts one. `side_none`: a feud in 30–50%. The existing rivals: open war by week 144 in at most 20% of passive games.
- **Year 4:** no new source of feuds; open war at most 10% of passive games.

### 8.5 Legends

One or two by week 96 (today 1.05, the first in week 69); two or three by week 192. The chain and the story contracts of Acts II–IV carry story-contract fame.

### 8.6 Endings (careful bot, random story choices, games that reach week 184)

Each of the House, the Free Realm, the Bought Crown and the Settlement between 8% and 40%. The Bought Crown is the most common for a bot that ignores the Council. Ruin (the realm) at most 10%.

---

## 9. Implementation phases

PR-sized pieces of at most about eight scenes. Every piece: register its facts (Appendix A), update `docs/STORY.md` (the scenes move from this file to Canon), run `npm run check`, the story-path auditor and the plain-words reviewer, plus the reviewers for what it touched. Engine pieces run the sim and report survival and the §8 numbers they affect.

**Reaching late weeks in tests.** The story checker's 400 random games can't all run to week 192 quickly. Each act's PR adds fixtures: a seeded bot plays to week 26, 96 or 144 and the state is kept (built at test time, deterministic), and the random-choice games start from those. Random bots don't lobby, so they almost always get *sell*; each act's fixtures are therefore built per branch: one per answer (the answer fact and its effects applied to the week-72 state), one per side at week 97, and one per chain outcome and bloc layout at week 144. Every scene variant is reached from some fixture. The full 192-week run stays in the sim.

| PR | Scenes | Engine and data | Tests |
|---|---|---|---|
| **act2-1 The Council engine** | — | M1 seats, M2 the Answer vote, M3 payment days and the clock retune, M4 helpers, the new decrees and every decree's positions for the Fourteen and Saint Oda's, the fixed spring agenda, `npm run sim:arc`. Save bump. | M1–M3 tests; §7.1 rows 1–9 as engine tests on constructed states; sim: year-1 survival unchanged, clocks at week 72 inside §8.3. |
| **act2-2 The Crown's numbers** | 31, 32, 33, 34, 35, 36, 37 (7) | Contract `treasury_count`; Wren (M11). | Story checker from the week-26 fixture reaches every node; `fennTrust` table; exclusives. |
| **act2-3 The Council** | 38, 40, 41, 42, 44 (5) | Contract `seat_silver`; Ferrers (M11); the braid's moves. | Every §7.1 route reaches its answer through the scenes; the braid's moves; `vorn_promise_broken`. |
| **act2-4 The Answer** | 45, 46, 47, 48, 49, 50, 51, 52 (8) | Contract `hold_aske`; the answers' lasting effects. | Each answer's two scenes fire only on that answer; seat changes; `aske_castle_*` exclusive. |
| **act2-5 Act II's close** | 53, 54, 55, 56 (4) | — | Story checker to week 96; sim to week 96 against §8.2–8.4; the Act II path audit. |
| **act3-1 The blockade and the company** | 57, 58 (2) | M5 the river, M6 the company, Roelofs and Sallis (M11), the `blockade` danger. Save bump. | River prices and road weeks; the company's activation and pact; sides exclusive. |
| **act3-2 The war at home** | 59, 60, 61, 62, 63, 65 (6) | Contracts `buried_channel` (with the Kiln goal), `salts_past_chain`; the Act III decree `war_levy`. | The channel's route by Kiln state; Dagny's warning fires once; the fever's Unrest. |
| **act3-3 The chain** | 64, 66, 67, 68 (4) | M7 the chain house site; `chainStrength`; contract `aske_castle_siege` (with the `unflag` of `aske_castle_held` on loss). | Every row of §7.2; the dive at each foe scale; the sit-out resolution. |
| **act3-4 Act III's close** | 69 (1) | The realm-collapse check (Ruin, the realm) and `realm_falls`. | Sim to week 144 against §8; Ruin rate. |
| **act4-1 The notes** | 70 (1) | M8 notes: the sales, bids, trading, interest, the Realm screen's notes panel (UI). Save bump. | Every sale schedule; bids and ties; `noteBlocs`; prices; the UI at 360 px. |
| **act4-2 The holders** | 72, 73, 74, 75, 76, 77 (6) | — | Each scene's note moves; promises; exclusives. |
| **act4-3 The last beats** | 78, 79, 80, 81, 82, 83 (6) | — | Backers' money returned on a lost sale. |
| **act4-4 The Settlement** | 84, 85, `realm_falls` (3) | M9 endings and the epilogue screen (UI). | Every row of §2.5 and §7.3; every epilogue line filled; the four-year sim against §8.6. |
| **after-1 The world after** | — | §5.1 per ending; §5.3 Ambitions. | Each ending's changes; each Ambition's progress function. |
| **after-2 Storylines** | 6 templates | §5.2 engine and the checker's storyline pass. | Every template × binding. |
| **after-3 Retirement and legacy** | — | §5.4; `MemberStatus` `retired`; Jory's hand-over. Save bump. | Roster counts; traditions cap at three; confirmation on the pension. |

Optional later work, not needed for the arc: act-specific Dates (for example *The Chain Levy Is Due*, *A Note Comes Up for Sale*), Codex entries for the chain house, Roelofs, Sallis and the notes, and street talk for each answer.

---

## Appendix A. New facts

Every fact below is new. "Read by" names the scenes or mechanics that read it, so none is set and never used. Scenes 56 (*Two Years*), 69 (*Three Years*) and the epilogue (85) also give one line to every outcome nothing else reads, as *Half a Year* does today.

### Act II

| Fact | Meaning | Set by | Read by |
|---|---|---|---|
| `count_done` | Did the Treasury's count. | 31 (contract) | `fennTrust`, 56 |
| `count_failed` | Failed or dropped the Treasury's count. | 31 (contract) | 56 |
| `fenn_q_lean` | Asked Fenn which answer he leans toward. | 31 | 42 (his opening) |
| `fenn_heard` | Fenn heard the guild out without trusting it: the Treasury needs one lobby step fewer. | 42 | M2 |
| `met_dagny` | The guild has met Dagny Fell (set in Act I's *Bread and Stones* or *Dagny Asks*; never cleared). | 5 (Act I) | 41, 48, 61, 62 |
| `wool_carried` / `wool_lost` | Orme's year-3 wool convoy (`wool_convoy`). | 35 (contract) | 74, 85 |
| `vorn_silence` | Took Vorn's silver to keep the bank's aim quiet. | 32 | 44 (blocks Vorn's words), 70 |
| `vorn_first_look` | Vorn promised the guild a first look at the bank's sales. | 32 | M8, 70 |
| `treaty_exposed` | Told the Council the bank wants to write the next treaty. | 32 | M2, 44, 56 |
| `vorn_refused` | Refused Vorn's silver and kept quiet. | 32 | 44 (option text), 56 |
| `vorn_carry` | Promised Vorn to argue for the sale. | 32 | M2, 42 |
| `vorn_declined` | Told Vorn the guild decides for itself. | 32 | 56 |
| `vorn_promise_broken` | Promised Vorn the sale, then backed another answer. | M2, 42 | 56, 59, 70 |
| `heir_isbet` / `heir_wren` / `heir_none` | Marta's question answered. | 33 | 53, 65 |
| `vets_ready` / `vets_home` | The old soldiers told to be ready, or to stay home. | 34 | 54, 68 / 80 |
| `orme_votes_bought` / `orme_votes_refused` | Orme's lender votes taken, or not. | 35 | M2, 40, the year-3 convoy / 74 |
| `coop_fund_paid` / `coop_hall` / `coop_fund_refused` | The co-op's strike fund. | 36 | `fennLean`, 41 / 41, 56 / 82 |
| `penny_proof` / `penny_sold_fenn` | Mirela's proof kept, or sold to Fenn. | 37 | 49, 66 / `fennTrust` |
| `seats_bought` | The Fourteen bought Ostrander's two Council seats. | 38 | M1, M2, 44, 46, 64, 68 |
| `seat_silver_lost` | The seat money was lost on the road. | 38 (contract) | 56, 73 |
| `fourteen_ferrers` / `fourteen_out` | Backed Ferrers' side, or stayed out. | 38 | 46, 73, M8 / 56, 73 |
| `seat_audit_passed` | The Council passed *An Audit of the Bought Seats*. | Council (39) | M2, 56 |
| `coster_ruined` / `coster_owned` / `coster_left` | Coster's vote-selling exposed, used, or left. | 40 | M2, 50, 74, M8 / M2, 74 / 56 |
| `strike_joined` / `strike_broken` / `strike_out` | The guild and the porters' strike. | 41 | M2, 44, 68 / M2, 61, 56 / 56, 61 |
| `advice_sell` / `advice_tax` / `advice_debase` / `advice_default` / `advice_none` | What the guild told Fenn. | 42 | M2, 56 |
| `answer_sell` / `answer_tax` / `answer_debase` / `answer_default` | The Crown's Answer. | 44 (M2) | everything after |
| `answer_guild_won` / `answer_guild_lost` | Whether the guild's declared answer won. | 44 (M2) | 56, 57 |
| `chain_guard` / `chain_hobbs` / `chain_declined` | Who guards the chain after the sale. | 45 | 57 / 68 / 56 |
| `aske_castle_held` / `aske_castle_lost` | Aske's castle. (64's loss clears `aske_castle_held`.) | 46, 64 | 64, 68, 73, 85 |
| `aske_evicted` | The guild helped evict Aske. | 46, 64 | 73, 85 |
| `oda_seat` / `oda_refused` | Saint Oda's took the Treasury's seat, or refused it. | 47 | M1, 63 / 63 |
| `oda_defiant` | Brune took the seat and preached against the tax. | 47 | 63, 85 |
| `collectors_guarded` / `hall_shelter` / `levy_out` | The guild at the tax riot. | 48 | 61, 56 |
| `penny_published` / `penny_delayed` / `penny_sold_lender` | What happened to the truth about the penny. | 49 | M3 (`penny_delayed` in week 110), 56, 69 |
| `scales_guarded` / `pennies_by_count` / `scales_out` | The guild and the lender's scales. | 50 | 56, 74 |
| `bank_side` / `bank_refused` / `bank_undecided` | The bank's retainer after default. | 51 | 57 |
| `seats_fourteen` / `seats_lowertown` / `seats_empty` | Who took the bank's empty seats. | 52 | M1, 56 |
| `hobbs_isbet` / `hobbs_wren` | Who runs Hobb & Daughters after Marta. | 53 | 65, 68, M8 |
| `wren_pact` | A pact with Wren's firm against the company. | 53 | 68 |
| `isbet_truce` | A sixteen-week truce with Isbet when she took over the firm. | 53 | 56 |
| `ninth_ours` / `ninth_neutral` / `ninth_bank` | Where the Ninth stand in year 3. | 54 | 58, 68, 78 |
| `pask_warned` / `fenn_warned` | Pask's count of the bank's ships, bought or passed to Fenn. | 55 | M5 |

### Act III

| Fact | Meaning | Set by | Read by |
|---|---|---|---|
| `side_bank` / `side_city` / `side_none` | The guild's side in the war. | 57 | 58, 59, 60, 62, 64, 67, 68 |
| `sallis_split` / `sallis_apart` | How the bank-side guild works with the company. | 58 | M6 (no contests) / 69 |
| `vorn_informs` / `vorn_reported` | Vorn's warnings taken, or Vorn reported to Roelofs. | 59 | 68 / 70, 85 |
| `channel_open` / `channel_failed` / `channel_sold` | The buried channel. | 60 | M5, 61, 63, 68 / 69 / 76, 85 |
| `porters_hired` / `porters_channel` | The idle porters hired, or put on the channel. | 61 | 68 / 69 |
| `dagny_warned` | Dagny's one warning given. | 62 | 69 |
| `fever_salts_run` / `fever_salts_failed` / `fever_bought` | The fever in the blockade. | 63 | 79, 69 |
| `hobbs_vs_company` | A pact with Isbet's firm against the company. | 65 | 68 |
| `isbet_list` / `isbet_owed` | Bought Isbet's collection list, or kept her a place. | 65 | 69 / 72 |
| `assay_honest` / `assay_short` | The bank's bars assayed honestly, or short. | 66 | 69 / M8 |
| `chain_lead` / `chain_support` / `chain_hold` / `chain_refused` | The guild's part at the chain. | 67 | 68 |
| `chain_broken` / `chain_held` | Who holds the river chain. | 68 | M5, M8, 69, 75, 78, 84 |

### Act IV

| Fact | Meaning | Set by | Read by |
|---|---|---|---|
| `vorn_leaving` | Vorn will work for the largest note holder. | 70 | 85 |
| `isbet_partner` | Partners with Isbet in the note sales. | 72 | M8 (`noteBlocs`) |
| `aske_pledged` | The Aske note is pledged to burning. | 73 | M8 |
| `ferrers_deal` | Bought the Aske note to sell it on to Ferrers. | 73 | M8, 85 |
| `merchant_bloc` | The guild votes its notes with the lender's. | 74 | M8, 84 |
| `notes_promised` / `notes_kept` | The guild's notes promised to the Crown's fire, or kept. | 75 | M8, 84 / 85 |
| `guild_seat_offered` | The Crown offered the guild a Council seat for its notes. | 75 | 84 |
| `tolls_ended` | The guild ended the river tolls. | 76 | M8, §5.1 |
| `college_to_assay` / `college_freed` | The college note's holder decided. | 77 | §5.1, 85 |
| `ninth_petition` | The guild backed the Ninth's return as a Crown regiment. | 78 | §5.1 |
| `oda_debt_paid` / `oda_on_table` | Saint Oda's firewood debt. | 79 | 85 / 84 |
| `vets_invested`, `coop_invested`, `college_invested` | A backer's money in a note bid. | 80, 82, 83 | M8, 85 |
| `orme_forests` / `orme_partner` | Orme and the forests note. | 81 | M8, 85 |
| `ending_free` / `ending_bought` / `ending_settlement` / `ending_house` / `ending_ruin` | The ending. | 84, M9 | §5.1, 85 |
| `term_seat` / `term_loan` / `term_pensions` | The guild's term at the table. | 84 | §5.1, §5.4 |

### Exclusive sets (`EXCLUSIVE_FACTS`)

`count_done`⟂`count_failed` · `wool_carried`⟂`wool_lost` · the five answers to Vorn in 32 (`vorn_silence`, `treaty_exposed`, `vorn_refused`, `vorn_carry`, `vorn_declined`) · the three `heir_*` · `vets_ready`⟂`vets_home` · `orme_votes_bought`⟂`orme_votes_refused` · the three `coop_*` of 36 · `penny_proof`⟂`penny_sold_fenn` · `seats_bought`⟂`seat_silver_lost` · `seats_bought`⟂`fourteen_ferrers` · `seat_silver_lost`⟂`fourteen_ferrers`⟂`fourteen_out` · the three `coster_*` of 40 · the three `strike_*` · the five `advice_*` · the four `answer_*` · `answer_guild_won`⟂`answer_guild_lost` · the three of 45 · `aske_castle_held`⟂`aske_castle_lost` · `oda_seat`⟂`oda_refused` · the three of 48 · the three of 49 · the three of 50 · the three `bank_*` · the three `seats_*` of 52 · `hobbs_isbet`⟂`hobbs_wren` · `wren_pact`⟂`hobbs_isbet` · `pask_warned`⟂`fenn_warned` · the three `ninth_*` · the three `side_*` · `sallis_split`⟂`sallis_apart` · `vorn_informs`⟂`vorn_reported` · the three `channel_*` · `porters_hired`⟂`porters_channel` · the three fever outcomes · `isbet_list`⟂`isbet_owed` · `assay_honest`⟂`assay_short` · the four `chain_*` parts · `chain_broken`⟂`chain_held` · `notes_promised`⟂`notes_kept` · `notes_promised`⟂`merchant_bloc` · `aske_pledged`⟂`ferrers_deal` · `college_to_assay`⟂`college_freed` · `oda_debt_paid`⟂`oda_on_table` · `orme_forests`⟂`orme_partner` · the five `ending_*` · the three `term_*`.

---

## Appendix B. New names

DECISIONS.md: avoid AI-cliché fantasy names and adjective-noun compounds, no "Ward" or "Bell", and propose central names for the owner to pick. Each main character has three options; the pick is the one that reads as a real name and is hardest to confuse with the existing cast on a phone screen.

| Role | Picked | Alternatives, and why not picked |
|---|---|---|
| Ostrander's partner from the head office (`roelofs`) | **Augustin Roelofs** | *Konrad Haas*: next to Hobb and Hendry on the same screens. *Ottilie Brandt*: Brandt sits too close to Brune. |
| Captain of the bank's company (`sallis`) | **Captain Hanne Sallis** | *Ilse Marrick*: Marrick next to Mayne (both captains), and Ilse next to Isbet. *Joos Verhaar*: V next to Vorn, and hard to read aloud. |
| Head of the Fourteen's other side (`ferrers`) | **Lord Simon Ferrers** (the owner's pick, 2026-12-15) | *Lord Ralph Overy*: this design's first pick, for being furthest from the existing names. *Lord Hamond Tey*: one syllable that reads like a typo in a list. Ferrers sits close to Fenn and Fell, so scenes should give his full title ("Lord Ferrers") the first time he appears in each. |

**Minor characters, named directly** (DECISIONS allows this; listed for the PR): **Wren Hobb** and **Lotte Hobb** (Marta's younger daughters, named in CAST-PROPOSAL), **Alderman Joan Pruitt** (speaks for the lender when Coster is gone and the start has no Orme). All join `STORY_NAMES`.

**How each is introduced** (STORY §2's rule: the first time a player meets a name, say what it is): Roelofs, "a partner from Ostrander's head office"; Sallis, "the captain of the foreign soldiers the bank has hired"; Ferrers, "Lord Simon Ferrers, who leads the families who would rather pay the bank than lose their land"; Wren, "Marta's younger daughter"; Pruitt, "Alderman Joan Pruitt, who speaks for the lender"; the chain house, "the chain house, where the river chain is raised and the tolls are paid"; the notes, "The bank is selling everything it owns or is owed in Varrow, split into seven notes. Whoever holds a note collects what it covers.".

---

## Appendix C. Creative questions DECISIONS.md doesn't settle

**Decided, 2026-12-15:** questions 2–7 stand as written here. Question 8: a separate balance PR comes before act2 and fixes the money surplus and the pinned Debt clocks. Question 1: the owner picked Augustin Roelofs, Captain Hanne Sallis and Lord Simon Ferrers. All of this is recorded in `docs/plan/DECISIONS.md`.

Settled here by extrapolation and listed for main, in case the owner wants a say.

1. **The three central names** (Appendix B). DECISIONS asks for the owner's pick on central names; the brief asked this session to pick. The picks stand unless the owner chooses an alternative.
2. **Balance targets for years 2–4 and the endings mix** (§8.2, §8.6). DECISIONS covers year 1 and Legends only.
3. **Ruin (the realm) continues into the After**; only Ruin (the guild) ends the game. The alternative is that both end the campaign.
4. **The Free Realm requires the chain broken.** This makes the Act III braid matter to the ending. The alternative is four friendly notes alone.
5. **Retirement only in the After.** Earlier retirement would let a player shed wages during the scripted story.
6. **A Council seat for the guild** as a term at the table (and the House ending's seat). The guild has never voted before.
7. **Act II starts in week 30 of year 1**, to fill the empty half year after *Half a Year*. The alternative is a quiet half year and Act II from week 49.
8. **The year-2 money surplus** (§8.1) is a balance fix the act2 PRs take on through the Answer's costs. The alternative is a separate balance PR first.

---

## Appendix D. Reviews of this design

Both reviewers ran on the first draft (commit `dc4fd88`). Neither edited files; every finding below was fixed in this document.

**Story reviewer** (14 findings):
- **Canon errors in the notes.** The notes and the sell answer used things the Crown had already sold: the forests, the river tolls and the Kell mines silver rights. The notes are now the bank's own holdings and claims, and the sell answer sells the chain house, the Crown mills, the Treasury's buildings and a seat.
- **Vorn left Varrow.** `vorn_reported` sent her away, but §5d says she can't leave. She now stays in Varrow, moved to a clerk's desk.
- **The Hobbs' succession against §3b.** It now keeps canon when Isbet dies, branches on Isbet's status instead of listing her in `npcs`, sets `hobbs_isbet` in `afterLeaderDies`, and makes the war's leader list follow whoever runs the firm.
- **Successor speakers.** The Master Assayer can now speak in 49, 66 and 77.
- **Dagny.** A new `met_dagny` fact, and her scenes are gated after `strike_broken`.
- **Aske after `aske_betrayed`** is gated in 64 and 73.
- **Id collisions.** Two were renamed: `college_note_sale` and `aske_castle_siege`.
- **Fenn's trust.** The false claim that no route locks the guild out is corrected.
- **Contract threats** now match their routes.
- **Missing outcome facts** added: the wool convoy and the expiries.
- **Scene 57's window** now differs by answer.
- **Version gaps.** Scene 78 gained the missing version, and the guild can no longer both promise its notes to the Crown and vote them with the merchants.
- **"Read by" claims** in Appendix A now match the scenes.
- **Overlapping decrees** are now handled.
- **Small slips:** the muster, the fever's cause, and a question that paid nothing.
- **§7 wording:** nine drafted lines rewritten, including ", and" tails, negations and an aphorism.

**Systems reviewer** (14 findings):
- **Lobbying.** Silver lobbying made every answer cheap. Lobbying on the Answer is now Influence only, at rising cost, and closes at week 71.
- **Fenn's trust.** It could be bought for 4 Influence. Hearing the guild out now only saves a lobby step.
- **§7.1 arithmetic.** Rows 6 and 8 are corrected. The "passive always sells" claim is restated, and a rule for the Hobbs' lobbying is added, including the `active` check.
- **Ruin (the realm) was close to automatic.** There are now clock targets for weeks 120, 144 and 176, ways for Coin Trust to rise, and a countdown dispatch.
- **Free money in the notes market.** Kept notes now have a `paid` value, asking prices have a floor, rival bids show only as a range, the bank sale pays at sale price, and the lender resale pays at cost.
- **Blocs.** Isbet is now her own holder, and `noteBlocs` is a partition with a test. The guild's own table choice is settled before the Crown-bloc check.
- **§7.3 row 5** now adds up to seven.
- **The Hobbs' budget** is capped at 2,000. Scene 33's detail lines say which heir keeps the bank's retainer.
- **The license on the bank side.** The bank side could lose the guild license through the Treasury rule. It is now protected by the bank.
- **Feedback.** Scenes 57 and 67 say early that the Free Realm needs the chain broken.
- **Scheduling.** The braid could slip past the vote. It is now queued outside the one-beat rule, and the windows of 40, 41 and 42 were moved.
- **The Hobbs' war leaders** are reworked (M11).
- **Test fixtures** are now built per answer and side, since random bots never lobby.
- **Teachers** no longer stack.

**Not run:** the plain-words reviewer and the story-path auditor were not on `main` when this design was finished. Phase 2 should run both on this document before building scenes from it.

---

## Sources

Internal: `docs/STORY.md`, `docs/CAST-PROPOSAL.md`, `docs/DESIGN.md`, `docs/plan/DECISIONS.md`, `docs/plan/ROADMAP.md`, `src/engine/politics/council.ts`, `src/engine/data/decrees.ts`, `src/engine/data/facts.ts`, `src/engine/data/events.ts`, `src/engine/data/cast.ts`, `src/engine/data/codex.ts` (the bank's seats came from an alderman), `src/engine/rivals/war.ts`, `src/engine/core/turn.ts` (clock drift), and two measurement scripts run for this design (§8.1; not committed). No outside research was needed: every design question was answered by the existing canon, the engine and DECISIONS.md.
