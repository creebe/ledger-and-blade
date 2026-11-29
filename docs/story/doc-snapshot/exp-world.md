## Expeditions: places, monsters and people

Every contract is walked as an expedition to a site. Every site has three zones and a boss at the bottom of its long route, beaten once. Door scenes (news brought to the yard as a squad sets out for a distant site) are in the thread On the road, in the Story threads. The story bible's account of all this is `docs/STORY.md` §5d.

### Sites

| ID | Site | Zones | Text |
|---|---|---|---|
| `site:pellam` | Old Pellam | the Culverts, the Buried Streets, the College Sink | The first town on the river, buried under Varrow's Lower Town. Its cellars and streets are still there, and so is the drain where the college poured its spent reagents. |
| `site:varrow` | Varrow | the Lower Town, the Quays, the Rookeries | Work in the city itself: guarded doors and angry crowds, and further down the hill, Lew Rudd's hired thugs. |
| `site:kell` | Kell Mines | the upper workings, the Sump, the Trevick level | Silver workings in the northern hills. Half of them are flooded, and claim-jumpers hold the deepest one. |
| `site:saltfens` | The Saltfens | the reed paths, the Pans, the Withies | The marshes along the estuary. They are good for reagents and salt, and members can catch fever there. |
| `site:drovers` | Drover's Road | the hill road, Brannock Moor, Skell Gap | The cattle road through the hills east of the city, over Brannock Moor to the pass at Skell Gap. |
| `site:harrowmere` | Harrowmere | the lake shore, the bridge houses, the Holms | A lake town on a very deep mere. Its old bridge still carries the wool road. |
| `site:anselm` | Port Anselm | the Wenmouth road, the Burrows, the Strand | The coast road to the port where Ostrander's ships take on the Crown's silver, past the dunes where the wreckers live. |

_Source: expeditions/data/content.ts:667._

### Zones

#### The Culverts (Old Pellam)

`zone:culverts` · expeditions/data/content.ts:255 · depth 1

- _text:_ “Brick drains and cellars under the Lower Town. Daylight comes through the grates, so the squad needs no lamps.”
- _met here:_ Culvert rats, Grubber, Tallow moths
- _found here:_ Old coin, College glass, Pellam silver
- _curiosities:_ shrine, strongbox, grubber_cache · _traps:_ tripwire, grate

#### The Buried Streets (Old Pellam)

`zone:streets` · expeditions/data/content.ts:273 · depth 2, dark, Exposure every room

- _text:_ “Pellam's old streets, roofed over by Varrow's foundations. It is dark, and the houses are full of silt.”
- _met here:_ Cellar spider, Pale hog, Culvert rats, Sink eel, Sink crab, Grubber, Tallow moths
- _found here:_ Pellam silver, College glass, Old coin, Assay seals
- _curiosities:_ shrine, strongbox, cart, still · _traps:_ floor, tripwire, gas

#### The College Sink (Old Pellam)

`zone:sink` · expeditions/data/content.ts:293 · depth 3, dark

- _text:_ “Where the college poured its spent reagents for a hundred years. The air causes Exposure, and masks halve it.”
- _met here:_ Seep, Assay engine, Sink crab, Cellar spider
- _found here:_ Reagent salts, Assay seals, Pellam silver, College glass
- _curiosities:_ still, strongbox, shrine · _traps:_ gas, floor

#### The Lower Town (Varrow)

`zone:lowertown` · expeditions/data/content.ts:312 · depth 1

- _text:_ “Varrow's streets below the hill, with their yards and warehouses.”
- _met here:_ Hired thug, Guard
- _found here:_ Old coin
- _curiosities:_ strongbox, shrine · _traps:_ snare

#### The Quays (Varrow)

`zone:quays` · expeditions/data/content.ts:326 · depth 2, dark

- _text:_ “The river warehouses below the chain, at night. Hired guards watch the bonded stores.”
- _met here:_ Lighterman, Footpad, Hired thug, Yard dog, Watch sergeant, Guard
- _found here:_ Bonded brandy, Old coin
- _curiosities:_ strongbox, boathouse · _traps:_ tide, snare

#### The Rookeries (Varrow)

`zone:rookeries` · expeditions/data/content.ts:343 · depth 3

