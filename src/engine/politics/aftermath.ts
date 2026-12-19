// The Crown's Answer, after the vote (act2-4; docs/design/ARC.md §1.8): the weekly effects of the
// choices made in Act II part C's scenes. Each reads a fact the scene set; none is stored elsewhere.
import type { GameState } from '../core/types';
import { applyClock, earn } from '../core/effects';
import { addDispatch } from '../core/util';
import { moveSeats } from './council';

/** The bank pays the guild to guard the chain house (scene 45) through the winter. */
export const CHAIN_GUARD_PAY = 15;
/** The bank's own guards take over the chain house in the spring of year three. */
export const CHAIN_GUARD_UNTIL = 96;

/** The last week The Empty Seats can fire (scene 52): after it, seats the bank's members walked out of are declared empty. */
export const SEATS_WALK_LAST = 90;

/** Plaice waited a season at Fenn's request (scene 49): the weights of the new penny come out in this week. */
export const PENNY_TRUTH_WEEK = 110;
export const PENNY_TRUTH_COINTRUST = -15;

/** Once a week, after the economy: the pay and costs Act II part C's choices carry. */
export function answerAftermath(s: GameState) {
  // the weights of the new penny come out after the delay Fenn asked for
  if (s.flags.penny_delayed && s.week === PENNY_TRUTH_WEEK) {
    applyClock(s, 'cointrust', PENNY_TRUTH_COINTRUST);
    addDispatch(s, 'politics', 'The Assay Office publishes the weights of the new penny', [
      `The delay Fenn asked for is over. The Assay Office has pinned its test of the new penny to its door: the mint took more silver out than the Council's decree allowed. Coin Trust ${PENNY_TRUTH_COINTRUST}.`,
    ]);
  }
  // the chain house: paid from the week after the guild took the job, while the bank still counts the guild a friend
  if (s.flags.chain_guard && s.week <= CHAIN_GUARD_UNTIL && s.week > (s.eventWeeks.chain_house_sold ?? s.week)) {
    if (s.factions.ostranders.standing >= 0) earn(s, 'Chain house guard', CHAIN_GUARD_PAY);
    if (s.week === CHAIN_GUARD_UNTIL)
      addDispatch(s, 'economy', "The bank's guards take over the chain house", ["Ostrander's own guards arrive for the spring. The guild's watch at the chain house ends, and so does the bank's pay for it."]);
  }
  // the bank's members walked out when the Crown stopped paying; if nobody was given their seats, the Council declares them empty
  const left = s.council.seats.ostranders ?? 0;
  if (s.flags.answer_default && s.week > SEATS_WALK_LAST && left > 0 && moveSeats(s, 'ostranders', 'vacant', left))
    addDispatch(s, 'politics', "The Council declares the bank's chairs empty", ["Ostrander's members haven't sat since the Crown stopped paying. The Council has declared their seats empty. Empty seats don't vote."]);
}
