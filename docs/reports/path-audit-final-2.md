# Path audit, final run 2: threads 8–14

Branch `claude/audit-fixes`, HEAD `b34ca5d` ("Engine and writing review fixes", on top of `d3990de`, merged with main v0.20.3). Scope: sections 8–14 of `docs/reports/story-paths.md`: the Ninth (`mayne`), the Assay Office (`plaice`), the Fourteen (`aske`), the backers, the hall, Varrow at large (`world`) and On the road (`road`). No file under `src/`, `scripts/` or `docs/STORY.md` was edited, so every finding is **Reported**.

## Tool summaries

`story-paths.md` was regenerated with `npx vite-node scripts/story-paths.ts` at `b34ca5d`, after `git status` showed no changes under `src/` or `scripts/`. The summary matches the copy from `d3990de`, since `b34ca5d` changed only text.

- **`npm run paths`:** `14 threads, 63 scenes, 883 routes, 307 outcomes, 436 combinations (297 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left; 612 KB`
- **`npm run story`:** `violations: 0; unreached: 0; read-never-set: none; never-set: none`. Coverage report: "Problems: 0".

## What was read

| Thread | Scenes | Routes | Combination groups | Groups no explorer game reached |
|---|---|---|---|---|
| 8 The Ninth | 1 | 6 | 2 | 0 |
| 9 The Assay Office | 2 | 22 | 2 | 0 |
| 10 The Fourteen | 1 | 12 | 4 | 0 |
| 11 The backers | 13 | 293 | 198 | 185 |
| 12 The hall | 7 | 18 | 3 | 0 |
| 13 Varrow at large | 3 | 7 | 1 | 0 |
| 14 On the road | 10 | 52 | 1 | 0 |
| **Total** | **37** | **410** | **211** | **185** |

That comes to 132 variants (15 of them "does not fire") and 181 written-out paths. I read every variant's text and every path. Where a variant raised a question, I checked it against the source: `cast.ts`, `backer-scenes.ts`, `field.ts`, `events.ts`, `lines-story.ts`, `story/scenes.ts`, `rivals/rival.ts`, `rivals/war.ts` and `factions.ts`.

**The tool's two new checks:**
- *Characters named without a check:* 0 in scope. Every flagged name in `vets_comrade`, `vets_year`, `orme_visit`, `college_surety`, `college_proof` and `field_rivals` is "checked".
- *Story jobs open when a scene fired:* no `job-gone` case. One timing problem shows up here, though: the pension job is still on the board when the next two veterans beats fire (finding 6).

**Context checked:** the first-audit reports, `path-audit-fixes-group1.md`, `path-audit-fixes-group2.md`, `path-audit-dive-facts.md`, `path-audit-field.md` and the draft `path-audit-after-fixes.md`. Group 2 findings 1, 6, 8, 9, 11, 13, 15 and 16 (the ones in scope) now hold in the source: door effect lines are held back from the yard text and go into the trip log, "Let them go first" writes a trip-log line, Mirela's lines are fixed, Orme's board reads a paid-off loan, the roll of the dead now appears in the trip report and in murder dispatches, Tobin's comrade "went to work on the docks", and Nan's line reads `ostranders_open`.

**Door scenes and STORY.md §5b "Tense":** every road check without a `failText` repeats the order and gives the odds. Every `log` line is in the past tense. *A Deserter at the Door*'s talk check is settled in the yard and correctly reads Success or Failure. Findings 8 and 9 are what remains.

## Findings, most severe first

### Major

**1. Major: Plaice still inspects the guild after he is dead.** Thread 9 (all paths: once `assay_active` is set, the Assay Office rival is live). **Reported.**
- **Where:**
  - `src/engine/rivals/rival.ts:94`: the intel line for the Office's planned move is "Plaice has your stillroom on his list for this week. The fine would be about N silver."
  - `src/engine/data/factions.ts:112`: the faction blurb says "Master Assayer Corwin Plaice runs it."
