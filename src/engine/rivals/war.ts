// Guild wars. Each rival has a feud level (0-100) with your guild. It rises when
// either side hurts the other, and fades week by week when nobody does (the
// FEUD_* numbers in core/tuning.ts). Three stages:
//   Competition (0-24): spying and smears.
//   Feud (25-59): intercepting jobs, poaching people, theft, bribes, ambushes.
//   Open war (60+): raids, arson, murder and assassination of named people.
// Defenses: hall guards, the Spymaster's Den, scouts and bigger squads on the
// road, loyal members, and diplomacy (truces, tribute, pacts).
// Open war in the streets draws Heat: the Exchequer blames everyone.
import { level, rosterCap } from '../economy/buildings';
import { NPCS } from '../data/facts';
import { RIVALS } from '../data/factions';
import { TEMPLATE_BY_ID } from '../data/contracts';
import { mournLegend } from '../people/legends';
import { chanceFrom, counteredTags, squadScore } from '../missions/odds';
import { chance, pick, randInt } from '../core/rng';
import type { Approach, Contract, GameState, NpcId, ProfessionId, RivalId } from '../core/types';
import { addDispatch, clamp, living } from '../core/util';
import { applyStanding, spend } from '../core/effects';
import { createMember } from '../people/members';
import { HOBBS_FIRST_LEADERS, hobbsHead } from './hobbs';
import { generateContract } from '../economy/board';
import { FEUD_AT, FEUD_COOL, FEUD_DECAY, FEUD_HOLD, FEUD_RESENT, FEUD_THEIR_MOVE, SWEEP_COST, WAR_AT, WAR_HOLD } from '../core/tuning';

export const STAGES = ['Competition', 'Feud', 'Open war'] as const;

/** The stage a feud level shows on its own, before any hold. */
export const stageOfFeud = (f: number): 0 | 1 | 2 => (f >= WAR_AT ? 2 : f >= FEUD_AT ? 1 : 0);

/** The stage of a rivalry. A stage once reached holds until the feud is clearly below its line. */
export function feudStage(state: GameState, id: RivalId): 0 | 1 | 2 {
  const r = state.rivals[id];
  const f = r.feud ?? 0;
  const held = r.stage === 2 && f >= WAR_AT - WAR_HOLD ? 2 : (r.stage ?? 0) >= 1 && f >= FEUD_AT - FEUD_HOLD ? 1 : 0;
  return Math.max(stageOfFeud(f), held) as 0 | 1 | 2;
}

/** Set a feud outright (a truce, a payment, a killing): the stage follows the new level at once. */
export function setFeud(state: GameState, id: RivalId, value: number) {
  const r = state.rivals[id];
  r.feud = clamp(value, 0, 100);
  r.stage = stageOfFeud(r.feud);
}

/** How the feud will move on its own this week, before anyone does anything. */
export function feudDrift(state: GameState, id: RivalId): number {
  const r = state.rivals[id];
  // an aggressive rival resents a guild that is catching up with it, and every grudge fades
  const threat = state.renown >= r.renown - 6 ? r.aggression * FEUD_RESENT : 0;
  const natural = threat - FEUD_COOL - (r.feud ?? 0) * FEUD_DECAY;
  return inTruce(state, id) ? Math.min(-3, natural) : natural;
}

export const inTruce = (state: GameState, id: RivalId) => (state.rivals[id].truceUntil ?? 0) >= state.week;

export function raiseFeud(state: GameState, id: RivalId, amount: number) {
  const r = state.rivals[id];
  if (!r?.active) return;
  const before = feudStage(state, id);
  r.feud = clamp((r.feud ?? 0) + amount, 0, 100);
  const after = feudStage(state, id);
  r.stage = after;
  if (after !== before) {
    const name = RIVALS[id].name;
    addDispatch(
      state,
      'rival',
      after > before ? `${name}: ${STAGES[after].toLowerCase()}` : `${name}: things have cooled`,
      [
        after === 2
          ? `It is open war with ${name}. They may raid your stores, burn your workshops or murder your people. Open war also raises your Heat every week.`
          : after === 1 && before === 2
            ? `${name} have stopped trying to kill your people. It is still a feud, so they will keep going after your jobs and your stores.`
            : after === 1
              ? `You are now feuding with ${name}. They will start going after your jobs, your stores and your people.`
              : `${name} are no longer feuding with you.`,
      ],
    );
  }
}

