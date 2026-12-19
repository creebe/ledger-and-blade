import { describe, expect, it } from 'vitest';
import { FACTS, PENDING_FACTS } from '../src/engine/data/facts';
import { STORY_EVENTS } from '../src/engine/data/events';
import { ACT2_FROM, PART_C_FROM, beatRate, exploreAll } from '../scripts/story-check';

// Plays many games with random story choices and checks the narrative holds
// together: no dead branches, broken text, contradictions or out-of-order beats.
describe('story coherence', () => {
  // Act I from week 1 for 30 weeks; Act II from twenty week-26 starts (five per backer) to the vote on the Crown's Answer
  const { all: r, late, partC } = exploreAll(400, 30, 300);

  it('has no violations', () => {
    expect(r.violations.slice(0, 10)).toEqual([]);
  });

  it('reaches every conversation node of every story beat', () => {
    expect(r.unreachedNodes).toEqual([]);
  });

  it('never reads a fact that nothing sets, and every registered fact is used', () => {
    expect(r.readNeverSet).toEqual([]);
    expect(r.neverSet).toEqual([]);
    // a pending fact is read by the Council engine after week 30; once a scene sets it, it leaves the list
    expect(r.pendingSet).toEqual([]);
    for (const f of Object.keys(FACTS)) expect(r.factsRead.has(f) || (PENDING_FACTS as readonly string[]).includes(f) || f === 'start_arms' || f === 'bank_paid_loan' || f === 'silver_accepted' || f === 'fenn_ally' || f === 'dagny_friend' || f === 'silver_abandoned').toBe(true);
  });

  it('every Codex entry can be learned through play', () => {
    expect(r.neverLearned).toEqual([]);
  });

  it('fires every story beat in nearly every surviving game', () => {
    // beats with a condition depend on earlier choices, so they only need to be reachable often
    for (const def of STORY_EVENTS) expect([def.id, beatRate(r, def.id)]).toEqual([def.id, expect.any(Number)]);
    for (const def of STORY_EVENTS) expect(beatRate(r, def.id), def.id).toBeGreaterThan(def.condition ? 0.15 : 0.6);
  });

  it('reaches every node of every Act II beat from the week-26 starts', () => {
    const act2 = STORY_EVENTS.filter((e) => (e.window?.[0] ?? 1) >= ACT2_FROM && (e.window?.[0] ?? 1) < PART_C_FROM);
    expect(act2.length).toBeGreaterThan(0);
    for (const def of act2) for (const n of ['root', ...Object.keys(def.nodes ?? {})]) expect(late.nodesVisited[def.id]?.has(n), `${def.id}/${n}`).toBe(true);
    expect(late.violations.slice(0, 10)).toEqual([]);
  });

  it('reaches every node of every Act II part C beat from the week-73 answer starts', () => {
    const partCBeats = STORY_EVENTS.filter((e) => (e.window?.[0] ?? 1) >= PART_C_FROM);
    expect(partCBeats.length).toBeGreaterThan(0);
    for (const def of partCBeats) for (const n of ['root', ...Object.keys(def.nodes ?? {})]) expect(partC.nodesVisited[def.id]?.has(n), `${def.id}/${n}`).toBe(true);
    expect(partC.violations.slice(0, 10)).toEqual([]);
  });
});
