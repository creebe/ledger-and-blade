// The backers' story: three or four beats a year for whoever paid for the
// guild license (the start's backer, data/starts.ts). Each backer's beats fire
// only in that backer's campaigns, read what the player did through facts, and
// end in a payoff. Wired into STORY_EVENTS (events.ts) and, for the old
// soldiers' pension job, CONTRACT_TEMPLATES (contracts.ts). See docs/STORY.md §5e.
import type { EventChoice, GameState, PhaseDef } from '../core/types';
import type { BackerId } from './starts';
import type { ContractTemplate } from './contracts';
import type { EventDef } from './events';
import { rosterCap } from '../economy/buildings';

const backedBy = (id: BackerId) => (s: GameState) => s.start?.backer === id;
// a thread's first beat: only early in a campaign, so a save from before v0.19.0 doesn't get the whole thread late
const opensFor = (id: BackerId) => (s: GameState) => backedBy(id)(s) && s.week <= 20;
const alive = (s: GameState, id: 'mayne' | 'plaice' | 'coster') => s.npcs[id]?.status === 'alive';
// Hobb & Daughters close for good if Marta and Isbet are both killed (rivals/war.ts)
const hobbsOpen = (s: GameState) => !!s.rivals.hobbs?.active;
const owesLoan = (s: GameState) => (s.loans[0]?.principal ?? 0) > 0;
const hallFull = (s: GameState) => s.members.filter((m) => m.status !== 'dead' && m.status !== 'left').length >= rosterCap(s);
// the Assay Office as a rival: dormant for a while after Plaice dies (rivals/war.ts), when a feud can't rise
const assayActive = (s: GameState) => !!s.rivals.assay?.active;
const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join('\n\n');

// ---------------------------------------------------------------------------
// The old soldiers: Gil Hendry speaks for the four; Tobin Moss asks the favor.
// ---------------------------------------------------------------------------

const vetsYearChoices = (s: GameState): EventChoice[] => {
  if (s.flags.vets_share)
    return [
      {
        label: 'Pay them the 100 silver',
        detail: '−100 silver. Treasury +4, morale +5, Renown +1.',
        requires: { crowns: 100 },
        effects: { crowns: -100, standing: { exchequer: 4 }, morale: 5, renown: 1 },
        resultText: '"That\'s what you promised," Gil says. "We\'ll tell the Kettle you keep your word."',
      },
      {
        label: 'Tell them the guild has no silver to spare',
        detail: 'Renown −2, Treasury −4, morale −5. The old soldiers say the guild broke its word.',
        effects: { renown: -2, standing: { exchequer: -4 }, morale: -5, flag: 'vets_owed' },
        resultText: '"Then the Kettle will hear that you broke your word," Gil says.',
      },
    ];
  if (s.flags.vets_shut)
    return [
      {
        label: 'Pay back 80 silver',
        detail: '−80 silver. Treasury +2.',
        requires: { crowns: 80 },
        effects: { crowns: -80, standing: { exchequer: 2 } },
        resultText: 'Gil counts it. "That squares it," he says.',
      },
      {
        label: 'Refuse',
        detail: 'Renown −2, Treasury −2. The old soldiers in Varrow turn against the guild.',
        effects: { renown: -2, standing: { exchequer: -2 }, flag: 'vets_owed' },
        resultText: '"Then we\'ll tell every old soldier in Varrow what you did," Gil says.',
      },
    ];
  const paid = !!s.flags.vets_pensions_paid;
  return [
    owesLoan(s)
      ? {
          label: 'Take their 60 silver off the loan',
          detail: 'Your loan falls by 60 silver.',
          effects: { loan: -60 },
          resultText: 'Gil takes the money to the lender himself and brings back the receipt.',
        }
      : {
          label: 'Take their 60 silver for the strongbox',
          detail: '+60 silver.',
          effects: { crowns: 60 },
          resultText: 'Gil counts the silver into the strongbox himself.',
        },
    {
      label: 'Ask them to speak for the guild at the Treasury',
      detail: paid ? 'Treasury +7, Influence +2 (the muster clerk remembers the pensions).' : 'Treasury +5, Influence +1.',
      effects: paid ? { standing: { exchequer: 7 }, influence: 2 } : { standing: { exchequer: 5 }, influence: 1 },
      resultText: '"We\'ll go to the Treasury this week," Gil says.',
    },
  ];
};

