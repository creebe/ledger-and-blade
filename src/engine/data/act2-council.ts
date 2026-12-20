// Act II, part B: the Council (weeks 49–72). docs/design/ARC.md §1.7, scenes 38, 40, 41, 42 and 44.
// The Fourteen split over the bank's two seats (38), Coster sells the lender's votes (40), the
// porters stop work (41), Fenn asks what the guild would do (42), and on the day of the vote the
// guild makes one last move (44, the act's braid). Wired into STORY_EVENTS and QUEUED_EVENTS
// (events.ts, cast.ts) and, for the seat money, CONTRACT_TEMPLATES (contracts.ts). The Council
// reads the facts set here on the Crown's Answer (politics/answer.ts). See docs/STORY.md §5g.
import type { AnswerId, EventChoice, GameState, PhaseDef } from '../core/types';
import type { FactionId } from '../core/types';
import { ANSWER_SHORT, ANSWER_WORDS, answerTally, closedAnswers, VORN_PROMISE_COST, answerVote, countWords, FENN_TRUSTS_AT, fennLean, fennTrust, previewAnswer, previewMove } from '../politics/answer';
import { holderName, seatHolders, seatsOf } from '../politics/council';
import { FACTIONS } from './factions';
import type { ContractTemplate } from './contracts';
import type { EventDef } from './events';

const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join('\n\n');
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

// ---------------------------------------------------------------------------
// 38 The Fourteen Split (Lady Aske; Lord Ferrers after aske_betrayed)
// The bank will sell back the two Council seats it took from an alderman who owed it money.
// Aske wants the families to buy them; Ferrers wants the same money spent on the bank's patience.
// ---------------------------------------------------------------------------

const SEATS_DO = "On the Crown's Answer, the Fourteen's two seats start on stopping payment to the bank.";
const SEAT_JOB = 'Adds the story contract "The Fourteen\'s Seat Money". Success: Ostrander\'s two Council seats pass to the Fourteen, Fourteen +12, Aske +15, Ostrander\'s −10. Failure, or letting it lapse: Fourteen −6, Aske −10, and the bank keeps its seats.';

const fourteenChoices = (s: GameState): EventChoice[] => {
  // version B: Aske won't ask a guild that told the assessors about her silver
  if (s.flags.aske_betrayed)
    return [
      {
        label: "We'll vouch for you.",
        detail: "Fourteen +6, Ostrander's +4, Ferrers +20. The families pay the bank each year, and the bank leaves their castles alone. The bank keeps its two Council seats.",
        effects: { standing: { fourteen: 6, ostranders: 4 }, flag: 'fourteen_ferrers', npc: { id: 'ferrers', attitude: 20 } },
        resultText: '"Thank you," Lord Ferrers says. "I\'ll tell Factor Vorn the guild has given its word for us."',
      },
      {
        label: 'No.',
        detail: 'Ferrers −10.',
        effects: { flag: 'fourteen_out', npc: { id: 'ferrers', attitude: -10 } },
        resultText: '"Then I\'ll find someone else," Lord Ferrers says.',
      },
    ];
  const saved = !!s.flags.aske_plate_saved;
  return [
    saved
      ? {
          label: "We'll back you and carry the silver.",
          detail: `No cost: the Aske silver pays for the seats. ${SEAT_JOB} ${SEATS_DO}`,
          effects: { unlockContract: 'seat_silver' },
          resultText: '"Wonderful," Lady Aske says. "The farmer at the barn expects you."',
        }
      : {
          label: "We'll put in 300 silver and carry the money.",
          detail: `−300 silver. ${SEAT_JOB} If the squad fails, the guild's 300 silver is lost on the road. If no squad goes before the job lapses, the 300 silver is returned. ${SEATS_DO}`,
          requires: { crowns: 300 },
          effects: { crowns: -300, unlockContract: 'seat_silver' },
          resultText: '"Wonderful," Lady Aske says. "I\'ll have the families\' purse ready at Aske."',
        },
    {
      label: 'Lord Ferrers has the better plan.',
      detail: "Fourteen +4, Aske −25, Ferrers +20. The families pay the bank each year, and the bank leaves their castles alone. The bank keeps its two Council seats.",
      effects: { standing: { fourteen: 4 }, flag: 'fourteen_ferrers', npc: { id: 'aske', attitude: -25 }, npcs: [{ id: 'ferrers', attitude: 20 }] },
      resultText: 'You say so at the families\' meeting. Lady Aske leaves before the vote. Lord Ferrers thanks the guild.',
    },
    saved
      ? {
          label: "The guild stays out of the families' business.",
          detail: `Fourteen −3. Lady Aske sends her own people with her silver, and the bank's two Council seats pass to the Fourteen. Lady Aske won't speak for the guild at the Council. ${SEATS_DO}`,
          effects: { standing: { fourteen: -3 }, flag: 'fourteen_out', flags: ['seats_bought'], seat: { from: 'ostranders', to: 'fourteen', n: 2 } },
          resultText: '"Then I\'ll send my own people," Lady Aske says.',
        }
      : {
          label: "The guild stays out of the families' business.",
          detail: "Fourteen −3. The families can't pay for the seats without the guild's money, so the bank keeps its two Council seats.",
          effects: { standing: { fourteen: -3 }, flag: 'fourteen_out' },
          resultText: '"I see," Lady Aske says.',
        },
  ];
};

