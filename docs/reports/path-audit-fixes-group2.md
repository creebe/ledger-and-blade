# Path audit: do the group 2 fixes hold? (dagny, road, hobbs, pask, brune, mayne, plaice, hall, backers)

Scope: commits `d0e5513` (Dagny comes back after every riot outcome), `744c8d8` (door scenes: results give the order, outcomes in the trip log) and `dcd99b9` (remaining minors), judged against the working tree. During the audit another session committed `eb5344e` (plain-words fixes on groups 2-4 and path-tool changes), which rewrote several of the lines under review. Findings cite the tree at `eb5344e`, and say where a line came from that commit. Following the brief, no file under `src/`, `scripts/` or `docs/STORY.md` was edited and nothing was committed, so every finding below is **Reported**.

## Tool summaries

- `npm run paths`: `story paths: 14 threads, 63 scenes, 860 routes, 315 outcomes, 180 combinations (81 unseen in 400 games); 0 routes end without closing`.
- `npm run story`: `violations: 0; unreached: 0; read-never-set: none; never-set: none`. Silver endings: delivered 51, lost 27, abandoned 15, declined 100, guild fell first 207.
- `npx tsc --noEmit -p .`: clean. `tests/audit-fixes.test.ts`: 5 of 5 pass.
- Scratch explorer run (400 games, 30 weeks, `exploreStory`; the script is in the scratchpad, not the repo). It counts Dagny's outcome by riot outcome, because the path tool can't see the computed `met_dagny` (see finding 18):

| Riot | Met Dagny, Ansel freed | Met Dagny, Ansel lost | Met Dagny, job still open | Never met |
|---|---|---|---|---|
| fed | 64 | 100 | 26 | 0 |
| held | 11 | 12 | 1 | 1 |
| broken | 33 | 44 | 1 | 3 |
| barred | 41 | 53 | 5 | 5 |

The 9 "never met" games ended before week 15 (most of them because the guild went bankrupt). `dagny_brother` fired in 377 of 400 games.

## What was read

| Thread | Scenes | Routes | Paths | Combinations |
|---|---|---|---|---|
| 4. Hobb & Daughters | 4 | 24 | 12 | 6 |
| 5. The Lower Town (Dagny) | 3 | 46 | 30 | 11 |
| 6. The Mudlarks | 3 | 29 | 12 | 4 |
| 7. Saint Oda's | 3 | 26 | 11 | 3 |
| 8. The Ninth | 1 | 6 | 1 | 1 |
| 9. The Assay Office | 2 | 22 | 5 | 2 |
| 11. The backers | 13 | 267 | 142 | 4 |
| 12. The hall | 7 | 18 | 8 | 3 |
| 14. On the road | 10 | 40 | 12 | 1 |
| **Total** | **46** | **478** | **233** | **35** |

I also read the source the fixes depend on: `resolveEvent` and `applyEventEffect` / `applyMissionEffect` (`story/scenes.ts:158-370`), `applyContractEffect` (`core/effects.ts:30-50`), `weeklyJory` (`story/codex.ts:30`), `afterLeaderDies` (`rivals/war.ts:382-410`), the Ansel contract (`contracts.ts:724-750`), the Porters' Feast (`dates.ts:193`), and the trip log's road lines (`expeditions/dive.ts:1174`).

## Do the fixes hold?

