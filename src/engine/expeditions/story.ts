// Story lines on a trip: which of the lines in data/lines-story.ts this trip
// carries, chosen from the facts and the world when it is sealed. The choice is
// made here, outside the dive, and uses no random draws: a hash of the trip's
// seed picks among the lines that fit. The dive only writes them in.
import type { GameState } from '../core/types';
import { feudStage } from '../rivals/war';
import { STORY_LINES, STORY_POINTS, type StoryLineDef, type StoryPoint } from './data/lines-story';
import type { DiveStoryLines, SiteId } from './types';

/** How many encounter lines a trip carries at most: the dive uses the first that fits the first group met. */
const MAX_ENCOUNTER = 6;

const spin = (seed: number, salt: number) => {
  let h = Math.imul((seed | 0) ^ Math.imul(salt + 1, 0x9e3779b1), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};

const idHash = (id: string) => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) | 0;
  return h;
};

/**
 * A line that fits is offered on about half of trips, so a guild that walks the
 * same streets every week reads the same line on some trips only. Encounter
 * lines are rare enough already and are always offered.
 */
const offered = (l: StoryLineDef, seed: number) => l.at === 'encounter' || spin(seed, idHash(l.id)) % 2 === 0;

/** Whether a story line fits this trip and the world as it is now. */
export function storyLineFits(s: GameState, site: SiteId, l: StoryLineDef): boolean {
  // facts first, so the story checker sees every fact read on every trip
  const facts = l.facts.map((f) => !!s.flags[f]);
  const nots = (l.not ?? []).map((f) => !!s.flags[f]);
  if (facts.some((x) => !x) || nots.some((x) => x)) return false;
  if (l.sites && !l.sites.includes(site)) return false;
  if (l.bossBeaten && !(s.delve?.bossesBeaten ?? []).includes(l.bossBeaten)) return false;
  if (l.feud && (!s.rivals[l.feud.rival]?.active || feudStage(s, l.feud.rival) < l.feud.stage)) return false;
  if (l.unrest !== undefined && (s.clocks.unrest ?? 0) < l.unrest) return false;
  if (l.after && s.eventWeeks[l.after] === undefined) return false;
  if (l.before && s.eventWeeks[l.before] !== undefined) return false;
  if (l.alive?.some((n) => s.npcs[n]?.status !== 'alive')) return false;
  if (l.dead?.some((n) => s.npcs[n]?.status !== 'dead')) return false;
  return true;
}

/** The story lines a trip carries: one for each point that has a line that fits and is offered, and a short list for the first encounter. */
export function chooseStoryLines(s: GameState, site: SiteId, seed: number): DiveStoryLines | undefined {
  const fits = STORY_LINES.filter((l) => storyLineFits(s, site, l) && offered(l, seed));
  if (!fits.length) return undefined;
  const out: DiveStoryLines = {};
  STORY_POINTS.forEach((at: StoryPoint, i) => {
    const xs = fits.filter((l) => l.at === at);
    if (!xs.length) return;
    // rotate the list by the seed, so trips with the same facts read differently
    const k = spin(seed, i) % xs.length;
    const turned = [...xs.slice(k), ...xs.slice(0, k)].map((l) => l.id);
    if (at === 'encounter') out.encounter = turned.slice(0, MAX_ENCOUNTER);
    else out[at] = turned[0];
  });
  return out;
}
