## Expedition log: Old Pellam

The lines for Old Pellam, and the defaults every site falls back on: fighting, going down, camps, traps, Sink changes, coming home. The ID is `line:` and the situation, then the version.
The dive picks one version of a line for each situation, and uses every version before it repeats one. In curly braces: `{a}` and `{b}` are members, `{t}` is the member being attacked, `{m}` is a monster or cause (it already has "the"), `{g}` is goods, `{w}` a weapon, `{s}` a scar, `{el}` an element, `{n}` a count and `{p}` the site's name.

### Setting out

| ID | Line |
|---|---|
| `line:setout_short.1` | The squad goes down the Tallow Street steps into the Culverts. {a} leads. |
| `line:setout_short.2` | {a} lifts the culvert grate behind the chandler's, and the squad climbs down. |
| `line:setout_short.3` | They climb down the iron rungs into the Culverts. {b} goes last. |
| `line:setout_medium.1` | The squad goes down into Old Pellam with food for two weeks. |
| `line:setout_medium.2` | {a} leads them down the Tallow Street steps toward Old Pellam. |
| `line:setout_medium.3` | They lower the packs on a rope and climb down after them. {b} checks the knots. |
| `line:setout_long.1` | The squad goes down to reach the bottom of the College Sink. It is a three-week trip. |
| `line:setout_long.2` | {a} leads the squad down into the Culverts on the long road to the Sink. |
| `line:setout_long.3` | They go down with as much as they can carry. Their only map of Pellam is two hundred years old. |
| `line:rival_ahead.1` | Another crew has been through here this week. Their boot marks and chalk are on the walls, so the easy finds are gone. |
| `line:rival_ahead.2` | Another crew came down this way a few days ago. They took the easy finds and left the doors open. |
| `line:rival_ahead_hobbs.1` | Hobb's people came through a few days ago. They took the easy finds and left the doors open. |

_Source: expeditions/data/lines.ts:9._

### Zones

| ID | Line |
|---|---|
| `line:enter_culverts.1` | They reach the Culverts, old brick drains under the Lower Town. Water runs across the floor. |
| `line:enter_culverts.2` | They are in the Culverts now. The water is ankle deep. Something moves ahead of them. |
| `line:enter_culverts.3` | The Culverts start under the chandler's cellar. This is the first and easiest part of the way down. |
| `line:enter_streets.1` | The drain opens out into a buried street. Varrow's foundations sit on its roofs. |
| `line:enter_streets.2` | They come out into the Buried Streets. The houses are full of silt, and it is completely dark. |
| `line:enter_streets.3` | Below the Culverts the brick changes to Pellam's yellow stone. These are the Buried Streets. |
| `line:enter_sink.1` | The street slopes down into the College Sink. The air here burns the throat. |
| `line:enter_sink.2` | They reach the Sink. The college dumped its spent reagents here for a hundred years, and they still react. |
| `line:enter_sink.3` | The stone gives way to a warm, glassy crust. This is the College Sink. |
| `line:lamps_lit.1` | They light the lamps. |
| `line:lamps_lit.2` | The lamps go up. They light about four yards ahead. |
| `line:lamps_lit.3` | They light the lamps and go on. |

_Source: expeditions/data/lines.ts:31._

### Passages

| ID | Line |
|---|---|
| `line:passage_culverts.1` | The drain here is so low that everyone has to stoop. {a} goes first. |
| `line:passage_culverts.2` | They wade through a junction where four drains meet. |
| `line:passage_culverts.3` | They pass through a cellar whose stairs were bricked up from above. |
| `line:passage_culverts.4` | The drain narrows to a pipe they have to crawl through. {a} goes first. |
| `line:passage_culverts.5` | They squeeze past an old sluice wheel that has rusted solid. |
| `line:passage_culverts.6` | They walk a stretch of dry brick under the Copper Kettle. |
| `line:passage_streets.1` | They walk down the middle of a buried street, past a baker's sign. |
| `line:passage_streets.2` | They cross a square with a dry fountain in the middle. |
| `line:passage_streets.3` | A fallen roof beam blocks the street. They go through a house to get round it. |
| `line:passage_streets.4` | {a} leads them along a row of houses filled with silt. |
| `line:passage_streets.5` | They go along an arcade of shops with the shutters down. Silt fills them to the counters. |
| `line:passage_streets.6` | They cross a little bridge over a culvert that used to be the river. |
| `line:passage_sink.1` | The spill runs along a channel in the crust. Everybody steps over it carefully. |
| `line:passage_sink.2` | They pass an old college sluice gate, jammed half open. |
| `line:passage_sink.3` | {a} leads them across a floor of crystal that rings under their boots. |
| `line:passage_sink.4` | They go through a gallery of dead pipes, each one stained a different color. The air stings the eyes. |
| `line:passage_sink.5` | They walk past a wall of broken glassware that has melted into one block. |
| `line:scout_cache.1` | {a} works a loose brick free with a knife and finds {g} behind it. |
| `line:scout_cache.2` | {a} finds a cupboard behind a fallen door. There is {g} inside. |
| `line:scout_cache.3` | While the others rest, {a} searches a heap of rubble and finds {g}. |

_Source: expeditions/data/lines.ts:53._

### Rooms with something in them