const VETERANS: EventDef[] = [
  {
    id: 'vets_books',
    story: true,
    minor: true,
    window: [4, 8],
    condition: opensFor('veterans'),
    title: 'The Old Soldiers Want to See the Books',
    speaker: 'Gil Hendry',
    text: (s) =>
      lines(
        'Gil Hendry comes to the hall. He is one of the four old soldiers who paid for your guild license, and he speaks for the other three. He was a quartermaster sergeant in the Ninth, a royal regiment, until the treaty disbanded it.',
        '"We put our back pay into this guild," he says. "I want to see where it went."',
        s.flags.start_arms ? 'He looks at the mail on the rack. "Good. You spent some of it on armor."' : s.crowns < 150 && 'He has heard that the guild is short of money.',
      ),
    choices: [
      {
        label: 'Show him the ledger',
        detail: 'Treasury +3. Gil will speak well of the guild to his friends from the army.',
        effects: { flag: 'vets_books', standing: { exchequer: 3 } },
        resultText: 'He reads every page and asks about the wages. "Honest books," he says. "I\'ll tell the others."',
      },
      {
        label: 'Promise the four of them a share of the profits',
        detail: 'Morale +5. Later in the year Gil will come for 100 silver.',
        effects: { flag: 'vets_share', morale: 5 },
        resultText: '"A share is fair," he says. "We\'ll hold you to it."',
      },
      {
        label: 'Tell him the guild is yours to run',
        detail: 'Treasury −3. Gil stops speaking for the guild.',
        effects: { flag: 'vets_shut', standing: { exchequer: -3 } },
        resultText: '"Then it\'s your guild," Gil says. "At the half year we\'ll want our money back."',
      },
    ],
  },
  {
    id: 'vets_pensions',
    story: true,
    minor: true,
    window: [9, 13],
    after: ['vets_books'],
    condition: backedBy('veterans'),
    title: 'The Cassel Ford Pensions',
    speaker: 'Gil Hendry',
    text: (s) =>
      lines(
        s.flags.vets_shut ? 'Gil Hendry is back. "Tobin made me come," he says.' : 'Gil Hendry is back.',
        '"The Treasury owes a pension to everyone who fought at Cassel Ford, the battle that lost the war," he says. "It has missed the last three quarters. Now it has found 300 silver for the ones who live in the Lower Town. It needs a guild to carry the money to the Copper Kettle tavern and pay it out."',
        '"The Treasury\'s muster clerk served with me. He\'ll give you the job if I ask him."',
      ),
    choices: [
      {
        label: 'Take the job',
        detail: 'Adds the story contract "The Cassel Ford Pensions". Success: Treasury +6, Lower Town +5, Renown +2. Failure, or letting it lapse: Treasury −4, Lower Town −3.',
        effects: { unlockContract: 'pension_chest' },
        resultText: '"I\'ll tell the clerk," Gil says. "The chest will be ready at the Treasury door."',
      },
      {
        label: 'Say the guild is too busy',
        detail: 'Treasury −2. The Treasury\'s own guard will carry the money.',
        effects: { flag: 'vets_pensions_skipped', standing: { exchequer: -2 } },
        resultText: '"The Treasury guard will carry it, then," Gil says.',
      },
    ],
  },
  {
    id: 'vets_comrade',
    story: true,
    minor: true,
    window: [14, 18],
    after: ['vets_pensions'],
    condition: backedBy('veterans'),
    title: 'A Soldier Who Needs Work',
    speaker: 'Tobin Moss',
    text: (s) =>
      lines(
        'Tobin Moss, another of the four old soldiers who paid for your guild license, brings an old comrade from the Copper Kettle. They fought together at Cassel Ford. The comrade has been out of steady work since the Ninth was disbanded. They owe the Kettle 40 silver for a room.',
        '"They can still use a spear," Tobin says. "They need work, or someone to clear the debt."',
        s.flags.vets_pensions_paid
          ? 'Your people paid this soldier a pension at the Kettle. It was too small to clear the debt.'
          : s.flags.vets_pensions_lost && "This soldier's pension was in the chest your people lost.",
      ),
    choices: (s) =>
      [
        !hallFull(s) && {
          label: 'Take them on',
          detail: 'A recruit joins at a low wage, a Veteran of the Lost War.',
          effects: { freeRecruit: true, recruitTrait: 'veteran', flag: 'vets_comrade_hired' },
          resultText: 'They move into the hall that night.',
        },
        {
          label: 'Pay the debt at the Kettle',
          detail: '−40 silver. Lower Town +2.',
          requires: { crowns: 40 },
          effects: { crowns: -40, standing: { lowertown: 2 }, flag: 'vets_debt_paid' },
          resultText: 'Tobin takes the silver down to the Kettle himself.',
        },
        s.flags.ninth_active &&
          alive(s, 'mayne') && {
          label: 'Send them to Captain Mayne',
          detail: 'Mayne +10. The Ninth gain a soldier (Renown +1 for the Ninth).',
          effects: { npc: { id: 'mayne', attitude: 10 }, rival: 'ninth', rivalRenown: 1, flag: 'vets_comrade_ninth' },
          resultText: '"Mayne takes anyone who fought at the Ford," Tobin says.',
        },
        {
          label: 'Turn them away',
          detail: hobbsOpen(s) ? 'Morale −3. Hobb & Daughters hire them (Renown +1 for the Hobbs).' : 'Morale −3.',
          effects: { morale: -3, rivalRenown: 1, flag: 'vets_turned_away' },
          resultText: hobbsOpen(s)
            ? 'Tobin takes them back to the Kettle. By the end of the week they are working for the Hobbs.'
            : 'Tobin takes them back to the Kettle. By the end of the week they are working on the docks.',
        },
      ].filter(Boolean) as EventChoice[],
  },
  {
    id: 'vets_year',
    story: true,
    // the payoff is a main beat, so it lands before Half a Year
    window: [18, 21],
    after: ['vets_comrade'],
    condition: backedBy('veterans'),
    title: "The Old Soldiers' Half Year",
    speaker: 'Gil Hendry',
    text: (s) =>
      lines(
        'Gil Hendry and Tobin Moss come to the hall together. It is almost half a year since the four of them paid for your guild license.',
        s.flags.vets_pensions_paid
          ? "The pension money reached every soldier at the Kettle. The Treasury's muster clerk has told his office who carried it."
          : s.flags.vets_pensions_lost
            ? 'The old soldiers at the Kettle still talk about the pension chest your people lost.'
            : s.flags.vets_pensions_skipped && 'The Treasury guard carried the pensions in the end.',
        s.flags.vets_comrade_hired
          ? 'Tobin asks after the comrade you took on.'
          : s.flags.vets_debt_paid
            ? 'Tobin says the Kettle has let his comrade keep the room.'
            : s.flags.vets_comrade_ninth
              ? alive(s, 'mayne') ? "Tobin says his comrade is with Captain Mayne's Ninth now." : 'Tobin says his comrade went to work on the docks when the Ninth broke up.'
              : s.flags.vets_turned_away && (hobbsOpen(s) ? 'Tobin says his comrade is working for Hobb & Daughters now.' : 'Tobin says his comrade is working on the docks now.'),
        s.flags.vets_share
          ? '"You promised us a share," Gil says. "We\'ve come for the 100 silver."'
          : s.flags.vets_shut
            ? '"You told us to keep out of the guild," Gil says. "So we want some of our money back. 80 silver, or we tell every old soldier in Varrow to stay away from you."'
            : '"Your books were honest," Gil says. "The four of us have 60 silver more to put in. Or we can use our names for you at the Treasury. Which is more use to you?"',
      ),
    choices: vetsYearChoices,
  },
];

