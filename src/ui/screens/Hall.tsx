import { useState } from 'react';
import { DUES_FLOOR, DUES_FRIENDLY_STANDING, DUES_RATE, dateLabel, licenseDues, living, loanStillDue, projectLedger, repayLoan, type GameState, type Loan, upkeep, weeklyCosts, weeklyWages } from '../../engine';
import { useStore } from '../../store';
import { goTo, type NavTarget } from '../kit/navigate';
import { crowns, crownsDelta, num, plural, weeks } from '../kit/format';
import { Btn, Empty, Section } from '../kit/common';
import { Icon } from '../kit/icons';
import { BuildingsSection } from '../panels/Buildings';
import { GuideCard } from '../panels/Guide';
import { DateCard } from '../panels/DateCard';
import { short } from '../kit/shortfall';
import { DispatchItem } from '../kit/DispatchItem';

export type AlertTarget = NavTarget;

export function alerts(g: GameState): { tone: 'warn' | 'bad' | 'info'; text: string; to?: AlertTarget }[] {
  const out: { tone: 'warn' | 'bad' | 'info'; text: string; to?: AlertTarget }[] = [];
  if (g.pendingEvents.length) out.push({ tone: 'warn', text: `${plural(g.pendingEvents.length, 'dispatch', 'dispatches')} ${g.pendingEvents.length === 1 ? 'awaits' : 'await'} your decision.` });
  for (const l of g.loans) {
    const inWeeks = l.dueWeek - g.week;
    const owed = loanStillDue(l);
    if (inWeeks <= 1 && owed > 0) out.push({ tone: g.crowns < owed + weeklyWages(g) ? 'bad' : 'warn', text: `Loan payment of ${crowns(owed)} due ${inWeeks <= 0 ? 'this week' : 'next week'}.`, to: { tab: 'hall', guide: 'debt' } });
    if (l.missed) out.push({ tone: 'bad', text: `Missed loan payments: ${l.missed} of 3.`, to: { tab: 'hall', guide: 'debt' } });
  }
  if (g.insolventWeeks) out.push({ tone: 'bad', text: `In the red for ${plural(g.insolventWeeks, 'week')}. At 4, the guild is bankrupt.`, to: { tab: 'hall', guide: 'ledger' } });
  if (g.charterWeeks) out.push({ tone: 'bad', text: `Guild license in danger: ${plural(6 - g.charterWeeks, 'week')} left to fix it.`, to: { tab: 'realm', realm: 'powers', guide: 'heat' } });
  if (g.heat >= 60) out.push({ tone: 'warn', text: `Heat is ${g.heat}. The Treasury is watching.`, to: { tab: 'realm', realm: 'powers', guide: 'heat' } });
  const back = g.missions.filter((m) => !m.report && m.dispatchedWeek + m.plannedWeeks - 1 === g.week);
  if (back.length) out.push({ tone: 'info', text: `${plural(back.length, 'squad')} ${back.length === 1 ? 'is' : 'are'} due home at the end of this week.`, to: { tab: 'contracts' } });
  const home = living(g).filter((m) => m.status !== 'mission').length;
  if (g.supplies < home * 2) out.push({ tone: 'warn', text: `Supplies are low (${g.supplies}). Buy more at the Armory.`, to: { tab: 'armory', armory: 'market', guide: 'supplies' } });
  const story = g.board.find((c) => c.story);
  if (story) out.push({ tone: 'info', text: `Story contract available: "${story.title}".`, to: { planner: story.id } });
  return out;
}

const dueWhen = (l: Loan, week: number) => (l.dueWeek <= week ? 'this week' : l.dueWeek === week + 1 ? 'next week' : `in ${weeks(l.dueWeek - week)}`);

/** What an early repayment of n does to the next collection, in a line for the confirm. */
function aheadLine(l: Loan, n: number) {
  const now = loanStillDue(l);
  if (now === 0) return 'The next payment is already covered, so this counts toward the one after.';
  const left = Math.max(0, now - n);
  return left === 0 ? `This covers the next payment of ${crowns(now)}, so the lender takes nothing in week ${l.dueWeek}.` : `The next payment falls from ${crowns(now)} to ${crowns(left)}.`;
}

