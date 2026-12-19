// The Council of Varrow: decrees, who backs them, and what they change.
// activeMods() is pure (types and data only) so world/turn code can read it
// without import cycles.
import type { AnswerId, ClockId, CouncilFaction, FactionId, GameState, SeatHolder, Stance } from '../core/types';
import { CLOCK_REST, LATER_YEARS_FROM } from '../core/tuning';
export type { Stance };

/** The nine seats at the start of every campaign (ARC §4.2). Seats then live in `council.seats`. */
export const START_SEATS: Record<CouncilFaction, number> = { exchequer: 3, weighhouse: 2, ostranders: 2, lowertown: 2 };
/** The order seat-holders are listed and counted in. */
export const HOLDER_ORDER: SeatHolder[] = ['exchequer', 'weighhouse', 'ostranders', 'lowertown', 'fourteen', 'oda', 'mudlarks', 'guild', 'vacant'];
export const SEAT_NOTE: Record<SeatHolder, string> = {
  exchequer: 'Crown officers',
  weighhouse: 'Merchant aldermen',
  ostranders: 'Seats bought with debt',
  lowertown: 'Porters and trades',
  fourteen: 'The noble families who founded the city',
  oda: 'The hospital church by the river gate',
  mudlarks: 'River scavengers and smugglers',
  guild: 'Seats your guild votes',
  vacant: 'They don\'t vote',
};

export interface DecreeMods {
  supplyPrice?: number; // multiplier
  duesRate?: number; // multiplier on the guild's license dues (year two on)
  prices?: number; // multiplier on all market prices
  loanRate?: number; // multiplier on the guild's loan interest
  clocks?: Partial<Record<ClockId, number>>; // weekly drift while active
  heatDecay?: number; // extra heat lost per week
  upkeep?: number; // extra weekly cost for the guild
  rewardPatron?: Partial<Record<FactionId, number>>; // contract pay multiplier by patron
  shadyReward?: number; // multiplier on smuggling/heist pay
  shadyHeat?: number; // multiplier on heat from shady work
}

export interface DecreeDef {
  id: string;
  title: string;
  sponsor: CouncilFaction;
  text: string;
  effects: string[]; // what happens if it passes (player-facing)
  /** every faction's first stance; missing = undecided. The Fourteen and Saint Oda's vote only once seated. */
  positions: Partial<Record<FactionId, Stance>>;
  weight: (s: GameState) => number; // how likely it is to reach the agenda
  /** whether it can reach the agenda at all (default: always) */
  available?: (s: GameState) => boolean;
  /** a ruling that lasts for good once passed, instead of a season in force */
  lasting?: boolean;
  /** a vote about the Crown's debt: Ostrander's seats abstain after An Audit of the Bought Seats */
  debt?: boolean;
  mods?: DecreeMods;
  /** from year two these replace `mods` and `effects` (the Licensed Guilds Tax raises the license dues instead) */
  modsLater?: DecreeMods;
  effectsLater?: string[];
  once?: Partial<Record<ClockId, number>>; // immediate clock change on passing
  onceHeat?: number;
}

