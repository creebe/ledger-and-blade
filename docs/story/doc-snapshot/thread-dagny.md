## Thread: The Lower Town

Dagny Fell, Porters' Fraternity. The bread riot, the dock tips and Dagny's brother at the chain.

### Bread and Stones

`bread_riot` · Story beat 5 · data/events.ts:305

**When:** Weeks 5–7; when unrest clock >= 31 or week >= 7; needs alive: Dagny Fell; 45% a week inside the window.

> The grain levy came in at dawn. By noon the Lower Town had overturned two bakers' carts and broken most of the lender's windows. Porters are at your door asking for help. Behind them, a Treasury clerk is offering a purse to whoever clears the square.

- **Feed them from the guild stores** · _Give 8 Supplies. Lower Town +10, Unrest −5._ · (needs supplies: 8) · `bread_riot/root/c1`
  “Your people hand out bread from the stores. The crowd in the street thins out as word gets round.”
  → goes to node `dagny`
  Sets `riot_fed`.
- **Pay the bakers to open their ovens** · _−35 silver. Lower Town +8, Unrest −4._ · (needs crowns: 35) · `bread_riot/root/c2`
  “You pay three bakeries to keep their ovens going all afternoon. Once people have bread, the crowd breaks up.”
  → goes to node `dagny`
  Sets `riot_fed`.
- **Take the Treasury's purse and clear the square** · _+60 silver, Treasury +5, Lower Town −5. What happens next is up to you._ · `bread_riot/root/c3`
  “Your people pick up cudgels and shields and head for the bread market.”
  → goes to node `square`
- **Bar the doors** · _Unrest +4._ · `bread_riot/root/c4`
  “You lock up and wait. The riot is over by nightfall, and the city is angrier than before.”

**Node `dagny`**, Dagny Fell, Porters' Fraternity

> One of the porters stays behind when the rest have gone, a big woman with a cargo hook on her belt.
>
> "Dagny Fell. I carry for the Fraternity. Anyone who feeds us wants something for it. So what do you want?"

- **"Your ears on the docks."** · _+2 Intel now. Dagny becomes a contact._ · `bread_riot/dagny/c1`
  “"All right. If something comes off a boat, I'll know about it, and then you will too."”
  Sets `dagny_contact`.
- **"Nothing. Eat."** · _Lower Town +4_ · `bread_riot/dagny/c2`
  “She laughs. "You're mad. All right." By the end of the week she has told the story in every tavern on the river.”
  Sets `dagny_friend`.

**Node `square`**

> The bread market is packed. Someone throws a stone at your people. The crowd pushes forward.

- **Hold the line without drawing blood** · _Endurance check. Success: Unrest −2, Treasury +3. Failure: someone is hurt, Unrest +2._ · (endurance check, difficulty 9) · `bread_riot/square/c1`
  On success: “Your people lock shields and take the shoving until the crowd goes home. No one is hurt. The porters respect you for it.”
  On failure: “The line gives way. One of your people is trampled before you get the crowd under control.”
  Sets `riot_held`; on failure sets `riot_broken`.
- **Break them up** · _Treasury +5, Lower Town −6, Unrest +3, Heat +3_ · `bread_riot/square/c2`
  “You clear the square in a few minutes. The Treasury clerk is pleased, and the Lower Town knows it was your guild.”
  Sets `riot_broken`.

**Leads to:**

- `dagny_contact` → **Dagny Asks** (`dagny_brother`), **Word from the Docks** (`dagny_tip`), codex "Dagny Fell" (`dagny`), Date "The Porters' Feast" (`porters_feast`)
- `dagny_friend` → **Dagny Asks** (`dagny_brother`), codex "Dagny Fell" (`dagny`), Date "The Porters' Feast" (`porters_feast`)
- `riot_broken` → **The Co-op's Money** (`coop_box`), **Under the Chain** (`pask_chain`), **A Debt on Tallow Street** (`orme_debt`), **A Letter from Fenn** (`fenn_letter`)
- `riot_fed` → **The Co-op's Money** (`coop_box`), **Under the Chain** (`pask_chain`), **A Debt on Tallow Street** (`orme_debt`), **A Letter from Fenn** (`fenn_letter`)
- `riot_held` → **A Letter from Fenn** (`fenn_letter`)

