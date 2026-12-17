// The Council engine (act2-1): seats as state (ARC M1) and the Crown's Answer (M2),
// with docs/design/ARC.md §7.1 rows 1–9 as constructed states.
import { describe, expect, it } from 'vitest';
import {
  advanceWeek,
  answerLobbyCost,
  answerSetup,
  answerTally,
  answerVote,
  applyEventEffect,
  canLobbyAnswer,
  councilNewWeek,
  declareAnswer,
  fennLean,
  fennTrust,
  licenseDues,
  lobbyAnswer,
  moveSeats,
  newGame,
  postAnswer,
  stepsNeeded,
  resolveAnswer,
  answerRivalLobbying,
  seatHolders,
  seatsOf,
  tally,
  upkeep,
  ANSWER_POST_WEEK,
  ANSWER_LOBBY_CLOSES,
  DECREES,
  DUES_FLOOR,
  SPRING_AUDIT_WEEK,
  TOTAL_SEATS,
  type AnswerId,
  type FactId,
  type FactionId,
  type GameState,
} from '../src/engine';

const sumSeats = (s: GameState) => Object.values(s.council.seats).reduce((t, n) => t + (n ?? 0), 0);

/** A guild at the given week with nothing pending, rich in Influence, and the Hobbs quiet unless a test wakes them. */
function at(week: number, flags: FactId[] = [], cointrust = 50): GameState {
  const s = newGame(9100);
  s.week = week;
  s.pendingEvents = [];
  s.influence = 200;
  s.clocks.cointrust = cointrust;
  s.rivals.hobbs.active = false;
  for (const f of flags) s.flags[f] = true;
  return s;
}

/** The Answer posted at week 67 with the given facts. */
function answerAt(flags: FactId[] = [], cointrust = 50, before?: (s: GameState) => void) {
  const s = at(ANSWER_POST_WEEK, flags, cointrust);
  before?.(s);
  postAnswer(s);
  return s;
}

/** Lobby the holders in order, one a week, starting in week 67 (one holder per week each). */
function lobbyRoute(s: GameState, route: FactionId[]) {
  const counts: Partial<Record<FactionId, number>> = {};
  let spent = 0;
  for (const h of route) {
    const before = s.influence;
    const err = lobbyAnswer(s, h);
    expect(err, `lobby ${h} in week ${s.week}`).toBeUndefined();
    spent += before - s.influence;
    counts[h] = (counts[h] ?? 0) + 1;
    // next lobby of the same holder needs a new week
    s.week += 1;
  }
  return spent;
}

const winner = (s: GameState) => answerTally(s).winner;