| Fix | Holds? | Evidence |
|---|---|---|
| Dagny comes after every riot outcome | **Yes** | `cast.ts:357` has no condition beyond `after: ['bread_riot']` and Dagny alive. In play, every riot outcome reaches her (table above). |
| A distinct start for each riot outcome | **Yes** | Openings differ for all four (`cast.ts:368-378`). Starting attitude is +10 (held), −15 (broken) or −10 (barred) (`cast.ts:381`). Broken and barred share the cold replies (`cast.ts:389, 410`), and their openings tell them apart. |
| She introduces herself if unmet; Codex and Feast follow | **Yes**, with a gap for old saves (finding 7) | `cast.ts:368-370`, `codex.ts:153-154`, `dates.ts:201`. |
| Freeing Ansel brings dock news | **Yes** | `events.ts:681`: `dagny_contact or ansel_freed`. The detail lines promise it (`cast.ts:387, 399`), except on the Pask choice (finding 4). |
| Refusing sends Ansel to the galleys | **Yes** | `cast.ts:405-409` sets `ansel_lost`. Since `eb5344e`, the detail and result both say so. Half a Year reads it (`events.ts:506`). |
| "Next galley cart" replaces "in ten days" | **Yes** in the game (wording changed again in `eb5344e`); the bible still quotes the old wording (finding 14). | `cast.ts:371`, `contracts.ts:729`. |
| Door results give only the order | **Text: yes. Effect lines: no** (finding 1). | Every `resultText` in `field.ts` now states an order. A road check shows its odds and "The trip log will say how it went" (`scenes.ts:175-182`). But `applyEventEffect` still prints the outcome's effect lines into the same reply. |
| Outcomes in the trip log, past tense | **Yes**, except "Let them go first", which writes no log line (finding 6) | `field.ts:53-243`; the lines reach the trip log as road entries (`dive.ts:1174`). |
| Crown's Wagons and the carter no longer report the road | **Yes** | `field.ts:139, 226-231`. |
| *Watched* only for jobs with people at the end | **Yes** | `field.ts:30-34, 93`. |
| Isbet's pact acknowledged at the door | **Yes** | `field.ts:152-156`. |
| Marta names her price; no cake in open war; informant checks Marta | **Yes** | `events.ts:281`, `cast.ts:565`, `events.ts:695`. |
| Plaice: the license costs sixty silver; Plaice's fire line in a college stillroom | **Yes** | `cast.ts:446-451`. |
| Mayne's question pays +1 Intel | **Yes** | `cast.ts:107-110`. |
| Brune mentions the salts | **Yes**, with one wording slip (finding 12) | `cast.ts:724-729`. |
| `roll_names_hung` / `roll_struck` | **Yes**, but the payoff is rare (finding 13) | `cast.ts:789-800`, `codex.ts:352-364`. |
| Bad Nights, Wages, Letter from Home, Volunteer | **Yes** | `events.ts:604-650, 745`. |
| Backers: Tobin remembers the Ninth; Orme's plan, rate and seat; Mirela speaks | **Yes**, with new slips in Mirela's lines from `eb5344e` (findings 8 and 9) and one wording slip in Tobin's line (finding 15) | `backer-scenes.ts:187, 221-222, 353, 381-383, 684-685`. |

## Findings, most severe first

