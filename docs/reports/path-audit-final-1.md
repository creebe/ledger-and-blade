# Path audit, final pass 1: threads 1–7

Branch `claude/audit-fixes` (merged with main v0.20.3, version v0.20.4). Scope: threads 1–7 of `docs/reports/story-paths.md`: the Crown's silver, Ostrander's, the lender, Hobb & Daughters, the Lower Town, the Mudlarks and Saint Oda's. Read with `docs/STORY.md`, `docs/plan/DECISIONS.md`, the first audit reports (`path-audit-*.md`) and the disposition draft `path-audit-after-fixes.md`.

Following the brief, no file under `src/`, `scripts/` or `docs/STORY.md` was edited and nothing was committed, so every finding is **Reported**.

**The tree moved during the audit.** After `npm run paths` ran, another session left uncommitted edits in `src/engine/data/cast.ts`, `events.ts`, `backer-scenes.ts`, `field.ts`, `expeditions/run.ts`, `rivals/war.ts`, `story/scenes.ts`, `scripts/story-paths.ts` and `tests/audit-fixes.test.ts`. They are text and small rule fixes, including Coster's reply, Dagny's broken-riot line, Isbet's "Agreed" detail, the bank offer's wording and the roll-of-the-dead line on murders. As briefed, I did not rerun the tool, so `story-paths.md` shows the text from before those edits. Findings cite the working tree as it stood at the end of the audit. Where the two differ, the finding says so.

## Tool summary lines

- `npm run paths`: `story paths: 14 threads, 63 scenes, 883 routes, 307 outcomes, 436 combinations (297 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left; 612 KB`
- `npm run story`: `violations: 0; unreached: 0; read-never-set: none; never-set: none`. Silver endings: guild fell first (bankrupt) 200, lost 23, delivered 47, declined (Hobbs carried it) 115, guild fell first (collapse) 2, abandoned 13.

## The two new checks

- **Characters named without a check: 0 in scope.** The checked cases in scope are Marta in *The Crown's Payment Day* (root text and the "prove the skim" result) and Marta in *A Mudlark Informant* ("perhaps Marta Hobb"). All of them branch on her being alive. `pask_strongbox` lists Coster in `npcs`, and `ostrander_agent` lists Marta.
- **Story jobs open when a scene fired.** I read the list under each of the 26 scenes. No scene in scope assumes a job is on the board or done when it may be elsewhere:
  - *Vorn Asks About the Silver* fired with the convoy on the board in 101 of 101 firings, so the v0.19.4 gate holds.
  - *Half a Year* fired with no Act I job open (only the old soldiers' `pension_chest`, once, which it doesn't mention).
  - *The Bank's Gift* never fired with `fever_salts` open, so its "no salts line" variants only come up after the money gift or a refusal.
  - Wherever a scene fired with the convoy or the salts on the road (*The Copper Kettle* 102 and 62, *Dagny Asks* 137 and 68), its text doesn't mention them.

## What was read

| Thread | Scenes | Routes | Variants | Paths | Combinations (seen / unseen) |
|---|---|---|---|---|---|
| 1. The Crown's silver | 7 | 231 | 21 | 42 | 112 (50 / 62) |
| 2. Ostrander's | 3 | 112 | 4 | 21 | 64 (26 / 38) |
| 3. The lender | 3 | 20 | 8 | 10 | 20 (8 / 12) |
| 4. Hobb & Daughters | 4 | 24 | 7 | 12 | 6 (6 / 0) |
| 5. The Lower Town | 3 | 31 | 7 | 18 | 15 (15 / 0) |
| 6. The Mudlarks | 3 | 29 | 6 | 12 | 5 (5 / 0) |
| 7. Saint Oda's | 3 | 26 | 9 | 11 | 3 (3 / 0) |
| **Total** | **26** | **473** | **62** | **126** | **225 (113 / 112)** |

For every path I read the script (node text, choice, check, result, effects), the "other routes" list, each story contract's three endings, and every reader listed under "what the facts this scene sets change later". I checked these against the source wherever a line looked wrong. I read the visible combination rows, and the full unseen lists from `story-paths.json`.

**Unseen combinations.**
- Thread 1's 62 unseen rows all involve `silver_bonus` (a Guile 14 haggle), `fenn_ally`, or the abandoned convoy followed by a tapestry outcome. These are rare, not impossible.
- Thread 2's 38 unseen rows are mostly `bank_paid_loan`, which fired 20 times in 400 games. Rare.
- Thread 3 has 12 unseen rows. 7 of them pair `coster_squeezed` with `coster_exposed`. That pair is impossible: `coster_page` fires once and sets one of the two, and `EXCLUSIVE_FACTS` already lists them (`facts.ts:114`). This is a tool artifact (N5). The other 5 are rare.

