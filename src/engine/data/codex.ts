// The Codex: what the guild knows about the world. "Common knowledge" is known
// from the start (any Varrow guildmaster would know it). Everything else is
// learned through play: places visited, enemies faced, people met, members'
// own pasts, and talk in the streets. Each entry says how it was learned.
import type { GameState, TagId } from '../core/types';
import { hasStart } from './starts';
import { loanStillDue } from '../core/util';

export type CodexCategory = 'Common knowledge' | 'History' | 'Places' | 'People' | 'Foes' | 'Powers & trades';

export interface CodexEntry {
  id: string;
  title: string;
  category: CodexCategory;
  text: string;
  source: (s: GameState) => string; // how the guild learned this
  unlock: (s: GameState) => boolean;
}

const reports = (s: GameState) => [...s.history, ...s.missions].filter((m) => m.report);
const visited = (s: GameState, region: string) => reports(s).some((m) => m.contract.region === region);
const faced = (s: GameState, tag: TagId) =>
  reports(s).some((m) => m.report?.tier !== 'Withdrawn' && [...m.contract.tags, ...m.contract.hidden.map((h) => h.trueTag), ...(m.extraTags ?? [])].includes(tag));
const fired = (s: GameState, id: string) => s.eventWeeks[id] !== undefined;
const someone = (s: GameState, pred: (m: GameState['members'][number]) => boolean) => s.members.find(pred);
const crier = (s: GameState, id: string) => (s.crierSeen ?? []).includes(id);