- _text:_ “Tenement courts behind the tanneries, six stories of rented rooms. Rudd's people work out of here.”
- _met here:_ Footpad, Hired thug, Watch sergeant, Yard dog, Lighterman
- _found here:_ Old coin, Bonded brandy, Pellam silver
- _curiosities:_ strongbox, shrine · _traps:_ floor, snare

#### The upper workings (Kell Mines)

`zone:workings` · expeditions/data/content.ts:361 · depth 1, dark

- _text:_ “Galleries cut into the hill a century ago, held up by old timber.”
- _met here:_ Claim-jumper, Cave crab, Culvert rats
- _found here:_ Iron, Old coin
- _curiosities:_ strongbox, shrine · _traps:_ collapse, gas

#### The Sump (Kell Mines)

`zone:sump` · expeditions/data/content.ts:378 · depth 2, dark

- _text:_ “The lower galleries, flooded since the pumps failed after the war. The water is knee deep and very cold.”
- _met here:_ Cave crab, Pit pony, Claim-jumper, Powder man, Culvert rats
- _found here:_ Silver ore, Iron, Old coin
- _curiosities:_ strongbox, shrine · _traps:_ collapse, gas

#### The Trevick level (Kell Mines)

`zone:trevick` · expeditions/data/content.ts:396 · depth 3, dark

- _text:_ “The old silver gallery, named after the mine captain who cut it. The vein is still there, and Moyle's claim-jumpers are working it.”
- _met here:_ Claim-jumper, Powder man, Pit pony, Cave crab
- _found here:_ Silver ore, Old coin
- _curiosities:_ strongbox, shrine · _traps:_ collapse, gas

#### The reed paths (The Saltfens)

`zone:reeds` · expeditions/data/content.ts:413 · depth 1, Exposure every room

- _text:_ “Plank paths through reeds higher than a man, over foul water.”
- _met here:_ Marsh hog, Salt-cutter
- _found here:_ Reagents, Old coin
- _curiosities:_ shrine · _traps:_ bog

#### The Pans (The Saltfens)

`zone:pans` · expeditions/data/content.ts:431 · depth 2, Exposure every room

- _text:_ “The salt pans and brine flats at the edge of the estuary. The only shelter is in the boiling huts.”
- _met here:_ Salt-cutter, Marsh hog, Fowler, Fen leeches
- _found here:_ Pan salt, Reagents, Old coin
- _curiosities:_ shrine, boathouse · _traps:_ brine, bog

#### The Withies (The Saltfens)

`zone:withies` · expeditions/data/content.ts:450 · depth 3, Exposure every room

- _text:_ “Willow beds cut by deep channels, where the fens meet the river. The willows block the view in every direction.”
- _met here:_ Fen leeches, Marsh hog, Fowler, Salt-cutter
- _found here:_ Reagents, Pan salt, Old coin
- _curiosities:_ shrine, boathouse · _traps:_ bog, snare

#### The hill road (Drover's Road)

`zone:hillroad` · expeditions/data/content.ts:469 · depth 1

- _text:_ “The Drover's Road climbing into the hills through sheep pasture. It is a long way from help.”
- _met here:_ Road agent, Hill wolf, Deserter
- _found here:_ Leather, Old coin
- _curiosities:_ shrine, strongbox · _traps:_ snare

#### Brannock Moor (Drover's Road)

`zone:brannock` · expeditions/data/content.ts:486 · depth 2

- _text:_ “The high moor the road crosses on its way to the pass. It is open and wet.”
- _met here:_ Hill wolf, Reiver, Moor bull, Deserter
- _found here:_ Fleeces, Leather, Old coin
- _curiosities:_ cairn, shrine · _traps:_ snare, stampede

#### Skell Gap (Drover's Road)

`zone:skell` · expeditions/data/content.ts:504 · depth 3

- _text:_ “The pass at the top of the Drover's Road, between two scree slopes. The old Crown toll house stands at the narrowest point.”
- _met here:_ Deserter, Road agent, Reiver, Moor bull
- _found here:_ Old coin, Fleeces, Leather
- _curiosities:_ cairn, strongbox · _traps:_ collapse, snare

#### The lake shore (Harrowmere)

`zone:shore` · expeditions/data/content.ts:522 · depth 1

- _text:_ “The shingle shore of the mere, by the old bridge.”
- _met here:_ Mere pike, Smuggler
- _found here:_ Timber, Old coin
- _curiosities:_ shrine, strongbox · _traps:_ snare

#### The bridge houses (Harrowmere)

