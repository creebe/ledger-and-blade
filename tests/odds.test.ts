import { describe, expect, it } from 'vitest';
import { advanceWeek, canChoose, planBlocked, changesTrip, dispatchExpedition, doorOdds, resolveEvent, buildSetup, expeditionOdds, generateContract, newGame, oddsRunner, openingPlan, runExpedition, SITE_IDS, suggestPlan, type Contract, type GameState, type Mission } from '../src/engine';
import { CONTRACT_TEMPLATES, TEMPLATE_BY_ID } from '../src/engine/data/contracts';
import { FIELD_EVENTS } from '../src/engine/data/field';

function post(s: GameState, templateId: string): Contract {
  const c = generateContract(s, TEMPLATE_BY_ID[templateId]);
  s.board.push(c);
  return c;
}

describe('expedition odds', () => {
  it('a quiet walk has exactly the outcome of a full one', () => {
    for (const site of SITE_IDS) {
      const tpl = CONTRACT_TEMPLATES.find((t) => (t.expedition?.site ?? t.regions[0]) === site && !t.story) ?? CONTRACT_TEMPLATES[0];
      for (let seed = 0; seed < 12; seed++) {
        const s = newGame(400 + seed);
        const c = generateContract(s, tpl);
        c.expedition = { ...c.expedition, site, length: (['short', 'medium', 'long'] as const)[seed % 3] };
        const ms = { contract: c, plan: suggestPlan(s, c), plannedWeeks: 3, setup: { seed: 900 + seed * 31 } } as unknown as Mission;
        const setup = buildSetup(s, ms);
        const { log: _a, ...full } = runExpedition(setup);
        const { log: _b, ...quiet } = runExpedition(setup, { quiet: true });
        expect(quiet).toEqual(full);
      }
    }
  });

  it("a walk never changes its setup (the estimate shares one across many walks)", () => {
    const deepFreeze = <T,>(o: T): T => {
      if (o && typeof o === 'object' && !Object.isFrozen(o)) {
        Object.freeze(o);
        for (const v of Object.values(o)) deepFreeze(v);
      }
      return o;
    };
    for (const site of SITE_IDS) {
      const tpl = CONTRACT_TEMPLATES.find((t) => (t.expedition?.site ?? t.regions[0]) === site && !t.story) ?? CONTRACT_TEMPLATES[0];
      for (let seed = 0; seed < 3; seed++) {
        const s = newGame(500 + seed);
        const c = generateContract(s, tpl);
        c.expedition = { ...c.expedition, site, length: (['short', 'medium', 'long'] as const)[seed % 3] };
        const ms = { contract: c, plan: suggestPlan(s, c), plannedWeeks: 3, setup: { seed: 300 + seed } } as unknown as Mission;
        const setup = buildSetup(s, ms);
        const before = JSON.stringify(setup);
        deepFreeze(setup);
        for (let k = 1; k <= 3; k++) {
          runExpedition({ ...setup, seed: k * 97 }, { quiet: true });
          runExpedition({ ...setup, seed: k * 97 });
        }
        expect(JSON.stringify(setup)).toBe(before);
      }
    }
  });

  it('works the odds out without touching the game', () => {
    const s = newGame(77);
    const c = post(s, 'pellam_plate');
    const before = JSON.stringify(s);
    const o = expeditionOdds(s, c, openingPlan(s, c));
    expect(JSON.stringify(s)).toBe(before);
    expect(o).toBeDefined();
    expect(o!.goal.min).toBeGreaterThanOrEqual(0);
    expect(o!.goal.max).toBeLessThanOrEqual(1);
    const tiers = Object.values(o!.tiers).reduce((a, b) => a + b, 0);
    expect(tiers).toBeCloseTo(1, 5);
  });

  it('gives the same odds every time for the same plan', () => {
    const s = newGame(78);
    const c = post(s, 'pellam_plate');
    const plan = suggestPlan(s, c);
    const a = oddsRunner(s, c, plan);
    while (!a.step(7));
    // a copy of the state, so the cache can't answer for it
    const t = JSON.parse(JSON.stringify(s)) as GameState;
    const b = expeditionOdds(t, t.board.find((x) => x.id === c.id)!, { ...plan, orders: { ...plan.orders } }, 119);
    expect(b).toBeDefined();
    expect(a.result()!.cases.length).toBe(b!.cases.length);
    expect(Math.abs(a.result()!.goal.min - b!.goal.min)).toBeLessThan(0.1);
  });

  it("doesn't give away what a hidden danger really is", () => {
    for (let g = 0; g < 30; g++) {
      const s = newGame(600 + g);
      const c = s.board.find((x) => x.hidden.some((h) => !h.revealed && h.candidates.length > 1));
      if (!c) continue;
      const h = c.hidden.find((x) => !x.revealed && x.candidates.length > 1)!;
      const plan = openingPlan(s, c);
      if (!plan.squad.length) continue;
      const odds = h.candidates.map((t) => {
        const copy = JSON.parse(JSON.stringify(s)) as GameState;
        const cc = copy.board.find((x) => x.id === c.id)!;
        cc.hidden.find((x) => x.candidates.join() === h.candidates.join() && !x.revealed)!.trueTag = t;
        return JSON.stringify(expeditionOdds(copy, cc, plan));
      });
      expect(new Set(odds).size).toBe(1);
      return;
    }
    throw new Error('no contract with a hidden danger in 30 games');
  });

  it('a better plan gets better odds: a squad of two against a full one', () => {
    const s = newGame(91);
    const c = post(s, 'pellam_plate');
    const plan = suggestPlan(s, c);
    if (plan.squad.length < 4) return;
    const full = expeditionOdds(s, c, plan)!;
    const thin = expeditionOdds(s, c, { ...plan, squad: plan.squad.slice(0, 2) })!;
    expect(full.goal.max).toBeGreaterThanOrEqual(thin.goal.max);
  });
});

