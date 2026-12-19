// Dates: dated checkpoints a few weeks ahead that the player can prepare for in
// one sitting. One Date is always current, and the next one is already in view.
// The story can cancel a Date before it arrives (see `cancel`). Rules live in
// story/dates.ts; this file is content only.
import type { DateStakes, DateTarget, FactionId, GameState, RivalId } from '../core/types';
import type { NpcId } from './facts';
import { rosterCap, upkeep } from '../economy/buildings';
import { seasonOf } from '../core/calendar';
import { living } from '../core/util';
import { WAR_AT } from '../core/tuning';

/** Open war with the Hobbs, held stage included (see feudStage in rivals/war.ts). */
const hobbsAtWar = (s: GameState) => s.rivals.hobbs.stage === 2 || (s.rivals.hobbs.feud ?? 0) >= WAR_AT;

export interface DateDef {
  id: string;
  title: string;
  /** who is coming, or who is behind it, in a few words */
  who: string;
  /** the faction whose dot is shown with the Date, if any */
  faction?: FactionId;
  rival?: RivalId;
  /** why it matters: one or two sentences */
  text: (s: GameState) => string;
  /** whether this Date can be set now */
  available: (s: GameState) => boolean;
  /** a fixed week it falls due; otherwise it's set `lead` weeks ahead */
  due?: (s: GameState) => number | undefined;
  lead?: [number, number];
  /** the early Dates come in this order while they're available */
  order?: number;
  weight?: number;
  /** weeks before the same Date can be set again; once-only if omitted and `once` */
  cooldown?: number;
  once?: boolean;
  npcs?: NpcId[];
  targets: (s: GameState) => DateTarget[];
  reward: DateStakes;
  cost: DateStakes;
  /** dispatch text when every target is met, and when one isn't */
  met: string;
  missed: string;
  /** a twist: the Date is called off before it arrives */
  cancel?: { when: (s: GameState) => boolean; text: string | ((s: GameState) => string) };
  /** called off this way if a character in `npcs` is no longer alive while it's current */
  gone?: string;
}

// wages and upkeep only: Date targets leave out the license dues, which shrink as silver falls
const wagesAndUpkeep = (s: GameState) => living(s).reduce((n, m) => n + m.wage, 0) + upkeep(s);
const alive = (s: GameState, id: NpcId) => s.npcs[id]?.status === 'alive';
const seasonWeek = (week: number) => ((week - 1) % 12) + 1;
const round10 = (n: number) => Math.round(n / 10) * 10;
/** The figure a current Date's target was set at, so its text never disagrees with it. */
const setAt = (s: GameState, id: string, kind: 'crowns' | 'supplies', fallback: number) => {
  const t = s.dates?.current?.id === id ? s.dates.current.targets.find((x) => x.kind === kind) : undefined;
  return t && 'at' in t ? t.at : fallback;
};

