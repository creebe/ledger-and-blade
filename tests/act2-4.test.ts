// Act II, part C: the Answer (act2-4). Scenes 45–52, the hold_aske contract, the answers' lasting effects,
// the seat changes, and the act2-3 items closed here. docs/design/ARC.md §1.8; docs/STORY.md §5h.
import { describe, expect, it } from 'vitest';
import { advanceWeek, declareAnswer, fennLean, holderVote, migrateSave, newGame, postAnswer, resolveAnswer, SAVE_VERSION, seatsOf, startReason, tally, type GameState } from '../src/engine';
import { EVENT_DEFS } from '../src/engine/data/registry';
import { STORY_EVENTS, type EventDef } from '../src/engine/data/events';
import { EXCLUSIVE_FACTS, FACTS, type FactId } from '../src/engine/data/facts';
import { activeMods, ANSWER_IDS, DECREE_BY_ID, modProduct } from '../src/engine/data/decrees';
import { TEMPLATE_BY_ID } from '../src/engine/data/contracts';
import { CRIER, JORY } from '../src/engine/data/codex';
import { applyEventEffect } from '../src/engine/story/scenes';
import { applyStoryOutcome } from '../src/engine/story/outcomes';
import { refreshBoard } from '../src/engine/economy/board';
import { answerSetup, VORN_KEPT_STANDING } from '../src/engine/politics/answer';
import { againstTheBank } from '../src/engine/politics/council';
import { answerAftermath, CHAIN_GUARD_PAY, PENNY_TRUTH_COINTRUST, PENNY_TRUTH_WEEK } from '../src/engine/politics/aftermath';
import { ACT2_ANSWER_STORY } from '../src/engine/data/act2-answer';
import { fixture96, fixtureAfterAnswer } from '../scripts/fixtures';
import { botTurn, resolvePending } from '../scripts/sim';
import type { AnswerId, EventChoice } from '../src/engine/core/types';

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

/** A clean guild after the vote with nothing pending, the answer's fact set, and the Hobbs quiet. */
function at(week: number, flags: FactId[] = []): GameState {
  const s = newGame(7400);
  s.week = week;
  s.pendingEvents = [];
  s.influence = 50;
  s.crowns = 2000;
  s.supplies = 100;
  s.rivals.hobbs.active = false;
  for (const f of flags) s.flags[f] = true;
  return s;
}

/** Each answer's two scenes (ARC §1.8). */
const SCENES: Record<AnswerId, [string, string]> = {
  sell: ['chain_house_sold', 'aske_foreclosure'],
  tax: ['almoner_seat', 'levy_riot'],
  debase: ['plaice_penny', 'scales_fight'],
  default: ['notice_of_collection', 'seats_walk'],
};
const ALL = Object.values(SCENES).flat();
const ANSWER_FACT = { sell: 'answer_sell', tax: 'answer_tax', debase: 'answer_debase', default: 'answer_default' } as const;

describe('act2-4: the scenes are wired as ARC §1.8 lays them out', () => {
  it('has the eight beats in their windows, each a main beat with a last week before Two Years', () => {
    const want: Record<string, [number, number]> = {
      chain_house_sold: [74, 80], aske_foreclosure: [80, 90], almoner_seat: [74, 80], levy_riot: [80, 90],
      plaice_penny: [74, 82], scales_fight: [82, 92], notice_of_collection: [74, 78], seats_walk: [78, 86],
    };
    expect(ACT2_ANSWER_STORY.map((d) => d.id).sort()).toEqual(Object.keys(want).sort());
    for (const [id, w] of Object.entries(want)) {
      const d = STORY_EVENTS.find((e) => e.id === id)!;
      expect(d.window, id).toEqual(w);
      expect(d.story && !d.minor, id).toBe(true);
    }
    // a story beat stays ready after its window: each is bounded so an old save can't get it in year three
    for (const id of ALL) {
      const s = at(95, ['answer_sell', 'answer_tax', 'answer_debase', 'answer_default', 'met_fourteen', 'met_oda', 'assay_active']);
      expect(def(id).condition!(s), id).toBe(false);
    }
  });

  it('every new fact is registered', () => {
    const facts: FactId[] = ['chain_guard', 'chain_hobbs', 'chain_declined', 'aske_castle_held', 'aske_castle_lost', 'aske_evicted', 'oda_seat', 'oda_defiant', 'oda_refused', 'collectors_guarded', 'hall_shelter', 'levy_out', 'penny_published', 'penny_delayed', 'penny_sold_lender', 'scales_guarded', 'pennies_by_count', 'scales_out', 'bank_side', 'bank_refused', 'bank_undecided', 'seats_fourteen', 'seats_lowertown', 'seats_empty', 'aske_plate_lapsed'];
    for (const f of facts) expect(FACTS[f], f).toBeTruthy();
  });
});

