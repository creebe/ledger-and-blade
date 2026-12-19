// The Council of Varrow: a seasonal vote on two decrees. The guild declares a
// position and spends Influence, Intel or silver to move factions' seats.
// Seats live in state (docs/design/ARC.md M1): they can change hands, and only
// holders with seats vote. In year two the summer vote is the Crown's Answer (./answer.ts).
import { ANSWER_LASTS_UNTIL, ANSWER_REPLACES, DECREE_BY_ID, DECREES, decreeEffects, HOLDER_ORDER, START_SEATS } from '../data/decrees';
import { FACTIONS } from '../data/factions';
import { chance, pick, weighted } from '../core/rng';
import type { AgendaItem, CouncilState, FactionId, GameState, SeatHolder, Stance } from '../core/types';
import { addDispatch, clamp } from '../core/util';
import { applyClock, applyStanding, factionName, spend, track } from '../core/effects';
import { LATER_YEARS_FROM } from '../core/tuning';
import { answerRivalLobbying, isAnswerSeason, postAnswer, resolveAnswer } from './answer';
import { hobbsHead } from '../rivals/hobbs';
import { NPCS } from '../data/facts';

export const ANNOUNCE_WEEK = 7; // week of the season the agenda is posted
export const VOTE_WEEK = 12; // the vote happens at the end of this week
/** The spring vote of year two always includes An Audit of the Bought Seats while Ostrander's holds seats (ARC §1.4). */
export const SPRING_AUDIT_WEEK = LATER_YEARS_FROM + ANNOUNCE_WEEK - 1;
export const TOTAL_SEATS = 9;

export function freshCouncil(): CouncilState {
  return { seats: { ...START_SEATS }, agenda: [], active: [], lobbied: {}, history: [] };
}

const seasonWeek = (week: number) => ((week - 1) % 12) + 1;

/** Seat-holders with at least one seat, in the Council's order. */
export function seatHolders(s: GameState): SeatHolder[] {
  return HOLDER_ORDER.filter((h) => (s.council.seats[h] ?? 0) > 0);
}
/** The factions with seats: the holders that can be lobbied and that vote on their own. */
export function seatedFactions(s: GameState): FactionId[] {
  return seatHolders(s).filter((h): h is FactionId => h !== 'guild' && h !== 'vacant');
}
export const seatsOf = (s: GameState, h: SeatHolder) => s.council.seats[h] ?? 0;
export function holderName(h: SeatHolder) {
  return h === 'guild' ? 'Your guild' : h === 'vacant' ? 'Empty seats' : FACTIONS[h].short;
}

/** Move seats from one holder to another (ARC M1). The nine seats always add up to nine. */
export function moveSeats(s: GameState, from: SeatHolder, to: SeatHolder, n: number) {
  const moved = Math.min(n, seatsOf(s, from));
  if (moved <= 0 || from === to) return 0;
  s.council.seats[from] = seatsOf(s, from) - moved;
  if (!s.council.seats[from]) delete s.council.seats[from];
  s.council.seats[to] = seatsOf(s, to) + moved;
  return moved;
}

/**
 * Whether a holder abstains on this decree: empty seats always; Ostrander's on the Crown's debt after the
 * audit, and on everything once the Crown has stopped paying (its members walk out, act2-4) until its seats are given away.
 */
function abstains(s: GameState, h: SeatHolder, decreeId: string) {
  if (h === 'vacant') return true;
  if (h === 'ostranders' && s.flags.answer_default) return true;
  return h === 'ostranders' && !!s.flags.seat_audit_passed && !!DECREE_BY_ID[decreeId]?.debt;
}

/**
 * After the Crown stops paying, every other seat-holder leans one step against whatever Ostrander's backs
 * on a new decree, while the Answer's effects last (ARC §1.1, default: "Ostrander's −10 with every faction
 * that sits on the Council", built in act2-4 as Council positions, since the game has no standing between factions).
 */