export const CODEX: CodexEntry[] = [
  // ---- Common knowledge: known from day one ----
  {
    id: 'varrow',
    title: 'Varrow',
    category: 'Common knowledge',
    text: 'The capital, a river port behind old walls. The Lower Town lies below the walls, along the docks. The tolls from the chain across the river used to go to the Crown. Now they go to Ostrander\'s.',
    source: () => 'You live here.',
    unlock: () => true,
  },
  {
    id: 'the_debt',
    title: 'The Debt',
    category: 'Common knowledge',
    text: "The Crown, the king's government, owes Ostrander's, a foreign bank, four million silver from the war. It pays the bank back four times a year.",
    source: () => 'Common talk in every tavern.',
    unlock: () => true,
  },
  {
    id: 'charters',
    title: 'Guild licenses',
    category: 'Common knowledge',
    text: 'A guild license from the Treasury, the Crown office that runs the realm\'s money, lets a guild take armed, paid work anywhere in the realm. Your guild license is in danger if your Heat reaches 100 or your Treasury standing falls to −60.',
    source: () => 'It hangs on your wall.',
    unlock: () => true,
  },
  // ---- History ----
  {
    id: 'cassel_ford',
    title: 'Cassel Ford',
    category: 'History',
    text: "Twenty-two years ago the old king's army tried to cross the Cassel in spring flood. The enemy held the far bank with crossbowmen paid for with a loan from a foreign bank. The army was beaten there. The realm went on to lose the war.",
    source: (s) => {
      const v = someone(s, (m) => m.traits.includes('veteran'));
      return v ? `Told by ${v.name}, who was there.` : 'A veteran singing for coins outside the Copper Kettle.';
    },
    unlock: (s) => !!someone(s, (m) => m.traits.includes('veteran')) || crier(s, 'veteran_song'),
  },
  {
    id: 'the_treaty',
    title: 'The Treaty of Cassel',
    category: 'History',
    text: "The peace that ended the war made the realm repay what the winners had borrowed from Ostrander's. If the Crown misses an installment, the bank may take any Crown property it chooses, from river tolls to castles.",
    source: (s) => (s.flags.vorn_q_people ? 'Factor Vorn told you.' : s.flags.vorn_slip ? "You read it in Factor Vorn's papers." : 'You learned it when the Crown missed a payment.'),
    unlock: (s) => !!(s.flags.vorn_slip || s.flags.vorn_q_people || s.flags.silver_lost),
  },
  {
    id: 'crown_plate',
    title: 'The royal silver',
    category: 'History',
    text: "The royal silverware. Most of it has already been melted down to pay the debt. What's left is the Crown's last way to make a payment before it defaults.",
    source: () => 'Lord Treasurer Fenn told you.',
    unlock: (s) => fired(s, 'silver_summons'),
  },
  // ---- Places ----
  {
    id: 'lower_town',
    title: 'The Lower Town',
    category: 'Places',
    text: 'The docks and tanneries below the walls, where the porters live and work. Their levies pay much of the debt. They remember which guilds helped them.',
    source: () => 'Your people have worked its streets.',
    unlock: (s) => reports(s).some((m) => m.contract.patron === 'lowertown') || fired(s, 'bread_riot'),
  },
  {
    id: 'drovers',
    title: "Drover's Road",
    category: 'Places',
    text: "The cattle road east into the hills. Wolves follow the herds. Since the war pensions stopped, so do bandits who used to be soldiers.",
    source: () => 'Your squads have walked it.',
    unlock: (s) => visited(s, "Drover's Road"),
  },
  {
    id: 'harrowmere',
    title: 'Harrowmere',
    category: 'Places',
    text: 'A lake town of wool merchants and boatwrights, with a bridge older than the kingdom. Whoever holds the bridge controls the wool road.',
    source: () => 'Your squads have been there.',
    unlock: (s) => visited(s, 'Harrowmere'),
  },
  {
    id: 'kell',
    title: 'Kell Mines',
    category: 'Places',
    text: "Silver mines in the northern hills. The deep galleries flooded the year after the war. The bank bought the Crown's rights to the silver and wants the mines worked again.",
    source: () => 'Your squads have been underground there.',
    unlock: (s) => visited(s, 'Kell Mines'),
  },
  {
    id: 'saltfens',
    title: 'The Saltfens',
    category: 'Places',
    text: 'Estuary marsh, two weeks from Varrow. Most of the reagents the colleges use come from here, including fen-lily. Squads that go there risk fever.',
    source: () => 'Your squads have been there.',
    unlock: (s) => visited(s, 'The Saltfens'),
  },
  {
    id: 'anselm',
    title: 'Port Anselm',
    category: 'Places',
    text: "The coast port where Ostrander's ships take on the Crown's payments. The harbor-master is a Crown officer, but the bank runs the harbor.",
    source: () => 'Your squads have seen the bank’s ships at anchor.',
    unlock: (s) => visited(s, 'Port Anselm'),
  },
  // ---- People ----
  {
    id: 'vorn',
    title: 'Factor Maelis Vorn',
    category: 'People',
    text: "Runs Ostrander's office on Quay Street. She is calm and brief. If you ask her what the bank plans to do to you, she'll tell you.",
    source: () => 'She came to your hall.',
    unlock: (s) => fired(s, 'ostrander_agent'),
  },
  {
    id: 'marta',
    title: 'Marta Hobb',
    category: 'People',
    text: 'Marta Hobb has collected debts in Varrow for thirty years with Hobb & Daughters, your rival guild. She calls everyone "dear". Her eldest daughter, Isbet, puts a price on everything, people included.',
    source: (s) => (s.npcs.marta?.status === 'gone' ? `She visited, with her daughters. She has retired to the coast${s.rivals.hobbs?.active ? `, and ${s.flags.hobbs_wren ? 'Wren' : 'Isbet'} runs the firm now` : ', and Hobb & Daughters have closed'}.` : 'She visited, with her daughters.'),
    unlock: (s) => fired(s, 'hobbs_arrive'),
  },
  {
    id: 'wren',
    title: 'Wren Hobb',
    category: 'People',
    text: "Marta Hobb's younger daughter. She deals with the families Hobb & Daughters collect from. She gives them time to pay.",
    source: (s) =>
      s.flags.hobbs_wren && s.npcs.wren?.status === 'dead'
        ? 'She ran Hobb & Daughters until your guild killed her.'
        : s.flags.hobbs_wren
          ? 'She runs Hobb & Daughters now, and the firm has stopped working for the bank.'
        : s.flags.hobbs_isbet
          ? 'She works for her sister Isbet, who runs Hobb & Daughters now.'
          : s.flags.heir_wren
            ? `Marta told you about her. Wren will run Hobb & Daughters when Marta steps down${s.week <= 48 ? ' next year' : ''}.`
            : s.flags.heir_isbet || s.flags.heir_none
              ? `Marta told you about her. Isbet will run Hobb & Daughters when Marta steps down${s.week <= 48 ? ' next year' : ''}.`
              : 'Marta told you about her.',
    // Marta Steps Down names her too, whoever takes over
    unlock: (s) => fired(s, 'marta_succession') || !!s.flags.hobbs_wren || (fired(s, 'hobbs_sisters') && !!s.flags.hobbs_isbet),
  },
  {
    id: 'dagny',
    title: 'Dagny Fell',
    category: 'People',
    text: "A carrier in the Porters' Fraternity. She is blunt and dislikes charity. She hears dock news before anyone else.",
    source: (s) => (s.flags.dagny_contact || s.flags.dagny_friend ? 'You met her during the bread riot.' : 'She came to the hall to ask for help with her brother.'),
    unlock: (s) => !!(s.flags.met_dagny || s.flags.dagny_contact || s.flags.dagny_friend),
  },
  {
    id: 'fenn',
    title: 'Lord Treasurer Aubrey Fenn',
    category: 'People',
    text: "Head of the Treasury. He is decent and tired, and he has run out of options. For six years he has kept the payments going by selling the Crown's silverware.",
    source: () => 'He summoned you.',
    unlock: (s) => fired(s, 'silver_summons'),
  },
  {
    id: 'jory',
    title: 'Jory Abbot',
    category: 'People',
    text: "The hall's clerk. He came with the building and has kept its books through three guildmasters. He remarks on how the guild is doing and leaves the decisions to you.",
    source: () => 'He came with the hall.',
    unlock: () => true,
  },
  {
    id: 'coster',
    title: 'Alderman Piet Coster',
    category: 'People',
    text: 'Master of the city scales and the man who holds your loan. He weighs every coin before he accepts it. He believes in honest weights, and he also means to profit from the Debt.',
    source: (s) => (s.flags.coster_ruined ? "He came about your loan. The lender's board has since taken his keys to the city scales." : 'He came about your loan.'),
    unlock: (s) => fired(s, 'coster_interest'),
  },
  {
    id: 'brune',
    title: 'Sister Agathe Brune',
    category: 'People',
    text: "Almoner of Saint Oda's, in charge of its almshouse. She preaches against usury on Sundays and takes the bank's donations on Mondays. She'll admit it if you ask.",
    source: () => 'She came to ask for fever salts.',
    unlock: (s) => !!s.flags.met_oda,
  },
  {
    id: 'pask',
    title: 'Wenna Pask',
    category: 'People',
    text: 'She runs the low-tide market on the river flats below Fish Quay, where goods that fell off barges are sold. She is quick and funny, and she avoids a direct answer to any question.',
    source: () => 'She invited you onto the flats at low tide.',
    unlock: (s) => !!s.flags.met_mudlarks,
  },
  {
    id: 'mayne',
    title: 'Captain Rufus Mayne',
    category: 'People',
    text: 'Commands the Ninth, a royal regiment disbanded under article nine of the treaty and paid off in silver pennies. The Ninth now competes with you for contracts. Mayne was a sergeant at Cassel Ford. He is loud and friendly. He is always recruiting, sometimes from your guild.',
    source: () => 'He tried to hire one of your people.',
    unlock: (s) => !!s.flags.ninth_active,
  },
  {
    id: 'plaice',
    title: 'Master Assayer Corwin Plaice',
    category: 'People',
    text: 'Runs the Assay Office, which licenses every reagent and enchantment sold in Varrow. He can quote the clause that covers each of them, and he works slowly and by the rules.',
    source: (s) => (fired(s, 'plaice_inspection') ? 'He came to inspect the guild.' : 'Your founders told you about him.'),
    unlock: (s) => !!s.flags.assay_active,
  },
  {
    id: 'ferrers',
    title: 'Lord Simon Ferrers',
    category: 'People',
    text: "Leads the families of the Fourteen who would rather pay the bank than lose their land. He speaks about his land and what a family owes the tenants who farm it.",
    source: (s) => (s.flags.aske_betrayed ? 'He came to the hall in Lady Aske\'s place.' : 'Lady Aske told you about him.'),
    unlock: (s) => s.eventWeeks.fourteen_split !== undefined,
  },
  {
    id: 'aske',
    title: 'Lady Honora Aske',
    category: 'People',
    text: "Head of one of the Fourteen, the old noble families. Her castle at Aske is pledged to the bank. She is charming and generous, but she usually forgets to say how much she's paying until afterward.",
    source: () => 'She asked you to move her family silver.',
    unlock: (s) => !!s.flags.met_fourteen,
  },
  // ---- Foes ----
  {
    id: 'foe_trolls',
    title: 'Hill trolls',
    category: 'Foes',
    text: 'Trolls are huge and very hard to kill, because their wounds heal during a fight. Fire stops the healing, so bring fire weapons, oils or an Arcanist.',
    source: () => 'Your people fought one.',
    unlock: (s) => faced(s, 'trolls'),
  },
  {
    id: 'foe_fireborn',
    title: 'Fireborn',
    category: 'Foes',
    text: 'Salamanders and drakelings that live where the rock is hot, such as deep mine galleries. Fire does little to them, and frost hurts them badly. Bring frost salts.',
    source: () => 'Your people met them underground.',
    unlock: (s) => faced(s, 'fireborn'),
  },
  {
    id: 'foe_warded',
    title: 'Protective Spells',
    category: 'Foes',
    text: 'Unlicensed spellwork scratched onto doors and armor. It turns blades aside, but storm weapons and spell breakers cut through it. Selling it is illegal, and the Assay Office is looking for the sellers.',
    source: () => 'Your people ran into it.',
    unlock: (s) => faced(s, 'warded'),
  },
  {
    id: 'foe_swarm',
    title: 'Swarms',
    category: 'Foes',
    text: 'Rats, carrion-beetles and other vermin in large numbers. Blades and arrows do little against them. Hammers and fire work well.',
    source: () => 'Your people fought them.',
    unlock: (s) => faced(s, 'swarm'),
  },
  {
    id: 'foe_soldiers',
    title: 'Sell-swords',
    category: 'Foes',
    text: 'Since the war pensions stopped, many veterans fight for whoever pays them. They are trained soldiers, and they hold a line well.',
    source: () => 'Your people faced them.',
    unlock: (s) => faced(s, 'soldiers'),
  },
  // ---- Powers & trades ----
  {
    id: 'assay_office',
    title: 'The Assay Office',
    category: 'Powers & trades',
    text: 'It licenses every reagent, focus and enchantment sold in Varrow, and it tests the silver in the silver penny. Spellwork is a trade in Varrow, and the Assay Office regulates and taxes it.',
    source: (s) => (someone(s, (m) => m.profession === 'arcanist') ? 'Your Arcanist complains about their fees.' : 'Heard in the market.'),
    unlock: (s) => !!someone(s, (m) => m.profession === 'arcanist' && m.status !== 'left') || crier(s, 'assay_fees'),
  },
  {
    id: 'saint_oda',
    title: "Saint Oda's",
    category: 'Powers & trades',
    text: 'A hospital church that runs the almshouses and trains field physicians. It preaches that lending at interest is a sin, so the bank dislikes it and most other people like it.',
    source: (s) => (someone(s, (m) => m.profession === 'chaplain') ? 'Your Chaplain trained there.' : 'Heard in the streets.'),
    unlock: (s) => !!someone(s, (m) => m.profession === 'chaplain' && m.status !== 'left') || crier(s, 'almshouse') || fired(s, 'festival'),
  },
  {
    id: 'mudlarks',
    title: 'The Mudlarks',
    category: 'Powers & trades',
    text: "Children and grown thieves who work the riverbank at low tide. They know which barges cross the chain after dark. They sell what they know to whoever pays first.",
    source: (s) => (fired(s, 'informant') ? 'One of them offered to sell you information.' : 'Heard in the streets.'),
    unlock: (s) => fired(s, 'informant') || crier(s, 'strongbox'),
  },
  {
    id: 'council',
    title: 'The Council of Varrow',
    category: 'Powers & trades',
    text: "Nine seats: three for the Crown's officers, two for the merchant aldermen, two for the Lower Town's trades, and two that Ostrander's took from an alderman who owed it money. It meets every season. You can lobby it with Influence, Intel or silver. Seats can change hands.",
    source: () => 'The Council posted its agenda.',
    unlock: (s) => s.council.agenda.length > 0 || s.council.history.length > 0 || !!s.council.question,
  },
];