## Findings, most severe first

### Major

#### 1. Major: the story bible has unresolved merge-conflict markers in §5b. Reported.
- **Where:** `docs/STORY.md:232-238` (`<<<<<<< HEAD` … `=======` … `>>>>>>> origin/main`), from merge `68f75dc`.
- **What's wrong:** The bible says it is "the single source of truth", and §5b now holds two versions of the door-scene paragraph:
  - HEAD has the `isbet_pact` clause and the *Watched* gate, but no "Call them back" rules.
  - origin/main has the "Call them back" rules (Canon from v0.19.3), but its characters paragraph lacks both of those clauses.

  The game does both (`field.ts` has *Call them back* and the `isbet_pact` message). No check catches this, because `npm run check` doesn't scan the docs.
- **Why it matters:** every story session reads §5b before writing door scenes. Either half alone misstates the canon.
- **Fix:** delete the three marker lines. Keep origin/main's "Every door scene ends with 'Call them back'" paragraph. Replace both characters paragraphs with one merged paragraph: *"…**Isbet Hobb** leads the rival squad in *Hobb's People Are Packing* (attitude falls if you sabotage her camp; after `isbet_pact` she sends word that this job is outside your arrangement on the river). *Watched* fires only for a job with people at the end of it (thugs, soldiers, guards, hedge-wizards or a crowd, known or hidden), since the riders mean to warn them. If you told Marta about her offer (`isbet_betrayed`), she sends the guild her mother's regards (only while Marta is alive), and if the guild lets the Hobbs go first or calls its squad back she rides past the hall door without looking at it. **Fenn** sends the writ and is thanked for in *The Crown's Wagons*."* Consider adding a conflict-marker grep to `npm run check`.

#### 2. Major: Isbet keeps the river pact after the guild kills her mother, and the game says both things at once. Reported.
- **Thread:** 4, Paths 4.2A.1 / 4.2B.1 (`isbet_pact`), then a guild war in which Marta dies.
- **Where:**
  - `src/engine/rivals/war.ts:390`, the dispatch: "Isbet runs the firm now, and she is more aggressive than her mother was."
  - `src/engine/expeditions/data/lines-story.ts:386-393` (`hobbs_isbet_runs`): "Her crews still leave most of the guild's river work alone, as she agreed at the Copper Kettle."
  - `src/engine/data/events.ts:519`, *Half a Year*: "Isbet Hobb is keeping to your pact." This shows whenever Isbet is alive, including during open war with the Hobbs.
  - `src/engine/economy/board.ts:121`: the 0.35 contest multiplier stays on.
- **What's wrong:** the player reads in one dispatch that Isbet is more aggressive than Marta. Then the trip log and Half a Year say she is honoring a private pact with the guild that killed her mother. The same Half a Year line also shows while the guild and the Hobbs are at open war, with Marta alive.
- **Why it matters:** this is the only payoff of `isbet_pact` besides the door message. In the rare paths where it matters most (war, a death), it contradicts what the player has just been told.
- **Fix (pick one):**
  - (a) In `afterLeaderDies` (`war.ts:384`), when the heir is Isbet and the dead leader is Marta, `delete state.flags.isbet_pact` and add to the dispatch: *"She tears up her half of the beer mat."* Then drop `hobbs_isbet_runs`, or rewrite it as the trip line for `isbet_pact` with Marta dead: *"Isbet Hobb has run Hobb & Daughters since Marta died in the war with the guild. The pact she made at the Copper Kettle died with her mother."*
  - (b) Keep the pact (Isbet is the one who "prefers agreements") and change the dispatch for this case to *"Isbet runs the firm now. She keeps to her arrangement with your guild on the river, and fights you everywhere else."*

  Either way, gate the Half a Year line on the Hobbs not being at open war, using the same stage check as `marta_cake` (`(hobbs stage) < 2`). Otherwise use *"Isbet Hobb still keeps to your pact on the river, war or no war."*

### Minor

#### 3. Minor: the trip line says the guild "lent the Crown" 150 silver for the tapestry, which brings back a contradiction v0.19.4 fixed. Reported.
- **Thread:** 1, Paths 1.4A–D.2 (`tapestry_bought`).
- **Where:** `src/engine/expeditions/data/lines-story.ts:312`: "The guild lent the Crown 150 silver against it."
- **What's wrong:** first-audit finding 11 changed the choice to "Pay the Crown 150 and hang the tapestry here", a purchase that is never repaid (STORY.md §5, beat 15). The scene, Half a Year and Jory all treat it as bought. This setting-out line still calls it a loan, and nothing ever repays it.
- **Fix:** `'The squad leaves under the Siege of Carrow, which hangs in the hall. The guild bought it from the Crown for 150 silver.'`

