## Thread: The backers

Hamo Prentice and Tobin Moss, Matthias Orme, Nan Tolley, Mirela Dask and Amos Kettering. Whoever paid for the guild license: three or four beats in the first half year, only for that start. See the story bible, section 5e.

### The Old Soldiers Want to See the Books

`vets_books` · Story beat 18 · data/backer-scenes.ts:86

**When:** Weeks 4–8; when opensFor('veterans').

**Reads:** `start_arms` (set by **A Guild License and a Debt** (`charter`)); `vets_books` (set by this scene).

_Speaker: Hamo Prentice_

> Hamo Prentice comes to the hall. He is one of the four old soldiers who paid for your guild license, and he speaks for the other three. He was a quartermaster sergeant in the Ninth until the treaty disbanded it.
>
> "We put our back pay into this guild," he says. "I want to see where it went."
>
> [IF start_arms] He looks at the mail on the rack. "Good. You spent some of it on armor." [ELSE] [IF crowns < 150] He has heard that the guild is short of money. [END] [END]

- **Show him the ledger** · _Treasury +3. Hamo will speak well of the guild to his friends from the army._ · `vets_books/root/c1`
  “He reads every page and asks about the wages. "Honest books," he says. "I'll tell the others."”
  Sets `vets_books`.
- **Promise the four of them a share of the profits** · _Morale +5. Later in the year Hamo will come for 100 silver._ · `vets_books/root/c2`
  “"A share is fair," he says. "We'll hold you to it."”
  Sets `vets_share`.
- **Tell him the guild is yours to run** · _Treasury −3. Hamo stops speaking for the guild._ · `vets_books/root/c3`
  “"Then it's your guild," Hamo says. "At the half year we'll want our money back."”
  Sets `vets_shut`.

**Leads to:**

- `vets_books` → **The Cassel Ford Pensions** (`vets_pensions`)
- `vets_share` → **The Old Soldiers' Half Year** (`vets_year`)
- `vets_shut` → **The Cassel Ford Pensions** (`vets_pensions`), **The Old Soldiers' Half Year** (`vets_year`)

### The Cassel Ford Pensions

`vets_pensions` · Story beat 19 · data/backer-scenes.ts:121

**When:** Weeks 9–13; after The Old Soldiers Want to See the Books (`vets_books`); when backedBy('veterans').

**Reads:** `vets_books` (set by **The Old Soldiers Want to See the Books** (`vets_books`)); `vets_shut` (set by **The Old Soldiers Want to See the Books** (`vets_books`)).

_Speaker: Hamo Prentice_

> [IF vets_shut] Hamo Prentice is back. "Tobin made me come," he says. [ELSE] Hamo Prentice is back. [END]
>
> "The Treasury owes a pension to everyone who fought at Cassel Ford," he says. "It has missed the last three quarters. Now it has found 300 silver for the ones who live in the Lower Town. It needs a guild to carry the money to the Copper Kettle and pay it out."
>
> "The Treasury's muster clerk served with me. He'll give you the job if I ask him."

- **Take the job** · _Adds the story contract "The Cassel Ford Pensions". Success: Treasury +6, Lower Town +5, Renown +2. Failure, or letting it lapse: Treasury −4, Lower Town −3._ · `vets_pensions/root/c1`
  “"I'll tell the clerk," Hamo says. "The chest will be ready at the Treasury door."”
  Adds story contract **The Cassel Ford Pensions** (`pension_chest`).
- **Say the guild is too busy** · _Treasury −2. The Treasury's own guard will carry the money._ · `vets_pensions/root/c2`
  “"The Treasury guard will carry it, then," Hamo says.”
  Sets `vets_pensions_skipped`.

**Leads to:**

- `vets_pensions_skipped` → **The Old Soldiers' Half Year** (`vets_year`)

#### Story contract: The Cassel Ford Pensions

`contract:pension_chest` · data/backer-scenes.ts:699

- _type:_ “Story”
- _titles[1]:_ “The Cassel Ford Pensions”
- _description:_

  > The Treasury is three quarters behind on the pensions of the old soldiers of Cassel Ford who live in the Lower Town. Carry 300 silver from the Treasury to the Copper Kettle and pay each soldier their share. The whole Lower Town knows the money is coming.