// ---------------------------------------------------------------------------
// Defenses
// ---------------------------------------------------------------------------

export const guards = (state: GameState) => living(state).filter((m) => m.status === 'idle' && m.assignment === 'guard');

/** Chance that the hall's defenses stop a raid on it (theft, arson, murder). */
export function hallDefense(state: GameState): number {
  return Math.min(0.85, guards(state).length * 0.25 + level(state, 'den') * 0.1);
}

/** Chance a hidden rival spy is caught this week. */
function spyCatch(state: GameState): number {
  return Math.min(0.6, level(state, 'den') * 0.12 + guards(state).length * 0.06);
}

// ---------------------------------------------------------------------------
// Checks made by whoever is at home
// ---------------------------------------------------------------------------

export function homeChance(state: GameState, approach: Approach, difficulty: number): { chance: number; who?: string } {
  const home = living(state).filter((m) => m.status !== 'mission');
  let best = 0;
  let who: string | undefined;
  for (const m of home) {
    const s = squadScore(state, approach, { tags: ['urban'], countered: counteredTags(state, [m], []), members: [m] }).score;
    if (s > best) {
      best = s;
      who = m.name;
    }
  }
  return { chance: home.length ? chanceFrom(best, difficulty) : 0.03, who };
}

// ---------------------------------------------------------------------------
// Operations against a rival
// ---------------------------------------------------------------------------

export type OpKind = 'spy' | 'smear' | 'poach' | 'intercept' | 'raid' | 'kill' | 'truce' | 'tribute' | 'pact';

export interface OpOption {
  kind: OpKind;
  label: string;
  detail: string;
  cost: { crowns?: number; intel?: number; influence?: number };
  blocked?: string;
  target?: NpcId;
}

const LEADERS: Record<RivalId, NpcId[]> = { hobbs: HOBBS_FIRST_LEADERS, ninth: ['mayne'], assay: ['plaice'] };

export function leaderOf(state: GameState, id: RivalId): NpcId | undefined {
  if (id === 'hobbs') return hobbsHead(state);
  return LEADERS[id].find((n) => state.npcs[n]?.status === 'alive');
}

const SHIPMENT: Record<RivalId, string> = {
  hobbs: "Hobb & Daughters' collection cart",
  ninth: "the Ninth's pay chest",
  assay: "the Assay Office's reagent wagon",
};

function opOnBoard(state: GameState, id: RivalId, kind: OpKind) {
  return state.board.some((c) => c.op?.rival === id && c.op.kind === kind) || state.missions.some((m) => !m.report && m.contract.op?.rival === id && m.contract.op.kind === kind);
}

