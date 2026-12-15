// Act II, part A: the Crown's numbers (weeks 30–56). docs/design/ARC.md §1.6, scenes 31–37.
// The Crown can't make next year's payments. Fenn puts the question to the guild (31),
// Vorn calls in what the bank is owed (32), Marta asks who should run her firm (33), and
// each backer comes back once (34–37). Wired into STORY_EVENTS (events.ts) and, for the
// Treasury's count, CONTRACT_TEMPLATES (contracts.ts). The Council reads the facts set here
// on the Crown's Answer (politics/answer.ts). See docs/STORY.md §5f.
import type { EventChoice, GameState, PhaseDef } from '../core/types';
import type { ContractTemplate } from './contracts';
import type { EventDef } from './events';

const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join('\n\n');

// ---------------------------------------------------------------------------
// 31 The Crown Can't Pay (Fenn)
// ---------------------------------------------------------------------------

const fennNumbersChoices = (s: GameState): EventChoice[] =>
  [
    {
      label: "We'll count the stores for you.",
      detail: 'Adds the story contract "The Crown\'s Bonded Stores". Success: Treasury +6, Influence +1, and Fenn trusts the guild more. Failure, or letting it lapse: Treasury −3.',
      effects: { unlockContract: 'treasury_count', npc: { id: 'fenn', attitude: 5 } },
      resultText: '"Thank you. The keys will be at the Treasury door. Please go at night."',
    },
    !s.flags.fenn_q_lean && {
      label: 'Which answer do you lean toward?',
      detail: 'No cost',
      effects: { flag: 'fenn_q_lean' },
      next: 'lean',
      resultText: '',
    },
    {
      label: 'The guild will speak when the Council votes.',
      detail: 'Fenn +2. No job.',
      effects: { npc: { id: 'fenn', attitude: 2 } },
      resultText: '"Of course. I\'ll be glad to hear from you then."',
    },
  ].filter(Boolean) as EventChoice[];

const FENN_NUMBERS: EventDef = {
  id: 'fenn_numbers',
  story: true,
  npcs: ['fenn'],
  after: ['act1_slice_end'],
  window: [30, 36],
  title: "The Crown Can't Pay",
  speaker: 'Lord Treasurer Fenn',
  text: (s) =>
    lines(
      'Lord Treasurer Fenn comes to Tallow Street. He apologizes for coming without warning.',
      s.flags.silver_delivered
        ? '"The payment you carried to Port Anselm bought the Crown this year," he says. "It won\'t buy us the next one."'
        : s.flags.silver_lost
          ? '"We have already missed one payment," he says. "The bank will want an answer from us sooner than I would like."'
          : '"Hobb & Daughters carried the last payment," he says. "Some of it went missing on the road, and the Treasury made up the difference."',
      s.flags.fenn_ally && '"You sit at the Treasury\'s table, so you have seen some of these figures."',
      '"Next year the Crown owes the bank four payments. Together they come to more than the Crown will take in all year. The Council will choose how we answer the bank at the summer vote next year."',
      '"There are four answers. We can sell what the Crown still owns: the chain house on the river, the Crown mills, and the Treasury\'s buildings on Quay Street. We can tax every household in Varrow. We can put less silver in the penny and pay the bank in more pennies. Or we can stop paying, and the treaty lets the bank collect however it likes."',
      '"Before the Council votes, I need to know what the Crown still holds. Our bonded stores on the Quays were last counted before the war. I want them counted at night, before the bank\'s clerks hear about it and put their own figure on them."',
    ),
  choices: fennNumbersChoices,
  nodes: {
    lean: {
      speaker: 'Lord Treasurer Fenn',
      text: (s) =>
        lines(
          // Fenn's lean as fennLean (politics/answer.ts) reads it in weeks 30–36: the Crown mills can't be sold before week 49
          s.flags.silver_lost
            ? '"We have already missed a payment, so we have no time for anything slow. I would sell what the Crown still owns."'
            : s.clocks.cointrust >= 45
              ? '"People still trust the penny. I would put less silver in it and pay the bank in more pennies. Prices would rise a little for everyone."'
              : '"People already distrust the penny, so I can\'t thin it any further. I would tax every household. The Lower Town would pay most of it."',
          '"I\'ll decide when the Answer is posted next summer, and it depends on what people think of the penny by then. If the guild has advice, I would like to hear it before I decide."',
        ),
      choices: fennNumbersChoices,
    },
  },
};

