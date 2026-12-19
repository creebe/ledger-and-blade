# Path audit: act2-4 (Act II part C, the Answer)

Branch `claude/act2-4`. Report only: no edits to `src/` or `tests/`. Judged against the **working tree** as of this audit, which already carries fixes other reviewers made at the same time (listed at the end so they aren't applied twice).

## Tool summaries

- `npm run paths` (rerun on the current tree): `story paths: 20 threads, 83 scenes, 2587 routes, 683 outcomes, 9662 combinations (9292 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left; 1097 KB`
- `npm run story`: `violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none`

## What I read

- **Threads 14–17** (after the sale, the household tax, thinner pennies, the Crown stops paying): 8 scenes (45–52), 50 variants, 143 paths, 417 routes, 45 combination groups, plus the `hold_aske` contract's three endings and every street-talk and Jory reader.
- **Act II council thread (13)**, only the changed items: scene 38 (`aske_plate_lapsed`), scene 40 (Orme's *Leave it*), scene 42 (`freezeLean`), and Vorn's note at the vote (`resolveAnswer`).
- **Inputs from earlier threads**, checked at the source: `vorn_treaty` (vorn_carry, first_call_refused), `aske_plate` (met_fourteen, aske_betrayed, aske_plate_*), `fourteen_split` and `seat_silver` (fourteen_ferrers, fourteen_out, seats_bought, seat_silver_lost, expireRefund), `brune_salts` and `fever_salts`, `dagny_brother` and `dagny_strike`, `college_penny` (penny_proof), `coster_votes` (coster_owned, coster_left, coster_squeezed).
- Also `politics/aftermath.ts`, `politics/council.ts` (againstTheBank, abstains), `docs/design/ARC.md` §1.8, §2.2 (Act III readers) and Appendix A, `docs/plan/DECISIONS.md` "Act II part C", and the `docs/STORY.md` cast table.
- As instructed, I did not flag `vorn_words_read` together with a kept promise.

## Findings, most severe first

### Major

**M1. The story bible has no §5h.** All threads. `docs/STORY.md` (unchanged on this branch); cited at `src/engine/data/act2-answer.ts:5` and in the ARC.md status line ("Canon in `docs/STORY.md` §5h").
- What is wrong: CLAUDE.md requires the bible to be updated in the same PR. Scenes 45–52, `hold_aske`, the facts they set, and the cast changes aren't in it. The cast changes are: Ferrers in 46, Pruitt in 50, Vorn's two visits and her note at the vote, Plaice's penny scene, Fenn's seats, Brune's seat and Coster's letter.
- Why it matters: the next writer (act2-5, Act III) and the path auditors check against a bible that stops at part B. Contradictions in Act III would go unseen.
- Fix: add `## 5h. Act II, part C: the Answer (Canon from v0.21.3)` in the shape of §5g: scenes 45–52 with their windows, last weeks and speakers; a "Branches and the facts they set" list (chain_*, aske_castle_*, aske_evicted, oda_*, collectors_guarded/hall_shelter/levy_out, penny_*, scales_*/pennies_by_count, bank_*, seats_*); the exclusive groups, including the new `aske_castle_held` ⟂ `aske_betrayed`; and the "Canon so far" cell for each character in §4. Update the §6 heading to say part C is Canon. **Reported.**

### Minor

**m1. Vorn never mentions a broken promise.** Paths 14.1A/B (`vorn_promise_broken`), 17.1A, B, E and F. `act2-answer.ts:52-54` and `:372-374`.
- What is wrong: a guild that promised to argue for the sale and didn't was told at the time "Ostrander's −25, Vorn −30". Vorn then comes to the hall in 45 or 51 and says nothing about it. Only the kept promise gets a line.
- Fix: add a branch on the existing fact, shown when `vorn_promise_broken && !vorn_words_read` (words-read already has its own line). In 45: `'"The guild promised to argue for the sale and didn\'t," she says. "I\'m here because I need people, not because I trust the guild."'` In 51: `'"The guild promised to argue for the sale and didn\'t," she says. "The bank still wants licensed guilds on its side."'` **Reported.**

**m2. "The sale paid the bank for a year, so it is collecting the castles" doesn't follow.** Paths 14.2B–E. `act2-answer.ts:105` (Ferrers) and `:111` (Aske).
- What is wrong: the bank being paid on the Crown's debt doesn't explain why it now forecloses on the families. A careful player asks why being paid makes the bank harsher.
- Fix: give the reason. Ferrers: `"The sale paid the Crown's debt for a year, so the bank doesn't need the families' goodwill on the Council any more. It is collecting the castles the families pledged to it, and it started with hers."` Aske: `"The Council sold what the Crown owned. That paid the bank for a year, so it doesn't need the families on its side any more," she says. "Now it is collecting the castles the Fourteen pledged to it, and it starts with mine. …"` **Reported** (text only, safe to apply).

**m3. "The bank kept its two seats" after the sale gave it a third.** Paths 14.2D and E (`seat_silver_lost`). `act2-answer.ts:113`.
- What is wrong: under `answer_sell`, `resolveAnswer` moves a Treasury seat to Ostrander's (answer.ts:456), and the result dispatch told the player so. Aske's line counts only the two seats it bought.
- Fix: `"The seat money never reached Quay Street, so the bank kept its two seats, and the sale gave it a third. The families have no vote on the Council to stop this."` **Reported.**

**m4. After selling the figures, scene 50 doesn't say Plaice published.** Paths 16.2E, F, G and J (`penny_sold_lender`). `act2-answer.ts:345`.
- What is wrong: the sale's detail now says "Plaice publishes at the end of the month anyway: Coin Trust −10", which was fixed in parallel. But `penny_published` is only set by the other choices, so scene 50 and the street talk never confirm that the weights went up. The player paid Coin Trust for an event they never see.
- Fix: `"The lender has had the Assay Office's figures since the guild sold them. Plaice pinned the weights to the Assay Office door at the end of that month."` **Reported.**

**m5. Plaice gives a week number in dialogue.** Path 16.1A.2 and 16.1B.2. `act2-answer.ts:259`.
- What is wrong: `"I will publish in week 110."` A character speaking in game weeks breaks his voice. The detail line already gives the week.
- Fix: `"Clause four allows a delay at the Crown's request," Plaice says. "I will publish next summer."` **Reported.**

**m6. "Give us until the spring" promises that Vorn comes back, and no built or designed scene has her do it.** Path 17.1*.3 (`bank_undecided`). `act2-answer.ts:391-397`; the Jory reader in `codex.ts` now ends at week 96.
- What is wrong: the detail says "Vorn will come back for the guild's answer in the spring", and the result says "I'll come back for your answer". ARC 57 (`chain_closes`) is Roelofs' scene. For `bank_undecided` it only says "all three are open at no extra cost". Nothing in the design has Vorn ask.
- Fix: in ARC §2.2, scene 57, add: "After `bank_undecided`, while Vorn is alive and in Varrow, she comes with Roelofs: 'You asked for the spring. It's the spring.'" Alternatively, soften the detail now to "the bank asks again in the spring". **Reported** (design hand-off to Act III).

**m7. The chain-house pay can stop without a word.** Path 14.1*.1 (`chain_guard`). `politics/aftermath.ts:31`.
- What is wrong: pay now stops while Ostrander's standing is below 0, and the detail line says so. But no dispatch tells the player when it stops or starts again. Holding Aske (Ostrander's −10 on success) can trigger it, and the Aske detail line doesn't mention the chain pay.
- Fix: in `answerAftermath`, add a one-time dispatch the first week pay is withheld: "Factor Vorn holds back the guild's pay for the chain house while the guild is out of favor with Ostrander's." In 46's hold detail, when `chain_guard`, add "Below 0 with Ostrander's, the bank stops the chain house pay." **Reported.**

**m8. The "No" answers to the bank pay nothing now.** Paths 14.1*.3 (`chain_declined`) and 17.1*.2 (`bank_refused`). `act2-answer.ts:33-38`, `:386-390`.
- What is wrong: turning down the chain house earns no credit with the Lower Town or the Mudlarks, though the scene says both hate the job. Turning down the retainer costs Ostrander's −10 and earns nothing. `chain_declined` has no reader except street talk (ARC: 56, which isn't built). `bank_refused` pays off only in ARC 57.
- Fix: in 45's "No.", add `standing: { lowertown: 3 }` and the detail "Lower Town +3: the porters hear the guild turned the bank down." In 51's "No.", add "Lower Town +4". Or record in ARC 56 that the line for `chain_declined` must name the porters' view. **Reported** (changes effects).