| ID | Line |
|---|---|
| `line:room_culverts.1` | They come into a smuggler's cellar under the old fish market. |
| `line:room_culverts.2` | There is a dry room off the main drain, with shelves. |
| `line:room_culverts.3` | The next room is a collapsed coal store full of rubbish. |
| `line:room_streets.1` | They go into a merchant's house. The upper floor has collapsed, but the ground floor is whole. |
| `line:room_streets.2` | The next door opens on a chandlery with its stock still on the shelves. |
| `line:room_streets.3` | They climb into a chapel with no roof. Silt has filled it up to the altar rail. |
| `line:room_sink.1` | They find an old college storeroom with its shelves fused into one glassy block. |
| `line:room_sink.2` | A side chamber opens off the passage. The spill has dried into a cracked crust in here. |
| `line:room_sink.3` | This is a laboratory the college sealed up. The seals have failed. |
| `line:find_culverts.1` | {a} turns over a heap of rotten crates and finds {g}. |
| `line:find_culverts.2` | Under a loose flagstone {a} finds {g}. |
| `line:find_culverts.3` | {a} fishes {g} out of the water with a bent nail on a stick. |
| `line:find_culverts.4` | On a high shelf, wrapped in oilcloth and still dry, {a} finds {g}. |
| `line:find_streets.1` | {a} forces open a cupboard and finds {g}. |
| `line:find_streets.2` | {a} digs {g} out of the silt on the floor. |
| `line:find_streets.3` | {a} finds {g} wedged up a chimney. |
| `line:find_streets.4` | {a} opens an old sideboard and finds {g}. |
| `line:find_sink.1` | {a} puts gloves on and chips {g} out of the crust. |
| `line:find_sink.2` | Among the broken glassware {a} finds {g}, still whole. |
| `line:find_sink.3` | {a} fishes {g} out of a crusted pool with a hook. |
| `line:find_sink.4` | {a} finds {g} on the body of a college porter. |
| `line:find_picked.1` | Somebody has already been through this room and taken the good things. |
| `line:find_picked.2` | The shelves are bare. Fresh boot prints in the silt show another crew got here first. |
| `line:goalroom_culverts.1` | They reach the old pump house the map showed. Something lives in it. |
| `line:goalroom_culverts.2` | They reach the pump house at the end of the Culverts. Something is in there. |
| `line:goalroom_streets.1` | The counting house of Pellam stands at the bottom of the street. Something is moving inside. |
| `line:goalroom_streets.2` | They find the counting house. Something is waiting among the desks. |
| `line:goal_culverts.1` | In the pump house they find what they came for: {g}, in a lead box under the wheel pit. |
| `line:goal_culverts.2` | The pump house strongbox holds {g}. {a} packs it. |
| `line:goal_streets.1` | The counting house vault is still locked. {a} gets it open and finds {g} inside. |
| `line:goal_streets.2` | {a} finds {g} in the counting house's strongroom. |
| `line:goal_sink.1` | In the ashes where the Kiln Engine stood, {a} finds {g}, still warm. They wrap it in a wet blanket to carry it. |
| `line:goal_sink.2` | They search the wreck of the Kiln Engine and take {g}. |

_Source: expeditions/data/lines.ts:83._

### Monsters come into view

| ID | Line |
|---|---|
| `line:sight_rats.1` | The water starts moving against the current. A big pack of rats is coming this way. |
| `line:sight_rats.2` | {m} pours out of a broken pipe. Some of the rats are the size of cats. |
| `line:sight_rats.3` | Rats come squealing out of the dark. |
| `line:sight_moths.1` | Pale moths come down out of the dark toward the lamps. They are after the oil. |
| `line:sight_moths.2` | A cloud of moths as wide as a hand comes down the drain toward the lamps. |
| `line:sight_grubber.1` | A lamp goes out ahead of them, and grubbers with picks step into the light. They mean to fight. |
| `line:sight_grubber.2` | "This is ours," says a grubber. There are more behind them, armed with picks. |
| `line:sight_grubber.3` | Grubbers are digging here. They see the squad and pick up their tools to fight. |
| `line:sight_grubber.4` | Someone throws a stone, and then the grubbers attack out of a side tunnel. |
| `line:sight_eel.1` | An eel rises out of the water in a flooded cellar. |
| `line:sight_eel.2` | Something long and gray turns over in the water beside the path. It is an eel, longer than a cart. |
| `line:sight_spider.1` | There are thick webs across the doorway. The spider that made them is coming down the wall. |
| `line:sight_spider.2` | A spider the color of wet plaster unfolds from the ceiling. |
| `line:sight_spider.3` | Somebody brushes a thread, and a spider comes at them. |
| `line:sight_hog.1` | Something big snorts in the dark ahead. A pale hog, blind and the size of a pony, has smelled them. |
| `line:sight_hog.2` | Hooves sound on the stone, and a white hog comes down the street at a run. |
| `line:sight_crab.1` | A pile of rubble stands up on six legs. It is a sink crab. Another one follows it. |
| `line:sight_crab.2` | Claws click on the stone. The crabs down here are big and hard to cut. |
| `line:sight_seep.1` | The floor moves toward them. A seep, a spill of live reagents, is heading for their warmth. |
| `line:sight_seep.2` | A seep crawls out of a drain, fizzing where it touches the stone. It moves toward them. |
| `line:sight_engine.1` | An Assay engine walks out of the dark on iron feet, with its testing arms already moving. |
| `line:sight_engine.2` | An Assay engine with a brass plate on its chest comes straight for them. |
| `line:boss_sight.1` | At the bottom of the Sink the Kiln Engine walks toward them. It is the size of a chapel, with fire behind the grilles in its chest. |
| `line:boss_sight.2` | The Kiln Engine turns toward the lamps. The college built it to burn the spill. It burns anything it can reach. |
| `line:ambush.1` | {m} strikes first, before anyone sees it. |
| `line:ambush.2` | They walk straight into it. {m} has the first move. |
| `line:ambush.3` | {m} comes in from the side and is already among them. |
| `line:moths_oil.1` | The moths get into the oil flasks before anyone can stop them. |
| `line:moths_oil.2` | Moths land on the flasks and drink through the corks. The squad loses some oil. |

_Source: expeditions/data/lines.ts:142._

### The squad attacks

