## Thread: The Assay Office

Master Assayer Corwin Plaice. Licensing the guild's magic.

### Clause Eleven

`plaice_inspection` · Story beat 14 · data/cast.ts:415

**When:** Weeks 12–18; needs alive: Master Assayer Corwin Plaice; 40% a week inside the window.

_Speaker: Master Assayer Corwin Plaice_

> [IF facilities.stillroom] A man from the Assay Office, which licenses magic in Varrow, is in your stillroom when you come down in the morning, opening your jars.
>
> "Corwin Plaice, Master Assayer. Your door was open, which under section four of the Reagents Act counts as an invitation. These jars are labeled below standard." [ELSE IF backer is college] A man from the Assay Office, which licenses magic in Varrow, is waiting in your yard.
>
> "Corwin Plaice, Master Assayer. I knew your founders at the college. I wrote the report on the fire. I've kept your guild on my list since the day you got your guild license." [ELSE] A man from the Assay Office, which licenses magic in Varrow, is waiting in your yard.
>
> "Corwin Plaice, Master Assayer. I'm making a list of the guilds in Varrow that use licensed magic. Your guild will be on it soon." [END]
>
> "Under clause eleven, any guild that keeps reagents or keyed foci must hold a license from the Assay Office. The license is sixty silver a year. The fine for not holding one is assessed at the time of inspection."

- **Buy the license** · _−60 silver. The Assay Office will not fine you._ · (needs crowns: 60) · `plaice_inspection/root/c1`
  “He writes out the license and reads it back to you in full.”
  Sets `assay_active`, `assay_licensed`.
- **Slip him something to forget your name** · _−25 silver. Guile check. Success: counts as licensed, Heat +2. Failure: the money comes back, with Heat +6, and Plaice takes it personally._ · (guile check, difficulty 15; needs crowns: 25) · `plaice_inspection/root/c2`
  On success: “He pockets the coins and writes "licensed" next to your name.”
  On failure: “He gives the coins back and writes down how many there were. "Thank you for the evidence."”
  Sets `assay_active`, `assay_licensed`; on failure sets `assay_active`.
- **Have the Treasury stay the matter** · _−3 Influence. No license, so Plaice will be back, and less patient._ · (needs influence: 3) · `plaice_inspection/root/c3`
  Shown only if: influence >= 3.
  “A letter from the Treasury arrives the same afternoon. Plaice reads it and leaves.”
  Sets `assay_active`.
- **We'll take our chances.** · _The Assay Office may inspect you and fine you._ · `plaice_inspection/root/c4`
  “"Most people do." He adds your name to his list.”
  Sets `assay_active`.

**Leads to:**

- `assay_active` → codex "Master Assayer Corwin Plaice" (`plaice`), rules in `src/engine/story/scenes.ts`
- `assay_licensed` → **Amos Is Summoned** (`college_surety`), **The Stillroom Report** (`college_proof`), rules in `src/engine/rivals/rival.ts`

### An Assay-Peddler

`peddler` · Follow-up · data/events.ts:717

**When:** random draw, weight 1.5; not again for 8 weeks.

> A peddler with an Assay Office license that expired last spring offers you a fire-keyed focus for well under the going price. It is probably stolen.

- **Buy it** · _−55 silver, gain an Ember Focus, Heat +2_ · (needs crowns: 55) · `peddler/root/c1`
  “The focus works.”
- **Decline** · `peddler/root/c2`
  “He goes to try another guild.”
