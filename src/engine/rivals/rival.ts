// Rivals: simple AIs that compete for contracts and make trouble.
// - Hobb & Daughters (from the start): take contracts, smear your name, poach the disloyal.
// - The Ninth (once Captain Mayne arrives): take fighting work and recruit hard.
// - The Assay Office (once Plaice takes notice): takes arcane work and inspects your stillroom.
// Each week's plan can be revealed with Intel and sometimes countered.
import { chance, pick } from '../core/rng';
import { level } from '../economy/buildings';
import { RIVALS } from '../data/factions';
import type { Contract, GameState, Member, RivalId, RivalPlan } from '../core/types';
import { addDispatch, clamp, living } from '../core/util';
import { applyStanding, spend } from '../core/effects';
import { describeHostile, executeHostile, hostilePlan, inTruce } from './war';

export const RIVAL_IDS: RivalId[] = ['hobbs', 'ninth', 'assay'];

export function activeRivals(state: GameState): RivalId[] {
  return RIVAL_IDS.filter((id) => state.rivals[id]?.active);
}

const FIGHTERS = ['vanguard', 'skirmisher', 'marksman'];

/** How much the Assay Office can fine the guild: it only bothers with a stillroom or keyed foci. */
export function inspectionFine(state: GameState): number {
  const still = level(state, 'stillroom');
  const foci = state.items.filter((i) => i.defId.endsWith('_focus') && i.defId !== 'focus_rod').length;
  if (!still && !foci) return 0;
  if (state.flags.assay_licensed) return 0;
  return 15 + still * 10 + foci * 4;
}

function planFor(state: GameState, id: RivalId): RivalPlan {
  const r = state.rivals[id];
  const none: RivalPlan = { kind: 'none', revealed: false, countered: false };
  const contested = state.board.filter((c) => c.contestedBy === id && !c.story);
  const takeContract = (): RivalPlan | undefined => {
    if (!contested.length) return undefined;
    const best = contested.reduce((a, b) => (b.reward > a.reward ? b : a));
    return { kind: 'contract', target: best.id, revealed: false, countered: false };
  };
  if (id === 'hobbs') {
    const disloyal = living(state).filter((m) => m.loyalty < 45 && m.status !== 'mission');
    if (contested.length && chance(state, 0.45 + r.aggression * 0.4)) return takeContract()!;
    if (disloyal.length && chance(state, 0.3 + r.aggression * 0.3)) {
      // the famous are worth more to a rival than the merely unhappy
      const famous = disloyal.filter((m) => (m.fame ?? 0) >= 75);
      return { kind: 'poach', target: pick(state, famous.length ? famous : disloyal).id, revealed: false, countered: false };
    }
    if (state.week > 3 && chance(state, r.aggression * 0.35)) return { kind: 'smear', revealed: false, countered: false };
    return none;
  }
  if (id === 'ninth') {
    // Mayne recruits: fighters who are merely content are fair game
    const targets = living(state).filter((m) => m.status !== 'mission' && m.loyalty < 55 && (FIGHTERS.includes(m.profession) || m.level >= 3));
    if (contested.length && chance(state, 0.25 + r.aggression * 0.3)) return takeContract()!;
    // a Ninth on the guild's pay (Mayne Is Offered the Bank's Money) doesn't recruit from it during their truce
    const paid = !!state.flags.ninth_ours && inTruce(state, 'ninth');
    if (!paid && targets.length && chance(state, 0.15 + r.aggression * 0.25)) {
      const best = targets.reduce((a: Member, b: Member) => ((b.fame ?? 0) * 0.2 + b.level > (a.fame ?? 0) * 0.2 + a.level ? b : a));
      return { kind: 'poach', target: best.id, revealed: false, countered: false };
    }
    return none;
  }
  // the Assay Office
  if (inspectionFine(state) > 0 && chance(state, 0.08 + r.aggression * 0.15)) return { kind: 'inspect', revealed: false, countered: false };
  if (contested.length && chance(state, 0.2 + r.aggression * 0.25)) return takeContract()!;
  return none;
}

export function planRival(state: GameState) {
  for (const id of activeRivals(state)) {
    // a feud can make the week's move a hostile one (see war.ts)
    const hostile = hostilePlan(state, id);
    const plan: RivalPlan = hostile ? { kind: hostile.kind, target: hostile.target, revealed: false, countered: false } : planFor(state, id);
    // a well-run Spymaster's Den knows their plans every week, and so does a spy inside or an ally
    const ally = activeRivals(state).some((o) => o !== id && state.rivals[o].pactAgainst === id && inTruce(state, o));
    if (level(state, 'den') >= 3 || state.rivals[id].ourSpy || ally) plan.revealed = true;
    state.rivals[id].plan = plan;
  }
}