const FOURTEEN_SPLIT: EventDef = {
  id: 'fourteen_split',
  story: true,
  after: ['aske_plate'],
  window: [50, 58],
  // a story beat stays ready after its window closes: the seats must change hands before the Answer is posted (week 67)
  condition: (s) => s.week <= 60 && !!s.flags.met_fourteen && (s.council.seats.ostranders ?? 0) >= 2 && s.npcs[s.flags.aske_betrayed ? 'ferrers' : 'aske']?.status === 'alive',
  title: 'The Fourteen Split',
  text: (s) =>
    s.flags.aske_betrayed
      ? lines(
          'Lord Simon Ferrers comes to the hall. He leads the families of the Fourteen who would rather pay the bank than lose their land.',
          '"Lady Aske won\'t speak to you, so I will," he says. "The bank has offered to sell back the two Council seats it took from an alderman who owed it money. Lady Aske wants the families to buy them. I want the same money paid to the bank so it leaves our land alone. We would pay Ostrander\'s a sum each year."',
          '"My tenants have farmed that land for longer than my family has owned it. I won\'t lose it over a vote. The bank wants a licensed guild to vouch that the families will pay. You told the bank\'s assessors about Lady Aske\'s silver, so the bank will take your word."',
        )
      : lines(
          'Lady Aske comes to the hall.',
          '"Ostrander\'s will sell back the two Council seats it took from an alderman who owed it money," she says. "If the Fourteen hold them, the families get two votes on the Crown\'s Answer this summer. I would vote to stop paying the bank."',
          '"The families meet next week to decide what to do with the last of their money. Lord Simon Ferrers leads the families who would rather pay the bank than lose their land. He wants to pay the bank each year to leave our castles alone. I want the seats. I would like the guild to speak for me at the meeting."',
          s.flags.aske_plate_saved
            ? '"Your people got my family\'s silver out before the assessors came. It is still under straw in a barn on Drover\'s Road, and it will pay for the seats. I need your people to carry it to Ostrander\'s office on Quay Street."'
            : s.flags.aske_plate_lapsed
              ? '"You never sent anyone for my family\'s silver last year, so the bank\'s assessors listed it and I can\'t sell it. The seats cost more than the families can find. I\'m told 300 silver from the guild would make up the difference, if your people also carried the money to Quay Street."'
              : s.flags.aske_plate_lost
              ? '"My family\'s silver has been gone since last year, so the seats cost more than the families can find. I\'m told 300 silver from the guild would make up the difference, if your people also carried the money to Quay Street."'
              : '"The bank\'s assessors listed my family\'s silver last year, so I can\'t sell it. The seats cost more than the families can find. I\'m told 300 silver from the guild would make up the difference, if your people also carried the money to Quay Street."',
        ),
  choices: fourteenChoices,
};

// ---------------------------------------------------------------------------
// 40 Coster Sells the Lender's Votes (Alderman Coster). Coster has promised the lender's two seats
// to the sale, and the bank forgives his own debts in return. Who brings the guild the proof:
// Orme (the wool merchant's start), else Pask (after pask_deal), else a clerk from the lender's
// counting house. Leaving it locks the lender on selling, which closes a household tax unless
// Ostrander's seats stop voting (ARC §7.1, "coster_left"); the braid's Brune can reopen it.
// ---------------------------------------------------------------------------

/**
 * What a choice closes on the Crown's Answer, said plainly (ARC §7.1): the answers the guild could win
 * before and can't after, however it lobbies, and whether a silent lender or bank at the vote reopens them.
 */
function closesText(s: GameState, extra: Partial<GameState['flags']>): string {
  const before = closedAnswers(s, {});
  const now = closedAnswers(s, extra).filter((a) => !before.includes(a) && a !== 'sell');
  if (!now.length) return '';
  const words = now.map((a) => ANSWER_SHORT[a]);
  const names = words.length > 1 ? `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}` : words[0];
  // name only the holders whose silence really reopens every closed answer
  const reopens = (h: 'ostranders' | 'weighhouse') => (s.council.seats[h] ?? 0) > 0 && now.every((a) => !closedAnswers(s, extra, h).includes(a));
  const who = [reopens('ostranders') && "Ostrander's two seats", reopens('weighhouse') && "the lender's two seats"].filter(Boolean).join(' or ');
  return who
    ? ` After this, ${names} can only win if ${who} don't vote on the Crown's Answer.`
    : ` After this, ${names} can't win on the Crown's Answer, however the guild lobbies.`;
}

