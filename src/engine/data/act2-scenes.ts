// Act II, part A: the Crown's numbers (weeks 30–56). docs/design/ARC.md §1.6, scenes 31–37.
// The Crown can't make next year's payments. Fenn puts the question to the guild (31),
// Vorn calls in what the bank is owed (32), Marta asks who should run her firm (33), and
// each backer comes back once (34–37). Wired into STORY_EVENTS (events.ts) and, for the
// Treasury's count, CONTRACT_TEMPLATES (contracts.ts). The Council reads the facts set here
// on the Crown's Answer (politics/answer.ts). See docs/STORY.md §5f.
import type { EventChoice, GameState, PhaseDef } from '../core/types';
import type { ContractTemplate } from './contracts';
import type { EventDef } from './events';
import type { BackerId } from './starts';

const backedBy = (id: BackerId) => (s: GameState) => s.start?.backer === id;
/** A story beat stays ready after its window closes: these weeks keep Act II's part A before the Answer is posted (week 67). */
const LAST_FENN_WEEK = 48;
const LAST_BACKER_WEEK = 60;
const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join('\n\n');

// ---------------------------------------------------------------------------
// 31 The Crown Can't Pay (Fenn)
// ---------------------------------------------------------------------------

const fennNumbersChoices = (s: GameState): EventChoice[] =>
  [
    {
      label: "We'll count the stores for you.",
      detail: 'Fenn +5. Adds the story contract "The Crown\'s Bonded Stores". Success: Treasury +6, Influence +1, and Fenn trusts the guild more. Failure, or letting it lapse: Treasury −3.',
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
  // an old save past Half a Year gets the scene late, but never after year one: it speaks of next summer's vote
  condition: (s) => s.week <= LAST_FENN_WEEK,
  title: "The Crown Can't Pay",
  speaker: 'Lord Treasurer Fenn',
  text: (s) =>
    lines(
      'Lord Treasurer Fenn comes to Tallow Street.',
      s.flags.silver_delivered
        ? '"The payment you carried to Port Anselm bought the Crown this year," he says. "It won\'t buy us the next one."'
        : s.flags.silver_lost
          ? '"We have already missed one payment," he says. "The bank will want an answer from us sooner than I would like."'
          : s.flags.hobbs_skim_proved
            ? '"Hobb & Daughters carried the last payment," he says. "You proved they took some of it, and Hobb & Daughters paid it back."'
            : '"Hobb & Daughters carried the last payment," he says. "Some of it went missing on the road, and the Treasury made up the difference."',
      s.flags.fenn_ally && '"You sit at the Treasury\'s table, so you have seen some of these figures."',
      '"Next year the Crown owes the bank four payments. Together they come to more than the Crown will take in all year. The Council will vote next summer on how the Crown answers the bank. That vote is called the Crown\'s Answer."',
      '"There are four answers. We can sell what the Crown still owns: the chain house that works the river chain, the Crown mills, and the Treasury\'s buildings on Quay Street. We can tax every household in Varrow. We can put less silver in the penny and pay the bank in more pennies. Or we can stop paying, and the treaty lets the bank collect however it likes."',
      '"I\'m sorry to ask this of you. Before the Council votes, I need to know what the Crown still holds. The Crown keeps grain, wool and salt in its bonded stores, the warehouses on the river Quays. They were last counted before the war. I want them counted at night, before the bank\'s clerks hear about it and put their own figure on them."',
    ),
  choices: fennNumbersChoices,
  nodes: {
    lean: {
      speaker: 'Lord Treasurer Fenn',
      text: (s) =>
        lines(
          // Fenn's lean as fennLean (politics/answer.ts) reads it in weeks 30–36: the Crown mills can't be sold before week 49
          s.flags.silver_lost
            ? '"The bank wants an answer soon. A sale is the fastest way to raise silver, so I would sell what the Crown still owns."'
            : s.clocks.cointrust >= 45
              ? '"People still trust the penny. I would put less silver in it and pay the bank in more pennies. Prices would rise a little for everyone."'
              : '"People already distrust the penny. As things stand, I would tax every household. The Lower Town would pay most of it."',
          s.flags.silver_lost
            ? '"I\'ll make up my mind before the Council votes on the Answer next summer. If the guild has advice, I would like to hear it before I decide."'
            : '"I\'ll make up my mind before the Council votes on the Answer next summer. It depends on what people think of the penny by then. If the guild has advice, I would like to hear it before I decide."',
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
const BROKEN = "If you back any other answer at the Council, or none, the promise breaks: Ostrander's −25, Vorn −30.";
const EXPOSED = "The lender's two seats will start undecided on the Crown's Answer instead of voting to sell.";
const EXPOSED_TEXT = "You tell the Council's aldermen what you saw in Vorn's papers. The lender's aldermen say they will want to see the bank's terms for the next treaty before they vote to sell it anything. Vorn writes it down in her small book.";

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
        detail: "Ostrander's −10: you refuse the bank's first call. Vorn −5. The guild keeps what she said and can use it later.",
        effects: { standing: { ostranders: -10 }, flag: 'vorn_refused', flags: ['first_call_refused'], npc: { id: 'vorn', attitude: -5 } },
        resultText: '"Then the bank will assume the Council knows," Vorn says.',
      },
    ];
  // version A: she pays for silence
  if (s.flags.vorn_slip)
    return [
      {
        label: "Agreed. We'll keep it quiet.",
        detail: `+200 silver. Vorn +15, Ostrander's +5. ${FIRST_LOOK}`,
        effects: { crowns: 200, standing: { ostranders: 5 }, flag: 'vorn_silence', flags: ['vorn_first_look'], npc: { id: 'vorn', attitude: 15 } },
        resultText: 'Vorn counts out the silver on your table. "Keep it from the Council."',
      },
      {
        label: 'The Council should hear it.',
        detail: `Ostrander's −15, Vorn −20, Lower Town +4. ${EXPOSED}`,
        effects: { standing: { ostranders: -15, lowertown: 4 }, flag: 'treaty_exposed', npc: { id: 'vorn', attitude: -20 } },
        resultText: EXPOSED_TEXT,
      },
      {
        label: "Keep your silver. We'll decide later what to say.",
        detail: 'Vorn −5. The guild keeps what she said and can use it later.',
        effects: { flag: 'vorn_refused', npc: { id: 'vorn', attitude: -5 } },
        resultText: '"Then the bank will assume the Council knows," Vorn says.',
      },
    ];
  // version B, the bank's first call: the guild's voice is what the bank paid for
  if (s.flags.bank_paid_loan)
    return [
      {
        label: "We'll argue for the sale.",
        detail: `No silver: the bank already paid 200 off your loan for this. Ostrander's +10, Vorn +10. ${FIRST_LOOK} ${BROKEN}`,
        effects: { standing: { ostranders: 10 }, flag: 'vorn_carry', flags: ['vorn_first_look'], npc: { id: 'vorn', attitude: 10 } },
        resultText: '"Good," Vorn says. "I\'ll expect your guild to back the sale at the vote."',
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
      detail: `+100 silver. Ostrander's +10, Vorn +10. ${FIRST_LOOK} ${BROKEN}`,
      effects: { crowns: 100, standing: { ostranders: 10 }, flag: 'vorn_carry', flags: ['vorn_first_look'], npc: { id: 'vorn', attitude: 10 } },
      resultText: '"Good," Vorn says. "I\'ll expect your guild to back the sale at the vote."',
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
  // a story beat stays ready after its window closes, and bank work (a petition) or the bank's offer can
  // come at any week: without the bound Vorn could ask for "next summer's" vote after the vote
  condition: (s) => s.week <= 42 && !!(s.flags.vorn_slip || s.flags.ostranders_open || s.flags.bank_paid_loan),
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
  // Marta doesn't ask a guild her firm is at open war with. A story beat stays ready after its window
  // closes, so it is bound to week 60: later, "next year" would be wrong (scene 53 needs a version without it)
  condition: (s) => s.week <= 60 && !!s.rivals.hobbs?.active && (s.rivals.hobbs?.stage ?? 0) < 2,
  title: 'Marta Asks a Question',
  speaker: 'Marta Hobb',
  text: (s) =>
    s.npcs.isbet?.status === 'alive'
      ? lines(
          'Marta Hobb comes to the hall. She has been ill for months and walks with a stick.',
          '"The physician says I should stop working next year, dear," she says. "So someone else will run the firm. I have two daughters in it. You know Isbet. Wren is my younger girl. She deals with the families we collect from, and she gives them time to pay."',
          '"Isbet would keep the firm collecting for the bank and run it her own way, which is colder than mine. Wren would stop the firm from working for the bank. Isbet has told me that if I choose Wren, she\'ll go and work for the bank herself."',
          s.flags.isbet_pact
            ? '"I hear Isbet already does business with you."'
            : s.flags.isbet_betrayed && '"You told me about Isbet\'s private offer, so I trust you to answer this straight."',
          s.flags.hobbs_share && '"You pay us a quarter of everything you earn, so you have a say in who runs the firm."',
          '"You\'ve had a year of dealing with my girls. Which of them should run Hobb & Daughters?"',
        )
      : lines(
          // only the guild can kill Isbet (a guild war), so Marta writes instead of visiting
          'A letter comes from Marta Hobb.',
          '"The physician says I must stop working next year. Your people killed Isbet, so my younger girl, Wren, will run the firm when I stop. Wren deals with the families we collect from, and she gives them time to pay. She will stop the firm from working for the bank."',
          '"Until then I run Hobb & Daughters myself, and I run it against you."',
        ),
  choices: (s) =>
    s.npcs.isbet?.status === 'alive'
      ? [
          {
            label: 'Isbet.',
            detail: 'Isbet +15, Marta +5. When Marta steps down next year, Isbet runs the firm and keeps it collecting for the bank.',
            effects: { flag: 'heir_isbet', npc: { id: 'isbet', attitude: 15 }, npcs: [{ id: 'marta', attitude: 5 }] },
            resultText: '"I thought you\'d say that," Marta says. "She\'s the better collector."',
          },
          {
            label: 'Wren.',
            detail: 'Marta +10, Wren +15, Isbet −20. When Marta steps down next year, Wren runs the firm and stops it from working for the bank. Isbet goes to work for the bank.',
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
            detail: 'Wren runs Hobb & Daughters from next year and stops it from working for the bank.',
            effects: { flag: 'heir_wren' },
            resultText: 'Jory files the letter with the guild\'s papers.',
          },
        ],
};

// ---------------------------------------------------------------------------
// 34–37 The backers' second beats (minor, weeks 40–56; docs/STORY.md §5e's rule: a minor beat
// only takes a week no main beat wants). Each comes after its thread's payoff and after Fenn has
// put the Crown's question to the guild (31), since each one is about next summer's vote.
// ---------------------------------------------------------------------------

const VETS_MUSTER: EventDef = {
  id: 'vets_muster',
  story: true,
  minor: true,
  window: [40, 56],
  after: ['vets_year', 'fenn_numbers'],
  condition: (s) => backedBy('veterans')(s) && s.week <= LAST_BACKER_WEEK,
  title: 'The Old Soldiers Offer to Fight',
  // no fixed speaker: after vets_shut Gil stopped speaking for the guild, so Tobin comes alone
  text: (s) =>
    lines(
      s.flags.vets_shut
        ? 'Tobin Moss comes to the hall alone. Gil Hendry stays away: he still holds it against the guild that you told him it was yours to run.'
        : 'Gil Hendry comes to the hall with Tobin Moss.',
      `"If the Crown stops paying the bank ${s.week <= 48 ? 'next' : 'this'} summer, the bank will collect by force," ${s.flags.vets_shut ? 'Tobin' : 'Gil'} says. "About twenty of us from Cassel Ford live in the Lower Town. We would turn out with your guild if it comes to fighting. We need kit, and we want to know you'll call us."`,
      s.flags.vets_pensions_paid && '"The men at the Kettle remember who carried their pensions."',
      s.flags.vets_owed && '"The guild still owes the four of us. If you want the men ready, you pay for their kit and something toward that debt."',
    ),
  choices: (s) => [
    s.flags.vets_owed
      ? {
          label: 'Ask them to be ready',
          detail: '−60 silver: 30 for their kit and 30 toward what the guild owes. Treasury +2. About twenty old soldiers will turn out for the guild if the bank comes to collect by force.',
          requires: { crowns: 60 },
          effects: { crowns: -60, standing: { exchequer: 2 }, flag: 'vets_ready' },
          resultText: `"That'll do," ${s.flags.vets_shut ? 'Tobin' : 'Gil'} says. "I'll tell the Kettle."`,
        }
      : {
          label: 'Ask them to be ready',
          detail: '−30 silver for their kit. Treasury +2. About twenty old soldiers will turn out for the guild if the bank comes to collect by force.',
          requires: { crowns: 30 },
          effects: { crowns: -30, standing: { exchequer: 2 }, flag: 'vets_ready' },
          resultText: `"We'll drill on the green on Sundays," ${s.flags.vets_shut ? 'Tobin' : 'Gil'} says.`,
        },
    {
      label: 'Tell them to stay home',
      detail: 'Morale +3: your people would rather fight without old soldiers to look after.',
      effects: { morale: 3, flag: 'vets_home' },
      resultText: `"Then we'll stay home," ${s.flags.vets_shut ? 'Tobin' : 'Gil'} says.`,
    },
  ],
};

const ORME_VOTES: EventDef = {
  id: 'orme_votes',
  story: true,
  minor: true,
  window: [40, 56],
  after: ['orme_board', 'fenn_numbers'],
  // after Coster's scene (act2-3) the lender's votes are already settled: Orme no longer offers them
  condition: (s) => backedBy('merchant')(s) && s.week <= LAST_BACKER_WEEK && s.eventWeeks.coster_votes === undefined,
  title: "The Lender's Votes",
  speaker: 'Matthias Orme',
  text: (s) =>
    lines(
      'Matthias Orme comes to the hall.',
      `"${s.week <= 48 ? 'Next' : 'This'} summer the Council votes on how the Crown answers the bank," he says. "The lender has two seats on the Council. I can bring both of them to whatever answer your guild backs, except putting less silver in the penny. The lender won't vote to thin its own coin."`,
      s.flags.treaty_exposed
        ? '"Since you told the Council about the bank\'s treaty, the lender\'s aldermen don\'t know which way to vote. They\'ll follow me."'
        : s.flags.vorn_carry && '"I hear you promised Vorn the sale. The lender votes to sell already, so my votes are only worth something to you if you back another answer."',
      s.flags.orme_refused || s.flags.orme_job_refused
        ? '"You haven\'t done me any favors, so this costs 150 silver."'
        : `"In return, your guild carries the wool merchants' convoy to Harrowmere in the spring ${s.week <= 48 ? 'after next' : 'of your guild\'s third year'}."`,
    ),
  choices: (s) => [
    s.flags.orme_refused || s.flags.orme_job_refused
      ? {
          label: 'Done.',
          detail: "−150 silver. The lender's two seats vote for whatever answer the guild backs, except putting less silver in the penny. Before they vote to stop paying the bank, the guild still has to lobby them once.",
          requires: { crowns: 150 },
          effects: { crowns: -150, flag: 'orme_votes_bought' },
          resultText: 'Orme puts the silver in his purse. "The aldermen will vote your way."',
        }
      : {
          label: 'Done.',
          detail: "The lender's two seats vote for whatever answer the guild backs, except putting less silver in the penny. Before they vote to stop paying the bank, the guild still has to lobby them once. In the spring of the guild's third year, it carries the wool merchants' convoy to Harrowmere. Losing that convoy will cost standing with the lender.",
          effects: { flag: 'orme_votes_bought' },
          resultText: '"Good," Orme says. "Now you owe me a convoy."',
        },
    {
      label: 'No.',
      detail: "No cost. The lender's seats vote their own way.",
      effects: { flag: 'orme_votes_refused' },
      resultText: '"As you like," Orme says.',
    },
  ],
};

const COOP_FUND: EventDef = {
  id: 'coop_fund',
  story: true,
  minor: true,
  window: [40, 56],
  after: ['coop_meeting', 'fenn_numbers'],
  condition: (s) => backedBy('coop')(s) && s.week <= LAST_BACKER_WEEK,
  title: 'The Strike Fund',
  speaker: 'Nan Tolley',
  text: (s) =>
    lines(
      'Nan Tolley comes up from the river steps.',
      `"The co-op is collecting a strike fund," she says. "If the Council talks about taxing the households ${s.week <= 48 ? 'next' : 'this'} summer, the porters will stop work to tell them no. We need money to feed people while they're out."`,
      s.flags.coop_stood || s.flags.coop_paid
        ? '"You stood by us at the river steps. We\'re asking you first."'
        : s.flags.coop_snub && '"You told me our money was a gift to the guild. Here\'s a chance to give some back."',
    ),
  choices: [
    {
      label: 'Put in 60 silver',
      detail: '−60 silver. Lower Town +4. If Fenn leans toward taxing the households, he leans toward thinner pennies instead.',
      requires: { crowns: 60 },
      effects: { crowns: -60, standing: { lowertown: 4 }, flag: 'coop_fund_paid' },
      resultText: '"Sixty silver feeds a lot of porters," Nan says.',
    },
    {
      label: 'Lend them the hall for meetings',
      detail: 'Lower Town +6, Heat +4. The co-op meets in your hall, and the watch notices.',
      effects: { standing: { lowertown: 6 }, heat: 4, flag: 'coop_hall' },
      resultText: 'The co-op holds its first meeting in your hall that Thursday.',
    },
    {
      label: 'Ask them to call it off',
      detail: 'Lower Town −4.',
      effects: { standing: { lowertown: -4 }, flag: 'coop_fund_refused' },
      resultText: '"I\'ll tell them you said so," Nan says.',
    },
  ],
};

const COLLEGE_PENNY: EventDef = {
  id: 'college_penny',
  story: true,
  minor: true,
  window: [40, 56],
  after: ['college_proof', 'fenn_numbers'],
  condition: (s) => backedBy('college')(s) && s.week <= LAST_BACKER_WEEK,
  title: 'Mirela Weighs a Penny',
  speaker: 'Mirela Dask',
  text: (s) =>
    lines(
      'Mirela Dask comes to the hall with a set of scales.',
      s.council.history.some((h) => h.id === 'debasement' && h.passed)
        ? '"I weighed twenty new pennies from the Treasury\'s mint," she says. "They are lighter than the Council\'s decree allows. The mint is taking out more silver than the Council voted for. I can prove it."'
        : '"I weighed twenty new pennies from the Treasury\'s mint," she says. "They are lighter than the old ones. The Treasury is already putting less silver in the penny, before any vote. I can prove it."',
      s.flags.college_tests
        ? '"I used the same method as the stillroom tests. It costs nothing more."'
        : '"I need 30 silver of reagents to test the metal properly."',
    ),
  choices: (s) => [
    s.flags.college_tests
      ? {
          label: 'Keep the proof',
          detail: "The guild holds proof that the Treasury's new pennies are already light.",
          effects: { flag: 'penny_proof' },
          resultText: 'Mirela writes up her figures. Jory locks them in the strongbox.',
        }
      : {
          label: 'Keep the proof',
          detail: "−30 silver for reagents. The guild holds proof that the Treasury's new pennies are already light.",
          requires: { crowns: 30 },
          effects: { crowns: -30, flag: 'penny_proof' },
          resultText: 'Mirela writes up her figures. Jory locks them in the strongbox.',
        },
    s.flags.college_tests
      ? {
          label: 'Sell the proof to Fenn so it stays quiet',
          detail: '+80 silver. Fenn +10, Treasury +4, and Fenn trusts the guild more.',
          effects: { crowns: 80, standing: { exchequer: 4 }, flag: 'penny_sold_fenn', npc: { id: 'fenn', attitude: 10 } },
          resultText: 'Fenn pays for the figures and takes them back to the Treasury himself.',
        }
      : {
          label: 'Sell the proof to Fenn so it stays quiet',
          detail: '+50 silver: Fenn pays 80, less 30 for reagents. Fenn +10, Treasury +4, and Fenn trusts the guild more.',
          effects: { crowns: 50, standing: { exchequer: 4 }, flag: 'penny_sold_fenn', npc: { id: 'fenn', attitude: 10 } },
          resultText: 'Fenn pays for the figures and takes them back to the Treasury himself.',
        },
  ],
};

export const ACT2_STORY: EventDef[] = [FENN_NUMBERS, VORN_TREATY, MARTA_SUCCESSION, VETS_MUSTER, ORME_VOTES, COOP_FUND, COLLEGE_PENNY];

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
      "The Crown keeps grain, wool and salt in its bonded stores, the warehouses on the river Quays. They were last counted before the war. Fenn wants a true count before the Council votes on how to answer the bank. Do it at night: Ostrander's toll-men watch the Quays, and the bank would put its own figure on anything it finds.",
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
    expire: { title: 'The stores went uncounted', text: "The time for the count ran out. Fenn will go to the Council with the Treasury's old figures from before the war." },
  },
];
