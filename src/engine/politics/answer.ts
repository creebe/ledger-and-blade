// The Crown's Answer (docs/design/ARC.md §1.2, M2): the summer vote of year two is one
// item with four options. Seat-holders start where Act I and Act II's scenes left them;
// the guild declares an option and lobbies with Influence only, one holder a week, at a
// rising cost per step. The Hobbs lobby for selling. The vote resolves at the end of week 72.
// Also the act-aware helpers of M4 that the Council reads: fennTrust and fennLean.
import { ANSWER_FACT, ANSWER_IDS, ANSWERS, passedAnswer } from '../data/decrees';
import { chance, pick } from '../core/rng';
import type { AnswerId, AnswerPos, AnswerQuestion, FactionId, GameState, SeatHolder } from '../core/types';
import { addDispatch } from '../core/util';
import { applyClock, applyStanding, factionName, track } from '../core/effects';
import { endReplacedDecrees, moveSeats, seatedFactions, seatHolders, seatsOf } from './council';
import { FACTIONS } from '../data/factions';

/** Year two's summer agenda: posted in week 67, voted at the end of week 72; lobbying closes at the end of week 71. */
export const ANSWER_POST_WEEK = 67;
export const ANSWER_VOTE_WEEK = 72;
export const ANSWER_LOBBY_CLOSES = ANSWER_VOTE_WEEK - 1;
/** Influence for the first, second and third lobby step on the same holder (1 less at standing 30 or more). */
export const ANSWER_STEP_COST = [3, 5, 7];

/** Fenn takes the guild's advice at this trust or more (scene 42). */
export const FENN_TRUSTS_AT = 3;

/** How far Fenn trusts the guild, from what it did for the Crown (ARC §1.3). Never stored. */
export function fennTrust(s: GameState): number {
  const f = s.flags;
  let t = 0;
  if (f.fenn_stakes) t += 2;
  if (f.fenn_ally) t += 2;
  if (f.silver_delivered) t += 1;
  if (f.count_done) t += 1;
  if (f.tapestry_sold || f.tapestry_bought) t += 1;
  if (f.vets_pensions_paid) t += 1;
  if (f.penny_sold_fenn) t += 1;
  if (f.silver_declined) t -= 1;
  if (f.silver_lost && !f.silver_abandoned) t -= 1;
  if (f.silver_abandoned) t -= 2;
  if (f.tapestry_lost) t -= 1;
  return t;
}

/**
 * The answer the Treasury votes for when Fenn doesn't take the guild's advice (ARC §1.3). Settled in
 * Fenn Asks What You Would Do (act2-4): from then on it is the lean he stated there.
 */
export function fennLean(s: GameState): AnswerId {
  if (s.council.fennLean) return s.council.fennLean;
  return fennLeanNow(s);
}

/** Fenn's lean as the facts and clocks read this week, before he has settled it. */
export function fennLeanNow(s: GameState): AnswerId {
  if (s.flags.silver_lost) return 'sell'; // "we have no time"
  if (s.council.history.some((h) => h.id === 'crown_mills' && h.passed)) return 'sell'; // the mills are already sold
  const lean: AnswerId = s.clocks.cointrust >= 45 ? 'debase' : 'tax'; // "the coin can stand it"
  return lean === 'tax' && s.flags.coop_fund_paid && !s.flags.strike_broken ? 'debase' : lean;
}

/** The answer Fenn was advised, if the guild advised one. */
function advised(s: GameState): AnswerId | undefined {
  if (s.flags.advice_sell) return 'sell';
  if (s.flags.advice_tax) return 'tax';
  if (s.flags.advice_debase) return 'debase';
  if (s.flags.advice_default) return 'default';
  return undefined;
}

const ALL_BUT = (a: AnswerId) => ANSWER_IDS.filter((x) => x !== a);