const costerChoices = (s: GameState): EventChoice[] => {
  const orme = !!s.flags.orme_votes_bought;
  // the guild already holds (or has used) Coster's page from the river strongbox, so he gives way without a fight
  const heat = s.flags.coster_ledger ? 0 : 6;
  return [
    {
      label: "Take it to the lender's board.",
      detail: orme
        ? "Treasury +4, the lender −4. Coster loses his office. Orme's promise still holds: the lender's two seats vote for whatever answer the guild backs, except putting less silver in the penny."
        : "Treasury +4, the lender −4. Coster loses his office. The lender's two seats start undecided on the Crown's Answer instead of voting to sell.",
      effects: { standing: { exchequer: 4, weighhouse: -4 }, flag: 'coster_ruined', npc: { id: 'coster', status: 'gone' } },
      resultText: orme
        ? "The lender's board reads the proof and takes Coster's keys to the city scales. Orme tells the aldermen how to vote on the Crown's Answer."
        : "The lender's board reads the proof and takes Coster's keys to the city scales. The aldermen say they will make up their own minds on the Crown's Answer.",
    },
    orme
      ? undefined
      : {
          label: 'Tell Coster the lender votes our way now.',
          detail: `${heat ? 'Heat +6. ' : 'No Heat: Coster knows the guild has had his page from the river strongbox. '}Coster −30. The lender's two seats vote for whatever answer the guild backs, except putting less silver in the penny. Before they vote to stop paying the bank, the guild still has to lobby them once.`,
          effects: { ...(heat ? { heat } : {}), flag: 'coster_owned', npc: { id: 'coster', attitude: -30 } },
          resultText: '"Very well," Coster says. "I will write to the bank tonight. After the vote, I want back every copy you made."',
        },
    {
      label: 'Leave it.',
      detail: orme
        ? "No silver or standing. Coster keeps working the aldermen for the bank. On the Crown's Answer the lender's two seats vote to sell until the guild lobbies them once (twice to stop paying the bank). Orme's promise still covers everything except putting less silver in the penny."
        : `No cost. The lender's two seats vote to sell what the Crown owns, and lobbying can't move them.${closesText(s, { coster_left: true })}`,
      effects: { flag: 'coster_left' },
      resultText: orme ? '"Then Coster will keep telling the aldermen to sell," Orme says. "I\'ll bring them around, but you will have to argue for it at the Council."' : 'Jory files the proof with the guild\'s papers.',
    },
  ].filter(Boolean) as EventChoice[];
};

const COSTER_VOTES: EventDef = {
  id: 'coster_votes',
  story: true,
  npcs: ['coster'],
  window: [56, 62],
  // a story beat stays ready after its window closes: the lender's place on the Answer is read when it is posted (week 67)
  condition: (s) => s.week <= 64 && !s.flags.coster_exposed,
  title: "Coster Sells the Lender's Votes",
  text: (s) =>
    lines(
      s.start?.backer === 'merchant'
        ? 'Matthias Orme comes to the hall. "Alderman Coster has promised the lender\'s two Council seats to the bank," he says. "When the Council votes on the Crown\'s Answer, they vote to sell what the Crown owns. In return, Ostrander\'s forgives Coster\'s own debts. I sit on the lender\'s board, so I have seen the bank\'s letter. I would rather someone other than me took it to the board."'
        : s.flags.pask_deal
          ? 'Wenna Pask comes up from the river flats with a wet sheet of paper. "Who throws a bank\'s receipt in the river?" she says. "It\'s from Ostrander\'s to Alderman Coster: his debts to the bank, forgiven. And what has Coster been telling the aldermen all month? That the lender\'s two seats will vote to sell what the Crown owns. What do you think the bank paid for?"'
          : 'A clerk from the lender\'s counting house comes to see Jory. She has copied a letter from Alderman Coster to Ostrander\'s. The bank forgives Coster\'s own debts, and Coster brings the lender\'s two Council seats to the sale when the Council votes on the Crown\'s Answer. She won\'t sign her name to it, but the guild can use the copy.',
      s.start?.backer === 'merchant' && s.flags.orme_votes_bought && '"Those are the votes I promised you. Coster sold them twice. My promise holds either way. What the board does about Coster is up to you."',
      s.flags.coster_squeezed && 'Coster has avoided your people since the guild used his page from the river strongbox.',
      !(s.start?.backer === 'merchant' && s.flags.orme_votes_bought) && 'What the guild does with this decides how the lender\'s two seats vote on the Crown\'s Answer.',
    ),
  choices: costerChoices,
};

