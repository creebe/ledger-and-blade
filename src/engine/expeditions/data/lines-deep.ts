// Expedition log lines for the deeper zones of the six sites beyond Old Pellam,
// their own monsters and people, and their bosses. Each site is built like Old
// Pellam: a first zone (in lines-sites.ts), two deeper zones and a boss room.
//
// The dive looks a key up as `key:<siteId>`, then `key:<group>`, then plain
// `key`, so `boss_sight:kell` replaces the Kiln Engine's lines on Kell routes.
//
// Placeholders: {a} a member, {b} another member, {t} the member being
// attacked, {m} a monster label (it already has "the", or is a boss's name),
// {g} goods, {n} a count. Writing rules: docs/STORY.md §7. Members are referred
// to by name or "they".

export const DEEP_LINES: Record<string, string[]> = {
  // ===================================================================
  // Varrow: the Quays and the Rookeries, and Rudd's yard
  // ===================================================================
  enter_quays: [
    "They come down the river stairs onto the Quays after dark. Armed men stand in the warehouse doorways.",
    "They reach the Quays. {a} lights the lamps.",
    "They go down past the chain-house onto the Quays, where the bonded stores are. The owners are away, so anyone here is trespassing.",
  ],
  passage_quays: [
    "They walk along the quay edge between bollards. {a} keeps away from the water.",
    "They pass a row of bonded warehouses. Each door has a new padlock on it.",
    "A lighter with no lamp passes close by in the dark. The squad keeps still until it is gone.",
    "{a} steps over a sleeping porter on the quay.",
  ],
  room_quays: [
    "They come into a warehouse with its doors propped open, full of crates marked for Port Anselm.",
    "The quay opens out into a timber yard, with tall stacks of planks and paths between them.",
    "They come to a weighbridge with an empty hut beside it.",
  ],
  find_quays: [
    "{a} finds {g} hidden behind a stack of crates.",
    "In a lighter tied up at the steps, under a tarpaulin, {a} finds {g}.",
    "{a} prises the lid off a crate marked 'NAILS' and finds {g}.",
  ],
  goalroom_quays: [
    "They reach the bonded warehouse the job named. Hired guards stand at the door.",
    "The bonded warehouse is at the end of the Quays. People are waiting under the lamp over its door.",
  ],
  goal_quays: [
    "In the back of the bonded warehouse {a} finds {g}.",
    "{a} rolls out {g} from behind the bonded racks while {b} watches the door.",
  ],
  camp_quays: [
    "They camp in the loft of a sail-maker's shed, on bolts of canvas.",
    "They make camp in an empty lighter under the quay wall.",
  ],
  sight_lighterman: [
    "{m} stands up in a lighter with a boat hook and asks what they want on this quay.",
    "{m} comes along the quay with a hook over one shoulder. \"This quay is ours after dark,\" they say. \"Leave.\"",
  ],
  sight_footpad: [
    "{m} drops off a warehouse roof in front of them with a knife already out.",
    "{m} has been following them for a street. Now they draw a knife and close in.",
  ],
  sight_watch_sergeant: [
    "{m} steps out under a lamp with a stick and a brass badge, and says the street is closed for the evening.",
    "\"Evening,\" says {m}. Somebody has paid them to stop the squad here.",
  ],
  sight_yard_dog: [
    "A chain rattles in the dark. {m} breaks loose and comes out of a yard at a run.",
    "{m} stands in a warehouse doorway with its head down, growling.",
  ],
  trap_tide_disarm: [
    "{a} sees the steps are wet too high up. They get everyone onto the next landing before the river rises.",
    "{a} reads the waterline on the wall and calls a halt. The tide comes in over the path ahead and goes out again, and they walk on dry.",
  ],
  trap_tide_around: [
    "The river is coming up over the way ahead. With nothing to bridge it, they go round by the long way.",
    "{a} sees the water rising across the path and turns them back. They take a long detour.",
  ],
  trap_tide_hit: [
    "The tide comes in fast and knocks {a} off their feet against the stones.",
    "{a} is halfway across when the tide arrives. The cold water drags at them.",
    "A surge comes up the steps and drags {a} down two of them.",
  ],
  'enter_rookeries': [
    "They climb into the Rookeries by a back stair behind the tanneries. The courts are six stories high and full of people.",
    "They reach the Rookeries, a maze of rented rooms. People stop talking as the squad passes.",
    "{a} leads them in under an archway into the Rookeries. The people ahead go quiet as they come.",
  ],
  passage_rookeries: [
    "They cross a crowded court where six families are cooking on one fire.",
    "They go up one stair, across a roof and down another stair, because that is the only way through. {a} keeps their eyes on the next step.",
    "A child follows them for three courts and asks for a penny. {a} pays.",
    "They squeeze through a gap between two houses. {a} has to go sideways.",
  ],
  room_rookeries: [
    "They come into a court with a pump in the middle and shut doors on every side.",
    "The stair opens onto a long room under the roof where people sleep in rows.",
    "They come out into a yard full of chained handcarts. A man there says he is guarding them.",
  ],
  find_rookeries: [
    "{a} finds {g} under a loose floorboard in an empty room.",
    "Behind a chimney breast on the roof, {a} finds {g}.",
    "{a} buys a bundle off an old woman for a few pennies. It holds {g}.",
  ],
  goalroom_rookeries: [
    "They reach the far side of the Rookeries, where the courts back onto the town wall. People are waiting for them there.",
    "The last court in the Rookeries has one way in and one way out. Somebody guards each of them.",
  ],
  goal_rookeries: [
    "In a locked room off the last court {a} finds {g}, stacked under the bed.",
    "{a} searches the back room of the yard and comes out with {g}. {b} holds the lamp.",
  ],
  camp_rookeries: [
    "They rent a room in the Rookeries for the night. It costs them more than it should.",
    "They camp on a flat roof with their backs to a chimney.",
  ],
  // the boss
  'boss_sight:varrow': [
    "Rudd's yard is behind a high gate in the deepest court of the Rookeries. Lew Rudd sits on a barrel in the yard and sets the dogs loose.",
    "Lew Rudd comes out of his office into the yard. \"You're the guild,\" Rudd says. \"Get out of my yard or get carried out.\"",
  ],
  rudd_hit: [
    "Lew Rudd punches {t} hard.",
    "Lew Rudd grabs {t} by the collar and slams them into a barrel.",
    "Lew Rudd swings a cudgel into {t}'s ribs.",
  ],
  rudd_miss: [
    "Lew Rudd swings at {t} and hits the gatepost.",
    "{t} ducks under Lew Rudd's slow swing.",
  ],
  rudd_crit: ["Lew Rudd picks {t} up off the ground and throws them across the yard."],
  kill_rudd: [
    "Lew Rudd goes down on the cobbles of his own yard and stays down.",
    "Lew Rudd sits down hard against the wall and says he is out of the trade.",
  ],
  'boss_won:varrow': [
    "Rudd's yard is taken. His office is full of ledgers with Lower Town names in them.",
    "The fight is over. Lew Rudd's men have gone over the wall with the dogs.",
  ],
  rudd_after: [
    "Rudd's yard has new tenants. The men who worked for Lew Rudd run it themselves now.",
    "Somebody has taken over Rudd's yard and painted over his name on the gate. They keep dogs too.",
  ],

  // ===================================================================
  // Kell Mines: the Sump and the Trevick level, and Gaffer Moyle
  // ===================================================================
  enter_sump: [
    "They climb down a ladder into the Sump. The water is knee deep at the bottom and very cold.",
    "The pumps that kept the lower galleries dry stopped after the war. They wade into the Sump with the lamps held high.",
    "{a} tests the water at the bottom of the shaft with one boot. It is cold and deep.",
  ],
  passage_sump: [
    "They wade along a drowned gallery with the roof just above the lamps. {a} is shivering.",
    "The water drops away for a stretch, and they slog through deep mud instead.",
    "They pass an old pump fixed to the wall. Something has nested in it.",
    "Something moves past {a}'s legs in the water and swims on.",
  ],
  room_sump: [
    "The gallery opens into a flooded chamber where the miners once stabled ponies.",
    "They come out into a dry pocket with a bed of sacks. Somebody slept in it this week.",
    "They come to a junction of four flooded galleries, with a ladder going up into the dark.",
  ],
  find_sump: [
    "{a} feels along the bottom of a flooded cut and comes up with {g}.",
    "In an ore wagon tipped on its side in the water, {a} finds {g}.",
    "{a} finds {g} on a shelf above the waterline.",
  ],
  goalroom_sump: [
    "They reach the drowned pump house the job named. People are living in the boiler of the old engine.",
    "The pump house is at the bottom of the Sump. People stand chest deep in the water, waiting for them.",
  ],
  goal_sump: [
    "Under the beam of the old pump engine {a} finds {g}, stacked above the water.",
    "{a} wades out of the pump house with {g} held above their head.",
  ],
  camp_sump: [
    "They camp on a ledge above the water in the old stables, on dry straw.",
    "They make camp in a dry side gallery.",
  ],
  sight_pit_pony: [
    "{m} comes out of the dark with its ears back and its teeth bared.",
    "{m} smells the food in the squad's packs and charges.",
  ],
  sight_powder_man: [
    "{m} lights a fuse off a candle and looks up at the squad.",
    "{m} has a hissing bag over one shoulder. \"Back off,\" they say, \"or I throw it.\"",
  ],
  enter_trevick: [
    "They climb up into the Trevick level, the old silver gallery. The walls shine in the lamplight.",
    "They reach the Trevick level. The silver vein runs along the wall at shoulder height.",
    "{a} puts a hand on the wall of the Trevick level. It comes away gray with silver dust.",
  ],
  passage_trevick: [
    "They walk along the silver gallery past fresh pick marks. Somebody has worked this vein all week.",
    "Candles burn in niches along this stretch of the gallery. Somebody lives close by.",
    "There is a chalk line across the floor with MOYLE written beside it. {a} steps over it.",
    "They pass a row of picks hung on the wall, each with a name burned into the handle.",
  ],
  room_trevick: [
    "They come into a wide working with a windlass and a pile of sacks waiting to go up.",
    "The gallery opens into the old captain's office, cut into the rock, with a desk in it.",
    "They come out onto a ledge above a shaft, where the claim-jumpers lower their sacks.",
  ],
  find_trevick: [
    "{a} finds {g} in a sack at the bottom of the windlass.",
    "{a} works the vein with a pick for a few minutes and comes away with {g}.",
    "In the old captain's desk {a} finds {g}.",
  ],
  goalroom_trevick: [
    "They reach the end of the Trevick level. Claim-jumpers are cutting the vein here.",
    "The far end of the Trevick level is a working face. The people working it put their picks down and face the squad.",
  ],
  goal_trevick: [
    "At the working face {a} finds {g}, already bagged.",
    "{a} goes through the claim-jumpers' store at the end of the level and comes out with {g}.",
  ],
  camp_trevick: [
    "They camp in Trevick's old office. {b} bars the door.",
    "They make camp in a dead working off the silver gallery. The glittering walls keep them awake.",
  ],
  'boss_sight:kell': [
    "At the end of the Trevick level Gaffer Moyle sits in a carved chair with a keg of powder beside it. Moyle stands up and lights a candle.",
    "Gaffer Moyle stands up from his chair at the working face. \"This vein's mine,\" Moyle says. \"I found it, and I've got the powder to keep it.\"",
  ],
  moyle_hit: [
    "Gaffer Moyle hits {t} with a pick handle.",
    "Gaffer Moyle throws a big lump of ore at {t}'s head.",
    "Gaffer Moyle gets in close and drives a knee into {t}.",
  ],
  moyle_miss: [
    "Gaffer Moyle swings at {t} and buries the pick in the wall.",
    "{t} steps back, and Gaffer Moyle's swing goes past.",
  ],
  moyle_crit: ["Gaffer Moyle brings the pick handle down on {t} with full force."],
  blast_moyle: [
    "{m} lights a fuse and rolls a powder bag down the gallery. The blast knocks everybody off their feet.",
    "{m} throws a lit charge and takes cover behind the chair. Rock flies through the gallery.",
  ],
  blast_powder_man: [
    "{m} throws a charge into the middle of the squad. Flying rock hits everyone.",
    "{m} lights a powder bag and throws it straight at the squad.",
  ],
  kill_moyle: [
    "Gaffer Moyle falls back into his chair and stays there.",
    "Gaffer Moyle drops his pick and says they can have the vein. Then Moyle runs.",
  ],
  'boss_won:kell': [
    "The Trevick level is taken. The silver vein is free to work.",
    "It is over. The claim-jumpers have gone up the ladder, and Gaffer Moyle's chair is empty.",
  ],
  moyle_after: [
    "New claim-jumpers have moved into the Trevick level. One of them sits in Moyle's chair.",
    "Somebody has taken over Moyle's working. They are searching for his powder.",
  ],

  // ===================================================================
  // The Saltfens: the Pans and the Withies, and the Dean
  // ===================================================================
  enter_pans: [
    "The reeds stop and the Pans begin: square ponds of brine behind low mud walls, crusted white. There is no cover anywhere.",
    "They come out onto the salt pans. The glare off the salt makes {a} squint.",
    "The Pans stretch for a mile, with boiling huts along the edge. Smoke rises from some of them.",
  ],
  passage_pans: [
    "They walk along the top of a pan wall with brine on both sides.",
    "{a} touches the salt crust with a wet finger. It stings.",
    "They pass a boiling hut with a fire lit under a great iron pan. Whoever lit it is close by.",
    "A salty wind blows across the Pans. Everybody's lips crack by the second wall.",
  ],
  room_pans: [
    "They come to a crossing of four pan walls, with a sluice gate and a hut beside it.",
    "The walls open out onto a wide pan raked into heaps, ready for carting.",
    "They reach a boiling house with a tall chimney and a broken door.",
  ],
  find_pans: [
    "{a} finds {g} stacked in a boiling hut.",
    "On a cart with a broken wheel, {a} finds {g}.",
    "{a} searches the heaps on a raked pan and comes up with {g}.",
  ],
  goalroom_pans: [
    "They reach the old boiling house the job named, at the far end of the Pans. Its fires are lit, and people are guarding it.",
    "The boiling house is at the end of the last pan wall. People with salt-violet skin stand in its door and demand to know what the squad wants.",
  ],
  goal_pans: [
    "In the drying loft of the boiling house {a} finds {g}.",
    "{a} carries {g} out of the boiling house while {b} keeps watch.",
  ],
  camp_pans: [
    "They camp in a boiling hut with the fire lit under the pan. It is warm.",
    "They make camp in the lee of a pan wall, out of the wind. {a} keeps watch.",
  ],
  trap_brine_disarm: [
    "{a} sees that the crust ahead is too thin to stand on, and lays a plank across before anyone tries.",
    "{a} spots a soft patch in the crust with brine just underneath. They all step round it.",
  ],
  trap_brine_around: [
    "The crust ahead has gone soft over deep brine. With nothing to bridge it, they go the long way round the pan.",
    "{a} prods the crust and it gives. They go back to the last wall and find another way across.",
  ],
  trap_brine_hit: [
    "The crust breaks under {a}, who drops chest deep into the brine. The salt burns in every cut.",
    "{a} breaks through the salt crust into hot brine and is scalded to the waist.",
    "The pan wall crumbles, and {a} slides down into the stinging brine.",
  ],
  enter_withies: [
    "The Pans run out into the Withies, willow beds cut through by deep channels.",
    "They go into the Withies by a plank bridge. The willows block the view beyond a few yards.",
    "The willows close in around them. The channels are deep and fast.",
  ],
  passage_withies: [
    "They follow a path of cut willow laid over the mud. It sinks under their feet.",
    "A heron bursts out of the channel beside them. {a} nearly falls in.",
    "They cross a channel on a fallen willow. {a} crawls over first.",
    "The path splits three ways around a stand of willow. {a} picks the middle one.",
  ],
  room_withies: [
    "They come into a clearing where willow has been cut and stacked to dry.",
    "The path comes out at a punt landing with a rope across the channel. The punt is gone.",
    "They reach an island of solid ground with a fowler's hide on it.",
  ],
  find_withies: [
    "{a} finds {g} growing along a channel bank and cuts it.",
    "In a fowler's hide, under a heap of decoys, {a} finds {g}.",
    "{a} pulls {g} out of the mud at the edge of the channel.",
  ],
  goalroom_withies: [
    "They come through the Withies to the river. Something large is wallowing in the mud ahead.",
    "The Withies end at the river's edge, at a wide mud wallow. Something is lying in it.",
  ],
  goal_withies: [
    "In the wallow, where the boar has rooted up the bank, {a} finds {g}.",
    "{a} wades out into the trampled reeds and comes back with {g}.",
  ],
  camp_withies: [
    "They camp on an island of hard ground among the willows. The damp wood barely burns.",
    "They make camp in a fowler's hide, packed close together.",
  ],
  sight_leeches: [
    "{a} looks down. {m} has come up out of the channel and is climbing their boots.",
    "The water at the edge of the channel stirs, and {m} comes out of it.",
  ],
  sight_fowler: [
    "{m} rises out of a hide with a long punt gun and aims it at the squad.",
    "\"These are my beds,\" says {m}, coming out of the willows with a fowling gun. \"Get off them.\"",
  ],
  'boss_sight:saltfens': [
    "The Dean is lying in the wallow at the end of the Withies. The boar gets up. It is the size of a cart.",
    "A boar the size of a cart heaves itself out of the mud and turns to face them.",
  ],
  dean_hit: [
    "The Dean gets its tusks under {t} and throws them into the reeds.",
    "The Dean slams a shoulder into {t}.",
    "The Dean hooks {t} with one tusk and gashes them.",
  ],
  dean_miss: [
    "The Dean charges at {t}, misses, and crashes into the willows.",
    "{t} jumps aside, and the Dean plows into the mud where they were standing.",
  ],
  dean_crit: ["The Dean knocks {t} down and tramples them into the mud."],
  kill_dean: [
    "The Dean sinks to its knees in the wallow and falls dead.",
    "The Dean gives one last heave and lies still in the mud.",
  ],
  'boss_won:saltfens': [
    "The Dean is dead. The Withies are safe to cross.",
    "It is over. {a} sits down on the Dean's body to rest.",
  ],
  dean_after: [
    "The Dean's wallow has new tenants: two younger boars.",
    "A younger boar has moved into the Dean's wallow. It is smaller and more aggressive.",
  ],

  // ===================================================================
  // Drover's Road: Brannock Moor and Skell Gap, and Sergeant Crewe
  // ===================================================================
  enter_brannock: [
    "The road climbs out of the valley onto Brannock Moor. The wind blows hard across the heather.",
    "They come up onto the moor. The road is a line of stones across the heather, with a cairn every mile or so.",
    "Brannock Moor opens out ahead. The climb has left {a} short of breath.",
  ],
  passage_brannock: [
    "They follow the line of stones across the heather.",
    "They pass the bones of a cow by the road, picked clean. Something up here hunts.",
    "The road dips into a peat hag, and they wade through black water to the knees.",
    "A drover's dog runs alongside them for a mile, then turns back.",
  ],
  room_brannock: [
    "They come to a sheepfold of piled stone, with a gate made of a bed frame.",
    "The road crosses a beck by a ford of flat stones, with a shepherd's hut on the far side.",
    "They reach a ring of old stones on a rise, with the whole moor in view below.",
  ],
  find_brannock: [
    "{a} finds {g} caught on the heather where a flock went through.",
    "In a shepherd's hut, under a sack, {a} finds {g}.",
    "{a} finds {g} tied up in a bundle behind a wall, where a reiver hid it.",
  ],
  goalroom_brannock: [
    "They reach the standing cairn the job named, in the middle of Brannock Moor. Reivers are guarding stolen cattle behind it.",
    "The standing cairn is a heap of stones taller than a house. People camped in its lee get up to face the squad.",
  ],
  goal_brannock: [
    "In the lee of the standing cairn {a} finds {g}, bundled for carrying.",
    "{a} goes through the reivers' camp by the cairn and comes back with {g}.",
  ],
  camp_brannock: [
    "They camp in a sheepfold, behind the wall. The wind gets through anyway.",
    "They make camp in an empty shepherd's hut.",
  ],
  sight_reiver: [
    "{m} comes over the wall with a cudgel and a sack for the squad's gear.",
    "\"That's a fine pack,\" says {m}, coming up out of the heather. \"Hand it over.\"",
  ],
  sight_moor_bull: [
    "{m} lifts its head out of the heather. It is a red, shaggy bull the size of a hay cart, and it charges.",
    "There is a bull standing in the road. {m} lowers its head. Its horns are wide enough to catch two of them at once.",
  ],
  trap_stampede_disarm: [
    "{a} hears the cattle before they come over the rise, and gets everyone behind a wall in time.",
    "{a} sees the herd start to move and waves the squad up onto a rock. The cattle go past on both sides.",
  ],
  trap_stampede_around: [
    "A spooked herd is milling across the road. They go round it, and it costs them an hour.",
    "{a} sees the cattle starting to run and turns the squad back the way they came, the long way round.",
  ],
  trap_stampede_hit: [
    "A herd comes over the rise at a run, and {a} is in the way of it.",
    "Somebody has spooked the cattle. {a} goes under the hooves before they can get clear.",
    "A heavy red cow runs straight over {a}.",
  ],
  'trap_collapse_disarm:drovers': [
    "{a} sees the scree above the road start to slide and gets them all under an overhang before it comes down.",
    "{a} spots a boulder balanced on the slope above, and they wedge it before anyone walks under it.",
  ],
  'trap_collapse_around:drovers': [
    "The scree above the road looks ready to go. With nothing to make it safe, they climb round by a sheep track.",
    "{a} sees loose rock all the way up the slope and takes them the long way, round the far side of the gap.",
  ],
  'trap_collapse_hit:drovers': [
    "The scree slides, and a boulder the size of a sheep comes down on {a}.",
    "Rocks come bouncing down the slope. One of them hits {a}.",
    "The road gives way under {a}, who slides down the slope with the rubble.",
  ],
  enter_skell: [
    "The road goes up into Skell Gap between two scree slopes. At the narrowest point, smoke rises from the old Crown toll house.",
    "They climb into the pass. The wind blows hard through it. The slopes on either side are loose scree.",
    "They reach Skell Gap, the top of the Drover's Road. The climb has tired {a}.",
  ],
  passage_skell: [
    "They climb the road through the pass, past a cairn with a soldier's helmet on top.",
    "The wind is so strong in the gap that they walk bent over, holding onto each other.",
    "They pass a camp fire that is still warm, with many boot prints in the ash. A large group is close.",
    "There is an empty sentry post here, built of piled stones. NINTH is carved into the lintel.",
  ],
  room_skell: [
    "They come to a stretch of the road where the slopes close in. Somebody has piled stones across it to make a wall.",
    "The road opens into a hollow where the drovers rested their herds. There are tents in it.",
    "They reach an old Crown milestone. The distances have been chiseled off.",
  ],
  find_skell: [
    "{a} finds {g} in a soldier's pack left by the road.",
    "Under the cairn with the helmet on it, {a} finds {g}.",
    "{a} goes through an empty tent and comes out with {g}.",
  ],
  goalroom_skell: [
    "They reach the top of Skell Gap. The deserters have put a barrier across the road and wait behind it.",
    "The top of the pass is held. There is a barrier across the road, and people behind it with spears.",
  ],
  goal_skell: [
    "Behind the barrier {a} finds {g}, the takings of a season's tolls.",
    "{a} goes through the deserters' stores at the top of the pass and finds {g}.",
  ],
  camp_skell: [
    "They camp in the lee of a boulder in the pass, out of the wind.",
    "They make camp in the old sentry post. {a} sleeps with a hand on their weapon.",
  ],
  'boss_sight:drovers': [
    "The old toll house at Skell Gap has the Ninth's colors over the door. Sergeant Abner Crewe comes out under them with his men and demands the toll.",
    "Sergeant Crewe waits at the toll house with a pike. \"Toll's a crown a head,\" Crewe says. \"Pay it or turn round.\"",
  ],
  crewe_hit: [
    "Sergeant Crewe drives his pike through {t}'s guard.",
    "Sergeant Crewe hits {t} with the butt of his pike, then with the point.",
    "Sergeant Crewe steps in and stabs {t} under the arm.",
  ],
  crewe_miss: [
    "Sergeant Crewe thrusts at {t} and misses.",
    "{t} knocks the pike aside, and Sergeant Crewe steps back into line.",
  ],
  crewe_crit: ["Sergeant Crewe drives his pike deep into {t}."],
  kill_crewe: [
    "Sergeant Crewe falls under the colors. His men put their spears on the ground.",
    "Sergeant Crewe drops his pike and sits on the toll house step. \"That's that, then,\" Crewe says. The fight is over.",
  ],
  'boss_won:drovers': [
    "The toll house at Skell Gap is taken. {a} takes the old colors down from over the door.",
    "It is over. The deserters walk away down the far side of the pass.",
  ],
  crewe_after: [
    "Crewe's old men hold the toll house at Skell Gap again. They charge the same toll.",
    "Somebody has rebuilt the barrier at Skell Gap. Crewe's men are back and charging the toll again.",
  ],

  // ===================================================================
  // Harrowmere: the bridge houses and the Holms, and Old Gullet
  // ===================================================================
  enter_bridge: [
    "They go out along the old bridge, between the houses built on it. The middle span fell twenty years ago and was replaced with timber.",
    "The bridge houses are dark, with nailed shutters and doors that open onto the water. {a} lights the lamps.",
    "They step onto the old bridge. The boards creak under them.",
  ],
  passage_bridge: [
    "They walk the bridge road between the houses. The boards creak at every step.",
    "{a} finds a hole in the rotten floor over deep water. They step around it.",
    "They go through a house because the road is blocked.",
    "A shutter bangs in the wind behind them, and {a} draws their weapon.",
  ],
  room_bridge: [
    "They come into a chandler's shop on the bridge. The stock is on the shelves, and half the floor is gone.",
    "The road opens into a little square on the bridge, with a well in the middle that drops to the mere.",
    "They reach a house with its back wall gone, open to the water.",
  ],
  find_bridge: [
    "{a} finds {g} in a cellar under a bridge house, above the water.",
    "In a locked cupboard in the chandler's, {a} finds {g}.",
    "{a} fishes {g} out from under the floorboards with a boat hook.",
  ],
  goalroom_bridge: [
    "They reach the timber span over the gap. The last stone house before it is full of smugglers and their cargo.",
    "The last house before the timber span has a light in it and a boat tied up underneath. People come out of it.",
  ],
  goal_bridge: [
    "In the last house on the bridge {a} finds {g}, stacked ready to lower to a boat.",
    "{a} goes through the smugglers' store by the timber span and comes out with {g}.",
  ],
  camp_bridge: [
    "They camp in a bridge house with the door barred.",
    "They make camp in a sail loft at the top of a bridge house. {b} sleeps by the window to watch the shore.",
  ],
  'trap_floor_disarm:harrowmere': [
    "{a} tests the floor ahead and finds it rotten through. They lay a plank across before anyone steps on it.",
    "{a} sees the boards are soft and gets everyone to walk on the joists.",
  ],
  'trap_floor_around:harrowmere': [
    "The floor ahead is rotten. With nothing to bridge it, they go back and find another way round, through the house next door.",
    "{a} pokes the floor and a board falls through into the mere. They go round.",
  ],
  'trap_floor_hit:harrowmere': [
    "The floor gives way under {a}, who drops through into the mere.",
    "{a} goes through the boards up to the waist and hangs there over the water.",
    "A whole floor falls into the mere with {a} on it.",
  ],
  sight_night_boatman: [
    "A boat comes out of the dark with muffled oars. {m} stands up in it with a cudgel.",
    "{m} climbs up out of a boat under the bridge and tells the squad to turn back.",
  ],
  sight_crayfish: [
    "Something clicks in the dark under the bridge. {m} comes up out of the water, claws first.",
    "{m} crawls out of a drain, the size of a cat.",
  ],
  enter_holms: [
    "They take a punt out to the Holms, the islands in the middle of the mere. The water around them is very deep.",
    "The Holms come out of the mist one at a time. There is a ruined chapel on the nearest.",
    "{a} poles them out to the first of the Holms over deep water.",
  ],
  passage_holms: [
    "They wade from one island to the next across a bar of gravel. The cold water numbs their legs.",
    "They walk along the shore of an island, under alder trees full of cormorants.",
    "The path goes past a ruined chapel with no roof. Somebody has been sleeping in it.",
    "Something big turns over in the water beside the island and goes down again.",
  ],
  room_holms: [
    "They come into the ruins of a chapel on the largest island, with nets drying on the walls.",
    "The island opens into a clearing with a fish trap built across the channel.",
    "They reach a landing stage with three empty boats tied up.",
  ],
  find_holms: [
    "{a} finds {g} sticking out of the mud at the island's edge.",
    "In the chapel ruins, under the altar stone, {a} finds {g}.",
    "{a} pulls {g} out of a smugglers' cache on the far side of the island.",
  ],
  goalroom_holms: [
    "They reach the far Holms, over the deepest water. The people here are smugglers.",
    "The last island in the mere has a fire on it and a boat drawn up, and its owners are waiting.",
  ],
  goal_holms: [
    "On the last island {a} finds {g}, hidden in a hollow tree.",
    "{a} wades out to a sunken boat off the far Holms and comes back with {g}.",
  ],
  camp_holms: [
    "They camp in the ruined chapel, with a fire in the nave.",
    "They make camp on the largest island, under the alders. {a} keeps watch on the water. Twice in the night something big moves close to the shore.",
  ],
  'boss_sight:harrowmere': [
    "The water off the far Holms goes still. Then something longer than the punt rises under it. Old Gullet, the great pike, is hunting them.",
    "A shape as long as a boat moves in the deep water off the island. Old Gullet is coming for them.",
  ],
  bailiff_hit: [
    "Old Gullet comes out of the water and takes {t} by the leg.",
    "Old Gullet hits {t} with its tail and knocks them flat on the shingle.",
    "Old Gullet gets its teeth into {t} and drags them toward the water.",
  ],
  bailiff_miss: [
    "Old Gullet lunges at {t} and gets a mouthful of shingle instead.",
    "{t} jumps back, and Old Gullet's jaws snap shut on empty air.",
  ],
  bailiff_crit: ["Old Gullet gets {t} in its jaws and shakes them hard."],
  kill_bailiff: [
    "Old Gullet thrashes in the shallows and then lies still, half out of the water.",
    "Old Gullet rolls belly up and dies.",
  ],
  'boss_won:harrowmere': [
    "Old Gullet is dead. It takes all of them to drag it onto the island. {a} is exhausted.",
    "It is over. The mere is safe for the fishermen.",
  ],
  bailiff_after: [
    "The water off the far Holms is still deep, and the pike in it are getting bigger. One of them is already taking fish from the nets.",
    "A younger pike has moved into Old Gullet's water. It is smaller but growing fast.",
  ],

  // ===================================================================
  // Port Anselm: the Burrows and the Strand, and Mags Tull
  // ===================================================================
  enter_burrows: [
    "They leave the road and go into the Burrows: miles of dunes and marram grass, with old wrecks half buried in the sand.",
    "The road runs out into soft sand at the edge of the Burrows. Blown sand gets into everything, and {a} stops to empty a boot.",
    "They climb the first dune and see the Burrows stretching to the sea, with wrecks along the beach.",
  ],
  passage_burrows: [
    "They walk along the bottom of a dune, out of the wind.",
    "They cross a slack of wet sand between dunes where somebody has been digging.",
    "{a} finds a lantern on a pole on top of a dune, facing the sea. It was lit recently.",
    "They cross a long dune in soft sand. {a} is tiring.",
  ],
  room_burrows: [
    "They come into a hollow in the dunes with a hut built of ship's timbers.",
    "The dunes open onto the beach, where a wrecked ship lies on its side in the tide.",
    "They reach a dune top with a driftwood lookout post on it and a view down the whole coast.",
  ],
  find_burrows: [
    "{a} digs in the sand beside a wreck and comes up with {g}.",
    "On the strand line, among the weed and the rope, {a} finds {g}.",
    "{a} finds {g} buried in a hut made of ship's timbers.",
  ],
  goalroom_burrows: [
    "They reach the wreck on the point that the job named. It is a big ship, broken in two, and wreckers are stripping it.",
    "The wreck on the point is full of people with crowbars. They stop working when the squad comes down the dune.",
  ],
  goal_burrows: [
    "In the hold of the wreck on the point {a} finds {g}, still dry.",
    "{a} climbs into the broken stern of the wreck and comes out with {g}.",
  ],
  camp_burrows: [
    "They camp in the lee of a dune with a driftwood fire. {a} keeps watch on the beach.",
    "They make camp in the hut of ship's timbers.",
  ],
  sight_wrecker: [
    "{m} comes over the dune with a crowbar and a lantern, ready to rob the squad.",
    "\"This beach is taken,\" says {m}, stepping out from behind a wreck. \"Whatever washes up on it is ours, and that includes you.\"",
  ],
  sight_gulls: [
    "{m} drops out of the sky onto the squad's packs, screaming.",
    "{m} has followed them from the road. Now the gulls dive, beaks first, for the food.",
  ],
  enter_strand: [
    "They come into Port Anselm along the Strand, past the customs sheds and Ostrander's warehouses. The bank's ships are anchored offshore.",
    "They reach the Strand, a mile of sheds and warehouses on the waterfront. Clerks count everything that moves.",
    "They walk onto the Strand. {a} sees the bank's ships riding at anchor.",
  ],
  passage_strand: [
    "They walk along the waterfront past the customs sheds. A clerk at a window writes down their description.",
    "They go down a rope walk, a shed a quarter of a mile long.",
    "They pass a warehouse with Ostrander's mark on the door and a guard on the roof.",
    "{a} buys a fried fish from a stall and is charged duty on it.",
  ],
  room_strand: [
    "They come into a customs yard full of crates waiting for their duty to be paid.",
    "The Strand opens into the fish market, empty at this hour.",
    "They reach the end of a pier, with a crane on it and ships moored alongside.",
  ],
  find_strand: [
    "{a} finds {g} in an unclaimed crate in the customs yard.",
    "Under a pile of nets on the pier, {a} finds {g}.",
    "{a} buys {g} from a man in a doorway.",
  ],
  goalroom_strand: [
    "They reach the end of the Strand, past the last shed, where the dunes come down to the sea. People with lanterns are waiting there.",
    "The end of the Strand is a slipway down to the water, and somebody is waiting on it.",
  ],
  goal_strand: [
    "At the end of the Strand {a} finds {g}, hidden under an upturned boat.",
    "{a} goes through a shed at the end of the Strand and comes out with {g}.",
  ],
  camp_strand: [
    "They camp in an empty net loft above the fish market.",
    "They rent one room at an inn on the Strand and share a bed. They sleep badly.",
  ],
  sight_tidewaiter: [
    "{m} steps out of a customs shed with a lantern and a ledger, and asks for their papers. The squad has none.",
    "\"You need the bank's permission to pass,\" says {m}, and calls for the others.",
  ],
  'boss_sight:anselm': [
    "Mags Tull's cove is at the end of the Strand, where the Burrows come down to the sea. Tull stands on the beach with the false lantern and calls the wreckers out.",
    "The wreckers' cove is full of cargo from a dozen ships. Mags Tull comes out from behind it with a hook and her crew.",
  ],
  tull_hit: [
    "Mags Tull catches {t} with her hook and pulls them off their feet.",
    "Mags Tull swings a wrecker's crowbar into {t}'s ribs.",
    "Mags Tull kicks sand in {t}'s face and cuts them while they are blinded.",
  ],
  tull_miss: [
    "Mags Tull swings her hook at {t} and misses.",
    "{t} steps back, and Mags Tull's hook buries itself in a cask of brandy.",
  ],
  tull_crit: ["Mags Tull hooks {t} by the belt and drags them into the surf."],
  kill_tull: [
    "Mags Tull falls on the beach and stays down. Her lantern is still burning on the rock.",
    "Mags Tull drops her hook, wades into the sea and swims away. The squad lets her go.",
  ],
  'boss_won:anselm': [
    "The cove is taken. {a} blows out Mags Tull's false lantern.",
    "It is over. The wreckers have fled into the Burrows, and the cove is full of stolen cargo.",
  ],
  tull_after: [
    "Mags Tull's cove has new tenants. Somebody has lit her lantern again.",
    "The wreckers have come back to the cove without Mags Tull. They argue over who leads them now.",
  ],
  wreck_tools: [
    "There is a wreck half buried in the sand. {a} gets the crowbar into the hold and opens it up.",
    "{a} prises the planks off a wreck's hold with the tools and climbs in. They come out with something worth having.",
  ],
  wreck_reach: [
    "{a} reaches into the broken hold of a wreck as far as their arm will go, and comes out with a purse.",
    "There is a wreck here with a hole in its side. {a} crawls in and finds something worth taking.",
  ],
  wreck_empty: [
    "There is a wreck on the beach, picked clean long ago.",
    "{a} climbs over a wreck and finds only sand and a crab.",
  ],

  // ---- curiosities beyond Old Pellam ----
  cairn: [
    "There is a drovers' cairn by the road. Everyone adds a stone and rests in its lee for a while.",
    "{a} puts a stone on the cairn as the drovers do, and they all rest out of the wind.",
  ],
  cairn_cache: [
    "Tucked in among the stones of the cairn, {a} finds a bundle of oatcake left for travelers.",
    "{a} finds a parcel of food at the foot of the cairn, wrapped in oilcloth.",
  ],
  boathouse: [
    "There is an empty boathouse here. {a} searches it and finds a purse and a sack of food stowed in the rafters.",
    "{a} searches a boathouse and finds a tin of biscuits and a few coins in a tobacco jar.",
  ],
  boathouse_empty: [
    "There is a boathouse here with only old nets in it.",
    "{a} searches an old boathouse and finds only a punt with a hole in it.",
  ],

  // ---- a squad beaten but nobody lost (lost_crawl, lost_home and road_home_lost would count the dead) ----
  // each has as many versions as the line it stands in for, so the dive's draws are unchanged
  lost_crawl_all: [
    "{a} wakes up in the dark. The squad is beaten, but everyone is alive. They crawl out of Old Pellam with nothing.",
    "When {a} comes round, the fight is long over and everyone is alive. They help each other back up the rungs.",
  ],
  'lost_crawl_all:town': [
    "{a} wakes up in an alley with the rest of the squad around them, all alive. They get back to Tallow Street with nothing.",
    "When {a} comes round, the fight is long over and everyone is alive. They help each other home through the back streets.",
  ],
  'lost_crawl_all:overland': [
    "{a} wakes up in the open. The rest of the squad are lying nearby, and every one of them is alive. They drag themselves out of {p} with nothing.",
    "When {a} comes round, the fight is long over and everyone is alive. They help each other back onto the road.",
  ],
  lost_home_beaten: [
    "They are caught near the grate. All of them climb out alive, but they lose everything they carried.",
  ],
  'lost_home_beaten:town': [
    "They are caught two streets from the hall. Every one of them gets home, but they drop the packs and lose them.",
  ],
  'lost_home_beaten:overland': [
    "They are caught on the way out of {p}. Everyone lives, but they lose what they carried.",
  ],
  road_home_beaten: [
    "They come home late, every one of them, with nothing to show for the trip. Jory counts them in.",
    "The whole squad limps back in through the gate with nothing to show for the trip.",
    "{a} walks the squad back into Varrow, all of them, carrying only the packs they left with.",
  ],
};
