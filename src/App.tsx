import { useEffect, useRef, useState } from 'react';
import { currentDate, dateLabel, endWeekWarnings, living, upkeep, weeklyWages } from './engine';
import { type Tab, useStore } from './store';
import { MemberSheet } from './ui/sheets/MemberSheet';
import { ConfirmSheet } from './ui/sheets/Dialogs';
import { EndWeekSheet } from './ui/sheets/EndWeekSheet';
import { DateSheet } from './ui/sheets/DateSheet';
import { DatePill } from './ui/panels/DateCard';
import { Toast } from './ui/kit/Toast';
import { EventCard } from './ui/sheets/EventCard';
import { HelpSheet } from './ui/sheets/HelpSheet';
import { MenuSheet } from './ui/sheets/MenuSheet';
import { ExpLogSheet } from './ui/sheets/ExpLogSheet';
import { WeekReport } from './ui/sheets/WeekReport';
import { PrepSheet } from './ui/sheets/PrepSheet';
import { WatchSheet } from './ui/sheets/WatchSheet';
import { FieldScreen } from './ui/screens/Field';
import { useScrollLock } from './ui/kit/theme';
import { Icon } from './ui/kit/icons';
import { GuideNudge } from './ui/panels/Guide';
import { JournalSheet } from './ui/sheets/Journal';
import { SheetDepth } from './ui/kit/common';
import { ArmoryScreen } from './ui/screens/Armory';
import { ContractsScreen } from './ui/screens/Contracts';
import { HallScreen } from './ui/screens/Hall';
import { RealmScreen } from './ui/screens/Realm';
import { RosterScreen } from './ui/screens/Roster';
import { GameOver, Title } from './ui/screens/Title';
import { alerts } from './ui/screens/Hall';
import { OrdersSheet } from './ui/sheets/OrdersSheet';
import { PlaytestSheet } from './ui/sheets/PlaytestSheet';
import { PlaytestLayer } from './ui/playtest/PlaytestLayer';
import { useNotes } from './ui/playtest/notes';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'hall', label: 'Hall', icon: 'hall' },
  { id: 'field', label: 'Field', icon: 'road' },
  { id: 'contracts', label: 'Contracts', icon: 'scroll' },
  { id: 'roster', label: 'Roster', icon: 'people' },
  { id: 'armory', label: 'Armory', icon: 'armor' },
  { id: 'realm', label: 'Realm', icon: 'realm' },
];

