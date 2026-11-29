# Hand-over: plain-story (v0.18.0)

Branch `claude/plain-story`. It rewrites all player-facing text, except the expedition log and report lines, to the owner's plain-writing rules (`docs/STORY.md` §7, "Plain writing (the owner's rules, 2026-11-29)"). The expedition text is in plain-expeditions, PR #25. Not merged, not deployed.

## What was done

- **Style checker first** (`87acecd`, its own commit, cherry-picked by plain-expeditions). New rules: `negation`, `and-tail`, `subtext`, `pause-beat` and `and-chain`.
  - It scans every engine text file and `src/ui`, including JSX text.
  - It splits counts into story+ui and expeditions.
  - `RULE=`, `FILE=` and `ALL=1` filter the report.
- **The owner's notes 1–6 and 14–17**, done as written (`b38c1ff`).
  - The Vorn spelling thread is removed along with its fact. `vorn_fixed_board` is deleted from `facts.ts`, and `vorn_board` is retitled *Vorn Asks About the Silver*, with one greeting.
  - An old save may still hold the flag. Nothing reads it, so no save change is needed.
- **The sweep.** Six parallel passes covered:
  - events, prologue and `story/`;
  - `cast.ts`;
  - contracts and door scenes;
  - the Codex, street talk, Jory, Dates, the tutorial and small data;
  - engine report and warning lines;
  - all UI text.

  The writing and story reviewers then ran with the new rules.
- **Corrections found along the way:**
  - The Ninth's colors no longer promise recruits.
  - Plaice no longer charges a crown nobody pays.
  - The details for "Help him", homesick and Host a feast now show their real effects.
  - Plaice's bribe detail shows Heat +2.
  - Coster's "You'll have your forty-eight" is now "We'll pay on time", since the payment varies.
  - Half a Year's tapestry and Aske lines now agree with the expiry texts.
- **Codex Foes entries** take plain-expeditions' wording, so the two PRs merge cleanly. Checked with `git merge-tree`.
- **Docs:**
  - `docs/STORY.md`: the cast table, beat 10, §5b, §5c and a new "Plain-writing pass (v0.18.0)" subsection in §5.
  - `docs/CAST-PROPOSAL.md`, the regenerated `docs/story/all-writing.md` and the sample playthroughs.
  - Samples for the owner: `docs/playtest/plain-story-samples.md`.

## Checked

- `npm run check`: 91 tests pass. Story checker: 0 violations, 0 unreached, no unused facts. Coverage is unchanged, except that the retired fact is gone.
- **Mechanics are unchanged.** A scratch dump of 40 seeded games × 60 weeks, with every string value blanked, is byte-identical to main (`c2a3b52`).
  - `npm run fingerprint` changes: c2a3b52 gives `e31f305a…`, and this branch gives a new hash. That's because the saved state holds report and log text, plus the removed flag.
  - The sim wasn't run, because nothing mechanical changed.
- **Style flags, story+ui:** 211 on main, 70 now.
  - negation 84 → 14
  - and-tail 82 → 20
  - subtext 5 → 0
  - pause-beat 1 → 0
  - and-chain 2 → 0
  - triad 20 → 19
  - fragments 12 → 14 (short in-character dialogue and template code)

## Open (for the owner)

- **Title tagline** "The realm owes a fortune. Everyone needs a blade. Keep your books balanced." breaks the rules, but it's the owner's call. Suggestion: "Run a guild for hire in a city sinking in debt."
- **The owner's v0.16.1 wording** that the new rules would cut was left in place. The list is at the end of the samples file: the backer asides, "as everyone in Varrow does lately", "He looks at the empty board, and then goes on.", Fenn's beats, and "…watch who else is on the quay."
- **Street talk** that is still mostly color: Isbet in the gallery, the overdue ship. Is some color allowed there?
- **Subtext kept for voice:** Coster's "It always is, at first." and Isbet's "her mother's regards, and nothing else".
- **Pre-existing:** Dagny's refusal says her dock news stops. A `dagny_friend` player never had it.
- **The story document** (Claude Doc) needs a sync to v0.18.0 text after merge. `docs/story/doc-snapshot/` was left alone.
- **Merge order:** #25 and this PR both contain `87acecd`, with the same content, so either order merges cleanly.
- `src/engine/missions/narrative.ts` has no callers that reach the player. plain-expeditions confirmed it and left it alone, and so did this branch.