| ID | Line |
|---|---|
| `line:melee_hit.1` | {a} brings the {w} down on {m}. |
| `line:melee_hit.2` | {a} steps in and hits {m} hard with the {w}. |
| `line:melee_hit.3` | {a} catches {m} with the {w}. |
| `line:melee_hit.4` | {a} swings the {w} into {m}. |
| `line:melee_hit.5` | {a} gets the {w} into {m} and twists. |
| `line:melee_hit.6` | {a} chops at {m} and connects. |
| `line:melee_hit.7` | {a} puts their weight behind the {w} and hits {m}. |
| `line:melee_hit.8` | {a} finds an opening and hits {m}. |
| `line:melee_miss.1` | {a} swings at {m} and hits the wall. |
| `line:melee_miss.2` | {m} twists away from the {w}. |
| `line:melee_miss.3` | {a} lunges, slips on the wet stone and misses {m}. |
| `line:melee_miss.4` | {a}'s blow misses. |
| `line:melee_miss.5` | {a} swings at {m} and misses. |
| `line:second_hit.1` | {a} cuts again and hits {m}. |
| `line:second_hit.2` | {a} comes back the other way and catches {m}. |
| `line:second_hit.3` | {a}'s second strike hits {m}. |
| `line:second_hit.4` | {a} attacks again before {m} recovers. |
| `line:second_hit.5` | {a} follows through and cuts {m} a second time. |
| `line:second_miss.1` | {a}'s second cut goes wide. |
| `line:second_miss.2` | {a} tries a second strike and nearly drops the {w}. |
| `line:second_miss.3` | {a} goes for a second cut, and {m} blocks it. |
| `line:bash_hit.1` | {a} slams a shoulder into {m}. |
| `line:bash_hit.2` | {a} batters {m} with the flat of the {w}. |
| `line:bash_hit.3` | {a} shoves {m} back. |
| `line:bash_miss.1` | {a} charges {m} and misses. |
| `line:bash_miss.2` | {m} steps back, and {a} stumbles past it. |
| `line:stunned.1` | {m} is stunned. |
| `line:stunned.2` | {m} reels and loses its next move. |
| `line:stunned.3` | {m} goes down and is slow getting up. |
| `line:hamstring_hit.1` | {a} goes low and opens a long cut in {m}. |
| `line:hamstring_hit.2` | {a} slashes {m} and leaves it bleeding. |
| `line:hamstring_hit.3` | {a} cuts {m} deep enough to keep it bleeding. |
| `line:hamstring_miss.1` | {a} goes low for {m} and hits stone. |
| `line:hamstring_miss.2` | {a} goes in low, and {m} moves away. |
| `line:shot_hit.1` | {a} shoots, and the arrow hits {m}. |
| `line:shot_hit.2` | {a}'s shot goes over the front rank and into {m}. |
| `line:shot_hit.3` | {a} aims carefully and puts an arrow in {m}. |
| `line:shot_hit.4` | {a} shoots between two of the squad and hits {m}. |
| `line:shot_hit.5` | A bolt from {a} hits {m}. |
| `line:shot_miss.1` | {a}'s arrow skips off the wall. |
| `line:shot_miss.2` | {a} shoots, and {m} moves at the last moment. |
| `line:shot_miss.3` | {a} takes a poor shot and misses. |
| `line:shot_miss.4` | {a}'s arrow goes past {m} into the dark. |
| `line:pin_hit.1` | {a} puts an arrow into {m}. It will aim worse for a while. |
| `line:pin_hit.2` | {a} pins {m} where it stands. |
| `line:pin_miss.1` | {a} tries to pin {m} and misses. |
| `line:pin_miss.2` | {a}'s pinning shot falls short. |
| `line:spell_hit.1` | {a} casts, and the spell hits {m} square. |
| `line:spell_hit.2` | {a} opens a hand, and the focus fires at {m}. |
| `line:spell_hit.3` | {a} casts, and {m} takes the spell full on. |
| `line:spell_hit.4` | {a} releases the spell into {m}. |
| `line:spell_hit.5` | {a} casts quickly, and the spell hits {m}. |
| `line:spark_hit.1` | {a} casts a small working at {m}. It costs no dose. |
| `line:spark_hit.2` | {a} flicks a spark off the {w} at {m}. |
| `line:spark_hit.3` | {a} hits {m} with a small spark. |
| `line:spark_hit.4` | {a} has no doses to spare and throws a spark at {m}. |
| `line:spark_hit.5` | {a} casts a small working at {m}, and it lands. |
| `line:spark_miss.1` | {a}'s spark fades before it reaches {m}. |
| `line:spark_miss.2` | {a} flicks a spark at {m} and misses. |
| `line:spell_miss.1` | {a}'s spell hits the stones beside {m}. |
| `line:spell_miss.2` | {a} casts, and the spell breaks up in the wet air. |
| `line:spell_miss.3` | {a} gets the figure wrong, and the spell fails. |
| `line:burst.1` | {a} spends two doses, and the {el} working hits the whole front rank. |
| `line:burst.2` | {a} spends two doses at once. The {el} burst fills the room. |
| `line:burst.3` | {a} shouts for everyone to get down and casts the {el} working wide. |
| `line:blood_cast.1` | There are no doses left, so {a} cuts their own palm and casts from the blood. |
| `line:blood_cast.2` | {a} has run out of reagents. They cast with their own blood, and it hurts them. |
| `line:blood_cast.3` | {a} casts without a dose. The spell takes its cost out of them. |
| `line:blood_cast.4` | {a} opens the cut on their palm again and casts from that. |
| `line:blood_cast.5` | {a} pays for the next spell in blood. They are getting weak. |
| `line:censer_hit.1` | {a} swings the censer, and its light burns {m}. |
| `line:censer_hit.2` | {a} lights a dose in the censer, and the light burns {m}. |
| `line:censer_hit.3` | The censer flares in {a}'s hand, and {m} pulls back, smoking. |
| `line:censer_miss.1` | {a} swings the censer, and the light misses {m}. |
| `line:censer_miss.2` | The censer's light only grazes {m}. |
| `line:knife_hit.1` | {a} slips in close and finds a gap in {m}. |
| `line:knife_hit.2` | {a} stabs {m} with the {w} where it is softest. |
| `line:knife_hit.3` | {a} ducks under and stabs upward into {m}. |
| `line:knife_hit.4` | {a} gets behind {m} and stabs it with the {w}. |
| `line:knife_miss.1` | {a} darts in at {m} and misses. |
| `line:knife_miss.2` | {a}'s knife scrapes off {m}. |
| `line:throw_hit.1` | {a} throws a knife over the front rank. It sticks in {m}. |
| `line:throw_hit.2` | {a} throws a blade into {m} from the back. |
| `line:throw_miss.1` | {a}'s thrown knife misses and lands in the dark. |
| `line:throw_miss.2` | {a} throws a knife and misses. They have one knife fewer. |
| `line:crit.1` | {a} finds a weak spot on {m} and hits hard. |
| `line:crit.2` | {a} lands a full-strength blow on {m}. |
| `line:crit.3` | {a} hits {m} very hard. |
| `line:crit.4` | {a} lands a clean, heavy blow on {m}. |
| `line:crit.5` | {a} times the blow well, and {m} takes the full force. |
| `line:cant_reach.1` | {a} is too far back to reach anything. |
| `line:cant_reach.2` | {a} waits behind the others for a gap. |
| `line:cant_reach.3` | {a} is in the back rank and loses the turn. |
| `line:cant_reach.4` | {a} tries to push forward past the others and gets stuck. |