describe('M1: Council seats as state', () => {
  it('start with the table of nine and always add up to nine', () => {
    const s = newGame(1);
    expect(s.council.seats).toEqual({ exchequer: 3, weighhouse: 2, ostranders: 2, lowertown: 2 });
    expect(sumSeats(s)).toBe(TOTAL_SEATS);
    moveSeats(s, 'ostranders', 'fourteen', 2);
    moveSeats(s, 'exchequer', 'oda', 1);
    moveSeats(s, 'lowertown', 'vacant', 5); // only what it has
    expect(sumSeats(s)).toBe(TOTAL_SEATS);
    expect(seatsOf(s, 'lowertown')).toBe(0);
    expect(seatHolders(s)).toEqual(['exchequer', 'weighhouse', 'fourteen', 'oda', 'vacant']);
  });

  it('apply every row of ARC §4.2 in turn', () => {
    const s = newGame(2);
    const row = () => ['exchequer', 'weighhouse', 'ostranders', 'lowertown', 'fourteen', 'oda'].map((h) => seatsOf(s, h as FactionId)).join('/');
    moveSeats(s, 'ostranders', 'fourteen', 2); // seats_bought
    expect(row()).toBe('3/2/0/2/2/0');
    moveSeats(s, 'exchequer', 'ostranders', 1); // answer_sell after seats_bought
    expect(row()).toBe('2/2/1/2/2/0');
    const t = newGame(3);
    moveSeats(t, 'exchequer', 'oda', 1); // oda_seat
    expect(['exchequer', 'oda'].map((h) => seatsOf(t, h as FactionId))).toEqual([2, 1]);
    for (const to of ['fourteen', 'lowertown', 'vacant'] as const) {
      const u = newGame(4); // answer_default + seats_fourteen / seats_lowertown / seats_empty
      moveSeats(u, 'ostranders', to, 2);
      expect(seatsOf(u, 'ostranders')).toBe(0);
      expect(sumSeats(u)).toBe(TOTAL_SEATS);
    }
  });

  it('move through a scene effect', () => {
    const s = newGame(5);
    const lines: string[] = [];
    applyEventEffect(s, { seat: { from: 'ostranders', to: 'fourteen', n: 2 } }, s.pendingEvents[0] ?? ({} as never), lines);
    expect(seatsOf(s, 'fourteen')).toBe(2);
    expect(lines.join(' ')).toMatch(/The Fourteen now holds 2 of the nine Council seats/);
  });

  it('empty seats abstain, and a tie fails a decree', () => {
    const s = newGame(6);
    moveSeats(s, 'ostranders', 'vacant', 2);
    moveSeats(s, 'exchequer', 'oda', 1);
    const item = { id: 'usury_cap', base: {}, positions: { exchequer: 1, weighhouse: -1, lowertown: 0, oda: 0 }, player: 0 } as const;
    const t = tally(s, { ...item, positions: { ...item.positions } });
    expect(t).toMatchObject({ votesFor: 2, votesAgainst: 2, abstaining: 2, passes: false });
  });

  it("new holders vote their own positions, and Ostrander's abstains on the debt after the audit", () => {
    const s = newGame(7);
    moveSeats(s, 'ostranders', 'fourteen', 2);
    const usury = DECREES.find((d) => d.id === 'usury_cap')!;
    const t = tally(s, { id: usury.id, base: { ...usury.positions }, positions: { ...usury.positions }, player: 0 });
    // Treasury 0, lender −1 (2), Lower Town +1 (2), the Fourteen +1 (2)
    expect([t.votesFor, t.votesAgainst]).toEqual([4, 2]);
    const u = newGame(8);
    u.flags.seat_audit_passed = true;
    const levy = DECREES.find((d) => d.id === 'grain_levy')!;
    expect(tally(u, { id: levy.id, base: { ...levy.positions }, positions: { ...levy.positions }, player: 0 })).toMatchObject({ votesFor: 3, abstaining: 2 });
    const collectors = DECREES.find((d) => d.id === 'collectors_license')!;
    expect(tally(u, { id: collectors.id, base: { ...collectors.positions }, positions: { ...collectors.positions }, player: 0 }).abstaining).toBe(0);
  });

  it('every decree has a position for the Fourteen and Saint Oda’s', () => {
    for (const d of DECREES) {
      expect(d.positions.fourteen, d.id).toBeDefined();
      expect(d.positions.oda, d.id).toBeDefined();
    }
  });

  it('keeps the new decrees out of year one', () => {
    const s = at(40);
    for (const id of ['seat_audit', 'combination_act', 'crown_mills', 'war_levy']) expect(DECREES.find((d) => d.id === id)!.available!(s), id).toBe(false);
    const t = at(50);
    for (const id of ['seat_audit', 'crown_mills']) expect(DECREES.find((d) => d.id === id)!.available!(t), id).toBe(true);
    // the Act Against Strikes is on the agenda in year two until the porters' strike has happened (act2-3)
    const strikes = DECREES.find((d) => d.id === 'combination_act')!;
    expect(strikes.available!(t)).toBe(true);
    t.eventWeeks.dagny_strike = 50;
    expect(strikes.available!(t)).toBe(false);
  });

  it("puts the audit on the spring agenda of year two while Ostrander's holds seats", () => {
    for (let seed = 0; seed < 10; seed++) {
      const s = newGame(200 + seed);
      s.week = SPRING_AUDIT_WEEK;
      s.council.agenda = [];
      councilNewWeek(s);
      expect(s.council.agenda.map((a) => a.id)).toContain('seat_audit');
      expect(s.council.agenda.length).toBe(2);
    }
    const s = newGame(300);
    moveSeats(s, 'ostranders', 'fourteen', 2);
    s.week = SPRING_AUDIT_WEEK;
    councilNewWeek(s);
    expect(s.council.agenda.map((a) => a.id)).not.toContain('seat_audit');
  });

  it('passing the audit sets its fact', () => {
    const s = at(SPRING_AUDIT_WEEK);
    councilNewWeek(s);
    const item = s.council.agenda.find((a) => a.id === 'seat_audit')!;
    item.positions = { exchequer: 1, weighhouse: 1, ostranders: -1, lowertown: 1 };
    while (s.council.agenda.length) {
      s.pendingEvents = [];
      advanceWeek(s);
    }
    expect(s.flags.seat_audit_passed).toBe(true);
  });

  it('the Hobbs stop lobbying ordinary decrees once the firm has closed', () => {
    const s = at(7);
    s.rivals.hobbs.active = false;
    s.rivals.hobbs.aggression = 1;
    councilNewWeek(s);
    const before = JSON.stringify(s.council.agenda);
    for (let w = 0; w < 4; w++) {
      s.pendingEvents = [];
      advanceWeek(s);
    }
    expect(s.dispatches.some((d) => d.title === 'Hobb & Daughters work the Council')).toBe(false);
    void before;
  });

  it('the Licensed Guilds Tax raises the license dues from year two instead of adding a flat fee', () => {
    const y1 = at(30);
    const base1 = upkeep(y1);
    y1.council.active.push({ id: 'guild_tax', untilWeek: 40 });
    expect(upkeep(y1)).toBe(base1 + 10);
    const y2 = at(60);
    y2.crowns = DUES_FLOOR + 2000;
    const dues = licenseDues(y2);
    const base2 = upkeep(y2);
    y2.council.active.push({ id: 'guild_tax', untilWeek: 70 });
    expect(upkeep(y2)).toBe(base2);
    expect(licenseDues(y2)).toBe(Math.round(dues * 1.5));
  });
});

