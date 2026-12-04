// How each campaign begins: who paid for the guild license, and the state of Varrow
// on the day it was sealed. Rolled from the campaign seed, so a seed always
// gives the same start. The story stays the same; scenes react to the start.
import type { FactionId, GameState, ProfessionId } from '../core/types';

export type BackerId = 'veterans' | 'merchant' | 'coop' | 'college';

export interface Backer {
  id: BackerId;
  name: string;
  text: string;
  roster: { profession: ProfessionId; trait?: string }[];
  crowns: number;
  loan: number;
  supplies?: number;
  reagents?: number;
  standing?: Partial<Record<FactionId, number>>;
}

export const BACKERS: Record<BackerId, Backer> = {
  veterans: {
    id: 'veterans',
    name: 'Four old soldiers',
    text: 'Four soldiers from the lost war paid for your guild license with their back pay. You start with two veterans and a smaller loan. You also start with 5 more standing with the Treasury, the Crown office that issues guild licenses.',
    roster: [{ profession: 'vanguard', trait: 'veteran' }, { profession: 'skirmisher' }, { profession: 'marksman', trait: 'veteran' }, { profession: 'scout' }],
    crowns: 200,
    loan: 650,
    standing: { exchequer: 5 },
  },
  merchant: {
    id: 'merchant',
    name: 'A wool merchant',
    text: 'A wool merchant paid for your guild license. You start with more silver and a larger loan. The lender, the group of merchants who lent you the money, likes you: you start with 12 more standing there. The Lower Town, the poor district below the city walls, distrusts you: you start with 5 less standing there.',
    roster: [{ profession: 'vanguard' }, { profession: 'skirmisher' }, { profession: 'scout' }, { profession: 'envoy' }],
    crowns: 420,
    loan: 1000,
    standing: { weighhouse: 12, lowertown: -5 },
  },
  coop: {
    id: 'coop',
    name: 'Lower Town porters',
    text: 'The porters and small traders of the Lower Town, the poor district below the city walls, paid for your guild license. You start with extra supplies and 15 more standing in the Lower Town. You start with 8 less standing with the Treasury, the Crown office that issues guild licenses.',
    roster: [{ profession: 'vanguard', trait: 'lower_born' }, { profession: 'skirmisher', trait: 'lower_born' }, { profession: 'envoy' }, { profession: 'scout' }],
    crowns: 240,
    loan: 750,
    supplies: 55,
    standing: { lowertown: 15, exchequer: -8 },
  },
  college: {
    id: 'college',
    name: 'Two expelled Arcanists',
    text: 'Two Arcanists, who are spellcasters, paid for your guild license after the college of magic expelled them over a fire. You start with an Arcanist, a Chaplain and spare reagents for spells. The Assay Office, which licenses magic in the city, has a record of the fire.',
    roster: [{ profession: 'arcanist' }, { profession: 'chaplain' }, { profession: 'vanguard' }, { profession: 'scout' }],
    crowns: 300,
    loan: 800,
    reagents: 6,
  },
};

export type CircumstanceGroup = 'debt' | 'market' | 'politics' | 'rivals';

export interface Circumstance {
  id: string;
  group: CircumstanceGroup;
  title: string;
  text: string;
  apply: (s: GameState) => void;
}

const decree = (s: GameState, id: string) => s.council.active.push({ id, untilWeek: 12 });

