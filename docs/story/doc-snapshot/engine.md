## Reports, warnings and other lines from the rules

Text the rules write into the week report, dispatches, mission journals and warnings. IDs are `file#function.n`.

### actions.ts

| ID | Line |
|---|---|
| `engine/actions.ts#hireRecruit.1` | Need {r.signOn} crowns to sign them |
| `engine/actions.ts#hireRecruit.2` | The hall is full ({rosterCap(s)} members). Expand the Great Hall. |
| `engine/actions.ts#hireRecruit.3` | {member full name} joins the guild |
| `engine/actions.ts#hireRecruit.4` | Signed for {r.signOn} crowns, at {m.wage}/week. |
| `engine/actions.ts#dismissMember.1` | Everyone else in the guild loses a little morale. |
| `engine/actions.ts#setAssignment.1` | {m.name.split(' ')[0]} is heading out this week. Cancel the dispatch to give other orders. |
| `engine/actions.ts#awayReason.1` | [IF ms] {m.name.split(' ')[0]} is away on "{ms.contract.title}" until the end of week {ms.dispatchedWeek + ms.plannedWeeks - 1}. Gear can't be changed in the field. [ELSE] They are away [END] |
| `engine/actions.ts#repayLoan.1` | The Weighhouse returns your note. The guild owes nothing. |
| `engine/actions.ts#petition.1` | Ostrander's will send work |
| `engine/actions.ts#petition.2` | Factor Vorn accepts your overture. Bank contracts will now appear on the board. |
| `engine/actions.ts#counterCost.1` | Match the Ninth's offer (35 crowns) |
| `engine/actions.ts#counterCost.2` | Pay a loyalty bonus (25 crowns) |
| `engine/actions.ts#counterCost.3` | Send a rider to warn the squad (2 Intel) |
| `engine/actions.ts#counterCost.4` | Hire extra watchmen this week (30 crowns) |
| `engine/actions.ts#counterCost.5` | Pay a loyalty bonus (25 crowns) |

### core/newgame.ts

| ID | Line |
|---|---|
| `engine/core/newgame.ts#newGame.1` | {dateLabel(1)}. The guild has four people, a hall on Tallow Street and a debt of {backer.loan} crowns. |

### core/turn.ts

| ID | Line |
|---|---|
| `engine/core/turn.ts#endWeekWarnings.1` | [IF idle.length is 1] 1 rested member is doing nothing. [ELSE] {idle.length} rested members are doing nothing. [END] |
| `engine/core/turn.ts#endWeekWarnings.2` | Supplies will run short: {supplies} for {home} mouths. |
| `engine/core/turn.ts#endWeekWarnings.3` | You can't cover this week's loan payment of {loanStillDue(due)} crowns. |
| `engine/core/turn.ts#endWeekWarnings.4` | Wages and upkeep will put you in the red. |
| `engine/core/turn.ts#endWeekWarnings.5` | [IF expiring.length is 1] 1 contract expires this week. [ELSE] {expiring.length} contracts expire this week. [END] |
| `engine/core/turn.ts#homePhase.1` | {member full name} is over the fever |
| `engine/core/turn.ts#homePhase.2` | [IF hidden.length] Revealed: {(all ? hidden : hidden.slice(0, 1)).map((h) => h.trueTag).join(', ')}. [ELSE] Nothing new was learned. [END] |
| `engine/core/turn.ts#economyPhase.1` | Hall & buildings upkeep |
| `engine/core/turn.ts#economyPhase.2` | [IF hungry is 1] 1 member went hungry this week. Their morale fell. [ELSE] {hungry} members went hungry this week. Their morale fell. [END] |
| `engine/core/turn.ts#economyPhase.3` | The coin at home fell short, so the guild sold its goods for {got} crowns to make the payment. |
| `engine/core/turn.ts#economyPhase.4` | The payment of {due} crowns is due, and a squad is still away. The Weighhouse will wait one week for it. The payment is now due in week {loan.dueWeek}. [IF loan.waited is 3] It will not wait again. [ELSE] It will wait at most three weeks in all. [END] |
| `engine/core/turn.ts#economyPhase.5` | The {full} crowns due this week were paid early, so the Weighhouse takes nothing. You still owe {Math.ceil(loan.principal)} crowns.[IF left > 0]  The other {left} crowns you paid early count toward the next payment, due in week {nextDue}. [ELSE]  The next payment is due in week {nextDue}. [END] |
| `engine/core/turn.ts#economyPhase.6` | You paid the Weighhouse [IF credit] the last {due} of the {full} crowns due, since {credit} were paid early [ELSE] {due} crowns [END]. You still owe {Math.ceil(loan.principal)} crowns. The next payment is due in week {nextDue}. |
| `engine/core/turn.ts#economyPhase.7` | Missed loan payment! |
| `engine/core/turn.ts#economyPhase.8` | You could not pay the {due} crowns [IF credit] still due ({credit} of the {full} were paid early) [ELSE] due [END]. A 20-crown penalty was added to the loan. Weighhouse standing −8. |
| `engine/core/turn.ts#economyPhase.9` | Missed payments: {loan.missed} of 3. At 3, your assets will be seized. The next payment is due in week {nextDue}. |
| `engine/core/turn.ts#economyPhase.10` | You couldn't pay wages this week, so everyone's loyalty fell. Weeks in the red: {insolventWeeks} of 4. At 4, the guild goes bankrupt. |
| `engine/core/turn.ts#memberPhase.1` | Their loyalty was too low, so they left the guild. |
| `engine/core/turn.ts#politicsPhase.1` | The Exchequer is preparing to revoke your charter. Weeks remaining: {6 - charterWeeks}. Raise Exchequer standing above −60 and keep Heat below 100. |
| `engine/core/turn.ts#checkGameOver.1` | The Weighhouse bailiffs come with a writ and seize the hall and everything in it. Ledger & Blade is finished. |
| `engine/core/turn.ts#checkGameOver.2` | The Exchequer revokes your charter. Without a charter the guild can't take contracts, so it disbands. |
| `engine/core/turn.ts#checkGameOver.3` | Everyone in the guild is dead or gone, and there is no money to hire more. The guild is finished. |