- **What's wrong:** if Plaice is killed (`war.ts:363`), the Office goes dormant for 12 weeks. Then `war.ts:556` brings it back: "The Treasury has appointed a new head of the Assay Office. She knows what happened to Plaice." After that, every planned inspection names Plaice again, and the faction screen still says he runs the Office. The path tool's name check only covers scene text, so it can't see either line.
- **Why it matters:** the player had Plaice killed, read that he was found in the river, and then sees him planning inspections. It is the same bug the new path check exists to catch, in a line the check can't reach.
- **Fix:**
  - `rival.ts:94`: `` `${state.npcs.plaice?.status === 'alive' ? 'Plaice has' : 'The new Master Assayer has'} your stillroom on the Office's list for this week. …` ``
  - `factions.ts:112`: make `who` follow Plaice's status (if `who` is a static string, add a status-aware getter), for example "…Its new Master Assayer was appointed after Corwin Plaice was found in the river."
  - Then extend the name check in `story-paths.ts` (or a unit test) to the rival intel lines and the faction blurbs.

**2. Major: the story bible holds committed merge-conflict markers in §5b.** Thread 14. **Reported** (`docs/STORY.md` is out of bounds for this audit).
- **Where:** `docs/STORY.md:232-238`: `<<<<<<< HEAD`, `=======`, `>>>>>>> origin/main`, committed in `68f75dc`/`d3990de` and still present at `b34ca5d`.
- **What's wrong:** the two halves conflict:
  - The HEAD half has the Isbet `isbet_pact` sentence ("after `isbet_pact` she sends word that this job is outside your arrangement on the river").
  - The origin/main half has the whole "Every door scene ends with 'Call them back'" canon paragraph, plus the Isbet sentence without the pact clause but with "or calls its squad back".
  - Both halves describe behavior that is in the game now.
- **Why it matters:** the bible is the source of truth for every story change (CLAUDE.md). As it stands, a writer reading §5b can't tell which version is canon, and the markers show up in any render of the file.
- **Fix:** delete the three marker lines. Keep origin/main's "Every door scene ends with 'Call them back'" paragraph. Merge the two "What they change …" paragraphs into one that keeps both clauses: "…(attitude falls if you sabotage her camp; after `isbet_pact` she sends word that this job is outside your arrangement on the river). If you told Marta about her offer (`isbet_betrayed`), she sends the guild her mother's regards (only while Marta is alive), and if the guild lets the Hobbs go first or calls its squad back she rides past the hall door without looking at it."

### Minor