### 1. Major: door results still show the outcome, through the effect lines. Reported.
- **Thread:** On the road. **Path 14.1.1** (ford, routes 3/4), **14.3.1** (ambush, routes 1/2), **14.6A-C.1** (raid, routes 3/4).
- **Where:** `src/engine/story/scenes.ts:184` (`applyEventEffect(state, effects, ev, lines)` runs on the outcome's effects); `scenes.ts:365` (`${v.name} was hurt.`); `core/effects.ts:38` (`Heat +N`); `field.ts:59, 106, 174-175`.
- **What's wrong:** After a failed ford or ambush, the reply in the yard reads, for example, "(63% chance. The trip log will say how it went) The squad sets out to ford the river, roped together. Bren Marlow was hurt." The raid gives its result away both ways, because success shows "Heat +2." and failure shows "Heat +5. … was hurt." The wound also lands on the member's health at once, so the roster shows it before the squad has left. Ambush success and both stealth results show no line, so only some outcomes leak.
- **Why it matters:** This is exactly what §5b's tense rule forbids, and it now sits right after the line saying the trip log will tell. A careful player sees the contradiction on most road checks.
- **Fix (engine):** In `resolveEvent`, when `door && choice.check`, send the outcome's lines to a scratch array, e.g. `applyEventEffect(state, effects, ev, door && choice.check ? [] : lines)`. Keep the detail line, which already states the Heat cost of each result. Better still, apply `mission.wounds` inside the sealed trip rather than to health in the yard (for `engine-reviewer`), so the roster can't give the result away either.

### 2. Minor: `riot_barred` is set but nothing reads it. Reported.
- **Thread:** Lower Town. **Path 5.1.5.** The report says: "Also set on some of these routes, read by nothing later: `riot_barred`."
- **Where:** set at `events.ts:346`. The barred case is the `else` branch in `cast.ts:378` (Dagny) and `cast.ts:767` (Fenn's letter).
- **What's wrong:** The fact was added to give the barred doors a name, but every reader still reaches that case through "none of the other three". CLAUDE.md asks for no unused facts. `npm run story` doesn't catch set-but-unread facts.
- **Fix:** Read it explicitly: `: s.flags.riot_barred ? '"You barred your doors …"' : ''` in `dagny_brother`, and `s.flags.riot_barred ? '"I hear you kept your doors shut …"' : ''` in `fenn_letter`. A pre-v0.19.4 save that barred its doors then gets no riot line, which is harmless. Alternatively, have the story checker flag set-but-unread facts.

### 3. Minor: Dagny's broken-riot opening says it will take a fight, but the next choice is to pay a fine. Reported.
- **Thread:** Lower Town. **Variants 5.2G and 5.2H** with `riot_broken`.
- **Where:** `cast.ts:377` (rewritten in `eb5344e`).
- **What's wrong:** "getting Ansel out of the chain-house will take a fight, and your people can fight." Two lines later the player can pay a 90-silver fine and Ansel walks out. The contract says "Get him out by talk, bribe or force", and its phases are Guile and Stealth first.
- **Fix:** `"Your people cleared the bread market for the Treasury, and porters got hurt. I haven't forgotten it. But the toll-men won't let Ansel go for asking, and your people don't scare."` This also fixes finding 5 for Dagny.

### 4. Minor: the Pask choice doesn't say what success brings. Reported.
- **Thread:** Lower Town. Paths 5.2A/C/E/G.1, route 2.
- **Where:** `cast.ts:393`.
- **What's wrong:** "We'll get him out." lists "Success: Lower Town +10, and Dagny sends you news from the docks." The Pask route adds the same contract, but its detail says only "Adds the contract and reveals one of its dangers. Mudlarks +3." It looks like the weaker choice.
- **Fix:** `detail: 'Adds the story contract "Ansel Fell at the Chain" and reveals one of its dangers. Mudlarks +3. Success: Lower Town +10, and Dagny sends you news from the docks.'`

### 5. Minor: a failed hold of the line is called "breaking heads". Reported.
- **Thread:** Lower Town. **Path 5.1.4 route 1** → Variants 5.2G/H; also Pask (`pask_chain` `why` node).
- **Where:** `events.ts:381` (the hold fails: "The line gives way. One of your people is trampled …"); `cast.ts:377`; `cast.ts:248`.
- **What's wrong:** A player who chose "Hold the line without drawing blood" and failed the check gets `riot_broken`. Dagny then says "Your people broke heads in the bread market for the Treasury", and Pask asks "Who broke heads in the bread market for the Treasury?" Their own riot result only said the line gave way.
- **Fix (text only, no new fact):** Use wording that fits both routes. For Dagny, see finding 3. For Pask: `"Who cleared the bread market for the Treasury? A guild like that can stomach a little smuggling."`

### 6. Minor: "Let them go first" leaves nothing in the trip log. Reported.
- **Thread:** On the road. Path 14.6A-C.1, "Let them go first".
- **Where:** `field.ts:181` (`effects: { mission: { chain: 1.1 } }`, no `log`).
- **What's wrong:** Every other door order that changes the trip writes a log line. This one makes the fights harder and says nothing, so the trip log doesn't explain why.
- **Fix:** `effects: { mission: { chain: 1.1 }, log: 'Hobb & Daughters reached the job first, as you let them, and stirred things up before your squad arrived.' }`

### 7. Minor: the Porters' Feast forgets Dagny on saves from before v0.19.4. Reported.
- **Thread:** Lower Town (Date `porters_feast`).
- **Where:** `dates.ts:201` reads only `s.flags.met_dagny`. `cast.ts:6-7` defines `metDagny` because old saves have `dagny_contact` or `dagny_friend` without `met_dagny`, and `codex.ts:154` uses the same fallback.
- **What's wrong:** A guild that fed the riot before the update loses "Dagny says the guild might be asked."
- **Fix:** `(s.flags.met_dagny || s.flags.dagny_contact || s.flags.dagny_friend)`. Better, add a `migrateSave` step that sets `met_dagny` from those two facts, then every reader can use `met_dagny` alone.

### 8. Minor: Mirela repeats the narrator in the licensed version. Reported.
- **Thread:** Backers. **Variants 11.13E-G.**
- **Where:** `backer-scenes.ts:684` (from `eb5344e`).
- **What's wrong:** "Your license covers it. "Your license covers my still," Mirela says." The same fact appears twice in a row.
- **Fix:** `"An Assay Office clerk inspects your cellar and finds Mirela's still. Your license covers it. \"Now he has to let me work,\" Mirela says."`

### 9. Minor: Mirela's unlicensed line contradicts what paying the fine does. Reported.
- **Thread:** Backers. **Variants 11.13H-J**, "Pay the Office's fine".
- **Where:** `backer-scenes.ts:685` (from `eb5344e`); the result at `backer-scenes.ts:589`.
- **What's wrong:** Mirela says "The Office wants its fine before I brew again", which implies that paying lets her brew. Paying instead "writes a receipt and seals the still".
- **Fix:** `"\"If the guild won't pay, the clerk takes my still,\" Mirela says."` This fits both results: paying seals the still, refusing loses it.

### 10. Minor: after "we're square", a cold Dagny stays cold. Reported.
- **Thread:** Lower Town. Combinations 4 and 6-8 (broken or barred, `ansel_freed`).
- **Where:** `contracts.ts:740` (`onSuccess` has no Dagny effect); `cast.ts:389`; `dates.ts:201`.
- **What's wrong:** After the broken riot and a successful rescue, Dagny is at −5. She said "Get him out and we're square." Half a Year says "Dagny makes sure everyone knows who got him out", and she sends dock news, yet the Feast still leaves her out (attitude < 0). The two messages disagree.
- **Fix:** If `ContractEffect` supports it, add `npc: { id: 'dagny', attitude: 15 }` to `ansel_chain.onSuccess`, matching the fine's +15. Otherwise, gate the Feast line on `ansel_freed` as well.

### 11. Minor: the Lender's Board talks about a loan the guild may have paid off. Reported.
- **Thread:** Backers. **Variants 11.7B-H.**
- **Where:** `backer-scenes.ts:374-383`. The choices switch on `owesLoan(s)` (`orme_board` c2/c3, c4/c5); the text doesn't.
- **What's wrong:** With no loan owed, the text still says "Your guild's loan is on the list", "take 60 off your loan" or "The board wants your loan to cost more". The choices offered are then the board's fee or a "bad risk" mark. This is rare in Act I.
- **Fix:** Branch the text on `owesLoan(s)`. For example, "I can ask the board to pay you its fee of 60 silver" in place of "take 60 off your loan", and "The board wants to mark you as a bad risk" in place of "wants your loan to cost more".

### 12. Minor: Brune asks for advice "again" when she never asked before. Reported.
- **Thread:** Saint Oda's. **Variants 7.3A and 7.3D.**
- **Where:** `cast.ts:727`.
- **What's wrong:** "The salts you brought broke the fever. I'd like your advice again." In *Fever Salts* she asked for salts, not advice.
- **Fix:** `'"The salts you brought broke the fever. Now I need your advice." '`

### 13. Minor: the roll-of-the-dead payoff is rarely seen. Reported.
- **Thread:** The hall. **Paths 12.6.1 and 12.6.2.**
- **Where:** `codex.ts:352-364` (the line is valid only in the week of a death and the week after); `story/codex.ts:31` (Jory speaks in 25% of weeks, a weighted draw against the candle line and others).
- **What's wrong:** The detail promises "Later deaths go on the board too." But the remark turns up after perhaps one later death in six. `jory_page` itself fired in only 55 of 400 games.
- **Fix:** Add the line to the death dispatch (the week report's entry for the dead member) when `roll_names_hung` or `roll_struck` is set, rather than relying on the random Jory draw.

### 14. Minor: the bible quotes wording the game no longer uses. Reported.
- **Where:** `docs/STORY.md:182` ("Ansel goes "with the next galley cart"", and "Any other guild meets her here" with the old opening). `eb5344e` changed the scene to "When the next cart of prisoners leaves for the galleys at Port Anselm, he goes with it", and the broken-riot line to "will take a fight". The bible wasn't updated in that commit.
- **Fix:** Update §5 beat 11 to quote "the next cart of prisoners", and update the broken-riot summary to match whatever line lands from finding 3.

### 15. Minor: Tobin's comrade goes "back" to the docks. Reported.
- **Thread:** Backers. **Variants 11.4C/G/K/O/S** with Mayne dead.
- **Where:** `backer-scenes.ts:222`.
- **What's wrong:** "went back to the docks when the Ninth broke up". The comrade never worked the docks: *A Soldier Who Needs Work* says they had been out of steady work since the war.
- **Fix:** `'Tobin says his comrade went to work on the docks when the Ninth broke up.'`

### 16. Minor: Nan says the guild "has gone over to the bank" even if it never worked for the bank. Reported.
- **Thread:** Backers. **Variants 11.10C, 11.10E-G**, "Leave the meeting".
- **Where:** `backer-scenes.ts:438`.
- **What's wrong:** The line is the same with or without `ostranders_open`. `coop_cart` already reads that fact.
- **Fix:** `resultText: s.flags.ostranders_open ? 'Nan tells the room the guild has gone over to the bank.' : 'Nan tells the room the guild has forgotten who paid for its license.'`

### 17. Note: the path tool can't audit the door rule.
- **Where:** `scripts/story-paths.ts` (owned by another session).
- **What's wrong:** A failed door check (no `failText`) is printed with no Result, although the player sees the `resultText` and the odds note. `log` effects aren't printed at all. The report therefore can't show whether the trip log is in the past tense or what it says. Finding 1 could only be found by reading the source.
- **Proposal:** For a choice on a mission event with no `failText`, print the result as `resultText` with "(N% chance. The trip log will say how it went)". Show `log` in **Effects** as `trip log: "…"`. Print the effect lines `applyEventEffect` would add.

### 18. Note: the path tool can't see computed `flags`, so the Dagny combinations table looks wrong.
- **Where:** `cast.ts:382-410` (`flags: met` is a variable); `story-paths.md` §5.4 rows 4 and 6-10.
- **What's wrong:** The table shows `not met_dagny` after `dagny_brother` for the held, broken and barred routes, and 0 games seen for each. In play these games do meet her (table above). "Variant" headings list only `riot_held` and `riot_broken`, never `riot_barred` or `met_dagny`, because `metDagny(s)` is opaque to the export.
- **Proposal:** Make the export evaluate `choices(s)` for each variant's state so computed `flags` are captured, or write the facts out as literals in each branch.

### 19. Note: a fighter complaining that porters earn more reads oddly.
- **Where:** `events.ts:611`, *A Matter of Wages*, once both rival firms are gone.
- **Note:** "porters on the docks get two silver a week more than I do". It is plausible, but a guild fighter would more likely compare with the bank's toll-men or the watch. For the owner to decide.

### 20. Note: *Watched* hints at hidden dangers.
- **Where:** `field.ts:30-34, 93`.
- **Note:** The scene fires only if there are people at the job, counting dangers not yet revealed. A player who knows the rule learns that a job tagged with no people hides some. That is mild, and arguably fair, since the riders know.

### 21. Note: *The Crown's Wagons* applies Fenn's thanks in the yard.
- **Where:** `field.ts:222-226`.
- **Note:** The result says "Fenn will hear who brought him home", but Treasury +3 and Fenn +10 apply, and print, in the yard. This is consistent with other door choices that change standing at once (the writ's Lower Town −2). No change needed unless finding 1's fix also holds back standing.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 1 | 0 | 1 |
| Minor | 15 | 0 | 15 |
| Note | 5 | 0 | 5 |
| **Total** | **21** | **0** | **21** |

Nothing was fixed, because the brief forbade edits to `src/`, `scripts/` and `docs/STORY.md`. Findings 4, 8, 9, 12, 14 and 15 are text-only fixes of the kind the auditor would normally make itself.
