import { activeMods, clockRest, modProduct, modSum } from '../data/decrees';
import { answerAftermath } from '../politics/aftermath';
import { councilNewWeek, weeklyCouncil } from '../politics/council';
import { discoverLore, weeklyCrier, weeklyJory } from '../story/codex';
import { denIntel, level, licenseDues, trainCost, trainWeeks, upkeep, weeklyWorkshop } from '../economy/buildings';
import { ARREARS_LATER_DRIFT, CLOCK_RELAX, DUES_FLOOR, DUES_FRIENDLY_STANDING, DUES_RATE, CROWN_MISSED, CROWN_PAID, CROWN_PAYS_BELOW, LATER_YEARS_FROM } from './tuning';
import { triggerEvents } from '../story/scenes';
import { dateWarning, datesPhase, scheduleDates } from '../story/dates';
import { goodsValue, sealExpedition, settleExpedition, sellGoods } from '../expeditions/run';
import { CHANGES } from '../expeditions/data/content';
import { EXP_TUNING } from '../expeditions/tuning';
import { executeRival, planRival } from '../rivals/rival';
import { weeklyWar } from '../rivals/war';
import { chance } from './rng';
import type { GameState } from './types';
import { addDispatch, clamp, living, loanStillDue } from './util';
import { applyClock, applyStanding, earn, spend, track } from './effects';
import { generateRecruit } from '../people/members';
import { refreshBoard } from '../economy/board';
import { refreshMarket } from '../economy/market';
import { factionPerks } from '../politics/factions';
import { FEVER_HEAL, FIT_HEALTH, homeHeal } from '../people/health';

export interface Projection {
  week: number;
  wages: number;
  upkeep: number;
  /** license dues to the Treasury (year two on) */
  dues: number;
  supplies: number; // supply units consumed
  loan: number; // crowns the loan actually takes this week
  /** a payment falls due this week: paid, put off because a squad is away, or missed (no coin taken, a penalty added) */
  loanStatus?: 'paid' | 'waits' | 'missed';
  loanDue?: number;
  /** supplies run out this week: the rest go hungry (the guild doesn't buy more by itself) */
  hungry?: number;
  expectedIncome: number;
  balance: number;
}

export function weeklyWages(s: GameState): number {
  return living(s).reduce((sum, m) => sum + m.wage, 0);
}

/** Everything the guild pays each week before supplies and the loan: wages, upkeep and license dues. */
export function weeklyCosts(s: GameState): number {
  return weeklyWages(s) + upkeep(s) + licenseDues(s);
}

/**
 * Projected cash for the next weeks, following the order the week closes in:
 * squads due home pay their listed reward (the real outcome stays hidden until
 * then, so the planned length is used, not the sealed result), wages and upkeep
 * go out, then the loan is collected the way the Weighhouse does it: paid if the
 * coin is there, put off while a squad is away (up to three weeks), else missed.
 * Supplies are never bought automatically: a shortfall means hunger, not coin.
 */