### data/prologue.ts

| ID | Line |
|---|---|
| `engine/data/prologue.ts#PROLOGUE.1` | Twenty-two years ago, King Aldric lost a war at Cassel Ford. The treaty that ended it binds the realm to repay about four million crowns to Ostrander's, the foreign bank that paid for the other side's army, one quarter at a time, for as long as it takes. |
| `engine/data/prologue.ts#PROLOGUE.2` | If the Crown misses a payment, the bank may collect however it likes. To keep up the payments, the Crown has sold the royal forests, the river tolls, half the royal plate and most of the Exchequer's tapestries. Quarter-day comes round again in a few weeks. |
| `engine/data/prologue.ts#PROLOGUE.3` | Varrow is the capital, a port on the river with a chain across it. The tolls taken at the chain go to the bank now. Below the walls lies the Lower Town, home to the porters and small trades. They pay the taxes that pay the bank. They are angry about it. |
| `engine/data/prologue.ts#PROLOGUE.4` | Everyone in Varrow owes someone, so there is plenty of work for a guild that can fight. |
| `engine/data/prologue.ts#PROLOGUE.5` | The treaty also cut the Crown's regiments down to almost nothing. The work soldiers used to do is let out by the job now, to anyone holding a charter from the Exchequer: chasing debts, guarding the Crown's silver on the road, clearing the old town buried under the Lower Town, and whatever else the bank, the Crown, the Weighhouse or the Lower Town will pay for this week. |
| `engine/data/prologue.ts#PROLOGUE.6` | A chartered guild takes the work, sends its people out in squads and splits the pay. Some guilds last for years, but most fold before their first loan is paid off. |
| `engine/data/prologue.ts#PROLOGUE.7` | This morning the Exchequer sealed your charter. You have a drafty hall on Tallow Street and a handful of people who expect to be paid every week. The Weighhouse lent you the money for both, and it will want it back on time. |
| `engine/data/prologue.ts#PROLOGUE.8` | Your job is to keep the books balanced and keep as many of your people alive as you can. Who backed you, and the state of Varrow this season, decide how your game starts. |

### economy/board.ts

| ID | Line |
|---|---|
| `engine/economy/board.ts#expeditionFor.1` | [IF threat <= 3] short [ELSE IF threat <= 6] medium [ELSE] long [END] |
| `engine/economy/board.ts#refreshBoard.1` | "{c.title}" was left undone |

### economy/buildings.ts

| ID | Line |
|---|---|
| `engine/economy/buildings.ts#startBuild.1` | Level {level(s, id)}{1} will take about {next.weeks} weeks. Members assigned to Build speed it up. |
| `engine/economy/buildings.ts#weeklyWorkshop.1` | {FACILITIES[c.id].name} level {c.toLevel} is finished |
| `engine/economy/buildings.ts#weeklyWorkshop.2` | Upkeep +{lv.upkeep} crowns a week. |
| `engine/economy/buildings.ts#weeklyWorkshop.3` | {remaining.length} more still waiting. |

### missions/missions.ts

| ID | Line |
|---|---|
| `engine/missions/missions.ts#levelUp.1` | {attr[0].toUpperCase()}{attr.slice(1)} +1. Wage is now {m.wage}/week. |

### missions/narrative.ts

