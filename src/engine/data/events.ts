import { seasonOf } from '../core/calendar';
import type { EventChoice, GameState, Member, NpcId } from '../core/types';
import { PROFESSIONS } from './professions';
import { CAST_RANDOM, CAST_STORY } from './cast';
import { BACKER_STORY } from './backer-scenes';
import { ACT2_STORY } from './act2-scenes';
import { ACT2_COUNCIL_STORY } from './act2-council';
import { ACT2_ANSWER_STORY } from './act2-answer';
import { ACT2_CLOSE_STORY } from './act2-close';
import { rosterCap } from '../economy/buildings';
import { storyPay } from '../economy/board';

type Txt = string | ((s: GameState, m?: Member) => string);
type Choices = EventChoice[] | ((s: GameState, m?: Member) => EventChoice[]);

export interface EventNodeDef {
  text: Txt;
  speaker?: string;
  choices: Choices;
}

export interface EventDef {
  id: string;
  title: string;
  text: Txt;
  speaker?: string;
  story?: boolean;
  // a side thread's beat (the backers): fires only in a week no main story beat takes
  minor?: boolean;
  // story beats fire somewhere inside this window of weeks (forced on the last week)
  window?: [number, number];
  // story beats that must have fired first (keeps the narrative in order)
  after?: string[];
  chance?: number; // per-week chance inside the window (default 0.45)
  condition?: (s: GameState) => boolean;
  weight?: number; // random event weight
  cooldown?: number; // weeks before it can recur
  // member-focused events pick one eligible member
  member?: (s: GameState, m: Member) => boolean;
  // named characters who appear; the event won't fire unless they're all alive
  npcs?: NpcId[];
  choices: Choices;
  nodes?: Record<string, EventNodeDef>;
}

/** One line in the charter scene about who put up the money. */
// who paid for the guild license; it follows the line saying the guild owes the lender (faction id 'weighhouse')
const BACKER_LINE: Record<string, string> = {
  veterans: 'Four old soldiers paid for the license out of their back pay.',
  merchant: 'One of those merchants, a wool merchant, paid for the license.',
  coop: 'The porters and small traders of the Lower Town paid for the license.',
  college: 'Two Arcanists paid for the license. The college of magic had expelled them after a fire.',
};

/** Act I story jobs Half a Year reports on: it waits until none is on the board or on the road. */
const HALF_YEAR_JOBS = ['false_weights', 'fever_salts', 'ansel_chain', 'last_tapestry', 'aske_plate'];
/** The titles of Act I story jobs still on the board or on the road. */
const openHalfYearJobs = (s: GameState) => [
  ...s.board.filter((c) => HALF_YEAR_JOBS.includes(c.templateId)).map((c) => c.title),
  ...s.missions.filter((m) => HALF_YEAR_JOBS.includes(m.contract.templateId) && !m.report).map((m) => m.contract.title),
];
const living = (s: GameState) => s.members.filter((m) => m.status !== 'dead' && m.status !== 'left');
const first = (m?: Member) => (m ? m.name.split(' ')[0] : 'They');

// ---------------------------------------------------------------------------
// Act I: The First Collection
// ---------------------------------------------------------------------------

const vornQuestions = (s: GameState): EventChoice[] =>
  [
    !s.flags.vorn_q_people && {
      label: 'What happens to the people you collect from?',
      detail: 'Lower Town +2 (the porter outside hears you ask)',
      effects: { flag: 'vorn_q_people', standing: { lowertown: 2 } },
      next: 'people',
      resultText: '',
    },
    !s.flags.vorn_q_hobbs && {
      label: 'Why not hire Hobb & Daughters? They do this already.',
      detail: '+1 Intel on your rival',
      effects: { flag: 'vorn_q_hobbs', intel: 1 },
      next: 'hobbs',
      resultText: '',
    },
    !s.flags.vorn_q_want &&
      !s.flags.vorn_slip && {
      label: 'What does the bank really want from Varrow?',
      detail: 'Guile check: see what she is keeping back',
      check: { approach: 'guile', difficulty: 14 },
      effects: { flag: 'vorn_slip' },
      failEffects: { flag: 'vorn_q_want' },
      next: 'want',
      failNext: 'want_fail',
      resultText: '',
    },
    { label: "Let's talk terms.", effects: {}, next: 'terms', resultText: '' },
  ].filter(Boolean) as EventChoice[];