// ---------------------------------------------------------------------------
// 41 The Porters Stop Work (Dagny Fell). The porters stop work for a week to tell the Council
// there will be no household tax. Dagny wants the guild on the picket; the lender wants the quays
// open and will pay for it. A guild that never met Dagny only reads about it.
// ---------------------------------------------------------------------------

/** The Act Against Strikes is in force this week. */
const strikesUnlawful = (s: GameState) => s.council.active.some((a) => a.id === 'combination_act' && a.untilWeek >= s.week);

/** Whether breaking the strike puts the lender on a household tax: only when no other scene has already set it (answerSetup's order). */
const lenderLeansTax = (s: GameState) => !(s.flags.orme_votes_bought || s.flags.coster_owned || s.flags.coster_ruined || s.flags.coster_left || s.flags.treaty_exposed);

const strikeChoices = (s: GameState): EventChoice[] => {
  if (!s.flags.met_dagny)
    return [{ label: 'Continue', detail: "No change to where the Lower Town's two seats start on the Crown's Answer.", effects: {}, resultText: 'Jory pins the porters\' handbill next to the notice board.' }];
  const heat = strikesUnlawful(s) ? 12 : 4;
  return [
    {
      label: "We'll stand with you.",
      detail: `Lower Town +10, the lender −8, Dagny +10, Heat +${heat}${heat > 4 ? ': the Act Against Strikes makes the picket unlawful' : ''}. For the next two weeks no work in Varrow is posted, because your people are on the picket. On the Crown's Answer, the Lower Town's two seats vote for whatever answer the guild backs, except a household tax.`,
      effects: { standing: { lowertown: 10, weighhouse: -8 }, heat, flag: 'strike_joined', npc: { id: 'dagny', attitude: 10 } },
      resultText: s.flags.dagny_refused ? '"Fine," Dagny says. "Be at the chain stairs at dawn."' : '"Good," Dagny says. "Be at the chain stairs at dawn."',
    },
    {
      label: "We'll open the quays for the lender.",
      detail: `+120 silver. The lender +10, Lower Town −15, Dagny −40, Unrest +6. Dagny won't deal with the guild again. On the Crown's Answer, the Lower Town's two seats vote to stop paying the bank, and lobbying can't move them.${lenderLeansTax(s) ? " The lender's two seats start on a household tax." : ''}${closesText(s, { strike_broken: true })}`,
      effects: { crowns: 120, standing: { weighhouse: 10, lowertown: -15 }, clocks: { unrest: 6 }, flag: 'strike_broken', npc: { id: 'dagny', attitude: -40 } },
      resultText: 'Your people clear the chain stairs for the lender\'s carters. Dagny sees it from the picket line.',
    },
    {
      label: 'The guild stays out.',
      detail: "Lower Town −3. The Lower Town's two seats stay where they were on the Crown's Answer.",
      effects: { standing: { lowertown: -3 }, flag: 'strike_out' },
      resultText: s.flags.dagny_refused ? '"I expected that," Dagny says.' : '"Suit yourselves," Dagny says.',
    },
  ];
};

const DAGNY_STRIKE: EventDef = {
  id: 'dagny_strike',
  story: true,
  npcs: ['dagny'],
  window: [58, 64],
  // a story beat stays ready after its window closes: the Lower Town's place on the Answer is read when it is posted (week 67)
  condition: (s) => s.week <= 66,
  title: 'The Porters Stop Work',
  text: (s) =>
    s.flags.met_dagny
      ? lines(
          'Dagny Fell comes to the hall.',
          '"The porters stop work next week, for one week," she says. "Nothing moves on the quays, so the Council knows the Lower Town won\'t pay a household tax. They vote on the Crown\'s Answer this summer, and a tax on every household is one of the answers."',
          s.flags.dagny_refused
            ? '"You left Ansel to the galleys, so I\'m not asking as a friend. The picket needs numbers. I want your people at the chain stairs, the steps up from the quays by the river chain."'
            : '"I want your people on the picket at the chain stairs, the steps up from the quays by the river chain."',
          '"The lender\'s aldermen want the quays open, and they\'ll pay a guild to open them. I\'d rather that guild wasn\'t yours."',
          s.flags.ansel_freed
            ? '"Ansel will be on the picket. He says he owes you."'
            : s.flags.ansel_lost && !s.flags.dagny_refused && '"Ansel is still on the galleys. You said you would get him out."',
          s.flags.coop_fund_paid && '"The co-op\'s strike fund will feed the strikers. Your sixty silver is in it."',
          s.flags.coop_hall && '"The co-op planned this in your hall, so the watch already thinks you\'re with us."',
          strikesUnlawful(s) && "The Council has passed the Act Against Strikes. While it is in force, the watch can fine or jail anyone on the picket.",
        )
      : lines(
          'The porters of the Lower Town stop work for a week. They want the Council to hear there will be no household tax when it votes on the Crown\'s Answer this summer. Nothing moves on the quays.',
          'The lender\'s aldermen hire men from out of town to unload the barges. The porters go back to work at the end of the week.',
        ),
  choices: strikeChoices,
};

