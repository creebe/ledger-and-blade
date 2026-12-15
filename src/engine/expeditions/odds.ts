// The odds of an expedition, worked out by walking the plan many times.
//
// The trip itself is a pure function of its setup (`runExpedition`), so the
// estimate simply runs it over a fixed run of seeds and counts. That way it
// follows the real rules without a second model to keep in step.
//
// Two things keep it honest:
// - It never reads `state.rng` or the trip's real seed, so looking at the
//   odds can't change the game or give away how this trip will go.
// - It only uses the dangers the player knows. Each danger nobody has
//   confirmed is tried as every one of its candidates, and the odds are given
//   as a range across them, so a hidden danger can't leak through the numbers.
import type { Contract, GameState, Member, Mission, MissionEffect, OutcomeTier, TagId } from '../core/types';
import { clamp } from '../core/util';
import { runExpedition } from './dive';
import { delverOf } from './gear';
import { plannedWeeks, roadWeeks } from './prep';
import { bossBeaten } from './bosses';
import { tierOf } from './run';
import type { DiveSetup, ExpPlan } from './types';

/** Trips walked for each way the hidden dangers might turn out. */
export const ODDS_RUNS = 120;
/** At most this many trips in all: with several unknown dangers, each case gets fewer. */
export const ODDS_BUDGET = 480;
/** Each case gets at least this many, whatever the budget. */
const MIN_RUNS = 40;

const TIERS: OutcomeTier[] = ['Triumph', 'Success', 'Costly Success', 'Failure', 'Disaster'];

/** One way the unconfirmed dangers might turn out, and how the plan does against it. */
export interface OddsCase {
  /** what each unconfirmed danger is taken to be, in the order of `contract.hidden` (only the unrevealed ones) */
  assumed: TagId[];
  goal: number;
  death: number;
}

export interface ExpOdds {
  /** chance the job gets done: lowest and highest across what the unconfirmed dangers might be */
  goal: { min: number; max: number };
  /** chance at least one of the squad dies, the same way */
  death: { min: number; max: number };
  /** share of trips ending in each verdict, averaged over the cases */
  tiers: Record<OutcomeTier, number>;
  /** how the trips that failed went wrong, as shares of all trips, averaged over the cases */
  failed: { turnedBack: number; lost: number; shortOfGoal: number };
  /** each member's chance of dying, by id, averaged over the cases */
  memberDeath: Record<string, number>;
  /** one entry per way the unconfirmed dangers might turn out (a single entry when nothing is unconfirmed) */
  cases: OddsCase[];
  /** trips walked in all */
  runs: number;
}

/**
 * What a scene at the door has changed about a trip, or would change. Every
 * field is optional: an empty one is the trip as planned on the prep sheet.
 */
export interface TripChanges {
  /** dangers added on the road (a marsh road, say) */
  extraTags?: TagId[];
  /** multiplier on enemy strength */
  foeScale?: number;
  /** weeks added to the road out */
  delay?: number;
  /** what the squad will be told on the road */
  fieldLog?: string[];
  /** fatigue added to every member of the squad */
  fatigue?: number;
  /** a wound to one member of the squad: each member takes it on an equal share of the walks */
  wounds?: number;
}

/** The enemy strength after a door choice: the same sum the scene itself applies. */
export function doorFoeScale(prev: number | undefined, x: Pick<MissionEffect, 'chain' | 'difficulty'>): number {
  let f = prev ?? 1;
  // a better or worse start makes the whole trip's fights easier or harder
  if (x.chain) f = f * (1 + (x.chain - 1) * 0.6);
  if (x.difficulty) f = f * x.difficulty;
  return f;
}

/** True when a door choice's effect would change how the trip plays out, so its odds are worth showing. */
export function changesTrip(x: MissionEffect | undefined): boolean {
  return !!x && !!(x.tag || x.chain || x.difficulty || x.delay || x.fatigue || x.wounds);
}

/** Every way the unconfirmed dangers might turn out, as the tags the trip would face. */
function knownCases(c: Contract, extra: TagId[] = []): { tags: TagId[]; assumed: TagId[] }[] {
  let combos: { tags: TagId[]; assumed: TagId[] }[] = [{ tags: [...c.tags, ...extra], assumed: [] }];
  for (const h of c.hidden) {
    const next: typeof combos = [];
    for (const x of combos) {
      if (h.revealed) next.push({ tags: [...x.tags, h.trueTag], assumed: x.assumed });
      else for (const o of h.candidates) next.push({ tags: [...x.tags, o], assumed: [...x.assumed, o] });
    }
    combos = next;
  }
  return combos.map((x) => ({ ...x, tags: [...new Set(x.tags)] }));
}