export const DECREES: DecreeDef[] = [
  {
    id: 'grain_levy',
    title: 'The Grain Levy',
    sponsor: 'exchequer',
    text: 'A tax on every sack of grain entering Varrow, paid straight to the debt.',
    effects: ['Supplies cost 30% more.', 'Late payments fall every week.', 'Unrest rises every week.'],
    positions: { exchequer: 1, weighhouse: 0, ostranders: 1, lowertown: -1, fourteen: -1, oda: -1 },
    debt: true,
    available: (s) => s.week < ANSWER_SETTLED_FROM,
    weight: (s) => 1 + s.clocks.arrears / 40,
    mods: { supplyPrice: 1.3, clocks: { arrears: -1, unrest: 0.6 } },
  },
  {
    id: 'debasement',
    title: 'Less Silver in the Penny',
    sponsor: 'exchequer',
    text: 'Melt the coinage down and strike it lighter, so the Crown can pay its debts in thinner silver.',
    effects: ['Late payments −10 at once.', 'Coin Trust −15 at once, so market prices rise.'],
    positions: { exchequer: 1, weighhouse: -1, ostranders: -1, lowertown: 0, fourteen: 0, oda: 0 },
    debt: true,
    available: (s) => s.week < ANSWER_SETTLED_FROM,
    weight: (s) => (s.clocks.arrears > 40 ? 1.5 : 0.6),
    once: { arrears: -10, cointrust: -15 },
  },
  {
    id: 'collectors_license',
    title: "Collectors' Licenses",
    sponsor: 'ostranders',
    text: 'Licensed collectors may enter homes and workshops to seize pledged goods, with the watch standing by.',
    effects: ["Ostrander's contracts pay 25% more.", 'Leverage rises every week.', 'The Lower Town hates it.'],
    positions: { exchequer: 0, weighhouse: 1, ostranders: 1, lowertown: -1, fourteen: -1, oda: -1 },
    weight: (s) => 0.8 + s.clocks.leverage / 50,
    mods: { rewardPatron: { ostranders: 1.25 }, clocks: { leverage: 0.5, unrest: 0.3 } },
  },
  {
    id: 'usury_cap',
    title: 'The Usury Cap',
    sponsor: 'lowertown',
    text: 'Interest on any loan in Varrow is capped at one silver in twenty a year.',
    effects: ["Your loan's interest is halved.", 'Leverage grows more slowly.', "Ostrander's opposes it."],
    positions: { exchequer: 0, weighhouse: -1, ostranders: -1, lowertown: 1, fourteen: 1, oda: 1 },
    weight: (s) => 0.6 + s.clocks.unrest / 60,
    mods: { loanRate: 0.5, clocks: { leverage: -0.3 } },
  },
  {
    id: 'martial_law',
    title: 'Martial Law on the Docks',
    sponsor: 'exchequer',
    text: 'Curfew below the walls, soldiers at the river chain, and searches without warrant.',
    effects: ['Heat falls 2 faster each week.', 'Smuggling and heists pay 30% more, but draw twice the Heat.', 'Unrest +5 at once.'],
    positions: { exchequer: 1, weighhouse: 1, ostranders: 0, lowertown: -1, fourteen: 0, oda: 0 },
    weight: (s) => (s.clocks.unrest > 40 ? 1.6 : 0.5),
    mods: { heatDecay: 2, shadyReward: 1.3, shadyHeat: 2 },
    once: { unrest: 5 },
  },
  {
    id: 'guild_tax',
    title: 'The Licensed Guilds Tax',
    sponsor: 'exchequer',
    text: 'Every licensed guild, yours included, pays a weekly due toward the debt.',
    effects: ['Your guild pays 10 silver a week.', 'Late payments fall a little every week.'],
    positions: { exchequer: 1, weighhouse: -1, ostranders: 1, lowertown: 0, fourteen: 0, oda: 0 },
    debt: true,
    weight: (s) => 0.7 + s.clocks.arrears / 80,
    mods: { upkeep: 10, clocks: { arrears: -0.5 } },
    // from year two the Treasury already charges license dues: the tax raises them instead of adding a flat fee
    modsLater: { duesRate: 1.5, clocks: { arrears: -0.5 } },
    effectsLater: ['Your license dues are 50% higher.', 'Late payments fall a little every week.'],
  },
  {
    id: 'bread_dole',
    title: 'The Bread Dole',
    sponsor: 'lowertown',
    text: 'The Crown buys grain and hands out a loaf a day in the Lower Town.',
    effects: ['Supplies cost 15% less.', 'Unrest falls every week.', 'Late payments rise every week.'],
    positions: { exchequer: -1, weighhouse: -1, ostranders: -1, lowertown: 1, fourteen: 0, oda: 1 },
    weight: (s) => 0.5 + s.clocks.unrest / 40,
    mods: { supplyPrice: 0.85, clocks: { unrest: -1, arrears: 0.5 } },
  },
  {
    id: 'toll_relief',
    title: 'Toll Relief on the River',
    sponsor: 'weighhouse',
    text: "Buy back the river tolls from Ostrander's, with Crown land as payment.",
    effects: ['Market prices fall 10%.', 'Leverage falls and late payments rise every week.'],
    positions: { exchequer: 0, weighhouse: 1, ostranders: -1, lowertown: 1, fourteen: 0, oda: 0 },
    weight: () => 0.8,
    mods: { prices: 0.9, clocks: { leverage: -0.6, arrears: 0.4 } },
  },
  // ---- Act II (docs/design/ARC.md §1.4): these join the pool in year two ----
  {
    id: 'seat_audit',
    title: 'An Audit of the Bought Seats',
    sponsor: 'lowertown',
    text: "Ostrander's took its two Council seats from an alderman who owed it money. The audit asks whether a lender may vote on the debts owed to it.",
    effects: ["From then on, Ostrander's seats don't vote on the Crown's debt, including the Crown's Answer to the bank."],
    lasting: true,
    positions: { exchequer: 0, weighhouse: 0, ostranders: -1, lowertown: 1, fourteen: 1, oda: 0 },
    available: (s) => s.week >= LATER_YEARS_FROM && (s.council.seats.ostranders ?? 0) > 0 && !s.flags.seat_audit_passed,
    weight: (s) => 0.6 + s.clocks.leverage / 80,
  },
  {
    id: 'combination_act',
    title: 'The Act Against Strikes',
    sponsor: 'weighhouse',
    text: 'Porters and tradesmen who stop work together can be fined or jailed.',
    effects: ['Strikes are unlawful while it is in force: a guild that joins one draws more Heat.', 'Unrest +4 at once.'],
    positions: { exchequer: 1, weighhouse: 1, ostranders: 1, lowertown: -1, fourteen: 0, oda: -1 },
    // it is about the porters' strike (The Porters Stop Work, weeks 58–64): on the agenda in year two until the strike has happened
    available: (s) => s.week >= LATER_YEARS_FROM && s.week < ANSWER_SETTLED_FROM && s.eventWeeks?.dagny_strike === undefined,
    weight: (s) => 0.4 + s.clocks.unrest / 80,
    once: { unrest: 4 },
  },
  {
    id: 'crown_mills',
    title: 'Sale of the Crown Mills',
    sponsor: 'ostranders',
    text: "The Crown sells its river mills to Ostrander's and pays the price to the debt.",
    effects: ['Leverage +6 at once.', 'Market prices fall 5%: the bank runs the mills well.', 'When the Council votes this summer on how the Crown answers the bank, the Treasury will lean toward selling what the Crown owns.'],
    positions: { exchequer: 0, weighhouse: 1, ostranders: 1, lowertown: -1, fourteen: -1, oda: 0 },
    debt: true,
    // a sale happens once
    available: (s) => s.week >= LATER_YEARS_FROM && s.week < ANSWER_SETTLED_FROM && !s.council.history.some((h) => h.id === 'crown_mills' && h.passed),
    weight: (s) => 0.5 + s.clocks.arrears / 100,
    mods: { prices: 0.95 },
    once: { leverage: 6 },
  },
  {
    id: 'war_levy',
    title: 'The Chain Levy',
    sponsor: 'exchequer',
    text: 'Every licensed guild pays toward taking the river chain back from the bank.',
    effects: ['Your guild pays 15 silver a week.', "The Crown's side at the river chain is stronger."],
    positions: { exchequer: 1, weighhouse: -1, ostranders: -1, lowertown: 0, fourteen: 1, oda: 0 },
    debt: true,
    // Act III only: it joins the pool once the river is closed (act3-2 opens it)
    available: () => false,
    weight: () => 1,
    mods: { upkeep: 15 },
  },
];