export function againstTheBank(s: GameState, positions: AgendaItem['positions']): AgendaItem['positions'] {
  const bank = positions.ostranders ?? 0;
  // always a copy: agenda items are lobbied in place, and the decree's own positions must never change
  if (!s.flags.answer_default || s.week > ANSWER_LASTS_UNTIL || !bank) return { ...positions };
  const out = { ...positions };
  for (const f of Object.keys(FACTIONS) as FactionId[]) if (f !== 'ostranders') out[f] = clamp((out[f] ?? 0) - bank, -1, 1) as Stance;
  return out;
}

/** How a holder votes on an agenda item: for, against, undecided (0), or abstaining. */
export function holderVote(s: GameState, item: AgendaItem, h: SeatHolder): Stance | 'abstain' {
  if (h === 'vacant' || abstains(s, h, item.id)) return 'abstain';
  if (h === 'guild') return item.player;
  return item.positions[h] ?? 0;
}

export function tally(s: GameState, item: AgendaItem) {
  let votesFor = 0;
  let votesAgainst = 0;
  let undecided = 0;
  let abstaining = 0;
  for (const h of seatHolders(s)) {
    const v = holderVote(s, item, h);
    const n = seatsOf(s, h);
    if (v === 'abstain') abstaining += n;
    else if (v > 0) votesFor += n;
    else if (v < 0) votesAgainst += n;
    else undecided += n;
  }
  // a tie fails: a decree needs more seats for than against
  return { votesFor, votesAgainst, undecided, abstaining, passes: votesFor > votesAgainst };
}

export function lobbyCost(s: GameState, f: FactionId) {
  const st = s.factions[f].standing;
  const influence = Math.max(1, 2 + (st < 0 ? 1 : 0) + (st <= -30 ? 1 : 0) - (st >= 30 ? 1 : 0));
  return { influence, intel: 3, crowns: 50 };
}

export type LobbyMethod = 'influence' | 'intel' | 'crowns';

export function canLobby(s: GameState, item: AgendaItem, f: FactionId): string | undefined {
  if (!item.player) return 'Declare the guild’s position first';
  if (!seatsOf(s, f)) return `${FACTIONS[f].short} holds no Council seats`;
  if (abstains(s, f, item.id)) return f === 'ostranders' && s.flags.answer_default ? "Ostrander's members have left the Council since the Crown stopped paying" : `${FACTIONS[f].short} doesn't vote on the Crown's debt since the audit`;
  if (item.positions[f] === item.player) return 'Already on your side';
  if (s.council.lobbied[f] === s.week) return `${FACTIONS[f].short} has already been lobbied this week`;
  return undefined;
}

export function setPosition(s: GameState, decreeId: string, stance: Stance): string | undefined {
  const item = s.council.agenda.find((a) => a.id === decreeId);
  if (!item) return 'Not on the agenda';
  if (s.council.voteWeek === s.week && stance !== item.player) return 'Stances are locked in the week of the vote.';
  item.player = stance;
  if (stance) track(s, 'stance');
  return undefined;
}

export function lobby(s: GameState, decreeId: string, f: FactionId, method: LobbyMethod): string | undefined {
  const item = s.council.agenda.find((a) => a.id === decreeId);
  if (!item) return 'Not on the agenda';
  const err = canLobby(s, item, f);
  if (err) return err;
  const cost = lobbyCost(s, f);
  if (method === 'influence') {
    if (s.influence < cost.influence) return `Need ${cost.influence} Influence`;
    s.influence -= cost.influence;
  } else if (method === 'intel') {
    if (s.intel < cost.intel) return `Need ${cost.intel} Intel`;
    s.intel -= cost.intel;
    applyStanding(s, f, -4); // nobody likes being blackmailed
  } else {
    if (s.crowns < cost.crowns) return `Need ${cost.crowns} silver`;
    spend(s, 'Bribes', cost.crowns);
    s.heat = clamp(s.heat + 3, 0, 100);
  }
  item.positions[f] = clamp((item.positions[f] ?? 0) + item.player, -1, 1) as Stance;
  s.council.lobbied[f] = s.week;
  track(s, 'lobby');
  return undefined;
}

