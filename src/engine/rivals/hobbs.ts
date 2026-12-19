// Hobb & Daughters' succession (docs/design/ARC.md M11, scene 53). Kept apart from war.ts so the story
// data can read who runs the firm without importing the war rules (and the contract tables they need).
import type { GameState, NpcId } from '../core/types';
import { addDispatch, clamp } from '../core/util';

/** Who runs the firm before Marta steps down: Marta, then Isbet, as in Act I. */
export const HOBBS_FIRST_LEADERS: NpcId[] = ['marta', 'isbet'];

/**
 * Who runs Hobb & Daughters (docs/design/ARC.md M11). Before Marta steps down (scene 53): Marta, then
 * Isbet, as in Act I. After it, or after a death in a war: whoever `hobbs_isbet` or `hobbs_wren` names.
 * Isbet working for the bank and Marta retired to the coast are never the firm's leaders.
 */
export function hobbsHead(state: GameState): NpcId | undefined {
  const alive = (n: NpcId) => state.npcs[n]?.status === 'alive';
  if (state.flags.hobbs_wren) return alive('wren') ? 'wren' : undefined;
  if (state.flags.hobbs_isbet) return alive('isbet') ? 'isbet' : undefined;
  return HOBBS_FIRST_LEADERS.find(alive);
}

/** Aggression Hobb & Daughters lose when Wren takes over and the firm drops the bank's work (ARC scene 53). */
export const WREN_CALMER = 0.2;

/**
 * Marta steps down (scene 53): she retires to the coast and the heir runs the firm. Under Wren the firm
 * stops working for the bank: it no longer lobbies the Council for Ostrander's, and it is less aggressive.
 */
export function handOverHobbs(state: GameState, heir: 'isbet' | 'wren') {
  const r = state.rivals.hobbs;
  state.npcs.marta.status = 'gone';
  // an operation against Marta still on the board has no target now (one already on the road finds her gone)
  const stale = state.board.filter((c) => c.op?.rival === 'hobbs' && c.op.target === 'marta');
  if (stale.length) {
    state.board = state.board.filter((c) => !stale.includes(c));
    addDispatch(state, 'rival', 'An operation called off', ['Marta Hobb has left Varrow for the coast, so the operation against her is off the board.']);
  }
  delete state.flags.hobbs_isbet;
  delete state.flags.hobbs_wren;
  state.flags[heir === 'isbet' ? 'hobbs_isbet' : 'hobbs_wren'] = true;
  if (heir === 'wren') r.aggression = clamp(r.aggression - WREN_CALMER, 0, 1);
}