// ---------------------------------------------------------------------------
// The wool merchant: Matthias Orme, who sits on the lender's board.
// ---------------------------------------------------------------------------

const ormeBoardChoices = (s: GameState): EventChoice[] => {
  if (s.flags.orme_refused || s.flags.orme_job_refused)
    return [
      {
        label: 'Pay Orme 60 silver to speak for you',
        detail: '−60 silver. The board leaves your loan as it is.',
        requires: { crowns: 60 },
        effects: { crowns: -60 },
        resultText: 'Orme puts the silver in his purse. "I\'ll tell the board you are a careful borrower."',
      },
      owesLoan(s)
        ? {
            label: 'Let the board decide',
            detail: 'Your loan grows by 60 silver (a fee for the risk). Lender −3.',
            effects: { loan: 60, standing: { weighhouse: -3 } },
            resultText: 'The board adds a fee of 60 silver to your loan.',
          }
        : {
            label: 'Let the board decide',
            detail: 'Lender −6. The board marks the guild as a bad risk for future loans.',
            effects: { standing: { weighhouse: -6 } },
            resultText: 'The board marks the guild as a bad risk.',
          },
    ];
  return [
    owesLoan(s)
      ? {
          label: 'Ask him to cut your loan',
          detail: 'Your loan falls by 60 silver.',
          effects: { loan: -60 },
          resultText: 'The board agrees. Orme sends you the new note the same day.',
        }
      : {
          label: 'Ask him for the board\'s fee instead',
          detail: '+60 silver.',
          effects: { crowns: 60 },
          resultText: 'Orme pays the guild 60 silver from the board\'s fund.',
        },
    {
      label: "Take a seat at the wool merchants' table",
      detail: 'Lender +8, Influence +2, Lower Town −2.',
      effects: { standing: { weighhouse: 8, lowertown: -2 }, influence: 2 },
      resultText: '"The table meets on market days," Orme says. "Now you owe me a favor."',
    },
  ];
};