export function projectLedger(s: GameState, weeks = 4): Projection[] {
  const out: Projection[] = [];
  let bal = s.crowns;
  let supplies = s.supplies;
  // a copy of each loan, run through the same collection as economyPhase: interest, early credit, waiting, rescheduling
  const loans = s.loans.map((l) => ({ ...l, waited: l.waited ?? 0, paidAhead: l.paidAhead ?? 0 }));
  const rate = modProduct(s, 'loanRate');
  let goods = goodsValue(s);
  for (let i = 0; i < weeks; i++) {
    const week = s.week + i;
    const wages = weeklyWages(s);
    const homeCount = living(s).filter((m) => m.status !== 'mission').length;
    const expectedIncome = s.missions.filter((m) => !m.report && m.dispatchedWeek + m.plannedWeeks - 1 === week).reduce((sum, m) => sum + m.contract.reward, 0);
    const hungry = Math.max(0, homeCount - supplies);
    supplies = Math.max(0, supplies - homeCount);
    // squads home this week are paid before the dues are reckoned, as in the real week
    const dues = licenseDues(s, bal + expectedIncome, week);
    bal += expectedIncome - wages - upkeep(s) - dues;
    let loan = 0;
    let loanStatus: Projection['loanStatus'];
    let loanDue: number | undefined;
    // the worst outcome of the week is the one shown
    const rank = { paid: 0, waits: 1, missed: 2 } as const;
    const mark = (st: 'paid' | 'waits' | 'missed') => {
      if (!loanStatus || rank[st] > rank[loanStatus]) loanStatus = st;
    };
    for (const l of loans) {
      if (l.principal <= 0.5) continue; // paid off: the game drops it
      l.principal *= 1 + l.weeklyRate * rate;
      if (l.dueWeek !== week) continue;
      const full = Math.min(l.paymentDue, Math.ceil(l.principal));
      const due = Math.max(0, full - Math.floor(l.paidAhead));
      const credit = full - due;
      if (due > 0) {
        loanDue = (loanDue ?? 0) + due;
        // short of coin: the goods are sold first, as the game does
        if (bal < due && goods > 0) {
          bal += goods;
          goods = 0;
        }
        // away past this week; a squad already overdue is plainly still out, so it counts as away too
        const away = s.missions.some((m) => !m.report && (m.dispatchedWeek + m.plannedWeeks - 1 > week || m.dispatchedWeek + m.plannedWeeks - 1 < s.week));
        if (bal < due && away && l.waited < 3) {
          l.waited += 1;
          l.dueWeek += 1;
          mark('waits');
          continue;
        }
      }
      const nextDue = Math.max(l.dueWeek - l.waited + 4, week + 2);
      l.waited = 0;
      if (due <= 0) l.paidAhead -= credit;
      else if (bal >= due) {
        bal -= due;
        loan += due;
        l.principal -= due;
        l.paidAhead = 0;
        mark('paid');
      } else {
        l.paidAhead = 0;
        l.principal += 20;
        mark('missed');
      }
      l.dueWeek = nextDue;
      l.paymentDue = Math.max(25, Math.round(l.principal * 0.06));
    }
    out.push({ week, wages, upkeep: upkeep(s), dues, supplies: homeCount, loan, loanStatus, loanDue, hungry: hungry || undefined, expectedIncome, balance: Math.round(bal) });
  }
  return out;
}

export function endWeekWarnings(s: GameState): string[] {
  const w: string[] = [];
  const idle = living(s).filter((m) => m.status === 'idle' && m.health >= 40 && m.assignment === 'rest' && m.fatigue < 10);
  if (idle.length) w.push(idle.length === 1 ? '1 rested member is doing nothing.' : `${idle.length} rested members are doing nothing.`);
  const home = living(s).filter((m) => m.status !== 'mission').length;
  if (s.supplies < home) w.push(`Supplies will run short: ${s.supplies} for ${home} mouths.`);
  const due = s.loans.find((l) => l.dueWeek === s.week);
  if (due && loanStillDue(due) > 0 && s.crowns - weeklyCosts(s) < loanStillDue(due)) w.push(`You can't cover this week's loan payment of ${loanStillDue(due)} silver.`);
  if (s.crowns - weeklyCosts(s) < 0) w.push(licenseDues(s) ? 'Wages, upkeep and license dues will put you in the red.' : 'Wages and upkeep will put you in the red.');
  const expiring = s.board.filter((c) => c.expiresWeek === s.week);
  const dw = dateWarning(s);
  if (dw) w.push(dw);
  if (expiring.length) w.push(expiring.length === 1 ? '1 contract expires this week.' : `${expiring.length} contracts expire this week.`);
  return w;
}

export function advanceWeek(s: GameState): string | undefined {
  if (s.gameOver) return 'The game is over';
  if (s.pendingEvents.length) return 'Answer the waiting dispatches first';
  homePhase(s);
  missionPhase(s);
  worldPhase(s);
  economyPhase(s);
  memberPhase(s);
  politicsPhase(s);
  datesPhase(s);
  clocksPhase(s);
  closeLedger(s);
  if (checkGameOver(s)) return undefined;
  startNewWeek(s);
  return undefined;
}