/** Where every seat-holder starts on the Answer, from the facts (ARC §1.2's table). Pure. */
export function answerSetup(s: GameState): Pick<AnswerQuestion, 'positions' | 'locks' | 'follows' | 'fixed'> {
  const f = s.flags;
  const positions: AnswerQuestion['positions'] = {};
  const locks: AnswerQuestion['locks'] = {};
  const follows: FactionId[] = [];
  const fixed: FactionId[] = [];
  for (const h of seatedFactions(s)) positions[h] = 'none';

  // the Treasury: the guild's advice if Fenn took it, else his own lean
  const advice = advised(s);
  positions.exchequer = advice ?? fennLean(s);
  if (advice) fixed.push('exchequer');

  // the lender: never votes to thin its own coin
  locks.weighhouse = ['debase'];
  if (f.orme_votes_bought && f.coster_left) {
    // Orme's promise holds, but the guild left Coster working the aldermen for the bank (act2-4): the lender
    // stays on selling until the guild lobbies it once (twice to stop paying), like any undecided holder
    positions.weighhouse = 'sell';
  } else if (f.coster_owned || f.orme_votes_bought) {
    positions.weighhouse = 'sell';
    follows.push('weighhouse');
    fixed.push('weighhouse');
  } else if (f.coster_ruined) positions.weighhouse = 'none';
  else if (f.coster_left) {
    // Coster sold the votes to the bank and nobody stopped him
    positions.weighhouse = 'sell';
    locks.weighhouse = ALL_BUT('sell');
  } else if (f.treaty_exposed) positions.weighhouse = 'none';
  else if (f.strike_broken) positions.weighhouse = 'tax';
  else positions.weighhouse = 'sell';

  // Ostrander's: sells, can't be lobbied, abstains after the audit
  positions.ostranders = f.seat_audit_passed ? 'abstain' : 'sell';
  locks.ostranders = ALL_BUT('sell');
  fixed.push('ostranders');

  // the Lower Town: won't tax itself
  positions.lowertown = 'default';
  locks.lowertown = ['tax'];
  if (f.strike_broken) {
    locks.lowertown = ALL_BUT('default');
    fixed.push('lowertown');
  } else if (f.strike_joined) {
    follows.push('lowertown');
    fixed.push('lowertown');
  }

  // the Fourteen, once seated: Aske's side wants the treaty torn up
  positions.fourteen = 'default';
  // they bought the bank's seats to vote against it: nobody moves them to sell (not the Hobbs, the guild or the braid)
  locks.fourteen = ['sell'];

  // keep only holders with seats
  for (const k of Object.keys(positions) as FactionId[]) if (!seatsOf(s, k)) delete positions[k];
  for (const k of Object.keys(locks) as FactionId[]) if (!seatsOf(s, k)) delete locks[k];
  return { positions, locks, follows: follows.filter((h) => seatsOf(s, h)), fixed: fixed.filter((h) => seatsOf(s, h)) };
}

/**
 * Seats changed hands while the Answer is posted (the Fourteen's seat money can come home after
 * week 67). A holder that lost its seats leaves the count; one that gained them takes its starting place.
 */
export function syncAnswerSeats(s: GameState, lines: string[] = []) {
  const q = s.council.question;
  if (!q) return;
  const setup = answerSetup(s);
  for (const h of Object.keys(q.positions) as FactionId[]) {
    if (seatsOf(s, h)) continue;
    delete q.positions[h];
    delete q.base[h];
    delete q.locks[h];
    delete q.steps[h];
  }
  for (const h of seatedFactions(s)) {
    if (h in q.positions) continue;
    q.positions[h] = setup.positions[h] ?? 'none';
    q.base[h] = q.positions[h];
    if (setup.locks[h]) q.locks[h] = setup.locks[h];
    if (setup.follows.includes(h)) q.follows.push(h);
    if (setup.fixed.includes(h)) q.fixed.push(h);
    lines.push(`On the Crown's Answer, ${FACTIONS[h].name.replace(/^The /, 'the ')} start ${POS_WORDS(q.positions[h])}. Why: ${startReason(s, h)}.`);
  }
  q.follows = q.follows.filter((h) => seatsOf(s, h));
  q.fixed = q.fixed.filter((h) => seatsOf(s, h));
}

/**
 * Whether the Answer is posted when an agenda is due. Normally week 67; a save that was
 * already past week 67 when the Answer came into the game gets it at its next agenda.
 */
export const isAnswerSeason = (s: GameState) => s.week >= ANSWER_POST_WEEK && !passedAnswer(s);

