// Act II's close (act2-5). Scenes 53–56: Marta steps down, Mayne is offered the bank's money, Pask counts
// the bank's ships, and Two Years. The Hobbs' succession and war leaders (ARC M11). docs/design/ARC.md §1.8;
// docs/STORY.md §5i.
import { describe, expect, it } from 'vitest';
import { advanceWeek, newGame, type GameState } from '../src/engine';
import { EVENT_DEFS } from '../src/engine/data/registry';
import { STORY_EVENTS, type EventDef } from '../src/engine/data/events';
import { EXCLUSIVE_FACTS, FACTS, type FactId } from '../src/engine/data/facts';
import { ANSWER_IDS } from '../src/engine/data/decrees';
import { applyEventEffect } from '../src/engine/story/scenes';
import { afterLeaderDies, inTruce, leaderOf } from '../src/engine/rivals/war';
import { hobbsHead, WREN_CALMER } from '../src/engine/rivals/hobbs';
import { weeklyCouncil } from '../src/engine/politics/council';
import { ACT2_CLOSE_STORY, ISBET_TRUCE_COST, ISBET_TRUCE_COST_COLD, ISBET_TRUCE_WEEKS, NINTH_BANK_AGGRESSION, NINTH_GUILE, NINTH_GUILE_FRIEND, NINTH_PAY, NINTH_TRUCE_WEEKS, PASK_COUNT_PRICE, twoYearsText } from '../src/engine/data/act2-close';
import { fixture96, fixtureAfterAnswer } from '../scripts/fixtures';
import { botTurn } from '../scripts/sim';
import type { EventChoice } from '../src/engine/core/types';

const def = (id: string) => EVENT_DEFS[id] as EventDef;
const choicesOf = (id: string, s: GameState): EventChoice[] => {
  const d = def(id);
  return typeof d.choices === 'function' ? d.choices(s) : d.choices;
};
const labels = (id: string, s: GameState) => choicesOf(id, s).map((c) => c.label);
const textOf = (id: string, s: GameState) => {
  const d = def(id);
  return typeof d.text === 'function' ? d.text(s) : d.text;
};
const fakeEvent = (defId: string) => ({ uid: 'x', defId, title: '', text: '', choices: [] }) as unknown as GameState['pendingEvents'][number];
const choose = (id: string, s: GameState, label: string, failed = false) => {
  const c = choicesOf(id, s).find((x) => x.label === label);
  if (!c) throw new Error(`${id}: no choice "${label}" (have: ${labels(id, s).join(' | ')})`);
  applyEventEffect(s, failed && c.failEffects ? c.failEffects : c.effects, fakeEvent(id), []);
  return c;
};

/** A clean guild in the winter of year two with nothing pending. */
function at(week: number, flags: FactId[] = []): GameState {
  const s = newGame(7500);
  s.week = week;
  s.pendingEvents = [];
  s.influence = 50;
  s.crowns = 2000;
  for (const f of flags) s.flags[f] = true;
  s.rivals.hobbs.active = true;
  s.rivals.hobbs.feud = 0;
  s.rivals.hobbs.stage = 0;
  return s;
}

describe('act2-5: the scenes are wired as ARC §1.8 lays them out', () => {
  it('has the four beats in their windows; 55 is minor; every one but Two Years has a last week of 94', () => {
    const want: Record<string, [number, number]> = { hobbs_sisters: [76, 90], mayne_sides: [84, 94], pask_ships: [86, 94], act2_end: [95, 96] };
    expect(ACT2_CLOSE_STORY.map((d) => d.id).sort()).toEqual(Object.keys(want).sort());
    for (const [id, w] of Object.entries(want)) {
      const d = STORY_EVENTS.find((e) => e.id === id)!;
      expect(d.window).toEqual(w);
      expect(d.story).toBe(true);
    }
    expect(def('pask_ships').minor).toBe(true);
    const s = at(95, ['ninth_active', 'met_mudlarks']);
    s.rivals.ninth.active = true;
    for (const id of ['hobbs_sisters', 'mayne_sides', 'pask_ships']) {
      s.week = 94;
      expect(def(id).condition!(s)).toBe(true);
      s.week = 95;
      expect(def(id).condition!(s)).toBe(false);
    }
  });
  it('Two Years needs the Council to have answered, not the braid scene', () => {
    const s = at(95);
    expect(def('act2_end').condition!(s)).toBe(false);
    s.council.answerResult = { week: 72, answer: 'sell', counts: { sell: 5, tax: 0, debase: 3, default: 1 } };
    expect(def('act2_end').condition!(s)).toBe(true);
    expect(def('act2_end').after).toBeUndefined();
  });
  it('registers every new fact and its exclusive sets', () => {
    for (const f of ['hobbs_isbet', 'hobbs_wren', 'isbet_truce', 'wren_pact', 'ninth_ours', 'ninth_neutral', 'ninth_bank', 'pask_warned', 'fenn_warned']) expect(f in FACTS).toBe(true);
    const has = (...fs: string[]) => EXCLUSIVE_FACTS.some((g) => fs.every((f) => (g as string[]).includes(f)));
    expect(has('hobbs_isbet', 'hobbs_wren')).toBe(true);
    expect(has('ninth_ours', 'ninth_neutral', 'ninth_bank')).toBe(true);
    expect(has('pask_warned', 'fenn_warned')).toBe(true);
    expect(has('wren_pact', 'hobbs_isbet')).toBe(true);
  });
});