/** Members at home rest, train, gather rumors, labor or scout. */
function homePhase(s: GameState) {
  for (const m of living(s)) {
    // squads away carry their own wear: the trip's log settles it when they're home
    if (m.status === 'mission') continue;
    m.exposure = Math.max(0, (m.exposure ?? 0) - EXP_TUNING.exposure.homeDrop);
    if (m.fever) {
      m.fever.weeks -= 1;
      // a week in bed: they rest, though the fever keeps them from healing fully
      m.health = clamp(m.health + FEVER_HEAL, 0, 100);
      m.fatigue = clamp(m.fatigue - 30, 0, 100);
      if (m.fever.weeks > 0) continue;
      const c = m.fever.change;
      m.fever = undefined;
      if (!m.changes.includes(c)) m.changes.push(c);
      addDispatch(s, 'roster', `${m.name} is over the fever`, [`${m.name.split(' ')[0]} has recovered from the Sink fever. It left a lasting change: ${CHANGES[c].name.toLowerCase()}. ${CHANGES[c].text}`]);
      continue;
    }
    m.health = clamp(m.health + homeHeal(s, m), 0, 100);
    if (level(s, 'infirmary') >= 3) m.fatigue = clamp(m.fatigue - 5, 0, 100);
    m.fatigue = clamp(m.fatigue - 10, 0, 100);
    if (m.status === 'recovering' || m.health < FIT_HEALTH) {
      m.status = m.health >= FIT_HEALTH ? 'idle' : 'recovering';
      m.fatigue = clamp(m.fatigue - 10, 0, 100);
      continue;
    }
    switch (m.assignment) {
      case 'rest':
        m.fatigue = clamp(m.fatigue - 20, 0, 100);
        // a week of real rest mends a squad that came home hurt
        m.health = clamp(m.health + 5 + EXP_TUNING.home.restHeal, 0, 100);
        m.morale = clamp(m.morale + 2, 0, 100);
        break;
      case 'train': {
        if (s.crowns >= trainCost(s)) {
          spend(s, 'Training', trainCost(s));
          if (level(s, 'yard') >= 3) m.xp += 1;
          m.trainProgress += 1;
          m.fatigue = clamp(m.fatigue + 12, 0, 100);
          const attr = m.trainAttr ?? 'might';
          if (m.trainProgress >= trainWeeks(s)) {
            m.trainProgress = 0;
            if (m.attrs[attr] < 10) {
              m.attrs[attr] += 1;
              addDispatch(s, 'roster', `${m.name} completed training`, [`${attr[0].toUpperCase()}${attr.slice(1)} is now ${m.attrs[attr]}.`]);
            }
          }
        }
        break;
      }
      case 'rumors': {
        const gain = ['envoy', 'infiltrator', 'scout'].includes(m.profession) ? 2 : 1;
        s.intel += gain;
        m.fatigue = clamp(m.fatigue + 5, 0, 100);
        break;
      }
      case 'guard':
        // watching the doors: tiring, but the hall is safer (see war.ts)
        m.fatigue = clamp(m.fatigue + 4, 0, 100);
        break;
      case 'labor': {
        earn(s, 'Dock labor', 4 + Math.round(m.attrs.might * 0.8));
        m.fatigue = clamp(m.fatigue + 15, 0, 100);
        m.morale = clamp(m.morale - 3, 0, 100);
        break;
      }
      case 'scout': {
        const c = s.board.find((x) => x.id === m.scoutTarget);
        m.fatigue = clamp(m.fatigue + 10, 0, 100);
        if (c) {
          const all = ['scout', 'skirmisher', 'infiltrator'].includes(m.profession);
          const hidden = c.hidden.filter((h) => !h.revealed);
          for (const h of all ? hidden : hidden.slice(0, 1)) h.revealed = true;
          if (hidden.length) track(s, 'reveal');
          addDispatch(s, 'info', `${m.name} scouted "${c.title}"`, [
            hidden.length ? `Revealed: ${(all ? hidden : hidden.slice(0, 1)).map((h) => h.trueTag).join(', ')}.` : 'Nothing new was learned.',
          ]);
        }
        m.assignment = 'rest';
        m.scoutTarget = undefined;
        break;
      }
    }
  }
}

/** Squads leave the yard (their trips are sealed), and squads whose trips are over come home. */
function missionPhase(s: GameState) {
  for (const ms of s.missions) {
    if (ms.sealed || ms.report) continue;
    // simulated again with the squad as it leaves: gear changed in the yard or a scene at the door counts
    ms.sealed = true;
    sealExpedition(s, ms);
  }
  for (const ms of [...s.missions]) {
    if (!ms.report && ms.returnWeek <= s.week) settleExpedition(s, ms);
    if (ms.report && ms.returnWeek <= s.week) {
      // anyone still marked away on it comes in (a classic squad that had its report before the save moved across)
      for (const m of s.members) {
        if (m.status !== 'mission' || m.missionId !== ms.id) continue;
        m.status = m.health < FIT_HEALTH ? 'recovering' : 'idle';
        m.missionId = undefined;
        m.assignment = 'rest';
      }
      s.missions = s.missions.filter((x) => x !== ms);
      s.history.push(ms);
      if (s.history.length > 30) s.history.shift();
    }
  }
}