// ---------------------------------------------------------------------------
// 42 Fenn Asks What You Would Do (Fenn). Pays off Fenn's trust (ARC §1.3). With trust 3 or more he
// takes the guild's advice and the Treasury's three seats vote for it. Otherwise he says how the
// Treasury will vote, and for 4 Influence he hears the guild out: one lobby step fewer to move it.
// ---------------------------------------------------------------------------

const ADVICE_LABEL: Record<AnswerId, string> = {
  sell: 'Sell what the Crown still owns.',
  tax: 'Tax every household.',
  debase: 'Put less silver in the penny.',
  default: 'Stop paying the bank.',
};
const ADVICE_FACT = { sell: 'advice_sell', tax: 'advice_tax', debase: 'advice_debase', default: 'advice_default' } as const;

/** Fenn's reason for his own lean, as fennLean reads it (politics/answer.ts). */
function leanReason(s: GameState): string {
  const lean = fennLean(s);
  if (lean === 'sell')
    return s.flags.silver_lost
      ? 'The bank has wanted an answer since we missed the payment. A sale raises silver fastest.'
      : 'The Council has already sold the Crown mills to the bank, so a sale is the way the Council is going.';
  if (lean === 'debase')
    return s.clocks.cointrust >= 45 ? 'People still trust the penny, so it can carry a little less silver.' : s.eventWeeks.dagny_strike !== undefined ? 'The porters have already stopped work once against a household tax.' : 'The porters would strike against a household tax.';
  return 'People already distrust the penny, so the households will have to pay.';
}

/** An advice choice's detail line: the Treasury's vote, the count if the guild backs it too, and a broken promise to Vorn. */
const adviceDetail = (s: GameState, a: AnswerId, breaks: boolean) =>
  `The Treasury's three seats vote to ${ANSWER_WORDS[a]}. ${adviceCount(s, a)}${breaks ? ` This breaks the guild's promise to Vorn to back the sale: Ostrander's −${-VORN_PROMISE_COST}, Vorn −30.` : ''}`;

/** How the advice would stand at the Council if the guild backs the same answer. */
function adviceCount(s: GameState, a: AnswerId): string {
  const t = previewAnswer(s, { [ADVICE_FACT[a]]: true }, a);
  const n = t.counts[a];
  return t.winner === a
    ? `If the guild also backs this at the Council, it has ${n} of 9 seats as things stand, enough to win.`
    : `If the guild also backs this at the Council, it has ${n} of 9 seats as things stand. ${cap(ANSWER_SHORT[t.winner])} would win with ${t.counts[t.winner]}.`;
}

