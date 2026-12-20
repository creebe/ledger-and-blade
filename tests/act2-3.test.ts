// Act II, part B: the Council (act2-3). Scenes 38, 40, 41, 42 and 44, the seat money, Lord Ferrers,
// and the braid's moves. docs/design/ARC.md §1.7 and §7.1; docs/STORY.md §5g.
import { describe, expect, it } from 'vitest';
import { answerSetup, answerTally, answerVote, declareAnswer, lobbyAnswer, newGame, postAnswer, resolveAnswer, seatsOf, startReason, stepsNeeded, triggerEvents, type GameState } from '../src/engine';
import { EVENT_DEFS } from '../src/engine/data/registry';
import { STORY_EVENTS, type EventDef } from '../src/engine/data/events';
import { EXCLUSIVE_FACTS, FACTS, PENDING_FACTS, STORY_NAMES, type FactId } from '../src/engine/data/facts';
import { DECREES } from '../src/engine/data/decrees';
import { TEMPLATE_BY_ID } from '../src/engine/data/contracts';
import { CODEX_BY_ID, CRIER, JORY } from '../src/engine/data/codex';
import { applyEventEffect } from '../src/engine/story/scenes';
import { applyStoryOutcome } from '../src/engine/story/outcomes';
import { onPicket, refreshBoard } from '../src/engine/economy/board';
import type { AnswerId, EventChoice, FactionId } from '../src/engine/core/types';

const def = (id: string) => EVENT_DEFS[id] as EventDef;
const choicesOf = (id: string, s: GameState): EventChoice[] => {
  const d = def(id);
  const cs = typeof d.choices === 'function' ? d.choices(s) : d.choices;
  return cs.filter((c) => (!c.ifFlag || s.flags[c.ifFlag]) && (!c.ifNotFlag || !s.flags[c.ifNotFlag]));
};
const labels = (id: string, s: GameState) => choicesOf(id, s).map((c) => c.label);
const textOf = (id: string, s: GameState) => {
  const d = def(id);
  return typeof d.text === 'function' ? d.text(s) : d.text;
};
const fakeEvent = (defId: string) => ({ uid: 'x', defId, title: '', text: '', choices: [] }) as unknown as GameState['pendingEvents'][number];
/** Take a scene choice by its label, as a player would: its effects apply to the state. */
const choose = (id: string, s: GameState, label: string) => {
  const c = choicesOf(id, s).find((x) => x.label === label);
  if (!c) throw new Error(`${id}: no choice "${label}" (have: ${labels(id, s).join(' | ')})`);
  applyEventEffect(s, c.effects, fakeEvent(id), []);
  return c;
};

/** A clean guild in year two with nothing pending, rich in Influence, and the Hobbs quiet. */
function at(week: number, flags: FactId[] = [], cointrust = 50): GameState {
  const s = newGame(7300);
  s.week = week;
  s.pendingEvents = [];
  s.influence = 200;
  s.crowns = 2000;
  s.clocks.cointrust = cointrust;
  s.rivals.hobbs.active = false;
  for (const f of flags) s.flags[f] = true;
  return s;
}
/** Post the Answer in week 67 on whatever the scenes left. */
function post(s: GameState) {
  s.week = 67;
  postAnswer(s);
  return s;
}
/** Lobby the holders in order, one step a week. */
function lobby(s: GameState, route: FactionId[]) {
  for (const h of route) {
    expect(lobbyAnswer(s, h), `lobby ${h} in week ${s.week}`).toBeUndefined();
    s.week += 1;
  }
}
const winner = (s: GameState) => answerTally(s).winner;

