// A story contract's outcome beyond what a contract's own effects can do (ContractTemplate.successStory
// and failStory): Council seats changing hands, and the attitudes of the characters it was done for.
// Applied with the outcome facts: on the squad's return, when it is called off at the door, and on expiry.
import type { ContractTemplate, StoryOutcome } from '../data/contracts';
import type { GameState } from '../core/types';
import { clamp } from '../core/util';
import { FACTIONS } from '../data/factions';
import { moveSeats, seatsOf } from '../politics/council';
import { syncAnswerSeats } from '../politics/answer';

export function applyStoryOutcome(s: GameState, tpl: ContractTemplate | undefined, ok: boolean, lines: string[]) {
  const o: StoryOutcome | undefined = ok ? tpl?.successStory : tpl?.failStory;
  if (!o) return;
  if (o.seat && moveSeats(s, o.seat.from, o.seat.to, o.seat.n)) {
    const to = o.seat.to;
    lines.push(`${to === 'guild' ? 'The guild' : to === 'vacant' ? 'Empty seats' : FACTIONS[to].name} now ${to === 'vacant' ? 'make up' : 'holds'} ${seatsOf(s, to)} of the nine Council seats.`);
    syncAnswerSeats(s, lines);
  }
  for (const x of o.npcs ?? []) {
    const n = s.npcs[x.id];
    if (!n) continue;
    if (x.attitude) n.attitude = clamp(n.attitude + x.attitude, -100, 100);
    if (x.status) n.status = x.status;
  }
}
