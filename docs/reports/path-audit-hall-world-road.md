# Path audit: the hall, Varrow at large, On the road

_story-path-auditor, first run, on v0.19.1 (branch `claude/review-tools`). Threads `hall` (§12), `world` (§13) and `road` (§14) of `docs/reports/story-paths.md`._

## Tool summary lines

- `npm run paths`: story paths: 14 threads, 63 scenes, 835 routes, 286 outcomes, 205 combinations (39 unseen in 400 games); 0 routes end without closing; 352 KB
- `npm run story`: violations: 0; unreached: 0; read-never-set: none; never-set: none
- After the fixes: the same lines from both, `npx tsc --noEmit -p .` clean, `tests/story.test.ts` 5/5 passed.

## What was read

| Thread | Scenes | Routes | Paths (outcomes) | Combination groups (raw combinations) | Seen |
|---|---|---|---|---|---|
| 12 The hall | 7 | 18 | 7 | 1 (5760) | 400/400 |
| 13 Varrow at large | 3 | 7 | 3 | 1 (36) | 400/400 |
| 14 On the road | 10 | 39 | 11 (incl. both variants of 14.6) | 1 (5.25e6) | 400/400 |
| **Total** | **20** | **64** | **21** | **3** | — |

None of these scenes sets a fact, so every scene collapses to one path and each thread to one combination. The report writes out only the first route of each path, so the other 43 routes' details and results were read in the source (`events.ts`, `cast.ts`, `field.ts`), along with the effect handlers they rely on (`story/scenes.ts`, `people/legends.ts`, `people/members.ts`, `rivals/war.ts`).

The questions asked of these scenes: does the text fit every member and every state it can fire in, are the choices real, and does anything that matters get remembered.

## Findings, most severe first

### Major

**1. A Volunteer: a "kid, sixteen at most" can join as a Veteran of the Lost War.** Reported.
- Thread `hall`, Path 12.5.1. `src/engine/data/events.ts:734` (text), `src/engine/story/scenes.ts:256` (`freeRecruit` → `createMember`, `people/members.ts:24`).
- The recruit's traits are rolled from all twelve traits, `veteran` included: about a 13% chance (1/12 with one trait, 2/12 with two). Cassel Ford was 22 years ago. Mayne's scene then says "{first} and Mayne both fought at Cassel Ford" (`cast.ts:293`), and the Codex veteran entry unlocks from them.
- Why it matters: the player was just told the recruit is a child. A later scene says they fought in a war that ended before they were born.
- Fix (engine, for main): in `applyEventEffect`'s `freeRecruit` branch, when `sourceId === 'volunteer'`, drop `veteran` from the rolled traits and take its +2 off the wage. Cleaner: give `EventEffect` a `recruitExcludeTraits` list next to `recruitTrait`, and set `recruitTrait: 'lower_born'` while there, since the text says the kid is from the Lower Town.

**2. A Volunteer ignores the hall's room.** Reported.
- Thread `hall`, Path 12.5.1. `src/engine/data/events.ts:733` (condition only checks Lower Town ≥ 10), `scenes.ts:256`.
- "Take them in" adds a member even when the hall is full. Hiring is blocked at that point with "The hall is full (7 members). Expand the Great Hall." (`actions.ts:21`). The backers' recruits are only offered while there is room (`hallFull` in `backer-scenes.ts:19`, STORY.md §5e).
- Why it matters: the roster goes over the cap the player was told is a hard limit, which reads as a bug.
- Fix: add `living(s).length < rosterCap(s)` to the condition, as the backer scenes do. Or keep the scene and block "Take them in" with "The hall is full." so "Send them home" is the only choice.

### Minor