export function operationOptions(state: GameState, id: RivalId): OpOption[] {
  const r = state.rivals[id];
  const stage = feudStage(state, id);
  const name = RIVALS[id].name;
  const truce = inTruce(state, id);
  const needStage = (n: number) => (stage < n ? `Only once things with ${name} reach ${STAGES[n].toLowerCase()}.` : truce ? `You agreed a truce with ${name} until week ${r.truceUntil}.` : undefined);
  const leader = leaderOf(state, id);
  const others = (Object.keys(state.rivals) as RivalId[]).filter((o) => o !== id && state.rivals[o].active && feudStage(state, o) >= 1);
  const opts: OpOption[] = [
    {
      kind: 'spy',
      label: 'Plant a spy',
      detail: 'Guile check. Success: their plans are known every week and the spy sends 1 Intel a week. Failure: Heat +3. Feud +5 either way.',
      cost: { intel: 4, crowns: 30 },
      blocked: r.ourSpy ? 'You already have someone inside.' : truce ? `You agreed a truce with ${name} until week ${r.truceUntil}.` : undefined,
    },
    {
      kind: 'smear',
      label: 'Spread stories about them',
      detail: `Their renown −4. Feud +8.`,
      cost: { influence: 3 },
      blocked: truce ? `You agreed a truce with ${name} until week ${r.truceUntil}.` : undefined,
    },
    {
      kind: 'poach',
      label: 'Hire away one of their people',
      detail: 'A seasoned member joins you at a high wage, with loyalty to earn. Their strength −1. Feud +10.',
      cost: { crowns: 70 },
      blocked: needStage(1) ?? (living(state).length >= rosterCap(state) ? 'Your hall is full.' : undefined),
    },
    {
      kind: 'intercept',
      label: 'Hit one of their jobs',
      detail: 'Adds an operation to your contract board: get there first and take the pay. Feud +15, Heat +5 on success.',
      cost: {},
      blocked: needStage(1) ?? (opOnBoard(state, id, 'intercept') ? 'You already have one planned.' : undefined),
    },
    {
      kind: 'raid',
      label: `Raid ${SHIPMENT[id]}`,
      detail: 'Adds an operation to your contract board. Rich pickings, Heat +10, Feud +20.',
      cost: {},
      blocked: needStage(2) ?? (opOnBoard(state, id, 'raid') ? 'You already have one planned.' : undefined),
    },
    {
      kind: 'kill',
      label: leader ? `Have ${NPCS[leader].name} killed` : 'Nobody left to kill',
      detail: 'Adds a dangerous operation to your contract board. Success changes the rival for good. Heat +25, Treasury −15.',
      cost: {},
      target: leader,
      blocked: !leader ? 'Their leaders are already dead.' : needStage(2) ?? (opOnBoard(state, id, 'kill') ? 'You already have one planned.' : undefined),
    },
    {
      kind: 'truce',
      label: 'Offer a truce',
      detail: 'Guile check. Success: Feud −30 and no hostile moves by either side for 8 weeks. Failure: Feud +5.',
      cost: { influence: 3 },
      blocked: stage < 1 ? 'You are not feuding with them yet.' : truce ? 'You already have a truce.' : undefined,
    },
    {
      kind: 'tribute',
      label: 'Pay them off',
      detail: 'Feud −25. The whole city hears that you paid.',
      cost: { crowns: 60 + Math.round(r.feud ?? 0) },
      blocked: stage < 1 ? 'You are not feuding with them yet.' : undefined,
    },
    {
      kind: 'pact',
      label: others.length ? `Make a pact against ${RIVALS[others[0]].name}` : 'Make a pact',
      detail: others.length ? `A 16-week truce with ${name}, and they share what they know about ${RIVALS[others[0]].name}: that rival's plans are known every week.` : 'Needs another rival you are feuding with.',
      cost: { influence: 4 },
      blocked: !others.length ? 'You need another rival you are feuding with.' : stage >= 1 ? `You are feuding with ${name} yourself.` : truce ? 'You already have an arrangement.' : undefined,
    },
  ];
  return opts;
}

function pay(state: GameState, cost: OpOption['cost']): string | undefined {
  if (cost.crowns && state.crowns < cost.crowns) return `Needs ${cost.crowns} silver`;
  if (cost.intel && state.intel < cost.intel) return `Needs ${cost.intel} Intel`;
  if (cost.influence && state.influence < cost.influence) return `Needs ${cost.influence} Influence`;
  if (cost.crowns) spend(state, 'Operations', cost.crowns);
  if (cost.intel) state.intel -= cost.intel;
  if (cost.influence) state.influence -= cost.influence;
  return undefined;
}

const POACH_PROFS: Record<RivalId, ProfessionId[]> = { hobbs: ['envoy', 'vanguard', 'infiltrator'], ninth: ['vanguard', 'marksman', 'skirmisher'], assay: ['arcanist', 'scout'] };

