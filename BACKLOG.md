# Backlog

What's next, what's open, and what to watch after each release. Main keeps this current; workstream sessions suggest additions in their hand-over notes.

## Expeditions: progress
Done: engine and Field UI (v0.13.0), story bible and export (v0.13.1), Act I payoffs (v0.13.2), six full sites (v0.14.0), feud and Legend balance (v0.14.1). Remaining items are under "Expeditions: still to do" below; the safe-short-trip income loop is still worth watching in the economy workstream.

## To watch from v0.22.3 (live since 2026-12-20)
- Everything from v0.19.2 to v0.22.3 is now live: the plain-words and path tools, the years-2–4 balance, story lines on trips, odds at the door with "Call them back", the audit fixes, all of Act II, the playtest notes 25–53 and the loan fixes.
- Act II is new to players. Ask the owner for playtest notes from a game played into year two.
- Saves: version 21. Older saves upgrade through each migration step.
- Contract pay changed in v0.22.1 (a road week pays 40; REWARD_SCALE 1.55). Watch whether early income feels right.
- War by week 144 is about 17–18% (target 20% or less). Legends are about 6 per survivor by week 192; Act III or IV has to address that.

## To watch from v0.19.0 (live since 2026-12-04)
- Do the backer threads feel like part of the story, and are their choices clear? Ask the owner for notes from a new game with each backer.
- In Arcanist games, year-one feuds with the Assay Office rose from 30% to 44%. Watch that this doesn't feel unfair.
- Sync the story Claude Doc to v0.19.0 (the plain terms and the backer scenes) before the owner edits it again.
- A real-iPhone check of the start screen's top (v0.18.1).

## To watch from v0.18.0 (live since 2026-11-29)
- Does the plain writing read right in play? Ask the owner for another round of playtest notes.
- Sync the story Claude Doc to the v0.18.0 text before the owner edits it again.
- Style flags left: 68 story/UI and 135 expedition, mostly two facts joined by "and", or real negatives. Review them if the owner flags more.

## To watch from v0.17.0 (live since 2026-11-28)
- Playtest notes on the iPhone: does Share open the share sheet, does Copy all work, and does dragging the Note tab ever count as a tap?
- When the owner sends notes, read them with `docs/playtest-notes.md`, and load the save code if one is attached.

## To watch from v0.16.0 (live since 2026-11-28)
- Do the odds feel right in play, and do they update smoothly on the iPhone while you change the plan?
- Door scenes aren't in the estimate. Follow-up: recompute the odds after a door scene, while the player can still withdraw.
- The tier bar in "The odds" uses the same color for neighbours (Triumph and Success; Costly Success and Failure).
- Early board odds sit at 92–97% because the early jobs are easy. Is that fine, or does it make the odds feel pointless at first?

## To watch from v0.15.1 (live since 2026-11-26)
- Swipe-down on a real iPhone: does it fight with scrolling, especially a momentum scroll coasting to the top? Does it ever close a panel by accident?
- Do the cost confirmations on scene choices feel helpful or nagging?
- The ledger forecast and Date targets were reworked in v0.15.2: does the "waits"/"missed" loan note and the "about N short" wording read clearly?

## To watch from v0.15.0 (live since 2026-11-26)
- Does the prologue and hall tour make the start clear, without slowing a returning player down?
- Do scene endings, resting badges and loan credit read clearly on the phone?
- UI/UX Part 2 (small buttons and the Date crowns target fixed in v0.15.1). The backer lines and the college "Hire a second Arcanist" were fixed in v0.15.2.

## To watch from v0.14.2 / v0.14.1 (live since 2026-11-26)
- Do feuds feel like a reaction to what the guild did? Is the "rising/cooling" note on the Realm card enough?
- Bosses: does each one feel like an event, and is the long return job worth taking?
- Legends: the owner set 115 fame in v0.14.2, about 1.0 per game started by week 96 (about 1.6 per guild that lasts). Does that feel right in play?
- War after killing a rival's leader now ends after about 23 weeks. Options if that feels wrong: keep aggression at maximum, slow the fade above the War line, or a cooling dispatch for the successor.
- iPhone: does the top bar now clear the clock? Do nested panels keep their place?