/** Decrees that can reach the agenda this season. */
function decreePool(s: GameState) {
  const activeIds = new Set(s.council.active.filter((a) => a.untilWeek >= s.week).map((a) => a.id));
  return DECREES.filter((d) => !activeIds.has(d.id) && (d.available?.(s) ?? true));
}

function announce(s: GameState) {
  const pool = decreePool(s);
  const agenda: AgendaItem[] = [];
  // the spring vote of year two: the fight over the bank's seats is always on it while the bank holds them
  if (s.week === SPRING_AUDIT_WEEK) {
    const audit = pool.find((d) => d.id === 'seat_audit');
    if (audit) {
      pool.splice(pool.indexOf(audit), 1);
      agenda.push({ id: audit.id, base: againstTheBank(s, audit.positions), positions: againstTheBank(s, audit.positions), player: 0 });
    }
  }
  while (agenda.length < 2 && pool.length) {
    const d = weighted(s, pool.map((x) => ({ item: x, weight: x.weight(s) })));
    pool.splice(pool.indexOf(d), 1);
    agenda.push({ id: d.id, base: againstTheBank(s, d.positions), positions: againstTheBank(s, d.positions), player: 0 });
  }
  s.council.agenda = agenda;
  s.council.voteWeek = s.week + (VOTE_WEEK - ANNOUNCE_WEEK);
  addDispatch(s, 'politics', 'The Council posts its agenda', [
    `The Council of Varrow, the city council that passes new laws called decrees, will vote at the end of week ${VOTE_WEEK} of the season, in ${VOTE_WEEK - ANNOUNCE_WEEK + 1} weeks.`,
    ...agenda.map((a) => `${DECREE_BY_ID[a.id].title}: ${DECREE_BY_ID[a.id].text}`),
    ...(s.flags.answer_default && s.week <= ANSWER_LASTS_UNTIL && agenda.some((a) => DECREE_BY_ID[a.id].positions.ostranders)
      ? ["Since the Crown stopped paying, every other seat-holder starts one step further against whatever Ostrander's backs, and the bank's own seats don't vote."]
      : []),
    'Declare your position and work on the factions from the Realm screen.',
  ]);
}

/** Hobb & Daughters lobby on the bank's behalf, one faction a week, while the firm is active and works for the bank (not under Wren). */
function rivalLobbying(s: GameState) {
  const r = s.rivals.hobbs;
  if (!r.active || s.flags.hobbs_wren) return;
  const head = hobbsHead(s);
  for (const item of s.council.agenda) {
    const bank = item.base.ostranders;
    if (!bank || !chance(s, 0.25 + r.aggression * 0.35)) continue;
    const targets = seatedFactions(s).filter((f) => f !== 'ostranders' && item.positions[f] !== bank && s.council.lobbied[f] !== s.week);
    if (!targets.length) continue;
    const f = pick(s, targets);
    const p = clamp((item.positions[f] ?? 0) + bank, -1, 1) as Stance;
    item.positions[f] = p;
    addDispatch(s, 'rival', 'Hobb & Daughters work the Council', [
      `${head ? NPCS[head].name : 'Hobb & Daughters'} ${head ? 'has' : 'have'} been lobbying ${factionName(f)}. They now lean ${p > 0 ? 'toward' : p < 0 ? 'against' : 'to neither side of'} ${DECREE_BY_ID[item.id].title}.`,
    ]);
    return; // one move a week
  }
}