/** The last week the guild can lobby on the Answer: the week before the vote. The Hobbs' last move comes a week earlier, so the guild has the last word. */
export const answerLobbyCloses = (q: AnswerQuestion) => q.voteWeek - 1;

const POS_WORDS = (p: AnswerPos | undefined) => (p === 'abstain' ? "won't vote" : !p || p === 'none' ? 'undecided' : `for ${ANSWER_SHORT[p]}`);

/** Why a seat-holder starts where it does on the Answer, in a few words (the posting dispatch). */
export function startReason(s: GameState, h: FactionId): string {
  const f = s.flags;
  switch (h) {
    case 'exchequer':
      return advised(s) ? 'the guild advised Fenn, and he took the advice' : "Fenn's own choice";
    case 'weighhouse':
      if (f.orme_votes_bought && f.coster_left) return "Orme's promise holds, but Coster is working the aldermen for the bank: they vote to sell until the guild lobbies them once (twice to stop paying the bank)";
      if (f.orme_votes_bought) return "Orme brings the lender's seats to whatever answer the guild backs, except thinner pennies; to stop paying the bank, the guild still has to lobby them once";
      if (f.coster_owned) return 'Coster gives the guild these votes, except for thinner pennies; to stop paying the bank, the guild still has to lobby them once';
      if (f.coster_ruined) return 'the aldermen are making up their own minds since Coster lost his office';
      if (f.coster_left) return "Coster promised these votes to the bank, so lobbying can't move them";
      if (f.treaty_exposed) return "the aldermen want to see the bank's terms for the next treaty first";
      if (f.strike_broken) return 'the lender wants the households to pay, since the strike was broken';
      return 'the aldermen are owed part of the Crown\'s debt and want the sale';
    case 'ostranders':
      return f.seat_audit_passed ? "the audit keeps the bank's seats out of votes on the Crown's debt" : 'the bank votes only to sell';
    case 'lowertown':
      if (f.strike_broken) return "the guild broke the porters' strike, so lobbying can't move them";
      if (f.strike_joined) return 'they follow the guild, which stood on the picket, except for a household tax';
      return "the porters won't vote to tax themselves and want to stop paying the bank";
    case 'fourteen':
      return "Lady Aske's families want to stop paying the bank";
    default:
      return '';
  }
}

/** Post the Crown's Answer as the summer agenda of year two (votes at the end of the season). */
export function postAnswer(s: GameState) {
  const setup = answerSetup(s);
  const voteWeek = s.week === ANSWER_POST_WEEK ? ANSWER_VOTE_WEEK : Math.ceil(s.week / 12) * 12;
  s.council.question = { id: 'answer', options: [...ANSWER_IDS], ...setup, base: { ...setup.positions }, steps: {}, voteWeek };
  addDispatch(s, 'politics', "The Council will vote on the Crown's Answer", [
    `The Crown can't make next year's payments to the bank. At the end of week ${voteWeek} the Council votes on how it answers. There are four choices:`,
    ...ANSWER_IDS.map((a) => `${ANSWERS[a].label}. Who pays: ${ANSWERS[a].who}`),
    'Where the seat-holders start:',
    ...seatedFactions(s).map((h) => `${FACTIONS[h].name}, ${seatsOf(s, h)} ${seatsOf(s, h) === 1 ? 'seat' : 'seats'}: ${setup.follows.includes(h) ? "with the guild's answer" : POS_WORDS(setup.positions[h])}. Why: ${startReason(s, h)}.`),
    `Declare which answer the guild backs on the Realm screen, then lobby the seat-holders with Influence. Lobbying closes at the end of week ${voteWeek - 1}.`,
    ...(s.rivals.hobbs.active && !s.flags.hobbs_wren ? ['Hobb & Daughters will lobby for selling what the Crown owns until the end of week ' + (voteWeek - 2) + '.'] : []),
    ...(s.flags.vorn_carry && !s.flags.vorn_promise_broken ? [vornPromiseWarning(voteWeek)] : []),
  ]);
}

/**
 * Whether a holder that follows the guild votes for its declared answer without lobbying. The lender
 * holds Crown paper too: even when Orme or Coster bring its seats to the guild's side, it needs one
 * lobby step before it votes to stop paying the bank (act2-3; DECISIONS.md).
 */