**m9. Orme's "Leave it" still starts with "No cost."** Thread 13, scene 40, Orme version. `act2-council.ts:164`.
- What is wrong: since act2-4 this choice costs a lobby step on the Answer, and the same line says so. Opening with "No cost." contradicts that.
- Fix: begin with `"No silver or standing. Coster keeps working the aldermen for the bank. …"` **Reported.**

**m10. The calm version of 48 never fired in testing.** Thread 15 combinations 1, 5 and 9 (`levy_riot#1`): seen 0. Story coverage: `levy_riot/root` was chosen 60 times, never *Continue*. `act2-answer.ts:181`, `:212`.
- What is wrong: since the calm report waits for week 90 and the tax adds Unrest +15, the below-55 branch may be unreachable in practice, which would make it dead content.
- Fix: check the Unrest spread at week 90 in the tax bases (`answerBases`). If it never drops below 55, either lower `LEVY_RIOT_UNREST` or accept the branch as a rare fallback. Say which in DECISIONS. **Reported.**

**m11. A clumsy label in 50.** Paths 16.2*.2. `act2-answer.ts:309`.
- What is wrong: "The guild pays and takes pennies by count." is hard to parse. ARC's wording was "Our stores will take pennies at face value."
- Fix: `"Take pennies by count at the hall."` **Reported.**