#### 4. Minor: a failed "Hold the line without drawing blood" is later remembered as porters getting hurt. Partly fixed, still open. Reported.
- **Thread:** 5, Path 5.1.4 route 1 (hold fails, sets `riot_broken`), then Variant 5.2D, Pask's `why` node, *The Co-op's Money*, *A Debt on Tallow Street* and the rioter trip lines.
- **Where:**
  - `src/engine/data/events.ts:386` (failText: "The line gives way. One of your people is trampled before you get the crowd under control.")
  - `src/engine/data/cast.ts:376` (Dagny, working tree: "Porters got hurt when your people cleared the bread market for the Treasury.")
- **What's wrong:** group 2's finding 5 softened "broke heads". Pask's line ("Who cleared the bread market for the Treasury?") now fits both routes. Dagny's new line still says porters got hurt, but the player's own result says only that one of *their* people was trampled. The co-op ("the crowd you broke up") and the rioter lines ("Hurting them costs the guild Renown") say the same as Dagny.
- **Why it matters:** the player chose the no-blood option and is then blamed for blood they never saw.
- **Fix:** make the riot's failure text earn the later lines, with no new fact. Detail: `'Endurance check. Success: Unrest −2, Treasury +3. Failure: someone is hurt, the crowd is broken up by force, Unrest +2.'` failText: `'The line gives way. One of your people is trampled, and the rest use their cudgels to clear the square. Porters are hurt too.'`

#### 5. Minor: *Coster's Page* "Lean on him" says he cuts your note when there may be no note. Reported.
- **Thread:** 3, Paths 3.3A.1 / 3.3B.1.
- **Where:** `src/engine/data/cast.ts:684-700` (`coster_page`, "Lean on him", `loan: -150`). `core/effects.ts:48` does nothing when `loans` is empty, and `actions.ts:196` / `turn.ts:352` empty the list once the loan is paid off.
- **What's wrong:** `coster_page` has no week limit. It can fire in year 2, after the loan is paid. The player then reads "Loan −150" and "He … reduces your note by a hundred and fifty silver", and gets nothing. The backers' loan choices already have a fallback for this (STORY.md §5e); this scene doesn't.
- **Fix:** when `!s.loans.length`, detail `'+150 silver. Lender −3, Heat +3. Coster will never forgive you.'`, effects `crowns: 150` in place of `loan: -150`, and result `'You show him the page at his own counting table. He counts a hundred and fifty silver out of his own strongbox.'`

#### 6. Minor: Vorn's bank offer can come back, and reads as new. Reported.
- **Thread:** 2, Path 2.3.1.
- **Where:** `src/engine/data/events.ts:773-785` (`bank_offer`: `cooldown: 12`, condition `ostranders ≥ 15 && principal ≥ 200`, with no check on `bank_paid_loan`). `story/scenes.ts:109` repeats random events after their cooldown.
- **What's wrong:** after the player accepts, standing goes up by 5 and the note is still 400–600. Twelve weeks later Vorn can make the same offer in the same words. Taking it again sets a fact that is already set, so Coster's grievance never comes a second time, and "first call" is sold twice. After a decline, she repeats the offer word for word.
- **Fix:** add `&& !s.flags.bank_paid_loan` to the condition, and `cooldown: 999` if it should be once a game. If repeats are wanted after a decline, open with `'Vorn repeats her offer: '` when `eventWeeks.bank_offer` is set.

#### 7. Minor: story contracts' failure costs, and one success cost, are in no detail line. Reported.
- **Thread:** 1 (*The Treasury's Last Tapestry*, *The Crown's Last Silver*), 3 (*Short Weight at Hesketh's*), 5 (*Ansel Fell at the Chain*), 7 (*Salts for Saint Oda's*).
- **Where:**
  - Scene details: `cast.ts:507` (tapestry), `cast.ts:385` (Ansel), the salts and Coster details (`cast.ts` `bruneChoices` and `costerChoices`), and `events.ts:567` (silver).
  - Contract effects: `contracts.ts:683` (Lender −3), `:713` (Saint Oda's −5), `:740` (Ostrander's **−4 on success**, Lower Town −4 on failure), `:773` (Treasury −6), `:902` (Treasury −15, Late payments +12, Leverage +6, Coin Trust −6, Renown −3).
- **What's wrong:** each detail lists the success gains only. Nothing in `src/ui` shows a contract's `onSuccess` or `onFailure` standing (a grep for either finds nothing), so the player never sees these costs before taking the job. The Ansel case also hides a cost inside the success: Ostrander's −4. STORY.md §7 says to show the cost before the choice.
- **Fix:** add the failure line to each detail, for example Ansel: `'Adds the story contract "Ansel Fell at the Chain". Success: Lower Town +10, Ostrander's −4, and Dagny sends you news from the docks. Failure: Lower Town −4.'` Tapestry: `'… Success: Treasury +8, Late payments −3. Failure: Treasury −6.'` Silver: `'Treasury +3. Adds "The Crown's Last Silver". Failure: the Crown misses its payment (Treasury −15, Late payments +12).'`