function TopBar() {
  const g = useStore((s) => s.game)!;
  const open = useStore((s) => s.open);
  const notify = useStore((s) => s.notify);
  const burn = weeklyWages(g) + upkeep(g);
  const res: { icon: string; name: string; value: string | number; label: string; tone?: string }[] = [
    { icon: 'coin', name: 'Silver', value: g.crowns, label: `Silver. Weekly costs: ${burn} (wages ${weeklyWages(g)} + upkeep ${upkeep(g)}).`, tone: g.crowns < burn ? 'bad' : '' },
    { icon: 'sack', name: 'Supplies', value: g.supplies, label: `Supplies. ${living(g).filter((m) => m.status !== 'mission').length} eaten per week at home; squads carry their own.` },
    { icon: 'eye', name: 'Intel', value: g.intel, label: 'Intel. Reveal hidden tags and rival plans.' },
    { icon: 'seal', name: 'Influence', value: g.influence, label: 'Influence. Court factions and cool Heat.' },
    { icon: 'star', name: 'Renown', value: g.renown, label: 'Renown. Brings better contracts and goods. Rivals react to it.' },
    { icon: 'flame', name: 'Heat', value: g.heat, label: 'Heat. Shady work raises it; high Heat brings audits.', tone: g.heat >= 60 ? 'bad' : g.heat >= 30 ? 'mid' : '' },
  ];
  // floating +/- numbers whenever a resource changes
  const prev = useRef<Record<string, number> | null>(null);
  const [floats, setFloats] = useState<{ id: number; key: string; delta: number; good: boolean }[]>([]);
  const fid = useRef(0);
  const values: Record<string, number> = { crowns: g.crowns, supplies: g.supplies, intel: g.intel, influence: g.influence, renown: g.renown, heat: g.heat };
  useEffect(() => {
    const p = prev.current;
    prev.current = values;
    if (!p) return;
    const fresh = Object.keys(values)
      .filter((k) => Math.round((values[k] - p[k]) * 10) !== 0)
      .map((k) => ({ id: ++fid.current, key: k, delta: Math.round((values[k] - p[k]) * 10) / 10, good: k === 'heat' ? values[k] < p[k] : values[k] > p[k] }));
    if (!fresh.length) return;
    setFloats((f) => [...f, ...fresh]);
    const ids = fresh.map((f) => f.id);
    window.setTimeout(() => setFloats((f) => f.filter((x) => !ids.includes(x.id))), 1600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.crowns, g.supplies, g.intel, g.influence, g.renown, g.heat]);
  const keys = ['crowns', 'supplies', 'intel', 'influence', 'renown', 'heat'];
  // in the first season, name each resource under its number
  const labelled = g.week <= 12;
  // resources the current Date asks about get a progress line under their chip
  const goals: Record<string, { frac: number; met: boolean }> = {};
  for (const t of currentDate(g)?.targets ?? []) {
    if (!t.resource) continue;
    const prevGoal = goals[t.resource];
    goals[t.resource] = prevGoal ? { frac: Math.min(prevGoal.frac, t.frac), met: prevGoal.met && t.met } : { frac: t.frac, met: t.met };
  }

  return (
    <header className="topbar">
      <div className="row between topbar-row">
        <span className="topbar-when">
          <span className="date">{dateLabel(g.week)}</span>
          <DatePill />
        </span>
        <span className="row">
        <button className="icon-btn journal-btn" onClick={() => open({ kind: 'journal', tab: g.codex.fresh.length ? 'codex' : 'notes' })} aria-label="Journal">
          <Icon name="book" size={24} />
          {g.codex.fresh.length > 0 && <span className="dot" />}
        </button>
        <button className="icon-btn" onClick={() => open({ kind: 'menu' })} aria-label="Menu">
          <Icon name="menu" size={24} />
        </button>
        </span>
      </div>
      <div className={`resources ${labelled ? 'labelled' : ''}`}>
        {res.map((r, i) => {
          const fl = floats.filter((f) => f.key === keys[i]);
          const goal = goals[keys[i]];
          return (
            <button
              key={r.label}
              className={`res ${r.tone ?? ''} ${fl.length ? 'pulse' : ''} ${goal ? 'has-goal' : ''}`}
              onClick={() => (goal ? open({ kind: 'date' }) : notify(r.label))}
              aria-label={`${r.name} ${r.value}${goal ? `. The next Date asks about ${r.name}.` : ''}`}
            >
              <span className="res-v">
                <Icon name={r.icon} size={14} />
                <b>{r.value}</b>
              </span>
              {labelled && <small className="res-l">{r.name}</small>}
              {goal && (
                <span className={`res-goal ${goal.met ? 'met' : ''}`} aria-hidden>
                  <span style={{ width: `${Math.round(goal.frac * 100)}%` }} />
                </span>
              )}
              {fl.map((f) => (
                <i key={f.id} className={`float ${f.good ? 'up' : 'down'}`}>
                  {f.delta > 0 ? '+' : ''}
                  {f.delta}
                </i>
              ))}
            </button>
          );
        })}
      </div>
    </header>
  );
}

function BottomNav() {
  const tab = useStore((s) => s.tab);
  const setTab = useStore((s) => s.setTab);
  const g = useStore((s) => s.game)!;
  const badge: Partial<Record<Tab, number>> = {
    hall: alerts(g).filter((a) => a.tone === 'bad').length,
    roster: living(g).filter((m) => m.status === 'recovering' || (m.status === 'idle' && m.health < 40)).length,
    contracts: g.board.filter((c) => c.story).length,
    realm: g.council.agenda.filter((a) => a.player === 0).length + (g.council.question && !g.council.question.player ? 1 : 0),
  };
  return (
    <nav className="bottomnav">
      {TABS.map((t) => (
        <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
          <span className="nav-i">
            <Icon name={t.icon} size={24} />
          </span>
          <span className="nav-l">{t.label}</span>
          {!!badge[t.id] && <span className="nav-badge">{badge[t.id]}</span>}
        </button>
      ))}
    </nav>
  );
}

function EndWeekButton() {
  const g = useStore((s) => s.game)!;
  const open = useStore((s) => s.open);
  const warnings = endWeekWarnings(g);
  const away = g.missions.length;
  return (
    <div className="endweek-bar">
      <span className="endweek-info">
        <GuideNudge />
        {g.tutorial?.enabled && !g.tutorial.finished ? null : warnings.length > 0 ? (
          <button className="meta endweek-check" onClick={() => open({ kind: 'endweek' })}>
            <Icon name="warn" size={14} />
            {warnings.length} to check
          </button>
        ) : (
          <span className="meta" style={{ color: 'var(--good)' }}>
            <Icon name="check" size={14} />
            Ready
          </span>
        )}
        {away > 0 && !(g.tutorial?.enabled && !g.tutorial.finished) && (
          <span className="meta">
            <Icon name="road" size={14} />
            <span aria-label={`${away} squads out`}>{away} out</span>
          </span>
        )}
      </span>
      <button
        className="endweek"
        data-guide="endweek"
        onClick={() => open({ kind: 'endweek' })}
      >
        End Week <Icon name="chevron" size={18} />
      </button>
    </div>
  );
}

export default function App() {
  const game = useStore((s) => s.game);
  const tab = useStore((s) => s.tab);
  const sheets = useStore((s) => s.sheets);
  const toast = useStore((s) => s.toast);
  const guideTarget = useStore((s) => s.guideTarget);
  useEffect(() => {
    if (!guideTarget) return;
    const t = window.setTimeout(() => document.querySelector(`[data-guide="${guideTarget}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    return () => window.clearTimeout(t);
  }, [guideTarget]);
  const closingEvent = useStore((s) => s.closingEvent);
  const writingNote = useNotes((s) => s.writing);
  useScrollLock(writingNote || sheets.length > 0 || (!!game && !game.gameOver && (game.pendingEvents.length > 0 || !!closingEvent)));

  if (!game)
    return (
      <>
        <Title />
        {toast && <div className="toast">{toast.text}</div>}
        <PlaytestLayer />
      </>
    );
  if (game.gameOver)
    return (
      <>
        <GameOver />
        <PlaytestLayer />
      </>
    );

  const reportOpen = sheets.some((s) => s.kind === 'report' || s.kind === 'mission' || s.kind === 'watch');
  const event = !reportOpen ? game.pendingEvents[0] : undefined;

  return (
    <div className="app">
      <TopBar />
      <main className="main">
        {tab === 'hall' && <HallScreen />}
        {tab === 'field' && <FieldScreen />}
        {tab === 'contracts' && <ContractsScreen />}
        {tab === 'roster' && <RosterScreen />}
        {tab === 'armory' && <ArmoryScreen />}
        {tab === 'realm' && <RealmScreen />}
      </main>
      {sheets.length === 0 && <EndWeekButton />}
      <BottomNav />
      {sheets.map((s, i) => {
        // panels under the top one stay mounted (keeping their state) but hidden
        let topFull = -1;
        sheets.forEach((x, k) => {
          if (x.kind !== 'confirm') topFull = k;
        });
        const hidden = s.kind !== 'confirm' && i < topFull;
        const depth = sheets.slice(0, i).filter((x) => x.kind !== 'confirm').length;
        const el = (() => {
        switch (s.kind) {
          case 'planner':
            return <PrepSheet key={i} contractId={s.contractId} />;
          case 'member':
            return <MemberSheet key={i} id={s.id} />;
          case 'orders':
            return <OrdersSheet key={i} id={s.id} />;
          case 'mission':
            return <ExpLogSheet key={i} id={s.id} />;
          case 'watch':
            return <WatchSheet key={i} week={s.week} />;
          case 'report':
            return <WeekReport key={i} dispatchIds={s.dispatchIds} week={s.week} before={s.before} />;
          case 'endweek':
            return <EndWeekSheet key={i} />;
          case 'date':
            return <DateSheet key={i} />;
          case 'menu':
            return <MenuSheet key={i} />;
          case 'help':
            return <HelpSheet key={i} />;
          case 'confirm':
            return <ConfirmSheet key={i} {...s} />;
          case 'guide':
            return <JournalSheet key={i} tab="notes" />;
          case 'journal':
            return <JournalSheet key={i} tab={s.tab} />;
          case 'playtest':
            return <PlaytestSheet key={i} />;
        }
        })();
        return (
          <SheetDepth.Provider key={i} value={depth}>
            <div style={hidden ? { display: 'none' } : undefined}>{el}</div>
          </SheetDepth.Provider>
        );
      })}
      {closingEvent ? <EventCard key={`done-${closingEvent.uid}`} ev={closingEvent} done /> : event && <EventCard key={event.uid} ev={event} />}
      {toast && !sheets.some((x) => x.kind !== 'confirm') && <Toast />}
      <PlaytestLayer />
      {guideTarget && <style>{`[data-guide="${guideTarget}"] { animation: guidepulse 1.1s ease-in-out 4; border-radius: 12px; }`}</style>}
    </div>
  );
}

