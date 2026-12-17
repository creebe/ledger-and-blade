// Preparing an expedition: the squad and its ranks, the pack and the standing
// orders. Blocks say why a plan can't go; warnings say what will hurt.
import { PROFESSIONS } from '../data/professions';
import { REGIONS, RIVALS } from '../data/factions';
import { contestedFeud } from '../core/tuning';
import { level, tripWeeks } from '../economy/buildings';
import { supplyPrice } from '../economy/market';
import type { Contract, GameState, Member } from '../core/types';
import { living, loanStillDue } from '../core/util';
import { laidUp } from '../people/health';
import { DELVER_PROFS, GOODS, LENGTHS, MONSTERS, SITES, SUPPLIES, SUPPLY_IDS, ZONES, routeOf, type RouteStep } from './data/content';
import { delverMaxHp } from './dive';
import { bossBeaten, bossBusy } from './bosses';
import { EXP_TUNING as T } from './tuning';
import type { ExpPlan, PostingInfo, StandingOrders, SupplyId, ZoneId } from './types';

export const DEFAULT_ORDERS: StandingOrders = { retreat: 'steady', healFirst: 'worst', wanderers: 'avoid', camp: 'sites', consumables: 'sparingly' };

export const slotsFor = (id: SupplyId, n: number) => Math.ceil(n / SUPPLIES[id].perSlot);
export const packSlots = (pack: Partial<Record<SupplyId, number>>) => SUPPLY_IDS.reduce((s, k) => s + slotsFor(k, pack[k] ?? 0), 0);

/** How many of a supply the guild has at home. Food is the guild's supplies. */
export const stockOf = (s: GameState, id: SupplyId) => (id === 'food' ? s.supplies : (s.stores?.[id] ?? 0));
/** The price of one more of a supply. */
export const supplyUnitPrice = (s: GameState, id: SupplyId) => (id === 'food' ? supplyPrice(s) : SUPPLIES[id].price);

/** What packing this would cost beyond what's at home. */
export function packCost(s: GameState, pack: Partial<Record<SupplyId, number>>) {
  return Math.ceil(SUPPLY_IDS.reduce((t, k) => t + Math.max(0, (pack[k] ?? 0) - stockOf(s, k)) * supplyUnitPrice(s, k), 0));
}

/** Squads out at once: two, or three with a Muster room. */
export const squadLimit = (s: GameState) => (level(s, 'muster') >= 1 ? T.squadsMuster : T.squads);
/** Squads away now, those still in the yard included. */
export const squadsOut = (s: GameState) => s.missions.filter((m) => !m.report || m.returnWeek > s.week).length;

/** Smallest and largest squad a contract takes, in a dive of at most four ranks. */
export function squadSize(c: Contract): { min: number; max: number } {
  // a lone member in a four-rank dive is nearly always lost: two at least
  const max = Math.max(2, Math.min(4, c.maxSquad));
  return { min: Math.min(max, Math.max(2, c.minSquad)), max };
}

/** Weeks on the road there and back. */
export function roadWeeks(s: GameState, c: Contract) {
  const travel = REGIONS[SITES[c.expedition.site].region]?.travel ?? 0;
  return tripWeeks(s, travel);
}

/** How long the trip should take, road included, if nothing sends them home early. */
export function plannedWeeks(s: GameState, c: Contract) {
  const r = roadWeeks(s, c);
  return r.out + LENGTHS[c.expedition.length].weeks + r.back;
}

/** The route the contract takes, room by room. */
export const contractRoute = (c: Contract): RouteStep[] => routeOf(c.expedition.site, c.expedition.length, c.expedition.goal);

/** Why this member can't go, if they can't. */
export function memberBlocked(s: GameState, m: Member): string | undefined {
  const first = m.name.split(' ')[0];
  if (m.status === 'mission') return `${first} is already away.`;
  if (m.status !== 'idle' && m.status !== 'recovering') return `${first} is not with the guild.`;
  if (m.fever) return `${first} is in bed with the Sink fever for ${m.fever.weeks === 1 ? 'another week' : `${m.fever.weeks} more weeks`}.`;
  const lay = laidUp(s, m);
  if (lay) return `${first} is too badly hurt to go (health ${m.health}) and is resting. They'll be fit ${lay.weeks === 1 ? 'next week' : `in ${lay.weeks} weeks`}.`;
  return undefined;
}