const MERCHANT: EventDef[] = [
  {
    id: 'orme_visit',
    story: true,
    minor: true,
    window: [4, 8],
    condition: opensFor('merchant'),
    title: 'The Wool Merchant Calls',
    speaker: 'Matthias Orme',
    text: (s) =>
      lines(
        "Matthias Orme comes to the hall. He is the wool merchant who paid for your guild license, and he sits on the board of the lender, the group of merchants who lent you the money for the hall.",
        '"I paid for your license because I need a guild I can call on," he says. "My wool goes out on bad roads. When I need people, I want yours first."',
        alive(s, 'coster') &&
          (s.flags.weights_exposed
          ? '"I hear you proved Hesketh\'s short weights for Alderman Coster. Good. Coster pays on time."'
          : s.flags.coster_job && !s.flags.weights_failed && '"I hear Alderman Coster has you checking the weights at Hesketh\'s. Good. Coster pays on time."'),
      ),
    choices: [
      {
        label: 'Give him first call on your people',
        detail: 'Lender +5, Lower Town −2. Orme will ask for favors.',
        effects: { flag: 'orme_first_call', standing: { weighhouse: 5, lowertown: -2 } },
        resultText: '"Good," Orme says. "I\'ll send word when I need you."',
      },
      {
        label: 'Offer him the posted rate, like anyone else',
        detail: 'Lender +1.',
        effects: { flag: 'orme_fair', standing: { weighhouse: 1 } },
        resultText: '"Fair enough," Orme says. "I\'ll pay what the board says."',
      },
      {
        label: 'Tell him the license bought him nothing more',
        detail: 'Lender −4, Lower Town +3. Orme will remember it when the lender reviews your loan.',
        effects: { flag: 'orme_refused', standing: { weighhouse: -4, lowertown: 3 } },
        resultText: '"I see," Orme says. "I\'ll remember that when the board meets."',
      },
    ],
  },
  {
    id: 'orme_debt',
    story: true,
    minor: true,
    window: [10, 15],
    after: ['orme_visit'],
    condition: backedBy('merchant'),
    title: 'A Debt on Tallow Street',
    speaker: 'Matthias Orme',
    text: (s) =>
      lines(
        'Orme sends for you. A dyer on Tallow Street, Elsie Varley, owes him 120 silver for wool she took on credit last winter.',
        '"Collect it for me," Orme says. "You keep a third of whatever you bring back."',
        s.flags.orme_first_call ? '"You did give me first call on your people."' : s.flags.orme_refused && '"I know you said the license bought me nothing. This job pays."',
        s.flags.riot_fed ? 'Varley was in the crowd your guild fed at the bread riot.' : s.flags.riot_broken && 'Varley was in the crowd your people cleared out of the bread market.',
      ),
    choices: (s) => [
      {
        label: 'Collect all of it',
        detail: '+40 silver. Lender +3, Lower Town −6, Unrest +2. Varley loses her shop.',
        effects: { crowns: 40, standing: { weighhouse: 3, lowertown: -6 }, clocks: { unrest: 2 }, flag: 'orme_dyer_squeezed' },
        resultText: 'Your people take the silver and the dye vats. Varley closes her shop at the end of the week.',
      },
      {
        label: 'Agree a payment plan with her',
        detail: `Guile check. Success: +15 silver, Lender +2, Lower Town +2. Failure: Lender −3, and Orme gives the job to ${hobbsOpen(s) ? 'the Hobbs' : 'another firm'}.`,
        check: { approach: 'guile', difficulty: 13 },
        effects: { crowns: 15, standing: { weighhouse: 2, lowertown: 2 }, flag: 'orme_dyer_plan' },
        failEffects: { standing: { weighhouse: -3 }, flag: 'orme_job_refused' },
        resultText: 'Varley pays Orme 45 silver now and agrees to pay him 10 silver a month after that. Orme accepts the plan and gives you 15 silver, a third of the first payment.',
        failText: `Varley offers 2 silver a month. Orme says that is no use to him and gives the job to ${hobbsOpen(s) ? 'Hobb & Daughters' : 'another firm'}.`,
      },
      {
        label: 'Refuse the job',
        detail: s.flags.orme_first_call ? 'Lender −8, because you promised Orme first call. Lower Town +2.' : 'Lender −3, Lower Town +2.',
        effects: { standing: { weighhouse: s.flags.orme_first_call ? -8 : -3, lowertown: 2 }, flag: 'orme_job_refused' },
        resultText: `Orme gives the job to ${hobbsOpen(s) ? 'Hobb & Daughters' : 'another firm'}.`,
      },
    ],
  },
  {
    id: 'orme_board',
    story: true,
    // the payoff is a main beat, so it lands before Half a Year
    window: [17, 21],
    after: ['orme_debt'],
    condition: backedBy('merchant'),
    title: "The Lender's Board Meets",
    speaker: 'Matthias Orme',
    text: (s) =>
      lines(
        owesLoan(s)
          ? "The lender's board meets every half year to look at its loans. Your guild's loan is on the list. Orme sits on the board."
          : "The lender's board meets every half year to look at its loans. Your guild has paid its loan off, but the board still keeps its name on the list. Orme sits on the board.",
        s.flags.orme_dyer_squeezed
          ? 'Elsie Varley has told everyone on Tallow Street who took her dye vats.'
          : s.flags.orme_dyer_plan && 'Varley has paid two months on the plan you agreed.',
        s.flags.orme_refused || s.flags.orme_job_refused
          ? (s.flags.orme_job_refused ? '"You didn\'t collect Varley\'s debt for me," Orme says. ' : '"You told me the license bought me nothing," Orme says. ') +
            (owesLoan(s)
              ? '"The board wants your loan to cost more. I can ask them to leave it alone, for 60 silver."'
              : '"The board wants to mark your guild as a bad risk for future loans. I can ask them to leave it alone, for 60 silver."')
          : (s.flags.orme_fair ? '"You kept to the terms you set," Orme says. ' : '"You\'ve been useful to me," Orme says. ') +
              (owesLoan(s) ? '"I can ask the board to take 60 off your loan.' : '"I can get you 60 silver from the board\'s fund.') +
              ' Or I can get you a seat at the wool merchants\' table, where the merchants decide who gets their business."',
      ),
    choices: ormeBoardChoices,
  },
];

