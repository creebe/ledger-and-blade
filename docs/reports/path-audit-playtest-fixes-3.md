# Path audit: playtest-fixes-3

Scope: the threads touched by `git diff origin/main...HEAD` on `claude/playtest-fixes-3` (commit 7537c0f plus main's uncommitted edits in the working tree): the charter opening (`charter`, Jory's walk and the start choices), Vorn's visit (`ostrander_agent`) and every later reader of `vorn_slip` / `vorn_honest`, Coster's `coster_interest`, and the contract `deliver_terms`. The owner's wording (notes 31–35, 44–49, 51–53) is unchanged.

## Tool summaries (after the fixes)

- `npm run paths`: 21 threads, 87 scenes, 5580 routes, 2679 outcomes, 23922 combinations (23506 unseen in 400 games); 0 routes end without closing; 0 unchecked character names; 0 choices on a job that had left.
- `npm run story`: violations: 0 (Act II games: 0); unreached: none; read-never-set: none; never-set: none; pending set: none.
- `npx tsc --noEmit -p .`: clean. `npm run style`: banned terms 0.

## What was read

- **1.1 `charter`**: 2 variants (college or not), 12 routes, 2 outcomes; the start choices' detail lines checked against `items.ts`, `professions.ts`, `starts.ts` and `scenes.ts`.
- **Thread 2, Ostrander's**: `ostrander_agent` (12 paths, 82 routes), `vorn_board` (2 variants, 7 paths), `bank_offer` (2 paths); 64 combinations; and every later reader of `vorn_slip` (Fenn's `silver_summons`, `vorn_treaty`, the Council braid and gallery, the Act II close, the Codex entry *The Treaty of Cassel*, Jory's reminders) and of `vorn_honest` (the silver-lost note).
- **3.1 `coster_interest`**: 3 paths, 9 routes.
- **`deliver_terms`**: a non-story Ostrander's contract; description, titles and phases.
- Story jobs open: `vorn_board` fired only with `silver_convoy` on the board (106 of 106), so its reveal and tag always land.

## Findings

### M1. Major. Later lines said Vorn "said" or "let slip" what the guild now only sees on her papers. **Fixed.**
Paths 2.1.1, 2.1.2, 2.1.7, 2.1.8 (every `vorn_slip` route). `events.ts:229` now has Vorn answer only "To get paid." and the guild sees "the bank's own draft of the next treaty" among her papers. Readers still said she told you: Fenn's choice "Tell him what Vorn let slip" and its node "You tell him what Vorn said" (`events.ts:557`, `:427`, Act I, before Vorn speaks of it again); the Council braid "Read what Vorn told us into the record", its result "Jory reads Vorn's words" and the gallery line (`act2-council.ts:444–447`, `:480`), which can fire without *The Next Treaty* having fired; the Act II close (`act2-close.ts:357`); the Codex source "Factor Vorn told you." under `vorn_slip` alone (`codex.ts:71`). A player who heard Vorn refuse to elaborate would read these as wrong.
Fix made (neutral wording, so it holds whatever the owner decides about the papers line): "Tell him about the bank's draft of the next treaty" / "You tell him about the bank's draft of the next treaty that you saw in Vorn's papers."; "Read the bank's plan for the next treaty into the record." / "Jory reads the bank's plan for the next treaty from the guild's papers." / "Jory has brought the guild's papers on the bank's plan for the next treaty."; "The guild read the bank's plan for the next treaty into the record, so…"; Codex source: `vorn_q_people` gives "Factor Vorn told you.", `vorn_slip` alone gives "You read it in Factor Vorn's papers." The `vorn_slip` fact text (`facts.ts:12`) and the bible (STORY.md §3 cast table, §5 beats 2 and 6) now say the same. Lines that come after *The Next Treaty* ("what she said", `act2-scenes.ts:100, 121, 143`, `act2-close.ts:371`, `codex.ts:449`) were left: Vorn says it herself in that scene.

