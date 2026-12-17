# Story Bible — *Ledger & Blade*

> The single source of truth for the story. Anything marked **Canon** is established in the game and must not be contradicted. **Draft** is planned but not yet written. Update this file in the same change as any story content.

---

## 1. How the story is kept consistent

Every story change goes through these checks. None of them are optional.

1. **Facts are registered.** Every story flag lives in `src/engine/data/facts.ts` with a one-line meaning. An unregistered or misspelled fact will not compile. Facts that can't both be true are listed in `EXCLUSIVE_FACTS`.
2. **Characters are tracked.** Named characters have a status (alive / dead / gone) and an attitude toward the guild (−100 to 100). Events declare the characters in them (`npcs: [...]`) and will not fire if any of them is no longer alive.
3. **Beats are ordered.** Story beats declare what must come first (`after: [...]`) and a window of weeks. A beat can be delayed by its conditions but never fires out of order.
4. **The story checker** (`npm test`, file `tests/story.test.ts`) plays 400 games with random story choices and fails the build on:
   - a choice that leads to a node that doesn't exist;
   - text with an unfilled placeholder (`{name}`, `undefined`, `NaN`);
   - two contradictory facts being true together;
   - a beat firing early, out of order, or featuring a character who isn't alive;
   - a conversation node no playthrough can reach;
   - a fact that is read but never set, or registered but never used;
   - an event that leaves the player with no choice they can afford.
5. **The coverage report** (`npm run story` → `docs/reports/story-coverage.md`) shows when each beat really fires, how often each branch is taken, and how story arcs resolve.
6. **Sample playthroughs** (`npm run playthroughs` → `docs/playthroughs/`) are full games written out as a player would read them. They're the final check on whether the story reads well.
7. **The story document** (`npm run story-export` → `docs/story/all-writing.md`) lists all the game's writing by thread, with each scene's triggers and the facts that link it to later scenes. The owner's editable copy, and how their comments come back into the code, are described in `docs/story/README.md`.
8. **Every path** (`npm run paths` → `docs/reports/story-paths.md` and `.json`) walks every choice, check result and story-contract ending in every scene, follows the facts each sets across the thread, and groups the combinations by the facts later content reads. The `story-path-auditor` agent reads it and judges each path; its findings go to `docs/reports/path-audit-<scope>.md`.
9. **Plain words** (`npm run style`): a banned term from the decided list (`scripts/plain-words.ts`, §2 "Plain names") in player text fails `npm run check`. The `plain-words-reviewer` agent checks the rest of §7 by hand, and that every proper noun is introduced plainly where a player first meets it.

**Structure rule: braided, not tree-shaped.** Choices split the story, but each act rejoins at a small number of key beats. Those beats read the state of the world (facts, the Debt clocks, faction standing, character attitudes) and change their text and options to match. This keeps the number of branches manageable while choices still clearly matter.

---

## 2. Canon: the world

### Plain names (Canon from v0.18.1)

The owner's playtest notes 18–24 (2026-12-03) asked for plain words a new player already knows. The display text changed. Internal ids (faction `weighhouse` and `exchequer`, resource `crowns`, clock `arrears`, event `charter`, fact names) did not, so saves are unaffected.

