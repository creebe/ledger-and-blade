// Story lines on expeditions (src/engine/expeditions/story.ts and
// data/lines-story.ts): they are extra lines only, and must never change a draw
// or an outcome.
import { describe, expect, it } from 'vitest';
import { buildSetup, dispatchExpedition, expeditionLog, migrateSave, newGame, resolveEvent, runExpedition, SAVE_VERSION, SITE_IDS, suggestPlan, type GameState, type Mission } from '../src/engine';
import { CONTRACT_TEMPLATES } from '../src/engine/data/contracts';
import { generateContract } from '../src/engine/economy/board';
import { FACTS, type FactId } from '../src/engine/data/facts';
import { STORY_LINES, type StoryLineDef } from '../src/engine/expeditions/data/lines-story';
import { chooseStoryLines, storyLineFits } from '../src/engine/expeditions/story';
import type { DiveSetup, LogLine, SiteId } from '../src/engine/expeditions/types';

const clearEvents = (s: GameState) => {
  while (s.pendingEvents.length) resolveEvent(s, s.pendingEvents[0].uid, 0);
};

/** A world where this line fits. */
function worldFor(l: StoryLineDef, seed = 1): GameState {
  const s = newGame(seed);
  clearEvents(s);
  for (const f of l.facts) s.flags[f] = true;
  if (l.bossBeaten) s.delve.bossesBeaten.push(l.bossBeaten);
  if (l.feud) Object.assign(s.rivals[l.feud.rival], { active: true, feud: 100, stage: 2 });
  if (l.unrest !== undefined) s.clocks.unrest = 100;
  if (l.after) s.eventWeeks[l.after] = 1;
  if (l.before) delete s.eventWeeks[l.before];
  for (const n of l.alive ?? []) s.npcs[n].status = 'alive';
  for (const n of l.dead ?? []) s.npcs[n].status = 'dead';
  return s;
}

/** A world with as many story facts true as can be at once, and every condition met. */
function busyWorld(seed: number): GameState {
  const s = newGame(seed);
  clearEvents(s);
  const facts: FactId[] = ['silver_delivered', 'fenn_ally', 'riot_fed', 'dagny_contact', 'weights_exposed', 'ansel_freed', 'ostranders_open', 'met_oda', 'pask_deal', 'assay_licensed', 'assay_active', 'salts_delivered', 'college_tests', 'tapestry_sold', 'aske_plate_lost', 'ninth_active', 'mayne_q_ford', 'hobbs_share', 'bank_paid_loan', 'vets_pensions_lost', 'orme_dyer_plan', 'coop_stood'];
  for (const f of facts) s.flags[f] = true;
  s.delve.bossesBeaten.push('pellam', 'drovers');
  Object.assign(s.rivals.hobbs, { active: true, feud: 100, stage: 2 });
  s.clocks.unrest = 80;
  return s;
}

function setupAt(s: GameState, site: SiteId, length: 'short' | 'medium' | 'long', seed: number): DiveSetup | undefined {
  const tpl = CONTRACT_TEMPLATES.find((t) => (t.expedition?.site ?? t.regions[0]) === site && !t.story && (t.expedition?.length ?? length) === length) ?? CONTRACT_TEMPLATES.find((t) => (t.expedition?.site ?? t.regions[0]) === site && !t.story);
  if (!tpl) return undefined;
  const c = generateContract(s, tpl);
  const ms = { contract: c, plan: suggestPlan(s, c), plannedWeeks: 6, setup: { seed } } as unknown as Mission;
  return buildSetup(s, ms);
}

const storyTexts = new Set<string>();
const isStory = (l: LogLine, setup: DiveSetup) => {
  const ids = [setup.storyLines?.setout, setup.storyLines?.arrive, setup.storyLines?.home, ...(setup.storyLines?.encounter ?? [])].filter(Boolean);
  return STORY_LINES.filter((d) => ids.includes(d.id)).some((d) => new RegExp('^' + d.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{a\}|\{p\}/g, '.+') + '$', 'i').test(l.text));
};
const plain = (l: LogLine) => ({ kind: l.kind, text: l.text, week: l.week, room: l.room, zone: l.zone, squad: l.squad, enemies: l.enemies, big: l.big, note: l.note });