/** Rivals act, feuds move, the Council sits, and the city talks. */
function worldPhase(s: GameState) {
  executeRival(s);
  weeklyWar(s);
  weeklyCouncil(s);
  weeklyCrier(s);
  weeklyJory(s);
  discoverLore(s);
}

/** Wages, upkeep, workshops, supplies and the loan. */
function economyPhase(s: GameState) {
  const crew = living(s);
  const wages = weeklyWages(s);
  // dues are reckoned on the silver held as the week closes, before the bills
  const dues = licenseDues(s);
  spend(s, 'Wages', wages);
  spend(s, 'Hall & buildings upkeep', upkeep(s));
  if (dues) spend(s, 'License dues', dues);
  if (denIntel(s)) s.intel += denIntel(s);
  weeklyWorkshop(s);
  const mouths = crew.filter((m) => m.status !== 'mission').length;
  if (s.supplies >= mouths) s.supplies -= mouths;
  else {
    const hungry = mouths - s.supplies;
    s.supplies = 0;
    for (const m of crew.filter((x) => x.status !== 'mission').slice(0, hungry)) {
      m.morale = clamp(m.morale - 10, 0, 100);
      m.fatigue = clamp(m.fatigue + 10, 0, 100);
    }
    addDispatch(s, 'warning', 'Short of supplies', [hungry === 1 ? '1 member went hungry this week. Their morale fell.' : `${hungry} members went hungry this week. Their morale fell.`]);
  }
  for (const loan of s.loans) {
    loan.principal *= 1 + loan.weeklyRate * modProduct(s, 'loanRate');
    if (loan.dueWeek === s.week) {
      // early repayments since the last collection count toward this one
      const full = Math.min(loan.paymentDue, Math.ceil(loan.principal));
      const credit = full - loanStillDue(loan);
      const due = full - credit;
      // short of coin: sell what the squads brought back, and if a squad is still away, the Weighhouse waits for it
      if (due > 0 && s.crowns < due && Object.values(s.goods ?? {}).some((n) => (n ?? 0) > 0)) {
        const got = sellGoods(s);
        addDispatch(s, 'economy', 'Goods sold to pay the loan', [`The coin at home fell short, so the guild sold its goods for ${got} silver to make the payment.`]);
      }
      if (due > 0 && s.crowns < due && s.missions.some((m) => !m.report && m.returnWeek > s.week) && (loan.waited ?? 0) < 3) {
        loan.waited = (loan.waited ?? 0) + 1;
        loan.dueWeek += 1;
        addDispatch(s, 'economy', 'The lender waits', [`The payment of ${due} silver is due, and a squad is still away. The lender will wait one week for it. The payment is now due in week ${loan.dueWeek}. ${loan.waited === 3 ? 'It will not wait again.' : 'It will wait at most three weeks in all.'}`]);
        continue;
      }
      // the schedule keeps its old rhythm (weeks spent waiting come off the next interval), but never less than two weeks' grace
      const waited = loan.waited ?? 0;
      loan.waited = 0;
      const nextDue = Math.max(loan.dueWeek - waited + 4, s.week + 2);
      if (due <= 0) {
        loan.paidAhead = (loan.paidAhead ?? 0) - credit;
        const left = Math.floor(loan.paidAhead);
        addDispatch(s, 'economy', 'Loan payment covered', [
          `The ${full} silver due this week was paid early, so the lender takes nothing. You still owe ${Math.ceil(loan.principal)} silver.${left > 0 ? ` The other ${left} silver you paid early counts toward the next payment, due in week ${nextDue}.` : ` The next payment is due in week ${nextDue}.`}`,
        ]);
      } else if (s.crowns >= due) {
        spend(s, 'Loan payment', due);
        loan.principal -= due;
        loan.paidAhead = 0;
        addDispatch(s, 'economy', 'Loan payment made', [`You paid the lender ${credit ? `the last ${due} of the ${full} silver due, since ${credit} was paid early` : `${due} silver`}. You still owe ${Math.ceil(loan.principal)} silver. The next payment is due in week ${nextDue}.`]);
      } else {
        // what was paid early still counts: the penalty is for the part left unpaid
        loan.paidAhead = 0;
        loan.missed += 1;
        loan.principal += 20;
        applyStanding(s, loan.lender, -8);
        addDispatch(s, 'warning', 'Missed loan payment!', [
          `You could not pay the ${due} silver ${credit ? `still due (${credit} of the ${full} was paid early)` : 'due'}. A 20-silver penalty was added to the loan. Lender standing −8.`,
          `Missed payments: ${loan.missed} of 3. At 3, your assets will be seized. The next payment is due in week ${nextDue}.`,
        ]);
      }
      loan.dueWeek = nextDue;
      loan.paymentDue = Math.max(25, Math.round(loan.principal * 0.06));
    }
  }
  s.loans = s.loans.filter((l) => l.principal > 0.5);
  // pay and costs from Act II part C's choices (the chain house, the pennies)
  answerAftermath(s);

  // pay or fail to pay
  if (s.crowns < 0) {
    s.insolventWeeks += 1;
    for (const m of crew) {
      m.weeksUnpaid += 1;
      m.loyalty = clamp(m.loyalty - (m.traits.includes('greedy') ? 20 : 10), 0, 100);
    }
    addDispatch(s, 'warning', 'The guild is in the red', [
      `You couldn't pay wages this week, so everyone's loyalty fell. Weeks in the red: ${s.insolventWeeks} of 4. At 4, the guild goes bankrupt.`,
    ]);
  } else {
    s.insolventWeeks = 0;
    for (const m of crew) m.weeksUnpaid = 0;
  }
}