### Notes

**N1. 46 fires only without the seats, and nothing tells the seats_bought player Aske is safe.** When the Fourteen bought the seats, the sale leaves Aske alone, but the player never hears it. A street-talk line (`answer_sell && seats_bought`) would close it: "The bank's assessors have left the Fourteen's castles alone. The families hold two seats on the Council." **Reported.**

**N2. Scene 56 (`act2_end`) isn't built.** These facts are read only by street talk until Act III: `chain_declined`, `oda_defiant`, `oda_refused`, `collectors_guarded`/`hall_shelter`/`levy_out`, `scales_*`, `penny_*` and `seats_*`. ARC Appendix A gives 56 as their payoff, and the hand-over must carry it (DECISIONS already says so). Also, 46, 48 and 50 can still fire in week 94 and `hold_aske` can run past week 96, so 56's window (92–96) must come after them or read them as pending.

**N3. Vorn dead under the default answer.** Scene 51 needs Vorn, so none of `bank_*` is set. ARC 57 must treat "none set" like `bank_undecided` or `bank_refused`. It already has to; I'm noting it for the Act III writer.

**N4. The calm 48 names the clock in narration.** "Unrest is below 55, so the street stays calm." It's clear and acceptable for a report scene. Only flagging it in case §7 reviewers prefer the rule in the detail line.

**N5. The chain house after week 96.** ARC 57 opens "Your people are already on the chain" after `chain_guard`. The build ends the guard at week 96 with a dispatch ("Ostrander's own guards arrive"). The Act III writer should change 57's line to "Your people guarded the chain house through the winter."

## Already fixed in the working tree (seen during this audit, not counted)

- 49: selling the figures had no Coin Trust cost even though Plaice said he would publish anyway. Now Coin Trust −10, and the detail says so. Plaice's "Here are my figures" explains what the guild sells.
- 51: the failed guile check's detail didn't match its effects. Now Ostrander's −10 and Vorn −10, "the same as saying no".
- 48: Dagny could say "Stand with us again" and "I don't expect much from you" in one breath (`strike_joined` + `dagny_refused`). Now exclusive.
- 50: Coster's "last spring" was wrong when `coster_votes` fired in weeks 61–64. Now "Before the vote". Coster sends a letter after `coster_squeezed`.
- Street talk: `chain_hobbs` no longer names Marta, `oda_defiant` no longer has Fenn act, and `penny_delayed` checks that Plaice is alive.
- 45: the Mudlarks cost applies only after `met_mudlarks`. 46: "+150 silver from the bank".
- Seats left unfilled after week 90 now go to vacant with a dispatch (Fenn dead or 52 missed). Vorn's note at the vote has a version for when she is dead.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 1 | 0 | 1 |
| Minor | 11 | 0 | 11 |
| Note | 5 | 0 | 5 (N1 has a proposal) |

Paths read: 143 paths (417 routes, 45 combination groups) in threads 14–17, plus the changed items in thread 13.

---

## Second pass

Report only for `src/` and `tests/`. Judged against the working tree on `claude/act2-4` after commit `b93534e`, plus one uncommitted line in `act2-answer.ts:346` (scene 50 now says "The Assay Office pinned the weights to its door", not "Plaice pinned"). `npx tsc --noEmit -p .` is clean.