// ---------------------------------------------------------------------------
// The Lower Town co-op: Nan Tolley keeps its money box.
// ---------------------------------------------------------------------------

const coopMeetingChoices = (s: GameState): EventChoice[] => {
  if (s.flags.coop_stood || s.flags.coop_paid)
    return [
      {
        label: 'Ask the porters to watch the river for you',
        detail: '+4 Intel.',
        effects: { intel: 4 },
        resultText: 'The first notes come up from the river steps the next morning.',
      },
      {
        label: 'Ask them to carry for the guild',
        detail: '+25 supplies.',
        effects: { supplies: 25 },
        resultText: 'Porters bring sacks up from the river steps all week.',
      },
      !hallFull(s) && {
        label: 'Take on a co-op member, as you promised',
        detail: 'A recruit joins at a low wage, Lower Town Born. Lower Town +2.',
        ifFlag: 'coop_hire',
        effects: { freeRecruit: true, recruitTrait: 'lower_born', standing: { lowertown: 2 } },
        resultText: 'The co-op sends one of its porters up to the hall to join the guild.',
      },
    ].filter(Boolean) as EventChoice[];
  const owed = s.flags.coop_repaid ? 50 : 80;
  return [
    {
      label: `Pay back ${owed} silver`,
      detail: `−${owed} silver. Lower Town +6.`,
      requires: { crowns: owed },
      effects: { crowns: -owed, standing: { lowertown: 6 } },
      resultText: 'Nan counts it out to the people who need it most.',
    },
    {
      label: 'Tell them what the guild has done with the money',
      detail: 'Guile check. Success: Lower Town +4. Failure: Lower Town −4, Unrest +3.',
      check: { approach: 'guile', difficulty: 14 },
      effects: { standing: { lowertown: 4 } },
      failEffects: { standing: { lowertown: -4 }, clocks: { unrest: 3 } },
      resultText: 'They hear you out. By the end they are asking which jobs pay best.',
      failText: 'They shout you down. Nan takes the money box home.',
    },
    {
      label: 'Leave the meeting',
      detail: 'Lower Town −6.',
      effects: { standing: { lowertown: -6 } },
      resultText: s.flags.ostranders_open ? 'Nan tells the room the guild has gone over to the bank.' : 'Nan tells the room the guild has forgotten that the co-op paid for its license.',
    },
  ];
};

