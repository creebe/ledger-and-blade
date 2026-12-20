// The headline balance numbers, in one place. Change them here and run
// `npm run sim` (survival should stay about 65-75% for the careful bot) and
// `npm test` before committing. Content numbers (a contract's pay, a scene's
// costs) stay with that content in src/engine/data/, and per-building tables
// (training cost, reveal cost, upkeep) are in economy/buildings.ts.

// ---- Economy ----
/** Multiplier on every contract's base pay. */
export const REWARD_SCALE = 1.55;

/**
 * Pay for each week a contract's squad spends on the road (out and back), on top of the job's own pay.
 * It covers a small squad's wages and food for that week, so a far job pays more than a near one of the
 * same threat (playtest note 42: a 3-week Drover's Road job paid less than a 2-week Pellam one).
 */
export const ROAD_WEEK_PAY = 40;
/** Weekly upkeep of the hall before buildings. */
export const BASE_UPKEEP = 15;
/** Base price of one supply before season, market and decrees. */
export const SUPPLY_BASE = 3;
/** Share of an item's price you get back when selling it. */
export const SELL_RATE = 0.5;
/** Share of a material's price you get back when selling it. */
export const MATERIAL_SELL_RATE = 0.7;

// ---- Intel and Influence ----
/** Intel to learn a rival's plan for the week. */
export const INTEL_RIVAL_COST = 2;
/** Influence to court a faction (+6 standing). */
export const PETITION_COST = 3;
/** Influence to cool Heat by 12. */
export const HEAT_COST = 4;

// ---- Legends ----
/** Fame needed for each tier (Known, Renowned, Legendary). */
export const FAME_KNOWN = 20;
export const FAME_RENOWNED = 75;
export const FAME_LEGENDARY = 115;
/** A Legend also needs a long record, not just one lucky year. */
export const LEGEND_NEEDS = { level: 5, missions: 23 };

// ---- Guild wars ----
/** Feud level at which a rivalry becomes a feud, and then open war. */
export const FEUD_AT = 25;
export const WAR_AT = 60;
/**
 * How a feud moves on its own each week (see weeklyWar in rivals/war.ts).
 * A rival resents a guild that is catching up with it (FEUD_RESENT × its
 * aggression), and every grudge cools a little (FEUD_COOL) and fades in
 * proportion to its size (FEUD_DECAY). Left alone, a fully aggressive rival
 * settles at (FEUD_RESENT − FEUD_COOL) / FEUD_DECAY, about 17: below a feud.
 * What tips a rivalry into a feud, and a feud into war, is what the guild
 * does: contested jobs, operations, and the story.
 */
export const FEUD_RESENT = 1;
export const FEUD_COOL = 0.3;
export const FEUD_DECAY = 0.04;
/**
 * A stage, once reached, holds until the feud falls this far below its line, so
 * one contested job doesn't flip a rival into a feud and out again a week later.
 * A truce or tribute ends the stage at once.
 */
export const FEUD_HOLD = 6;
export const WAR_HOLD = 8;
/** Feud from each move a rival makes against you. Kept small so a feud can't feed itself into war. */
export const FEUD_THEIR_MOVE = 1;
/** Feud from beating a rival to a contested job. */
export const FEUD_CONTESTED = 9;
/**
 * The same from year two (act2-3). By then the guild out-earns every rival, so each sits at full
 * aggression and its weekly resentment alone holds a feud near 17. At 9 a win, the four or so jobs a
 * year the guild beats the Ninth to carried that feud into open war in a quarter of careful games by
 * week 144 (ARC §8.4: at most 20%). Year one keeps 9, so its feud and war rates are unchanged.
 */
export const FEUD_CONTESTED_LATER = 8;
/** The feud a contested job adds in a given week (shown before the choice, applied on return). */
export const contestedFeud = (week: number) => (week >= LATER_YEARS_FROM ? FEUD_CONTESTED_LATER : FEUD_CONTESTED);
/** Intel to search the hall for spies. */
export const SWEEP_COST = 3;

// ---- Years two to four ----
// Measured with `npm run sim:arc` (docs/handover/balance-long.md). Year one is untouched:
// every rule below starts in the first week of year two (a 47-week state hash matches main).
/** First week the later-year rules below apply (the first week of year two). */
export const LATER_YEARS_FROM = 49;
/**
 * License dues: from year two the Treasury, behind on the Crown's debt, charges
 * every licensed guild a weekly share of what it holds above a floor: its silver plus
 * the value of loot it hasn't sold. A guild with little pays nothing; a hoard costs the most. Treasury standing of
 * DUES_FRIENDLY_STANDING or more takes DUES_FRIENDLY_CUT off.
 */
export const DUES_RATE = 0.035;
export const DUES_FLOOR = 1000;
export const DUES_FRIENDLY_STANDING = 30;
/** Player text calls this cut "a quarter": change the text if it changes. */
export const DUES_FRIENDLY_CUT = 0.25;
/**
 * From year two the Debt clocks relax: each week a clock above its resting level
 * moves CLOCK_RELAX of the way back (Coin Trust relaxes from either side), so a
 * clock can swing but doesn't sit at its limit. Act II's Answer should move the
 * resting levels, not only the drift, or its effects fade within a season.
 */
export const CLOCK_RELAX = 0.06;
export const CLOCK_REST = { arrears: 50, leverage: 40, unrest: 45, cointrust: 40 } as const;
/** From year two Late payments rises by this much a week (in year one: 0.6, or 1.8 after the silver convoy was lost). */
export const ARREARS_LATER_DRIFT = 1.4;
/**
 * The Crown's payment day, the last week of each season from year two: it pays
 * if Late payments is below CROWN_PAYS_BELOW, else it misses.
 */
export const CROWN_PAYS_BELOW = 62;
export const CROWN_PAID = { arrears: -8, cointrust: 2 } as const;
export const CROWN_MISSED = { leverage: 4, unrest: 3 } as const;