/** From the week after the Crown's Answer, the Answer has settled the grain levy and the penny (ARC §1.4). */
export const ANSWER_SETTLED_FROM = 73;
/** Decrees the Crown's Answer replaces: if one is in force when the Answer passes, it ends. */
export const ANSWER_REPLACES = ['debasement', 'grain_levy', 'toll_relief'];

export const DECREE_BY_ID: Record<string, DecreeDef> = Object.fromEntries(DECREES.map((d) => [d.id, d]));

/** A decree's modifiers this week (some change from year two). */
export const decreeMods = (s: GameState, d: DecreeDef): DecreeMods => (s.week >= LATER_YEARS_FROM && d.modsLater ? d.modsLater : d.mods) ?? {};
/** What a decree does, as the player reads it this week. */
export const decreeEffects = (s: GameState, d: DecreeDef): string[] => {
  const lines = s.week >= LATER_YEARS_FROM && d.effectsLater ? d.effectsLater : d.effects;
  // after the Crown stops paying, Late payments stays at 100: lines about it no longer apply
  return s.flags?.answer_default ? lines.filter((l) => !/late payments/i.test(l)) : lines;
};

/** The guild pays and takes pennies by count (scene 50): its suppliers charge 10% more through the end of year two. */
export const PENNIES_BY_COUNT_PRICE = 1.1;
export const PENNIES_BY_COUNT_UNTIL = 96;