// a fixed run of seeds, the same every time: odds for the same plan never wobble
const seedAt = (i: number) => {
  let h = Math.imul(i + 1, 0x9e3779b1) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return (h ^ (h >>> 13)) | 0 || 1;
};

/** The setup for one estimated trip: the world as the player sees it, the squad as it is now. */
function oddsSetup(s: GameState, c: Contract, squad: Member[], plan: ExpPlan, tags: TagId[], seed: number, ch: TripChanges = {}): DiveSetup {
  const road = roadWeeks(s, c);
  const setup: DiveSetup = {
    seed,
    site: c.expedition.site,
    length: c.expedition.length,
    goal: c.expedition.goal,
    tags,
    threat: c.threat,
    roadOut: road.out + (ch.delay ?? 0),
    roadBack: road.back,
    // the board shows a rival wants the job, so the estimate may know it too
    rivalAhead: c.contestedBy && s.rivals[c.contestedBy]?.active ? c.contestedBy : undefined,
    bossBeaten: bossBeaten(s, c.expedition.site) || undefined,
    foeScale: ch.foeScale ?? 1,
    fieldLog: [...(ch.fieldLog ?? [])],
    plan,
    squad: squad.map((m) => delverOf(s, m)),
  };
  if (ch.fatigue) for (const d of setup.squad) d.fatigue = clamp(d.fatigue + ch.fatigue, 0, 100);
  return setup;
}

/** One setup per member who might take the wound (the same sum as the scene's), or the setup alone. */
function woundVariants(base: DiveSetup, wounds: number | undefined): DiveSetup[] {
  if (!wounds || !base.squad.length) return [base];
  return base.squad.map((_, i) => ({ ...base, squad: base.squad.map((d, j) => (j === i ? { ...d, health: Math.max(10, d.health - wounds) } : d)) }));
}

/** A worked-out estimate, kept by what went into it: the same plan and squad never walk twice. */
const CACHE = new Map<string, ExpOdds>();
const CACHE_MAX = 60;

/**
 * An estimate worked out a slice at a time, so a screen can spread it over
 * several frames and stay responsive. Call `step` until it returns true, then
 * read `result`. A plan already worked out is done at once.
 */
export interface OddsRunner {
  /** what went into the estimate: equal keys give equal odds */
  key: string;
  done: boolean;
  /** walk up to this many more trips; true once the estimate is complete */
  step(trips: number): boolean;
  result(): ExpOdds | undefined;
}

/**
 * The odds of a plan on a contract, from many walks of the trip. Doesn't
 * change the state. Door scenes and road ambushes aren't counted: nobody knows
 * about them until the squad is at the door.
 */
