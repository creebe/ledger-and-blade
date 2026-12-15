# Path audit: On the road (door scenes)

Branch `claude/polish`, after "Call them back" was added to all ten door scenes.

- `npm run paths`: 14 threads, 63 scenes, 814 routes, 291 outcomes, 150 combinations (53 unseen in 400 games); 0 routes end without closing.
- `npm run story`: violations 0; unreached 0; read-never-set none; never-set none.

## What was read

Thread 14 (On the road): 10 scenes, 46 routes, 11 outcomes, 1 combination group (seen in 400 of 400 games). Variants: `field_rivals` A/B (`isbet_betrayed`, Marta alive), `field_crown_wagons` A (`silver_abandoned`), `field_writ` A (`fenn_ally`). Cross-checked against the rules in `story/scenes.ts` (`applyMissionEffect`, `triggerDoorScene`), `expeditions/run.ts` (`callBackAtDoor`, `standDown`), `expeditions/prep.ts` (`planBlocked`), `economy/board.ts` (`refreshBoard`), `rivals/rival.ts` (`rivalTakesContract`), the silver contract (`data/contracts.ts:883`), the Hobbs/Isbet scenes (`data/cast.ts`) and STORY.md §5b.

## Findings

### 1. Major: a job called back in its last week is told it can go out next week, then expires (Fixed in part)
Thread 14, every door scene's Call them back; Thread 1 (`silver_convoy`). `expeditions/prep.ts:80`, `expeditions/run.ts:290`, `economy/board.ts:144`.
A contract's last week is `expiresWeek === week`. Called back then, it returns to the board, is blocked for the week, and expires at week's end. The block said "It can go out again next week", which is false. For *The Crown's Last Silver* this sets `silver_abandoned` and `silver_lost`, and the expire text reads "You accepted the commission but sent no squad" although a squad reached the door.
**Fixed:** `prep.ts:80` now says "It expires at the end of this week, so it can't go out again." when it is the last week. STORY.md §5b states the rule.
**Reported:** the Call them back `detail` (`data/field.ts:41` and the four inline copies) should warn before the player commits: when `ms.contract.expiresWeek <= s.week`, append "This is the job's last week: it can't go out again, so it will expire." This needs `callBack()` to take `(s, m)`, and the array-form choices in `field_guide`, `field_traveler`, `field_tracks`, `field_crown_wagons`, `field_writ` to become functions.

### 2. Minor: calling back from the Hobbs drops Isbet's betrayed line (Reported)
Path 14.6A.1, Call them back. `data/field.ts:211`.
With `isbet_betrayed` (and Marta alive) the scene opens with "She sends her mother's regards." *Let them go first* closes with "Isbet rides past the hall door without looking at it." Call them back hands the Hobbs the job outright, yet says only "The Hobbs leave for the job by noon." STORY.md §5b ties the ride-past to letting the Hobbs go first.
**Fix:** `resultText: s.flags.isbet_betrayed ? 'The squad unpacks and stays in the hall. The Hobbs leave for the job by noon. Isbet rides past the hall door without looking at it.' : 'The squad unpacks and stays in the hall. The Hobbs leave for the job by noon.'`, and in §5b: "if the guild lets the Hobbs go first or calls its squad back, she rides past…". Not applied: the string is in the plain-words reviewer's area.

### 3. Minor: *The Crown's Wagons* can repeat word for word a week later (Reported)
Path 14.9A.1, Call them back. `story/scenes.ts:333`, `data/field.ts:251`.
Calling back clears the scene's fired week. The same Port Anselm job can go out the next week and draw the scene again (weight 4, the highest), so a second carter retells the same news to the same squad. The Call-back result also never says what becomes of the clerk.
**Fix:** append "The clerk stays at the ford." to that scene's Call-back result. For the repeat, either give the scene a 6-week wait after a call-back instead of clearing it (`state.eventWeeks[ev.defId] = state.week - 999 + 6`, or a small `doorRetryWeek` rule), or add a variant opening "The carter is back with the same news: …" keyed on a seen marker. The writ repeating reads acceptably ("Fenn heard … the writ lets them…").

### 4. Note: once-a-game scenes can be saved for a better trip
Calling back from the writ or the wagons keeps them. A player can call back a short trip to keep the writ (fatigue −15) for a long one, at 3 morale a head. It is a small edge; main's decision stands.

### 5. Note: `withdrawAtDoor` is now unreachable
`expeditions/run.ts:600`, `story/scenes.ts:365`. No door scene uses `mission.withdraw` any more, so the Withdrawn tier and its `failFlag` path are dead. Engine-reviewer's call whether to remove it.

## Checked and holding
- Hobbs taking the job: story contracts are never contested (`board.ts:88`), so `rivalTakes` can't eat a story contract's flags. Nothing in the story reads `contractsWon` or Hobbs renown, and Isbet's later lines (*Isbet Checks the Books*, Half a Year) read only `isbet_pact`/`isbet_betrayed`/`hobbs_share`, so a job won by the Hobbs contradicts nothing. The scene needs Isbet alive, so the Hobbs are always active when it fires.
- `eventWeeks` keys: nothing iterates them, and nothing outside `field.ts` reads `field_crown_wagons` or `field_writ`; clearing them and storing `called_back:<id>` changes no other content.
- Every door scene reaches an affordable choice (Call them back needs nothing).
- STORY.md §5b matches the code: morale −3, Call off free before the scene and closed after, no report, no standing change, once-a-game scenes kept, Hobbs +1 renown and a job won, the three closing lines, same-week block.

## Counts
Paths read: 46 routes in 10 scenes (14 variants). Findings: Critical 0, Major 1, Minor 2, Note 2. Fixed 1 (in part), reported 4.