### M2. Major. The arm-the-guild detail line was false for every start. **Fixed.**
Path 1.1A.1 / 1.1B.1, `events.ts:159`. "A Mail Hauberk (protection 4; your people's own armor gives 1 or 2)": every backer's roster (`starts.ts:25, 34, 43, 53`) has a Vanguard, whose starting gear is a Mail Hauberk (`professions.ts:24`). The player compares the offer against armor one of their people already wears.
Fix: "Another Mail Hauberk (protection 4, like your Vanguard's; your other people's armor gives 1 or 2) …". The 91-silver value (55 + 2 × 18), the fire-oil text (trolls ×1.6, swarms ×1.5) and the Arcanist's wage (13, "or more" for traits) check out.

### M3. Major. "The next treaty" means nothing to a new player at the point they first see it. **Reported.**
Path 2.1.1 etc., `events.ts:235`. The owner's cut removed "If the Crown misses a payment, the treaty lets us write the next one." The prologue gives 28 years of payments left and never mentions a new treaty. So the player reads "the bank's own draft of the next treaty" without knowing that a missed payment lets the bank set new terms, which is why Fenn values it and why Vorn pays 200 silver for silence. The Guile success is the thread's best-paid question, and its payoff is unexplained until week 32.
Proposed fix (main's added line, not the owner's paragraphs, so it is open to owner confirmation): "Her papers are open on the table. One page is the bank's own draft of a new treaty, for the day the Crown misses a payment." Or put the explanation in Fenn's `stakes` reply.

### m1. Minor. "Crown plate" in Fenn's line and a Codex title, against the new bible rule. **Fixed.**
Thread 1, `silver_summons` (`events.ts:415`) and `codex.ts:76`. STORY.md §2 now says player text names the silver dishes and candlesticks, not "plate" (note 27). Fenn: "…three wagons of silver, most of the silver dishes and candlesticks the palaces have left." Codex title: "The royal silver" (id `crown_plate` kept).

### m2. Minor. Fenn's treaty choice didn't show its Fenn +15. **Fixed.**
`events.ts:558`. The detail line now reads "Treasury +4, Influence +2, Fenn +15", and the bible's beat 6 lists the Treasury +4 it was missing.

### m3. Minor. The Guile check's detail line didn't match its success. **Fixed.**
`events.ts:87`. "Read between her lines" no longer fits: on a success she says nothing more and the guild spots her papers. Now: "Guile check: see what she is keeping back".

### m4. Minor. Coster quotes the full first payment even after the guild has paid early. **Reported.**
Path 3.1.1–3.1.3, `cast.ts:197`. The charter tells the player that paying early counts toward the next payment, and Coster comes in weeks 3–5. A guild that prepaid still hears "48 silver exactly", and "We'll pay on time." reads oddly. This was already the case before this branch.
Proposed fix: use `loanStillDue(s.loans[0])`. At 0, show "Your first payment on the note is already paid. I like that." and hide or reword "We'll pay on time."

### m5. Minor. With the owner's cut, Coster's "Who buys from Hesketh?" pays only +1 Intel and one line. **Reported (owner's wording; no change).**
`cast.ts:218`. "Half the bakers in the Lower Town." still explains the Lower Town +4 on success, so the question still pays off. Note this for the owner only if they want the node to carry more.

### N1. Note. `want` and `want_fail` now give almost the same spoken answer.
Success: "To get paid." Failure: "To be repaid… Do you have a real question?" The papers line is the only difference the player sees, so it carries the whole check. That is another reason to settle M3.

### N2. Note. Vorn knows the guild saw her draft.
`act2-scenes.ts:197`: "You know the bank wants to write the next treaty." With the papers line, this implies she left them open on purpose. That fits her register ("honest in a way that is not the same as being on your side"). The owner may want that said, or not.

### N3. Note. `deliver_terms` reads well after note 51.
"A noble owes Ostrander's money, and the bank wants new terms." still fits the titles ("Notice of Foreclosure") and the phases ("Make him listen, and make him sign"; retainers on the way out). No other text referred to the unopened letters.

### N4. Note. The combinations are rare, not dead.
In thread 2, combinations seen 0 times are rare mixes (for example `vorn_slip` + `vorn_misled`, or not `ostranders_open` + `bank_paid_loan`) that the source allows. None is impossible.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 3 | 2 | 1 |
| Minor | 5 | 3 | 2 |
| Note | 4 | – | 4 |

Files changed: `src/engine/data/events.ts`, `codex.ts`, `facts.ts`, `act2-council.ts`, `act2-close.ts`, `docs/STORY.md`. Nothing committed.