const CORE_STORY: EventDef[] = [
  {
    id: 'charter',
    story: true,
    window: [1, 1],
    title: 'A Guild License and a Debt',
    text: (s) =>
      `This morning the Treasury, the Crown office that runs the realm's money, gave your guild its license. From today, Ledger & Blade can take paid work anywhere in the realm.\n\n` +
      `The guild owes ${Math.ceil(s.loans[0]?.principal ?? 800)} silver to the lender, a group of merchants who lent you the money for the hall. ${BACKER_LINE[s.start?.backer ?? 'merchant']}\n\n` +
      'Jory Abbot, the clerk who keeps the hall\'s books, offers to show you round.',
    choices: [
      { label: 'Let Jory show you round', effects: {}, next: 'people', resultText: '' },
      { label: 'Skip the tour', detail: 'Go straight to spending the last of the coin', effects: {}, next: 'start', resultText: '' },
    ],
    nodes: {
      people: {
        speaker: 'Jory Abbot',
        text: (s) => {
          const crew = living(s);
          const names = crew.map((m) => `${first(m)} the ${PROFESSIONS[m.profession].name}`);
          const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? 'nobody yet';
          return (
            `Your people are waiting in the common room: ${list}.\n\n` +
            `"${crew.reduce((n, m) => n + m.wage, 0)} silver a week in wages, whether there's work or not," Jory says.\n\n` +
            'Each week, anyone at the hall can be given an order: rest, train, gather rumors, work the docks. Anyone badly hurt must rest.'
          );
        },
        choices: [
          { label: 'On to the strongbox', detail: 'Your people and their weekly orders are on the Roster', effects: {}, next: 'loan', resultText: '' },
          { label: "That's enough for now", effects: {}, next: 'start', resultText: '' },
        ],
      },
      loan: {
        speaker: 'Jory Abbot',
        text: (s) => {
          const l = s.loans[0];
          return (
            `The ledger sits on the strongbox under the stairs. "We owe the lender ${Math.ceil(l?.principal ?? 800)} silver," Jory says. "The first payment is ${l?.paymentDue ?? 48} silver, in week ${l?.dueWeek ?? 6}, then one every four weeks after that."\n\n` +
            '"Miss three payments and the lender takes the hall. I\'ve seen it done."\n\n' +
            'Paying early cuts the interest, and the lender counts it toward the next payment.'
          );
        },
        choices: [
          { label: 'On to the notice board', detail: 'Your silver and the loan are on the Hall screen', effects: {}, next: 'board', resultText: '' },
          { label: "That's enough for now", effects: {}, next: 'start', resultText: '' },
        ],
      },
      board: {
        speaker: 'Jory Abbot',
        text:
          'By the door there is a notice board. "Work gets pinned there," Jory says. "Debts to chase and wagons to guard, mostly. Now and then something in the tunnels under the Lower Town that needs clearing out."\n\n' +
          'You pick a job and the people for it.\n\n' +
          '"Try to get them ready so they all make it back home."',
        choices: [{ label: "That's the hall, then", detail: 'Jobs are on Contracts, and squads that are out are on the Field', effects: {}, next: 'start', resultText: '' }],
      },
      start: {
        speaker: 'Jory Abbot',
        text: '"There\'s a little left over from the loan," Jory says.\n\nHow do you start?',
        choices: (s) => [
          {
            label: 'Arm the guild',
            detail: "Another Mail Hauberk (protection 4, like your Vanguard's, against 1 or 2 for your other people's armor) and 2 Fire Oils (each gives one member a fire weapon for one trip). Fire is strong against trolls and swarms. Shop value 91 silver. No weekly cost.",
            effects: { flag: 'start_arms' },
            resultText: 'You buy a mail hauberk and two flasks of fire oil.',
          },
          // the college backers already brought one Arcanist, so theirs is a second
          s.start?.backer === 'college'
            ? {
                label: 'Hire a second Arcanist',
                detail: `Another college-trained Arcanist joins with no sign-on fee. Arcanists are trained in Arcana, which is spellwork. Their wage is at least ${PROFESSIONS.arcanist.wage} silver a week, paid from week 1.`,
                effects: { freeRecruit: true },
                resultText: 'Word gets round the college that one of its own is hiring. A second Arcanist turns up the next morning with a sack of books.',
              }
            : {
                label: 'Hire an Arcanist',
                detail: `A college-trained Arcanist joins with no sign-on fee. Arcanists are trained in Arcana, which is spellwork. Their wage is at least ${PROFESSIONS.arcanist.wage} silver a week, paid from week 1.`,
                effects: { freeRecruit: true },
                resultText: 'A young Arcanist from the college signs on for the work and the wage.',
              },
          {
            label: 'Keep the coin',
            detail: ((wages: number) => `+80 silver now. Your people's wages are ${wages} silver a week, so this pays ${wages > 80 ? 'part of one week' : `${Math.floor(80 / wages)} full week${Math.floor(80 / wages) === 1 ? '' : 's'}`} of wages.`)(s.members.filter((m) => m.status !== 'dead' && m.status !== 'left').reduce((n, m) => n + m.wage, 0)),
            effects: { crowns: 80 },
            resultText: 'You put the eighty silver in the strongbox under the stairs.',
          },
        ],
      },
    },
  },
  {
    id: 'ostrander_agent',
    story: true,
    // Vorn talks about Marta; she is always alive in weeks 2-3, and listing her keeps the path tool's check honest
    npcs: ['vorn', 'marta'],
    window: [2, 3],
    chance: 0.6,
    title: "A Visitor from Ostrander's",
    text:
      "There's a woman from Ostrander's, the foreign bank the Crown owes, in your front room.\n\n" +
      '"Maelis Vorn. I run the bank\'s office on Quay Street. I have work for you."',
    choices: [
      { label: 'Hear her out', effects: {}, next: 'pitch', resultText: '' },
      {
        label: 'Show her the door',
        detail: "Ostrander's −10, Lower Town +6",
        effects: { standing: { ostranders: -10, lowertown: 6 }, npc: { id: 'vorn', attitude: -15 } },
        resultText: "She leaves without arguing. By evening the Lower Town has heard that you threw the bank's agent out. They like you for it.",
      },
    ],
    nodes: {
      pitch: {
        speaker: 'Factor Vorn',
        text:
          '"We\'re owed money all over this city. Three hundred debts at last count, and I have four clerks to chase them."\n\n' +
          '"You\'d mostly be knocking on doors and carrying things out. We pay when the job\'s done, and we pay better than the Treasury."',
        choices: vornQuestions,
      },
      people: {
        speaker: 'Factor Vorn',
        text:
          '"I keep people from getting hurt where I can. They lose whatever they put up against the loan. Sometimes that\'s a loom. Sometimes it\'s the house."\n\n' +
          '"If the Crown stops paying, the treaty lets the bank close the river. Then everyone down there loses something. I\'d rather it not come to that."',
        choices: vornQuestions,
      },
      hobbs: {
        speaker: 'Factor Vorn',
        text:
          '"We use them. Marta Hobb charges too much and her girls are rough with people."\n\n' +
          '"She will be angry about it. Better you hear that from me."',
        choices: (s) => [...vornQuestions(s)],
      },
      want: {
        speaker: 'Factor Vorn',
        text:
          '"To get paid."\n\n' +
          'You wait a moment expecting her to elaborate, but that\'s all she has to say.\n\n' + // the owner's wording (playtest note 49)
          // the Guile check's result: vorn_slip says the guild learned this, so the node must say it
          'Her papers are open on the table. One page is the bank\'s own draft of a new treaty, for the day the Crown misses a payment.',
        choices: vornQuestions,
      },
      want_fail: {
        speaker: 'Factor Vorn',
        text: '"To be repaid," she says. "It\'s a bank. Do you have a real question?"',
        choices: vornQuestions,
      },
      terms: {
        speaker: 'Factor Vorn',
        text: '"So. Do you want the work?"',
        choices: [
          {
            label: "We'll work for the bank.",
            detail: "Ostrander's +10, Lower Town −5. Unlocks bank contracts.",
            effects: { standing: { ostranders: 10, lowertown: -5 }, flag: 'ostranders_open', npc: { id: 'vorn', attitude: 15 } },
            resultText: '"Good. You\'ll have your first job by the end of the week."',
          },
          {
            label: "We'll take your jobs case by case.",
            detail: "Ostrander's +3. Unlocks bank contracts.",
            effects: { standing: { ostranders: 3 }, flag: 'ostranders_open', npc: { id: 'vorn', attitude: 5 } },
            resultText: '"That\'s what most people say at first." She writes it down in a small book and leaves.',
          },
          {
            label: 'Not today.',
            detail: "Ostrander's −2. You can court the bank later from the Realm screen.",
            effects: { standing: { ostranders: -2 }, npc: { id: 'vorn', attitude: -5 } },
            resultText: '"Suit yourself. You know where Quay Street is."',
          },
        ],
      },
    },
  },
  {
    id: 'hobbs_arrive',
    story: true,
    after: ['ostrander_agent'],
    npcs: ['marta', 'isbet'],
    window: [4, 6],
    chance: 0.5,
    title: 'Hobb & Daughters',
    text: (s) =>
      "Marta Hobb lets herself in, leaning on a black umbrella, with two of her daughters behind her. Hobb & Daughters have collected debts in Varrow for thirty years.\n\n" +
      (s.factions.ostranders.standing >= 8
        ? '"Now, I hear you\'ve been doing little jobs for the bank," she says, sitting down. "Those used to be my little jobs. I thought we should have a chat before anybody gets upset."\n\n'
        : '"I like to call on the new guilds," she says, sitting down. "Most of them close within the year, so I say hello early."\n\n') +
      '"So here\'s my offer. You pay me a quarter of what your contracts bring in, and my girls leave your work alone. Everybody stays friends."',
    speaker: 'Marta Hobb',
    choices: [
      { label: "What's in it for me, exactly?", effects: {}, next: 'details', resultText: '' },
      { label: 'Refuse politely', detail: 'Hobb & Daughters become more aggressive.', effects: { rivalAggression: 0.15, npc: { id: 'marta', attitude: -5 } }, resultText: '"Suit yourself, dear." She leaves with her daughters.' },
    ],
    nodes: {
      details: {
        speaker: 'Marta Hobb',
        text:
          '"Peace and quiet, dear. My girls stop bidding against you. And I play cards with two of the aldermen who run the lender. They think poorly of you at the moment. I could fix that. I\'ll pay you a hundred and fifty silver today for that quarter share."\n\n' +
          'Her eldest daughter, Isbet, is at your weapon rack, checking the edge on one of your swords.',
        choices: [
          {
            label: 'Sell her the share',
            detail: "+150 silver now, Lender +6. She takes 25% of all contract pay. Renown −3, the Hobbs' renown +5. The Hobbs compete far less.",
            effects: { crowns: 150, renown: -3, rivalRenown: 5, rivalAggression: -0.35, flag: 'hobbs_share', standing: { weighhouse: 6 }, npc: { id: 'marta', attitude: 15 } },
            resultText: 'Marta counts out the coins herself and has Isbet write you a receipt.',
          },
          {
            label: 'Refuse politely',
            detail: 'Hobb & Daughters become more aggressive.',
            effects: { rivalAggression: 0.15, npc: { id: 'marta', attitude: -5 } },
            resultText: '"Suit yourself, dear." She leaves with her daughters.',
          },
          {
            label: 'Humiliate her in front of her daughters',
            detail: 'Guile check. Success: Renown +4, and it becomes personal. Failure: Renown −2. Either way, the Hobbs grow much more aggressive.',
            check: { approach: 'guile', difficulty: 13 },
            effects: { renown: 4, rivalAggression: 0.2, feud: 25, npc: { id: 'marta', attitude: -25 } },
            failEffects: { renown: -2, rivalAggression: 0.35, feud: 15, npc: { id: 'marta', attitude: -10 } },
            resultText: 'You make a joke about the umbrella, and her youngest daughter laughs at it. By evening the joke is being repeated in taverns all along the river. Marta will remember this.',
            failText: 'Marta laughs and pats your hand. People repeat that story all week, and you come off worse in it.',
          },
        ],
      },
    },
  },
  {
    id: 'bread_riot',
    story: true,
    npcs: ['dagny'],
    window: [5, 7],
    chance: 0.45,
    condition: (s) => s.clocks.unrest >= 31 || s.week >= 7,
    title: 'Bread and Stones',
    text:
      "The grain levy came in at dawn. By noon the Lower Town had overturned two bakers' carts and broken most of the lender's windows. Porters are at your door asking for help. Behind them, a Treasury clerk is offering a purse to whoever clears the square.",
    choices: [
      {
        label: 'Feed them from the guild stores',
        detail: 'Give 8 Supplies. Lower Town +10, Unrest −5.',
        requires: { supplies: 8 },
        effects: { supplies: -8, standing: { lowertown: 10 }, clocks: { unrest: -5 }, renown: 1, flag: 'riot_fed' },
        next: 'dagny',
        resultText: 'Your people hand out bread from the stores. The crowd in the street thins out as word gets round.',
      },
      {
        label: 'Pay the bakers to open their ovens',
        detail: '−35 silver. Lower Town +8, Unrest −4.',
        requires: { crowns: 35 },
        effects: { crowns: -35, standing: { lowertown: 8 }, clocks: { unrest: -4 }, flag: 'riot_fed' },
        next: 'dagny',
        resultText: 'You pay three bakeries to keep their ovens going all afternoon. Once people have bread, the crowd breaks up.',
      },
      {
        label: 'Take the Treasury\'s purse and clear the square',
        detail: '+60 silver, Treasury +5, Lower Town −5. What happens next is up to you.',
        effects: { crowns: 60, standing: { exchequer: 5, lowertown: -5 } },
        next: 'square',
        resultText: 'Your people pick up cudgels and shields and head for the bread market.',
      },
      {
        label: 'Bar the doors',
        detail: 'Unrest +4.',
        effects: { clocks: { unrest: 4 }, flag: 'riot_barred' },
        resultText: 'You lock up and wait. The riot is over by nightfall, and the city is angrier than before.',
      },
    ],
    nodes: {
      dagny: {
        speaker: 'Dagny Fell, Porters\' Fraternity',
        text:
          'One of the porters stays behind when the rest have gone, a big woman with a cargo hook on her belt.\n\n' +
          '"Dagny Fell. I carry for the Fraternity. Anyone who feeds us wants something for it. So what do you want?"',
        choices: [
          {
            label: '"Your ears on the docks."',
            detail: '+2 Intel now. Dagny becomes a contact.',
            effects: { intel: 2, flags: ['dagny_contact', 'met_dagny'], npc: { id: 'dagny', attitude: 10 } },
            resultText: '"All right. If something comes off a boat, I\'ll know about it, and then you will too."',
          },
          {
            label: '"Nothing. Eat."',
            detail: 'Lower Town +4',
            effects: { standing: { lowertown: 4 }, flags: ['dagny_friend', 'met_dagny'], npc: { id: 'dagny', attitude: 25 } },
            resultText: 'She laughs. "You\'re mad. All right." By the end of the week she has told the story in every tavern on the river.',
          },
        ],
      },
      square: {
        text: 'The bread market is packed. Someone throws a stone at your people. The crowd pushes forward.',
        choices: [
          {
            label: 'Hold the line without drawing blood',
            detail: 'Endurance check. Success: Unrest −2, Treasury +3. Failure: someone is hurt, porters are hurt clearing the square, Unrest +2.',
            check: { approach: 'endurance', difficulty: 9 },
            effects: { clocks: { unrest: -2 }, standing: { exchequer: 3 }, flag: 'riot_held' },
            failEffects: { wounds: 20, clocks: { unrest: 2 }, flag: 'riot_broken' },
            resultText: 'Your people lock shields and take the shoving until the crowd goes home. No one is hurt. The porters respect you for it.',
            failText: 'The line gives way. One of your people is trampled, and the rest clear the square with cudgels. Porters are hurt.',
          },
          {
            label: 'Break them up',
            detail: 'Treasury +5, Lower Town −6, Unrest +3, Heat +3',
            effects: { standing: { exchequer: 5, lowertown: -6 }, clocks: { unrest: 3 }, heat: 3, flag: 'riot_broken' },
            resultText: 'You clear the square in a few minutes. The Treasury clerk is pleased, and the Lower Town knows it was your guild.',
          },
        ],
      },
    },
  },
  {
    id: 'silver_summons',
    story: true,
    after: ['ostrander_agent'],
    npcs: ['fenn'],
    window: [7, 9],
    chance: 0.5,
    title: 'Summoned to the Treasury',
    speaker: 'Lord Treasurer Aubrey Fenn',
    text:
      'Lord Treasurer Aubrey Fenn sees you in a cold and bare office.\n\n' +
      '"The Crown\'s payment day is coming, and for once we have it: three wagons of silver, most of the silver dishes and candlesticks the palaces have left. I\'m sorry to ask, but I need someone to see it safely to Port Anselm and the bank\'s ships."',
    choices: (s) => summonsChoices(s),
    nodes: {
      route: {
        speaker: 'Lord Treasurer Fenn',
        text:
          '"My clerks know the route. So does the guard captain, and so does Vorn, because the bank insists on knowing everything. If someone wanted to rob it, they\'d try the ford at Wenmouth. You can\'t see that stretch of road from either bank."',
        choices: (s) => summonsChoices(s),
      },
      stakes: {
        speaker: 'Lord Treasurer Fenn',
        text:
          'You tell him about the bank\'s draft of the next treaty that you saw in Vorn\'s papers.\n\n' +
          '"That explains a few things," Fenn says. "Thank you. I won\'t forget that."',
        choices: (s) => summonsChoices(s),
      },
      pay: {
        speaker: 'Lord Treasurer Fenn',
        // the convoy's real posted pay (playtest note 42; story-summary §8.5), not a hand-written figure
        text: (s) => `"${storyPay(s, 'silver_convoy')} silver. It comes out of what's left after the payment, and there isn't much left."`,
        choices: (s) => summonsChoices(s),
      },
      pay_ok: {
        speaker: 'Lord Treasurer Fenn',
        text: (s) => `"All right, ${storyPay(s, 'silver_convoy') + 60}. Please don't mention it to the guard captain."`,
        choices: (s) => summonsChoices(s),
      },
      pay_fail: {
        speaker: 'Lord Treasurer Fenn',
        text: (s) => `"Everyone is being squeezed this year, including me. ${storyPay(s, 'silver_convoy')} silver."`,
        choices: (s) => summonsChoices(s),
      },
    },
  },
  {
    id: 'quarter_day',
    story: true,
    after: ['silver_summons'],
    // fires soon after the silver's fate is known, however long the convoy took
    window: [9, 18],
    chance: 0.7,
    condition: (s) => !!(s.flags.silver_delivered || s.flags.silver_lost || s.flags.silver_declined),
    title: "The Crown's Payment Day",
    text: (s) =>
      s.flags.silver_delivered
        ? 'At noon the cathedral bells ring to say the payment has reached Port Anselm. The Crown has paid for one more quarter.' +
          (s.flags.vorn_misled ? ' The bank\'s factor at Port Anselm went by the date you gave Vorn and was a week too late for the wagons.' : '') +
          '\n\nA courier brings you a letter from Fenn. He thanks you and offers you a reward.'
        : s.flags.silver_lost
          ? 'At noon there are no bells. For the first time in twenty-two years, the Crown has missed a payment to Ostrander\'s.\n\nBy evening the bank\'s clerks are going door to door with lists. A note from Vorn asks to see you.' +
            (s.flags.vorn_honest ? ' At the bottom she has written, "I did tell you which stretch of road to watch."' : '') +
            (s.flags.vorn_told && !s.flags.silver_abandoned ? ' You gave her the date the wagons would leave. She may have passed it on.' : '')
          : `At noon the bells ring. Hobb & Daughters carried the payment to Port Anselm, and the criers are praising ${s.npcs.marta?.status === 'alive' ? 'Marta' : 'the firm'}.\n\nThat night someone slips a note under your door: the wagons reached the coast with less silver than they left with.`,
    choices: (s) =>
      s.flags.silver_delivered
        ? [
            { label: 'Accept a purse from the Crown', detail: '+100 silver', effects: { crowns: 100 }, resultText: 'Fenn sends a hundred silver, probably from his own pocket.' },
            { label: 'Accept a Crown writ of good conduct', detail: 'Heat −20, Treasury +6', effects: { heat: -20, standing: { exchequer: 6 } }, resultText: 'You hang the writ by the door. The watch treats your people with more respect.' },
            { label: 'Ask for a seat at the Treasury\'s table', detail: 'Influence +4', effects: { influence: 4, flag: 'fenn_ally' }, resultText: '"Done," Fenn writes back. "I\'m afraid you\'ll find it\'s mostly arguing about money."' },
          ]
        : s.flags.silver_lost
          ? [
              {
                label: 'Offer the bank your services',
                detail: s.flags.ostranders_open ? "Ostrander's +8, Lower Town −6" : "Ostrander's +8, Lower Town −6. Unlocks bank contracts.",
                effects: { standing: { ostranders: 8, lowertown: -6 }, flag: 'ostranders_open' },
                resultText: 'Vorn expected you. "Good. We\'re about to be very busy."', // style: voice
              },
              {
                label: 'Swear to the Lower Town',
                detail: "Lower Town +8, Ostrander's −8",
                effects: { standing: { lowertown: 8, ostranders: -8 } },
                resultText: 'You send Vorn\'s note back with a loaf of bread. The Lower Town hears about it within the hour.',
              },
              { label: 'Stay out of it', effects: {}, resultText: 'You stay out of it, like most of the city.' },
            ]
          : [
              {
                label: 'Prove that Hobb skimmed the silver',
                detail: 'Spend 3 Intel. Treasury +10, Hobb & Daughters lose renown.',
                requires: { intel: 3 },
                effects: { intel: -3, standing: { exchequer: 10 }, rivalRenown: -6, flag: 'hobbs_skim_proved' },
                resultText: `Your evidence goes to Fenn, and ${s.npcs.marta?.status === 'alive' ? 'Marta Hobb pays' : 'Hobb & Daughters pay'} back every coin with interest.`,
              },
              { label: 'Let it go', effects: {}, resultText: 'You let it go.' },
            ],
  },
  {
    id: 'act1_slice_end',
    story: true,
    after: ['quarter_day', 'fenn_tapestry', 'aske_plate'],
    window: [22, 26],
    chance: 0.6,
    // wait until every Act I story job the guild took has come home or run out, so each one has its line here
    // (by week 32 it stops waiting, so Act II can start; any job still open gets its own line)
    condition: (s) => s.week >= 32 || !openHalfYearJobs(s).length,
    title: 'Half a Year',
    text: (s) => {
      const silver = s.flags.silver_delivered
        ? "The Crown's silver reached Port Anselm, and the realm has a few more months of grace. In the Treasury, people know your guild's name now."
        : s.flags.silver_lost
          ? "The Crown's silver never reached the coast. The realm has defaulted for the first time, and Ostrander's factors are walking the city with lists."
          : "The Crown's silver went to the coast without you.";
      const people = [
        s.flags.ansel_freed && 'Ansel Fell is back on the docks, and Dagny makes sure everyone knows who got him out.',
        s.flags.ansel_lost && (s.flags.dagny_refused ? 'Ansel Fell went to the galleys after your guild turned Dagny down.' : 'Ansel Fell is on a galley somewhere off Anselm.'),
        s.flags.salts_delivered && "The fever in Saint Oda's almshouse has broken, and the Sisters pray for the guild by name.",
        s.flags.salts_failed && "Saint Oda's buried more people than usual this season.",
        s.flags.aske_plate_saved && "Two hundred years of Aske silver is sitting under straw in a barn on the Drover's Road.",
        s.flags.aske_betrayed && 'Lady Aske tells the other families of the Fourteen that your guild told the bank\'s assessors about her silver.',
        s.flags.tapestry_bought && 'The Siege of Carrow hangs in your hall, and visitors stop to look at it.',
        s.flags.isbet_pact && s.npcs.isbet?.status === 'alive' && (s.rivals.hobbs?.stage ?? 0) < 2 && 'Isbet Hobb is keeping to your pact.',
        s.flags.coster_exposed && 'Alderman Coster has left Varrow.',
        s.flags.coster_job && s.flags.weights_exposed && "Hesketh's bushels are full measure again, and the bakers know who to thank.",
        s.flags.coster_squeezed && !s.flags.coster_exposed && 'Alderman Coster has avoided your people since you used the page from his ledger against him.',
        s.flags.coster_terms && !s.flags.coster_exposed && !s.flags.coster_squeezed && 'Coster mentions the twenty silver he took off your note whenever he wants something from you.',
        s.flags.silver_abandoned && "The Crown's wagons waited at Wenmouth ford for an escort that never came.",
        s.flags.fenn_ally && "You sit at the Treasury's table on Thursdays. As Fenn said, it's mostly arguing about money.",
        s.flags.weights_failed && "Hesketh's bushels are still short, and the bakers have given up on you.",
        s.flags.isbet_betrayed && s.npcs.isbet?.status === 'alive' && "Isbet Hobb avoids the Copper Kettle on the nights your people are there.",
        s.flags.tapestry_sold && 'The Siege of Carrow hangs in a wool merchant\'s house in Harrowmere, and the Treasury has a little more to pay the bank with.',
        s.flags.tapestry_lost && 'The Siege of Carrow is gone, and the Crown got little or nothing for it.',
        s.flags.aske_plate_lost && "Lady Aske has lost her family silver. She tells everyone the assessors took it.",
        openHalfYearJobs(s).length > 0 && `These jobs are still open: ${openHalfYearJobs(s).join(', ')}.`,
      ].filter(Boolean);
      return (
        `Half a year has passed since the Treasury issued your guild license. ${silver}` +
        (people.length ? `\n\n${people.join(' ')}` : '') +
        "\n\nNext year the Crown owes the bank more than it can pay. Lord Treasurer Fenn has asked to see you."
      );
    },
    choices: [{ label: 'Continue', effects: {}, resultText: 'Back to work.' }],
  },
];

