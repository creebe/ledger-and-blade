# Hand-over: story doc sync to v0.18.0

The owner's story document (Claude Doc `573eec1b-f345-41c5-8b8d-627a0b6fc2a2`) now matches the v0.18.0 text. The new snapshot is in `docs/story/doc-snapshot/` on this branch.

## What was done

- **Checked first:**
  - No tab has any comment threads.
  - All four tabs matched the old snapshot (v0.16.1 text), apart from the doc's own intro lines, so the owner had made no edits that could be overwritten.
- **Edited in place** (README step 5), using small find/replace edits on the changed words only. No tab was rebuilt.
  - About 2,400 edits in total: Story threads 454, World text 369, Reports and interface 179, Expeditions 1,389.
  - Plus about 60 hand-made edits: paragraphs that were cut, the retired `vorn_fixed_board` fact line, the deleted "Did not come home" report row, and leftover double spaces.
- **Added to Reports and interface:** the playtest-notes UI text from v0.17.0, which had never been synced. That is three `ui/playtest/*` tables, the `PlaytestSheet.tsx` table and three `MenuSheet` rows.
- **Verified** by re-exporting every tab and checking that each line of the new snapshot appears in it.
  - The only misses are checker false positives: lines formatted differently in the doc (inline vs block quotes, italics) and code-template lines.
  - Spot checks of those lines show the new text is there.

## Open

- **Porters' Feast text.** The export script can't read the `text` of `date:porters_feast` (a template ending in `.trim()`), so the snapshot leaves it out. I wrote the v0.18.0 text into the doc by hand. A later export will keep missing it until `scripts/story-export.ts` handles `.trim()`.
- **Thread map drawing.** The embedded drawing in Story threads isn't editable as text. It may still label beat 10 "The Notice Board". `thread-map.widget.js` in the snapshot has the new label if someone re-embeds it.
- **Lessons for the next sync:** `find` matching ignores case, and a call holds at most 64 ops. Use the text export as the reference copy and compute `nth` case-insensitively, as `scratchpad` scripts `mini.py` and `fixnth.py` did (they are not committed). A small `npm run story-diff` script would make this routine.
