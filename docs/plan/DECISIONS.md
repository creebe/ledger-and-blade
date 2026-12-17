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


## Act II part A, the Crown's numbers (decided by act2-2, 2026-12-15)
- **The Treasury's count pays Influence +1 on success, not Intel +2 and Fenn +10** (ARC scene 31). Fenn +5 comes when the guild takes the job. Reason: a story contract's outcome can only move standing, clocks, Heat, Renown, Influence and the loan; adding Intel and attitudes to contract outcomes for one job would be a new mechanic. Influence is what the Crown's Answer spends, so the count still feeds the vote, and its main payoff, a point of Fenn's trust, is unchanged.
- **The first call in version A works like version B** (scene 32). After `bank_paid_loan`, keeping quiet pays nothing, because silence is what the bank paid 200 silver of the loan for. ARC stated this only for version B. Reason: the same favor can't be paid for twice; it keeps the two versions consistent.
- **A fact whose scene payoff comes in a later act gets a street-talk line or a Jory remark now**, saying what the choice set in motion (for example "Jory reminds you that the guild promised Vorn to back the sale"). Reminders of promises stop after the vote (week 72). Reason: CLAUDE.md asks for no unused facts, and "Story choices should matter later (react to what the player did)". A reminder of a standing promise tells the player something they need, and the later scene stays the real payoff.
- **`vets_owed` is a new fact, set in *The Old Soldiers' Half Year* when the guild refuses the old soldiers their money.** Reason: ARC's scene 34 reads whether the guild paid back what it owed, and nothing recorded that.
- **Orme's convoy has no fact of its own.** The Act III convoy contract reads `orme_votes_bought` without `orme_refused` or `orme_job_refused` (the 150-silver version has no convoy). Reason: one fewer fact that nothing reads yet; the condition is exact.
- **Marta doesn't ask her question while the Hobbs are at open war with the guild** (feud stage 2 or more), or after the firm has closed. Reason: asking an enemy at war for advice contradicts the war; scene 53 already needs 33 to have fired.
- **The backers' second beats wait for *The Crown Can't Pay*** (`after` includes `fenn_numbers`). Reason: each one is about next summer's vote, which Fenn introduces.
- **Wren as a war leader, and `afterLeaderDies` setting `hobbs_isbet`, wait for act2-5** (ARC M11). Reason: both only matter after scene 53, and `hobbs_isbet` would have no reader before then.
- **Terms the plain-words reviewer introduced:** "the Crown's Answer" is named by Fenn in scene 31 as the vote's name; the bonded stores are "the warehouses on the river Quays"; the Hobbs "work for the bank" (not "the bank's retainer"). Scene 34's title is *The Old Soldiers Offer to Fight*.
- **The bank's offer comes only before Vorn's scene** (*An Offer from the Bank*: before week 42 and before *The Next Treaty*), and its Accept line says Vorn will call the favor in. Reason: the systems reviewer found a player could take Vorn's silver and then sell the bank the same favor afterwards, which the first-call decision above rules out.
- **Act II part A's scenes have last weeks** (Fenn 48, Vorn 42, Marta 60, the backers 60). Reason: a story beat stays ready after its window, so old saves would otherwise get "next summer's vote" scenes after the vote.
- **Choices whose payoff comes in a later act say what the guild keeps, not what it will be able to do** (Vorn's "decide later": "The guild keeps what she said and can use it later"). Reason: a detail line must not promise a mechanic that isn't built yet; act2-3's braid is the payoff.

## Act II part B, the Council (decided by act2-3, 2026-12-16)
- **A story contract's outcome can move Council seats and characters' attitudes** (`successStory` / `failStory` on a template, applied on return, at the door and on expiry). Reason: ARC's seat money (38) moves the bank's seats and Aske's attitude on success; act2-2 had to trade Fenn's attitude for Influence because contracts couldn't, and the same work-around would have dropped the scene's point. Seats bought after the Answer is posted join the count at once.
- **The strike scene fires for every guild; without `met_dagny` it is a report with Continue** (ARC said a dispatch). Reason: the same week and the same facts either way, and the path tools see it. `met_dagny` is set in nearly every game since v0.19.4.
- **Dagny still asks a guild that refused her in Act I, coldly** (ARC's open question on `!dagny_refused`). Reason: Act I's pattern for Dagny is cold openings, not silence ("I'm asking anyway"); the strike is the Lower Town's lever on the Answer and every guild should get it.
- **Coster's scene fires after `coster_squeezed` too**: the guild catches him selling the votes, he doesn't offer them (ARC's open question). Owning him costs no Heat after `coster_ledger`, whether the guild leaned on him or sold the page to Vorn. Reason: the facts can't tell those two apart, and either way Coster knows the guild has had his page.
- **The lender needs one lobby step before it votes to stop paying, even when Orme or Coster bring its seats to the guild** (act2-2's open item). Reason: "the lender holds Crown paper too" is why it takes two steps without them; Orme's votes otherwise made stopping payment free for the merchant start.
- **Breaking the promise to Vorn costs Ostrander's −25 (was −20), and backing no answer by the vote also breaks it** (act2-2's open item). Reason: +100 silver for −10 net made breaking it cheap, and never declaring kept the promise without arguing for anything.
- **The braid offers only the moves that would change a seat's vote**, each with the count after it; without a declared answer it offers only the moves that stop a seat voting; none of the four people's moves (Dagny, Brune, Aske, Vorn's words) is offered to a guild backing the sale. Departures from ARC §1.7's conditions: Dagny's move needs `dagny_friend` without `dagny_refused`, and `strike_joined` alone doesn't offer it (the picket already gives the guild the Lower Town except a tax, which the move can't change either); Aske's move isn't offered after `fourteen_out` (she bought the seats without the guild and owes it nothing); Vorn's words need Ostrander's seated and still voting. Reason: "No false choices" (ARC §7.4), and the guild can't declare in the week of the vote. In scene 42, *Hear us out* is hidden after `fenn_ally`, since the seat at the Treasury's table already makes moving the Treasury one step.
- **Each braid move sets a fact** (`gallery_porters`, `brune_spoke`, `aske_spoke`, `vorn_words_read`, `aldermen_paid`; exclusive), read by a street-talk line after the vote. Reason: the move is the guild's last act of the year; scene 56 and Act III can read it, and the path tools can follow it.
- **Joining the strike takes city work off the board for two weeks, and Dagny +10.** Reason: ARC's "Varrow postings come off the board" is the picket's cost; a guild that stood with her earns Dagny's regard as breaking it costs it. The strike fund (`coop_fund_paid`) changes only her text.
- **The Act Against Strikes is on the agenda in year two until the strike has happened.** Reason: act2-1 kept it off until the strike existed; after the strike it has nothing to act on this act.
- **The war watch item: a contested job costs 8 feud from year two (9 in year one).** Diagnosis (300 careful games): 74 of 76 first wars by week 144 were with the Ninth, 58 of them in year 3. From year two the guild out-earns every rival, so each sits at full aggression and its weekly resentment holds the feud near 17; the four or so jobs a year the guild beats the Ninth to (+9 each) carried it past 60. At 8, war by week 144 is 16.9% in 1,000 careful games (target at most 20%); year one is unchanged. Reason: the smallest change that meets ARC §8.4 without touching the year-one targets; act3-1's company, which contests fighting work, should be measured against it.
- **The lender's clerk who brings Coster's letter is unnamed**, and no other new names were added. Reason: a one-scene messenger needs no name (DECISIONS, "Names").