function followsGuild(q: AnswerQuestion, h: FactionId) {
  if (!q.player || !q.follows.includes(h) || q.locks[h]?.includes(q.player)) return false;
  return !(h === 'weighhouse' && q.player === 'default');
}

/** How a holder votes on the Answer right now. */
export function answerVote(s: GameState, h: SeatHolder, q: AnswerQuestion | undefined = s.council.question): AnswerPos {
  if (!q || h === 'vacant') return 'abstain';
  if (h === 'guild') return q.player ?? 'none';
  if (q.player && followsGuild(q, h)) return q.player;
  return q.positions[h] ?? 'none';
}

/** Seats for each answer, and the answer that wins as things stand. */
export function answerTally(s: GameState, q: AnswerQuestion | undefined = s.council.question) {
  const counts: Record<AnswerId, number> = { sell: 0, tax: 0, debase: 0, default: 0 };
  let undecided = 0;
  let abstaining = 0;
  for (const h of seatHolders(s)) {
    const v = answerVote(s, h, q);
    const n = seatsOf(s, h);
    if (v === 'abstain') abstaining += n;
    else if (v === 'none') undecided += n;
    else counts[v] += n;
  }
  const top = Math.max(...ANSWER_IDS.map((a) => counts[a]));
  const tied = ANSWER_IDS.filter((a) => counts[a] === top);
  // a tie goes to the Treasury's answer: the Crown has the casting vote. Failing that, the first in the list (selling).
  const treasury = answerVote(s, 'exchequer', q);
  const winner: AnswerId = tied.length === 1 ? tied[0] : tied.find((a) => a === treasury) ?? tied[0];
  return { counts, undecided, abstaining, winner, tied: tied.length > 1 };
}

/**
 * The count as it would stand if the Answer were posted now, with some facts added and the guild
 * backing `player` (scene 42's advice). Pure: the state is not changed.
 */
export function previewAnswer(s: GameState, extra: Partial<GameState['flags']>, player?: AnswerId) {
  const t: GameState = { ...s, flags: { ...s.flags, ...extra } };
  const setup = answerSetup(t);
  const q: AnswerQuestion = { id: 'answer', options: [...ANSWER_IDS], ...setup, base: { ...setup.positions }, steps: {}, voteWeek: ANSWER_VOTE_WEEK, player };
  return answerTally(t, q);
}

/**
 * Answers the guild can no longer win as things stand, however it lobbies or advises Fenn: every
 * holder that can be moved to the answer is put on it, every holder that can't keeps its place. Used
 * by scenes 40 and 41 to say what leaving Coster or breaking the strike closes (ARC §7.1). With
 * `silence`, the same check with that holder not voting (what the braid's Brune or Vorn's words do).
 */
export function closedAnswers(s: GameState, extra: Partial<GameState['flags']>, silence?: FactionId): AnswerId[] {
  const t: GameState = { ...s, flags: { ...s.flags, ...extra } };
  const setup = answerSetup(t);
  return ANSWER_IDS.filter((a) => {
    const positions: AnswerQuestion['positions'] = {};
    for (const h of Object.keys(setup.positions) as FactionId[]) {
      const locked = setup.locks[h]?.includes(a) || (setup.fixed.includes(h) && !setup.follows.includes(h));
      positions[h] = h === silence ? 'abstain' : setup.positions[h] === 'abstain' ? 'abstain' : locked ? setup.positions[h] : a;
    }
    const q: AnswerQuestion = { id: 'answer', options: [...ANSWER_IDS], ...setup, positions, base: { ...positions }, steps: {}, voteWeek: ANSWER_VOTE_WEEK, player: a };
    return answerTally(t, q).winner !== a;
  });
}

/** The seats for each answer, in words: "selling 4, stopping payment 2". */
export function countWords(counts: Record<AnswerId, number>) {
  return ANSWER_IDS.filter((a) => counts[a] > 0).map((a) => `${ANSWER_SHORT[a]} ${counts[a]}`).join(', ');
}
/** Short names for the four answers, for counts and detail lines. */
export const ANSWER_SHORT: Record<AnswerId, string> = { sell: 'selling', tax: 'the household tax', debase: 'thinner pennies', default: 'stopping payment' };
/** Each answer as a verb phrase: "the lender will vote to …". */
export const ANSWER_WORDS: Record<AnswerId, string> = {
  sell: 'sell what the Crown still owns',
  tax: 'tax every household in Varrow',
  debase: 'put less silver in the penny',
  default: 'stop paying the bank',
};