export function runOperation(state: GameState, id: RivalId, kind: OpKind): string | undefined {
  const opt = operationOptions(state, id).find((o) => o.kind === kind);
  if (!opt) return 'No such operation';
  if (opt.blocked) return opt.blocked;
  const err = pay(state, opt.cost);
  if (err) return err;
  const r = state.rivals[id];
  const name = RIVALS[id].name;
  switch (kind) {
    case 'spy': {
      const c = homeChance(state, 'guile', 13);
      if (chance(state, c.chance)) {
        r.ourSpy = true;
        addDispatch(state, 'rival', `A spy inside ${name}`, [`${c.who ?? 'Your agent'} found someone on the inside who can be paid. Their plans will reach you every week.`]);
      } else {
        state.heat = clamp(state.heat + 3, 0, 100);
        addDispatch(state, 'rival', `Your spy was turned away`, [`The clerk you approached went straight to ${name}. Heat +3.`]);
      }
      raiseFeud(state, id, 5);
      break;
    }
    case 'smear':
      r.renown = Math.max(0, r.renown - 4);
      raiseFeud(state, id, 8);
      addDispatch(state, 'rival', `Stories about ${name}`, ['Your people spent the week telling stories about them in the taverns. Their renown −4.']);
      break;
    case 'poach': {
      const m = createMember(state, pick(state, POACH_PROFS[id]), 2);
      m.level = 3;
      m.xp = 0;
      m.loyalty = 45;
      m.wage += 4;
      for (const a of ['might', 'finesse', 'wits', 'resolve'] as const) m.attrs[a] = Math.min(10, m.attrs[a] + 1);
      state.members.push(m);
      r.strength = Math.max(0, r.strength - 1);
      raiseFeud(state, id, 10);
      addDispatch(state, 'roster', `${m.name} leaves ${name} for you`, [`They are skilled and their wage is high. Their loyalty starts low.`]);
      break;
    }
    case 'intercept':
    case 'raid':
    case 'kill': {
      const c = operationContract(state, id, kind, opt.target);
      state.board.unshift(c);
      addDispatch(state, 'rival', `Operation planned: ${c.title}`, ['It is on your contract board. Choose the squad carefully.']);
      break;
    }
    case 'truce': {
      const c = homeChance(state, 'guile', 12 + Math.round((r.feud ?? 0) / 10));
      if (chance(state, c.chance)) {
        setFeud(state, id, (r.feud ?? 0) - 30);
        r.truceUntil = state.week + 8;
        if (r.plan && r.plan.kind !== 'contract') r.plan = { kind: 'none', revealed: true, countered: false };
        addDispatch(state, 'rival', `A truce with ${name}`, [`${c.who ?? 'Your envoy'} agreed a truce with them at the Copper Kettle. Neither side will move against the other until week ${r.truceUntil}.`]);
      } else {
        raiseFeud(state, id, 5);
        addDispatch(state, 'rival', `${name} refuse a truce`, ['They turned your envoy down.']);
      }
      break;
    }
    case 'tribute':
      r.crowns += opt.cost.crowns ?? 0;
      setFeud(state, id, (r.feud ?? 0) - 25);
      addDispatch(state, 'rival', `You paid off ${name}`, ['You paid them to ease off. The feud cools, and the city hears what you paid.']);
      break;
    case 'pact': {
      const other = (Object.keys(state.rivals) as RivalId[]).find((o) => o !== id && state.rivals[o].active && feudStage(state, o) >= 1)!;
      r.truceUntil = state.week + 16;
      r.pactAgainst = other;
      addDispatch(state, 'rival', `A pact with ${name}`, [`For the next sixteen weeks, ${name} leave you alone and tell you what ${RIVALS[other].name} are planning.`]);
      break;
    }
  }
  return undefined;
}

// Operation contracts reuse the mission system: the squad, odds and journal all work as usual.
const OP_TEMPLATE: Record<'intercept' | 'raid' | 'kill', string> = { intercept: 'op_intercept', raid: 'op_raid', kill: 'op_kill' };

function operationContract(state: GameState, id: RivalId, kind: 'intercept' | 'raid' | 'kill', target?: NpcId): Contract {
  const c = generateContract(state, TEMPLATE_BY_ID[OP_TEMPLATE[kind]]);
  const r = state.rivals[id];
  const name = RIVALS[id].name;
  c.op = { rival: id, kind, target };
  c.contestedBy = undefined;
  c.expiresWeek = state.week + 4;
  c.threat = clamp(Math.round(2 + r.strength / 4 + (kind === 'kill' ? 3 : kind === 'raid' ? 1 : 0)), 2, 9);
  if (kind === 'intercept') {
    c.title = `Beat ${name} to a job`;
    c.description = `${name} have a collection lined up on the Drover's Road. Get there first and take the job and its pay.`;
    c.reward = 70 + Math.round(r.renown * 3);
  } else if (kind === 'raid') {
    c.title = `Raid ${SHIPMENT[id]}`;
    c.description = `${SHIPMENT[id][0].toUpperCase()}${SHIPMENT[id].slice(1)} moves through the city this month. Take it.`;
    c.reward = id === 'hobbs' ? 220 : id === 'ninth' ? 160 : 90;
    c.materials = id === 'assay' ? { reagents: 8 } : id === 'ninth' ? { iron: 5 } : {};
  } else {
    const who = target ? NPCS[target].name : name;
    c.title = `The death of ${who}`;
    c.description = `Kill ${who} quietly, so it can't be proved. If it goes wrong, everyone will know who sent you.`;
    c.reward = 0;
  }
  return c;
}