describe('act2-5: Marta Steps Down (53)', () => {
  it('fires without Marta\'s question, while the firm works and Marta is alive, and never twice', () => {
    const s = at(80);
    expect(def('hobbs_sisters').after).toBeUndefined();
    expect(def('hobbs_sisters').condition!(s)).toBe(true);
    s.rivals.hobbs.active = false;
    expect(def('hobbs_sisters').condition!(s)).toBe(false);
    s.rivals.hobbs.active = true;
    s.flags.hobbs_isbet = true;
    expect(def('hobbs_sisters').condition!(s)).toBe(false);
    expect(def('hobbs_sisters').npcs).toEqual(['marta']);
  });
  it('Isbet runs it after heir_isbet: Marta retires, a 16-week truce for 2 Influence, and the firm keeps the bank', () => {
    const s = at(80, ['heir_isbet']);
    s.eventWeeks.marta_succession = 40;
    expect(textOf('hobbs_sisters', s)).toContain('You told me she should');
    const lobbyBefore = s.rivals.hobbs.aggression;
    choose('hobbs_sisters', s, 'Propose a truce for sixteen weeks.');
    expect(s.npcs.marta.status).toBe('gone');
    expect(s.flags.hobbs_isbet).toBe(true);
    expect(s.flags.isbet_truce).toBe(true);
    expect(s.influence).toBe(50 - ISBET_TRUCE_COST);
    expect(s.rivals.hobbs.truceUntil).toBe(80 + ISBET_TRUCE_WEEKS);
    expect(inTruce(s, 'hobbs')).toBe(true);
    expect(s.rivals.hobbs.aggression).toBe(lobbyBefore);
    expect(hobbsHead(s)).toBe('isbet');
  });
  it('heir_none gives Isbet her own line and a dearer truce; with no question asked, Marta picks Isbet and names Wren', () => {
    const cold = at(80, ['heir_none']);
    cold.eventWeeks.marta_succession = 40;
    expect(textOf('hobbs_sisters', cold)).toContain('You left it to me');
    expect(textOf('hobbs_sisters', cold)).toContain('A truce costs more now');
    expect(choicesOf('hobbs_sisters', cold)[0].requires?.influence).toBe(ISBET_TRUCE_COST_COLD);
    const unasked = at(80);
    expect(textOf('hobbs_sisters', unasked)).toContain('My younger girl, Wren');
    choose('hobbs_sisters', unasked, 'Congratulate her.');
    expect(unasked.flags.hobbs_isbet).toBe(true);
    expect(unasked.npcs.isbet.attitude).toBe(5);
  });
  it('Wren runs it after heir_wren: Isbet goes to the bank, the firm calms and stops lobbying for Ostrander\'s', () => {
    const s = at(80, ['heir_wren']);
    s.eventWeeks.marta_succession = 40;
    const before = s.rivals.hobbs.aggression;
    expect(textOf('hobbs_sisters', s)).toContain("Isbet has gone to work for Ostrander's");
    choose('hobbs_sisters', s, 'Offer Wren a pact for next year.');
    expect(s.flags.hobbs_wren).toBe(true);
    expect(s.flags.wren_pact).toBe(true);
    expect(s.rivals.hobbs.aggression).toBeCloseTo(Math.max(0, before - WREN_CALMER));
    expect(s.npcs.isbet.status).toBe('alive');
    // the firm's leader is Wren; Isbet, working for the bank, is never the firm's target
    expect(leaderOf(s, 'hobbs')).toBe('wren');
    // no Hobbs lobbying on decrees under Wren
    s.council.agenda = [{ id: 'usury_cap', base: { ostranders: -1 }, positions: { ostranders: -1, exchequer: 1 }, player: 0 } as never];
    s.week = 92; // inside the season, before the vote
    const lobbied = () => s.dispatches.filter((d) => d.title === 'Hobb & Daughters work the Council').length;
    for (let i = 0; i < 30; i++) weeklyCouncil(s);
    expect(lobbied()).toBe(0);
    // under Isbet the firm still lobbies, and the dispatch names her
    const t = at(92, ['hobbs_isbet']);
    t.npcs.marta.status = 'gone';
    t.rivals.hobbs.aggression = 1;
    t.council.agenda = [{ id: 'usury_cap', base: { ostranders: -1 }, positions: { ostranders: -1, exchequer: 1 }, player: 0 } as never];
    for (let i = 0; i < 30 && !t.dispatches.some((d) => d.title === 'Hobb & Daughters work the Council'); i++) weeklyCouncil(t);
    expect(t.dispatches.find((d) => d.title === 'Hobb & Daughters work the Council')?.body[0]).toMatch(/Isbet Hobb has been lobbying/);
  });
  it('with Isbet dead Wren comes alone; at open war it is a report', () => {
    const s = at(80, ['heir_wren']);
    s.npcs.isbet.status = 'dead';
    s.eventWeeks.marta_succession = 40;
    expect(textOf('hobbs_sisters', s)).toContain('Your people killed my sister');
    expect(labels('hobbs_sisters', s)).toEqual(['Offer Wren a pact for next year.', 'Tell her the guild is sorry about Isbet.']);
    // the guild that killed her sister pays for the pact
    expect(choicesOf('hobbs_sisters', s)[0].requires?.influence).toBe(3);
    const war = at(80, ['heir_isbet']);
    war.rivals.hobbs.stage = 2;
    war.rivals.hobbs.feud = 70;
    expect(labels('hobbs_sisters', war)).toEqual(['Continue']);
    expect(textOf('hobbs_sisters', war)).toContain('still at open war');
    choose('hobbs_sisters', war, 'Continue');
    expect(war.flags.hobbs_isbet).toBe(true);
    expect(war.npcs.marta.status).toBe('gone');
  });
});