/** Lobby steps a holder needs to move to the guild's answer. */
export function stepsNeeded(s: GameState, h: FactionId) {
  // the lender holds Crown paper too: it takes two steps to vote to stop paying the bank
  if (h === 'weighhouse') return s.council.question?.player !== 'default' ? 1 : s.council.question.follows.includes('weighhouse') ? 1 : 2;
  if (h !== 'exchequer') return 1;
  return s.flags.fenn_ally ? 1 : s.flags.fenn_heard ? 2 : 3;
}

/** Influence for the guild's next step on a holder. */
export function answerLobbyCost(s: GameState, h: FactionId) {
  const q = s.council.question;
  const step = Math.min(ANSWER_STEP_COST.length - 1, q?.steps[h] ?? 0);
  return Math.max(1, ANSWER_STEP_COST[step] - (s.factions[h].standing >= 30 ? 1 : 0));
}

const LOCK_REASON: Partial<Record<FactionId, (s: GameState, a: AnswerId) => string>> = {
  weighhouse: (s, a) => (s.flags.coster_left && a !== 'debase' ? "Coster has promised the lender's votes to the bank" : "The lender won't vote to put less silver in its own coin"),
  ostranders: () => "Ostrander's votes only to sell",
  fourteen: () => "The Fourteen bought the bank's seats to vote against it, so they won't vote to sell",
  lowertown: (s, a) => (s.flags.strike_broken && a !== 'tax' ? "The Lower Town won't vote with the guild since the guild broke the strike" : "The Lower Town won't vote to tax itself"),
};

/** Why the guild can't lobby this holder on the Answer, or nothing if it can. */
export function canLobbyAnswer(s: GameState, h: FactionId): string | undefined {
  const q = s.council.question;
  if (!q) return 'The Answer is not on the agenda';
  if (s.week > answerLobbyCloses(q)) return `Lobbying closed at the end of week ${answerLobbyCloses(q)}`;
  if (!q.player) return 'Declare which answer the guild backs first';
  if (!seatsOf(s, h)) return `${FACTIONS[h].short} holds no Council seats`;
  const v = answerVote(s, h, q);
  if (v === 'abstain') return `${FACTIONS[h].short} doesn't vote on the Crown's debt since the audit`;
  if (v === q.player) return 'Already on your side';
  if (q.locks[h]?.includes(q.player)) return LOCK_REASON[h]?.(s, q.player) ?? `${FACTIONS[h].short} won't vote for that`;
  if (h === 'exchequer' && q.fixed.includes(h)) return 'Fenn is voting the way the guild advised him';
  if (s.council.lobbied[h] === s.week) return `${FACTIONS[h].short} has already been lobbied this week`;
  return undefined;
}

/** The warning while the promise to Vorn stands and the guild hasn't backed the sale: the Answer card and the posting say it. */
export const vornPromiseWarning = (voteWeek: number) =>
  `The guild promised Vorn it would argue for the sale. Backing another answer breaks the promise, and so does backing none by the end of week ${voteWeek - 1}: Ostrander's −${-VORN_PROMISE_COST}, Vorn −30. Keeping it earns Ostrander's +${VORN_KEPT_STANDING} at the vote.`;

/** What keeping the promise to Vorn earns with Ostrander's at the vote (act2-4). */
export const VORN_KEPT_STANDING = 5;

/** What breaking the promise to Vorn (scene 32) costs with Ostrander's: −25 (act2-3; it was −20, which +100 silver more than paid for). */
export const VORN_PROMISE_COST = -25;

/** The guild promised Vorn the sale and then backed another answer, or none at all. */
export function breakVornPromise(s: GameState) {
  s.flags.vorn_promise_broken = true;
  applyStanding(s, 'ostranders', VORN_PROMISE_COST);
  s.npcs.vorn.attitude = Math.max(-100, s.npcs.vorn.attitude - 30);
}