describe('odds at the door', () => {
  /** A game with a squad just sent and a door scene of the given kind waiting, or undefined. */
  function atTheDoor(defId: string, setup?: (s: GameState) => void) {
    for (let seed = 1; seed < 800; seed++) {
      const s = newGame(seed);
      s.pendingEvents = [];
      for (let w = 0; w < 3; w++) {
        advanceWeek(s);
        s.pendingEvents = [];
      }
      setup?.(s);
      const c = s.board.find((x) => x.travelWeeks > 0);
      if (!c) continue;
      const plan = openingPlan(s, c);
      if (!plan.squad.length || dispatchExpedition(s, c.id, plan)) continue;
      const ev = s.pendingEvents.find((e) => e.defId === defId);
      if (ev) return { s, ev, ms: s.missions.find((m) => m.id === ev.missionId)! };
    }
    return undefined;
  }

  it('with nothing changed, the door odds are the prep-sheet odds', () => {
    const d = atTheDoor('field_shadowed')!;
    expect(d).toBeDefined();
    const before = JSON.stringify(doorOdds(d.s, d.ms));
    expect(before).toBe(JSON.stringify(expeditionOdds(d.s, d.ms.contract, d.ms.plan)));
  });

  for (const [defId, label] of [
    ['field_shadowed', 'Let them follow'],
    ['field_bridge', 'Send them by the marsh road'],
    ['field_bridge', 'Tell them to wait for the ferry'],
    ['field_guide', 'Hire the guide'],
  ] as const) {
    it(`a choice's odds before it is made match the odds after (${defId}: ${label})`, () => {
      const d = atTheDoor(defId)!;
      expect(d).toBeDefined();
      const i = d.ev.choices.findIndex((c) => c.label === label);
      expect(i).toBeGreaterThanOrEqual(0);
      const ch = d.ev.choices[i];
      if (ch.effects.crowns) d.s.crowns = Math.max(d.s.crowns, -ch.effects.crowns);
      if (ch.effects.mission?.supplies) d.s.supplies = Math.max(d.s.supplies, -ch.effects.mission.supplies);
      expect(changesTrip(ch.effects.mission)).toBe(true);
      const rng = d.s.rng;
      const asked = doorOdds(d.s, d.ms, ch.effects.mission, ch.effects.log);
      expect(d.s.rng).toBe(rng);
      expect(resolveEvent(d.s, d.ev.uid, i)).toBeUndefined();
      const after = doorOdds(d.s, d.s.missions.find((m) => m.id === d.ms.id)!);
      expect(JSON.stringify(after)).toBe(JSON.stringify(asked));
    });
  }

  it('asking the odds of a choice changes neither the state nor the mission', () => {
    const d = atTheDoor('field_shadowed')!;
    const before = JSON.stringify(d.s);
    doorOdds(d.s, d.ms, { tag: 'swamp', chain: 1.6, difficulty: 1.2, delay: 1, wounds: 40, fatigue: 40 }, 'A line for the road.');
    expect(JSON.stringify(d.s)).toBe(before);
  });

  it('the enemy expecting the squad lowers the odds', () => {
    const d = atTheDoor('field_shadowed')!;
    const now = doorOdds(d.s, d.ms)!;
    const worse = doorOdds(d.s, d.ms, { chain: 1.6, wounds: 40, fatigue: 40 })!;
    expect(worse.goal.max).toBeLessThan(now.goal.max);
  });

  it('every door scene ends with an affordable "Call them back"', () => {
    for (const id of ['field_shadowed', 'field_bridge', 'field_guide', 'field_traveler']) {
      const d = atTheDoor(id)!;
      const last = d.ev.choices[d.ev.choices.length - 1];
      expect(last.label).toBe('Call them back');
      expect(canChoose(d.s, last)).toBeUndefined();
      expect(changesTrip(last.effects.mission)).toBe(false);
    }
  });

  it('calling them back follows Call off: pack returned, squad home, job back on the board, morale −3', () => {
    const d = atTheDoor('field_bridge')!;
    const stores = { ...d.s.stores };
    const food = d.s.supplies;
    const pack = d.ms.plan.pack;
    const morale = Object.fromEntries(d.ms.memberIds.map((id) => [id, d.s.members.find((m) => m.id === id)!.morale]));
    const i = d.ev.choices.findIndex((c) => c.label === 'Call them back');
    expect(resolveEvent(d.s, d.ev.uid, i)).toBeUndefined();
    expect(d.s.missions.some((m) => m.id === d.ms.id)).toBe(false);
    expect(d.s.board.some((c) => c.id === d.ms.contract.id)).toBe(true);
    for (const id of d.ms.memberIds) {
      const m = d.s.members.find((x) => x.id === id)!;
      expect(m.status).toBe('idle');
      expect(m.missionId).toBeUndefined();
      expect(m.morale).toBe(Math.max(0, morale[id] - 3));
    }
    // what they packed is back in the stores
    expect(d.s.supplies).toBe(food + (pack.food ?? 0));
    // and it can't be sent again this week to draw a different door scene
    expect(dispatchExpedition(d.s, d.ms.contract.id, d.ms.plan)).toMatch(/next week/);
    d.s.week += 1;
    expect(planBlocked(d.s, d.ms.contract, d.ms.plan) ?? '').not.toMatch(/next week/);
    for (const [k, n] of Object.entries(pack)) if (k !== 'food') expect(d.s.stores[k as keyof typeof stores]).toBe((stores[k as keyof typeof stores] ?? 0) + (n ?? 0));
  });

  it('calling back from the Hobbs race gives them the job', () => {
    const d = atTheDoor('field_rivals')!;
    expect(d).toBeDefined();
    const renown = d.s.rivals.hobbs.renown;
    const won = d.s.rivals.hobbs.contractsWon;
    const i = d.ev.choices.findIndex((c) => c.label === 'Call them back');
    expect(d.ev.choices[i].effects.mission?.rivalTakes).toBe(true);
    expect(resolveEvent(d.s, d.ev.uid, i)).toBeUndefined();
    expect(d.s.board.some((c) => c.id === d.ms.contract.id)).toBe(false);
    expect(d.s.rivals.hobbs.renown).toBe(renown + 1);
    expect(d.s.rivals.hobbs.contractsWon).toBe(won + 1);
  });

  it('a once-a-game door scene called back from can come up again', () => {
    const d = atTheDoor('field_writ', (s) => (s.flags.fenn_ally = true))!;
    expect(d).toBeDefined();
    expect(d.s.eventWeeks.field_writ).toBe(d.s.week);
    const i = d.ev.choices.findIndex((c) => c.label === 'Call them back');
    expect(resolveEvent(d.s, d.ev.uid, i)).toBeUndefined();
    expect(d.s.eventWeeks.field_writ).toBeUndefined();
    // when it comes up again, its opening says it's the same request
    const writ = FIELD_EVENTS.find((x) => x.id === 'field_writ')!;
    const m = d.s.members[0];
    const again = typeof writ.text === 'function' ? writ.text(d.s, m) : writ.text;
    expect(again).toMatch(/^The Treasury clerk is back with the same request\./);
    // an ordinary door scene stays on its cooldown
    const e = atTheDoor('field_guide')!;
    expect(resolveEvent(e.s, e.ev.uid, e.ev.choices.findIndex((c) => c.label === 'Call them back'))).toBeUndefined();
    expect(e.s.eventWeeks.field_guide).toBe(e.s.week);
  });

  it("in the job's last week, Call them back says the job will expire, and only that scene says so", () => {
    const d = atTheDoor('field_guide', (s) => {
      for (const c of s.board) c.expiresWeek = s.week;
    })!;
    expect(d).toBeDefined();
    expect(d.ms.contract.expiresWeek).toBe(d.s.week);
    const last = d.ev.choices[d.ev.choices.length - 1];
    expect(last.detail).toMatch(/last week, so it will expire/);
    const fresh = atTheDoor('field_guide')!;
    if (fresh.ms.contract.expiresWeek > fresh.s.week) expect(fresh.ev.choices[fresh.ev.choices.length - 1].detail).not.toMatch(/last week/);
  });
});