/** Every story beat (Act I, the backers, Act II). Beats whose window closes first are checked first, since only one fires a week. */
export const STORY_EVENTS: EventDef[] = [...CORE_STORY, ...CAST_STORY, ...BACKER_STORY, ...ACT2_STORY, ...ACT2_COUNCIL_STORY, ...ACT2_ANSWER_STORY, ...ACT2_CLOSE_STORY].sort((a, b) => (a.window?.[1] ?? 0) - (b.window?.[1] ?? 0));

function summonsChoices(s: GameState): EventChoice[] {
  const c: (EventChoice | false)[] = [
    !s.flags.fenn_route && { label: '"Who knows the route?"', effects: { flag: 'fenn_route' }, next: 'route', resultText: '' },
    !!s.flags.vorn_slip &&
      !s.flags.fenn_stakes && {
        label: "Tell him about the bank's draft of the next treaty",
        detail: 'Treasury +4, Influence +2, Fenn +15',
        effects: { flag: 'fenn_stakes', standing: { exchequer: 4 }, influence: 2, npc: { id: 'fenn', attitude: 15 } },
        next: 'stakes',
        resultText: '',
      },
    !s.flags.fenn_pay && { label: '"What does it pay?"', effects: { flag: 'fenn_pay' }, next: 'pay', resultText: '' },
    !!s.flags.fenn_pay &&
      !s.flags.fenn_haggled &&
      !s.flags.silver_bonus && {
        label: 'Haggle',
        detail: 'Guile check. Success: +60 silver on the contract. Failure: Treasury −2, Fenn −5.',
        check: { approach: 'guile', difficulty: 14 },
        effects: { flag: 'silver_bonus' },
        failEffects: { flag: 'fenn_haggled', standing: { exchequer: -2 }, npc: { id: 'fenn', attitude: -5 } },
        next: 'pay_ok',
        failNext: 'pay_fail',
        resultText: '',
      },
    {
      label: 'Accept the commission',
      detail: s.flags.fenn_route
        ? "Treasury +3. Adds \"The Crown's Last Silver\". Fenn's tip reveals one of its dangers. Failure: the Crown misses its payment (Treasury −15, Late payments +12)."
        : "Treasury +3. Adds the story contract \"The Crown's Last Silver\". Failure: the Crown misses its payment (Treasury −15, Late payments +12).",
      effects: { unlockContract: 'silver_convoy', standing: { exchequer: 3 }, flag: 'silver_accepted', ...(s.flags.fenn_route ? { revealContract: 'silver_convoy' } : {}) },
      resultText: '"Thank you. Pick your people carefully. Somebody out there knows the route."',
    },
    {
      label: 'Decline',
      detail: 'Treasury −12, Late payments +4. The Crown will find someone else, probably Hobb & Daughters. Hobb & Daughters gain renown.',
      effects: { standing: { exchequer: -12 }, rivalRenown: 4, flag: 'silver_declined', clocks: { arrears: 4 }, npc: { id: 'fenn', attitude: -15 } },
      resultText: 'Fenn nods. "I understand." By evening the commission will have gone to Hobb & Daughters.',
    },
  ];
  return c.filter(Boolean) as EventChoice[];
}

