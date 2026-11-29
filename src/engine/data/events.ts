import { seasonOf } from '../core/calendar';
import type { EventChoice, GameState, Member, NpcId } from '../core/types';
import { PROFESSIONS } from './professions';
import { CAST_RANDOM, CAST_STORY } from './cast';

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
// who paid for the charter; the scene has just said the guild owes the Weighhouse
const BACKER_LINE: Record<string, string> = {
  veterans: 'Four old soldiers paid for the charter out of their back pay.',
  merchant: 'A wool merchant on the Weighhouse paid for the charter.',
  coop: "The porters and small trades of the Lower Town paid for the charter, in coins so small that the Exchequer's clerk spent a morning counting them.",
  college: 'Two Arcanists who were thrown out of the college after the fire paid for the charter with what they had left.',
};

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
      detail: 'Guile check: read between her lines',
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
    title: 'A Charter and a Debt',
    text: (s) =>
      `The Exchequer's seal is still warm on your charter. As of this morning, Ledger & Blade may take paid work anywhere in the realm. It is also ${s.loans[0]?.principal ?? 800} crowns in debt to the Weighhouse.\n\n` +
      `${BACKER_LINE[s.start?.backer ?? 'merchant']}\n\n` +
      "The Exchequer man who brought the charter glances at the empty weapon racks. \"Quarter-day's in a few weeks,\" he says, as everyone in Varrow does lately. \"Good luck.\"\n\n" +
      'The hall came with a clerk, Jory Abbot, who has kept its books through three guildmasters. He offers to show you round.',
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
            `Jory starts in the common room. Your people are there, and have clearly been waiting: ${list}.\n\n` +
            `"${crew.reduce((n, m) => n + m.wage, 0)} crowns a week in wages, whether there's work or not," Jory says.\n\n` +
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
            `The strongbox is under the stairs, and the ledger sits on top of it, open to a page with a large number, underlined twice. "${l?.principal ?? 800} to the Weighhouse," Jory says. "The first payment is ${l?.paymentDue ?? 48} crowns, in week ${l?.dueWeek ?? 6}, then one every four weeks after that."\n\n` +
            'He turns the page back. "Miss three and they take the hall. I\'ve seen it done."\n\n' +
            'Paying early cuts the interest, and the Weighhouse counts it toward the next payment.'
          );
        },
        choices: [
          { label: 'On to the notice board', detail: 'The treasury and the loan are on the Hall', effects: {}, next: 'board', resultText: '' },
          { label: "That's enough for now", effects: {}, next: 'start', resultText: '' },
        ],
      },
      board: {
        speaker: 'Jory Abbot',
        text:
          'By the door there is a notice board with nothing on it but a nail. "Work gets pinned there," Jory says. "Debts to chase and wagons to guard, mostly. Now and then something in the tunnels under the Lower Town that needs clearing out."\n\n' +
          'You pick a job and the people for it.\n\n' +
          '"Try to get them ready so they all make it back home." He looks at the empty board, and then goes on.',
        choices: [{ label: "That's the hall, then", detail: 'Jobs are on Contracts, and squads that are out are on the Field', effects: {}, next: 'start', resultText: '' }],
      },
      start: {
        speaker: 'Jory Abbot',
        text: '"There\'s a little left over from the Weighhouse money," Jory says.\n\nHow do you start?',
        choices: (s) => [
          {
            label: 'Arm the guild',
            detail: 'Gain a Mail Hauberk and 2 Fire Oils',
            effects: { flag: 'start_arms' },
            resultText: 'You buy a mail hauberk and two flasks of fire oil on Anvil Row.',
          },
          // the college backers already brought one Arcanist, so theirs is a second
          s.start?.backer === 'college'
            ? {
                label: 'Hire a second Arcanist',
                detail: 'Another college-trained Arcanist joins for free',
                effects: { freeRecruit: true },
                resultText: 'Word gets round the college that one of its own is hiring. A second Arcanist turns up the next morning with a sack of books.',
              }
            : {
                label: 'Hire an Arcanist',
                detail: 'A college-trained Arcanist joins for free',
                effects: { freeRecruit: true },
                resultText: 'A young Arcanist from the college signs on for the work and the wage.',
              },
          {
            label: 'Keep the coin',
            detail: '+80 crowns',
            effects: { crowns: 80 },
            resultText: 'You put the eighty crowns in the strongbox under the stairs.',
          },
        ],
      },
    },
  },
  {
    id: 'ostrander_agent',
    story: true,
    npcs: ['vorn'],
    window: [2, 3],
    chance: 0.6,
    title: "A Visitor from Ostrander's",
    text:
      "There's a woman from Ostrander's in your front room. You catch her reading the notice board.\n\n" +
      '"Maelis Vorn. I run the bank\'s office on Quay Street. I have work for you."',
    choices: [
      { label: 'Hear her out', effects: {}, next: 'pitch', resultText: '' },
      {
        label: 'Show her the door',
        detail: "Ostrander's −10, Lower Town +6",
        effects: { standing: { ostranders: -10, lowertown: 6 }, npc: { id: 'vorn', attitude: -15 } },
        resultText: "She leaves without arguing. By evening the Lower Town has heard that you threw the bank's agent out, and they like you for it.",
      },
    ],
    nodes: {
      pitch: {
        speaker: 'Factor Vorn',
        text:
          '"We\'re owed money all over this city. Three hundred debts at last count, and I have four clerks to chase them."\n\n' +
          '"Most of the work is knocking on doors and carrying things out. We pay when the job\'s done, and we pay better than the Exchequer."',
        choices: vornQuestions,
      },
      people: {
        speaker: 'Factor Vorn',
        text:
          '"I keep people from getting hurt where I can. They lose whatever they put up against the loan. Sometimes that\'s a loom. Sometimes it\'s the house."\n\n' +
          '"If the Crown stops paying, the treaty lets the bank close the river. Then everyone down there loses something. I\'d rather they lost looms."',
        choices: vornQuestions,
      },
      hobbs: {
        speaker: 'Factor Vorn',
        text:
          '"We use them. Marta charges what she likes and her girls are rough with people. When a street riots, it\'s the bank\'s name on the stones. I\'d like someone else on the list."\n\n' +
          '"Marta will be angry about it. Better you hear that from me."',
        choices: (s) => [...vornQuestions(s)],
      },
      want: {
        speaker: 'Factor Vorn',
        text:
          '"Getting paid. And something to hold in case we aren\'t: the Anselm tolls and the Kell silver warrants."\n\n' +
          '"If the Crown misses a payment, the treaty lets us write the next one." Then she moves on to rates.',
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
      "Marta Hobb lets herself in, leaning on a black umbrella, with two of her daughters behind her. Hobb & Daughters have collected debts in Varrow for thirty years, and Marta does the talking.\n\n" +
      (s.factions.ostranders.standing >= 8
        ? '"Now, I hear you\'ve been doing little jobs for the bank," she says, sitting down. "Those used to be my little jobs. I thought we should have a chat before anybody gets upset."\n\n'
        : '"I like to call on the new guilds," she says, sitting down. "Most of them close within the year, so I say hello early."\n\n') +
      '"So here\'s my offer. You pay me a quarter of what your contracts bring in, and my girls leave your work alone. Everybody stays friends."',
    speaker: 'Marta Hobb',
    choices: [
      { label: "What's in it for me, exactly?", effects: {}, next: 'details', resultText: '' },
      { label: 'Refuse politely', detail: 'Hobbs become more aggressive.', effects: { rivalAggression: 0.15, npc: { id: 'marta', attitude: -5 } }, resultText: '"Suit yourself, dear," she says, and leaves with her daughters.' },
    ],
    nodes: {
      details: {
        speaker: 'Marta Hobb',
        text:
          '"Peace and quiet, dear. My girls stop bidding against you. And I play cards with two of the Weighhouse aldermen, who think poorly of you at the moment. I could fix that."\n\n' +
          'Her eldest daughter, Isbet, is at your weapon rack, checking the edge on one of your swords.',
        choices: [
          {
            label: 'Sell her the share',
            detail: '+150 crowns now, Weighhouse +6. She takes 25% of all contract pay. Renown −3. The Hobbs compete far less.',
            effects: { crowns: 150, renown: -3, rivalRenown: 5, rivalAggression: -0.35, flag: 'hobbs_share', standing: { weighhouse: 6 }, npc: { id: 'marta', attitude: 15 } },
            resultText: 'Marta counts out the coins herself and has Isbet write you a receipt.',
          },
          {
            label: 'Refuse politely',
            detail: 'Hobbs become more aggressive.',
            effects: { rivalAggression: 0.15, npc: { id: 'marta', attitude: -5 } },
            resultText: '"Suit yourself, dear," she says, and leaves with her daughters.',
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
      "The grain levy came in at dawn. By noon the Lower Town had overturned two bakers' carts and broken most of the Weighhouse windows. Porters are at your door asking for help. Behind them, an Exchequer clerk is offering a purse to whoever clears the square.",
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
        detail: '−35 crowns. Lower Town +8, Unrest −4.',
        requires: { crowns: 35 },
        effects: { crowns: -35, standing: { lowertown: 8 }, clocks: { unrest: -4 }, flag: 'riot_fed' },
        next: 'dagny',
        resultText: 'You pay three bakeries to keep their ovens going all afternoon. Once people have bread, the crowd breaks up.',
      },
      {
        label: 'Take the Exchequer\'s purse and clear the square',
        detail: '+60 crowns, Exchequer +5, Lower Town −5. What happens next is up to you.',
        effects: { crowns: 60, standing: { exchequer: 5, lowertown: -5 } },
        next: 'square',
        resultText: 'Your people pick up cudgels and shields and head for the bread market.',
      },
      {
        label: 'Bar the doors',
        detail: 'Unrest +4.',
        effects: { clocks: { unrest: 4 } },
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
            effects: { intel: 2, flag: 'dagny_contact', npc: { id: 'dagny', attitude: 10 } },
            resultText: '"All right. If something comes off a boat, I\'ll know about it, and then you will too."',
          },
          {
            label: '"Nothing. Eat."',
            detail: 'Lower Town +4',
            effects: { standing: { lowertown: 4 }, flag: 'dagny_friend', npc: { id: 'dagny', attitude: 25 } },
            resultText: 'She laughs. "You\'re mad. All right." By the end of the week she has told the story in every tavern on the river.',
          },
        ],
      },
      square: {
        text: 'The bread market is packed. Someone throws a stone at your people, and the crowd pushes forward.',
        choices: [
          {
            label: 'Hold the line without drawing blood',
            detail: 'Endurance check. Success: Unrest −2, Exchequer +3. Failure: someone is hurt, Unrest +2.',
            check: { approach: 'endurance', difficulty: 9 },
            effects: { clocks: { unrest: -2 }, standing: { exchequer: 3 }, flag: 'riot_held' },
            failEffects: { wounds: 20, clocks: { unrest: 2 }, flag: 'riot_broken' },
            resultText: 'Your people lock shields and take the shoving until the crowd goes home. No one is hurt, and the porters respect you for it.',
            failText: 'The line gives way. One of your people is trampled before you get the crowd under control.',
          },
          {
            label: 'Break them up',
            detail: 'Exchequer +5, Lower Town −6, Unrest +3, Heat +3',
            effects: { standing: { exchequer: 5, lowertown: -6 }, clocks: { unrest: 3 }, heat: 3, flag: 'riot_broken' },
            resultText: 'You clear the square in a few minutes. The Exchequer clerk is pleased, and the Lower Town knows it was your guild.',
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
    title: 'Summoned to the Exchequer',
    speaker: 'Lord Treasurer Aubrey Fenn',
    text:
      'Lord Treasurer Aubrey Fenn sees you in a cold and bare office.\n\n' +
      '"The quarter payment is due, and for once we have it: three wagons of silver, most of what\'s left of the Crown plate. I\'m sorry to ask, but I need someone to see it safely to Port Anselm and the bank\'s ships."',
    choices: (s) => summonsChoices(s),
    nodes: {
      route: {
        speaker: 'Lord Treasurer Fenn',
        text:
          '"My clerks know the route. So does the guard captain, and so does Vorn, because the bank insists on knowing everything." He rubs his eyes. "If someone wanted to rob it, they\'d try the ford at Wenmouth. You can\'t see that stretch of road from either bank."',
        choices: (s) => summonsChoices(s),
      },
      stakes: {
        speaker: 'Lord Treasurer Fenn',
        text:
          'You tell him what Vorn said about the bank writing the next treaty. Fenn puts his pen down.\n\n' +
          '"That explains a few things." He looks at you properly for the first time. "Thank you. I won\'t forget that."',
        choices: (s) => summonsChoices(s),
      },
      pay: {
        speaker: 'Lord Treasurer Fenn',
        text: '"Two hundred and twenty crowns. It comes out of what\'s left after the payment, and there isn\'t much left."',
        choices: (s) => summonsChoices(s),
      },
      pay_ok: {
        speaker: 'Lord Treasurer Fenn',
        text: '"All right, two hundred and eighty. Please don\'t mention it to the guard captain."',
        choices: (s) => summonsChoices(s),
      },
      pay_fail: {
        speaker: 'Lord Treasurer Fenn',
        text: '"Everyone is being squeezed this year, including me. Two hundred and twenty."',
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
    title: 'Quarter Day',
    text: (s) =>
      s.flags.silver_delivered
        ? 'At noon the cathedral bells ring to say the payment has reached Port Anselm. The Crown has paid for one more quarter.\n\nA courier brings you a letter from Fenn. He thanks you and offers you a reward.'
        : s.flags.silver_lost
          ? 'At noon there are no bells. For the first time in twenty-two years, the Crown has missed a payment to Ostrander\'s.\n\nBy evening the bank\'s clerks are going door to door with lists. A note from Vorn asks to see you.' +
            (s.flags.vorn_honest ? ' At the bottom she has written, "I did tell you which stretch of road to watch."' : '') +
            (s.flags.vorn_told ? ' You gave her the date the wagons would leave. She may have passed it on.' : '')
          : 'At noon the bells ring. Hobb & Daughters carried the payment to Port Anselm, and the criers are praising Marta.\n\nThat night someone slips a note under your door: the wagons reached the coast with less silver than they left with.',
    choices: (s) =>
      s.flags.silver_delivered
        ? [
            { label: 'Accept a purse from the Crown', detail: '+100 crowns', effects: { crowns: 100 }, resultText: 'Fenn sends a hundred crowns, probably from his own pocket.' },
            { label: 'Accept a Crown writ of good conduct', detail: 'Heat −20, Exchequer +6', effects: { heat: -20, standing: { exchequer: 6 } }, resultText: 'You hang the writ by the door. The watch treats your people with more respect.' },
            { label: 'Ask for a seat at the Exchequer\'s table', detail: 'Influence +4', effects: { influence: 4, flag: 'fenn_ally' }, resultText: '"Done," Fenn writes back. "I\'m afraid you\'ll find it\'s mostly arguing about money."' },
          ]
        : s.flags.silver_lost
          ? [
              {
                label: 'Offer the bank your services',
                detail: "Ostrander's +8, Lower Town −6. Unlocks bank contracts.",
                effects: { standing: { ostranders: 8, lowertown: -6 }, flag: 'ostranders_open' },
                resultText: 'Vorn expected you. "Good. We\'re about to be very busy."',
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
                detail: 'Spend 3 Intel. Exchequer +10, Hobb & Daughters lose renown.',
                requires: { intel: 3 },
                effects: { intel: -3, standing: { exchequer: 10 }, rivalRenown: -6 },
                resultText: 'Your evidence goes to Fenn, and Marta Hobb pays back every coin with interest.',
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
    title: 'Half a Year',
    text: (s) => {
      const silver = s.flags.silver_delivered
        ? "The Crown's silver reached Port Anselm, and the realm has a few more months of grace. In the Exchequer, people know your guild's name now."
        : s.flags.silver_lost
          ? "The Crown's silver never reached the coast. The realm has defaulted for the first time, and Ostrander's factors are walking the city with lists."
          : "The Crown's silver went to the coast without you.";
      const people = [
        s.flags.ansel_freed && 'Ansel Fell is back on the docks, and Dagny makes sure everyone knows who got him out.',
        s.flags.ansel_lost && 'Ansel Fell is on a galley somewhere off Anselm.',
        s.flags.salts_delivered && "The fever in Saint Oda's almshouse has broken, and the Sisters pray for the guild by name.",
        s.flags.salts_failed && "Saint Oda's buried more people than usual this season.",
        s.flags.salts_accepted && !s.flags.salts_delivered && !s.flags.salts_failed && 'The Sisters of Saint Oda\'s are still waiting for their salts.',
        s.flags.aske_plate_saved && "Two hundred years of Aske silver is sitting under straw in a barn on the Drover's Road.",
        s.flags.aske_betrayed && 'The Fourteen have stopped inviting your guild to anything.',
        s.flags.tapestry_bought && 'The Siege of Carrow hangs in your hall, and visitors stop to look at it.',
        s.flags.isbet_pact && 'Isbet Hobb is keeping to your pact.',
        s.flags.coster_exposed && 'Alderman Coster has left Varrow.',
        s.flags.coster_job && s.flags.weights_exposed && "Hesketh's bushels are full measure again, and the bakers know who to thank.",
        s.flags.coster_terms && !s.flags.coster_exposed && 'Coster still mentions the twenty crowns he took off your note, usually when he wants something.',
        s.flags.silver_abandoned && "The Crown's wagons waited at Wenmouth ford for an escort that never came.",
        s.flags.fenn_ally && "You sit at the Exchequer's table on Thursdays. As Fenn said, it's mostly arguing about money.",
        s.flags.weights_failed && "Hesketh's bushels are still short, and the bakers have given up on you.",
        s.flags.isbet_betrayed && s.npcs.isbet?.status === 'alive' && "Isbet Hobb avoids the Copper Kettle on the nights your people are there.",
        s.flags.tapestry_sold && 'The Siege of Carrow hangs in a wool merchant\'s house in Harrowmere, and the Exchequer has a little more to pay the bank with.',
        s.flags.tapestry_lost && 'The Siege of Carrow was lost on the road to Harrowmere.',
        s.flags.aske_plate_lost && "Lady Aske's family silver was lost on the way out of the city. She tells everyone the assessors took it.",
      ].filter(Boolean);
      return (
        `Half a year has passed since the Exchequer sealed your charter. ${silver}` +
        (people.length ? `\n\n${people.join(' ')}` : '') +
        "\n\nThis is where the scripted story ends for now. Contracts, rivals, the Council and the Debt carry on, and you can keep playing."
      );
    },
    choices: [{ label: 'Continue', effects: {}, resultText: 'Back to work.' }],
  },
];

/** Every Act I beat. Beats whose window closes first are checked first, since only one fires a week. */
export const STORY_EVENTS: EventDef[] = [...CORE_STORY, ...CAST_STORY].sort((a, b) => (a.window?.[1] ?? 0) - (b.window?.[1] ?? 0));

function summonsChoices(s: GameState): EventChoice[] {
  const c: (EventChoice | false)[] = [
    !s.flags.fenn_route && { label: '"Who knows the route?"', effects: { flag: 'fenn_route' }, next: 'route', resultText: '' },
    !!s.flags.vorn_slip &&
      !s.flags.fenn_stakes && {
        label: 'Tell him what Vorn let slip about the next treaty',
        detail: 'Exchequer +4, Influence +2',
        effects: { flag: 'fenn_stakes', standing: { exchequer: 4 }, influence: 2, npc: { id: 'fenn', attitude: 15 } },
        next: 'stakes',
        resultText: '',
      },
    !s.flags.fenn_pay && { label: '"What does it pay?"', effects: { flag: 'fenn_pay' }, next: 'pay', resultText: '' },
    !!s.flags.fenn_pay &&
      !s.flags.fenn_haggled &&
      !s.flags.silver_bonus && {
        label: 'Haggle',
        detail: 'Guile check. Success: +60 crowns on the contract.',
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
        ? "Adds \"The Crown's Last Silver\". Fenn's tip reveals one of its dangers."
        : "Adds the story contract \"The Crown's Last Silver\".",
      effects: { unlockContract: 'silver_convoy', standing: { exchequer: 3 }, flag: 'silver_accepted', ...(s.flags.fenn_route ? { revealContract: 'silver_convoy' } : {}) },
      resultText: '"Thank you. Pick your people carefully. Somebody out there knows the route."',
    },
    {
      label: 'Decline',
      detail: 'Exchequer −12. The Crown will find someone else, probably Hobb & Daughters.',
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
      `${m?.name} has thrown a Weighhouse clerk through the front window of the Copper Kettle.${m?.traits.includes('hotheaded') ? ' It is their temper again.' : ''} The clerk wants compensation, and the watch wants to talk to you.`,
    choices: (_s, m) => [
      { label: 'Pay the damages', detail: '−25 crowns', requires: { crowns: 25 }, effects: { crowns: -25 }, resultText: 'You pay the glazier and the clerk, and the watch drops the matter.' },
      { label: `Dock ${first(m)}'s wages`, detail: `${first(m)}: loyalty −12. Weighhouse +2`, effects: { member: { loyalty: -12 }, standing: { weighhouse: 2 } }, resultText: 'They accept it, but they resent it.' },
      { label: `Stand by ${first(m)}`, detail: `Weighhouse −4, Heat +3. ${first(m)}: loyalty +10. Everyone: morale +4`, effects: { standing: { weighhouse: -4 }, heat: 3, morale: 4, member: { loyalty: 10 } }, resultText: 'Your crew cheer. The Weighhouse sends a letter of complaint.' },
    ],
  },
  {
    id: 'raise',
    title: 'A Matter of Wages',
    weight: 1.5,
    cooldown: 10,
    member: (_s, m) => m.status === 'idle' && (m.traits.includes('greedy') || m.level >= 3),
    speaker: 'Your member',
    text: (_s, m) =>
      `${m?.name} catches you in the counting-room. "I've bled for this guild${m && m.missions > 0 ? ` on ${m.missions} contract${m.missions > 1 ? 's' : ''}` : ''}, and I hear Hobb's people get two crowns a week more than I do."`,
    choices: (_s, m) => [
      { label: 'Grant the raise', detail: `${first(m)}: wage +2/week, loyalty +15`, effects: { member: { wage: 2, loyalty: 15 } }, resultText: 'They go back to work pleased.' },
      {
        label: 'Bargain',
        detail: 'Guile check. Success: +1 wage, loyalty +10. Failure: loyalty −10.',
        check: { approach: 'guile', difficulty: 12 },
        effects: { member: { wage: 1, loyalty: 10 } },
        failEffects: { member: { loyalty: -10 } },
        resultText: 'You settle on half the raise.',
        failText: 'You push too hard, and they walk out angry.',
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
    text: (_s, m) => `A letter comes for ${m?.name}. Their mother is ill in Harrowmere, and the physician wants paying before he'll come out.`,
    choices: (_s, m) => [
      { label: 'Pay the physician', detail: `−20 crowns. ${first(m)}: loyalty +20, morale +10`, requires: { crowns: 20 }, effects: { crowns: -20, member: { loyalty: 20, morale: 10 } }, resultText: `${first(m)} thanks you, and works twice as hard that week.` },
      { label: 'Give them time off', detail: `${first(m)}: fully rested, but the worry wears them down (health −20)`, effects: { member: { fatigue: -100, health: -20, morale: 5 } }, resultText: 'They ride to Harrowmere and come back a week later, worn out but grateful.' },
      { label: 'The guild needs them here', detail: `${first(m)}: loyalty −8, morale −12`, effects: { member: { loyalty: -8, morale: -12 } }, resultText: 'They stay, but they resent it and keep worrying about their mother.' },
    ],
  },
  {
    id: 'nightmares',
    title: 'Bad Nights',
    weight: 3,
    cooldown: 8,
    condition: (s) => s.members.some((m) => m.status === 'dead' && (m.diedWeek ?? -99) >= s.week - 6),
    member: (s, m) => m.status === 'idle' && m.missions > 0 && s.members.some((d) => d.status === 'dead' && (d.diedWeek ?? -99) >= s.week - 6),
    text: (s, m) => {
      const dead = s.members.filter((d) => d.status === 'dead').sort((a, b) => (b.diedWeek ?? 0) - (a.diedWeek ?? 0))[0];
      return `${m?.name} has slept badly since ${dead?.name ?? 'the funeral'} died, and sits up in the hall most nights.`;
    },
    choices: (s, m) => [
      ...(living(s).some((x) => x.profession === 'chaplain' && x.id !== m?.id)
        ? [{ label: 'Send the Chaplain to talk with them', detail: `${first(m)}: morale +18`, effects: { member: { morale: 18 } }, resultText: `They talk until dawn, and ${first(m)} feels better for it.` }]
        : []),
      { label: 'Drink with them', detail: `${first(m)}: morale +10. Might pick up a habit.`, effects: { member: { morale: 10, trait: 'drunkard' } }, resultText: 'You drink to the dead together until late. It helps for now.' },
      { label: 'Tell them to toughen up', detail: `${first(m)}: morale −10, loyalty −5, but they might come out Brave`, effects: { member: { morale: -10, loyalty: -5, trait: 'brave' } }, resultText: "They take it badly. A few days later they're the first one up for drill." },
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
    condition: (s) => !!s.flags.dagny_contact,
    speaker: 'Dagny Fell',
    text: 'A porter\'s boy brings you a note from Dagny.',
    choices: [{ label: 'Read it', detail: '+2 Intel', effects: { intel: 2 }, resultText: 'It\'s mostly dock gossip, but some of it is useful.' }],
  },
  {
    id: 'informant',
    title: 'A Mudlark Informant',
    weight: 2,
    cooldown: 4,
    text: 'A mudlark girl, about ten years old, offers to tell you what she\'s heard on the docks if you pay her.',
    choices: [
      { label: 'Pay her', detail: '−15 crowns, +3 Intel', requires: { crowns: 15 }, effects: { crowns: -15, intel: 3 }, resultText: 'She knows more than you expected.' },
      { label: 'Send her off', effects: {}, resultText: 'She goes to sell it to someone else, perhaps Marta Hobb.' },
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
    title: 'The Exchequer Audits',
    weight: 4,
    cooldown: 6,
    condition: (s) => s.heat >= 30,
    text: 'Two Exchequer clerks turn up with ledgers and a long list of questions about your recent "night work".',
    choices: [
      { label: 'Pay the fine', detail: '−50 crowns, Heat −15', requires: { crowns: 50 }, effects: { crowns: -50, heat: -15 }, resultText: 'The clerks take the money, give you a receipt and leave.' },
      {
        label: 'Talk them round',
        detail: 'Guile check. Success: Heat −10. Failure: Heat +10, Exchequer −6.',
        check: { approach: 'guile', difficulty: 14 },
        effects: { heat: -10 },
        failEffects: { heat: 10, standing: { exchequer: -6 } },
        resultText: 'By the end of the afternoon the clerks are apologizing for wasting your time.',
        failText: 'The clerks write down everything you say and ask to see the stores.',
      },
      { label: 'Stonewall', detail: 'Exchequer −8', effects: { standing: { exchequer: -8 } }, resultText: 'They leave with nothing, and they write down that you refused.' },
    ],
  },
  {
    id: 'peddler',
    title: 'An Assay-Peddler',
    weight: 1.5,
    cooldown: 8,
    text: 'A peddler with an Assay Office license that expired last spring offers you a fire-keyed focus for well under the going price. It is probably stolen.',
    choices: [
      { label: 'Buy it', detail: '−55 crowns, gain an Ember Focus, Heat +2', requires: { crowns: 55 }, effects: { crowns: -55, grantItem: 'ember_focus', heat: 2 }, resultText: 'The focus works.' },
      { label: 'Decline', effects: {}, resultText: 'He goes to try another guild.' },
    ],
  },
  {
    id: 'volunteer',
    title: 'A Volunteer',
    weight: 1.2,
    cooldown: 10,
    condition: (s) => s.factions.lowertown.standing >= 10,
    text: "A kid from the Lower Town, sixteen at most, has heard about your guild and wants in. They'll work for a bed and a small wage.",
    choices: [
      { label: 'Take them in', detail: 'A free recruit joins', effects: { freeRecruit: true, standing: { lowertown: 2 } }, resultText: "They're green, but they turn up early every day." },
      { label: 'Send them home', effects: {}, resultText: 'They leave to try Hobb & Daughters instead.' },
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
      { label: 'Host a feast', detail: '−40 crowns, Renown +3, morale +10', requires: { crowns: 40 }, effects: { crowns: -40, renown: 3, morale: 10, standing: { lowertown: 3 } }, resultText: 'The hall is full until dawn, and the Lower Town enjoys it.' },
      { label: 'Give your people the day off', detail: 'morale +5', effects: { morale: 5 }, resultText: 'Your people rest for the day.' },
    ],
  },
  {
    id: 'bank_offer',
    npcs: ['vorn'],
    title: 'An Offer from the Bank',
    weight: 1.5,
    cooldown: 12,
    condition: (s) => s.factions.ostranders.standing >= 15 && s.loans.length > 0,
    speaker: 'Factor Vorn',
    text: 'Vorn offers to buy part of your Weighhouse loan. The bank would pay off 200 crowns of it. In return, she says, the bank would expect "first refusal" on your time.',
    choices: [
      { label: 'Accept', detail: "Loan −200, Ostrander's +5, Weighhouse −8, Lower Town −4", effects: { flag: 'bank_paid_loan', standing: { ostranders: 5, weighhouse: -8, lowertown: -4 } }, resultText: 'Your debt is lighter, and you now owe some of it to the bank.' },
      { label: 'Decline', detail: "Ostrander's −2", effects: { standing: { ostranders: -2 } }, resultText: '"Fine," says Vorn. She writes it down in her small book.' },
    ],
  },
];

export const RANDOM_EVENTS: EventDef[] = [...WORLD_EVENTS, ...CAST_RANDOM];