- _phases[1]:_ “The Treasury Door: Sign for the chest and count it in front of the clerk.”
- _phases[2]:_

  > Through the Lower Town: Carry the chest down to the Copper Kettle. Someone will try to take it.

- _phases[3]:_ “Paying Out: Pay each soldier their share and get their mark in the Treasury's book.”
- _expire.title:_ “The pensions went without you”
- _expire.text:_

  > The pension job lapsed. The Treasury's own guard carried the chest to the Copper Kettle. Hamo Prentice knows the guild let the job go.

- _Sets:_ `vets_pensions_paid` → **A Soldier Who Needs Work** (`vets_comrade`), **The Old Soldiers' Half Year** (`vets_year`); `vets_pensions_lost` → **A Soldier Who Needs Work** (`vets_comrade`), **The Old Soldiers' Half Year** (`vets_year`); `vets_pensions_skipped` → **The Old Soldiers' Half Year** (`vets_year`)

### A Soldier Who Needs Work

`vets_comrade` · Story beat 20 · data/backer-scenes.ts:151

**When:** Weeks 14–18; after The Cassel Ford Pensions (`vets_pensions`); when backedBy('veterans').

**Reads:** `ninth_active` (set by **An Offer for Your Best** (`mayne_offer`)); `vets_pensions_lost` (set by contract **The Cassel Ford Pensions** (`pension_chest`)); `vets_pensions_paid` (set by contract **The Cassel Ford Pensions** (`pension_chest`)).

_Speaker: Tobin Moss_

> Tobin Moss, another of the four old soldiers who paid for your guild license, brings an old comrade from the Copper Kettle. They fought together at Cassel Ford. The comrade has been out of steady work since the Ninth was disbanded. They owe the Kettle 40 silver for a room.
>
> "They can still use a spear," Tobin says. "They need work, or someone to clear the debt."
>
> [IF vets_pensions_paid] Your people paid this soldier a pension at the Kettle. It was too small to clear the debt. [ELSE] [IF vets_pensions_lost] This soldier's pension was in the chest your people lost. [END] [END]

- **Take them on** · _A recruit joins at a low wage, a Veteran of the Lost War._ · `vets_comrade/root/c1`
  Shown only if: not hallFull(s).
  “They move into the hall that night.”
  Sets `vets_comrade_hired`.
- **Pay the debt at the Kettle** · _−40 silver. Lower Town +2._ · (needs crowns: 40) · `vets_comrade/root/c2`
  “Tobin takes the silver down to the Kettle himself.”
  Sets `vets_debt_paid`.
- **Send them to Captain Mayne** · _Mayne +10. The Ninth gain a soldier (Renown +1 for the Ninth)._ · `vets_comrade/root/c3`
  Shown only if: ninth_active and alive(s, 'mayne').
  “"Mayne takes anyone who fought at the Ford," Tobin says.”
- **Turn them away** · _[IF hobbsOpen(s)] Morale −3. Hobb & Daughters hire them (Renown +1 for the Hobbs). [ELSE] Morale −3. [END]_ · `vets_comrade/root/c4`
  “[IF hobbsOpen(s)] Tobin takes them back to the Kettle. By the end of the week they are working for the Hobbs. [ELSE] Tobin takes them back to the Kettle. By the end of the week they are working on the docks. [END]”
  Sets `vets_turned_away`.

**Leads to:**

- `vets_comrade_hired` → **The Old Soldiers' Half Year** (`vets_year`)
- `vets_debt_paid` → **The Old Soldiers' Half Year** (`vets_year`)
- `vets_turned_away` → **The Old Soldiers' Half Year** (`vets_year`)

### The Old Soldiers' Half Year

`vets_year` · Story beat 21 · data/backer-scenes.ts:200

**When:** Weeks 18–21; after A Soldier Who Needs Work (`vets_comrade`); when backedBy('veterans').

