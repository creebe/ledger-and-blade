// The late-week fixtures (scripts/fixtures.ts) that later act PRs build on.
import { describe, expect, it } from 'vitest';
import { ANSWER_IDS, passedAnswer, seatsOf } from '../src/engine';
import { fixture26, fixture96, fixtureAfterAnswer, fixtureAt, fixtureBeforeVote } from '../scripts/fixtures';

describe('late-week fixtures', () => {
  it('reach week 26 with a running guild and nothing waiting', () => {
    const s = fixture26();
    expect(s.week).toBe(26);
    expect(s.gameOver).toBeUndefined();
    expect(s.pendingEvents).toEqual([]);
  });

  it('reach the week of the vote with the Answer posted', () => {
    const s = fixtureBeforeVote();
    expect(s.week).toBe(72);
    expect(s.council.question?.voteWeek).toBe(72);
    expect(passedAnswer(s)).toBeUndefined();
  });

  it('give one fixture per answer after the vote, and at week 96', () => {
    for (const a of ANSWER_IDS) {
      const s = fixtureAfterAnswer(a);
      expect(s.week).toBe(73);
      expect(passedAnswer(s)).toBe(a);
      expect(ANSWER_IDS.filter((x) => s.flags[`answer_${x}`])).toEqual([a]);
      expect(s.council.question).toBeUndefined();
      if (a === 'sell') expect(seatsOf(s, 'ostranders')).toBe(3);
      if (a === 'default') expect(s.clocks.arrears).toBe(100);
      const t = fixture96(a);
      expect(t.week).toBe(96);
      expect(passedAnswer(t)).toBe(a);
      expect(t.gameOver).toBeUndefined();
    }
  });

  it('are deterministic copies', () => {
    const a = fixtureAt(26);
    a.crowns = -1;
    expect(fixture26().crowns).not.toBe(-1);
    expect(JSON.stringify(fixture26())).toBe(JSON.stringify(fixture26()));
  });
});
