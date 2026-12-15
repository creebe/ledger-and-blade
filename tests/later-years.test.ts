// Years two to four: license dues, veteran wages, and the clocks that relax (balance-long).
import { describe, expect, it } from 'vitest';
import {
  advanceWeek,
  licenseDues,
  living,
  newGame,
  projectLedger,
  weeklyCosts,
  weeklyWages,
  upkeep,
  CLOCK_REST,
  CROWN_MISSED,
  CROWN_PAYS_BELOW,
  DUES_FLOOR,
  DUES_FRIENDLY_STANDING,
  DUES_RATE,
  LATER_YEARS_FROM,
  VETERAN_LEVEL,
  VETERAN_TOP_LEVEL,
  VETERAN_WAGE_STEP,
  type GameState,
} from '../src/engine';
import { levelUp } from '../src/engine/missions/missions';
import { xpToLevel } from '../src/engine/people/members';

/** A fresh guild moved to a given week, with nothing waiting to be answered. */
function at(week: number): GameState {
  const s = newGame(4242);
  s.week = week;
  s.pendingEvents = [];
  s.loans = [];
  return s;
}

describe('license dues', () => {
  it('charge nothing in year one', () => {
    const s = at(LATER_YEARS_FROM - 1);
    s.crowns = 9000;
    expect(licenseDues(s)).toBe(0);
  });

  it('charge a share of the silver above the floor from year two', () => {
    const s = at(LATER_YEARS_FROM);
    s.crowns = DUES_FLOOR - 1;
    expect(licenseDues(s)).toBe(0);
    s.crowns = DUES_FLOOR + 2000;
    expect(licenseDues(s)).toBe(Math.round(2000 * DUES_RATE));
    expect(weeklyCosts(s)).toBe(weeklyWages(s) + upkeep(s) + licenseDues(s));
  });

  it('are a quarter less for a guild the Treasury favors', () => {
    const s = at(LATER_YEARS_FROM);
    s.crowns = DUES_FLOOR + 4000;
    const full = licenseDues(s);
    s.factions.exchequer.standing = DUES_FRIENDLY_STANDING;
    expect(licenseDues(s)).toBe(Math.round(full * 0.75));
  });

  it('are taken at the end of the week and shown in the projection', () => {
    const s = at(LATER_YEARS_FROM + 2);
    s.crowns = 5000;
    const due = licenseDues(s);
    expect(projectLedger(s, 1)[0].dues).toBe(due);
    advanceWeek(s);
    const book = s.ledger[s.ledger.length - 1];
    expect(book.expenses['License dues']).toBe(due);
  });
});

describe('veteran wages', () => {
  it('rise by 1 a level, by the veteran step from the veteran level to the top level, then by 1', () => {
    const s = newGame(7);
    const m = living(s)[0];
    const steps: Record<number, number> = {};
    while (m.level < VETERAN_TOP_LEVEL + 2) {
      const before = m.wage;
      m.xp = xpToLevel(m.level);
      levelUp(s, m);
      steps[m.level] = m.wage - before;
    }
    for (const [lv, step] of Object.entries(steps)) {
      const n = Number(lv);
      expect(step).toBe(n >= VETERAN_LEVEL && n <= VETERAN_TOP_LEVEL ? VETERAN_WAGE_STEP : 1);
    }
  });
});

describe('the clocks after year one', () => {
  it('relax from their limits instead of staying there', () => {
    const s = at(LATER_YEARS_FROM + 1);
    s.clocks = { arrears: 100, leverage: 100, unrest: 100, cointrust: 0 };
    s.council.active = [];
    for (let i = 0; i < 6; i++) {
      s.pendingEvents = [];
      advanceWeek(s);
    }
    expect(s.clocks.arrears).toBeLessThan(100);
    expect(s.clocks.leverage).toBeLessThan(100);
    expect(s.clocks.unrest).toBeLessThan(100);
    expect(s.clocks.cointrust).toBeGreaterThan(0);
  });

  it('stay as they were in year one', () => {
    const s = at(20);
    s.clocks = { arrears: 100, leverage: 100, unrest: 100, cointrust: 0 };
    s.council.active = [];
    advanceWeek(s);
    expect(s.clocks).toMatchObject({ arrears: 100, leverage: 100, unrest: 100, cointrust: 0 });
  });

  it('see the Crown pay on its payment day when late payments are low', () => {
    const s = at(60);
    s.council.active = [];
    s.clocks.arrears = CROWN_PAYS_BELOW - 10;
    advanceWeek(s);
    expect(s.clocks.arrears).toBeLessThan(CROWN_PAYS_BELOW - 10);
    expect(s.dispatches.some((d) => d.title === 'The Crown made its payment')).toBe(true);
  });

  it('see the Crown miss on its payment day when late payments are high', () => {
    const s = at(60);
    s.council.active = [];
    s.clocks = { arrears: 90, leverage: CLOCK_REST.leverage, unrest: CLOCK_REST.unrest, cointrust: 50 };
    advanceWeek(s);
    expect(s.clocks.leverage).toBeGreaterThanOrEqual(CLOCK_REST.leverage + CROWN_MISSED.leverage);
    expect(s.dispatches.some((d) => d.title === 'The Crown missed its payment')).toBe(true);
  });

  it('hold no payment day outside a season end or in year one', () => {
    for (const week of [36, 61]) {
      const s = at(week);
      s.council.active = [];
      advanceWeek(s);
      expect(s.dispatches.some((d) => d.title.startsWith('The Crown m'))).toBe(false);
    }
  });
});