`zone:bridge` · expeditions/data/content.ts:539 · depth 2, dark

- _text:_ “The houses on the old bridge, empty since the middle span fell. The floors are rotten, and the water is right below them.”
- _met here:_ Smuggler, Night boatman, Crayfish, Mere pike
- _found here:_ Old coin, Bog oak, Timber
- _curiosities:_ strongbox, shrine · _traps:_ floor, snare

#### The Holms (Harrowmere)

`zone:holms` · expeditions/data/content.ts:557 · depth 3

- _text:_ “The islands out on the mere, reached by punt or by wading. The water around them is the deepest in the mere.”
- _met here:_ Mere pike, Crayfish, Smuggler, Night boatman
- _found here:_ Bog oak, Old coin, Timber
- _curiosities:_ boathouse, shrine · _traps:_ bog, snare

#### The Wenmouth road (Port Anselm)

`zone:wenmouth` · expeditions/data/content.ts:575 · depth 1

- _text:_ “The coast road to Port Anselm, between salt marsh and dunes, with a ford at every river mouth.”
- _met here:_ Road agent, Deserter
- _found here:_ Old coin
- _curiosities:_ shrine, strongbox · _traps:_ snare

#### The Burrows (Port Anselm)

`zone:burrows` · expeditions/data/content.ts:589 · depth 2

- _text:_ “Miles of dunes between the coast road and the sea, with old wrecks half buried in the sand. The wreckers live here.”
- _met here:_ Wrecker, Herring gulls, Road agent, Deserter
- _found here:_ Old coin, Ambergris, Timber
- _curiosities:_ wreck, shrine · _traps:_ tide, snare

#### The Strand (Port Anselm)

`zone:strand` · expeditions/data/content.ts:607 · depth 3

- _text:_ “Port Anselm's waterfront, a mile of customs sheds and Ostrander's warehouses. The bank's ships anchor offshore.”
- _met here:_ Tidewaiter, Guard, Herring gulls, Wrecker
- _found here:_ Old coin, Ambergris, Bonded brandy
- _curiosities:_ wreck, strongbox · _traps:_ tide, snare

### Goals

What each route length is for, as the board says it. A plain job on a long route stops short of the boss (_deep_).

| ID | Site | Length | Goal |
|---|---|---|---|
| `pellam_goal:short` | Old Pellam | Short | Through the Culverts to the old pump house |
| `pellam_goal:medium` | Old Pellam | Medium | Down to the Buried Streets and the old counting house |
| `pellam_goal:long` | Old Pellam | Long | To the bottom of the College Sink, where the Kiln Engine walks |
| `site_goal:varrow:short` | Varrow | Short | Through the Lower Town to the cooper's yard |
| `site_goal:varrow:medium` | Varrow | Medium | Down to the Quays and the bonded warehouse |
| `site_goal:varrow:long` | Varrow | Long | Into the Rookeries, to Rudd's yard |
| `site_goal:varrow:deep` | Varrow | Long, a plain job | To the far side of the Rookeries |
| `site_goal:kell:short` | Kell Mines | Short | Through the upper workings to the old winding shaft |
| `site_goal:kell:medium` | Kell Mines | Medium | Down into the Sump, to the drowned pump house |
| `site_goal:kell:long` | Kell Mines | Long | To the end of the Trevick level, where Gaffer Moyle holds the vein |
| `site_goal:kell:deep` | Kell Mines | Long, a plain job | To the end of the Trevick level |
| `site_goal:saltfens:short` | The Saltfens | Short | Along the reed paths to the cutters' landing |
| `site_goal:saltfens:medium` | The Saltfens | Medium | Out to the Pans and the old boiling house |
| `site_goal:saltfens:long` | The Saltfens | Long | Into the Withies, where the Dean lies up |
| `site_goal:saltfens:deep` | The Saltfens | Long, a plain job | Through the Withies to the river |
| `site_goal:drovers:short` | Drover's Road | Short | Along the hill road to the drovers' inn |
| `site_goal:drovers:medium` | Drover's Road | Medium | Across Brannock Moor to the standing cairn |
| `site_goal:drovers:long` | Drover's Road | Long | Up to Skell Gap and the old toll house |
| `site_goal:drovers:deep` | Drover's Road | Long, a plain job | Up to Skell Gap |
| `site_goal:harrowmere:short` | Harrowmere | Short | Along the shore to the boathouses |
| `site_goal:harrowmere:medium` | Harrowmere | Medium | Out along the bridge houses to the timber span |
| `site_goal:harrowmere:long` | Harrowmere | Long | Out to the Holms, where Old Gullet feeds |
| `site_goal:harrowmere:deep` | Harrowmere | Long, a plain job | Out to the far Holms |
| `site_goal:anselm:short` | Port Anselm | Short | Along the Wenmouth road to the ford |
| `site_goal:anselm:medium` | Port Anselm | Medium | Into the Burrows, to the wreck on the point |
| `site_goal:anselm:long` | Port Anselm | Long | Down the Strand to Mags Tull's cove |
| `site_goal:anselm:deep` | Port Anselm | Long, a plain job | To the end of the Strand |