**3. Door scenes report outcomes nobody in the yard could know.** Reported.
- Thread `road`: Paths 14.1.1 (ford: "get across, soaked to the chest" / "drag them out half-drowned"), 14.3.1 ("By the second morning out, the riders are gone", "Isbet was waiting for them"), 14.6A/B.1 ("Your people get there first. The patron pays a bonus."), 14.9.1 ("Fenn writes to thank you"). `field.ts:53–54, 101–102, 110–111, 162–163, 171–172, 222`.
- STORY.md §5b and §5d say the guildmaster gives the last order at the door, and that there are no messengers and no arrival reports. These results are shown in the yard the moment the order is given, and they describe events days down the road. The race bonus is stated as paid before the job has been done.
- Why it matters: a careful player sees the bible's own rule broken in every door scene that has a check.
- Fix (owner's call, two options):
  - (a) Results say what was ordered ("The squad sets off to ford the river."), and the check's outcome appears in the squad's log and report. The `log` lines already carry it.
  - (b) Keep the current results as a convention and add one line to §5b: "A door choice's result shows how it turned out, as the squad will report it."
  - (a) is truer to the rule but takes away the immediate feedback on the check.

**4. Bad Nights: the Chaplain option counts a Chaplain who is away on an expedition.** Reported.
- Thread `hall`, Path 12.4.1. `events.ts:640`: `living(s)` includes members with status `mission`.
- "They talk until dawn" with a Chaplain who is three weeks down the Wenmouth road.
- Fix: test `x.status === 'idle'` (or the `homeMembers` rule in `scenes.ts:122`) instead of `living(s)`.

**5. Bad Nights can pick a member who never met the dead.** Reported.
- Path 12.4.1. `events.ts:633`: the member only needs `missions > 0`. Someone hired after the death who has since done one job "has slept badly since {dead} died".
- Fix: add `m.joinedWeek <= (dead.diedWeek ?? 0)` to the member predicate. `joinedWeek` exists on `Member`.

**6. A Matter of Wages: "I've bled for this guild" from a member with no contracts, and "Hobb's people" after the firm has closed.** Reported.
- Path 12.2.1. `events.ts:599–601`.
- The scene can pick a Greedy level-1 recruit with 0 missions. The count is dropped, but the claim stays. After both Hobbs die, `rivals.hobbs.active` is false and the firm has "closed its doors" (`war.ts:396`), yet the member still quotes Hobb's wages.
- Fix:
  - With 0 missions, use: `"I hear Hobb's people get two silver a week more than I get here."`
  - When the Hobbs are inactive, name the Ninth when `rivals.ninth.active`, or else use "the porters on the docks".
  - These are new text branches, so they are reported, not made.

**7. Hobb's People Are Packing ignores `isbet_pact`.** Reported.
- Thread `road`, 14.6B. `field.ts:144–181`.
- With a secret split of the river work agreed with Isbet, she still races the guild. "Raid their camp" costs only her attitude, with no word that you are cutting your partner's saddle girths.
- Why it matters: a story choice the player made in *The Copper Kettle* goes unacknowledged at the one door scene where Isbet appears.
- Fix (new branch, for main): add an `[IF isbet_pact]` line to the opening: `He has a message from Isbet. She says this job is outside your arrangement.` Then either raise the raid's attitude cost or have a raid clear `isbet_pact`. The second changes what a choice does, so it is the owner's call.

**8. Watched: the premise assumes people are waiting at every job.** Reported (the deserter half is fixed, see 13).
- Path 14.3.1. `field.ts:88, 101, 113`.
- Riders "warn whoever is waiting at the job", and "the enemy will get no warning". Jobs whose dangers are marsh hogs, a pike, trolls or the weather also draw this scene (`member: onRoad`).
- Fix: limit the scene to contracts whose tags include people (`thugs`, `soldiers`, `guards`, `crowd`, `warded`). That is a condition change, so it is for main.

**9. A Page in the Roll is remembered by nothing.** Reported.
- Path 12.6.1. `cast.ts:743–770`.
- Hanging the names costs 15 silver and gives Jory +10. Striking them through gives Jory −10. Neither sets a fact. Later deaths are never added to the board, and the first death's choice is never mentioned again.
- Why it matters: this is the one scene about how the guild remembers its dead, and the answer has no echo.
- Fix: set a fact (`roll_names_hung` / `roll_struck`). Have Jory's "In the hall" remark after a later death read it: `Jory adds {dead}'s name to the board in the hall.` / `Jory strikes {dead}'s page through.` This needs a new fact, so it is reported.

**10. A Letter from Home: every member's mother lives in Harrowmere.** Reported.
- Path 12.3.1. `events.ts:621`.
- The text is the same for every member, including Lower Town Born recruits and the Lower Town volunteer. The scene can fire again for the same member (cooldown 12, no once-per-member rule). "Give them time off" sends them to Harrowmere and back with no time away from work.
- Fix: drop the place ("Their mother is ill, and the physician wants paying…") and change the time-off result to "They go home to see their mother…". Alternatively, have `lower_born` members' mothers live in the Lower Town. Also make the scene once per member.
- The plain-words session has just edited this line (`the lake town of Harrowmere`), so it was left to them and main.

### Fixed

**11. A Name in the Streets: the signature result fitted only half the signatures.** Fixed.
- Path 12.7.1, node `signature`. `cast.ts:830`.
- "The newer members start copying {first}." was shown for *Worth the fee* (patrons pay more) and *Draws a crowd* (renown on success), which nobody can copy.
- `The newer members start copying ${first(m)}.` → ``Jory writes it in the roll: ${SIGNATURES[id].name}.`` This matches the epithet step's result.

**12. Bad Nights: "Tell them to toughen up" claimed a result that happens 40% of the time.** Fixed.
- Path 12.4.1. `events.ts:644`.
- The Brave trait from an event is a 40% roll (`scenes.ts`: "traits from events are a coin flip"), but the result always said they were "the first one up for drill". When the trait lands, the engine already adds "{first} is now Brave."
- `"They take it badly. A few days later they're the first one up for drill."` → `'They take it badly.'`

**13. A Deserter at the Door: "deserted from the people they're going to fight" on jobs against animals or weather.** Fixed.
- Path 14.2.1. `field.ts:64`.
- The scene needs only an unrevealed hidden danger, and the pools include `beasts`, `swarm`, `trolls`, `swamp`, `rough`, `cold` and `plague`.
- `He says he deserted from the people they're going to fight, and he'll tell them what he knows for a price.` → `He is a deserter who has just come back along that road, and he'll tell them what is waiting at the job for a price.`
- This fits every danger, and it fits the bible's deserters from the Ninth working the roads (§5d).

**14. A Deserter at the Door: the failure cost was missing from the detail.** Fixed. `field.ts:72`.
- `Guile check (…). Success reveals everything for free.` → `… Failure: Heat +2.` This is the effect `failEffects` already applies.

**15. Watched: "Lose them in the hills" on the Saltfens, the coast road and Harrowmere.** Fixed. `field.ts:105, 108`.
- The scene fires for any overland site. Only Drover's Road and the Kell mines are hill country.
- Label `Lose them in the hills` → `Lose them on the road`.
- Log `They lost the riders who followed them out of town somewhere in the hills.` → `They lost the riders who followed them out of town.`

**16. A Volunteer: the detail line left out Lower Town +2.** Fixed. `events.ts:736`.
- `A free recruit joins` → `A free recruit joins. Lower Town +2`. This is the effect the choice already applies.

**17. A Volunteer: "They leave to try Hobb & Daughters instead" after the firm has closed.** Fixed. `events.ts:735–737`.
- `choices` is now `(s) => [...]`. The result reads `s.rivals.hobbs?.active`: when the Hobbs are active, the old line; otherwise `They leave to look for work on the docks instead.` This follows the precedent of `vets_comrade` (`backer-scenes.ts:196, 221`).
- Text only: no effect, id or fact changed.

### Notes (no defect)

**18. Always-right or near-free options.**
- *A Petition at the Gate*: 6 supplies for Lower Town +4 and Renown +1, against Lower Town −1. Over a game it fires many times, always the same widow story.
- *A Letter from Home*: 20 silver for loyalty +20 and morale +10.
- *A Local Guide*: 25 silver for fatigue −15 and fights 6% easier.
- *Fresh Tracks*: fatigue +10 for a full reveal and easier fights.
- Each is a cheap buy that is right whenever it can be afforded. Raising the cost or adding a downside is a balance call (`balance-reviewer`). *A Treasury Writ* and *The Crown's Wagons* are good, real choices.

**19. A Wounded Carter: the bandit news pays nothing.**
- The carter says bandits overturned his wagon a mile out on the squad's road. Neither choice adds or removes a danger, so the warning is a question that doesn't pay off (§7).
- Fix if wanted: "Help him" could also reveal one hidden tag, or "Leave him" could add `rough`.

**20. These three threads carry no story state.**
- No scene in them sets a fact, so each thread's combinations table has one row. The two door scenes that pay off Act I (*The Crown's Wagons*, *A Treasury Writ*) and the cold Isbet line are the only places these threads read the story.
- The one decision worth keeping is the roll of the dead (finding 9).