describe('act2-5: systems-review fixes', () => {
  it('a truce from a scene drops the hostile move planned that week and the guild\'s operations against that rival', () => {
    const s = at(80, ['heir_isbet']);
    s.rivals.hobbs.plan = { kind: 'theft', revealed: false, countered: false };
    s.board.push({ id: 'op1', op: { rival: 'hobbs', kind: 'intercept' } } as never);
    choose('hobbs_sisters', s, 'Propose a truce for sixteen weeks.');
    expect(s.rivals.hobbs.plan?.kind).toBe('none');
    expect(s.board.some((c) => c.op?.rival === 'hobbs')).toBe(false);
  });
  it('Marta retiring takes an operation against her off the board; Isbet dying at the bank leaves Wren\'s firm alone', () => {
    const s = at(80, ['heir_wren']);
    s.board.push({ id: 'op2', op: { rival: 'hobbs', kind: 'kill', target: 'marta' } } as never);
    choose('hobbs_sisters', s, 'Wish her well.');
    expect(s.board.some((c) => c.op?.target === 'marta')).toBe(false);
    s.npcs.isbet.status = 'dead';
    afterLeaderDies(s, 'hobbs', 'isbet');
    expect(s.rivals.hobbs.active).toBe(true);
    expect(s.flags.hobbs_wren).toBe(true);
  });
  it('Isbet can sell the share back once she runs the firm', () => {
    const s = at(80, ['hobbs_share', 'hobbs_isbet']);
    s.npcs.marta.status = 'gone';
    expect(def('hobbs_audit').condition!(s)).toBe(true);
    expect(textOf('hobbs_audit', s)).toContain('I run the firm now');
  });
});