const COOP: EventDef[] = [
  {
    id: 'coop_box',
    story: true,
    minor: true,
    window: [4, 8],
    condition: opensFor('coop'),
    title: "The Co-op's Money",
    speaker: 'Nan Tolley',
    text: (s) =>
      lines(
        "Nan Tolley comes up from the Lower Town. She makes rope on the river steps and keeps the money box for the Lower Town co-op. The co-op's porters and small traders paid for your guild license, each with a week's wages.",
        '"Our people keep asking me what their money bought," she says. "What do I tell them?"',
        s.flags.riot_fed ? '"Feeding people at the bread riot helped."' : s.flags.riot_broken && '"Some of them were in the crowd you cleared out of the bread market."',
      ),
    choices: [
      {
        label: 'Pay something back now',
        detail: '−30 silver. Lower Town +5.',
        requires: { crowns: 30 },
        effects: { crowns: -30, standing: { lowertown: 5 }, flag: 'coop_repaid' },
        resultText: '"Thirty silver," Nan says. "I\'ll pay the people who need it most first."',
      },
      {
        label: 'Promise their families first place when you hire',
        detail: 'Lower Town +3. If the guild stands by the co-op, it will offer you a recruit later in the year.',
        effects: { standing: { lowertown: 3 }, flag: 'coop_hire' },
        resultText: '"I\'ll tell them," Nan says.',
      },
      {
        label: 'Tell her the money was a gift to the guild',
        detail: 'Lower Town −5.',
        effects: { standing: { lowertown: -5 }, flag: 'coop_snub' },
        resultText: '"I\'ll tell them that," Nan says. "They won\'t like it."',
      },
    ],
  },
  {
    id: 'coop_cart',
    story: true,
    minor: true,
    window: [10, 15],
    after: ['coop_box'],
    condition: backedBy('coop'),
    title: 'The Collectors on the River Steps',
    speaker: 'Nan Tolley',
    text: (s) =>
      lines(
        "Nan sends a boy for you. Ostrander's collectors are on the river steps, taking the handcarts of three co-op porters who are behind on the river tolls. The porters need the carts to work.",
        '"You owe us," Nan says. "Stop them."',
        s.flags.coop_snub ? '"You said our money was a gift. Show me it bought something."' : s.flags.ostranders_open && '"I know you take the bank\'s work too," she says.',
      ),
    choices: [
      {
        label: "Stand in the collectors' way",
        detail: "Lower Town +6, Ostrander's −6, Heat +3.",
        effects: { standing: { lowertown: 6, ostranders: -6 }, heat: 3, flag: 'coop_stood' },
        resultText: "The collectors leave the carts and write down the guild's name.",
      },
      {
        label: "Pay the porters' tolls",
        detail: '−50 silver. Lower Town +4.',
        requires: { crowns: 50 },
        effects: { crowns: -50, standing: { lowertown: 4 }, flag: 'coop_paid' },
        resultText: 'The collectors take the silver and leave the carts.',
      },
      {
        label: 'Stay out of it',
        detail: 'Lower Town −4.',
        effects: { standing: { lowertown: -4 }, flag: 'coop_stayed_out' },
        resultText: 'The collectors take the carts. Nan says she will tell the co-op.',
      },
    ],
  },
  {
    id: 'coop_meeting',
    story: true,
    // the payoff is a main beat, so it lands before Half a Year
    window: [17, 21],
    after: ['coop_cart'],
    condition: backedBy('coop'),
    title: "The Co-op's Meeting",
    speaker: 'Nan Tolley',
    text: (s) =>
      lines(
        "Nan asks you to the co-op's meeting in the back room of the Copper Kettle. Forty porters and tradespeople are there.",
        s.flags.coop_repaid && 'Nan has paid out the 30 silver you gave her.',
        s.flags.coop_stood || s.flags.coop_paid
          ? '"You stood by us at the river steps," Nan says. "The porters see every cargo that comes off the river. They can tell you what they see, or carry for you for nothing. Which do you want?"'
          : (s.flags.coop_stayed_out ? '"The porters lost their carts while you watched," Nan says. ' : '') +
              (s.flags.coop_snub
                ? '"Some of them want their week\'s wages back. That\'s 80 silver."'
                : `"They want to know what their money bought. Some of them want ${s.flags.coop_repaid ? 'the rest of it back. That\'s 50' : 'it back. That\'s 80'} silver."`),
        s.flags.coop_hire &&
          (s.flags.coop_stood || s.flags.coop_paid
            ? !hallFull(s) && '"You promised our families first place when you hire. One of our porters is ready to join."'
            : '"You promised our families first place when you hire. After the river steps, none of them want to join."'),
      ),
    choices: coopMeetingChoices,
  },
];