_Source: expeditions/data/lines.ts:197._

### The squad holds together

| ID | Line |
|---|---|
| `line:cover.1` | {a} steps in front of {t}. "Get behind me." |
| `line:cover.2` | {a} stands between {t} and the fight. |
| `line:cover.3` | {a} pulls {t} back and takes their place. |
| `line:covered.1` | {m} goes for {t}, and {a} blocks it. |
| `line:covered.2` | {a} takes the blow meant for {t}. |
| `line:covered.3` | {m} swings at {t} and hits {a} instead. |
| `line:dress.1` | {a} kneels by {t} and packs the wound during the fight. |
| `line:dress.2` | {a} gets a quick, tight dressing on {t}. |
| `line:dress.3` | {a} stitches {t} up quickly. |
| `line:dress.4` | "Hold still," {a} tells {t}, and cleans the cut. |
| `line:dress.5` | {a} drags {t} back a yard and stops the worst of the bleeding. |
| `line:dress.6` | {a} presses a pad on {t} until the bleeding stops. |
| `line:dress_self.1` | {a} binds their own arm. |
| `line:dress_self.2` | {a} packs their own wound and keeps fighting. |
| `line:steady.1` | {a} sits {t} down and makes them drink. |
| `line:steady.2` | "Up," {a} tells {t}. "You can rest when we're home." |
| `line:steady.3` | {a} gives {t} a twist of salt and sugar from Saint Oda's to chew. |
| `line:steady.4` | {a} carries {t}'s pack for a while so they can walk light. |
| `line:steady_self.1` | {a} eats a twist of salt and sugar from their own bag. |
| `line:steady_self.2` | {a} stops to retie their boots and catch their breath. |
| `line:bandage.1` | {a} binds their own cuts with a fresh bandage. |
| `line:bandage.2` | They stop to bandage {a}. |
| `line:bandage.3` | {a} wraps a bandage round the worst wound and pulls it tight. |
| `line:bandage.4` | Someone puts a bandage on {a}. |
| `line:bandage_chaplain.1` | {t} cleans and bandages {a} properly. |
| `line:bandage_chaplain.2` | {t} bandages {a}. A chaplain gets twice the use out of a bandage. |
| `line:bandage_chaplain.3` | {t} sits {a} down on a step and bandages them properly. |
| `line:draught.1` | {a} goes down. Somebody gets a draught into them, and they come back up coughing. |
| `line:draught.2` | {a} drops, then drinks a draught and sits up again. |
| `line:draught.3` | A draught brings {a} back up off the stones. |

_Source: expeditions/data/lines.ts:329._

### Enemies attack