export const CODEX_BY_ID: Record<string, CodexEntry> = Object.fromEntries(CODEX.map((e) => [e.id, e]));

// ---- Street talk: one line a week in the week report ----
export interface CrierLine {
  id: string;
  text: string;
  when?: (s: GameState) => boolean;
  weight?: number;
  once?: boolean;
}

const decree = (s: GameState, id: string) => s.council.active.some((a) => a.id === id && a.untilWeek >= s.week);

export const CRIER: CrierLine[] = [
  // lines that reflect how this campaign began
  { id: 'start_iron', text: 'The armorers on Anvil Row are short of iron. Iron costs 50% more for the whole game.', when: (s) => hasStart(s, 'iron_short'), weight: 2 },
  { id: 'start_reagents', text: 'Apothecaries on Still Lane have more fen salts than they can sell. Reagents are cheap.', when: (s) => hasStart(s, 'reagent_glut'), weight: 2 },
  { id: 'start_timber', text: "Barges of oak from the bank's new forests pass the chain every morning. Timber is cheap.", when: (s) => hasStart(s, 'timber_cheap'), weight: 2 },
  { id: 'start_bread', text: 'A baker on Fish Quay sells half-loaves at three quarters of the old price. Supplies are dear.', when: (s) => hasStart(s, 'grain_dear'), weight: 2 },
  { id: 'start_coop', text: 'Porters on the river steps point out your hall to strangers and tell them who paid for your guild license.', when: (s) => s.start?.backer === 'coop', once: true },
  { id: 'start_college', text: 'Students at the college still talk about the fire that got your founders expelled. The Assay Office remembers it too.', when: (s) => s.start?.backer === 'college', once: true },
  { id: 'start_veterans', text: 'Old soldiers at the Copper Kettle tavern drink to your guild, because your founders are buying.', when: (s) => s.start?.backer === 'veterans', once: true },
  { id: 'veteran_song', text: 'Veterans of Cassel Ford, the battle that lost the war, beg outside the Copper Kettle tavern. Many old soldiers in Varrow need work.', once: true, weight: 3 },
  { id: 'assay_fees', text: 'The Assay Office, which licenses magic in Varrow, has raised its fees on reagents again. The Arcanists at the college are angry about it.', once: true },
  { id: 'almshouse', text: "The almshouse at Saint Oda's, the hospital church by the river gate, is full. It turned people away at the gate this week for the first time in living memory.", once: true },
  { id: 'strongbox', text: 'The Mudlarks, the scavengers who work the river flats, pulled an empty strongbox out of the mud at low tide. They sell what they find on the river.', once: true },
  { id: 'arrears', text: "A crier reads the Crown's late payments aloud in the market square. The Crown is falling behind on the debt.", when: (s) => s.clocks.arrears > 45, weight: 2 },
  { id: 'coin', text: 'The lender\'s moneychangers are weighing every silver penny. Prices rise as trust in the coin falls.', when: (s) => s.clocks.cointrust < 45, weight: 2 },
  { id: 'chalk', text: 'Someone chalked BREAD NOT BANKS across the lender\'s doors overnight. The Lower Town is close to rioting.', when: (s) => s.clocks.unrest > 45, weight: 2 },
  { id: 'mill', text: "Ostrander's has bought another mill on the river. The bank's hold on the city is growing.", when: (s) => s.clocks.leverage > 30, weight: 2 },
  { id: 'loaves', text: 'Bakers have shortened their loaves by a finger to cover the grain levy.', when: (s) => decree(s, 'grain_levy'), weight: 3 },
  { id: 'searches', text: 'Soldiers at the river chain are searching every barge twice. Barges are queued back past the bend.', when: (s) => decree(s, 'martial_law'), weight: 3 },
  { id: 'dole', text: 'The bread dole queue in the Lower Town starts before dawn. The streets have been calm since the dole began.', when: (s) => decree(s, 'bread_dole'), weight: 3 },
  { id: 'isbet', text: 'Isbet Hobb, Marta\'s eldest daughter, was seen in the Treasury gallery again, taking notes.', when: (s) => s.eventWeeks.hobbs_arrive !== undefined && s.npcs.isbet?.status === 'alive' },
  { id: 'ship', text: "A ship from Ostrander's home port is overdue. The bank's factors are short-tempered this week." },
  { id: 'pensions', text: "Old soldiers' pensions are three quarters late. The Crown keeps promising to pay next quarter." },
  { id: 'ice', text: 'Ice has formed on the river chain. Supplies cost more in winter.', when: (s) => ((s.week - 1) % 48) >= 36 },
  { id: 'fair', text: "The summer wool fair at Harrowmere is smaller than last year, because the buyers from the coast stayed away.", when: (s) => ((s.week - 1) % 48) >= 12 && ((s.week - 1) % 48) < 24 },
  { id: 'default_talk', text: 'Since the missed payment, every tavern argument ends with the same question: what will the bank take first?', when: (s) => !!s.flags.silver_lost, weight: 3 },
  // Act II: what the guild's choices set in motion, until the scene that pays them off
  { id: 'count_failed', text: "Ostrander's clerks on the Quays say the Treasury can't count its own stores. Fenn will take figures from before the war to the Council.", when: (s) => !!s.flags.count_failed, weight: 3, once: true },
  { id: 'first_call', text: "Ostrander's clerks on Quay Street say the bank paid 200 silver of your guild's loan, and your guild then refused the bank's call.", when: (s) => !!s.flags.first_call_refused, weight: 3, once: true },
  { id: 'vorn_asks', text: 'Factor Vorn has been to two other guild halls this month, asking them to argue for selling what the Crown still owns.', when: (s) => !!s.flags.vorn_declined, weight: 2, once: true },
  { id: 'vets_drill', text: 'Old soldiers from Cassel Ford drill on the green on Sundays. They say they will turn out for your guild if it comes to fighting.', when: (s) => !!s.flags.vets_ready, weight: 2, once: true },
  { id: 'vets_stay', text: 'The old soldiers at the Copper Kettle say your guild told them to stay out of the fighting if the bank collects by force.', when: (s) => !!s.flags.vets_home, weight: 2, once: true },
  { id: 'coop_no_fund', text: 'Nan Tolley tells the river steps that your guild asked the co-op to call off its strike fund. The porters are collecting anyway.', when: (s) => !!s.flags.coop_fund_refused, weight: 2, once: true },
  // Act II, part B (act2-3): the Fourteen's seats, until the vote and the scenes after it
  { id: 'seats_bought', text: "Lady Aske has bought the bank's two Council seats for the Fourteen. The families will vote on the Crown's Answer, and Aske says they will vote to stop paying the bank.", when: (s) => !!s.flags.seats_bought, weight: 3, once: true },
  { id: 'seat_money_lost', text: "The Fourteen's seat money never reached Quay Street. Ostrander's keeps its two Council seats.", when: (s) => !!s.flags.seat_silver_lost, weight: 3, once: true },
  { id: 'ferrers_terms', text: "Lord Ferrers' families have agreed to pay Ostrander's every year so the bank leaves their castles alone. The bank keeps its two Council seats.", when: (s) => !!s.flags.fourteen_ferrers, weight: 3, once: true },
  { id: 'fourteen_no_deal', text: "The Fourteen's meeting broke up without a decision. Ostrander's keeps its two Council seats.", when: (s) => !!s.flags.fourteen_out && !s.flags.seats_bought && !s.flags.aske_betrayed, weight: 2, once: true },
  { id: 'coster_ruined', text: "The lender's board has taken Alderman Coster's keys to the city scales. The aldermen say they will make up their own minds on the Crown's Answer.", when: (s) => !s.flags.orme_votes_bought && !!s.flags.coster_ruined, weight: 3, once: true },
  { id: 'strike_joined', text: "The porters are back at work. They say your guild's people stood on the picket at the chain stairs with them.", when: (s) => !!s.flags.strike_joined, weight: 3, once: true },
  { id: 'strike_broken', text: "The porters are back at work. They say your guild opened the quays for the lender. Dagny Fell says she is done with your guild.", when: (s) => !!s.flags.strike_broken, weight: 3, once: true },
  { id: 'strike_out', text: 'The porters are back at work. Dagny Fell tells the docks your guild stayed out of the strike.', when: (s) => !!s.flags.strike_out, weight: 2, once: true },
  // the vote on the Crown's Answer (the braid): what the guild did on the day
  { id: 'vote_porters', text: "Porters filled the Council's gallery for the vote on the Crown's Answer. They say they came because your guild asked them to.", when: (s) => !!s.flags.gallery_porters, weight: 4, once: true },
  { id: 'vote_brune', text: "Sister Brune's speech at the Council is read out in the Lower Town's churches. The lender's aldermen walked out before the vote.", when: (s) => !!s.flags.brune_spoke, weight: 4, once: true },
  { id: 'vote_aske', text: 'Lady Aske spoke for the Fourteen at the vote on the Crown\'s Answer. The families say she spoke because your guild asked her to.', when: (s) => !!s.flags.aske_spoke, weight: 4, once: true },
  { id: 'vote_vorn', text: "The whole city now knows that Ostrander's wants to write the next treaty. Your guild read it into the Council's record.", when: (s) => !!s.flags.vorn_words_read, weight: 4, once: true },
  { id: 'vote_paid', text: "People on Quay Street say your guild paid the lender's aldermen for their votes on the Crown's Answer.", when: (s) => !!s.flags.aldermen_paid, weight: 4, once: true },
  // Act II, part C (act2-4): what each answer's scenes set in motion, until Act III reads it
  { id: 'chain_guard', text: "Your guild's people stand watch at the chain house for Ostrander's. The porters on the quays are angry about it.", when: (s) => !!s.flags.chain_guard && s.week <= 96, weight: 3, once: true },
  { id: 'chain_hobbs', text: "Hobb & Daughters guard the chain house for Ostrander's now. Their people take the tolls at the chain.", when: (s) => !!s.flags.chain_hobbs && !s.flags.hobbs_wren && s.week <= 96, weight: 3, once: true },
  { id: 'chain_declined', text: "Ostrander's has hired men from Port Anselm to watch the chain house until the bank's guards arrive. The bank's clerks say your guild turned the work down.", when: (s) => !!s.flags.chain_declined && s.week <= 96, weight: 2, once: true },
  { id: 'aske_held', text: "The bank's assessors came back from Aske without the keys. People on Drover's Road say your guild's people held the gate.", when: (s) => !!s.flags.aske_castle_held, weight: 3, once: true },
  { id: 'aske_lost', text: "Lady Aske has left her castle for her cousins in Harrowmere. The bank's assessors hold the keys.", when: (s) => !!s.flags.aske_castle_lost && !s.flags.aske_evicted, weight: 3, once: true },
  { id: 'aske_evicted', text: "People on Drover's Road say your guild helped the bank's assessors put Lady Aske out of her castle.", when: (s) => !!s.flags.aske_evicted, weight: 3, once: true },
  { id: 'oda_seat', text: "Sister Brune told the Lower Town from the pulpit to pay the household tax. Saint Oda's now has a seat on the Council.", when: (s) => !!s.flags.oda_seat && !s.flags.oda_defiant, weight: 3, once: true },
  { id: 'oda_defiant', text: "Sister Brune took the Treasury's Council seat and preached against the household tax the same Sunday. Fenn is angry with Saint Oda's.", when: (s) => !!s.flags.oda_defiant, weight: 3, once: true },
  { id: 'oda_refused', text: "Saint Oda's turned down a seat on the Council. The Lower Town says Sister Brune wouldn't sell her pulpit to the Treasury.", when: (s) => !!s.flags.oda_refused, weight: 3, once: true },
  { id: 'levy_guarded', text: "The Lower Town says your guild walked the tax collectors' cart down Tallow Street.", when: (s) => !!s.flags.collectors_guarded, weight: 3, once: true },
  { id: 'levy_shelter', text: 'Families who lost their beds to the tax collectors slept in your guild\'s hall. The Lower Town has heard about it.', when: (s) => !!s.flags.hall_shelter, weight: 3, once: true },
  { id: 'levy_out', text: "A crowd turned over the tax collectors' cart on Tallow Street. The watch says your guild's people stayed in the hall while it happened.", when: (s) => !!s.flags.levy_out, weight: 2, once: true },
  { id: 'penny_published', text: "The Assay Office's weights for the new penny are pinned to its door. The penny carries less silver than the Council's decree allows.", when: (s) => !!s.flags.penny_published, weight: 3, once: true },
  { id: 'penny_delayed', text: "People say Master Assayer Plaice has tested the new penny and is keeping quiet at the Treasury's request.", when: (s) => !!s.flags.penny_delayed && s.week < 110 && s.npcs.plaice?.status === 'alive', weight: 3, once: true },
  { id: 'penny_sold', text: "The lender's moneychangers had new scales on their tables before anyone knew the new penny was light. Quay Street says your guild sold them the figures.", when: (s) => !!s.flags.penny_sold_lender, weight: 3, once: true },
  { id: 'scales_guarded', text: "Your guild's people stand by the lender's city scales. The Lower Town's traders are angry with the guild for it.", when: (s) => !!s.flags.scales_guarded && s.week <= 96, weight: 3, once: true },
  { id: 'pennies_count', text: 'A sign chalked on your hall door says the guild takes a penny as a penny. The stalls on Tallow Street send it their trade.', when: (s) => !!s.flags.pennies_by_count && s.week <= 96, weight: 3, once: true },
  { id: 'scales_out', text: 'More stalls have closed on Fish Quay. The lender takes light pennies at what they weigh.', when: (s) => !!s.flags.scales_out && s.week <= 96, weight: 2, once: true },
  { id: 'bank_side', text: "Ostrander's has paid your guild a retainer. Quay Street says the bank will call on the guild when it starts collecting.", when: (s) => !!s.flags.bank_side, weight: 3, once: true },
  { id: 'bank_refused', text: "Factor Vorn has offered retainers to every licensed guild in Varrow. People say your guild turned her down.", when: (s) => !!s.flags.bank_refused, weight: 3, once: true },
  { id: 'seats_fourteen', text: "The Fourteen sit in Ostrander's old seats on the Council. Your guild backed them.", when: (s) => !!s.flags.seats_fourteen, weight: 3, once: true },
  { id: 'seats_lowertown', text: "The porters and trades now hold Ostrander's old seats on the Council as well as their own. The Lower Town says your guild backed them for it.", when: (s) => !!s.flags.seats_lowertown, weight: 3, once: true },
  { id: 'seats_empty', text: "Ostrander's chairs stand empty in the Council chamber. The Council hasn't given the bank's seats to anyone.", when: (s) => !!s.flags.seats_empty, weight: 2, once: true },
  { id: 'paid_talk', text: "People are still talking about the silver reaching the coast.", when: (s) => !!s.flags.silver_delivered, weight: 3, once: true },
];