export function HallScreen() {
  const g = useStore((s) => s.game)!;
  const act = useStore((s) => s.act);
  const proj = projectLedger(g, 4);
  const last = g.ledger[g.ledger.length - 1];
  const book = g.weekBook;
  const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);
  const loan = g.loans[0];
  const al = alerts(g);
  const [older, setOlder] = useState(false);
  // this week and last week; older news on request
  const all = [...g.dispatches].reverse().slice(0, 40);
  const feed = older ? all : all.filter((d) => d.week >= g.week - 1);
  const feedWeeks = [...new Set(feed.map((d) => d.week))];
  const net = (r: { income: Record<string, number>; expenses: Record<string, number> }) => sum(r.income) - sum(r.expenses);

  return (
    <div className="screen">
      <h1 className="screen-title">The Hall</h1>

      <DateCard />

      <GuideCard compact />

      {al.length > 0 && (
        <Section title="Attention">
          <ul className="alerts">
            {al.map((a, i) => (
              <li key={i} className={`${a.tone} ${a.to ? 'has-target' : ''}`}>
                {a.to ? (
                  <button className="alert-row alert-go tappable" onClick={() => goTo(a.to!)}>
                    <Icon name={a.tone === 'info' ? 'info' : 'warn'} size={18} style={{ color: a.tone === 'bad' ? 'var(--bad)' : a.tone === 'warn' ? 'var(--mid)' : 'var(--ink-2)' }} />
                    <span>{a.text}</span>
                  </button>
                ) : (
                  <span className="alert-row">
                    <Icon name={a.tone === 'info' ? 'info' : 'warn'} size={18} style={{ color: a.tone === 'bad' ? 'var(--bad)' : a.tone === 'warn' ? 'var(--mid)' : 'var(--ink-2)' }} />
                    <span>{a.text}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="The Ledger" guide="ledger">
        <div className="ledger-grid">
          <div>
            <span className="muted small">Weekly costs</span>
            <b>{crowns(weeklyCosts(g))}</b>
            <span className="tiny muted">
              {/* each term stays whole on a narrow card, so a wrap breaks before a "+" */}
              {`wages ${weeklyWages(g)} + upkeep ${upkeep(g)}`}
              {licenseDues(g) > 0 && ` + dues ${licenseDues(g)}`}
            </span>
          </div>
          <div>
            <span className="muted small">This week so far</span>
            <b className={net(book) < 0 ? 'neg' : net(book) > 0 ? 'pos' : ''}>{crownsDelta(net(book))}</b>
          </div>
          {last && (
            <div>
              <span className="muted small">Last week</span>
              <b className={net(last) < 0 ? 'neg' : net(last) > 0 ? 'pos' : ''}>{crownsDelta(net(last))}</b>
            </div>
          )}
        </div>
        {loan && (
          <button className="loan-line tappable" onClick={() => goTo({ tab: 'hall', guide: 'debt' })}>
            <Icon name="coin" size={14} />
            <span>
              Loan: {crowns(Math.ceil(loan.principal))} owed · {loanStillDue(loan) > 0 ? `${crowns(loanStillDue(loan))} due` : 'nothing due'} {dueWhen(loan, g.week)}
            </span>
          </button>
        )}
        <table className="proj">
          <thead>
            <tr>
              <th>Week</th>
              <th>Costs</th>
              <th>Loan</th>
              <th>Expected</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {proj.map((p) => (
              <tr key={p.week}>
                <td>{p.week === g.week ? 'Now' : `+${p.week - g.week}`}</td>
                <td>{num(-(p.wages + p.upkeep + p.dues))}</td>
                <td className={p.loanStatus === 'missed' ? 'neg' : undefined}>{p.loanStatus === 'waits' ? 'waits' : p.loanStatus === 'missed' ? 'missed' : p.loan ? num(-p.loan) : '—'}</td>
                <td>{p.expectedIncome ? `+${p.expectedIncome}` : '—'}</td>
                <td className={p.balance < 0 ? 'neg' : ''}>{num(p.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="tiny muted">The projection counts known costs and the listed pay of squads already in the field. It assumes every job succeeds. Supplies are bought separately.</p>
        {proj.some((p) => p.dues > 0) && (
          <p className="tiny muted">
            Costs include the Treasury's license dues: each week, {Math.round(DUES_RATE * 1000)} silver in every 1,000 the guild holds above {DUES_FLOOR.toLocaleString('en-US')}, counting unsold loot. The dues are a quarter less while Treasury standing is {DUES_FRIENDLY_STANDING} or more.
          </p>
        )}
        {proj.some((p) => p.loanStatus === 'waits') && <p className="tiny muted">"Waits": the coin will be short in the week the payment is due, but a squad is still away, so the lender holds off until it's home, for up to three weeks.</p>}
        {proj.some((p) => p.loanStatus === 'missed') && <p className="tiny bad">"Missed": the coin will be short in the week the payment is due. A missed payment adds 20 silver to the debt, and a third missed payment means ruin.</p>}
        {proj.find((p) => p.hungry) && (
          <p className="tiny warn">
            Supplies run out {proj.find((p) => p.hungry)!.week === g.week ? 'this week' : `in ${weeks(proj.find((p) => p.hungry)!.week - g.week)}`}. Then people at home go hungry. Buy more at the Armory.
          </p>
        )}
        {last && (
          <details>
            <summary className="small">Last week in detail</summary>
            <ul className="parts">
              {Object.entries(last.income).map(([k, v]) => (
                <li key={k}>
                  {k} <span>+{v}</span>
                </li>
              ))}
              {Object.entries(last.expenses).map(([k, v]) => (
                <li key={k} className="neg">
                  {k} <span>{num(-v)}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Section>

      <BuildingsSection />

      <Section title="The Loan" guide="debt">
        {loan ? (
          <>
            <p>
              You owe the lender <b>{crowns(Math.ceil(loan.principal))}</b> at {Math.round(loan.weeklyRate * 100)}% interest per week.{' '}
              {loanStillDue(loan) > 0 ? (
                <>
                  Next payment: <b>{crowns(loanStillDue(loan))}</b> {loan.dueWeek <= g.week ? 'at the end of this week' : dueWhen(loan, g.week)}.
                </>
              ) : (
                <>
                  The payment due {dueWhen(loan, g.week)} is <b className="pos">already covered</b>.
                </>
              )}
            </p>
            {(loan.paidAhead ?? 0) >= 1 && (
              <p className="small muted loan-ahead">
                {loanStillDue(loan) > 0
                  ? `You've paid ${crowns(Math.floor(loan.paidAhead!))} early, which comes off the ${crowns(Math.min(loan.paymentDue, Math.ceil(loan.principal)))} due.`
                  : `You've paid ${crowns(Math.floor(loan.paidAhead!))} early. The lender counts it toward the next payment, so nothing is owed in week ${loan.dueWeek}.`}
              </p>
            )}
            <div className="row wrap gap">
              {[50, 100, 250].map((n) => (
                <Btn
                  key={n}
                  className="btn ghost small"
                  blocked={short(g, 'crowns', n, 'That repayment')}
                  onClick={() =>
                    useStore.getState().confirm({
                      title: `Repay ${n} silver early?`,
                      body: [
                        `Your debt falls from ${Math.ceil(loan.principal)} to ${Math.ceil(loan.principal - n)}, saving about ${crowns(Math.round(n * loan.weeklyRate * 10) / 10)} interest every week.`,
                        aheadLine(loan, n),
                        `Make sure you can still cover weekly costs: ${crowns(weeklyCosts(g))}.`,
                      ],
                      cost: `Your silver ${g.crowns}\u00a0→\u00a0${g.crowns - n}`,
                      confirmLabel: `Repay ${n}`,
                      onConfirm: () => act((d) => repayLoan(d, n)),
                    })
                  }
                >
                  Repay {n}
                </Btn>
              ))}
              <Btn
                className="btn ghost small"
                blocked={g.crowns < loan.principal ? `Need ${Math.ceil(loan.principal)} silver to clear the debt` : undefined}
                onClick={() =>
                  useStore.getState().confirm({
                    title: 'Clear the whole debt?',
                    body: ['The lender returns your note. The guild owes nothing more.'],
                    cost: `Your silver ${g.crowns}\u00a0→\u00a0${g.crowns - Math.ceil(loan.principal)}`,
                    confirmLabel: 'Repay all',
                    onConfirm: () => act((d) => repayLoan(d, Math.ceil(loan.principal))),
                  })
                }
              >
                Repay all
              </Btn>
            </div>
            <p className="tiny muted">Paying early cuts the weekly interest and counts toward the next payment. If you miss 3 payments, the guild is bankrupt.</p>
          </>
        ) : (
          <p className="good">The guild is debt-free.</p>
        )}
      </Section>

      <Section title="Dispatches" guide="dispatches">
        {feed.length === 0 && <Empty>Nothing yet.</Empty>}
        {feedWeeks.map((w) => (
          <div key={w}>
            <h4 className="week-head">{dateLabel(w)}</h4>
            {feed
              .filter((d) => d.week === w)
              .map((d) => (
                <DispatchItem key={d.id} d={d} />
              ))}
          </div>
        ))}
        {!older && all.length > feed.length && (
          <button className="btn ghost small block" onClick={() => setOlder(true)}>
            Show older dispatches
          </button>
        )}
      </Section>
    </div>
  );
}