/** Results of an operation once the squad has done it. */
export function resolveOperation(state: GameState, c: Contract, won: boolean, summary: string[]) {
  const op = c.op!;
  const r = state.rivals[op.rival];
  const name = RIVALS[op.rival].name;
  if (op.kind === 'intercept') {
    raiseFeud(state, op.rival, won ? 15 : 8);
    state.heat = clamp(state.heat + (won ? 5 : 3), 0, 100);
    if (won) {
      r.crowns = Math.max(0, r.crowns - c.reward);
      r.renown = Math.max(0, r.renown - 3);
      summary.push(`${name} lost the job and some renown. Heat +5`);
    } else summary.push(`You missed the job, and ${name} know it was you. Heat +3`);
  } else if (op.kind === 'raid') {
    raiseFeud(state, op.rival, 20);
    state.heat = clamp(state.heat + (won ? 10 : 6), 0, 100);
    if (won) {
      r.crowns = Math.max(0, r.crowns - c.reward);
      r.strength = Math.max(0, r.strength - 1);
      summary.push(`${name} lost money and strength, and the feud is worse. Heat +10`);
    } else summary.push(`The raid failed, and ${name} know it was you. Heat +6`);
  } else if (op.kind === 'kill') {
    if (won && op.target && state.npcs[op.target].status === 'alive') {
      state.npcs[op.target].status = 'dead';
      state.heat = clamp(state.heat + 25, 0, 100);
      applyStanding(state, 'exchequer', -15);
      setFeud(state, op.rival, 100);
      summary.push(`${NPCS[op.target].name} is dead. Heat +25, Treasury −15.`);
      afterLeaderDies(state, op.rival, op.target);
    } else if (op.target && state.npcs[op.target].status !== 'alive') {
      // somebody else got there while the squad was away, or the target retired (Marta Steps Down)
      summary.push(state.npcs[op.target].status === 'gone' ? `${NPCS[op.target].name} had already left Varrow when the squad got there.` : `${NPCS[op.target].name} was already dead when the squad got there.`);
    } else {
      raiseFeud(state, op.rival, 20);
      r.aggression = clamp(r.aggression + 0.3, 0, 1);
      state.heat = clamp(state.heat + 10, 0, 100);
      summary.push(`The attempt failed. ${op.target ? NPCS[op.target].name : name} survived, and they will be more aggressive now. Heat +10`);
    }
  }
}