**Reads:** `vets_comrade_hired` (set by **A Soldier Who Needs Work** (`vets_comrade`)); `vets_debt_paid` (set by **A Soldier Who Needs Work** (`vets_comrade`)); `vets_pensions_lost` (set by contract **The Cassel Ford Pensions** (`pension_chest`)); `vets_pensions_paid` (set by contract **The Cassel Ford Pensions** (`pension_chest`)); `vets_pensions_skipped` (set by **The Cassel Ford Pensions** (`vets_pensions`), contract **The Cassel Ford Pensions** (`pension_chest`)); `vets_share` (set by **The Old Soldiers Want to See the Books** (`vets_books`)); `vets_shut` (set by **The Old Soldiers Want to See the Books** (`vets_books`)); `vets_turned_away` (set by **A Soldier Who Needs Work** (`vets_comrade`)).

_Speaker: Hamo Prentice_

> Hamo Prentice and Tobin Moss come to the hall together. It is half a year since the four of them paid for your guild license.
>
> [IF vets_pensions_paid] The pension money reached every soldier at the Kettle. The Treasury's muster clerk has told his office who carried it. [ELSE IF vets_pensions_lost] The old soldiers at the Kettle still talk about the pension chest your people lost. [ELSE] [IF vets_pensions_skipped] The Treasury guard carried the pensions in the end. [END] [END]
>
> [IF vets_comrade_hired] Tobin asks after the comrade you took on. [ELSE IF vets_debt_paid] Tobin says the Kettle has let his comrade keep the room. [ELSE] [IF vets_turned_away] [IF hobbsOpen(s)] Tobin says his comrade is working for Hobb & Daughters now. [ELSE] Tobin says his comrade is working on the docks now. [END] [END] [END]
>
> [IF vets_share] "You promised us a share," Hamo says. "We've come for the 100 silver." [ELSE IF vets_shut] "You told us to keep out of the guild," Hamo says. "So we want some of our money back. 80 silver, or we tell every old soldier in Varrow to stay away from you." [ELSE] "Your books were honest," Hamo says. "The four of us have 60 silver more to put in. Or we can use our names for you at the Treasury. Which is more use to you?" [END]

- **Take their 60 silver off the loan** · _Your loan falls by 60 silver._ · `vets_year/root/c1`
  Shown only if: owesLoan(s).
  “Hamo takes the money to the lender himself and brings back the receipt.”
- **Take their 60 silver for the strongbox** · _+60 silver._ · `vets_year/root/c2`
  Shown only if: not (owesLoan(s)).
  “Hamo counts the silver into the strongbox himself.”
- **Ask them to speak for the guild at the Treasury** · _[IF (vets_pensions_paid)] Treasury +7, Influence +2 (the muster clerk remembers the pensions). [ELSE] Treasury +5, Influence +1. [END]_ · `vets_year/root/c3`
  “"We'll go to the Treasury this week," Hamo says.”

### The Wool Merchant Calls

`orme_visit` · Story beat 22 · data/backer-scenes.ts:284

**When:** Weeks 4–8; when opensFor('merchant').

**Reads:** `coster_job` (set by **The Man with the Scales** (`coster_interest`)); `weights_exposed` (set by contract **Short Weight at Hesketh's** (`false_weights`)); `weights_failed` (set by contract **Short Weight at Hesketh's** (`false_weights`)).

_Speaker: Matthias Orme_

> Matthias Orme comes to the hall. He is the wool merchant who paid for your guild license, and he sits on the board of the lender, the merchants' bank that holds your loan.
>
> "I paid for your license because I need a guild I can call on," he says. "My wool goes out on bad roads. When I need people, I want yours first."
>
> [IF weights_exposed] "I hear you proved Hesketh's short weights for Alderman Coster. Good. Coster pays on time." [ELSE] [IF coster_job and not weights_failed] "I hear Alderman Coster has you checking the weights at Hesketh's. Good. Coster pays on time." [END] [END]

- **Give him first call on your people** · _Lender +5, Lower Town −2. Orme will ask for favors._ · `orme_visit/root/c1`
  “"Good," Orme says. "I'll send word when I need you."”
  Sets `orme_first_call`.
- **Offer him the posted rate, like anyone else** · _Lender +1._ · `orme_visit/root/c2`
  “"Fair enough," Orme says. "I'll pay what the board says."”
  Sets `orme_fair`.
