// The owner's loan bugs (2026-12-20): Coster quotes what is still due after an early payment,
// and the opening scene shows the amount owed as a whole number.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { EVENT_DEFS } from '../src/engine/data/registry';
import { loanStillDue } from '../src/engine/core/util';

const root = (id: string, s: ReturnType<typeof newGame>) => {
  const def = EVENT_DEFS[id];
  const node = (def as any).nodes?.root ?? def;
  const t = node.text;
  return typeof t === 'function' ? t(s) : t;
};

describe('loan quotes', () => {
  it('Coster quotes what is still due after an early payment', () => {
    const s = newGame(7);
    const l = s.loans[0];
    l.paidAhead = 20;
    const text: string = root('coster_interest', s);
    expect(text).toContain(`${loanStillDue(l)} silver is still due`);
    expect(text).toContain('paid 20 silver early');
  });
  it('Coster quotes the full payment when nothing was paid early', () => {
    const s = newGame(7);
    expect(root('coster_interest', s)).toContain(`${s.loans[0].paymentDue} silver exactly`);
  });
  it('the opening scene rounds the amount owed', () => {
    const s = newGame(7);
    s.loans[0].principal = 772.72575;
    expect(root('charter', s)).toContain('owes 773 silver');
  });
});
