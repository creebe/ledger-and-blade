// Expedition log lines for the sites beyond Old Pellam: Varrow's own streets,
// and the overland sites (Kell Mines, the Saltfens, Drover's Road, Harrowmere
// and Port Anselm). Also the lines for the new monsters, the monster voices
// (people and beasts) and the Professions' own moves (Envoy, Infiltrator).
//
// The dive looks a key up as `key:<siteId>`, then `key:<group>` (under, town,
// overland), then plain `key`, so a `:town` or `:overland` entry here replaces
// an Old Pellam line that only makes sense underground.
//
// Placeholders: {a} a member, {b} another member, {t} the member being
// attacked, {m} a monster label (it already has "the"), {g} goods, {n} a count,
// {w} a weapon, {p} the site's name (it may start with "The", so it never
// follows "the"). Writing rules: docs/STORY.md §7. Members are referred to by
// name or "they".

export const SITE_LINES: Record<string, string[]> = {
  // ---- the road ----
  road_out: [
    "The squad sets out for {p} with full packs. {a} leads.",
    "They leave Varrow at first light by the carters' gate and take the road to {p}.",
    "{a} walks at the front for the first mile. It is a long way to {p}.",
    "They go out past the green and take the road to {p}. {a} sets the pace.",
  ],
  road_on: [
    "It is another week on the road. {a} has wet feet and is starting to tire.",
    "They sleep in a barn one night and under a hedge the next. {p} is still some way off.",
    "The road goes on. {a} keeps the squad moving at a steady pace.",
    "A carter going the other way tells them {p} is a day or two ahead.",
  ],
  road_back: [
    "They walk back toward Varrow and share out the loads again.",
    "It is another week on the road home. {a} checks the packs to make sure the haul is still in them.",
    "The road home is slow going with full packs.",
    "{a} keeps the squad moving on the way back.",
  ],
  road_home: [
    "They come in through the gate at dusk and carry the haul up Tallow Street. Jory meets them at the hall door with the ledger open.",
    "The squad walks back into Varrow with the job done. {a} goes straight to the Copper Kettle.",
    "They are home. {a} sits down in the hall doorway and takes their boots off.",
  ],
  road_home_lost: [
    "What is left of the squad limps back in through the gate. People on Tallow Street stop to count them.",
    "They come home late and short of people. Jory meets them at the door and leaves the ledger for later.",
    "{a} brings the survivors back into Varrow. They have only their bandages to show for the trip.",
  ],

  // ---- setting out, in the city and overland ----
  'setout_short:town': [
    "The squad leaves the hall on Tallow Street with {a} in front and turns down the hill into the Lower Town.",
    "{a} leads them out by the back door, where fewer people watch. {b} shuts it behind them.",
    "They leave the hall straight after supper. {b} brings up the rear.",
  ],
  'setout_short:overland': [
    "They reach {p} and stop at the edge to look it over. {a} goes first.",
    "{a} drops the pack at the start of the work. {b} counts the water skins.",
    "They are at {p} at last. {b} wants to rest first, but the others want to start.",
  ],
  'setout_medium:town': [
    "The squad goes out into Varrow for two weeks of work, with {a} in front and {b} carrying most of the food.",
    "{a} leads them down Tallow Street and into the Lower Town.",
    "They take two weeks' food and a list of addresses from Jory. {b} reads it twice and keeps it safe.",
  ],
  'setout_medium:overland': [
    "They reach {p} with two weeks of work ahead and food for about that long. {a} leads off.",
    "{a} looks over {p} from the last rise and picks a way in. {b} follows.",
    "They repack the loads and set off into {p}. {b} checks the knots twice.",
  ],
  'setout_long:town': [
    "This is three weeks of work in the city. The squad leaves the hall with {a} in front.",
    "{a} leads them out with as much as they can carry. People on the street watch them go.",
    "They go out into Varrow for the long job. Jory writes all their names into the ledger.",
  ],
  'setout_long:overland': [
    "They come to {p} with three weeks of work ahead of them. It may take longer.",
    "{a} takes the first step into {p}. A farmer warned them last night that people get hurt here.",
    "They go into {p} with as much as they can carry and a map that {b} bought in Varrow.",
  ],
  'rival_ahead:town': [
    "Another crew has been asking questions in these streets this week. The people who might have talked have already been paid to stay quiet.",
    'Another crew worked these streets this week. They paid people to keep quiet, so there is less to learn here.',
  ],
  'rival_ahead_hobbs:town': ["Hobb's people came through a few days ago. Half the street owes them money now, and the rest are afraid of them."],
  'rival_ahead:overland': [
    "Somebody has been through here this week. There are fresh hoof prints and a cold fire, and the easy finds are gone.",
    'Another crew came this way a few days ago. They took the easy finds and left the gates open.',
  ],
  'rival_ahead_hobbs:overland': ["Hobb's people came through a few days ago. They took the easy finds and left the gates open."],
  'lamps_lit:kell': [
    "They light the lamps at the mouth of the adit.",
    "The lamps go up. The light reaches about four yards down the gallery.",
    "They light the lamps. The flames lean toward the deep galleries, where the air is moving.",
  ],
  'lamps_lit:overland': [
    "They light the lamps. Anything outside the light is now harder to see.",
    "The lamps go up. Anyone watching can now see where they are.",
  ],
  'lamps_lit:town': [
    "They light the lamps. People close their shutters as the squad passes.",
    "The lamps go up. A dog starts barking two streets over.",
  ],
  'scout_cache:overland': [
    "{a} stops at a cairn by the path, moves two stones and finds {g} under them.",
    "{a} finds {g} stuffed into a hollow under a tree root.",
    "While the others rest, {a} goes through a heap of junk by the path and comes back with {g}.",
  ],

  // ---- the Lower Town (Varrow) ----
  enter_lowertown: [
    "They go down the hill into the Lower Town, where the streets narrow and the gutters are full.",
    "They reach the Lower Town. People on the street keep away from the squad.",
    "They come down the back stairs into the Lower Town. People take their washing in as they pass.",
  ],
  passage_lowertown: [
    "They cut through a cooper's yard. The cooper watches them all the way across with a mallet in hand.",
    "They go along a back alley between two warehouses. {a} watches the doorways.",
    "They climb a set of back stairs. A door opens on the landing and shuts again.",
    "They cross the fish market as it closes and head for the back streets.",
  ],
  room_lowertown: [
    "They come into a warehouse yard. The gate is open, and it should be locked.",
    "There is a counting-house at the end of the lane, shuttered for the night, with a light on upstairs.",
    "They go through a lodging house into its back room.",
  ],
  find_lowertown: [
    "{a} finds {g} in an unlocked drawer.",
    "{a} turns out a sack behind the counter and finds {g}.",
    "Under a loose stair, {a} finds {g} that somebody hid there.",
  ],
  goalroom_lowertown: [
    "They find the house the job named. The door is open, and there are armed people inside.",
    "The yard they were sent to is at the end of the lane. There are people in it.",
  ],
  goal_lowertown: [
    "{a} finds what they came for under the floorboards: {g}, in a box with a broken lock.",
    "{a} gets {g} out of the back room and hides it under a coat.",
  ],
  camp_lowertown: [
    "They hole up for the night in a loft over a stable and pull the ladder up after them.",
    "They rent a back room in a lodging house and wedge a chair under the door handle.",
  ],

  // ---- the upper workings (Kell Mines) ----
  enter_workings: [
    "The adit goes into the hill beside a spoil heap. Inside, the galleries of Kell run off in all directions, held up by old props.",
    "They go into the upper workings. The props are old and creak under the weight of the hill.",
    "Kell's upper galleries were cut a century ago and left when the silver ran deeper. Rats live in them now.",
  ],
  passage_workings: [
    "They follow an old tramway into the hill. {a} trips on the rusted rails.",
    "The gallery shrinks until they are walking bent double. {a} is getting tired.",
    "They pass a ladder going down into a flooded shaft. They keep well away from the edge.",
    "They walk past an old face covered in pick marks and keep going deeper.",
  ],
  room_workings: [
    "They come into a chamber where the miners kept their tools. Most of the tools are rusted to the wall.",
    "The gallery opens into an old stope, high and dark, with a heap of spoil in the middle.",
    "There is a side gallery here with a door on it.",
  ],
  find_workings: [
    "{a} picks through a heap of spoil and comes out with {g}.",
    "{a} finds {g} in an abandoned ore wagon.",
    "In the old foreman's hut, behind a loose board, {a} finds {g}.",
  ],
  goalroom_workings: [
    "The gallery the job named is at the end of the tramway. There are lamps in it already.",
    "They reach the old winding shaft at the bottom of the upper workings. Somebody else is already there and means to stay.",
  ],
  goal_workings: [
    "At the end of the gallery {a} finds {g}, stacked under a tarpaulin.",
    "{a} loads {g} into the packs while the props groan overhead.",
  ],
  camp_workings: [
    "They camp in a dry gallery near the adit, within sight of daylight.",
    "They make camp in the old powder store, because it is dry and has a door.",
  ],

  // ---- the reed paths (the Saltfens) ----
  enter_reeds: [
    "The path goes into the Saltfens on planks laid end to end. The reeds close over their heads within twenty yards.",
    "They are in the reeds now. The water under the planks is brown and warm, and the flies find them at once.",
    "The road ends at a cutter's hut. After that the path is planks laid over the reeds.",
  ],
  passage_reeds: [
    "They walk the plank path in single file. A plank turns under {a}, who goes in to the knee.",
    "The reeds open onto a white salt pan. They cross it fast, squinting in the glare.",
    "They pass an empty cutter's hut on stilts.",
    "Something big moves in the reeds to one side and keeps pace with them for a while, then stops.",
  ],
  room_reeds: [
    "They come out on a hummock of dry ground with a hut on it and a boat pulled up.",
    "There is a drying frame here, hung with plants an apothecary in Varrow would pay for.",
    "The path ends at an old salt-house, half sunk, with its door hanging open.",
  ],
  find_reeds: [
    "{a} cuts {g} from the edge of the pans, up to the elbows in brine.",
    "{a} finds {g} in a cutter's lean-to, dried and tied up for market.",
    "{a} wades out and comes back with {g} and a leech on each leg.",
  ],
  goalroom_reeds: [
    "The place the job named is a salt-house on stilts at the end of the path. Smoke is coming out of the chimney.",
    "They reach the cutters' landing the job was about. Somebody working there stops to watch the squad come.",
  ],
  goal_reeds: [
    "{a} gathers {g} from the place the job named and wraps it in oilcloth to keep it dry.",
    "{a} packs {g} away.",
  ],
  camp_reeds: [
    "They camp on a hummock with their boots off and their feet up on the packs.",
    "They camp in a cutter's hut on stilts.",
  ],

  // ---- the hill road (Drover's Road) ----
  enter_hillroad: [
    "The Drover's Road climbs out of the valley between stone walls. There are sheep on both sides.",
    "They are up in the hills now. The road is rutted and slow going.",
    "The road narrows as it climbs. The valley below is empty for miles.",
  ],
  passage_hillroad: [
    "They walk all morning between stone walls.",
    "The road crosses a ford with the water up to their knees. The far bank is all mud.",
    "They pass a shepherd's hut with the roof fallen in.",
    "There is an empty gibbet at the crossroads. {a} takes the left-hand road.",
  ],
  room_hillroad: [
    "There is a drovers' inn at the top of the climb, with the shutters closed and the door open.",
    "They come to a sheepfold beside the road, with a fire still smoking in one corner.",
    "The road goes through a cutting with high banks on both sides, a good place for an ambush.",
  ],
  find_hillroad: [
    "{a} finds {g} in a cart left in the ditch.",
    "Behind a loose stone in the wall {a} finds {g}, wrapped in sacking.",
    "{a} finds {g} on a dead drover.",
  ],
  goalroom_hillroad: [
    "The farm the job named is at the head of the valley. There are saddled horses in the yard.",
    "They reach the barn the job was about. It is full of people, and they stop talking when they see the squad.",
  ],
  goal_hillroad: [
    "{a} gets {g} down out of the barn loft and onto their back.",
    "Under the hay in the loft, {a} finds {g}, which is what they came for.",
  ],
  camp_hillroad: [
    "They camp behind a wall out of the wind and take turns at the watch.",
    "They sleep in a ruined fold with a fire in the corner. The wind gets in through the gaps in the stones.",
  ],

  // ---- the lake shore (Harrowmere) ----
  enter_shore: [
    "The road comes down to the shore at Harrowmere. The old bridge runs out into the lake on stone piers.",
    "They come down to the water between boathouses and nets hung up to dry.",
    "They reach the lake shore. Out on the water the old bridge has lost two of its arches.",
  ],
  passage_shore: [
    "They walk the shingle between the boathouses and the water.",
    "They go under the old bridge, where the water slaps against the piers.",
    "They cross a jetty with half its planks missing. {a} goes first and tests each step.",
    "They follow the shore past nets drying on poles.",
  ],
  room_shore: [
    "They come to a boathouse with its doors chained shut and a new padlock on the old chain.",
    "There is an old toll house on the bridge. Someone has been using it recently.",
    "There is a cold fish store at the water's edge.",
  ],
  find_shore: [
    "{a} finds {g} in a boat pulled up under the bridge.",
    "{a} pulls {g} out of a heap of driftwood on the shingle.",
    "Under the floor of a boathouse {a} finds {g}.",
  ],
  goalroom_shore: [
    "The boathouse the job named stands at the end of the shore with smoke coming out of the roof. There are people in it.",
    "They reach the foot of the old bridge, where the job said to look. Somebody is already there.",
  ],
  goal_shore: [
    "{a} gets {g} out of the boathouse while the others watch the water.",
    "{a} lifts {g} out from under the floor of the old toll house on the bridge.",
  ],
  camp_shore: [
    "They camp in an empty boathouse.",
    "They make camp on the shingle under the bridge, with a driftwood fire and their backs to the stone.",
  ],

  // ---- the Wenmouth road (Port Anselm) ----
  enter_wenmouth: [
    "The coast road runs along the top of the dunes with the salt marsh below it. There are several fords between here and Port Anselm.",
    "They come out on the Wenmouth road. The wind off the sea is full of sand.",
    "The road to Anselm is flat and open. Anyone can see them coming for miles.",
  ],
  passage_wenmouth: [
    "They cross the Wenmouth ford with the packs held over their heads. {a} loses a boot to the current and gets it back.",
    "The road runs between the dunes and the marsh. {a} has sand in their eyes by noon.",
    "They pass a line of the bank's carts going the other way, empty, with guards on the tailboards.",
    "They walk past a milestone that says Anselm is nine miles off.",
  ],
  room_wenmouth: [
    "There is a carters' inn at the ford, with a few horses outside.",
    "They come to a ferryman's hut at a river mouth. The ferry is on the far bank.",
    "The road dips into a hollow in the dunes, out of the wind and out of sight.",
  ],
  find_wenmouth: [
    "{a} finds {g} in the sand where a cart went over.",
    "{a} digs {g} out of a hole under a marker stone.",
    "{a} finds {g} in the saddlebag of a dead horse out in the marsh.",
  ],
  goalroom_wenmouth: [
    "The hollow the job named is just off the road, and there is a camp in it already.",
    "They reach the ford the job was about. People with crossbows are waiting on the far side.",
  ],
  goal_wenmouth: [
    "{a} gets {g}, which is what they came for, and checks it twice.",
    "{a} finds {g} where the job said it would be, buried in the sand under a cart wheel.",
  ],
  camp_wenmouth: [
    "They camp in the dunes out of the wind.",
    "They sleep in a ferryman's shed at a river mouth.",
  ],

  // ---- new monsters come into view ----
  sight_claim_jumper: [
    "Lamps come round the bend in the gallery. {m} is digging a seam that belongs to someone else, and reaches for a pick handle.",
    '"This seam is ours. Get out," says {m}, standing in front of a fresh heap of ore.',
  ],
  sight_cave_crab: [
    "A cave crab the size of a cartwheel climbs up out of a flooded winze.",
    "The water on the gallery floor moves, and {m} climbs out of it claws first.",
  ],
  sight_salt_cutter: [
    "Salt cutters come out of the reeds with salt rakes in their hands, ready to fight.",
    "{m} stands on the path with a cutter's blade and blocks the way.",
  ],
  sight_marsh_hog: [
    "The reeds shake, and a black hog comes through them at a run.",
    "Something snorts in the reeds close by. {m} has smelled them and charges.",
  ],
  sight_road_agent: [
    "{m} steps out from behind a wall with a crossbow and demands a toll.",
    'There are crossbows behind the rocks. "Purses on the road," says {m}.',
  ],
  sight_deserter: [
    "Deserters in old Ninth coats wait by the road with spears. {m} looks the squad over.",
    "{m} still has a regiment's spear and mail. They want what the squad is carrying.",
  ],
  sight_wolf: [
    "Wolves keep pace with them along the wall. They have been following since the last farm.",
    "{m} trots out onto the road ahead, and the rest of the pack comes after it.",
  ],
  sight_pike: [
    "A pike as long as a log lunges out of the shallows.",
    "{m} comes out of the weed at the water's edge with its mouth open.",
  ],
  sight_smuggler: [
    "There is a boat drawn up on the shingle. {m} and the crew put down a crate and pick up boathooks.",
    '"You saw nothing," says {m}, and draws a knife.',
  ],
  sight_thug: [
    "{m} and friends have been paid to guard this yard. They come at the squad.",
    "{m} cracks their knuckles and steps up to fight.",
  ],
  sight_soldier: [
    "{m} and the other sell-swords form a shield line across the street and advance.",
    "{m} leads the sell-swords forward in good order, and the others close up on either side.",
  ],
  sight_guard: [
    '"Who\'s there?" shouts {m}, lifting a lantern. Then they shout for help.',
    "{m} sees them and blows a whistle. More guards come running from two directions.",
  ],
  sight_hedge_wizard: [
    "Somebody in a patched college gown is waiting for them, holding a focus with no Assay stamp on it.",
    "{m} raises a hand, and the air in front of it goes hot. It is unlicensed spellwork.",
  ],
  sight_troll: [
    "A gray boulder by the path stands up. It is a troll, and it comes at them.",
    "{m} steps out of the hillside and comes toward them.",
  ],
  sight_salamander: [
    "A lizard the length of a cart comes out of a crack in the rock. The air shimmers with heat above it.",
    "{m} opens its mouth, and a wave of heat hits the squad.",
  ],
  sight_rioter: [
    "A crowd comes round the corner with stones in their hands. {m} is at the front, shouting about the price of bread.",
    "{m} prises a cobblestone out of the road. There are more rioters behind, and they are angry.",
  ],

  // ---- people: anyone armed without lines of their own ----
  sight_people: [
    "{m} steps out with friends, and the friends are armed.",
    "People come out to meet them with their weapons drawn. {m} shouts at the squad to stop.",
    '"That\'s far enough," says {m}. The rest of them spread out behind.',
    "There are armed people waiting for them.",
  ],
  people_hit: [
    "{m} gets a blade into {t}.",
    "{m} clubs {t} across the side of the head.",
    "{m} catches {t} with a knife on the backswing.",
    "{m} kicks {t} in the knee and hits them while they are bent over.",
    "{m} drives the point into {t}'s shoulder.",
    "{m} gets in close and lands a hard blow on {t}.",
  ],
  people_miss: [
    "{m} swings at {t} and misses.",
    "{t} knocks the blow aside.",
    "{m} lunges at {t} and overreaches.",
    "{t} ducks, and {m} stumbles past.",
    "{m} goes for {t} and gets in the way of their own side.",
    "{m} feints at {t}, and {t} steps back out of reach.",
  ],
  people_crit: [
    "{m} knocks {t} to the ground and keeps hitting them.",
    "{m} finds a gap in {t}'s guard and stabs them hard.",
    "{m} hits {t} with full force. {t} doubles over.",
  ],
  kill_people: [
    "{a} puts {m} down for good.",
    "{m} drops their weapon and puts both hands up. {a} lets them go.",
    "{m} sees the fight is lost and runs.",
    "{a} knocks {m} senseless into the mud.",
    "{m} sits down hard and gives up.",
    "{a} gets {m} on the ground, and {m} stays there.",
  ],

  // ---- beasts: animals without lines of their own ----
  sight_beast: [
    "Something has been following them. {m} comes out of cover.",
    "{m} lifts its head and looks straight at them.",
    "They hear {m} before they see it.",
    "{m} stands between them and where they are going.",
  ],
  beast_hit: [
    "{m} gets its teeth into {t}.",
    "{m} knocks {t} flat and goes for them on the ground.",
    "{m} rakes {t} and draws blood.",
    "{m} slams into {t} from the side.",
    "{m} bites {t} on the arm and shakes.",
    "{m} catches {t} with a glancing blow.",
  ],
  beast_miss: [
    "{m} snaps at {t} and misses.",
    "{t} gets out of the way of {m}.",
    "{m} lunges, and {t} sidesteps it.",
    "{t} jabs at {m}, and it backs off.",
    "{m} goes for {t} and overshoots.",
    "{m} bites {t}'s pack strap and tears it off.",
  ],
  beast_crit: [
    "{m} gets {t} down and mauls them before the others can drag it off.",
    "{m} clamps its jaws on {t} and holds on.",
    "{m} hits {t} at full weight and breaks something.",
  ],
  kill_beast: [
    "{a} puts {m} down at last.",
    "{m} gives a last kick and lies still.",
    "{a} finishes {m} with a blow behind the head.",
    "{m} limps off a few yards and falls over.",
    "{a} hits {m} in the right place, and it drops.",
  ],

  // ---- the Professions' own moves ----
  hard_words: [
    "{a} tells {m} that the guild knows where they live. {m} stops to think about it.",
    '"Is this worth what they\'re paying you?" {a} asks {m}. {m} lowers the blade to think about it.',
    "{a} calls {m} by the wrong name, and {m} stops to argue.",
    "{a} tells {m} that the others have left them at the front to die. {m} looks round to check.",
  ],
  hard_words_miss: [
    "{a} tries to reason with {m}, and {m} keeps coming.",
    "{m} hears {a} out and attacks anyway.",
    "{a} shouts an insult at {m}. {m} keeps coming.",
  ],
  backstab_hit: [
    "{a} comes round behind {m} and drives the {w} in up to the hilt.",
    "{a} catches {m} from behind with the {w}.",
    "{a} slips through the fight and cuts {m} from behind.",
    "{a} waits for {m} to turn and stabs them in the back with the {w}.",
  ],
  backstab_miss: [
    "{a} gets behind {m}, and {m} turns round just in time.",
    "{a} goes for the back of {m} and meets {m} coming the other way.",
    "{a}'s {w} skids off {m}'s back.",
  ],
  parley_ok: [
    "{a} talks to {m} about wages and risk. In the end {m} and the rest decide to leave.",
    "{a} asks {m} how much they are being paid. They agree it is too little, and they leave.",
    "{a} steps forward with empty hands and tells them a story. {m} and the rest stand aside.",
  ],
  parley_bribe: [
    "{a} counts some of the coin they found into {m}'s hand. The other side takes it and goes home.",
    '"Would this help?" {a} asks, holding up a purse from the haul. {m} takes it and leaves with the others.',
    "{a} pays {m} out of the squad's finds to go away. The squad loses some of the haul and avoids a fight.",
  ],
  parley_fail: [
    "{a} starts to talk, and {m} attacks.",
    "{a} offers {m} a way out. {m} laughs, and that is the end of the talking.",
    "{a} tries talking to {m}, and it fails.",
  ],
  regen: [
    "The cuts on {m} close up as they watch.",
    "{m} shrugs, and the wound in its side knits shut.",
    "{m}'s gray hide grows back over the cut. Somebody shouts for fire.",
  ],
  strongbox_pick: [
    "{a} kneels by a strongbox and picks the lock quickly.",
    "{a} picks a strongbox's lock with two bent pins.",
    "{a} opens a strongbox without leaving a mark on it.",
  ],
  'strongbox_pick:under': [
    "{a} picks the lock on an Assay strongbox.",
    "{a} gets an old Assay strongbox open with a pin, and leaves the brass seal whole.",
  ],

  // ---- traps ----
  trap_collapse_disarm: [
    "{a} sees the props ahead are rotten through and shores them up with a spare length of timber before anyone goes under.",
    "{a} hears the roof creak and wedges the worst of the props before they pass.",
  ],
  trap_collapse_around: [
    "{a} taps a prop and it crumbles. They have nothing to shore it with, so they go round by another gallery.",
    "{a} spots the bulge in the roof ahead. Without tools to prop it, they take the long way.",
  ],
  trap_collapse_hit: [
    "A prop gives with a crack, and the roof comes down on {a}.",
    "A rock falls out of the ceiling and hits {a}.",
    "{a} brushes against a prop and it folds. Rubble lands on them.",
  ],
  trap_bog_disarm: [
    "{a} prods the path ahead with a pole and finds soft mud. They lay planks across it.",
    "{a} sees the reeds leaning wrong and throws down a hurdle before anyone steps there.",
  ],
  trap_bog_around: [
    "{a} spots a patch of mud that is too smooth. They have nothing to bridge it with, so they wade round the long way.",
    "{a} sees the bog ahead and has no planks to cross it. They go round through the reeds, and it takes the afternoon.",
  ],
  trap_bog_hit: [
    "{a} steps off the plank and goes in up to the waist. It takes two of them to pull {a} out.",
    "The mud takes {a} to the chest before anyone gets hold of them. They come out cold, with a wrenched leg.",
  ],
  trap_snare_disarm: [
    "{a} spots a man-trap half buried in the dirt and springs it with a stick.",
    "{a} finds a wire noose at ankle height and cuts it.",
    "{a} finds a tripwire tied to a deadfall and makes it safe before they pass.",
  ],
  trap_snare_around: [
    "{a} spots a man-trap that is set and waiting. They have nothing to spring it with, so they go round.",
    "{a} sees a snare wire and has no tools to deal with it. They take another way, and it is slower going.",
  ],
  trap_snare_hit: [
    "A man-trap closes on {a}'s leg. It takes two of them to get it open again.",
    "{a} steps into a noose and is yanked off their feet.",
    "{a} walks into a snare set for people and is hurt.",
  ],
  'trap_gas_disarm:kell': [
    "{a} sees the lamp flame shrink and go blue. They stop up the old shaft with sacking before anyone walks into the bad air.",
    "{a} smells damp coming out of a side gallery and hangs a wet cloth across the mouth of it before they pass.",
  ],
  'trap_gas_around:kell': [
    "The lamp gutters at the mouth of a side gallery. With nothing to seal it, they go the long way round.",
  ],
  'trap_gas_hit:kell': [
    "A pocket of bad air comes out of an old working. {a} breathes it in before anyone sees the lamp turn blue.",
    "{a} walks into a dip full of blackdamp and goes down on their knees, retching.",
  ],

  // ---- fighting, away from the drains ----
  'melee_miss:overland': [
    "{a} swings at {m} and hits the dirt.",
    "{m} twists away from the {w}.",
    "{a} lunges, slips in the mud and misses {m}.",
    "{a} swings and misses.",
    "{a} misses {m} and swears.",
  ],
  'shot_miss:overland': [
    "{a}'s arrow flies over {m}.",
    "{a} shoots, and {m} moves at the last moment.",
    "{a} takes a poor shot and misses.",
    "The wind takes {a}'s arrow wide of {m}.",
  ],
  'shot_miss:town': [
    "{a}'s arrow skips off a wall and goes through a shutter.",
    "{a} shoots, and {m} moves at the last moment.",
    "{a} takes a poor shot and misses.",
    "{a}'s arrow sticks in a doorpost beside {m}.",
  ],
  'bash_hit:overland': [
    "{a} slams a shoulder into {m}.",
    "{a} batters {m} with the flat of the {w}.",
    "{a} shoves {m} back and off their footing.",
  ],
  'bash_hit:town': [
    "{a} slams a shoulder into {m}.",
    "{a} batters {m} with the flat of the {w}.",
    "{a} shoves {m} back into a wall.",
  ],
  'hamstring_miss:overland': [
    "{a} goes low for {m} and cuts only mud.",
    "{a} goes in low, and {m} steps away.",
  ],
  'throw_miss:overland': [
    "{a}'s thrown knife misses and lands in the grass.",
    "{a} throws a knife and misses.",
  ],
  'throw_miss:town': [
    "{a}'s thrown knife misses and clatters away down the cobbles.",
    "{a} throws a knife and misses.",
  ],
  'foes_withdraw:overland': [
    "{m} backs off the way it came.",
    "{m} gives up and goes back where it came from.",
  ],
  'foes_withdraw:town': [
    "{m} backs off into an alley.",
    "{m} gives up and goes back where they came from.",
  ],
  'sight_rats:overland': [
    "A swarm of rats comes through the grass toward them.",
    "{m} pours out of a hole in the bank. Some of them are as big as cats.",
    "They hear squealing. A swarm of rats is coming.",
  ],
  'sight_rats:town': [
    "A swarm of rats comes up the gutter toward them.",
    "{m} pours out of a cellar grating. Some of them are as big as cats.",
    "They hear squealing. A swarm of rats is coming.",
  ],
  'kill_rats:overland': [
    "{a} kills enough of {m} that the rest scatter.",
    "{m} breaks up and goes to ground in the nearest holes.",
    "Most of {m} are dead, and the rest run off.",
    "{a} stamps on the slowest of {m}, and the rest run.",
  ],
  'kill_rats:town': [
    "{a} kills enough of {m} that the rest scatter.",
    "{m} breaks up and flees into the gutters.",
    "Most of {m} are dead, and the rest run off.",
    "{a} stamps on the slowest of {m}, and the rest run.",
  ],
  'wander_avoided:town': [
    "They hear {m} coming and step into a doorway until they have gone by.",
    "They duck into a yard and keep still, and the {m} go by close.",
    "Somebody signals, and they hide in the crowd while the {m} go past.",
    "They take a side street and avoid the {m}.",
  ],
  'wander_avoided:overland': [
    "They hear {m} coming and get down out of sight until they have gone by.",
    "They keep still in cover, and the {m} go by close.",
    "Somebody signals, and they wait while the {m} go past.",
    "They leave the path and give the {m} a wide berth.",
  ],
  'wander_fight:town': [
    "They hear {m} ahead and go to meet them.",
    "Something is coming down the street. The orders are to fight, so they do.",
    "The {m} come out of an alley, and the squad goes straight at them.",
  ],
  'wander_fight:overland': [
    "They hear {m} ahead and go to meet them.",
    "Something is coming along the path. The orders are to fight, so they do.",
    "The {m} come out of cover, and the squad goes straight at them.",
  ],

  // ---- going down ----
  'death:town': [
    "{m} kills {a}.",
    "{a} is dead, killed by {m}.",
    "They lose {a} to {m}. The others try to stop the bleeding, but it is too late.",
    "{a} dies on the cobbles, a few streets from the hall. {m} killed them.",
  ],
  'death:overland': [
    "{a} falls to {m} and dies.",
    "{a} is dead, killed by {m}.",
    "They lose {a} to {m}. The others try to stop the bleeding, but it is too late.",
    "{a} dies out here, a long way from Varrow. {m} killed them.",
  ],
  'wipe_death:town': [
    "{a} is left in the street where they fell.",
    "{a}'s body stays in the street.",
    "{a} dies where they lie.",
  ],
  'wipe_death:overland': [
    "{a} is left behind in {p}.",
    "{a}'s body stays in {p}.",
    "{a} dies where they lie, with no one left to carry them.",
  ],

  // ---- exposure away from the Sink ----
  // Exposure also comes from the fens, from bad air in Kell's workings and from
  // fever on a job (in Varrow, from the Lower Town's wells and cellars, which
  // take some of Pellam's runoff). The illness is the Sink fever wherever it is caught; only
  // the Saltfens call it the marsh fever.
  'fever_start:saltfens': [
    "{a} catches the marsh fever. They fight worse and tire faster until it breaks.",
    "{a} starts sweating. It is the marsh fever, and it has to run its course.",
    "{a} goes gray and shivery out on the planks. The fever has started, and they'll fight worse until it breaks.",
  ],
  'change_take:saltfens': [
    "{a} is too tired to fight off what the fen is doing to them, and it changes them.",
    "{a} is worn out, and the fen changes them.",
    "There's no fever this time. {a} is too spent to fight the change, so it comes at once.",
  ],
  'change_deep_lungs:saltfens': [
    "They breathe slow and deep. The fen air stops catching in their throat.",
  ],
  'change_iron_bones:saltfens': [
    "Their bones grow heavier and harder to bruise. Something in the fen water has gone into the marrow.",
  ],
  'change_sink_sense:saltfens': [
    "They sense danger a moment before it comes. The fen has taught them its habits.",
  ],

  'fever_start:overland': [
    "{a} catches a fever from the air out here. It is the Sink fever: they fight worse and tire faster until it breaks.",
    "{a} starts sweating. It is a fever, and it has to run its course.",
    "{a} goes gray and shivery halfway through the day. The fever has started, and they'll fight worse until it breaks.",
  ],
  'change_take:overland': [
    "{a} is too tired to fight off what got into them out here, and it changes them.",
    "{a} is worn out, and whatever they breathed in changes them.",
    "There's no fever this time. {a} is too spent to fight the change, so it comes at once.",
  ],
  'change_deep_lungs:overland': [
    "They breathe slow and deep. Bad air stops catching in their throat.",
  ],
  'change_iron_bones:overland': [
    "Their bones grow heavier and harder to bruise. Something they breathed in out here has gone into the marrow.",
  ],
  'change_sink_sense:overland': [
    "They sense danger a moment before it comes.",
  ],
  'fever_start:town': [
    "{a} catches the Sink fever from the Lower Town's water. They fight worse and tire faster until it breaks.",
    "{a} starts sweating. They drank from a well down the hill, and now they have the fever.",
    "{a} goes gray and shivery on a back stair. The fever has started, and they'll fight worse until it breaks.",
  ],
  'change_take:town': [
    "{a} is too tired to fight off what the Lower Town's water is doing to them, and it changes them.",
    "{a} is worn out, and the bad water changes them.",
    "There's no fever this time. {a} is too spent to fight the change, so it comes at once.",
  ],
  'change_deep_lungs:town': [
    "They breathe slow and deep. The smoke of the Lower Town stops catching in their throat.",
  ],
  'change_iron_bones:town': [
    "Their bones grow heavier and harder to bruise. Something in the Lower Town's water has gone into the marrow.",
  ],
  'change_sink_sense:town': [
    "They sense danger a moment before it comes. The Lower Town has taught them its habits.",
  ],

  // ---- the dark, food and camps ----
  'dark_room:town': [
    "In the dark, {a} hears footsteps close by.",
    "Somebody brushes {a}'s arm in the dark. They keep moving.",
    "Without the lamps they walk with a hand on the shoulder in front. {a} counts doorways to keep their place.",
  ],
  'dark_room:overland': [
    "In the dark, {a} hears something moving alongside them.",
    "{a} walks into a tree in the dark.",
    "Without the lamps they walk with a hand on the shoulder in front. {a} counts steps to keep their place.",
  ],
  'meal:town': [
    "They stop and eat cold bread and hard cheese on a doorstep.",
    "They eat standing up in an alley. {a} shares out an onion.",
    "They buy hot pies from a stall and eat them walking.",
    "They share out bread and the end of a sausage.",
  ],
  'meal:overland': [
    "They stop and eat cold bread and hard cheese.",
    "They eat sitting on the packs out of the wind.",
    "They eat standing up. {a} shares out an onion.",
    "They share out bread and the end of a sausage.",
  ],
  'camp_hurt:town': [
    "They are too hurt to go on, so they hole up where they are.",
    "Too many of them are hurt. They stop and bar themselves into the nearest empty room.",
  ],
  'camp_hurt:overland': [
    "They are too hurt to go on, so they make camp where they are.",
    "Too many of them are hurt. They stop where they stand and get a fire going.",
  ],

  // ---- curiosities ----
  'shrine_pass:town': [
    "There is a little shrine to Saint Oda on a street corner. They sit on the step in front of it and rest.",
    "{a} spots a shrine to Saint Oda in the wall of a yard, and they stop to rest.",
  ],
  'shrine_pass:overland': [
    "There is a wayside shrine to Saint Oda here. They sit in front of it and rest.",
    "{a} finds a little shrine to Saint Oda by the path. They stop to rest.",
  ],
  'shrine_chaplain:town': [
    "There is a shrine to Saint Oda on the corner. {a} says the words over it and makes everyone sit down for a while.",
    "{a} lights a candle at a street shrine to Saint Oda and says a few words. They all rest while it burns.",
  ],
  'shrine_chaplain:overland': [
    "They find a wayside shrine to Saint Oda. {a} says the words over it and makes everyone sit down for a while.",
    "{a} clears the dirt off a little shrine to Saint Oda and says a few words. They all rest a while.",
  ],
  'strongbox_open:town': [
    "There is a merchant's strongbox here, bolted to the floor. {a} levers it open with the tools.",
    "{a} works the tools into a strongbox and the lid comes up.",
  ],
  'strongbox_open:overland': [
    "Somebody hid a strongbox here. {a} levers it open with the tools.",
    "{a} works the tools into an old strongbox and the lid comes up.",
  ],
  'strongbox_smash:town': [
    "There is a strongbox here. Without tools, {a} smashes it open with a loose paving stone. Most of what's inside survives.",
  ],
  'strongbox_smash:overland': [
    "There is a strongbox here. Without tools, {a} smashes it open with a rock. Most of what's inside survives.",
  ],
  'strongbox_ruin:town': [
    "There is a strongbox here. With no tools, {a} smashes it open with a paving stone and breaks everything inside it.",
  ],
  'strongbox_ruin:overland': [
    "There is a strongbox here. With no tools, {a} smashes it open with a rock and breaks everything inside it.",
  ],

  // ---- turning back and going home ----
  'find_picked:town': [
    "Somebody has already been through this place. There are scrape marks where the good things were.",
    "The drawers are open and empty. Someone else got here first.",
  ],
  'find_picked:overland': [
    "Somebody has already been through here. There are scrape marks where the good things were.",
    "It has been picked clean. Fresh boot prints in the mud show that someone else got here first.",
  ],
  'climb_back:kell': [
    "They climb back up the galleries toward the daylight with full packs.",
    "They head out of the hill with full packs.",
  ],
  'climb_back:overland': [
    "The packs are full. They turn round and start back out of {p}, watching both sides of the path.",
    "They leave {p} with full packs and the job done.",
  ],
  'climb_back:town': [
    "They head back up the hill toward Tallow Street with full packs.",
    "They climb back up the hill with the haul.",
  ],
  'turn_back:kell': [
    "The climb back out of the mine is long, and they keep looking behind them.",
    "They retrace their steps up the galleries, moving quietly.",
  ],
  'turn_back:overland': [
    "They turn back and watch behind them the whole way.",
    "They retrace their steps out of {p}, moving quietly.",
  ],
  'turn_back:town': [
    "They turn back up the hill and keep to the busy streets.",
    "They go back the way they came and watch behind them.",
  ],
  'home_short:town': [
    "They come back up Tallow Street in the evening, filthy and with the job done.",
    "The squad goes straight past the hall door and into the Copper Kettle.",
  ],
  'home_short:overland': [
    "They come out of {p} with the job done and turn for Varrow.",
    "The job is done. They shoulder the packs and start for home.",
  ],
  'home_medium:town': [
    "Two weeks after they went out, the squad comes back in through the hall door. Jory counts them, and they are all there.",
    "They come back to the hall after two weeks. Jory makes them take their boots off at the door.",
  ],
  'home_medium:overland': [
    "Two weeks after they went in, the squad comes out of {p} and takes the road home.",
    "They put {p} behind them. Somebody counts heads, and they are all there.",
  ],
  'home_long:town': [
    "Three weeks after they went out, the squad walks back into the hall. Jory writes them down.",
    "They come back to Tallow Street after three weeks in the city.",
  ],
  'home_long:overland': [
    "Three weeks after they went into {p}, the squad comes out.",
    "They leave {p} with full packs and start the long walk home.",
  ],
  'home_retreat:town': [
    "They are back in the hall, alive, with the job unfinished.",
    "They come back up Tallow Street early and empty-handed.",
  ],
  'home_retreat:overland': [
    "They come back into Varrow early and empty-handed.",
    "They are home, alive. The job will have to wait.",
  ],
  'lost_crawl:town': [
    "{a} wakes up in an alley. The squad has been beaten, and those still breathing get back to Tallow Street with nothing.",
    "When {a} comes round, the fight is long over. They get the survivors home through the back streets.",
  ],
  'lost_crawl:overland': [
    "{a} wakes up in the open. The squad has been beaten, and those still breathing drag themselves out of {p} with nothing.",
    "When {a} comes round, the fight is long over. They get the survivors back onto the road.",
  ],
  'lost_all:town': [
    "Nobody comes back to the hall. Jory waits up all night, then goes out to ask.",
  ],
  'lost_all:overland': [
    "Nobody comes back from {p}. A month later a carter brings the news to Tallow Street.",
  ],
  'lost_home:town': [
    "They are caught within sight of Tallow Street. Fewer of them reach the hall than went out, and they lose some of the haul.",
  ],
  'lost_home:overland': [
    "They are caught on the way out of {p}. Fewer of them start for home than went in, and they lose some of the haul.",
  ],
};
