# Path audit: Hobb & Daughters, the Lower Town, the Mudlarks, Saint Oda's, the Ninth, the Assay Office

First run of the `story-path-auditor` on v0.19.1, branch `claude/review-tools`. Scope: threads 4 to 9 of `docs/reports/story-paths.md` (`hobbs`, `dagny`, `pask`, `brune`, `mayne`, `plaice`).

## Tool summary lines

Before the fixes:

- `npm run paths`: story paths: 14 threads, 63 scenes, 835 routes, 286 outcomes, 205 combinations (39 unseen in 400 games); 0 routes end without closing
- `npm run story`: violations: 0; unreached: 0; read-never-set: none; never-set: none

After the fixes (the path tool itself was also updated by another session during this run, which accounts for most of the route and outcome changes):

- `npm run paths`: story paths: 14 threads, 63 scenes, 837 routes, 291 outcomes, 205 combinations (39 unseen in 400 games); 0 routes end without closing
- `npm run story`: violations: 0; unreached: 0; read-never-set: none; never-set: none
- `npx tsc --noEmit -p .`: clean. `npm test`: 95 passed. `npm run style`: 0 banned terms.

## What I read

| Thread | Scenes | Routes | Variants read | Paths read | Combinations |
|---|---|---|---|---|---|
| 4 Hobb & Daughters | 4 (`hobbs_arrive`, `isbet_kettle`, `marta_cake`, `hobbs_audit`) | 24 | 7 | 12 | 6 (all seen) |
| 5 The Lower Town | 3 (`bread_riot`, `dagny_brother`, `dagny_tip`) | 23 | 7 | 18 | 9 (all seen) |
| 6 The Mudlarks | 3 (`pask_chain`, `informant`, `pask_strongbox`) | 29 | 5 | 12 | 6 (all seen) |
| 7 Saint Oda's | 3 (`brune_salts`, `festival`, `brune_donation`) | 14 | 4 | 7 | 3 (all seen) |
| 8 The Ninth | 1 (`mayne_offer`) | 6 | 1 | 1 | 1 (seen) |
| 9 The Assay Office | 2 (`plaice_inspection`, `peddler`) | 22 | 2 | 3 | 2 (all seen) |
| **Total** | **16** | **118** | **26** | **53** | **27** |

