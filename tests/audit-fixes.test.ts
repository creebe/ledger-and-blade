// Rules behind the fixes from the first story-path audit (docs/reports/path-audit-*.md).
import { describe, expect, it } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { advanceWeek, dispatchExpedition, living, newGame, resolveEvent, suggestPlan, type GameState } from '../src/engine';
import { EVENT_DEFS } from '../src/engine/data/registry';
import { applyEventEffect } from '../src/engine/story/scenes';
import { rosterCap } from '../src/engine/economy/buildings';

const cond = (id: string, s: GameState) => EVENT_DEFS[id].condition?.(s) ?? true;
const fakeEvent = (defId: string) => ({ uid: 'x', defId, title: '', text: '', choices: [] }) as unknown as GameState['pendingEvents'][number];

describe('story-path audit fixes', () => {
  it('Vorn asks about the silver only while the convoy is still on the board', () => {
    const s = newGame(7);
    s.flags.silver_accepted = true;
    expect(cond('vorn_board', s)).toBe(false);
    s.board.push({ ...s.board[0], id: 'c-silver', templateId: 'silver_convoy' });
    expect(cond('vorn_board', s)).toBe(true);
  });

  it('Half a Year waits for an open Aske or tapestry job', () => {
    const s = newGame(7);
    expect(cond('act1_slice_end', s)).toBe(true);
    s.board.push({ ...s.board[0], id: 'c-aske', templateId: 'aske_plate' });
    expect(cond('act1_slice_end', s)).toBe(false);
    s.board.pop();
    s.missions.push({ id: 'ms', contract: { ...s.board[0], templateId: 'last_tapestry' } } as unknown as GameState['missions'][number]);
    expect(cond('act1_slice_end', s)).toBe(false);
  });

  it('Coster does not take the bank personally after the guild has used his page against him', () => {
    const s = newGame(7);
    s.flags.bank_paid_loan = true;
    expect(cond('coster_bank', s)).toBe(true);
    s.flags.coster_squeezed = true;
    expect(cond('coster_bank', s)).toBe(false);
  });

  it('A Volunteer needs room in the hall, and the kid is never a veteran of the war', () => {
    const s = newGame(7);
    s.factions.lowertown.standing = 20;
    expect(cond('volunteer', s)).toBe(living(s).length < rosterCap(s));
    const take = (EVENT_DEFS.volunteer.choices as (s: GameState) => { effects: object }[])(s)[0].effects;
    for (let i = 0; i < 60; i++) {
      const before = s.members.length;
      applyEventEffect(s, take, fakeEvent('volunteer'), []);
      const m = s.members[before];
      for (const t of ['veteran', 'drunkard', 'greedy']) expect(m.traits).not.toContain(t);
      expect(m.traits).toContain('lower_born');
    }
    expect(cond('volunteer', s)).toBe(false);
  });

  it('Dagny comes to the hall after every riot outcome, with an opening for each', () => {
    const def = EVENT_DEFS.dagny_brother;
    const texts = new Set<string>();
    for (const riot of ['riot_fed', 'riot_held', 'riot_broken', 'riot_barred'] as const) {
      const s = newGame(7);
      s.flags[riot] = true;
      if (riot === 'riot_fed') s.flags.met_dagny = s.flags.dagny_friend = true;
      expect(def.condition?.(s) ?? true).toBe(true);
      texts.add((def.text as (s: GameState) => string)(s));
      const choices = (def.choices as (s: GameState) => { effects: { flags?: string[] } }[])(s);
      for (const c of choices) expect(riot === 'riot_fed' || c.effects.flags?.includes('met_dagny')).toBe(true);
    }
    expect(texts.size).toBe(4);
  });

  it('Hobb & Daughters take no quarter share from an operation against them', () => {
    const paidShare = (op: boolean) => {
      for (let seed = 1; seed < 40; seed++) {
        const s = newGame(seed);
        s.pendingEvents = [];
        s.flags.hobbs_share = true;
        const c = s.board.find((x) => !x.story && x.travelWeeks === 0) ?? s.board[0];
        dispatchExpedition(s, c.id, { ...suggestPlan(s, c), pack: { food: 2 } });
        const ms = s.missions[0];
        if (!ms) continue;
        if (op) ms.contract.op = { rival: 'hobbs', kind: 'raid' };
        for (let w = 0; w < 10 && !s.history.some((h) => h.id === ms.id); w++) {
          s.pendingEvents = [];
          advanceWeek(s);
        }
        const done = s.history.find((h) => h.id === ms.id);
        if (done?.report && done.report.reward > 0) return done.report.summary.some((l) => l.includes('quarter share'));
      }
      throw new Error('no paid trip found');
    };
    expect(paidShare(false)).toBe(true);
    expect(paidShare(true)).toBe(false);
  });

  it('A door check gives the order and the odds; the outcome and its effects go to the trip log', () => {
    for (let seed = 1; seed < 60; seed++) {
      const s = newGame(seed);
      s.pendingEvents = [];
      const c = s.board.find((x) => !x.story && x.travelWeeks > 0);
      if (!c) continue;
      dispatchExpedition(s, c.id, { ...suggestPlan(s, c), pack: { food: 2 } });
      const ms = s.missions[0];
      if (!ms || ms.sealed) continue;
      s.pendingEvents = [];
      const who = s.members.find((m) => m.id === ms.memberIds[0])!;
      const def = EVENT_DEFS.field_shadowed;
      const choices = (def.choices as (s: GameState, m: typeof who) => GameState['pendingEvents'][number]['choices'])(s, who);
      const ev = { uid: 'door1', defId: def.id, title: 'At the door', text: '', choices, week: s.week, transcript: [], memberId: who.id, missionId: ms.id } as unknown as GameState['pendingEvents'][number];
      s.pendingEvents.push(ev);
      const before = (ms.fieldLog ?? []).length;
      resolveEvent(s, 'door1', 0); // ambush the riders: a check that plays out on the road
      const reply = ev.transcript![0].reply;
      expect(reply).toContain('The trip log will say how it went');
      expect(reply).not.toMatch(/Success|Failure|was hurt/);
      expect((ms.fieldLog ?? []).length).toBeGreaterThan(before);
      return;
    }
    throw new Error('no overland job found');
  });

  it('no merge-conflict markers are left in the docs or the source', () => {
    const files = execSync('git ls-files docs src scripts tests CLAUDE.md', { encoding: 'utf8' }).split('\n').filter((f) => /\.(md|ts|tsx|css)$/.test(f));
    const hits = files.filter((f) => /^(<{7} |>{7} |={7}$)/m.test(readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
  });
});