// ---------------------------------------------------------------------------
// 32 The Next Treaty (Vorn). After An Offer from the Bank (bank_paid_loan) the bank calls in
// the first call on the guild's time it paid 200 silver for: the ask is the call, so it pays
// nothing more, and saying no to it also costs Ostrander's −10 (first_call_refused).
// ---------------------------------------------------------------------------

const FIRST_LOOK = "Vorn will show the guild anything the bank sells before anyone else sees it.";
const BROKEN = "If you back any other answer at the Council, the promise breaks: Ostrander's −20, Vorn −30.";
const EXPOSED = "The lender's two seats will start undecided on the Crown's Answer instead of voting to sell.";
const EXPOSED_TEXT = "You tell the Council's aldermen what Vorn said. The lender's aldermen say they will want to see the bank's terms for the next treaty before they vote to sell it anything. Vorn writes it down in her small book.";

// written out per version so the path tools see every fact each choice sets
const vornTreatyChoices = (s: GameState): EventChoice[] => {
  // version A, the bank's first call: silence is what the bank paid for
  if (s.flags.vorn_slip && s.flags.bank_paid_loan)
    return [
      {
        label: "Agreed. We'll keep it quiet.",
        detail: `No silver: the bank already paid 200 off your loan for this. Vorn +15, Ostrander's +5. ${FIRST_LOOK}`,
        effects: { standing: { ostranders: 5 }, flag: 'vorn_silence', flags: ['vorn_first_look'], npc: { id: 'vorn', attitude: 15 } },
        resultText: '"Then the bank and the guild are square," Vorn says.',
      },
      {
        label: 'The Council should hear it.',
        detail: `Ostrander's −25: you refuse the bank's first call as well. Vorn −20, Lower Town +4. ${EXPOSED}`,
        effects: { standing: { ostranders: -25, lowertown: 4 }, flag: 'treaty_exposed', flags: ['first_call_refused'], npc: { id: 'vorn', attitude: -20 } },
        resultText: EXPOSED_TEXT,
      },
      {
        label: "We'll decide later what to say.",
        detail: "Ostrander's −10: you refuse the bank's first call. Vorn −5. You can still read her words to the Council on the day of the vote.",
        effects: { standing: { ostranders: -10 }, flag: 'vorn_refused', flags: ['first_call_refused'], npc: { id: 'vorn', attitude: -5 } },
        resultText: '"Then the bank will plan as if the Council knows," Vorn says.',
      },
    ];
  // version A: she pays for silence
  if (s.flags.vorn_slip)
    return [
      {
        label: "Agreed. We'll keep it quiet.",
        detail: `+200 silver. Vorn +15, Ostrander's +5. ${FIRST_LOOK}`,
        effects: { crowns: 200, standing: { ostranders: 5 }, flag: 'vorn_silence', flags: ['vorn_first_look'], npc: { id: 'vorn', attitude: 15 } },
        resultText: 'Vorn counts out the silver on your table. "The bank and the guild are square, then."',
      },
      {
        label: 'The Council should hear it.',
        detail: `Ostrander's −15, Vorn −20, Lower Town +4. ${EXPOSED}`,
        effects: { standing: { ostranders: -15, lowertown: 4 }, flag: 'treaty_exposed', npc: { id: 'vorn', attitude: -20 } },
        resultText: EXPOSED_TEXT,
      },
      {
        label: "Keep your silver. We'll decide later what to say.",
        detail: 'Vorn −5. You can still read her words to the Council on the day of the vote.',
        effects: { flag: 'vorn_refused', npc: { id: 'vorn', attitude: -5 } },
        resultText: '"Then the bank will plan as if the Council knows," Vorn says.',
      },
    ];
  // version B, the bank's first call: the guild's voice is what the bank paid for
  if (s.flags.bank_paid_loan)
    return [
      {
        label: "We'll argue for the sale.",
        detail: `No silver: the bank already paid 200 off your loan for this. Ostrander's +10. ${FIRST_LOOK} ${BROKEN}`,
        effects: { standing: { ostranders: 10 }, flag: 'vorn_carry', flags: ['vorn_first_look'], npc: { id: 'vorn', attitude: 10 } },
        resultText: '"Good," Vorn says. "The Answer is posted in the summer. I\'ll expect your guild to back the sale when it is."',
      },
      {
        label: 'The guild will decide for itself.',
        detail: "Ostrander's −10: you refuse the bank's first call. Vorn −3.",
        effects: { standing: { ostranders: -10 }, flag: 'vorn_declined', flags: ['first_call_refused'], npc: { id: 'vorn', attitude: -3 } },
        resultText: '"Then the bank paid 200 silver for nothing," Vorn says. She writes it down in her small book.',
      },
    ];
  // version B: she pays for the guild's voice
  return [
    {
      label: "We'll argue for the sale.",
      detail: `+100 silver. Ostrander's +10. ${FIRST_LOOK} ${BROKEN}`,
      effects: { crowns: 100, standing: { ostranders: 10 }, flag: 'vorn_carry', flags: ['vorn_first_look'], npc: { id: 'vorn', attitude: 10 } },
      resultText: '"Good," Vorn says. "The Answer is posted in the summer. I\'ll expect your guild to back the sale when it is."',
    },
    {
      label: 'The guild will decide for itself.',
      detail: 'Vorn −3.',
      effects: { flag: 'vorn_declined', npc: { id: 'vorn', attitude: -3 } },
      resultText: '"Fine," Vorn says. "I\'ll ask another guild."',
    },
  ];
};

