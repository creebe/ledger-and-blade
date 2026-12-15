# Hand-over: review-tools (roadmap phase 0)

Branch `claude/review-tools`. Version v0.19.2, because game text changed. Not merged and not deployed.

## What was built

- **`npm run paths`** (`scripts/story-paths.ts`) writes `docs/reports/story-paths.md` and `.json`.
  - It walks every choice the player can see at every node of every scene, both results of every check, and each story contract's three endings (done, failed, never sent).
  - It follows facts through each thread in beat order. A fact read from another thread is split true/false where it is first read, and combinations that `EXCLUSIVE_FACTS` rules out are dropped.
  - Each scene is shown once per variant: a combination of earlier facts that changes what the player reads. The text is resolved as the player sees it.
  - Routes that set the same later-read facts form one path. Up to four routes per path are written out in full; the rest are listed.
  - Each thread ends with a table of route combinations, grouped by the facts later content reads. Each row shows how many of 400 explorer games reached it.
  - It reuses `scripts/story-export.ts`'s scene model. Its write step is now `writeStoryExport()`, and `scripts/as-library.ts` lets a script import the model without writing anything.
  - It reuses `scripts/story-check.ts`'s explorer, which now records each game's final facts and backer in `finals`.
- **Banned terms** (`scripts/plain-words.ts`): the decided terms and British spellings.
  - `scripts/style-lint.ts` scans every string in `src/` that looks like player text and exits 1 on a hit, so `npm run check` and CI fail. The CI step is no longer `continue-on-error`. The other style flags stay advisory.
  - A line that must keep a banned word takes `// plain-words: allow <reason>`.
  - `tests/plain-words.test.ts` covers the patterns, including words that must not be flagged.
- **Agents:** `.claude/agents/plain-words-reviewer.md` and `.claude/agents/story-path-auditor.md`.
  - Both are required on any story or text change (`CLAUDE.md` reviewer table, `docs/STORY.md` §1 and §8).
  - New sessions see them as agent types. This session ran them as general-purpose agents reading the files.
- **Fix to the shared parser** (`story-export.ts`): choices returned inside `if (…) return […]` were dropped. That hid the real choices in all four backer payoff scenes. `docs/story/all-writing.md` now has 264 choices (it had 250).

## First run on v0.19.1: results in numbers

`npm run paths` after the fixes: 14 threads, 63 scenes, **803 routes**, 291 distinct scene outcomes, **150 thread-end combinations**. 51 of the combinations were reached by none of 400 explorer games; the auditors judged them rare, not impossible. Every route closes its scene.

**Path audit:** four auditors, one report each, in `docs/reports/path-audit-*.md`.

| Scope | Critical | Major | Minor | Note | Fixed | Reported |
|---|---|---|---|---|---|---|
| silver, vorn, coster, aske | 1 | 4 | 10 | 3 | 5 | 13 |
| hobbs, dagny, pask, brune, mayne, plaice | 1 | 3 | 16 | 8 | 11 | 17 |
| backers | 0 | 0 | 14 | 6 | 8 | 12 |
| hall, world, road | 0 | 2 | 15 | 3 | 7 | 13 |
| **Total (86)** | **2** | **9** | **55** | **20** | **31** | **55** |

Of the fixed findings: 1 critical, 4 major, 25 minor and 1 note.

**Plain words:** two reviewers covered story text, and contracts, rules and UI text.
- 36 fixes in total: 16 in story text and 20 in contracts, rules and UI, almost all introducing proper nouns where a player first meets them. I applied 2 more from their reports, for 38.
- 9 problems reported, 2 of which I then fixed, leaving 7.
- The new check found 9 British spellings, all fixed: Healing Draught, Draughts, the dive's draught lines, the stillroom text, Coldharbour.
- Banned terms 9 → 0. Advisory style flags 203 → 203.

**Path-tool issues the auditors found:** 21 in total. I fixed 8:
- choices inside `if` blocks;
- member conditions gating a scene;
- gates of queued scenes;
- failure routes not written out;
- wrong node in shared-menu choice ids;
- unset-versus-false duplicate rows;
- spacing in unresolved branches;
- a limits note in the report header.

The rest are listed under "Open" below.

## What was checked

- `npm run check`: 95 tests pass, and the story checker has 0 violations, 0 unreached nodes and no unused facts. Banned terms: 0.
- `npm run build` passes.
- **Fingerprint.** The raw hash moved from `5adc4a02…` to `5e095368…` because saved state holds text. With every non-id string blanked, the hash on this branch matches main's exactly (`b4b96709…`): the same 40 seeded games over 60 weeks play out identically.
- The one non-text fix: `isbet_kettle` and `hobbs_audit` now list Marta in `npcs`, so they can't fire after a guild war has killed her. It changed nothing in those 40 games, but in principle it can change when a scene fires.
- `npm run story-export` regenerated (all-writing.md). The doc snapshot was not rerun.
- **Not run:** `npm run sim` (no numbers changed), the playthroughs, and a phone check. The rival tag now reads "Hobb & Daughters want it" instead of "Hobbs want it". It is longer, and its chip on a contract card hasn't been looked at on a phone.

## Open: for main

**Overlap with `polish` (phase 1).** "American spelling (Draught, Coldharbour)" is done here, because the new check fails on them. Doubtful choice: "Healing Draft" and "drinks a draft" are correct American spelling but read oddly. "Tonic" is the alternative, if the owner prefers it.

**Reported story findings that need a decision.** Each has a proposed fix in its report. The most important:
1. **Critical:** *Vorn Asks About the Silver* fires after the convoy has left in 64% of its firings, so asking when the wagons leave makes no sense. Gate it on the contract still being on the board (`path-audit-silver-…`).
2. **Major:** Half a Year can fire while the Aske or tapestry job is still open, and their later outcome is never mentioned.
3. **Major:** Coster can ask "what did I do wrong" after you blackmailed him.
4. **Major:** the bank loan offer says you owe the bank, but no bank debt exists.
5. **Major:** a Volunteer can arrive as a Veteran of the Lost War (a 16-year-old who fought 22 years ago).
6. **Major:** a Volunteer ignores the hall's size limit.
7. **Note for the owner:** in 210 of 400 games the player never meets Dagny, because three of the four riot choices end her thread.
8. **Minor:** door scenes report what happens down the road while the squad is still in the yard. The owner needs to choose a convention (STORY.md §5b).

**Path-tool limits still open.** The report header states them:
- Effects list only facts and contracts; costs are in the detail lines.
- Values computed in code stay as placeholders.
- The tool doesn't know whether a story job is on the board or on the road.
- Cross-thread inputs can pair facts that never meet in play.
- About 19 facts that Half a Year reads in code don't show as text.
- No check yet for a character named in a scene's text but missing from its `npcs`. That check would have caught the critical Marta finding.