export const CIRCUMSTANCES: Circumstance[] = [
  // ---- the Debt ----
  {
    id: 'coin_crisis',
    group: 'debt',
    title: 'Prices start high',
    text: "Traders don't trust the Crown's coins. Everything in the shop and market starts about 15% more expensive than usual.",
    apply: (s) => void (s.clocks.cointrust = 40),
  },
  {
    id: 'near_riot',
    group: 'debt',
    title: 'Unrest starts high',
    text: 'The Lower Town, the poor district below the city walls, is angry. Unrest starts high, so a riot can come early.',
    apply: (s) => void (s.clocks.unrest = 46),
  },
  {
    id: 'bank_grip',
    group: 'debt',
    title: 'The bank starts strong',
    text: "The Crown is behind on its payments to Ostrander's, the foreign bank it owes. Late payments start high, and the bank starts closer to taking control of the city.",
    apply: (s) => {
      s.clocks.leverage = 40;
      s.clocks.arrears = 40;
    },
  },
  {
    id: 'quiet_spring',
    group: 'debt',
    title: 'The city starts calm',
    text: 'The Crown is nearly up to date on its payments to the bank, and the streets are calm. Late payments and unrest both start low.',
    apply: (s) => {
      s.clocks.arrears = 22;
      s.clocks.unrest = 24;
    },
  },
  // ---- the market ----
  {
    id: 'iron_short',
    group: 'market',
    title: 'Iron is scarce',
    text: 'The ironworks are idle. Iron costs 50% more for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, iron: 1.5 }),
  },
  {
    id: 'reagent_glut',
    group: 'market',
    title: 'Reagents are cheap',
    text: 'The Saltfens marshes had a good harvest of reagents, the ingredients for spells. Reagents cost 30% less for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, reagents: 0.7 }),
  },
  {
    id: 'grain_dear',
    group: 'market',
    title: 'Supplies cost more',
    text: 'The harvest was poor. Supplies cost 25% more for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, supplies: 1.25 }),
  },
  {
    id: 'timber_cheap',
    group: 'market',
    title: 'Timber is cheap',
    text: 'The foreign bank that the Crown owes bought the royal forests and is cutting them down. Timber costs 35% less for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, timber: 0.65 }),
  },
  // ---- politics ----
  {
    id: 'levy_in_force',
    group: 'politics',
    title: 'A grain tax is in force',
    text: 'The city council has put a tax on grain until week 12. Supplies cost 30% more, and unrest rises every week.',
    apply: (s) => decree(s, 'grain_levy'),
  },
  {
    id: 'soldiers_on_docks',
    group: 'politics',
    title: 'Soldiers on the docks',
    text: 'After the last riot, the Crown put soldiers in charge of the docks until week 12. Heat falls faster, and smuggling and heists pay 30% more but draw twice the Heat.',
    apply: (s) => decree(s, 'martial_law'),
  },
  {
    id: 'exchequer_doubts',
    group: 'politics',
    title: 'The Treasury has doubts',
    text: 'The Treasury is the Crown office that issues guild licenses. The clerk who signed yours argued against it, so you start with 10 less standing with the Treasury.',
    apply: (s) => void (s.factions.exchequer.standing -= 10),
  },
  {
    id: 'bank_courting',
    group: 'politics',
    title: 'The bank wants more guilds',
    text: "Ostrander's, the foreign bank the Crown owes, needs more guilds to collect its debts. You start with 10 more standing with the bank.",
    apply: (s) => void (s.factions.ostranders.standing += 10),
  },
  {
    id: 'friends_below',
    group: 'politics',
    title: 'Friends in the Lower Town',
    text: 'One of your founders grew up in the Lower Town, the poor district below the city walls. You start with 10 more standing there.',
    apply: (s) => void (s.factions.lowertown.standing += 10),
  },
  // ---- the rivals ----
  {
    id: 'hobbs_hungry',
    group: 'rivals',
    title: 'Your rival starts strong',
    text: 'Hobb & Daughters, a rival guild, lost a big client last year. They start stronger and compete harder for your contracts.',
    apply: (s) => {
      s.rivals.hobbs.aggression = 0.6;
      s.rivals.hobbs.renown = 24;
    },
  },
  {
    id: 'hobbs_busy',
    group: 'rivals',
    title: 'Your rival is busy elsewhere',
    text: 'Hobb & Daughters, a rival guild, have a large contract on the coast. They compete less for your contracts.',
    apply: (s) => void (s.rivals.hobbs.aggression = 0.25),
  },
  {
    id: 'hobbs_usual',
    group: 'rivals',
    title: 'Your rival is at normal strength',
    text: 'Hobb & Daughters, a rival guild, start at normal strength and compete for your contracts as usual.',
    apply: () => undefined,
  },
];

export const CIRCUMSTANCE_BY_ID: Record<string, Circumstance> = Object.fromEntries(CIRCUMSTANCES.map((c) => [c.id, c]));
export const CIRCUMSTANCE_GROUPS: CircumstanceGroup[] = ['debt', 'market', 'politics', 'rivals'];

export const hasStart = (s: GameState, id: string) => !!s.start?.circumstances.includes(id);