### Bosses

Each is beaten once. After that, long routes end in its room with a lesser fight.

| ID | Site | Boss | Deed | First beaten (report) | Posting goal |
|---|---|---|---|---|---|
| `boss:pellam` | Old Pellam | the Kiln Engine | Broke the Kiln Engine | The college sends a cart for the Kiln Engine's core. | Break the Kiln Engine |
| `boss:varrow` | Varrow | Lew Rudd | Put Lew Rudd out of business | The Lower Town hears about Rudd's yard before the squad is back on Tallow Street. Rudd's thugs are out of work. | Put Lew Rudd out of business |
| `boss:kell` | Kell Mines | Gaffer Moyle | Threw Gaffer Moyle off the Trevick level | The lease-holders write to thank the guild for clearing the Trevick level. | Throw Gaffer Moyle off the Trevick level |
| `boss:saltfens` | The Saltfens | the Dean | Killed the Dean | The salt-cutters send a ham and a jar of pan salt to thank the guild. | Kill the Dean |
| `boss:drovers` | Drover's Road | Sergeant Crewe | Took the toll house at Skell Gap | The drovers bring their herds over the Gap free for the first time in two years. | Take the toll house at Skell Gap from Sergeant Crewe |
| `boss:harrowmere` | Harrowmere | Old Gullet | Landed Old Gullet | Harrowmere hangs Old Gullet from the bridge for a week. The fishermen thank the guild. | Land Old Gullet |
| `boss:anselm` | Port Anselm | Mags Tull | Put out Mags Tull's lantern | The harbor master at Port Anselm writes to thank the guild. The letter asks the guild to keep the wreckers out of any talk with the bank. | Put out Mags Tull's lantern |

### Monsters and people

_Met in_ lists the zones where they turn up, and the contract dangers that bring them anywhere. People can be talked to by an Envoy.