describe("act2-4: each answer's scenes fire only on that answer", () => {
  /** The facts a scene needs besides the answer, so only the answer decides. */
  const ready = (s: GameState) => {
    for (const f of ['met_fourteen', 'met_oda', 'assay_active'] as FactId[]) s.flags[f] = true;
    delete s.flags.seats_bought;
    s.npcs.plaice.status = 'alive';
    return s;
  };

  it('in the week-73 fixture for each answer, only its own two scenes can fire, inside their windows', () => {
    for (const a of ANSWER_IDS) {
      const s = ready(fixtureAfterAnswer(a));
      expect(s.week).toBe(73);
      expect(s.flags[ANSWER_FACT[a]], a).toBe(true);
      for (const id of ALL) {
        s.week = def(id).window![0];
        expect(def(id).condition!(s), `${id} under ${a}`).toBe(SCENES[a].includes(id) && (id !== 'seats_walk' || seatsOf(s, 'ostranders') > 0));
      }
    }
  });

  it('in the week-96 fixture for each answer, no other answer\'s scene has fired', () => {
    for (const a of ANSWER_IDS) {
      const s = fixture96(a);
      expect(s.week).toBe(96);
      for (const id of ALL) if (!SCENES[a].includes(id)) expect(s.eventWeeks[id], `${id} under ${a}`).toBeUndefined();
      // the answer's own unconditional beat fired in a real game
      const own = { sell: 'chain_house_sold', tax: 'levy_riot', debase: 'scales_fight', default: 'notice_of_collection' }[a];
      expect(s.eventWeeks[own], `${own} under ${a}`).toBeGreaterThanOrEqual(73);
    }
  });
});

describe('act2-4: the exclusive facts', () => {
  const groups: FactId[][] = [
    ['chain_guard', 'chain_hobbs', 'chain_declined'],
    ['aske_castle_held', 'aske_castle_lost'],
    ['oda_seat', 'oda_refused'],
    ['collectors_guarded', 'hall_shelter', 'levy_out'],
    ['penny_published', 'penny_delayed', 'penny_sold_lender'],
    ['scales_guarded', 'pennies_by_count', 'scales_out'],
    ['bank_side', 'bank_refused', 'bank_undecided'],
    ['seats_fourteen', 'seats_lowertown', 'seats_empty'],
  ];
  it('each group is registered in EXCLUSIVE_FACTS', () => {
    for (const g of groups) expect(EXCLUSIVE_FACTS.some((x) => x.length === g.length && g.every((f) => x.includes(f))), g.join(',')).toBe(true);
  });
  it('no choice in any version sets two facts of one group', () => {
    const states = [
      at(80, ['answer_sell', 'met_fourteen', 'fourteen_ferrers']), at(80, ['answer_sell', 'met_fourteen', 'aske_betrayed']),
      at(80, ['answer_tax', 'met_oda']), at(80, ['answer_debase', 'assay_active']), at(80, ['answer_default', 'met_fourteen']),
    ];
    states[3].npcs.plaice.status = 'dead';
    for (const s of states) {
      s.clocks.unrest = 70;
      for (const id of ALL)
        for (const c of choicesOf(id, s))
          for (const e of [c.effects, c.failEffects].filter(Boolean)) {
            const set = [e!.flag, ...(e!.flags ?? [])].filter(Boolean) as FactId[];
            for (const g of groups) expect(set.filter((f) => g.includes(f)).length, `${id} "${c.label}"`).toBeLessThanOrEqual(1);
          }
    }
  });
  it("Aske's castle: held and lost never both, held never with the eviction", () => {
    expect(EXCLUSIVE_FACTS.some((x) => x.includes('aske_castle_held') && x.includes('aske_evicted'))).toBe(true);
    const t = TEMPLATE_BY_ID.hold_aske;
    expect([t.successFlag, t.failFlag, t.expireFlags]).toEqual(['aske_castle_held', 'aske_castle_lost', ['aske_castle_lost']]);
  });
});

