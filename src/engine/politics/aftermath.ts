// The Crown's Answer, after the vote (act2-4; docs/design/ARC.md §1.8): the weekly effects of the
// choices made in Act II part C's scenes. Each reads a fact the scene set; none is stored elsewhere.
import type { GameState } from '../core/types';
import { earn } from '../core/effects';

/** The bank pays the guild to guard the chain house (scene 45) through the winter. */
export const CHAIN_GUARD_PAY = 25;
/** The bank's own guards take over the chain house in the spring of year three. */
export const CHAIN_GUARD_UNTIL = 96;

/** Once a week, after the economy: the pay and costs Act II part C's choices carry. */
export function answerAftermath(s: GameState) {
  // the chain house: paid from the week after the guild took the job
  if (s.flags.chain_guard && s.week <= CHAIN_GUARD_UNTIL && s.week > (s.eventWeeks.chain_house_sold ?? s.week)) earn(s, 'Chain house guard', CHAIN_GUARD_PAY);
}