describe('act2-3: the scenes are wired as ARC §1.7 lays them out', () => {
  it('has the four beats in the right windows, after the right beats, and the braid as a queued scene', () => {
    const want: Record<string, { window: [number, number]; after?: string[]; npcs?: string[] }> = {
      fourteen_split: { window: [50, 58], after: ['aske_plate'] },
      coster_votes: { window: [56, 62], npcs: ['coster'] },
      dagny_strike: { window: [58, 64], npcs: ['dagny'] },
      fenn_choice: { window: [62, 66], after: ['fenn_numbers'], npcs: ['fenn'] },
    };
    for (const [id, w] of Object.entries(want)) {
      const d = STORY_EVENTS.find((e) => e.id === id)!;
      expect(d, id).toBeDefined();
      expect(d.window, id).toEqual(w.window);
      if (w.after) expect(d.after, id).toEqual(w.after);
      if (w.npcs) expect(d.npcs, id).toEqual(w.npcs);
      expect(d.minor, id).toBeFalsy();
    }
    expect(STORY_EVENTS.some((e) => e.id === 'answer_vote')).toBe(false);
    expect(EVENT_DEFS.answer_vote).toBeDefined();
  });

  it('every scene is bounded to fire before the Answer is posted in week 67', () => {
    for (const [id, last] of [['fourteen_split', 60], ['coster_votes', 64], ['dagny_strike', 66], ['fenn_choice', 66]] as const) {
      const s = at(last, ['met_fourteen']);
      expect(def(id).condition!(s), `${id} in week ${last}`).toBe(true);
      s.week = last + 1;
      expect(def(id).condition!(s), `${id} in week ${last + 1}`).toBe(false);
    }
  });

  it('the braid is queued once, in the week of the vote', () => {
    const s = post(at(60));
    s.week = 71;
    triggerEvents(s);
    expect(s.pendingEvents.some((e) => e.defId === 'answer_vote')).toBe(false);
    s.pendingEvents = [];
    s.week = 72;
    triggerEvents(s);
    expect(s.pendingEvents.filter((e) => e.defId === 'answer_vote').length).toBe(1);
    s.pendingEvents = [];
    triggerEvents(s);
    expect(s.pendingEvents.some((e) => e.defId === 'answer_vote')).toBe(false);
  });

  it('every new fact is registered, nothing is pending any more, and Ferrers is a tracked character', () => {
    const mine: FactId[] = ['seats_bought', 'seat_silver_lost', 'fourteen_ferrers', 'fourteen_out', 'coster_ruined', 'coster_owned', 'coster_left', 'strike_joined', 'strike_broken', 'strike_out', 'fenn_heard', 'advice_sell', 'advice_tax', 'advice_debase', 'advice_default', 'advice_none', 'gallery_porters', 'brune_spoke', 'aske_spoke', 'vorn_words_read', 'aldermen_paid', 'vorn_promise_broken'];
    for (const f of mine) expect(FACTS[f], f).toBeTruthy();
    expect(PENDING_FACTS).toEqual([]);
    const s = newGame(1);
    expect(s.npcs.ferrers).toEqual({ status: 'alive', attitude: 0 });
    expect(STORY_NAMES).toContain('Ferrers');
    expect(STORY_NAMES).toContain('Simon');
  });
});

describe('act2-3: the exclusive facts', () => {
  const groups: FactId[][] = [
    ['seats_bought', 'seat_silver_lost'],
    ['seats_bought', 'fourteen_ferrers'],
    ['seat_silver_lost', 'fourteen_ferrers', 'fourteen_out'],
    ['coster_ruined', 'coster_owned', 'coster_left'],
    ['strike_joined', 'strike_broken', 'strike_out'],
    ['advice_sell', 'advice_tax', 'advice_debase', 'advice_default', 'advice_none', 'fenn_heard'],
    ['gallery_porters', 'brune_spoke', 'aske_spoke', 'vorn_words_read', 'aldermen_paid'],
  ];
  it('each group is registered in EXCLUSIVE_FACTS', () => {
    for (const g of groups) expect(EXCLUSIVE_FACTS.some((x) => x.length === g.length && g.every((f) => x.includes(f))), g.join(' ⟂ ')).toBe(true);
  });
  it('each scene sets at most one fact of its group per choice', () => {
    const s = at(60, ['met_fourteen', 'aske_plate_saved', 'met_dagny']);
    for (const id of ['fourteen_split', 'coster_votes', 'dagny_strike', 'fenn_choice'])
      for (const c of choicesOf(id, s)) {
        const set = [c.effects.flag, ...(c.effects.flags ?? [])].filter(Boolean) as FactId[];
        for (const g of groups) expect(set.filter((f) => g.includes(f)).length, `${id}: ${c.label}`).toBeLessThanOrEqual(1);
      }
  });
});