/** Why a plan can't go, if it can't. */
/**
 * Where a job called back at the door is remembered (in `eventWeeks`, so saves keep their shape): it can't
 * go out again the same week, or a player could call back and resend it until a door scene they like comes up.
 */
export const calledBackKey = (contractId: string) => `called_back:${contractId}`;

export function planBlocked(s: GameState, c: Contract, plan: ExpPlan): string | undefined {
  if (s.gameOver) return 'The guild is closed.';
  if (!s.board.some((x) => x.id === c.id)) return 'That contract is no longer on the board.';
  if (s.eventWeeks[calledBackKey(c.id)] === s.week)
    return c.expiresWeek <= s.week
      ? "You called a squad back from this job at the door this week. It expires at the end of this week, so it can't go out again."
      : 'You called a squad back from this job at the door this week. It can go out again next week.';
  const out = squadsOut(s);
  if (out >= squadLimit(s)) return squadLimit(s) < T.squadsMuster ? `${out} squads are already out, and the hall can send no more. A Muster room would let a third go.` : `${out} squads are already out, which is all the hall can send.`;
  const size = squadSize(c);
  if (plan.squad.length < size.min) return `This job needs at least ${size.min} people.`;
  if (plan.squad.length > size.max) return `This job takes at most ${size.max} people.`;
  if (new Set(plan.squad).size !== plan.squad.length) return 'Each member can only take one position.';
  for (const id of plan.squad) {
    const m = s.members.find((x) => x.id === id);
    if (!m) return 'One of the squad is no longer with the guild.';
    const why = memberBlocked(s, m);
    if (why) return why;
  }
  const boss = SITES[c.expedition.site].boss;
  if (boss && contractRoute(c).includes('boss') && !bossBeaten(s, c.expedition.site) && bossBusy(s, c.expedition.site))
    return `A squad is already on its way to ${MONSTERS[boss.monster].name}.`;
  if (packSlots(plan.pack) > T.packSlots) return `The pack holds ${T.packSlots} slots.`;
  const cost = packCost(s, plan.pack);
  if (cost > 0 && cost > s.crowns) return `Packing this means buying ${cost} silver of supplies, and the guild has ${s.crowns}.`;
  return undefined;
}

/** The dark rooms on a route (each one burns a flask of oil). */
function darkRooms(steps: RouteStep[], c: Contract) {
  const tagDark = [...c.tags, ...c.hidden.filter((h) => h.revealed).map((h) => h.trueTag)].some((t) => t === 'dark' || t === 'night');
  return steps.filter((x, i) => {
    const z = (x === 'boss' ? (SITES[c.expedition.site].boss?.zone ?? steps[i - 1]) : x === 'camp' ? steps[i - 1] : x) as ZoneId;
    return i > 0 && x !== 'camp' && (ZONES[z].dark || tagDark);
  }).length;
}

/** Meals a route will want. */
export const routeMeals = (steps: RouteStep[]) => Math.floor(steps.length / T.mealEvery) + steps.filter((x) => x === 'camp').length;