const fennChoiceChoices = (s: GameState): EventChoice[] => {
  const lean = fennLean(s);
  if (fennTrust(s) < FENN_TRUSTS_AT)
    return [
      // with a seat at the Treasury's table, one lobby step already moves the Treasury: hearing the guild out adds nothing
      !s.flags.fenn_ally && {
        label: 'Hear us out first.',
        detail: `−4 Influence. Fenn listens: moving the Treasury's three seats to the guild's answer at the Council takes two lobby steps instead of three. Until then they vote to ${ANSWER_WORDS[lean]}.`,
        requires: { influence: 4 },
        effects: { influence: -4, flag: 'fenn_heard', freezeLean: true },
        resultText: '"I\'ll listen," Fenn says. "I can\'t promise more than that."',
      },
      {
        label: 'Understood.',
        detail: `No cost. Fenn's mind is made up: the Treasury's three seats vote to ${ANSWER_WORDS[lean]} on the Crown's Answer unless the guild lobbies them. Moving them at the Council takes ${s.flags.fenn_ally ? 'one lobby step, because the guild has a seat at the Treasury\'s table' : 'three lobby steps'}.`,
        effects: { flag: 'advice_none', freezeLean: true },
        resultText: '"Thank you for hearing me out," Fenn says.',
      },
    ].filter(Boolean) as EventChoice[];
  // written out per answer so the path tools see every fact each choice sets
  const breaks = !!s.flags.vorn_carry && !s.flags.vorn_promise_broken;
  const advised = '"Then that is how the Treasury will vote," Fenn says. "Thank you."';
  const advisedBroken = breaks ? `${advised} Factor Vorn hears what the guild advised within the week.` : advised;
  return [
    {
      label: ADVICE_LABEL.sell,
      detail: adviceDetail(s, 'sell', false),
      effects: { flag: 'advice_sell' },
      resultText: advised,
    },
    {
      label: ADVICE_LABEL.tax,
      detail: adviceDetail(s, 'tax', breaks),
      effects: breaks ? { flag: 'advice_tax', flags: ['vorn_promise_broken'], standing: { ostranders: VORN_PROMISE_COST }, npc: { id: 'vorn', attitude: -30 } } : { flag: 'advice_tax' },
      resultText: advisedBroken,
    },
    {
      label: ADVICE_LABEL.debase,
      detail: adviceDetail(s, 'debase', breaks),
      effects: breaks ? { flag: 'advice_debase', flags: ['vorn_promise_broken'], standing: { ostranders: VORN_PROMISE_COST }, npc: { id: 'vorn', attitude: -30 } } : { flag: 'advice_debase' },
      resultText: advisedBroken,
    },
    {
      label: ADVICE_LABEL.default,
      detail: adviceDetail(s, 'default', breaks),
      effects: breaks ? { flag: 'advice_default', flags: ['vorn_promise_broken'], standing: { ostranders: VORN_PROMISE_COST }, npc: { id: 'vorn', attitude: -30 } } : { flag: 'advice_default' },
      resultText: advisedBroken,
    },
    {
      label: "That's the Crown's decision.",
      detail: `No cost. Fenn decides now: the Treasury's three seats vote to ${ANSWER_WORDS[lean]} on the Crown's Answer unless the guild lobbies them.`,
      effects: { flag: 'advice_none', freezeLean: true },
      resultText: '"Very well. I\'ll decide it myself," Fenn says.',
    },
  ];
};

const FENN_CHOICE: EventDef = {
  id: 'fenn_choice',
  story: true,
  npcs: ['fenn'],
  after: ['fenn_numbers'],
  window: [62, 66],
  // a story beat stays ready after its window closes: the Treasury's place on the Answer is read when it is posted (week 67)
  condition: (s) => s.week <= 66,
  title: 'Fenn Asks What You Would Do',
  speaker: 'Lord Treasurer Fenn',
  text: (s) => {
    const lean = fennLean(s);
    const trusted = fennTrust(s) >= FENN_TRUSTS_AT;
    return lines(
      'Lord Treasurer Fenn comes to the hall.',
      '"I\'m sorry to take your time," he says. "The Council posts the Crown\'s Answer in week 67 and votes on it at the end of week 72. The Treasury\'s three seats vote the way I decide."',
      s.flags.fenn_q_lean ? '"You asked me last year which answer I leaned toward. I\'ll tell you where I stand now."' : '"I\'ll tell you where I stand."',
      `"As things are, I would ${ANSWER_WORDS[lean]}. ${leanReason(s)}"`,
      trusted
        ? '"The guild has done more for the Crown this year than anyone. If you tell me what the Treasury should vote for, it will vote for it."'
        : '"That is how the Treasury will vote. If the guild wants it to vote another way, the Council is the place to argue."',
    );
  },
  choices: fennChoiceChoices,
};

// ---------------------------------------------------------------------------
// 44 The Crown's Answer (the braid). Queued in the week of the vote, outside the one-beat-a-week rule
// (story/scenes.ts, triggerEvents). It reads every lever the guild built and offers one last move;
// only moves that would change a seat's vote are offered. The vote itself resolves at End Week
// (politics/answer.ts, resolveAnswer) whether or not the scene is answered.
// ---------------------------------------------------------------------------

const holderLabel = (h: ReturnType<typeof seatHolders>[number]) => (h === 'guild' || h === 'vacant' ? holderName(h) : FACTIONS[h].name);
const lowerThe = (x: string) => x.replace(/^The /, 'the ');
const seatWord = (n: number) => `${n} ${n === 1 ? 'seat' : 'seats'}`;

/** How a seat-holder votes, in words. */
function voteWords(s: GameState, h: ReturnType<typeof seatHolders>[number]): string {
  const v = answerVote(s, h);
  return v === 'abstain' ? "won't vote" : v === 'none' ? 'undecided' : `for ${ANSWER_SHORT[v]}`;
}

/** The count if a holder makes the braid's move, as a detail line's last sentence. */
function afterMove(s: GameState, h: FactionId, to: 'guild' | 'abstain'): string {
  const t = previewMove(s, h, to);
  return t ? `Then the count is ${countWords(t.counts) || 'no seats on any answer'}. ${cap(ANSWER_SHORT[t.winner])} would win.` : '';
}

