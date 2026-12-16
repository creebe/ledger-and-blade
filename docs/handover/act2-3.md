# Hand-over: act2-3, the Council (v0.21.2)

Workstream session for ROADMAP phase 2, third piece, on branch `claude/act2-3`. It builds `docs/design/ARC.md` §9's row for act2-3: scenes 38, 40, 41, 42 and 44, the story contract `seat_silver`, Lord Simon Ferrers as a tracked character (M11), and the braid's moves. It also closes act2-2's open items for this act and the war watch item. Canon is in `docs/STORY.md` §5g; decisions are at the end of `docs/plan/DECISIONS.md` ("Act II part B"); every scene in full is in `docs/playtest/act2-3-samples.md`.

## What was built

- **Scenes** (`src/engine/data/act2-council.ts`, wired into `STORY_EVENTS`, `QUEUED_EVENTS` and `CONTRACT_TEMPLATES`):
  - 38 *The Fourteen Split* (weeks 50–58, last week 60). Lady Aske wants the Fourteen to buy the bank's two seats; Lord Ferrers wants the money spent on the bank's patience. Version A reads the Aske silver (free after `aske_plate_saved`, else 300 silver). Version B after `aske_betrayed`: Ferrers asks the guild to vouch for the families. Story contract *The Fourteen's Seat Money* (`seats_bought` / `seat_silver_lost`).
  - 40 *Coster Sells the Lender's Votes* (56–62, last week 64). Orme, Pask or a lender's clerk brings the proof. Ruin (`coster_ruined`), own (`coster_owned`) or leave (`coster_left`, which says what it closes).
  - 41 *The Porters Stop Work* (58–64, last week 66). Join (`strike_joined`, two weeks of no city work), break (`strike_broken`, +120, Dagny gone for good) or stay out (`strike_out`). A report for a guild that never met Dagny; cold after `dagny_refused`; more Heat under the Act Against Strikes.
  - 42 *Fenn Asks What You Would Do* (62–66). Trust 3+: four advice choices with the count each would get, or "the Crown's decision". Otherwise: hear us out (4 Influence, `fenn_heard`) or understood (`advice_none`). Opens on his lean, and on the earlier question after `fenn_q_lean`.
  - 44 *The Crown's Answer* (the braid, queued in the vote week). The seats, the count, the gallery, and one last move: Dagny's porters, Brune, Aske, Vorn's words, or 300 silver to the aldermen. Only moves that change a vote are offered, each with the count after it.
- **Engine.**
  - `successStory` / `failStory` on contract templates (`story/outcomes.ts`): seats and attitudes on a story contract's outcome.
  - `syncAnswerSeats`: seats changing hands while the Answer is posted.
  - `EventEffect.answerMove` and `braidMove` / `previewMove` / `previewAnswer` (`politics/answer.ts`).
  - The posting dispatch says where each holder starts and why (`startReason`).
  - The lender following the guild still needs one step to vote to stop paying.
  - The promise to Vorn: −25, and backing nothing by the vote breaks it (`breakVornPromise`).
  - `onPicket` (`economy/board.ts`); the Act Against Strikes is on the agenda in year two until the strike.
  - `FEUD_CONTESTED_LATER` = 8 from year two (`core/tuning.ts`).
- **Ferrers** (`NpcId` `ferrers`, `STORY_NAMES` gains Simon and Ferrers), a Codex entry, `SAVE_VERSION` 20 with the 19→20 step and a test.
- **Facts**: 9 new (`seat_silver_lost`, `fourteen_ferrers`, `fourteen_out`, `strike_out`, and the five braid moves); every remaining `PENDING_FACTS` entry is now set by a scene or the vote, so the list is empty. New exclusive sets per scene. Street-talk and Jory readers for each fact whose payoff comes later.
- **Story checker**: Act II games now run to week 73 (through the vote), back a random answer and lobby once the Answer is posted, and use three more seeded bases (Fenn's trust twice, once with the promise to Vorn; Dagny and Brune as friends). The story test and `npm run story` use the new horizon.
- **Tests**: `tests/act2-3.test.ts` (44): wiring and bounds, every version, the seat money and its expiry, the late seat sync, the picket, Fenn's two versions, `vorn_promise_broken` three ways, every ARC §7.1 row through the scenes, `coster_left` closing the tax and Brune/Vorn reopening it, every braid move and its absence, the posting's reasons, and a real game from a week-48 fixture through the vote.
- **Samples**: `npx vite-node scripts/act2-council-samples.ts` writes `docs/playtest/act2-3-samples.md`.

## How testing changed it

(filled in after the reviews; see below)

## Numbers

(filled in after the final sims; see below)

## Open