### Dagny Asks

`dagny_brother` · Story beat 11 · data/cast.ts:349

**When:** Weeks 11–15; after Bread and Stones (`bread_riot`); when (dagny_contact or dagny_friend); needs alive: Dagny Fell; 50% a week inside the window.

**Reads:** `dagny_contact` (set by **Bread and Stones** (`bread_riot`)); `dagny_friend` (set by **Bread and Stones** (`bread_riot`)); `pask_deal` (set by **Under the Chain** (`pask_chain`)).

_Speaker: Dagny Fell_

> Dagny comes in without knocking.
>
> "My idiot brother Ansel got caught under the chain with a boatload of wool. The bank's toll-men have him in the chain-house. In ten days they send him to the galleys at Anselm."
>
> "I hate asking for help. I'm asking."[IF dagny_friend]  "You helped us with the bread. I'm hoping you'll help again." [END]

- **We'll get him out.** · _Adds the story contract "Ansel Fell at the Chain". Success: Lower Town +10._ · `dagny_brother/root/c1`
  “"Right. I owe you."”
  Adds story contract **Ansel Fell at the Chain** (`ansel_chain`).
- **Get him out, and ask Wenna Pask about the chain-house** · _Adds the contract and reveals one of its dangers. Mudlarks +3._ · `dagny_brother/root/c2`
  Shown only if: pask_deal.
  “Two of Pask's cousins have been held in the chain-house. She draws you a plan of it.”
  Adds story contract **Ansel Fell at the Chain** (`ansel_chain`).
- **Pay his fine** · _−90 silver. Ansel is freed. Lower Town +6._ · (needs crowns: 90) · `dagny_brother/root/c3`
  “The toll-captain takes the fine and lets Ansel out. Dagny takes him home.”
  Sets `ansel_freed`.
- **We can't.** · _Dagny −25, Lower Town −3. She stops sending you dock gossip._ · `dagny_brother/root/c4`
  “"I didn't think so." After that she stops sending you news from the docks.”
  Clears `dagny_contact`.

**Leads to:**

- `ansel_freed` → **Half a Year** (`act1_slice_end`)

#### Story contract: Ansel Fell at the Chain

`contract:ansel_chain` · data/contracts.ts:724

- _type:_ “Story”
- _titles[1]:_ “Ansel Fell at the Chain”
- _description:_

  > Dagny's brother Ansel was caught smuggling wool under the river chain. The bank's toll-men are holding him in the chain-house, and in ten days he goes to the galleys at Anselm. Get him out by talk, bribe or force.

- _phases[1]:_ “The Chain-House: Find out who holds the keys and what they want.”
- _phases[2]:_ “Getting Him Out: Get him out of the chain-house.”
- _expire.title:_ “Ansel Fell goes to the galleys”
- _expire.text:_

  > You sent no one for Ansel. The toll-men put him on a cart for Anselm with six others. Dagny walked beside it as far as the city gate.

- _Sets:_ `ansel_freed` → **Half a Year** (`act1_slice_end`); `ansel_lost` → **Half a Year** (`act1_slice_end`)

### Word from the Docks

`dagny_tip` · Follow-up · data/events.ts:663

**When:** when dagny_contact; needs alive: Dagny Fell; random draw, weight 2; not again for 6 weeks.

**Reads:** `dagny_contact` (set by **Bread and Stones** (`bread_riot`)).

_Speaker: Dagny Fell_

> A porter's boy brings you a note from Dagny.

- **Read it** · _+2 Intel_ · `dagny_tip/root/c1`
  “It's mostly dock gossip, but some of it is useful.”