| ID | Name | Met in | Text |
|---|---|---|---|
| `monster:rats` | Culvert rats | the Culverts, the Buried Streets, the upper workings, the Sump, contracts with Swarm | Rats the size of cats that attack in a swarm. Fire and blunt weapons work best on them. |
| `monster:moths` | Tallow moths | the Culverts, the Buried Streets | Pale moths as wide as a hand. They drink lamp oil, so a fight with them uses up oil. |
| `monster:grubber` | Grubber (people) | the Culverts, the Buried Streets | People who live in Pellam and dig for what it left behind. They fight to keep strangers off their finds, and they steal the squad's. |
| `monster:eel` | Sink eel | the Buried Streets | A gray eel as long as a cart that lives in the flooded cellars. It attacks first, from the water. |
| `monster:spider` | Cellar spider | the Buried Streets, the College Sink | A long-legged spider the color of wet plaster. Its bite is poisonous and keeps hurting for a few rounds. |
| `monster:hog` | Pale hog | the Buried Streets | White, blind pigs as big as ponies, bred from pigs that got down here a century ago. They charge. |
| `monster:crab` | Sink crab | the Buried Streets, the College Sink | River crabs grown huge on reagent runoff. Blades and arrows do little to them, and hammers work well. |
| `monster:seep` | Seep | the College Sink | A spill of spent reagents that is still reacting. It moves toward warmth and burns what it touches. |
| `monster:engine` | Assay engine (engine) | the College Sink | An iron testing engine the Assay Office left running when it moved out. It hits anything it finds, hard, and its armor turns arrows. |
| `monster:kiln` | the Kiln Engine (engine) | the boss room of Old Pellam (the College Sink) | The college's great reagent furnace, built to walk the Sink and burn the spill. It is still running, and it burns the whole squad at once. |
| `monster:claim_jumper` | Claim-jumper (people) | the upper workings, the Sump, the Trevick level | Miners working galleries they have no lease on. They fight anyone who could report them, and they steal. |
| `monster:cave_crab` | Cave crab | the upper workings, the Sump, the Trevick level | Pale crabs that live in the flooded galleries. Blades and arrows do little to them, and hammers work well. |
| `monster:salt_cutter` | Salt-cutter (people) | the reed paths, the Pans, the Withies | Salt-cutters changed by years on the pans. They attack strangers on their ground. |
| `monster:marsh_hog` | Marsh hog | the reed paths, the Pans, the Withies | A black hog that lives in the reeds and charges anything that moves in them. |
| `monster:road_agent` | Road agent (people) | the hill road, Skell Gap, the Wenmouth road, the Burrows | A highwayman with a crossbow who demands a toll from travelers. |
| `monster:deserter` | Deserter (people) | the hill road, Brannock Moor, Skell Gap, the Wenmouth road, the Burrows, contracts with Soldiers | A deserter from the Ninth who kept their mail and spear. They are trained soldiers and fight in good order. |
| `monster:wolf` | Hill wolf | the hill road, Brannock Moor, contracts with Beasts, contracts with Trolls | Gray hill wolves, hungry after a bad winter. They hunt in packs and attack travelers. |
| `monster:pike` | Mere pike | the lake shore, the bridge houses, the Holms | A pike as long as a man that waits in the shallows and bites at anyone wading. |
| `monster:smuggler` | Smuggler (people) | the lake shore, the bridge houses, the Holms | Lake people who move cargo at night. They attack anyone who sees them at work. |
| `monster:footpad` | Footpad (people) | the Quays, the Rookeries | A fast thief with a short knife who knows every alley. They steal finds in a fight. |
| `monster:lighterman` | Lighterman (people) | the Quays, the Rookeries | A boatman who unloads ships onto the quays at night. They fight with a boat hook to keep strangers off the quay. |
| `monster:watch_sergeant` | Watch sergeant (people) | the Quays, the Rookeries | A watch sergeant with a brass badge, paid by someone other than the city tonight. They fight to earn that money. |
| `monster:yard_dog` | Yard dog | the Quays, the Rookeries | A warehouse mastiff, kept hungry so it attacks intruders. |
| `monster:rudd` | Lew Rudd (people) | the boss room of Varrow (the Rookeries) | Lew Rudd hires out thugs by the day from a yard in the Rookeries. Most of the muscle in the Lower Town works for Rudd or owes Rudd money. |
| `monster:powder_man` | Powder man (people) | the Sump, the Trevick level | A claim-jumper who handles the blasting powder. They throw lit charges from the back. |
| `monster:pit_pony` | Pit pony | the Sump, the Trevick level | Pit ponies left below when the mine closed. They have gone wild, and they bite. |
| `monster:moyle` | Gaffer Moyle (people) | the boss room of Kell Mines (the Trevick level) | The claim-jumpers' captain. Moyle has held the Trevick level for six years without a lease, and keeps a keg of blasting powder close at hand. |
| `monster:leeches` | Fen leeches | the Pans, the Withies | Leeches as long as a hand. They come out of the channels in a swarm when anything warm steps in. |
| `monster:fowler` | Fowler (people) | the Pans, the Withies | A wildfowler with a punt gun who shoots duck for the Varrow markets. They shoot at strangers in the Withies too. |
| `monster:dean` | the Dean | the boss room of the Saltfens (the Withies) | The oldest marsh boar in the fens, the size of a cart, with tusks as long as a forearm. The salt-cutters call it the Dean. |
| `monster:reiver` | Reiver (people) | Brannock Moor, Skell Gap | A cattle thief from the moor farms. They steal herds in the autumn and fight anyone on the road who gets in the way. |
| `monster:moor_bull` | Moor bull | Brannock Moor, Skell Gap | A shaggy red bull that got away from a drove years ago and has run wild on the moor since. It charges anyone who comes close. |
| `monster:crewe` | Sergeant Crewe (people) | the boss room of Drover's Road (Skell Gap) | Sergeant Abner Crewe deserted the Ninth with twenty soldiers and the regiment's colors. Crewe holds the old toll house at Skell Gap and charges drovers to pass. |
| `monster:night_boatman` | Night boatman (people) | the bridge houses, the Holms | A smuggler's oarsman with muffled oars and a cudgel. |
| `monster:crayfish` | Crayfish | the bridge houses, the Holms | Lake crayfish the size of a cat. They live under the bridge piers and attack anyone wading. |
| `monster:bailiff` | Old Gullet | the boss room of Harrowmere (the Holms) | The biggest pike in the mere, longer than a boat. The fishermen call it Old Gullet because it takes fish from every catch. |
| `monster:wrecker` | Wrecker (people) | the Burrows, the Strand | Dune people who hang false lanterns to wreck ships, then strip the wrecks. They attack anyone who comes near their beach. |
| `monster:tidewaiter` | Tidewaiter (people) | the Strand | A customs officer paid by Ostrander's who guards the sheds on the Strand. They attack anyone who comes in without the bank's say-so. |
| `monster:gulls` | Herring gulls | the Burrows, the Strand | Big gray gulls that go for packs. They attack in a flock and steal finds. |
| `monster:tull` | Mags Tull (people) | the boss room of Port Anselm (the Strand) | Mags Tull runs the wreckers of the Burrows from a cove at the end of the Strand. Tull lights the false lantern that wrecks the ships. |
| `monster:thug` | Hired thug (people) | the Lower Town, the Quays, the Rookeries, contracts with Thugs, contracts with Warded, contracts with Crowds | Muscle hired by the day. They fight hardest in a group. |
| `monster:soldier` | Sell-sword (people) | contracts with Soldiers | Drilled soldiers in armor. They hold a line and are hard to hurt. |
| `monster:guard` | Guard (people) | the Lower Town, the Quays, the Strand, contracts with Watchful Guards, contracts with Warded | A watchman with a cudgel and a lantern. They call for help as soon as a fight starts. |
| `monster:hedge_wizard` | Hedge-wizard (people) | contracts with Warded | An unlicensed wizard for hire, protected by illegal spellwork. Storm and wardstones cut through the protection. |
| `monster:troll` | Troll | contracts with Trolls | A big gray troll. Its wounds heal during the fight unless it is burned. |
| `monster:salamander` | Salamander | contracts with Fireborn | A lizard the length of a cart that lives where the rock is warm. Its bite burns. |
| `monster:rioter` | Rioter (people) | contracts with Crowds | An angry citizen with a cobblestone. Hurting one costs the guild Renown. |

