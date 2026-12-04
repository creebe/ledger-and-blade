## Thread: The Ninth

Captain Rufus Mayne. The disbanded regiment, recruiting from your roster.

### An Offer for Your Best

`mayne_offer` · Story beat 9 · data/cast.ts:280

**When:** Weeks 10–14; picks a member where m.status is 'idle' and (FIGHTERS.includes(m.profession) or m.level >= 2); needs alive: Captain Rufus Mayne; 45% a week inside the window.

**Reads:** `mayne_q_ford` (set by this scene).

_Speaker: Captain Rufus Mayne_

> A new company has come to Varrow: the Ninth, a royal regiment disbanded after the war that now works for hire. They have rented the upstairs of the Copper Kettle, and their captain is recruiting.
>
> Today he is buying drinks for {member full name}. You find the two of them at a corner table. Captain Rufus Mayne gets up to shake your hand.
>
> "You'll be the guildmaster! I've been telling {member} what we pay. I'll be honest with you: it's more than you pay."[IF m.traits.includes('veteran')] 
>
> {member} and Mayne both fought at Cassel Ford, the battle that lost the war. [END]

- **Ask what happened to the Ninth after the war** · `mayne_offer/root/c1`
  Shown only if: not mayne_q_ford.
  → goes to node `ford`
  Sets `mayne_q_ford`.
- **Match his offer** · _{member}: wage +2, loyalty +15. The Ninth will remember being outbid._ · `mayne_offer/root/c2`
  “Mayne laughs. "Fair enough! I'd have done the same."”
  Sets `ninth_active`.
- **Let {member} decide** · _If {member}'s loyalty is under 50 (it is {Math.round(m.loyalty ?? 0)}), they go with Mayne._ · `mayne_offer/root/c3`
  “[IF ((m.loyalty ?? 0) >= 50)] {member} thanks Mayne for the drink and says no. Mayne takes it well. [ELSE] {member} says they'll go with Mayne. They collect their things the next morning. [END]”
  Sets `ninth_active`.
- **Remind them they are under contract** · _{member}: loyalty −15. Mayne −10._ · `mayne_offer/root/c4`
  “{member} finishes the drink and stays. Mayne lets it go, but he is annoyed with you.”
  Sets `ninth_active`.

**Node `ford`**, Captain Mayne

> "Disbanded, under article nine of the treaty! They paid us off in silver pennies, and a year later the pennies were worth half."
>
> "So we kept the name and went freelance."[IF m.traits.includes('veteran')]  {member} was paid off the same way. [END]

_Same choices as the opening (one shared menu)._

**Leads to:**

- `mayne_q_ford` → _nothing reads it_
- `ninth_active` → **A Soldier Who Needs Work** (`vets_comrade`), codex "Captain Rufus Mayne" (`mayne`), Jory "j_mayne" (`j_mayne`), rules in `src/engine/story/scenes.ts`