// ---------------------------------------------------------------------------
// In the hall: Jory Abbot's occasional remarks in the week report
// ---------------------------------------------------------------------------

export interface HallLine {
  id: string;
  text: string;
  when?: (s: GameState) => boolean;
  weight?: number;
}

const home = (s: GameState) => s.members.filter((m) => m.status !== 'dead' && m.status !== 'left' && m.status !== 'mission');
const crew = (s: GameState) => s.members.filter((m) => m.status !== 'dead' && m.status !== 'left');

/** Someone died in the last week, after the guildmaster chose how the roll keeps the dead. */
const newDeathSinceRoll = (s: GameState) =>
  s.eventWeeks.jory_page !== undefined && s.members.some((m) => m.status === 'dead' && (m.diedWeek ?? -99) >= s.week - 1 && (m.diedWeek ?? -99) > (s.eventWeeks.jory_page ?? 0));

export const JORY: HallLine[] = [
  { id: 'j_candles', text: 'Jory says there is less than sixty silver in the strongbox.', when: (s) => s.crowns < 60, weight: 3 },
  { id: 'j_loan', text: 'Jory reminds you that the loan payment is due this week.', when: (s) => s.loans.some((l) => l.dueWeek - s.week <= 1 && loanStillDue(l) > 0), weight: 2 },
  { id: 'j_watch', text: "Jory says a man from the watch has walked past the hall four times today. The guild's Heat is drawing attention.", when: (s) => s.heat >= 40, weight: 3 },
  { id: 'j_renown', text: "Jory says more people in Varrow know the guild's name now. Its renown is growing.", when: (s) => s.renown >= 15 },
  { id: 'j_candle', text: 'Jory has left a candle burning in the hall for the dead.', when: (s) => s.members.some((m) => m.status === 'dead' && (m.diedWeek ?? -99) >= s.week - 1), weight: 4 },
  // the roll of the dead, as the guildmaster chose in A Page in the Roll
  { id: 'j_roll_board', text: 'Jory has painted the newest name on the board of the dead in the hall.', when: (s) => !!s.flags.roll_names_hung && newDeathSinceRoll(s), weight: 5 },
  { id: 'j_roll_struck', text: 'Jory has struck through the newest page in the guild roll with his ruler.', when: (s) => !!s.flags.roll_struck && newDeathSinceRoll(s), weight: 5 },
  { id: 'j_pegs', text: 'Jory says the hall is crowded. More people means a bigger wage bill.', when: (s) => crew(s).length >= 8 },
  { id: 'j_stores', text: 'Jory says the stores are low. Soon there will be too few supplies to feed everyone at home.', when: (s) => s.supplies < home(s).length * 2, weight: 2 },
  { id: 'j_quiet', text: 'Jory says supper was very quiet tonight. Morale is low, and people who stay unhappy for long will desert.', when: (s) => crew(s).length > 0 && crew(s).reduce((a, m) => a + m.morale, 0) / crew(s).length < 35, weight: 2 },
  { id: 'j_still', text: "Jory has added the stillroom's upkeep to the weekly costs in the ledger.", when: (s) => (s.facilities.stillroom ?? 0) >= 1 },
  { id: 'j_letter', text: "Jory has pinned Fenn's letter to the wall above his desk.", when: (s) => s.eventWeeks.fenn_letter !== undefined },
  { id: 'j_tapestry', text: 'Jory dusts the tapestry every morning. Visitors to the hall stop to look at it.', when: (s) => !!s.flags.tapestry_bought },
  { id: 'j_back_door', text: 'Jory has put a second bolt on the stores door. Supplies keep going missing while the Mudlarks are against you.', when: (s) => (s.factions.mudlarks?.standing ?? 0) <= -25, weight: 2 },
  // promises the guild made in Act II, until the vote they are about
  { id: 'j_vorn_quiet', text: "Jory reminds you that the guild promised Vorn to keep the bank's plan for the next treaty from the Council.", when: (s) => !!s.flags.vorn_silence && s.week <= 72 },
  { id: 'j_vorn_sale', text: 'Jory reminds you that the guild promised Vorn to back the sale when the Council votes on the Crown\'s Answer. Backing no answer breaks the promise too.', when: (s) => !!s.flags.vorn_carry && !s.flags.vorn_promise_broken && s.week <= 72 },
  { id: 'j_vorn_words', text: "Jory has written down what Vorn said about the next treaty and keeps it with the Council papers.", when: (s) => !!s.flags.vorn_refused && s.week <= 72 },
  { id: 'j_first_look', text: "Jory has written Vorn's promise in the ledger: the guild sees anything the bank sells before anyone else.", when: (s) => !!s.flags.vorn_first_look },
  { id: 'j_count_done', text: "Jory has pinned Fenn's note of thanks for the count of the Crown's stores. Fenn trusts the guild more for it.", when: (s) => !!s.flags.count_done && s.week <= 72 },
  { id: 'j_penny_fenn', text: "Jory has entered Fenn's 80 silver for Mirela's figures. Fenn trusts the guild to keep the Treasury's secrets.", when: (s) => !!s.flags.penny_sold_fenn && s.week <= 72 },
  { id: 'j_orme_bought', text: "Jory reminds you that Orme will bring the lender's two seats to whatever answer the guild backs, except thinner pennies.", when: (s) => !!s.flags.orme_votes_bought && !s.flags.coster_left && s.week <= 72 },
  { id: 'j_orme_contested', text: "Jory notes that Coster is still telling the aldermen to sell. The lender's two seats vote to sell until the guild lobbies them once at the Council, or twice to stop paying the bank.", when: (s) => !!s.flags.orme_votes_bought && !!s.flags.coster_left && s.week <= 72 },
  { id: 'j_coop_fund', text: "Jory says Nan Tolley has counted the guild's 60 silver into the co-op's strike fund.", when: (s) => !!s.flags.coop_fund_paid && s.week <= 72 },
  { id: 'j_orme_votes', text: "Jory notes that the guild turned down Orme's offer, so the lender's two seats will vote their own way on the Crown's Answer.", when: (s) => !s.flags.coster_owned && !!s.flags.orme_votes_refused && s.week <= 72 },
  { id: 'j_coop_hall', text: 'The co-op meets in the hall on Thursday nights. Jory says a man from the watch counts the people going in.', when: (s) => !!s.flags.coop_hall && s.week <= 72 },
  { id: 'j_coster_left', text: "Jory notes that Coster's deal with the bank stands, so the lender's two seats will vote to sell what the Crown owns.", when: (s) => !s.flags.orme_votes_bought && !!s.flags.coster_left && s.week <= 72 },
  { id: 'j_coster_owned', text: "Jory reminds you that the lender's two seats will vote the guild's way on the Crown's Answer, except for thinner pennies. To stop paying the bank, the guild still has to lobby them once.", when: (s) => !!s.flags.coster_owned && s.week <= 72 },
  { id: 'j_advice_none', text: "Jory notes that Fenn will vote the Treasury's three seats his own way on the Crown's Answer.", when: (s) => !!s.flags.advice_none && s.week <= 72 },
  { id: 'j_advice', text: "Jory has written down the guild's advice to Fenn. The Treasury's three seats will vote for it on the Crown's Answer.", when: (s) => !!(s.flags.advice_sell || s.flags.advice_tax || s.flags.advice_debase || s.flags.advice_default) && s.week <= 72 },
  { id: 'j_answer_won', text: "Jory has pinned the Council's notice of the Crown's Answer above his desk. The guild backed the answer that won.", when: (s) => !!s.flags.answer_guild_won && s.week <= 84 },
  { id: 'j_answer_lost', text: "Jory has filed the Council's notice of the Crown's Answer. The guild backed an answer that lost.", when: (s) => !!s.flags.answer_guild_lost && s.week <= 84 },
  { id: 'j_bank_undecided', text: "Jory has written in the ledger that the guild owes Vorn an answer on the bank's retainer by the spring.", when: (s) => !!s.flags.bank_undecided && s.week <= 96 },
  { id: 'j_penny_proof', text: "Mirela's figures on the light pennies are locked in the strongbox.", when: (s) => !!s.flags.penny_proof },
  { id: 'j_lines', text: 'Jory has brought the ledger up to date. He says the books balance.' },
  { id: 'j_stove', text: 'Jory says this is the coldest the hall has been in years. Supplies cost more in winter.', when: (s) => (s.week - 1) % 48 >= 36 },
  { id: 'j_hobbs', text: "Jory says one of the Hobb girls has watched the hall from the Copper Kettle all week. Hobb & Daughters, a rival guild, are after your contracts.", when: (s) => s.rivals.hobbs.active && s.rivals.hobbs.aggression >= 0.6 },
  { id: 'j_mayne', text: 'Jory says Captain Mayne bought him a drink and tried to recruit him.', when: (s) => !!s.flags.ninth_active && s.npcs.mayne?.status === 'alive' },
];