/** What becomes of a rival when one of its leaders is killed. */
export function afterLeaderDies(state: GameState, id: RivalId, who: NpcId) {
  const r = state.rivals[id];
  if (id === 'hobbs') {
    // Isbet collecting for the bank isn't at the firm: her death leaves Wren's firm as it is
    if (who === 'isbet' && state.flags.hobbs_wren) return;
    const alive = (n: NpcId) => n !== who && state.npcs[n]?.status === 'alive';
    // Wren can take over once the guild has heard of her (Marta Asks a Question or Marta Steps Down), and only while she is at the firm
    const wrenCan = alive('wren') && (state.eventWeeks.marta_succession !== undefined || state.eventWeeks.hobbs_sisters !== undefined) && !state.flags.hobbs_wren;
    const wrenTakesOver = (dead: string) => {
      delete state.flags.hobbs_isbet;
      state.flags.hobbs_wren = true;
      r.aggression = 0.75;
      r.renown = Math.max(0, r.renown - 5);
      addDispatch(state, 'rival', 'Wren Hobb runs the firm now', [
        `${dead} Wren Hobb, Marta's younger daughter, runs Hobb & Daughters now. She has stopped the firm from working for the bank. She blames your guild for her family's dead. Her crews will go after your contracts.`,
      ]);
    };
    const closes = (text: string) => {
      r.active = false;
      delete state.flags.hobbs_share;
      addDispatch(state, 'rival', 'Hobb & Daughters closes its doors', [text]);
    };
    if (who === 'wren') {
      closes(
        state.npcs.marta?.status === 'dead'
          ? "Wren Hobb was buried at Saint Oda's. Nobody is left to run the firm, so its debts were sold to the bank. Hobb & Daughters are finished as a rival."
          : "Wren Hobb was buried at Saint Oda's. Nobody is left to run the firm, so Marta Hobb sold its debts to the bank from the coast. Hobb & Daughters are finished as a rival.",
      );
    } else if (who === 'isbet' && state.flags.hobbs_isbet) {
      if (wrenCan) wrenTakesOver("Isbet Hobb was buried at Saint Oda's.");
      else closes("Isbet Hobb was buried at Saint Oda's. Nobody is left to run the firm, so its debts were sold to the bank. Hobb & Daughters are finished as a rival.");
    } else {
      const heir = (['marta', 'isbet'] as NpcId[]).find(alive);
      if (heir === 'isbet') {
        r.aggression = 0.75;
        r.renown = Math.max(0, r.renown - 5);
        // Isbet runs the firm from now on (ARC M11), so Marta Steps Down never comes
        state.flags.hobbs_isbet = true;
        addDispatch(state, 'rival', 'Isbet Hobb runs the firm now', [
          'Marta Hobb was buried at Saint Oda\'s. Isbet runs the firm now, and she is more aggressive than her mother was.',
          // the guild had advised Wren (Marta Asks a Question), but the eldest takes the firm
          ...(state.flags.heir_wren ? ['Marta had named Wren to run the firm, but Isbet is the eldest and took it over the day of the funeral. Wren stays at the firm and works for her sister.'] : []),
          // her river pact is her own, so it outlives her mother (the trip line hobbs_isbet_runs reads it)
          ...(state.flags.isbet_pact ? ['She keeps to her pact with your guild on the river work. Everywhere else her crews go after your contracts.'] : []),
        ]);
      } else if (heir === 'marta') {
        r.aggression = 1;
        addDispatch(state, 'rival', 'Marta Hobb buries her daughter', ['Marta is out for revenge. Hobb & Daughters are now as aggressive as they can be.']);
      } else if (wrenCan) {
        wrenTakesOver(who === 'marta' ? "Marta Hobb was buried at Saint Oda's, next to Isbet." : "Isbet Hobb was buried at Saint Oda's.");
      } else {
        closes('With Marta and Isbet both dead, the family sold the firm\'s debts to the bank and left for the coast. Hobb & Daughters are finished as a rival.');
      }
    }
  } else if (id === 'ninth') {
    r.active = false;
    for (const m of living(state)) if (m.traits.includes('veteran')) m.loyalty = clamp(m.loyalty - 12, 0, 100);
    addDispatch(state, 'rival', 'The Ninth break up', ['Without Mayne the company falls apart within a week. The veterans in your guild liked him. Their loyalty to you falls.']);
  } else {
    r.active = false;
    r.dormantUntil = state.week + 12;
    applyStanding(state, 'exchequer', -10);
    addDispatch(state, 'rival', 'The Assay Office is in disarray', ['Master Assayer Plaice was found in the river. The Treasury has opened an inquiry. The Office will be inactive for 12 weeks while it appoints his successor. Treasury −10.']);
  }
}

// ---------------------------------------------------------------------------
// What rivals do to you
// ---------------------------------------------------------------------------

export type HostileKind = 'plant' | 'ambush' | 'theft' | 'bribe' | 'arson' | 'murder';

/** A hostile plan for this week, if the rival is in the mood. */
export function hostilePlan(state: GameState, id: RivalId): { kind: HostileKind; target?: string } | undefined {
  if (inTruce(state, id)) return undefined;
  const r = state.rivals[id];
  const stage = feudStage(state, id);
  const a = r.aggression;
  const spyBoost = r.theirSpy ? 0.1 : 0;
  if (stage === 2) {
    const marks = living(state).filter((m) => m.status === 'idle');
    if (marks.length && chance(state, 0.06 + a * 0.08)) {
      const famous = marks.filter((m) => (m.fame ?? 0) >= 75);
      return { kind: 'murder', target: pick(state, famous.length ? famous : marks).id };
    }
    if (chance(state, 0.08 + a * 0.08)) return { kind: 'arson' };
  }
  if (stage >= 1) {
    // a squad on a long trip to a distant site: they wait for it on the road home
    const away = state.missions.filter((m) => m.sealed && !m.report && !m.ambush && m.setup.roadBack > 0 && m.dispatchedWeek + m.plannedWeeks - 1 > state.week);
    if (away.length && chance(state, 0.15 + a * 0.15 + spyBoost)) return { kind: 'ambush', target: pick(state, away).id };
    const bribable = living(state).filter((m) => m.status === 'idle' && m.loyalty < 35);
    if (bribable.length && chance(state, 0.12 + a * 0.1)) return { kind: 'bribe', target: pick(state, bribable).id };
    if (chance(state, 0.1 + a * 0.12 + spyBoost)) return { kind: 'theft' };
  }
  if ((r.feud ?? 0) >= 10 && !r.theirSpy && chance(state, 0.04 + a * 0.06)) return { kind: 'plant' };
  return undefined;
}