| ID | Line |
|---|---|
| `line:rats_hit.1` | {m} swarms up {t}'s legs, biting. |
| `line:rats_hit.2` | The rats get under {t}'s guard and bite. |
| `line:rats_hit.3` | {m} bites {t}'s hands. |
| `line:rats_hit.4` | Rats bite {t} in several places at once. |
| `line:rats_miss.1` | {t} kicks the rats away. |
| `line:rats_miss.2` | The rats run at {t} and miss. |
| `line:rats_miss.3` | {t} stamps, and the rats scatter. |
| `line:rats_crit.1` | The rats get {t} by the throat. It takes two people to pull them off. |
| `line:moths_hit.1` | {m} beats against {t}'s face. |
| `line:moths_hit.2` | Moths get into {t}'s mouth and eyes. |
| `line:moths_hit.3` | {m} smothers {t}'s lamp hand. |
| `line:moths_miss.1` | {t} swats through the moths. |
| `line:moths_miss.2` | The moths flutter round {t} and away. |
| `line:moths_crit.1` | The moths cover {t}. When they lift, {t} is bleeding from dozens of small cuts. |
| `line:grubber_hit.1` | {m} swings a pick into {t}. |
| `line:grubber_hit.2` | {m} hits {t} with a length of chain. |
| `line:grubber_hit.3` | {m} stabs {t} with a short knife. |
| `line:grubber_hit.4` | {m} hits {t} across the head with a shovel. |
| `line:grubber_miss.1` | {m} swings the pick and buries it in the wall. |
| `line:grubber_miss.2` | {t} steps inside the grubber's swing. |
| `line:grubber_miss.3` | {m} lunges at {t}, skids on the wet brick and misses. |
| `line:grubber_crit.1` | {m} drives the pick deep into {t}. |
| `line:eel_hit.1` | {m} comes up out of the water and bites {t}. |
| `line:eel_hit.2` | {m} lashes {t} with its whole body. |
| `line:eel_hit.3` | {m} drags {t} toward the water. |
| `line:eel_miss.1` | {m} snaps at {t} and misses. |
| `line:eel_miss.2` | {t} jumps back as the eel strikes. |
| `line:eel_crit.1` | {m} gets {t} by the leg and pulls them under. {t} comes back up with the leg badly hurt. |
| `line:spider_hit.1` | {m} bites {t}. The bite goes numb at once. |
| `line:spider_hit.2` | {m} drops onto {t} from above. |
| `line:spider_hit.3` | {m}'s fangs go through {t}'s sleeve. |
| `line:spider_miss.1` | {m} strikes at {t} and hits the floor. |
| `line:spider_miss.2` | {t} gets an arm up just in time. |
| `line:spider_crit.1` | {m} sinks both fangs into {t} and holds on. |
| `line:hog_hit.1` | {m} slams into {t}. |
| `line:hog_hit.2` | {m} gores {t} with a tusk. |
| `line:hog_hit.3` | {m} tramples {t}. |
| `line:hog_miss.1` | {m} charges past {t} into the wall. |
| `line:hog_miss.2` | {t} throws themselves sideways, and {m} charges past. |
| `line:hog_crit.1` | {m} hits {t} full on and throws them across the room. |
| `line:crab_hit.1` | {m} closes a claw on {t}. |
| `line:crab_hit.2` | {m} pinches {t} hard enough to bend their armor. |
| `line:crab_hit.3` | {m} batters {t} with a claw. |
| `line:crab_miss.1` | {m} snaps at {t} and misses. |
| `line:crab_miss.2` | {m} scuttles sideways, and its claw misses. |
| `line:crab_crit.1` | {m} gets {t} in both claws and squeezes. |
| `line:seep_hit.1` | {m} washes over {t}'s boots and burns through the leather. |
| `line:seep_hit.2` | {m} splashes {t}, and it burns. |
| `line:seep_hit.3` | {m} climbs {t}'s leg and burns it. |
| `line:seep_miss.1` | {m} surges at {t}, who gets out of the way. |
| `line:seep_miss.2` | {m} spits at {t} and misses. |
| `line:seep_crit.1` | {m} drops onto {t} from a ledge and burns them until somebody pulls them free. |
| `line:engine_hit.1` | {m} brings a testing arm down on {t}. |
| `line:engine_hit.2` | {m} grips {t} in its calipers and squeezes. |
| `line:engine_hit.3` | {m} stamps on {t}. |
| `line:engine_miss.1` | {m} reaches for {t} and misses. |
| `line:engine_miss.2` | {m} swings, and its arm jams halfway. |
| `line:engine_crit.1` | {m} picks {t} up and throws them at the wall. |
| `line:kiln_hit.1` | {m} swings a burning arm into {t}. |
| `line:kiln_hit.2` | {m} opens its door and breathes fire on {t}. |
| `line:kiln_hit.3` | {m} treads on {t}. |
| `line:kiln_miss.1` | {m} swings at {t} and melts a hole in the wall instead. |
| `line:kiln_miss.2` | {t} rolls clear of a burning arm. |
| `line:kiln_crit.1` | {m} hits {t} with its whole weight and burns them badly. |
| `line:kiln_blast.1` | {m} opens every door in its body at once. Fire rolls across the whole squad. |
| `line:kiln_blast.2` | {m} vents its firebox. The heat hits the whole squad. |
| `line:foe_wait.1` | {m} waits behind the others for a gap. |
| `line:foe_wait.2` | {m} pushes at the ones in front and stays stuck behind them. |
| `line:stolen.1` | {m} grabs {g} out of a pack and runs off with it. |
| `line:stolen.2` | In the scuffle {m} gets away with {g}. |
| `line:poisoned.1` | The spider's venom is still working in {a}. |
| `line:poisoned.2` | {a} is sweating. The venom has numbed their hands. |
| `line:poisoned.3` | {a} sways. The bite has gone purple and hot. |
| `line:poisoned.4` | {a} is sick from the venom. |
| `line:poisoned.5` | {a}'s arm has swollen up from the venom. |
| `line:bleeds.1` | {m} is bleeding badly. |
| `line:bleeds.2` | {m} is losing blood. |

_Source: expeditions/data/lines.ts:376._

### Kills

| ID | Line |
|---|---|
| `line:kill_rats.1` | {a} kills enough of {m} that the rest scatter. |
| `line:kill_rats.2` | {m} breaks up and flees down the pipes. |
| `line:kill_rats.3` | Most of {m} are dead. The rest run off. |
| `line:kill_rats.4` | {a} stamps on the slowest of {m}, and the rest run. |
| `line:kill_moths.1` | {a} swats the last of {m} out of the air. |
| `line:kill_moths.2` | {m} falls apart in a shower of pale powder. |
| `line:kill_grubber.1` | {m} drops the pick and falls. |
| `line:kill_grubber.2` | {a} kills {m}. |
| `line:kill_grubber.3` | {m} goes down and stays down. |
| `line:kill_eel.1` | {m} rolls belly up in the water and sinks. |
| `line:kill_eel.2` | {a} kills {m}. |
| `line:kill_spider.1` | {m} curls its legs in and dies. |
| `line:kill_spider.2` | {a} splits {m} open. |
| `line:kill_hog.1` | {m} goes down with a crash. |
| `line:kill_hog.2` | {a} kills {m} at last. |
| `line:kill_crab.1` | {a} cracks {m} open. |
| `line:kill_crab.2` | {m}'s legs fold up under it. |
| `line:kill_seep.1` | {m} stops moving and hardens. |
| `line:kill_seep.2` | {a} breaks {m} apart. |
| `line:kill_engine.1` | {m} stops in the middle of a movement and falls over. |
| `line:kill_engine.2` | {a} smashes something inside {m}, and it winds down. |
| `line:kill_kiln.1` | {a} breaks the Kiln Engine's firebox, and the fire inside it goes out. |
| `line:kill_kiln.2` | The Kiln Engine stops and falls forward. |
| `line:kill_bleed.1` | {m} bleeds out where it stands. |
| `line:kill_bleed.2` | {m} goes down at last from the bleeding. |
| `line:fight_won.1` | The fight is over. They catch their breath and check each other for wounds. |
| `line:fight_won.2` | The last of them goes down. The fight is won. |
| `line:fight_won.3` | The fight is over. They rest for a minute. |
| `line:fight_won.4` | They wipe their blades and count the bandages. |
| `line:fight_won.5` | They win. They take a moment to recover. |
| `line:fight_won.6` | The fight is over. Everybody checks their wounds. |
| `line:fight_won.7` | They win that one. |
| `line:boss_won.1` | The Kiln Engine is down. The Sink starts to cool. |
| `line:boss_won.2` | The Kiln Engine is destroyed. The squad sits down on the crust to rest. |
| `line:foes_withdraw.1` | {m} has had enough and backs off into the dark. |
| `line:foes_withdraw.2` | {m} gives up and retreats. |

