// Act II, part A (act2-2): scenes 31–37, the Treasury's count, the bank's first call, Wren Hobb.
// docs/design/ARC.md §1.6 and §9; docs/STORY.md §5f.
import { describe, expect, it } from 'vitest';
import { newGame, type GameState } from '../src/engine';
import { EVENT_DEFS } from '../src/engine/data/registry';
import { STORY_EVENTS, type EventDef } from '../src/engine/data/events';
import { EXCLUSIVE_FACTS, FACTS, PENDING_FACTS, STORY_NAMES, type FactId } from '../src/engine/data/facts';
import { TEMPLATE_BY_ID } from '../src/engine/data/contracts';
import { CRIER, JORY, CODEX_BY_ID } from '../src/engine/data/codex';
import { applyEventEffect } from '../src/engine/story/scenes';
import { fennLean, fennTrust, FENN_TRUSTS_AT } from '../src/engine/politics/answer';
import { exploreStory } from '../scripts/story-check';
import { fixture26 } from '../scripts/fixtures';
import type { EventChoice } from '../src/engine/core/types';

const ACT2 = ['fenn_numbers', 'vorn_treaty', 'marta_succession', 'vets_muster', 'orme_votes', 'coop_fund', 'college_penny'];
const def = (id: string) => EVENT_DEFS[id] as EventDef;
const choicesOf = (id: string, s: GameState, node?: string): EventChoice[] => {
  const src = node ? def(id).nodes![node] : def(id);
  const cs = typeof src.choices === 'function' ? src.choices(s) : src.choices;
  return cs.filter((c) => (!c.ifFlag || s.flags[c.ifFlag]) && (!c.ifNotFlag || !s.flags[c.ifNotFlag]));
};
const textOf = (id: string, s: GameState, node?: string): string => {
  const src = node ? def(id).nodes![node] : def(id);
  return typeof src.text === 'function' ? src.text(s) : src.text;
};
const fakeEvent = (defId: string) => ({ uid: 'x', defId, title: '', text: '', choices: [] }) as unknown as GameState['pendingEvents'][number];
const choose = (id: string, s: GameState, label: string, node?: string) => {
  const c = choicesOf(id, s, node).find((x) => x.label === label);
  if (!c) throw new Error(`${id}: no choice "${label}"`);
  applyEventEffect(s, c.effects, fakeEvent(id), []);
  return c;
};
const fresh = (backer?: string) => {
  const s = newGame(31);
  s.pendingEvents = [];
  if (backer) s.start = { ...s.start!, backer: backer as never };
  return s;
};

describe('act2-2: the scenes are wired as ARC §1.6 lays them out', () => {
  it('has all seven beats, in the right windows, after the right beats', () => {
    const want: Record<string, { window: [number, number]; after: string[]; minor?: boolean }> = {
      fenn_numbers: { window: [30, 36], after: ['act1_slice_end'] },
      vorn_treaty: { window: [32, 42], after: ['act1_slice_end'] },
      marta_succession: { window: [36, 46], after: ['hobbs_arrive'] },
      vets_muster: { window: [40, 56], after: ['vets_year', 'fenn_numbers'], minor: true },
      orme_votes: { window: [40, 56], after: ['orme_board', 'fenn_numbers'], minor: true },
      coop_fund: { window: [40, 56], after: ['coop_meeting', 'fenn_numbers'], minor: true },
      college_penny: { window: [40, 56], after: ['college_proof', 'fenn_numbers'], minor: true },
    };
    for (const [id, w] of Object.entries(want)) {
      const d = STORY_EVENTS.find((e) => e.id === id)!;
      expect(d, id).toBeDefined();
      expect(d.window, id).toEqual(w.window);
      expect(d.after, id).toEqual(w.after);
      expect(!!d.minor, id).toBe(!!w.minor);
    }
  });

  it('each backer beat fires only for its own backer', () => {
    const own: Record<string, string> = { vets_muster: 'veterans', orme_votes: 'merchant', coop_fund: 'coop', college_penny: 'college' };
    for (const [id, backer] of Object.entries(own))
      for (const b of ['veterans', 'merchant', 'coop', 'college']) expect(def(id).condition!(fresh(b)), `${id} for ${b}`).toBe(b === backer);
  });

  it('every new fact is registered, has a reader, and none is still pending', () => {
    const mine: FactId[] = ['count_done', 'count_failed', 'fenn_q_lean', 'vorn_silence', 'vorn_first_look', 'treaty_exposed', 'vorn_refused', 'vorn_carry', 'vorn_declined', 'first_call_refused', 'heir_isbet', 'heir_wren', 'heir_none', 'vets_owed', 'vets_ready', 'vets_home', 'orme_votes_bought', 'orme_votes_refused', 'coop_fund_paid', 'coop_hall', 'coop_fund_refused', 'penny_proof', 'penny_sold_fenn'];
    for (const f of mine) {
      expect(FACTS[f], f).toBeTruthy();
      expect((PENDING_FACTS as readonly string[]).includes(f), `${f} left PENDING_FACTS`).toBe(false);
    }
  });
});