export const DATES: DateDef[] = [
  {
    id: 'first_payment',
    title: 'The Lender Collects',
    who: "The lender's clerk",
    faction: 'weighhouse',
    order: 1,
    once: true,
    npcs: ['coster'],
    text: () =>
      "The lender sends a clerk for the first payment on the guild's loan.",
    available: (s) => s.week <= 2 && s.loans.length > 0 && s.loans[0].dueWeek - s.week >= 3,
    due: (s) => s.loans[0]?.dueWeek,
    targets: (s) => [{ kind: 'loanPaid' }, { kind: 'crowns', at: round10(wagesAndUpkeep(s)) }],
    reward: { standing: { weighhouse: 4 }, influence: 1 },
    cost: { renown: -2 }, // a missed payment already costs Weighhouse standing
    met: 'The clerk counted the payment twice and signed the receipt. Coster sends word that the sum was correct to the penny.',
    missed: 'The clerk went back to the lender with less than he came for. Coster has marked the guild as a late payer.',
    gone: "Coster's clerk stayed away. The lender's masters are going through Coster's own books, so the guild pays them as usual.",
  },
  {
    id: 'exchequer_list',
    title: "The Treasury's List",
    who: "The Lord Treasurer's office",
    faction: 'exchequer',
    order: 2,
    once: true,
    lead: [4, 5],
    text: () =>
      "The Lord Treasurer's clerks are drawing up a list of the licensed guilds fit for Crown work. They will judge the guild by the contracts it finishes and the renown it gains.",
    available: (s) => s.week <= 9,
    targets: () => [
      { kind: 'contracts', count: 2 },
      { kind: 'renownGain', gain: 4 },
    ],
    reward: { standing: { exchequer: 5 }, influence: 2 },
    cost: { standing: { exchequer: -3 } },
    met: "Ledger & Blade is on the Treasury's list of guilds fit for Crown work.",
    missed: 'The list went to the Lord Treasurer without the guild on it.',
  },
  {
    id: 'council_vote',
    title: 'The Council Votes',
    who: 'The Council of Varrow',
    weight: 3,
    cooldown: 8,
    text: () =>
      "The city council, which votes on new laws called decrees, votes at the end of the season. Guilds that backed the winning side gain favor with the aldermen. Guilds that backed the losing side lose it.",
    available: (s) =>
      (s.council.agenda.length > 0 && s.council.voteWeek !== undefined && s.council.voteWeek - s.week >= 2) || (!!s.council.question && s.council.question.voteWeek - s.week >= 2),
    due: (s) => s.council.question?.voteWeek ?? s.council.voteWeek,
    targets: () => [{ kind: 'council' }],
    reward: { influence: 2, renown: 1 },
    cost: { renown: -2 },
    met: 'The guild backed a winner. The aldermen will remember it.',
    missed: "The votes went the other way, or the guild took no side. Two aldermen have stopped answering the guild's letters.",
  },
  {
    id: 'treasurer_visit',
    title: 'The Lord Treasurer Visits',
    who: 'Lord Treasurer Fenn',
    faction: 'exchequer',
    once: true,
    npcs: ['fenn'],
    lead: [5, 6],
    weight: 3,
    text: () =>
      'The silver reached the coast, and Fenn is coming to see the hall for himself. He wants a guild the Crown can be seen with: good standing with the Treasury and low Heat.',
    available: (s) => !!s.flags.silver_delivered,
    targets: () => [
      { kind: 'standing', faction: 'exchequer', at: 10 },
      { kind: 'heatBelow', below: 30 },
    ],
    reward: { influence: 3, standing: { exchequer: 4 } },
    cost: { standing: { exchequer: -4 } },
    met: 'Fenn stayed an hour. On his way out he left a letter of introduction.',
    missed: 'Fenn kept his visit short. His secretary took notes on everything that was wrong.',
  },
  {
    id: 'vorn_books',
    title: "Ostrander's Reads the Books",
    who: 'Factor Vorn',
    faction: 'ostranders',
    once: true,
    npcs: ['vorn'],
    lead: [4, 6],
    weight: 2,
    text: (s) =>
      `Vorn wants to see the guild's books before the bank sends more work. She wants low Heat and a balance of at least ${setAt(s, 'vorn_books', 'crowns', round10(Math.max(450, wagesAndUpkeep(s) * 5)))} silver.`,
    available: (s) => !!s.flags.ostranders_open && s.week >= 8,
    targets: (s) => [
      { kind: 'crowns', at: round10(Math.max(450, wagesAndUpkeep(s) * 5)) },
      { kind: 'heatBelow', below: 40 },
    ],
    reward: { crowns: 80, standing: { ostranders: 5 } },
    cost: { standing: { ostranders: -5 } },
    met: 'Vorn read every page and corrected two sums in your favor. A retainer came the next morning, with a note from her that said "Adequate."',
    missed: 'Vorn closed the ledger after the third page and said the bank would be in touch.',
  },
  {
    id: 'oda_fair',
    title: "Saint Oda's Fair",
    who: 'Sister Brune',
    faction: 'oda',
    cooldown: 30,
    npcs: ['brune'],
    lead: [4, 6],
    text: () =>
      "The almshouse holds its fair on the green, and every guild in Varrow is expected to send food. Sister Brune posts a list of who gave what. The Lower Town reads it.",
    available: (s) => !!s.flags.met_oda,
    targets: (s) => [
      { kind: 'supplies', at: 30 },
      { kind: 'standing', faction: 'lowertown', at: Math.min(40, s.factions.lowertown.standing + 5) },
    ],
    reward: { supplies: -15, renown: 3, standing: { oda: 5, lowertown: 2 } },
    cost: { standing: { oda: -3 } },
    met: "The guild's carts reached the green before the lender's did. Sister Brune put the guild's name at the top of her list.",
    missed: 'The guild sent too little to the fair. Sister Brune put its name near the bottom of her list.',
  },
  {
    id: 'auditors',
    title: "The Treasury's Auditors",
    who: 'The Treasury',
    faction: 'exchequer',
    cooldown: 24,
    lead: [3, 5],
    text: () =>
      'The Treasury is sending auditors round the licensed guilds, starting with the ones people complain about. Your guild is on their list. Bring your Heat down before they arrive.',
    available: (s) => s.heat >= 20,
    targets: (s) => [{ kind: 'heatBelow', below: Math.max(10, s.heat - 8) }],
    reward: { standing: { exchequer: 3 }, influence: 1 },
    cost: { heat: 5, standing: { exchequer: -3 } },
    met: 'The auditors found nothing worth reporting and left early.',
    missed: 'The auditors found plenty to write down. They took two of the ledgers away with them.',
  },
  {
    id: 'porters_feast',
    title: "The Porters' Feast",
    who: "The Porters' Fraternity",
    faction: 'lowertown',
    cooldown: 30,
    lead: [4, 6],
    text: (s) =>
      `The porters hold a feast a few times a year and invite only people they trust. Raise your standing with the Lower Town to be asked. ${alive(s, 'dagny') && !s.flags.strike_broken && (s.flags.met_dagny || s.flags.dagny_contact || s.flags.dagny_friend) && ((s.npcs.dagny?.attitude ?? 0) >= 0 || s.flags.ansel_freed) ? 'Dagny says the guild might be asked.' : ''}`.trim(),
    available: (s) => s.week >= 8 && s.clocks.unrest < 80,
    targets: (s) => [{ kind: 'standing', faction: 'lowertown', at: Math.min(45, s.factions.lowertown.standing + 6) }],
    reward: { standing: { lowertown: 3 }, intel: 2, morale: 3 },
    cost: { standing: { lowertown: -3 } },
    met: 'The guild was asked, and went. Two porters told your people useful things about the docks.',
    missed: 'The feast went ahead without the guild.',
    cancel: {
      when: (s) => s.clocks.unrest >= 85,
      text: 'The feast was called off. Unrest in the Lower Town is too high this season.',
    },
  },
  {
    id: 'loan_review',
    title: 'The Lender Reviews the Note',
    who: 'Alderman Coster',
    faction: 'weighhouse',
    cooldown: 24,
    npcs: ['coster'],
    lead: [5, 6],
    text: () =>
      "Coster reviews every note on his books twice a year. If the guild has repaid enough since the last review, he lowers the interest rate. If it hasn't, he raises it.",
    available: (s) => s.week >= 14 && s.loans.length > 0 && s.loans[0].principal >= 200,
    targets: () => [{ kind: 'repaid', amount: 100 }],
    reward: { loanRate: -0.002, standing: { weighhouse: 2 } },
    cost: { loanRate: 0.001 },
    met: 'Coster checked the payments and lowered the rate on the note.',
    missed: 'Coster raised the rate on the note.',
    gone: "The review was called off. The lender's masters are going through Coster's own books this month.",
  },
  {
    id: 'muster',
    title: 'The Muster on the Green',
    who: "The Crown's muster officers",
    faction: 'exchequer',
    cooldown: 30,
    lead: [5, 6],
    text: () =>
      'Every so often the Crown counts the swords for hire in Varrow, in public on the green. A guild that turns up in strength gains renown.',
    available: (s) => s.week >= 10,
    targets: (s) => [{ kind: 'members', count: Math.max(Math.min(5, rosterCap(s)), Math.min(rosterCap(s), living(s).length + 1)), seniors: 2 }],
    reward: { renown: 3, influence: 1 },
    cost: { renown: -2 },
    met: 'The officers counted the guild and wrote it down near the top of their list.',
    missed: 'The guild looked thin on the green next to the free companies.',
  },
  {
    id: 'winter_stores',
    title: 'Before the Snow',
    who: 'Jory Abbot',
    cooldown: 40,
    npcs: ['jory'],
    text: (s) =>
      `Jory has pinned a note to the larder door. Supplies cost more in winter, so he wants ${setAt(s, 'winter_stores', 'supplies', Math.max(20, living(s).length * 4))} supplies in store before it does.`,
    available: (s) => seasonOf(s.week) === 'Autumn' && seasonWeek(s.week) <= 8,
    due: (s) => s.week + (12 - seasonWeek(s.week)),
    targets: (s) => [{ kind: 'supplies', at: Math.max(20, living(s).length * 4) }],
    reward: { morale: 4 },
    cost: { morale: -4 },
    met: 'The stores are full for the winter.',
    missed: 'Winter came before the stores were full. Jory is rationing the bread.',
  },
  {
    id: 'hobbs_wager',
    title: "Marta Hobb's Wager",
    who: 'Marta Hobb',
    rival: 'hobbs',
    cooldown: 30,
    npcs: ['marta'],
    lead: [4, 5],
    text: () =>
      "Marta Hobb has bet twenty silver at the Copper Kettle that her firm will have more renown than your guild by the end of the month.",
    available: (s) => s.week >= 12 && s.rivals.hobbs.active && !hobbsAtWar(s),
    targets: () => [{ kind: 'renownAbove', rival: 'hobbs' }],
    reward: { renown: 3, influence: 1 },
    cost: { renown: -2 },
    met: "Marta paid her bets in full and sent the guild a cake, with a note saying she'd win the next one.",
    missed: 'Marta collected on her wager in the Copper Kettle, in front of two of your people.',
    cancel: {
      when: (s) => !alive(s, 'marta') || hobbsAtWar(s),
      text: (s) =>
        alive(s, 'marta')
          ? 'Marta has called off her wager now that her firm is at war with yours.'
          : s.npcs.marta?.status === 'gone'
          ? `Marta has stepped down and gone to the coast, so the wager is off. ${s.flags.hobbs_wren ? 'Wren' : 'Isbet'} paid back the bets.`
          : s.flags.hobbs_wren && alive(s, 'wren')
          ? 'With Marta dead, the wager is off. Wren paid back all the bets herself.'
          : alive(s, 'isbet')
          ? 'With Marta dead, the wager is off. Isbet paid back all the bets herself.'
          : "With Marta dead, the wager is off. Her younger daughters paid back the bets on their way to the coast.",
    },
  },
];

export const DATE_BY_ID: Record<string, DateDef> = Object.fromEntries(DATES.map((d) => [d.id, d]));