describe('story lines on expeditions', () => {
  it('change no draw and no outcome: the log without them is the log of a trip that never had them', () => {
    let written = 0;
    for (const site of SITE_IDS) {
      for (let seed = 0; seed < 24; seed++) {
        const s = busyWorld(300 + seed);
        const setup = setupAt(s, site, (['short', 'medium', 'long'] as const)[seed % 3], 9000 + seed * 31);
        if (!setup) continue;
        expect(setup.storyLines).toBeDefined();
        const withLines = runExpedition(setup);
        const without = runExpedition({ ...setup, storyLines: undefined });
        // everything but the log is the same
        expect({ ...withLines, log: [] }).toEqual({ ...without, log: [] });
        // and the log is the same once the story lines are taken out
        const extra = withLines.log.filter((l) => isStory(l, setup));
        written += extra.length;
        for (const l of extra) storyTexts.add(l.text);
        expect(withLines.log.filter((l) => !isStory(l, setup)).map(plain)).toEqual(without.log.map(plain));
        expect(withLines.log.length - without.log.length).toBe(extra.length);
        // the odds estimate (quiet) sees no difference at all
        expect(runExpedition(setup, { quiet: true })).toEqual(runExpedition({ ...setup, storyLines: undefined }, { quiet: true }));
        // the last line is still the trip's own last line
        expect(withLines.log[withLines.log.length - 1].text).toBe(without.log[without.log.length - 1].text);
      }
    }
    expect(written).toBeGreaterThan(100);
    for (const t of storyTexts) expect(t).not.toMatch(/\{|undefined|NaN/);
  });

  it('every line is tied to a registered fact, and every line can be chosen', () => {
    const ids = new Set<string>();
    for (const l of STORY_LINES) {
      expect(ids.has(l.id), `duplicate id ${l.id}`).toBe(false);
      ids.add(l.id);
      expect(l.facts.length, l.id).toBeGreaterThan(0);
      for (const f of [...l.facts, ...(l.not ?? [])]) expect(f in FACTS, `${l.id}: ${f}`).toBe(true);
      if (l.at === 'encounter') expect(l.meets?.length, `${l.id} names who it meets`).toBeGreaterThan(0);
      const site = l.sites?.[0] ?? 'pellam';
      const s = worldFor(l);
      expect(storyLineFits(s, site, l), l.id).toBe(true);
      // some seed picks it
      let picked = false;
      for (let seed = 0; seed < 400 && !picked; seed++) {
        const c = chooseStoryLines(s, site, seed);
        picked = [c?.setout, c?.arrive, c?.home, ...(c?.encounter ?? [])].includes(l.id);
      }
      expect(picked, l.id).toBe(true);
    }
    expect(STORY_LINES.length).toBeGreaterThanOrEqual(40);
    expect(STORY_LINES.length).toBeLessThanOrEqual(60);
  });

  it('a line needs all its facts and its world', () => {
    for (const l of STORY_LINES) {
      const site = l.sites?.[0] ?? 'pellam';
      const s = worldFor(l);
      s.flags[l.facts[0]] = false;
      expect(storyLineFits(s, site, l), l.id).toBe(false);
      if (l.sites) expect(storyLineFits(worldFor(l), SITE_IDS.find((x) => !l.sites!.includes(x))!, l), l.id).toBe(false);
      if (l.dead?.length) {
        const t = worldFor(l);
        t.npcs[l.dead[0]].status = 'alive';
        expect(storyLineFits(t, site, l), l.id).toBe(false);
      }
    }
    // a fresh guild's trips carry none
    const s = newGame(5);
    clearEvents(s);
    for (const site of SITE_IDS) expect(chooseStoryLines(s, site, 1)).toBeUndefined();
  });

  it('an operation against a rival carries no story lines', () => {
    const s = busyWorld(41);
    const tpl = CONTRACT_TEMPLATES.find((t) => (t.expedition?.site ?? t.regions[0]) === 'varrow' && !t.story)!;
    const c = { ...generateContract(s, tpl), op: { rival: 'hobbs' as const, kind: 'kill' as const, target: 'marta' as const } };
    const ms = { contract: c, plan: suggestPlan(s, c), plannedWeeks: 2, setup: { seed: 77 } } as unknown as Mission;
    expect(buildSetup(s, ms).storyLines).toBeUndefined();
    expect(buildSetup(s, { ...ms, contract: { ...c, op: undefined } } as unknown as Mission).storyLines).toBeDefined();
  });

  it('a line waits for the scene it names, and stops once a scene it must come before has fired', () => {
    for (const l of STORY_LINES.filter((x) => x.after || x.before)) {
      const site = l.sites?.[0] ?? 'pellam';
      const s = worldFor(l);
      if (l.after) delete s.eventWeeks[l.after];
      else s.eventWeeks[l.before!] = 1;
      expect(storyLineFits(s, site, l), l.id).toBe(false);
    }
  });

  it('a version 16 save migrates, and a trip already out keeps reading as it did, with no story lines', () => {
    const s = newGame(108);
    clearEvents(s);
    s.flags.riot_fed = true;
    s.flags.met_oda = true;
    const c = s.board[0];
    dispatchExpedition(s, c.id, suggestPlan(s, c));
    clearEvents(s);
    const raw = JSON.parse(JSON.stringify(s));
    raw.version = 16;
    for (const ms of raw.missions) delete ms.setup.storyLines;
    const before = expeditionLog(raw.missions[0]).map((l: LogLine) => l.text);
    const g = migrateSave(raw)!;
    expect(g.version).toBe(SAVE_VERSION);
    expect(g.missions[0].setup.storyLines).toBeUndefined();
    expect(expeditionLog(g.missions[0]).map((l) => l.text)).toEqual(before);
  });
});