/** Loyalty and morale drift; the unhappy may desert. */
function memberPhase(s: GameState) {
  const crew = living(s);
  for (const m of crew) {
    if (m.morale < 30) m.loyalty = clamp(m.loyalty - 2, 0, 100);
    else if (m.morale > 65 && m.weeksUnpaid === 0) m.loyalty = clamp(m.loyalty + 1, 0, 100);
    m.morale = clamp(m.morale + (50 - m.morale) * 0.05, 0, 100);
    if (m.status === 'idle' && m.loyalty < 15 && chance(s, 0.35)) {
      m.status = 'left';
      m.causeOfDeath = 'Deserted';
      m.loadout = { consumables: [] };
      addDispatch(s, 'roster', `${m.name} has deserted`, ['Their loyalty was too low, so they left the guild.']);
    }
  }
}

/** Faction perks, Heat, and the charter. */
function politicsPhase(s: GameState) {
  factionPerks(s);
  s.heat = clamp(s.heat - (s.factions.exchequer.standing >= 30 ? 3 : 2) - modSum(s, 'heatDecay'), 0, 100);
  if (s.heat >= 80) applyStanding(s, 'exchequer', -3);
  const charterDanger = s.factions.exchequer.standing <= -60 || s.heat >= 100;
  s.charterWeeks = charterDanger ? s.charterWeeks + 1 : 0;
  if (charterDanger) {
    addDispatch(s, 'warning', 'Your guild license is in danger', [
      `The Treasury is preparing to revoke your guild license. Weeks remaining: ${6 - s.charterWeeks}. Raise Treasury standing above −60 and keep Heat below 100.`,
    ]);
  }
}

/** Decrees and the Debt move the world clocks. */
function clocksPhase(s: GameState) {
  for (const m of activeMods(s)) for (const [c, v] of Object.entries(m.clocks ?? {})) applyClock(s, c as never, v!);
  const later = s.week >= LATER_YEARS_FROM;
  // the lost silver convoy weighs on the Crown for the rest of year one
  applyClock(s, 'arrears', later ? ARREARS_LATER_DRIFT : 0.6 + (s.flags.silver_lost ? 1.2 : 0));
  applyClock(s, 'leverage', 0.3 + s.clocks.arrears / 200);
  applyClock(s, 'unrest', 0.2 + (s.clocks.arrears > 50 ? 0.4 : 0) - (s.factions.lowertown.standing > 30 ? 0.3 : 0));
  applyClock(s, 'cointrust', -0.15 - (s.clocks.arrears > 60 ? 0.3 : 0));
  if (!later) return;
  // from year two the clocks relax toward their resting levels, so they swing instead of sitting at a limit
  // the Crown's Answer moves the resting levels for good, so its effects last (clockRest)
  for (const c of ['arrears', 'leverage', 'unrest'] as const) if (s.clocks[c] > clockRest(s, c)) applyClock(s, c, (clockRest(s, c) - s.clocks[c]) * CLOCK_RELAX);
  applyClock(s, 'cointrust', (clockRest(s, 'cointrust') - s.clocks.cointrust) * CLOCK_RELAX);
  crownPaymentDay(s);
}