/** Declare (or change) the answer the guild backs. Changing it starts every holder's steps from zero. */
export function declareAnswer(s: GameState, a: AnswerId): string | undefined {
  const q = s.council.question;
  if (!q) return 'The Answer is not on the agenda';
  if (s.week >= q.voteWeek && a !== q.player) return 'The guild’s answer is locked in the week of the vote.';
  if (q.player === a) return undefined;
  q.player = a;
  q.steps = {};
  track(s, 'stance');
  // a promise to Vorn (scene 32) to argue for the sale
  if (s.flags.vorn_carry && a !== 'sell' && !s.flags.vorn_promise_broken) {
    breakVornPromise(s);
    addDispatch(s, 'politics', 'Vorn hears what the guild backs', [`The guild promised Vorn it would argue for the sale and has backed another answer. Ostrander's −${-VORN_PROMISE_COST}, Vorn −30.`]);
  }
  return undefined;
}

/** Lobby a holder one step toward the guild's answer (Influence only). */
export function lobbyAnswer(s: GameState, h: FactionId): string | undefined {
  const q = s.council.question;
  const err = canLobbyAnswer(s, h);
  if (err || !q || !q.player) return err;
  const cost = answerLobbyCost(s, h);
  if (s.influence < cost) return `Need ${cost} Influence`;
  s.influence -= cost;
  s.council.lobbied[h] = s.week;
  const steps = (q.steps[h] ?? 0) + 1;
  if (steps >= stepsNeeded(s, h)) {
    q.positions[h] = q.player;
    delete q.steps[h];
  } else q.steps[h] = steps;
  track(s, 'lobby');
  return undefined;
}

/**
 * Hobb & Daughters lobby for selling, at most one step a week, while the firm is active (ARC §1.2).
 * Their last move is at the end of week 70, so the guild can answer it in week 71.
 */
export function answerRivalLobbying(s: GameState) {
  const q = s.council.question;
  const r = s.rivals.hobbs;
  if (!q || !r.active || s.flags.hobbs_wren || s.week >= answerLobbyCloses(q)) return;
  if (!chance(s, 0.25 + r.aggression * 0.35)) return;
  // they can undo the guild's steps on the Treasury, but the Crown's officers don't move on the bank's collectors' word alone
  const targets = seatedFactions(s).filter(
    (h) =>
      h !== 'ostranders' &&
      !q.fixed.includes(h) &&
      !q.locks[h]?.includes('sell') &&
      s.council.lobbied[h] !== s.week &&
      ((q.steps[h] ?? 0) > 0 || (h !== 'exchequer' && answerVote(s, h, q) !== 'sell')),
  );
  if (!targets.length) return;
  const h = pick(s, targets);
  if ((q.steps[h] ?? 0) > 0) {
    q.steps[h]! -= 1;
    if (!q.steps[h]) delete q.steps[h];
    addDispatch(s, 'rival', 'Hobb & Daughters work the Council', [`Hobb & Daughters have been lobbying ${factionName(h)} for selling what the Crown owns. They undid one step of the guild's work there.`]);
  } else {
    q.positions[h] = 'sell';
    addDispatch(s, 'rival', 'Hobb & Daughters work the Council', [`Hobb & Daughters have been lobbying ${factionName(h)}. ${FACTIONS[h].name} will now vote to sell what the Crown still owns.`]);
  }
}

/**
 * The braid's last move on the day of the vote (scene 44, The Crown's Answer): a seat-holder votes for
 * the guild's declared answer, or doesn't vote at all. Lobbying has closed, so nothing moves it after.
 */
export function braidMove(s: GameState, h: FactionId, to: 'guild' | 'abstain', lines: string[]) {
  const q = s.council.question;
  if (!q || !seatsOf(s, h)) return;
  if (to === 'guild') {
    if (!q.player || q.locks[h]?.includes(q.player)) return;
    q.positions[h] = q.player;
  } else q.positions[h] = 'abstain';
  q.follows = q.follows.filter((x) => x !== h);
  if (!q.fixed.includes(h)) q.fixed.push(h);
  lines.push(to === 'abstain' ? `${FACTIONS[h].name} won't vote on the Crown's Answer.` : `${FACTIONS[h].name} will vote to ${ANSWER_WORDS[q.player!]}.`);
}

