// Story explorer: plays many games making random story choices and checks that
// the narrative stays coherent. Used by tests/story.test.ts and by
// `npm run story` (which writes docs/reports/story-coverage.md).
import { EVENT_DEFS } from '../src/engine/data/registry';
import { EXCLUSIVE_FACTS, FACTS, PENDING_FACTS, type FactId } from '../src/engine/data/facts';
import { STORY_EVENTS } from '../src/engine/data/events';
import { CODEX, CODEX_BY_ID } from '../src/engine/data/codex';
import { advanceWeek, canChoose, canLobbyAnswer, declareAnswer, dispatchExpedition, lobby, lobbyAnswer, newGame, setPosition, planBlocked, seatedFactions, suggestPlan, type GameState } from '../src/engine';
import { botTurn, resolvePending } from './sim';
import { fixtureAfterAnswer } from './fixtures';
import { ANSWER_IDS } from '../src/engine/data/decrees';
import { breakVornPromise } from '../src/engine/politics/answer';

const BAD_TEXT = /undefined|NaN|\[object |\{\w+\}|\$\{|null\b/;

export interface Violation {
  seed: number;
  week: number;
  kind: string;
  detail: string;
}

export interface StoryReport {
  runs: number;
  weeks: number;
  violations: Violation[];
  beats: Record<string, { fired: number; weeks: number[]; late: number; eligible: number }>;
  randomFired: Record<string, number>;
  nodesVisited: Record<string, Set<string>>; // event id -> nodes seen ('root' included)
  choicesTaken: Record<string, Record<string, number>>; // event/node -> label -> count
  factsSet: Record<string, number>; // runs in which each fact was set
  factsRead: Set<string>;
  readNeverSet: string[];
  neverSet: string[];
  /** pending facts the run did set: they should leave PENDING_FACTS */
  pendingSet: string[];
  unreachedNodes: string[];
  endings: Record<string, number>; // summary of how the silver arc resolved
  codexUnlocked: Record<string, number>; // runs in which each entry was learned
  neverLearned: string[];
  reached: number[]; // reached[w]: games still running at the start of week w
  finals: { facts: string[]; backer?: string }[]; // per game: the facts true at the end, and who backed the guild (read by npm run paths)
  fired: Record<string, number>; // every scene (story, follow-up, road): times it fired
  /** scene id → "<story job template>:board|road" → firings that found that job open in that state (read by npm run paths) */
  jobsAtFiring: Record<string, Record<string, number>>;
}

/** Where each open story job is: still on the board, or out with a squad. */
export function storyJobs(s: GameState): string[] {
  return [
    ...s.board.filter((c) => c.story).map((c) => `${c.templateId}:board`),
    ...s.missions.filter((m) => m.contract.story && !m.report).map((m) => `${m.contract.templateId}:road`),
  ];
}

/** Games still running when a beat's window closed (or at the horizon): the fair denominator for how often it fires. */
export function beatRate(r: StoryReport, id: string): number {
  const b = r.beats[id];
  return b.eligible ? b.fired / b.eligible : 0;
}

function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Week-26 starting states for exploring Act II (docs/design/ARC.md §9): games played from week 1 with
 * random story choices, the same bot and the same story-job dispatching as the explorer, kept at the
 * start of week 26. `perBacker` games for each of the four backers, so every backer's Act II beat is
 * reachable. Deterministic and cached; callers get fresh copies.
 */
const baseCache = new Map<number, string>();
export function weekBases(perBacker = 3, week = 26): GameState[] {
  let json = baseCache.get(perBacker * 1000 + week);
  if (!json) {
    const got: Record<string, GameState[]> = {};
    for (let i = 0; Object.values(got).reduce((n, g) => n + g.length, 0) < perBacker * 4 && i < 400; i++) {
      const seed = 9000 + i * 7919;
      const s = newGame(seed);
      const backer = s.start?.backer ?? 'merchant';
      if ((got[backer]?.length ?? 0) >= perBacker) continue;
      const rand = rng(seed ^ 0x51ed27);
      const chooser = (st: GameState, ev: GameState['pendingEvents'][number]) => {
        const ok = ev.choices.map((c, i) => ({ c, i })).filter(({ c }) => !canChoose(st, c));
        return ok.length ? ok[Math.floor(rand() * ok.length)].i : 0;
      };
      while (s.week < week && !s.gameOver) {
        botTurn(s, { minChance: 0.45, chooser });
        for (const c of s.board.filter((x) => x.story)) {
          if (rand() > 0.75) continue;
          const plan = suggestPlan(s, c);
          if (s.supplies < 30) s.supplies += 20;
          if (planBlocked(s, c, plan)) continue;
          dispatchExpedition(s, c.id, plan);
          resolvePending(s, { minChance: 0.45, chooser });
        }
        advanceWeek(s);
      }
      if (s.gameOver || s.week !== week) continue;
      resolvePending(s, { minChance: 0.45, chooser });
      (got[backer] ??= []).push(s);
    }
    json = JSON.stringify(Object.values(got).flat());
    baseCache.set(perBacker * 1000 + week, json);
  }
  return JSON.parse(json) as GameState[];
}

export function exploreStory(runs: number, weeks: number, opts: { bases?: GameState[] } = {}): StoryReport {
  const report: StoryReport = {
    runs,
    weeks,
    violations: [],
    beats: Object.fromEntries(STORY_EVENTS.map((e) => [e.id, { fired: 0, weeks: [], late: 0, eligible: 0 }])),
    randomFired: {},
    nodesVisited: {},
    choicesTaken: {},
    factsSet: {},
    factsRead: new Set(),
    readNeverSet: [],
    neverSet: [],
    pendingSet: [],
    unreachedNodes: [],
    endings: {},
    codexUnlocked: {},
    neverLearned: [],
    reached: [],
    finals: [],
    fired: {},
    jobsAtFiring: {},
  };
  const setAnywhere = new Set<string>();

  for (let run = 0; run < runs; run++) {
    const seed = 5000 + run * 104729;
    // from a week-26 base, each run replays it with its own random stream
    const s: GameState = opts.bases?.length ? { ...structuredClone(opts.bases[run % opts.bases.length]), rng: seed } : newGame(seed);
    const firstWeek = s.week;
    const rand = rng(seed ^ 0x9e3779b9);
    const setThisRun = new Set<string>();
    const violate = (kind: string, detail: string) => report.violations.push({ seed, week: s.week, kind, detail });

    // watch every fact read and write
    const watch = (flags: GameState['flags']) =>
      new Proxy(flags, {
        get(t, k) {
          if (typeof k === 'string' && k in FACTS) report.factsRead.add(k);
          return Reflect.get(t, k);
        },
        set(t, k, v) {
          if (typeof k === 'string') {
            if (!(k in FACTS)) violate('unknown-fact', `Set unregistered fact "${k}"`);
            setThisRun.add(k);
            setAnywhere.add(k);
          }
          return Reflect.set(t, k, v);
        },
      });
    s.flags = watch(s.flags);
    let seenDispatches = 0;

    const checkText = (where: string, text: string | undefined) => {
      if (text && BAD_TEXT.test(text)) violate('broken-text', `${where}: "${text.slice(0, 120)}"`);
    };

    const chooser = (st: GameState, ev: GameState['pendingEvents'][number]) => {
      const def = EVENT_DEFS[ev.defId];
      const node = ev.node ?? 'root';
      (report.nodesVisited[ev.defId] ??= new Set()).add(node);
      checkText(`${ev.defId}/${node} text`, ev.text);
      for (const c of ev.choices) {
        checkText(`${ev.defId}/${node} choice`, `${c.label} ${c.detail ?? ''}`);
        for (const target of [c.next, c.failNext]) if (target && !def?.nodes?.[target]) violate('dead-branch', `${ev.defId}/${node} → "${target}" does not exist`);
      }
      if (!ev.choices.length) violate('no-choices', `${ev.defId}/${node} has no available choices`);
      // a choice that changes a story job must find it on the board: once a squad has left with it, the trip is sealed
      for (const c of ev.choices) {
        const e = c.effects ?? {};
        for (const t of [e.addTag?.template, e.revealContract].filter((x): x is string => !!x && x !== 'any')) {
          if (e.unlockContract === t || st.board.some((b) => b.templateId === t)) continue;
          const where = st.missions.some((m) => m.contract.templateId === t && !m.report) ? 'on the road' : 'not open';
          violate('job-gone', `${ev.defId}/${node} "${c.label}" acts on ${t}, which is ${where}`);
        }
      }
      const ok = ev.choices.map((c, i) => ({ c, i })).filter(({ c }) => !canChoose(st, c));
      if (!ok.length) {
        violate('stuck', `${ev.defId}/${node}: every choice is unaffordable`);
        return 0;
      }
      const pick = ok[Math.floor(rand() * ok.length)];
      const key = `${ev.defId}/${node}`;
      (report.choicesTaken[key] ??= {})[pick.c.label] = ((report.choicesTaken[key] ?? {})[pick.c.label] ?? 0) + 1;
      return pick.i;
    };

    const horizon = firstWeek - 1 + weeks;
    for (let w = 0; w < weeks && !s.gameOver; w++) {
      const before = new Set(s.pendingEvents.map((e) => e.uid));
      botTurn(s, { minChance: 0.45, chooser });
      // explore story contracts too: usually attempt them with the best squad available
      for (const c of s.board.filter((x) => x.story)) {
        if (rand() > 0.75) continue;
        const plan = suggestPlan(s, c);
        if (s.supplies < 30) s.supplies += 20; // explorer only: never blocked on supplies
        if (planBlocked(s, c, plan)) continue;
        dispatchExpedition(s, c.id, plan);
        resolvePending(s, { minChance: 0.45, chooser });
      }
      // the Crown's Answer: random bots never take a side, so the explorer backs a random answer once it is
      // posted (most games) and lobbies a random seat-holder now and then, so every move of the vote is reached
      // the spring vote of year two: the explorer sometimes backs the audit and lobbies for it, so the audit can pass
      const audit = s.council.agenda.find((x) => x.id === 'seat_audit');
      if (audit && rand() < 0.3) {
        setPosition(s, 'seat_audit', 1);
        for (const h of ['exchequer', 'weighhouse'] as const) lobby(s, 'seat_audit', h, 'influence');
      }
      const q = s.council.question;
      // weighted toward the tax and thinner pennies: most of the braid's moves need an answer the Lower Town and the Fourteen don't start on
      if (q && !q.player && s.week < q.voteWeek && rand() < 0.6) {
        const r = rand();
        declareAnswer(s, r < 0.4 ? 'debase' : r < 0.7 ? 'tax' : r < 0.85 ? 'default' : 'sell');
      }
      if (q?.player && rand() < 0.5) {
        const open = seatedFactions(s).filter((h) => !canLobbyAnswer(s, h));
        if (open.length) lobbyAnswer(s, open[Math.floor(rand() * open.length)]);
      }
      void before;
      if (s.pendingEvents.length) violate('stuck', `Events left unresolved: ${s.pendingEvents.map((e) => e.defId).join(', ')}`);
      advanceWeek(s);

      // newly fired events
      for (const ev of s.pendingEvents.filter((e) => !before.has(e.uid))) {
        const def = EVENT_DEFS[ev.defId];
        report.fired[ev.defId] = (report.fired[ev.defId] ?? 0) + 1;
        const jobs = (report.jobsAtFiring[ev.defId] ??= {});
        for (const j of storyJobs(s)) jobs[j] = (jobs[j] ?? 0) + 1;
        if (!def) {
          violate('unknown-event', ev.defId);
          continue;
        }
        for (const n of def.npcs ?? []) if (s.npcs[n].status !== 'alive') violate('dead-npc', `${ev.defId} features ${n}, who is ${s.npcs[n].status}`);
        if (def.story) {
          const b = report.beats[def.id];
          b.fired++;
          b.weeks.push(s.week);
          const [from, to] = def.window ?? [1, 1];
          for (const pre of def.after ?? []) if (s.eventWeeks[pre] === undefined || s.eventWeeks[pre] >= s.week) violate('out-of-order', `${def.id} fired before ${pre}`);
          if (s.week < from) violate('early-beat', `${def.id} fired in week ${s.week}, before its window ${from}–${to}`);
          if (s.week > to) b.late++;
        } else report.randomFired[def.id] = (report.randomFired[def.id] ?? 0) + 1;
      }
      // dispatch text
      for (const d of s.dispatches.slice(seenDispatches)) {
        checkText(`dispatch "${d.title}"`, d.title);
        for (const line of d.body) checkText(`dispatch "${d.title}"`, line);
      }
      seenDispatches = s.dispatches.length;
      // contradictions
      for (const group of EXCLUSIVE_FACTS) {
        const on = group.filter((f) => s.flags[f]);
        if (on.length > 1) violate('contradiction', `Both ${on.join(' and ')} are true`);
      }
      // mission journals
      for (const m of s.history.slice(-3)) for (const p of m.report?.phases ?? []) for (const l of p.story ?? []) checkText(`journal ${m.contract.title}`, l);
    }
    for (const f of setThisRun) report.factsSet[f] = (report.factsSet[f] ?? 0) + 1;
    report.finals.push({ facts: Object.keys(FACTS).filter((f) => s.flags[f as FactId]), backer: s.start?.backer });
    for (const id of s.codex.unlocked) {
      report.codexUnlocked[id] = (report.codexUnlocked[id] ?? 0) + 1;
      const e = CODEX_BY_ID[id];
      if (e) checkText(`codex ${id}`, `${e.text} ${e.source(s)}`);
    }
    // story beats charter (week 1) fires inside newGame, count it
    if (!opts.bases && s.eventWeeks.charter === 1 && !report.beats.charter.weeks.includes(-run - 1)) {
      report.beats.charter.fired++;
      report.beats.charter.weeks.push(1);
    }
    const lastWeek = s.gameOver ? s.gameOver.week : s.week;
    for (let w = firstWeek; w <= lastWeek; w++) report.reached[w] = (report.reached[w] ?? 0) + 1;
    for (const def of STORY_EVENTS) {
      const end = Math.min(def.window?.[1] ?? 1, horizon);
      if (s.eventWeeks[def.id] !== undefined || lastWeek > end) report.beats[def.id].eligible++;
    }
    const end = s.gameOver ? `guild fell first (${s.gameOver.reason})` : s.flags.silver_delivered ? 'delivered' : s.flags.silver_abandoned ? 'abandoned' : s.flags.silver_lost ? 'lost' : s.flags.silver_declined ? 'declined (Hobbs carried it)' : 'unresolved';
    report.endings[end] = (report.endings[end] ?? 0) + 1;
  }

  report.neverLearned = CODEX.map((e) => e.id).filter((id) => !report.codexUnlocked[id]);
  report.readNeverSet = [...report.factsRead].filter((f) => !setAnywhere.has(f) && !(PENDING_FACTS as readonly string[]).includes(f));
  report.neverSet = Object.keys(FACTS).filter((f) => !setAnywhere.has(f as FactId) && !(PENDING_FACTS as readonly string[]).includes(f));
  report.pendingSet = PENDING_FACTS.filter((f) => setAnywhere.has(f));
  for (const def of STORY_EVENTS) {
    for (const n of ['root', ...Object.keys(def.nodes ?? {})]) if (!report.nodesVisited[def.id]?.has(n)) report.unreachedNodes.push(`${def.id}/${n}`);
  }
  return report;
}

/**
 * Rare Act I states random play seldom reaches by week 26, added to the bases so the explorer reads
 * every version of the Act II text: Vorn's slip with the bank's paid loan (and Fenn told), Vorn's
 * version B after the paid loan, Isbet killed with the feud cooled below open war (Marta's letter),
 * two guilds Fenn trusts (the silver delivered and a seat at his table), one of them with the
 * promise to Vorn already made, so his advice can break it, and a guild with Dagny and Sister Brune as
 * friends, so the vote on the Crown's Answer offers their moves.
 */
export function seededBases(): GameState[] {
  const all = weekBases(5);
  const [a, b, c] = all;
  // the act2-3 seeds need a guild that lives to the vote in week 72: the three with the most silver
  const [d, e, f, g, h] = all.slice(3).sort((x, y) => y.crowns - x.crowns);
  Object.assign(a.flags, { vorn_slip: true, bank_paid_loan: true, fenn_stakes: true });
  Object.assign(b.flags, { ostranders_open: true, bank_paid_loan: true });
  delete b.flags.vorn_slip;
  c.npcs.isbet.status = 'dead';
  c.rivals.hobbs.stage = 0;
  // act2-3: Fenn trusts the guild (he takes its advice in Fenn Asks What You Would Do), once with the promise to Vorn already made
  for (const x of [d, e]) {
    for (const f of ['silver_lost', 'silver_abandoned', 'silver_declined', 'tapestry_lost'] as const) delete x.flags[f];
    Object.assign(x.flags, { silver_accepted: true, silver_delivered: true, fenn_ally: true });
  }
  for (const f of ['vorn_silence', 'treaty_exposed', 'vorn_refused', 'vorn_declined', 'first_call_refused'] as const) delete e.flags[f];
  Object.assign(e.flags, { vorn_carry: true, vorn_first_look: true });
  e.eventWeeks.vorn_treaty = 25;
  // act2-3: the friends the braid can call on, Dagny (fed the bread riot) and Sister Brune (the salts came home)
  // the strike is marked as already over, so the Lower Town is still the guild's to win at the vote
  for (const x of [f, g]) {
    for (const k of ['dagny_contact', 'salts_failed', 'dagny_refused', 'ansel_lost'] as const) delete x.flags[k];
    Object.assign(x.flags, { dagny_friend: true, met_dagny: true, salts_delivered: true, met_oda: true });
    x.eventWeeks.dagny_strike = 25;
  }
  // f also kept Vorn's words for later (decide later), so reading them into the record is on offer at the vote
  for (const k of ['vorn_silence', 'treaty_exposed', 'vorn_carry', 'vorn_declined', 'vorn_q_want'] as const) delete f.flags[k];
  Object.assign(f.flags, { vorn_slip: true, vorn_refused: true });
  f.eventWeeks.vorn_treaty = 25;
  // and one where the Fourteen already hold the bank's seats, bought with the seat money, so Lady Aske can speak at the vote
  for (const k of ['fourteen_out', 'fourteen_ferrers', 'seat_silver_lost', 'aske_betrayed'] as const) delete h.flags[k];
  Object.assign(h.flags, { met_fourteen: true, seats_bought: true });
  h.council.seats = { exchequer: 3, weighhouse: 2, fourteen: 2, lowertown: 2 };
  h.eventWeeks.fourteen_split = 25;
  return [a, b, c, d, e, f, g, h];
}

/**
 * Week-73 starting states for exploring Act II part C (act2-4; docs/design/ARC.md §9): the fixture for
 * each answer, the Council having just voted, with the Act I and Act II facts that part C's scenes read
 * drawn at random per copy (each group's facts kept consistent with one another), so every version of
 * every scene is read. `per` copies for each answer. Deterministic.
 */
export function answerBases(per = 10): GameState[] {
  const out: GameState[] = [];
  for (const a of ANSWER_IDS) {
    for (let i = 0; i < per; i++) {
      const s = fixtureAfterAnswer(a);
      const r = rng(0xa2c4 + i * 7919 + a.charCodeAt(0) * 131);
      const one = <T,>(xs: T[]): T => xs[Math.floor(r() * xs.length)];
      const clear = (...fs: FactId[]) => fs.forEach((f) => delete s.flags[f]);
      const mine = new Set<FactId>();
      const set = (...fs: FactId[]) => fs.forEach((f) => ((s.flags[f] = true), mine.add(f)));
      s.start.backer = one(['veterans', 'merchant', 'coop', 'college']);
      // Vorn: the promise kept or broken, her words read at the vote, the first call refused
      clear('vorn_silence', 'treaty_exposed', 'vorn_refused', 'vorn_carry', 'vorn_declined', 'vorn_promise_broken', 'first_call_refused', 'vorn_words_read', 'gallery_porters', 'brune_spoke', 'aske_spoke', 'aldermen_paid');
      const v = one(['kept', 'broken', 'words', 'first_call', 'declined', 'silence']);
      if (v === 'kept') set('vorn_carry');
      if (v === 'broken') {
        set('vorn_carry');
        breakVornPromise(s);
        mine.add('vorn_promise_broken');
      }
      if (v === 'words') set('vorn_slip', 'vorn_refused', 'vorn_words_read');
      if (v === 'first_call') set('bank_paid_loan', 'vorn_declined', 'first_call_refused');
      if (v === 'declined') set('vorn_declined');
      if (v === 'silence') set('vorn_slip', 'vorn_silence');
      // the Fourteen: Aske's plate in Act I and the seat money in scene 38
      clear('met_fourteen', 'aske_plate_saved', 'aske_plate_lost', 'aske_plate_lapsed', 'aske_betrayed', 'seats_bought', 'seat_silver_lost', 'fourteen_ferrers', 'fourteen_out');
      delete s.eventWeeks.fourteen_split;
      const f = one(['none', 'saved_bought', 'saved_ferrers', 'lost_out', 'lapsed_lost', 'betrayed_ferrers', 'betrayed_out', 'lost_ferrers', 'saved_out']);
      if (f !== 'none') {
        set('met_fourteen');
        s.eventWeeks.fourteen_split = 55;
        if (f.startsWith('saved')) set('aske_plate_saved');
        if (f.startsWith('lost')) set('aske_plate_lost');
        if (f.startsWith('lapsed')) set('aske_plate_lost', 'aske_plate_lapsed');
        if (f.startsWith('betrayed')) set('aske_betrayed');
        if (f.endsWith('ferrers')) set('fourteen_ferrers');
        if (f.endsWith('_out')) set('fourteen_out');
        if (f === 'lapsed_lost') set('seat_silver_lost');
        if (f === 'saved_bought' || f === 'saved_out') {
          set('seats_bought');
          const n = Math.min(2, s.council.seats.ostranders ?? 0);
          if (n) {
            s.council.seats.ostranders = (s.council.seats.ostranders ?? 0) - n;
            if (!s.council.seats.ostranders) delete s.council.seats.ostranders;
            s.council.seats.fourteen = n;
          }
        }
      }
      // Saint Oda's and the salts
      clear('met_oda', 'salts_delivered', 'salts_failed');
      if (r() < 0.75) set('met_oda', r() < 0.5 ? 'salts_delivered' : 'salts_failed');
      // Dagny and the strike
      clear('met_dagny', 'dagny_friend', 'dagny_contact', 'dagny_refused', 'strike_joined', 'strike_broken', 'strike_out');
      if (r() < 0.85) {
        set('met_dagny');
        set(r() < 0.3 ? 'dagny_friend' : 'dagny_contact');
        set(one(['strike_joined', 'strike_broken', 'strike_out', 'strike_out']));
      }
      // the Assay Office, Plaice and Mirela's figures
      clear('assay_active', 'penny_proof', 'penny_sold_fenn');
      s.rivals.assay.active = r() < 0.75;
      if (s.rivals.assay.active) set('assay_active');
      s.npcs.plaice.status = r() < 0.2 ? 'dead' : 'alive';
      if (r() < 0.3) set('penny_proof');
      // Coster and the lender's votes
      clear('coster_ruined', 'coster_owned', 'coster_left', 'coster_exposed', 'orme_votes_bought');
      const c = one(['alive', 'ruined', 'owned', 'left', 'exposed']);
      s.npcs.coster.status = c === 'ruined' || c === 'exposed' ? 'gone' : 'alive';
      if (c !== 'alive') set(`coster_${c}` as FactId);
      // the Hobbs, and for Marta Steps Down (act2-5): Marta's question answered or not, open war, Marta or Isbet dead
      s.rivals.hobbs.active = r() < 0.8;
      s.npcs.isbet.status = r() < 0.15 ? 'dead' : 'alive';
      clear('heir_isbet', 'heir_wren', 'heir_none', 'hobbs_isbet', 'hobbs_wren', 'isbet_pact', 'isbet_betrayed', 'hobbs_share');
      delete s.eventWeeks.marta_succession;
      const h = one(['isbet', 'wren', 'none', 'unasked', 'unasked']);
      if (h !== 'unasked') {
        s.eventWeeks.marta_succession = 40;
        set(s.npcs.isbet.status === 'dead' ? 'heir_wren' : (`heir_${h}` as FactId));
      }
      if (r() < 0.3) set(r() < 0.5 ? 'isbet_pact' : 'isbet_betrayed');
      if (r() < 0.2) set('hobbs_share');
      s.rivals.hobbs.stage = r() < 0.15 ? 2 : 0;
      s.rivals.hobbs.feud = s.rivals.hobbs.stage === 2 ? 70 : Math.floor(r() * 20);
      s.npcs.marta.status = r() < 0.1 ? 'dead' : 'alive';
      if (s.npcs.marta.status === 'dead' && s.npcs.isbet.status === 'alive') set('hobbs_isbet');
      // the Ninth and Captain Mayne (Mayne Is Offered the Bank's Money)
      clear('ninth_active', 'mayne_q_ford', 'vets_ready', 'vets_home', 'vets_shut');
      s.rivals.ninth.active = r() < 0.8;
      if (s.rivals.ninth.active) set('ninth_active');
      s.npcs.mayne.attitude = r() < 0.3 ? 25 : Math.floor(r() * 15);
      s.rivals.ninth.stage = r() < 0.15 ? 2 : 0;
      s.rivals.ninth.feud = s.rivals.ninth.stage === 2 ? 70 : Math.floor(r() * 20);
      if (r() < 0.4) set('mayne_q_ford');
      if (s.start.backer === 'veterans' && r() < 0.6) set('vets_ready', ...(r() < 0.4 ? (['vets_shut'] as FactId[]) : []));
      // the Mudlarks (Pask Counts the Bank's Ships)
      clear('met_mudlarks', 'pask_deal', 'pask_reported');
      if (r() < 0.8) {
        set('met_mudlarks');
        const p = r();
        if (p < 0.4) set('pask_deal');
        else if (p < 0.55) set('pask_reported');
      }
      s.crowns = Math.max(s.crowns, Math.floor(r() * 600));
      // the clocks and the guild's purse, so the riot and the costs come out both ways
      s.clocks.unrest = Math.round(45 + r() * 35);
      s.influence = Math.floor(r() * 9);
      s.supplies = Math.max(s.supplies, Math.floor(30 + r() * 90));
      // a fact the fixture's own game set that contradicts one drawn here gives way to it
      for (const group of EXCLUSIVE_FACTS) if (group.filter((x) => s.flags[x]).length > 1) for (const x of group) if (!mine.has(x)) delete s.flags[x];
      out.push(s);
    }
  }
  return out;
}

/** The first week of Act II's beats: they are judged by the games that start from week-26 bases. */
export const ACT2_FROM = 27;

/**
 * One report from two explorations: `early` from week 1 (Act I and the backers) and `late` from
 * the week-26 bases (Act II). Beats that open in week 27 or later take the late run's numbers;
 * facts, nodes and choices are the union of both.
 */
export function mergeReports(early: StoryReport, late: StoryReport, from = ACT2_FROM): StoryReport {
  const lateBeat = (id: string) => (STORY_EVENTS.find((e) => e.id === id)?.window?.[0] ?? 1) >= from;
  const r: StoryReport = {
    ...early,
    runs: early.runs,
    violations: [...early.violations, ...late.violations],
    beats: Object.fromEntries(Object.keys(early.beats).map((id) => [id, lateBeat(id) ? late.beats[id] : early.beats[id]])),
    nodesVisited: { ...early.nodesVisited },
    choicesTaken: { ...early.choicesTaken },
    factsSet: { ...early.factsSet },
    factsRead: new Set([...early.factsRead, ...late.factsRead]),
    finals: [...early.finals, ...late.finals],
    fired: { ...early.fired },
    jobsAtFiring: { ...early.jobsAtFiring },
    codexUnlocked: { ...early.codexUnlocked },
  };
  for (const [id, ns] of Object.entries(late.nodesVisited)) r.nodesVisited[id] = new Set([...(r.nodesVisited[id] ?? []), ...ns]);
  for (const [k, cs] of Object.entries(late.choicesTaken)) for (const [l, n] of Object.entries(cs)) (r.choicesTaken[k] ??= {})[l] = (r.choicesTaken[k][l] ?? 0) + n;
  // a fact first set in Act II is counted as a share of the Act II games, scaled to the week-1 run count
  for (const [f, n] of Object.entries(late.factsSet)) if (!(f in early.factsSet)) r.factsSet[f] = Math.round((n * early.runs) / late.runs);
  for (const [f, n] of Object.entries(late.fired)) r.fired[f] = (r.fired[f] ?? 0) + n;
  for (const [f, n] of Object.entries(late.codexUnlocked)) r.codexUnlocked[f] = Math.max(r.codexUnlocked[f] ?? 0, n);
  for (const [id, js] of Object.entries(late.jobsAtFiring)) for (const [j, n] of Object.entries(js)) (r.jobsAtFiring[id] ??= {})[j] = (r.jobsAtFiring[id][j] ?? 0) + n;
  const setAnywhere = new Set(Object.keys(r.factsSet));
  const pending = PENDING_FACTS as readonly string[];
  r.readNeverSet = [...r.factsRead].filter((f) => !setAnywhere.has(f) && !pending.includes(f));
  r.neverSet = Object.keys(FACTS).filter((f) => !setAnywhere.has(f) && !pending.includes(f));
  r.pendingSet = PENDING_FACTS.filter((f) => setAnywhere.has(f));
  r.neverLearned = early.neverLearned.filter((id) => !late.codexUnlocked[id]);
  r.unreachedNodes = [];
  for (const def of STORY_EVENTS) for (const n of ['root', ...Object.keys(def.nodes ?? {})]) if (!r.nodesVisited[def.id]?.has(n)) r.unreachedNodes.push(`${def.id}/${n}`);
  return r;
}

/** The whole story checker: Act I from week 1, Act II from the week-26 bases (through the vote in week 72 by default). */
/** Act II games run from the week-26 bases through the vote on the Crown's Answer at the end of week 72. */
export const ACT2_WEEKS = 47;

/** Act II part C's beats (from week 73) are judged by the games that start from the week-73 answer bases. */
export const PART_C_FROM = 73;
/** Part C games run from the week-73 bases to the end of year two. */
export const PART_C_WEEKS = 24;

export function exploreAll(runs = 400, weeks = 30, lateRuns = 300, lateWeeks = ACT2_WEEKS, partCRuns = 240): { early: StoryReport; late: StoryReport; partC: StoryReport; all: StoryReport } {
  const early = exploreStory(runs, weeks);
  const late = exploreStory(lateRuns, lateWeeks, { bases: [...weekBases(5), ...seededBases()] });
  const partC = exploreStory(partCRuns, PART_C_WEEKS, { bases: answerBases() });
  return { early, late, partC, all: mergeReports(mergeReports(early, late), partC, PART_C_FROM) };
}

const median = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : NaN);

export function reportMarkdown(r: StoryReport): string {
  const L: string[] = [];
  L.push('# Story coverage report', '');
  L.push(`Generated by \`npm run story\`: ${r.runs} games × ${r.weeks} weeks from week 1, plus Act II games from twenty week-26 starts (five per backer) to week ${26 + ACT2_WEEKS}; random story choices, careful management bot. Beats that open in week ${ACT2_FROM} or later are counted in the Act II games.`, '');
  L.push(`## Problems: ${r.violations.length}`, '');
  if (!r.violations.length) L.push('None found.', '');
  const byKind: Record<string, Violation[]> = {};
  for (const v of r.violations) (byKind[v.kind] ??= []).push(v);
  for (const [k, vs] of Object.entries(byKind)) {
    L.push(`- **${k}** ×${vs.length}: ${[...new Set(vs.map((v) => v.detail))].slice(0, 5).join('; ')} (e.g. seed ${vs[0].seed}, week ${vs[0].week})`);
  }
  L.push('', '## Story beats', '', '| Beat | Window | Fired in (of games still running) | Week (min / median / max) | After window |', '|---|---|---|---|---|');
  for (const def of STORY_EVENTS) {
    const b = r.beats[def.id];
    const w = def.window ?? [1, 1];
    L.push(`| ${def.id} | ${w[0]}–${w[1]} | ${Math.round(beatRate(r, def.id) * 100)}% | ${b.weeks.length ? `${Math.min(...b.weeks)} / ${median(b.weeks)} / ${Math.max(...b.weeks)}` : '—'} | ${b.late} |`);
  }
  L.push('', "## The Crown's silver: how it resolved", '');
  for (const [k, v] of Object.entries(r.endings)) L.push(`- ${k}: ${Math.round((v / r.runs) * 100)}%`);
  L.push('', '## Branch coverage', '');
  L.push(r.unreachedNodes.length ? `Never reached: ${r.unreachedNodes.join(', ')}` : 'Every conversation node in every story beat was reached.', '');
  for (const [key, choices] of Object.entries(r.choicesTaken).filter(([k]) => STORY_EVENTS.some((e) => k.startsWith(e.id + '/')))) {
    L.push(`- **${key}**: ${Object.entries(choices).map(([l, n]) => `${l} (${n})`).join(' · ')}`);
  }
  L.push('', '## Facts', '', '| Fact | Set in % of games | Meaning |', '|---|---|---|');
  for (const [f, desc] of Object.entries(FACTS)) L.push(`| ${f} | ${Math.round(((r.factsSet[f] ?? 0) / r.runs) * 100)}% | ${desc} |`);
  if (r.readNeverSet.length) L.push('', `**Read but never set:** ${r.readNeverSet.join(', ')}`);
  if (r.neverSet.length) L.push('', `**Registered but never set:** ${r.neverSet.join(', ')}`);
  L.push('', `**Pending** (read by the Council engine; set by later act PRs or after week ${r.weeks}): ${PENDING_FACTS.join(', ')}`);
  L.push('', '## Codex', '', '| Entry | Learned in % of games |', '|---|---|');
  for (const e of CODEX) L.push(`| ${e.title} (${e.category}) | ${Math.round(((r.codexUnlocked[e.id] ?? 0) / r.runs) * 100)}% |`);
  L.push('', '## Random events fired', '');
  for (const [k, v] of Object.entries(r.randomFired).sort((a, b) => b[1] - a[1])) L.push(`- ${k}: ${v}`);
  return L.join('\n') + '\n';
}