describe('M4: Fenn’s trust and lean', () => {
  it('adds up the facts of ARC §1.3', () => {
    expect(fennTrust(at(60))).toBe(0);
    expect(fennTrust(at(60, ['silver_delivered', 'count_done', 'tapestry_sold']))).toBe(3);
    expect(fennTrust(at(60, ['fenn_stakes', 'fenn_ally']))).toBe(4);
    expect(fennTrust(at(60, ['silver_abandoned', 'silver_lost']))).toBe(-2);
    expect(fennTrust(at(60, ['silver_lost', 'tapestry_lost', 'silver_declined']))).toBe(-3);
    expect(fennTrust(at(60, ['vets_pensions_paid', 'penny_sold_fenn', 'tapestry_bought']))).toBe(3);
  });

  it('leans sell after the lost silver, debase while the coin holds, else tax', () => {
    expect(fennLean(at(60, ['silver_lost'], 60))).toBe('sell');
    expect(fennLean(at(60, [], 45))).toBe('debase');
    expect(fennLean(at(60, [], 44))).toBe('tax');
    expect(fennLean(at(60, ['coop_fund_paid'], 30))).toBe('debase');
    expect(fennLean(at(60, ['coop_fund_paid', 'strike_broken'], 30))).toBe('tax');
    const s = at(60, [], 60);
    s.council.history.push({ week: 48, id: 'crown_mills', passed: true, votesFor: 5, votesAgainst: 4, player: 0 });
    expect(fennLean(s)).toBe('sell');
  });
});