_Source: expeditions/data/content.ts:164 onward._

### What a contract's dangers bring

| Danger | Down there |
|---|---|
| `tags:thugs` Thugs | fights with thugs |
| `tags:soldiers` Soldiers | fights with sell-swords and deserters |
| `tags:guards` Watchful Guards | fights with guards |
| `tags:beasts` Beasts | fights with hill wolves |
| `tags:swarm` Swarm | fights with culvert rats |
| `tags:warded` Warded | fights with hedge-wizards and guards and thugs |
| `tags:trolls` Trolls | fights with trolls and hill wolves |
| `tags:fireborn` Fireborn | fights with salamanders |
| `tags:crowd` Crowds | fights with rioters and thugs |
| `tags:armored` Armored | enemies wear more armor |
| `tags:cold` Cold | more fatigue every room |
| `tags:swamp` Swamp | more fatigue every room; heavy armor tires twice as fast |
| `tags:dark` Dark | the whole route is dark |
| `tags:night` Night | the whole route is dark; easier to slip past wanderers |
| `tags:rough` Rough Country | more fatigue every room |
| `tags:open_road` Open Road | harder to slip past wanderers |
| `tags:plague` Sickness | fever (Exposure every room), unless a Chaplain comes |
| `tags:urban` Urban | nothing extra |

### Professions in a fight

