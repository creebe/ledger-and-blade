# Playtest fixes 3: before and after (v0.22.0 → v0.22.1)

The owner's notes 25–53 (`docs/playtest/2026-12-19-notes.md`), written on v0.19.1, checked against v0.22.0.

| Note | Where | Before (v0.22.0) | After (v0.22.1) |
|---|---|---|---|
| 25 | Start, rival | "Hobb & Daughters, a rival guild, lost a big client last year. They start stronger…" | "…won a big new client last year. They start with more renown and compete harder for your contracts." |
| 26 | Prologue, the Debt | "…repay about four million silver… The Crown pays it back four times a year, for as long as it takes." | "…repay four million silver to Ostrander's… over fifty years. The Crown pays the bank 20,000 silver four times a year, and twenty-eight years of payments are left." |
| 27 | Prologue, the Debt | "…the river tolls and most of its silver plate." | "…most of the silver dishes and candlesticks in the royal palaces." (Tull's salvage: "silver cups and dishes") |
| 28 | Prologue, the Debt | "sold… the river tolls" | "It also sold the river tolls to the bank for a single sum. The bank now keeps the tolls, so they no longer help the Crown pay." |
| 29 | Prologue, Varrow | "Ships pay a toll to pass the chain across the river…" | "A chain across the river stops every ship until it pays its toll." |
| 30 | Prologue, Varrow | "…and that money now goes to the bank." | Cut; what the sale means is on the Debt page (note 28). |
| 31, 32 | Prologue, the guilds | "…clear out the old town buried under the Lower Town. They also take any other job… Some guilds last for years, but most go under before they pay off their first loan." | The owner's paragraph, word for word: "Licensed guilds chase debts, guard the Crown's payments on the road, clear out areas under the Lower Town, and pretty much any other job that someone will pay for. A guild sends its people out in squads and splits the pay. Some guilds last for years, some don't." |
| 33 | Prologue, your guild | "…a group of city merchants. They want it paid back on time." | "…a group of city merchants." |
| 34 | Start, grain tax | "Supplies cost 30% more. Unrest rises and late payments fall every week." | "Supplies cost 30% more." |
| 35 | `charter/board` | "By the door there is a notice board with nothing on it but a nail." | "By the door there is a notice board." |
| 36 | `charter/start` | "Gain a Mail Hauberk and 2 Fire Oils" · "A college-trained Arcanist joins for free" · "+80 silver" | "A Mail Hauberk (protection 4; your people's own armor gives 1 or 2) and 2 Fire Oils (each gives one member a fire weapon for one trip, strong against trolls and swarms). Worth 91 silver in the shop. No extra weekly cost." · "…joins with no sign-on fee. Arcanists are the best at Arcana, the fire and frost spells. Their wage of 13 silver a week or more is added to your bills from week 1." · "+80 silver now. Your people's wages are N silver a week, so this pays N full weeks of wages while the guild finds work." |
| 37 | Hall, Dates | "Pay the lender 48 silver on the day" · "…the lender takes nothing on the day" | "Pay the lender 48 silver in week 6" · "…the lender takes nothing in week 6" ("Waits"/"Missed" notes: "in the week the payment is due") |
| 38 | Everywhere | Warded, wards, Wardstone, Hedge-wards, the fever ward | Protective Spells, protective spells, Spell Breaker, Protective Spells (Codex), the fever beds. "ward/warded/warding/wardstone" is now a banned term (0 hits). |
| 39 | Prep confirm | "They should be away about a week… Their wages while away: about 33 silver." | "They will be away for 1 week if they finish the route… Their wages while away: 33 silver (33 a week)." Also "about N rooms" → "N rooms", "Away for about…" → "Away for N weeks". |
| 40 | Roster, recruits | "leaves in 2 weeks" | "available for 2 more weeks"; last week: "will be unavailable after this week" |
| 41 | Guildmaster's Notes | (no reason given) | Card line: "The Treasury pays a new licensed guild a small bounty, in silver, Intel or Influence, for each of these first steps it shows it can do." Rewards unchanged. |
| 42 | Contracts board | 3 wk Drover's Road cull at threat 1: about 180; 2 wk Pellam job at threat 3: 315 | Each road week pays 40 (was 22.5); base scale 1.65 → 1.55. Cull at threat 1: about 205; same Pellam job: about 295. Board line: "Pay rises with the threat (the pips) and with each week on the road. Deeper and longer trips into a site pay more for the danger." |
| 43 | Street talk | "They sell what they find on the river, news included." | "They sell what they find on the river." |
| 44 | `ostrander_agent/pitch` | "Most of the work is knocking on doors…" | "You'd mostly be knocking on doors…" |
| 45 | `ostrander_agent/people` | "I'd rather they lost looms." | "I'd rather it not come to that." |
| 46–48 | `ostrander_agent/hobbs` | "Marta Hobb charges what she likes… When a street riots, it's the bank's name on the stones. I'd like someone else on the list." "Marta will be angry about it." | "Marta Hobb charges too much and her girls are rough with people." "She will be angry about it." |
| 49 | `ostrander_agent/want` | "Getting paid. And something to hold in case we aren't…" / "If the Crown misses a payment, the treaty lets us write the next one." | "To get paid." / "You wait a moment expecting her to elaborate, but that's all she has to say." Plus one line, so `vorn_slip` stays true: "Her papers are open on the table. One page is a draft of the next treaty, in the bank's hand." (owner to confirm) |
| 50 | Member sheet, Saint Oda's | "It delays the next Sink change." | "Exposure is the runoff and fever that work underground leaves in the body. At 40, 70 and 95 it brings a Sink change: a lasting change to the body, such as violet skin or a thick hide. Less Exposure means the next change comes later." |
| 51 | `contract:deliver_terms` | "…and has stopped opening the bank's letters." | "…and the bank wants new terms." |
| 52 | `coster_interest/root` | "Most new guilds forget, and then I have to send men to collect it." | Removed. |
| 53 | `coster_interest/who` | "Half the bakers… That's why the loaves are small, and why the porters threw stones at my windows last spring." | "Half the bakers in the Lower Town." |
| — | Loan rounding | "772.7257500000001 owed" (notes' context line; also the title screen) | Whole silver, rounded up: "773 owed". `crowns()` rounds every figure of 10 or more. |
