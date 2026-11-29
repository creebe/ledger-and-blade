// How each campaign begins: who paid for the charter, and the state of Varrow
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
    name: 'Old soldiers',
    text: 'Four veterans of the lost war pooled their back pay to buy the charter. You start with two veterans and a smaller loan. The Exchequer likes old soldiers.',
    roster: [{ profession: 'vanguard', trait: 'veteran' }, { profession: 'skirmisher' }, { profession: 'marksman', trait: 'veteran' }, { profession: 'scout' }],
    crowns: 200,
    loan: 650,
    standing: { exchequer: 5 },
  },
  merchant: {
    id: 'merchant',
    name: 'A Weighhouse merchant',
    text: 'A wool merchant on the Weighhouse put up the money. You start with more crowns and a larger loan. The Weighhouse likes you and the Lower Town distrusts you.',
    roster: [{ profession: 'vanguard' }, { profession: 'skirmisher' }, { profession: 'scout' }, { profession: 'envoy' }],
    crowns: 420,
    loan: 1000,
    standing: { weighhouse: 12, lowertown: -5 },
  },
  coop: {
    id: 'coop',
    name: 'A Lower Town co-op',
    text: 'The porters and small trades of the Lower Town paid for the charter. You start with extra supplies. The Lower Town likes you and the Exchequer distrusts you.',
    roster: [{ profession: 'vanguard', trait: 'lower_born' }, { profession: 'skirmisher', trait: 'lower_born' }, { profession: 'envoy' }, { profession: 'scout' }],
    crowns: 240,
    loan: 750,
    supplies: 55,
    standing: { lowertown: 15, exchequer: -8 },
  },
  college: {
    id: 'college',
    name: 'Disgraced Arcanists',
    text: 'Two Arcanists bought the charter after the college expelled them over a fire. You start with an Arcanist, a Chaplain and spare reagents. The Assay Office remembers the fire.',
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
    text: 'Traders distrust the clipped Crown Penny. Everything in the shop and market starts about 15% dearer than usual.',
    apply: (s) => void (s.clocks.cointrust = 40),
  },
  {
    id: 'near_riot',
    group: 'debt',
    title: 'A city on edge',
    text: 'Unrest in the Lower Town starts high, so a riot can come early.',
    apply: (s) => void (s.clocks.unrest = 46),
  },
  {
    id: 'bank_grip',
    group: 'debt',
    title: "The bank's grip",
    text: "The Crown is behind on its payments, and Ostrander's already holds a lot of its debt. The bank starts closer to taking control.",
    apply: (s) => {
      s.clocks.leverage = 40;
      s.clocks.arrears = 40;
    },
  },
  {
    id: 'quiet_spring',
    group: 'debt',
    title: 'A quiet spring',
    text: 'The Crown is nearly up to date on its payments and the streets are calm. You start with low unrest and low arrears.',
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
    text: 'The Kell foundries are idle. Iron costs 50% more for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, iron: 1.5 }),
  },
  {
    id: 'reagent_glut',
    group: 'market',
    title: 'Reagents are cheap',
    text: 'A good harvest in the Saltfens. Reagents cost 30% less for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, reagents: 0.7 }),
  },
  {
    id: 'grain_dear',
    group: 'market',
    title: 'Bread is dear',
    text: 'The harvest was poor. Supplies cost 25% more for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, supplies: 1.25 }),
  },
  {
    id: 'timber_cheap',
    group: 'market',
    title: 'Timber is cheap',
    text: 'The bank bought the crown forests and is cutting them down. Timber costs 35% less for the whole game.',
    apply: (s) => void (s.marketBias = { ...s.marketBias, timber: 0.65 }),
  },
  // ---- politics ----
  {
    id: 'levy_in_force',
    group: 'politics',
    title: 'The grain levy is in force',
    text: 'The Council\'s grain levy is in force until week 12.',
    apply: (s) => decree(s, 'grain_levy'),
  },
  {
    id: 'soldiers_on_docks',
    group: 'politics',
    title: 'Soldiers on the docks',
    text: 'Martial law on the docks, declared after the last riot, stays in force until week 12.',
    apply: (s) => decree(s, 'martial_law'),
  },
  {
    id: 'exchequer_doubts',
    group: 'politics',
    title: 'The Exchequer has doubts',
    text: 'The clerk who sealed your charter argued against it. You start with 10 less standing with the Exchequer.',
    apply: (s) => void (s.factions.exchequer.standing -= 10),
  },
  {
    id: 'bank_courting',
    group: 'politics',
    title: 'The bank is courting guilds',
    text: "Ostrander's needs more debt collectors. You start with 10 more standing with the bank.",
    apply: (s) => void (s.factions.ostranders.standing += 10),
  },
  {
    id: 'friends_below',
    group: 'politics',
    title: 'Friends below the walls',
    text: 'One of your founders grew up on the docks, so the Lower Town likes you. You start with 10 more standing there.',
    apply: (s) => void (s.factions.lowertown.standing += 10),
  },
  // ---- the rivals ----
  {
    id: 'hobbs_hungry',
    group: 'rivals',
    title: 'The Hobbs are hungry',
    text: 'Hobb & Daughters lost a big client last year. They start stronger and compete harder for your contracts.',
    apply: (s) => {
      s.rivals.hobbs.aggression = 0.6;
      s.rivals.hobbs.renown = 24;
    },
  },
  {
    id: 'hobbs_busy',
    group: 'rivals',
    title: 'The Hobbs are busy elsewhere',
    text: 'Hobb & Daughters have a large contract on the coast. They compete less for your contracts.',
    apply: (s) => void (s.rivals.hobbs.aggression = 0.25),
  },
  {
    id: 'hobbs_usual',
    group: 'rivals',
    title: 'The Hobbs are at their usual strength',
    text: 'Hobb & Daughters start at normal strength and compete for your contracts as usual.',
    apply: () => undefined,
  },
];

export const CIRCUMSTANCE_BY_ID: Record<string, Circumstance> = Object.fromEntries(CIRCUMSTANCES.map((c) => [c.id, c]));
export const CIRCUMSTANCE_GROUPS: CircumstanceGroup[] = ['debt', 'market', 'politics', 'rivals'];

export const hasStart = (s: GameState, id: string) => !!s.start?.circumstances.includes(id);