### Tool summaries

- `npm run paths`: `story paths: 20 threads, 83 scenes, 2595 routes, 701 outcomes, 9662 combinations (9292 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left; 1108 KB`
- `npm run story`: `violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none`

### What I read

- Threads 14–17, all 8 scenes (45–52). Variants: 10 + 7 (14), 2 + 4 (15), 3 + 20 (16), 8 + 2 (17), so 56 in all. That gives 158 paths, 425 routes and 45 combination groups, plus `hold_aske`'s three endings and every street-talk and Jory line that reads a part C fact.
- At the source: `politics/aftermath.ts`, `answer.ts` (`breakVornPromise`, the sale's seat move), the `act2-council.ts` scene 40 *Leave it*, the part C exclusive sets in `facts.ts`, `codex.ts` part C lines, and `answerBases` in `scripts/story-check.ts`.
- `docs/STORY.md` §5h, the §4 cast rows and §2 seats paragraph, `docs/plan/DECISIONS.md` "Act II part C", and `docs/design/ARC.md` §1.8 (the status line and the scene 51 entry).

### First-pass findings: status

| # | Status | Where |
|---|---|---|
| M1 no §5h | **Fixed.** §5h is written, along with the cast rows (Vorn, Fenn, Ferrers, Dagny, Coster, Brune, Plaice, Aske, Orme), the §2 seats paragraph and the §6 heading. It matches the code apart from the slips in s3 below. | STORY.md:524–555 |
| m1 Vorn and the broken promise | **Fixed.** 45 and 51 both have the line, shown when `vorn_promise_broken && !vorn_words_read`. | act2-answer.ts:55, :376 |
| m2 why the bank collects | **Fixed.** Both Ferrers and Aske say the bank "no longer needs the families' goodwill on the Council". | :106, :112 |
| m3 "kept its two seats" | **Fixed.** "…and the sale gave it a third." | :114 |
| m4 publication after selling the figures | **Fixed.** 50 now says the Assay Office pinned the weights. The uncommitted wording also holds if Plaice died after 49. | :346 |
| m5 Plaice gives a week number | **Fixed.** "I will publish next summer." | :260 |
| m6 Vorn's return in the spring | **Fixed** by softening the text: "the bank asks again in the spring" / "The bank will ask again." ARC 57 (Roelofs) can deliver that. | :396, :400 |
| m7 chain pay stops silently | **Half fixed.** 46's hold detail now names the rule (:76). There is still no dispatch when pay is withheld. See s1. | aftermath.ts:31 |
| m8 the "No" answers pay nothing | **Fixed.** Lower Town +3 in 45, +4 in 51. | :35–36, :390–391 |
| m9 "No cost." on Orme's *Leave it* | **Fixed.** Now "No silver or standing." | act2-council.ts:164 |
| m10 calm 48 is rare | **Kept as a rare fallback** (main's call). Combinations 15.3 #1, #5 and #9 are still seen 0 times. The bible records it (§5h, 48), but DECISIONS doesn't. See s3. | — |
| m11 the label in 50 | **Fixed.** "Take pennies by count at the hall." | :310 |
| N1 | Still open: no line tells a `seats_bought` player that Aske is safe after a sale. | — |
| N2, N3, N5 | Still open: hand-overs for Act III. | — |

### Findings, second pass

No critical or major findings.

#### Minor

**s1. The chain-house pay can be zero from the start, and Vorn says the bank pays.** Paths 14.1C.1 and 14.1D.1 (`vorn_promise_broken`), plus any 14.1*.1 path where Ostrander's standing is below −10. `act2-answer.ts:23`, `:25`; `aftermath.ts:31`.
- What is wrong: a broken promise costs Ostrander's −25 at the vote (`answer.ts:346`). A guild that comes into 45 below −10 can take the job (Ostrander's +10) and still be under 0. Vorn then says "The bank pays every week." The guild loses Lower Town −8 and Mudlarks −10, gets no pay, and no dispatch explains why. The detail line states the 0-or-more rule, but nothing on screen shows the guild is below it. This is the same root as m7. The explorer can't see it, because `answerBases` sets `vorn_promise_broken` without applying the −25 (every sale base has Ostrander's 30), so I grade it minor rather than major.
- Fix: (a) in the guard choice's detail, when `s.factions.ostranders.standing + 10 < 0`, add: "The guild's standing with Ostrander's would still be below 0, so the bank won't pay until it rises." (b) In `answerAftermath`, add a one-time dispatch the first week pay is withheld: title "The bank holds back the chain house pay", text "Factor Vorn holds back the guild's pay for the chain house while the guild is out of favor with Ostrander's." (c) For testing, have `answerBases` call `breakVornPromise` (or apply `VORN_PROMISE_COST`) when it sets `vorn_promise_broken`. **Reported.**

