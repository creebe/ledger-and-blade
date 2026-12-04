## The Codex

Reference entries the guild unlocks through play. _source_ is the line saying how the guild learned it; _unlock_ is when.

### Common knowledge

#### Varrow

`codex:varrow` · data/codex.ts:30

- _text:_

  > The capital, a river port behind old walls. The Lower Town lies below the walls, along the docks. The tolls from the chain across the river used to go to the Crown. Now they go to Ostrander's.

- _source:_ “You live here.”
- _unlock:_ when true

#### The Debt

`codex:the_debt` · data/codex.ts:38

- _text:_

  > The Crown, the king's government, owes Ostrander's, a foreign bank, four million silver from the war. It pays the bank back four times a year.

- _source:_ “Common talk in every tavern.”
- _unlock:_ when true

#### Guild licenses

`codex:charters` · data/codex.ts:46

- _text:_

  > A guild license from the Treasury, the Crown office that runs the realm's money, lets a guild take armed, paid work anywhere in the realm. Your guild license is in danger if your Heat reaches 100 or your Treasury standing falls to −60.

- _source:_ “It hangs on your wall.”
- _unlock:_ when true

### History

#### Cassel Ford

`codex:cassel_ford` · data/codex.ts:55

- _text:_

  > Twenty-two years ago the old king's army tried to cross the Cassel in spring flood. The enemy held the far bank with crossbowmen paid for with a loan from a foreign bank. The army was beaten there. The realm went on to lose the war.

- _source:_

  > [IF (someone(s, (m) => m.traits.includes('veteran')))] Told by {v.name}, who was there. [ELSE] A veteran singing for coins outside the Copper Kettle. [END]

- _unlock:_ when someone(s, (m) => m.traits.includes('veteran')) or crier(s, 'veteran_song')

#### The Treaty of Cassel

`codex:the_treaty` · data/codex.ts:66

- _text:_

  > The peace that ended the war made the realm repay what the winners had borrowed from Ostrander's. If the Crown misses an installment, the bank may take any Crown property it chooses, from river tolls to castles.

- _source:_

  > [IF vorn_slip or vorn_q_people] Factor Vorn told you. [ELSE] You learned it when the Crown missed a payment. [END]

