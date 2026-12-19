# Ledger & Blade, the story so far: a summary for the owner

This covers the whole game as built in v0.22.0: how a game starts, Act I (weeks 1–30), the expeditions, the game's mechanics and Act II (weeks 30–96). It is written from the code (`src/engine/data/`) and `docs/STORY.md`. Where the two disagree, the code wins, and each disagreement is listed at the end under "Mismatches found".

Scene ids are in `code`. A **story contract** is a job the story adds to the board. It ends one of three ways: done, failed, or never sent before it runs out. Each ending sets its own facts.

## Contents

1. How a game starts
2. Act I, "The First Collection" (weeks 1–30)
3. What the player steers in Act I, and where it pays off
4. Expeditions as story
5. The game's mechanics
6. Act II, "Default" (weeks 30–96)
7. Endings and what's next
8. Mismatches found

---

## 1. How a game starts

### The prologue

Four pages, read before the first new guild on a device (`data/prologue.ts`). It can be skipped and read again from the title and start screens.

| Page | What it says |
|---|---|
| The Debt | The old king lost a war 22 years ago. The treaty makes the Crown repay about four million silver to Ostrander's, a foreign bank, four times a year. If the Crown misses a payment, the bank collects however it likes. The Crown has already sold the royal forests, the river tolls and most of its plate. The next payment is due in a few weeks. |
| Varrow | The capital, a river port. Ships pay a toll at the chain across the river, and the bank gets it. The Lower Town below the walls pays taxes to the bank and is angry. |
| The Guilds | The treaty cut the army to almost nothing, so guilds with a guild license from the Treasury, the Crown office that runs the realm's money, do its work: chasing debts, guarding the Crown's payments on the road, clearing out the buried old town. Most go under before they pay off their first loan. |
| Your Guild | You have a license, a drafty hall on Tallow Street, a few people to pay each week, and a loan for the hall from the lender, a group of merchants who lent you the money. Pay your bills and keep your people alive. |

### The start: a backer and four conditions

The start is rolled from the game's seed. The start screen shows it, and the player can re-roll or type a seed (`data/starts.ts`, `core/newgame.ts`). Every start has four members and a loan from the lender at 1% a week. A payment of 6% of the loan falls due every four weeks, the first in week 6.

**The backer** (who paid for the guild license):

| Backer | Silver | Loan | Members | Standing and extras | Their story |
|---|---|---|---|---|---|
| Four old soldiers | 200 | 650 | Vanguard and Marksman (both Veterans of the Lost War), Skirmisher, Scout | Treasury +5 | Gil Hendry and Tobin Moss (§2.13) |
| A wool merchant | 420 | 1,000 | Vanguard, Skirmisher, Scout, Envoy | the lender +12, Lower Town −5 | Matthias Orme |
| Lower Town porters | 240 | 750 | Vanguard and Skirmisher (both Lower Town Born), Envoy, Scout | 55 supplies, Lower Town +15, Treasury −8 | Nan Tolley |
| Two expelled Arcanists | 300 | 800 | Arcanist, Chaplain, Vanguard, Scout | 6 spare reagents; the Assay Office, which licenses magic in Varrow, is active from day one | Mirela Dask and Amos Kettering |

**Four conditions**, one from each group:

| Group | Options and what each changes |
|---|---|
| The Debt | *Prices start high* (Coin Trust 40, prices about 15% higher) · *Unrest starts high* (Unrest 46, so the riot can come early) · *The bank starts strong* (Leverage and Late payments 40) · *The city starts calm* (Late payments 22, Unrest 24) |
| The market, for the whole game | *Iron is scarce* (50% more) · *Reagents are cheap* (30% less) · *Supplies cost more* (25% more) · *Timber is cheap* (35% less) |
| Politics | *A grain tax is in force* until week 12 · *Soldiers on the docks* until week 12 (Heat falls 2 faster; smuggling and heists pay 30% more for twice the Heat) · *The Treasury has doubts* (−10) · *The bank wants more guilds* (+10 with Ostrander's) · *Friends in the Lower Town* (+10) |
| The rivals | *Your rival starts strong* (Hobb & Daughters, the rival guild, at aggression 0.6, renown 24) · *busy elsewhere* (0.25) · *at normal strength* |

The story is the same for every start. Scenes read the backer, and a few street-talk lines read the conditions.

### The opening tour

- **Week 1, `charter` *A Guild License and a Debt*.** Jory Abbot, the hall's clerk, offers a walk round the hall: the people and their wages (the Roster), the strongbox and the loan (the Hall screen), and the empty notice board (Contracts and the Field). Each step can be cut short. His lines read the guild's own numbers. On the board he says "Try to get them ready so they all make it back home." Then the last of the coin:
  - *Arm the guild:* a Mail Hauberk and 2 Fire Oils (`start_arms`, which Gil reads in the old soldiers' start).
  - *Hire an Arcanist:* free (a second one in the Arcanists' start).
  - *Keep the coin:* +80 silver.
- **The guide** (*Guildmaster's Notes*, `data/tutorial.ts`). Seventeen objectives in five chapters (First steps, Your people, Knowing what you face, The city, Building the guild). Each has a small reward:
  - take a first contract; plan an expedition; look at the next Date; end the week;
  - give orders; change gear; read an expedition log; uncover a hidden danger; send a squad prepared for a tag;
  - buy supplies; court a faction; learn your rival's plans; take a stance at the Council;
  - hire, build, craft, and pay down the loan early.
  - Finishing them all pays 50 silver.

---

## 2. Act I, "The First Collection" (weeks 1–30)

### The question

The Crown owes the bank a payment it can barely make. The Treasury has one last load of silver for the bank's ships at Port Anselm. Will it arrive, and whose side is the new guild on while the city decides who pays?

### How beats fire

Each beat fires on a random week inside its window, after the beats it needs, and on the last week if nothing else stopped it. Only one beat fires a week. The backers' opening and middle beats are *minor*: they take only a week no main beat takes, so they often slip. The silver convoy's payment day (`quarter_day`) is where the act's threads meet: it has three versions.

### 2.1 The silver convoy (Lord Treasurer Fenn)

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 7–9 | `silver_summons` *Summoned to the Treasury* | Fenn asks the guild to carry the Crown's last silver to Port Anselm. | Ask who knows the route (reveals a danger on the convoy) · pass on what Vorn, the bank's factor, let slip (Treasury +4, Influence +2, Fenn +15) · ask the pay, then haggle (Guile 14: +60 silver on the contract; failure Treasury −2, Fenn −5) · **Accept** (Treasury +3; adds the contract) · **Decline** (Treasury −12, Late payments +4, Fenn −15; Hobb & Daughters carry it) |
| contract | *The Crown's Last Silver* (threat 4, Wenmouth road and the Burrows, base pay 220; the board scales it like any contract) | Three wagons to Ostrander's ships. | **Done** `silver_delivered`: Treasury +15, Ostrander's +6, Late payments −15, renown +6, Influence +3 · **Failed** `silver_lost`: Treasury −15, Late payments +12, Leverage +6, Coin Trust −6; the Crown misses its payment · **Never sent** `silver_abandoned` + `silver_lost`: the Treasury's guard waited at Wenmouth ford until the ships sailed |
| 9–18 | `quarter_day` *The Crown's Payment Day* (the braid) | Three versions. | **Delivered:** a purse (+100), a writ of good conduct (Heat −20, Treasury +6) or a seat at the Treasury's table (`fenn_ally`, Influence +4) · **Lost:** the first missed payment in 22 years; Vorn sends for you: serve the bank (Ostrander's +8, Lower Town −6), swear to the Lower Town (Lower Town +8, Ostrander's −8) or stay out · **Declined:** the Hobbs delivered it light; spend 3 Intel to prove the skim (`hobbs_skim_proved`, Treasury +10, the Hobbs lose renown) or let it go |
| 15–20 | `fenn_tapestry` *The Last Tapestry* | Fenn must sell the Siege of Carrow, the Treasury's last tapestry. | Carry it to Harrowmere (contract: Treasury +8, Late payments −3, `tapestry_sold`; failure or lapse `tapestry_lost`) · pay the Crown 150 and hang it in the hall (`tapestry_bought`, Treasury +6, renown +2) · refuse (Treasury −3, Fenn −10) |
| any | `fenn_letter` *A Letter from Fenn* | He writes after the bread riot; the text reads how the guild handled it. | Write back (Fenn +5) or file it |

### 2.2 Factor Vorn (Ostrander's)

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 2–3 | `ostrander_agent` *A Visitor from Ostrander's* | Vorn, the factor of Ostrander's (the foreign bank the Crown owes), offers collection work. | Show her the door (Ostrander's −10, Lower Town +6) · questions: the people collected from (Lower Town +2), the Hobbs (+1 Intel), what the bank wants (Guile 14: success `vorn_slip`, the bank wants to write the next treaty) · terms: work for the bank (Ostrander's +10, Lower Town −5), case by case (+3), both `ostranders_open`; or not today (−2; the bank can be courted later) |
| 8–14 | `vorn_board` *Vorn Asks About the Silver* | Only while the convoy is still on the board. | Tell her the timing (`vorn_told`; the convoy gets a Soldiers danger) · give a false date (Guile 13: `vorn_misled`; the bank's man at Anselm is a week late) · ask if the bank wants it to fail (after the slip; `vorn_honest`, reveals a danger) · refuse (Vorn −3) |
| any | `bank_offer` *An Offer from the Bank* | Ostrander's 15+, 200+ owed, before week 42. | Accept: loan −200, Ostrander's +5, the lender −8, Lower Town −4 (`bank_paid_loan`; Vorn calls the favor in during Act II) · decline (−2) |

### 2.3 Alderman Coster and the lender

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 3–5 | `coster_interest` *The Man with the Scales* | Coster holds your loan and thinks Hesketh's grain store uses a false measure. | Ask who buys from Hesketh (+1 Intel) · take the job (contract *Short Weight at Hesketh's*, threat 2, Varrow: success `weights_exposed`, the lender +6, Lower Town +4, loan −40; failure or lapse `weights_failed`) · ask for something now (Guile 13: loan −20 today, `coster_terms`) · decline (Coster −10, the lender −2) · "We'll pay on time" (Coster +2) |
| any | `coster_bank` *Coster Takes It Personally* | After the bank paid 200 of the loan. | Apologize and promise the lender first call (the lender +6) · say the bank made a better offer (the lender −3, Coster −15) |
| any | `pask_strongbox` *What Came Up in the Strongbox* | Pask has a page of Coster's ledger tying him to an insurance fraud. | Buy it (−40) or trade 3 Intel for it (`coster_ledger`) · leave it |
| any | `coster_page` *Coster's Page* | With the page. | Lean on him (loan −150, the lender −3, Heat +3, `coster_squeezed`) · sell the page to Vorn after bank work (+80, Ostrander's +6, Leverage +3, `coster_squeezed`) · hand it to the lender's masters (`coster_exposed`, the lender +8, renown +2; Coster leaves Varrow) |

### 2.4 Lady Aske and the Fourteen

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 17–22 | `aske_plate` *The Family Silver* | Lady Aske, of the Fourteen (the noble families who founded Varrow), asks the guild to move her family silver before the bank's assessors list it. | Do it (contract *The Aske Silver*, illegal, Drover's Road: success `aske_plate_saved`, the Fourteen +14, Ostrander's −6, Heat +6; failure `aske_plate_lost`; lapse also `aske_plate_lapsed`) · tell the assessors (`aske_betrayed`, Ostrander's +8, the Fourteen −20) · stay out (the Fourteen −3). Every choice meets the Fourteen (`met_fourteen`) |

### 2.5 Hobb & Daughters (Marta and Isbet Hobb)

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 4–6 | `hobbs_arrive` *Hobb & Daughters* | Marta Hobb, head of the rival firm, offers to buy a quarter share for 150 silver. | Sell (`hobbs_share`: +150, the lender +6; she takes 25% of all contract pay; renown −3; the Hobbs compete far less) · refuse politely (more aggressive) · humiliate her (Guile 13: renown +4 and feud +25, or renown −2 and feud +15) |
| 12–16 | `isbet_kettle` *The Copper Kettle* | Isbet, Marta's eldest, offers a private split behind her mother's back. | Agree (`isbet_pact`, Isbet +20; the Hobbs contest fewer of your contracts) · tell Marta (`isbet_betrayed`, Marta +20, Isbet −30) · no arrangement (Isbet −5) |
| any | `marta_cake` *A Cake from Hobb & Daughters* | A member reaches level 3. | Eat it (morale +4) · send it back (renown +1, Marta −5) |
| any | `hobbs_audit` *Isbet Checks the Books* | After the share. | Buy it back for 250 (the Hobbs compete in earnest) · keep it |

### 2.6 Dagny Fell and the bread riot (the Lower Town)

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 5–7 (Unrest 31+ or week 7) | `bread_riot` *Bread and Stones* | A crowd outside the bakers. | Feed them (8 supplies, Lower Town +10, Unrest −5, `riot_fed`) or pay the bakers (−35) → meet Dagny: her ears on the docks (`dagny_contact`, +2 Intel, tips later) or "Nothing. Eat." (`dagny_friend`, Lower Town +4) · take the Treasury's purse (+60, Treasury +5, Lower Town −5) → hold the line (Endurance 9: `riot_held`, or porters hurt and `riot_broken`) or break them up (`riot_broken`, Heat +3) · bar the doors (`riot_barred`, Unrest +4) |
| 11–15 | `dagny_brother` *Dagny Asks* | Her brother Ansel is held at the chain house for the galleys. She is warmer after `riot_held`, colder after `riot_broken` or `riot_barred`. | Get him out (contract *Ansel Fell at the Chain*: `ansel_freed`, Lower Town +10, Ostrander's −4; failure −4) · ask Pask for the chain-house plan (after `pask_deal`) · pay his fine (−90, Lower Town +6, `ansel_freed`) · refuse (`ansel_lost`, `dagny_refused`, Lower Town −3, Dagny −15 to −40 by how she was met; her tips stop) |
| any | `dagny_tip` *Word from the Docks* | Once Ansel is out. | +2 Intel |

### 2.7 Wenna Pask and the Mudlarks

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 6–10 | `pask_chain` *Under the Chain* | Pask, of the Mudlarks (the scavengers and smugglers who work the river flats), runs the low-tide market and offers goods round the bank's toll chain. | Buy through her (`pask_deal`: Mudlarks +22, so supplies cost 10% less; Heat +4, Ostrander's −3) · one cartload (−25 for 15 supplies) · report her (`pask_reported`: Ostrander's +6, Mudlarks −30; at −25 or worse things go missing from your stores) · not for us |
| any | `informant` *A Mudlark Informant* | A tip for sale. | Pay (−15, +3 Intel) or send her off |

### 2.8 Sister Brune and Saint Oda's

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 8–11 | `brune_salts` *Fever Salts* | Saint Oda's, the hospital church by the river gate, has the Sink fever in its almshouse and needs salts from the Saltfens. | Fetch them (contract *Salts for Saint Oda's*: `salts_delivered`, Saint Oda's +12, Lower Town +4; or `salts_failed`) · ask how the almshouse pays for firewood (the bank's donations) · give 40 silver · refuse |
| any | `brune_donation` *The Bank's Gift* | Brune asks whether to take the bank's money. | Take it (Saint Oda's +3, Ostrander's +4, Lower Town −4, Leverage +1) · refuse and help with firewood (−50, Saint Oda's +10, Lower Town +3) · refuse (Saint Oda's +4, Lower Town +2, Ostrander's −3) |

### 2.9 Captain Mayne and the Ninth

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 10–14 | `mayne_offer` *An Offer for Your Best* | Mayne, captain of the Ninth (a royal regiment disbanded after the war that now works for hire), tries to hire your most senior idle fighter. Every choice wakes the Ninth as a rival (`ninth_active`). | Ask about the Ninth (`mayne_q_ford`, +1 Intel) · match the offer (wage +2, loyalty +15) · let the member decide (they leave if loyalty is under 50) · hold them to contract (loyalty −15) |
| on return | `ninth_colours` *The Ninth's Colors* | A squad brings home the colors from Skell Gap. | Give them back (renown +2, Mayne +20) · sell them to him (+200) · hang them (renown +3; the Ninth grow more aggressive) |

### 2.10 Master Assayer Plaice and the Assay Office

| Week | Scene | Gist | Main choices → consequences |
|---|---|---|---|
| 12–18 | `plaice_inspection` *Clause Eleven* | Plaice licenses all magic and inspects the guild. Every choice wakes the Office as a rival. | Buy the license (−60, `assay_licensed`) · bribe him (−25, Guile 15; failure Heat +6) · have the Treasury stay it (−3 Influence; he comes back) · take your chances (fines later) |
| any | `peddler` *An Assay-Peddler* | A focus that is probably stolen. | Buy (−55, Ember Focus, Heat +2) or decline |

### 2.11 The hall and Jory

These fire once or recur, on members and on the guild's state.

- `jory_page` *A Page in the Roll*, after the first death: hang the names (−15, morale +8, `roll_names_hung`) or strike them through (morale −3, `roll_struck`). Later deaths follow the choice.
- `brawl`, `raise`, `homesick`, `nightmares`: a member's tavern brawl, a raise, a letter from home, bad nights after a death. Each costs silver, loyalty or morale.
- `volunteer` (Lower Town 10+): a Lower Town Born recruit at a low wage. `festival`: Saint Oda's Feast (renown and morale). `petition`: supplies for a widow (Lower Town +4).
- `audit` *The Treasury Audits*: pay 50 (Heat −15), talk them round (Guile 14), or stonewall (Treasury −8).
- `lead` *A Whisper in the Taverns*: reveal a hidden danger for some fatigue.
- **Jory in the week report:** about one week in four he remarks on the guild (low funds, Heat, a death, a crowded hall). 37 lines.

### 2.12 The world and street talk

- **Heard in Varrow:** one line a week in the week report, chosen by the Debt clocks, decrees in force, the start and story facts. There are 67 lines in `CRIER` (`data/codex.ts`). Some unlock Codex entries.
- **The Codex:** common knowledge is there from the start, and people, places and enemies unlock as the guild meets them.
- **The Council** votes every season from week 12 (§5).

### 2.13 The backers' threads (one per start)

Each backer has three or four beats in weeks 4–21: a check on how the money is spent, a favor, and a payoff that reads both earlier choices. The payoff lands before *Half a Year*.

**The old soldiers (Gil Hendry, once the Ninth's quartermaster sergeant; Tobin Moss)**

| Week | Scene | Main choices → consequences |
|---|---|---|
| 4–8 | `vets_books` *The Old Soldiers Want to See the Books* | Show the ledger (`vets_books`, Treasury +3) · promise a share (`vets_share`, morale +5; 100 silver due later) · the guild is yours (`vets_shut`, Treasury −3) |
| 9–13 | `vets_pensions` *The Cassel Ford Pensions* | Carry the Treasury's 300 silver of back pensions (contract, Varrow: `vets_pensions_paid`, Treasury +6, Lower Town +5, renown +2; failure or lapse Treasury −4, Lower Town −3) · too busy (`vets_pensions_skipped`, Treasury −2) |
| 14–18 | `vets_comrade` *A Soldier Who Needs Work* | Tobin's comrade owes the Copper Kettle 40: hire them (a Veteran recruit) · pay the debt (−40) · send them to Mayne (Mayne +10) · turn them away (they join the Hobbs) |
| 18–21 | `vets_year` *The Old Soldiers' Half Year* | After the share: pay 100 or refuse · after shutting them out: pay back 80 or refuse · after the ledger: 60 off the loan, or their names at the Treasury (Treasury +5, Influence +1; more after the pensions). Each refusal sets `vets_owed`. |

**The wool merchant (Matthias Orme, on the lender's board)**

| Week | Scene | Main choices → consequences |
|---|---|---|
| 4–8 | `orme_visit` *The Wool Merchant Calls* | First call on your people (`orme_first_call`, the lender +5, Lower Town −2) · the posted rate (`orme_fair`) · the license bought nothing more (`orme_refused`, the lender −4, Lower Town +3) |
| 10–15 | `orme_debt` *A Debt on Tallow Street* | Collect 120 from Elsie Varley, a dyer: all of it (+40; she loses her shop) · a payment plan (Guile 13: +15) · refuse |
| 17–21 | `orme_board` *The Lender's Board Meets* | After a refusal: pay Orme 60 or the loan grows by 60 · otherwise: the loan falls by 60, or a seat at the wool merchants' table (the lender +8, Influence +2) |

**The Lower Town co-op (Nan Tolley, rope-maker, keeps the money box)**

| Week | Scene | Main choices → consequences |
|---|---|---|
| 4–8 | `coop_box` *The Co-op's Money* | Pay 30 back (`coop_repaid`) · promise their families first hire (`coop_hire`) · call it a gift (`coop_snub`, Lower Town −5) |
| 10–15 | `coop_cart` *The Collectors on the River Steps* | The bank's collectors take porters' handcarts: stand in their way (`coop_stood`, Lower Town +6, Ostrander's −6, Heat +3) · pay the tolls (−50) · stay out (Lower Town −4) |
| 17–21 | `coop_meeting` *The Co-op's Meeting* | After the guild stood by them: their eyes on the river (+4 Intel), or carrying (+25 supplies), and a recruit after `coop_hire` · otherwise they want 80 back (50 after repaying): pay it, talk them round (Guile 14) or leave (Lower Town −6) |

**The Arcanists (Mirela Dask and Amos Kettering, expelled after the college stillroom fire)**

| Week | Scene | Main choices → consequences |
|---|---|---|
| 4–8 | `college_note` *What Started the Fire* | Pay 40 for her tests (`college_tests`) · have her brew (`college_brew`, a Fire Oil) |
| 14–18 | `college_surety` *Amos Is Summoned* (after Plaice's visit) | Pay his 60 bond (half comes back) · speak for him to Plaice (Guile 15, 11 with the license; failure: feud +10 and he leaves for Port Anselm) · leave him to the Office (Heat +3) |
| 18–21 | `college_proof` *The Stillroom Report* | After the tests: the college's cheap reagents caused the fire; sell the proof to the college (+120) or give it to the Office (it competes less, renown +2) · after brewing: an Assay clerk finds her still; keep brewing or send her back (licensed), or pay a 50 fine or refuse (feud +12) |

### 2.14 Door scenes on the road

Ten scenes fire at the door of an expedition to a distant site, as the squad gets ready in the yard on Tallow Street (`data/field.ts`). Each is news brought by a carter, a stable boy or a traveler, and the choice is the squad's last order. **Every one ends with "Call them back"** (the job goes back on the board, morale −3 each).

| Scene | The news | The orders |
|---|---|---|
| *The Bridge Is Out* | the bridge is down | the marsh road (adds Swamp) · wait for the ferry (a week) · ford it (Endurance 11) |
| *A Deserter at the Door* | a deserter knows what is ahead | pay 20 to reveal it · talk it out of him (Guile 11) · send him on |
| *Watched* | riders mean to warn the people at the end | ambush them (Assault) · lose them (Stealth) · let them follow (harder fights) |
| *A Local Guide* | a guide offers | hire for 25 (fresher, easier fights) · decline |
| *A Wounded Carter* | a carter is hurt | help (−3 supplies, renown +1, fatigue +5) · leave him |
| *Hobb's People Are Packing* | Isbet's crew is going for the same job | race them (Endurance: a bonus of 20% of the pay) · raid their camp (Stealth) · let them go first · calling back gives the Hobbs the job |
| *The Weather Turns* | a storm | push on (fatigue +15) · shelter (a week) |
| *Fresh Tracks* | tracks off the road | follow (reveals the job, easier fights, fatigue +10) · stay on schedule |
| *The Crown's Wagons* (`silver_abandoned`, bound for Port Anselm, once a game) | a Treasury clerk still waits at Wenmouth ford | bring him home (Treasury +3, Fenn +10) · leave him |
| *A Treasury Writ* (`fenn_ally`, once a game) | Fenn sends a writ for the Crown's post-houses | take it (fatigue −15, Lower Town −2) · go without |

### 2.15 Dates

A Date is a day three to six weeks ahead with targets. Meeting every target pays a reward, and missing one costs (`data/dates.ts`). One is always current and the next is in view. The first two always come in order.

| Date | Who | Targets | Met / missed |
|---|---|---|---|
| The Lender Collects | the lender's clerk | pay the first loan payment, with a week's costs left | the lender +4, Influence +1 / renown −2 |
| The Treasury's List | the Lord Treasurer's office | 2 contracts done, +4 renown | Treasury +5, Influence +2 / Treasury −3 |
| The Council Votes | the Council | back the winning side of a decree | Influence +2, renown +1 / renown −2 |
| The Lord Treasurer Visits (`silver_delivered`) | Fenn | Treasury 10+, Heat under 30 | Influence +3, Treasury +4 / Treasury −4 |
| Ostrander's Reads the Books (bank work, week 8+) | Vorn | a healthy balance, Heat under 40 | +80 silver, Ostrander's +5 / −5 |
| Saint Oda's Fair (`met_oda`) | Brune | 30 supplies, 15 given; Lower Town up | renown +3, Saint Oda's +5, Lower Town +2 / Saint Oda's −3 |
| The Treasury's Auditors (Heat 20+) | the Treasury | Heat down by 8 | Treasury +3, Influence +1 / Heat +5, Treasury −3 |
| The Porters' Feast (week 8+) | the porters | Lower Town up | Lower Town +3, Intel +2, morale +3 / −3 (called off at Unrest 85) |
| The Lender Reviews the Note (week 14+, 200+ owed) | Coster | pay 100 | the loan's rate falls / rises |
| The Muster on the Green (week 10+) | the Crown's muster officers | one more member; 2 at level 3+ | renown +3, Influence +1 / renown −2 |
| Before the Snow (autumn) | Jory | four weeks of food in store | morale +4 / −4 |
| Marta Hobb's Wager (week 12+) | Marta | renown above the Hobbs' | renown +3, Influence +1 / renown −2 (called off at open war or her death) |

### 2.16 Half a Year

- **Weeks 22–26, `act1_slice_end` *Half a Year*.** It needs the payment day, the tapestry and the Aske silver.
- It waits until every Act I story job the guild took (Hesketh's weights, the salts, Ansel, the tapestry, the Aske silver) is home or has run out. At week 32 it stops waiting and names any job still open.
- **What it says:** the silver's fate, then one line for each thread that resolved. Ansel freed or on the galleys, the salts, the Aske silver saved, lost or betrayed, the tapestry, Isbet's pact or her grudge, Coster exposed, squeezed or still mentioning his twenty silver, the weights, the abandoned wagons and the Treasury's table.
- It ends: "Next year the Crown owes the bank more than it can pay. Lord Treasurer Fenn has asked to see you." That opens Act II.
- The backers have no line here yet.

---

## 3. What the player steers in Act I, and where it pays off

| Act I choice | In Act I | On expeditions (trip lines and door scenes) | In Act II |
|---|---|---|---|
| The start's backer | The backer's thread (§2.13); Jory's lines in `charter` | Lines about the pensions, Elsie Varley's shop, the co-op on the river steps, Amos at Port Anselm | One beat each (34–37); Orme brings Coster's proof (40) and speaks at the scales (50) |
| Arm the guild (`start_arms`) | Gil's first scene reads it | — | — |
| The silver: delivered, lost, declined or abandoned | The payment day's version; the tapestry's opening; the *Lord Treasurer Visits* Date; Late payments | Lines on the Wenmouth road for all four; *The Crown's Wagons* after abandoning it | Fenn's opening and trust in 31; his lean (sell after a loss) |
| The Treasury's table (`fenn_ally`) | Half a Year | *A Treasury Writ*; a line in Old Pellam | Counts as one step on the Treasury in 42 |
| What Vorn let slip (`vorn_slip`) | Fenn's stakes (+15) in the summons; asking Vorn if the bank wants the convoy to fail | — | 32's version; reading her words into the record at the vote (44) |
| Bank work (`ostranders_open`) | Bank contracts, the *Books* Date, Brune's donation | Vorn's surveys in Old Pellam, Kell and the Burrows | 32 fires |
| The bank paid 200 of the loan | Coster takes it personally | — | Vorn calls the favor in (32); refusing costs Ostrander's −10 |
| Vorn told, misled or honest | The convoy's dangers; the payment day's text | — | — |
| The riot: fed, held, broken or barred | Dagny's opening; Pask's opening; Fenn's letter; Orme's and the co-op's scenes | Lines in the Lower Town and among rioters | — |
| Dagny's contact or friendship; Ansel freed or lost | Dock tips; Half a Year | Ansel on the quays or on the galleys | The picket asks warmly or coldly (41); the porters in the gallery (44) |
| Pask: deal or report | Supply prices or thefts; the strongbox | The Mudlarks' channel and their friends on the river | Who brings Coster's proof (40); Pask's count of the ships (55) |
| Coster: the weights, the page, exposed or squeezed | Loan −40, −20 or −150; Half a Year | Hesketh's weights | Whether 40 fires, and what owning him costs; who speaks at the scales (50) |
| The salts | Saint Oda's standing; the fair | Saint Oda's salts | Brune can speak at the vote (44); 47 reads it |
| The tapestry | Treasury standing; Half a Year | The Siege of Carrow at Harrowmere or in the hall | — |
| Aske's silver: saved, lost, betrayed, lapsed or left alone | The Fourteen's standing | The Aske silver on Drover's Road | Who comes in 38 (Aske or Ferrers); whether the silver pays for the seats; 46 |
| The Hobbs: the share, the pact, telling Marta | 25% of pay; the buy-back | *Hobb's People Are Packing* reads `isbet_betrayed`; lines on the share and the war | Marta's question (33) and her heir (53); Isbet's mood |
| Mayne: the question, the colors | The Ninth as a rival | The Ninth's deserters, Crewe's toll house | How easily Mayne sits out in 54 |
| The Assay license; Plaice alive or dead | Fines; Amos's hearing | — | Who publishes the light penny (49) |
| Hanging the names or striking them | Morale; later deaths | — | — |

---

## 4. Expeditions as story

Every contract is walked as an expedition to a real place: three zones and a boss. A short route stays in the first zone, a medium one reaches the second, and a long one goes through all three to the boss. Beyond Old Pellam a boss is posted only once a squad has reached that site's second zone, and only one squad at a time can be on its way to one.

| Site | Zones | Boss and who posts it (base pay; the board multiplies it by 1.65 and adds travel) | What beating it changes |
|---|---|---|---|
| **Old Pellam**, the buried first town under the Lower Town | the Culverts, the Buried Streets, the College Sink | the Kiln Engine, the college's old furnace (*Put Out the Kiln*, the Treasury) | The posting comes off the board; long routes end in the Kiln's yard, against two lesser engines. A trip line about the broken Kiln. |
| **Varrow** | the Lower Town, the Quays, the Rookeries | Lew Rudd, who rents out muscle (*Rudd's Yard*, the Lower Town, base pay 480) | Lower Town +8, renown +3. *Rudd's Old Yard* is posted after. |
| **Kell Mines** | the upper workings, the Sump, the Trevick level | Gaffer Moyle, a claim-jumper with a powder keg (*The Trevick Level*, the lender, 650) | the lender +8, renown +3. *Moyle's Chair* after. |
| **The Saltfens** | the reed paths, the Pans, the Withies | the Dean, a marsh boar (*The Dean*, the lender, 700) | the lender +6, Lower Town +2, renown +3. *The Dean's Wallow* after. |
| **Drover's Road** | the hill road, Brannock Moor, Skell Gap | Sergeant Abner Crewe, a deserter from the Ninth (*The Toll House at Skell Gap*, the Treasury, 620) | Treasury +8, renown +3. The Ninth's colors come home, and Mayne comes for them (§2.9). *The Toll House Again* after. |
| **Harrowmere** | the lake shore, the bridge houses, the Holms | Old Gullet, a huge pike (*Old Gullet*, the Mudlarks, 600) | Mudlarks +8, renown +3. *Old Gullet's Water* after. Never posted while the Mudlarks are at −30 or worse. |
| **Port Anselm** | the Wenmouth road, the Burrows, the Strand | Mags Tull and her wreckers (*Mags Tull's Lantern*, the Treasury, 700) | Treasury +8, renown +3. *Tull's Cove* after. |

Bosses are animals, people or a mechanism. Nothing is evil or supernatural. Each falls once, and its report says what the place makes of it.

**Story contracts on the road.** Hesketh's weights and Ansel are in Varrow, the salts in the Saltfens, the tapestry at Harrowmere, the Aske silver on Drover's Road, all short. The Crown's silver is medium (the Wenmouth road, then the Burrows). None of them meets a boss.

**Story lines on a trip.** 58 lines show what the story has done to the places the squad goes (`expeditions/data/lines-story.ts`). A trip carries at most one at each of four points: setting out, at the site, the first group met, and coming home. They change no roll. They cover the silver, the riot and Unrest, Dagny and Ansel, the weights, Old Pellam and the Kiln, the salts, the Mudlarks, the tapestry, the Aske silver, the Ninth, the Hobbs, the bank's tidewaiters and the backers.

---

## 5. The game's mechanics

### The week

- One turn is a week, and a season is 12 weeks. Act I is weeks 1–30, Act II runs to week 96.
- In a week the player takes contracts, prepares and sends squads, gives idle members orders, shops, builds, crafts, lobbies and answers scenes.
- **Ending the week** takes a press-and-hold and opens the week report: squads' news, money in and out, dispatches, street talk and Jory.

### Money and the loan

- Every week costs wages, the hall's upkeep (15 plus each building's), and supplies eaten.
- **The loan** (650–1,000) grows 1% a week. Every four weeks a payment of 6% of it falls due (at least 25). If the coin is short, the guild sells its goods first, and the lender waits up to three weeks while a squad is away. A missed payment adds 20 to the loan and costs the lender's standing −8.
- **The guild fails** at 3 missed payments, after 4 weeks in the red, after 6 weeks of Treasury standing at −60 or worse or Heat at 100 (the guild license is revoked), or with nobody left and under 40 silver.
- **Pay early** from the Hall screen, and it counts toward the next payment.

### Members and Professions

- **Eight Professions:** Vanguard, Skirmisher, Marksman, Arcanist, Chaplain, Scout, Envoy and Infiltrator.
- **Approaches:** Assault, Stealth, Guile, Endurance and Arcana. Scene checks use the best member at home.
- **Members** carry health, fatigue, morale, loyalty, traits, wages and a level. They bring home scars, habits, Exposure and Sink changes.
- **Weekly orders for idle members:** rest, train, gather rumors, work the docks, scout, build or guard the hall.
- Low loyalty makes a member desert. Death is permanent.

### Contracts and expeditions

- **The board** posts jobs from every patron. A job names a site, a route length and a goal. Some are contested by a rival.
- **Prep:** pick the squad and their ranks, gear, a 12-slot pack (food, bandages, lamp oil, tools, wet masks, reagents, Drafts), and standing orders.
- **Odds:** the prep sheet shows the chance of meeting the goal and the chance someone dies, each as a range while dangers are hidden, and each member's own risk. Intel, a Scout or a tavern rumor reveals hidden dangers.
- **On the road:** two squads can be out at once, three with a Muster room. Each trip is settled when it leaves and revealed a week at a time.
- **Door scenes:** a distant trip may get one (§2.14). *Call them back* is the only way to stop a squad after that.
- **Results:** a report with a tier (Triumph, Success, Costly Success, Failure, Disaster), the dead, the loot and the pay. Rivals can wait on the road home and take a third of the load.

### The Council

- **Nine seats:** the Treasury 3, the lender 2, Ostrander's 2, the Lower Town 2.
- **Each season** two decrees are posted in its seventh week and voted at the end of its twelfth.
- **The guild** declares a stance on each and moves one seat-holder a week: lobbying with Influence, blackmail with Intel, or a bribe with silver and Heat. Hobb & Daughters lobby for the bank.
- **A passed decree** lasts a season and changes prices, pay, Heat or the clocks. The Grain Levy, Less Silver in the Penny, Collectors' Licenses, the Usury Cap, Martial Law on the Docks, the Licensed Guilds Tax, the Bread Dole, Toll Relief, and in year two three more.

### Factions

- **Seven factions**, each with standing from −100 to 100: the Treasury, the lender, Ostrander's, the Lower Town, and, once their character is met, Saint Oda's, the Fourteen and the Mudlarks.
- **Courting** a faction costs 3 Influence for +6.
- **Perks:**
  - Saint Oda's heals your wounded faster at 20.
  - The Fourteen give Influence at 25.
  - The Mudlarks cut supply prices 10% at 20, and steal from your stores at −25.
- **A patron at −30** stops posting work.

### Rivals, feuds and wars

- **Three rivals:** Hobb & Daughters from the start, the Ninth once Mayne arrives, and the Assay Office once Plaice visits.
- **Each rival** has a weekly plan the guild can spy on (2 Intel) and counter.
- **A feud** (0–100) rises with contested jobs (+9, +8 from year two) and hostile moves, and fades each week. At 25 it is a feud, at 60 open war.
- **Operations:** plant a spy or smear them at any stage; hire away a member or hit a job in a feud; raid their shipment or kill a leader at open war.
- **Killing a leader:**
  - Marta: Isbet runs the firm.
  - Both Hobbs: the firm closes, or Wren takes over once the guild knows her.
  - Mayne: the Ninth break up.
  - Plaice: the Office sleeps for 12 weeks, then a new head arrives already feuding.
- **Diplomacy:** a truce, paying them off, or a pact against another rival.

### Legends

- Members earn **fame** from deeds. At 20 they are Known, at 75 Renowned (wage +2, rivals make offers).
- At 115, with level 5 and 23 missions, they are Legendary (wage +3, renown +4).
- **A new Legend** is named by the street (`legend_named` *A Name in the Streets*): a nickname or a place. The player picks a signature ability.
- **The target** is one or two Legends by week 96.

### The Workshop and the market

- **The market** sells gear, supplies and materials. Buying or selling a lot moves the price. Goods sell back at half price, materials at 70%.
- **Buildings in the Hall:** the Great Hall (room for more members), Forge, Stillroom, Infirmary, Training Yard, Spymaster's Den, Stables and Muster room. One builds at a time.
- **The Workshop** turns materials into gear at the Forge and Stillroom.

### Heat

- Heat (0–100) rises with illegal work, bribes and operations, and falls 2 a week (3 at Treasury standing 30 or more).
- 4 Influence cools it by 12.
- At 80 or more the Treasury's standing falls 3 a week. At 100 the guild license is in danger.

### The Debt clocks

- **Four clocks** move every week and react to the story and the Council: **Late payments** (how far behind the Crown is with the bank), **Leverage** (how much the bank owns), **Unrest** (the Lower Town) and **Coin Trust** (whether people trust the penny; low trust raises prices).
- **In year one** Late payments drifts up 0.6 a week, 1.8 after the silver was lost.
- **From year two** each clock above its resting level moves 6% of the way back to it each week (Coin Trust from either side). The resting levels are Late payments 50, Leverage 40, Unrest 45 and Coin Trust 40. Late payments also rises 1.4 a week.

### License dues and the Crown's payment day

- **License dues** start in the first week of year two (week 49). The Treasury takes 3.5% a week of what the guild holds above 1,000 silver (its silver plus unsold loot). Treasury standing of 30 or more takes a quarter off.
- **The Crown's payment day** is the last week of each season from year two (weeks 60, 72, 84, 96). The Treasury pays if Late payments is below 62 (Late payments −8, Coin Trust +2). If not, it misses (Leverage +4, Unrest +3). Payment days stop once the Crown stops paying the bank.

---

## 6. Act II, "Default" (weeks 30–96)

Act II runs from week 30 of year one to the end of year two (week 96). It is complete as of v0.22.0. Every scene in full is in the samples: `act2-2-samples.md` (31–37), `act2-3-samples.md` (38–44), `act2-4-samples.md` (45–52) and `act2-5-samples.md` (53–56). The canon is `docs/STORY.md` §5f–§5i. This section is `act2-summary.md`, with its links to Act I updated.

### The question

The Crown can't make next year's four payments to Ostrander's. In the summer of year two the Council chooses how the Crown answers the bank. There are four answers, and each one hurts somebody different:

| Answer (as the player reads it) | Who pays | What it does at once | What it does through year three |
|---|---|---|---|
| **Sell what the Crown still owns** (the chain house, the Crown mills, the Treasury's buildings on Quay Street, one Treasury seat) | The Crown | Late payments −35, Leverage +15; a Treasury seat goes to Ostrander's | The bank's contracts pay 10% more |
| **Tax every household in Varrow** | The Lower Town | Late payments −25, Unrest +15 | Supplies cost 20% more; Unrest keeps rising |
| **Put less silver in the penny** | Everyone holding pennies | Late payments −30, Coin Trust −25 | Coin Trust keeps falling |
| **Stop paying the bank** | Whoever the bank collects from | Late payments fixed at 100; no more payment days | The bank's members walk out of the Council; every other seat-holder leans against the bank |

Left alone, the Council sells. Every other answer takes work.

### The beats

**Part A, the Crown's numbers (year one, weeks 30–56).**
- **31 The Crown Can't Pay.** Fenn names the four answers and the vote. The guild can count the Crown's stores for him (a story contract that earns his trust).
- **32 The Next Treaty.** Vorn either pays the guild to keep the bank's plan for the next treaty quiet (if she let it slip in Act I), or asks the guild to argue for the sale. If the bank paid 200 of the guild's loan in Act I, she calls that favor in here.
- **33 Marta Asks a Question.** Marta is ill. Which daughter should run Hobb & Daughters: Isbet, who keeps the bank's work, or Wren, who gives families time to pay?
- **34–37 The backers' second beats** (one per start): the old soldiers offer to fight, Orme offers the lender's votes, the co-op collects a strike fund, Mirela proves the new pennies are already light.

**Part B, the Council (year two spring and summer, weeks 50–72).**
- **38 The Fourteen Split.** Lady Aske wants the families to buy the bank's two Council seats; Lord Ferrers wants the money spent keeping the bank patient. Saving Aske's silver in Act I pays for the seats.
- **40 Coster Sells the Lender's Votes.** Ruin him, own him, or leave his deal with the bank alone.
- **41 The Porters Stop Work.** Stand on Dagny's picket, open the quays for the lender, or stay out.
- **42 Fenn Asks What You Would Do.** If Fenn trusts the guild, its advice sets the Treasury's three seats. If not, the guild can pay to be heard.
- **44 The Crown's Answer (the vote, where the threads meet).** The vote. The guild gets one last move from what it built: Dagny's porters in the gallery, Sister Brune or Lady Aske speaking, Vorn's words read into the record, or 300 silver to the aldermen.

**Part C, the Answer (year two autumn and winter, weeks 74–94).** Two scenes for whichever answer passed:
- **Sale:** the guild can guard the bank's new chain house (45), and the bank's assessors come for Aske's castle (46).
- **Tax:** Fenn offers Saint Oda's a Council seat for a sermon (47); the tax collectors meet a crowd on Tallow Street (48).
- **Thinner pennies:** Plaice finds the penny lighter than the decree and must publish (49); the lender weighs every penny and the market stalls close (50).
- **Stopping payment:** Vorn delivers the bank's notice and offers a retainer (51); Fenn asks who should take the bank's empty seats (52).

**Act II's close (weeks 76–96), for every answer.**
- **53 Marta Steps Down.** Marta retires to the coast. Isbet runs the firm and keeps the bank's work (the guild can buy a 16-week truce), or Wren runs it, drops the bank and offers a pact for next year, while Isbet goes to collect for the bank herself.
- **54 Mayne Is Offered the Bank's Money.** The bank is hiring a foreign company and has offered the Ninth a year's pay. Match it (250 silver: the Ninth take the guild's pay and keep a 24-week truce), talk Mayne into sitting out, or let the Ninth march with the bank.
- **55 Pask Counts the Bank's Ships** (minor). The bank has hired ships to close the river in the spring. Buy her count for the guild's stores or for Fenn's grain.
- **56 Two Years.** The act's summary: one line for each outcome, then the bank's next move for the answer that passed. It ends the scripted story for now.

### How the player steers the answer

There are four levers, and Act I decides which are cheap:
1. **Fenn's trust.** Built in Act I (delivering the silver, telling him the bank's aim, the tapestry) and Act II (the count, Mirela's proof). At 3 or more, scene 42 lets the guild set the Treasury's three seats. Without it, three weeks of lobbying move them.
2. **Lobbying** with Influence once the Answer is posted (week 67), one seat-holder a week, at rising cost. Hobb & Daughters lobby for the sale against the guild.
3. **Scenes that move a seat-holder for free:** the Fourteen's seats (38), Coster (40), the strike (41), Orme's votes (35), Vorn's treaty (32) and the spring audit of the bought seats.
4. **The braid's last move** (44).

The cheapest route to each answer:
- **Sell:** do nothing.
- **Stop paying:** Fenn's advice (with trust), or the Fourteen's seats plus the Lower Town.
- **Tax:** move the Treasury and the lender. Leaving Coster's deal alone closes this unless Brune speaks.
- **Thinner pennies:** move the Treasury and the Lower Town. The lender never votes for it.

### What each Act I choice changes in Act II

The full table, with each choice's effect in Act I and on expeditions as well, is in §3.

| Act I choice | What it changes |
|---|---|
| The Crown's silver delivered, lost, declined or abandoned | Fenn's opening, his trust, and his lean (sell after the silver was lost) |
| What Vorn let slip about the next treaty | Scene 32's version; the vote-day move "read Vorn's words into the record" |
| The bank paying 200 of the loan | Vorn calls in that favor in 32; refusing her costs Ostrander's standing |
| Dagny: the bread riot and Ansel | Whether she asks the guild onto the picket warmly or coldly; the porters in the gallery |
| The fever salts | Sister Brune can speak at the vote |
| Aske's silver saved, lost, betrayed or never sent for | Whether the Fourteen can afford the bank's seats; whether Aske or Ferrers comes; Aske's words in 46 |
| Coster's page, the short weights, Coster exposed | Whether Coster's scene fires, and what owning him costs |
| Isbet's private pact, telling Marta, killing a Hobb | Marta's question (warm, cold, or a letter); who runs the firm in 53 |
| Pask's market or reporting her | Who brings Coster's proof; whether Pask's count comes in 55 |
| Mayne: the colors, the question about Cassel Ford | How easily Mayne sits out in 54 |
| The Assay license, Plaice alive or dead | Who publishes the light penny in 49 |
| The backer | One Act II beat each (34–37), and Orme speaking in 40 and 50 |

### New mechanics in Act II

- **Council seats are state.** Seats can move: the Fourteen can buy the bank's two, the sale gives the bank a Treasury seat, Saint Oda's can take one after the tax, and the bank's seats can be given away after the Crown stops paying.
- **The Crown's Answer** is a four-way vote with its own lobbying rules (Influence only; each step on a seat-holder costs more than the last; earlier choices lock some seat-holders against some answers, and some follow the guild's answer), shown on its own card on the Realm screen.
- **The Crown's payment days** from week 60: the Crown pays or misses each season, which moves the clocks.
- **Each answer's lasting effects,** including the resting levels of the clocks, so the answer still shows a year later.
- **Story contracts can move seats and attitudes** (the seat money, holding Aske).
- **The strike's picket** takes city work off the board for two weeks.
- **The Hobbs' succession** (new in v0.22.0). Marta retires, and whoever runs the firm is its leader in a war. Under Wren the firm stops lobbying for the bank.
- **Truces from story choices** (new in v0.22.0): Isbet's 16 weeks, and the Ninth's 24 weeks if the guild pays them.

### What Act III must collect

The bank's retainer (`bank_side`: the guild must pay it back if it stands with the city), `bank_undecided`, the chain-house guard, the Hobbs' heir and Wren's pact, where the Ninth stand, and Pask's count. These are listed in `docs/handover/act2-5.md`.

---

## 7. Endings and what's next

Acts III and IV, the five endings and the after-game are designed in `docs/design/ARC.md`. None of them is built yet.

- **Act III, "The War of Collection"** (year three): the bank closes the river and hires foreign companies. The act's threads meet at the river chain.
- **Act IV, "Settlement"** (year four): the bank's debt notes are sold and traded, and whoever holds them holds Varrow.
- **The endings:** Free Realm, The Bought Crown, The Settlement, The House of Ledger & Blade, and Ruin.
- **After the ending:** generated storylines, Ambitions the player chooses, and retirement.

Today, *Two Years* (week 95–96) ends the scripted story. The game goes on after it with contracts, the Council, rivals and random scenes, but no new beats.

---

## 8. Mismatches found

The code wins in each case. None of these changes what a player sees except as noted.

1. **Isbet's pact covers every contract, not only river work.** STORY.md §5 (beat 12) and a rival dispatch in `rivals/war.ts` say the Hobbs contest "far less river work". The board (`economy/board.ts`) cuts the Hobbs' interest in **every** contract to 35% while Isbet lives, and the scene's detail line says "fewer of your contracts". The war dispatch ("She keeps to her pact with your guild on the river work. Everywhere else her crews go after your contracts.") contradicts the board.
2. **The Dean is posted by the lender only.** STORY.md §5d's site table says the Saltfens boss is posted by "the lender and the Porters". `fens_dean` in `contracts-sites.ts` has the lender as its only patron.
3. **The writ of good conduct also gives Treasury +6.** STORY.md §5 (beat 13) lists only Heat −20. The code and the detail line give Heat −20 and Treasury +6.
4. **Outside STORY.md: `docs/DESIGN.md` §2b and §10 are out of date.** They use the old terms (charter, Weighhouse, Exchequer, crowns) and an old survival figure (54–66%). §2b says the backers' starts are "little cash, a small loan" and so on, which still matches the code in spirit. §12 still describes a "field report" on arrival with the option to withdraw, which no longer exists: a squad can only be called back at the door.
5. **Fenn quotes the convoy's pay, but the board pays more.** In `silver_summons` Fenn says "Two hundred and twenty silver" (280 after a good haggle). `silver_convoy` has `baseReward: 220`, and `generateContract` (`economy/board.ts`) multiplies every contract's base pay by `REWARD_SCALE` (1.65) and adds 45 per travel step, so the posted pay is well above 220, and the haggle adds 60 on top of that. This is a disagreement inside the code (dialogue against board), and the owner should decide which is meant.