describe('act2-3: 38 The Fourteen Split', () => {
  it('Aske asks after the plate was saved: carrying the silver is free, and staying out still buys the seats', () => {
    const s = at(52, ['met_fourteen', 'aske_plate_saved']);
    expect(textOf('fourteen_split', s)).toMatch(/under straw in a barn on Drover's Road/);
    expect(textOf('fourteen_split', s)).toMatch(/Lord Simon Ferrers leads the families who would rather pay the bank than lose their land/);
    const carry = choicesOf('fourteen_split', s)[0];
    expect(carry.requires).toBeUndefined();
    expect(carry.effects.unlockContract).toBe('seat_silver');
    choose('fourteen_split', s, "The guild stays out of the families' business.");
    expect(s.flags.seats_bought && s.flags.fourteen_out).toBe(true);
    expect(seatsOf(s, 'fourteen')).toBe(2);
    expect(seatsOf(s, 'ostranders')).toBe(0);
  });

  it('without the plate the guild puts in 300 silver, and staying out buys nothing', () => {
    for (const f of ['aske_plate_lost', undefined] as const) {
      const s = at(52, ['met_fourteen', ...(f ? [f] : [])]);
      const carry = choicesOf('fourteen_split', s)[0];
      expect(carry.requires).toEqual({ crowns: 300 });
      expect(carry.effects.crowns).toBe(-300);
      choose('fourteen_split', s, "The guild stays out of the families' business.");
      expect(s.flags.seats_bought).toBeFalsy();
      expect(seatsOf(s, 'ostranders')).toBe(2);
    }
  });

  it('backing Ferrers keeps the bank in its seats', () => {
    const s = at(52, ['met_fourteen']);
    choose('fourteen_split', s, 'Lord Ferrers has the better plan.');
    expect(s.flags.fourteen_ferrers).toBe(true);
    expect(s.npcs.ferrers.attitude).toBe(20);
    expect(s.npcs.aske.attitude).toBe(-25);
    expect(seatsOf(s, 'ostranders')).toBe(2);
  });

  it('after aske_betrayed, Lord Ferrers comes instead and introduces himself', () => {
    const s = at(52, ['met_fourteen', 'aske_betrayed']);
    expect(textOf('fourteen_split', s)).toMatch(/^Lord Simon Ferrers comes to the hall\. He leads the families of the Fourteen/);
    expect(labels('fourteen_split', s)).toEqual(["We'll vouch for you.", 'No.']);
    choose('fourteen_split', s, "We'll vouch for you.");
    expect(s.flags.fourteen_ferrers).toBe(true);
    expect(CODEX_BY_ID.ferrers.source(s)).toMatch(/in Lady Aske's place/);
  });

  it('the seat money moves the seats on success, and costs Aske on failure or expiry', () => {
    const t = TEMPLATE_BY_ID.seat_silver;
    expect(t.successFlag).toBe('seats_bought');
    expect(t.failFlag).toBe('seat_silver_lost');
    expect(t.expireFlags).toEqual(['seat_silver_lost']);
    const ok = at(56);
    applyStoryOutcome(ok, t, true, []);
    expect(seatsOf(ok, 'fourteen')).toBe(2);
    expect(ok.npcs.aske.attitude).toBe(15);
    const bad = at(56);
    applyStoryOutcome(bad, t, false, []);
    expect(seatsOf(bad, 'ostranders')).toBe(2);
    expect(bad.npcs.aske.attitude).toBe(-10);
    // left on the board past its week
    const exp = at(56);
    exp.board.unshift({ ...exp.board[0], templateId: 'seat_silver', story: true, expiresWeek: 55, title: "The Fourteen's Seat Money" });
    refreshBoard(exp);
    expect(exp.flags.seat_silver_lost).toBe(true);
    expect(exp.npcs.aske.attitude).toBe(-10);
  });

  it('seats bought after the Answer is posted join the count', () => {
    const s = post(at(60));
    expect(s.council.question!.positions.ostranders).toBe('sell');
    applyStoryOutcome(s, TEMPLATE_BY_ID.seat_silver, true, []);
    const q = s.council.question!;
    expect(q.positions.ostranders).toBeUndefined();
    expect(q.positions.fourteen).toBe('default');
    expect(answerTally(s).counts.default).toBe(4); // Fourteen 2 + Lower Town 2
  });
});

describe('act2-3: 40 Coster Sells the Lender\'s Votes', () => {
  it('who brings the proof: Orme, else Pask, else a clerk', () => {
    const m = at(58);
    m.start = { ...m.start!, backer: 'merchant' };
    expect(textOf('coster_votes', m)).toMatch(/^Matthias Orme comes to the hall/);
    const p = at(58, ['pask_deal']);
    p.start = { ...p.start!, backer: 'veterans' };
    expect(textOf('coster_votes', p)).toMatch(/^Wenna Pask comes up from the river flats/);
    const c = at(58);
    c.start = { ...c.start!, backer: 'coop' };
    expect(textOf('coster_votes', c)).toMatch(/^A clerk from the lender's counting house/);
    expect(def('coster_votes').condition!(at(58, ['coster_exposed']))).toBe(false);
  });

  it('ruining Coster sends him away and leaves the lender undecided', () => {
    const s = at(58);
    choose('coster_votes', s, "Take it to the lender's board.");
    expect(s.npcs.coster.status).toBe('gone');
    expect(answerSetup(s).positions.weighhouse).toBe('none');
  });

  it('owning Coster costs Heat unless the guild had his page', () => {
    const a = choicesOf('coster_votes', at(58)).find((c) => c.effects.flag === 'coster_owned')!;
    expect(a.effects.heat).toBe(6);
    const b = choicesOf('coster_votes', at(58, ['coster_ledger'])).find((c) => c.effects.flag === 'coster_owned')!;
    expect(b.effects.heat).toBeUndefined();
    expect(b.detail).toMatch(/No Heat/);
  });

  it('after Orme bought the votes, there is nothing to take from Coster', () => {
    const s = at(58, ['orme_votes_bought']);
    s.start = { ...s.start!, backer: 'merchant' };
    expect(choicesOf('coster_votes', s).map((c) => c.effects.flag)).toEqual(['coster_ruined', 'coster_left']);
    expect(textOf('coster_votes', s)).toMatch(/Coster sold them twice/);
  });

  it('leaving it says it closes the household tax while the bank votes, and stops saying so once it cannot', () => {
    const left = choicesOf('coster_votes', at(58)).find((c) => c.effects.flag === 'coster_left')!;
    expect(left.detail).toMatch(/After this, the household tax can only win if Ostrander's two seats or the lender's two seats don't vote on the Crown's Answer\./);
    // after a broken strike, leaving Coster closes thinner pennies too
    const both = choicesOf('coster_votes', at(58, ['strike_broken'])).find((c) => c.effects.flag === 'coster_left')!;
    expect(both.detail).toMatch(/the household tax or thinner pennies can only win/);
    const audit = choicesOf('coster_votes', at(58, ['seat_audit_passed'])).find((c) => c.effects.flag === 'coster_left')!;
    expect(audit.detail).not.toMatch(/household tax/);
  });

  it('after staying out of the seat money, the guild cannot ask Aske to speak for it', () => {
    const s = at(52, ['met_fourteen', 'aske_plate_saved']);
    choose('fourteen_split', s, "The guild stays out of the families' business.");
    post(s);
    declareAnswer(s, 'tax');
    s.week = 72;
    expect(labels('answer_vote', s)).not.toContain('Ask Lady Aske to speak for the families.');
  });
});

describe('act2-3: 41 The Porters Stop Work', () => {
  it('a guild that never met Dagny only reads about it', () => {
    const s = at(60);
    delete s.flags.met_dagny;
    expect(textOf('dagny_strike', s)).toMatch(/^The porters of the Lower Town stop work/);
    expect(labels('dagny_strike', s)).toEqual(['Continue']);
  });

  it('joining costs more Heat under the Act Against Strikes, and keeps city work off the board for two weeks', () => {
    const s = at(60, ['met_dagny']);
    expect(choicesOf('dagny_strike', s)[0].effects.heat).toBe(4);
    s.council.active.push({ id: 'combination_act', untilWeek: 72 });
    expect(choicesOf('dagny_strike', s)[0].effects.heat).toBe(12);
    expect(textOf('dagny_strike', s)).toMatch(/Act Against Strikes/);
    choose('dagny_strike', s, "We'll stand with you.");
    s.eventWeeks.dagny_strike = 60;
    for (const [w, picket] of [[60, false], [61, true], [62, true], [63, false]] as const) {
      s.week = w;
      expect(onPicket(s), `week ${w}`).toBe(picket);
    }
    s.week = 61;
    refreshBoard(s);
    expect(s.board.filter((c) => !c.story && !c.op && TEMPLATE_BY_ID[c.templateId]?.regions.every((r) => r === 'varrow'))).toEqual([]);
  });

  it('breaking the strike locks the Lower Town and ends Dagny\'s letters', () => {
    const s = at(60, ['met_dagny', 'ansel_freed']);
    choose('dagny_strike', s, "We'll open the quays for the lender.");
    expect(s.npcs.dagny.attitude).toBe(-40);
    const setup = answerSetup(s);
    expect(setup.positions.lowertown).toBe('default');
    expect(setup.fixed).toContain('lowertown');
    expect(def('dagny_tip').condition!(s)).toBe(false);
  });

  it('the Act Against Strikes is on the agenda in year two only until the strike', () => {
    const d = DECREES.find((x) => x.id === 'combination_act')!;
    expect(d.available!(at(40))).toBe(false);
    const s = at(55);
    expect(d.available!(s)).toBe(true);
    s.eventWeeks.dagny_strike = 59;
    expect(d.available!(s)).toBe(false);
  });
});

describe('act2-3: 42 Fenn Asks What You Would Do', () => {
  it('with trust 3 or more he takes the advice: four answers and "the Crown\'s decision"', () => {
    const s = at(63, ['fenn_stakes', 'silver_delivered']);
    expect(labels('fenn_choice', s)).toEqual(['Sell what the Crown still owns.', 'Tax every household.', 'Put less silver in the penny.', 'Stop paying the bank.', "That's the Crown's decision."]);
    expect(choicesOf('fenn_choice', s)[3].detail).toMatch(/The Treasury's three seats vote to stop paying the bank\. If the guild also backs this at the Council, it has 5 of 9 seats as things stand, enough to win\./);
    choose('fenn_choice', s, 'Stop paying the bank.');
    expect(post(s).council.question!.positions.exchequer).toBe('default');
  });

  it('after asking his lean, he opens on it', () => {
    const s = at(63, ['fenn_q_lean']);
    expect(textOf('fenn_choice', s)).toMatch(/You asked me last year which answer I leaned toward/);
    expect(textOf('fenn_choice', s)).toMatch(/I would put less silver in the penny/); // Coin Trust 50
  });

  it('with less trust he says how the Treasury votes, and for 4 Influence hears the guild out', () => {
    const s = at(63);
    s.influence = 3;
    const cs = choicesOf('fenn_choice', s);
    expect(cs.map((c) => c.label)).toEqual(['Hear us out first.', 'Understood.']);
    expect(cs[0].requires).toEqual({ influence: 4 });
    s.influence = 10;
    choose('fenn_choice', s, 'Hear us out first.');
    expect(s.influence).toBe(6);
    post(s);
    declareAnswer(s, 'default');
    expect(stepsNeeded(s, 'exchequer')).toBe(2);
  });
});

describe('act2-3: the promise to Vorn (vorn_promise_broken)', () => {
  it('advice other than the sale breaks it, with the cost in the detail line', () => {
    const s = at(63, ['fenn_stakes', 'silver_delivered', 'vorn_carry']);
    const cs = choicesOf('fenn_choice', s);
    expect(cs[0].detail).not.toMatch(/Vorn/);
    for (const c of cs.slice(1, 4)) expect(c.detail).toMatch(/breaks the guild's promise to Vorn.*Ostrander's −25, Vorn −30/);
    const o = s.factions.ostranders.standing;
    choose('fenn_choice', s, 'Tax every household.');
    expect(s.flags.vorn_promise_broken).toBe(true);
    expect(s.factions.ostranders.standing).toBe(o - 25);
    expect(s.npcs.vorn.attitude).toBe(-30);
    // declaring another answer after the advice doesn't cost it twice
    post(s);
    declareAnswer(s, 'tax');
    expect(s.factions.ostranders.standing).toBe(o - 25);
  });

  it('declaring another answer breaks it once; backing nothing by the vote breaks it too', () => {
    const d = post(at(60, ['vorn_carry']));
    const o = d.factions.ostranders.standing;
    declareAnswer(d, 'default');
    declareAnswer(d, 'sell');
    declareAnswer(d, 'tax');
    expect(d.flags.vorn_promise_broken).toBe(true);
    expect(d.factions.ostranders.standing).toBe(o - 25);
    const none = post(at(60, ['vorn_carry']));
    none.week = 72;
    resolveAnswer(none);
    expect(none.flags.vorn_promise_broken).toBe(true);
    const kept = post(at(60, ['vorn_carry']));
    declareAnswer(kept, 'sell');
    kept.week = 72;
    resolveAnswer(kept);
    expect(kept.flags.vorn_promise_broken).toBeFalsy();
  });
});

describe('act2-3: ARC §7.1 — every route reaches its answer through the scenes', () => {
  // Coin Trust 50: Fenn leans toward thinner pennies unless a row says otherwise
  it('row 1, no levers: left alone the Council sells; the cheapest route to each other answer works', () => {
    expect(winner(post(at(60)))).toBe('sell');
    const d = post(at(60));
    declareAnswer(d, 'default');
    lobby(d, ['exchequer', 'exchequer', 'exchequer']);
    expect(winner(d)).toBe('default');
    const t = post(at(60));
    declareAnswer(t, 'tax');
    lobby(t, ['exchequer', 'weighhouse', 'exchequer', 'exchequer']);
    expect(winner(t)).toBe('tax');
    const b = post(at(60));
    declareAnswer(b, 'debase');
    lobby(b, ['lowertown']);
    expect(winner(b)).toBe('debase');
  });

  it('row 2, Fenn\'s trust: the advice sets the Treasury', () => {
    for (const [a, label, route] of [
      ['default', 'Stop paying the bank.', []],
      ['tax', 'Tax every household.', ['weighhouse']],
      ['debase', 'Put less silver in the penny.', ['lowertown']],
      ['sell', 'Sell what the Crown still owns.', []],
    ] as [AnswerId, string, FactionId[]][]) {
      const s = at(63, ['fenn_stakes', 'silver_delivered']);
      choose('fenn_choice', s, label);
      post(s);
      declareAnswer(s, a);
      lobby(s, route);
      expect(winner(s), a).toBe(a);
    }
  });

  it('row 3, the Fourteen\'s seats: stopping payment unless Fenn leans toward selling', () => {
    const s = at(52, ['met_fourteen', 'aske_plate_saved']);
    choose('fourteen_split', s, "The guild stays out of the families' business.");
    expect(winner(post(s))).toBe('default');
    const sell = at(52, ['met_fourteen', 'aske_plate_saved', 'silver_lost']);
    choose('fourteen_split', sell, "The guild stays out of the families' business.");
    expect(winner(post(sell))).toBe('sell');
    // the braid: Lady Aske moves the Fourteen to the guild's answer
    const aske = at(52, ['met_fourteen', 'aske_plate_saved', 'silver_lost']);
    choose('fourteen_split', aske, "We'll back you and carry the silver.");
    aske.flags.seats_bought = true;
    applyStoryOutcome(aske, TEMPLATE_BY_ID.seat_silver, true, []);
    post(aske);
    declareAnswer(aske, 'tax');
    lobby(aske, ['exchequer', 'exchequer', 'exchequer']);
    aske.week = 72;
    expect(winner(aske)).toBe('default'); // T3 on tax, L2 on sell, F2 and LT2 on default
    choose('answer_vote', aske, 'Ask Lady Aske to speak for the families.');
    expect(winner(aske)).toBe('tax'); // T3 + F2
  });

  it('row 4, the audit: the Treasury\'s choice wins', () => {
    expect(winner(post(at(60, ['seat_audit_passed'])))).toBe('debase');
    expect(winner(post(at(60, ['seat_audit_passed'], 40)))).toBe('tax');
  });

  it('row 5, the treaty exposed or Coster ruined: the Treasury\'s choice wins', () => {
    expect(winner(post(at(60, ['treaty_exposed'])))).toBe('debase');
    const s = at(58);
    choose('coster_votes', s, "Take it to the lender's board.");
    expect(winner(post(s))).toBe('debase');
  });

  it('row 6, Coster owned: the lender follows the guild; stopping payment still takes one step', () => {
    const s = at(58);
    choose('coster_votes', s, 'Tell Coster the lender votes our way now.');
    post(s);
    declareAnswer(s, 'sell');
    expect(winner(s)).toBe('sell');
    declareAnswer(s, 'default');
    expect(winner(s)).toBe('sell'); // the lender stays on selling until lobbied once: L2 + O2 against T3
    lobby(s, ['weighhouse']);
    expect(winner(s)).toBe('default');
  });

  it('row 7, the strike joined: the Lower Town follows the guild, except a tax', () => {
    const s = at(60, ['met_dagny']);
    choose('dagny_strike', s, "We'll stand with you.");
    post(s);
    declareAnswer(s, 'sell');
    expect(answerVote(s, 'lowertown')).toBe('sell');
    declareAnswer(s, 'tax');
    expect(answerVote(s, 'lowertown')).toBe('default');
  });

  it('row 8, the strike broken: Fenn\'s lean wins; the lender leans toward a tax', () => {
    const s = at(60, ['met_dagny']);
    choose('dagny_strike', s, "We'll open the quays for the lender.");
    post(s);
    expect(answerVote(s, 'weighhouse')).toBe('tax');
    expect(winner(s)).toBe('debase');
    const tax = at(60, ['met_dagny'], 40);
    choose('dagny_strike', tax, "We'll open the quays for the lender.");
    expect(winner(post(tax))).toBe('tax');
  });

  it('coster_left closes the household tax, and the braid\'s Brune or Vorn reopens it', () => {
    const make = (extra: FactId[] = []) => {
      const s = at(58, extra);
      choose('coster_votes', s, 'Leave it.');
      post(s);
      declareAnswer(s, 'tax');
      lobby(s, ['exchequer', 'exchequer', 'exchequer']);
      s.week = 72;
      return s;
    };
    const closed = make();
    expect(winner(closed)).toBe('sell'); // L2 + O2 against T3
    expect(answerVote(closed, 'weighhouse')).toBe('sell');
    const brune = make(['salts_delivered']);
    choose('answer_vote', brune, 'Ask Sister Brune to speak.');
    expect(winner(brune)).toBe('tax');
    const vorn = make(['vorn_slip', 'vorn_refused']);
    choose('answer_vote', vorn, "Read the bank's plan for the next treaty into the record.");
    expect(winner(vorn)).toBe('tax');
    // paying the aldermen can't move a lender Coster promised to the bank
    expect(labels('answer_vote', closed)).not.toContain("Pay the lender's aldermen.");
  });
});

describe('act2-3: 44 The Crown\'s Answer, the braid\'s moves', () => {
  const vote = (flags: FactId[], a?: AnswerId, cointrust = 50) => {
    const s = post(at(60, flags, cointrust));
    if (a) declareAnswer(s, a);
    s.week = 72;
    return s;
  };

  it('shows the count and who is in the gallery', () => {
    const s = vote(['salts_delivered', 'dagny_friend'], 'debase');
    const text = textOf('answer_vote', s);
    expect(text).toMatch(/How the seats stand: the Treasury, 3 seats, for thinner pennies; the lender, 2 seats, for selling/);
    expect(text).toMatch(/The count: selling 4, thinner pennies 3, stopping payment 2\. As things stand, selling wins\./);
    expect(text).toMatch(/Sister Brune of Saint Oda's is in the gallery/);
    expect(text).toMatch(/Dagny Fell is in the gallery/);
  });

  it('Dagny moves the Lower Town to the guild\'s answer, except a tax, and never after the strike was broken', () => {
    const s = vote(['dagny_friend'], 'debase');
    const c = choose('answer_vote', s, 'Ask Dagny to fill the gallery with porters.');
    expect(c.detail).toMatch(/Then the count is selling 4, thinner pennies 5\. Thinner pennies would win\./);
    expect(winner(s)).toBe('debase');
    expect(s.flags.gallery_porters).toBe(true);
    expect(labels('answer_vote', vote(['dagny_friend'], 'tax'))).not.toContain('Ask Dagny to fill the gallery with porters.');
    expect(labels('answer_vote', vote(['dagny_friend', 'strike_broken'], 'debase'))).not.toContain('Ask Dagny to fill the gallery with porters.');
  });

  it('Brune takes the lender out of the vote while it is on selling', () => {
    const s = vote(['salts_delivered'], 'debase');
    choose('answer_vote', s, 'Ask Sister Brune to speak.');
    expect(answerVote(s, 'weighhouse')).toBe('abstain');
    expect(winner(s)).toBe('debase'); // T3 against O2 and LT2
    expect(labels('answer_vote', vote(['salts_delivered'], 'sell'))).not.toContain('Ask Sister Brune to speak.');
  });

  it("reading Vorn's words is the payoff of deciding later; it needs the slip and no silence or exposure", () => {
    const s = vote(['vorn_slip', 'vorn_refused'], 'debase');
    const o = s.factions.ostranders.standing;
    choose('answer_vote', s, "Read the bank's plan for the next treaty into the record.");
    expect(answerVote(s, 'ostranders')).toBe('abstain');
    expect(s.factions.ostranders.standing).toBe(o - 10);
    expect(s.npcs.vorn.attitude).toBe(-30);
    expect(winner(s)).toBe('debase'); // T3 against L2 on selling and LT2 on stopping payment
    for (const f of ['vorn_silence', 'treaty_exposed'] as const) expect(labels('answer_vote', vote(['vorn_slip', f], 'debase'))).not.toContain("Read the bank's plan for the next treaty into the record.");
  });

  it('paying the aldermen moves the lender for 300 silver, except to thinner pennies', () => {
    const s = vote([], 'default');
    const c = choose('answer_vote', s, "Pay the lender's aldermen.");
    expect(c.requires).toEqual({ crowns: 300 });
    expect(answerVote(s, 'weighhouse')).toBe('default');
    expect(labels('answer_vote', vote([], 'debase'))).not.toContain("Pay the lender's aldermen.");
  });

  it('without a declared answer the guild can only stop seats voting; "Let the vote stand" is always there', () => {
    const s = vote(['dagny_friend', 'salts_delivered', 'vorn_slip'], undefined);
    expect(labels('answer_vote', s)).toEqual(['Ask Sister Brune to speak.', "Read the bank's plan for the next treaty into the record.", 'Let the vote stand.']);
    expect(labels('answer_vote', vote([]))).toEqual(['Let the vote stand.']);
  });

  it('the vote resolves at End Week whatever the guild chose, and sets the guild\'s result', () => {
    const s = vote(['dagny_friend'], 'debase');
    choose('answer_vote', s, 'Ask Dagny to fill the gallery with porters.');
    resolveAnswer(s);
    expect(s.flags.answer_debase).toBe(true);
    expect(s.flags.answer_guild_won).toBe(true);
    expect(JORY.find((j) => j.id === 'j_answer_won')!.when!(s)).toBe(true);
    expect(CRIER.find((c) => c.id === 'vote_porters')!.when!(s)).toBe(true);
  });
});

describe('act2-3: the posting says why each seat-holder starts where it does', () => {
  it('reads the scenes', () => {
    expect(startReason(at(67, ['advice_tax']), 'exchequer')).toMatch(/the guild advised Fenn/);
    expect(startReason(at(67, ['coster_left']), 'weighhouse')).toMatch(/Coster promised these votes to the bank/);
    expect(startReason(at(67, ['strike_joined']), 'lowertown')).toMatch(/stood on the picket/);
    const s = post(at(60, ['coster_ruined']));
    expect(s.dispatches.at(-1)!.body.join(' ')).toMatch(/The lender, 2 seats: undecided\. Why: the aldermen are making up their own minds since Coster lost his office\./);
  });
});

describe('act2-3: a real game plays through the Council to the vote', () => {
  it('from a week-48 fixture, every part B scene fires before week 67, the braid in week 72, and the Answer resolves', async () => {
    const { fixtureAt } = await import('../scripts/fixtures');
    const { botTurn } = await import('../scripts/sim');
    const { advanceWeek } = await import('../src/engine');
    // a seed whose game lasts past the vote: the test is about the scenes, not about surviving
    const s = fixtureAt(48, undefined, 73);
    while (s.week <= 72 && !s.gameOver) {
      botTurn(s, { minChance: 0.5, prep: 'good' });
      advanceWeek(s);
    }
    expect(s.gameOver).toBeUndefined();
    for (const id of ['fourteen_split', 'dagny_strike', 'fenn_choice']) {
      expect(s.eventWeeks[id], id).toBeDefined();
      expect(s.eventWeeks[id], id).toBeLessThan(67);
    }
    if (!s.flags.coster_exposed) expect(s.eventWeeks.coster_votes).toBeLessThan(67);
    expect(s.eventWeeks.answer_vote).toBe(72);
    expect(['answer_sell', 'answer_tax', 'answer_debase', 'answer_default'].filter((f) => s.flags[f as FactId]).length).toBe(1);
  });
});

describe('act2-3: systems-review fixes', () => {
  it('the Hobbs cannot lobby the Fourteen to sell', async () => {
    const { answerRivalLobbying } = await import('../src/engine');
    const s = at(60);
    s.council.seats = { exchequer: 3, weighhouse: 2, fourteen: 2, lowertown: 2 };
    post(s);
    s.rivals.hobbs.active = true;
    s.rivals.hobbs.aggression = 1;
    for (let i = 0; i < 40; i++) answerRivalLobbying(s);
    expect(answerVote(s, 'fourteen')).toBe('default');
  });

  it('the Act Against Strikes leaves the agenda once the strike has happened', async () => {
    const { weeklyCouncil } = await import('../src/engine');
    const s = at(58);
    s.council.agenda = [{ id: 'combination_act', positions: {}, base: {}, player: 0 } as never];
    s.eventWeeks.dagny_strike = 58;
    weeklyCouncil(s);
    expect(s.council.agenda).toEqual([]);
  });

  it('the posting and the seat change say what the guild needs to know', () => {
    const s = post(at(60, ['vorn_carry']));
    expect(s.dispatches.at(-1)!.body.join(' ')).toMatch(/backing none by the end of week 71: Ostrander's −25, Vorn −30/);
    const lines: string[] = [];
    applyStoryOutcome(s, TEMPLATE_BY_ID.seat_silver, true, lines);
    expect(lines.join(' ')).toMatch(/On the Crown's Answer, the Fourteen start for stopping payment/);
  });

  it('a contested job costs 9 feud in year one and 8 from year two, as the warning says', async () => {
    const { contestedFeud } = await import('../src/engine/core/tuning');
    expect(contestedFeud(48)).toBe(9);
    expect(contestedFeud(49)).toBe(8);
  });
});