// ---------------------------------------------------------------------------
// The Arcanists: Mirela Dask and Amos Kettering, expelled from the college.
// ---------------------------------------------------------------------------

const collegeProofChoices = (s: GameState): EventChoice[] => {
  const bond = s.flags.college_bond ? 30 : 0;
  const back = bond ? ' +30 silver: the Assay Office returns half of Amos\'s bond.' : '';
  const plaice = alive(s, 'plaice') ? 'Master Assayer Plaice' : 'the Assay Office';
  if (s.flags.college_tests)
    return [
      {
        label: 'Sell the proof to the college',
        detail: `+120 silver. The college keeps it quiet.${back}`,
        effects: { crowns: 120 + bond },
        resultText: 'The college pays in full and keeps the receipts.',
      },
      {
        label: `Give the proof to ${plaice}`,
        detail: `The Assay Office competes less with the guild. Renown +2.${back}`,
        effects: { crowns: bond, rival: 'assay', rivalAggression: -0.2, renown: 2, ...(alive(s, 'plaice') ? { npc: { id: 'plaice' as const, attitude: 10 } } : {}) },
        resultText: 'The Office reopens its report on the fire. Your founders are cleared by the end of the month.',
      },
    ];
  if (s.flags.college_brew && s.flags.assay_licensed)
    return [
      {
        label: 'Keep her brewing under your license',
        detail: `Gain a Storm Flask.${back}`,
        effects: { crowns: bond, grantItem: 'storm_flask' },
        resultText: 'Mirela brings up the first flask that evening.',
      },
      {
        label: 'Send her back to her tests',
        detail: `Renown +1.${back}`,
        effects: { crowns: bond, renown: 1 },
        resultText: 'Mirela packs up her still and starts testing the college\'s reagents.',
      },
    ];
  return [
    {
      label: "Pay the Office's fine",
      detail: `−50 silver.${back}`,
      requires: { crowns: 50 },
      effects: { crowns: bond - 50 },
      resultText: 'The clerk writes a receipt and seals the still.',
    },
    {
      label: 'Refuse to pay',
      detail: assayActive(s) ? `Assay Office feud +12.${back}` : `Heat +4.${back}`,
      effects: assayActive(s) ? { crowns: bond, rival: 'assay', feud: 12 } : { crowns: bond, heat: 4 },
      resultText: 'The clerk writes down your refusal and takes the still with him.',
    },
  ];
};

