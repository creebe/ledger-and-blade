import type { ClockId, FactId, FactionId, RivalId } from '../core/types';

export interface FactionDef {
  id: FactionId;
  name: string;
  short: string;
  color: string;
  sigil: string;
  who: string;
  stance: string;
  perks: string;
}

export const FACTIONS: Record<FactionId, FactionDef> = {
  exchequer: {
    id: 'exchequer',
    name: 'The Treasury',
    short: 'Treasury',
    color: '#7a2e2e',
    sigil: '♛',
    who: "The Crown office that runs the realm's money and issues guild licenses. In practice, it runs the government.",
    stance: 'It will squeeze anyone to keep paying the bank without losing the realm.',
    perks: 'Holds your guild license. At −60 or below, the guild license is at risk. Heat falls faster when standing is high. From the second year, standing of 30 or more cuts your license dues by a quarter.',
  },
  weighhouse: {
    id: 'weighhouse',
    name: 'The lender',
    short: 'Lender',
    color: '#8a6a1f',
    sigil: '⚖',
    who: "Merchants who control the city's official scales and measures. They hold your guild's loan.",
    stance: "Divided. Some members act as Ostrander's local agents and profit from it.",
    perks: 'Better standing lowers market prices (up to 10%). Your loan is owed to them.',
  },
  ostranders: {
    id: 'ostranders',
    name: "Ostrander's",
    short: "Ostrander's",
    color: '#2e4a6b',
    sigil: '⛁',
    who: 'The foreign bank the realm owes. It has offices in Varrow and agents everywhere.',
    stance: "It wants the Debt paid, or the realm's property in its place.",
    perks: 'Pays the best for collection work. High standing makes the Lower Town hate you.',
  },
  lowertown: {
    id: 'lowertown',
    name: 'The Lower Town',
    short: 'Lower Town',
    color: '#4f6b3a',
    sigil: '⚒',
    who: "Varrow's laborers, porters and small trades, crowded below the walls.",
    stance: 'They pay the taxes that service the debt. They riot when Unrest gets too high.',
    perks: 'Better standing means cheaper and better recruits. The Unrest clock rises when they are angry.',
  },
  oda: {
    id: 'oda',
    name: "Saint Oda's",
    short: "Saint Oda's",
    color: '#3f6b6b',
    sigil: '✚',
    who: 'The hospital church by the river gate. It runs the almshouse and the fever ward.',
    stance: 'It preaches against usury, but it takes the bank\'s donations to pay for firewood.',
    perks: 'Better standing helps your wounded mend: +2 health a week at 20, +4 at 40.',
  },
  fourteen: {
    id: 'fourteen',
    name: 'The Fourteen',
    short: 'Fourteen',
    color: '#6b3f2e',
    sigil: '♜',
    who: 'The Fourteen, the noble families who founded Varrow. Their castles and estates are pledged to the bank as collateral for the Debt.',
    stance: 'They want to keep their land and their names. Some would pay the bank anything to do it. Others want the treaty torn up.',
    perks: 'At 25 or more, a family vouches for the guild: +1 Influence every four weeks. Their work often costs standing with Ostrander\'s.',
  },
  mudlarks: {
    id: 'mudlarks',
    name: 'The Mudlarks',
    short: 'Mudlarks',
    color: '#5a5a48',
    sigil: '⚓',
    who: 'River scavengers, fences and smugglers who work the mud flats below the toll chain at low tide.',
    stance: "They make their living by moving goods round the bank's toll chain.",
    perks: 'At 20 or more, supplies cost 10% less through the river market. At −25 or worse, things go missing from your stores.',
  },
};

/** Factions met during the story only appear once the guild knows them. */
const MET_FLAG: Partial<Record<FactionId, FactId>> = { oda: 'met_oda', fourteen: 'met_fourteen', mudlarks: 'met_mudlarks' };
export function factionKnown(s: { flags: Partial<Record<FactId, boolean>> }, f: FactionId): boolean {
  const flag = MET_FLAG[f];
  return !flag || !!s.flags[flag];
}

export const RIVALS: Record<RivalId, { name: string; short: string; who: string; color: string; sigil: string }> = {
  hobbs: {
    name: 'Hobb & Daughters',
    short: 'Hobb & Daughters want it',
    who: "A family firm of debt collectors on retainer to Ostrander's. Old Marta Hobb runs it with her three daughters, and the bank pays them very well.",
    color: '#5b3b5e',
    sigil: '⚔',
  },
  ninth: {
    name: 'The Ninth',
    short: 'Ninth want it',
    who: 'A royal regiment that fought at Cassel Ford. The peace treaty disbanded it, and it has worked as a free company since. Captain Rufus Mayne was a sergeant then.',
    color: '#4a4a5e',
    sigil: '⚑',
  },
  assay: {
    name: 'The Assay Office',
    short: 'Assay wants it',
    who: 'Licenses every reagent, focus and enchantment sold in Varrow, inspects workshops, and tests the silver in the silver penny. Master Assayer Corwin Plaice runs it.',
    color: '#6b6a2e',
    sigil: '⚗',
  },
};

export const CLOCKS: Record<ClockId, { name: string; description: string; bad: 'high' | 'low' }> = {
  arrears: { name: 'Late payments', description: 'How far behind the Crown is on its payments to the bank.', bad: 'high' },
  leverage: { name: 'Leverage', description: "How much of the realm Ostrander's owns, such as offices, tolls and castles.", bad: 'high' },
  unrest: { name: 'Unrest', description: 'How close the Lower Town is to open revolt.', bad: 'high' },
  cointrust: { name: 'Coin Trust', description: 'Whether people still trust the silver penny. When it falls, prices rise.', bad: 'low' },
};

export const REGIONS: Record<string, { name: string; travel: number; description: string }> = {
  varrow: { name: 'Varrow', travel: 0, description: 'The capital.' },
  drovers: { name: "Drover's Road", travel: 1, description: 'Cattle road through the hills east of the city.' },
  harrowmere: { name: 'Harrowmere', travel: 1, description: 'A lake town with an old bridge.' },
  kell: { name: 'Kell Mines', travel: 1, description: 'Silver workings in the northern hills, half of them flooded.' },
  saltfens: { name: 'The Saltfens', travel: 2, description: 'Marshes along the estuary. Rich in reagents, and fever is common.' },
  anselm: { name: 'Port Anselm', travel: 2, description: "The coast port where Ostrander's ships take on the Crown's silver." },
};