describe('M2: the Crown’s Answer', () => {
  it('is posted in week 67 as the only item, and resolves at the end of week 72', () => {
    const s = at(ANSWER_POST_WEEK - 1);
    s.crowns = 5000;
    s.loans = [];
    s.council.agenda = [];
    s.council.active = [{ id: 'grain_levy', untilWeek: 80 }];
    advanceWeek(s);
    expect(s.week).toBe(ANSWER_POST_WEEK);
    expect(s.council.question?.options).toEqual(['sell', 'tax', 'debase', 'default']);
    expect(s.council.agenda).toEqual([]);
    const arrears = s.clocks.arrears;
    while (s.week <= 72) {
      s.pendingEvents = [];
      advanceWeek(s);
    }
    expect(s.council.question).toBeUndefined();
    expect(s.flags.answer_sell).toBe(true);
    expect(s.council.answerResult?.answer).toBe('sell');
    expect(seatsOf(s, 'exchequer')).toBe(2);
    expect(seatsOf(s, 'ostranders')).toBe(3);
    expect(s.clocks.arrears).toBeLessThan(arrears - 20);
    // the Answer replaces the grain levy, which ends at once, and it leaves the pool
    expect(s.council.active.some((a) => a.id === 'grain_levy')).toBe(false);
    expect(DECREES.find((d) => d.id === 'grain_levy')!.available!(s)).toBe(false);
  });

  // §7.1 row 1: no levers
  it('row 1: left alone, the Council sells, whatever Fenn leans', () => {
    for (const [flags, ct] of [[[], 60], [[], 30], [['silver_lost'], 50], [['silver_delivered'], 50], [['silver_declined'], 40]] as [FactId[], number][]) {
      const s = answerAt(flags, ct);
      expect(winner(s), `${flags} ${ct}`).toBe('sell');
    }
  });

  it('row 1: default costs three steps on the Treasury', () => {
    const s = answerAt([], 60);
    declareAnswer(s, 'default');
    const spent = lobbyRoute(s, ['exchequer', 'exchequer', 'exchequer']);
    expect(spent).toBe(3 + 5 + 7);
    expect(answerVote(s, 'exchequer')).toBe('default');
    expect(answerTally(s).counts).toMatchObject({ default: 5, sell: 4 });
    expect(winner(s)).toBe('default');
  });

  it('row 1: tax is the Treasury plus the lender; debase is the Treasury plus the Lower Town', () => {
    const tax = answerAt([], 60); // Fenn leans debase
    declareAnswer(tax, 'tax');
    lobbyRoute(tax, ['exchequer', 'weighhouse', 'exchequer', 'exchequer']);
    expect(winner(tax)).toBe('tax');
    const deb = answerAt([], 30); // Fenn leans tax
    declareAnswer(deb, 'debase');
    lobbyRoute(deb, ['exchequer', 'lowertown', 'exchequer', 'exchequer']);
    expect(winner(deb)).toBe('debase');
  });

  it("row 2: with Fenn's trust, the advice sets the Treasury", () => {
    expect(winner(answerAt(['advice_default']))).toBe('default');
    expect(winner(answerAt(['advice_tax']))).toBe('sell'); // 3 is short of the bank's 4
    const tax = answerAt(['advice_tax']);
    declareAnswer(tax, 'tax');
    lobbyRoute(tax, ['weighhouse']);
    expect(winner(tax)).toBe('tax');
    const deb = answerAt(['advice_debase']);
    declareAnswer(deb, 'debase');
    lobbyRoute(deb, ['lowertown']);
    expect(winner(deb)).toBe('debase');
    expect(answerSetup(answerAt(['advice_sell'])).fixed).toContain('exchequer');
  });

  it('row 3: the Fourteen in the bank’s seats tip a passive vote to default unless Fenn leans sell', () => {
    const bought = (s: GameState) => moveSeats(s, 'ostranders', 'fourteen', 2);
    expect(winner(answerAt(['seats_bought'], 60, bought))).toBe('default');
    expect(winner(answerAt(['seats_bought'], 30, bought))).toBe('default');
    expect(winner(answerAt(['seats_bought', 'silver_lost'], 50, bought))).toBe('sell');
    const tax = answerAt(['seats_bought', 'advice_tax'], 50, bought);
    declareAnswer(tax, 'tax');
    lobbyRoute(tax, ['weighhouse']);
    expect(winner(tax)).toBe('tax');
    const deb = answerAt(['seats_bought', 'advice_debase'], 50, bought);
    declareAnswer(deb, 'debase');
    lobbyRoute(deb, ['fourteen']);
    expect(winner(deb)).toBe('debase');
    expect(winner(answerAt(['seats_bought', 'advice_sell'], 50, bought))).toBe('sell');
  });

  it("row 4: after the audit, Ostrander's abstains and the Treasury's lean wins", () => {
    for (const [ct, lean] of [[60, 'debase'], [30, 'tax']] as const) {
      const s = answerAt(['seat_audit_passed'], ct);
      expect(answerVote(s, 'ostranders')).toBe('abstain');
      expect(winner(s)).toBe(lean);
    }
    expect(canLobbyAnswer(answerAt(['seat_audit_passed']), 'ostranders')).toMatch(/declare/i);
  });

  it("row 5: the lender undecided after the treaty is exposed or Coster is ruined", () => {
    for (const f of ['treaty_exposed', 'coster_ruined'] as const) {
      const s = answerAt([f], 60);
      expect(answerVote(s, 'weighhouse')).toBe('none');
      expect(winner(s)).toBe('debase');
    }
  });

  it('row 6: the lender follows the guild, except to put less silver in the penny', () => {
    for (const f of ['coster_owned', 'orme_votes_bought'] as const) {
      const s = answerAt([f], 60); // Fenn leans debase
      declareAnswer(s, 'debase');
      expect(answerVote(s, 'weighhouse')).toBe('sell');
      declareAnswer(s, 'tax');
      expect(answerVote(s, 'weighhouse')).toBe('tax');
      declareAnswer(s, 'default');
      // act2-3: the lender holds Crown paper, so even when it follows the guild it takes one lobby step to vote to stop paying
      expect(answerVote(s, 'weighhouse')).toBe('sell');
      expect(stepsNeeded(s, 'weighhouse')).toBe(1);
      lobbyRoute(s, ['weighhouse']);
      expect(answerVote(s, 'weighhouse')).toBe('default');
      expect(winner(s)).toBe('default'); // L2 + LT2 against O2 and T3 on debase
    }
    const lean = answerAt(['coster_owned', 'silver_lost']); // Fenn leans sell: T3 + O2 beat L + LT
    declareAnswer(lean, 'default');
    lobbyRoute(lean, ['weighhouse']);
    expect(winner(lean)).toBe('sell');
    const audit = answerAt(['coster_owned', 'silver_lost', 'seat_audit_passed']);
    declareAnswer(audit, 'default');
    lobbyRoute(audit, ['weighhouse']);
    expect(winner(audit)).toBe('default');
  });

  it('row 7: after joining the strike the Lower Town follows the guild, except a tax', () => {
    const s = answerAt(['strike_joined'], 30);
    declareAnswer(s, 'debase');
    expect(answerVote(s, 'lowertown')).toBe('debase');
    declareAnswer(s, 'tax');
    expect(answerVote(s, 'lowertown')).toBe('default');
  });

  it('row 8: after breaking the strike the Lower Town is locked on default and the lender leans tax', () => {
    expect(winner(answerAt(['strike_broken'], 60))).toBe('debase');
    expect(winner(answerAt(['strike_broken'], 30))).toBe('tax');
    expect(winner(answerAt(['strike_broken', 'silver_lost']))).toBe('sell');
    const s = answerAt(['strike_broken'], 60);
    declareAnswer(s, 'sell');
    expect(canLobbyAnswer(s, 'lowertown')).toMatch(/broke the strike/);
    declareAnswer(s, 'default');
    lobbyRoute(s, ['exchequer', 'exchequer', 'exchequer']);
    expect(winner(s)).toBe('default');
  });

  it('row 9: the Hobbs lobby for selling, but never move a holder a scene fixed', () => {
    const s = answerAt(['advice_default'], 60);
    s.rivals.hobbs.active = true;
    s.rivals.hobbs.aggression = 1;
    declareAnswer(s, 'default');
    for (let i = 0; i < 40; i++) answerRivalLobbying(s);
    expect(answerVote(s, 'exchequer')).toBe('default'); // fixed by the advice
    expect(answerVote(s, 'lowertown')).toBe('sell'); // moved
    // a Hobbs step takes one of the guild's steps away
    const t = answerAt([], 60);
    t.rivals.hobbs.active = true;
    t.rivals.hobbs.aggression = 1;
    declareAnswer(t, 'default');
    lobbyRoute(t, ['exchequer', 'exchequer']);
    expect(t.council.question!.steps.exchequer).toBe(2);
    let tries = 0;
    while (t.council.question!.steps.exchequer === 2 && tries++ < 200) {
      t.council.lobbied = {};
      answerRivalLobbying(t);
    }
    expect(t.council.question!.steps.exchequer ?? 0).toBeLessThan(2);
    // and they stop when the firm is gone
    const u = answerAt([], 60);
    u.rivals.hobbs.aggression = 1;
    for (let i = 0; i < 40; i++) answerRivalLobbying(u);
    expect(answerVote(u, 'lowertown')).toBe('default');
  });

  it('locks hold, and say why', () => {
    const s = answerAt([], 60);
    declareAnswer(s, 'debase');
    expect(canLobbyAnswer(s, 'weighhouse')).toMatch(/less silver/);
    expect(canLobbyAnswer(s, 'ostranders')).toMatch(/only to sell/);
    declareAnswer(s, 'tax');
    expect(canLobbyAnswer(s, 'lowertown')).toMatch(/tax itself/);
    expect(lobbyAnswer(s, 'lowertown')).toMatch(/tax itself/);
    const c = answerAt(['coster_left'], 60);
    declareAnswer(c, 'default');
    expect(canLobbyAnswer(c, 'weighhouse')).toMatch(/Coster/);
  });

  it('costs rise per step, one holder a week, and close after week 71', () => {
    const s = answerAt([], 60);
    expect(canLobbyAnswer(s, 'exchequer')).toMatch(/Declare/);
    declareAnswer(s, 'default');
    expect(answerLobbyCost(s, 'exchequer')).toBe(3);
    lobbyAnswer(s, 'exchequer');
    expect(canLobbyAnswer(s, 'exchequer')).toMatch(/this week/);
    s.week += 1;
    expect(answerLobbyCost(s, 'exchequer')).toBe(5);
    s.factions.exchequer.standing = 30;
    expect(answerLobbyCost(s, 'exchequer')).toBe(4);
    s.week = ANSWER_LOBBY_CLOSES + 1;
    expect(canLobbyAnswer(s, 'exchequer')).toMatch(/closed/);
  });

  it('needs fewer Treasury steps after fenn_heard or with fenn_ally', () => {
    for (const [f, n] of [['fenn_heard', 2], ['fenn_ally', 1]] as const) {
      const s = answerAt([f], 60);
      declareAnswer(s, 'default');
      lobbyRoute(s, Array(n).fill('exchequer'));
      expect(answerVote(s, 'exchequer'), f).toBe('default');
    }
  });

  it('changing the declared answer starts the steps again', () => {
    const s = answerAt([], 60);
    declareAnswer(s, 'default');
    lobbyRoute(s, ['exchequer']);
    declareAnswer(s, 'tax');
    expect(s.council.question!.steps).toEqual({});
  });

  it('a tie goes to the Treasury’s answer', () => {
    // seats: T3 debase, the Fourteen 2 default, LT 2 default, L 2 sell (O's seats bought): default 4, debase 3, sell 2
    const s = answerAt(['seats_bought'], 60, (x) => moveSeats(x, 'ostranders', 'fourteen', 2));
    s.council.question!.positions.fourteen = 'debase';
    s.council.question!.positions.lowertown = 'sell';
    // debase 5 (T3 + F2), sell 4: no tie yet; make one
    s.council.question!.positions.weighhouse = 'debase';
    s.council.question!.positions.fourteen = 'sell';
    // T3 + L2 = debase 5; F2 + LT2 = sell 4
    expect(winner(s)).toBe('debase');
    s.council.question!.positions.weighhouse = 'none';
    moveSeats(s, 'weighhouse', 'vacant', 2);
    // debase 3, sell 4
    expect(winner(s)).toBe('sell');
    moveSeats(s, 'lowertown', 'vacant', 1);
    // debase 3, sell 3: the Treasury's answer
    expect(answerTally(s).tied).toBe(true);
    expect(winner(s)).toBe('debase');
  });

  it('a declared answer other than the sale breaks a promise to Vorn', () => {
    const s = answerAt(['vorn_carry']);
    const st = s.factions.ostranders.standing;
    declareAnswer(s, 'sell');
    expect(s.flags.vorn_promise_broken).toBeFalsy();
    declareAnswer(s, 'tax');
    expect(s.flags.vorn_promise_broken).toBe(true);
    expect(s.factions.ostranders.standing).toBe(st - 25);
  });

  it('act2-3: backing no answer by the vote also breaks a promise to Vorn', () => {
    const s = answerAt(['vorn_carry']);
    const st = s.factions.ostranders.standing;
    s.week = 72;
    resolveAnswer(s);
    expect(s.flags.vorn_promise_broken).toBe(true);
    expect(s.factions.ostranders.standing).toBe(st - 25);
    const kept = answerAt(['vorn_carry']);
    declareAnswer(kept, 'sell');
    kept.week = 72;
    resolveAnswer(kept);
    expect(kept.flags.vorn_promise_broken).toBeFalsy();
  });

  it('resolves: sets one answer and the guild’s result, and applies its effects', () => {
    const won = answerAt(['advice_default']);
    declareAnswer(won, 'default');
    won.week = 72;
    const inf = won.influence;
    resolveAnswer(won);
    expect(won.flags.answer_default).toBe(true);
    expect(won.flags.answer_guild_won).toBe(true);
    expect(won.influence).toBe(inf + 2);
    expect(won.clocks.arrears).toBe(100);
    const lost = answerAt([], 60);
    declareAnswer(lost, 'tax');
    resolveAnswer(lost);
    expect(lost.flags.answer_sell).toBe(true);
    expect(lost.flags.answer_guild_lost).toBe(true);
    const ids: AnswerId[] = ['sell', 'tax', 'debase', 'default'];
    expect(ids.filter((a) => lost.flags[`answer_${a}` as FactId])).toEqual(['sell']);
  });

  it('passive play always sells over the §7.1 base combinations', () => {
    const silver: FactId[][] = [[], ['silver_delivered'], ['silver_lost'], ['silver_declined'], ['silver_lost', 'silver_abandoned']];
    const extra: FactId[][] = [[], ['fenn_stakes'], ['tapestry_sold'], ['coop_fund_paid'], ['fenn_heard']];
    for (const a of silver) for (const b of extra) for (const ct of [20, 44, 45, 70]) {
      const s = answerAt([...a, ...b], ct);
      s.rivals.hobbs.active = true;
      for (let w = ANSWER_POST_WEEK; w <= ANSWER_LOBBY_CLOSES; w++) answerRivalLobbying(s);
      expect(winner(s), `${a} ${b} ${ct}`).toBe('sell');
    }
  });
});