| ID | Profession | Ranks | Skill | Text |
|---|---|---|---|---|
| `delver:vanguard.1` | Vanguard | 1, 2 | Cover | Steps in front of a badly hurt friend and takes the hits meant for them. |
| `delver:vanguard.2` | Vanguard | 1, 2 | Shield bash | A lighter blow that can stun. |
| `delver:vanguard.3` | Vanguard | 1, 2 | Cut | A plain, heavy swing at the front rank. |
| `delver:skirmisher.1` | Skirmisher | 1, 2 | Two cuts | Two quick strikes at the front rank. |
| `delver:skirmisher.2` | Skirmisher | 1, 2 | Hamstring | Opens a wound that bleeds for two rounds. |
| `delver:marksman.1` | Marksman | 2, 3, 4 | Aimed shot | Reaches any rank and finds the weak places more often. |
| `delver:marksman.2` | Marksman | 2, 3, 4 | Pinning shot | Spoils the aim of the most dangerous enemy for two rounds. |
| `delver:arcanist.1` | Arcanist | 2, 3, 4 | Bolt | One dose of reagents, one target, in the focus's element. |
| `delver:arcanist.2` | Arcanist | 2, 3, 4 | Burst | Two doses, every enemy at once, for less each. |
| `delver:chaplain.1` | Chaplain | 1, 2, 3, 4 | Dress wounds | Heals a hurt friend in the middle of a fight. Bandages go twice as far in a Chaplain's hands. |
| `delver:chaplain.2` | Chaplain | 1, 2, 3, 4 | Second wind | Gets the most worn-out member back on their feet. |
| `delver:chaplain.3` | Chaplain | 1, 2, 3, 4 | Censer | With a censer and a dose of reagents, burns radiant light into the enemy. |
| `delver:scout.1` | Scout | 1, 2, 3, 4 | Eyes open | Better odds of spotting traps and ambushes, and of finding hidden caches. |
| `delver:scout.2` | Scout | 1, 2, 3, 4 | Knife in the gap | From the front, a knife that slips past armor. From the back, a shot or a thrown knife. |
| `delver:envoy.1` | Envoy | 2, 3, 4 | Parley | Before a fight with people, tries to talk them out of it or pay them off with some of the squad's finds. |
| `delver:envoy.2` | Envoy | 2, 3, 4 | Hard words | In a fight, says something to one enemy that makes them hesitate. They lose their next turn. |
| `delver:infiltrator.1` | Infiltrator | 1, 2 | Locks | Opens strongboxes and makes traps safe without using up tools. |
| `delver:infiltrator.2` | Infiltrator | 1, 2 | Sentries | Gets the squad past wanderers and sentries more often. |
| `delver:infiltrator.3` | Infiltrator | 1, 2 | From behind | A knife that goes past armor and finds the weak places. |

### The pack

| ID | Supply | Text |
|---|---|---|
| `supply:food` | Food | One feeds the squad once. They eat every few rooms and at every camp. It comes out of the guild's supplies. |
| `supply:bandages` | Bandages | Heal between rooms. Twice as good with a Chaplain standing. |
| `supply:oil` | Lamp oil | Dark places need light. One flask lights a room. |
| `supply:tools` | Tools | A crowbar and a bag of wedges. They make traps safe and force strongboxes. They also help clear rubble. |
| `supply:masks` | Wet masks | Linen and charcoal, soaked before use. One keeps a member breathing cleaner in the College Sink: half the Exposure. |
| `supply:reagents` | Reagents | Doses for the Arcanist's spells and the Chaplain's censer. |
| `supply:draughts` | Draughts | Brings a member who goes down straight back up. No roll for their life. |

### Goods brought home