#### 8. Minor: Fenn sells the tapestry to the guild for 150 when he has a buyer at 400, and no one says why. Reported.
- **Thread:** 1, Paths 1.4A–D.2.
- **Where:** `src/engine/data/cast.ts:513-518`.
- **What's wrong:** in the same scene Fenn says a Harrowmere merchant will pay four hundred. The guild can then buy it for 150 at once, with no haggle and no reason given. The contract's expiry text sets the price in Varrow at a third (about 133), which suggests the logic, but the player never reads that unless the job expires. A careful player reads the 150 as a bargain the scene doesn't explain.
- **Fix:** have Fenn say it in the result: `'"It's a third of what the merchant offered," Fenn says, "but it stays in Varrow, and nobody has to carry it." It takes four of your people to hang it in the hall. Fenn comes to see it the next week.'`

#### 9. Minor: "first call" is still promised to three parties and nothing calls on it. Carried over from group 1, finding 3. Reported.
- **Where:** `events.ts:780,782` (Vorn), `cast.ts:633-636` (Coster, signed), `backer-scenes.ts:305` (Orme).
- **What's wrong:** unchanged since group 1. The working tree's new Coster reply ("When the bank's first call costs you more than two hundred, come and see me.") points at a cost that never comes.
- **Fix:** as group 1 proposed. Either give `bank_paid_loan` a payoff (a later Vorn scene that calls on it, with a cost if refused), or drop "first call" from the bank offer and Coster's reply.

### Notes

#### N1. Coster says nobody else at the lender would lend to the guild, while the merchant backer sits on the lender's board.
`cast.ts:628`. With the merchant start, Orme (on the lender's board) paid for the license, and *The Wool Merchant Calls* has him say so. Coster's "when nobody else at the lender would" then reads oddly. Suggest `'I lent you that money when the rest of the board wanted a bigger guild.'` A design call, so not graded.

#### N2. *The Bank's Gift* forgets that the guild turned Brune down.
Variant 7.3G covers both "gave 40 silver" and "refused", and Brune asks for advice with no reference to either. A line needs a new fact for the refusal (`brune_refused`). Left for the Act II *Fever in the Lower Town* PR, together with the open N3 from the first audit (the three donation choices set no facts).

#### N3. Dagny's first tip after Ansel is freed doesn't say why it came.
`events.ts:683` (`dagny_tip`). "I owe you" is now paid by `dagny_tip`. The note is the same generic one for a contact and for a freed Ansel. Optional: when `ansel_freed && !dagny_contact` and the scene hasn't fired before, open with `'A porter's boy brings you a note from Dagny. "For Ansel," it starts.'`

#### N4. A failed or successful lie to Vorn, and telling her the date, go unremarked when the outcome goes the other way.
`vorn_misled` is read only on delivery and `vorn_told` only on loss. This is acceptable: each fact is read where it changed the result. Listed so the owner knows it was checked.

#### N5. The path tool lists impossible pairs that `EXCLUSIVE_FACTS` already rules out.
Thread 3's combinations include `coster_squeezed` + `coster_exposed` (7 of 12 unseen rows, about 88 route combinations). Thread 1 has similar rows built from inputs split true/false. Suggest `scripts/story-paths.ts` drop any combination that breaks an `EXCLUSIVE_FACTS` pair before grouping, so "unseen" means rare.

#### N6. "Anselm" alone.
`contracts.ts:750` ("a cart for Anselm") and `events.ts:513` ("off Anselm"). Both come after the silver job, so the §2 rule allows it, but every other line in scope says "Port Anselm". Optional: say "Port Anselm" in both.

#### N7. Still open from earlier audits, unchanged, in scope:
- Aske's "why not sell it" (first audit 15, kept on purpose).
- Brune's donation sets no facts (N3), left for Act II.
- Pask's page sold "to someone else" is never used (N4), left for Act II.
- The Hobbs share after Marta's death (N8), left for Act II.
- Vorn's beat reaches about half the guilds that take the silver (group 1, note 9): 101 firings in 400 games.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 2 | 0 | 2 |
| Minor | 7 | 0 | 7 |
| Note | 7 | 0 | 7 |
| **Total** | **16** | **0** | **16** |

Nothing was fixed, because the brief excluded `src/`, `scripts/` and `docs/STORY.md`. Every finding has a concrete fix above. Findings 3, 4, 5, 6, 7 and 8 are text or one-line condition changes that a story session can apply safely. Findings 1 and 2 need main's decision on which canon to keep.
