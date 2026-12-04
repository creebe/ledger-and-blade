## Dates

Dated checkpoints the player prepares for. _met_, _missed_ and _gone_ are the dispatch lines.

### The Lender Collects

`date:first_payment` · data/dates.ts:60

- _who:_ “Alderman Coster's clerk”
- _text:_ “The lender sends a clerk for the first payment on the guild's loan.”
- _available:_ when week <= 2 and loans.length > 0 and loans[0].dueWeek - week >= 3
- _met:_

  > The clerk counted the payment twice and signed the receipt. Coster sends word that the sum was correct to the penny.

- _missed:_

  > The clerk went back to the lender with less than he came for. Coster has marked the guild as a late payer.

- _gone:_

  > Coster's clerk stayed away. The lender's masters are going through Coster's own books, so the guild pays them as usual.


### The Treasury's List

`date:exchequer_list` · data/dates.ts:79

- _who:_ “The Lord Treasurer's office”
- _text:_

  > The Lord Treasurer's clerks are drawing up a list of the licensed guilds fit for Crown work. They will judge the guild by the contracts it finishes and the renown it gains.

- _available:_ when week <= 9
- _met:_ “Ledger & Blade is on the Treasury's list of guilds fit for Crown work.”
- _missed:_ “The list went to the Lord Treasurer without the guild on it.”

### The Council Votes

`date:council_vote` · data/dates.ts:99

- _who:_ “The Council of Varrow”
- _text:_

  > The city council, which votes on new laws called decrees, votes at the end of the season. Guilds that backed the winning side gain favor with the aldermen. Guilds that backed the losing side lose it.

- _available:_ when council.agenda.length > 0 and council.voteWeek is not undefined and council.voteWeek - week >= 2
- _met:_ “The guild backed a winner. The aldermen will remember it.”
- _missed:_

  > The votes went the other way, or the guild took no side. Two aldermen have stopped answering the guild's letters.


### The Lord Treasurer Visits

`date:treasurer_visit` · data/dates.ts:115

- _who:_ “Lord Treasurer Fenn”
- _text:_

  > The silver reached the coast, and Fenn is coming to see the hall for himself. He wants a guild the Crown can be seen with: good standing with the Treasury and low Heat.

- _available:_ when silver_delivered
- _met:_ “Fenn stayed an hour. On his way out he left a letter of introduction.”
- _missed:_ “Fenn kept his visit short. His secretary took notes on everything that was wrong.”
- _Reads:_ `silver_delivered` (from contract **The Crown's Last Silver** (`silver_convoy`))

### Ostrander's Reads the Books

`date:vorn_books` · data/dates.ts:136

- _who:_ “Factor Vorn”
- _text:_

  > Vorn wants to see the guild's books before the bank sends more work. She wants low Heat and a balance of at least {setAt(s, 'vorn_books', 'crowns', round10(Math.max(450, weeklyCosts(…} silver.

- _available:_ when ostranders_open and week >= 8
- _met:_

  > Vorn read every page and corrected two sums in your favor. A retainer came the next morning, with a note from her that said "Adequate."

- _missed:_ “Vorn closed the ledger after the third page and said the bank would be in touch.”
- _Reads:_ `ostranders_open` (from **A Visitor from Ostrander's** (`ostrander_agent`), **The Crown's Payment Day** (`quarter_day`), rules in `src/engine/actions.ts`)

### Saint Oda's Fair

`date:oda_fair` · data/dates.ts:157

- _who:_ “Sister Brune”
- _text:_

  > The almshouse holds its fair on the green, and every guild in Varrow is expected to send food. Sister Brune posts a list of who gave what. The Lower Town reads it.

- _available:_ when met_oda
- _met:_

  > The guild's carts reached the green before the lender's did. Sister Brune put the guild's name at the top of her list.

- _missed:_

  > The guild sent too little to the fair. Sister Brune put its name near the bottom of her list.

- _Reads:_ `met_oda` (from **Fever Salts** (`brune_salts`))

### The Treasury's Auditors

`date:auditors` · data/dates.ts:177

- _who:_ “The Treasury”
- _text:_

  > The Treasury is sending auditors round the licensed guilds, starting with the ones people complain about. Your guild is on their list. Bring your Heat down before they arrive.

- _available:_ when heat >= 20
- _met:_ “The auditors found nothing worth reporting and left early.”
- _missed:_ “The auditors found plenty to write down. They took two of the ledgers away with them.”

### The Porters' Feast

`date:porters_feast` · data/dates.ts:193

- _who:_ “The Porters' Fraternity”
- _available:_ when week >= 8 and unrest clock < 80
- _met:_ “The guild was asked, and went. Two porters told your people useful things about the docks.”
- _missed:_ “The feast went ahead without the guild.”
- _cancel.when:_ when unrest clock >= 85
- _cancel.text:_ “The feast was called off. Unrest in the Lower Town is too high this season.”
- _Reads:_ `dagny_friend` (from **Bread and Stones** (`bread_riot`)); `dagny_contact` (from **Bread and Stones** (`bread_riot`))

### The Lender Reviews the Note

`date:loan_review` · data/dates.ts:213

- _who:_ “Alderman Coster”
- _text:_

  > Coster reviews every note on his books twice a year. If the guild has repaid enough since the last review, he lowers the interest rate. If it hasn't, he raises it.

- _available:_ when week >= 14 and loans.length > 0 and loans[0].principal >= 200
- _met:_ “Coster checked the payments and lowered the rate on the note.”
- _missed:_ “Coster raised the rate on the note.”
- _gone:_

  > The review was called off. The lender's masters are going through Coster's own books this month.


### The Muster on the Green

`date:muster` · data/dates.ts:231

- _who:_ “The Crown's muster officers”
- _text:_

  > Every so often the Crown counts the swords for hire in Varrow, in public on the green. A guild that turns up in strength gains renown.

- _available:_ when week >= 10
- _met:_ “The officers counted the guild and wrote it down near the top of their list.”
- _missed:_ “The guild looked thin on the green next to the free companies.”

### Before the Snow

`date:winter_stores` · data/dates.ts:247

- _who:_ “Jory Abbot”
- _text:_

  > Jory has pinned a note to the larder door. Supplies cost more in winter, so he wants {setAt(s, 'winter_stores', 'supplies', Math.max(20, living(s).length…} supplies in store before it does.

- _available:_ when seasonOf(week) is 'Autumn' and seasonWeek(week) <= 8
- _met:_ “The stores are full for the winter.”
- _missed:_ “Winter came before the stores were full. Jory is rationing the bread.”

### Marta Hobb's Wager

`date:hobbs_wager` · data/dates.ts:263

- _who:_ “Marta Hobb”
- _text:_

  > Marta Hobb has bet twenty silver at the Copper Kettle that her firm will have more renown than your guild by the end of the month.

- _available:_ when week >= 12 and hobbs active and not hobbsAtWar(s)
- _met:_

  > Marta paid her bets in full and sent the guild a cake, with a note saying she'd win the next one.

- _missed:_ “Marta collected on her wager in the Copper Kettle, in front of two of your people.”
- _cancel.when:_ when not alive(s, 'marta') or hobbsAtWar(s)
- _cancel.text:_

  > [IF alive(s, 'marta')] Marta has called off her wager now that her firm is at war with yours. [ELSE IF alive(s, 'isbet')] With Marta dead, the wager is off. Isbet paid back all the bets herself. [ELSE] With Marta dead, the wager is off. Her younger daughters paid back the bets on their way to the coast. [END]