/** All modifiers in force: decrees, the Crown's Answer once it has passed, and the guild's own choices after it. */
export function activeMods(s: GameState): DecreeMods[] {
  const mods = (s.council?.active ?? []).filter((a) => a.untilWeek >= s.week).map((a) => (DECREE_BY_ID[a.id] ? decreeMods(s, DECREE_BY_ID[a.id]) : {}));
  const answer = passedAnswer(s);
  if (answer && s.week <= ANSWER_LASTS_UNTIL) mods.push(ANSWERS[answer].mods);
  if (s.flags?.pennies_by_count && s.week <= PENNIES_BY_COUNT_UNTIL) mods.push({ supplyPrice: PENNIES_BY_COUNT_PRICE });
  return mods;
}

export function modProduct(s: GameState, key: 'supplyPrice' | 'prices' | 'loanRate' | 'shadyReward' | 'shadyHeat' | 'duesRate'): number {
  return activeMods(s).reduce((p, m) => p * (m[key] ?? 1), 1);
}

export function modSum(s: GameState, key: 'heatDecay' | 'upkeep'): number {
  return activeMods(s).reduce((t, m) => t + (m[key] ?? 0), 0);
}

// ---- The Crown's Answer (docs/design/ARC.md §1.1, M2) ----

export interface AnswerDef {
  id: AnswerId;
  /** the plain phrase the player sees (never "debasement" or "repudiation") */
  label: string;
  who: string; // who pays
  /** one-time clock changes when it passes */
  once: Partial<Record<ClockId, number>>;
  /** lasting modifiers, through Act III */
  mods: DecreeMods;
  /** how far it moves each clock's resting level for good, so its effect lasts (balance-long's note) */
  rest: Partial<Record<ClockId, number>>;
  effects: string[]; // player-facing
}

/** The Answer's lasting modifiers run through Act III. */
export const ANSWER_LASTS_UNTIL = 144;

export const ANSWERS: Record<AnswerId, AnswerDef> = {
  sell: {
    id: 'sell',
    label: 'Sell what the Crown still owns',
    who: "The Crown. It sells the chain house that works the river chain, the Crown mills, the Treasury's buildings on Quay Street and one of the Treasury's Council seats.",
    once: { arrears: -35, leverage: 15 },
    mods: { rewardPatron: { ostranders: 1.15 } },
    rest: { leverage: 10 },
    effects: ['Late payments −35 and Leverage +15 at once.', "One of the Treasury's seats goes to Ostrander's.", "Ostrander's contracts pay 15% more."],
  },
  tax: {
    id: 'tax',
    label: 'Tax every household in Varrow',
    who: 'Mostly the Lower Town.',
    once: { arrears: -25, unrest: 15 },
    mods: { supplyPrice: 1.2, clocks: { unrest: 0.4 } },
    rest: { arrears: -5, unrest: 5 },
    effects: ['Late payments −25 and Unrest +15 at once.', 'Supplies cost 20% more.', 'Unrest rises every week.'],
  },
  debase: {
    id: 'debase',
    label: 'Put less silver in the penny',
    who: 'Everyone who holds pennies.',
    once: { arrears: -30, cointrust: -25 },
    mods: { clocks: { cointrust: -0.2 } },
    rest: { arrears: -5, cointrust: -12 },
    effects: ['Late payments −30 and Coin Trust −25 at once, so prices rise.', 'Coin Trust falls every week.'],
  },
  default: {
    id: 'default',
    label: 'Stop paying the bank',
    who: 'Whoever the bank collects from.',
    once: { cointrust: -10, leverage: 10 },
    mods: {},
    rest: { leverage: 10, cointrust: -8 },
    effects: ["Late payments go to 100 and stay there: the Crown makes no more payments.", 'Coin Trust −10 and Leverage +10 at once.', "Ostrander's members leave the Council: the bank's seats don't vote until the Council gives them away.", "Through year three, every other seat-holder leans one step against whatever Ostrander's backs in a decree."],
  },
};
export const ANSWER_IDS: AnswerId[] = ['sell', 'tax', 'debase', 'default'];
export const ANSWER_FACT = { sell: 'answer_sell', tax: 'answer_tax', debase: 'answer_debase', default: 'answer_default' } as const;

/** The Answer the Council passed, if it has voted. */
export function passedAnswer(s: GameState): AnswerId | undefined {
  return ANSWER_IDS.find((a) => s.flags?.[ANSWER_FACT[a]]);
}

/** A clock's resting level from year two: the base level, moved for good by the Answer that passed. */
export function clockRest(s: GameState, c: ClockId): number {
  const a = passedAnswer(s);
  return Math.max(0, Math.min(100, CLOCK_REST[c] + (a ? ANSWERS[a].rest[c] ?? 0 : 0)));
}