const COLLEGE: EventDef[] = [
  {
    id: 'college_note',
    story: true,
    minor: true,
    window: [4, 8],
    condition: opensFor('college'),
    title: 'What Started the Fire',
    speaker: 'Mirela Dask',
    text: lines(
      'Mirela Dask comes to the hall. She and Amos Kettering are the two Arcanists who paid for your guild license after the college expelled them over a fire in its stillroom.',
      '"The college says Amos left a still burning," she says. "I think the college\'s own reagents were bad. I can prove it with a few months of tests if the guild pays for the reagents."',
    ),
    choices: [
      {
        label: 'Pay for the tests',
        detail: '−40 silver. Mirela will report what she finds.',
        requires: { crowns: 40 },
        effects: { crowns: -40, flag: 'college_tests' },
        resultText: '"I\'ll have results in a few months," she says.',
      },
      {
        label: 'Ask her to brew for the guild instead',
        detail: 'Gain a Fire Oil. Mirela will brew in your cellar.',
        effects: { grantItem: 'fire_oil', flag: 'college_brew' },
        resultText: 'She sets up a still in the cellar that afternoon.',
      },
    ],
  },
  {
    id: 'college_surety',
    story: true,
    minor: true,
    window: [14, 18],
    after: ['college_note', 'plaice_inspection'],
    condition: backedBy('college'),
    title: 'Amos Is Summoned',
    speaker: 'Amos Kettering',
    text: (s) =>
      lines(
        'Amos Kettering, the other Arcanist who paid for your guild license, comes to the hall with a summons from the Assay Office. He was caught selling reagents without a license. The Office wants a bond of 60 silver before his hearing.',
        '"I needed the money," he says. "Mirela doesn\'t know yet."',
        s.flags.assay_licensed && 'Your guild holds an Assay Office license, so the Office will listen if the guild speaks for him.',
      ),
    choices: (s) =>
      [
        {
          label: 'Pay his bond',
          detail: '−60 silver. The Office returns half of it later if he keeps to its terms.',
          requires: { crowns: 60 },
          effects: { crowns: -60, flag: 'college_bond' },
          resultText: 'Amos takes the receipt to the Assay Office.',
        },
        alive(s, 'plaice') && {
          label: 'Speak for him to Master Assayer Plaice',
          detail: `Guile check${s.flags.assay_licensed ? ', easier because you hold a license' : ''}. Success: the charge is dropped, Plaice +3. Failure: Assay Office feud +10, and Amos is fined and leaves Varrow.`,
          check: { approach: 'guile', difficulty: s.flags.assay_licensed ? 11 : 15 },
          effects: { flag: 'college_spoke', npc: { id: 'plaice', attitude: 3 } },
          failEffects: { flag: 'college_amos_fined', rival: 'assay', feud: 10 },
          resultText: 'Plaice reads the charge aloud, then drops it under clause nine.',
          failText: 'Plaice fines Amos and writes your guild\'s name in his book. Amos leaves Varrow for Port Anselm.',
        },
        {
          label: 'Leave him to the Office',
          detail: 'Heat +3. The city hears that one of your founders was fined.',
          effects: { heat: 3, flag: 'college_amos_fined' },
          resultText: 'The Office fines Amos. He leaves Varrow for Port Anselm.',
        },
      ].filter(Boolean) as EventChoice[],
  },
  {
    id: 'college_proof',
    story: true,
    // the payoff is a main beat, so it lands before Half a Year
    window: [18, 21],
    after: ['college_surety'],
    condition: backedBy('college'),
    title: 'The Stillroom Report',
    speaker: 'Mirela Dask',
    text: (s) =>
      lines(
        s.flags.college_tests
          ? '"I have it," Mirela says. "The college bought cheap reagents from a dealer in the Saltfens. They burn far hotter than they should. The fire was the college\'s fault." She has the dealer\'s receipts and her test notes.'
          : s.flags.college_brew && s.flags.assay_licensed
            ? "An Assay Office clerk inspects your cellar and finds Mirela's still. Your license covers it. \"Then I can keep brewing for you,\" Mirela says."
            : "An Assay Office clerk inspects your cellar and finds Mirela brewing without a license. The fine is 50 silver. \"If the guild won't pay, the clerk takes my still,\" Mirela says.",
        s.flags.college_bond
          ? 'Amos kept to the terms of his bond.'
          : s.flags.college_spoke
            ? alive(s, 'plaice')
              ? 'Plaice has kept his word about Amos.'
              : 'The Assay Office has kept to Plaice\'s ruling about Amos.'
            : s.flags.college_amos_fined && 'Amos has written from Port Anselm. He is working on the docks.',
      ),
    choices: collegeProofChoices,
  },
];

export const BACKER_STORY: EventDef[] = [...VETERANS, ...MERCHANT, ...COOP, ...COLLEGE];

// ---------------------------------------------------------------------------
// The old soldiers' door: the Treasury's pension job.
// ---------------------------------------------------------------------------

const P = (name: string, approaches: PhaseDef['approaches'], weight: number, danger: number, text: string): PhaseDef => ({ name, approaches, weight, danger, text });

export const BACKER_CONTRACTS: ContractTemplate[] = [
  {
    id: 'pension_chest',
    type: 'Story',
    titles: ['The Cassel Ford Pensions'],
    patrons: ['exchequer'],
    description: 'The Treasury is three quarters behind on the pensions of the old soldiers of Cassel Ford who live in the Lower Town. Carry 300 silver from the Treasury to the Copper Kettle and pay each soldier their share. The whole Lower Town knows the money is coming.',
    regions: ['varrow'],
    threat: [2, 2],
    tags: ['urban'],
    hidden: [['thugs', 'crowd']],
    phases: [
      P('The Treasury Door', ['guile'], 0.7, 0.1, 'Sign for the chest and count it in front of the clerk.'),
      P('Through the Lower Town', ['assault', 'stealth'], 1.1, 0.7, 'Carry the chest down to the Copper Kettle. Someone will try to take it.'),
      P('Paying Out', ['guile'], 0.7, 0.2, "Pay each soldier their share and get their mark in the Treasury's book."),
    ],
    baseReward: 50,
    perThreat: 0,
    onSuccess: { standing: { exchequer: 6, lowertown: 5 }, renown: 2 },
    onFailure: { standing: { exchequer: -4, lowertown: -3 } },
    contestChance: 0,
    minSquad: 2,
    maxSquad: 4,
    weight: 0,
    story: true,
    successFlag: 'vets_pensions_paid',
    failFlag: 'vets_pensions_lost',
    expireFlags: ['vets_pensions_skipped'],
    expire: { title: 'The pensions went without you', text: "The pension job lapsed. The Treasury's own guard carried the chest to the Copper Kettle. Gil Hendry knows the guild let the job go." },
  },
];