export function describeHostile(state: GameState, _id: RivalId, kind: HostileKind, target?: string): string {
  const m = target ? state.members.find((x) => x.id === target) : undefined;
  const ms = target ? state.missions.find((x) => x.id === target) : undefined;
  switch (kind) {
    case 'plant':
      return 'They are trying to get someone inside your guild.';
    case 'ambush':
      return `They mean to ambush your squad on the road home from "${ms?.contract.title ?? 'their job'}".`;
    case 'theft':
      return 'They are planning to rob your stores.';
    case 'bribe':
      return `They are trying to bribe ${m?.name ?? 'one of your people'} to leave you.`;
    case 'arson':
      return 'They are planning to set fire to your workshops.';
    case 'murder':
      return `They have hired someone to kill ${m?.name ?? 'one of your people'}.`;
  }
}

/** Carry out a rival's hostile plan. Returns true if something happened. */
export function executeHostile(state: GameState, id: RivalId, kind: HostileKind, target?: string) {
  const name = RIVALS[id].name;
  const defense = hallDefense(state);
  raiseFeud(state, id, FEUD_THEIR_MOVE);
  switch (kind) {
    case 'plant':
      state.rivals[id].theirSpy = true; // you only find out if you catch them
      return;
    case 'ambush': {
      const ms = state.missions.find((x) => x.id === target && !x.report);
      if (!ms) return;
      // the trip itself is sealed: they wait on the road home, and the homecoming settles it
      ms.ambush = id;
      addDispatch(state, 'rival', `${name} are waiting for your squad`, [`${name}'s people are watching the road home from ${ms.contract.region}. Squad ${ms.number} will have to fight past them.`]);
      return;
    }
    case 'theft': {
      if (chance(state, defense)) {
        addDispatch(state, 'rival', 'Thieves driven off', [`Your guards caught ${name}'s people at the back door of the stores and drove them off.`]);
        return;
      }
      const supplies = Math.min(state.supplies, randInt(state, 5, 12));
      const crowns = Math.min(Math.max(0, state.crowns), randInt(state, 25, 60));
      state.supplies -= supplies;
      if (crowns) spend(state, 'Theft', crowns);
      addDispatch(state, 'rival', 'Your stores were robbed', [`${name}'s people broke into the stores in the night. They took ${supplies} supplies and ${crowns} silver.`]);
      return;
    }
    case 'bribe': {
      const m = state.members.find((x) => x.id === target);
      if (!m || m.status !== 'idle' || m.loyalty >= 35) return;
      m.status = 'left';
      m.causeOfDeath = `Took money from ${name}`;
      m.loadout = { consumables: [] };
      const spare = state.items.find((i) => !living(state).some((x) => [x.loadout.weapon, x.loadout.armor, x.loadout.trinket, ...x.loadout.consumables].includes(i.uid)));
      if (spare) state.items = state.items.filter((i) => i !== spare);
      addDispatch(state, 'rival', `${m.name} sold you out`, [`${m.name} took ${name}'s money and left in the night${spare ? ', with something from the armory' : ''}.`]);
      return;
    }
    case 'arson': {
      if (chance(state, defense)) {
        addDispatch(state, 'rival', 'A fire put out', [`Your guards caught a man with a jar of oil at the workshop door. He works for ${name}.`]);
        return;
      }
      for (const k of Object.keys(state.materials) as (keyof GameState['materials'])[]) state.materials[k] = Math.floor(state.materials[k] / 2);
      state.craftQueue = [];
      if (state.construction) state.construction.progress = 0;
      spend(state, 'Repairs', 50);
      addDispatch(state, 'rival', 'Fire in the workshops', [`${name} set fire to your workshops. Half your materials are gone and the work in progress is lost. The repairs cost 50 silver.`]);
      return;
    }
    case 'murder': {
      const m = state.members.find((x) => x.id === target);
      if (!m || m.status === 'dead' || m.status === 'left' || m.status === 'mission') return;
      if (chance(state, defense)) {
        const g = guards(state)[0];
        if (g) g.health = clamp(g.health - 15, 5, 100);
        addDispatch(state, 'rival', 'A knife in the night', [`Someone came for ${m.name} in the night. ${g ? `${g.name} was on watch and fought them off, but was hurt.` : 'Your guards drove them off.'}`]);
        return;
      }
      m.health -= 60;
      if (m.health <= 0) {
        m.status = 'dead';
        m.health = 0;
        m.diedWeek = state.week;
        m.causeOfDeath = `Murdered by agents of ${name}`;
        mournLegend(state, m);
        addDispatch(state, 'rival', `${m.name} was murdered`, [
          `${m.name} was found dead in the alley behind the Copper Kettle. ${name} paid for it.`,
          // the roll of the dead, as the guildmaster chose in A Page in the Roll
          ...(state.flags.roll_names_hung ? [`Jory paints ${m.name}'s name on the board of the dead in the hall.`] : state.flags.roll_struck ? [`Jory strikes through ${m.name}'s page in the guild roll.`] : []),
        ]);
      } else {
        m.status = 'recovering';
        addDispatch(state, 'rival', `${m.name} was attacked`, [`${m.name} was stabbed on the way home and is badly hurt.`]);
      }
      return;
    }
  }
}

