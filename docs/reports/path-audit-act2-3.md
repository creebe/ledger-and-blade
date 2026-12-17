# Path audit: act2-3 (Act II part B, the Council)

Auditor: story-path-auditor, branch `claude/act2-3`, read against commit `917fe4d` (the plain-words reviewer's fixes landed while this audit ran; line numbers below are for that commit). Per the brief, no source file was edited: every finding is **Reported**.

## Tool output

- `npm run paths` (at the start of the audit): `story paths: 16 threads, 75 scenes, 1440 routes, 531 outcomes, 7768 combinations (7487 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left`
- `npm run paths` (after `917fe4d`): `16 threads, 75 scenes, 1560 routes, 531 outcomes, 9004 combinations (8702 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left`
- `npm run story`: `violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none`
- `npx tsc --noEmit -p .`: clean.
- `npx vite-node scripts/act2-council-samples.ts`: regenerated `docs/playtest/act2-3-samples.md` (557 lines). Every rendered count was checked by hand against `answerSetup` and `answerTally`.

## What I read

- **Act II: the Council (§13):** all 5 scenes (`fourteen_split`, `coster_votes`, `dagny_strike`, `fenn_choice`, `answer_vote`), 26 variants and 83 paths, the `seat_silver` contract's three endings, and the combinations table: 3708 combinations, 97 seen. Every fact the thread sets was reached by at least one explorer game, and each of the five braid moves was reached 1 to 11 times.
- **Act II: the Crown's numbers (§12):** 3 scenes, 66 paths, 162 combinations (60 seen). I focused on `vorn_treaty` (`vorn_carry`, `vorn_refused`, `vorn_silence`, `treaty_exposed`) and `fenn_numbers` (`fenn_q_lean`).
- **The backers' Act II beats (§11.14–11.17):** `vets_muster`, `orme_votes`, `coop_fund` and `college_penny`, 47 paths.
- **Act I threads these scenes read:**
  - The Fourteen (`aske_plate`): 12 routes.
  - The lender (`coster_interest`, `coster_bank`, `coster_page`).
  - The Lower Town (`bread_riot`, `dagny_brother`, `dagny_tip`, and the `ansel_chain` endings).
  - The Mudlarks (`pask_chain`, for `pask_deal`).
  - Saint Oda's (`brune_salts`, for `salts_delivered`).
  - The Crown's silver (`quarter_day` for `fenn_ally`, `fenn_tapestry` for `tapestry_lost`).
  - Ostrander's (`ostrander_agent` for `vorn_slip`).
- **Engine:** `politics/answer.ts`: `answerSetup`, `startReason`, `followsGuild`, `stepsNeeded`, `braidMove`, `previewMove`, `resolveAnswer`, `declareAnswer` and `breakVornPromise`. Also `onPicket` in `economy/board.ts`, the queue gate in `story/scenes.ts:84`, and every act2-3 reader in `data/codex.ts` (street talk and Jory).

## Findings, most severe first

No critical findings: every scene reaches a choice the player can afford, and no route gets stuck.

### Major

**M1. Leaving Coster (and opening the quays) names only one way to reopen the answers it closes, and misses answers it does close.** Reported.
- Where: Path 13.2C.3 / 13.2E.3 / 13.2G.3 (*Leave it*) and Path 13.3x.2 (*We'll open the quays*). `act2-council.ts:118-121` (`costerLeftCloses`) and `:190-192` (`brokenCloses`).
- **Wrong route named.** *Leave it* says a household tax "can only win if the bank's seats stop voting on the Answer". The counts say otherwise. With `coster_left`, selling has 4 seats (the lender 2, Ostrander's 2) and a tax at most 3 (the Treasury; the Lower Town is locked off a tax). The braid has two ways to reopen it:
  - Vorn's words (Ostrander's doesn't vote): selling 2, tax 3.
  - **Brune** (the lender doesn't vote): selling 2, tax 3.

  ARC §7.1 and STORY §5g both say Brune reopens it. The detail line names only Ostrander's seats, so a player who has Brune is told the tax is closed to them when it isn't.
- **Order not read.** `costerLeftCloses` doesn't read `strike_broken`. The two scenes' windows overlap (56–62 and 58–64). When the strike was broken first, leaving Coster also closes thinner pennies (selling 4 against the Treasury's 3), and the line doesn't say so.
- **Missing close in the strike's line.** `brokenCloses` only fires with `coster_left`. ARC §7.1 notes that `coster_owned` or `orme_votes_bought` plus `strike_broken` closes thinner pennies: the lender won't follow the guild to debase and stays on selling, so selling has 4 seats against the Treasury's 3. The *open the quays* line is silent in that state.
- **Fix:**
  - `costerLeftCloses`: `` ` With Ostrander's two seats also on selling, a household tax${s.flags.strike_broken ? ' or thinner pennies' : ''} can only win if Ostrander's seats or the lender's own seats stop voting on the Answer.` ``
  - `brokenCloses`: use the same wording ("…if Ostrander's seats or the lender's own seats stop voting…").
  - Add a branch for `(coster_owned || orme_votes_bought) && Ostrander's seated && !seat_audit_passed`: `" The lender won't follow the guild to thinner pennies, so thinner pennies can only win if Ostrander's seats or the lender's own seats stop voting on the Answer."`

**M2. Jory and street talk contradict Orme's promise after *Leave it* or *Take it to the board*.** Reported.
- Where: Path 13.2F.1, 13.2F.2. `codex.ts:426` (`j_coster_left`), `:368` (street talk `coster_ruined`) and `:424` (`j_orme_votes`).
- **After *Leave it*.** In the merchant start with `orme_votes_bought`, the detail line says "Orme's promise still holds: the lender's two seats vote for whatever answer the guild backs", and `answerSetup` agrees. Jory's `j_coster_left` then says "Coster's deal with the bank stands, so the lender's two seats will vote to sell". It can show in the same weeks as `j_orme_bought`, which says the opposite.
- **After *Take it to the board*.** The street talk `coster_ruined` says "The aldermen say they will make up their own minds", while the scene's own result says "Orme tells the aldermen how to vote".
- **After refusing Orme, then using Coster.** `j_orme_votes` (guild refused Orme) says the lender "will vote their own way". After a later `coster_owned`, it shows alongside `j_coster_owned` ("will vote the guild's way").
- **Fix:**
  - `j_coster_left` when `coster_left && !orme_votes_bought && week <= 72`.
  - Street talk `coster_ruined` when `coster_ruined && !orme_votes_bought`, or give that case its own line: "The lender's board has taken Alderman Coster's keys to the city scales. Orme tells the aldermen how to vote on the Crown's Answer."
  - `j_orme_votes` when `orme_votes_refused && !coster_owned && week <= 72`.

**M3. *Coster Sells the Lender's Votes* is a false choice on the vote after `orme_votes_bought`, and its closing line says otherwise.** Reported.
- Where: Variant 13.2F (and 13.2B/D, which are impossible: `orme_votes` is merchant-only). `act2-council.ts:175`.
- Both remaining choices leave the lender following the guild. Yet the scene ends "What the guild does with this decides how the lender's two seats vote on the Crown's Answer", and Orme says "Coster sold them twice". The player is told the stakes are the vote. In fact the choice is only between Treasury +4, the lender −4 and Coster gone, or nothing.
- **Fix (text):** when `orme_votes_bought`, replace the closing line with Orme: `"My promise holds either way," Orme says. "What the board does about Coster is up to you."`
- **Design proposal for main:** give *Leave it* a cost in this version, such as Orme −10, or "Coster keeps one of the two seats for the bank".

**M4. Aske says she lost her silver "on the road" when the guild never went for it.** Reported.
- Where: Variant 13.1C (`aske_plate_lost`). `act2-council.ts:104`.
- `aske_plate_lost` is set both when the Aske Silver job failed and when it lapsed. When it lapsed, the player read "You sent no one for the silver. The bank's assessors listed all of it, and Lady Aske signed the inventory herself." Fourteen months later Aske says "I lost my family's silver on the road last year". That contradicts what the player read, and it lets a guild that promised and never sent anyone off without a word.
- **Fix (text):** `"My family's silver is gone since last year, so the seats cost more than the families can find. …"`. This holds for both endings. Better: split the lapse case with its own line once a fact exists (proposal: add `aske_plate_lapsed` to `expireFlags`, and have Aske say "You never sent anyone for my silver, and the assessors listed it. …").

**M5. Three backer beats say "next summer" in the spring of the year of the vote.** Reported.
- Where: Paths 11.14x, 11.15x, 11.16x. `act2-scenes.ts:296` (`vets_muster`: "If the Crown stops paying the bank next summer"), `:337` (`orme_votes`: "Next summer the Council votes"), `:381` (`coop_fund`: "taxing the households next summer").
- All three windows are 40–56, with a last week of 60. Weeks 49–60 are the spring of year two, and the vote is at the end of week 72, the same summer. These beats only take weeks no main beat wants, so many fire after week 48.
- **Fix:** `${s.week <= 48 ? 'next summer' : 'this summer'}` in each line.

**M6. The guild's 300 silver for the seat money disappears without a word when the job lapses.** Reported.
- Where: Path 13.1C.1 / 13.1D.1, ending "never sent". `act2-council.ts:55` (detail) and `:518` (expiry text).
- The detail says "If the money is lost, the guild's 300 silver is lost with it." It says nothing about letting the job lapse. The expiry text says "The families' silver stayed on Drover's Road", which implies the purse still exists. The guild's 300 is never returned or mentioned.
- **Fix (text):**
  - Detail: "If the job fails or lapses, the guild's 300 silver is gone."
  - Expiry, when the guild paid: "The families' silver and the guild's 300 stayed on Drover's Road, and Lady Aske has spent it on her castle's debts. Ostrander's keeps its two Council seats."
- **Rule alternative for main:** refund the 300 on expiry (`failStory` / expire effect).

**M7. Dagny's strike ignores a guild that promised to free Ansel and then failed or never went.** Reported.
- Where: Variants 13.3G and 13.3H with `ansel_lost` and not `dagny_refused`. `act2-council.ts:231-245`.
- The Act I Dagny outcomes, read one by one:
  - `dagny_refused`: cold. Correct.
  - `ansel_freed`: "He says he owes you." Correct.
  - `dagny_friend`, `riot_held`, `riot_broken`: neutral. Acceptable.
  - **`ansel_lost` without `dagny_refused`** (the `ansel_chain` job failed, or lapsed: "You sent no one for Ansel … Dagny walked beside it as far as the city gate"): Dagny is warm and says nothing about her brother. A careful player will notice.
- **Fix (text, facts already exist):** add `s.flags.ansel_lost && !s.flags.dagny_refused && '"Ansel is still on the galleys. You said you would get him out."'` after the picket line. Optionally, use the "Fine" and "I expected that" results in this case too.

### Minor

**m1. Breaking the promise to Vorn: both dispatches leave out Vorn −30.** Reported.
- Where: `answer.ts:317` (declaring another answer) and `:418` (backing nothing).
- `breakVornPromise` applies Vorn −30, and `vorn_treaty` and Fenn's detail lines both list it. The dispatch the player reads only says "Ostrander's standing −25".
- **Fix:** `` `… Ostrander's standing ${VORN_PROMISE_COST}, Vorn −30.` `` in both.
- When the promise breaks through Fenn's advice (Path 13.4B.4–6), Vorn never reacts in the world. The result is only Fenn's thanks. Suggest a dispatch "Vorn hears what the guild advised Fenn", the same as the one for declaring.

**m2. The braid offers Dagny's and Aske's moves for selling.** Reported.
- Where: Path 13.5x.1 and 13.5x (*Ask Lady Aske*). `act2-council.ts:408, 420`.
- Brune and Vorn's words are hidden when the guild backs selling. Dagny ("no tax on the Lower Town", the porters want to stop paying the bank) and Aske ("I would vote to stop paying the bank"; DECISIONS: the Fourteen oppose anything that helps the bank) are still offered. The sample shows "Ask Dagny to fill the gallery … The Lower Town's two seats vote for selling."
- **Fix:** add `player !== 'sell'` to both conditions.

**m3. The braid's Dagny move reads `dagny_friend` even after `dagny_refused`.** Reported.
- Where: Path 13.5A.1. `act2-council.ts:408` and the gallery line at `:459`.
- `dagny_friend` (fed the riot) and `dagny_refused` (left Ansel) can both be true. Dagny then says "I'm not asking as a friend". If the guild stays out ("I expected that"), she still fills the gallery for the guild at the vote.
- **Fix:** `((dagny_friend && !dagny_refused) || strike_joined)` in the move, and `dagny_friend && !dagny_refused` in the gallery line.

**m4. The braid's "Jory has brought the guild's papers" line promises a move that isn't offered.** Reported.
- Where: `act2-council.ts:463`.
- The line shows whenever `vorn_slip && !vorn_silence && !treaty_exposed`. The move also needs Ostrander's seated and voting and the guild not backing selling. After `seats_bought` (Ostrander's holds no seats), after the audit, or when the guild backs selling, the player sees the papers and has no way to use them. That reads as Vorn's "decide later" being dropped.
- **Fix:** show the line only under the move's own condition. Otherwise use "Jory has brought what Vorn said about the next treaty, but Ostrander's has no seats to lose." `j_vorn_words` (`codex.ts`) could also stop after `seats_bought`.

**m5. Fenn's own-lean detail lines state the Treasury's vote as settled, but it is recomputed when the Answer is posted.** Reported.
- Where: Path 13.4B.2 (*Understood*, *That's the Crown's decision*). `act2-council.ts:304-306` and the last choice.
- `fennLean` reads Coin Trust and `strike_broken` again in week 67. The strike's window (58–66) overlaps Fenn's (62–66). With `coop_fund_paid`, Fenn says "I would put less silver in the penny". If the strike is then broken, the Treasury starts on the tax.
- **Fix (text):** "No cost. As things stand, the Treasury's three seats vote to …; Fenn makes up his mind when the Answer is posted." Or freeze the lean in a fact at this scene (a rule change, for main).

**m6. Fenn's strike reason is in the wrong tense after the strike.** Reported.
- Where: `act2-council.ts:275`.
- The reason "The porters would strike against a household tax" shows even when the strike already happened, which is usual (the strike's window opens 4 weeks before Fenn's).
- **Fix:** `s.eventWeeks.dagny_strike !== undefined ? 'The porters have already stopped work once against a household tax.' : 'The porters would strike against a household tax.'`

**m7. "Hear us out" can cost 4 Influence for nothing.** Reported.
- Where: Path 13.4B.1. `act2-council.ts:297-306`; `answer.ts:263`.
- `silver_delivered` (+1) + `fenn_ally` (+2) + `tapestry_lost` (−1) gives a trust of 2, so this version shows. `stepsNeeded` already gives 1 step with `fenn_ally`. "Hear us out" promises "two lobby steps instead of three" and changes nothing. "Understood" says three steps, which is wrong.
- **Fix:** when `fenn_ally`, hide "Hear us out" and have "Understood" say "Moving them at the Council takes one lobby step: the guild sits at the Treasury's table."

**m8. Fenn's "last autumn" can be wrong.** Reported.
- Where: `act2-council.ts:363`.
- `fenn_numbers` can fire up to week 48, which is winter.
- **Fix:** "You asked me last year which answer I leaned toward."

**m9. The seat-money street talk is wrong after a lapse in the saved-silver route.** Reported.
- Where: `codex.ts:365`.
- It says "Lady Aske's families have lost their last silver". After a lapse the Aske silver is still in the barn, per the expiry text.
- **Fix:** end the line at "Ostrander's keeps its two Council seats."

**m10. `j_coster_owned` omits the lobby step.** Reported.
- Where: `codex.ts:427`.
- It leaves out the lobby step needed before the lender votes to stop paying. The scene and the posting both say it.
- **Fix:** append "To stop paying the bank, the guild still has to lobby them once."

**m11. Staying out wins Aske's seats free, and Aske still speaks for the guild.** Reported.
- Where: Path 13.1B.3 → 13.5C.
- After `aske_plate_saved`, *The guild stays out* gets `seats_bought` with no risk, Fourteen −3. Aske says "the guild gets no credit for it". At the vote she still speaks for the guild's answer when asked.
- Carrying the silver risks losing the seats in exchange for Fourteen +12, Aske +15 and 80 silver. That is a fair trade on its own, but because Aske's braid move is free in both routes, staying out is the safe pick for a guild that wants the seats.
- **Fix proposal:** Aske's move requires `!fourteen_out`, or in that case costs Influence 3 ("Lady Aske owes the guild nothing").

### Notes

- **N1.** Variants 13.3A/13.3B pair `dagny_refused` with `ansel_freed` ("You left Ansel to the galleys" plus "Ansel will be on the picket"). They are impossible in play: `dagny_brother` sets `ansel_lost` with `dagny_refused`, and the rescue job is never added. No defect.
- **N2.** Vorn's "decide later" (`vorn_refused`) pays off as the brief asks. The braid move needs `vorn_slip`, which every `vorn_refused` route has, plus not `vorn_silence` and not `treaty_exposed`. Its count is right (selling 2 against the Treasury's 3). It is lost when the Fourteen bought Ostrander's seats or the audit passed (see m4). Read early (`treaty_exposed`), the treaty frees the lender's 2 seats to be lobbied. Read at the vote, it silences Ostrander's 2. The two are of similar value and cost, so both are real choices.
- **N3.** The promise to Vorn breaks through Fenn's advice, a declared answer, or backing nothing, each once (`vorn_promise_broken` guards it), at −25. Every route checked; it can't be charged twice. Keeping it (backing selling) pays nothing beyond what was paid when it was made. That is fine, but a line from Vorn after the vote would close the thread.
- **N4.** `dagny_strike` lists Dagny in `npcs`, so if she has died even the no-Dagny report doesn't fire, and the porters never strike. The scene could use a member-free report in that case.
- **N5.** The braid's gallery line "Factor Vorn sits behind Ostrander's two members" and the Vorn move don't check `alive('vorn')`. That only matters if Vorn can leave play.
- **N6.** Already fixed by the parallel plain-words pass (`917fe4d`): the *open the quays* line used to say "the lender's seats lean toward a household tax" even with `coster_left`, which contradicted itself in the same line. It now uses `lenderLeansTax`. The posting dispatch's lender and Lower Town reasons now give the lobby step and the lock.
- **N7.** Checked and correct:
  - The *Leave it* lock on the lender: paying the aldermen is never offered after `coster_left`.
  - `onPicket` matches "no work in Varrow is posted for two weeks".
  - The Answer's vote resolves without the braid being answered.
  - A guild that backs no answer sees only moves that stop seats voting.
  - Every advice count in the samples matches `answerTally`.
  - The no-question fallback of the braid can't show, because the scene is queued only while the Answer is posted (`scenes.ts:86`).

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 7 | 0 | 7 |
| Minor | 11 | 0 | 11 |
| Note | 7 | — | — |

Nothing fixed, per the brief (another reviewer is editing `src/` in parallel). Every fix above is text or a condition on facts that already exist. The exceptions, which are design proposals for main, are M3's cost for *Leave it*, M4's `aske_plate_lapsed`, M6's refund, m5's frozen lean and m11's cost for Aske.

## Second pass

Auditor: story-path-auditor, branch `claude/act2-3`. Read against `af37a78` (the plain-words second pass landed while this pass ran, on top of the fix commits `4c2f2ba` and `8763239`; line numbers below are for `af37a78`). Per the brief, no source file was edited.

### Tool output

- `npm run paths`: `story paths: 16 threads, 75 scenes, 2554 routes, 540 outcomes, 9616 combinations (9314 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left`
- `npm run story`: `violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none`
- `npx tsc --noEmit -p .`: clean. `npx vitest run tests/act2-2.test.ts tests/act2-3.test.ts`: 89 passed.
- `npx vite-node scripts/act2-council-samples.ts`: regenerated `docs/playtest/act2-3-samples.md` (553 lines, identical to the committed file).
- `docs/reports/story-paths.md` and `.json` as committed in `af37a78` were stale (the closure line, Orme's line, Fenn's detail lines and the expiry text all changed in that commit without a rerun). Rerunning `npm run paths` leaves both files modified in the working tree; commit them with the next change.

### What I read

- **§13 Act II: the Council:** 5 scenes, 26 variants, 92 paths (1342 routes, 92 outcomes), the `seat_silver` contract's three endings, and the combinations table (4320 groups, 98 seen).
- **§12 Act II: the Crown's numbers:** 3 scenes, 66 paths, 162 groups (58 seen); `vorn_treaty` and `fenn_numbers` in full.
- **§11 the backers' Act II beats:** `vets_muster`, `orme_votes`, `coop_fund`, `college_penny`.
- **Act I inputs:** `aske_plate`, the lender's scenes, `bread_riot`, `dagny_brother`, `ansel_chain`, `pask_chain`, `brune_salts`, `quarter_day`, `fenn_tapestry`, `ostrander_agent`, as in the first pass.
- **Code:** the full diff `917fe4d..af37a78` in `src/`, `closedAnswers` (`answer.ts:249`) and `closesText` (`act2-council.ts:122`), worked by hand through every order of `coster_left`, `strike_broken`, `coster_owned`/`orme_votes_bought`, `seats_bought` and `seat_audit_passed`; every rendered line in the samples file; the bible's §5g and §11.

### First-pass findings

| # | Status | Where now | Check |
|---|---|---|---|
| M1 | **Fixed** | `act2-council.ts:122-134`, `:163`, `:217`; `answer.ts:249` | `closedAnswers` computes, before and after the choice, which answers the guild can no longer win, and with which holder silenced. Worked by hand: `coster_left` alone closes the tax, reopened by either Ostrander's or the lender (Brune); `strike_broken` first and then `coster_left` closes the tax and thinner pennies; `coster_owned` or `orme_votes_bought` plus `strike_broken` closes thinner pennies, and the *open the quays* line now says so; with `seats_bought` or the audit passed, nothing is closed and nothing is said. Since `af37a78` the line names only the holders whose silence really reopens every closed answer. |
| M2 | **Fixed** | `codex.ts:368`, `:424`, `:426` | `coster_ruined` street talk and `j_coster_left` skip `orme_votes_bought`; `j_orme_votes` skips `coster_owned`. No remaining pair contradicts. |
| M3 | **Fixed (text)** | `act2-council.ts:185-187` | In Orme's version the closing line no longer says the choice decides the vote; Orme says his promise holds either way. The design proposal (a cost for *Leave it* in this version) is still open for main; the choice is now honest about being Treasury +4 / lender −4 / Coster gone against nothing. |
| M4 | **Fixed** | `act2-council.ts:104` | "My family's silver has been gone since last year" holds for both the failed and the lapsed job. `aske_plate_lapsed` not added (design, still open). |
| M5 | **Fixed** | `act2-scenes.ts:296`, `:337`, `:381` | `next`/`this` on `s.week <= 48`. Year one is weeks 1–48, so this is right. No other wrong "next summer" in these threads (`act2-scenes.ts:66, 83` are `fenn_numbers`, weeks 30–36). |
| M6 | **Fixed (text)** | `act2-council.ts:55`, `:533` | The detail says "If the job fails or lapses, the guild's 300 silver is gone"; the expiry says "Any silver the guild put in is lost." Refund not added (design, still open). |
| M7 | **Fixed** | `act2-council.ts:249` | `ansel_lost && !dagny_refused` now gets "Ansel is still on the galleys. You said you would get him out." (Variant 13.3D). `ansel_lost` is only set by `dagny_brother` with `dagny_refused`, or by the `ansel_chain` job failing or lapsing, so the line is shown exactly when the guild promised. |
| m1 | **Fixed** | `answer.ts:337`, `:438`; `act2-council.ts` advice result text | Both dispatches say "Ostrander's −25, Vorn −30"; advice that breaks the promise ends "Factor Vorn hears what the guild advised within the week." |
| m2 | **Fixed** | `act2-council.ts:422`, `:435` | Dagny and Aske moves need `player !== 'sell'`. The sample "guild backs selling" shows only *Let the vote stand*. |
| m3 | **Fixed** | `act2-council.ts:422`, `:474` | Move and gallery line both need `dagny_friend && !dagny_refused` (or `strike_joined` for the move). |
| m4 | **Fixed** | `act2-council.ts:407`, `:441`, `:478` | `vornWordsUsable` gates both the move and the papers line. `j_vorn_words` still shows after `seats_bought`; it promises nothing, so this is acceptable. |
| m5 | **Fixed** | `act2-council.ts:313-316`, `:348-351` | Both lines say "As things stand … would vote to …" and "Fenn decides when the Crown's Answer is posted in week 67." See new finding S2. |
| m6 | **Fixed** | `act2-council.ts:283` | Tense reads `eventWeeks.dagny_strike`, which `scenes.ts:60` sets when the scene fires (the no-Dagny report too). |
| m7 | **Fixed** | `act2-council.ts:305`, `:314` | With `fenn_ally`, *Hear us out* is hidden and *Understood* says one lobby step "because the guild has a seat at the Treasury's table" (matches `fenn_ally` in `facts.ts:27` and `events.ts:468`). |
| m8 | **Fixed** | `act2-council.ts:373` | "last year". `fenn_numbers` fires in weeks 30–36. |
| m9 | **Fixed** | `codex.ts:365` | Line ends at "keeps its two Council seats." |
| m10 | **Fixed** | `codex.ts:427` | Lobby step added. |
| m11 | **Fixed (rule)** | `act2-council.ts:435` | Aske's move needs `!fourteen_out`, so staying out now loses it. The choice's detail line doesn't say so: see new finding S3. |

All 7 major and 11 minor first-pass findings are fixed. The design proposals still open for main: a cost for *Leave it* in Orme's version (M3), `aske_plate_lapsed` (M4), a refund on expiry (M6), and freezing Fenn's lean (m5).

### New findings

No critical or major findings.

**S1 (Minor). The story bible wasn't updated for the fixes.** Reported.
- Where: `docs/STORY.md:493`, `:497`, `:498-499`, `:502`, `:504`, `:507`, `:509`, `:510`. `git diff 917fe4d HEAD -- docs/STORY.md` is empty. CLAUDE.md requires the bible to change in the same pull request.
- What is out of date:
  - `:497` (40): "the detail line says what that closes: while Ostrander's two seats vote, a household tax can't win." Now computed by `closedAnswers`; it can name the tax or thinner pennies, and names the holders whose silence reopens them. In Orme's version Orme says his promise holds either way, and the "decides how the lender's two seats vote" line is dropped.
  - `:498-499` (41): "With `coster_left` as well, the detail line says a tax or thinner pennies can then only win if the bank's seats stop voting." Now computed for every state (also `coster_owned`/`orme_votes_bought` plus `strike_broken`). The reads list is missing `ansel_lost` without `dagny_refused` ("Ansel is still on the galleys. You said you would get him out.").
  - `:502` (42): "last autumn" is now "last year"; the strike reason has a past-tense form after the strike.
  - `:504` (42, version B): with `fenn_ally`, *Hear us out* is hidden and *Understood* says one step.
  - `:507` (Dagny's move): `dagny_friend` and not `dagny_refused`, or `strike_joined`; not when the guild backs selling. The gallery line follows the same rule.
  - `:509` (Aske's move): also needs not `fourteen_out` and the guild not backing selling.
  - `:510` (Vorn's move): also needs Ostrander's seated and voting; the papers line shows only when the move is offered.
  - `:493` (seat money expiry): the text the player reads.
  - §11.14–11.16: the backers' beats say "this summer" from week 49.
- Fix: update those bullet points to match the code as above.

**S2 (Minor). Fenn's untrusted line says the vote is settled; the detail beneath it says it isn't.** Reported.
- Where: Variants 13.4C/D/G/H and 13.4A/B with low trust, `act2-council.ts:377` against `:314`.
- Fenn says "That is how the Treasury will vote." The *Understood* detail now says "As things stand, the Treasury's three seats would vote to …. Fenn decides when the Crown's Answer is posted in week 67." The detail is right (`fennLean` is read again in week 67), so Fenn's line is the one that overstates.
- Fix: `'"Unless things change before the Answer is posted, that is how the Treasury will vote. If the guild wants it to vote another way, the Council is the place to argue."'`

**S3 (Minor). Staying out of the seat money now costs Aske's voice at the vote, and the choice doesn't say so.** Reported.
- Where: Path 13.1B.3, `act2-council.ts:69`.
- After the m11 fix, *The guild stays out* (with `aske_plate_saved`) still wins the Fourteen's seats free but loses *Ask Lady Aske to speak for the families* at the vote. The detail line names only Fourteen −3 and "the guild gets no credit for it". A player choosing between carrying the silver (risk, Fourteen +12, Aske +15, 80 silver) and staying out can't see the one thing that now separates them at the Council.
- Fix: `` `Fourteen −3. Lady Aske sends her own people with her silver: the bank's two Council seats pass to the Fourteen, and the guild gets no credit for it. Lady Aske won't speak for the guild at the Council. ${SEATS_DO}` ``

**S4 (Minor). Orme's merged line has a tacked-on ", and" clause.** Reported.
- Where: Variant 13.2F, `act2-council.ts:185`.
- "My promise holds either way, and what the board does about Coster is up to you." STORY.md §7 bans tacked-on ", and …" clauses.
- Fix: `'"Those are the votes I promised you. Coster sold them twice. My promise holds either way. What the board does about Coster is up to you."'`

**S5 (Note). `closedAnswers` treats the Treasury as movable even after Fenn took the guild's advice.** Reported.
- Where: `answer.ts:256` (`h !== 'exchequer'`).
- The strike's window (58–64) overlaps Fenn's (62–66). If Fenn has already taken the guild's advice, the Treasury is fixed and can't be lobbied (`canLobbyAnswer`: "Fenn is voting the way the guild advised him"), but `closedAnswers` still moves it. The strike's closure line can then understate what *open the quays* closes. The player chose the advice and knows the Treasury is fixed, so this is minor in effect.
- Fix: in `closedAnswers`, count the Treasury as locked when the guild advised Fenn: `const locked = setup.locks[h]?.includes(a) || (setup.fixed.includes(h) && !setup.follows.includes(h));` (the Treasury is in `fixed` only when advised).

**S6 (Note). The design proposals from the first pass are still open** (M3's cost for *Leave it* in Orme's version, M4's `aske_plate_lapsed`, M6's refund, m5's frozen lean). None is a defect now that the text is honest. N3 (a line from Vorn after the vote when the promise is kept) and N4 (a member-free strike report when Dagny is dead) also stand.

**S7 (Note). The backers' combinations table shows 0 of 4752 groups seen.** The explorer plays 30 weeks and the backers' Act II beats open in week 40, and the table crosses facts from different starts. This was true before the fixes; no defect.

### Counts (second pass)

| | Count |
|---|---|
| First-pass findings fixed | 18 of 18 (7 major, 11 minor) |
| First-pass findings not fixed | 0 |
| New critical | 0 |
| New major | 0 |
| New minor | 4 (S1–S4), all reported |
| New notes | 3 (S5–S7) |

Nothing fixed in this pass, per the brief. Critical or major findings still open: none.