const VORN_TREATY: EventDef = {
  id: 'vorn_treaty',
  story: true,
  npcs: ['vorn'],
  after: ['act1_slice_end'],
  window: [32, 42],
  condition: (s) => !!(s.flags.vorn_slip || s.flags.ostranders_open || s.flags.bank_paid_loan),
  title: 'The Next Treaty',
  speaker: 'Factor Vorn',
  text: (s) =>
    lines(
      'Factor Vorn comes up from Ostrander\'s office on Quay Street.',
      s.flags.bank_paid_loan && '"The bank paid 200 silver of your loan for first call on your time," she says. "I\'m calling it in."',
      s.flags.vorn_slip
        ? '"You know the bank wants to write the next treaty. If the Council hears that before the vote, it won\'t sell the bank anything. I want the Council to hear it after the vote, or never."'
        : '"Next summer the Council votes on how the Crown answers the bank. The bank wants the Crown to sell what it still owns. I want your guild to argue for the sale."',
      s.flags.vorn_slip && s.flags.fenn_stakes && '"You told Fenn already. He has kept it to himself so far."',
      s.flags.bank_paid_loan
        ? '"The bank has already paid for your time, so there is nothing more on the table."'
        : s.flags.vorn_slip
          ? '"Two hundred silver to keep it to yourselves."'
          : '"A hundred silver now."',
    ),
  choices: vornTreatyChoices,
};

// ---------------------------------------------------------------------------
// 33 Marta Asks a Question (Marta). Introduces Wren Hobb, Marta's younger daughter. The answer
// decides who runs Hobb & Daughters when Marta steps down next year (scene 53, act2-5).
// If Isbet is dead, Marta only tells the guild Wren will take over.
// ---------------------------------------------------------------------------