describe('act2-2: the exclusive facts', () => {
  const groups: FactId[][] = [
    ['count_done', 'count_failed'],
    ['vorn_silence', 'treaty_exposed', 'vorn_refused', 'vorn_carry', 'vorn_declined'],
    ['vorn_silence', 'first_call_refused'],
    ['vorn_carry', 'first_call_refused'],
    ['heir_isbet', 'heir_wren', 'heir_none'],
    ['vets_ready', 'vets_home'],
    ['orme_votes_bought', 'orme_votes_refused'],
    ['coop_fund_paid', 'coop_hall', 'coop_fund_refused'],
    ['penny_proof', 'penny_sold_fenn'],
  ];
  it('are listed in EXCLUSIVE_FACTS', () => {
    for (const g of groups) expect(EXCLUSIVE_FACTS.some((e) => g.every((f) => e.includes(f)) && e.length === g.length), g.join(' ⟂ ')).toBe(true);
  });
  it('no single choice of these scenes sets two facts of one group', () => {
    const s = fresh();
    for (const id of ACT2) {
      for (const variant of [{}, { vorn_slip: true }, { bank_paid_loan: true }, { vorn_slip: true, bank_paid_loan: true }, { college_tests: true }, { vets_owed: true }]) {
        const st = structuredClone(s);
        Object.assign(st.flags, variant);
        for (const c of choicesOf(id, st)) {
          const set = [c.effects.flag, ...(c.effects.flags ?? [])].filter(Boolean) as FactId[];
          for (const g of groups) expect(set.filter((f) => g.includes(f)).length, `${id} "${c.label}"`).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

describe("act2-2: Fenn's trust (ARC §1.3)", () => {
  const rows: [FactId[], number][] = [
    [[], 0],
    [['fenn_stakes'], 2],
    [['fenn_ally'], 2],
    [['silver_delivered'], 1],
    [['count_done'], 1],
    [['tapestry_sold'], 1],
    [['tapestry_bought'], 1],
    [['vets_pensions_paid'], 1],
    [['penny_sold_fenn'], 1],
    [['silver_declined'], -1],
    [['silver_lost'], -1],
    [['silver_lost', 'silver_abandoned'], -2],
    [['tapestry_lost'], -1],
    [['count_failed'], 0],
    [['penny_proof'], 0],
    // ARC §1.3: the silver delivered, the count and the tapestry reach the line without Vorn's slip
    [['silver_delivered', 'count_done', 'tapestry_sold'], FENN_TRUSTS_AT],
    // abandoning the convoy: at most 2 without the old soldiers or the Arcanists' starts
    [['silver_lost', 'silver_abandoned', 'fenn_stakes', 'count_done', 'tapestry_sold'], 2],
    [['silver_lost', 'silver_abandoned', 'fenn_stakes', 'count_done', 'tapestry_sold', 'vets_pensions_paid', 'penny_sold_fenn'], 4],
  ];
  for (const [facts, want] of rows)
    it(`${facts.join(' + ') || 'nothing'} → ${want}`, () => {
      const s = fresh();
      for (const f of facts) s.flags[f] = true;
      expect(fennTrust(s)).toBe(want);
    });

  it('the count raises trust only when it is done', () => {
    const t = TEMPLATE_BY_ID.treasury_count;
    expect(t.successFlag).toBe('count_done');
    expect(t.failFlag).toBe('count_failed');
    expect(t.expireFlags).toEqual(['count_failed']);
    expect(t.story).toBe(true);
    expect(t.regions).toEqual(['varrow']);
    expect(t.threat).toEqual([4, 4]);
  });

  it('selling Mirela\'s proof to Fenn raises his trust by one', () => {
    const s = fresh('college');
    s.flags.college_tests = true;
    const before = fennTrust(s);
    choose('college_penny', s, 'Sell the proof to Fenn so it stays quiet');
    expect(fennTrust(s)).toBe(before + 1);
  });
});

describe('act2-2: scene 31, The Crown Can\'t Pay', () => {
  it("Fenn's stated lean is the lean the Council will read (weeks 30–36)", () => {
    const cases: [Partial<Record<FactId, boolean>>, number, string][] = [
      [{ silver_lost: true }, 60, 'sell'],
      [{}, 50, 'debase'],
      [{}, 40, 'tax'],
    ];
    const said: Record<string, RegExp> = { sell: /I would sell/, debase: /less silver in it/, tax: /tax every household/ };
    for (const [facts, trust, lean] of cases) {
      const s = fresh();
      Object.assign(s.flags, facts);
      s.clocks.cointrust = trust;
      expect(fennLean(s)).toBe(lean);
      expect(textOf('fenn_numbers', s, 'lean')).toMatch(said[lean]);
    }
  });

  it('asking the question is offered once and leads back to the other two choices', () => {
    const s = fresh();
    expect(choicesOf('fenn_numbers', s).map((c) => c.label)).toContain('Which answer do you lean toward?');
    choose('fenn_numbers', s, 'Which answer do you lean toward?');
    expect(s.flags.fenn_q_lean).toBe(true);
    expect(choicesOf('fenn_numbers', s, 'lean').map((c) => c.label)).toEqual(["We'll count the stores for you.", 'The guild will speak when the Council votes.']);
  });

  it('taking the count posts the story contract', () => {
    const s = fresh();
    choose('fenn_numbers', s, "We'll count the stores for you.");
    expect(s.board.some((c) => c.templateId === 'treasury_count')).toBe(true);
  });
});

describe("act2-2: scene 32, The Next Treaty, and the bank's first call", () => {
  it('fires for the slip, bank work or the paid loan, and for nobody else', () => {
    const s = fresh();
    expect(def('vorn_treaty').condition!(s)).toBe(false);
    for (const f of ['vorn_slip', 'ostranders_open', 'bank_paid_loan'] as FactId[]) {
      const t = fresh();
      t.flags[f] = true;
      expect(def('vorn_treaty').condition!(t), f).toBe(true);
    }
  });

  it('version A pays 200 for silence; after the paid loan it pays nothing and refusing costs Ostrander\'s 10 more', () => {
    const s = fresh();
    s.flags.vorn_slip = true;
    const silence = choicesOf('vorn_treaty', s)[0];
    expect(silence.effects.crowns).toBe(200);
    const expose = choicesOf('vorn_treaty', s).find((c) => c.effects.flag === 'treaty_exposed')!;
    expect(expose.effects.standing?.ostranders).toBe(-15);

    s.flags.bank_paid_loan = true;
    expect(textOf('vorn_treaty', s)).toMatch(/I'm calling it in/);
    const cs = choicesOf('vorn_treaty', s);
    expect(cs[0].effects.crowns ?? 0).toBe(0);
    const expose2 = cs.find((c) => c.effects.flag === 'treaty_exposed')!;
    expect(expose2.effects.standing?.ostranders).toBe(-25);
    expect(expose2.effects.flags).toContain('first_call_refused');
    const later = cs.find((c) => c.effects.flag === 'vorn_refused')!;
    expect(later.effects.standing?.ostranders).toBe(-10);
    expect(later.effects.flags).toContain('first_call_refused');
    expect(cs[0].effects.flags ?? []).not.toContain('first_call_refused');
  });

  it('version B pays 100 for the promise; after the paid loan it pays nothing and saying no refuses the call', () => {
    const s = fresh();
    s.flags.ostranders_open = true;
    let cs = choicesOf('vorn_treaty', s);
    expect(cs.map((c) => c.effects.flag)).toEqual(['vorn_carry', 'vorn_declined']);
    expect(cs[0].effects.crowns).toBe(100);
    expect(cs[0].detail).toMatch(/promise breaks: Ostrander's −25, Vorn −30/);
    s.flags.bank_paid_loan = true;
    cs = choicesOf('vorn_treaty', s);
    expect(cs[0].effects.crowns ?? 0).toBe(0);
    expect(cs[1].effects.flags).toContain('first_call_refused');
    expect(cs[1].effects.standing?.ostranders).toBe(-10);
  });
});

describe('act2-2: scene 33, Marta Asks a Question, and Wren Hobb', () => {
  it('Wren is a tracked character whose name recruits never draw', () => {
    const s = fresh();
    expect(s.npcs.wren).toEqual({ status: 'alive', attitude: 0 });
    for (const n of ['Wren', 'Hobb', 'Lotte', 'Joan', 'Pruitt']) expect(STORY_NAMES).toContain(n);
  });

  it('with Isbet alive, three answers; choosing Wren moves Wren, Marta and Isbet', () => {
    const s = fresh();
    expect(choicesOf('marta_succession', s).map((c) => c.effects.flag)).toEqual(['heir_isbet', 'heir_wren', 'heir_none']);
    choose('marta_succession', s, 'Wren.');
    expect(s.npcs.wren.attitude).toBe(15);
    expect(s.npcs.marta.attitude).toBe(10);
    expect(s.npcs.isbet.attitude).toBe(-20);
    expect(CODEX_BY_ID.wren.source(s)).toMatch(/Wren will run/);
  });

  it('with Isbet dead, Marta only tells the guild Wren will run the firm', () => {
    const s = fresh();
    s.npcs.isbet.status = 'dead';
    expect(textOf('marta_succession', s)).toMatch(/Your people killed Isbet/);
    const cs = choicesOf('marta_succession', s);
    expect(cs.map((c) => c.label)).toEqual(['Continue']);
    expect(cs[0].effects.flag).toBe('heir_wren');
  });

  it("doesn't fire while the Hobbs are closed or at open war with the guild", () => {
    const s = fresh();
    expect(def('marta_succession').condition!(s)).toBe(true);
    s.rivals.hobbs.stage = 2;
    expect(def('marta_succession').condition!(s)).toBe(false);
    s.rivals.hobbs.stage = 0;
    s.rivals.hobbs.active = false;
    expect(def('marta_succession').condition!(s)).toBe(false);
  });
});

describe("act2-2: the backers' second beats", () => {
  it('the old soldiers: Tobin speaks after vets_shut, and an unpaid debt doubles the kit', () => {
    const s = fresh('veterans');
    expect(textOf('vets_muster', s)).toMatch(/Gil Hendry comes/);
    expect(choicesOf('vets_muster', s)[0].effects.crowns).toBe(-30);
    s.flags.vets_shut = true;
    s.flags.vets_owed = true;
    expect(textOf('vets_muster', s)).toMatch(/Tobin Moss comes to the hall alone/);
    expect(choicesOf('vets_muster', s)[0].effects.crowns).toBe(-60);
    expect(choicesOf('vets_muster', s)[1].requires).toBeUndefined();
  });

  it('the half year records a refusal as vets_owed', () => {
    for (const branch of ['vets_share', 'vets_shut'] as FactId[]) {
      const s = fresh('veterans');
      s.flags[branch] = true;
      const refuse = choicesOf('vets_year', s).find((c) => c.effects.crowns === undefined)!;
      expect(refuse.effects.flag, branch).toBe('vets_owed');
    }
  });

  it("Orme's votes: a convoy for a friend, 150 silver after a refusal; the Council reads orme_votes_bought", () => {
    const s = fresh('merchant');
    expect(choicesOf('orme_votes', s)[0].requires).toBeUndefined();
    s.flags.orme_refused = true;
    expect(choicesOf('orme_votes', s)[0].effects.crowns).toBe(-150);
    expect(choicesOf('orme_votes', s)[0].requires?.crowns).toBe(150);
    expect(choicesOf('orme_votes', s)[1].requires).toBeUndefined();
  });

  it("the strike fund turns a tax lean into a debase lean, unless the strike is broken", () => {
    const s = fresh('coop');
    s.clocks.cointrust = 40;
    expect(fennLean(s)).toBe('tax');
    choose('coop_fund', s, 'Put in 60 silver');
    expect(fennLean(s)).toBe('debase');
    s.flags.strike_broken = true;
    expect(fennLean(s)).toBe('tax');
  });

  it("Mirela's proof costs 30 in reagents after she brewed, and nothing after her tests; one choice is always affordable", () => {
    const s = fresh('college');
    s.crowns = 0;
    s.flags.college_brew = true;
    const cs = choicesOf('college_penny', s);
    expect(cs[0].requires?.crowns).toBe(30);
    expect(cs[1].requires).toBeUndefined();
    expect(cs[1].effects.crowns).toBe(50);
    s.flags.college_brew = false;
    s.flags.college_tests = true;
    expect(choicesOf('college_penny', s)[0].requires).toBeUndefined();
  });
});

describe('act2-2: every Act II part A scene keeps to year one (systems review)', () => {
  it("an old save past Half a Year gets Fenn's scene only through week 48, and the backer beats only through week 60", () => {
    const s = fresh('veterans');
    s.week = 48;
    expect(def('fenn_numbers').condition!(s)).toBe(true);
    s.week = 49;
    expect(def('fenn_numbers').condition!(s)).toBe(false);
    for (const [id, b] of [['vets_muster', 'veterans'], ['orme_votes', 'merchant'], ['coop_fund', 'coop'], ['college_penny', 'college']]) {
      const t = fresh(b);
      t.week = 60;
      expect(def(id).condition!(t), id).toBe(true);
      t.week = 61;
      expect(def(id).condition!(t), id).toBe(false);
    }
  });

  it("the bank's offer comes only before Vorn's scene, so its first call is always called in and never paid twice", () => {
    const s = fresh();
    s.factions.ostranders.standing = 20;
    s.week = 20;
    expect(def('bank_offer').condition!(s)).toBe(true);
    expect(choicesOf('bank_offer', s)[0].detail).toMatch(/Vorn will call in the favor/);
    s.week = 42;
    expect(def('bank_offer').condition!(s)).toBe(false);
    s.week = 35;
    s.eventWeeks.vorn_treaty = 34;
    expect(def('bank_offer').condition!(s)).toBe(false);
  });
});

describe('act2-2: reached from the week-26 fixture', () => {
  it("playing on from fixture26, Fenn's scene and the backer's beat fire and every new fact read is registered", () => {
    const base = fixture26();
    const r = exploreStory(40, 31, { bases: [base] });
    expect(r.violations.slice(0, 5)).toEqual([]);
    // every game still running when the window closed (a few guilds fold first)
    expect(r.beats.fenn_numbers.fired).toBe(r.beats.fenn_numbers.eligible);
    expect(r.beats.fenn_numbers.fired).toBeGreaterThan(30);
    const own = { veterans: 'vets_muster', merchant: 'orme_votes', coop: 'coop_fund', college: 'college_penny' }[base.start!.backer as string]!;
    expect(r.beats[own].fired, own).toBeGreaterThan(25);
  });

  it('every reminder line and street-talk line for an act2-2 fact can show', () => {
    const lines = [...CRIER, ...JORY].filter((l) => /vorn|first_call|count_failed|vets_drill|vets_stay|coop_no_fund|orme_votes|coop_hall|penny_proof|first_look/.test(l.id));
    expect(lines.length).toBeGreaterThanOrEqual(11);
    for (const l of lines) {
      const s = fresh();
      s.week = 50;
      const src = l.when?.toString() ?? '';
      // a fact the line needs is read as `!!s.flags.x` or `s.flags.x`; one it excludes as `!s.flags.x` (act2-3's lines)
      for (const f of Object.keys(FACTS)) if (src.includes(`flags.${f}`) && !(src.includes(`!s.flags.${f}`) && !src.includes(`!!s.flags.${f}`))) s.flags[f as FactId] = true;
      s.flags.vorn_promise_broken = false;
      expect(l.when ? l.when(s) : true, l.id).toBe(true);
    }
  });
});