- **Tell him the license bought him nothing more** · _Lender −4, Lower Town +3. Orme will remember it when the lender reviews your loan._ · `orme_visit/root/c3`
  “"I see," Orme says. "I'll remember that when the board meets."”
  Sets `orme_refused`.

**Leads to:**

- `orme_fair` → **The Lender's Board Meets** (`orme_board`)
- `orme_first_call` → **A Debt on Tallow Street** (`orme_debt`)
- `orme_refused` → **A Debt on Tallow Street** (`orme_debt`), **The Lender's Board Meets** (`orme_board`)

### A Debt on Tallow Street

`orme_debt` · Story beat 23 · data/backer-scenes.ts:321

**When:** Weeks 10–15; after The Wool Merchant Calls (`orme_visit`); when backedBy('merchant').

**Reads:** `orme_first_call` (set by **The Wool Merchant Calls** (`orme_visit`)); `orme_refused` (set by **The Wool Merchant Calls** (`orme_visit`)); `riot_broken` (set by **Bread and Stones** (`bread_riot`)); `riot_fed` (set by **Bread and Stones** (`bread_riot`)).

_Speaker: Matthias Orme_

> Orme sends for you. A dyer on Tallow Street, Elsie Varley, owes him 120 silver for wool she took on credit last winter.
>
> "Collect it for me," Orme says. "You keep a third of whatever you bring back."
>
> [IF orme_first_call] "You did give me first call on your people." [ELSE] [IF orme_refused] "I know you said the license bought me nothing. This job pays." [END] [END]
>
> [IF riot_fed] Varley was in the bread line when your guild handed out bread. [ELSE] [IF riot_broken] Varley was in the crowd your people broke up at the bread market. [END] [END]

- **Collect all of it** · _+40 silver. Lender +3, Lower Town −6, Unrest +2. Varley loses her shop._ · `orme_debt/root/c1`
  “Your people take the silver and the dye vats. Varley closes her shop at the end of the week.”
  Sets `orme_dyer_squeezed`.
- **Agree a payment plan with her** · _Guile check. Success: +15 silver, Lender +2, Lower Town +2. Failure: Lender −3, and Orme gives the job to [IF hobbsOpen(s)] the Hobbs [ELSE] another firm [END]._ · (guile check, difficulty 13) · `orme_debt/root/c2`
  On success: “Varley agrees to pay Orme 10 silver a month. Orme accepts the plan.”
  On failure: “Varley offers 2 silver a month. Orme says that is no use to him and gives the job to [IF hobbsOpen(s)] Hobb & Daughters [ELSE] another firm [END].”
  Sets `orme_dyer_plan`; on failure sets `orme_job_refused`.
- **Refuse the job** · _[IF orme_first_call] Lender −8, because you promised Orme first call. Lower Town +2. [ELSE] Lender −3, Lower Town +2. [END]_ · `orme_debt/root/c3`
  “Orme gives the job to [IF hobbsOpen(s)] Hobb & Daughters [ELSE] another firm [END].”
  Sets `orme_job_refused`.

**Leads to:**

- `orme_dyer_plan` → **The Lender's Board Meets** (`orme_board`)
- `orme_dyer_squeezed` → **The Lender's Board Meets** (`orme_board`)
- `orme_job_refused` → **The Lender's Board Meets** (`orme_board`)

### The Lender's Board Meets

`orme_board` · Story beat 24 · data/backer-scenes.ts:361

**When:** Weeks 17–21; after A Debt on Tallow Street (`orme_debt`); when backedBy('merchant').

**Reads:** `orme_dyer_plan` (set by **A Debt on Tallow Street** (`orme_debt`)); `orme_dyer_squeezed` (set by **A Debt on Tallow Street** (`orme_debt`)); `orme_fair` (set by **The Wool Merchant Calls** (`orme_visit`)); `orme_job_refused` (set by **A Debt on Tallow Street** (`orme_debt`)); `orme_refused` (set by **The Wool Merchant Calls** (`orme_visit`)).

_Speaker: Matthias Orme_