/** Vorn's words can still be read into the record: the guild kept them, and Ostrander's seats would vote against its answer. */
const vornWordsUsable = (s: GameState) =>
  !!s.flags.vorn_slip && !s.flags.vorn_silence && !s.flags.treaty_exposed && seatsOf(s, 'ostranders') > 0 && answerVote(s, 'ostranders') !== 'abstain' && s.council.question?.player !== 'sell';

const playerWords = (s: GameState) => {
  const a = s.council.question?.player;
  return a ? ANSWER_SHORT[a] : '';
};

const answerVoteChoices = (s: GameState): EventChoice[] => {
  const q = s.council.question;
  const player = q?.player;
  const seated = (h: FactionId) => seatsOf(s, h) > 0;
  const moves = (h: FactionId) => !!player && seated(h) && !q?.locks[h]?.includes(player) && answerVote(s, h) !== player;
  const alive = (id: 'dagny' | 'brune' | 'aske' | 'vorn') => s.npcs[id]?.status === 'alive';
  const choices: (EventChoice | false)[] = [
    !!s.flags.dagny_friend && !s.flags.dagny_refused && !s.flags.strike_broken && alive('dagny') && player !== 'sell' && moves('lowertown') && {
      label: 'Ask Dagny to fill the gallery with porters.',
      detail: `Unrest +3. The Lower Town's two seats vote for ${playerWords(s)}. ${afterMove(s, 'lowertown', 'guild')}`,
      effects: { clocks: { unrest: 3 }, answerMove: { holder: 'lowertown', to: 'guild' }, flag: 'gallery_porters' },
      resultText: 'Two hundred porters fill the gallery. The Lower Town\'s members vote the way the gallery wants.',
    },
    !!s.flags.salts_delivered && alive('brune') && seated('weighhouse') && answerVote(s, 'weighhouse') === 'sell' && player !== 'sell' && {
      label: 'Ask Sister Brune to speak.',
      detail: `She speaks against selling the Crown's property to the bank. The lender's two seats don't vote. ${afterMove(s, 'weighhouse', 'abstain')}`,
      effects: { answerMove: { holder: 'weighhouse', to: 'abstain' }, flag: 'brune_spoke' },
      resultText: 'Sister Brune tells the chamber that the lender charged the almshouse interest on last winter\'s firewood. The lender\'s aldermen leave before the vote.',
    },
    // a guild that stayed out of the seat money can't ask Aske to speak for it (Lady Aske owes the guild nothing)
    !!s.flags.seats_bought && !s.flags.fourteen_out && alive('aske') && player !== 'sell' && moves('fourteen') && {
      label: 'Ask Lady Aske to speak for the families.',
      detail: `The Fourteen's two seats vote for ${playerWords(s)}. ${afterMove(s, 'fourteen', 'guild')}`,
      effects: { answerMove: { holder: 'fourteen', to: 'guild' }, flag: 'aske_spoke' },
      resultText: 'Lady Aske speaks for the families. The Fourteen vote the way the guild asked.',
    },
    vornWordsUsable(s) && {
      label: "Read the bank's plan for the next treaty into the record.",
      detail: `Ostrander's −10, Vorn −30. The Council hears that the bank wants to write the next treaty. Ostrander's two seats don't vote. ${afterMove(s, 'ostranders', 'abstain')}`,
      effects: { standing: { ostranders: -10 }, answerMove: { holder: 'ostranders', to: 'abstain' }, flag: 'vorn_words_read', npc: { id: 'vorn', attitude: -30 } },
      resultText: 'Jory reads the bank\'s plan for the next treaty from the guild\'s papers. The Council votes to keep Ostrander\'s members out of the vote on the Crown\'s debt. Vorn leaves the chamber.',
    },
    moves('weighhouse') && {
      label: "Pay the lender's aldermen.",
      detail: `−300 silver, Heat +8. The lender's two seats vote for ${playerWords(s)}. ${afterMove(s, 'weighhouse', 'guild')}`,
      requires: { crowns: 300 },
      effects: { crowns: -300, heat: 8, answerMove: { holder: 'weighhouse', to: 'guild' }, flag: 'aldermen_paid' },
      resultText: "The lender's aldermen take the silver and vote the guild's way.",
    },
    {
      label: 'Let the vote stand.',
      detail: `No cost. As the seats stand, ${ANSWER_SHORT[answerTally(s).winner]} wins.`,
      effects: {},
      resultText: 'The guild watches the vote from the gallery.',
    },
  ];
  return choices.filter(Boolean) as EventChoice[];
};