describe('act2-5: the Hobbs\' war leaders (ARC M11)', () => {
  it('killing Marta with Isbet alive sets hobbs_isbet, so Marta Steps Down never comes', () => {
    const s = at(60);
    s.npcs.marta.status = 'dead';
    afterLeaderDies(s, 'hobbs', 'marta');
    expect(s.flags.hobbs_isbet).toBe(true);
    expect(def('hobbs_sisters').condition!(s)).toBe(false);
  });
  it('killing Isbet while she runs the firm hands it to Wren once the guild knows her; killing Wren closes it', () => {
    const s = at(100, ['hobbs_isbet']);
    s.npcs.marta.status = 'gone';
    s.eventWeeks.marta_succession = 40;
    expect(leaderOf(s, 'hobbs')).toBe('isbet');
    s.npcs.isbet.status = 'dead';
    afterLeaderDies(s, 'hobbs', 'isbet');
    expect(s.flags.hobbs_wren).toBe(true);
    expect(s.flags.hobbs_isbet).toBeUndefined();
    expect(s.rivals.hobbs.active).toBe(true);
    expect(leaderOf(s, 'hobbs')).toBe('wren');
    s.npcs.wren.status = 'dead';
    afterLeaderDies(s, 'hobbs', 'wren');
    expect(s.rivals.hobbs.active).toBe(false);
    expect(s.dispatches.some((d) => d.title === 'Hobb & Daughters closes its doors')).toBe(true);
  });
  it('in year one, with Wren never named, the firm still closes when Marta and Isbet are both dead', () => {
    const s = at(30);
    s.npcs.isbet.status = 'dead';
    s.npcs.marta.status = 'dead';
    afterLeaderDies(s, 'hobbs', 'marta');
    expect(s.rivals.hobbs.active).toBe(false);
    expect(s.flags.hobbs_wren).toBeUndefined();
    // once Marta has named Wren, Wren takes over instead
    const t = at(50, ['heir_wren']);
    t.eventWeeks.marta_succession = 40;
    t.npcs.isbet.status = 'dead';
    t.npcs.marta.status = 'dead';
    afterLeaderDies(t, 'hobbs', 'marta');
    expect(t.rivals.hobbs.active).toBe(true);
    expect(t.flags.hobbs_wren).toBe(true);
  });
  it('Marta, before she steps down, and Isbet, after Marta dies, lead as in Act I', () => {
    const s = at(40);
    expect(leaderOf(s, 'hobbs')).toBe('marta');
    s.npcs.marta.status = 'dead';
    expect(leaderOf(s, 'hobbs')).toBe('isbet');
  });
});

describe("act2-5: Mayne Is Offered the Bank's Money (54)", () => {
  const base = () => {
    const s = at(86, ['ninth_active']);
    s.rivals.ninth.active = true;
    s.rivals.ninth.feud = 0;
    s.rivals.ninth.stage = 0;
    return s;
  };
  it('matching costs 250 and buys a 24-week truce with the Ninth', () => {
    const s = base();
    const c = choose('mayne_sides', s, "We'll match it.");
    expect(c.requires?.crowns).toBe(NINTH_PAY);
    expect(s.crowns).toBe(2000 - NINTH_PAY);
    expect(s.flags.ninth_ours).toBe(true);
    expect(s.rivals.ninth.truceUntil).toBe(86 + NINTH_TRUCE_WEEKS);
    expect(s.npcs.mayne.attitude).toBe(15);
  });
  it('the guile check is easier once Mayne likes the guild; a failure or taking the money makes the Ninth more aggressive', () => {
    const s = base();
    expect(choicesOf('mayne_sides', s)[1].check?.difficulty).toBe(NINTH_GUILE);
    s.npcs.mayne.attitude = 20;
    expect(choicesOf('mayne_sides', s)[1].check?.difficulty).toBe(NINTH_GUILE_FRIEND);
    const a = s.rivals.ninth.aggression;
    choose('mayne_sides', s, 'Ask him to sit it out.', true);
    expect(s.flags.ninth_bank).toBe(true);
    expect(s.rivals.ninth.aggression).toBeCloseTo(Math.min(1, a + NINTH_BANK_AGGRESSION));
    const t = base();
    choose('mayne_sides', t, "Tell him to take the bank's money.");
    expect(t.flags.ninth_bank).toBe(true);
    const u = base();
    choose('mayne_sides', u, 'Ask him to sit it out.');
    expect(u.flags.ninth_neutral).toBe(true);
  });
  it('at open war it is a report and the Ninth go to the bank', () => {
    const s = base();
    s.rivals.ninth.stage = 2;
    s.rivals.ninth.feud = 70;
    expect(labels('mayne_sides', s)).toEqual(['Continue']);
    choose('mayne_sides', s, 'Continue');
    expect(s.flags.ninth_bank).toBe(true);
  });
  it('reads the colors, the question about Cassel Ford and the old soldiers', () => {
    const s = base();
    s.npcs.mayne.attitude = 25;
    s.eventWeeks.ninth_colours = 60;
    Object.assign(s.flags, { mayne_q_ford: true, vets_ready: true, vets_shut: true });
    const t = textOf('mayne_sides', s);
    expect(t).toContain('You brought our colors home');
    expect(t).toContain('after Cassel Ford');
    expect(t).toContain('Tobin Moss says');
    // the colors line needs the colors scene, not only Mayne's regard
    delete s.eventWeeks.ninth_colours;
    expect(textOf('mayne_sides', s)).not.toContain('You brought our colors home');
  });
});

