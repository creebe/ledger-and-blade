## Thread: The hall

Jory Abbot and the members. The guild's own people: Jory, the dead, wages, Legends.

### A Tavern Brawl

`brawl` · Follow-up · data/events.ts:578

**When:** picks a member where m.status is 'idle'; random draw, weight 2; not again for 6 weeks.

> {member full name} has thrown a clerk from the lender through the front window of the Copper Kettle.[IF m.traits.includes('hotheaded')]  It is their temper again. [END] The clerk wants compensation, and the watch wants to talk to you.

- **Pay the damages** · _−25 silver_ · (needs crowns: 25) · `brawl/root/c1`
  “You pay the glazier and the clerk, and the watch drops the matter.”
- **Dock {member}'s wages** · _{member}: loyalty −12. Lender +2_ · `brawl/root/c2`
  “They accept it, but they resent it.”
- **Stand by {member}** · _Lender −4, Heat +3. {member}: loyalty +10. Everyone: morale +4_ · `brawl/root/c3`
  “Your crew cheer. The lender sends a letter of complaint.”

### A Matter of Wages

`raise` · Follow-up · data/events.ts:592

**When:** picks a member where m.status is 'idle' and (m.traits.includes('greedy') or m.level >= 3); random draw, weight 1.5; not again for 10 weeks.

_Speaker: Your member_

> {member full name} catches you in the counting-room. "I've bled for this guild[IF m and m.missions > 0]  on {m.missions} contract[IF m.missions > 1] s [END] [END], and I hear Hobb's people get two silver a week more than I do."

- **Grant the raise** · _{member}: wage +2/week, loyalty +15_ · `raise/root/c1`
  “They go back to work pleased.”
- **Bargain** · _Guile check. Success: +1 wage, loyalty +10. Failure: loyalty −10._ · (guile check, difficulty 12) · `raise/root/c2`
  On success: “You settle on half the raise.”
  On failure: “You push too hard. They walk out angry.”
- **Refuse** · _{member}: loyalty −15_ · `raise/root/c3`
  “"Fine," they say, and walk out.”

### A Letter from Home

`homesick` · Follow-up · data/events.ts:615

**When:** picks a member where m.status is 'idle'; random draw, weight 1.2; not again for 12 weeks.

> A letter comes for {member full name}. Their mother is ill in Harrowmere, and the physician wants paying before he'll come out.

- **Pay the physician** · _−20 silver. {member}: loyalty +20, morale +10_ · (needs crowns: 20) · `homesick/root/c1`
  “{member} thanks you and sends the money home.”
- **Give them time off** · _{member}: fatigue cleared, health −20, morale +5_ · `homesick/root/c2`
  “They ride to Harrowmere to see their mother. The journey wears them down, but they come back grateful.”
- **The guild needs them here** · _{member}: loyalty −8, morale −12_ · `homesick/root/c3`
  “They stay, but they resent it and keep worrying about their mother.”

### Bad Nights

`nightmares` · Follow-up · data/events.ts:628

**When:** when members.some((m) => m.status is 'dead' and (m.diedWeek ?? -99) >= week - 6); picks a member where m.status is 'idle' and m.missions > 0 and members.some((d) => d.status is 'dead' and (d.diedWeek ?? -99) >= week - 6); random draw, weight 3; not again for 8 weeks.

> {member full name} has slept badly since {dead.name ?? 'the funeral'} died, and sits up in the hall most nights.

- **Send the Chaplain to talk with them** · _{member}: morale +18_ · `nightmares/root/c1`
  Shown only if: living(s).some((x) => x.profession is 'chaplain' and x.id is not m.id).
  “They talk until dawn. {member} feels better for it.”
- **Drink with them** · _{member}: morale +10. Might pick up a habit._ · `nightmares/root/c2`
  “You drink to the dead together until late. It helps for now.”
- **Tell them to toughen up** · _{member}: morale −10, loyalty −5, but they might come out Brave_ · `nightmares/root/c3`
  “They take it badly. A few days later they're the first one up for drill.”

### A Volunteer

`volunteer` · Follow-up · data/events.ts:728

**When:** when lowertown standing >= 10; random draw, weight 1.2; not again for 10 weeks.

> A kid from the Lower Town, sixteen at most, has heard about your guild and wants in. They'll work for a bed and a small wage.