| ID | Line |
|---|---|
| `engine/missions/narrative.ts#ENEMY_SETUP.beasts.1` | There were more wolves than the drovers had said, and they had stopped being afraid of people some time ago. |
| `engine/missions/narrative.ts#ENEMY_SETUP.beasts.2` | The tracks were everywhere, and the smell reached them a good while before the animals did. |
| `engine/missions/narrative.ts#ENEMY_SETUP.beasts.3` | Something big kept pace with them in the dark, and it was in no hurry. |
| `engine/missions/narrative.ts#ENEMY_SETUP.armored.1` | The men waiting for them wore good mail, better than anyone in Varrow can afford these days. |
| `engine/missions/narrative.ts#ENEMY_SETUP.armored.2` | There was steel behind the barricade, and a lot of it. |
| `engine/missions/narrative.ts#ENEMY_SETUP.swarm.1` | The walls were covered in carrion-beetles, and the noise they made was worse than the sight of them. |
| `engine/missions/narrative.ts#ENEMY_SETUP.swarm.2` | Rats came out of the drains faster than anyone could count them. |
| `engine/missions/narrative.ts#ENEMY_SETUP.thugs.1` | The opposition turned out to be hired knives in patched coats, who looked more bored than dangerous. |
| `engine/missions/narrative.ts#ENEMY_SETUP.thugs.2` | Somebody had hired a dozen dockside bruisers by the day, and hadn't paid them enough to care. |
| `engine/missions/narrative.ts#ENEMY_SETUP.thugs.3` | Somebody had hired a dozen bruisers off the road by the day, and hadn't paid them enough to care. |
| `engine/missions/narrative.ts#ENEMY_SETUP.soldiers.1` | The sell-swords waiting for them wore matching colors and kept proper intervals, which was a bad sign. |
| `engine/missions/narrative.ts#ENEMY_SETUP.soldiers.2` | There were crossbowmen on the ridge, and they knew how to use them. |
| `engine/missions/narrative.ts#ENEMY_SETUP.soldiers.3` | There were crossbowmen at the upstairs windows, and they knew how to use them. |
| `engine/missions/narrative.ts#ENEMY_SETUP.guards.1` | The sentries walked their rounds in pairs and actually looked around while they did it. |
| `engine/missions/narrative.ts#ENEMY_SETUP.guards.2` | The guards were awake and sober, which nobody had planned for. |
| `engine/missions/narrative.ts#ENEMY_SETUP.warded.1` | Every door had pale marks scratched into it. Somebody had paid a hedge-wizard well. |
| `engine/missions/narrative.ts#ENEMY_SETUP.warded.2` | The air near the doors tasted of copper. The wards were fresh. |
| `engine/missions/narrative.ts#ENEMY_SETUP.trolls.1` | The troll stood up from under the bridge, and kept standing up for longer than seemed reasonable. |
| `engine/missions/narrative.ts#ENEMY_SETUP.trolls.2` | It was twice the height of a man, and the scars from the last guild that tried had already healed over. |
| `engine/missions/narrative.ts#ENEMY_SETUP.fireborn.1` | The heat hit them before they saw anything, and then they saw the salamanders. |
| `engine/missions/narrative.ts#ENEMY_SETUP.fireborn.2` | Drakelings had nested in the old galleries, and the rock around them was warm to the touch. |
| `engine/missions/narrative.ts#ENEMY_SETUP.crowd.1` | The crowd pressed in close. Most of them were hungry and some of them had stones. |
| `engine/missions/narrative.ts#ENEMY_SETUP.crowd.2` | There were hundreds of people in the street, and all of them were watching your squad. |
| `engine/missions/narrative.ts#ENV_SETUP.cold.1` | It was cold enough that the buckles froze, and everyone could see their breath. |
| `engine/missions/narrative.ts#ENV_SETUP.cold.2` | The wind came off the hills and went straight through wool. |
| `engine/missions/narrative.ts#ENV_SETUP.swamp.1` | The water was black and knee-deep, and the mud tried to keep their boots. |
| `engine/missions/narrative.ts#ENV_SETUP.swamp.2` | There was a fever-mist over the fens that never quite lifted. |
| `engine/missions/narrative.ts#ENV_SETUP.dark.1` | Past the lanterns there was nothing to see at all. |
| `engine/missions/narrative.ts#ENV_SETUP.dark.2` | They went down into the dark, counting the steps so they could find their way back. |
| `engine/missions/narrative.ts#ENV_SETUP.night.1` | There was no moon, which helped and hurt in about equal measure. |
| `engine/missions/narrative.ts#ENV_SETUP.night.2` | They went after midnight, when anyone sensible was asleep. |
| `engine/missions/narrative.ts#ENV_SETUP.urban.1` | Varrow's back alleys are narrow and crooked, and every one of them has windows. |
| `engine/missions/narrative.ts#ENV_SETUP.urban.2` | The streets were full of washing lines and people with nothing better to do than watch. |
| `engine/missions/narrative.ts#ENV_SETUP.rough.1` | The path was loose scree with a long drop on one side. |
| `engine/missions/narrative.ts#ENV_SETUP.rough.2` | The road on the map turned out to be more of a suggestion. |
| `engine/missions/narrative.ts#ENV_SETUP.open_road.1` | It was open country, with nowhere to hide for a mile in any direction. |
| `engine/missions/narrative.ts#ENV_SETUP.open_road.2` | The road ran straight across bare ground under a wide sky. |
| `engine/missions/narrative.ts#ENV_SETUP.plague.1` | There were chalk crosses on half the doors, and the village was quiet. |
| `engine/missions/narrative.ts#ENV_SETUP.plague.2` | People were coughing behind their shutters as the squad went by. |
| `engine/missions/narrative.ts#ACTION.assault.1` | {lead} went in first{weapon}, with {ally} right behind. |
| `engine/missions/narrative.ts#ACTION.assault.2` | {lead} hit them before they were ready{weapon}, and the others followed. |
| `engine/missions/narrative.ts#ACTION.assault.3` | It was short and ugly. {lead} broke the first rush{weapon}, and there wasn't a second. |
| `engine/missions/narrative.ts#ACTION.assault.4` | {lead} went in hard{weapon}, but the others couldn't keep the line. |
| `engine/missions/narrative.ts#ACTION.assault.5` | It went badly. {ally} was pulled down and had to be dragged back by the collar. |
| `engine/missions/narrative.ts#ACTION.assault.6` | They won ground and lost it again, and it cost them each time. |
| `engine/missions/narrative.ts#ACTION.stealth.1` | {lead} found a way through, along a drainage cut and round a blind corner, and brought the others after one at a time. |
| `engine/missions/narrative.ts#ACTION.stealth.2` | {lead} counted the patrols and timed it, and they got through without anyone looking up. |
| `engine/missions/narrative.ts#ACTION.stealth.3` | {clumsy}'s {armor} scraped the wall, and in that quiet it was very loud. |
| `engine/missions/narrative.ts#ACTION.stealth.4` | {lead} misjudged the ground, and somebody heard them. |
| `engine/missions/narrative.ts#ACTION.stealth.5` | {clumsy} stepped on something that crunched, and every head turned. |
| `engine/missions/narrative.ts#ACTION.guile.1` | {lead} did the talking, with enough borrowed authority that nobody thought to ask for papers. |
| `engine/missions/narrative.ts#ACTION.guile.2` | {lead} told a lie good enough that the man repeated it to his own sergeant. |
| `engine/missions/narrative.ts#ACTION.guile.3` | {lead} worked out who could be paid, and how much. |
| `engine/missions/narrative.ts#ACTION.guile.4` | {lead}'s story had a hole in it, and somebody found it. |
| `engine/missions/narrative.ts#ACTION.guile.5` | They took the bribe and then did nothing they'd been paid for. |
| `engine/missions/narrative.ts#ACTION.guile.6` | {lead} talked for too long, and the man started asking questions back. |
| `engine/missions/narrative.ts#ACTION.endurance.1` | They kept a hard pace, and {lead} made sure nobody fell behind. |
| `engine/missions/narrative.ts#ACTION.endurance.2` | {lead} kept them walking at the point where the others wanted to stop. |
| `engine/missions/narrative.ts#ACTION.endurance.3` | {weakest} fell behind, and the rest had to wait. |
| `engine/missions/narrative.ts#ACTION.endurance.4` | By the time they arrived they had blisters, cramp and very short tempers. |
| `engine/missions/narrative.ts#ACTION.arcana.1` | {lead} drew a sign in the air{element}, and the problem went away. |
| `engine/missions/narrative.ts#ACTION.arcana.2` | {lead}'s spellwork{element} did what the blades couldn't. |
| `engine/missions/narrative.ts#ACTION.arcana.3` | {lead}'s spell fizzled out halfway. |
| `engine/missions/narrative.ts#ACTION.arcana.4` | Either the reagents were bad or the wards were better. The working failed. |
| `engine/missions/narrative.ts#STRONG.1` |  It was about as clean as these things get. |
| `engine/missions/narrative.ts#STRONG.2` |  The others talked about it for days afterwards. |
| `engine/missions/narrative.ts#STRONG.3` |  Nobody could have done it much better. |
| `engine/missions/narrative.ts#SEVERE.1` |  After that, everything went wrong at once. |
| `engine/missions/narrative.ts#SEVERE.2` |  It turned into a disaster. |
| `engine/missions/narrative.ts#SEVERE.3` |  Nobody wanted to talk about it afterwards. |
| `engine/missions/narrative.ts#ADVICE.beasts.1` | arrows, spears and fire serve best against beasts |
| `engine/missions/narrative.ts#vars.weapon.1` | [IF wpn] [IF el]  with [DEPENDS ON el] fire: fire [OR] frost: frost [OR] storm: lightning [OR] radiant: radiance [OR] shadow: shadow [END]-touched {wpn.name.toLowerCase()} [ELSE]  with their {wpn.name.toLowerCase()} [END] [ELSE]  bare-handed [END] |
| `engine/missions/narrative.ts#vars.element.1` | [IF el]  of [DEPENDS ON el] fire: fire [OR] frost: frost [OR] storm: lightning [OR] radiant: radiance [OR] shadow: shadow [END] [END] |
| `engine/missions/narrative.ts#phaseStory.1` | {first(best.m)}'s [IF best.e] [DEPENDS ON best.e] fire: fire [OR] frost: frost [OR] storm: lightning [OR] radiant: radiance [OR] shadow: shadow [END]-keyed  [END]{best.w.name.toLowerCase()} was exactly the right tool against the {TAGS[tag].name.toLowerCase()}. |
| `engine/missions/narrative.ts#phaseStory.2` | {first(worst.m)}'s {worst.w.name.toLowerCase()} did little against the {TAGS[tag].name.toLowerCase()}. Next time, [DEPENDS ON tag] armored: a hammer or a storm-keyed weapon would crack that mail [OR] swarm: fire and blunt force work far better than points on a swarm [OR] fireborn: frost salts would have made short work of them [OR] trolls: only fire stops a troll healing [OR] warded: a wardstone or storm-keyed weapon would cut through those wards [OR] beasts: arrows, spears and fire serve best against beasts [END]. |
| `engine/missions/narrative.ts#phaseStory.3` | The [DEPENDS ON el] fire: fire [OR] frost: frost [OR] storm: lightning [OR] radiant: radiance [OR] shadow: shadow [END] did real damage to the {TAGS[enemies[0]].name.toLowerCase()}. |
| `engine/missions/narrative.ts#phaseStory.4` | The [DEPENDS ON el] fire: fire [OR] frost: frost [OR] storm: lightning [OR] radiant: radiance [OR] shadow: shadow [END] barely bothered them. Next time, [DEPENDS ON enemies[0]] armored: a hammer or a storm-keyed weapon would crack that mail [OR] swarm: fire and blunt force work far better than points on a swarm [OR] fireborn: frost salts would have made short work of them [OR] trolls: only fire stops a troll healing [OR] warded: a wardstone or storm-keyed weapon would cut through those wards [OR] beasts: arrows, spears and fire serve best against beasts [END]. |
| `engine/missions/narrative.ts#phaseStory.5` | {first(carrier)} had packed [IF item.name.toLowerCase().startsWith('fen')]  [ELSE] a  [END]{item.name.toLowerCase()}, and it turned out to matter. |
| `engine/missions/narrative.ts#phaseStory.6` | Having a {def.counterProfession} along meant the {def.name.toLowerCase()} never got a grip on them. |
| `engine/missions/narrative.ts#phaseStory.7` | Nobody had thought to pack {fix.toLowerCase()}s, and the {def.name.toLowerCase()} wore them down. |
| `engine/missions/narrative.ts#ROAD.1` | {a} and {b} argued over the map until {c} found the drovers' track. |
| `engine/missions/narrative.ts#ROAD.2` | It rained for two days, and {a} kept the fire going with wet wood out of pure stubbornness. |
| `engine/missions/narrative.ts#ROAD.3` | They passed a burned-out toll-house with Ostrander's mark still painted on the door. |
| `engine/missions/narrative.ts#ROAD.4` | {a} shot a hare, {b} burned it, and everyone ate it anyway. |
| `engine/missions/narrative.ts#ROAD.5` | A farmer sold them eggs and then told them about the war for an hour. |
| `engine/missions/narrative.ts#ROAD.6` | {a} sang marching songs until {b} threatened to throw them in a ditch. |
| `engine/missions/narrative.ts#ROAD.7` | A Crown courier galloped past without stopping, and {a} spent the next mile guessing what the news was. |
| `engine/missions/narrative.ts#ROAD.8` | They slept one night in a barn that had seen better years. |
| `engine/missions/narrative.ts#TRAIT_ROAD.drunkard.1` | {x} found a wayside inn and had to be fetched out of it. |
| `engine/missions/narrative.ts#TRAIT_ROAD.bookish.1` | {x} read by firelight and corrected everyone's pronunciation of Harrowmere. |
| `engine/missions/narrative.ts#TRAIT_ROAD.hotheaded.1` | {x} got into an argument with a carter about who had right of way. |
| `engine/missions/narrative.ts#TRAIT_ROAD.veteran.1` | {x} went quiet when they passed the old battlefield, and nobody pushed. |
| `engine/missions/narrative.ts#TRAIT_ROAD.greedy.1` | {x} spent an evening working out what their share would come to. |
| `engine/missions/narrative.ts#TRAIT_ROAD.brave.1` | {x} took the night watch that nobody wanted. |
| `engine/missions/narrative.ts#TRAIT_ROAD.frail.1` | {x} had a cough by the second day. |
| `engine/missions/narrative.ts#SEASON_ROAD.Winter.1` | There was snow on the high road, and they walked in each other's footprints. |
| `engine/missions/narrative.ts#SEASON_ROAD.Summer.1` | It was dusty and full of flies, and the evenings stayed light until late. |
| `engine/missions/narrative.ts#SEASON_ROAD.Autumn.1` | The leaves were wet, the mornings were cold, and every village smelled of woodsmoke. |
| `engine/missions/narrative.ts#SEASON_ROAD.Spring.1` | The mud came up to their ankles, and the hedges were just starting to turn green. |
| `engine/missions/narrative.ts#outboundJournal.1` | {squad.map(first).join(', ').replace(/, ([^,]*)$/, ' and $1')} left the hall at dusk and walked across the city to the job. |
| `engine/missions/narrative.ts#homewardJournal.1` | [IF c.travelWeeks > 0] They buried {dead.map(first).join(' and ')} by the road and marked the place. [ELSE] They carried {dead.map(first).join(' and ')} home wrapped in a cloak. [END] |
| `engine/missions/narrative.ts#homewardJournal.2` | [IF tier is 'Triumph'] They came home loud, with heavy purses and a story they would tell for weeks. [ELSE IF tier is 'Success'] They came home tired, and paid. [ELSE IF tier is 'Costly Success'] The job was done, but nobody felt like celebrating. [ELSE IF tier is 'Failure'] Nobody said much on the way home. [ELSE] It was a long walk home, and a quiet one. [END] |
| `engine/missions/narrative.ts#homewardJournal.3` | [IF c.travelWeeks > 0] The road home [ELSE] Home [END] |