> The lender's board meets every half year to look at its loans. Your guild's loan is on the list. Orme sits on the board.
>
> [IF orme_dyer_squeezed] Elsie Varley has told everyone on Tallow Street who took her dye vats. [ELSE] [IF orme_dyer_plan] Varley has paid two months on the plan you agreed. [END] [END]
>
> [IF orme_refused or orme_job_refused] "You turned me down," Orme says. "The board wants your loan to cost more. I can ask them to leave it alone, for 60 silver." [ELSE] [IF orme_fair] "You charged me the posted rate, as you said you would," Orme says.  [ELSE] "You've been useful to me," Orme says.  [END]"I can ask the board to take 60 off your loan. Or I can get you a seat at the wool merchants' table, where the merchants hand out work every week." [END]

- **Ask him to cut your loan** · _Your loan falls by 60 silver._ · `orme_board/root/c1`
  Shown only if: owesLoan(s).
  “The board agrees. Orme sends you the new note the same day.”
- **Ask him for the board's fee instead** · _+60 silver._ · `orme_board/root/c2`
  Shown only if: not (owesLoan(s)).
  “Orme pays the guild 60 silver from the board's fund.”
- **Take a seat at the wool merchants' table** · _Lender +8, Influence +2, Lower Town −2._ · `orme_board/root/c3`
  “"The table meets on market days," Orme says. "Now you owe me a favor."”

### The Co-op's Money

`coop_box` · Story beat 25 · data/backer-scenes.ts:440

**When:** Weeks 4–8; when opensFor('coop').

**Reads:** `riot_broken` (set by **Bread and Stones** (`bread_riot`)); `riot_fed` (set by **Bread and Stones** (`bread_riot`)).

_Speaker: Nan Tolley_

> Nan Tolley comes up from the Lower Town. She makes rope on the river steps and keeps the money box for the Lower Town co-op. The co-op's porters and small traders paid for your guild license, each with a week's wages.
>
> "Our people keep asking me what their money bought," she says. "What do I tell them?"
>
> [IF riot_fed] "The bread you handed out helped." [ELSE] [IF riot_broken] "Some of them were in the crowd you broke up at the bread market." [END] [END]

- **Pay something back now** · _−30 silver. Lower Town +5._ · (needs crowns: 30) · `coop_box/root/c1`
  “"Thirty silver," Nan says. "I'll pay the people who need it most first."”
  Sets `coop_repaid`.
- **Promise their families first place when you hire** · _Lower Town +3. If the guild stands by the co-op, it will offer you a recruit later in the year._ · `coop_box/root/c2`
  “"I'll tell them," Nan says.”
  Sets `coop_hire`.
- **Tell her the money was a gift to the guild** · _Lower Town −5._ · `coop_box/root/c3`
  “"I'll tell them that," Nan says. "They won't like it."”
  Sets `coop_snub`.

**Leads to:**

- `coop_hire` → **The Co-op's Meeting** (`coop_meeting`)
- `coop_repaid` → **The Co-op's Meeting** (`coop_meeting`)
- `coop_snub` → **The Collectors on the River Steps** (`coop_cart`), **The Co-op's Meeting** (`coop_meeting`)

### The Collectors on the River Steps

`coop_cart` · Story beat 26 · data/backer-scenes.ts:476

**When:** Weeks 10–15; after The Co-op's Money (`coop_box`); when backedBy('coop').