_Source: expeditions/data/lines.ts:422._

### Going down

| ID | Line |
|---|---|
| `line:down.1` | {a} goes down and stays down. |
| `line:down.2` | {a} falls. The others close up in front of them. |
| `line:down.3` | {a} hits the stones and lies there. |
| `line:down.4` | {a} collapses, and somebody drags them back by the collar. |
| `line:death.1` | {a} is dead. {m} killed them. |
| `line:death.2` | {a} dies, killed by {m}. Their name goes on the guild's list of the dead. |
| `line:death.3` | They lose {a} to {m}. |
| `line:death.4` | {a} dies down here, under the Lower Town. {m} killed them. |
| `line:gets_up.1` | {a} comes round and gets up slowly. |
| `line:gets_up.2` | Somebody slaps {a} awake. They are alive, but badly hurt. |
| `line:gets_up.3` | {a} gets up on the second try. |
| `line:gets_up_scar.1` | {a} gets up again with a lasting injury. Jory will write "{s}" next to their name in the roster. |
| `line:gets_up_scar.2` | {a} lives, but Saint Oda's will mark them down as "{s}", for good. |
| `line:gets_up_scar.3` | {a} is alive, with a lasting injury. The chaplains at home will call it "{s}". |
| `line:wipe_death.1` | {a} is left behind in Old Pellam. |
| `line:wipe_death.2` | They leave {a} behind. |
| `line:wipe_death.3` | {a} dies where they fell. |

_Source: expeditions/data/lines.ts:457._

### Fatigue and exposure

| ID | Line |
|---|---|
| `line:dark_room.1` | In the dark, {a} keeps hearing things behind them and tires faster. |
| `line:dark_room.2` | {a} stumbles in the dark and has to be steadied. |
| `line:dark_room.3` | Without the lamps they walk with a hand on the shoulder in front. {a} is tiring. |
| `line:oil_out.1` | The last of the lamp oil burns out. They go on in the dark. |
| `line:oil_out.2` | The lamps go out one by one. They are out of oil. |
| `line:no_oil.1` | There is no lamp oil in the pack. They go on in the dark, feeling their way. |
| `line:no_oil.2` | The squad has no oil. They go on in complete darkness. Every fight will be harder. |

_Source: expeditions/data/lines.ts:482._

### Food and camps

| ID | Line |
|---|---|
| `line:meal.1` | They stop and eat cold bread and hard cheese. |
| `line:meal.2` | They eat sitting on a step. |
| `line:meal.3` | They eat standing up. {a} hands out the food. |
| `line:meal.4` | They share out bread and the end of a sausage. |
| `line:hungry.1` | It is time to eat, but the food is gone. {a} is hungry. |
| `line:hungry.2` | The food is gone. They go on hungry, and they tire faster. |
| `line:hungry.3` | There is no food left. {a} and the others go on hungry. |
| `line:camp_culverts.1` | They make camp in a dry cellar under a grate. |
| `line:camp_culverts.2` | They camp in an old pump room and wedge the door shut. |
| `line:camp_streets.1` | They make camp upstairs in a buried house, above the silt. |
| `line:camp_streets.2` | They camp in an old pawnbroker's shop, behind the counter. |
| `line:camp_sink.1` | They make camp on a ledge above the spill, where the air is cleaner. |
| `line:camp_sink.2` | They camp in an old college storeroom. |
| `line:camp_hurt.1` | They are too hurt to go on, so they make camp where they are. |
| `line:camp_hurt.2` | Too many of them are hurt. They stop and make camp in the open. |
| `line:camp_fed.1` | They eat hot food for the first time in days. {a} sees to everyone's cuts before they sleep. |
| `line:camp_fed.2` | They get a small fire going under a pot. They see to their wounds and sleep. |
| `line:camp_fed.3` | They eat and sleep in turns. {a} takes the first watch. |
| `line:camp_fed_chaplain.1` | The chaplain makes everyone eat and cleans every cut before sleeping. |
| `line:camp_fed_chaplain.2` | There is hot food, and the chaplain stitches everyone up. By morning they are in better shape. |
| `line:camp_hungry.1` | There is nothing to eat at this camp. They rest hungry. |
| `line:camp_hungry.2` | There is no supper at this camp. They sleep badly. {a} wakes up weak. |
| `line:camp_visit.1` | Something finds the camp in the night. |
| `line:camp_visit.2` | The watch shouts that something is coming. |

_Source: expeditions/data/lines.ts:497._

### Wanderers

| ID | Line |
|---|---|
| `line:wander_avoided.1` | They hear {m} coming and hide in a doorway until they have gone by. |
| `line:wander_avoided.2` | They put their backs to the wall and keep still, and the {m} go by. |
| `line:wander_avoided.3` | Somebody signals, and they wait in the dark while {m} go past. |
| `line:wander_avoided.4` | They take a side passage and avoid the {m}. |
| `line:wander_failed.1` | They try to hide, and the {m} find them anyway. |
| `line:wander_failed.2` | Somebody's buckle clinks, and the {m} turn toward them. |
| `line:wander_failed.3` | They try to slip past the {m} and get caught in the open. |
| `line:wander_fight.1` | They hear {m} ahead and go to meet them. |
| `line:wander_fight.2` | Something is coming down the passage. The orders are to fight, so they do. |
| `line:wander_fight.3` | {m} come out of a side tunnel, and the squad attacks. |

_Source: expeditions/data/lines.ts:531._

### Traps