// ---------------------------------------------------------------------------
// Random events (world and people)
// ---------------------------------------------------------------------------

const WORLD_EVENTS: EventDef[] = [
  {
    id: 'brawl',
    title: 'A Tavern Brawl',
    weight: 2,
    cooldown: 6,
    member: (_s, m) => m.status === 'idle',
    text: (_s, m) =>
      `${m?.name} has thrown a clerk from the lender through the front window of the Copper Kettle.${m?.traits.includes('hotheaded') ? ' It is their temper again.' : ''} The clerk wants compensation, and the watch wants to talk to you.`,
    choices: (_s, m) => [
      { label: 'Pay the damages', detail: '−25 silver', requires: { crowns: 25 }, effects: { crowns: -25 }, resultText: 'You pay the glazier and the clerk, and the watch drops the matter.' },
      { label: `Dock ${first(m)}'s wages`, detail: `${first(m)}: loyalty −12. Lender +2`, effects: { member: { loyalty: -12 }, standing: { weighhouse: 2 } }, resultText: 'They accept it, but they resent it.' },
      { label: `Stand by ${first(m)}`, detail: `Lender −4, Heat +3. ${first(m)}: loyalty +10. Everyone: morale +4`, effects: { standing: { weighhouse: -4 }, heat: 3, morale: 4, member: { loyalty: 10 } }, resultText: 'Your crew cheer. The lender sends a letter of complaint.' },
    ],
  },
  {
    id: 'raise',
    title: 'A Matter of Wages',
    weight: 1.5,
    cooldown: 10,
    member: (_s, m) => m.status === 'idle' && (m.traits.includes('greedy') || m.level >= 3),
    speaker: 'Your member',
    text: (s, m) =>
      `${m?.name} catches you in the counting-room. "` +
      (m && m.missions > 0 ? `I've bled for this guild on ${m.missions} contract${m.missions > 1 ? 's' : ''}. I hear` : 'I hear') +
      // a rival that still hires, or the docks once both rival firms are gone
      ` ${s.rivals.hobbs?.active ? "Hobb's people" : s.rivals.ninth?.active ? "the Ninth's people" : 'porters on the docks'} get two silver a week more than I do."`,
    choices: (_s, m) => [
      { label: 'Grant the raise', detail: `${first(m)}: wage +2/week, loyalty +15`, effects: { member: { wage: 2, loyalty: 15 } }, resultText: 'They go back to work pleased.' },
      {
        label: 'Bargain',
        detail: 'Guile check. Success: +1 wage, loyalty +10. Failure: loyalty −10.',
        check: { approach: 'guile', difficulty: 12 },
        effects: { member: { wage: 1, loyalty: 10 } },
        failEffects: { member: { loyalty: -10 } },
        resultText: 'You settle on half the raise.',
        failText: 'You push too hard. They walk out angry.',
      },
      { label: 'Refuse', detail: `${first(m)}: loyalty −15`, effects: { member: { loyalty: -15 } }, resultText: '"Fine," they say, and walk out.' },
    ],
  },
  {
    id: 'homesick',
    title: 'A Letter from Home',
    weight: 1.2,
    cooldown: 12,
    member: (_s, m) => m.status === 'idle',
    text: (_s, m) => `A letter comes for ${m?.name}. Their mother is ill, and the physician wants paying before he'll come out.`,
    choices: (_s, m) => [
      { label: 'Pay the physician', detail: `−20 silver. ${first(m)}: loyalty +20, morale +10`, requires: { crowns: 20 }, effects: { crowns: -20, member: { loyalty: 20, morale: 10 } }, resultText: `${first(m)} thanks you and sends the money home.` },
      { label: 'Give them time off', detail: `${first(m)}: fatigue cleared, health −20, morale +5`, effects: { member: { fatigue: -100, health: -20, morale: 5 } }, resultText: 'They go home to see their mother. The journey wears them down, but they come back grateful.' },
      { label: 'The guild needs them here', detail: `${first(m)}: loyalty −8, morale −12`, effects: { member: { loyalty: -8, morale: -12 } }, resultText: 'They stay, but they resent it and keep worrying about their mother.' },
    ],
  },
  {
    id: 'nightmares',
    title: 'Bad Nights',
    weight: 3,
    cooldown: 8,
    condition: (s) => s.members.some((m) => m.status === 'dead' && (m.diedWeek ?? -99) >= s.week - 6),
    // someone who was in the guild when the dead member died
    member: (s, m) => m.status === 'idle' && m.missions > 0 && s.members.some((d) => d.status === 'dead' && (d.diedWeek ?? -99) >= s.week - 6 && m.joinedWeek <= (d.diedWeek ?? 0)),
    text: (s, m) => {
      const dead = s.members.filter((d) => d.status === 'dead' && (m?.joinedWeek ?? 0) <= (d.diedWeek ?? 0)).sort((a, b) => (b.diedWeek ?? 0) - (a.diedWeek ?? 0))[0];
      return `${m?.name} has slept badly since ${dead?.name ?? 'the funeral'} died, and sits up in the hall most nights.`;
    },
    choices: (s, m) => [
      ...(living(s).some((x) => x.profession === 'chaplain' && x.status !== 'mission' && x.id !== m?.id)
        ? [{ label: 'Send the Chaplain to talk with them', detail: `${first(m)}: morale +18`, effects: { member: { morale: 18 } }, resultText: `They talk until dawn. ${first(m)} feels better for it.` }]
        : []),
      { label: 'Drink with them', detail: `${first(m)}: morale +10. Might pick up a habit.`, effects: { member: { morale: 10, trait: 'drunkard' } }, resultText: 'You drink to the dead together until late. It helps for now.' },
      { label: 'Tell them to toughen up', detail: `${first(m)}: morale −10, loyalty −5, but they might come out Brave`, effects: { member: { morale: -10, loyalty: -5, trait: 'brave' } }, resultText: 'They take it badly.' },
    ],
  },
  {
    id: 'lead',
    title: 'A Whisper in the Taverns',
    weight: 2,
    cooldown: 5,
    condition: (s) => s.board.some((c) => c.hidden.some((h) => !h.revealed)),
    member: (_s, m) => m.status === 'idle' && ['envoy', 'infiltrator', 'scout'].includes(m.profession),
    text: (s, m) => {
      const c = s.board.find((x) => x.hidden.some((h) => !h.revealed));
      return `${m?.name} comes back from the taverns. "I heard something about that job, '${c?.title}'. Want me to go back and dig?"`;
    },
    choices: (_s, m) => [
      { label: 'Dig', detail: `Reveals a hidden tag. ${first(m)}: fatigue +15`, effects: { revealContract: 'any', member: { fatigue: 15, xp: 1 } }, resultText: 'They go back out that night and find out more about the job.' },
      { label: 'Not now', effects: {}, resultText: 'They leave it.' },
    ],
  },
  {
    id: 'dagny_tip',
    npcs: ['dagny'],
    title: 'Word from the Docks',
    weight: 2,
    cooldown: 6,
    // a contact sends news; so does Dagny once the guild has got her brother out ("I owe you")
    // after the guild broke the porters' strike (act2-3) Dagny never writes to it again
    condition: (s) => !!(s.flags.dagny_contact || s.flags.ansel_freed) && !s.flags.strike_broken,
    speaker: 'Dagny Fell',
    text: 'A porter\'s boy brings you a note from Dagny.',
    choices: [{ label: 'Read it', detail: '+2 Intel', effects: { intel: 2 }, resultText: 'It\'s mostly dock gossip, but some of it is useful.' }],
  },
  {
    id: 'informant',
    title: 'A Mudlark Informant',
    weight: 2,
    cooldown: 4,
    text: 'A girl of about ten offers to tell you what she\'s heard on the docks if you pay her. She is one of the mudlarks, the scavengers and smugglers who work the river flats.',
    choices: (s) => [
      { label: 'Pay her', detail: '−15 silver, +3 Intel', requires: { crowns: 15 }, effects: { crowns: -15, intel: 3 }, resultText: 'She knows more than you expected.' },
      { label: 'Send her off', effects: {}, resultText: s.npcs.marta?.status === 'alive' ? 'She goes to sell it to someone else, perhaps Marta Hobb.' : 'She goes to sell it to someone else.' },
    ],
  },
  {
    id: 'petition',
    title: 'A Petition at the Gate',
    weight: 2,
    cooldown: 5,
    text: "A widow from the Lower Town is waiting at your gate. The bank's collectors took her husband's tools last month, and she has three children to feed.",
    choices: [
      { label: 'Give supplies', detail: '−6 Supplies, Lower Town +4, Renown +1', requires: { supplies: 6 }, effects: { supplies: -6, standing: { lowertown: 4 }, renown: 1 }, resultText: 'She thanks you and goes. By the weekend half the street knows about it.' },
      { label: 'Turn her away', detail: 'Lower Town −1', effects: { standing: { lowertown: -1 } }, resultText: 'She goes. The street hears that you turned her away.' },
    ],
  },
  {
    id: 'audit',
    title: 'The Treasury Audits',
    weight: 4,
    cooldown: 6,
    condition: (s) => s.heat >= 30,
    text: 'Two Treasury clerks turn up with ledgers and a long list of questions about your recent "night work".',
    choices: [
      { label: 'Pay the fine', detail: '−50 silver, Heat −15', requires: { crowns: 50 }, effects: { crowns: -50, heat: -15 }, resultText: 'The clerks take the money, give you a receipt and leave.' },
      {
        label: 'Talk them round',
        detail: 'Guile check. Success: Heat −10. Failure: Heat +10, Treasury −6.',
        check: { approach: 'guile', difficulty: 14 },
        effects: { heat: -10 },
        failEffects: { heat: 10, standing: { exchequer: -6 } },
        resultText: 'By the end of the afternoon the clerks are apologizing for wasting your time.',
        failText: 'The clerks write down everything you say and ask to see the stores.',
      },
      { label: 'Stonewall', detail: 'Treasury −8', effects: { standing: { exchequer: -8 } }, resultText: 'They leave with nothing, and they write down that you refused.' },
    ],
  },
  {
    id: 'peddler',
    title: 'An Assay-Peddler',
    weight: 1.5,
    cooldown: 8,
    text: 'A peddler offers you a fire-keyed focus for well under the going price. It is probably stolen. His license from the Assay Office, which licenses magic in Varrow, ran out last spring.',
    choices: [
      { label: 'Buy it', detail: '−55 silver, gain an Ember Focus, Heat +2', requires: { crowns: 55 }, effects: { crowns: -55, grantItem: 'ember_focus', heat: 2 }, resultText: 'The focus works.' },
      { label: 'Decline', effects: {}, resultText: 'He goes to try another guild.' },
    ],
  },
  {
    id: 'volunteer',
    title: 'A Volunteer',
    weight: 1.2,
    cooldown: 10,
    condition: (s) => s.factions.lowertown.standing >= 10 && living(s).length < rosterCap(s),
    text: "A kid from the Lower Town, sixteen at most, has heard about your guild and wants in. They'll work for a bed and a small wage.",
    choices: (s) => [
      { label: 'Take them in', detail: 'A recruit joins at a low wage, Lower Town Born. Lower Town +2', effects: { freeRecruit: true, recruitTrait: 'lower_born', recruitNoTraits: ['veteran', 'drunkard', 'greedy'], standing: { lowertown: 2 } }, resultText: "They're green, but they turn up early every day." },
      { label: 'Send them home', effects: {}, resultText: s.rivals.hobbs?.active ? 'They leave to try Hobb & Daughters instead.' : 'They leave to look for work on the docks instead.' },
    ],
  },
  {
    id: 'festival',
    title: "Saint Oda's Feast",
    weight: 3,
    cooldown: 40,
    condition: (s) => seasonOf(s.week) === 'Summer',
    text: "It's Saint Oda's feast, when the guilds of Varrow are expected to be generous in public.",
    choices: [
      { label: 'Host a feast', detail: '−40 silver, Renown +3, morale +10, Lower Town +3', requires: { crowns: 40 }, effects: { crowns: -40, renown: 3, morale: 10, standing: { lowertown: 3 } }, resultText: 'The hall is full until dawn. The Lower Town enjoys the feast.' },
      { label: 'Give your people the day off', detail: 'morale +5', effects: { morale: 5 }, resultText: 'Your people rest for the day.' },
    ],
  },
  {
    id: 'bank_offer',
    npcs: ['vorn'],
    title: 'An Offer from the Bank',
    weight: 1.5,
    cooldown: 12,
    // only before Vorn's scene in year one (act2-2, scene 32), where the bank calls this favor in: never paid twice, never left uncollected
    condition: (s) => s.week < 42 && s.eventWeeks.vorn_treaty === undefined && s.factions.ostranders.standing >= 15 && (s.loans[0]?.principal ?? 0) >= 200 && !s.flags.bank_paid_loan,
    speaker: 'Factor Vorn',
    text: 'Vorn offers to pay 200 silver of your loan to the lender. In return, she says, the bank would expect "first call" on your time: its jobs would come before anyone else\'s.',
    choices: [
      { label: 'Accept', detail: "Loan −200, Ostrander's +5, Lender −8, Lower Town −4. Vorn will call in the favor before the Council's vote next year.", effects: { flag: 'bank_paid_loan', standing: { ostranders: 5, weighhouse: -8, lowertown: -4 } }, resultText: 'Vorn pays 200 silver of your loan to the lender. The bank will expect first call on your time.' },
      { label: 'Decline', detail: "Ostrander's −2", effects: { standing: { ostranders: -2 } }, resultText: '"Fine," says Vorn. She writes it down in her small book.' },
    ],
  },
];

export const RANDOM_EVENTS: EventDef[] = [...WORLD_EVENTS, ...CAST_RANDOM];