describe('M2 review fixes', () => {
  it("the Hobbs' last move comes a week before lobbying closes, so the guild has the last word", () => {
    const s = answerAt([], 60);
    s.rivals.hobbs.active = true;
    s.rivals.hobbs.aggression = 1;
    s.week = ANSWER_LOBBY_CLOSES;
    const before = JSON.stringify(s.council.question);
    for (let i = 0; i < 50; i++) answerRivalLobbying(s);
    expect(JSON.stringify(s.council.question)).toBe(before);
  });

  it('a save already past week 67 with no agenda gets the Answer, voted at the end of that season', () => {
    const s = at(69);
    s.council.agenda = [];
    councilNewWeek(s);
    expect(s.council.question?.voteWeek).toBe(72);
    const late = at(82);
    councilNewWeek(late);
    expect(late.council.question).toBeUndefined(); // week 10 of the season: too late, it waits for week 7 of the next
    late.week = 91;
    councilNewWeek(late);
    expect(late.council.question?.voteWeek).toBe(96);
    expect(canLobbyAnswer(late, 'exchequer')).toMatch(/Declare/);
    late.week = 96;
    expect(canLobbyAnswer(late, 'exchequer')).toMatch(/closed at the end of week 95/);
  });

  it('a holder that followed the guild gains standing with it when it wins', () => {
    const s = answerAt(['coster_owned'], 60);
    declareAnswer(s, 'default');
    lobbyRoute(s, ['weighhouse']);
    const st = s.factions.weighhouse.standing;
    resolveAnswer(s);
    expect(s.flags.answer_guild_won).toBe(true);
    expect(s.factions.weighhouse.standing).toBe(st + 2);
  });

  it('path-audit fixes: the lender takes two steps to vote to stop paying, the Hobbs never move the Treasury, and the advice holds', () => {
    const s = answerAt([], 60);
    declareAnswer(s, 'default');
    lobbyRoute(s, ['weighhouse']);
    expect(answerVote(s, 'weighhouse')).toBe('sell');
    lobbyRoute(s, ['weighhouse']);
    expect(answerVote(s, 'weighhouse')).toBe('default');
    expect(winner(s)).toBe('default'); // L2 + LT2 against O2 and T3 on debase
    const h = answerAt([], 60);
    h.rivals.hobbs.active = true;
    h.rivals.hobbs.aggression = 1;
    for (let i = 0; i < 60; i++) answerRivalLobbying(h);
    expect(answerVote(h, 'exchequer')).toBe('debase');
    const a = answerAt(['advice_tax']);
    declareAnswer(a, 'default');
    expect(canLobbyAnswer(a, 'exchequer')).toMatch(/advised/);
  });
});
