# Path audit: story lines on a trip (`claude/dive-facts`)

Scope: the 57 trip story lines in `src/engine/expeditions/data/lines-story.ts` (as of commit `1f7b9e7`, "Story lines: plain-words review fixes"), how `expeditions/story.ts` chooses them, and how `expeditions/dive.ts` places them, judged against every story path that sets the facts they read. Threads: the Crown's silver, Ostrander's/Vorn, the lender (Coster's weights), Hobb & Daughters (feuds, leader deaths, the share), the Lower Town (the riot, Dagny, Ansel), the Mudlarks, Saint Oda's, the Ninth, the Assay Office, the Fourteen, and the four backers.

This audit edits nothing. `lines-story.ts` and `docs/STORY.md` were being edited by another reviewer, so every finding is **Reported**. Running `npm run paths` rewrote `docs/reports/story-paths.{md,json}`; I restored both from git so the tree is as I found it.

## Tool summaries

- `npm run paths`: `story paths: 14 threads, 63 scenes, 803 routes, 292 outcomes, 402 combinations (272 unseen in 400 games); 0 routes end without closing`
- `npm run story`: `violations: 0; unreached: 0; read-never-set: none; never-set: none`

## What I read

- 11 threads in scope: 43 scenes, 743 routes, 399 thread-end combinations (silver 228 routes / 112 combinations, Vorn 98 / 48, lender 20 / 10, Hobbs 24 / 6, Lower Town 23 / 9, Mudlarks 29 / 5, Saint Oda's 14 / 3, Ninth 6 / 2, Assay 22 / 2, Fourteen 12 / 4, backers 267 / 198).
- All 57 lines, checked against every setter of each fact they read (scene choices, check failures, contract success, failure and **expiry** via `refreshBoard`), against `unflag` and `delete` sites (`dagny_contact` in `dagny_brother`, `hobbs_share` in `hobbs_audit` and `afterLeaderDies`), against who can die (`war.ts`), and against the operations system, which reuses the dive.
- **Tool gap (Note):** `npm run paths` does not count trip story lines as readers. No "what the facts this scene sets change later" entry in `story-paths.md` mentions `lines-story.ts`, so a thread reviewer can't see these 57 readers there. Fix: add `STORY_LINES` to `READERS` in `scripts/story-paths.ts`, for example as kind `trip line`, listing `at`, `sites`, `not` and the world conditions.

## Findings, most severe first

### 1. Critical: Marta's share is announced on the trip sent to kill her (Hobbs, the share and war paths) — Reported

`lines-story.ts:357` `hobbs_share_home` and `:364` `hobbs_war_share`; chosen for every dive by `run.ts:67`, operations included.

Path: sell Marta the share (`hobbs_share`, `hobbs_arrive`), never buy it back (`hobbs_audit`), and reach open war. The Realm screen then offers "Have Marta Hobb killed" (`war.ts:191`, stage 2). That operation is a Varrow dive with `reward = 0`. At sealing, Marta is alive and `hobbs_share` is set, so both lines fit:
- At setout the log says "…Marta still takes a quarter of its pay."
- If the kill succeeds, the log's home line says "Marta Hobb takes a quarter of whatever this job pays. The guild sold her that share." The same week's report says "Marta Hobb is dead."

On a **raid** of the Hobbs' own shipment (`reward 220`), the home line is literally true, because `run.ts:507` takes the quarter share out of the raid's pay and gives it to the Hobbs. The text is accurate about a rule that makes no sense.

Why it matters: the player reads text that is wrong for their state, at the most dramatic point in the Hobbs thread.

Fix:
- (a) Story lines skip operations. In `run.ts:67`: `storyLines: c.op ? undefined : chooseStoryLines(s, c.expedition.site, seed),`. A narrower option is to pass `c` to `chooseStoryLines` and drop any line with `feud` or `alive`/`dead` naming that operation's rival.
- (b) Engine (for main or engine-reviewer; it is a rules change): `if (s.flags.hobbs_share && reward > 0 && c.op?.rival !== 'hobbs')` at `run.ts:507`.

### 2. Major: Dagny's porters carry for free after the guild refused her brother or let him go to the galleys (Lower Town, `dagny_brother`) — Reported

`lines-story.ts:152` `dagny_friend_home` ("Dagny Fell and the other porters carry the haul up Tallow Street free of charge, because the guild fed the Lower Town during the bread riot.").

These paths contradict it:
- **2.R.N then "We can't."** (`cast.ts:386`): Dagny −25, "I didn't think so." The refusal clears `dagny_contact` but not `dagny_friend`, so the line keeps firing at Pellam and Varrow.
- **Take the contract, then fail it or let it expire** (`ansel_lost`). The expiry dispatch reads "You sent no one for Ansel… Dagny walked beside it as far as the city gate." Afterwards the log says she carries the guild's haul for nothing.

Why it matters: a character the player wronged acts as a friend, and her reason ignores what happened after the riot.

Fix:
- Now: add `not: ['ansel_lost']`.
- For the refusal: the refusal choice needs to leave a fact. Either it also clears `dagny_friend` (`unflag: ['dagny_contact', 'dagny_friend']`; this changes the choice, so it needs a decision), or it sets a new fact `dagny_refused`, and both `dagny_friend_home` and `dagny_tips` get `not: ['dagny_refused', 'ansel_lost']`.
- Optional: once `ansel_freed` is set, the line could give that as the reason. Add a second line with `facts: ['dagny_friend', 'ansel_freed']`: "Dagny Fell and the other porters carry the haul up Tallow Street free of charge. The guild got her brother out of the chain-house."

### 3. Major: the Hobbs' skim is told on the road before the payment day reveals it (silver, declined path) — Reported

`lines-story.ts:78` `silver_declined_road` ("Hobb & Daughters carried the Crown's silver down this road… Some of the silver went missing on the way to the ships.").

`silver_declined` is set in `silver_summons` (weeks 7–9). The player first hears that the wagons came in light from an anonymous note in `quarter_day`, whose window runs to week 18. Until it fires, the Hobbs may not have carried the silver at all. A Port Anselm trip in weeks 8–17 can therefore state the skim as fact before the note that reveals it.

Fix:
- Best: add an `after?: EventId` condition to `StoryLineDef`, checked with `fired(s, id)` in `storyLineFits`, and set `after: 'quarter_day'` on this line. The same field fixes finding 6.
- Interim text, true on both sides of the payment day: "The guild turned down the Crown's silver, so the Treasury hired Hobb & Daughters to carry it down this road to Ostrander's ships."

### 4. Minor: the fever beds are said to "run on" the guild's salts (Saint Oda's, `salts_delivered`) — Reported

`lines-story.ts:258` `salts_delivered_fens` ("Its fever beds still run on them.") and `:272` `salts_delivered_home` ("People burned in the Sink are treated in Saint Oda's fever beds, which run on the salts the guild brought from the fens.").

Canon (§5d, *Exposure*) says the fen salts treat the Sink fever, while the beds draw Exposure out with vinegar, charcoal and water, for 30 silver, open to anyone, "before it has met Sister Brune". The beds work the same on the `salts_failed` path. The line tells the player a rule exists that doesn't. Saint Oda's buys the beds' reagent salts from the Sink (`oda_salts_pellam`), not from the fens. The contract was also a single delivery, which "still run on them" stretches.

Fix:
- `salts_delivered_fens`: "The guild brought Saint Oda's its fever salts from these fens. The fever in the almshouse broke once they arrived."
- `salts_delivered_home`: "The salts the guild brought from the fens broke the Sink fever in Saint Oda's almshouse. It is the same fever the squad risks down here."

### 5. Minor: Isbet "still keeps to the private split" while at open war with the guild that killed her mother (Hobbs, `isbet_pact` with Marta dead) — Reported

`lines-story.ts:380` `hobbs_isbet_runs`.

Marta dies only through the guild's kill operation (`war.ts:363`), which sets the feud to 100. Isbet then runs the firm at aggression 0.75 and can raid, plant and murder. The pact's board effect (`board.ts:121`, ×0.35 contesting) does continue, so the sentence is true of the board, but a reader takes "keeps to the split" to mean the firm is behaving. "Died in the war with the guild" also softens an act the player ordered.

Fix: "Isbet Hobb has run Hobb & Daughters since the guild had her mother, Marta, killed. Her crews still leave most of the guild's work alone, as she agreed at the Copper Kettle." Use the same opening in `hobbs_isbet_runs_cold` (`:479`): "Isbet Hobb has run Hobb & Daughters since the guild had her mother, Marta, killed. She knows the guild told Marta about her private split of the river work."

### 6. Minor: Mirela "thinks" after she has proved it (Arcanist backer, `college_tests`) — Reported

`lines-story.ts:279` `college_tests_fens`.

`college_tests` is set in weeks 4–8, and the payoff `college_proof` comes in weeks 18–21. Before the payoff the line is a fair hint. After it, "thinks bad reagents caused the fire" is stale: she has the dealer's receipts, and the player has sold the proof to the college or given it to the Office.

Fix: the `after` field from finding 3 (plus a matching `before`), and two lines:
- before `college_proof`: keep the current text;
- after: "The college bought cheap reagents from a dealer in these fens. Mirela Dask's tests proved they started the fire in the college's stillroom."

### 7. Minor: the Aske line says who took the silver on the failure path (Fourteen, `aske_plate_lost`) — Reported

`lines-story.ts:315` `aske_lost_agents` ("Lady Aske has lost her family silver to the bank's assessors.").

On expiry this is true: the assessors listed it. On failure (lost on the back road) nobody tells the player who took it. The bible (§5d, *Facts that also cover expiry*) says these lines "say the job came to nothing or was lost, never how". Half a Year handles both cases with "She tells everyone the assessors took it".

Fix: "Lady Aske has lost her family silver. The guild's job to carry it out by the back roads came to nothing."

### 8. Minor: "The guild lost the job" on the expiry path (Treasury, `tapestry_lost`) — Reported

`lines-story.ts:295` `tapestry_lost_mere`.

On expiry the guild let the job lapse, and Fenn sold the tapestry in Varrow for a third of its worth. "Lost the job" reads as if someone took it from the guild.

Fix: "The Treasury meant to sell the Siege of Carrow to a wool merchant here. The guild's job to bring it came to nothing, and the Crown got little or nothing for the tapestry."

### 9. Minor: the co-op lines fire on every trip "as the squad passes" the river steps (co-op backer) — Reported

`lines-story.ts:428` `coop_stood_steps` and `:435` `coop_stayed_out_steps` have no `sites`, so they also fire on trips to Drover's Road or the Kell Mines, which may not pass the river steps. The Orme lines in the same place are limited to `['pellam', 'varrow']`.

`coop_stayed_out_steps` also keeps saying the porters "turn their backs" after the co-op meeting, where the guild may have paid back 80 silver (Lower Town +6) or won them over. That choice sets no fact.

Fix:
- Add `sites: ['pellam', 'varrow']` to both.
- Later (for main): have the meeting's "Pay back" choice set a fact (e.g. `coop_made_good`), and add `not: ['coop_made_good']` to `coop_stayed_out_steps`.

### 10. Minor: `hobbs_war_isbet` calls it "her firm" while Marta runs it — Reported

`lines-story.ts:372`. While Marta is alive, Hobb & Daughters is Marta's firm.

Fix: "Isbet Hobb knows the guild told her mother about her private split of the river work. The guild is in a feud with Hobb & Daughters."

### 11. Minor: the share line goes quiet while the share is still paid (Hobbs, Marta dead, Isbet alive) — Reported

`lines-story.ts:357` `hobbs_share_home` needs Marta alive. `afterLeaderDies` clears `hobbs_share` only when both Hobbs are dead, so after Marta's death the guild keeps paying Isbet's firm a quarter, and the line goes silent.

Fix: drop `alive: ['marta']` and write "Hobb & Daughters takes a quarter of whatever this job pays. The guild sold Marta Hobb that share." This assumes finding 1 is fixed first, so the line can't land on an operation.

### 12. Minor: "handed out bread" on the bakers path (Lower Town, `riot_fed`) — Reported

`lines-story.ts:94` `riot_fed_street` and `:137` `unrest_fed`. `riot_fed` is also set by "Pay the bakers to open their ovens", where the guild paid for the bread and handed out none.

Fix: replace "handed out bread" with "fed them", e.g. "People in the Lower Town remember that the guild fed them during the bread riot. They answer when {a} asks the way." and "…People on Tallow Street still say the guild fed them during the bread riot."

### 13. Minor: "Word on the river" at a lake (Mudlarks, `pask_reported`) — Reported

`lines-story.ts:235` `pask_reported_lightermen` also matches `smuggler` and `night_boatman`, which appear only at Harrowmere.

Fix: "Word on the water is that the guild reported Wenna Pask to the toll-men. The Mudlarks' friends want the guild gone."

### 14. Minor: `mayne_ford` repeats Mayne's answer and adds nothing new (Ninth, `mayne_q_ford`) — Reported

`lines-story.ts:348`. The player chose to hear this exact story from Mayne. The line restates it and adds no new consequence. A better payoff ties it to these men: "These deserters fought at Cassel Ford. Mayne's Ninth were paid off in the same silver pennies, and these men left the Ninth to rob the road instead."

### Notes (no defect, or a fact design question for main)

- **N1. Facts nobody on a trip reacts to that a player would expect:**
  - `coop_paid` has no line, though its two siblings do. Suggest "Nan Tolley's porters on the river steps still have their carts. The guild paid their tolls when the bank came for them." with `sites: ['pellam', 'varrow']`.
  - Isbet dead with Marta alive ("Marta Hobb buries her daughter", fully aggressive) has no line.
  - The Hobbs' closing after both deaths has no fact to read. The bible already notes this.
  - The Ninth breaking up after Mayne's death has no line. The deserter lines go quiet or stop naming Mayne, and nothing says the company is gone.
  - `orme_job_refused`: Varley's shop under the Hobbs' collection has no line.
  - `vorn_told` on the `silver_lost` (not abandoned) path: the convoy met Soldiers she may have sent, and the road line could say so.
  - `isbet_pact` while Marta is alive: nothing on the road shows the Hobbs easing off.
- **N2.** `riot_broken` covers both "Break them up" and a *failed* "Hold the line without drawing blood". The lines ("broke up the bread riot for the Treasury", shutters closing) fit both, since the guild took the Treasury's purse either way. A player who tried to spare the crowd may still feel misread. This is a fact design question, not a line defect.
- **N3.** `dagny_tips` names "which quays the watch is walking tonight" on every Varrow trip, including short routes that never reach the Quays. It is harmless, but it could say "which streets".
- **N4.** `ninth_crewe_beaten` is gated on `ninth_active`, though its text doesn't depend on Mayne or the company being in Varrow. A player who beat Crewe before Mayne arrived never sees it.
- **N5.** `weights_failed`'s expiry text says Hesketh "replaced" his measures, while the line and Half a Year say he still sells short. That ambiguity is in the contract's expire text, not the line.
- **N6.** The `after: EventId` condition (findings 3 and 6) is a small engine change in `storyLineFits`. Since it reads `eventWeeks`, the story checker would need to count it as a read.

## Counts

- Paths read: 743 routes across 43 scenes in 11 threads, 399 thread-end combinations; 57 lines.
- Findings: Critical 1, Major 2, Minor 11, Notes 6 (+1 tool gap).
- Fixed 0, Reported all. `lines-story.ts` and `STORY.md` were off-limits during this audit.