describe('act2-4: 45 The Bank Buys the Chain House', () => {
  it('guarding pays CHAIN_GUARD_PAY a week from the next week through week 96', () => {
    const s = at(75, ['answer_sell']);
    s.eventWeeks.chain_house_sold = 75;
    choose('chain_house_sold', s, "We'll guard the chain house.");
    expect(s.factions.ostranders.standing).toBe(10);
    const pay = (week: number) => {
      s.week = week;
      const before = s.crowns;
      answerAftermath(s);
      return s.crowns - before;
    };
    expect(pay(75)).toBe(0);
    expect(pay(76)).toBe(CHAIN_GUARD_PAY);
    expect(pay(96)).toBe(CHAIN_GUARD_PAY);
    expect(pay(97)).toBe(0);
  });
  it('the Hobbs are offered only while the firm works; Vorn says so when the promise was kept', () => {
    const s = at(75, ['answer_sell']);
    expect(labels('chain_house_sold', s)).not.toContain('Send her to Hobb & Daughters.');
    s.rivals.hobbs.active = true;
    expect(labels('chain_house_sold', s)).toContain('Send her to Hobb & Daughters.');
    s.flags.vorn_carry = true;
    expect(textOf('chain_house_sold', s)).toMatch(/argued for the sale, as it promised/);
  });
});

describe('act2-4: 46 The Assessors Come for Aske', () => {
  it('fires on the sale for a guild that met the Fourteen, unless they bought the bank\'s seats', () => {
    expect(def('aske_foreclosure').condition!(at(82, ['answer_sell', 'met_fourteen']))).toBe(true);
    expect(def('aske_foreclosure').condition!(at(82, ['answer_sell', 'met_fourteen', 'seats_bought']))).toBe(false);
    expect(def('aske_foreclosure').condition!(at(82, ['answer_tax', 'met_fourteen']))).toBe(false);
  });
  it("Lord Ferrers appears: he writes against holding the castle, and holding it costs his regard", () => {
    const s = at(82, ['answer_sell', 'met_fourteen', 'fourteen_ferrers']);
    expect(textOf('aske_foreclosure', s)).toMatch(/Lord Ferrers has sent a letter/);
    const c = choose('aske_foreclosure', s, "We'll help you hold it.");
    expect(c.detail).toMatch(/Ferrers −10/);
    expect(s.npcs.ferrers.attitude).toBe(-10);
    expect(s.board.some((b) => b.templateId === 'hold_aske')).toBe(true);
  });
  it('after aske_betrayed, Lord Ferrers brings the news and the castle is lost', () => {
    const s = at(82, ['answer_sell', 'met_fourteen', 'aske_betrayed']);
    expect(textOf('aske_foreclosure', s)).toMatch(/^Lord Simon Ferrers comes to the hall/);
    expect(labels('aske_foreclosure', s)).toEqual(['Continue']);
    choose('aske_foreclosure', s, 'Continue');
    expect(s.flags.aske_castle_lost).toBe(true);
  });
  it('the contract holds the castle on success and loses it on failure or expiry', () => {
    const ok = at(84);
    applyStoryOutcome(ok, TEMPLATE_BY_ID.hold_aske, true, []);
    expect(ok.npcs.aske.attitude).toBe(15);
    expect(TEMPLATE_BY_ID.hold_aske.onSuccess.standing).toEqual({ fourteen: 10, ostranders: -10 });
    const exp = at(84);
    exp.board.unshift({ ...exp.board[0], templateId: 'hold_aske', story: true, expiresWeek: 83, title: 'Holding Aske' });
    refreshBoard(exp);
    expect(exp.flags.aske_castle_lost).toBe(true);
  });
  it('helping the assessors evicts her', () => {
    const s = at(82, ['answer_sell', 'met_fourteen']);
    choose('aske_foreclosure', s, "We'll help the assessors.");
    expect(s.flags.aske_castle_lost && s.flags.aske_evicted).toBe(true);
    expect(s.npcs.aske.attitude).toBe(-40);
  });
});

