## Thread: The lender

Alderman Piet Coster. The guild's lender, the short weights at Hesketh's and Coster's own page.

### The Man with the Scales

`coster_interest` · Story beat 3 · data/cast.ts:182

**When:** Weeks 3–5; needs alive: Alderman Piet Coster; 50% a week inside the window.

_Speaker: Alderman Piet Coster_

> Alderman Piet Coster, one of the merchants who run the lender, arrives with a clerk and a small brass balance.
>
> "Your first payment on the note falls due in week six: {loans[0].paymentDue ?? 48} silver exactly. Most new guilds forget, and then I have to send men to collect it."
>
> "I also have a small job, if you want it."

- **What's the job?** · `coster_interest/root/c1`
  → goes to node `job`
- **We'll pay on time.** · _Coster +2_ · `coster_interest/root/c2`
  “"Good. Week six, then."”

**Node `job`**, Alderman Coster

> "Hesketh, on Fish Quay. He sells grain by the bushel, and I think his bushel is short by a fifteenth. I can't prove it myself. We both work for the lender, so if I'm seen checking his store there will be a complaint against me."
>
> "Buy a sack and weigh it on honest scales, then get a look at the measure he keeps under the counter. If I'm right, I'll take forty silver off your note."

- **Who buys from Hesketh?** · _+1 Intel_ · `coster_interest/job/c1`
  → goes to node `who`
- **Take the job** · _Adds the story contract "Short Weight at Hesketh's". Success: Lender +6, Lower Town +4, loan −40._ · `coster_interest/job/c2`
  “"Good. Keep the receipt. Hesketh will say you bought the sack somewhere else."”
  Sets `coster_job`.
  Adds story contract **Short Weight at Hesketh's** (`false_weights`).
- **Ask for something now as well** · _Guile check. Success: loan −20 today, and the job. Failure: Coster −5, and the job._ · (guile check, difficulty 13) · `coster_interest/job/c3`
  On success: “He does a quick sum and agrees to take twenty off the note today.”
  On failure: “"No," he says. "The job is still yours if you want it."”
  Sets `coster_terms`, `coster_job`; on failure sets `coster_job`.
  Adds story contract **Short Weight at Hesketh's** (`false_weights`).
- **Decline** · _Coster −10, Lender −2_ · `coster_interest/job/c4`
  “"As you like." He makes a note of it on a card.”

**Node `who`**, Alderman Coster

> "Half the bakers in the Lower Town. That's why the loaves are small, and why the porters threw stones at my windows last spring."

- **Take the job** · _Adds the story contract "Short Weight at Hesketh's". Success: Lender +6, Lower Town +4, loan −40._ · `coster_interest/who/c1`
  “"Good. Keep the receipt. Hesketh will say you bought the sack somewhere else."”
  Sets `coster_job`.
  Adds story contract **Short Weight at Hesketh's** (`false_weights`).
- **Ask for something now as well** · _Guile check. Success: loan −20 today, and the job. Failure: Coster −5, and the job._ · (guile check, difficulty 13) · `coster_interest/who/c2`
  On success: “He does a quick sum and agrees to take twenty off the note today.”
  On failure: “"No," he says. "The job is still yours if you want it."”
  Sets `coster_terms`, `coster_job`; on failure sets `coster_job`.
  Adds story contract **Short Weight at Hesketh's** (`false_weights`).
- **Decline** · _Coster −10, Lender −2_ · `coster_interest/who/c3`
  “"As you like." He makes a note of it on a card.”

**Leads to:**

- `coster_job` → **The Wool Merchant Calls** (`orme_visit`), **Half a Year** (`act1_slice_end`), **Coster Takes It Personally** (`coster_bank`)
- `coster_terms` → **Half a Year** (`act1_slice_end`), **Coster Takes It Personally** (`coster_bank`)

#### Story contract: Short Weight at Hesketh's

`contract:false_weights` · data/contracts.ts:666

- _type:_ “Story”
- _titles[1]:_ “Short Weight at Hesketh's”
- _description:_

  > Alderman Coster thinks Hesketh's grain store on Fish Quay uses a false measure. He needs someone who isn't one of the lender's merchants to buy a sack, weigh it on honest scales and see the measure Hesketh uses.

- _phases[1]:_ “The Purchase: Buy a sack like any other customer, and keep the receipt.”
- _phases[2]:_ “The Back Room: Get a look at the measure he keeps under the counter.”
- _expire.title:_ “Hesketh replaced his measures”
- _expire.text:_

  > Coster's job stayed on the board until Hesketh heard that someone was asking about his measures and replaced them. Coster has noted that you let it lapse.

- _Sets:_ `weights_exposed` → **The Wool Merchant Calls** (`orme_visit`), **Half a Year** (`act1_slice_end`); `weights_failed` → **The Wool Merchant Calls** (`orme_visit`), **Half a Year** (`act1_slice_end`)

### Coster Takes It Personally

`coster_bank` · Follow-up · data/cast.ts:592

**When:** when bank_paid_loan; needs alive: Alderman Piet Coster; random draw, weight 2; fires once.

**Reads:** `bank_paid_loan` (set by **An Offer from the Bank** (`bank_offer`)); `coster_job` (set by **The Man with the Scales** (`coster_interest`)); `coster_terms` (set by **The Man with the Scales** (`coster_interest`)).

_Speaker: Alderman Coster_

> Alderman Coster comes to the hall.
>
> "I hear the bank holds part of your note now," he says. "I lent you that money when nobody else at the lender would.[IF coster_terms]  I took twenty off it for you without being asked twice. [ELSE IF coster_job]  I gave you work. [END] I'd like to know what I did wrong."

- **Apologize, and promise the lender first call on your work** · _Lender +6, Coster +10_ · `coster_bank/root/c1`
  “"First call, then, in writing." You write it out and you both sign it.”
- **Tell him the bank offered a better rate** · _Lender −3, Coster −15_ · `coster_bank/root/c2`
  “"Their rate is better this quarter. Ask them what it is next quarter, once you owe them two hundred silver."”

### Coster's Page

`coster_page` · Follow-up · data/cast.ts:656

**When:** when coster_ledger and not coster_exposed; needs alive: Alderman Piet Coster; random draw, weight 2; fires once.

**Reads:** `coster_exposed` (set by this scene); `coster_ledger` (set by **What Came Up in the Strongbox** (`pask_strongbox`)); `ostranders_open` (set by **A Visitor from Ostrander's** (`ostrander_agent`), **The Crown's Payment Day** (`quarter_day`), rules in `src/engine/actions.ts`).

> Coster's page is in your strongbox. He has been very polite to you lately, so he probably knows you have it.

- **Lean on him** · _Loan −150. Lender −3, Heat +3. Coster will never forgive you._ · `coster_page/root/c1`
  “You show him the page at his own counting table. He takes out a pen and reduces your note by a hundred and fifty silver.”
- **Hand it to the lender's masters** · _Lender +8, Renown +2. Coster is finished in Varrow._ · `coster_page/root/c2`
  “The masters meet behind closed doors for a day and a half. Coster leaves Varrow the following week.”
  Sets `coster_exposed`.
- **Sell it to Vorn** · _+80 silver, Ostrander's +6. The bank gains a hold over the lender (Leverage +3)._ · `coster_page/root/c3`
  Shown only if: ostranders_open.
  “Vorn reads it and pays you eighty silver. "That's what it's worth to the bank."”

**Leads to:**

- `coster_exposed` → **Half a Year** (`act1_slice_end`)