- _unlock:_ when (vorn_slip or vorn_q_people or silver_lost)
- _Reads:_ `vorn_slip` (from **A Visitor from Ostrander's** (`ostrander_agent`)); `vorn_q_people` (from **A Visitor from Ostrander's** (`ostrander_agent`)); `silver_lost` (from contract **The Crown's Last Silver** (`silver_convoy`))

#### The Crown plate

`codex:crown_plate` · data/codex.ts:74

- _text:_

  > The royal silverware. Most of it has already been melted down to pay the debt. What's left is the Crown's last way to make a payment before it defaults.

- _source:_ “Lord Treasurer Fenn told you.”
- _unlock:_ when scene silver_summons has happened

### Places

#### The Lower Town

`codex:lower_town` · data/codex.ts:83

- _text:_

  > The docks and tanneries below the walls, where the porters live and work. Their levies pay much of the debt. They remember which guilds helped them.

- _source:_ “Your people have worked its streets.”
- _unlock:_ when reports(s).some((m) => m.contract.patron is 'lowertown') or scene bread_riot has happened

#### Drover's Road

`codex:drovers` · data/codex.ts:91

- _text:_

  > The cattle road east into the hills. Wolves follow the herds. Since the war pensions stopped, so do bandits who used to be soldiers.

- _source:_ “Your squads have walked it.”
- _unlock:_ when visited(s, "Drover's Road")

#### Harrowmere

`codex:harrowmere` · data/codex.ts:99

- _text:_

  > A lake town of wool merchants and boatwrights, with a bridge older than the kingdom. Whoever holds the bridge controls the wool road.

- _source:_ “Your squads have been there.”
- _unlock:_ when visited(s, 'Harrowmere')

#### Kell Mines

`codex:kell` · data/codex.ts:107

- _text:_

  > Silver mines in the northern hills. The deep galleries flooded the year after the war. The bank bought the Crown's rights to the silver and wants the mines worked again.

- _source:_ “Your squads have been underground there.”
- _unlock:_ when visited(s, 'Kell Mines')

#### The Saltfens

`codex:saltfens` · data/codex.ts:115

- _text:_

  > Estuary marsh, two weeks from Varrow. Most of the reagents the colleges use come from here, including fen-lily. Squads that go there risk fever.

- _source:_ “Your squads have been there.”
- _unlock:_ when visited(s, 'The Saltfens')

#### Port Anselm

`codex:anselm` · data/codex.ts:123

- _text:_

  > The coast port where Ostrander's ships take on the Crown's payments. The harbor-master is a Crown officer, but the bank runs the harbor.

- _source:_ “Your squads have seen the bank’s ships at anchor.”
- _unlock:_ when visited(s, 'Port Anselm')

### People

#### Factor Maelis Vorn

`codex:vorn` · data/codex.ts:132

- _text:_

  > Runs Ostrander's office on Quay Street. She is calm and brief. If you ask her what the bank plans to do to you, she'll tell you.

- _source:_ “She came to your hall.”
- _unlock:_ when scene ostrander_agent has happened

#### Marta Hobb

`codex:marta` · data/codex.ts:140

- _text:_

  > Marta runs Hobb & Daughters, your rival guild, and has collected debts in Varrow for thirty years. She calls everyone "dear". Her eldest daughter, Isbet, puts a price on everything, people included.

- _source:_ “She visited, with her daughters.”
- _unlock:_ when scene hobbs_arrive has happened

#### Dagny Fell

`codex:dagny` · data/codex.ts:148

- _text:_

  > A carrier in the Porters' Fraternity. She is blunt and dislikes charity. She hears dock news before anyone else.

- _source:_ “You met her during the bread riot.”
- _unlock:_ when (dagny_contact or dagny_friend)
- _Reads:_ `dagny_contact` (from **Bread and Stones** (`bread_riot`)); `dagny_friend` (from **Bread and Stones** (`bread_riot`))

#### Lord Treasurer Aubrey Fenn

`codex:fenn` · data/codex.ts:156

- _text:_

  > Head of the Treasury. He is decent and tired, and he has run out of options. For six years he has kept the payments going by selling the Crown's silverware.

- _source:_ “He summoned you.”
- _unlock:_ when scene silver_summons has happened

#### Jory Abbot

`codex:jory` · data/codex.ts:164

- _text:_

  > The hall's clerk. He came with the building and has kept its books through three guildmasters. He remarks on how the guild is doing and leaves the decisions to you.

- _source:_ “He came with the hall.”
- _unlock:_ when true

#### Alderman Piet Coster

`codex:coster` · data/codex.ts:172

- _text:_

  > Master of the city scales and the man who holds your loan. He weighs every coin before he accepts it. He believes in honest weights, and he also means to profit from the Debt.

- _source:_ “He came about your loan.”
- _unlock:_ when scene coster_interest has happened

#### Sister Agathe Brune

`codex:brune` · data/codex.ts:180

- _text:_

  > Almoner of Saint Oda's, in charge of its almshouse. She preaches against usury on Sundays and takes the bank's donations on Mondays. She'll admit it if you ask.

- _source:_ “She came to ask for fever salts.”
- _unlock:_ when met_oda
- _Reads:_ `met_oda` (from **Fever Salts** (`brune_salts`))

#### Wenna Pask

`codex:pask` · data/codex.ts:188

- _text:_

  > She runs the low-tide market on the river flats below Fish Quay, where goods that fell off barges are sold. She is quick and funny, and she avoids a direct answer to any question.

- _source:_ “She invited you onto the flats at low tide.”
- _unlock:_ when met_mudlarks
- _Reads:_ `met_mudlarks` (from **Under the Chain** (`pask_chain`))

#### Captain Rufus Mayne

`codex:mayne` · data/codex.ts:196

- _text:_

  > Commands the Ninth, a royal regiment disbanded under article nine of the treaty and paid off in silver pennies. The Ninth now competes with you for contracts. Mayne was a sergeant at Cassel Ford. He is loud and friendly. He is always recruiting, sometimes from your guild.

- _source:_ “He tried to hire one of your people.”
- _unlock:_ when ninth_active
- _Reads:_ `ninth_active` (from **An Offer for Your Best** (`mayne_offer`))

#### Master Assayer Corwin Plaice

`codex:plaice` · data/codex.ts:204

- _text:_

  > Runs the Assay Office, which licenses every reagent and enchantment sold in Varrow. He can quote the clause that covers each of them, and he works slowly and by the rules.

- _source:_ “He came to inspect the guild.”
- _unlock:_ when assay_active
- _Reads:_ `assay_active` (from **Clause Eleven** (`plaice_inspection`), rules in `src/engine/core/newgame.ts`)

#### Lady Honora Aske

`codex:aske` · data/codex.ts:212

- _text:_

  > Head of one of the Fourteen, the old noble families. Her castle at Aske is pledged to the bank. She is charming and generous, but she usually forgets to say how much she's paying until afterwards.

- _source:_ “She asked you to move her family silver.”
- _unlock:_ when met_fourteen
- _Reads:_ `met_fourteen` (from **The Family Silver** (`aske_plate`))

### Foes

#### Hill trolls

`codex:foe_trolls` · data/codex.ts:221

- _text:_

  > Trolls are huge and very hard to kill, because their wounds heal during a fight. Fire stops the healing, so bring fire weapons, oils or an Arcanist.

- _source:_ “Your people fought one.”
- _unlock:_ when faced(s, 'trolls')

#### Fireborn

`codex:foe_fireborn` · data/codex.ts:229

- _text:_

  > Salamanders and drakelings that live where the rock is hot, such as deep mine galleries. Fire does little to them, and frost hurts them badly. Bring frost salts.

- _source:_ “Your people met them underground.”
- _unlock:_ when faced(s, 'fireborn')

#### Hedge-wards

`codex:foe_warded` · data/codex.ts:237

- _text:_

  > Unlicensed spellwork scratched onto doors and armor. It turns blades aside, but storm weapons and wardstones cut through it. Selling it is illegal, and the Assay Office is looking for the sellers.

- _source:_ “Your people ran into it.”
- _unlock:_ when faced(s, 'warded')

#### Swarms

`codex:foe_swarm` · data/codex.ts:245

- _text:_

  > Rats, carrion-beetles and other vermin in large numbers. Blades and arrows do little against them. Hammers and fire work well.

- _source:_ “Your people fought them.”
- _unlock:_ when faced(s, 'swarm')

#### Sell-swords

`codex:foe_soldiers` · data/codex.ts:253

- _text:_

  > Since the war pensions stopped, many veterans fight for whoever pays them. They are trained soldiers, and they hold a line well.

- _source:_ “Your people faced them.”
- _unlock:_ when faced(s, 'soldiers')

### Powers & trades

#### The Assay Office

`codex:assay_office` · data/codex.ts:262

- _text:_

  > It licenses every reagent, focus and enchantment sold in Varrow, and it tests the silver in the silver penny. Spellwork is a trade in Varrow, and the Assay Office regulates and taxes it.

- _source:_

  > [IF someone(s, (m) => m.profession is 'arcanist')] Your Arcanist complains about their fees. [ELSE] Heard in the market. [END]

- _unlock:_ when someone(s, (m) => m.profession is 'arcanist' and m.status is not 'left') or crier(s, 'assay_fees')

#### Saint Oda's

`codex:saint_oda` · data/codex.ts:270

- _text:_

  > A hospital church that runs the almshouses and trains field physicians. It preaches that lending at interest is a sin, so the bank dislikes it and most other people like it.

- _source:_

  > [IF someone(s, (m) => m.profession is 'chaplain')] Your Chaplain trained there. [ELSE] Heard in the streets. [END]

- _unlock:_ when someone(s, (m) => m.profession is 'chaplain' and m.status is not 'left') or crier(s, 'almshouse') or scene festival has happened

#### The Mudlarks

`codex:mudlarks` · data/codex.ts:278

- _text:_

  > Children and grown thieves who work the riverbank at low tide. They know which barges cross the chain after dark. They sell what they know to whoever pays first.

- _source:_ “One of them sold you information.”
- _unlock:_ when scene informant has happened or crier(s, 'strongbox')

#### The Council of Varrow

`codex:council` · data/codex.ts:286

- _text:_

  > Nine seats: three for the Crown's officers, two for the merchant aldermen, two for the Lower Town's trades, and two that Ostrander's took from an alderman who owed it money. It meets every season. You can lobby it with Influence, Intel or silver.

- _source:_ “The Council posted its agenda.”
- _unlock:_ when council.agenda.length > 0 or council.history.length > 0