export function oddsRunner(s: GameState, c: Contract, plan: ExpPlan, runs = ODDS_RUNS, changes: TripChanges = {}): OddsRunner {
  const squad = plan.squad.map((id) => s.members.find((m) => m.id === id)).filter((m): m is Member => !!m && m.status !== 'dead' && m.status !== 'left');
  const cases = knownCases(c, changes.extraTags);
  const per0 = Math.max(Math.min(runs, MIN_RUNS), Math.min(runs, Math.floor(ODDS_BUDGET / cases.length)));
  // with a wound to share out, every member takes it on exactly the same number of walks
  const per = changes.wounds && squad.length > 1 && per0 >= squad.length ? per0 - (per0 % squad.length) : per0;
  // the frozen squad doesn't depend on the seed: build each case's setup once,
  // on a copy of the plan so a caller changing theirs mid-estimate can't mix two plans
  const frozen = JSON.parse(JSON.stringify(plan)) as ExpPlan;
  const bases = squad.length ? cases.map((k) => woundVariants(oddsSetup(s, c, squad, frozen, k.tags, 1, changes), changes.wounds)) : [];
  // the assumed tags go in too: two contracts can face the same tags while labelling the cases differently
  const key = JSON.stringify([per, cases.map((k) => k.assumed), bases]);
  const cached = CACHE.get(key);
  if (!squad.length || cached) return { key, done: true, step: () => true, result: () => cached };

  const tiers = Object.fromEntries(TIERS.map((t) => [t, 0])) as Record<OutcomeTier, number>;
  tiers.Withdrawn = 0;
  const failed = { turnedBack: 0, lost: 0, shortOfGoal: 0 };
  const memberDeath: Record<string, number> = Object.fromEntries(squad.map((m) => [m.id, 0]));
  const goals = cases.map(() => 0);
  const deaths = cases.map(() => 0);
  const total = per * cases.length;
  let next = 0;
  let odds: ExpOdds | undefined;

  const finish = () => {
    const out: OddsCase[] = cases.map((k, j) => ({ assumed: k.assumed, goal: goals[j] / per, death: deaths[j] / per }));
    for (const t of Object.keys(tiers) as OutcomeTier[]) tiers[t] /= total;
    failed.turnedBack /= total;
    failed.lost /= total;
    failed.shortOfGoal /= total;
    for (const id of Object.keys(memberDeath)) memberDeath[id] /= total;
    const span = (f: (x: OddsCase) => number) => ({ min: Math.min(...out.map(f)), max: Math.max(...out.map(f)) });
    odds = { goal: span((x) => x.goal), death: span((x) => x.death), tiers, failed, memberDeath, cases: out, runs: total };
    if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value as string);
    CACHE.set(key, Object.freeze(odds));
  };

  const runner: OddsRunner = {
    key,
    done: false,
    step(trips: number) {
      if (runner.done) return true;
      const stop = Math.min(total, next + Math.max(1, trips));
      for (; next < stop; next++) {
        const j = Math.floor(next / per);
        const i = next % per;
        const vs = bases[j];
        const res = runExpedition({ ...vs[i % vs.length], seed: seedAt(i) }, { quiet: true });
        if (res.goalMet) goals[j]++;
        else if (res.outcome === 'lost') failed.lost++;
        else if (res.outcome === 'retreated') failed.turnedBack++;
        else failed.shortOfGoal++;
        if (res.members.some((o) => o.died)) deaths[j]++;
        for (const o of res.members) if (o.died) memberDeath[o.id] = (memberDeath[o.id] ?? 0) + 1;
        tiers[tierOf(res)]++;
      }
      if (next >= total) {
        finish();
        runner.done = true;
      }
      return runner.done;
    },
    result: () => odds,
  };
  return runner;
}

/** The whole estimate at once. See `oddsRunner`. */
export function expeditionOdds(s: GameState, c: Contract, plan: ExpPlan, runs = ODDS_RUNS): ExpOdds | undefined {
  const r = oddsRunner(s, c, plan, runs);
  while (!r.step(ODDS_BUDGET));
  return r.result();
}

/**
 * What a squad at the door faces now: the changes earlier door choices made,
 * plus `effect` if given (a choice the player hasn't made yet). Reads the
 * mission as it stands and never touches `state.rng`.
 */
export function doorChanges(s: GameState, ms: Mission, effect?: MissionEffect, log?: string): TripChanges {
  const c = ms.contract;
  const x = effect ?? {};
  const extra = [...(ms.extraTags ?? [])];
  if (x.tag && !c.tags.includes(x.tag) && !extra.includes(x.tag)) extra.push(x.tag);
  return {
    extraTags: extra,
    foeScale: doorFoeScale(ms.foeScale, x),
    delay: Math.max(0, ms.plannedWeeks - plannedWeeks(s, c)) + (x.delay ?? 0),
    fieldLog: [...(ms.fieldLog ?? []), ...(log ? [log] : [])],
    fatigue: x.fatigue,
    wounds: x.wounds,
  };
}

/** The odds of a squad that has been sent but hasn't left, with a door choice's effect if given. See `doorChanges`. */
export function doorOddsRunner(s: GameState, ms: Mission, effect?: MissionEffect, log?: string, runs = ODDS_RUNS): OddsRunner {
  return oddsRunner(s, ms.contract, ms.plan, runs, doorChanges(s, ms, effect, log));
}

/** The whole door estimate at once. See `doorOddsRunner`. */
export function doorOdds(s: GameState, ms: Mission, effect?: MissionEffect, log?: string, runs = ODDS_RUNS): ExpOdds | undefined {
  const r = doorOddsRunner(s, ms, effect, log, runs);
  while (!r.step(ODDS_BUDGET));
  return r.result();
}