**Reads:** `coop_snub` (set by **The Co-op's Money** (`coop_box`)); `ostranders_open` (set by **A Visitor from Ostrander's** (`ostrander_agent`), **The Crown's Payment Day** (`quarter_day`), rules in `src/engine/actions.ts`).

_Speaker: Nan Tolley_

> Nan sends a boy for you. Ostrander's collectors are on the river steps, taking the handcarts of three co-op porters who are behind on the river tolls. The porters need the carts to work.
>
> "You owe us," Nan says. "Stop them."
>
> [IF coop_snub] "You said our money was a gift. Show me it bought something." [ELSE] [IF ostranders_open] "I know you take the bank's work too," she says. [END] [END]

- **Stand in the collectors' way** · _Lower Town +6, Ostrander's −6, Heat +3._ · `coop_cart/root/c1`
  “The collectors leave the carts and write down the guild's name.”
  Sets `coop_stood`.
- **Pay the porters' tolls** · _−50 silver. Lower Town +4._ · (needs crowns: 50) · `coop_cart/root/c2`
  “The collectors take the silver and leave the carts.”
  Sets `coop_paid`.
- **Stay out of it** · _Lower Town −4._ · `coop_cart/root/c3`
  “The collectors take the carts. Nan says she will tell the co-op.”
  Sets `coop_stayed_out`.

**Leads to:**

- `coop_paid` → **The Co-op's Meeting** (`coop_meeting`)
- `coop_stayed_out` → **The Co-op's Meeting** (`coop_meeting`)
- `coop_stood` → **The Co-op's Meeting** (`coop_meeting`)

### The Co-op's Meeting

`coop_meeting` · Story beat 27 · data/backer-scenes.ts:513

**When:** Weeks 17–21; after The Collectors on the River Steps (`coop_cart`); when backedBy('coop').

**Reads:** `coop_hire` (set by **The Co-op's Money** (`coop_box`)); `coop_paid` (set by **The Collectors on the River Steps** (`coop_cart`)); `coop_repaid` (set by **The Co-op's Money** (`coop_box`)); `coop_snub` (set by **The Co-op's Money** (`coop_box`)); `coop_stayed_out` (set by **The Collectors on the River Steps** (`coop_cart`)); `coop_stood` (set by **The Collectors on the River Steps** (`coop_cart`)).

_Speaker: Nan Tolley_

> Nan asks you to the co-op's meeting in the back room of the Copper Kettle. Forty porters and tradespeople are there.
>
> [IF coop_repaid] Nan has paid out the 30 silver you gave her. [END]
>
> [IF coop_stood or coop_paid] "You stood by us at the river steps," Nan says. "The porters see every cargo that comes off the river. They can tell you what they see, or carry for you for nothing. Which do you want?" [ELSE] [IF coop_stayed_out] "The porters lost their carts while you watched," Nan says.  [END][IF coop_snub] "Some of them want their week's wages back. That's 80 silver." [ELSE] "They want to know what their money bought. Some of them want the rest of it back. That's {coop_repaid ? 50 : 80} silver." [END] [END]

- **Pay back {owed} silver** · _−{owed} silver. Lower Town +6._ · (needs crowns: owed) · `coop_meeting/root/c1`
  “Nan counts it out to the people who need it most.”
- **Tell them what the guild has done with the money** · _Guile check. Success: Lower Town +4. Failure: Lower Town −4, Unrest +3._ · (guile check, difficulty 14) · `coop_meeting/root/c2`
  On success: “They hear you out. By the end they are asking which jobs pay best.”
  On failure: “They shout you down. Nan takes the money box home.”
- **Leave the meeting** · _Lower Town −6._ · `coop_meeting/root/c3`
  “Nan tells the room the guild has gone over to the bank.”

### What Started the Fire

`college_note` · Story beat 28 · data/backer-scenes.ts:593

**When:** Weeks 4–8; when opensFor('college').

_Speaker: Mirela Dask_

> Mirela Dask comes to the hall. She and Amos Kettering are the two Arcanists who paid for your guild license after the college expelled them over a fire in its stillroom.
>
> "The college says Amos left a still burning," she says. "I think the college's own reagents were bad. I can prove it with six weeks of tests if the guild pays for the reagents."

- **Pay for the tests** · _−40 silver. Mirela will report what she finds._ · (needs crowns: 40) · `college_note/root/c1`
  “"I'll have results in six weeks," she says.”
  Sets `college_tests`.
- **Ask her to brew for the guild instead** · _Gain a Fire Oil. Mirela will brew in your cellar._ · `college_note/root/c2`
  “She sets up a still in the cellar that afternoon.”
  Sets `college_brew`.

**Leads to:**

- `college_brew` → **The Stillroom Report** (`college_proof`)
- `college_tests` → **The Stillroom Report** (`college_proof`)

### Amos Is Summoned

`college_surety` · Story beat 29 · data/backer-scenes.ts:621

**When:** Weeks 14–18; after What Started the Fire (`college_note`), Clause Eleven (`plaice_inspection`); when backedBy('college').

**Reads:** `assay_licensed` (set by **Clause Eleven** (`plaice_inspection`)).

_Speaker: Amos Kettering_

> Amos Kettering, the other Arcanist who paid for your guild license, comes to the hall with a summons from the Assay Office. He was caught selling reagents without a license. The Office wants a bond of 60 silver before his hearing.
>
> "I needed the money," he says. "Mirela doesn't know yet."
>
> [IF assay_licensed] Your guild holds an Assay Office license, so the Office will listen if the guild speaks for him. [END]

- **Pay his bond** · _−60 silver. The Office returns half of it later if he keeps to its terms._ · (needs crowns: 60) · `college_surety/root/c1`
  “Amos takes the receipt to the Assay Office.”
  Sets `college_bond`.
- **Speak for him to Master Assayer Plaice** · _Guile check[IF assay_licensed] , easier because you hold a license [END]. Success: the charge is dropped, Plaice +3. Failure: Assay Office feud +10, and Amos is fined and leaves Varrow._ · (guile check, difficulty s.flags.assay_licensed ? 11 : 15) · `college_surety/root/c2`
  Shown only if: alive(s, 'plaice').
  On success: “Plaice reads the charge aloud, then drops it under clause nine.”
  On failure: “Plaice fines Amos and writes your guild's name in his book. Amos leaves Varrow for Port Anselm.”
  Sets `college_spoke`; on failure sets `college_amos_fined`.
- **Leave him to the Office** · _Heat +3. The city hears that one of your founders was fined._ · `college_surety/root/c3`
  “The Office fines Amos. He leaves Varrow for Port Anselm.”
  Sets `college_amos_fined`.

**Leads to:**

- `college_amos_fined` → **The Stillroom Report** (`college_proof`)
- `college_bond` → **The Stillroom Report** (`college_proof`)
- `college_spoke` → **The Stillroom Report** (`college_proof`)

### The Stillroom Report

`college_proof` · Story beat 30 · data/backer-scenes.ts:662

**When:** Weeks 18–21; after Amos Is Summoned (`college_surety`); when backedBy('college').

**Reads:** `assay_licensed` (set by **Clause Eleven** (`plaice_inspection`)); `college_amos_fined` (set by **Amos Is Summoned** (`college_surety`)); `college_bond` (set by **Amos Is Summoned** (`college_surety`)); `college_brew` (set by **What Started the Fire** (`college_note`)); `college_spoke` (set by **Amos Is Summoned** (`college_surety`)); `college_tests` (set by **What Started the Fire** (`college_note`)).

_Speaker: Mirela Dask_

> [IF college_tests] "I have it," Mirela says. "The college bought cheap reagents from a dealer in the Saltfens. They burn far hotter than they should. The fire was the college's fault." She has the dealer's receipts and her test notes. [ELSE IF college_brew and assay_licensed] An Assay Office clerk inspects your cellar and finds Mirela's still. Your license covers it. [ELSE] An Assay Office clerk inspects your cellar and finds Mirela brewing without a license. The fine is 50 silver. [END]
>
> [IF college_bond] Amos kept to the terms of his bond. [ELSE IF college_spoke] [IF alive(s, 'plaice')] Plaice has kept his word about Amos. [ELSE] The Assay Office has kept to Plaice's ruling about Amos. [END] [ELSE] [IF college_amos_fined] Amos has written from Port Anselm. He is working on the docks. [END] [END]

- **Pay the Office's fine** · _−50 silver.[IF (college_bond ? 30 : 0)]  +30 silver: the Assay Office returns half of Amos's bond. [END]_ · (needs crowns: 50) · `college_proof/root/c1`
  “The clerk writes a receipt and seals the still.”
- **Refuse to pay** · _[IF assayActive(s)] Assay Office feud +12.[IF (college_bond ? 30 : 0)]  +30 silver: the Assay Office returns half of Amos's bond. [END] [ELSE] Heat +4.[IF (college_bond ? 30 : 0)]  +30 silver: the Assay Office returns half of Amos's bond. [END] [END]_ · `college_proof/root/c2`
  “The clerk writes down your refusal and takes the still with him.”