| ID | Name | Text |
|---|---|---|
| `good:coin` | Old coin | Old coin from before the river moved. Collectors pay for it by the purse. |
| `good:glass` | College glass | Retorts and lenses the college threw away. The glassblowers on Anvil Row buy them back. |
| `good:eel_oil` | Eel oil | Rendered from sink eels. The Mudlarks buy it for waterproofing. |
| `good:silver` | Pellam silver | Plate and candlesticks from houses that were rich two hundred years ago. |
| `good:salts` | Reagent salts | Crystals scraped from the Sink. Apothecaries buy them. |
| `good:seal` | Assay seals | Brass seals from the Assay Office's old engines. The Office pays to get them back. |
| `good:kiln_core` | Kiln core | The furnace heart of the Kiln Engine. The college pays well to get it back. |
| `good:brandy` | Bonded brandy | Brandy taken from the Quays before the duty was paid on it. |
| `good:rudd_book` | Rudd's book | Lew Rudd's ledger of who hired whom, for what and when. The watch will pay for it, and so will the people named in it. |
| `good:ore` | Silver ore | Gray rock with a shine in it, from the Kell veins. The Weighhouse assays it and pays by the sack. |
| `good:moyle_takings` | Moyle's takings | Six years of silver from the Trevick vein, in Gaffer Moyle's chest. |
| `good:pan_salt` | Pan salt | White salt boiled off the Saltfens pans and pressed into cakes. Kitchens and Saint Oda's buy it. |
| `good:tusks` | The Dean's tusks | Two yellow tusks as long as a forearm. The college buys them. |
| `good:fleece` | Fleeces | Thick, greasy fleeces from moor sheep. |
| `good:colours` | The Ninth's colors | The regiment's flag, carried at Cassel Ford and stolen by Sergeant Crewe. The Ninth will pay a great deal to get it back. |
| `good:bog_oak` | Bog oak | Oak that has lain in the mere for centuries and turned black and hard. The armorers on Anvil Row buy it for shield rims and sword grips. |
| `good:rings` | Old Gullet's rings | Rings and buckles from Old Gullet's belly, with a bishop's seal among them. |
| `good:ambergris` | Ambergris | A gray waxy lump that washes up on the Burrows. Perfumers pay a lot for it. |
| `good:salvage` | Tull's salvage | What the wreckers took off a dozen ships: mostly silver plate and cloth. |
| `good:iron` | Iron | Ore and old iron. The Forge uses it. |
| `good:leather` | Leather | Hides for the Forge and the market. |
| `good:timber` | Timber | Seasoned wood for building and the Forge. |
| `good:reagents` | Reagents | Fen plants and salts for the Stillroom. |

### Scars, habits and Sink changes

Marks a member brings home. Sink changes are tier 1 (amusing), 2 (useful) or 3 (powerful).

| ID | Name | Text |
|---|---|---|
| `scar:bad_knee` | Bad knee | Dodge −4. |
| `scar:cracked_ribs` | Cracked ribs | Max HP −4. |
| `scar:burned_hand` | Burned hand | Aim −4. |
| `scar:half_ear` | Half an ear | Worse at spotting traps and ambushes. |
| `scar:limp` | A limp | Slower in a fight. |
| `scar:stitched_brow` | Stitched brow | Their life is a little safer when they go down. |
| `scar:bite_scar` | A bite scar | Max HP −2. |
| `habit:hates_dark` | Hates the dark | Tires 2 faster in every dark room. |
| `habit:jumpy` | Jumpy | Dodge +3, but tires 1 faster each room. |
| `habit:drinks` | Drinks | Shakes off fatigue faster at the guild and heals slower. |
| `habit:rat_fear` | Can't abide rats | Aim −10 against rats. |
| `habit:sleeps_badly` | Sleeps badly | Camps clear half as much of their fatigue. |
| `habit:hums` | Hums on the march | Tires 1 slower each room. |
| `habit:steady_hands` | Steady hands | Aim +4. |
| `habit:counts_coin` | Counts the coins | Finds are worth a tenth more with them in the squad. |
| `habit:rat_hater` | Hates rats | Deals 3 more damage to rats. |
| `habit:old_hand` | Old hand at camp | Camps heal them a little more. |
| `change:violet_skin` | Violet skin (tier 1) | Seeps and the Kiln Engine do 2 less damage to them. Their skin has turned violet. |
| `change:copper_tongue` | A copper tongue (tier 1) | They can taste what a college still holds, so stills are safe for them. |
| `change:rat_smell` | Smells wrong to rats (tier 1) | Rats aim 12 worse at them. |
| `change:slow_stomach` | A slow stomach (tier 1) | A missed meal tires them half as much. |
| `change:pale_eyes` | Pale eyes (tier 2) | No aim penalty in the dark. |
| `change:thick_hide` | A thick hide (tier 2) | Armor +1. Their skin has gone thick and stiff. |
| `change:quick_blood` | Quick blood (tier 2) | Venom and bleeding stop after one round, and bandages heal them 4 more. |
| `change:deep_lungs` | Deep lungs (tier 2) | They take half the Exposure, and tire 1 slower each room. |
| `change:reagent_blood` | Reagent blood (tier 3) | Their first spell or censer in every fight costs no dose, and their weapon blows burn. |
| `change:iron_bones` | Iron bones (tier 3) | Max HP +6, and their life is much safer when they go down. |
| `change:storm_fingers` | Storm in the fingers (tier 3) | When a fight starts, a crack of storm jumps from their hands to the nearest enemy. |
| `change:sink_sense` | Sink sense (tier 3) | They can tell when something nearby is about to move: much better at spotting traps and slipping past wanderers. |
