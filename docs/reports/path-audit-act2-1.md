# Path audit: act2-1 (the Council engine and the Crown's Answer)

Branch `claude/act2-1`. Scope: confirm no Act I thread's paths changed, then audit the Act II lever logic (ARC §1.2–1.3 and §7.1) against `answerSetup`, `fennLean`, `fennTrust` and `answerTally` in `src/engine/politics/answer.ts`, as a path map.

## Summary lines

- `npm run paths`: story paths: 14 threads, 63 scenes, 803 routes, 291 outcomes, 150 combinations (51 unseen in 400 games); 0 routes end without closing; 503 KB
- `npm run story`: violations: 0; unreached: 0; read-never-set: none; never-set: none
- `npx tsc --noEmit -p .`: clean (with the other reviewers' edits in the tree at the time).

## 1. Existing threads: unchanged

The local `main` ref has no `docs/reports/story-paths.md`, so the comparison is against the branch's base (`5a6bc5c`, its merge-base with `origin/main`). I regenerated the report there in a separate worktree and diffed:

- `story-paths.json`: identical.
- `story-paths.md`: 6 changed lines, none a path. `silver_lost` (1.2) and `fenn_ally` (1.3) each gain a reader line, "rules in `src/engine/politics/answer.ts`" (`fennLean` and `stepsNeeded`/`fennTrust`). Two "real gate is in code" references move from `story/scenes.ts:66`/`:70` to `:68`/`:72`.
- Every count is the same (803 routes, 291 outcomes, 150 combinations, 51 unseen), and so is the explorer's Seen column. No scene, variant, path or ending changed.

## 2. What I read

- ARC §0.4, §1.1–1.4, §6 M1–M4, §7.1, DECISIONS "The Council engine", STORY.md's Answer canon paragraph.
- `answer.ts` in full (twice, because another reviewer changed it mid-audit: the Hobbs' last move went from week 71 to week 70). I also read `council.ts` (`weeklyCouncil`, `councilNewWeek`, the audit), `decrees.ts` (`ANSWERS`, `seat_audit`), the Act I setters of `fenn_ally`/`fenn_stakes` (`events.ts:455`, `:535`) and `tests/council.test.ts`.
- **Lever map:** a probe ran `answerSetup` + `answerTally` over every combination of Fenn's lean (sell, debase, tax) × advice (none and 4) × lender fact (none, `coster_owned`, `coster_ruined`, `coster_left`, `treaty_exposed`) × strike (none, joined, broken) × audit × the Fourteen's seats. That is **675 lever states**. For each state it gives the passive winner and, for each answer, the cheapest set of lobby moves that wins it, or "can't win".
- **Hobbs runs:** 400 seeds × 6 passive states, and 400 seeds × 26 lobbying routes (fixed and adaptive guild), with the Hobbs active at their starting aggression (0.4, so a 39% chance each week).

## 3. Findings, most severe first

### Major 1: one Hobbs step moves the Treasury's three seats; scene levers can make the guild *less* likely to win (Reported)

`answer.ts:240-258` (`answerRivalLobbying`, the move at `:255`): when a holder has none of the guild's steps, the Hobbs set it straight to sell. For the Treasury that is 3 seats for one Hobbs step, against the guild's three steps (15 Influence) to move it. The step also undoes a finished Treasury move, because `lobbyAnswer` clears the steps when the holder moves (`:229-231`). The Treasury is only `fixed` after `advice_*`, and no scene sets advice yet.

What the player sees, measured over 400 seeds:
- The passive results ARC §7.1 promises for rows 3, 4, 5 and 8 (default, or Fenn's lean) end in **sell in 350 of 400**. The Treasury goes to sell in 203–279 of them.
- `advice_default` alone (T3 + LT2 = 5, §7.1 row 2's route) wins **50 of 400**. The Hobbs move the Lower Town, which isn't fixed, and sell then has 6.
- `coster_owned` on its own (the lender follows the guild to default; L2 + LT2 = 4 against O2 and T3) wins **50 of 400**.
- Perverse incentive: with an adaptive guild that re-lobbies every holder every week, default from no levers wins **332 of 400**. With both big scene levers (`coster_owned` + `strike_joined`) it wins only **228 of 400**. Fixing the lender and the Lower Town leaves the Treasury as the Hobbs' only target, and a flip after week 68 can't be lobbied back in time.

This contradicts ARC §7.1 row 9 ("Scene-fixed holders are safe, which is another reason the scenes are worth taking") and §1.2 ("the scenes that move a holder for free … are worth what they cost").

**Fix (proposal for main):** the Hobbs need as many steps as the guild to move a holder. Keep `q.rivalSteps[h]`, and move the holder to sell only when it reaches `stepsNeeded(s, h)`; a guild step takes one away. Or, more simply, the Hobbs never target the Treasury; Fenn is moved only by the guild or by his own lean. Either way, rerun the probe: rows 3–5 and 8 should come back to their stated passive answer in most seeds.

### Major 2: default costs 3 Influence in the common case; §7.1 says 15 (Reported, doc corrected)

`answer.ts:76-88`: the lender is locked only against debase and needs one step (`stepsNeeded`, `:166-169`). In row 1 (no levers), whenever Fenn doesn't lean sell (debase or tax, i.e. every game that delivered or declined the silver), one lobby on the lender (3 Influence) gives default L2 + LT2 = 4, against O2 and T3. §7.1 row 1 lists "default: lobby T ×3". The same holds in rows 5 and 8. In row 8 one lender step also wins sell (L + O = 4), where §7.1 says "lobby T ×3".

Why it matters: the hardest answer in story terms (the river closes at once and hardest, Ruin is likeliest) is the cheapest to buy. Fenn's trust, the advice and the Treasury's three steps don't matter for it. It also makes `coster_owned`/`orme_votes_bought` worth 3 Influence plus Hobbs-proofing.

**Fix (proposal):** give the lender 2 steps to move to default, or lock it against default ("the lender holds Crown paper too: it won't vote to stop the Crown paying"). That fits ARC §1.1's "Whoever the bank collects from", since the lender's members are the bank's other creditors. If the owner wants default cheap, keep the code; the doc now says so (§7.1 "Built in act2-1").

### Major 3: `coster_left` closes answers and has no §7.1 row (Reported, doc corrected)

`answer.ts:82-85`: `coster_left` locks the lender on sell. From the 675-state map:
- with `coster_left`, **tax can't win** without the audit or the Fourteen's seats (T3 against L + O = 4; the Lower Town won't tax itself), even after `advice_tax`;
- with `coster_left` + `strike_broken`, **tax and debase both can't win**;
- with `coster_owned` + `strike_broken`, **debase can't win** (the lender won't follow to debase and stays on sell; the Lower Town is locked on default).

60 of the 675 states have an answer that can't win (tax in 45, debase in 30). All of them involve `coster_left` or `coster_owned` + `strike_broken`, with neither the audit nor the Fourteen's seats.

These closures are defensible as consequences ("left Coster alone", "broke the strike"). But ARC §1.3 says "Trust saves effort; it never gates an answer", and a player who advised Fenn to tax will see tax lose with no lobby that can fix it. The braid (44) may reopen them (Vorn's words: O abstains; Brune: L abstains), but it isn't built.

**Fix (proposal):** when act2-3/act2-4 build `coster_votes` and `dagny_strike`, say the closure in the scene's result (`coster_left`: "Coster's votes go to the bank whatever the guild backs"). Also make sure the braid offers an option that reopens it (Vorn's words or Brune). Add a §7.1 row for `coster_left`. I added the facts to §7.1's as-built note; the row itself is main's call.

### Minor 4: the guild can lobby the Treasury away from its own advice (Reported)

`answer.ts:185-197` (`canLobbyAnswer`) doesn't check `fixed`, which only stops the Hobbs. After `advice_sell`, the guild can declare tax and lobby the Treasury three times to tax. In the map this shows as "advice_sell … tax: 15 (exchequer ×3)". Fenn took the guild's advice, then the same guild lobbies his office against it. A careful player may read that as odd; it is not broken.

**Fix (proposal):** block lobbying the Treasury on another answer after `advice_*`, with the reason "Fenn is voting the way you advised". Or, if it stays, have scene 42 say Fenn will still listen if the guild changes its mind.

### Minor 5: ARC said the passive result changes after two scene outcomes; the code (and §7.1 itself) gives five (Fixed)

ARC §1.2 "Left alone, the Council sells" named only the Fourteen's seats and the broken strike. §7.1 rows 4 and 5, and the code, also give Fenn's lean after the audit, `treaty_exposed` or `coster_ruined`. **Fixed:** the paragraph now names all of them, and notes that the Hobbs usually turn them back to sell (Major 1).

### Minor 6: Fenn's lean after *Sale of the Crown Mills*, and when the lean is read, missing from §1.3 (Fixed)

`answer.ts:45` makes the lean sell after the mills sale. §1.4's table says so, but §1.3, the lean's own section, didn't. Nor did any section say the lean (and every holder's start) is read once, at posting in week 67 (`postAnswer`, the `base` snapshot). A Coin Trust change in weeks 67–72 doesn't move the Treasury. **Fixed:** an as-built sentence in §1.3.

### Minor 7: §7.1 row 6, "Tax or sell: L + T" (Fixed in the as-built note)

With `coster_owned` the lender starts on sell, so sell wins with no lobbying (L + O = 4 against T3, LT2). Only tax needs the Treasury. **Fixed:** listed under §7.1 "Built in act2-1".

### Minor 8: the Hobbs' last move: the ARC said week 71, the code now says week 70 (Fixed)

Another reviewer moved the Hobbs' last move to the end of week 70 during this audit (`answer.ts:122` `answerLobbyCloses`, `:243`), so the guild can answer it in week 71. Before that, a week-71 Hobbs move came after lobbying had closed, and §7.1 row 9's "the guild re-lobbies whomever the Hobbs move" was impossible for it. **Fixed:** ARC §1.2's as-built Hobbs bullet now says week 70. The §1.2 rule text ("through week 71") is left as the design draft.

### Note 9: Fenn's trust and `advice_none` are read by nothing yet

`fennTrust` is exported and tested but read by no engine code. The advice it gates is in scene 42, which comes in act2-4. `advice_none` is registered and exclusive but read by nothing; `answerSetup` treats it like no advice. Both are in `PENDING_FACTS`, as designed. When scene 42 lands, check that `advice_none` pays off somewhere (Fenn's line in 56, or the Answer's dispatch), or it is a choice that sets a fact nothing reads.

### Note 10: backing sell is close to an always-right choice

Passive play sells in every lever state without `seats_bought`, apart from the ~12% of seeds where the Hobbs don't move the Treasury. Declaring sell costs nothing and almost always pays Influence +2, Renown +2 and the Council Votes Date. The cost (standing −3 with the Treasury and Lower Town, the Bought Crown in Act III) is real but comes later. This is fine if Act III's sell consequences are stated at the vote. Check when act2-5 builds the braid.

### Note 11: `vorn_carry`'s promise breaks on declaring, not on the vote

`declareAnswer` (`answer.ts:209-214`) sets `vorn_promise_broken` the first time the guild declares anything other than sell, even if it switches back to sell before the vote. A guild that never declares never breaks the promise. Both readings are defensible; scene 32 should say which ("if the guild backs anything but the sale").

### Note 12: *The Act Against Strikes* is off the agenda in the working tree

Another reviewer set `combination_act` to `available: () => false` until act2-3. ARC §1.4 still lists it as joining the pool from week 49. That isn't in this audit's scope (not a lever on the Answer), but the §1.4 "Built in act2-1" bullet should say so when that change is committed.

## 4. Checks of the "Built in act2-1" notes against the code

| ARC note | Code | Agrees |
|---|---|---|
| §1.1 one-time and lasting effects; lasting through week 144; resting levels (sell L+10; tax LP−5, U+5; debase LP−5, CT−12; default L+10, CT−8) | `ANSWERS`, `ANSWER_LASTS_UNTIL = 144` (`decrees.ts:244-283`) | yes |
| §1.2 Hobbs chance 0.25 + aggression × 0.35, at most once a week | `answer.ts:244` | yes (last move now week 70, doc updated) |
| §1.2 ties: Treasury's answer if tied, else the order sell, tax, debase, default | `answerTally`, `:159-161` | yes |
| §1.2 lender precedence: follows > `coster_ruined` > `coster_left` > `treaty_exposed` > `strike_broken` | `answerSetup`, `:77-88` | yes |
| §1.2 changing the declared answer resets steps | `declareAnswer`, `q.steps = {}` | yes (positions already moved stay where they are; not stated, harmless) |
| §1.2 a follows-holder stays on its first answer when locked against the declared one | `answerVote`, `:141` | yes |
| §1.3 trust table | `fennTrust`, `:25-40` | yes. The abandoned-convoy claim ("at most 2 outside the old-soldiers and Arcanist starts") holds: `fenn_ally` is only offered after delivery (`events.ts:455`). The cap is `fenn_stakes` 2 + count 1 + tapestry 1 − 2 = 2. |
| §1.3 lean | `fennLean`, `:43-48` | yes, plus the mills (doc updated) |
| M3 payment days (week 60, below 62, −8/+2, missed L+4/U+3, stop after default) | `tuning.ts:92-97` | yes |
| M4 `fennLean` reads the mills from history | `:45` | yes |

## 5. §7.1 rows against the code (no Hobbs)

| Row | Stated passive answer | Code | Stated cheapest routes | Code |
|---|---|---|---|---|
| 1 | sell | sell | default T×3; tax T×3 + L; debase T×3 + LT | default **L×1 (3)** unless lean sell; tax and debase as stated |
| 2 | advised if ≥ 5, else sell | yes | as stated | yes |
| 3 | default unless lean sell | yes | as stated | yes |
| 4 | Fenn's lean | yes | "one or two moves" | default L×1; others up to T×3 |
| 5 | Fenn's lean | yes | as 4 | yes |
| 6 | depends on declared | sell if nothing declared | default L + LT; tax/sell L + T | sell needs **nothing** |
| 7 | — | LT follows except tax | as stated | yes |
| 8 | Fenn's lean | yes | default T×3; sell T×3 | default and sell **L×1** unless lean sell |
| 9 | — | Hobbs flip non-fixed holders | "re-lobby" | Treasury takes 3 weeks to win back (Major 1) |
| — | (no row) `coster_left` | tax closed; with `strike_broken` tax and debase closed | — | Major 3 |

Sell and default can win in all 675 lever states. Tax can't win in 45, debase in 30 (Major 3); all 60 states with a closed answer have neither the audit nor the Fourteen's seats.

## 6. Counts

- Threads compared: 14 (63 scenes, 803 routes, 150 combinations): unchanged.
- Lever states mapped: 675; Hobbs runs: 12,800 (32 cases × 400 seeds).
- Findings: Critical 0, Major 3, Minor 5, Note 4.
- Fixed: 4 (Minors 5–8, all in `docs/design/ARC.md`). Reported: 8 (Majors 1–3 need a decision; Minor 4; Notes 9–12). Majors 2 and 3 also had their doc text corrected to match the code.