function resolve(s: GameState) {
  const lines: string[] = [];
  for (const item of s.council.agenda) {
    const d = DECREE_BY_ID[item.id];
    const t = tally(s, item);
    s.council.history.push({ week: s.week, id: item.id, passed: t.passes, votesFor: t.votesFor, votesAgainst: t.votesAgainst, player: item.player });
    lines.push(`${d.title}: ${t.passes ? 'PASSED' : 'FAILED'} (${t.votesFor} for, ${t.votesAgainst} against${t.abstaining ? `, ${t.abstaining} not voting` : ''}).`);
    if (t.passes) {
      if (!d.lasting) s.council.active.push({ id: d.id, untilWeek: s.week + 12 });
      for (const [c, v] of Object.entries(d.once ?? {})) applyClock(s, c as never, v!);
      if (d.id === 'seat_audit') s.flags.seat_audit_passed = true;
      lines.push(d.lasting ? `  ${decreeEffects(s, d).join(' ')}` : `  In force for the next season: ${decreeEffects(s, d).join(' ')}`);
    }
    // the guild's stance has consequences
    if (item.player) {
      const won = (item.player > 0) === t.passes;
      if (won) {
        s.influence += 1;
        s.renown += 1;
      }
      for (const f of seatedFactions(s)) {
        const original = item.base[f];
        // a holder that didn't vote (the bank after its walkout, or on the Crown's debt after the audit) neither likes nor resents the result
        if (!original || abstains(s, f, item.id)) continue;
        if (original === item.player) applyStanding(s, f, won ? 2 : 1);
        else if (won) applyStanding(s, f, -3); // you beat them
      }
      lines.push(`  You ${won ? 'won' : 'lost'} this one${won ? ' (Influence +1, Renown +1)' : ''}. ${won ? 'Factions that voted with you like you more, and the ones you beat like you less.' : 'Factions that voted with you like you a little more.'}`);
    }
  }
  s.council.agenda = [];
  s.council.voteWeek = undefined;
  addDispatch(s, 'politics', 'The Council has voted', lines);
}

/** Decrees the Answer replaces end the week it passes (ARC §1.4). */
export function endReplacedDecrees(s: GameState) {
  const ended = s.council.active.filter((a) => a.untilWeek >= s.week && ANSWER_REPLACES.includes(a.id));
  s.council.active = s.council.active.filter((a) => !ended.includes(a));
  return ended.map((a) => DECREE_BY_ID[a.id].title);
}

/** Called once per week at the end of the turn. */
export function weeklyCouncil(s: GameState) {
  s.council.active = s.council.active.filter((a) => a.untilWeek > s.week);
  // the Act Against Strikes is about the porters' strike: once the strike is called, the lender withdraws it from the agenda
  if (s.eventWeeks.dagny_strike !== undefined && s.council.agenda.some((a) => a.id === 'combination_act')) {
    s.council.agenda = s.council.agenda.filter((a) => a.id !== 'combination_act');
    if (!s.council.agenda.length) s.council.voteWeek = undefined;
    addDispatch(s, 'politics', 'The Act Against Strikes is withdrawn', ['The porters have called their strike, so the lender has withdrawn the Act Against Strikes from the Council\'s agenda. Any Influence spent lobbying on it is gone.']);
  }
  if (s.council.question) {
    if (s.week >= s.council.question.voteWeek) resolveAnswer(s);
    else answerRivalLobbying(s);
  }
  if (s.council.agenda.length) {
    if (seasonWeek(s.week) === VOTE_WEEK || (s.council.voteWeek !== undefined && s.week >= s.council.voteWeek)) resolve(s);
    else rivalLobbying(s);
  }
}

/** Called when a new week begins. */
export function councilNewWeek(s: GameState) {
  if (s.council.agenda.length || s.council.question) return;
  // a save from before the Answer, already past week 67 with no agenda, gets it at once if there are weeks left to lobby
  if (isAnswerSeason(s) && seasonWeek(s.week) >= ANNOUNCE_WEEK && seasonWeek(s.week) <= VOTE_WEEK - 3) return postAnswer(s);
  if (seasonWeek(s.week) !== ANNOUNCE_WEEK) return;
  if (isAnswerSeason(s)) postAnswer(s);
  else announce(s);
}
