## Thread: The Fourteen

Lady Honora Aske. The family silver, before the bank's assessors arrive.

### The Family Silver

`aske_plate` · Story beat 16 · data/cast.ts:503

**When:** Weeks 17–22; after The Crown's Payment Day (`quarter_day`); needs alive: Lady Honora Aske; 45% a week inside the window.

**Reads:** `silver_lost` (set by contract **The Crown's Last Silver** (`silver_convoy`)).

_Speaker: Lady Honora Aske_

> An old carriage stops outside the hall. A noblewoman in a mended coat climbs down. Her family is one of the Fourteen, the noble families who founded Varrow.
>
> "Honora Aske. Lady Aske, if you like.[IF silver_lost]  Since the Crown missed its payment, the bank has started listing what it's owed. They reach Aske next week." [ELSE]  The bank is listing what it will take if the Crown ever misses a payment. They reach Aske next month." [END]
>
> "I would like my family's silver to be somewhere else when they arrive. There are two hundred years of it, most of it engraved with our name. I'm told hiding it is illegal. I'm also told you're short of money."

- **Why not sell it and pay the bank?** · `aske_plate/root/c1`
  → goes to node `why`
- **We'll do it.** · _Adds the story contract "The Aske Silver". It is illegal and well paid. Success: Fourteen +14, Ostrander's −6, Heat +6._ · `aske_plate/root/c2`
  “She shakes your hand with both of hers. She leaves the pay vague, but it turns out to be generous.”
  Sets `met_fourteen`.
  Adds story contract **The Aske Silver** (`aske_plate`).
- **Tell the bank's assessors** · _Ostrander's +8, Fourteen −20_ · `aske_plate/root/c3`
  “The assessors reach Aske two days early and list every spoon. Lady Aske sends you a copy of the inventory with your name underlined.”
  Sets `met_fourteen`, `aske_betrayed`.
- **Not our business** · _Fourteen −3_ · `aske_plate/root/c4`
  “"No, I suppose it isn't." She climbs back into her carriage and leaves.”
  Sets `met_fourteen`.

**Node `why`**, Lady Aske

> "Because then it's just silver. The castle can go. It's damp, and the roof costs more than I have. But I would like my grandchildren to eat off the same plates I did, even if they eat in a rented house."

- **We'll do it.** · _Adds the story contract "The Aske Silver". It is illegal and well paid. Success: Fourteen +14, Ostrander's −6, Heat +6._ · `aske_plate/why/c1`
  “She shakes your hand with both of hers. She leaves the pay vague, but it turns out to be generous.”
  Sets `met_fourteen`.
  Adds story contract **The Aske Silver** (`aske_plate`).
- **Tell the bank's assessors** · _Ostrander's +8, Fourteen −20_ · `aske_plate/why/c2`
  “The assessors reach Aske two days early and list every spoon. Lady Aske sends you a copy of the inventory with your name underlined.”
  Sets `met_fourteen`, `aske_betrayed`.
- **Not our business** · _Fourteen −3_ · `aske_plate/why/c3`
  “"No, I suppose it isn't." She climbs back into her carriage and leaves.”
  Sets `met_fourteen`.

**Leads to:**

- `aske_betrayed` → **Half a Year** (`act1_slice_end`)
- `met_fourteen` → codex "Lady Honora Aske" (`aske`)

#### Story contract: The Aske Silver

`contract:aske_plate` · data/contracts.ts:781

- _type:_ “Story”
- _titles[1]:_ “The Aske Silver”
- _description:_

  > Lady Aske wants her family's silver moved out of the castle before the bank's assessors list it. Moving it is illegal, and the assessors could arrive any day.

- _phases[1]:_ “Packing: Pack the silver in straw without the servants talking.”
- _phases[2]:_ “The Back Road: Take the back road. The assessors have men on the main road.”
- _expire.title:_ “The assessors reached Aske first”
- _expire.text:_

  > You sent no one for the silver. The bank's assessors listed all of it, and Lady Aske signed the inventory herself.

- _Sets:_ `aske_plate_saved` → **Half a Year** (`act1_slice_end`); `aske_plate_lost` → **Half a Year** (`act1_slice_end`)