/** Weekly: feuds cool, spies are caught or lost, open war draws Heat. */
export function weeklyWar(state: GameState) {
  let atWar = false;
  for (const id of Object.keys(state.rivals) as RivalId[]) {
    const r = state.rivals[id];
    if (r.dormantUntil && state.week >= r.dormantUntil && !r.active && id === 'assay') {
      r.active = true;
      r.dormantUntil = undefined;
      setFeud(state, id, 40);
      addDispatch(state, 'rival', 'A new Master Assayer', ['The Treasury has appointed a new head of the Assay Office. She knows what happened to Plaice. The Office is back in business.']);
    }
    if (!r.active) continue;
    raiseFeud(state, id, feudDrift(state, id));
    if (feudStage(state, id) === 2) atWar = true;
    if (r.theirSpy && chance(state, spyCatch(state))) {
      r.theirSpy = false;
      raiseFeud(state, id, 5);
      addDispatch(state, 'rival', `A spy for ${RIVALS[id].name} caught`, ['A new cook had been reading your ledgers. Your people sent him away, so you stop losing Intel to them.']);
    }
    if (r.theirSpy) state.intel = Math.max(0, state.intel - 1);
    if (r.ourSpy) {
      if (chance(state, 0.04)) {
        r.ourSpy = false;
        raiseFeud(state, id, 8);
        addDispatch(state, 'rival', `Your spy in ${RIVALS[id].name} was found out`, ['You no longer get their plans each week.']);
      } else state.intel += 1;
    }
  }
  if (atWar) {
    state.heat = clamp(state.heat + 1, 0, 100);
    state.clocks.unrest = clamp(state.clocks.unrest + 0.2, 0, 100);
  }
}

/** Sweep the hall for spies (Intel). Finds any planted spy with a good chance. */
export function sweepForSpies(state: GameState): string | undefined {
  if (state.intel < SWEEP_COST) return `Needs ${SWEEP_COST} Intel`;
  state.intel -= SWEEP_COST;
  const found = (Object.keys(state.rivals) as RivalId[]).filter((id) => state.rivals[id].theirSpy && chance(state, 0.6 + level(state, 'den') * 0.1));
  for (const id of found) {
    state.rivals[id].theirSpy = false;
    raiseFeud(state, id, 5);
  }
  addDispatch(state, 'rival', 'The hall is searched', [
    found.length ? `You found ${found.length === 1 ? 'a spy' : 'spies'} working for ${found.map((id) => RIVALS[id].name).join(' and ')}, and sent them packing.` : 'Your people searched the hall and found no spies. There may be none.',
  ]);
  return undefined;
}