**s2. A failed stall in 51 is called "the same as saying no", but it isn't.** Path 17.1*.2 route 2. `act2-answer.ts:396`, `:399`.
- What is wrong: *No* is now Ostrander's −10 and Lower Town +4. The failed guile check is Ostrander's −10 and Vorn −10, with no Lower Town. The detail promises an equivalence that the m8 fix broke.
- Fix: text only. `"Guile check (difficulty 14). Success: no cost, and the bank asks again in the spring. Failure: Ostrander's −10 and Vorn −10, and Vorn writes it down as a no."` Or, if the owner wants them equal, add `lowertown: 4` to `failEffects` (an effects change). **Reported.**

**s3. The docs have drifted from the code.**
- `docs/plan/DECISIONS.md:86` says "a failed guile check in 51 costs Vorn −10 only (ARC), and the detail line says Ostrander's standing doesn't change". The code (:399) and §5h now say Ostrander's −10 and Vorn −10. Fix: "a failed guile check in 51 costs Ostrander's −10 and Vorn −10 (ARC had Vorn −10 only): stalling and failing shouldn't cost less than saying no."
- DECISIONS doesn't record these later changes: refusing pays Lower Town +3 / +4, selling the figures costs Coin Trust −10, the chain pay stops while Ostrander's is below 0, the week-96 dispatch, and the calm 48 kept as a rare fallback that waits for week 90 (m10 asked for this). Fix: add them to the "Small additions to ARC's numbers" bullet, plus one bullet: "The calm version of 48 (below Unrest 55) is kept as a rare fallback and waits for week 90. The tax's Unrest +15 makes it rare; the explorer hasn't reached it."
- `docs/STORY.md:541` (45) and `:547` (51) say each scene "Reads the kept promise to Vorn and `vorn_words_read`". Both now also read `vorn_promise_broken`. Fix: "Reads the kept or broken promise to Vorn and `vorn_words_read`."
- `docs/design/ARC.md:342` (51) still gives *No* as "Ostrander's −10" and the failure as "Vorn −10". The status line at :291 doesn't list these as settled while building. Fix: add "refusing pays the Lower Town (+3 in 45, +4 in 51); a failed stall in 51 also costs Ostrander's −10" to :291. **Reported** (docs; main applies).

#### Notes

**s4. When nobody gets the bank's seats, the `seats_empty` street talk never runs.** If scene 52 never fires (Fenn dead, or the window missed), `answerAftermath` moves the seats to vacant with a dispatch but doesn't set `seats_empty`. That is fine as built, because the dispatch tells the player. But scene 56 and Act III will read `seats_*` and find none set. The hand-over should say that "none set, seats vacant" means the same as `seats_empty`.

**s5. Fenn asks a guild on the bank's retainer whom to give the bank's seats.** After `bank_side` (paths 17.3 #3, #4, #8), the guild has just taken 300 silver from Vorn, and in 52 it can hand Ostrander's seats to the Fourteen or the Lower Town. Neither Fenn nor the bank reacts. This is not a defect; the choice is still real. A one-line `[IF bank_side]` from Fenn ("I know the bank paid the guild a retainer. I'm asking anyway.") would acknowledge it. An Ostrander's cost for giving the seats away would be a new effect, for the owner to decide.

**s6. In the combination tables, every combination is seen except 15.3 #1, #5 and #9 (the calm 48).** That fits the m10 decision; they are rare, not impossible. "Act II games: 0" in the story summary is the checker's old Act II run (from the week-26 bases), and part C reach comes from the 240 `answerBases` games, so it isn't a gap.

### Second-pass counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 0 | 0 | 0 |
| Minor | 3 (s1–s3) | 0 | 3 |
| Note | 3 (s4–s6) | 0 | 3 |

First-pass items: M1 and m1–m6, m8, m9 and m11 are fixed. m7 is half fixed (carried into s1). m10 is kept by decision (its DECISIONS record is in s3). N1–N5 are still open hand-overs.

Paths read: 158 paths (425 routes, 45 combination groups) in threads 14–17.
