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

export const ACT2_STORY: EventDef[] = [FENN_NUMBERS];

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