## Expeditions: still to do
- Spelling: "Draught" (Healing Draught, Draughts supply) and "Coldharbour" kept British for now; owner hasn't decided.
- Economy (workstream 5): dropped by the owner on 2026-11-26 ("we're okay with that now that we have the expeditions to balance things out"). Still worth watching the safe-short-trip income loop.
- Dive lines that read story facts (deferred by the owner).
- Housekeeping from the balance reviewer: recruit names include Jory and Fenn; the sim calls caution 0.5 "careful" while the brief calls 0.65 careful.

## To watch from v0.13.0 (live since 2026-11-25)
- Does reading a trip week by week feel "live", or does the wait between End Weeks drag?
- Are deaths too common or too rare for a careful player? The target is about two a year.
- Old saves with a squad already out: does it come home cleanly?
- Is the prep sheet clear about the risk of going down tired?
- Three squads with the Muster room: is Watch together still readable?

## To watch from v0.12.2 (live since 2026-11-24)
- **The final look on a phone:** the deeper red buttons in dark mode, the gauge icon for Heat, and the material colors. `docs/DESIGN-TOKENS.md` is now the reference for every color and type choice.
- **PR #6** (the story document's export script) is waiting for the owner's yes. The owner's comments in the story document will become a writing workstream.

## To watch from v0.12.0
- **Dates by hand.** Check that a Date feels reachable in one sitting, that a missed one stings without snowballing, and that the twelve don't repeat too soon.
- **Saves move to v12.** v11 saves gain a Date when they load. Watch for any report of a broken save.
- **Difficulty.** The careful bot's first-year survival is now 73% (69% in v0.11.0), so Dates pay out a little. It's still inside the 65–75% target, but near the top.
- **Press-and-hold End Week.** Check it feels deliberate, not slow, on a phone.

## To watch from v0.11.0
- **The new UI by hand on a phone:** Best squad, order chips on the Roster, Realm sub-tabs, tappable Hall alerts, and The Loan.
- **Follow-ups from the audit** (pill truncation, toast over sheet titles, light-theme orange): fixed in v0.12.0, not yet checked on a phone.

## To watch from v0.10.2
- **The owner's first phone playtest** of everything since v0.8.1: the new voice, the cast, varied starts, Legends and guild wars, with the easier first year.
- **Old saves.** Players with a v0.8.1 autosave will load it through `migrateSave()` for the first time on the live site. Watch for any report of a broken save.

## Still to watch from v0.10.0
- **Difficulty.** Eased in v0.10.2 on the owner's word: the careful bot's first-year survival is back to about 69% (it had fallen to about 58%). Watch whether a real player finds year one too easy now.
- **Guild wars by hand.** About a third of games drift into a feud in year one. Nobody has yet played a war by hand to see whether it is fun, too punishing, or too easy to avoid.
- **Legends by hand.** About one per campaign by year two in bot games. Check that it feels earned and not too slow for a real player.
- **Nothing since v0.8.1 has been played on a phone.**

## Next up (proposed, not yet requested)
- **Act II: Default** (Year 2). The Crown's choice, the Council as the battlefield, the Fourteen split. Outline in `docs/STORY.md` §6.
- Remaining scenes for the cast (Act II and III threads in `docs/CAST-PROPOSAL.md`).
- Whether Saint Oda's, the Fourteen and the Mudlarks get Council seats (an Act II question).
- The end-game: Acts III and IV, endings, and what happens after.

## Housekeeping
- Engine clean-up for the final audit: `withdrawAtDoor` (`expeditions/run.ts`), the `withdraw` mission effect and the Withdrawn tier can no longer be reached, since every door scene now offers "Call them back" instead (v0.19.3). Remove them, or keep them with a reason.