describe("act2-5: Pask Counts the Bank's Ships (55)", () => {
  it('needs the Mudlarks met and not reported; each paid choice costs 30 and sets one of the two facts', () => {
    const s = at(88, ['met_mudlarks']);
    expect(def('pask_ships').condition!(s)).toBe(true);
    s.flags.pask_reported = true;
    expect(def('pask_ships').condition!(s)).toBe(false);
    const a = at(88, ['met_mudlarks']);
    choose('pask_ships', a, "We'll buy the count for the guild.");
    expect(a.crowns).toBe(2000 - PASK_COUNT_PRICE);
    expect(a.flags.pask_warned).toBe(true);
    expect(a.flags.fenn_warned).toBeUndefined();
    const b = at(88, ['met_mudlarks']);
    choose('pask_ships', b, "We'll buy it for Lord Treasurer Fenn.");
    expect(b.flags.fenn_warned).toBe(true);
    expect(b.factions.exchequer.standing).toBe(4);
    expect(b.npcs.fenn.attitude).toBe(5);
  });
});

describe('act2-5: Two Years (56)', () => {
  const answered = (a: (typeof ANSWER_IDS)[number], flags: FactId[] = []) => {
    const s = at(95, flags);
    s.council.answerResult = { week: 72, answer: a, counts: { sell: 0, tax: 0, debase: 0, default: 0 } };
    s.flags[`answer_${a}` as FactId] = true;
    return s;
  };
  it("names the answer and the bank's next move for each answer, and ends the scripted story plainly", () => {
    for (const a of ANSWER_IDS) {
      const t = twoYearsText(answered(a));
      expect(t).toMatch(/In the summer the Council answered the bank/);
      expect(t).toContain('This is where the scripted story ends for now.');
      expect(t).not.toMatch(/undefined|NaN|\{|\}/);
    }
    expect(twoYearsText(answered('sell'))).toContain('Ostrander\'s now owns the chain house');
    expect(twoYearsText(answered('default'))).toContain('it will start with the river');
  });
  it('gives a line to every Act II outcome the hand-overs list (each fact changes the text)', () => {
    // act2-3 and act2-4's open items: the facts only street talk read before this scene
    const owed: FactId[] = [
      'fourteen_out', 'seat_silver_lost', 'strike_out', 'advice_none', 'gallery_porters', 'brune_spoke', 'aske_spoke', 'vorn_words_read', 'aldermen_paid', 'answer_guild_won', 'answer_guild_lost',
      'chain_declined', 'aske_castle_lost', 'aske_evicted', 'aske_castle_held', 'oda_refused', 'collectors_guarded', 'hall_shelter', 'levy_out', 'penny_sold_lender', 'scales_guarded', 'pennies_by_count', 'scales_out',
      'seats_fourteen', 'seats_lowertown', 'seats_empty',
      // ARC Appendix A's other "read by 56" facts, and act2-5's own
      'count_done', 'count_failed', 'treaty_exposed', 'vorn_refused', 'vorn_declined', 'vorn_promise_broken', 'coop_hall', 'seat_audit_passed', 'coster_left', 'strike_broken', 'penny_published', 'penny_delayed',
      'hobbs_isbet', 'hobbs_wren', 'wren_pact', 'ninth_ours', 'ninth_neutral', 'ninth_bank', 'pask_warned', 'fenn_warned',
      // the path audit's m8: the backers' Act II beats and the refused first call
      'vets_ready', 'vets_home', 'orme_votes_bought', 'orme_votes_refused', 'coop_fund_paid', 'coop_fund_refused', 'penny_proof', 'penny_sold_fenn', 'first_call_refused',
    ];
    for (const f of owed) {
      const s = answered('tax');
      s.rivals.hobbs.active = true;
      s.rivals.ninth.active = true;
      s.council.answerResult!.player = 'sell';
      const without = twoYearsText(s);
      s.flags[f] = true;
      expect(twoYearsText(s), f).not.toBe(without);
    }
  });
  it('after the default answer with no seats fact set, says the bank\'s seats stand empty (scene 52 never came)', () => {
    const s = answered('default');
    s.council.seats = { exchequer: 3, weighhouse: 2, lowertown: 2, vacant: 2 };
    expect(twoYearsText(s)).toContain("The bank's old Council seats stand empty.");
  });
  it('says the guild is still at Aske while Holding Aske is on the road, and that Aske is waiting while it is on the board', () => {
    const s = answered('sell');
    s.missions.push({ id: 'm1', contract: { templateId: 'hold_aske' }, report: undefined } as never);
    expect(twoYearsText(s)).toContain('Your people are still at Aske');
    const b = answered('sell');
    b.board.push({ id: 'c1', templateId: 'hold_aske' } as never);
    expect(twoYearsText(b)).toContain('Holding Aske is still on the notice board');
    expect(twoYearsText(b)).not.toContain('Your people are still at Aske');
  });
  it('says the firm closed, and that the Ninth broke up, when they did; under Wren the Hobbs no longer guard the chain house', () => {
    const s = answered('sell', ['ninth_active', 'chain_hobbs', 'hobbs_wren']);
    s.eventWeeks.hobbs_arrive = 2;
    s.rivals.hobbs.active = false;
    s.rivals.ninth.active = false;
    s.npcs.mayne.status = 'dead';
    const t = twoYearsText(s);
    expect(t).toContain('Hobb & Daughters have closed.');
    expect(t).toContain('The Ninth broke up after Captain Mayne was killed.');
    expect(t).toContain('until Wren Hobb took over the firm');
    const v = at(76, ['answer_sell', 'hobbs_wren']);
    expect(labels('chain_house_sold', v)).not.toContain('Send her to Hobb & Daughters.');
  });
  it("a guild that told Marta about Isbet's offer pays more for Isbet's truce", () => {
    const s = at(80, ['heir_isbet', 'isbet_betrayed']);
    expect(choicesOf('hobbs_sisters', s)[0].requires?.influence).toBe(ISBET_TRUCE_COST_COLD);
    expect(textOf('hobbs_sisters', s)).toContain('You told my mother about my offer on the river');
  });
});

describe('act2-5: reached in real games', () => {
  it('playing each answer\'s week-73 fixture to week 97 fires Two Years once, after every other Act II beat it reports', () => {
    for (const a of ANSWER_IDS) {
      const s = fixtureAfterAnswer(a);
      const bot = { minChance: 0.5, prep: 'good' as const };
      while (s.week <= 97 && !s.gameOver) {
        botTurn(s, bot);
        advanceWeek(s);
      }
      if (s.gameOver) continue;
      expect(s.eventWeeks.act2_end, a).toBeGreaterThanOrEqual(95);
      for (const id of ['hobbs_sisters', 'mayne_sides', 'pask_ships']) if (s.eventWeeks[id] !== undefined) expect(s.eventWeeks[id]).toBeLessThan(s.eventWeeks.act2_end!);
    }
  });
  it('the week-96 fixture for each answer has the hand-over done if the Hobbs worked through the winter', () => {
    for (const a of ANSWER_IDS) {
      const s = fixture96(a);
      if (s.rivals.hobbs.active && s.npcs.marta.status !== 'dead') expect(!!(s.flags.hobbs_isbet || s.flags.hobbs_wren), a).toBe(true);
    }
  });
});