describe('act2-4: seat changes', () => {
  it('the sale gives Ostrander\'s one Treasury seat; the seats always add up to nine', () => {
    const s = at(67);
    postAnswer(s);
    for (const h of Object.keys(s.council.question!.positions) as (keyof NonNullable<typeof s.council.question>['positions'])[]) s.council.question!.positions[h] = 'sell';
    s.week = 72;
    resolveAnswer(s);
    expect([seatsOf(s, 'exchequer'), seatsOf(s, 'ostranders')]).toEqual([2, 3]);
    expect(Object.values(s.council.seats).reduce((a, b) => a + (b ?? 0), 0)).toBe(9);
  });
  it("47: taking the seat moves one of the Treasury's seats to Saint Oda's; refusing keeps it", () => {
    for (const label of ['Take the seat.', 'Take the seat and preach against the tax anyway.']) {
      const s = at(75, ['answer_tax', 'met_oda']);
      choose('almoner_seat', s, label);
      expect([seatsOf(s, 'exchequer'), seatsOf(s, 'oda')], label).toEqual([2, 1]);
      expect(s.flags.oda_seat).toBe(true);
    }
    const r = at(75, ['answer_tax', 'met_oda']);
    choose('almoner_seat', r, 'Refuse it.');
    expect(seatsOf(r, 'exchequer')).toBe(3);
    const d = at(75, ['answer_tax', 'met_oda']);
    choose('almoner_seat', d, 'Take the seat and preach against the tax anyway.');
    expect(d.npcs.fenn.attitude).toBe(-15);
    expect(d.flags.oda_defiant).toBe(true);
  });
  it("52: Ostrander's seats go to the Fourteen, the Lower Town, or stay empty", () => {
    const cases: [string, keyof GameState['council']['seats']][] = [['The Fourteen.', 'fourteen'], ['The Lower Town.', 'lowertown'], ['Leave them empty.', 'vacant']];
    for (const [label, to] of cases) {
      const s = at(80, ['answer_default', 'met_fourteen']);
      const before = seatsOf(s, to);
      choose('seats_walk', s, label);
      expect(seatsOf(s, 'ostranders'), label).toBe(0);
      expect(seatsOf(s, to) - before, label).toBe(2);
    }
    // backing someone costs 3 Influence, and the Fourteen are only offered to a guild that has met them
    const poor = at(80, ['answer_default']);
    poor.influence = 0;
    expect(labels('seats_walk', poor)).toEqual(['The Lower Town.', 'Leave them empty.']);
    expect(choicesOf('seats_walk', poor)[0].requires).toEqual({ influence: 3 });
  });
  it("after default, the bank's members stop voting and the other seat-holders lean against what the bank backs", () => {
    const s = at(80, ['answer_default']);
    const item = { id: 'collectors_license', base: {}, positions: againstTheBank(s, DECREE_BY_ID.collectors_license.positions), player: 0 as const };
    expect(item.positions.weighhouse).toBe(0); // was +1
    expect(item.positions.lowertown).toBe(-1);
    expect(holderVote(s, item, 'ostranders')).toBe('abstain');
    // the same decree before the Crown stopped paying
    const before = at(80);
    expect(againstTheBank(before, DECREE_BY_ID.collectors_license.positions)).toEqual(DECREE_BY_ID.collectors_license.positions);
    expect(tally(s, item).abstaining).toBe(2);
  });
});