export const ANSWER_VOTE: EventDef = {
  id: 'answer_vote',
  title: "The Crown's Answer",
  text: (s) => {
    const q = s.council.question;
    if (!q) return 'The Council meets to vote on the Crown\'s Answer.';
    const t = answerTally(s);
    const gallery = [
      s.flags.strike_joined && !s.flags.strike_broken
        ? 'The porters who stood on the picket with your people are outside the chamber.'
        : s.flags.dagny_friend && !s.flags.dagny_refused && !s.flags.strike_broken && s.npcs.dagny?.status === 'alive' && 'Dagny Fell is in the gallery with a few porters.',
      s.flags.salts_delivered && s.npcs.brune?.status === 'alive' && "Sister Brune of Saint Oda's is in the gallery.",
      s.flags.seats_bought && s.npcs.aske?.status === 'alive' && "Lady Aske sits in one of the Fourteen's new seats.",
      seatsOf(s, 'ostranders') > 0 && "Factor Vorn sits behind Ostrander's two members.",
      vornWordsUsable(s) && "Jory has brought the guild's papers on the bank's plan for the next treaty.",
    ].filter(Boolean) as string[];
    return lines(
      `The Council meets at the end of the week to vote on the Crown's Answer. Lobbying has closed.`,
      `How the seats stand: ${seatHolders(s).map((h) => `${lowerThe(holderLabel(h))}, ${seatWord(seatsOf(s, h))}, ${voteWords(s, h)}`).join('; ')}.`,
      `The count: ${countWords(t.counts) || 'no seats on any answer'}. As things stand, ${ANSWER_SHORT[t.winner]} wins${t.tied ? " because the Treasury breaks ties" : ''}.`,
      q.player ? `The guild backs ${ANSWER_SHORT[q.player]}, the answer to ${ANSWER_WORDS[q.player]}.` : 'The guild has backed no answer, so it can only stop seats from voting.',
      gallery.join(' '),
      s.flags.vorn_carry && !s.flags.vorn_promise_broken && !q.player && `The guild promised Vorn it would argue for the sale. Having backed no answer, it breaks that promise at the vote: Ostrander's −${-VORN_PROMISE_COST}, Vorn −30.`,
      'The guild can make one last move before the vote.',
    );
  },
  choices: answerVoteChoices,
};

export const ACT2_COUNCIL_STORY: EventDef[] = [FOURTEEN_SPLIT, COSTER_VOTES, DAGNY_STRIKE, FENN_CHOICE];

// ---------------------------------------------------------------------------
// Act II part B story contracts
// ---------------------------------------------------------------------------

const P = (name: string, approaches: PhaseDef['approaches'], weight: number, danger: number, text: string): PhaseDef => ({ name, approaches, weight, danger, text });

export const ACT2_COUNCIL_CONTRACTS: ContractTemplate[] = [
  {
    id: 'seat_silver',
    type: 'Story',
    titles: ["The Fourteen's Seat Money"],
    patrons: ['fourteen'],
    description:
      "Lady Aske is buying Ostrander's two Council seats for the Fourteen. Carry the families' silver from Drover's Road to Ostrander's office on Quay Street. The families who back Lord Ferrers want that money paid to the bank to keep their castles instead.",
    regions: ['drovers'],
    threat: [4, 4],
    tags: ['open_road'],
    hidden: [['thugs', 'soldiers']],
    phases: [
      P('Loading the Silver', ['stealth', 'endurance'], 0.9, 0.3, 'Load the silver without anyone on Drover\'s Road talking about it.'),
      P('The Road to Varrow', ['assault', 'endurance'], 1.1, 0.8, "Bring the carts down Drover's Road. Road agents have heard the silver is moving."),
      P('Quay Street', ['guile', 'stealth'], 0.9, 0.4, "Hand the silver over at Ostrander's office and get the seats written in the Council's book."),
    ],
    expedition: { length: 'medium' },
    baseReward: 80,
    perThreat: 0,
    onSuccess: { standing: { fourteen: 12, ostranders: -10 } },
    onFailure: { standing: { fourteen: -6 } },
    successStory: { seat: { from: 'ostranders', to: 'fourteen', n: 2 }, npcs: [{ id: 'aske', attitude: 15 }] },
    failStory: { npcs: [{ id: 'aske', attitude: -10 }] },
    contestChance: 0,
    minSquad: 2,
    maxSquad: 5,
    weight: 0,
    story: true,
    successFlag: 'seats_bought',
    failFlag: 'seat_silver_lost',
    expireFlags: ['seat_silver_lost'],
    expire: { title: 'The seat money stayed on Drover\'s Road', text: "No squad carried the families' money to Quay Street. Ostrander's keeps its two Council seats." },
    // a lapse sent nobody, so the guild's 300 comes back (act2-4); a failed trip loses it on the road
    expireRefund: { crowns: 300, unlessFlag: 'aske_plate_saved' },
  },
];
