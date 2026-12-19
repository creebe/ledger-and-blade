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