**3. Minor: Lady Aske's "next month" clashes with the contract and with the betrayal result.** Thread 10, **Variant 10.1B** (not `silver_lost`), Paths 10.1B.1 and 10.1B.2. **Reported.**
- **Where:**
  - `src/engine/data/cast.ts:541`: "They reach my castle at Aske next month."
  - `contracts.ts` (`aske_plate` description): "the assessors could arrive any day".
  - `cast.ts:174` (Tell the bank's assessors): "The assessors reach Aske two days early and list every spoon."
- **What's wrong:** in this variant she has just said the assessors come next month, so "two days early" means nothing, and the job card then says they could come any day. The first audit (finding 9) fixed the other variant and left this one.
- **Fix:**
  - `cast.ts:541`: `' The bank is listing what it will take if the Crown ever misses a payment. Its assessors will reach my castle at Aske within the month."'`
  - `cast.ts:174`: `'The assessors go to Aske at once and list every spoon. Lady Aske sends you a copy of the inventory with your name underlined.'`

**4. Minor: "Let {member} decide" is always right when loyalty is 50 or more, and its detail line leaves out what it does.** Thread 8, Paths 8.1.1 (route 2) and 8.1.2 (route 2). **Reported.**
- **Where:** `src/engine/data/cast.ts:119-127`.
- **What's wrong:** the detail shows the member's loyalty and the threshold, so the player knows the outcome before choosing. At 50 or more, "Let them decide" costs nothing and gives loyalty +10 and Mayne +5. "Match his offer" costs +2 wage a week, Mayne −5 and Ninth aggression. "Remind them" costs loyalty −15 and Mayne −10. Neither alternative is ever worth picking. The detail also omits loyalty +10 and Mayne +5 when the member stays, and Mayne +10 and the Ninth's renown +2 when they leave.
- **Fix:**
  - Detail line (safe): `` `If ${first(m)}'s loyalty is under 50 (it is N), they go with Mayne (Mayne +10, the Ninth's renown +2). Otherwise they stay (loyalty +10, Mayne +5).` ``
  - Design (owner): give "stay" a cost so the choice is real. For example, a loyal member who turns Mayne down asks for +1 wage, or hide the loyalty figure and show a band ("loyal", "wavering").

**5. Minor: Tobin's comrade rents a room in the tavern where Mayne is recruiting.** Thread 11, **Variants 11.3A, 11.3C, 11.3E** (`ninth_active`), "Send them to Captain Mayne". **Reported.**
- **Where:**
  - `backer-scenes.ts:162`: the comrade owes the Copper Kettle for a room and has been out of work since the Ninth was disbanded.
  - `cast.ts:296`: the Ninth "have rented the upstairs of the Copper Kettle".
  - `backer-scenes.ts:185-189`: "Mayne takes anyone who fought at the Ford."
- **What's wrong:** a Ninth veteran with no work, living under the Ninth's own recruiting office, needs the guild to send him upstairs. The text gives no reason he hasn't gone already.
- **Fix:** add to the opening when `ninth_active && alive(s, 'mayne')`: `'"Mayne won\'t sign a man who owes the house," Tobin says.'` This also makes "Pay the debt" and "Send them to Mayne" read as related options. Alternatively, change the result to `'"Mayne will take them if the guild vouches for them," Tobin says.'`

**6. Minor: the pension job can still be on the board when Tobin's and Gil's next beats come, and neither says so.** Thread 11, **Variants 11.3E/F** and **11.4I-L** (no pension outcome yet). **Reported.**
- **Where:** `backer-scenes.ts:163-166` and `:211-215`. Explorer: `pension_chest` was on the board in 22 of 80 `vets_comrade` firings and in 8 of 77 `vets_year` firings.
- **What's wrong:** the player accepted Gil's job and hasn't sent it yet. Tobin then brings an unpaid Cassel Ford veteran and doesn't mention the pension the guild is holding. At the half year, Gil talks about everything except the chest still waiting at the Treasury door, and offers the lower Treasury reward (+5/+1) with no reason given. If the chest is carried later, the backers never hear of it (only a trip line does).
- **Fix:** branch on `s.board.some((c) => c.templateId === 'pension_chest')`:
  - `vets_comrade`: `'This soldier is waiting on the pension chest your guild hasn\'t carried yet.'`
  - `vets_year`: `'"The pension chest is still at the Treasury door," Gil says. "The men at the Kettle are asking when."'`

**7. Minor: Gil praises the "honest books" and offers more money right after the guild lost the pension chest.** Thread 11, **Variants 11.4E-H** (`vets_pensions_lost` with `vets_books`). **Reported.**
- **Where:** `backer-scenes.ts:228`.
- **What's wrong:** the line before says "The old soldiers at the Kettle still talk about the pension chest your people lost." Gil's offer then ignores it, and "Ask them to speak for the guild at the Treasury" has him vouching to the office whose chest the guild lost.
- **Fix:** when `vets_pensions_lost`: `'"Your books were honest, so we\'ll stand by you," Gil says. "The four of us have 60 silver more to put in. Or we can use our names for you at the Treasury, if they\'ll still listen."'`

**8. Minor: door checks still show their outcome in the yard through state, and the held lines read as bare stats in the trip log.** Thread 14, Paths 14.1.1 (ford, routes 3/4), 14.3.1 (ambush, routes 1/2) and 14.6A-C.1 (raid, routes 3/4). **Reported.**
- **Where:**
  - `story/scenes.ts:186-197`: the lines are held back, but the effects still apply at once.
  - `story/scenes.ts:385-388`: wounds go to health in the yard.
  - `field.ts:203-204`: the raid's Heat is +2 on success and +5 on failure.
- **What's wrong:** the yard text now hides the result, but the Heat counter in the top bar jumps by 2 or by 5, and the wounded member's health drops on the roster before the squad leaves. The held lines ("Heat +5.", "Bren Marlow was hurt.") are then added to the trip log after the prose line, so the log ends with a stat readout.
- **Fix (engine-reviewer):**
  - Apply `heat`, `wounds` and `npc` attitude from a door check's outcome when the trip settles, not in the yard. A pending `ms.doorEffects` applied in `settleExpedition` would do it.
  - Write the held lines as prose, for example "The fight cost the guild Heat +5."
  - Or drop the stat lines from the log and let the settlement summary state them.

**9. Minor: *Fresh Tracks* reveals in the yard what the scout only learns at the site.** Thread 14, **Path 14.8.1** "Follow the tracks". **Reported.**
- **Where:** `field.ts:246`; the "Now known: …" line comes from `story/scenes.ts:363-366`.
- **What's wrong:** the scout asks for leave to follow the tracks "once the squad gets there". The yard result says "Now known: thugs." while the squad is still loading, which §5b's tense rule rules out. The trip log line ("They spent a day on the tracks …") is right.
- **Fix (text only, so the reveal comes from the tinker):**
  - Result: `'The tinker draws them a map and tells them what he saw near the job.'`
  - Detail: `'The tinker says what he saw (reveals what the squad will face), and the fights there are a little easier. Fatigue +10.'`

**10. Minor: "Thank Fenn and walk" is unclear.** Thread 14, **Path 14.10A.1**, route 2. **Reported.**
- **Where:** `field.ts:301`.
- **What's wrong:** "walk" reads as "go on foot" or "walk away". The choice actually declines the writ, and the squad travels as it would have anyway.
- **Fix:** `label: 'Thank Fenn, but go without it'`.

**11. Minor: a failed "hold the line" is still called "broke up" in the backers' text.** Thread 11, **Variants 11.6** (with `riot_broken`) and **11.8C**. **Reported.**
- **Where:** `backer-scenes.ts:338` ("Varley was in the crowd your people broke up at the bread market.") and `:461` ("Some of them were in the crowd you broke up at the bread market.").
- **What's wrong:** `riot_broken` is also set when "Hold the line without drawing blood" fails (`events.ts:379`), and that result says only that the line gave way. Group 2 finding 5 changed Dagny's and Pask's lines to "cleared" for this reason, but these two lines still say "broke up".
- **Fix:** `'Varley was in the crowd your people cleared out of the bread market.'` / `'"Some of them were in the crowd you cleared out of the bread market."'`

**12. Minor: Gil names Tobin before the player has met him.** Thread 11, **Variant 11.2B** (`vets_shut`). **Reported.**
- **Where:** `backer-scenes.ts:132`.
- **What's wrong:** Tobin Moss is first introduced in beat 20. In beat 19, "Tobin made me come" refers to someone the player doesn't know, against the plain-words rule that a proper noun is introduced where the player first meets it.
- **Fix:** `'Gil Hendry is back. "Tobin Moss made me come," he says. Tobin is another of the four old soldiers.'`

**13. Minor: Nan's "who paid for it" has an unclear referent.** Thread 11, **Variants 11.10C-J**, "Leave the meeting" without `ostranders_open`. **Reported.**
- **Where:** `backer-scenes.ts:443`.
- **Fix:** `'Nan tells the room the guild has forgotten who paid for its license.'`

**14. Minor: "Mirela doesn't know yet" never pays off.** Thread 11, **Variants 11.12B/C** → **11.13**. **Reported.**
- **Where:** `backer-scenes.ts:646`; `college_proof` at `:686-698`.
- **What's wrong:** Amos asks the guild to keep a secret from his partner. In *The Stillroom Report* Mirela speaks in every version, but she never learns of the summons or reacts to it, even after Amos has been fined and left for Port Anselm.
- **Fix:** in `college_proof`, after the Amos line:
  - when `college_amos_fined`: `'"You could have told me about Amos," Mirela says.'`
  - when `college_bond` or `college_spoke`: `'"Amos told me what you did for him," Mirela says.'`

**15. Minor: the bible says Gil knows Mayne, but the game never shows it.** Threads 8 and 11. **Reported.**
- **Where:** `docs/STORY.md:409` ("he was the Ninth's quartermaster sergeant, so he knows Captain Mayne"); `cast.ts:294-298`.
- **What's wrong:** a guild backed by the old soldiers hears from Gil in weeks 4–8 that he served in the Ninth. Then in weeks 10–14 Mayne's Ninth arrives as "a new company", and nobody connects the two. The link the bible promises is never shown to the player.
- **Fix:** in `mayne_offer`'s opening, when `s.start?.backer === 'veterans'`: `'Gil Hendry, who speaks for your backers, was his quartermaster sergeant.'`

### Notes

**16. Note: 185 of the backers' 198 combination groups are impossible.** Each pairs one backer with another backer's facts, for example `@backer=veterans` with `orme_dyer_squeezed`. All 13 possible groups were seen (between 14 and 59 games each). The rest is content of no concern, but the "297 unseen" headline is mostly this. **Proposal:** in `story-paths.ts`, skip cross-backer splits, since only the start's backer thread can fire.

**17. Note: open items carried from earlier audits, unchanged.** I re-read each one and still agree with the earlier severity:
- A member who leaves with Mayne is never mentioned again.
- `mayne_ford` mostly repeats Mayne's answer (dive-facts 14).
- The backers' payoff choices set no facts, so nothing after them can react.
- Orme's first call and posted rate lead to the same favor.
- "Turn them away" gives a closed Hobb & Daughters +1 renown (`scenes.ts:236` defaults to `hobbs`).
- The Volunteer's detail omits the wage.
- *An Assay-Peddler* sits in thread 9 but reads and sets no fact.

**18. Note: the bible's Dagny summary (§5 beat 11, `STORY.md:183`) is out of date.** It still quotes "the people who broke heads" and "I didn't expect anything else from you". At `b34ca5d` the game says "Porters got hurt when your people cleared the bread market…" and "That's what I expected from you." This is thread 5, outside this scope; passed on to the auditor of threads 1–7.

**19. Note: *The assessors reached Aske first* says "You sent no one for the silver."** In the rare case where a squad was called back at the door in the job's last week, the guild did send people. A more general line would be "No squad of yours reached the silver."

**20. Note: *A Petition at the Gate* can repeat word for word.** It has a 5-week cooldown and fired 149 times in 400 games. Some games will see the same widow with the same three children twice. A small pool of petitioners would fix it.

**21. Note: the after-fixes draft is unfinished.** `docs/reports/path-audit-after-fixes.md` still has the `FINAL_AUDIT_PLACEHOLDER` line for main to fill with this run's results.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 2 | 0 | 2 |
| Minor | 13 | 0 | 13 |
| Note | 6 | 0 | 6 |
| **Total** | **21** | **0** | **21** |

No fixes were made: every safe text fix in scope is in `src/` (or `docs/STORY.md`), which this audit was told not to edit. The only files this audit changed are this report and the regenerated `docs/reports/story-paths.md`, `story-paths.json` and `story-coverage.md`.
