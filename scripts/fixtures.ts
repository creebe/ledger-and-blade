// Late-week fixtures for tests and the story checker (docs/design/ARC.md §9, "Reaching late weeks in tests").
// A seeded careful bot plays a real game to the week asked for; the state is built at test
// time, deterministically, and cached. Each call returns a fresh copy the caller may change.
//
// Random bots never lobby, so left alone the Council almost always sells. The fixtures after
// the vote are therefore built per answer: in the week of the vote every voting seat-holder is
// put on that answer, and the Council's own resolution then applies it (facts, clocks, seats).
//
//   fixture26()            start of week 26, before Half a Year
//   fixtureBeforeVote()    start of week 72: the Crown's Answer is posted and not yet voted
//   fixtureAfterAnswer(a)  start of week 73, with answer `a` passed
//   fixture96(a)           start of week 96, with answer `a` passed
//
// Later act PRs add week 97 (one per side) and week 144 (one per chain outcome and bloc layout).
import { advanceWeek, newGame, type AnswerId, type GameState } from '../src/engine';
import { botTurn, resolvePending, type BotOpts } from './sim';

const BOT: BotOpts = { minChance: 0.5, prep: 'good' };
/** Seeds tried in order; the first game that is still running at the week asked for is used. */
const SEEDS = [1000, 8919, 16838, 24757, 32676, 40595, 48514, 56433, 64352, 72271, 80190, 88109];

/** In the week of the vote, put every voting seat-holder on `answer` (also used by scripts/arc-sim.ts). */
export function forceAnswer(s: GameState, answer?: AnswerId) {
  const q = s.council.question;
  if (!answer || !q || s.week !== q.voteWeek) return;
  for (const h of Object.keys(q.positions) as (keyof typeof q.positions)[]) if (q.positions[h] !== 'abstain') q.positions[h] = answer;
  q.follows = [];
}

/** Play one seed to the start of `week`, or return undefined if the guild falls first. */
function play(seed: number, week: number, answer?: AnswerId): GameState | undefined {
  const s = newGame(seed);
  while (s.week < week && !s.gameOver) {
    forceAnswer(s, answer);
    botTurn(s, BOT);
    advanceWeek(s);
  }
  // leave the state with nothing waiting to be answered, as a test would find it
  if (s.gameOver) return undefined;
  resolvePending(s, BOT);
  return s.week === week ? s : undefined;
}

const cache = new Map<string, string>();

/** A deterministic state at the start of `week`, with the given answer forced at the vote. */
export function fixtureAt(week: number, answer?: AnswerId, survivesTo?: number): GameState {
  const key = `${week}:${answer ?? ''}:${survivesTo ?? ''}`;
  let json = cache.get(key);
  if (!json) {
    let s: GameState | undefined;
    // survivesTo: only a seed whose game also lasts to that week, for a test that plays on from the fixture
    for (const seed of SEEDS) if ((!survivesTo || play(seed, survivesTo, answer)) && (s = play(seed, week, answer))) break;
    if (!s) throw new Error(`No fixture seed survives to week ${week}`);
    json = JSON.stringify(s);
    cache.set(key, json);
  }
  return JSON.parse(json) as GameState;
}

export const fixture26 = () => fixtureAt(26);
export const fixtureBeforeVote = () => fixtureAt(72);
export const fixtureAfterAnswer = (a: AnswerId) => fixtureAt(73, a);
export const fixture96 = (a: AnswerId) => fixtureAt(96, a);