describe('act2-4: 48 The Tax Collectors on Tallow Street', () => {
  it('below Unrest 55 it is a report; at 55 or more Dagny asks while she still deals with the guild', () => {
    const calm = at(82, ['answer_tax']);
    calm.clocks.unrest = 50;
    expect(labels('levy_riot', calm)).toEqual(['Continue']);
    const hot = at(82, ['answer_tax', 'met_dagny']);
    hot.clocks.unrest = 60;
    expect(textOf('levy_riot', hot)).toMatch(/^Dagny Fell comes to the hall/);
    expect(labels('levy_riot', hot)).toEqual(['Guard the collectors.', 'Shelter the families in the hall.', 'Stay out.']);
    hot.flags.strike_broken = true;
    expect(textOf('levy_riot', hot)).toMatch(/^The Treasury's tax collectors come to Tallow Street/);
    expect(choicesOf('levy_riot', hot)[1].requires).toEqual({ supplies: 20 });
  });
});

describe('act2-4: 49 and 50, thinner pennies', () => {
  it('49: waiting costs 3 Influence and the truth comes out in week 110', () => {
    const s = at(76, ['answer_debase', 'assay_active']);
    choose('plaice_penny', s, 'Ask him to wait until next summer.');
    expect(s.influence).toBe(47);
    expect(s.npcs.fenn.attitude).toBe(10);
    s.week = PENNY_TRUTH_WEEK;
    s.clocks.cointrust = 40;
    answerAftermath(s);
    expect(s.clocks.cointrust).toBe(40 + PENNY_TRUTH_COINTRUST);
  });
  it("49: Mirela's figures sell for more; with Plaice dead the new Master Assayer publishes", () => {
    const s = at(76, ['answer_debase', 'assay_active', 'penny_proof']);
    expect(choicesOf('plaice_penny', s).find((c) => c.label === 'Sell the figures to the lender.')!.effects.crowns).toBe(200);
    s.npcs.plaice.status = 'dead';
    expect(labels('plaice_penny', s)).toEqual(['Continue']);
    choose('plaice_penny', s, 'Continue');
    expect(s.flags.penny_published).toBe(true);
  });
  it('50: the speaker is Coster, else Orme, else Alderman Pruitt; taking pennies by count raises supply prices through week 96', () => {
    const s = at(84, ['answer_debase']);
    expect(textOf('scales_fight', s)).toMatch(/^Alderman Coster comes to the hall/);
    s.npcs.coster.status = 'gone';
    s.start = { ...s.start!, backer: 'merchant' };
    expect(textOf('scales_fight', s)).toMatch(/^Matthias Orme comes to the hall/);
    s.start = { ...s.start!, backer: 'coop' };
    expect(textOf('scales_fight', s)).toMatch(/^Alderman Joan Pruitt, who now speaks for the lender/);
    const before = modProduct(s, 'supplyPrice');
    choose('scales_fight', s, 'Take pennies by count at the hall.');
    expect(modProduct(s, 'supplyPrice') / before).toBeCloseTo(1.1);
    s.week = 97;
    expect(activeMods(s).some((m) => m.supplyPrice === 1.1)).toBe(false);
  });
});

describe('act2-4: 51 Notice of Collection', () => {
  it('the retainer pays 300; the guile check that fails counts as a refusal; the first call is remembered', () => {
    const s = at(75, ['answer_default', 'first_call_refused']);
    expect(textOf('notice_of_collection', s)).toMatch(/You already turned down the bank once/);
    choose('notice_of_collection', s, "We'll take the retainer.");
    expect(s.crowns).toBe(2300);
    expect(s.flags.bank_side).toBe(true);
    const f = at(75, ['answer_default']);
    choose('notice_of_collection', f, 'Give us until the spring.', true);
    expect(f.flags.bank_refused).toBe(true);
    expect(f.npcs.vorn.attitude).toBe(-10);
  });
});

describe('act2-4: the act2-3 items closed here', () => {
  it("Leave it in Orme's version costs a lobby step: the lender votes to sell until lobbied once", () => {
    const s = at(66, ['orme_votes_bought']);
    s.start = { ...s.start!, backer: 'merchant' };
    const c = choicesOf('coster_votes', { ...s, week: 58 }).find((x) => x.label === 'Leave it.')!;
    expect(c.detail).toMatch(/until the guild lobbies them once/);
    s.flags.coster_left = true;
    const setup = answerSetup(s);
    expect(setup.follows).not.toContain('weighhouse');
    expect(setup.positions.weighhouse).toBe('sell');
    expect(setup.locks.weighhouse).toEqual(['debase']);
    expect(startReason(s, 'weighhouse')).toMatch(/Coster is working the aldermen/);
  });
  it('aske_plate_lapsed: set when the silver job lapses, and Lady Aske says the guild never came', () => {
    expect(TEMPLATE_BY_ID.aske_plate.expireFlags).toContain('aske_plate_lapsed');
    const s = at(52, ['met_fourteen', 'aske_plate_lost', 'aske_plate_lapsed']);
    expect(textOf('fourteen_split', s)).toMatch(/You never sent anyone for my family's silver/);
  });
  it("the seat money: a lapse returns the guild's 300 silver, but not when the Aske silver paid", () => {
    const t = TEMPLATE_BY_ID.seat_silver;
    const lapse = (flags: FactId[]) => {
      const s = at(56, flags);
      s.board.unshift({ ...s.board[0], templateId: 'seat_silver', story: true, expiresWeek: 55, title: t.titles[0] });
      const before = s.crowns;
      refreshBoard(s);
      return s.crowns - before;
    };
    expect(lapse([])).toBe(300);
    expect(lapse(['aske_plate_saved'])).toBe(0);
    expect(choicesOf('fourteen_split', at(52, ['met_fourteen', 'aske_plate_lost']))[0].detail).toMatch(/the 300 silver is returned/);
  });
  it("Fenn's lean is settled at scene 42 and no longer read again at the posting", () => {
    const s = at(64);
    s.clocks.cointrust = 50; // he leans toward thinner pennies
    const c = choicesOf('fenn_choice', s).find((x) => x.effects.freezeLean)!;
    applyEventEffect(s, c.effects, fakeEvent('fenn_choice'), []);
    expect(s.council.fennLean).toBe('debase');
    s.clocks.cointrust = 30; // would now be a tax
    expect(fennLean(s)).toBe('debase');
    s.week = 67;
    postAnswer(s);
    expect(s.council.question!.positions.exchequer).toBe('debase');
  });
  it('a version 20 save past Fenn\'s scene settles his lean on load', () => {
    const s = at(65);
    s.clocks.cointrust = 30;
    s.eventWeeks.fenn_choice = 63;
    const raw = JSON.parse(JSON.stringify({ ...s, version: 20 }));
    delete raw.council.fennLean;
    const g = migrateSave(raw)!;
    expect(g.version).toBe(SAVE_VERSION);
    expect(SAVE_VERSION).toBe(21);
    expect(g.council.fennLean).toBe('tax');
    const early = migrateSave(JSON.parse(JSON.stringify({ ...at(60), version: 20 })))!;
    expect(early.council.fennLean).toBeUndefined();
  });
  it('Vorn speaks after the vote when the guild kept its promise, and the bank counts it', () => {
    for (const a of ['sell', 'tax'] as AnswerId[]) {
      const s = at(67, ['vorn_carry']);
      postAnswer(s);
      declareAnswer(s, 'sell');
      const q = s.council.question!;
      for (const h of Object.keys(q.positions) as (keyof typeof q.positions)[]) q.positions[h] = a;
      q.follows = [];
      s.week = 72;
      const before = s.factions.ostranders.standing;
      resolveAnswer(s);
      const d = s.dispatches[s.dispatches.length - 1];
      expect(d.body.join(' '), a).toMatch(/Factor Vorn sends a note/);
      expect(s.factions.ostranders.standing - before, a).toBeGreaterThanOrEqual(VORN_KEPT_STANDING);
    }
  });
});

describe('act2-4: readers for every new fact', () => {
  it('each new fact is read by street talk, a Jory line or the engine', () => {
    const lines = [...CRIER, ...JORY].map((l) => l.when?.toString() ?? '').join('\n');
    for (const f of ['chain_guard', 'chain_hobbs', 'chain_declined', 'aske_castle_held', 'aske_castle_lost', 'aske_evicted', 'oda_seat', 'oda_defiant', 'oda_refused', 'collectors_guarded', 'hall_shelter', 'levy_out', 'penny_published', 'penny_delayed', 'penny_sold_lender', 'scales_guarded', 'pennies_by_count', 'scales_out', 'bank_side', 'bank_refused', 'bank_undecided', 'seats_fourteen', 'seats_lowertown', 'seats_empty'])
      expect(lines.includes(f), f).toBe(true);
  });
});

describe('act2-4: a real game plays on from the vote', () => {
  it('from the week-73 fixture for each answer, a bot plays to week 97: both its scenes fire and nothing is left waiting', () => {
    for (const a of ANSWER_IDS) {
      const s = fixtureAfterAnswer(a);
      for (const f of ['met_fourteen', 'met_oda', 'assay_active'] as FactId[]) s.flags[f] = true;
      delete s.flags.seats_bought;
      s.rivals.assay.active = true;
      s.npcs.plaice.status = 'alive';
      s.clocks.unrest = 70;
      while (s.week < 97 && !s.gameOver) {
        botTurn(s, { minChance: 0.5, prep: 'good' });
        advanceWeek(s);
      }
      if (s.gameOver) continue;
      resolvePending(s, { minChance: 0.5, prep: 'good' });
      expect(s.pendingEvents.length, a).toBe(0);
      for (const id of SCENES[a]) if (id !== 'seats_walk' || s.flags.seats_fourteen || s.flags.seats_lowertown || s.flags.seats_empty) expect(s.eventWeeks[id], `${id} under ${a}`).toBeGreaterThanOrEqual(74);
      // after default, the bank's seats are always given away or declared empty by the end of year two
      if (a === 'default') expect(seatsOf(s, 'ostranders')).toBe(0);
    }
  });
});

describe('act2-4: systems-review fixes', () => {
  it('the chain house pays CHAIN_GUARD_PAY a week through week 96 while Ostrander\'s standing is 0 or more, then a dispatch says it ends', () => {
    const s = at(75, ['answer_sell', 'chain_guard']);
    s.eventWeeks.chain_house_sold = 75;
    const start = s.crowns;
    for (let w = 76; w <= 100; w++) {
      s.week = w;
      answerAftermath(s);
    }
    expect(s.crowns - start).toBe(21 * CHAIN_GUARD_PAY);
    expect(s.dispatches.some((d) => d.title === "The bank's guards take over the chain house")).toBe(true);
    const cold = at(80, ['answer_sell', 'chain_guard']);
    cold.eventWeeks.chain_house_sold = 75;
    cold.factions.ostranders.standing = -5;
    const before = cold.crowns;
    answerAftermath(cold);
    expect(cold.crowns).toBe(before);
  });
  it('selling the weights to the lender still costs Coin Trust: Plaice publishes anyway', () => {
    const s = at(76, ['answer_debase', 'assay_active']);
    s.clocks.cointrust = 40;
    choose('plaice_penny', s, 'Sell the figures to the lender.');
    expect(s.clocks.cointrust).toBe(30);
  });
  it("if The Empty Seats never comes, the bank's seats are declared empty after week 90", () => {
    const s = at(91, ['answer_default']);
    expect(seatsOf(s, 'ostranders')).toBe(2);
    answerAftermath(s);
    expect(seatsOf(s, 'ostranders')).toBe(0);
    expect(seatsOf(s, 'vacant')).toBe(2);
  });
  it('a failed guile check with Vorn costs the same as saying no; the tax report waits for the end of its window', () => {
    const f = at(75, ['answer_default']);
    choose('notice_of_collection', f, 'Give us until the spring.', true);
    expect(f.factions.ostranders.standing).toBe(-10);
    const calm = at(82, ['answer_tax']);
    calm.clocks.unrest = 50;
    expect(def('levy_riot').condition!(calm)).toBe(false);
    calm.week = 90;
    expect(def('levy_riot').condition!(calm)).toBe(true);
  });
});
