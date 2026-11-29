# Plain expeditions: before and after

These samples come from the `claude/plain-expeditions` branch. They cover the owner's playtest notes 7–13 from 2026-11-28, which were made while watching the squads ("Watch together"), and a spread of other log lines and descriptions. Each "before" is from `main` and each "after" is from the branch. Both were pulled from the code by a script, so they are exact.

`{a}` is a member's name, `{m}` is a monster or enemy, `{t}` is the member being attacked, `{b}` is another member, and `{p}` is the site. The game fills these in.

| Note | Situation | Before | After |
|---|---|---|---|
| Note 7 | `enter_lowertown` | The Lower Town smells of fish and tar, and everybody in it is minding their own business very hard. | They reach the Lower Town. People on the street keep away from the squad. |
| Note 8 | `parley_fail` | {a} starts to say something reasonable, and {m} does not let them finish. | {a} starts to talk, and {m} attacks. |
| Note 9 | `room_lowertown` | They go into the back room of a lodging house, past a landlady who has decided not to see them. | They go through a lodging house into its back room. |
| Note 10 | `passage_lowertown` | They cross the fish market as it closes. {a} is offered a herring for nothing and takes it. | They cross the fish market as it closes and head for the back streets. |
| Note 11 | `sight_soldier` | A line of sell-swords forms up across the way with their shields together. {m} calls the step. | {m} and the other sell-swords form a shield line across the street and advance. |
| Note 12 | `people_crit` | {m} finds the gap in {t}'s guard and goes in deep. | {m} finds a gap in {t}'s guard and stabs them hard. |
| Note 12 | `crit` | {a} finds the weak place on {m}, and it goes in deep. | {a} finds a weak spot on {m} and hits hard. |
| Note 13 | `second_hit` | {a} does not wait to see what the first one did, and hits {m} again. | {a} attacks again before {m} recovers. |
|  | `setout_short` | They climb down the iron rungs into the Culverts. {b} goes last and counts the rungs out loud, which nobody asked for. | They climb down the iron rungs into the Culverts. {b} goes last. |
|  | `lamps_lit` | They light the lamps. Pellam is not improved by being able to see it. | They light the lamps. |
|  | `passage_culverts` | The drain narrows to a pipe they have to crawl through. {a} goes first and reports that it gets better, which is a lie. | The drain narrows to a pipe they have to crawl through. {a} goes first. |
|  | `melee_miss` | {a} misses, and says something the chaplains would not repeat. | {a} swings at {m} and misses. |
|  | `fight_won` | When it is done, somebody's hands will not stop shaking, and nobody mentions it. | They win. They take a moment to recover. |
|  | `masks_none` | There are no masks, so they tie their scarves over their faces, which does about as much good as you'd expect. | There are no masks, so they tie scarves over their faces. The scarves help very little. |
|  | `change_slow_stomach` | They say they aren't hungry, and they mean it. They may not be hungry until Thursday. | Their stomach has slowed down. Missed meals tire them half as much. |
|  | `home_medium` | Two weeks after they went down, the squad climbs out into daylight. They stand in the street blinking. | Two weeks after they went down, the squad climbs out into daylight. |
|  | `road_on` | A carter going the other way tells them it is not far now. He has probably said that to everybody for twenty years. | A carter going the other way tells them {p} is a day or two ahead. |
|  | `death:town` | {a} does not get up again. They will be counted among the guild's dead, and it was {m} that did it. | {a} is dead, killed by {m}. |
|  | `road_home` | They are home. The hall smells of tallow and wet dog, and {a} sits down in the doorway and takes their boots off where they are. | They are home. {a} carries the haul into the hall. |
|  | `enter_quays` | They come down the river stairs onto the Quays after dark. The lighters are tied up three deep, and the warehouses have men in the doorways who do not look like warehousemen. | They come down the river stairs onto the Quays after dark. Armed men stand in the warehouse doorways. |
|  | `passage_rookeries` | They cross a court where six families are cooking on one fire. Nobody looks at them, very hard. | They push through a crowded court. |
|  | `sight_watch_sergeant` | "Evening," says {m}, who has been paid by somebody to say a good deal more than that. | "Evening," says {m}. Somebody has paid them to stop the squad here. |
|  | `camp_brannock` | They make camp in a shepherd's hut. The shepherd isn't in, and he has left a note saying not to eat the cheese. | They make camp in an empty shepherd's hut. |
|  | `rudd_miss` | Lew Rudd swings at {t} and hits the gatepost, which he will feel tomorrow. | Lew Rudd swings at {t} and hits the gatepost. |
|  | `MONSTERS.kiln.text` | The college's great reagent furnace, built to walk the length of the Sink and burn the spill. Nobody told it to stop. | The college's great reagent furnace, built to walk the Sink and burn the spill. It is still running, and it burns the whole squad at once. |
|  | `MONSTERS.moths.text` | Pale moths as wide as a hand. They drink lamp oil, and they will drink it out of the lamp. | Pale moths as wide as a hand. They drink lamp oil, so a fight with them uses up oil. |
|  | `SITES.pellam.boss.report` | The college sends a cart for the Kiln Engine's core, and a letter that is mostly about who is going to pay for the cart. | The college sends a cart for the Kiln Engine's core. |
|  | `ZONES.sink.text` | Where the college poured its spent reagents for a hundred years. The walls sweat colors. | Where the college poured its spent reagents for a hundred years. The air causes Exposure, and masks halve it. |
|  | `CHANGES.pale_eyes.text` | No aim penalty in the dark, and a worse one with their mother. | No aim penalty in the dark. |

## What changed, in numbers

- Every expedition log line was reworded in `lines.ts`, `lines-sites.ts` and `lines-deep.ts`, about 1,100 lines across about 560 situations. The monster, zone, site, goods and mark descriptions were rewritten too, as were the boss report lines, the expedition report text in `run.ts` and the Codex Foes entries.
- Every situation has exactly as many versions as before, and in the same order. So the random draws, and every result in every game, are unchanged.
- The upgraded style checker counted 381 flags in the expedition text on `main` and counts 135 on this branch. Most of the 135 are ", and" joins in which both halves carry information ("{a} casts, and the spell hits {m}"). The rule allows those.
