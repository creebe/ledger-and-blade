## Thread: Varrow at large

No fixed character. Random world events that can fire any week.

### A Whisper in the Taverns

`lead` · World event · data/events.ts:647

**When:** when board.some((c) => c.hidden.some((h) => not h.revealed)); picks a member where m.status is 'idle' and ['envoy', 'infiltrator', 'scout'].includes(m.profession); random draw, weight 2; not again for 5 weeks.

> {member full name} comes back from the taverns. "I heard something about that job, '{c.title}'. Want me to go back and dig?"

- **Dig** · _Reveals a hidden tag. {member}: fatigue +15_ · `lead/root/c1`
  “They go back out that night and find out more about the job.”
- **Not now** · `lead/root/c2`
  “They leave it.”

### A Petition at the Gate

`petition` · World event · data/events.ts:685

**When:** random draw, weight 2; not again for 5 weeks.

> A widow from the Lower Town is waiting at your gate. The bank's collectors took her husband's tools last month, and she has three children to feed.

- **Give supplies** · _−6 Supplies, Lower Town +4, Renown +1_ · (needs supplies: 6) · `petition/root/c1`
  “She thanks you and goes. By the weekend half the street knows about it.”
- **Turn her away** · _Lower Town −1_ · `petition/root/c2`
  “She goes. The street hears that you turned her away.”

### The Ninth's Colors

`ninth_colours` · Queued scene · data/cast.ts:780

**When:** needs alive: Captain Rufus Mayne.

_Speaker: Captain Rufus Mayne_

> Captain Mayne is at the hall before the squad has finished unpacking. He has heard about the colors.
>
> "Abner Crewe!" he says. "I stood next to that man for twenty years, and he walked off with the colors, the daft sod!" He looks at the bundle on the table. "They were at Cassel Ford. What do you want for them?"

- **Give them back to the Ninth** · _The colors go. Renown +2, Mayne +20, the Ninth's renown +3_ · `ninth_colours/root/c1`
  “Mayne carries them down Tallow Street himself at the slow march. By evening the whole Ninth is drinking to your guild.”
- **Sell them to him** · _The colors go. +200 silver, Mayne −5_ · `ninth_colours/root/c2`
  “Mayne pays in silver pennies. "Worth every one! I'll be telling the lads what it cost, mind."”
- **Hang them in the hall** · _The colors stay and are not for sale. Renown +3, Mayne −15, the Ninth grow more aggressive_ · `ninth_colours/root/c3`
  “Jory hangs them over the hall door. Mayne says the guild has a nerve. Then he asks two of your people whether they have thought of joining the Ninth.”