/** Things worth knowing before setting out. Each is a plain warning, not a block. */
export function planWarnings(s: GameState, c: Contract, plan: ExpPlan): string[] {
  const w: string[] = [];
  const steps = contractRoute(c);
  const squad = plan.squad.map((id) => s.members.find((m) => m.id === id)).filter(Boolean) as Member[];
  const meals = routeMeals(steps);
  const dark = darkRooms(steps, c);
  if ((plan.pack.food ?? 0) < meals) w.push(`About ${meals} meals on this route, and ${plan.pack.food ?? 0} packed.`);
  if (dark && (plan.pack.oil ?? 0) < dark) w.push(`About ${dark} dark rooms, and oil for ${plan.pack.oil ?? 0}.`);
  if (!(plan.pack.tools ?? 0) && !squad.some((m) => m.profession === 'infiltrator')) w.push('No tools and no Infiltrator: traps and strongboxes will be a problem.');
  if (squad.some((m) => m.profession === 'arcanist') && !(plan.pack.reagents ?? 0)) w.push('No reagents: the Arcanist will cast from their own blood.');
  squad.forEach((m, i) => {
    const first = m.name.split(' ')[0];
    const ranks = DELVER_PROFS[m.profession].ranks;
    if (!ranks.includes(i + 1)) w.push(`${first} is ${/^[AEIOU]/.test(PROFESSIONS[m.profession].name) ? 'an' : 'a'} ${PROFESSIONS[m.profession].name} in position ${i + 1}. They work best from position ${ranks.join(' or ')}.`);
    if (m.health < 60) w.push(`${first} is still hurt (health ${m.health}).`);
    if (m.fatigue >= T.fatigue.tired) w.push(`${first} is ${m.fatigue >= T.fatigue.spent ? 'worn out' : 'tired'} before they start (fatigue ${m.fatigue}). If they go down tired, they're likelier to die.`);
    const nextTh = T.exposure.thresholds.find((t) => t > (m.exposure ?? 0));
    if (nextTh && (m.exposure ?? 0) >= nextTh - 12 && steps.some((x) => x === 'sink' || (x !== 'camp' && x !== 'boss' && !!ZONES[x].exposure)))
      w.push(`${first} is close to a Sink change (Exposure ${m.exposure} of ${nextTh}). If they're rested they'll run the Sink fever first. If they're worn out, it takes at once.`);
  });
  if (!squad.some((m) => m.profession === 'chaplain') && !(plan.pack.bandages ?? 0)) w.push('There is no Chaplain in the squad and no bandages in the pack.');
  if (steps.includes('sink') && (plan.pack.masks ?? 0) < squad.length) w.push(`The Sink is on the route, and there are ${plan.pack.masks ?? 0} wet masks for ${squad.length} people.`);
  const loan = s.loans[0];
  const weeks = plannedWeeks(s, c);
  if (loan && loanStillDue(loan) > 0 && loan.dueWeek < s.week + weeks) w.push(`A loan payment of ${loanStillDue(loan)} falls due while they're away. If the money at home is short, the lender waits for the squad.`);
  if (c.story) w.push('This is story work. If the squad turns back or is lost, the job fails, and the story goes on without it.');
  if (c.expedition.site === 'pellam' && c.expedition.length === 'long' && squad.length && squad.every((m) => m.level <= 2))
    w.push('This is the deepest route in Old Pellam, and nobody in this squad is past level 2. Squads this green often don\'t come back from the College Sink.');
  else if (steps.includes('boss') && !bossBeaten(s, c.expedition.site) && squad.length && squad.every((m) => m.level <= 2)) {
    const boss = SITES[c.expedition.site].boss;
    if (boss) w.push(`This route ends with ${MONSTERS[boss.monster].name}, and nobody in this squad is past level 2. Squads this green often don't come back.`);
  }
  if (c.contestedBy)
    w.push(`${RIVALS[c.contestedBy].name} want this job too. If their crew goes in first, there will be fewer fights at the start and thinner finds. They'll take it badly if your squad finishes the job, and the feud with them rises by ${contestedFeud(s.week)}.`);
  return w;
}