### missions/odds.ts

| ID | Line |
|---|---|
| `engine/missions/odds.ts#squadScore.1` | Best talker + 15% of the rest |
| `engine/missions/odds.ts#squadScore.2` | Best spellworker + half of the second best |
| `engine/missions/odds.ts#previewMission.1` | [IF riskValue < 10] Low [ELSE IF riskValue < 20] Moderate [ELSE IF riskValue < 32] High [ELSE] Deadly [END] |

### people/legends.ts

| ID | Line |
|---|---|
| `engine/people/legends.ts#epithetOptions.1` | [IF lucky] Lucky {first} [ELSE IF ap is 'arcana'] {first} Sparks [ELSE] [DEPENDS ON ap] assault: Hard [OR] stealth: Quiet [OR] guile: Honest [OR] endurance: Steady [OR] arcana: Sparks [END] {first} [END] |
| `engine/people/legends.ts#epithetOptions.2` | [IF place] {first} of {place.replace(/^The /, 'the ')} [ELSE] {first} of Tallow Street [END] |
| `engine/people/legends.ts#earnFame.1` | how {first} [DEPENDS ON bestLead.approach] assault: fought their way through [OR] stealth: got everyone past unseen [OR] guile: talked their way through [OR] endurance: kept everyone walking [OR] arcana: worked the spell that carried [END] on "{c.title}" |
| `engine/people/legends.ts#earnFame.2` | how {first} saw "{c.title}" through |
| `engine/people/legends.ts#reachTier.1` | {member full name} is getting known |
| `engine/people/legends.ts#reachTier.2` | People in the taverns have started asking for {first} by name. Renown +1. |
| `engine/people/legends.ts#reachTier.3` | {first} is famous across Varrow now. Renown +2, and {first}'s loyalty +5. |
| `engine/people/legends.ts#reachTier.4` | {first}'s wage rises by 2 a week. Rival guilds may try to hire them away. |
| `engine/people/legends.ts#reachTier.5` | {member full name} has become a legend |
| `engine/people/legends.ts#reachTier.6` | {first} is a legend in Varrow. Renown +4, and {first}'s wage rises by 3 a week. |
| `engine/people/legends.ts#reachTier.7` | Choose the name the city will know them by. |
| `engine/people/legends.ts#mournLegend.1` | [IF legend] {first} is dead, and the whole city mourns them. Everyone in the guild: morale −15. [ELSE] {first} is dead, and the city is talking about it. Everyone in the guild: morale −8. [END] |
| `engine/people/legends.ts#legendTalk.1` | In the Copper Kettle they are still telling the story of {feat.text}. |
| `engine/people/legends.ts#legendTalk.2` | A ballad-seller on the river steps is selling a new song about {who}. |
| `engine/people/legends.ts#legendTalk.3` | The porters on Fish Quay tell newcomers {feat.text}. |

