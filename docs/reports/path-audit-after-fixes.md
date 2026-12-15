# Path audit after the fixes (v0.19.4)

Branch `claude/audit-fixes`. The first `story-path-auditor` run on v0.19.1 (`path-audit-silver-vorn-coster-aske.md`, `path-audit-hobbs-dagny-pask-brune-mayne-plaice.md`, `path-audit-backers.md`, `path-audit-hall-world-road.md`) reported 55 findings it did not fix. This report says what happened to each one, then gives the results of the re-run on the fixed branch.

## Before and after, by severity

**Before:** the first audit, four auditors on v0.19.1. **After:** the final re-run on this branch, two auditors over all 14 threads (`path-audit-final-1.md`: threads 1–7; `path-audit-final-2.md`: threads 8–14), after main was merged in (v0.20.3). Two intermediate audits checked the fixes as they landed (`path-audit-fixes-group1.md`, `path-audit-fixes-group2.md`); their findings are fixed or listed below.

| Severity | First audit: found | First audit: reported, left open | Final audit: found | Fixed on this branch since | Still open |
|---|---|---|---|---|---|
| Critical | 2 | 1 | **0** | — | 0 |
| Major | 9 | 5 | **3** distinct (one found by both auditors) | 3 | **0** |
| Minor | 55 | 30 | **20** | 10 | **10** |
| Note | 20 | 19 | **13** | — | 13 (no defect) |