const MARTA_SUCCESSION: EventDef = {
  id: 'marta_succession',
  story: true,
  npcs: ['marta'],
  after: ['hobbs_arrive'],
  window: [36, 46],
  // Marta doesn't ask a guild her firm is at open war with
  condition: (s) => !!s.rivals.hobbs?.active && (s.rivals.hobbs?.stage ?? 0) < 2,
  title: 'Marta Asks a Question',
  speaker: 'Marta Hobb',
  text: (s) =>
    s.npcs.isbet?.status === 'alive'
      ? lines(
          'Marta Hobb comes to the hall. She has been ill since the winter and walks with a stick.',
          '"The physician says I should stop working by next summer, dear," she says. "So someone else will run the firm. I have two daughters in it. You know Isbet. Wren is my younger girl. She deals with the families we collect from, and she gives them time to pay."',
          '"Isbet would keep the bank\'s retainer and run the firm her own way, which is colder than mine. Wren would give the retainer up. Isbet has told me that if I choose Wren, she\'ll go and work for the bank herself."',
          s.flags.isbet_pact
            ? '"I hear Isbet already does business with you."'
            : s.flags.isbet_betrayed && '"You told me about Isbet\'s private offer last year. I remember that."',
          s.flags.hobbs_share && '"You own a quarter of our pay, so you have a say."',
          '"You\'ve worked against both of them for a year now. Which of them should run Hobb & Daughters?"',
        )
      : lines(
          'Marta Hobb comes to the hall. She has been ill since the winter and walks with a stick.',
          '"The physician says I should stop working by next summer, dear," she says. "Isbet is dead, so my younger girl, Wren, will run the firm when I stop. Wren deals with the families we collect from, and she gives them time to pay. She\'ll give up the bank\'s retainer."',
          '"Until then I run it myself. I wanted you to hear it from me."',
        ),
  choices: (s) =>
    s.npcs.isbet?.status === 'alive'
      ? [
          {
            label: 'Isbet.',
            detail: 'Isbet +15, Marta +5. When Marta steps down next year, Isbet runs the firm and keeps the bank\'s retainer.',
            effects: { flag: 'heir_isbet', npc: { id: 'isbet', attitude: 15 }, npcs: [{ id: 'marta', attitude: 5 }] },
            resultText: '"I thought you\'d say that," Marta says. "She\'s the better collector."',
          },
          {
            label: 'Wren.',
            detail: 'Marta +10, Wren +15, Isbet −20. When Marta steps down next year, Wren runs the firm and gives up the bank\'s retainer. Isbet goes to work for the bank.',
            effects: { flag: 'heir_wren', npc: { id: 'marta', attitude: 10 }, npcs: [{ id: 'wren', attitude: 15 }, { id: 'isbet', attitude: -20 }] },
            resultText: '"Wren, then," Marta says. "Isbet won\'t thank you for it."',
          },
          {
            label: "That's for your family to decide.",
            detail: 'Marta −5. Marta will choose Isbet.',
            effects: { flag: 'heir_none', npc: { id: 'marta', attitude: -5 } },
            resultText: '"Then it\'s Isbet," Marta says. "I hoped you\'d help me more than that."',
          },
        ]
      : [
          {
            label: 'Continue',
            detail: 'Wren runs Hobb & Daughters from next summer and gives up the bank\'s retainer.',
            effects: { flag: 'heir_wren' },
            resultText: '"Wren will come and see you," Marta says.',
          },
        ],
};

export const ACT2_STORY: EventDef[] = [FENN_NUMBERS, VORN_TREATY, MARTA_SUCCESSION];

// ---------------------------------------------------------------------------
// Act II story contracts
// ---------------------------------------------------------------------------

const P = (name: string, approaches: PhaseDef['approaches'], weight: number, danger: number, text: string): PhaseDef => ({ name, approaches, weight, danger, text });

export const ACT2_CONTRACTS: ContractTemplate[] = [
  {
    id: 'treasury_count',
    type: 'Story',
    titles: ["The Crown's Bonded Stores"],
    patrons: ['exchequer'],
    description:
      "The Crown keeps grain, wool and salt in bonded stores on the Quays. They were last counted before the war. Fenn wants a true count before the Council votes on how to answer the bank. Do it at night: Ostrander's toll-men watch the Quays, and the bank would put its own figure on anything it finds.",
    regions: ['varrow'],
    threat: [4, 4],
    tags: ['urban', 'night'],
    hidden: [['guards', 'thugs']],
    phases: [
      P('The Quays After Dark', ['stealth', 'guile'], 0.9, 0.5, "Get past the bank's toll-men to the Treasury's doors."),
      P('The Count', ['guile', 'endurance'], 1, 0.4, 'Count every bale and sack, and write it in the Treasury\'s book.'),
      P('Out Again', ['stealth', 'assault'], 1, 0.7, 'Leave with the book before the night watch changes.'),
    ],
    expedition: { length: 'medium' },
    baseReward: 60,
    perThreat: 0,
    onSuccess: { standing: { exchequer: 6 }, influence: 1 },
    onFailure: { standing: { exchequer: -3 } },
    contestChance: 0,
    minSquad: 2,
    maxSquad: 4,
    weight: 0,
    story: true,
    successFlag: 'count_done',
    failFlag: 'count_failed',
    expireFlags: ['count_failed'],
    expire: { title: 'The stores went uncounted', text: "You sent no one to the Quays. Fenn will go to the Council with the Treasury's old figures from before the war." },
  },
];