### politics/council.ts

| ID | Line |
|---|---|
| `engine/politics/council.ts#canLobby.1` | Declare the guild’s position first |
| `engine/politics/council.ts#canLobby.2` | {FACTIONS[f].short} has already been lobbied this week |
| `engine/politics/council.ts#setPosition.1` | Stances are locked in the week of the vote. |
| `engine/politics/council.ts#announce.1` | The Council of Varrow will vote at the end of week {VOTE_WEEK} of the season, in {VOTE_WEEK - ANNOUNCE_WEEK}{1} weeks. |
| `engine/politics/council.ts#announce.2` | Declare your position and work on the factions from the Realm screen. |
| `engine/politics/council.ts#rivalLobbying.1` | Hobb & Daughters work the Council |
| `engine/politics/council.ts#rivalLobbying.2` | Marta Hobb has been lobbying {factionName(f)}. They now lean [IF item.positions[f] > 0] toward [ELSE IF item.positions[f] < 0] against [ELSE] to neither side of [END] {DECREE_BY_ID[item.id].title}. |
| `engine/politics/council.ts#resolve.1` | {d.title}: [IF t.passes] PASSED [ELSE] FAILED [END] ({t.votesFor} for, {t.votesAgainst} against). |
| `engine/politics/council.ts#resolve.2` |   You [IF won] won [ELSE] lost [END] this one[IF won]  (Influence +1, Renown +1) [END]. [IF won] Factions that voted with you like you more, and the ones you beat like you less. [ELSE] Factions that voted with you like you a little more. [END] |

### politics/factions.ts

| ID | Line |
|---|---|
| `engine/politics/factions.ts#factionPerks.1` | One of the old families spoke well of your guild at court. Influence +1. |
| `engine/politics/factions.ts#factionPerks.2` | {lost} supplies were stolen from the stores. The Mudlarks dislike you, and this is their doing. |