export function describePlan(state: GameState, plan: RivalPlan | undefined, id: RivalId = 'hobbs'): string {
  const name = RIVALS[id].name;
  if (!plan || plan.kind === 'none') return `${name} ${id === 'hobbs' ? 'have' : 'has'} nothing special planned this week.`;
  if (plan.kind === 'contract') {
    const c = state.board.find((x) => x.id === plan.target);
    return c ? `They intend to take the contract "${c.title}" at the end of this week.` : 'The contract they wanted is already gone from the board.';
  }
  if (plan.kind === 'poach') {
    const m = state.members.find((x) => x.id === plan.target);
    return id === 'ninth'
      ? `Captain Mayne is trying to recruit ${m?.name ?? 'one of your people'} into the Ninth.`
      : `They are offering ${m?.name ?? 'one of your people'} better pay to leave you.`;
  }
  if (plan.kind === 'plant' || plan.kind === 'ambush' || plan.kind === 'theft' || plan.kind === 'bribe' || plan.kind === 'arson' || plan.kind === 'murder')
    return describeHostile(state, id, plan.kind, plan.target);
  if (plan.kind === 'inspect') return `${state.npcs.plaice?.status === 'alive' ? 'Plaice has' : 'The new Master Assayer has'} your stillroom on ${state.npcs.plaice?.status === 'alive' ? 'his' : 'her'} list for this week. The fine would be about ${inspectionFine(state)} silver.`;
  return 'They plan to tell the city your guild is a bad risk. That would cost you renown.';
}

function executeOne(state: GameState, id: RivalId) {
  const r = state.rivals[id];
  const name = RIVALS[id].name;
  r.crowns += id === 'assay' ? 25 : 40;
  r.renown += 0.25;
  const plan = r.plan;
  if (plan && !plan.countered) {
    if (plan.kind === 'contract') {
      const c = state.board.find((x) => x.id === plan.target);
      if (c) {
        state.board = state.board.filter((x) => x.id !== c.id);
        r.renown += 2;
        r.crowns += c.reward;
        r.contractsWon += 1;
        addDispatch(state, 'rival', `${name} took "${c.title}"`, ['The contract is no longer available.']);
      }
    } else if (plan.kind === 'poach') {
      const m = state.members.find((x) => x.id === plan.target);
      const limit = 50;
      if (m && m.status === 'idle' && m.loyalty < limit) {
        m.status = 'left';
        m.causeOfDeath = `Left to join ${name}`;
        // equipment stays with the guild
        m.loadout = { consumables: [] };
        r.strength += 1;
        addDispatch(state, 'rival', `${m.name} has left for ${name}`, [
          id === 'ninth' ? 'Mayne offered steady pay and a regiment to belong to. Their gear stays in your armory.' : 'They took a better offer. Their gear stays in your armory.',
        ]);
      } else if (m) {
        addDispatch(state, 'rival', `${name} tried to hire ${m.name}`, ['They turned the offer down.']);
      }
    } else if (plan.kind === 'smear') {
      state.renown = Math.max(0, state.renown - 2);
      applyStanding(state, pick(state, ['exchequer', 'weighhouse', 'lowertown'] as const), -3);
      addDispatch(state, 'rival', 'Rumors in the counting-houses', [`${name} are telling everyone your guild is a bad risk. Renown −2.`]);
    } else if (plan.kind === 'plant' || plan.kind === 'ambush' || plan.kind === 'theft' || plan.kind === 'bribe' || plan.kind === 'arson' || plan.kind === 'murder') {
      executeHostile(state, id, plan.kind, plan.target);
    } else if (plan.kind === 'inspect') {
      const fine = inspectionFine(state);
      if (fine > 0) {
        spend(state, 'Fines', fine);
        state.heat = clamp(state.heat + 2, 0, 100);
        r.crowns += fine;
        addDispatch(state, 'rival', 'The Assay Office inspects your stillroom', [
          `The assayers found faults in your stillroom labels. Fined ${fine} silver. Heat +2.`,
        ]);
      }
    }
  } else if (plan?.countered) {
    addDispatch(state, 'rival', `You outmaneuvered ${name}`, ['You stopped their plan for this week.']);
  }
  // opportunistic: contested contracts about to expire are taken
  for (const c of [...state.board]) {
    if (c.contestedBy === id && c.expiresWeek <= state.week && chance(state, id === 'hobbs' ? 0.5 : 0.25)) rivalTakesContract(state, id, c, 'It was about to expire, so they took it.');
  }
  r.aggression = clamp(r.aggression + (state.renown > r.renown ? 0.02 : -0.01), 0.1, 1);
}

/** A rival takes a job off the board: it's gone, and the rival gains 1 renown and a job won. */
export function rivalTakesContract(state: GameState, id: RivalId, c: Contract, why: string) {
  const r = state.rivals[id];
  state.board = state.board.filter((x) => x.id !== c.id);
  r.renown += 1;
  r.contractsWon += 1;
  addDispatch(state, 'rival', `${RIVALS[id].name} took "${c.title}"`, [why]);
}

export function executeRival(state: GameState) {
  for (const id of activeRivals(state)) executeOne(state, id);
}

/** The rivals at the start of a campaign: only Hobb & Daughters are active. */
export function freshRivals(): GameState['rivals'] {
  return {
    hobbs: { id: 'hobbs', name: 'Hobb & Daughters', crowns: 2000, renown: 20, strength: 10, aggression: 0.4, contractsWon: 0, active: true, feud: 0 },
    ninth: { id: 'ninth', name: 'The Ninth', crowns: 600, renown: 14, strength: 12, aggression: 0.25, contractsWon: 0, active: false, feud: 0 },
    assay: { id: 'assay', name: 'The Assay Office', crowns: 1200, renown: 18, strength: 4, aggression: 0.2, contractsWon: 0, active: false, feud: 0 },
  };
}
