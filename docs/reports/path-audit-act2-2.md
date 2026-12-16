# Path audit: act2-2 (Act II part A, "The Crown's numbers")

Branch `claude/act2-2`, audited at `e12b7d4` (with the plain-words commit `0f2bd40`). Auditor: story-path-auditor.

## Tool summary lines

- `npm run paths`: story paths: 15 threads, 70 scenes, 1029 routes, 422 outcomes, 854 combinations (665 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left; 766 KB
- `npm run story`: violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none
- `npm run check` after the fixes: 13 test files, 222 tests passed; story checker clean; banned terms 0.

## What was read

| Thread | Scenes read | Variants | Paths | Combinations |
|---|---|---|---|---|
| `act2` (Act II: the Crown's numbers) | 3 (`fenn_numbers`, `vorn_treaty`, `marta_succession`) | 19 | 46 outcomes / 84 routes | all 54 |
| `backers` (the four new beats, and `vets_year` for `vets_owed`) | 5 | 60 | 41 paths in 11.14–11.17 | the rows carrying `vets_*`, `orme_votes_*`, `coop_*`, `penny_*` (seen 423 times in all) |
| `silver` (as read by scene 31) | `quarter_day`, `act1_slice_end`, `silver_summons` | 8 | — | — |
| `ostranders` (vorn) | `ostrander_agent` (the slip), `bank_offer` | — | — | — |
| `hobbs` | `hobbs_arrive` (the share), `isbet_kettle` | 3 | — | — |

87 paths in the seven new scenes were read in full. Also read: `politics/answer.ts` (`fennTrust`, `fennLean`, `answerSetup`, `declareAnswer`), `story/scenes.ts` (how beats fire), `rivals/war.ts` (`afterLeaderDies`, kill and truce operations), `actions.ts` (`petition`), the Codex, street-talk and Jory lines added in `codex.ts`, ARC §1.3 and §1.6, STORY.md §3b, §4 and §5f, and the act2-2 entries in DECISIONS.md.

Combinations: of the act2 thread's 54 rows, 30 were seen by no explorer game. They are all rows that pair `count_failed` with a Vorn answer, or the rarer Vorn answers with each heir. They are rare, not impossible: the count fails or lapses in about one game in ten, and every Vorn answer is reachable. No dead content.

## Findings, most severe first

### Critical

**C1. Marta has the quarter share backwards.** Reported.
Thread `act2`, Paths 12.3A.\*, 12.3C.\*, 12.3E.\* (`hobbs_share`). `src/engine/data/act2-scenes.ts:225`.
`hobbs_share` means the guild sold Marta a quarter of *its* contract pay (`events.ts:293`; STORY §5, beat 4: "25% of contract pay goes to her"). Marta says: "You own a quarter of our pay, so you have a say." That is the opposite. Every player who took the share pays it on every job and will see the mistake.
Fix: `'"You pay us a quarter of everything you earn, so you have a say in who runs the firm."'`

**C2. After the guild has killed Isbet, Marta comes to the hall warmly.** Reported.
Thread `act2`, Path 12.3x.2 route 2 (`Continue`, Isbet not alive). `act2-scenes.ts:226–230`.
Only the guild can kill Isbet (kill operation, `war.ts:363`). Canon (§3b): "Isbet dead: Marta buries her and buys crossbows (fully aggressive)." The scene's condition only requires the feud to be below open war, which a truce operation gives at once (and a feud also fades). Marta then says "dear" and "I wanted you to hear it from me" to her daughter's killers. Rare, but it is a contradiction of canon that the player sees.
Fix (the branch's text): `'Marta Hobb comes to the hall. She has been ill since the winter and walks with a stick. She stays standing.'` / `'"The physician says I must stop working by next summer," she says. "Your guild killed Isbet, so my younger girl, Wren, will run the firm when I stop. Wren will stop working for the bank."'` / `'"I came so you would hear it from me. I haven't forgotten Isbet."'` Keep the choice's result: `"Wren will come and see you," Marta says.` Or decide that Marta does not come at all after Isbet's death and send a letter instead (owner).

### Major

**M1. Vorn's scene could fire after its window, even after the vote.** **Fixed.**
Thread `act2`, all Paths 12.2\*. `act2-scenes.ts:180`.
A story beat stays ready after its window closes (`story/scenes.ts:86–94`: the window has a start but no end). Its condition opens on `ostranders_open` (set by petitioning Ostrander's in any week, `actions.ts:210`) or `bank_paid_loan` (`bank_offer`, a random event in any week). So Vorn could come in week 60 or 80 asking the guild to argue for "next summer's" sale, and `vorn_carry` could be promised after the Answer was settled.
Change: the condition now starts with `s.week <= 42 &&` (the window ARC gives), with a comment. Text and effects are unchanged. A bank offer taken after week 42 leaves its first call unclaimed (as it was before act2-2).

**M2. Marta's question has the same open end.** Reported (it changes what can happen in later acts).
Thread `act2`, scene 12.3. `act2-scenes.ts:211`.
Marta waits while the Hobbs are at open war, then asks once the feud fades or a truce is made: possibly in week 70 or week 100. "Stop working by next summer" is then wrong, and scene 53 (window 76–90, after this scene) would fire straight after it.
Fix: bound the condition, e.g. `s.week <= 60 && …`, and have act2-5 give scene 53 a version for a guild Marta never asked (she steps down, and Isbet runs the firm). Decide this before act2-5 is built.

**M3. Fenn says the Treasury made up the Hobbs' shortfall after Marta paid it back.** Reported.
Thread `act2`, Path 12.1E/12.1F (neither delivered nor lost, so declined). `act2-scenes.ts:57`.
After `hobbs_skim_proved` (`quarter_day`, "Prove that Hobb skimmed the silver"), the player read that Marta "pays back every coin with interest". Fenn then says "Some of it went missing on the road, and the Treasury made up the difference."
Fix: an `[IF hobbs_skim_proved]` branch before the current one: `'"Hobb & Daughters carried the last payment," he says. "You proved they took some of it, and Marta paid it back."'`

**M4. "Last year" for something that happened this year.** Reported.
Thread `act2`, Paths 12.3C, 12.3D (`isbet_betrayed`). `act2-scenes.ts:224`.
`isbet_kettle` fires in weeks 12–16 and this scene in weeks 36–46, both in year 1 (the date label says so).
Fix: `'"You told me about Isbet\'s private offer in the spring. I remember that."'`

**M5. Street talk says the guild's loan is from the bank.** Reported.
`src/engine/data/codex.ts:350` (`first_call`), read after `first_call_refused`.
The loan is the lender's. The bank paid 200 of it (STORY §4, Vorn: "this is a favor owed, not a bank loan"). The line says "took 200 silver off its loan from the bank", which breaks the decided terms.
Fix: `"Ostrander's clerks on Quay Street say the bank paid 200 silver of your guild's loan, and your guild then refused the bank's call."`

**M6. Mirela's proof assumes no vote has thinned the penny.** Reported.
Thread `backers`, Paths 11.17B/C. `act2-scenes.ts:408`.
*Less Silver in the Penny* (`debasement`) is in the Council's pool until the Answer. If it passed in year one, the pennies are light by decree, and "before any vote. I can prove it." is false. The proof sold "so it stays quiet" makes no sense then. Rare (the Treasury's seats alone can't pass it).
Fix: add `&& !s.council.history.some((h) => h.id === 'debasement' && h.passed)` to the condition, or add a branch where Mirela finds the new pennies lighter even than the decree allows (`"lighter than the Council voted for"`).

**M7. Fenn's trust is promised, but in this build nothing shows it.** Reported.
Thread `act2` 12.1 (`count_done`), `backers` 11.17 (`penny_sold_fenn`).
Both detail lines say "Fenn trusts the guild more". `fennTrust` is read only by scene 42 (act2-3). DECISIONS.md (act2-2) says a fact whose payoff comes later gets a street-talk line or Jory remark now, and `count_failed` has one, but `count_done` and `penny_sold_fenn` do not. A player who does the night count sees nothing but the contract result. (`npm run paths` also reports "`count_done`: nothing later reads it", because it does not follow `politics/answer.ts`.)
Fix: two Jory lines in `codex.ts`:
`{ id: 'j_count_done', text: "Jory says the Treasury's clerks are copying your count of the bonded stores into Fenn's figures for the Council.", when: (s) => !!s.flags.count_done && s.week <= 72 }`
`{ id: 'j_penny_sold', text: "Jory says Fenn has Mirela's figures on the light pennies. Nobody at the Treasury has mentioned them since.", when: (s) => !!s.flags.penny_sold_fenn }`

### Minor

**m1. Detail line missing Fenn +5.** **Fixed.** `act2-scenes.ts:23`. "We'll count the stores for you." gave Fenn +5 without saying so. The detail now starts "Fenn +5."

**m2. Detail lines missing Vorn +10.** **Fixed.** `act2-scenes.ts:144`, `:159`. Both "We'll argue for the sale." versions gave Vorn +10 unannounced, while every sibling lists Vorn's change. Now "Ostrander's +10, Vorn +10."

**m3. Fenn's lean after a missed payment contradicts itself.** Reported. Path 12.1C/D node `lean`, `act2-scenes.ts:75`. After `silver_lost`, `fennLean` is always sell, but Fenn goes on: "It depends on what people think of the penny by then." Fix: for `silver_lost`, the second paragraph is `'"That won\'t change before the vote. If the guild has advice, I would like to hear it before I decide."'`

**m4. "The spring after next" is wrong from week 49.** Reported. Path 11.15\*, `act2-scenes.ts:332`, `:345`. The window runs to week 56. In the spring of year two, "the spring after next" is year four. The convoy is year three (ARC: week 100). Fix: `s.week <= 48 ? 'in the spring after next' : 'next spring'` in both the text and the detail.

**m5. The old soldiers expect "fighting next year".** Reported. Path 11.14\*, `act2-scenes.ts:291`, `:298`, and street talk `vets_stay`. From weeks 40–48, next year is year two. The bank collects by force in Act III (year three, week 97 on). Fix: "if the bank comes to collect by force" in place of "if it comes to fighting next year".

**m6. Paying "30 toward what the guild owes" records nothing.** Reported. Path 11.14C/D/F/H. `vets_owed` stays set and no fact records the part payment, so a later scene can't tell a guild that paid something from one that paid nothing. Fix: when the 60 is paid, set a new fact `vets_part_paid` (register in `facts.ts`), or settle the debt in full and unflag `vets_owed` (then say "toward" → "and what the guild owes").

**m7. "That's for your family to decide" is a worse "Isbet".** Reported. Path 12.3x.3. `heir_none` and `heir_isbet` lead to the same future (ARC scene 53 treats them alike; the Codex too), and `heir_none` costs Marta −5 against Marta +5 and Isbet +15. It is never the better choice. Proposal for act2-5: give it its own result in scene 53, e.g. Marta keeps the firm a season longer and Isbet's truce offer costs 1 more Influence, or Wren +5 for not taking sides.

**m8. Orme's free "Done." hides its later cost.** Reported. Path 11.15B/C/D.1. The convoy's failure cost (ARC: lender −10, Orme −15) is not in the detail, so "Done." looks free and always right. Fix: add "If the convoy fails or is left undone: the lender −10, Orme −15." to the detail.

**m9. Keeping the proof pays nothing yet.** Reported. Path 11.17\*.1. Selling gives +80 or +50 silver, Fenn +10, Treasury +4 and trust. Keeping costs 0 or 30 and is read only by a Jory line until scenes 49/66. It is a reasonable wager, but nothing in the detail says what the proof will be good for. Fix: "Kept proof could matter if the Council votes to put less silver in the penny."

**m10. Marta's timeline and register slips.** Reported. `act2-scenes.ts:217`, `:224`. "You've worked against my girls for a year now" in weeks 36–46 (three quarters of a year, and the guild has never met Wren). "Ill since the winter" when the scene fires in week 36 (autumn; the campaign began in spring). Fix: `'"You\'ve watched Isbet work for most of a year."'` and "ill since the summer".

**m11. Wren's Codex entry keeps "next summer".** Reported. `codex.ts` (`wren` source). The line is static, so after week 48 "next summer" is wrong, and ARC places the succession in weeks 76–90. Fix: "…when Marta steps down."

**m12. Tobin answers when Gil is speaking.** Reported. Path 11.14C/D.1 (`vets_owed` without `vets_shut`): Gil speaks the scene, the result is "'That'll do,' Tobin says." Fix: use `${s.flags.vets_shut ? 'Tobin' : 'Gil'}` as the other results do.

**m13. "Vorn's letter" was never given.** Reported. `codex.ts` `j_first_look`. No scene text gives the guild a letter; the promise is only in the detail line. Fix: `"Jory has written down Vorn's promise: the guild sees anything the bank sells before anyone else."`

**m14. Agreements with an Answer effect have no reminder; their refusals do.** Reported. `orme_votes_bought`, `coop_fund_paid` and `treaty_exposed` change the Answer at week 67 and have no line. `orme_votes_refused` and `coop_fund_refused` do. Fix: Jory lines, e.g. `"Jory has written Orme's convoy to Harrowmere into the ledger for year three."` (`orme_votes_bought` without `orme_refused`/`orme_job_refused`), and `"Nan Tolley says the strike fund has enough to feed the porters for a month."` (`coop_fund_paid`).

### Notes

- **n1.** `bank_offer` is a random event with no week limit. After week 42 it still pays 200 for a first call that is now never made. Main may want `bank_offer`'s condition bounded, or a later scene (51, 57) to read `bank_paid_loan` without `first_call_refused`.
- **n2.** DECISIONS says scene 53 needs 33 to have fired. Any game where the Hobbs were at war through weeks 36–46 (or, after M2's fix, past its bound) never sees Marta step down. act2-5 needs a version for that.
- **n3.** `npm run paths` does not follow the Council's readers in `politics/answer.ts`, so it reports `count_done`, `coop_fund_paid`, `orme_votes_bought`, `treaty_exposed` and `penny_sold_fenn` as read by nothing. The facts are read. Worth teaching the tool `answerSetup`, `fennTrust` and `fennLean`.
- **n4.** The four minor beats can slip a few weeks past 56 if main beats take those weeks. From week 49, "next summer" means this summer. Harmless now; watch it when act2-3 adds main beats in weeks 56–66.
- **n5.** `afterLeaderDies` says "the younger daughters sell the firm's debts" when Marta and Isbet both die. Now that Wren is named, act2-5 could name her there.
- **n6.** First-call logic is coherent in every combination checked: A and B, with and without `bank_paid_loan`, with and without `fenn_stakes` and `ostranders_open`. Each refusal of the call costs Ostrander's −10 and sets `first_call_refused`; each acceptance pays nothing; `vorn_silence`/`vorn_carry` never meet `first_call_refused`; `BROKEN` matches `declareAnswer` (−20, −30); `EXPOSED` matches `answerSetup` until the later Coster/Orme facts, which Orme's text acknowledges. Fenn's lean in weeks 30–36 matches `fennLean` (the mills can't sell before week 49, and `coop_fund_paid` can't be set yet).

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 2 | 0 | 2 |
| Major | 7 | 1 | 6 |
| Minor | 14 | 2 | 12 |
| Note | 6 | — | — |
| **Total (excluding notes)** | **23** | **3** | **20** |

Fixed by this audit (commit `e12b7d4`): M1 (`act2-scenes.ts:180`), m1 (`:23`), m2 (`:144`, `:159`). Player-facing wording was left to the parallel plain-words pass, as asked; every reported text finding gives the replacement line.

## Re-audit (after commit 7831c91)

Summary lines after the fixes:

- `npm run paths`: story paths: 15 threads, 70 scenes, 1053 routes, 426 outcomes, 913 combinations (705 unseen in 400 games); 0 routes end without closing; **1 unchecked character names**; 0 choices on a job that had left; 783 KB
- `npm run story`: violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none
- `npm run check`: 13 test files, 222 tests passed; banned terms 0.

Read again: the act2 thread (3 scenes, every variant, including the new skim branch, Fenn's lean after `silver_lost`, Marta's letter after Isbet's death and the week-60 bound) and the backers' four second beats (Mirela's branch after the `debasement` decree, Orme's spring by week, the old soldiers' new wording, Gil/Tobin), plus the new Jory lines `j_count_done` and `j_penny_fenn` and the `first_call` and `wren` lines in `codex.ts`.

Checked as fixed: C1, C2, M2, M3, M4, M5, M6, M7, and minors m3, m4, m5, m8, m11, m12, m13. M1, m1 and m2 (from the first pass) are still in place. m6, m9, m10 and m14 remain open as minors. m7 and scene 53's version without Marta's question (M2's second half, n2) are left for act2-5, as the handover says.

### Remaining findings

**Major R1. Fenn's new skim line names Marta without a check.** Reported. Thread `act2`, Path 12.1E/F (`silver_declined`, `hobbs_skim_proved`). `src/engine/data/act2-scenes.ts` (the `hobbs_skim_proved` branch of Fenn's opening).
`npm run paths` now reports 1 unchecked character name: "fenn_numbers: Marta Hobb (root text)". If Marta was already dead at *The Crown's Payment Day*, that scene said "Hobb & Daughters pay back every coin" (`events.ts`, `quarter_day`). Fenn now says "Marta paid it back", which is wrong for that game, and the check fails.
Fix (mirrors `quarter_day`): `` `"Hobb & Daughters carried the last payment," he says. "You proved they took some of it, and ${s.npcs.marta?.status === 'alive' ? 'Marta' : 'the firm'} paid it back."` ``. Or simply "and Hobb & Daughters paid it back."

No critical findings remain. Small notes, none of them defects:
- Marta's letter keeps `speaker: 'Marta Hobb'` and the title *Marta Asks a Question*, though she asks nothing in it. It reads fine.
- At weeks 49–60, "by next summer" in Marta's scene and "next summer" in Wren's Codex entry mean this coming summer. That is acceptable.

### Counts after the re-audit

| Severity | Open | Fixed (all passes) |
|---|---|---|
| Critical | 0 | 2 |
| Major | 1 (R1) | 7 |
| Minor | 5 (m6, m7, m9, m10, m14; m7 deferred to act2-5) | 9 |