### rivals/rival.ts

| ID | Line |
|---|---|
| `engine/rivals/rival.ts#describePlan.1` | {name} [IF id is 'hobbs'] have [ELSE] has [END] nothing special planned this week. |
| `engine/rivals/rival.ts#describePlan.2` | [IF c] They intend to take the contract "{c.title}" at the end of this week. [ELSE] The contract they wanted is already gone from the board. [END] |
| `engine/rivals/rival.ts#describePlan.3` | [IF id is 'ninth'] Captain Mayne is trying to recruit {m.name ?? 'one of your people'} into the Ninth. [ELSE] They are offering {m.name ?? 'one of your people'} better pay to leave you. [END] |
| `engine/rivals/rival.ts#describePlan.4` | Plaice has your stillroom on his list for this week. The fine would be about {inspectionFine(state)} crowns. |
| `engine/rivals/rival.ts#describePlan.5` | They plan to tell the city your guild is a bad risk. That would cost you renown. |
| `engine/rivals/rival.ts#executeOne.1` | The contract is no longer available. |
| `engine/rivals/rival.ts#executeOne.2` | [IF id is 'ninth'] Mayne offered steady pay and a regiment to belong to. Their gear stays in your armory. [ELSE] They took a better offer. Their gear stays in your armory. [END] |
| `engine/rivals/rival.ts#executeOne.3` | They turned the offer down. |
| `engine/rivals/rival.ts#executeOne.4` | {name} are telling everyone your guild is a bad risk. Renown −2. |
| `engine/rivals/rival.ts#executeOne.5` | The assayers found faults in your stillroom labels. Fined {fine} crowns. Heat +2. |
| `engine/rivals/rival.ts#executeOne.6` | You stopped their plan for this week. |
| `engine/rivals/rival.ts#executeOne.7` | It was about to expire, so they took it. |

### rivals/war.ts