I also read every later reader of these threads' facts: Half a Year's lines, the Codex entries (Marta, Dagny, Pask, Brune, Mayne, Plaice, the Mudlarks, Saint Oda's), street talk and Jory lines naming these characters, the Dates *Saint Oda's Fair*, *The Porters' Feast* and *Marta Hobb's Wager*, the story contracts `ansel_chain` and `fever_salts`, and the rival rules in `rivals/war.ts` (who can die, and what happens to the Hobbs' share).

Every combination in all six tables was reached by at least one explorer game, so no combination is dead content.

## Findings, most severe first

### Critical

**C1. Isbet's scenes treat a dead Marta as alive.** Hobb & Daughters, Paths 4.2A/4.2B (all) and 4.4A (all). `src/engine/data/cast.ts:393` (`isbet_kettle`), `cast.ts:571` (`hobbs_audit`). **Fixed.**
- What was wrong: both scenes needed only Isbet alive. A guild war kill operation always targets Marta first (`leaderOf` in `rivals/war.ts:132`), and after her death Isbet runs the firm and `hobbs_share` stays set (`afterLeaderDies`, `war.ts:382`). In that state *The Copper Kettle* had Isbet say "My mother wants all thirty" and offered "Tell Marta about this", and *Isbet Checks the Books* had her say "My mother would sell the share back … She thinks you'll say no", cordially, to the guild that killed her mother. `hobbs_audit` has no week cap, so it can fire long after a war.
- Why it matters: the player sees a dead character treated as alive, and a murder with no reaction.
- Fix: added `'marta'` to `npcs` on both scenes (`npcs: ['marta', 'isbet']`, `cast.ts:396` and `cast.ts:573`), the documented way to keep a beat off when a character it needs is dead (STORY.md §1.2). Nothing is `after` either scene. STORY.md §5 (beat 12 row and the follow-ups line) updated.
- Left open (see R6): with Marta dead, Isbet now never offers the share back.

### Major

**M1. Refusing Dagny "stops her dock gossip" for a player who never had it.** The Lower Town, Paths 5.2C.3 and 5.2D.3 (`dagny_friend`, not `dagny_contact`). `cast.ts:386-389`. **Fixed.**
- What was wrong: a player who said "Nothing. Eat." at the riot is a friend, not a contact, and never receives *Word from the Docks*. "We can't." still said "She stops sending you dock gossip." and "After that she stops sending you news from the docks."
- Fix: both sentences now show only with `dagny_contact`.
  - detail: `'Dagny −25, Lower Town −3. She stops sending you dock gossip.'` → `'Dagny −25, Lower Town −3.' + (s.flags.dagny_contact ? ' She stops sending you dock gossip.' : '')`
  - result: `'"I didn't think so." After that she stops sending you news from the docks.'` → `'"I didn't think so."' + (s.flags.dagny_contact ? ' After that she stops sending you news from the docks.' : '')`

**M2. The Plaice Codex entry says he inspected the guild before he has come.** The Assay Office, all paths with the Arcanists backer. `src/engine/data/codex.ts:209`. **Fixed.**
- What was wrong: the entry unlocks on `assay_active`, which `core/newgame.ts:108` sets in week 1 for the Arcanists start. From week 1 to *Clause Eleven* (weeks 12–18) the Codex said "Learned from: He came to inspect the guild."
- Fix: `source: () => 'He came to inspect the guild.'` → `source: (s) => (fired(s, 'plaice_inspection') ? 'He came to inspect the guild.' : 'Your founders told you about him.')`

**M3. Pask's messenger "sold you gossip" when the player sent her away.** The Mudlarks, every 6.1 variant after *A Mudlark Informant* with "Send her off". `cast.ts:227`. **Fixed.**
- `'The mudlark girl who sold you gossip comes back with a message. '` → `'The mudlark girl who offered you gossip comes back with a message. '` (true whichever answer the player gave).

### Minor

**m1. Asking Pask "why us" skips her offer.** The Mudlarks, every route through `why` (e.g. "Ask why she picked your guild → We'll buy through you."). `cast.ts:244-246`. **Fixed.**
- What was wrong: the `why` node had the toll line but not "Buy through me and you'll pay what things are worth…", which only the `pitch` node had. The player chose "We'll buy through you." without being offered anything.
- Fix: appended Pask's existing offer line from `pitch` to the end of `why`, unchanged.

**m2. "Was it empty?" with nothing to refer to.** The Mudlarks, Path 6.3A (player has not seen the `strongbox` street-talk line). `cast.ts:630`. **Fixed.**
- What was wrong: without the street-talk line, Pask's opening question refers to a strongbox the player has never heard of.
- Fix: added the missing `[ELSE]` branch: `: ''` → `: 'The mudlarks have pulled an empty strongbox out of the river. '`

**m3. "The lender's assay mark".** The Mudlarks, Path 6.3A. `cast.ts:632`. **Fixed.**
- The Assay Office is a separate rival faction that tests silver; the lender's own mark being called an "assay mark" mixes the two up. `with the lender's assay mark on every line` → `with the lender's stamp on every line`.

**m4. "Sell her the share" hid a cost.** Hobb & Daughters, Path 4.1.1. `src/engine/data/events.ts:282`. **Fixed.**
- The choice gives the Hobbs +5 renown (`rivalRenown: 5`), which the detail line didn't say. Added it, worded as other scenes do: `Renown −3. The Hobbs compete far less.` → `Renown −3, the Hobbs' renown +5. The Hobbs compete far less.`

**m5. "Match his offer" hid a cost.** The Ninth, Path 8.1.1. `cast.ts:111`. **Fixed.**
- The choice lowers Mayne's attitude by 5, while the other two choices name their Mayne change. Added `Mayne −5.` to the detail line.

**m6. Half a Year says a dead Isbet is keeping to the pact.** Hobb & Daughters, combinations 1 and 4 (`isbet_pact`) after both Hobbs are killed. `events.ts:506`. **Fixed.**
- Added the same alive check its `isbet_betrayed` neighbor already has: `s.flags.isbet_pact && 'Isbet Hobb …'` → `s.flags.isbet_pact && s.npcs.isbet?.status === 'alive' && 'Isbet Hobb …'`.

**m7. The Mudlarks Codex says one of them "sold you information" for a player who sent the girl away, or only heard street talk.** The Mudlarks, 6.2. `codex.ts:283`. **Fixed.**
- `source: () => 'One of them sold you information.'` → `source: (s) => (fired(s, 'informant') ? 'One of them offered to sell you information.' : 'Heard in the streets.')`

**m8. "In ten days" while the contract waits six weeks.** The Lower Town, Paths 5.2A.1 to 5.2D.1. `cast.ts:362`, `src/engine/data/contracts.ts:729`. **Reported.**
- Dagny and the contract say Ansel goes to the galleys "in ten days", but a story contract stays on the board for 6 weeks (`economy/board.ts:107`). A player can send no one for five weeks and still free him.
- Proposed fix (owner's pick): change both lines to "When the next galley cart leaves for Anselm, he goes with it." and keep 6 weeks, or give `ansel_chain` a 2-week expiry (a rule change).

**m9. Brune never mentions the salts again.** Saint Oda's, 7.3A and 7.3C after combinations 1 and 3. `cast.ts:688` (`brune_donation`). **Reported.**
- If the salts never came, the expiry text says four people died at the almshouse. Brune then asks the guild's advice in *The Bank's Gift* as if nothing happened. If the salts came, she doesn't thank you. Half a Year is the only echo.
- Proposed fix: one line in `brune_donation`'s text, before "What would you do?":
  - `[IF salts_failed]` "We buried four people waiting for those salts. I still want your advice."
  - `[IF salts_delivered]` "The salts you brought broke the fever. I'd like your advice again."

**m10. The Porters' Feast still has Dagny vouching for a guild that turned her down.** The Lower Town, Paths 5.2A.3 to 5.2D.3. `src/engine/data/dates.ts:201`. **Reported.**
- With `dagny_friend` set, "Dagny says the guild might be asked." shows even after "We can't." (Dagny −25) or once Ansel is on a galley.
- Proposed fix: also require Dagny's attitude ≥ 0 (or `!ansel_lost`) for that sentence.

**m11. "Marta must not find out" never pays off.** Hobb & Daughters, Paths 4.2A.1 and 4.2B.1. `cast.ts:139`. **Reported.**
- The detail line warns of a risk that nothing in the game ever checks. A careful player waits for it.
- Proposed fix: either drop the sentence from the detail line, or add a follow-up (Marta learns of the pact if the guild later sells or buys back the share; Marta −20, the Hobbs more aggressive). The second option is a new scene.

**m12. Marta's offer never names the 150 silver.** Hobb & Daughters, 4.1. `events.ts:262-279`. **Reported.**
- Her speech frames the deal as the guild paying her a quarter. Only the detail line shows that she pays 150 for it.
- Proposed fix: add to the `details` node: "I'll pay you a hundred and fifty silver for it today."

**m13. Plaice's license is "sixty silver a year" but never comes due again.** The Assay Office, 9.1. `cast.ts:430`. **Reported.**
- `assay_licensed` is permanent. Either "The license costs sixty silver." or a yearly renewal (a rule change).

**m14. An Arcanists guild with a stillroom never hears Plaice's link to its founders.** The Assay Office, 9.1. `cast.ts:422-427`. **Reported.**
- The stillroom opening takes priority over the Arcanists opening, so that player never hears "I knew your founders at the college. I wrote the report on the fire." That matters for *Amos Is Summoned* and *The Stillroom Report*.
- Proposed fix: with the Arcanists backer, add those two sentences to the stillroom opening too.

**m15. The question to Mayne pays nothing.** The Ninth, 8.1. `cast.ts:103`. **Reported.**
- `mayne_q_ford` is read by nothing later (the report says so). STORY.md §7 says questions should pay off.
- Proposed fix: let it give +1 Intel, or unlock the Cassel Ford Codex entry.

**m16. *A Mudlark Informant* sends the girl "perhaps to Marta Hobb" after Marta's death.** The Mudlarks, 6.2. `events.ts:682`. **Reported.**
- Proposed fix: name Marta only while she is alive, and otherwise "to someone else".

### Notes

**N1. Most riot outcomes close the Lower Town thread.** In 210 of 400 explorer games (combinations 7–9) the player never meets Dagny: holding the line, breaking the crowd and barring the doors all end it. "The porters respect you for it" (`riot_held`) is read only by Fenn's letter. Consider letting Dagny meet the guild after `riot_held` too.

**N2. Unclaimed promises in the Lower Town.**
- "Right. I owe you." (Dagny) is never collected.
- Refusing Dagny has no echo in Half a Year.
- A member who leaves with Mayne is never mentioned again.

**N3. Brune's donation choices set no facts.** "The Sisters stop preaching about the Debt" is never echoed. Neither is "The almshouse is cold that winter".

**N4. Pask's leftover page is never used.** "Leave it": "She sells it to someone else" has no follow-up. Vorn buying it would close the loop with `coster_page`.

**N5. Marta's cake ignores a feud.** Marta's attitude is separate from the feud (rivals never change attitudes), so in open war she can still send "Congratulations on the promotion, dear."

**N6. Plaice takes a bribe.** He is written as "by the rules" (Codex) yet takes a bribe on a Guile 15 check. That is a fair design choice, but the Codex line could allow for it.

**N7. The Ninth is a one-scene thread.** Its later content is the rival, *The Ninth's Colors* and the backer choice.

**N8. After C1, the share runs on with no buy-back.** With Marta dead, `hobbs_share` stays and Isbet never offers it back. Consider a variant of *Isbet Checks the Books* for that state ("The firm is mine now. So is the share.") or clearing the share when Marta dies.

## Tool issues

**T1. Duplicate rows and double counting in the combinations table** (6.4).
- Rows 2 and 4, and rows 5 and 6, leave the same values for later content: `coster_ledger` unset and `coster_ledger` false.
- "Seen" overlaps across these rows: 24 + 300 + 13 + 276 + 98 + 85 = 796 for 400 games. An unset fact seems to match any value when counting.
- Unset should count as false, so the rows merge.

**T2. Choice ids name the wrong node when two nodes share a choice list.**
- `pask_chain`: choices taken in node `pitch` print as `pask_chain/why/c1`, `/c2` and so on.
- `brune_salts`: a choice taken in node `bank` prints as `brune_salts/root/c1` (Path 7.1.2).
- `mayne_offer`: a choice taken in node `ford` prints as `mayne_offer/root/c2` (Path 8.1.1).
- `isbet_kettle`, which builds a fresh list at root, prints `mother/c1` correctly. The id seems to come from the first place the shared function was registered.

**T3. Variants that differ only in a node the written-out route skips print identical scripts** (first version of the report).
- In 6.1A–C, the riot facts are read only in `why`, but the written-out routes went through `pitch`.
- The regenerated report now writes out every route, so the `why` routes appear. Worth checking that each variant's first written route visits the node that differs.

**T4. "Picks a member where …" leaves out that the most senior match is picked.** `mayne_offer` (8.1) picks by level, then XP (`story/scenes.ts:91`). The bible's "your most senior idle fighter" is the accurate description.

**T5. Grouping by facts hides some consequences (a limit, not a bug).**
- Path 4.1.2 groups "Refuse politely" with "Humiliate her", which sets feud +25.
- `isbet_kettle` with a dead Marta (C1) looked fine to the tool, since "whether a character is alive" is treated as possible and text naming another character isn't flagged.
- A "text names an NPC not in `npcs`" check would have caught C1.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 1 | 1 | 0 |
| Major | 3 | 3 | 0 |
| Minor | 16 | 7 | 9 |
| Note | 8 | 0 | 8 |
| **Total** | **28** | **11** | **17** |

Tool issues: 5 (T1–T4 defects, T5 a limit).
