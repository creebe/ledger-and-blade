## Thread: The Mudlarks

Wenna Pask. The low-tide market round the toll chain and the river strongbox.

### Under the Chain

`pask_chain` · Story beat 7 · data/cast.ts:218

**When:** Weeks 6–10; needs alive: Wenna Pask; 45% a week inside the window.

**Reads:** `riot_broken` (set by **Bread and Stones** (`bread_riot`)); `riot_fed` (set by **Bread and Stones** (`bread_riot`)).

**Checks whether these happened:** **A Mudlark Informant** (`informant`).

> [IF scene informant has happened] The mudlark girl who sold you gossip comes back with a message.  [ELSE] A girl from the river, filthy to the knees, brings you a message.  [END]Someone wants to meet you on the flats under Fish Quay at low tide.
>
> She is a small woman in an oilskin coat, sitting on a crate in the mud beside a brazier with a kettle on it. People around her are selling salvage from the river. They are the Mudlarks, the scavengers and smugglers who work the river flats.
>
> "I'm Wenna Pask. Will you have some tea?"

- **Take the tea** · `pask_chain/root/c1`
  → goes to node `pitch`
- **Ask why she picked your guild** · `pask_chain/root/c2`
  → goes to node `why`

**Node `why`**, Wenna Pask

> [IF riot_fed] "Who fed the Lower Town when the levy came in? People down here remember that." [ELSE IF riot_broken] "Who broke heads in the bread market for the Treasury? A guild like that can stomach a little smuggling." [ELSE] "Who else is new in town and short of money?" [END]
>
> "The bank takes a toll on everything that comes under the chain, your supplies included." She points at a gap in the river wall where the water runs shallow. "Some things come in another way."

- **We'll buy through you.** · _Mudlarks +22 (supplies cost 10% less at 20 or more). Heat +4, Ostrander's −3._ · `pask_chain/why/c1`
  “"Good." She spits in her palm and holds it out. You shake on it.”
  Sets `met_mudlarks`, `pask_deal`.
- **Just this once. Sell us a cartload.** · _−25 silver, +15 supplies, Mudlarks +6_ · (needs crowns: 25) · `pask_chain/why/c2`
  “Two boys bring the sacks up the river steps after dark.”
  Sets `met_mudlarks`.
- **Report her to the toll-men** · _Ostrander's +6, Mudlarks −30. At −25 or worse, things go missing from your stores._ · `pask_chain/why/c3`
  “The toll-men raid the flats the next morning and find only a warm brazier. Pask's people start watching your back door.”
  Sets `met_mudlarks`, `pask_reported`.
- **Not for us** · _Mudlarks −2_ · `pask_chain/why/c4`
  “"Suit yourself."”
  Sets `met_mudlarks`.

**Node `pitch`**, Wenna Pask

> "The bank takes a toll on everything that comes under the chain, your supplies included." She points at a gap in the river wall where the water runs shallow. "Some things come in another way."
>
> "Buy through me and you'll pay what things are worth instead of what Ostrander's charges. It breaks the treaty, but what has the treaty done for you?"

_Same choices as node `why` (one shared menu)._

**Leads to:**

- `met_mudlarks` → **What Came Up in the Strongbox** (`pask_strongbox`), codex "Wenna Pask" (`pask`)
- `pask_deal` → **Dagny Asks** (`dagny_brother`)
- `pask_reported` → **What Came Up in the Strongbox** (`pask_strongbox`)

### A Mudlark Informant

`informant` · Follow-up · data/events.ts:674

**When:** random draw, weight 2; not again for 4 weeks.

> A mudlark girl, about ten years old, offers to tell you what she's heard on the docks if you pay her.

- **Pay her** · _−15 silver, +3 Intel_ · (needs crowns: 15) · `informant/root/c1`
  “She knows more than you expected.”
- **Send her off** · `informant/root/c2`
  “She goes to sell it to someone else, perhaps Marta Hobb.”

### What Came Up in the Strongbox

`pask_strongbox` · Follow-up · data/cast.ts:620

**When:** when met_mudlarks and not pask_reported and week >= 13; needs alive: Wenna Pask; random draw, weight 2; fires once.

**Reads:** `met_mudlarks` (set by **Under the Chain** (`pask_chain`)); `pask_reported` (set by **Under the Chain** (`pask_chain`)).

_Speaker: Wenna Pask_

> [IF (crierSeen ?? []).includes('strongbox')] You heard about the strongbox the mudlarks pulled out of the river, the one that was empty.  [END]Wenna Pask sends for you at low tide. She has a wet strongbox open on her crate.
>
> "Was it empty? Someone emptied it, threw it in the river and claimed the loss from the bank's insurers. They left the lining in." She peels back the leather. Underneath is a folded page from a ledger, with the lender's assay mark on every line and a signature at the bottom.
>
> "Piet Coster's signature. Who'd have thought it?"

- **Buy the page** · _−40 silver. It gives you a hold over Alderman Coster._ · (needs crowns: 40) · `pask_strongbox/root/c1`
  “She folds it into a square of oilcloth for you. "Keep it dry."”
  Sets `coster_ledger`.
- **Trade gossip for it** · _−3 Intel. It gives you a hold over Alderman Coster._ · (needs intel: 3) · `pask_strongbox/root/c2`
  “She takes three pieces of gossip about the lender in exchange.”
  Sets `coster_ledger`.
- **Leave it** · _Mudlarks −1_ · `pask_strongbox/root/c3`
  “"Your loss." She sells it to someone else before the tide comes in.”

**Leads to:**

- `coster_ledger` → **Coster's Page** (`coster_page`)