| ID | Line |
|---|---|
| `engine/rivals/war.ts#raiseFeud.1` | [IF after > before] {name}: {STAGES[after].toLowerCase()} [ELSE] {name}: things have cooled [END] |
| `engine/rivals/war.ts#raiseFeud.2` | [IF after is 2] It is open war with {name}. They may raid your stores, burn your workshops or murder your people. Open war also raises your Heat every week. [ELSE IF after is 1 and before is 2] {name} have stopped trying to kill your people. It is still a feud, so they will keep going after your jobs and your stores. [ELSE IF after is 1] You are now feuding with {name}. They will start going after your jobs, your stores and your people. [ELSE] {name} are no longer feuding with you. [END] |
| `engine/rivals/war.ts#SHIPMENT.hobbs.1` | Hobb & Daughters' collection cart |
| `engine/rivals/war.ts#SHIPMENT.ninth.1` | the Ninth's pay chest |
| `engine/rivals/war.ts#SHIPMENT.assay.1` | the Assay Office's reagent wagon |
| `engine/rivals/war.ts#needStage.1` | [IF stage < n] Only once things with {name} reach {STAGES[n].toLowerCase()}. [ELSE IF truce] You agreed a truce with {name} until week {r.truceUntil}. [END] |
| `engine/rivals/war.ts#operationOptions.1` | Guile check. Success: their plans are known every week and the spy sends 1 Intel a week. Failure: Heat +3. Feud +5 either way. |
| `engine/rivals/war.ts#operationOptions.2` | [IF r.ourSpy] You already have someone inside. [ELSE IF truce] You agreed a truce with {name} until week {r.truceUntil}. [END] |
| `engine/rivals/war.ts#operationOptions.3` | Their renown −4. Feud +8. |
| `engine/rivals/war.ts#operationOptions.4` | [IF truce] You agreed a truce with {name} until week {r.truceUntil}. [END] |
| `engine/rivals/war.ts#operationOptions.5` | A seasoned member joins you at a high wage, with loyalty to earn. Their strength −1. Feud +10. |
| `engine/rivals/war.ts#operationOptions.6` | [IF living(state).length >= rosterCap(state)] Your hall is full. [END] |
| `engine/rivals/war.ts#operationOptions.7` | Adds an operation to your contract board: get there first and take the pay. Feud +15, Heat +5 on success. |
| `engine/rivals/war.ts#operationOptions.8` | [IF opOnBoard(state, id, 'intercept')] You already have one planned. [END] |
| `engine/rivals/war.ts#operationOptions.9` | Raid [DEPENDS ON id] hobbs: Hobb & Daughters' collection cart [OR] ninth: the Ninth's pay chest [OR] assay: the Assay Office's reagent wagon [END] |
| `engine/rivals/war.ts#operationOptions.10` | Adds an operation to your contract board. Rich pickings, Heat +10, Feud +20. |
| `engine/rivals/war.ts#operationOptions.11` | [IF opOnBoard(state, id, 'raid')] You already have one planned. [END] |
| `engine/rivals/war.ts#operationOptions.12` | [IF leader] Have {NPCS[leader].name} killed [ELSE] Nobody left to kill [END] |
| `engine/rivals/war.ts#operationOptions.13` | Adds a dangerous operation to your contract board. Success changes the rival for good. Heat +25, Exchequer −15. |
| `engine/rivals/war.ts#operationOptions.14` | [IF not leader] Their leaders are already dead. [ELSE] {needStage(2) ?? (opOnBoard(state, id, 'kill') ? 'You already have o…} [END] |
| `engine/rivals/war.ts#operationOptions.15` | Guile check. Success: Feud −30 and no hostile moves by either side for 8 weeks. Failure: Feud +5. |
| `engine/rivals/war.ts#operationOptions.16` | [IF stage < 1] You are not feuding with them yet. [ELSE IF truce] You already have a truce. [END] |
| `engine/rivals/war.ts#operationOptions.17` | Feud −25. The whole city hears that you paid. |
| `engine/rivals/war.ts#operationOptions.18` | [IF stage < 1] You are not feuding with them yet. [END] |
| `engine/rivals/war.ts#operationOptions.19` | [IF others.length] Make a pact against {RIVALS[others[0]].name} [ELSE] Make a pact [END] |
| `engine/rivals/war.ts#operationOptions.20` | [IF others.length] A 16-week truce with {name}, and they share what they know about {RIVALS[others[0]].name}: that rival's plans are known every week. [ELSE] Needs another rival you are feuding with. [END] |
| `engine/rivals/war.ts#operationOptions.21` | [IF not others.length] You need another rival you are feuding with. [ELSE IF stage >= 1] You are feuding with {name} yourself. [ELSE IF truce] You already have an arrangement. [END] |
| `engine/rivals/war.ts#runOperation.1` | {c.who ?? 'Your agent'} found someone on the inside who can be paid. Their plans will reach you every week. |
| `engine/rivals/war.ts#runOperation.2` | The clerk you approached went straight to {name}. Heat +3. |
| `engine/rivals/war.ts#runOperation.3` | Your people spent the week telling stories about them in the taverns. Their renown −4. |
| `engine/rivals/war.ts#runOperation.4` | {member full name} leaves {name} for you |
| `engine/rivals/war.ts#runOperation.5` | They are skilled and their wage is high. Their loyalty starts low. |
| `engine/rivals/war.ts#runOperation.6` | It is on your contract board. Choose the squad carefully. |
| `engine/rivals/war.ts#runOperation.7` | {c.who ?? 'Your envoy'} agreed a truce with them at the Copper Kettle. Neither side will move against the other until week {r.truceUntil}. |
| `engine/rivals/war.ts#runOperation.8` | {name} refuse a truce |
| `engine/rivals/war.ts#runOperation.9` | They turned your envoy down. |
| `engine/rivals/war.ts#runOperation.10` | You paid them to ease off. The feud cools, and the city hears what you paid. |
| `engine/rivals/war.ts#runOperation.11` | For the next sixteen weeks, {name} leave you alone and tell you what {RIVALS[other].name} are planning. |
| `engine/rivals/war.ts#operationContract.1` | Beat {name} to a job |
| `engine/rivals/war.ts#operationContract.2` | {name} have a collection lined up on the Drover's Road. Get there first and take the job and its pay. |
| `engine/rivals/war.ts#operationContract.3` | Raid [DEPENDS ON id] hobbs: Hobb & Daughters' collection cart [OR] ninth: the Ninth's pay chest [OR] assay: the Assay Office's reagent wagon [END] |
| `engine/rivals/war.ts#operationContract.4` | {SHIPMENT[id][0].toUpperCase()}{SHIPMENT[id].slice(1)} moves through the city this month. Take it. |
| `engine/rivals/war.ts#operationContract.5` | Kill {who} quietly, so it can't be proved. If it goes wrong, everyone will know who sent you. |
| `engine/rivals/war.ts#resolveOperation.1` | {name} lost the job and some renown. Heat +5 |
| `engine/rivals/war.ts#resolveOperation.2` | You missed the job, and {name} know it was you. Heat +3 |
| `engine/rivals/war.ts#resolveOperation.3` | {name} lost money and strength, and the feud is worse. Heat +10 |
| `engine/rivals/war.ts#resolveOperation.4` | The raid failed, and {name} know it was you. Heat +6 |
| `engine/rivals/war.ts#resolveOperation.5` | {NPCS[op.target].name} is dead. Heat +25, Exchequer −15. |
| `engine/rivals/war.ts#resolveOperation.6` | {NPCS[op.target].name} was already dead when the squad got there. |
| `engine/rivals/war.ts#resolveOperation.7` | The attempt failed. {op.target ? NPCS[op.target].name : name} survived, and they will be more aggressive now. Heat +10 |
| `engine/rivals/war.ts#afterLeaderDies.1` | Marta Hobb was buried at Saint Oda's. Isbet runs the firm now, and she is more aggressive than her mother was. |
| `engine/rivals/war.ts#afterLeaderDies.2` | Marta is out for revenge. Hobb & Daughters are now as aggressive as they can be. |
| `engine/rivals/war.ts#afterLeaderDies.3` | Hobb & Daughters closes its doors |
| `engine/rivals/war.ts#afterLeaderDies.4` | With Marta and Isbet both dead, the younger daughters sell the firm's debts to the bank and leave for the coast. Hobb & Daughters is finished as a rival. |
| `engine/rivals/war.ts#afterLeaderDies.5` | Without Mayne the company falls apart within a week. The veterans in your guild liked him. Their loyalty to you falls. |
| `engine/rivals/war.ts#afterLeaderDies.6` | Master Assayer Plaice was found in the river. The Exchequer has opened an inquiry. The Office will be inactive for 12 weeks while it appoints his successor. Exchequer −10. |
| `engine/rivals/war.ts#describeHostile.1` | They are trying to get someone inside your guild. |
| `engine/rivals/war.ts#describeHostile.2` | They mean to ambush your squad on the road home from "{ms.contract.title ?? 'their job'}". |
| `engine/rivals/war.ts#describeHostile.3` | They are planning to rob your stores. |
| `engine/rivals/war.ts#describeHostile.4` | They are trying to bribe {m.name ?? 'one of your people'} to leave you. |
| `engine/rivals/war.ts#describeHostile.5` | They are planning to set fire to your workshops. |
| `engine/rivals/war.ts#describeHostile.6` | They have hired someone to kill {m.name ?? 'one of your people'}. |
| `engine/rivals/war.ts#executeHostile.1` | {name} are waiting for your squad |
| `engine/rivals/war.ts#executeHostile.2` | {name}'s people are watching the road home from {ms.contract.region}. Squad {ms.number} will have to fight past them. |
| `engine/rivals/war.ts#executeHostile.3` | Your guards caught {name}'s people at the back door of the stores and drove them off. |
| `engine/rivals/war.ts#executeHostile.4` | {name}'s people broke into the stores in the night. They took {supplies} supplies and {crowns} crowns. |
| `engine/rivals/war.ts#executeHostile.5` | {member full name} sold you out |
| `engine/rivals/war.ts#executeHostile.6` | {member full name} took {name}'s money and left in the night[IF spare] , with something from the armory [END]. |
| `engine/rivals/war.ts#executeHostile.7` | Your guards caught a man with a jar of oil at the workshop door. He works for {name}. |
| `engine/rivals/war.ts#executeHostile.8` | {name} set fire to your workshops. Half your materials are gone and the work in progress is lost. The repairs cost 50 crowns. |
| `engine/rivals/war.ts#executeHostile.9` | Someone came for {member full name} in the night. [IF g] {g.name} was on watch and fought them off, but was hurt. [ELSE] Your guards drove them off. [END] |
| `engine/rivals/war.ts#executeHostile.10` | {member full name} was found dead in the alley behind the Copper Kettle. {name} paid for it. |
| `engine/rivals/war.ts#executeHostile.11` | {member full name} was stabbed on the way home and is badly hurt. |
| `engine/rivals/war.ts#weeklyWar.1` | The Exchequer has appointed a new head of the Assay Office. She knows what happened to Plaice. The Office is back in business. |
| `engine/rivals/war.ts#weeklyWar.2` | A spy for {RIVALS[id].name} caught |
| `engine/rivals/war.ts#weeklyWar.3` | A new cook had been reading your ledgers. Your people sent him away, so you stop losing Intel to them. |
| `engine/rivals/war.ts#weeklyWar.4` | Your spy in {RIVALS[id].name} was found out |
| `engine/rivals/war.ts#weeklyWar.5` | You no longer get their plans each week. |
| `engine/rivals/war.ts#sweepForSpies.1` | [IF found.length] You found [IF found.length is 1] a spy [ELSE] spies [END] working for {found.map((id) => RIVALS[id].name).join(' and ')}, and sent them packing. [ELSE] Your people searched the hall and found no spies. There may be none. [END] |

### story/codex.ts

| ID | Line |
|---|---|
| `engine/story/codex.ts#discoverLore.1` | Open the Journal to read it. |

### story/dates.ts

| ID | Line |
|---|---|
| `engine/story/dates.ts#datesPhase.1` | {d.who} has called it off. |
| `engine/story/dates.ts#dateWarning.1` | {d.title} arrives at the end of this week, and [IF short is 1] one target is [ELSE] {short} targets are [END] not met yet. |
| `engine/story/dates.ts#dateTargets.1` | Pay the Weighhouse {loanStillDue(loan)} crowns on the day |
| `engine/story/dates.ts#dateTargets.2` | {crowns} in the treasury |
| `engine/story/dates.ts#dateTargets.3` | Pay the Weighhouse {loanStillDue(loan)} crowns on the day |
| `engine/story/dates.ts#dateTargets.4` | [IF day.onHand >= loanStillDue(loan)] about {day.onHand} on hand that day [ELSE] about {loanStillDue(loan) - day.onHand} short that day [END] |
| `engine/story/dates.ts#dateTargets.5` | [IF by >= t.at] about {by} by then [ELSE] about {t.at - by} short by then, if no new pay comes in [END] |
| `engine/story/dates.ts#dateTargets.6` | Have {t.at} crowns when the week closes, after the bills |
| `engine/story/dates.ts#dateTargets.7` | Keep {t.at} supplies in store |
| `engine/story/dates.ts#dateTargets.8` | Bring [IF t.count is 1] a successful contract [ELSE] {t.count} successful contracts [END] home |
| `engine/story/dates.ts#dateTargets.9` | Muster {t.count} members, {t.seniors} of them at level 3 or higher |
| `engine/story/dates.ts#dateTargets.10` | {crew.length} members, {seniors} at level 3+ |
| `engine/story/dates.ts#dateTargets.11` | Pay the Weighhouse {t.amount} crowns, due payments included |
| `engine/story/dates.ts#dateTargets.12` | [IF backed] [IF met] Your side is winning a vote [ELSE] Your side is losing every vote [END] [ELSE] No stance taken yet [END] |
| `engine/story/dates.ts#stakesLines.1` | {sign(st.morale)} morale for everyone at home |
| `engine/story/dates.ts#stakesLines.2` | [IF st.loanRate < 0] a lower rate on the loan [ELSE] a higher rate on the loan [END] |

### story/scenes.ts

| ID | Line |
|---|---|
| `engine/story/scenes.ts#resolveEvent.1` | [IF ok] Success [ELSE] Failure [END] at {Math.round(p * 100)}% |
| `engine/story/scenes.ts#resolveEvent.2` | [IF STORY_IDS[ev.defId]] story [ELSE IF ev.missionId] mission [ELSE] info [END] |
| `engine/story/scenes.ts#applyEventEffect.1` | [IF d < 0] {GOODS[g].name}: gone from the guild's goods. [ELSE] +{d} {GOODS[g].name}. [END] |
| `engine/story/scenes.ts#applyEventEffect.2` | Item added to the armory. |
| `engine/story/scenes.ts#applyEventEffect.3` | New contract on the board. |
| `engine/story/scenes.ts#applyEventEffect.4` | [IF sourceId is 'charter'] arcanist [ELSE] [ONE OF] skirmisher [OR] scout [OR] vanguard [OR] marksman [END] [END] |
| `engine/story/scenes.ts#applyEventEffect.5` | {member full name} joins the guild. |
| `engine/story/scenes.ts#applyEventEffect.6` | {member full name} leaves the guild. Their gear stays in the armory. |
| `engine/story/scenes.ts#applyEventEffect.7` | A Mail Hauberk and 2 Fire Oils are added to the armory. |
| `engine/story/scenes.ts#applyEventEffect.8` | Your loan is reduced by 200 crowns. |
| `engine/story/scenes.ts#applyMissionEffect.1` | The squad will also face: {x.tag}. |

### story/tutorial.ts

| ID | Line |
|---|---|
| `engine/story/tutorial.ts#claimNote.1` | You have finished every note in the guide. |
| `engine/story/tutorial.ts#claimNote.2` | The Weighhouse sends a purse to reward a guild that looks likely to last. +{FINAL_REWARD.crowns} crowns. |
