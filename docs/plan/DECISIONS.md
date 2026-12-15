# How the owner decides (for extrapolating creative questions)

Every workstream reads this before making a creative call on its own. Add any new decision here, with its reason.

## Writing
- Plain writing (STORY.md §7). Every sentence informs. No flavor asides, no tacked-on ", and …" tails, no negation descriptions, no narrated subtext, no pauses. The owner: "AI nonsense", "Speak plainly".
- Plain terms. Money is **silver**. The **Crown** is the government. **The lender** (not Weighhouse), **the Treasury** (not Exchequer), **guild license** (not charter), **late payments** (not arrears), **the Crown's payment day** (not payday or quarter-day), **the Kell mines**. Any name is introduced plainly the first time a player meets it.
- American spelling.
- Street talk may keep some color. A character keeps their register through word choice, never through subtext.
- The owner's own wording wins, but it is still brought to the new rules when they ask.

## Names
- Avoid AI-cliché fantasy names and adjective-noun compounds. No "Ward" or "Bell". "Professions", not "Callings".
- Propose names first and let the owner pick when a name is central, such as a main character. Minor characters may be named by the workstream, following these rules, with each new name listed in the PR.
- Random recruits never share a name with a story character (STORY_NAMES).
- Past picks: Augustin Roelofs, Captain Hanne Sallis and Lord Simon Ferrers (Acts II–IV), Old Gullet (over "the Bailiff"), Gil Hendry, and the site names approved in v0.14.0.

## Design taste, from past decisions
- Prefer Darkest-Dungeon-style expedition play, managing people as a resource, and readable live logs. Turned down: "Grit" (too much of a ripoff), a stress meter, and afflictions.
- Show the numbers that help decisions: odds, death risk as a percentage, costs before choices, confirmations on spends.
- Story choices should matter later (backers' threads pay off) and react to what the player did.
- Balance targets: careful first-year survival 65–75%. Feuds about a third of passive games in year one, war rare unless provoked, and 1–2 Legends per game by the end of year two.
- The owner dropped a separate economy rework ("expeditions balance it").
- Phone first. Everything readable without scrolling sideways. Press-and-hold for End Week.

## Owner picks, 2026-12-15
- Central names: **Augustin Roelofs** (the bank's partner), **Captain Hanne Sallis** (the bank's hired company), **Lord Simon Ferrers** (leader of the families who would rather pay the bank; chosen over Overy).
- Merging: the owner approved merging each piece of the roadmap once it passes its checks and both special reviewers. The live site still waits for the recap.

## The arc, Acts II–IV (decided by main from `docs/design/ARC.md` Appendix C, 2026-12-15)
- **Balance targets for years 2–4** (ARC.md §8): careful-bot survival of 88–94% in year 2, 80–88% in year 3 (the war year) and 88–94% in year 4, each counted among guilds that survived the year before. Each of the four non-Ruin endings should come up in 8–40% of games that reach the Settlement. Reason: these follow on from the year-1 target of 65–75%. They put pressure in the war year and keep every ending in play.
- **Ruin (the realm) carries on into the After**; only Ruin (the guild) ends the game. Reason: the player's guild survived, so the player should get to play on in the broken city. This is the same choice as "Story choices should matter later".
- **The Free Realm needs the river chain broken** in Act III. Reason: it makes the Act III braid matter to the ending, so losing there costs something.
- **Retirement only after the ending.** Reason: the scripted story needs the roster as it is, and earlier retirement would let a player cut wages during the story.
- **A Council seat for the guild** can be one of the terms at the Settlement table, and the guild gets one in the House ending. Reason: it is the natural payoff for a guild that worked the Council for three years.
- **Act II starts in week 30 of year 1**, filling the empty half year after *Half a Year*. Reason: the brief says to fill the empty weeks, and the vote needs time to build up to.
- **The year-2 money surplus and the pinned Debt clocks get their own balance PR before act2.** Reason: both are problems in the current game, measured in ARC.md §8.1. The act2 scenes should be built on top of an economy that has already been fixed.
- **Names (the owner's picks, 2026-12-15):** Augustin Roelofs (the bank's partner), Captain Hanne Sallis (the bank's hired company) and Lord Simon Ferrers (the Fourteen's other side, chosen over Overy and Tey).

## The Council engine (decided by act2-1, 2026-12-15)
- **Positions for the Fourteen and Saint Oda's on the eight older decrees.** ARC §4.2 gives the rule ("the Fourteen: against anything that taxes land or helps the bank; Saint Oda's: for the Bread Dole and the Usury Cap, against Collectors' Licenses"). Extrapolated: the Fourteen oppose the Grain Levy (it taxes what their land grows) and Collectors' Licenses, and back the Usury Cap (their castles are pledged to the bank); they are undecided on the rest. Saint Oda's also opposes the Grain Levy (the almshouse buys bread) and the Act Against Strikes (Brune preaches for the porters). Reason: each follows a character's stated want, and none matters before a seat moves.
- **The Licensed Guilds Tax raises the license dues by 50% from year two** instead of adding a flat 10 silver a week on top of them. Reason: balance-long's open note. The dues already are the Treasury's weekly charge on guilds, so a decree that taxes guilds should raise that charge; a flat 10 meant nothing next to dues of 50 to 100 a week. Year one is unchanged.
- **The Hobbs lobby on the Answer with their usual weekly chance**, not a certain step every week. Reason: a certain step would undo every Treasury route that needs three steps, which ARC §7.1 counts as the cheapest route.
- **Facts the Council reads before a scene sets them** are registered now and listed in `PENDING_FACTS`, which the story checker doesn't count as unused. Reason: the engine and its tests need the levers now; the scenes that set them come in act2-2 to act2-5, and the Answer is set past the checker's 30 weeks. A test keeps the list honest.
- **Each answer moves the clocks' resting levels for good** (values in ARC §1.1). Reason: balance-long measured that a one-time change fades within a season; tuned per answer against ARC §8.3.

