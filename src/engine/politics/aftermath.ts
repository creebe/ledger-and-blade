// The Crown's Answer, after the vote (act2-4; docs/design/ARC.md §1.8): the weekly effects of the
// choices made in Act II part C's scenes. Each reads a fact the scene set; none is stored elsewhere.
import type { GameState } from '../core/types';
import { applyClock, earn } from '../core/effects';
import { addDispatch } from '../core/util';

/** The bank pays the guild to guard the chain house (scene 45) through the winter. */
export const CHAIN_GUARD_PAY = 25;
/** The bank's own guards take over the chain house in the spring of year three. */
export const CHAIN_GUARD_UNTIL = 96;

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
  // the chain house: paid from the week after the guild took the job
  if (s.flags.chain_guard && s.week <= CHAIN_GUARD_UNTIL && s.week > (s.eventWeeks.chain_house_sold ?? s.week)) earn(s, 'Chain house guard', CHAIN_GUARD_PAY);
}
