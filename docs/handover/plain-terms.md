# Hand-over: plain-terms (v0.18.1)

Branch `claude/plain-terms`, from `main` at `4034a45`. Owner's notes 18–24 (`docs/playtest/2026-12-03-notes.md`) and decisions A1 and B1.

## What was done

- **Renamed terms, display text only.** Money is "silver" ("200 silver"; `crowns()` in `ui/kit/format.ts` now prints "N silver", and the coin `Price` chip's title says "silver"). The Weighhouse is "the lender", the Exchequer "the Treasury", a charter a "guild license", arrears "late payments", quarter-day "the Crown's payment day" and the Kell "the Kell mines". The Crown Penny is "the Crown's coins" or "the silver penny". The guild's own "treasury" became "your silver", so it can't be confused with the Treasury. The Reagents Charter (a law) is the Reagents Act. The full table is in `docs/STORY.md` §2, "Plain names".
  - The bulk rename was done by a TypeScript-AST script that touched only string literals, template parts and JSX text containing prose. Every result was then read and the awkward ones fixed by hand.
  - **Ids are unchanged:** faction `weighhouse` and `exchequer`, resource `crowns`, clock `arrears`, event `charter` and every fact. Saves are unaffected and `SAVE_VERSION` isn't bumped.
- **Start screen** (`data/starts.ts`, `ui/screens/Title.tsx`): every backer and circumstance has a plain title and says what changes in your game. Each name is explained where it appears. "The Exchequer likes old soldiers" is gone; the card states the +5 Treasury standing instead.
- **Note 23:** `.title-screen` and `.new-guild` now pad by `var(--safe-top)`, as the other screens do. The UI reviewer checked it in Chromium with a real 59px safe-area inset (`Emulation.setSafeAreaInsetsOverride`) at 390 and 360 wide. Screenshot: `docs/playtest/plain-terms-start-top.png`.
- **Opening:** the prologue and the `charter` scene are rewritten with fewer names. King Aldric, Cassel Ford, the Treasury clerk and Anvil Row are cut from them. Each remaining name is introduced once, with what it is.
- **First contact:** names are introduced the first time a player can meet them: Ostrander's (Vorn), Saint Oda's (Brune), the Mudlarks (Pask), the Fourteen (Aske), the Ninth (Mayne), the Assay Office (Plaice, contracts and street talk), Old Pellam (week-1 board) and the council (Council panel and Dates). The early Dates no longer name Coster or Fenn before they appear.
- **Recruit names:** Fenn, Jory, Joan, Wenna, Hob (too close to Hobb) and the surname Harl were swapped, one for one, in the name pools. `STORY_NAMES` in `data/facts.ts` lists every cast name word plus the other named people. A new test checks the pools and a year of hiring halls on 30 seeds.
- **Expedition logs:** reworded in place only. Version counts per situation are unchanged.
- **Docs:** STORY.md has the Plain names table and the renamed canon, plus fixes the story reviewer found. Samples are in `docs/playtest/plain-terms-samples.md` (27 pairs, notes 18–24 first). The playthroughs and the story export are regenerated.
- **Small UI fixes from the UI reviewer:** the Hire button no longer wraps (`.recruit-hire-btn`), and "a → b" amounts use non-breaking spaces.

## What was checked

- `npm run check`: types pass, 92/92 tests pass, the story checker reports 0 violations, 0 unreached nodes and no unused facts, and there are 202 style flags (205 on main).
- `npm run build` passes.
- **Fingerprint:** `npm run fingerprint` changes, because saved state holds text.
  - I hashed the same 40 seeded 60-week games with every string that isn't an id blanked.
  - Main and this branch both give `e8f320524df0e48959f825203444ec6920f5b7fa6722bbb4b937473dd4c02a83`, with 65,570 strings blanked on each side.
  - The script is `scripts/fingerprint.ts` with `JSON.stringify(s, blank)`, where `blank` replaces any string not matching `/^[a-z0-9_:.-]*$/`.
  - So no rule, roll, name draw or number changed.
- `npm run sim`: careful-bot (caution 0.5, good prep) first-year survival is 67%, unchanged.
- **Reviewers:**
  - The writing reviewer made about 30 fixes ("an Treasury", "silver … were", "lender" used as an adjective).
  - The UI reviewer checked the notch and the "silver" wraps.
  - The story reviewer reported 27 items. I applied all of them except the ones listed below.

## What's open

- **The Crown's payment day:** the owner chose "the Crown's payment day" over "payday" (which read as the guild's wage day). It titles the `quarter_day` scene ("The Crown's Payment Day") and the contract "The Crown's Payment Day Tax".
- **Note 18's second half** ("backers should shape the story") is not done here. It needs new story beats; the backer-story session is doing that.
- **Ledger tiles:** at 360 wide, a 4-digit amount wraps to "−1,234 / silver". Early-game values fit. A fix needs a design decision.
- **After `bank_paid_loan`**, the Hall still says you owe the lender the whole loan, while scenes say the bank holds part of the note. This was already the case before this branch.
- **Code comments** in `story/dates.ts` still say Weighhouse/crowns. Identifiers (`crowns`, `charterWeeks`, `weighhouse`) are unchanged on purpose.
- **For the backer-story session:**
  - `BACKER_LINE` in `data/events.ts` now follows the loan sentence.
  - The merchant's line is "One of those merchants, a wool merchant, paid for the license."
  - The backer names changed: "Four old soldiers", "A wool merchant", "Lower Town porters", "Two expelled Arcanists".
  - Use: silver, the lender, the Treasury, guild license, late payments, the Crown's payment day, the Kell mines.
- Not done, as asked: no merge, no deploy, no CHANGELOG edit (the entry is proposed in the PR).