The 55 the first audit left open: **38 fixed** (the critical, all 5 majors, 28 of 30 minors and 4 notes), **3 fixed in part** (minor 10, notes N2 and 20 of the hall), and **14 not fixed** (one minor, Aske's question, and 13 notes), each with its reason in the tables below.

**The three majors of the final audit, all fixed:**
1. Unresolved merge-conflict markers in `docs/STORY.md` §5b from merging main. Resolved, and a test now fails on any conflict marker in `docs`, `src`, `scripts` or `tests`.
2. Isbet kept the river pact after the guild killed Marta while the dispatch said she was more aggressive. The dispatch now says she keeps her pact on the river work and goes after the guild's other contracts; Half a Year's pact line is hidden during open war.
3. Plaice was still named after his death in the Assay Office's inspection intel and the faction blurb. Both now name the Master Assayer.

**The ten minors still open** (details and proposed text in `path-audit-final-1.md` and `-2.md`):
- "First call" (Vorn, Coster, Orme) is promised and never called on. This is the owner's call: give `bank_paid_loan` an Act II payoff, or drop the words.
- Door checks still apply their world effects in the yard (Heat, a wound on the roster), so an attentive player can read the outcome there. The text and effect lines no longer give it away, and the held-back lines go into the trip log. Holding the effects themselves until the trip settles is an engine change (option (b) in the engine review).
- *Fresh Tracks* reveals the job's dangers in the yard.
- Mayne's "Let them decide" is always right when loyalty is 50 or more, and its detail line leaves out the attitude changes.
- Tobin's unemployed veteran lodges at the Kettle where Mayne recruits; nothing says why they haven't joined.
- The backers' pension job can still be on the board when Tobin's and Gil's later beats fire, and they don't mention it.
- Gil praises "honest books" right after the guild lost the pension chest.
- "Tobin made me come" comes before the player meets Tobin.
- Mirela's "doesn't know yet" never pays off.
- The bible says Gil knows Mayne; no scene shows it.

**Tool results on the final branch:**
- `npm run paths`: 14 threads, 63 scenes, 883 routes, 307 outcomes, 436 combinations (297 unseen in 400 games; nearly all are one backer's thread paired with another backer's facts, which can't happen in play); 0 routes end without closing; **0 unchecked character names; 0 choices on a job that had left**.
- `npm run story`: 0 violations, 0 unreached, nothing read but never set, nothing set but never used.


## What happened to the 55 reported findings

**Fixed** means the game now does what the finding asked, or something that settles it. **Not fixed** gives the reason.

### The Crown's silver, Ostrander's, the lender, the Fourteen (13)

| # | Severity | Finding | Outcome |
|---|---|---|---|
| 1 | Critical | *Vorn Asks About the Silver* fired after the convoy had left in 64% of firings | **Fixed.** It fires only while the convoy is on the board (window 8–14, 90% a week, so usually the week after the guild accepts). The explorer now has a `job-gone` check that fails `npm run story` if any choice tags or reveals a story job that has left the board; with the old gate it reports 117 cases. |
| 2 | Major | Half a Year fired while the Aske or tapestry job was open | **Fixed.** It waits until no Act I story job is on the board or on the road; in the explorer it fired as late as week 30 (10 of 243 firings after week 26). The salts' "still waiting" line could no longer show, so it and its fact `salts_accepted` are retired. |
| 3 | Major | Coster asks "what did I do wrong" after being blackmailed | **Fixed.** New fact `coster_squeezed` (lean on him, or sell the page to Vorn) blocks *Coster Takes It Personally*; Half a Year says he avoids your people. |
| 4 | Major | The bank's loan offer promised a bank debt that never exists | **Fixed.** The result says Vorn pays 200 silver of the loan to the lender, for first call on your time ("its jobs would come before anyone else's"). Coster's echo talks about first call, not a rate. The offer needs at least 200 owed. |
| 10 | Minor | A successful lie to Vorn paid nothing | **Fixed.** It sets `vorn_misled`; the payment day (delivered) says the bank's factor was a week too late for the wagons. |
| 11 | Minor | "Lend the Crown the money" is never repaid | **Fixed.** The choice is "Pay the Crown 150 and hang the tapestry here". |
| 12 | Minor | Fenn says the Hobbs' silver "went missing" after you proved it | **Fixed.** `hobbs_skim_proved`; Fenn thanks you for it. |
| 13 | Minor | Half a Year's `aske_betrayed` line implied invitations | **Fixed.** Lady Aske tells the other families the guild told the bank's assessors about her silver. |
| 14 | Minor | The payment day names Marta without checking she is alive | **Fixed.** It says "the firm" when she is dead. |
| 15 | Minor | Aske's "why not sell it" question pays nothing | **Not fixed.** Her answer is her motive, which the player needs to judge an illegal job; §7 counts information as a payoff. A mechanical reward would make the question a must-click. |
| 16 | Note | Vorn names Marta before the player meets the Hobbs | Already handled before this branch ("Marta Hobb"). The new path check now also lists Marta in `ostrander_agent`'s `npcs`. |
| 17 | Note | "The quarter payment is due" | **Fixed.** "The Crown's payment day is coming". |
| 18 | Note | Unseen combinations | No change: rare, not impossible, as the first audit found. |

### Hobb & Daughters, the Lower Town, the Mudlarks, Saint Oda's, the Ninth, the Assay Office (17)

| # | Severity | Finding | Outcome |
|---|---|---|---|
| m8 | Minor | Ansel goes to the galleys "in ten days", the job lasts six weeks | **Fixed.** "When the next cart of prisoners leaves for the galleys at Port Anselm", in the scene and the contract. |
| m9 | Minor | Brune never mentions the salts again | **Fixed.** *The Bank's Gift* opens with the salts' outcome. |
| m10 | Minor | The Porters' Feast has Dagny vouching for a guild that turned her down | **Fixed.** Only if the guild has met her and her attitude is not negative. |
| m11 | Minor | "Marta must not find out" never pays off | **Fixed.** The sentence is cut. |
| m12 | Minor | Marta's offer never names the 150 silver | **Fixed.** She names it. |
| m13 | Minor | The license is "sixty silver a year" but never comes due | **Fixed.** "The license costs sixty silver." |
| m14 | Minor | An Arcanist guild with a stillroom never hears Plaice wrote the fire report | **Fixed.** The stillroom opening adds his line for the Arcanists. |
| m15 | Minor | The question to Mayne pays nothing | **Fixed.** +1 Intel. |
| m16 | Minor | The informant goes to Marta after her death | **Fixed.** Names her only while she is alive. |
| N1 | Note | 210 of 400 games never meet Dagny | **Fixed.** See "Dagny" below. |
| N2 | Note | Unclaimed promises in the Lower Town | **Fixed in part.** "I owe you" is paid: once Ansel is out she sends dock news. Refusing her sends Ansel to the galleys (`ansel_lost`), which Half a Year reports. **Not fixed:** a member who leaves with Mayne is never mentioned again; that needs a fact per member, and ARC.md's Mayne scenes are the place for it. |
| N3 | Note | Brune's donation choices set no facts | **Not fixed.** Nothing reads them yet; ARC.md's *Fever in the Lower Town* (Act II) is where they would be read, so the facts belong in that PR. |
| N4 | Note | Pask's leftover page is never used | **Not fixed.** Left for Act II (ARC.md's Coster and Pask leads). |
| N5 | Note | Marta's cake ignores a feud | **Fixed.** No cake while the Hobbs are at open war with the guild. |
| N6 | Note | Plaice takes a bribe though written "by the rules" | **Not fixed.** A fair design choice (the first audit said so); the bribe is a hard check and he takes it personally when it fails. |
| N7 | Note | The Ninth is a one-scene thread | **Not fixed.** ARC.md gives Mayne his Act II scene. |
| N8 | Note | After Marta's death, the share runs on with no buy-back | **Not fixed.** ARC.md's Hobbs succession scene (Act II, 53) covers it; a stopgap here would be overwritten. |

### The backers (12)

| # | Severity | Finding | Outcome |
|---|---|---|---|
| M8 | Minor | Sending Tobin's comrade to Mayne is never mentioned | **Fixed.** `vets_comrade_ninth`; Tobin says where the comrade is (or that they went back to the docks if the Ninth broke up). |
| M9 | Minor | The +15 from the payment plan is unexplained | **Fixed.** Varley pays 45 now; the guild keeps a third. |
| M10 | Minor | "You charged me the posted rate" points to nothing | **Fixed.** "You kept to the terms you set." |
| M11 | Minor | "Send her back to her tests" leads nowhere | **Fixed.** She "starts testing" (she had never started). |
| M12 | Minor | Mirela is the speaker but says nothing | **Fixed.** She speaks in both inspection versions. |
| M13 | Minor | Same as m14 | **Fixed** with m14. |
| M14 | Minor | The wool merchants' seat promises weekly work | **Fixed.** The seat is where they "decide who gets their business". |
| N1 | Note | No backer fact is read after the payoff | **Not fixed.** The payoff choices set no facts, so a Half a Year line needs new facts on every payoff choice; ARC.md plans the backers' Act II returns, which is where those facts would be read. |
| N2 | Note | Orme's first call and posted rate lead to the same favor | **Not fixed.** A real but thin choice; changing it is a design call. |
| N3 | Note | Arcanist tests usually beat brewing | **Not fixed.** A balance call for `balance-reviewer`. |
| N4 | Note | "Turn them away" gives the closed Hobbs renown | No change: harmless while the rival is inactive. |
| N5 | Note | Elsie Varley lives on the guild's own street, unmentioned | **Not fixed.** A missed chance for color, which §7 asks us to leave out unless it informs. |

### The hall, Varrow at large, On the road (13)

| # | Severity | Finding | Outcome |
|---|---|---|---|
| 1 | Major | A Volunteer can be a Veteran of the Lost War | **Fixed.** New effect `recruitNoTraits`: the kid is never a veteran, a drunkard or greedy, and is always Lower Town Born. |
| 2 | Major | A Volunteer ignores the hall's size limit | **Fixed.** Needs room in the hall. |
| 3 | Minor | Door scenes report outcomes nobody in the yard could know | **Fixed.** See "Door scenes" below. |
| 4 | Minor | Bad Nights counts a Chaplain away on a job | **Fixed.** |
| 5 | Minor | Bad Nights picks someone who never met the dead | **Fixed.** Only members who were in the guild when they died. |
| 6 | Minor | A Matter of Wages: "bled for this guild" with no contracts; Hobbs after the firm closed | **Fixed.** |
| 7 | Minor | Hobb's People Are Packing ignores `isbet_pact` | **Fixed.** Isbet sends word this job is outside your arrangement; the raid's detail names her attitude cost. |
| 8 | Minor | Watched assumes people are waiting at every job | **Fixed.** Fires only for jobs with thugs, soldiers, guards, hedge-wizards or a crowd. |
| 9 | Minor | A Page in the Roll is remembered by nothing | **Fixed.** `roll_names_hung` / `roll_struck`; Jory's week-report remark after a later death follows the choice. |
| 10 | Minor | A Letter from Home: every mother lives in Harrowmere | **Fixed in part.** No place is named. **Not fixed:** once per member; that needs per-member memory, a new piece of saved state, for a rare repeat. |
| 18 | Note | Always-right cheap options | **Not fixed.** A balance call. |
| 19 | Note | The wounded carter's bandit news pays nothing | **Not fixed.** The scene's choice is about helping him, and it already costs and pays; a reveal would make "Help him" always right. |
| 20 | Note | These threads carry no story state | Partly answered by #9 (the roll). |

## Dagny

Three of the four riot outcomes used to end her thread. Now *Dagny Asks* fires after every outcome (`met_dagny`, `riot_barred` are new facts). A guild that fed the crowd already knows her. Any other guild meets her when she comes about her brother, and she starts from how it handled the riot:

- **Held the line** (`riot_held`): "Your people held the line in the bread market without hurting anyone. The porters noticed." She starts warmer (+10).
- **Broke the crowd** (`riot_broken`): "I haven't forgotten it. But getting Ansel out of the chain-house will take a fight, and your people can fight." She starts colder (−15).
- **Barred the doors** (`riot_barred`): "I'm asking anyway. The other guilds want more than I can pay." Colder (−10).

The cold openings close differently ("Get him out and we're square", "I didn't expect anything else from you"). Freeing Ansel, however she started, makes her send dock news. `met_dagny` is the fact ARC.md (Act II) reads for her strike and later scenes, so every guild can reach them. In the explorer she now comes in every game that reaches her window (before: 50%).

## Door scenes

STORY.md §5b already said door scenes are news brought to the yard. The text now matches: a choice's result says what the squad was ordered to do, and a check that plays out on the road shows its odds with "The trip log will say how it went" instead of Success or Failure. The outcome is a line in the trip log, and the effect lines that would give it away ("X was hurt", a Heat change) go there too. A check settled in the yard (talking the deserter round) reads as before. §5b has a new "Tense" paragraph.

## Path tool

- **Characters named without a check** (`scripts/story-paths.ts`): a scene that names Marta, Isbet, Mayne, Plaice or Coster without listing them in `npcs`, outside a branch that checks on them, is listed under the scene and counted in the header and the console line. With `isbet_kettle`'s old `npcs` it flags "Tell Marta about this". On this branch it found 6 more, all fixed (`ostrander_agent`, `pask_strongbox`, `orme_visit`); it now reports 0.
- **Where story jobs are** (`scripts/story-check.ts`): the explorer records each open story job, on the board or on the road, every time a scene fires, and `npm run paths` prints it under each scene ("Story jobs open when it fired"). A choice that tags or reveals a story job that is no longer on the board is a `job-gone` violation, so `npm run check` fails on a repeat of the Vorn bug.