/** A sensible starting plan: the healthiest squad in sensible ranks, and a pack for the route. */
export function suggestPlan(s: GameState, c: Contract, orders: StandingOrders = s.delve?.lastPlan?.orders ?? DEFAULT_ORDERS): ExpPlan {
  const alive = living(s).filter((m) => !memberBlocked(s, m));
  const score = (m: Member) => m.health / 100 - m.fatigue / 150 - (m.exposure ?? 0) / 300 + m.level * 0.1;
  const byProf = (p: Member['profession']) => alive.filter((m) => m.profession === p).sort((a, b) => score(b) - score(a));
  const size = squadSize(c);
  const picked: Member[] = [];
  const people = c.tags.includes('urban') || ['varrow', 'anselm'].includes(c.expedition.site);
  const want: Member['profession'][][] = [
    ['vanguard', 'skirmisher', 'infiltrator'],
    ['skirmisher', 'vanguard', 'infiltrator', 'scout'],
    people ? ['envoy', 'chaplain', 'marksman', 'scout'] : ['chaplain', 'marksman', 'scout', 'envoy'],
    ['arcanist', 'marksman', 'chaplain', 'scout', 'envoy'],
  ];
  for (const opts of want) {
    if (picked.length >= size.max) break;
    const m = opts.flatMap((p) => byProf(p)).find((x) => !picked.includes(x));
    if (m) picked.push(m);
  }
  for (const m of [...alive].sort((a, b) => score(b) - score(a))) if (picked.length < size.max && !picked.includes(m)) picked.push(m);
  // keep the ranks sensible: front-liners first, casters last
  const rankPref: Record<Member['profession'], number> = { vanguard: 0, skirmisher: 1, infiltrator: 2, scout: 3, chaplain: 4, envoy: 5, marksman: 6, arcanist: 7 };
  picked.sort((a, b) => rankPref[a.profession] - rankPref[b.profession]);
  const steps = contractRoute(c);
  const long = c.expedition.length === 'long';
  const pack: Partial<Record<SupplyId, number>> = {
    food: routeMeals(steps) + 1,
    oil: darkRooms(steps, c) ? darkRooms(steps, c) + 2 : 0,
    bandages: c.expedition.length === 'short' ? 3 : 6,
    tools: picked.some((m) => m.profession === 'infiltrator') ? 0 : long ? 4 : 2,
    reagents: picked.some((m) => m.profession === 'arcanist') ? (long ? 6 : 3) : 0,
    masks: steps.includes('sink') ? Math.min(4, picked.length) : 0,
    draughts: long ? 2 : 1,
  };
  // trim to fit the pack, least important first
  const trim: SupplyId[] = ['masks', 'draughts', 'tools', 'reagents', 'bandages', 'oil', 'food'];
  for (const k of trim) while (packSlots(pack) > T.packSlots && (pack[k] ?? 0) > 0) pack[k] = (pack[k] ?? 0) - 1;
  return { squad: picked.map((m) => m.id), pack, orders: { ...orders } };
}

/** The plan the prep sheet opens with: the last squad sent, if they can all go again, or else a suggested one. */
export function openingPlan(s: GameState, c: Contract): ExpPlan {
  const sug = suggestPlan(s, c);
  const lp = s.delve?.lastPlan;
  const size = squadSize(c);
  if (lp && lp.squad.length >= size.min && lp.squad.length <= size.max && lp.squad.every((id) => { const m = s.members.find((x) => x.id === id); return m && !memberBlocked(s, m); }))
    return { squad: [...lp.squad], pack: sug.pack, orders: { ...lp.orders } };
  return sug;
}

export { delverMaxHp };

/** What the job asks, in a line: "Bring back 2 Assay seals". */
export function goalText(c: Contract): string {
  const g = c.expedition.goal;
  const site = SITES[c.expedition.site];
  if (g.kind === 'reach') return `Reach ${ZONES[g.zone].name} and come back`;
  if (g.kind === 'bring') return `Bring back ${g.count === 1 ? GOODS[g.good].one : `${g.count} ${GOODS[g.good].many}`}`;
  if (g.kind === 'kill') return MONSTERS[g.monster].boss ? (site.boss?.monster === g.monster ? site.boss.goalText : `Kill ${MONSTERS[g.monster].name}`) : `Kill ${g.count === 1 ? `a ${MONSTERS[g.monster].name.toLowerCase()}` : `${g.count} ${MONSTERS[g.monster].plural}`}`;
  if (site.goals) return c.expedition.length === 'long' && site.deep && g.kind === 'complete' ? site.deep : site.goals[c.expedition.length];
  return `See the job through in ${site.name}`;
}

/** A posting as the board shows it. */
export function postingInfo(s: GameState, c: Contract): PostingInfo {
  const site = SITES[c.expedition.site];
  const zones = [...new Set(contractRoute(c).filter((x): x is ZoneId => x !== 'camp' && x !== 'boss'))];
  return { site: site.id, siteName: site.name, zones, length: c.expedition.length, weeks: plannedWeeks(s, c), goal: c.expedition.goal, goalText: goalText(c), patron: c.patron };
}