/**
 * The last week of each season from year two: the Crown pays the bank, or misses
 * (docs/design/ARC.md M3). Every payment day is recorded in `crownPayments`. They stop
 * once the Crown has stopped paying (`answer_default`).
 */
function crownPaymentDay(s: GameState) {
  if (s.week % 12 !== 0 || s.flags.answer_default) return;
  const paid = s.clocks.arrears < CROWN_PAYS_BELOW;
  (s.crownPayments ??= []).push({ week: s.week, paid });
  if (paid) {
    applyClock(s, 'arrears', CROWN_PAID.arrears);
    applyClock(s, 'cointrust', CROWN_PAID.cointrust);
    addDispatch(s, 'politics', "The Crown made its payment", [`On the Crown's payment day, the Treasury paid the bank in full. Late payments −${Math.abs(CROWN_PAID.arrears)}, Coin Trust +${CROWN_PAID.cointrust}.`]);
  } else {
    applyClock(s, 'leverage', CROWN_MISSED.leverage);
    applyClock(s, 'unrest', CROWN_MISSED.unrest);
    addDispatch(s, 'politics', 'The Crown missed its payment', [`On the Crown's payment day, the Treasury couldn't pay the bank. Ostrander's gains more control over the realm. Leverage +${CROWN_MISSED.leverage}, Unrest +${CROWN_MISSED.unrest}.`, `The Crown pays when Late payments is below ${CROWN_PAYS_BELOW}.`]);
  }
}

/** Write the week into the ledger. */
function closeLedger(s: GameState) {
  s.ledger.push({ week: s.week, income: s.weekBook.income, expenses: s.weekBook.expenses, balance: s.crowns });
  if (s.ledger.length > 52) s.ledger.shift();
  s.weekBook = { income: {}, expenses: {} };
}

/** Ends the game if the guild is bankrupt, has lost its charter, or has nobody left. Returns true if it did. */
function checkGameOver(s: GameState): boolean {
  const loan = s.loans[0];
  if (s.insolventWeeks >= 4 || (loan && loan.missed >= 3)) {
    s.gameOver = {
      reason: 'bankrupt',
      week: s.week,
      text: 'The lender\'s bailiffs come with a writ and seize the hall and everything in it. Ledger & Blade is finished.',
    };
    return true;
  }
  if (s.charterWeeks >= 6) {
    s.gameOver = {
      reason: 'charter',
      week: s.week,
      text: 'The Treasury revokes your guild license. Without it, the guild can\'t take contracts, so it disbands.',
    };
    return true;
  }
  if (living(s).length === 0 && s.crowns < 40) {
    s.gameOver = { reason: 'collapse', week: s.week, text: 'Everyone in the guild is dead or gone, and there is no money to hire more. The guild is finished.' };
    return true;
  }
  return false;
}

/** Turn the page: new recruits, market, board, rival plans and events. */
function startNewWeek(s: GameState) {
  s.week += 1;
  s.petitioned = [];
  councilNewWeek(s);
  s.recruits = s.recruits.filter((r) => r.expiresWeek >= s.week);
  while (s.recruits.length < 3) s.recruits.push(generateRecruit(s));
  refreshMarket(s);
  refreshBoard(s);
  planRival(s);
  if (s.week === LATER_YEARS_FROM)
    addDispatch(s, 'economy', 'The Treasury charges license dues', [
      `From this week, the Treasury charges every licensed guild dues toward the Crown's debt. Each week the guild pays ${Math.round(DUES_RATE * 1000)} silver in every 1,000 it holds above ${DUES_FLOOR.toLocaleString('en-US')}. Unsold loot counts at its market value.`,
      `With Treasury standing of ${DUES_FRIENDLY_STANDING} or more, the dues are a quarter less. Silver spent on the guild pays no dues.`,
    ]);
  triggerEvents(s);
  discoverLore(s);
  scheduleDates(s);
}