/** The count if one holder made the braid's move: for the scene's detail lines. Pure. */
export function previewMove(s: GameState, h: FactionId, to: 'guild' | 'abstain') {
  const q = s.council.question;
  if (!q) return undefined;
  const c: AnswerQuestion = { ...q, positions: { ...q.positions }, follows: q.follows.filter((x) => x !== h) };
  c.positions[h] = to === 'abstain' ? 'abstain' : q.player;
  return answerTally(s, c);
}

/** The vote at the end of week 72. Sets the answer's fact, applies its effects and clears the question. */
export function resolveAnswer(s: GameState) {
  const q = s.council.question;
  if (!q) return;
  const t = answerTally(s, q);
  const a = t.winner;
  const def = ANSWERS[a];
  s.flags[ANSWER_FACT[a]] = true;
  s.council.answerResult = { week: s.week, answer: a, counts: t.counts, player: q.player };
  const lines = [
    `The Council chose: ${def.label}. Seats for each answer: ${ANSWER_IDS.map((x) => `${ANSWERS[x].label}, ${t.counts[x]}`).join('; ')}.`,
  ];
  if (t.tied) lines.push("The vote was tied. The Treasury's choice decided it.");
  for (const [c, v] of Object.entries(def.once)) applyClock(s, c as never, v!);
  if (a === 'default') s.clocks.arrears = 100;
  if (a === 'sell' && moveSeats(s, 'exchequer', 'ostranders', 1)) lines.push("One of the Treasury's Council seats now belongs to Ostrander's.");
  // the seat move is said above, with what happened
  lines.push(...def.effects.filter((e) => !e.includes('seats goes to')));
  const ended = endReplacedDecrees(s);
  if (ended.length) lines.push(`The Answer replaces ${ended.join(' and ')}, which ${ended.length > 1 ? 'end' : 'ends'} now.`);
  // a promise to argue for the sale is also broken by backing nothing (act2-3)
  if (s.flags.vorn_carry && !s.flags.vorn_promise_broken && !q.player) {
    breakVornPromise(s);
    lines.push(`The guild promised Vorn it would argue for the sale and backed no answer. Ostrander's −${-VORN_PROMISE_COST}, Vorn −30.`);
  }
  // the promise kept (path audit N3, act2-4): Vorn says so, and the bank counts it
  if (s.flags.vorn_carry && !s.flags.vorn_promise_broken && q.player === 'sell') {
    applyStanding(s, 'ostranders', VORN_KEPT_STANDING);
    if (s.npcs.vorn?.status !== 'alive') lines.push(`The guild argued for the sale, as it promised Ostrander's. Ostrander's +${VORN_KEPT_STANDING}.`);
    else lines.push(
      a === 'sell'
        ? `Factor Vorn sends a note: "The guild argued for the sale, as it promised. The bank will remember it." Ostrander's +${VORN_KEPT_STANDING}.`
        : `Factor Vorn sends a note: "The guild argued for the sale, as it promised. The Council chose otherwise. The bank will remember that you kept your word." Ostrander's +${VORN_KEPT_STANDING}.`,
    );
  }
  if (q.player) {
    const won = q.player === a;
    s.flags[won ? 'answer_guild_won' : 'answer_guild_lost'] = true;
    if (won) {
      s.influence += 2;
      s.renown += 2;
    } else s.renown = Math.max(0, s.renown - 1);
    for (const h of seatedFactions(s)) {
      // a holder that followed the guild counts as starting on its side, including the lender before its one step for stopping payment
      const base: AnswerPos | undefined = q.follows.includes(h) && !q.locks[h]?.includes(q.player) ? q.player : q.base[h];
      if (!base || base === 'none' || base === 'abstain') continue;
      if (base === q.player) applyStanding(s, h, won ? 2 : 1);
      else if (won) applyStanding(s, h, -3);
    }
    lines.push(
      won
        ? 'The answer the guild backed won. Influence +2, Renown +2. Standing +2 with factions that started on your side, −3 with factions that started on another answer.'
        : 'The answer the guild backed lost. Renown −1. Standing +1 with factions that started on your side.',
    );
  }
  s.council.question = undefined;
  s.council.lobbied = {};
  addDispatch(s, 'politics', "The Council has answered the bank", lines);
}
