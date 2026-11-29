# Hand-over: plain-expeditions

Branch `claude/plain-expeditions`. Workstream for the owner's playtest notes 7–13 (2026-11-28). The brief: rewrite every expedition log line and the expedition report text to the plain-writing rules in `docs/STORY.md` §7.

## What was done

- **Log lines:** every line in `src/engine/expeditions/data/lines.ts`, `lines-sites.ts` and `lines-deep.ts` is reworded in place, about 1,100 lines across about 560 situations. Each line now says what happens and what it means for the squad.
  - Flavor lines, jokes and asides are gone.
  - So are the ", and …" tails, negation descriptions and narrated subtext.
  - Mutation (Sink change) and fever lines now state their effect.
  - The `home_*` lines no longer say "everyone is there", because they also fire when someone died.
- **Descriptions (`content.ts`):** the monster, zone, site, goods, scar, habit and Sink-change texts are rewritten, along with the boss `report` lines and three profession skill texts. Monster texts now say what each one does in a fight: steals finds, uses up oil, burns the whole squad, resists blades, and so on. I checked each claim against `dive.ts`.
- **Expedition report (`run.ts`):**
  - "Did not come home:" is now "Died:".
  - Other changes: the lost-boss line, the Sink fever line, the "too late to recall" line and the verdict for a squad that finished the route without the goal.
- **Combat notes (`dive.ts`):** ", it hates that" / ", it shrugs" are now ", weak to it" / ", resists it", and "no tools: the long way" is now "no tools: went around".
- **Codex:** the five Foes entries are rewritten (`src/engine/data/codex.ts`).
- **Story bible:** the "log" bullet in `docs/STORY.md` §5d now names the plain voice. That's the only STORY.md edit.
- **Style checker:** cherry-picked plain-story's upgraded checker (`87acecd`).
- **Samples:** 29 before/after pairs in `docs/playtest/plain-expeditions-samples.md`, notes 7–13 among them.

## What was checked

- **Versions per situation:** a scratch checker compared every LINES record with `main`. Keys, versions per situation and order are identical. No line uses a placeholder its situation didn't already have. No member is called he or she.
- **Fingerprint:** `npm run fingerprint` changes. The fingerprint hashes the whole saved state, and trip logs store the line text, so new wording means a new hash.
  - To prove behavior is the same, I hashed the same 40 seeded games with every prose string blanked out.
  - Main and this branch both give `0152f1ff4f329df367b6fe1c22dc592e15bf22dca82526d882341f8cf8ecdb9c` (58,603 strings blanked on each side). Every draw, fight, death and coin is identical.
- **`npm run check`:** types pass, 91/91 tests pass, the story checker reports 0 violations and 0 unreached nodes, and no fact is unused.
- **`npm run sim`:** careful-bot (caution 0.5, good prep) first-year survival is 67%, the same as main.
- **Style checker:** 381 flags in the expeditions area on main text, 135 on this branch.
- **Writing reviewer:** run on the new rules; it reworded 117 more lines.

## What's open

- **Remaining style flags:** most of the 135 are ", and" joins where both halves carry information ("{a} casts, and the spell hits {m}"), or plain negative facts ("There are no doses left"). The owner may still want some of the joins split.
- **Pronouns:** named bosses (Rudd, Moyle, Crewe, Tull) keep he/she in a few lines. The rule bans these pronouns for members only.
- **`src/engine/missions/narrative.ts`:** its journal functions (`phaseStory`, `outboundJournal`, `homewardJournal`) have no callers and reach no player, so I left them. Only `addRecord` is used. They could be deleted in a clean-up.
- **Door scenes and the yard's field log** (`setup.fieldLog`, `data/field.ts`) belong to plain-story and are untouched here.
- **Out of scope:** some story bible lore in §5d still uses the old voice (the Dean "likeness is fair" and so on). It's reference text, not game text.
- **Not done:** version not bumped, no changelog entry and no deploy, as the brief asked.
