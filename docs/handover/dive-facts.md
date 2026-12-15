# Hand-over: dive-facts (v0.20.0)

Branch `claude/dive-facts`, rebased onto main at `5bbec59` (after #30, review-tools). Phase 1 of the roadmap (`docs/plan/ROADMAP.md`): expedition lines that react to story facts, a deferred owner item, without changing any draw. Not merged, not deployed.

## What was done

- **58 story lines** in `src/engine/expeditions/data/lines-story.ts`. Each is tied to one or more facts in `data/facts.ts`, and may also need a site, a beaten boss, a feud stage with a rival, Lower Town unrest, characters alive or dead, or a scene seen (`after`) or not yet seen (`before`). Operations against a rival carry none.
- **Four points in the log** (`dive.ts`, `tell()`):
  - setting out (the yard, or the first road week);
  - at the site (after the setout line and any rival-ahead line);
  - the first group met that a line names (`meets`), once a trip;
  - coming home (just before the last line, only on a trip that saw its route through).
- **Choosing** (`src/engine/expeditions/story.ts`): at seal time, in `buildSetup`. A fitting line is offered on about half of trips (a hash of the seed and the line id), so a sole fitting line doesn't repeat on every trip; encounter lines are always offered. When several are offered at a point, a hash of the seed picks one. The ids are stored on `DiveSetup.storyLines`; the text is looked up when the log is rebuilt.
- **No draws.** `tell()` uses `put` and `fill` only, never `say`/`pick`/`chance`/`shuffle`; quiet mode (the odds estimate) writes nothing. Story lines use kind `road` or `room` (never `fight`), so the week summary's counts are unchanged; none is ever the last line, so `result.weeks` is unchanged.
- **Save version 17** with a no-op migration step: trips already out carry no story lines.
- **Fingerprint:** `scripts/fingerprint.ts` gains `BLANK=1`, which drops `storyLines` and zeroes the top-level `version` before hashing.
- **Docs:** `docs/STORY.md` §5d *Story lines on a trip*; `docs/EXPEDITIONS.md` (code list); the story export's new *Expedition log: story lines* section (key `exp-story`, Expeditions tab; `docs/story/README.md` updated); samples in `docs/playtest/dive-facts-samples.md` (`npx vite-node scripts/dive-facts-samples.ts`). `src/version.ts` is v0.20.0. The CHANGELOG entry is proposed in the PR, not written to `CHANGELOG.md`.

## Checked

- `npm run check`: 102 tests pass, banned terms 0; story checker 0 violations, 0 unreached, no unused facts; style flags 203, the same as main.
- **Blanked fingerprint identical to main** (after the rebase): `9a36e56a779aba474cdf97c10711efdd28c579e2f791af9fd486993a92893b58` on both (main hashed with the same script in a worktree).
- **`npm run sim` identical to main:** 57% / 74% / 62% / 1% first-year survival, every number in the output the same.
- `tests/dive-story.test.ts`: on every site, 24 seeds each, a trip's result is identical with and without its story lines, its log is identical once they are taken out, the quiet run is identical, and the last line is the same; every line can be chosen and needs all its conditions; a v16 save migrates. `tests/engine.test.ts` has a v16→v17 case too.
- In 80 bot games (1,648 trips) about 0.96 story lines are written per trip. The bot always takes the first choice, so many threads (riot_broken, the Hobbs feuds) never come up in its games; the tests reach them with built worlds.
- Reviewers: **engine** (no draw changes; fixes applied: home lines only on finished trips, a safer encounter lookup, a narrower blank mode, the migration test), **story** (fixes applied: a line that could never fire and the Kell and loan lines cut; lines false on expiry reworded; Crewe, Amos, Saint Oda's, the co-op steps and the riot wording corrected; encounter lines now fire on the first group they name; five new lines for the Kiln and the Treasury, unrest after the held riot, the Mudlarks' smugglers and channel, and Isbet after Marta's death), **writing** (19 rewrites applied); after the rebase, **plain-words-reviewer** (16 rewrites: plain introductions for the Assay Office and the Siege of Carrow, the chain-house, canon fixes) and **story-path-auditor** (`docs/reports/path-audit-dive-facts.md`: no lines on operations, so Marta's share is never announced on the trip sent to kill her; `after`/`before` so the Hobbs' skim waits for the payment day and Mirela's line changes after her proof; Dagny's porters stop after `ansel_lost`; Saint Oda's salts, Isbet, Aske, tapestry, riot and Mayne lines corrected). Both agents were run as general-purpose agents following their `.claude/agents/` files, because they were added after this session started. `npm run paths` now lists trip lines as readers of their facts.

## Open

- **For main (rules, not text):** on a raid of the Hobbs' own shipment, `run.ts` (`hobbs_share` cut) still pays the Hobbs a quarter of the raid's pay. A fix (`c.op?.rival !== 'hobbs'`) changes outcomes, so it belongs in its own PR.
- **Facts that would let lines react better (need story phases; each changes state):** refusing Dagny's brother leaves `dagny_friend` set (a `dagny_refused` fact, or clearing it); the co-op meeting's pay-back sets no fact (`coop_made_good`); failure vs expiry for contract outcomes; the Hobbs closing.
- **No fact records the Hobbs closing** (`afterLeaderDies` clears `hobbs_share`), so "the firm after the war" has no line. A fact for it would change game state and the fingerprint; it belongs in a story phase.
- **Contract outcomes can't tell failure from expiry** (`aske_plate_lost`, `tapestry_lost` and others), so those lines stay general. The backlog idea of an Aske spoon in a road agent's pack needs a failure-only fact.
- **`college_tests`**: a line stating Mirela's finding after beat 30 needs a fact set by beat 30.
- **Not checked:** a real phone (no UI change; the lines appear in the existing log sheet), and the owner's story document isn't synced.
- Editing a line's text later changes the text of trips already in saves, because logs are rebuilt from the setup. Removing a line is safe: an unknown id is skipped.