## Tool issues

1. **Impossible "not" variants on trigger facts.** §14.9 and §14.10 are headed "One of: `silver_abandoned` / not `silver_abandoned`" (and the same for `fenn_ally`). Each scene's `member` predicate requires that fact (`field.ts:214, 237`), so the "not" side can never fire. The tool should drop a value that the scene's own trigger rules out, as it does for 14.6, where both values are possible.
2. **Queued scenes' triggers are not shown.**
   - §13.3 `ninth_colours` shows only "needs alive: Captain Rufus Mayne". The real gate (`story/scenes.ts:72`) also needs the colors brought home last week and still in goods, `ninth_active`, the Ninth's feud below open war, and the scene not yet fired.
   - §12.7 `legend_named` says only "see source". It is queued from `pendingLegends` (`scenes.ts:64–66`).
   - The tool could print a hand-written trigger note for each entry in `QUEUED_EVENTS`.
3. **Nested template branches render with stray spaces.** §12.2's opening shows `contract[IF m.missions > 1] s [END] [END]`, which would read "contract s" if taken literally. The source is `contract${m.missions > 1 ? 's' : ''}`. The resolver pads inline branches with spaces, so a one-letter suffix looks like a word.
4. **Fact-free scenes hide all but one route.** When a scene sets no fact, every choice collapses into one path, and only the first route is scripted. The other routes appear as bare labels, with no detail line, check, effect or result text. In these three threads that hid 43 of 64 routes, including every failure text: the auditor had to read them from source. Writing every route out when there is only one path (or listing each route's detail and result in one line) would make the report enough on its own for these threads.

## Counts

| Severity | Found | Fixed | Reported |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 2 | 0 | 2 |
| Minor | 15 | 7 | 8 |
| Note | 3 | — | 3 |
| **Total** | **20** | **7** | **13** |

Tool issues: 4.

Files changed: `src/engine/data/events.ts`, `src/engine/data/cast.ts`, `src/engine/data/field.ts`. No ids, facts, effects or numbers changed. No canon wording in `docs/STORY.md` changed, so the bible needs no update.
