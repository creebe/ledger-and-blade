# Path audit: all of Act II (branch `claude/act2-5`; first pass at 86f8da6, second pass at 6cf3cdc)

**Counts, first pass:** critical 0 · major 6 · minor 11 · note 7.
**Counts, second pass:** of the first pass's 24, 17 fixed (all 6 major, all 11 minor), N1 and N6 resolved, 5 notes still open (N2–N5, N7). New: critical 0 · major 0 · minor 7 · note 3. **Open now:** critical 0 · major 0 · minor 7 · note 8.
Report only, both passes: no source file was edited (another session applies fixes).

## Tool summary lines

- `npm run paths`: `story paths: 21 threads, 87 scenes, 3061 routes, 1059 outcomes, 14415 combinations (14042 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left`
- `npm run story`: `violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none`

Both were run twice: once at c63def2 and again after 86f8da6 (plain-words fixes, the chain-house pay cut to 15, Isbet's truce set to 16 weeks, no Hobbs lobbying under Wren) landed during the audit. The summary lines were the same both times. The findings below are against 86f8da6 plus the working tree's DECISIONS.md.

## What I read

| Thread | Scenes | Variants | Outcome paths | Combinations (unseen) |
|---|---|---|---|---|
| `act2` (31–33) | 3 | 21 | 66 | 162 (93) |
| `backers`, Act II beats 34–37 only | 4 | — | 47 | (part of 9504) |
| `council` (38–44) | 5 | 26 | 92 | 4320 (4206) |
| `answer_sell` (45–46) | 2 | 17 | 44 | 12 (0) |
| `answer_tax` (47–48) | 2 | 6 | 22 | 12 (3: the calm 48, accepted in act2-4) |
| `answer_debase` (49–50) | 2 | 23 | 66 | 12 (0) |
| `answer_default` (51–52) | 2 | 12 | 34 | 9 (1: `bank_undecided` + `seats_fourteen`, rare rather than impossible) |
| `act2_close` (53–56) | 4 | 334 | 353 | 1 (see N1) |

I also read the Act I threads that Act II reads (`silver`, `vorn`, `coster`, `hobbs`, `dagny`, `pask`, `brune`, `mayne`, `plaice`, `aske`), checking the facts Act II takes from them at the source. Other sources: `rivals/hobbs.ts`, `afterLeaderDies` in `rivals/war.ts`, `politics/answer.ts` (setup, lobbying, `resolveAnswer`), `politics/aftermath.ts`, the scheduler in `story/scenes.ts`, every Codex, street-talk and Jory reader of the act2-5 facts, the trip lines and field events that name the Hobbs, `docs/playtest/act2-5-samples.md` and `act2-summary.md`. I did not re-raise findings that act2-2, -3 or -4 recorded as fixed or accepted. I checked a sample of those fixes and none has regressed.

**(d) Can any Act II scene fire after 56 or contradict it?** No. Every part C scene and 53–55 stops at week 94 or earlier. 56 waits for week 95, and it is forced in week 96 because the scheduler fires a beat on its last week. The events that can come after 56 all agree with it: the week-96 chain-house dispatch, the seats-empty dispatch (week 91), the penny publication in week 110, a `hold_aske` squad coming home, and Isbet's truce ending. The one exception is M5 below, where 56 misreports where the Holding Aske job is.

---

## Major

### M1. Wren signs a free pact with the guild that killed her sister
- **Thread / scene:** `act2_close`, 53 *Marta Steps Down*, the version where Wren comes alone (Isbet dead). Paths 18.1B/C/D.3 and .1 under the Isbet-dead branch. `act2-close.ts:69-82`, `:126-132`.
- **Facts:** Isbet `dead` (only a guild war can kill her). Usually `heir_wren` from 33's letter ("Until then I run Hobb & Daughters myself, and I run it against you").
- **What's wrong:** Wren opens with "Your people killed my sister. I'm here because the firm still has to deal with your guild." Her two choices are the same ones she gets in the warm version, where she is Marta's chosen heir. *Offer Wren a pact* is "No cost" and she answers "Agreed. I'll write it down and sign it." *Wish her well* gives Wren +10 and "Thank you." Both contradict the line she just said and Marta's letter. They also contradict the war rule: when Wren takes over after a killing in war, the dispatch says "She blames your guild, and her crews go after your contracts" (`war.ts:397`).
- **Why it matters:** a player who killed Isbet gets the best Hobbs outcome of Act II (`wren_pact`, which Act III's chain reads) for nothing. The scene says she has not forgiven them, and then the choice gives it all away.
- **Fix (a decision for main, since it changes what a choice does):** in the Isbet-dead version, the pact costs 3 Influence (`requires: { influence: 3 }`). Detail: "−3 Influence. Wren signs a promise that Hobb & Daughters will stand with the guild against whoever the bank hires to collect next year." Result: `"I'll sign it for the firm's sake," Wren says. "Not for yours."` Replace *Wish her well* with *Tell her the guild is sorry about Isbet.* (Wren +5). Result: `"That doesn't change anything," Wren says.` As a text-only fallback, keep the effects and change only the two results to those lines.

### M2. Isbet doesn't remember that the guild told her mother about her offer
- **Thread / scene:** `act2_close`, 53, Isbet's version. Paths 18.1B/C/D.1–.2. `act2-close.ts:45-67`, `:106-116`.
- **Facts:** `isbet_betrayed` (Act I: the guild told Marta about Isbet's private split, Isbet −30), and Isbet becomes the heir (`heir_isbet`, `heir_none` or no question).
- **What's wrong:** `heir_none` gives Isbet a cold line ("I don't owe you anything") and a truce at 3 Influence. `isbet_betrayed` changes nothing: she offers the truce at the usual 2 and answers "Thank you." Act I treats this betrayal as her lasting grievance. She avoids the Copper Kettle, rides past the hall door without looking at it, and the trip line `hobbs_war_isbet` reads it. Yet the guild that declined to answer her mother is treated more coldly than the guild that sold her out.
- **Fix (a branch on facts that already exist):** use `ISBET_TRUCE_COST_COLD` when `heir_none || isbet_betrayed`, and add the line `s.flags.isbet_betrayed && !s.flags.heir_none && '"You told my mother about my offer on the river. I remember it. If you want a truce, it costs more."'` (the two facts can't both carry a line, so show one). The truce detail and the bible's §5i entry for 53 need updating to match.

### M3. *Two Years* says Fenn voted "his own way" after the guild or the Hobbs lobbied the Treasury
- **Thread / scene:** `act2_close`, 56 *Two Years*, every variant. `act2-close.ts:346`.
- **Facts:** `advice_none`, which is set both by *That's the Crown's decision* (version A of 42) and by *Understood* (version B). Then the Treasury is lobbied after the Answer is posted.
- **What's wrong:** `advice_none` doesn't fix the Treasury's seats (`answer.ts:82`, only an `advice_*` answer does). The guild can lobby the Treasury three steps, or two after `fenn_heard`. STORY §7.1 names this as the cheapest route to a tax or to thinner pennies. The Hobbs can also undo steps (`answerRivalLobbying`). So in many games the Treasury voted where the guild pushed it, and the summary still says "Fenn voted the Treasury's seats his own way."
- **Fix (text):** `s.flags.advice_none && "The guild gave Fenn no advice on the Treasury's vote."` This is true in both versions whatever lobbying followed. (A rule-side alternative is to store the Treasury's final position in `answerResult` and say how it voted.)

### M4. Hobb & Daughters guard the bank's chain house after Wren has stopped the firm working for the bank
- **Thread / scene:** `answer_sell` 45 → `act2_close` 53 → 56. `act2-answer.ts:27-32` (the option and Vorn's result), `act2-close.ts:367` (56), the `chain_hobbs` street talk at `codex.ts:385`.
- **Facts:** `answer_sell`, `chain_hobbs`, then `hobbs_wren` (53 with `heir_wren`, or Isbet dead). The other order also happens: `hobbs_wren` before 45. 53 can fire in week 76, and 45 runs to week 84.
- **What's wrong:**
  - With 45 first, 53 has Wren say "The firm has stopped collecting for the bank". 56 then says in one paragraph "Hobb & Daughters guarded the chain house for the bank this winter", and two paragraphs later "Wren Hobb runs Hobb & Daughters. The firm has stopped working for the bank." Street talk says "Hobb & Daughters guard the chain house for Ostrander's now" through week 96.
  - With 53 first, 45 still offers *Send her to Hobb & Daughters*, and Vorn answers "Hobb & Daughters work for the bank already."
- **Fix (text and conditions, all on existing facts):**
  - 45: the option needs `s.rivals.hobbs.active && !s.flags.hobbs_wren`.
  - 53, both Wren versions: add `s.flags.chain_hobbs && '"I\'ve told Factor Vorn to find other guards for the chain house."'`.
  - 56: `s.flags.chain_hobbs && (s.flags.hobbs_wren ? 'Hobb & Daughters guarded the chain house for the bank until Wren Hobb took over the firm.' : 'Hobb & Daughters guarded the chain house for the bank this winter.')`.
  - Street talk `chain_hobbs`: add `&& !s.flags.hobbs_wren`.

### M5. "Your people are still at Aske" when nobody has gone
- **Thread / scene:** `act2_close`, 56 (paragraph 3). `act2-close.ts:319`, `:372`.
- **Facts:** `answer_sell`, 46 *We'll help you hold it* in weeks 90–94, and the *Holding Aske* job still on the board in week 95–96. 46 can fire as late as week 94. The explorer saw `hold_aske` on the board while other scenes fired.
- **What's wrong:** `askeStillOpen` is true for a job on the board as well as one on the road. Both get "Your people are still at Aske, holding the gate against the bank's assessors." A job on the board has no squad.
- **Fix (text):** split the check.
  - On the road: keep the line.
  - On the board: `"Lady Aske is waiting for the guild's people at her gate. Holding Aske is still on the notice board."`

### M6. A field event says Isbet leads the Hobbs' crews after she has left the firm
- **Thread / scene:** `hobbs` (Act I), which Act II now changes: the `field_rivals` door scene, `field.ts:176-182`.
- **Facts:** `hobbs_wren` with Isbet alive. She "collects for Ostrander's on Quay Street" (53, 56, the Codex).
- **What's wrong:** the event's condition reads only `isbet` alive. It says "Isbet Hobb is leading them", and can add Isbet's messages about the river split. In weeks 76–96 and after, this contradicts 53 and 56.
- **Fix (condition, then optional text):** add `&& !s.flags.hobbs_wren` to `member`. Better, name whoever runs the firm. When `hobbs_wren`, use "Wren Hobb is leading them" and drop the Isbet messages. Apply the same check to the trip line `hobbs_war_isbet` (`lines-story.ts:378`), which blames Isbet's grudge for the feud.

---

## Minor

### m1. *Two Years* retells two braid moves differently from what the player saw
- 56, `act2-close.ts:340`, `:342`; the braid's results at `act2-council.ts:434`, `:447`.
- **Brune (`brune_spoke`).** The player read "Sister Brune tells the chamber that the lender charged the almshouse interest on last winter's firewood." 56 says she "spoke against selling the Crown's property to the bank". Fix: `"On the day, Sister Brune told the Council that the lender charged the almshouse interest on last winter's firewood. The lender's aldermen left before the vote."`
- **Vorn's words (`vorn_words_read`).** The player read "The Council votes to keep Ostrander's members out of the vote on the Crown's debt." 56 says "Ostrander's members abstained." Fix: `"…The Council kept Ostrander's members out of the vote."`

### m2. "Kept the bank's plan … to itself" after the guild told Fenn
- 56, `act2-close.ts:355`, `:357`. Facts: `vorn_silence` or `vorn_refused`, with `fenn_stakes`. Vorn's own scene says "You told Fenn already."
- Fix: "kept … **from the Council**" in both lines: `"The guild kept the bank's plan for the next treaty from the Council, as it promised Vorn."` and `"The guild turned Vorn down and kept what she said about the next treaty from the Council."`

### m3. *Two Years* and the Codex lose track of a firm that closed, or a Ninth that broke up
- 56, `act2-close.ts:400-409`; Codex `marta` and `wren` sources, `codex.ts:145`, `:153-155`.
- **The firm closed** (Wren killed after taking over, or Marta and Isbet killed before Wren was named). Every Hobbs line in 56 is gated on `hobbs.active`, so 56 says nothing about the firm, or only "Isbet Hobb collects for Ostrander's". The Codex still says "She runs Hobb & Daughters now" of a dead Wren. Fix: add to 56 `s.eventWeeks.hobbs_arrive !== undefined && !s.rivals.hobbs.active && 'Hobb & Daughters has closed. Its debts were sold to the bank.'`. In the Codex, when Wren is dead, the Wren source should read `'She ran Hobb & Daughters until she was killed in the war with your guild.'` and the Marta source `'… She has retired to the coast. Hobb & Daughters has closed.'`
- **The Ninth broke up.** `ninth_bank` raises the Ninth's aggression, so a war, and Mayne's death, can follow 54 before week 96. `ninth_bank` and `ninth_ours` have no check on the company. Fix: add `&& s.rivals.ninth.active` to both, and `!s.rivals.ninth.active && s.flags.ninth_active && 'The Ninth broke up after Captain Mayne was killed.'` when Mayne is dead.

### m4. Two parts of the old arrangement go unmentioned in 53
- `act2-close.ts:106-132`; `economy/board.ts:131`.
- **Under Wren, Isbet's river split (`isbet_pact`) still works:** the Hobbs contest river work at ×0.35. Nobody says so, though the split was Isbet's own deal and Isbet has left. Fix: in the Wren-with-Isbet-alive version, `s.flags.isbet_pact && '"Isbet\'s split of the river work with you stays as it is. I\'ll keep to it."'`
- **Under Isbet, the quarter share (`hobbs_share`) has no line**, though Wren's version has one and Isbet is the one who audited it. Fix: `s.flags.hobbs_share && '"You still pay the firm a quarter of what you earn," Isbet says. "I\'ll keep checking the books."'`

### m5. Marta's death after the guild advised Wren silently hands the firm to Isbet
- `war.ts:415-425`. Facts: `heir_wren`, then Marta killed before 53. Isbet runs the firm (`hobbs_isbet`), and 53 never comes.
- The guild's answer to 33 is dropped without a word, which is the payoff the bible promises for that question. Fix (text): when `heir_wren`, add to the dispatch `'Marta had named Wren to run the firm, but Isbet is the eldest and took it over the day of the funeral. Wren stays at the firm and works for her sister.'` Or, as a rule for main: Wren takes over (`wrenTakesOver`) when `heir_wren`.

### m6. Two options are never the better pick
- **53, *Wish her well* (Wren +10) against the free pact** (`act2-close.ts:70-81`). Nothing reads Wren's attitude, so the pact (free, and Act III reads it) is always right. Fix: give *Wish her well* something the guild keeps now, such as Intel +2 with `'"The bank\'s company is from Port Anselm," Wren says. "Their captain was at the firm last week."'`, or make the pact cost Influence (see M1).
- **54, *Tell him to take the bank's money*** (`:195-205`). Its result is the same as failing *Ask him to sit it out* (`ninth_bank`, aggression +0.2), plus only Mayne +5, which nothing after 54 reads. Fix: give it a reason to be chosen, such as `"No hard feelings, then," Mayne says. "I'll tell you where they mean to march."` with Intel +3.

### m7. Detail lines promise what the guild can do in Act III (against DECISIONS, "say what the guild keeps")
- `act2-close.ts:72` (Wren's pact), `:184` (sit it out), `:265` and `:272` (Pask's count). Fixes:
  - Pact: `"No cost. Wren signs a promise that Hobb & Daughters will stand with the guild against whoever the bank hires to collect next year."`
  - Sit it out: `"Success: no cost, and the guild has Mayne's word that the Ninth won't march with the bank's company."`
  - Pask, the guild's stores: `"−30 silver, Intel +4. Jory keeps the count: which ships, how many men, and when they sail."`
  - Pask, for Fenn: `"−30 silver. Treasury +4, Fenn +5. The Treasury gets the count and knows when the ships sail."`

### m8. *Two Years* drops the backers' Act II beats and the owed convoy
- 56 reads no fact from 34–37: `vets_ready`/`vets_home`, `orme_votes_bought`/`orme_votes_refused`, `coop_fund_paid`/`coop_fund_refused`, `penny_proof`/`penny_sold_fenn`. It also reads nothing from `first_call_refused` or `fenn_heard`.
- The backer is the person who paid for the guild license. Their thread ends without a line. `orme_votes_bought` leaves a debt for year three, the wool convoy to Harrowmere, that nothing reminds the player of after week 72.
- Proposed lines (main to approve the wording):
  - `vets_ready`: `"Twenty old soldiers from Cassel Ford drill on Thursdays, ready to turn out for the guild."`
  - `vets_home`: `"The old soldiers stayed home, as the guild asked."`
  - `orme_votes_bought` without `orme_refused`/`orme_job_refused`: `"Orme expects the guild's squad for his wool convoy to Harrowmere in the spring."`
  - `coop_fund_paid`: `"The co-op's strike fund still holds the guild's 60 silver."`
  - `penny_proof`: `"Mirela's figures on the light pennies are in the guild's strongbox."`

### m9. "The bank kept its seats" next to a line saying it lost them
- 56, `act2-close.ts:391` with `:356-358`. Facts: `seat_silver_lost` with `answer_default` and any of `seats_fourteen`, `seats_lowertown` or the seats declared empty.
- Fix: `"The Fourteen's seat money never reached Quay Street, so the bank kept its seats for the vote."` Also hide the `seat_audit_passed` line when Ostrander's holds no seats (`(s.council.seats.ostranders ?? 0) > 0`), since it describes seats that no longer exist.

### m10. Small wording slips in 56
- **`count_failed`** (`:352`) says the count "failed", but the fact is also set when the job lapsed with nobody sent. Fix: `"…because the guild never brought in its count of the Crown's stores."`
- **`chain_guard`** (`:366`) says "this winter", but the watch began in the summer (45 runs in weeks 74–80). Fix: `"Your people guarded the chain house for the bank from the summer. The bank's own guards take over in the spring."`

### m11. The docs have drifted from the code
- **Isbet's truce.** STORY.md's cast row for Isbet (line 124) and §5i's entry for 53 (line 570) still say the truce runs "until week 112". The code (86f8da6) runs it 16 weeks from the scene.
- **"The count".** §5i says *Two Years* reports "the count". It doesn't give the seat numbers. Either add a sentence (`"Seats for each answer: …"` from `answerResult.counts`) or drop "the count" from §5i.
- **The samples.** `docs/playtest/act2-5-samples.md` still shows "until week 112" and the old wording ("The lender's aldermen didn't vote"). Some of its Two Years cases can't happen: Dagny's gallery for a guild backing the sale (the move needs `player !== 'sell'`), and *Holding Aske* on the road with `seats_bought` (46 needs `!seats_bought`). The owner reads that file to judge the act, so regenerate it, and build each case from a reachable fixture.

---

## Notes

- **N1. The paths tool doesn't model the `hobbsHeir` effect.** It shows Congratulate, Wish her well and Continue in 53 as "sets no fact". It splits 56's variants as if `hobbs_isbet` were always true (all ~100 variants read "`hobbs_isbet`, not `hobbs_wren`"). Thread 18's table collapses to one combination. I checked 53–56 by hand against the source instead. Teaching `scripts/story-paths.ts` that `hobbsHeir: 'isbet' | 'wren'` sets `hobbs_isbet` / `hobbs_wren` would make thread 18 auditable.
- **N2. The 16-week truce can end before year three.** If 53 comes in week 76, the truce ends in week 92. It covers only the last quiet weeks of year two, and 56 doesn't mention it. ARC meant "16 weeks from week 97", a quiet Hobbs in the war year. The balance reason in DECISIONS is sound. Main may still want the truce to run from week 97 (a start week, which would be a save change) or to week `max(s.week, 96) + 16`.
- **N3. Vorn and Pask on when the river closes.** In 51 (weeks 74–78) Vorn says the bank "starts by closing the river at the chain". In 55 (weeks 86–94) Pask says it will close "as soon as the spring comes". This is consistent if read generously. Adding "in the spring" to Vorn's line would remove the doubt.
- **N4. The Harrowmere line after a failed hold.** When *Holding Aske* fails, only 56 tells the player that Lady Aske went to her cousins in Harrowmere. The failure report doesn't say it. This is new information, not a contradiction. A line in the failure text would help.
- **N5. Mayne's "You brought our colors home" line is keyed to his attitude (20 or more).** The colors scene sets no fact. A guild that annoyed Mayne in Act I (−5 or −10) and then returned the colors (+20) doesn't get the line or the easier check. The line never lies; it is only sometimes missing.
- **N6. Act II as a whole.** Act II holds together and is worth the player's time. The Act I facts feed the Council's levers. Almost every part A and B choice pays off inside the act, at the vote or in part C. The Hobbs' succession is consistent across 33 → 53 and every war-death order I traced (Marta first, Isbet first, both, before and after 53), apart from M1, M2, m3 and m5. 56 is long (up to about 30 sentences in six paragraphs), and it puts part C's aftermath before part B's Fourteen, strike and Coster lines. Ordering its paragraphs by when things happened would read better: the vote, then part A and B, then part C, then the close.
- **N7. Unseen combinations.** For `answer_tax`, the three calm-48 combinations are the rare fallback act2-4 accepted. For `answer_default`, `bank_undecided` with `seats_fourteen` is rare, not impossible. For `act2` and `council`, the unseen combinations come from multiplying Act I inputs; the act2-3 audit covered them. No content is dead.

---

## Second pass (at 6cf3cdc)

### Tool summary lines

- `npm run paths`: `story paths: 21 threads, 87 scenes, 5580 routes, 2679 outcomes, 23922 combinations (23546 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left`
- `npm run story`: `violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none`
- `npx tsc --noEmit -p .`: clean.

The branch moved four times during this pass (368eddb → c1d0c6a → 37c1e42 → d883dd5 → 6cf3cdc). The lines above are from a run at 6cf3cdc. Every status below was checked against the source at 6cf3cdc.

### What I read

| Thread | Scenes | Variants | Outcome paths | Combinations (unseen) |
|---|---|---|---|---|
| `act2` (31–33) | 3 | 21 | 66 | 162 (41 rows unseen; unchanged) |
| `backers`, beats 34–37 | 4 | — | — | part of 19008 (see N10) |
| `council` (38–44) | 5 | 26 | 92 | 4320 (56 rows unseen; unchanged) |
| `answer_sell` (45–46) | 2 | 17 | 44 | 12 (0) |
| `answer_tax` (47–48) | 2 | 6 | 22 | 12 (3, the calm 48, as before) |
| `answer_default` (51–52) | 2 | 12 | 34 | 9 (1, as before) |
| `answer_debase` (49–50) | 2 | 23 | 66 | 12 (0) |
| `act2_close` (53–56) | 4 | 1937 | 1970 | 4 (0) |

For the parts of the first pass that changed, I read the diffs of 368eddb, c1d0c6a, 37c1e42 and 6cf3cdc line by line: `act2-close.ts`, `act2-answer.ts`, `field.ts`, `lines-story.ts`, `codex.ts`, `cast.ts` (`hobbs_audit`), `dates.ts` (Marta's Wager), `rivals/hobbs.ts`, `rivals/war.ts`, `rivals/rival.ts` and `story/scenes.ts` (scene truces). For thread 18, I read every variant of 53, 54 and 55, and a sample of 56's 1900-odd variants. For each new line in 56 I checked the facts it reads against where they are set: 32's three refusals, 34's soldiers, 35's votes, 36's fund, 37's figures, the strike (40) and 50.

### Status of the first-pass findings

| # | Status | What changed / what is left |
|---|---|---|
| M1 | **Fixed** | Wren alone (Isbet dead): the pact costs 3 Influence (`WREN_PACT_COST_COLD`), and her reply is "I'll sign it for the firm's sake, not for yours." *Wish her well* is now *Tell her the guild is sorry about Isbet* (Wren +5). In c1d0c6a her reply was softened to "Thank you for saying it … The firm and your guild still have to work together." That is in character and doesn't undo the cost. |
| M2 | **Fixed** | `cold = heir_none \|\| isbet_betrayed` gives the 3-Influence truce and the line "You told my mother about my offer on the river. If you want a truce now, it costs more." One leftover: n1. |
| M3 | **Fixed** | "The guild gave Fenn no advice on the Treasury's vote." |
| M4 | **Fixed** | 45 hides *Send her to Hobb & Daughters* under `hobbs_wren`. Both Wren versions of 53 and the open-war version say Wren told Vorn to find other guards. 56 says "until Wren Hobb took over the firm". The `chain_hobbs` street talk needs `!hobbs_wren`. |
| M5 | **Fixed** | `askeOnRoad` and `askeOnBoard` are separate checks, and the board case says "Lady Aske is waiting …". |
| M6 | **Fixed** | `field_rivals` checks whoever leads the crew. Under Wren it names Wren in the text, the raid detail, the attitude change and the failure log, and it drops Isbet's messages and the ride-past line (`snub`). `hobbs_war_isbet` has `not: ['hobbs_wren']`. |
| m1 | **Fixed** | Brune's line and Vorn's words now match what the braid said. |
| m2 | **Fixed** | "from the Council". |
| m3 | **Fixed** | 56: "Hobb & Daughters have closed. Their debts were sold to the bank." The Ninth lines check `ninth.active`, with "The Ninth broke up after Captain Mayne was killed." The Codex covers a dead Wren and a closed firm (Marta's source). There is a small wording mismatch (n7). |
| m4 | **Fixed** | Both lines were added. Wren alone with `isbet_pact` is still silent (n5). |
| m5 | **Fixed (text)** | 37c1e42: when `heir_wren`, the dispatch "Isbet Hobb runs the firm now" adds "Marta had named Wren to run the firm, but Isbet is the eldest and took it over the day of the funeral. Wren stays at the firm and works for her sister." The player's answer is now acknowledged. The rule alternative (Wren takes over) was not applied. I don't consider that a problem any more: the guild's answer gets its line, and the outcome follows from the death. **Closed.** |
| m6 | **Fixed** | *Wish her well* gives Intel +2 with the clerks' question. *Tell him to take the bank's money* gives Intel +3 with the Port Anselm landing. |
| m7 | **Fixed** | Every detail line says what the guild keeps or what changes now. 368eddb and 6cf3cdc also added "Hobb & Daughters stop lobbying the Council for the bank and become less aggressive" to every Wren choice. |
| m8 | **Fixed** | 56 reads the backers' Act II facts, `first_call_refused`, the Fourteen and Coster. Three of the new lines have slips (n2, n3, n4). |
| m9 | **Fixed** | "… so the bank kept its seats for the vote". The audit line needs Ostrander's to still hold seats. |
| m10 | **Fixed** | "never brought in"; the chain-house lines say "from the summer". |
| m11 | **Fixed** | STORY.md's cast row and §5i give the 16-week truce, and §5i no longer promises "the count". The samples were regenerated, so "until week 112" and the unreachable Two Years cases are gone. |
| N1 | **Resolved** | Thread 18 now enumerates `hobbs_isbet` / `hobbs_wren`: 1937 variants, and 4 end combinations, all seen (26, 125, 10, 25 games). Path 18.1E.1 (the open-war *Continue*) shows as "sets `hobbs_isbet`, `hobbs_wren`" because the heir is decided at run time. That is a display quirk: in play it sets one of them. |
| N2 | Open (note) | The 16-week truce can still end before week 96. 56 now hides the truce line once it has expired, so nothing false is shown. |
| N3 | Open (note) | Vorn's "starts by closing the river at the chain" (`act2-answer.ts:378`) is still without "in the spring". Pask's line in 55 now says "in the spring" for non-default answers. |
| N4 | Open (note) | The *Holding Aske* failure has `onFailure: {}` and no text, so Harrowmere still appears first in 56. The expiry text does name it. |
| N5 | Open (note) | The colors line now also needs *The Ninth's Colors* to have fired (37c1e42), so it never lies. It is still keyed to attitude 20, so a guild that returned the colors after annoying Mayne may not get it. |
| N6 | **Resolved** | 56 is ordered by time: the vote; what led to it; the aftermath and the seats; next year; the bank's next move. |
| N7 | Open (note) | The unseen combinations are unchanged from the first pass. No content is dead. |

### New findings

No critical or major findings. All seven are minor, and all are text, conditions or one small rule. Each comes from a first-pass fix or from a change made since.

#### n1. Minor. A cold Isbet still says "Thank you"
- **Thread / path:** `act2_close`, 53, Isbet's version with `heir_none` or `isbet_betrayed`. Path 18.1B–E.3 (*Congratulate her*). `act2-close.ts:64`.
- **What's wrong:** two lines earlier Isbet says "I owe you nothing" or "You told my mother about my offer on the river". *Congratulate her* then answers "Thank you," Isbet says. "I'll send you the firm's rates for next year." The fix for M2 changed the cost and the opening, but not this reply.
- **Fix (text):** when `cold`, `resultText: '"I\'ll send you the firm\'s rates for next year," Isbet says.'` Keep the warm line otherwise.

#### n2. Minor. *Two Years* says the strike fund "still holds" the guild's 60 silver after the strike spent it
- **Thread / path:** `backers` 36 (`coop_fund_paid`) → `council` 40 *The Porters Stop Work* → 56. `act2-close.ts:389`.
- **What's wrong:** the strike (40) is a story beat in weeks 58–66 with no condition, so it always comes before 56. In it Dagny says "The co-op's strike fund will feed the strikers. Your sixty silver is in it." 56 then says "The co-op's strike fund still holds the guild's 60 silver."
- **Fix (text):** `s.flags.coop_fund_paid && "The guild's 60 silver in the co-op's strike fund fed the porters during the strike."`

#### n3. Minor. Mirela's figures are "in the guild's strongbox" after the guild sold them to the lender
- **Thread / path:** `backers` 37 (`penny_proof`) → `answer_debase` 50 *Sell the figures to the lender* ("with Mirela's figures sold as well") → 56. `act2-close.ts:391`, `:426`.
- **What's wrong:** 56 says both "Mirela's figures on the light pennies are in the guild's strongbox." and "The guild sold the new penny's weights to the lender before they were published." The detail line of 50 told the player the figures went too.
- **Fix (text):** gate line 391 with `&& !s.flags.penny_sold_lender`. At line 426, use `` `The guild sold the new penny's weights${s.flags.penny_proof ? " and Mirela's figures" : ''} to the lender before they were published.` ``

#### n4. Minor. The refused first call reads as a second refusal
- **Thread / path:** `act2` 32, version A or B with `bank_paid_loan` → 56. `act2-close.ts:384`.
- **What's wrong:** `first_call_refused` is only ever set together with `treaty_exposed`, `vorn_refused` or `vorn_declined`, in the same choice. 56 gives that one choice two sentences: "The guild turned down Vorn's request to argue for the sale. The guild turned down the bank's first call on its time, after the bank paid 200 silver of the guild's loan." A player reads two refusals.
- **Fix (text):** `s.flags.first_call_refused && "That answer refused the bank's first call on the guild's time, which the bank had paid for with 200 silver off the guild's loan."` It already comes straight after whichever Vorn line is shown. When `vorn_refused` and `vorn_words_read` hide the Vorn line, use the current sentence instead.

#### n5. Minor. Under Wren alone, Isbet's river split still works and nobody says so
- **Thread / path:** `hobbs` (Act I `isbet_pact`) → war kills Isbet → 53, Wren alone. `act2-close.ts:149-157`; `economy/board.ts:131`.
- **What's wrong:** the warm Wren version now says she'll keep Isbet's split. The Wren-alone version, where the guild killed Isbet, says nothing. Yet `pickContester` still keeps the Hobbs off river work (×0.35) for as long as `isbet_pact` is set. A firm whose new head says "Your people killed my sister" quietly keeps the dead sister's private deal.
- **Fix (a decision for main):** either end the split with Isbet. In `board.ts`, use `state.flags.isbet_pact && state.npcs.isbet?.status === 'alive'`. Add to Wren alone `s.flags.isbet_pact && '"Isbet\'s split of the river work ended when she died."'`. Or keep the rule and add `'"I\'ll keep to Isbet\'s split of the river work. It was her deal."'`. I'd pick the first, because it matches Wren's grievance and the war dispatch "her crews go after your contracts".

#### n6. Minor. A scene truce clears the guild's operations without a word
- **Thread / path:** 53 *Propose a truce* (Hobbs) and 54 *We'll match it* (Ninth), from 6cf3cdc. `story/scenes.ts:260-266`; details at `act2-close.ts:55`, `:194`.
- **What's wrong:** `applyEventEffect` now removes every operation against that rival from the board, including a planned *Have … killed*. The result only says "A truce with … until week N." The detail lines promise "no raids, thefts or attacks either way" and don't mention the guild's own planned operations. (The comment says "as the truce operation does". The truce operation in `war.ts:284-295` drops the rival's plan but leaves the guild's operations on the board, so the two paths differ.) The operations cost nothing to post, so nothing is lost but the player's plan. Still, a job vanishing from the board with no reason given breaks the "explain why" rule.
- **Fix (text, on what the rule already does):** in `scenes.ts`, when any were removed, `lines.push('Your operations against them are off the board.')`. In both detail lines, append "Your planned operations against them come off the board." Also correct the comment, or make the truce operation do the same.

#### n7. Minor. "Hobb & Daughters has closed" and "Hobb & Daughters have closed"
- `codex.ts:145` (Marta's source) uses the singular. `act2-close.ts:449` (56, changed to the plural in c1d0c6a) and most other lines use the plural ("Hobb & Daughters make no moves", "are still at open war"). The war dispatches say "Hobb & Daughters is finished as a rival".
- **Fix (text):** use the plural throughout. Codex: `', and Hobb & Daughters have closed'`. `war.ts:410`, `:411`, `:415`, `:436`: "Hobb & Daughters are finished as a rival." Record the choice in STORY.md's terms.

### New notes

- **N8. Mayne's "I'll tell you when."** The Intel +3 reply on *Tell him to take the bank's money* (`act2-close.ts:221`) promises a later warning. Nothing in Act II delivers it, and that's correct, because it belongs to Act III. Add it to the Act III hand-over list next to `wren_pact` and `pask_warned`.
- **N9. The Ninth's truce is 24 weeks, not "next year".** From 6cf3cdc the truce runs `s.week + 24`, so it ends between weeks 100 and 118. The scene sells it as "a year's pay" and 56 says "The Ninth take the guild's pay next year". The detail line gives the end week, so nothing is false. Act III should still say when the paid Ninth's truce ends and what they do then. This is the same shape as N2 for Isbet.
- **N10. The backers' combination table crosses all four backers.** Thread 11's 19008 combinations multiply the soldiers', Orme's, the co-op's and the college's facts together. Each game has one backer, so most rows are impossible by construction. That is why the unseen count is high, and it isn't dead content. `scripts/story-paths.ts` could split thread 11 by `start.backer`, which would make its table readable.

### Second-pass counts

- First-pass findings: 17 of 17 defects fixed. m5 was fixed with text and the rule alternative is no longer needed. N1 and N6 are resolved; N2–N5 and N7 are still open as notes.
- New: critical 0 · major 0 · minor 7 (n1–n7) · note 3 (N8–N10).
- **Open now:** critical 0 · major 0 · minor 7 · note 8 (N2, N3, N4, N5, N7, N8, N9, N10).

## Applied after the second pass (act2-5 session)

All seven new minor findings were applied: n1 (a cold Isbet's reply), n2 (the strike fund line), n3 (Mirela's figures after the sale to the lender), n4 (the first call reads as the same answer), n5 (Isbet's river split ends when she dies; DECISIONS), n6 (the truce's detail lines and result say the guild's planned operations leave the board), and n7 (the firm is plural everywhere). The notes N2–N5 and N7–N10 are listed in `docs/handover/act2-5.md` for Act III or the owner. **Open after the fixes:** critical 0 · major 0 · minor 0 · note 8.