| Old term | Display term now | Introduced to the player as |
|---|---|---|
| crowns (money) | **silver** ("200 silver") | the coin icon's label; "the Crown" stays as the name of the government |
| the Weighhouse | **the lender** (faction name "The lender", short "Lender") | "the lender, a group of merchants who lent you the money for the hall" |
| the Exchequer | **the Treasury** | "the Treasury, the Crown office that runs the realm's money and issues guild licenses" |
| charter / chartered | **guild license** / licensed | — |
| arrears (clock) | **late payments** | "how far behind the Crown is on its payments to the bank" |
| quarter-day | **the Crown's payment day** ("The Crown's Payment Day" in titles) | owner's choice (2026-12-04) over "payday", which read as the guild's wage day |
| the Kell | **the Kell mines** | — |
| the Crown Penny | **the Crown's coins** / the silver penny | — |
| the guild's treasury | **your silver** ("your silver 200 → 150") | avoids a clash with the Treasury |
| the Hobbs (first mention) | **Hobb & Daughters, a rival guild** | "the Hobbs" is fine once they're introduced |
| Ostrander's (first mention) | **Ostrander's, the foreign bank the Crown owes** | |
| Saint Oda's (first mention) | **Saint Oda's, the hospital church by the river gate** | |
| the Mudlarks (first mention) | **the Mudlarks, the scavengers and smugglers who work the river flats** | |
| the Lower Town (start screen) | **the Lower Town, the poor district below the city walls** | |
| the Council | **the city council**, which votes on new laws called decrees | |
| the Sink fever (Brune's first scene) | **the fever** | the Sink is named on expeditions, where the player sees it |
| the Reagents Charter (a law) | **the Reagents Act** | avoids a clash with guild license |
| the Assay Office (first mention) | **the Assay Office, which licenses magic in Varrow** | |
| the Fourteen (Aske's first scene) | **the Fourteen, the noble families who founded Varrow** | |
| the Ninth (Mayne's first scene) | **the Ninth, a royal regiment disbanded after the war that now works for hire** | |
| Pellam (early contracts) | **Old Pellam, the first town buried under the Lower Town** | |
| the Porters' Fraternity (week-1 board) | **the porters of the Lower Town** | |
| Coster, Fenn (early Dates) | **the lender**, **the Lord Treasurer** | named only once the player has met them (the first Date's "who" is "The lender's clerk") |
| Cassel Ford (Gil's pension job, street talk) | **Cassel Ford, the battle that lost the war** | as in Mayne's first scene |
| the Copper Kettle (where no drinking is shown) | **the Copper Kettle tavern** | |
| Harrowmere (a member's letter from home) | **the lake town of Harrowmere** | |
| Port Anselm (Vorn, weeks 2–3) | **Port Anselm** in full, never "Anselm" alone before the silver job | |

Each name is introduced once, the first time the player can meet it, with what it is. Names of real characters and places stay once introduced.

- **The Debt (Canon).** Twenty-two years ago King Aldric's army lost the war at **Cassel Ford**. The peace treaty obliges the realm to repay roughly **four million silver** to **Ostrander's**, a foreign bank that financed the victors. It is paid in quarterly installments. If the Crown misses a payment, the treaty lets the bank **collect however it likes**: seize tolls, close the river, call in collateral.
- **The Crown's payment day (Canon from v0.20.1).** From year two, the last week of each season is the Crown's payment day. The Treasury pays the bank if Late payments is below 62 (Late payments and Coin Trust improve) and misses otherwise (Leverage and Unrest rise). Each is a dispatch. From the first week of year two the Treasury also charges every licensed guild weekly **license dues** toward the debt, a share of the silver the guild holds above a floor. Numbers are in `core/tuning.ts`. Act II's payment days (`docs/design/ARC.md` M3) build on this rule.
- **What has been sold already (Canon):** the royal forests, the river tolls (now Ostrander's), most of the royal plate, the Treasury's tapestries.
- **Varrow (Canon):** the capital. A river port with a chain across the river where tolls are collected. The **Lower Town** lies below the walls: docks, porters, small trades. **Anvil Row** has the armorers, **Tallow Street** has the guild's hall, and the **Copper Kettle** is a tavern.
- **Places (Canon):** Old Pellam (the buried first town under the Lower Town, §5d), Drover's Road (cattle road, hills east), Harrowmere (lake town with an old bridge), Kell Mines (silver, partly flooded), the Saltfens (estuary marshes, reagents, fever), Port Anselm (coast; Ostrander's ships take the Crown's silver here), Wenmouth ford (on the road to Anselm), and **the green** below the walls, where fairs and the Crown's muster are held.
- **Magic (Canon):** common, and practiced like a science or trade. It is studied at **the college**, licensed by the **Assay Office**, sold by the dose (reagents), and keyed to elements: fire, frost, storm, radiant, shadow. It is powerful but never free. **There is no supernatural plot.** Magic is part of the economy, not a mystery.
- **Licensed guilds (Canon, from the prologue):** the treaty also cut the Crown's regiments to almost nothing (the Ninth were disbanded under its article nine). The work soldiers used to do is let out by the job to anyone holding a Treasury guild license: chasing debts, guarding the Crown's silver, clearing Old Pellam, and whatever the bank, the Crown, the lender or the Lower Town will pay for. Most new guilds fold before their first loan is paid off.
- **Tone (Canon):** in between. Grounded, human-scale politics and money; morally gray choices; dry humor. Nobody is purely evil. The bank is doing what banks do.

## 3. Factions and their positions on the Debt (Canon)

| Faction | Position on the Debt |
|---|---|
| The Treasury | Must keep paying without losing the realm; squeezes everyone to do it. |
| The lender | Merchants; split. Some act as Ostrander's local agents. They hold the guild's 800-silver loan. |
| Ostrander's | It is the Debt. Wants repayment, and the right to write the next treaty. |
| The Lower Town | Pays the taxes that service the debt; close to riot. |
| Saint Oda's | Hospital church that runs the almshouse and fever ward. Preaches against usury and takes the bank's donations to buy firewood. Known once you meet Sister Brune. |
| The Fourteen | Founding noble families whose castles are the bank's collateral. Known once you meet Lady Aske. |
| The Mudlarks | River scavengers and smugglers who go round the bank's toll chain. Known once you meet Wenna Pask. |

**The Council of Varrow (Canon):** nine seats. The Treasury holds 3 (Crown officers), the lender 2 (merchant aldermen), Ostrander's 2 (seats bought with debt, a sore point in the city), and the Lower Town 2 (porters and trades). It meets every season.

**Seats change hands (Canon from v0.21.0; docs/design/ARC.md §4).** The nine seats always add up to nine. The Fourteen can buy Ostrander's two seats (Act II, *The Fourteen Split*). Saint Oda's can take one of the Treasury's seats, but only if the Council taxes the households and the church agrees to bless the tax. The Mudlarks never sit: Pask wants a city where the chain doesn't matter, and a seat that votes the tolls would contradict her. If the Council sells what the Crown owns, one Treasury seat goes to Ostrander's. Empty seats don't vote. After *An Audit of the Bought Seats* passes, Ostrander's seats don't vote on the Crown's debt.

**The Crown's Answer (Canon mechanic from v0.21.0; the scenes come in act2-2 to act2-5).** The summer vote of year two (posted week 67, voted at the end of week 72) has one item with four options, shown as plain phrases: *Sell what the Crown still owns*, *Tax every household in Varrow*, *Put less silver in the penny*, *Stop paying the bank*. Each seat-holder starts where Act I and Act II left it (ARC §1.2). The guild backs one answer and lobbies with Influence only, one seat-holder a week, at 3, 5 and 7 Influence per step on the same holder. Some holders won't vote for some answers: the lender won't put less silver in its own coin, the Lower Town won't tax itself, and Ostrander's only votes to sell. Hobb & Daughters lobby for the sale. A tie goes to the Treasury's choice. Left alone, the Council sells.

**Year two's new decrees (Canon from v0.21.0):** *An Audit of the Bought Seats* (the Lower Town; always on the spring agenda of year two while Ostrander's holds seats), *The Act Against Strikes* (the lender; on the agenda in year two until the porters' strike, from v0.21.2), *Sale of the Crown Mills* (Ostrander's; Fenn then leans toward selling). *The Chain Levy* waits for Act III. The Fourteen vote against anything that taxes land or helps the bank; Saint Oda's votes for the Bread Dole and the Usury Cap and against Collectors' Licenses, the Grain Levy and the Act Against Strikes.

**Rivals (Canon):**
- **Hobb & Daughters**, a family firm of debt collectors on retainer to the bank. Active from the start.
- **The Ninth**, a royal regiment disbanded under article nine of the treaty and paid off in silver pennies, now a free company. Active once Captain Mayne arrives.
- **The Assay Office**, which licenses every reagent, focus and enchantment and tests the silver in the silver penny. Active once Master Assayer Plaice visits.

Saint Oda's, the Fourteen and the Mudlarks start with no Council seats (see above for how the Fourteen and Saint Oda's can gain them).

## 3b. Starts, Legends and wars (Canon)

- **Starts.** The backer and circumstances are canon for that campaign only (`src/engine/data/starts.ts`). Scenes may react to them but must work for every start. The story checker plays many seeds, so every combination is exercised.
- **Backers have a story (Canon from v0.19.0).** Whoever paid for the guild license comes back in three or four beats over the first half year, in that start only (§5e). Each backer's last beat pays off the earlier choices.
- **Legends** are named by the street in the `legend_named` scene (`QUEUED_EVENTS` in `cast.ts`). Feats are written as "how {first} ..." so they can be dropped into street talk.
- **Named characters can die in a guild war:** Marta, Isbet, Mayne and Plaice. Any beat that needs a dead character does not fire (`npcs` on `EventDef`). Write later beats so they still make sense if one of them is gone, and give the rival a successor or an ending (`afterLeaderDies` in `war.ts`). Marta dead: Isbet runs the firm (more aggressive; after `isbet_pact` she keeps the river pact, which is her own, and the dispatch says so). Isbet dead: Marta buries her and buys crossbows (fully aggressive). Both dead: the firm closes and the share ends. Mayne dead: the Ninth break up. Plaice dead: the Office is dormant for 12 weeks, then a new Master Assayer arrives already feuding with the guild (feud 40). Street talk and Jory's remarks that name a character check that they are alive.
- **Feuds fade.** Every feud cools week by week, and a stage once reached holds only until the feud is clearly below its line (see `docs/DESIGN.md`, guild wars). No scene, Codex entry or street-talk line should say a rivalry is permanent; a killing is the only thing that changes a rival for good.

## 4. Cast

Every faction and rival has a face. The backers' people (marked —) are named in text only: they are not tracked characters, cannot die and have no attitude score; their facts carry their thread. Each character has a want that is reasonable from their side, a register of their own, and a thread of scenes that react to earlier choices. Full voice notes: `docs/CAST-PROPOSAL.md`.

| Id | Character | Who they are | Voice | Canon so far |
|---|---|---|---|---|
| `vorn` | **Factor Maelis Vorn**, Ostrander's | Runs the bank's office on Quay Street | Clipped and practical; honest in a way that is not the same as being on your side | Offers bank work. May let slip the bank wants to write the next treaty. Visits about the silver's timing (*Vorn Asks About the Silver*). Offers to pay 200 silver of your loan to the lender in return for first call on your time (*An Offer from the Bank*); this is a favor owed, not a bank loan. Calls that favor in, or pays, for silence about the treaty or for the guild's voice for the sale (*The Next Treaty*, §5f). Sits behind the bank's members at the vote on the Crown's Answer; her words can be read into the record (§5g). |
| `fenn` | **Lord Treasurer Aubrey Fenn**, Treasury | Runs the Treasury | Tired and polite; apologizes before asking | Commissions the Crown's silver. Writes after the bread riot. Asks you to sell the last tapestry, the Siege of Carrow. Tells the guild the Crown can't pay next year, names the four answers and asks for a count of the bonded stores (*The Crown Can't Pay*, §5f). Asks the guild's advice on the Treasury's vote if he trusts it, or says how the Treasury will vote (*Fenn Asks What You Would Do*, §5g). |
| `marta` | **Marta Hobb**, Hobb & Daughters | Head of the firm for thirty years | Chatty and folksy; remembers your members' mothers | Offers to buy a quarter share. Sends a cake when a member reaches level 3. Ill from the winter of year one; asks the guild which daughter should run the firm (*Marta Asks a Question*, §5f). |
| `ferrers` | **Lord Simon Ferrers**, the Fourteen (tracked from v0.21.2; the owner's pick) | Leads the families who would rather pay the bank than lose their land | Formal and proud; talks about land and what a family owes its tenants | Named by Aske in *The Fourteen Split*, or comes himself after `aske_betrayed` and asks the guild to vouch for the families' payments to the bank (§5g). |
| `isbet` | **Isbet Hobb** | Marta's eldest daughter and heir | Says little, mostly numbers | Offers a private split of the river work behind Marta's back. Audits the share and offers to sell it back. Marta's heir unless the guild names Wren (§5f); then she will work for the bank. *(Draft: her own scenes from Act II part C.)* |
| `wren` | **Wren Hobb** | Marta's younger daughter (tracked from v0.21.1) | Not yet heard speaking; Marta describes her as the one who gives families time to pay | Introduced in *Marta Asks a Question*. Runs the firm from year two (scene 53, weeks 76–90) after `heir_wren` (act2-5). Not a war target until she runs the firm. |
| `dagny` | **Dagny Fell**, Porters' Fraternity | Carrier with a cargo hook on her belt | Blunt; doesn't say thank you | Meets the guild at the bread riot, or comes to the hall about her brother Ansel; how the guild handled the riot sets how she starts. Sends dock news once Ansel is out. Asks the guild onto the porters' picket (*The Porters Stop Work*, §5g); never deals with a guild that broke the strike. |
| `coster` | **Alderman Piet Coster**, Lender | Master of the city scales; holds your loan | Fussy and exact; brings his own brass balance | Offers to cut the loan if you prove Hesketh's short weights. Takes the bank's loan offer personally. Tied by the river strongbox to an insurance fraud. Sells the lender's two votes on the Crown's Answer to the bank; the guild can ruin him, own him or leave him (§5g). |
| `brune` | **Sister Agathe Brune**, Saint Oda's | Almoner of the almshouse | Brisk; God in passing, firewood in detail | Needs fever salts from the Saltfens. Asks your advice about the bank's donation. Can speak at the vote on the Crown's Answer after the salts came home (§5g). |
| `pask` | **Wenna Pask**, Mudlarks | Runs the low-tide market on the river flats | Quick and funny; never answers directly | Offers a route round the toll chain. Shows you what was in the river strongbox. Brings the bank's receipt for Coster's debts (§5g). |
| `mayne` | **Captain Rufus Mayne**, the Ninth | Was a sergeant at Cassel Ford | Loud, friendly, always recruiting | Tries to hire your best fighter. Knows any Cassel Ford veteran in your roster. Comes to the hall for the Ninth's colors if a squad brings them home (*The Ninth's Colors*, §5d). |
| `plaice` | **Master Assayer Corwin Plaice**, Assay Office | Licenses all magic in Varrow | Pedantic and patient; quotes clauses | Inspects the guild and offers a license. |
| `aske` | **Lady Honora Aske**, the Fourteen | Head of a founding family; castle pledged to the bank | Charming and careless with money | Asks you to move the family silver before the assessors arrive. Wants the Fourteen to buy the bank's two Council seats, and can speak for the families at the vote (§5g). |
| — | **Gil Hendry**, the old soldiers (backer) | One of the four old soldiers who paid for the guild license; was a quartermaster sergeant in the Ninth | Orderly and short; talks about money as pay and stores | Asks to see the books; brings the Treasury's pension job; comes for the half-year settlement (§5e). |
| — | **Tobin Moss**, the old soldiers (backer) | Another of the four | Warm; asks for others, never for himself | Brings an old comrade from the Copper Kettle who needs work (§5e). Comes alone in §5f after `vets_shut`. |
| — | **Matthias Orme**, the wool merchant (backer) | Wool merchant who paid for the guild license; sits on the lender's board | Smooth; puts everything as a favor owed or paid | Wants first call on the guild; sends you to collect from a dyer, Elsie Varley; speaks at the lender's half-year board (§5e). Offers the lender's two votes on the Crown's Answer (§5f). Brings the guild the bank's letter about Coster's votes (§5g). |
| — | **Nan Tolley**, the Lower Town co-op (backer) | Rope-maker on the river steps; keeps the co-op's money box | Careful with money; speaks for "us" | Asks what the co-op's money bought; calls you to the river steps against the bank's collectors; chairs the co-op's meeting at the Copper Kettle (§5e). Collects a strike fund against a household tax (§5f). |
| — | **Mirela Dask**, the Arcanists (backer) | One of the two Arcanists the college expelled over the stillroom fire | Precise and impatient; talks in tests and proof | Wants to prove the college's own reagents caused the fire, or brews for the guild (§5e). Proves the Treasury's new pennies are already light (§5f). |
| — | **Amos Kettering**, the Arcanists (backer) | The other expelled Arcanist | Cheerful and short of money | Summoned by the Assay Office for selling reagents without a license (§5e). |
| `jory` | **Jory Abbot**, the guild | The hall's clerk through three guildmasters | Plain; gives advice only as remarks. He may say plainly how serious the risks are, but never coaches | Shows a new guildmaster round the hall in `charter` (wages, the loan, the empty notice board). Remarks in the week report ("In the hall"). Asks how to record the dead. |


---

## 5. Act I: The First Collection (Canon)

Weeks are windows. A beat fires on a random week inside its window, or at the end of it, once its prerequisites have fired and its conditions are met.

| # | Beat | Window | After | Condition | Characters |
|---|---|---|---|---|---|
| 1 | `charter` A Guild License and a Debt | 1 | — | — | Jory |
| 2 | `ostrander_agent` A Visitor from Ostrander's | 2–3 | — | — | Vorn |
| 3 | `coster_interest` The Man with the Scales | 3–5 | — | — | Coster |
| 4 | `hobbs_arrive` Hobb & Daughters | 4–6 | 2 | — | Marta, Isbet |
| 5 | `bread_riot` Bread and Stones | 5–7 | — | Unrest ≥ 31 or week ≥ 7 | Dagny |
| 6 | `silver_summons` Summoned to the Treasury | 7–9 | 2 | — | Fenn |
| 7 | `pask_chain` Under the Chain | 6–10 | — | — | Pask |
| 8 | `brune_salts` Fever Salts | 8–11 | — | — | Brune |
| 9 | `mayne_offer` An Offer for Your Best | 10–14 | — | An idle fighter or senior member | Mayne |
| 10 | `vorn_board` Vorn Asks About the Silver | 8–14 | 2, 6 | Silver accepted and the convoy still on the board (no squad has left with it) | Vorn |
| 11 | `dagny_brother` Dagny Asks | 11–15 | 5 | — (every riot outcome; she introduces herself if the guild hasn't met her) | Dagny |
| 12 | `isbet_kettle` The Copper Kettle | 12–16 | 4 | — | Isbet (Marta must be alive: the scene is about going behind her back) |
| 13 | `quarter_day` The Crown's Payment Day | 9–18 | 6 | The silver's fate is known | (varies) |
| 14 | `plaice_inspection` Clause Eleven | 12–18 | — | — | Plaice |
| 15 | `fenn_tapestry` The Last Tapestry | 15–20 | 13 | — | Fenn |
| 16 | `aske_plate` The Family Silver | 17–22 | 13 | — | Aske |
| 17 | `act1_slice_end` Half a Year | 22–26 | 13, 15, 16 | No Act I story job (Hesketh's weights, the salts, Ansel, the tapestry, the Aske silver) on the board or on the road, or week 32; it may slip a few weeks | — |

Only one beat fires a week. Beats whose window closes first are checked first (`STORY_EVENTS` is sorted by window end).

**The opening (Canon from v0.15.0).** Before the first new guild on a device, the player reads the **prologue** (`data/prologue.ts`, four pages: the Debt, Varrow, the guilds, your guild). It is the narrator's, so it may say what any Varrow resident knows (§6b); it can be skipped and read again from the title and start screens. Beat 1, `charter`, is then a short walk round the hall with Jory: the people and their wages, the strongbox and the loan, the empty notice board, and the last of the coin (the original three starting choices). Each step can be cut short, and every step but the last says in its detail line which tab holds what was just shown. Jory's lines stay remarks, not instructions; the narrator carries the few lines of how-to. He may voice how serious the risks are (on the notice board: "Try to get them ready so they all make it back home.", the owner's line from v0.16.1), but he never coaches. Who paid for what (Canon from v0.15.2): the backer paid for the guild license; the lender loan paid for the hall, the first wages and the sign (the merchant backer is himself a Lender man). The backer's line in `charter` says who paid for the guild license. Since v0.18.1 the scene says the guild owes the lender, "a group of merchants who lent you the money for the hall", and the merchant backer's line is "One of those merchants, a wool merchant, paid for the license.". The Treasury clerk who brought the license is cut; Jory is the only person in the scene. With the college backers, the free-Arcanist start choice is a second Arcanist, since one is already on the roster.

### Branches and the facts they set

- **1. Charter.** No exposition about the world (the prologue and the Codex carry that). Jory offers a walk round the hall (`people` → `loan` → `board` → `start`), or the player skips to `start`; each step can be cut short to `start`, and the walk sets no facts. Jory's lines read the guild's own numbers (the living members, their weekly wages, the loan's principal, first payment and due week) so they are right for every backer. In `start`, choose: arm the guild (`start_arms`), a free Arcanist, or +80 silver.
- **2. Vorn.** Show her the door (bank −10, Lower Town +6, Vorn −15), or hear her out. You can ask about the people collected from (`vorn_q_people`, Lower Town +2), about the Hobbs (`vorn_q_hobbs`, +1 Intel), and what the bank wants (Guile check: `vorn_slip` on success, `vorn_q_want` on failure). Then the terms: work for the bank (`ostranders_open`, Vorn +15), case by case (`ostranders_open`, Vorn +5), or not today (Vorn −5). Not today can be undone later by courting Ostrander's from the Realm screen, which also sets `ostranders_open`.
- **4. Marta.** Her greeting changes if bank standing ≥ 8. Choices: refuse; or ask the terms, then sell the share (`hobbs_share`: 25% of contract pay goes to her, but none from an operation against the Hobbs themselves, the Hobbs compete far less, Marta +15), refuse, or humiliate her (Guile check; Hobbs grow more aggressive either way. If it lands, the feud rises by 25, which is enough to make it a feud at once; if Marta laughs it off, it rises by 15).
- **5. Riot.** Feed them (8 supplies) or pay the bakers (35 silver) → meet Dagny (`met_dagny`) → her ears (`dagny_contact`: occasional Intel tips) or nothing (`dagny_friend`, Lower Town +4). Or take the Treasury's purse → hold the line without blood (Endurance check; a failure also sets `riot_broken`, and its text says porters were hurt as the guild cleared the square) or break the crowd. Or bar the doors (`riot_barred`, from v0.19.4).
- **6. Fenn.** You can ask who knows the route (`fenn_route`: reveals a convoy danger when you accept), pass on what Vorn let slip if you learned it (`vorn_slip` → `fenn_stakes`: Fenn +15, Influence +2), ask the pay (`fenn_pay`), then haggle (Guile check: `silver_bonus` +60, or `fenn_haggled`). Then accept (`silver_accepted`, adds the story contract) or decline (`silver_declined`; Hobb & Daughters carry it, Fenn −15).
- **The Crown's Last Silver** (story contract, threat 4, Port Anselm). Success sets `silver_delivered` (Late payments −15). Failure sets `silver_lost` (Late payments +12; the Crown defaults). Letting it expire sets `silver_abandoned` and `silver_lost`: the Treasury's own guard took the wagons as far as Wenmouth ford and waited there for the guild until the ships had sailed, then took the silver back to the vault and went home.
- **13. The Crown's Payment Day (`quarter_day`): the act's braid point.** One of three versions:
  - *Delivered:* Fenn offers a purse, a writ of good conduct (Heat −20), or a seat at the Treasury table (`fenn_ally`, Influence +4).
  - *Lost or abandoned:* the first default in 22 years. Vorn sends for you: serve the bank, swear to the Lower Town, or stay out. Her note recalls the warning she gave (`vorn_honest`); after `vorn_told` the narrator says she may have passed the date on, except when the convoy was abandoned, since no squad went.
  - *Declined:* the Hobbs delivered it, lighter than it left. You can spend 3 Intel to prove they skimmed (`hobbs_skim_proved`: Fenn says so in *The Last Tapestry*). The criers praise Marta only while she is alive, otherwise the firm.
  - After `vorn_misled` (a successful lie in beat 10), the delivered version adds that Vorn's factor at Anselm waited for the wagons a week too late.

- **3. Coster.** Ask about Hesketh's buyers (+1 Intel). Take the job (`coster_job`, story contract *Short Weight at Hesketh's*: success `weights_exposed`, Lender +6, Lower Town +4, loan −40; failure or expiry `weights_failed`), haggle (Guile: `coster_terms`, loan −20 now), or decline.
- **7. Pask.** Buy through her (`met_mudlarks`, `pask_deal`: Mudlarks +22, Heat +4), buy one cartload, report her (`pask_reported`: Mudlarks −30, which brings thefts), or say no. Her opening line changes with how you handled the riot (`riot_fed`, `riot_broken`).
- **8. Brune.** Fetch the salts (`met_oda`, story contract *Salts for Saint Oda's*: `salts_delivered` / `salts_failed`), give 40 silver, or refuse. You can ask about the bank's donations (`brune_q_bank`).
- **9. Mayne.** Picks your most senior idle fighter. Ask about the Ninth (`mayne_q_ford`). Match his offer (wage +2), let the member decide (they leave if loyalty < 50), or hold them to contract. Any choice sets `ninth_active`.
- **10. Vorn asks about the silver.** She comes only while the convoy is still on the board (from v0.19.4: the first audit found her asking when the wagons leave after they had left in 64% of firings), usually the week after the guild accepts it. Tell her the convoy's timing (`vorn_told`: the convoy gains a Soldiers danger), lie (Guile; success sets `vorn_misled`), ask whether the bank wants it to fail (needs `vorn_slip` or `vorn_q_want`; sets `vorn_honest`, reveals a convoy danger), or refuse.
- **11. Dagny.** From v0.19.4 she comes after every riot outcome (before, three of the four ended her thread, and 210 of 400 games never met her). A guild that fed the crowd knows her already. Any other guild meets her here (`met_dagny`), and she starts warmer or colder by how it handled the riot: after `riot_held` she asks because the porters noticed nobody got hurt (Dagny +10 on top of the choice); after `riot_broken` she wants the people who broke heads (−15); after `riot_barred` she asks anyway, because the other guilds want more than she can pay (−10). The cold openings close with "Get him out and we're square" and "I didn't expect anything else from you". Freeing Ansel, by contract or fine, makes her send dock news (*Word from the Docks*), so "I owe you" is paid (after a cold opening she still sends it: getting Ansel out is what squares them). Ansel goes "when the next cart of prisoners leaves for the galleys at Port Anselm", which fits the job's six weeks on the board. Take the story contract *Ansel Fell at the Chain* (`ansel_freed` / `ansel_lost`), ask Pask for the chain-house plan (needs `pask_deal`), pay his fine (−90 silver, `ansel_freed`), or refuse (her dock tips stop: clears `dagny_contact`; Ansel goes to the galleys, `ansel_lost` and `dagny_refused`, which Half a Year reads).
- **12. Isbet.** Agree to the split (`isbet_pact`: the Hobbs contest far less river work) or tell Marta (`isbet_betrayed`).
- **14. Plaice.** Buy the license (`assay_licensed`), bribe him (Guile), have the Treasury stay it (Influence), or take your chances. Any choice sets `assay_active`.
- **15. Fenn's tapestry.** Opening changes with the silver's fate. Carry it to Harrowmere (story contract: `tapestry_sold` / `tapestry_lost`), pay the Crown 150 and hang it in your hall (`tapestry_bought`; a purchase, never repaid), or refuse.
- **16. Aske.** Move the silver (`met_fourteen`, illegal story contract: `aske_plate_saved` / `aske_plate_lost`), tell the assessors (`aske_betrayed`), or stay out.
- **17. Half a Year.** Summarizes the silver and the other threads that resolved. Every Act I outcome has a line here, including the ones nothing else reacts to: `silver_abandoned` (the Crown's wagons waited at Wenmouth ford for an escort that never came), `fenn_ally` (the guild sits at the Treasury's table on Thursdays), `weights_failed`, `isbet_betrayed` (Isbet avoids the Copper Kettle when your people are there; only while she is alive), `tapestry_sold`, `tapestry_lost` and `aske_plate_lost`. It waits until every Act I story job the guild took has come home or run out (v0.19.4), so each has its result here; by week 32 it stops waiting so Act II can start, and names any job still open. After `aske_betrayed`, Lady Aske tells the other families the guild told the bank's assessors about her silver. After `coster_squeezed`, Coster avoids your people.

**Follow-ups** (random events that fire once, when their conditions hold): `marta_cake` (a member reaches level 3; the card depends on Marta's attitude; never while the Hobbs are at open war with the guild), `hobbs_audit` (`hobbs_share`: buy it back for 250; needs Marta and Isbet alive, since Isbet speaks for her mother), `coster_bank` (`bank_paid_loan`, not `coster_squeezed`), `pask_strongbox` (met Pask, not reported: buy `coster_ledger`), `coster_page` (`coster_ledger`: lean on him for loan −150 (+150 silver once the loan is paid off) or sell the page to Vorn (both `coster_squeezed`), or expose him (`coster_exposed`), `brune_donation` (met Brune and bank work open; she mentions the salts, delivered or failed), `fenn_letter` (text depends on the riot flags), `jory_page` (after the first death: hang the names, `roll_names_hung`, or strike them through, `roll_struck`; after a later death the trip report and Jory's remark in the week report follow the choice). `bank_offer` (Ostrander's ≥ 15, at least 200 owed, and not taken before: Vorn pays 200 of the loan to the lender for first call on the guild's time; no bank loan is created). `volunteer` (Lower Town ≥ 10 and room in the hall: a Lower Town Born kid who can't arrive a veteran, a drunkard or greedy).

**Story contracts** carry their own outcome facts (`successFlag`, `failFlag`, `expireFlags` in `contracts.ts`), so a contract that is accepted and never sent still resolves the story.

### Plain-writing pass (v0.18.0)

Every scene was rewritten to §7's plain-writing rules. The beats, choices, effects and facts are unchanged except where listed here.

- **Vorn's spelling is gone.** `ostrander_agent` opens "You catch her reading the notice board." She no longer corrects the board, and the fact `vorn_fixed_board` is retired (an old save may still carry it; nothing reads it). Beat 10 is now *Vorn Asks About the Silver*, with one greeting for everyone. The dog and the clerk-reading-a-date line are cut.
- **Cut as flavor, with no story effect:** Marta's cake in The Crown's Payment Day; the bench, the gatekeeper and other random-event asides; Aske's hem and the carriage horse; Brune's chairs and cold hands; Pask's boots and bell (she still offers tea); Coster's velvet box; Plaice's satchel and the extra crown for the wax (the effects never charged it); Mayne's cuff; Fenn's "no title" sign-off; Jory's ink remark.
- **Said plainly now:** the bread riot breaks up once people have bread; the peddler's focus is "probably stolen"; Half a Year's `tapestry_lost` line says the Siege of Carrow is gone and the Crown got little or nothing for it, and `aske_plate_lost` says Aske has lost her silver and blames the assessors (both lines hold whether the contract failed on the road or expired unsent), and `isbet_pact` says Isbet is keeping to the pact. Telling Marta (`isbet_betrayed`) has Isbet stop going to the Copper Kettle when your people are there, matching Half a Year; she still speaks to you in *Isbet Checks the Books*. Pask's answers to "why us" are questions, which keeps her register.
- **Small corrections to match the game:** returning the Ninth's colors has the Ninth drink to your guild (the old line had three of them ask to join, which never happened); hanging them has Mayne sound out two of your people (the Ninth grow more aggressive). Coster's "You'll have your forty-eight" is now "We'll pay on time", since the amount varies with the start.
- **Story contracts:** descriptions say who wants what done and why (`bread_convoy` is the model). `false_weights`'s expire title is "Hesketh replaced his measures". `last_tapestry` names Fenn as the seller.

### First path audit: fixes (v0.19.4)

The first `story-path-auditor` run (`docs/reports/path-audit-*.md`) reported 55 findings that were not fixed at the time. v0.19.4 fixes most of them; `docs/reports/path-audit-after-fixes.md` lists each one and the reason for any left open. The story changes, besides those recorded in the beat entries above:
- *Hobb & Daughters*: Marta names the 150 silver herself. *The Copper Kettle* no longer warns "Marta must not find out", since nothing in the game checks it.
- *Clause Eleven*: the license "costs sixty silver" (it was "a year", and never came due again).
- *An Offer for Your Best*: asking about the Ninth gives +1 Intel.
- *A Mudlark Informant*: names Marta only while she is alive.
- *A Matter of Wages*: a member with no contracts makes no claim to have bled for the guild; once the Hobbs have closed the comparison is the Ninth, or the porters on the docks.
- *A Letter from Home*: the mother lives "at home", not always in Harrowmere.
- *Bad Nights*: only a member who was in the guild when the dead member died, and only a Chaplain who is at home.

### Facts that can never be true together

See `EXCLUSIVE_FACTS` in `facts.ts`. Besides the silver pairs: the four riot outcomes (`riot_fed`, `riot_held`, `riot_broken`, `riot_barred`), `vorn_told`/`vorn_misled`/`vorn_honest`, `coster_exposed`/`coster_squeezed`, `roll_names_hung`/`roll_struck`, `weights_exposed`/`weights_failed`, `pask_deal`/`pask_reported`, `salts_delivered`/`salts_failed`, `isbet_pact`/`isbet_betrayed`, `ansel_freed`/`ansel_lost`, the three tapestry outcomes and the three Aske outcomes.
`silver_delivered` ⟂ `silver_lost` · `silver_delivered` ⟂ `silver_declined` · `silver_accepted` ⟂ `silver_declined` · `silver_bonus` ⟂ `fenn_haggled` · `vorn_slip` ⟂ `vorn_q_want` · `dagny_contact` ⟂ `dagny_friend`

---

## 5b. Field decisions: door scenes (Canon)

Not story beats: they fire **at the door of an expedition**, as a squad sets out for a distant site (one with road weeks; never Varrow or Old Pellam), before the trip is sealed (`src/engine/data/field.ts`). Each one is news brought to the yard on Tallow Street as the squad gets ready, by a carter, a stable boy or someone who came that way, and the choice is the last order the squad gets. Once a squad is through the door nobody can send it orders, so there is no arrival report any more.

**Tense (Canon from v0.19.4).** The scene's text is news, in the present, about what the messenger saw. A choice's result says what the squad was ordered to do ("The squad sets out to ford the river, roped together."), never what happened down the road. A check that plays out on the road shows its odds and "The trip log will say how it went", not Success or Failure; its outcome is a line in the trip log (`log`), written in the past tense. The effect lines that would give the outcome away ("X was hurt", a Heat change) are held back too. A check that is settled in the yard, such as talking the deserter round, keeps its own failure text and reads as usual. The first audit found results describing fords, ambushes and bonuses days down the road while the squad was still in the yard.

There are ten: *The Bridge Is Out*, *A Deserter at the Door*, *Watched*, *A Local Guide*, *A Wounded Carter*, *Hobb's People Are Packing*, *The Weather Turns*, *Fresh Tracks*, and two that pay off Act I outcomes and fire once a game:
  - *The Crown's Wagons* (`silver_abandoned`, a squad bound for Port Anselm): the Crown's empty wagons are still at Wenmouth ford, with a Treasury clerk living in one because nobody told him to come back. Bringing him home: Treasury +3, Fenn's attitude up, the squad a little more tired.
  - *A Treasury Writ* (`fenn_ally`): Fenn sends a writ letting the squad change horses at the Crown's post-houses. Taking it: the squad arrives fresher, Lower Town −2 for riding with the Crown's colors.

**Every door scene ends with "Call them back"** (Canon from v0.19.3, main's call extrapolating the owner's taste for numbers that help decisions). It keeps the squad home by Call off's rules: their pack returns to the stores and the job goes back on the board while it's open. Each member loses 3 morale; the yard's Call off, used before any door scene fires, costs nothing. The squad brings no report and the patron's standing is unchanged. A story contract that goes back on the board still resolves through its own `successFlag`, `failFlag` and `expireFlags`, and a contested job goes back still contested. Calling back doesn't use up *The Crown's Wagons* or *A Treasury Writ*, which fire once a game: either can come up on a later trip (other door scenes keep their usual cooldown). When one does, its opening says it's the same news again ("The Treasury clerk is back with the same request."), and its choices are the same. In *Hobb's People Are Packing*, calling back gives Hobb & Daughters the job: it leaves the board and they gain 1 renown and a job won, as when they take a job about to expire. Where someone is left in the yard, the result line says what they do: the carter limps off to find help at the market, the deserter goes back the way he came, the Treasury clerk takes the writ back to the Treasury, and in *The Crown's Wagons* the clerk stays at the ford. In a job's last week the choice's detail warns that the job will expire. The card shows the trip's odds as they stand and what each order does to them, so the player can weigh going on against calling the squad back. Calling them back is the only way to stop a squad once its door scene has fired; the yard's Call off is closed after it. A job called back at the door can't go out again that week, so calling back can't be used to draw a different door scene. A job called back in its last week expires at the end of it; a story contract then sets its `expireFlags` (for *The Crown's Last Silver*, `silver_abandoned` and `silver_lost`).

What they change (a harder road, a guide, a bonus, a delay) is folded in before the trip is sealed. They are covered by the story checker. Characters who can appear: **Isbet Hobb** leads the rival squad in *Hobb's People Are Packing* (attitude falls if you sabotage her camp; after `isbet_pact` she sends word that this job is outside your arrangement on the river). *Watched* fires only for a job with people at the end of it (thugs, soldiers, guards, hedge-wizards or a crowd, known or hidden), since the riders mean to warn them. If you told Marta about her offer (`isbet_betrayed`), she sends the guild her mother's regards (only while Marta is alive), and if the guild lets the Hobbs go first or calls its squad back she rides past the hall door without looking at it. **Fenn** sends the writ and is thanked for in *The Crown's Wagons*.

## 5c. Dates (Canon)

A **Date** is a day on the guild's calendar, three to six weeks ahead, that the player prepares for in one sitting. One Date is always current, and the next is already in view ("After that"). Content is in `src/engine/data/dates.ts`, and the rules are in `src/engine/story/dates.ts`.

- **How one resolves.** At the end of its week, every target met pays its reward. Anything less applies its cost. Either way the week report shows a dispatch ("…: met" or "…: missed").
- **Twists.** A twist is checked every week until the Date arrives. When the story moves, a Date can be called off (`cancel`). A Date is also called off if a character it names is no longer alive. A called-off Date leaves a dispatch ("…: called off"), and the next one moves up.
- **Order.** The first two Dates always come in this order, and after that they're chosen by weight from the ones available:
  1. *The Lender Collects* (the loan's first due week);
  2. *The Treasury's List*.
- **Not a story beat.** A Date never fires a scene and sets no facts. It only reads facts and reports. A missed Date says which target failed.

| Date | Who | Available when | Targets | Twist |
|---|---|---|---|---|
| The Lender Collects | Coster's clerk | Week 1–2, a loan exists | Pay on the day; a week's costs left after | — |
| The Treasury's List | Fenn's office | By week 9 | 2 successful contracts (not operations); +4 Renown | — |
| The Council Votes | The Council | An agenda is posted | Back the winning side of one decree (stances lock in the vote week) | — |
| The Lord Treasurer Visits | Fenn | `silver_delivered` | Treasury ≥ 10; Heat < 30 | — |
| Ostrander's Reads the Books | Vorn | `ostranders_open`, week 8+ | A healthy balance; Heat < 40 | — |
| Saint Oda's Fair | Brune | `met_oda` | 30 supplies, 15 of them given; Lower Town standing up | — |
| The Treasury's Auditors | The Treasury | Heat ≥ 20 | Bring Heat down by 8 | — |
| The Porters' Feast | Porters' Fraternity | Week 8+, Unrest < 80 (the text says Dagny may get the guild asked once the guild has met her and she isn't against it, or Ansel is free) | Lower Town standing up | Called off if Unrest ≥ 85 |
| The Lender Reviews the Note | Coster | Week 14+, 200+ owed | Pay the lender 100, due payments included | Called off if Coster is gone |
| The Muster on the Green | The Crown's muster officers | Week 10+ | One more member, within the hall's room; 2 at level 3+ | — |
| Before the Snow | Jory | Autumn, weeks 1–8 | Four weeks of food in store | — |
| Marta Hobb's Wager | Marta | Week 12+, the Hobbs active, not at open war | Renown above the Hobbs' | Called off if Marta dies or the feud turns to open war |

**Writing.** A Date's text is one or two sentences in the narrator's voice. It says who is coming and what they will judge, and never explains the world. Jory only ever makes remarks. The met and missed lines say plainly what happened and what it cost, and promise only what the stakes give.

## 5d. Expeditions (Canon from v0.13.0)

Contracts are walked as **expeditions** to real places (`docs/EXPEDITIONS.md`). A posting names a site, a route length and a goal; the patron and the story facts work as before. The expedition plays itself and is revealed a week at a time; the player's part is the preparation. Content is in `src/engine/expeditions/data/` (`content.ts` for sites, zones, monsters, bosses and goods; `lines.ts` for Old Pellam's log and the default lines; `lines-sites.ts` for the other sites' first zones; `lines-deep.ts` for their deeper zones and bosses; `lines-story.ts` for the story lines a trip carries). The other sites' postings are in `src/engine/data/contracts-sites.ts`. All of it is in the story document's Expeditions tab.

### How an expedition reads

- **The yard and the door.** A squad gets ready in the yard of the hall on Tallow Street in its dispatch week. Bound for a distant site, it may hear news at the door (§5b). Every door scene can call the squad back ("Call them back", §5b). Once it is through the door nobody can send it orders: there are no messengers, no recalls and no arrival reports. The prep sheet, with any order given at the door, is the guild's last word.
- **The log** is written in the narrator's plain voice, in the present tense, to the rules in §7 (Canon from v0.18.0, after the owner's playtest notes 7–13). Each line reports what happens in the fight or on the road and what it means for the squad: who moves, who is hit, what is found, how tired or exposed they are. There are no asides, jokes or atmosphere lines. Members are named or called "they". Most situations (a passage, a hit, a kill, a camp) have two or more versions, used in turn before any repeats; some rare ones (a crit, each Sink change) have one. A site's own version replaces the general one (`key:<site>`), then a kind of place (`key:town` for Varrow, `key:overland` for the distant sites), then the default, which is written for Old Pellam.
- **A beaten squad.** If everyone goes down, the squad is lost and comes home with nothing. When nobody died, the lines home say so (`lost_crawl_all`, `lost_home_beaten`, `road_home_beaten`) instead of counting the dead.
- **Down below.** The week report has a Down below row for each squad: rooms, fights, finds, who went down. A squad home brings a report: the tier (Triumph, Success, Costly Success, Failure or Disaster; a squad called back at the door stays home and brings no report), who died, the loot and the pay.
- **Wear, not breakdowns.** Members carry **Fatigue** (wear) and **Exposure** (what got into them), and bring home scars, habits and Sink changes. Habits are quirks a member picks up down there (hating the dark, humming on the march), not breakdowns: there is no stress meter, no afflictions, no madness and no torch meter. This is our own game, not a copy of Darkest Dungeon (the owner turned down Grit as "too much of a ripoff").

### The sites

Every site is built like Old Pellam (Canon from v0.14.0): three zones and a boss. A short route stays in the first zone, a medium route goes on into the second, and a long route goes down through all three to the boss's room. A plain job ("see the job through") on a long route walks the third zone and stops short of the boss; postings with a goal of their own (reach a zone, bring something back, kill something) go all the way.

| Site | Zones, shallowest first | Boss | Kind | Who posts work there | Who and what is met |
|---|---|---|---|---|---|
| **Old Pellam** | the Culverts, the Buried Streets, the College Sink | the Kiln Engine | under the city | Saint Oda's, the Treasury, the Mudlarks, the lender, Ostrander's, the Porters' Fraternity (`pellam_*`) | grubbers; culvert rats, tallow moths, sink eels, cellar spiders, pale hogs, sink crabs, seeps, Assay engines |
| **Varrow** | the Lower Town, the Quays, the Rookeries | Lew Rudd, in Rudd's yard | the city | any patron with work in the city; the Treasury (bonded brandy), the Porters (the yard dogs, Rudd) (`varrow_*`); the story contracts *Short Weight at Hesketh's* and *Ansel Fell at the Chain* | hired thugs, the watch's guards and sergeants, footpads, lightermen, yard dogs, rioters |
| **Kell Mines** | the upper workings, the Sump, the Trevick level | Gaffer Moyle | overland, north | as classic Kell work; the lender (ore; Moyle, for the merchants who lease the workings from the bank), Ostrander's (a survey of the Sump for the silver warrants it bought from the Crown; needs `ostranders_open`) (`kell_*`) | claim-jumpers, powder men, pit ponies, cave crabs, culvert rats; bad air (gas), falls of rock |
| **The Saltfens** | the reed paths, the Pans, the Withies | the Dean, a marsh boar | overland, the estuary | as classic Saltfens work; *Salts for Saint Oda's*; Saint Oda's (pan salt), the lender and the Porters (the Dean) (`fens_*`) | salt-cutters (changed by the pans, proud of it and unfriendly), fowlers, fen leeches, marsh hogs; the marsh fever, brine |
| **Drover's Road** | the hill road, Brannock Moor, Skell Gap | Sergeant Abner Crewe | overland, east | as classic road work; *The Aske Silver*; the lender and the Porters for the cattle dealers (the bull), the lender for the wool merchants (fleeces), the Treasury (Crewe) (`drovers_*`) | road agents, reivers, deserters from the Ninth, hill wolves, moor bulls; stampedes, scree |
| **Harrowmere** | the lake shore, the bridge houses, the Holms | Old Gullet, a pike | overland | as classic lake work; *The Treasury's Last Tapestry*; the lender for an Anvil Row armorer (bog oak), the Mudlarks for Harrowmere's fishermen (Old Gullet) (`mere_*`) | lake smugglers, night boatmen, crayfish, mere pike; rotten floors |
| **Port Anselm** | the Wenmouth road, the Burrows, the Strand | Mags Tull and her wreckers | overland, the coast | as classic coast work; *The Crown's Last Silver*; the lender for a Quay Street perfumer (ambergris), Ostrander's (the insurers' survey, needs `ostranders_open`; it names Vorn, who cannot die or leave), the Treasury (Tull) (`anselm_*`) | road agents, deserters, wreckers, herring gulls, Ostrander's tidewaiters; the tide |

The distant sites add road weeks there and back (`road_out`, `road_on`, `road_back`, `road_home`). Varrow and Old Pellam have no road, so no door scenes fire for them.

**Bosses are beaten once** (`GameState.delve.bossesBeaten`). The first time one falls, the report says what the place makes of it, its posting comes off the board for good, and long routes that still go to its room meet a lesser fight there from whoever moved in (`afterKey`, `after` in `SITES`). In Old Pellam that is the Kiln's yard, on the salts and survey postings. On the other sites, once the boss is beaten, the site posts the work in its room (`*_after` postings in `contracts-sites.ts`: Rudd's old yard, Moyle's chair, the Dean's wallow, the toll house again, Old Gullet's water, Tull's cove), a long route that ends there. Only one squad at a time can be on its way to a boss, and beyond Old Pellam a boss is only posted once a squad has reached that site's second zone. If the boss dies but the squad is lost, the report says so instead of the thanks. Each of these six bosses is an animal or a person (the Kiln is a mechanism), never anything evil: a man who rents out muscle, a claim-jumper who never paid for his vein, an old boar, a deserter sergeant, a big pike and a wrecker. People bosses can't be talked out of the fight by an Envoy.

### Old Pellam

- **What it is.** Pellam was the first town on the river. When the river moved two hundred years ago, Pellam silted up and Varrow was built on top of it. Its cellars and streets are still down there, under the Lower Town. You get in by the steps behind the chandler's on Tallow Street, through a culvert grate and down iron rungs.
- **The Culverts** are the Lower Town's brick drains and cellars, with grates that let a little daylight down. Everything the Lower Town throws away ends up there. The short route ends at the old pump house.
- **The Buried Streets** are Pellam's own streets of yellow stone, roofed over by Varrow's foundations. The houses stand full of silt, with their signs and doorsteps. There is no light. The medium route ends at Pellam's counting house, whose vault nobody upstairs knew about.
- **The College Sink** is where the college poured its spent reagents for a century. The walls sweat green and violet, the floor is a glassy crust, and the air tastes of pennies. The long route ends at the Kiln Engine.
- **Nothing down there is supernatural.**
  - The animals grew big and pale, or strange, on runoff. Rats the size of cats, tallow moths that drink lamp oil, gray sink eels as long as a cart, cellar spiders, pale hogs (pigs that got down a century ago and kept breeding) and sink crabs.
  - **Seeps** are spills of spent reagent that never stopped reacting. They move toward warmth and burn what they touch.
  - **The Assay engines** are iron testing engines the Assay Office left running when it moved upstairs. They test anything they find, very hard. Their brass seals are worth money: the Office buys them back, and the Treasury would rather find them first.
  - **The Kiln Engine** is the college's great reagent furnace, built to walk the Sink and burn the spill. Nobody told it to stop. It is clockwork and reagent, with no will of its own, and it runs the last instructions it was given. It breaks once. After that its contract no longer appears, and long routes end in the Kiln's yard, where two lesser engines still go about their business.
- **People down there.** Grubbers live below and dig for what Pellam left. They don't like company. Hobb & Daughters and the Ninth sometimes send crews down, and a rival crew that went first leaves open doors and bare shelves.
- **Old Saint Oda's shrines** stand in some cellars, older than the hall upstairs. A Chaplain can make use of one.

### The other sites and their people

- **Varrow.**
  - *The Lower Town.* Work in the city is guarded doors and angry crowds: hired thugs who are brave in a crowd, watchmen who shout for their friends first, and rioters. Hurting rioters costs the guild renown. People in the Lower Town "saw nothing". The short route ends at a cooper's yard.
  - *The Quays* are the river warehouses below the chain, walked at night: lighters tied up three deep, bonded stores whose brandy is waiting for its duty to be paid, and the tide coming up the river stairs. Lightermen think the quay is theirs. Footpads work the alleys behind. Somebody keeps mastiffs (yard dogs) in the yards, and a watch sergeant can be paid by anyone for an evening. The medium route ends at the bonded warehouse. The Quays are dark.
  - *The Rookeries* are tenement courts behind the tanneries, six stories of rented rooms with a way over the roofs. They are poor, crowded and nobody's friend.
  - *Lew Rudd* rents out muscle by the day from a yard at the bottom of the Rookeries. Half the thugs in the Lower Town have worked for him. The Porters' Fraternity wants him out of business. His book (who hired whom) is the boss's find.
- **Kell Mines.**
  - *The upper workings* are galleries cut into the hill a century ago, propped with old timber, half of them flooded. Claim-jumpers work galleries that belong to somebody else and would rather fight than be written down. Pale cave crabs came up the flooded galleries. The finds are iron and coin. The short route ends at the old winding shaft.
  - *The Sump* is the lower galleries, flooded since the pumps gave out the year after the war (the Codex: "the deep galleries flooded the year after the war"). It is knee-deep, cold and dark. Pit ponies left below when the mine closed have gone half wild, and powder men (claim-jumpers with the blasting powder) throw it at people. The medium route ends at the drowned pump house. Silver ore starts here.
  - *The Trevick level* is the old silver gallery, cut by a mine captain called Trevick. The vein is still there.
  - *Gaffer Moyle*, the claim-jumpers' captain, has held the Trevick level for six years without paying anyone, with a keg of powder beside his chair. His powder hits the whole squad, like the Kiln's blast, but gives no Exposure. The lease-holders (Lender merchants who lease the workings from the bank, which bought the Crown's warrants) want him off. His takings are the boss's find.
- **The Saltfens.**
  - *The reed paths* are plank paths through reeds taller than a man. Salt-cutters who stayed out on the pans long enough to come back changed (violet skin is common out there) are proud of it and don't like visitors, and black marsh hogs charge anything that moves in the reeds. Reagents grow here. The short route ends at the cutters' landing.
  - *The Pans* are the salt pans and brine flats: low walls, white crust and boiling huts. Soft crust over hot brine is a hazard, and the brine gets into cuts (Exposure). Pan salt is the find, and Saint Oda's uses it on wounds. The medium route ends at the old boiling house.
  - *The Withies* are willow beds cut by deep channels where the fens meet the river. Fen leeches come up out of the channels in a knot, and fowlers with punt guns shoot ducks for the Varrow markets and anyone else in their beds.
  - *The Dean* is the oldest marsh boar in the fens, the size of a cart. The cutters named it after the college's dean and say the likeness is fair. The cutters won't work the Withies while it is there. Its tusks are the boss's find; the college wants them, for reasons it won't put in writing.
- **Drover's Road.**
  - *The hill road* is the cattle road climbing into the hills, with stone walls, sheep and nobody coming to help. Road agents give a speech about tolls before they shoot. Deserters are soldiers of the Ninth who walked away with their mail and spears. The hill wolves are thin from a bad winter. The short route ends at the drovers' inn.
  - *Brannock Moor* is the high moor the road crosses: heather, standing water and cairns, with wind from every side. Reivers lift other people's herds and call it a family trade, and a moor bull that got away from a drove years ago runs it now. Spooked herds stampede. Drovers leave food at the cairns for the next drover. The medium route ends at the standing cairn.
  - *Skell Gap* is the pass at the top, between scree slopes, with the old Crown toll house at the narrowest point.
  - *Sergeant Abner Crewe* walked out of the Ninth with twenty men and the regiment's colors, and holds the toll house, charging the Crown's toll and keeping it. The Treasury wants the toll house back. The colors are the boss's find, carried at Cassel Ford; somebody in the Ninth will pay a great deal for them, or shout a great deal. **The colors come home (Canon from v0.14.0).** The week a squad brings them back, if Captain Mayne has come to Varrow (`ninth_active`) and is alive, he is at the hall before the squad has unpacked (*The Ninth's Colors*, `ninth_colours` in `QUEUED_EVENTS`, queued by `triggerEvents`). Give them back to the Ninth (renown +2, Mayne +20, the Ninth's renown +3), sell them to him (+200 silver, Mayne −5), or hang them in the hall (renown +3, Mayne −15, the Ninth grow more aggressive). Every answer takes the colors off the market. It fires once and sets no facts, and the market holds the colors back while he waits. He doesn't come if the Ninth is at open war with the guild, or if the colors have been sitting in the hall since before he reached Varrow; then they are only goods to sell. If he is dead (a guild war), the scene never fires and the colors are only goods to sell; the Ninth broke up without him, so nobody is left to want them.
- **Harrowmere.**
  - *The lake shore* is shingle, boathouses and cold water, with the old bridge standing out over the mere. Lake smugglers move cargo at night and don't want to be counted; mere pike lie in the shallows and take ankles. The short route ends at the boathouses.
  - *The bridge houses* are the houses built along the old bridge, empty since the middle span fell twenty years ago; the road still crosses the gap on a timber span, so the bridge still carries the wool road. Their floors are rotten over the water, and they are dark. Night boatmen row for the smugglers, and crayfish the size of cats live under the piers. The medium route ends at the timber span.
  - *The Holms* are the islands out on the mere: alder, reed, ruined chapels and the deepest water anyone has sounded. Bog oak, black and hard as iron, is the find; Anvil Row's armorers fight over it for shield rims and sword grips.
  - *Old Gullet* is the biggest pike in the mere, longer than a boat. The fishermen named it for its appetite: it has eaten nets, dogs, a boy's leg and a good deal of jewelry, and it is still hungry. It strikes from the water first. The rings in its belly are the boss's find, and three families say they were their grandmother's.
- **Port Anselm.**
  - *The Wenmouth road* is the coast road through salt marsh and dunes, with a ford at every river mouth (Wenmouth among them). Road agents and deserters work it, because the Crown's silver goes this way to Ostrander's ships. The short route ends at the ford.
  - *The Burrows* are miles of dunes between the road and the sea, with marram grass and the ribs of old ships in the sand. Wreckers hang false lanterns where ships will mistake them for the harbor, and herring gulls have learned what a pack looks like and steal from it. Ambergris washes up here. The tide comes in fast across the slacks. The medium route ends at the wreck on the point.
  - *The Strand* is Port Anselm's waterfront: customs sheds, rope walks and Ostrander's warehouses. Ostrander's tidewaiters (customs men on the bank's books; the Codex has the harbor as "the bank's in all but name") guard the sheds and don't care whose papers the guild has. Killing them costs standing with Ostrander's (−1 each, at most −3 a trip), as killing the watch's sergeants on the Quays and in the Rookeries costs Heat (+2 each, at most +6). Only long routes reach the Strand, and Port Anselm is two weeks out, so only *Mags Tull's Lantern* and, once she is gone, *Tull's Cove* (both the Treasury's) go there: the bank's survey and *The Crown's Last Silver* are medium and stop in the Burrows.
  - *Mags Tull* runs the wreckers from a cove at the end of the Strand, where the Burrows come down to the sea. She steals from the squad as she fights. The Treasury wants her lantern out before the next shipment of silver; her salvage from a dozen ships is the boss's find.
- **Curiosities beyond Old Pellam.** Wayside or street shrines to Saint Oda (a Chaplain can use them), strongboxes, wrecks in the Burrows and on the Strand (tools get into the hold for ambergris and coin), drovers' cairns on Drover's Road (a rest, and sometimes the food the last drover left for the next) and boathouses on the Quays, the Pans, the Withies and the Holms (coin and food, more often with a Scout).
- **What a contract's dangers bring.** A contract's tags bring their own enemies anywhere: hired thugs, sell-swords, the watch's guards, unlicensed hedge-wizards behind workings the college would never pass, trolls (big, gray, slow, and they heal unless burned), salamanders (lizards the length of a cart that live where the rock is warm) and rioters. Trolls and salamanders are animals. Place tags bring the dark, cold, mud and fever.

### Exposure, the Sink fever and Sink changes

- Exposure is what gets into the body down there: the Sink's runoff above all, and also the Buried Streets' damp, the fens' bad water, the Pans' brine, gas (in Kell's workings and in Pellam's Buried Streets and Sink), a hidden fever on a job, a seep's burn, a bad college still and the Kiln's blast. A wet mask of linen and charcoal, put on at the edge of the College Sink, halves what the wearer takes from there on. A job's fever (the Sickness tag) gives no Exposure if a Chaplain is in the squad or someone carries Fen Remedies.
- Given time, it changes the body: violet skin, pale eyes, a thick hide, iron bones, storm in the fingers, reagent in the blood. Twelve changes in three tiers, all gifts, some of them embarrassing. This is chemistry, not a curse.
- A rested body fights the change and runs the **Sink fever** first. The Lower Town calls it that wherever it's caught; out in the fens they call it the marsh fever. A worn-out body takes the change at once. A member who dies in the fever loses the change. A member still in the fever when the squad gets home spends a week in bed and gets up changed.
- **It doesn't pass from person to person.** A "fever on a job" means bad air or bad water on the way. In Varrow it is the Lower Town's water: its wells and cellars take some of Pellam's runoff, which is why the street knows the Sink fever by name. **The almshouse fever in Act I is the Sink fever** (the owner's decision). Brune says so in *Fever Salts*: "It's the water, it always is." The fen salts treat it, and the fever beds draw Exposure out.
- The Lower Town calls changed people **Sink-touched**.
- **Saint Oda's fever beds** draw Exposure out with vinegar, charcoal and water, for 30 silver. The beds are the almshouse's, open to anyone who pays, so a guild can use them before it has met Sister Brune. The faction itself, as a power in the city, is known once you meet her (§3).

### How the dives tie into the factions and the cast

- **The Treasury** wants the Assay seals found before the Office claims it never lost them, a survey of how wrong its two-hundred-year-old map of Pellam is, and the Kiln Engine stopped (the college asked the Crown, and the Crown asked you). Fenn's Crown still needs the silver carried to Port Anselm. Beyond Pellam the Treasury posts the bonded brandy on the Quays, Crewe's toll house and Mags Tull's lantern.
- **The Assay Office** left its engines running in the Sink, and buys their seals back. Plaice's office is upstairs from the problem it left.
- **The college** dumped its reagents in the Sink for a century and wants the Kiln's core back. Ostrander's holds a note on the college, so **Vorn** wants an account of the Sink: the bank likes to know what it owns.
- **Saint Oda's** (Brune) wants reagent salts from the Sink for the fever beds, rather than buying them from apothecaries who ask no questions. The fever beds treat Exposure.
- **The Mudlarks** (Pask) want eel oil, which waterproofs everything on the flats. Pellam's buried river channel is the oldest way round the toll chain. *(Draft: a hook for Act III's river.)*
- **The lender** buys Pellam silver by weight, "the only honest way to pay for anything". The posting does not name Coster, who can be gone after `coster_exposed`.
- **The Lower Town** (the Porters' Fraternity) wants fewer rats coming up through the Tallow Street cellars. Porters wait at the top of the rungs and count squads out and back in.
- **Hobb & Daughters** go into the same sites. A rival ahead on a job has thinned it. **Isbet Hobb** leads the Hobb crew in the door scene *Hobb's People Are Packing*. Rivals can also wait on the road home and take a third of what the squad carries, unless a Scout or Infiltrator who walked home spots them first.
- **The Ninth.** Deserters from the company work Drover's Road, the Wenmouth road and the Burrows. Sergeant Crewe walked out with the colors and holds Skell Gap; bringing the colors home calls Mayne to the hall (*The Ninth's Colors*).
- **Jory** meets squads coming home with the ledger open, and only ever makes remarks.
- **Patrons who must be met first.** Saint Oda's and the Mudlarks only post once the guild has met them (`met_oda`, `met_mudlarks`). A patron at −30 or worse stops posting, so after `pask_reported` (Mudlarks −30) Old Gullet is not posted until the Mudlarks come back above −30. Vorn's surveys (the Sink, Kell's Sump and the Burrows) need `ostranders_open`.
- **Story contracts are story expeditions.** Each keeps its success, failure and expiry facts and succeeds when its goal is met. Their sites come from their regions: *Short Weight at Hesketh's* and *Ansel Fell at the Chain* in Varrow, *Salts for Saint Oda's* in the Saltfens, *The Treasury's Last Tapestry* at Harrowmere, *The Aske Silver* on Drover's Road and *The Crown's Last Silver* on the Wenmouth road to Port Anselm. They are walked with a "see the job through" goal, at a length set by their threat (3 or less short, 4–6 medium, 7 or more long; long is cut to medium for the sites two weeks out, the Saltfens and Port Anselm). At today's threats they are all short, on the site's first zone, except *The Crown's Last Silver* (threat 4), which is medium: the Wenmouth road, then the Burrows. None of them meets a boss; a plain job on a long route walks all three zones and stops short of it. Bespoke story sites are still to come.
- **Envoys and Infiltrators.** An Envoy can talk people out of a fight, or buy them off with what the squad has found, and can stop one of the other side with a hard word. An Infiltrator opens locks and makes traps safe without tools, and gets the squad past sentries.

### In the acts

- **Act I (Canon).** Expeditions are the guild's work all through the act. The story beats are unchanged, and the story contracts are walked as expeditions.
- **Act II–IV (Draft).** Old Pellam runs under the whole Lower Town and under the river's old bed. If the bank blockades the river in Act III, the Buried Streets and the Mudlarks' channels are the other way through. The college's note, held by Ostrander's, is one of the notes that can change hands in Act IV.
- **Act I outcomes on expeditions (Canon from v0.13.2).** The seven outcomes that had no echo now have a Half a Year line each, and three of them reach the door: *The Crown's Wagons* (`silver_abandoned`), *A Treasury Writ* (`fenn_ally`) and the cold Isbet of *Hobb's People Are Packing* (`isbet_betrayed`). The site lines that read story facts, once on the backlog, are now in: see *Story lines on a trip* below.

### Story lines on a trip (Canon from v0.20.0)

A trip's log carries extra lines that show what the story has done to the places the squad goes (`src/engine/expeditions/data/lines-story.ts`, chosen in `expeditions/story.ts`). There are 58. The owner had deferred this ("site lines that read story facts"); it is on the 2026-12-15 list.

- **Where they go.** Four fixed points: *setting out* (the yard on Tallow Street, or the first week on the road), *at the site* (after the squad starts work, and after any rival-ahead line), *the first group met* (after the first sight of the first group whose leader a line names in `meets`, once a trip), and *coming home* (just before the trip's last line, only on a trip that saw its route through). A trip carries at most one line at each point.
- **How they are chosen.** When the squad leaves, from the facts and the world as they are then: every line names one or more facts in `facts.ts`, and may also need a site, a beaten boss, a feud stage with a rival, the Lower Town's unrest, characters alive or dead, or a scene the player has (`after`) or hasn't yet (`before`) seen. An operation against a rival (a raid or a killing) carries none. A line that fits is offered on about half of trips, so a guild working the same streets every week sees it on some trips only (encounter lines are always offered). When several are offered at one point, a hash of the trip's seed picks one, so trips with the same facts read differently. The ids are stored on the trip (`DiveSetup.storyLines`); the words are looked up when the log is shown.
- **They change nothing.** The choice uses none of the dive's random draws, and the lines are written with no draw of their own, so every roll, fight and outcome is the same with or without them. The odds estimate leaves them out. `npm run fingerprint` with `BLANK=1` (prose blanked) matches the build without them, and `tests/dive-story.test.ts` checks every site.
- **Old trips.** Trips sealed before save version 17 carry none and read as they did.
- **What they cover.** The Crown's silver on the Wenmouth road (all four outcomes); the bread riot in the Lower Town and among rioters, and unrest of 50 or more after any of the three riot outcomes; Dagny's tips, Ansel on the quays or on the galleys at Port Anselm; Hesketh's weights; Old Pellam and the broken Kiln Engine (Vorn's note on the college, the Treasury's table, the Assay engines), Saint Oda's salts, the Mudlarks' channel and their friends on the river and the mere; the Siege of Carrow at Harrowmere or in the hall; the Aske silver on Drover's Road; the Ninth's deserters and Crewe's toll house; Hobb & Daughters (the share, open war while Marta takes it, a feud with Isbet, Isbet running the firm after Marta's death); Ostrander's tidewaiters; and the backers (the pensions, Elsie Varley's shop, the co-op on the river steps, Amos at Port Anselm).
- **Facts that also cover expiry.** Several outcome facts are set both when a contract fails and when it expires unsent (`silver_lost`, `weights_failed`, `salts_failed`, `ansel_lost`, `tapestry_lost`, `aske_plate_lost`), so their lines say the job "came to nothing" or was lost, never how. The closed firm after both Hobbs die has no line: `afterLeaderDies` clears `hobbs_share`, and no fact records the closing.
- **Writing.** The narrator's plain voice (§7). Each line says something true about the story on this trip: who remembers what, what changed, or what it costs (hurting rioters costs renown; killing tidewaiters costs standing with the bank). Lines that name a character who can die check they are alive (`alive`), and lines about the Hobbs after the war check who died (`dead`).
- **Samples.** `docs/playtest/dive-facts-samples.md` lists every line with its trigger and shows three sample trips (`npx vite-node scripts/dive-facts-samples.ts`). The story document has them in the Expeditions tab (*Expedition log: story lines*).

## 5e. The backers (Canon from v0.19.0)

The owner's note 18 (2026-12-03): "Shouldn't the fact that 4 soldiers bought the charter factor into story beats?" Each backer now has a short thread of story beats (`src/engine/data/backer-scenes.ts`, wired into `STORY_EVENTS`). A beat fires only when `start.backer` matches, so a campaign sees one backer's thread. They share the one-beat-a-week rule with Act I, but the opening and middle beats are **minor** (`minor: true` on `EventDef`): in `triggerEvents` they only take a week that no main beat takes, so they never push Act I late. A minor beat often slips a few weeks past its window instead. Each payoff is a main beat, ending by week 21, so it lands before Half a Year (beat 17, weeks 22–26), which closes Act I and sends the guild to Fenn (§5f). The pattern is the same for every backer: a check on how the money is spent (weeks 4–8), a favor or a door (weeks 9–18), and a payoff (weeks 17–21) that reads both earlier choices. The backers' people are named in text only (§4). A thread's first beat only fires up to week 20, so a save from before v0.19.0 that is further on never gets the thread at all. Amos's summons waits for Plaice's own visit (beat 14), so Plaice introduces himself first. The two recruits arrive with a trait that matches the text: Tobin's comrade is a Veteran of the Lost War (`veteran`), the co-op's porter is Lower Town Born (`lower_born`), through the event effect `recruitTrait`. Choices that change the loan have a fallback once the loan is paid off: 60 silver in hand instead of 60 off the loan, and the lender −6 instead of a 60-silver fee. A recruit is only offered while the hall has room (`rosterCap`). Terms follow the owner's 2026-12-04 decisions: silver, the Treasury, the lender, guild license, the Crown's payment day.

| # | Beat | Backer | Window | After | Speaker |
|---|---|---|---|---|---|
| 18 | `vets_books` The Old Soldiers Want to See the Books | Old soldiers | 4–8 | — | Gil Hendry |
| 19 | `vets_pensions` The Cassel Ford Pensions | Old soldiers | 9–13 | 18 | Gil Hendry |
| 20 | `vets_comrade` A Soldier Who Needs Work | Old soldiers | 14–18 | 19 | Tobin Moss |
| 21 | `vets_year` The Old Soldiers' Half Year | Old soldiers | 18–21 | 20 | Gil Hendry |
| 22 | `orme_visit` The Wool Merchant Calls | Wool merchant | 4–8 | — | Matthias Orme |
| 23 | `orme_debt` A Debt on Tallow Street | Wool merchant | 10–15 | 22 | Matthias Orme |
| 24 | `orme_board` The Lender's Board Meets | Wool merchant | 17–21 | 23 | Matthias Orme |
| 25 | `coop_box` The Co-op's Money | Lower Town co-op | 4–8 | — | Nan Tolley |
| 26 | `coop_cart` The Collectors on the River Steps | Lower Town co-op | 10–15 | 25 | Nan Tolley |
| 27 | `coop_meeting` The Co-op's Meeting | Lower Town co-op | 17–21 | 26 | Nan Tolley |
| 28 | `college_note` What Started the Fire | Arcanists | 4–8 | — | Mirela Dask |
| 29 | `college_surety` Amos Is Summoned | Arcanists | 14–18 | 28, 14 | Amos Kettering |
| 30 | `college_proof` The Stillroom Report | Arcanists | 18–21 | 29 | Mirela Dask |

### Branches and the facts they set

- **The old soldiers.** Four veterans of Cassel Ford put their back pay into the license. Gil Hendry speaks for them; he was the Ninth's quartermaster sergeant, so he knows Captain Mayne.
  - *18.* Show him the ledger (`vets_books`, Treasury +3), promise a share (`vets_share`, morale +5, 100 silver due in beat 21), or tell him the guild is yours (`vets_shut`, Treasury −3). The text reacts to `start_arms` and to a low treasury.
  - *19, the door.* The Treasury is three quarters behind on the Cassel Ford veterans' pensions (matching the street talk `pensions`), and has found 300 silver for the ones in the Lower Town; its muster clerk served with Gil. Take the story contract *The Cassel Ford Pensions* (Varrow, threat 2: `vets_pensions_paid` on success, Treasury +6, Lower Town +5, Renown +2; `vets_pensions_lost` on failure; `vets_pensions_skipped` if it expires; failure and expiry both cost Treasury −4, Lower Town −3), or say the guild is too busy (`vets_pensions_skipped`, Treasury −2). Gil opens with "Tobin made me come" after `vets_shut`.
  - *20, the favor.* Tobin Moss brings an old comrade who owes the Copper Kettle 40 silver. Take them on (`vets_comrade_hired`, a free recruit with the `veteran` trait, only while the hall has room), pay the debt (`vets_debt_paid`, −40, Lower Town +2), send them to Mayne (`vets_comrade_ninth`; needs `ninth_active` and Mayne alive; Mayne +10, the Ninth's renown +1; Tobin mentions it in beat 21), or turn them away (`vets_turned_away`, morale −3, the Hobbs' renown +1; they work for the Hobbs, or on the docks if Hobb & Daughters has closed). The comrade is "they": the recruit's name and sex are rolled. The text reads the pension facts.
  - *21, the payoff.* Reads every earlier fact. After `vets_share`: pay 100 (Treasury +4, morale +5, Renown +1) or say the guild can't pay (Renown −2, Treasury −4, morale −5). After `vets_shut`: pay back 80 (Treasury +2) or refuse (Renown −2, Treasury −2). Either refusal sets `vets_owed` (from v0.21.1), which beat 34 reads (§5f). After `vets_books`: 60 off the loan, or their names at the Treasury (Treasury +5, Influence +1; +7 and +2 after `vets_pensions_paid`). The answers in beat 18 are kept close in value: the ledger costs nothing and pays least, the share buys morale early, and shutting them out costs 80 or some renown.
- **The wool merchant.** Matthias Orme paid for the license and sits on the board of the lender (the Weighhouse before the renaming), which holds the guild's loan.
  - *22.* Give him first call (`orme_first_call`, the lender +5, Lower Town −2), the posted rate (`orme_fair`, the lender +1), or tell him the license bought nothing more (`orme_refused`, the lender −4, Lower Town +3). He mentions Hesketh's weights if `weights_exposed`, or `coster_job` while that contract is still open (not after `weights_failed`).
  - *23, the favor.* Collect 120 silver from Elsie Varley, a dyer on Tallow Street. All of it (`orme_dyer_squeezed`, +40, the lender +3, Lower Town −6, Unrest +2), a payment plan (Guile 13: `orme_dyer_plan`, +15, the lender +2, Lower Town +2; on failure `orme_job_refused`, the lender −3), or refuse (`orme_job_refused`, the lender −3, or −8 after `orme_first_call`). The text reads the riot outcome.
  - *24, the payoff.* The lender's half-year board. After `orme_refused` or `orme_job_refused` (Orme names the debt job if it went elsewhere, otherwise the license): pay Orme 60 or the loan grows by 60 (the lender −3). Otherwise: the loan falls by 60, or a seat at the wool merchants' table (the lender +8, Influence +2, Lower Town −2).
- **The Lower Town co-op.** The porters and small trades each put in a week's wages. Nan Tolley keeps the money box.
  - *25.* Pay 30 back (`coop_repaid`, Lower Town +5), promise co-op families first hire (`coop_hire`, Lower Town +3; the recruit is offered in beat 27 only if the guild stood by the co-op in beat 26), or call it a gift (`coop_snub`, Lower Town −5). Reads the riot outcome.
  - *26, the favor.* Ostrander's collectors are taking three porters' handcarts for late tolls. Stand in the way (`coop_stood`, Lower Town +6, Ostrander's −6, Heat +3), pay the tolls (`coop_paid`, −50, Lower Town +4), or stay out (`coop_stayed_out`, Lower Town −4). Reads `coop_snub` and `ostranders_open`.
  - *27, the payoff and the door.* The co-op meets at the Copper Kettle. After `coop_stood` or `coop_paid` the porters offer their eyes on the river (+4 Intel) or to carry (+25 supplies), and after `coop_hire` a recruit (Nan says one porter is ready, while the hall has room). After `coop_hire` without that help, Nan says none of the families want to join. Otherwise they want 80 silver back (50 after `coop_repaid`): pay it (Lower Town +6), talk them round (Guile 14: Lower Town +4, or −4 and Unrest +3), or leave (Lower Town −6).
- **Audit fixes (v0.19.4).** Orme's payment plan says Varley pays 45 now and the guild keeps a third; after `orme_fair` Orme says "You kept to the terms you set"; the wool merchants' seat is where they "decide who gets their business" (no weekly work is promised). Mirela speaks in both inspection versions of beat 30, and "Send her back to her tests" now says she starts them. With the Arcanists and a stillroom, Plaice still says he wrote the report on the fire.
- **The Arcanists.** Mirela Dask and Amos Kettering were expelled after the fire in the college stillroom. Master Assayer Plaice wrote the report on it (beat 14).
  - *28.* Pay 40 silver for Mirela's tests, which take "a few months" (`college_tests`), or have her brew for the guild instead (`college_brew`, a Fire Oil).
  - *29, the favor.* Amos is summoned by the Assay Office for selling reagents without a license. Pay his 60-silver bond (`college_bond`; half comes back in beat 30), speak for him to Plaice (needs Plaice alive; Guile 15, or 11 with `assay_licensed`: `college_spoke`, Plaice +3; on failure `college_amos_fined`, Assay feud +10, and Amos leaves for Port Anselm), or leave him to the Office (`college_amos_fined`, Heat +3; he leaves for Port Anselm).
  - *30, the payoff.* After `college_tests`: the college's cheap Saltfens reagents caused the fire. Sell the proof to the college (+120) or give it to Plaice or the Office (the Assay Office competes less, Renown +2, Plaice +10 if alive). After `college_brew`: an Assay clerk finds her still; with `assay_licensed`, keep her brewing (a Storm Flask) or send her back to her tests (Renown +1); without, pay a 50-silver fine or refuse (Assay feud +12, or Heat +4 while the Office is dormant after Plaice's death). `college_bond` returns half the bond, 30 silver, in every choice.

Facts that can never be true together: the three answers in each of beats 18, 22, 23, 25, 26 and 29, the four answers in beat 20, the three pension outcomes, and `college_tests` ⟂ `college_brew` (`EXCLUSIVE_FACTS`).

**Open (for main):** Half a Year (beat 17) has no backer lines yet. Each backer's second beat is in §5f (Canon from v0.21.1). (The start screen's old "The Exchequer likes old soldiers." line, which note 18 asked to go, is gone.)


## 5f. Act II, part A: the Crown's numbers (Canon from v0.21.1)

Built in act2-2 from `docs/design/ARC.md` §1.6 (`src/engine/data/act2-scenes.ts`). Weeks 30–56. Half a Year's last line now reads "Next year the Crown owes the bank more than it can pay. Lord Treasurer Fenn has asked to see you." instead of saying the story ends. The Council engine (v0.21.0) reads several facts set here on the Crown's Answer: `count_done` and `penny_sold_fenn` (Fenn's trust), `coop_fund_paid` (Fenn's lean), `treaty_exposed` (the lender undecided), `vorn_carry` (the promise to Vorn) and `orme_votes_bought` (the lender follows the guild).

| # | Beat | Window | After | Condition | Speaker |
|---|---|---|---|---|---|
| 31 | `fenn_numbers` The Crown Can't Pay | 30–36 | Half a Year | Fenn alive | Lord Treasurer Fenn |
| 32 | `vorn_treaty` The Next Treaty | 32–42 | Half a Year | `vorn_slip`, `ostranders_open` or `bank_paid_loan`; Vorn alive | Factor Vorn |
| 33 | `marta_succession` Marta Asks a Question | 36–46 | 4 | the Hobbs active and not at open war (feud stage below 2); week 60 at the latest; Marta alive | Marta Hobb |
| 34 | `vets_muster` The Old Soldiers Offer to Fight (minor) | 40–56 | 21, 31 | old soldiers' start | Gil Hendry, or Tobin Moss after `vets_shut` |
| 35 | `orme_votes` The Lender's Votes (minor) | 40–56 | 24, 31 | wool merchant's start | Matthias Orme |
| 36 | `coop_fund` The Strike Fund (minor) | 40–56 | 27, 31 | co-op start | Nan Tolley |
| 37 | `college_penny` Mirela Weighs a Penny (minor) | 40–56 | 30, 31 | Arcanists' start | Mirela Dask |

### Branches and the facts they set

- **31, The Crown Can't Pay.** Fenn says next year's four payments come to more than the Crown takes in, names the four answers (sell what the Crown still owns: the chain house, the Crown mills and the Treasury's buildings on Quay Street; tax every household; put less silver in the penny; stop paying) and that the Council votes next summer on the Crown's Answer. The opening reads the silver (`silver_delivered`, `silver_lost`, otherwise the Hobbs carried it, with `hobbs_skim_proved` saying the firm paid back the skim) and `fenn_ally`.
  - *Count the stores* → story contract **The Crown's Bonded Stores** (`treasury_count`: Varrow, threat 4, medium, the Quays at night; 60 silver). Success `count_done`: Treasury +6, Influence +1, Fenn's trust +1. Failure or expiry `count_failed`: Treasury −3. Fenn +5 on taking it.
  - *Which answer do you lean toward?* (once; `fenn_q_lean`) → Fenn states his lean as `fennLean` reads it in these weeks (sell after `silver_lost`; put less silver in the penny while Coin Trust is 45 or more; otherwise tax), and says he decides before the vote. Returns to the other two choices.
  - *The guild will speak when the Council votes* → Fenn +2.
  - **Settled while building:** a story contract's outcome can't move Intel or a character's attitude, so success pays Influence +1 instead of ARC's Intel +2 and Fenn +10, and Fenn +5 comes on taking the job (DECISIONS.md).
- **32, The Next Treaty.** Version A after `vorn_slip`: Vorn offers 200 silver to keep the bank's aim from the Council until after the vote. Keep quiet (`vorn_silence`, `vorn_first_look`, Vorn +15, Ostrander's +5), tell the Council (`treaty_exposed`: Ostrander's −15, Vorn −20, Lower Town +4; the lender starts undecided on the Answer), or refuse and decide later (`vorn_refused`, Vorn −5). Version B otherwise: Vorn asks the guild to argue for the sale for 100 silver. Agree (`vorn_carry`, `vorn_first_look`, Ostrander's +10, Vorn +10; backing another answer later breaks the promise: Ostrander's −20, Vorn −30, `vorn_promise_broken`) or decline (`vorn_declined`, Vorn −3). Reads `fenn_stakes` in version A. The scene only fires up to week 42, since bank work and the bank's offer can come in any week. *An Offer from the Bank* now comes only before this scene and before week 42, and its Accept line says Vorn will call the favor in, so the bank's first call is always collected once.
  - **The bank's first call.** After `bank_paid_loan` (*An Offer from the Bank*), the scene also fires without the slip or bank work, and Vorn opens "I'm calling it in." The ask is the call: keeping quiet or arguing for the sale pays nothing, and every refusal (telling the Council, deciding later, declining) also costs Ostrander's −10 and sets `first_call_refused`. Scenes 51 and 57 read it later.
- **33, Marta Asks a Question.** Marta is ill and will stop working next year. She introduces Wren, her younger daughter, who deals with the families the firm collects from and gives them time to pay. Isbet would keep the firm working for the bank; Wren would stop it, and Isbet would then go to work for the bank. Reads `isbet_pact`, `isbet_betrayed`, `hobbs_share`. Choose Isbet (`heir_isbet`, Isbet +15, Marta +5), Wren (`heir_wren`, Marta +10, Wren +15, Isbet −20) or leave it to the family (`heir_none`, Marta −5; Marta picks Isbet). If Isbet is dead (only a guild war can kill her, so the guild killed her), Marta writes instead of visiting: Wren will run the firm, and until then Marta runs it against the guild (`heir_wren`). The scene only fires up to week 60 and never at open war. The succession itself is scene 53 (act2-5).
- **34, the old soldiers.** About twenty Cassel Ford men would turn out with the guild if the bank collects by force. Ask them to be ready (`vets_ready`, −30 silver for kit, Treasury +2) or tell them to stay home (`vets_home`, morale +3). After `vets_owed` (new in v0.21.1: set in beat 21 when the guild refuses the old soldiers their money) readiness costs 60. Reads `vets_pensions_paid`.
- **35, the wool merchant.** Orme can bring the lender's two seats to whatever answer the guild backs, except putting less silver in the penny. The price is the wool convoy to Harrowmere in the spring after next (year three; the contract comes with Act III), or 150 silver after `orme_refused` or `orme_job_refused`. `orme_votes_bought` or `orme_votes_refused`. Reads `treaty_exposed` and `vorn_carry`.
- **36, the co-op.** The co-op collects a strike fund against a household tax. Put in 60 (`coop_fund_paid`, Lower Town +4; Fenn's tax lean becomes a debase lean unless the strike is later broken), lend the hall (`coop_hall`, Lower Town +6, Heat +4) or ask them to call it off (`coop_fund_refused`, Lower Town −4). Reads `coop_stood`, `coop_paid`, `coop_snub`.
- **37, the Arcanists.** Mirela has proof the Treasury's new pennies are already light (lighter than the decree allows, if *Less Silver in the Penny* has passed). Keep it (`penny_proof`; 30 silver of reagents unless `college_tests`) or sell it to Fenn so it stays quiet (`penny_sold_fenn`: +80, or +50 after paying for reagents; Fenn +10, Treasury +4, Fenn's trust +1).

**Last weeks.** A story beat stays ready after its window closes, so an old save can reach these scenes late. Fenn's scene fires only through week 48, Vorn's through 42, Marta's through 60 and the backers' beats through 60, all before the Answer is posted in week 67.

**Until each fact's later scene exists**, a street-talk line or a Jory remark (`codex.ts`) says what the choice set in motion: the count that failed, the refused first call, Vorn asking other guilds, the promises to Vorn (until the vote), Vorn's words kept with the Council papers, the first-look letter, the old soldiers drilling or staying home, the lender's seats voting their own way, the co-op meeting in the hall, the strike fund collected anyway, and Mirela's figures in the strongbox. Wren has a Codex entry that says who will run the firm.

**Facts that can never be true together:** `count_done` ⟂ `count_failed`; the five answers to Vorn; `vorn_silence` and `vorn_carry` each ⟂ `first_call_refused`; the three `heir_*`; `vets_ready` ⟂ `vets_home`; `orme_votes_bought` ⟂ `orme_votes_refused`; the three co-op answers; `penny_proof` ⟂ `penny_sold_fenn`.

**Testing.** The story checker now also plays 300 games from twenty week-26 starts (five per backer, random Act I choices) to week 56 (`exploreAll` in `scripts/story-check.ts`), so every Act II node is reached; `tests/act2-2.test.ts` covers the windows, versions, the first call, Fenn's trust and lean, and a run from `fixture26`.

## 5g. Act II, part B: the Council (Canon from v0.21.2)

Built in act2-3 from `docs/design/ARC.md` §1.7 (`src/engine/data/act2-council.ts`). Weeks 50–72. The Council engine (v0.21.0) reads every fact set here on the Crown's Answer: `seats_bought` (the Fourteen hold the bank's two seats), `coster_ruined` / `coster_owned` / `coster_left` (the lender), `strike_joined` / `strike_broken` (the Lower Town and the lender), `fenn_heard` and the `advice_*` facts (the Treasury). Every scene is bounded to fire before the Answer is posted in week 67, except the braid, which comes in the week of the vote.

| # | Beat | Window | After | Condition | Speaker |
|---|---|---|---|---|---|
| 38 | `fourteen_split` The Fourteen Split | 50–58 (last week 60) | 16 | `met_fourteen`; Ostrander's holds its two seats; Aske alive (Ferrers after `aske_betrayed`) | Lady Aske, or Lord Ferrers |
| 40 | `coster_votes` Coster Sells the Lender's Votes | 56–62 (last week 64) | — | Coster alive, not `coster_exposed` | Orme, Pask or a lender's clerk brings the proof |
| 41 | `dagny_strike` The Porters Stop Work | 58–64 (last week 66) | — | — (without `met_dagny` it is a report) | Dagny Fell |
| 42 | `fenn_choice` Fenn Asks What You Would Do | 62–66 | 31 | Fenn alive | Lord Treasurer Fenn |
| 44 | `answer_vote` The Crown's Answer (**braid**) | the week of the vote (72) | — | the Answer is posted; queued outside the one-beat-a-week rule | — |

### Branches and the facts they set

- **38, The Fourteen Split.** Ostrander's will sell back the two Council seats it took from an alderman who owed it money. Lady Aske wants the families to buy them (she would vote to stop paying the bank); **Lord Simon Ferrers**, who leads the families who would rather pay the bank than lose their land, wants the same money spent on the bank's patience. He is named and introduced in Aske's text before any choice names him.
  - *Version A (Aske).* After `aske_plate_saved` the Aske silver, still under straw in a barn on Drover's Road, pays for the seats: carrying it is free. After `aske_plate_lost`, or if the guild stayed out of the silver (the bank's assessors listed it), the guild puts in 300 silver (requires 300). Either way it adds the story contract **The Fourteen's Seat Money** (`seat_silver`: Drover's Road, threat 4, medium; 80 silver). Success `seats_bought`: Ostrander's two seats pass to the Fourteen, Fourteen +12, Aske +15, Ostrander's −10. Failure or expiry `seat_silver_lost`: Fourteen −6, Aske −10, and the guild's 300 silver is lost; the expiry dispatch says so. After *stays out*, the detail line says Lady Aske won't speak for the guild at the vote. *"Lord Ferrers has the better plan"* → `fourteen_ferrers`: Fourteen +4, Aske −25, Ferrers +20; the bank keeps its seats. *"The guild stays out"* → `fourteen_out`, Fourteen −3; after `aske_plate_saved` Aske sends her own people and the seats pass to the Fourteen with no credit to the guild (`seats_bought` too).
  - *Version B (Ferrers, after `aske_betrayed`).* "Lady Aske won't speak to you, so I will." The bank wants a licensed guild to vouch that the families will pay. *"We'll vouch for you"* → `fourteen_ferrers`: Fourteen +6, Ostrander's +4, Ferrers +20. *"No"* → `fourteen_out`, Ferrers −10.
  - **Settled while building:** a story contract's outcome can now move seats and characters' attitudes (`successStory` / `failStory` on a contract template, `story/outcomes.ts`), applied on the squad's return, at the door and on expiry. Seats bought after the Answer is posted join the count at once (`syncAnswerSeats`).
- **40, Coster Sells the Lender's Votes.** Coster has promised the lender's two seats to the sale, and the bank forgives his own debts. Orme brings the proof in the wool merchant's start (he has seen the bank's letter); otherwise Pask after `pask_deal` (a bank receipt from the river: "What do you think the bank paid for?"); otherwise a clerk from the lender's counting house comes to Jory with a copy. After `coster_squeezed`, Coster has avoided the guild's people since.
  - *"Take it to the lender's board"* → `coster_ruined`: Treasury +4, the lender −4, Coster's status becomes gone; the lender starts undecided. *"Tell Coster the lender votes our way now"* → `coster_owned`: Coster −30, Heat +6 (none after `coster_ledger`: he knows the guild has had his page); the lender follows the guild except to thinner pennies, and needs one lobby step before it votes to stop paying. *"Leave it"* → `coster_left`: the lender is locked on selling, and the detail line says what that closes: while Ostrander's two seats vote, a household tax can't win. After `orme_votes_bought` only *Take it to the board* and *Leave it* are offered, both say Orme's promise still holds, and Orme says what the board does about Coster is up to the guild. What *Leave it* closes is computed (`closedAnswers`): the household tax while Ostrander's or the lender's seats vote, and thinner pennies too after a broken strike; the line names only the holders whose silence would reopen it.
- **41, The Porters Stop Work.** The porters stop work for a week so the Council hears there will be no household tax. Dagny wants the guild on the picket at the chain stairs; the lender's aldermen will pay a guild to open the quays. The chain stairs are introduced as "the steps up from the quays by the river chain". Reads `dagny_refused` (cold: "You left Ansel to the galleys, so I'm not asking as a friend"), `ansel_freed` (Ansel is on the picket), `ansel_lost` without the refusal ("Ansel is still on the galleys. You said you would get him out."), `coop_fund_paid`, `coop_hall`, and *The Act Against Strikes* in force.
  - *"We'll stand with you"* → `strike_joined`: Lower Town +10, the lender −8, Dagny +10, Heat +4 (+12 under the Act Against Strikes); for the next two weeks no work in Varrow is posted (`onPicket` in `economy/board.ts`); the Lower Town follows the guild except to a household tax. *"We'll open the quays for the lender"* → `strike_broken`: +120 silver, the lender +10, Lower Town −15, Dagny −40, Unrest +6; the Lower Town is locked on stopping payment and the lender leans toward a tax; Dagny never deals with the guild again (*Word from the Docks* and the porters' feast stop naming her). With `coster_left` as well, the detail line says a tax or thinner pennies can then only win if the bank's seats stop voting. *"The guild stays out"* → `strike_out`, Lower Town −3.
  - **Without `met_dagny`** (rare since v0.19.4) the scene is a report with *Continue*: the lender's aldermen hire men from out of town, and nothing moves on the Answer.
  - **The Act Against Strikes** (`combination_act`) is now on the agenda in year two until the strike has happened.
- **42, Fenn Asks What You Would Do.** Fenn says when the Answer is posted and voted, and how he would vote now, with his reason as `fennLean` reads it (the missed payment, the mills already sold, people's trust in the penny, or the porters' strike fund). After `fenn_q_lean` he opens "You asked me last year which answer I leaned toward." After the strike his reason is in the past tense. His own lean is read again when the Answer is posted, and the detail lines say so.
  - *Version A (Fenn's trust 3 or more, ARC §1.3).* Four choices, one per answer (`advice_sell`, `advice_tax`, `advice_debase`, `advice_default`): the Treasury's three seats vote for it, and each detail line gives the count if the guild then backs the same answer. *"That's the Crown's decision"* → `advice_none`. After `vorn_carry`, advice other than selling breaks the promise to Vorn (Ostrander's −25, Vorn −30, `vorn_promise_broken`), and the detail line says so.
  - *Version B (trust below 3).* *"Hear us out first"* (4 Influence; hidden after `fenn_ally`, which already makes the Treasury one step) → `fenn_heard`: moving the Treasury takes two lobby steps instead of three. *"Understood"* → `advice_none`.
- **The Answer is posted (week 67).** The posting dispatch now says where each seat-holder starts and why ("Coster promised these votes to the bank, and the guild left it alone"; "they follow the guild, which stood on the picket, except for a household tax").
- **44, The Crown's Answer (the braid).** In the week of the vote. It shows every seat-holder's vote, the count, who is in the gallery, and the guild's declared answer, then offers one last move. Only moves that would change a seat's vote are offered, each with the count after it:
  - *Ask Dagny to fill the gallery with porters* (`dagny_friend` without `dagny_refused`, or `strike_joined`; not `strike_broken`; Dagny alive; the guild not backing a sale): the Lower Town votes the guild's answer (except a tax); Unrest +3. `gallery_porters`.
  - *Ask Sister Brune to speak* (`salts_delivered`, Brune alive, the lender on selling, the guild not backing a sale): the lender doesn't vote. `brune_spoke`. This reopens the tax after `coster_left`.
  - *Ask Lady Aske to speak for the families* (`seats_bought` through the seat money, not `fourteen_out`; Aske alive; the guild not backing a sale): the Fourteen vote the guild's answer. `aske_spoke`.
  - *Read what Vorn told us into the record* (`vorn_slip`, not `vorn_silence`, not `treaty_exposed`; the guild not backing a sale): Ostrander's seats don't vote; Ostrander's −10, Vorn −30. `vorn_words_read`. This is the payoff of Vorn's "decide later" (`vorn_refused`).
  - *Pay the lender's aldermen* (300 silver, Heat +8): the lender votes the guild's answer (except thinner pennies; never after `coster_left`). `aldermen_paid`.
  - *Let the vote stand.*
  - Without a declared answer only the moves that stop a seat voting are offered. The vote resolves at End Week whether or not the scene is answered.
- **The backers' second beats** (§5f) say "this summer" instead of "next summer" from week 49.
- **The promise to Vorn (from v0.21.2).** Breaking it costs Ostrander's −25 (it was −20) and Vorn −30. It breaks when the guild declares another answer, advises Fenn another answer, or backs no answer by the vote.

**After the vote**, a street-talk line names the braid's move (`vote_porters`, `vote_brune`, `vote_aske`, `vote_vorn`, `vote_paid`), and Jory remarks whether the guild's answer won or lost (`answer_guild_won`, `answer_guild_lost`, through week 84). Until the later scenes that pay them off (46, 56, 73), street talk says what `seats_bought`, `seat_silver_lost`, `fourteen_ferrers`, `fourteen_out`, `coster_ruined` and each strike outcome set in motion, and Jory reminds the guild of `coster_left`, `coster_owned` and Fenn's advice until the vote. Ferrers has a Codex entry.

**Facts that can never be true together:** `seats_bought` ⟂ `seat_silver_lost`; `seats_bought` ⟂ `fourteen_ferrers`; `seat_silver_lost` ⟂ `fourteen_ferrers` ⟂ `fourteen_out`; the three `coster_*` of 40; the three `strike_*`; the five `advice_*`; the five braid moves.

**Testing.** The story checker's Act II games now run from the week-26 bases through the vote (week 73), back a random answer and lobby now and then once the Answer is posted, and add three seeded bases (two guilds Fenn trusts, one with the promise to Vorn, and one with Dagny and Brune as friends). `tests/act2-3.test.ts` covers the windows and bounds, every version, the seat money, Ferrers, the picket, every §7.1 route through the scenes, the braid's moves, `vorn_promise_broken` and the exclusive sets. `PENDING_FACTS` is now empty.

## 6. Acts II–IV (Draft outline; parts A and B of Act II are Canon in §5f and §5g)

- **Act II: Default (Year 2).** The Crown must choose: sell the realm piece by piece, tax the Lower Town into revolt, debase the coin, or default. The Council becomes the battlefield (decrees). The Fourteen split. *Braid point:* the Council vote on the Crown's choice. Act I outcomes shape who sits at the table: Fenn's trust, Vorn's attitude, the Lower Town's standing.
- **Act III: The War of Collection (Year 3).** Ostrander's blockades the river and hires foreign companies, maybe your rivals. *Braid point:* the river chain.
- **Act IV: Settlement (Year 4).** The bank is overextended across several realms. Its debt notes are sold off and traded, and whoever holds them holds Varrow. *Endings:* Free Realm · The Bought Crown · The Settlement · The House of Ledger & Blade · Ruin.
- **After the ending (Draft):** the ending reshapes the world, then generated multi-week storylines, player-chosen Ambitions, and legacy/retirement take over.

---

## 6b. How lore reaches the player (Canon)

- **No lectures.** Characters never explain what any Varrow resident would know. The prologue is the one place the narrator sets out the world directly, before play starts. Common knowledge sits in the **Codex** from the start, as reference.
- **The Codex** (`src/engine/data/codex.ts`) unlocks entries from play: places your squads visit, enemies they face, people you meet, members' own pasts (a veteran in the roster tells you about Cassel Ford), and street talk. Every entry records how the guild learned it.
- **In the hall:** about one week in four, Jory Abbot remarks on the state of the guild (low funds, Heat, a death, a crowded hall). Lines are in `JORY` in `codex.ts` and never explain the world.
- **Expeditions** unlock Codex entries the way contracts always did: a squad home from a region unlocks that place, and the dangers it faced unlock their entries. Old Pellam, its zones, the other sites' deeper zones and bosses, and the dive's own monsters have no entries yet (a Pellam job counts as Varrow); they are described only in their own text (the site and zone cards, and the log). *(Open: Codex entries for Old Pellam.)*
- **Heard in Varrow:** one line of street talk a week in the week report, chosen to reflect the Debt clocks, decrees in force and story facts. Some lines unlock Codex entries.

## 7. Writing rules

### Plain writing (the owner's rules, 2026-11-29)

The owner's first playtest with notes (v0.17.0) rejected the old "dry wit" style outright: "AI nonsense", "fluffy, meaningless nonsense", "Stoopppp", "please stop with these negation statements. They're exhausting and off-putting." These rules replace it, and they outrank everything else in this section.

- **Every sentence must tell the player something they need:** what happened, what it costs, who wants what, or what they can do. If a sentence is only there for flavor or atmosphere, cut it. ("Wat is offered a herring for nothing and takes it." "The first soldier calls the step." Both go.)
- **The style checker** (`npm run style`) is advisory. It skips initials ("M. H."), numbers in words ("two hundred and eighty") and lines marked `// style: voice`. Use that marker only on a character's own speech whose short sentences are how they talk, never on narration or a narrated beat ("Fenn nods.").
- **American spelling** (the owner's choice, 2026-12-15): color, armor, gray, toward, afterward, pry, and -ize. The healing item is the **Healing Draft** and the pack supply is **Drafts**; the fen village is **Coldharbor**. Saved ids keep their old spelling (`draught`, `draughts`, `colours`), because saves store them.
- **No quirky asides or "telling details".** No dogs that might be a joke, no landladies who decide not to see things, no one "minding their own business very hard", and no spelling mistakes on the notice board. Write what happens, plainly.
- **No tacked-on ", and ..." clauses.** Don't end a sentence with ", and [a little extra observation]" ("and it goes in deep", "and the first guard does not let them finish", "and she's been reading the notice board while she waited"). One idea per sentence. Join two clauses with "and" only when both carry real information.
- **No negation statements.** Say what someone does, not what they don't do: "Nils attacks first", not "Nils does not wait". Avoid "nobody", "does not", "doesn't", "never" and "not" as a way of describing something. Use them only when the fact itself is negative ("The lender won't wait past week 6").
- **No narrated subtext or character commentary.** No "she's the kind of person who...", "she says it the way a clerk reads out a date", "she doesn't smile, so it's hard to tell". Give the line and let it stand.
- **No pauses or beats.** No "You don't answer straight away", "a beat", or "for a long moment".
- **Explanations are plain.** Rules, prices and politics are said in ordinary words a player understands on first read. Say "50% more" or "half price", never "half as much again". Name the effect on the player: "Iron costs 50% more this year."
- **Titles and labels say what they mean.** A start option's title and text must tell the player what changes in their game. No mood phrases ("A coin nobody trusts", or "Business as usual" with "which is quite enough").
- **Complete, plain sentences.** No clipped fragments for punch, no lists of three for rhythm, no stock dialogue adverbs, no neat morals, and at most one simile per scene.
- **Dialogue is short and direct.** People say what they want and why. Keep each speaker's register (below), but a register is word choice and manner, never padding.

- **Characters have their own registers:** Vorn is clipped and practical, Fenn is tired and polite, Marta is chatty and folksy, Dagny is blunt and swears a little. Coster is fussy about exact amounts, Brune is brisk and practical, Pask never answers a question directly, Mayne is loud and friendly, Plaice reads clauses aloud, Lady Aske is charming and vague about money, and Jory only ever makes remarks, though he may say plainly how serious the risks are; he never coaches.


- **Expedition log lines** are the narrator's, in the present tense, one or two sentences each. Members are named (`{a}`) or called "they", never "he" or "she". Give each situation at least two versions (some rare ones, such as crits and the Sink changes, still have only one), and a line that only makes sense in one place (a grate, a drain, the Sink, the fens) goes under that place's key (`key:<site>`, `key:town`, `key:overland`) so it never turns up somewhere else. Keep the number of versions of an existing situation the same when rewording it: the count feeds the dive's random draws, so changing it changes what happens in trips already in a save.
- **Monsters are animals, people or mechanisms.** Write them as such: hungry, frightened, paid, or following old instructions. Nothing is evil, cursed or ancient.
- **Plain, concrete language.** Name the thing: "a porter's hook", not "a weapon of the common folk".
- **Avoid tired fantasy vocabulary.** No "ward" as a city district; avoid "shadows gather", "ancient evil", "the realm trembles", chosen ones, prophecies. Names should sound like real places and people, not adjective-noun compounds (*Gilded X*, *Iron Y*).
- **Characters have their own motives.** Everyone wants something reasonable from their own point of view.
- **Questions should pay off.** Asking things in a conversation should earn information, Intel, Influence or facts that open options later, not just flavor.
- **Show the cost before the choice.** Every choice with a mechanical effect says so in its detail line.
- **Placeholders** are only filled from engine data (member names, items, tags). Never hand-write a name that the game might have killed or removed.

## 8. Adding or changing story: checklist

1. Register any new fact in `facts.ts` (and add to `EXCLUSIVE_FACTS` if needed).
2. Declare `npcs`, `after` and `window` on story beats.
3. Write the conversation; make sure every `next` points at a node.
4. Run `npm test`. It must pass, including the story checker.
5. Run `npm run story` and read the coverage report: timing, branch usage, endings.
6. Run `npm run playthroughs` and read at least one transcript end to end.
7. Update this file.
8. A Date that names a character lists them in `npcs`. Its met and missed lines must not contradict a beat that can fire in the same weeks.
9. Run the `plain-words-reviewer` and `story-path-auditor` agents on the change, and fix what they find before the pull request.