| ID | Line |
|---|---|
| `line:trap_unseen.1` | They walk into a trap. |
| `line:trap_unseen.2` | They spot the trap too late. |
| `line:trap_unseen.3` | The trap goes off before anyone can shout. |
| `line:trap_disarm_fail.1` | {a} gets the tools on it, then slips. |
| `line:trap_disarm_fail.2` | {a} is halfway through disarming it when it goes off. |
| `line:trap_tripwire_disarm.1` | {a} spots a tripwire at shin height and cuts it carefully. A crossbow on the far wall fires harmlessly. |
| `line:trap_tripwire_disarm.2` | {a} finds a wire at ankle height and wedges the trigger before stepping over it. |
| `line:trap_tripwire_around.1` | {a} spots a tripwire. They have no tools to make it safe, so they go round by another drain. |
| `line:trap_tripwire_around.2` | {a} sees the wire, but they have nothing to wedge it with. They go the long way. |
| `line:trap_tripwire_hit.1` | A grubber crossbow fires from the wall, and the bolt hits {a}. |
| `line:trap_tripwire_hit.2` | {a} catches a wire, and a crossbow bolt hits them. |
| `line:trap_grate_disarm.1` | {a} sees that the grate overhead has been loosened and props it with a wedge. |
| `line:trap_grate_disarm.2` | {a} spots the loosened grate and pins it in place. |
| `line:trap_grate_around.1` | The grate overhead hangs by one rusted bracket. They have no tools, so they go round it. |
| `line:trap_grate_hit.1` | An iron grate drops out of the roof onto {a}. |
| `line:trap_grate_hit.2` | The grate comes down and hits {a} across the shoulders. |
| `line:trap_floor_disarm.1` | {a} tests the floor ahead with a pole and finds it rotten. They lay planks across. |
| `line:trap_floor_disarm.2` | {a} spots the bowed boards, and they cross on a rope one at a time. |
| `line:trap_floor_around.1` | {a} sees the floor is rotten. They have nothing to bridge it, so they go round through two other houses. |
| `line:trap_floor_hit.1` | The floor gives way, and {a} drops into the cellar below. |
| `line:trap_floor_hit.2` | {a} falls through the floor and lands hard. |
| `line:trap_gas_disarm.1` | {a} smells bad air ahead and ties a cloth over the vent before they pass. |
| `line:trap_gas_disarm.2` | {a} sees the candle flame go blue and seals the crack with clay. |
| `line:trap_gas_around.1` | The air ahead has gone bad. They have nothing to seal it with, so they go the long way round. |
| `line:trap_gas_hit.1` | A pocket of bad air bursts out of the crust. {a} breathes it in. |
| `line:trap_gas_hit.2` | {a} breathes in bad air and coughs until they are sick. |

_Source: expeditions/data/lines.ts:549._

### Curiosities

| ID | Line |
|---|---|
| `line:shrine_chaplain.1` | They find a shrine to Saint Oda in the wall. {a} says the prayers over it, and everyone sits down to rest. |
| `line:shrine_chaplain.2` | {a} cleans the silt off a cellar shrine and says the prayers. They all rest while it lasts. |
| `line:shrine_pass.1` | There is a little shrine in the wall. They sit in front of it and rest their legs. |
| `line:shrine_pass.2` | There is a cellar shrine to Saint Oda here. {a} calls a short rest. |
| `line:strongbox_open.1` | There is an Assay Office strongbox here, sealed in brass. {a} levers it open with the tools. |
| `line:strongbox_open.2` | {a} works the tools into an old Assay strongbox and opens it. |
| `line:strongbox_smash.1` | They find an Assay strongbox. They have no tools, so {a} smashes it open with a rock. Most of what's inside survives. |
| `line:strongbox_ruin.1` | They find an Assay strongbox. They have no tools, so {a} smashes it open and breaks everything inside. |
| `line:cache.1` | {a} spots a grubber's cache behind a loose panel. It holds coin and a bag of dried peas. |
| `line:cache.2` | There is a grubber stash under a flagstone. {a} takes the coin and the food. |
| `line:cache_missed.1` | There are grubber marks on the wall here. They point to a hidden cache, but the squad fails to find it. |
| `line:cart_tools.1` | A cart lies on its side in the flood. {a} uses a crowbar to get the strongbox off it. |
| `line:cart_tools.2` | {a} levers open a drowned cart's chest and finds the silver still in it. |
| `line:cart_bitten.1` | {a} reaches into a drowned cart, and something in there bites them. |
| `line:cart_bitten.2` | There is something in the drowned cart. It bites {a} on the wrist. |
| `line:cart_reach.1` | {a} reaches into a drowned cart up to the shoulder and pulls out a piece of silver. |
| `line:still_arcanist.1` | An old college still is dripping in a corner. {a} knows what it is and draws off two good doses. |
| `line:still_arcanist.2` | {a} reads the labels on a college still and draws off two doses. |
| `line:still_good.1` | There is a college still in the corner, dripping. {a} tastes it. It is rough brandy and safe to drink. |
| `line:still_bad.1` | {a} tastes what is dripping out of an old college still. It is poison and burns their throat. |

_Source: expeditions/data/lines.ts:565._

### Turning back and going home