- **Take them in** · _A free recruit joins_ · `volunteer/root/c1`
  “They're green, but they turn up early every day.”
- **Send them home** · `volunteer/root/c2`
  “They leave to try Hobb & Daughters instead.”

### A Page in the Roll

`jory_page` · Follow-up · data/cast.ts:742

**When:** when members.some((m) => m.status is 'dead'); needs alive: Jory Abbot; random draw, weight 2; fires once.

_Speaker: Jory Abbot_

> Jory Abbot brings you the guild roll, open at {dead.name ?? 'the latest'}'s page.
>
> "The guildmaster before last struck the dead through," he says. "The one after him hung their names in the hall. Which would you like?"

- **Hang their names in the hall** · _−15 silver. Everyone: morale +8_ · (needs crowns: 15) · `jory_page/root/c1`
  “Jory paints the names on a board in the hall. People stop to read it on their way out to a job.”
- **Strike them through** · _Everyone: morale −3_ · `jory_page/root/c2`
  “He strikes the page through with a ruler.”

### A Name in the Streets

`legend_named` · Queued scene · data/cast.ts:810

_Speaker: Jory Abbot_

> People have started calling {member full name} by a nickname. Jory has heard two versions in the Copper Kettle and asks which one should go in the roll.

- **"{name}"** · _The name the guild will use_ · `legend_named/root/c1`
  One choice per item of `epithetOptions(m)`.
  Shown only if: m.
  “Jory writes it in the roll: {name}.”
  → goes to node `signature`

**Node `signature`**, Jory Abbot

> {member} has a way of working that the others have started to rely on. Jory asks what to write down.

- **{SIGNATURES[id].name}** · _{SIGNATURES[id].text}_ · `legend_named/signature/c1`
  One choice per item of `signatureOptions(m)`.
  Shown only if: m.
  “The newer members start copying {member}.”

### In the hall: Jory's remarks

One line about one week in four, in the week report.

| ID | text | when |
|---|---|---|
| `jory:j_candles` | Jory says there is less than sixty silver in the strongbox. | when crowns < 60 |
| `jory:j_loan` | Jory reminds you that the loan payment is due this week. | when loans.some((l) => l.dueWeek - week <= 1 and loanStillDue(l) > 0) |
| `jory:j_watch` | Jory says a man from the watch has walked past the hall four times today. The guild's Heat is drawing attention. | when heat >= 40 |
| `jory:j_renown` | Jory says more people in Varrow know the guild's name now. Its renown is growing. | when renown >= 15 |
| `jory:j_candle` | Jory has left a candle burning in the hall for the dead. | when members.some((m) => m.status is 'dead' and (m.diedWeek ?? -99) >= week - 1) |
| `jory:j_pegs` | Jory says the hall is crowded. More people means a bigger wage bill. | when crew(s).length >= 8 |
| `jory:j_stores` | Jory says the stores are low. Soon there will be too few supplies to feed everyone at home. | when supplies < home(s).length * 2 |
| `jory:j_quiet` | Jory says supper was very quiet tonight. Morale is low, and people who stay unhappy for long will desert. | when crew(s).length > 0 and crew(s).reduce((a, m) => a + m.morale, 0) / crew(s).length < 35 |
| `jory:j_still` | Jory has added the stillroom's upkeep to the weekly costs in the ledger. | when (facilities.stillroom ?? 0) >= 1 |
| `jory:j_letter` | Jory has pinned Fenn's letter to the wall above his desk. | when scene fenn_letter has happened |
| `jory:j_tapestry` | Jory dusts the tapestry every morning. Visitors to the hall stop to look at it. | when tapestry_bought |
| `jory:j_back_door` | Jory has put a second bolt on the stores door. Supplies keep going missing while the Mudlarks are against you. | when (mudlarks standing ?? 0) <= -25 |
| `jory:j_lines` | Jory has brought the ledger up to date. He says the books balance. |  |
| `jory:j_stove` | Jory says this is the coldest the hall has been in years. Supplies cost more in winter. | when (week - 1) % 48 >= 36 |
| `jory:j_hobbs` | Jory says one of the Hobb girls has watched the hall from the Copper Kettle all week. Hobb & Daughters, a rival guild, are after your contracts. | when hobbs active and hobbs aggression >= 0.6 |
| `jory:j_mayne` | Jory says Captain Mayne bought him a drink and tried to recruit him. | when ninth_active and mayne status is 'alive' |
