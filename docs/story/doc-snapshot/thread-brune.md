## Thread: Saint Oda's

Sister Agathe Brune. Fever salts from the Saltfens and the bank's donation.

### Fever Salts

`brune_salts` · Story beat 8 · data/cast.ts:257

**When:** Weeks 8–11; needs alive: Sister Agathe Brune; 45% a week inside the window.

**Reads:** `brune_q_bank` (set by this scene).

_Speaker: Sister Agathe Brune_

> A Sister from Saint Oda's, the hospital church by the river gate, is waiting in your counting-room.
>
> "I'm Agathe Brune, the almoner. I'll be quick, because I've left forty sick people at the almshouse.
>
> "The fever is bad in the Lower Town this year. It's the water, it always is. I need salts from the Saltfens marshes to treat it, and the apothecaries want two silver an ounce. I can't pay that."

- **We'll fetch the salts.** · _Adds the story contract "Salts for Saint Oda's". It pays little. Success: Saint Oda's +12, Lower Town +4._ · `brune_salts/root/c1`
  “"Thank you. Bring dry sacks, because wet salt is useless."”
  Sets `met_oda`, `salts_accepted`.
  Adds story contract **Salts for Saint Oda's** (`fever_salts`).
- **Ask how the almshouse pays for its firewood** · `brune_salts/root/c2`
  Shown only if: not brune_q_bank.
  → goes to node `bank`
  Sets `brune_q_bank`.
- **Give her the money instead** · _−40 silver, Saint Oda's +8_ · (needs crowns: 40) · `brune_salts/root/c3`
  “She counts it and thanks you.”
  Sets `met_oda`.
- **We can't spare anyone.** · _Saint Oda's −4_ · `brune_salts/root/c4`
  “"I understand. It's a hard year for everyone."”
  Sets `met_oda`.

**Node `bank`**, Sister Brune

> "Some of it is the bank's money. Ostrander's gives to the almshouse every quarter. I preach against usury on Sunday and buy firewood with the bank's money on Monday."
>
> "If that bothers you, help me do without it."

_Same choices as the opening (one shared menu)._

**Leads to:**

- `brune_q_bank` → **The Bank's Gift** (`brune_donation`)
- `met_oda` → **A Cake from Hobb & Daughters** (`marta_cake`), **The Bank's Gift** (`brune_donation`), codex "Sister Agathe Brune" (`brune`), Date "Saint Oda's Fair" (`oda_fair`)
- `salts_accepted` → **Half a Year** (`act1_slice_end`)

#### Story contract: Salts for Saint Oda's

`contract:fever_salts` · data/contracts.ts:694

- _type:_ “Story”
- _titles[1]:_ “Salts for Saint Oda's”
- _description:_

  > The almshouse needs fen salts for the fever, and the apothecaries charge more than the Sisters can pay. The salts are past the last causeway in the Saltfens. Sister Brune can only pay a little.

- _phases[1]:_ “The Causeway: Two days on planks across the marsh.”
- _phases[2]:_ “The Salt Pans: Scrape the good salt and leave the poisoned beds alone.”
- _phases[3]:_ “Home Again: Carry the salt home and keep it dry.”
- _expire.title:_ “The fever salts never came”
- _expire.text:_

  > You sent no one to the Saltfens. Sister Brune bought what she could from the apothecaries on credit. Four people died at the almshouse that week.

- _Sets:_ `salts_delivered` → **Half a Year** (`act1_slice_end`); `salts_failed` → **Half a Year** (`act1_slice_end`)

### Saint Oda's Feast

`festival` · Follow-up · data/events.ts:740

**When:** when seasonOf(week) is 'Summer'; random draw, weight 3; not again for 40 weeks.

> It's Saint Oda's feast, when the guilds of Varrow are expected to be generous in public.

- **Host a feast** · _−40 silver, Renown +3, morale +10, Lower Town +3_ · (needs crowns: 40) · `festival/root/c1`
  “The hall is full until dawn. The Lower Town enjoys the feast.”
- **Give your people the day off** · _morale +5_ · `festival/root/c2`
  “Your people rest for the day.”

### The Bank's Gift

`brune_donation` · Follow-up · data/cast.ts:686

**When:** when met_oda and ostranders_open and week >= 16; needs alive: Sister Agathe Brune; random draw, weight 2; fires once.

**Reads:** `brune_q_bank` (set by **Fever Salts** (`brune_salts`)); `met_oda` (set by **Fever Salts** (`brune_salts`)); `ostranders_open` (set by **A Visitor from Ostrander's** (`ostrander_agent`), **The Crown's Payment Day** (`quarter_day`), rules in `src/engine/actions.ts`).

_Speaker: Sister Brune_

> Sister Brune catches you outside the bread market with a letter in her hand.
>
> "Ostrander's has offered the almshouse five hundred silver. That's a year of firewood and a new roof." She hands you the letter. The last paragraph asks the Sisters to stop preaching about the Debt.
>
> [IF brune_q_bank] "You asked me once how I paid for the firewood. Now you know what it costs."  [END]"What would you do?"

- **Take the money** · _Saint Oda's +3, Ostrander's +4, Lower Town −4, Leverage +1_ · `brune_donation/root/c1`
  “She takes it. The Sisters stop preaching about the Debt. The Lower Town thinks less of them for it.”
- **Refuse it, and we'll help with the firewood** · _−50 silver. Saint Oda's +10, Lower Town +3_ · (needs crowns: 50) · `brune_donation/root/c2`
  “She sends the bank's letter back with a refusal. Your people carry firewood up to the almshouse.”
- **Refuse it** · _Saint Oda's +4, Lower Town +2, Ostrander's −3_ · `brune_donation/root/c3`
  “"Good. I needed someone to say it." She turns the money down. The almshouse is cold that winter.”