| ID | Line |
|---|---|
| `line:retreat_cautious.1` | Their orders are to turn back when things go wrong. They turn back. |
| `line:retreat_cautious.2` | {a} calls it. They are going home. |
| `line:retreat_steady.1` | Too many of them are hurt now. They turn round. |
| `line:retreat_steady.2` | {a} looks at the state of the squad and says it is time to go home. |
| `line:retreat_stubborn.1` | Too many of them are down, even for these orders. They turn back. |
| `line:retreat_stubborn.2` | Half the squad is down. They turn round. |
| `line:turn_back.1` | They climb back up, watching behind them. |
| `line:turn_back.2` | They retrace their steps. |
| `line:climb_back.1` | They climb back up toward the Lower Town with full packs. |
| `line:climb_back.2` | They climb back up with what they found. |
| `line:home_short.1` | They come up out of the Culverts onto Tallow Street. |
| `line:home_short.2` | The squad climbs out of the culvert and goes into the Copper Kettle. |
| `line:home_medium.1` | Two weeks after they went down, the squad climbs out into daylight. |
| `line:home_medium.2` | They come back up out of Pellam. The porters at the top count them in. |
| `line:home_long.1` | Three weeks after they went down, the squad walks into the hall on Tallow Street. Jory writes their return in the ledger. |
| `line:home_long.2` | They come out of Old Pellam into the light after three weeks below. |
| `line:home_retreat.1` | They are home alive. |
| `line:home_retreat.2` | They come up early and empty-handed. |
| `line:lost_crawl.1` | {a} wakes up in the dark. The squad has been beaten, and the survivors crawl out of Old Pellam with nothing. |
| `line:lost_crawl.2` | When {a} comes round, the fight is over. They get the survivors back up the rungs. |
| `line:lost_all.1` | The whole squad is lost in Old Pellam. The porters at the grate take the news to Tallow Street. |
| `line:lost_home.1` | They get within sight of the grate, and then they are caught. Fewer of them come up than went down. They bring back less. |
| `line:spent_fumble.1` | {a} swings the {w} too late and misses. |
| `line:spent_fumble.2` | {a} is too tired to lift the {w} properly and loses the turn. |
| `line:spent_fumble.3` | {a}'s legs give, and they spend the turn getting back on their feet. |
| `line:spent_fumble.4` | {a} stops to catch their breath in the middle of the fight and loses the turn. |
| `line:too_tired.1` | {a} is exhausted. They lean on the wall and let the others fight. |
| `line:too_tired.2` | {a} can barely stand. Somebody keeps them behind the line. |
| `line:too_tired.3` | {a} sits down where they are, too tired to fight. |
| `line:spent.1` | {a} is worn out. They will fight worse until they rest. |
| `line:spent.2` | {a} is spent and saving their breath for walking. |
| `line:spent.3` | {a} is moving slower than the others and has to be waited for. |
| `line:spent.4` | {a}'s boots are full of water and their shoulders are raw from the pack. They are spent. |
| `line:collapse.1` | {a} goes down on one knee and stays there. The others carry them, so the squad slows down. |
| `line:collapse.2` | {a}'s legs give out. Two of the others take an arm each, and the squad goes on at half the pace. |
| `line:collapse.3` | {a} has walked as far as they can. The others have to carry them from here. |
| `line:second_wind_back.1` | {a} gets their breath back and picks the {w} up again. |
| `line:second_wind_back.2` | {a} has found a second wind. |
| `line:second_wind_back.3` | {a} is walking properly again. |
| `line:masks_all.1` | Before they go down into the Sink, everyone soaks a mask and ties it on. |
| `line:masks_all.2` | They put the wet masks on. The charcoal makes the Sink air easier to breathe. |
| `line:masks_some.1` | There are too few wet masks to go round. The ones without them breathe through their sleeves. |
| `line:masks_some.2` | They share out the wet masks. Some of the squad go without and will take more Exposure. |
| `line:masks_none.1` | The squad has no wet masks. They breathe the Sink air unprotected. |
| `line:masks_none.2` | There are no masks, so they tie scarves over their faces. The scarves help very little. |
| `line:kiln_yard.1` | The smaller engines that fed the Kiln Engine are still in its yard. They attack whatever walks in. |
| `line:kiln_yard.2` | Where the Kiln Engine stood there is a scorched floor and two of the college's smaller engines, still working. |
| `line:fever_start.1` | The Sink gets into {a} all at once. It's the Sink fever: they fight worse and tire faster until it breaks. |
| `line:fever_start.2` | {a} starts sweating violet. They have the Sink fever and will fight worse until it breaks. |
| `line:fever_start.3` | {a} goes gray and shivery in the middle of the Sink. The fever has started, and they'll fight worse until it breaks. |
| `line:fever_room.1` | {a} is burning up and keeps having to stop. |
| `line:fever_room.2` | The fever has {a} talking nonsense. |
| `line:fever_room.3` | {a} shivers through another room. |
| `line:fever_breaks.1` | {a}'s fever breaks all at once, and it has changed them. |
| `line:fever_breaks.2` | {a} stops shaking and sits up. The fever is over, and it has changed them. |
| `line:fever_breaks.3` | The fever leaves {a}, and it leaves a change behind. |
| `line:change_take.1` | {a} is too tired to fight off what the Sink is doing to them, and it changes them. |
| `line:change_take.2` | {a} is worn out, and the Sink changes them at once. |
| `line:change_take.3` | {a} is too spent to fight the change, so it comes on without a fever. |
| `line:storm_fingers.1` | A crack of storm jumps from {a}'s hands to {m} before anyone has moved. |
| `line:storm_fingers.2` | {a} flexes their fingers, and a bolt of storm hits {m} to open the fight. |
| `line:change_violet_skin.1` | Their skin has gone violet. Seeps and the Kiln Engine do less damage to them. |
| `line:change_copper_tongue.1` | Everything tastes of copper now. They can tell what a college still holds, so stills are safe for them. |
| `line:change_rat_smell.1` | They smell wrong to rats now. Rats find them harder to hit. |
| `line:change_slow_stomach.1` | Their stomach has slowed down. Missed meals tire them half as much. |
| `line:change_pale_eyes.1` | Their eyes have gone pale. They see well in the dark now. |
| `line:change_thick_hide.1` | Their skin has thickened and gone stiff. It works as extra armor. |
| `line:change_quick_blood.1` | Their blood runs fast now. Venom and bleeding wear off quickly, and bandages heal them more. |
| `line:change_deep_lungs.1` | They breathe slow and deep now. The Sink air affects them half as much, and they tire more slowly. |
| `line:change_reagent_blood.1` | Their blood has gone half reagent. Their blows burn, and their first spell in a fight costs no dose. |
| `line:change_iron_bones.1` | Their bones have gone heavy and hard. They can take more damage and are more likely to survive going down. |
| `line:change_storm_fingers.1` | Their fingertips crackle with storm. When a fight starts, a bolt will jump from their hands. |
| `line:change_sink_sense.1` | They can sense when something nearby is about to move. They spot traps and avoid wanderers much better. |

_Source: expeditions/data/lines.ts:592._
