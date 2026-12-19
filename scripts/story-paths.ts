// Story paths: every route a player can take through every scene, followed
// across scenes by the facts it sets. Used by the story-path-auditor agent.
//
//   npm run paths → docs/reports/story-paths.md and docs/reports/story-paths.json
//
// It reuses the scene model of scripts/story-export.ts (scene text, choices,
// conditions and fact use, read from the source) and the random-play explorer
// of scripts/story-check.ts (which fact combinations real games reach). It
// never changes game data.
//
// How it works, per thread (docs/STORY.md's story threads):
// 1. The thread's scenes are taken in beat order, then its follow-ups.
// 2. A "combination" is what is known so far: the facts earlier scenes set
//    or left unset, and who backed the guild. It starts empty.
// 3. Before a scene, a fact it reads that is still unknown (set in another
//    thread, or by the rules) is split into true and false: an input.
// 4. The scene is walked under each combination: every choice the player can
//    see at every node, both results of a check, and each story contract's
//    three endings (done, failed, never sent). Text that depends on a known
//    fact is shown as the player would read it.
// 5. Routes that set the same facts are one outcome. Combinations are then
//    trimmed to the facts something later reads, so routes that differ only
//    in the order questions were asked merge, and the counts say how many
//    raw routes each outcome and each combination stands for.
import './as-library';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { STORY_LINE_BY_ID } from '../src/engine/expeditions/data/lines-story';
import { SCENES, THREADS, SETTERS, READERS, CONTRACT_BY_ID, ALL_ITEMS, threadScenes, contractTitle, type Scene, type Ref } from './story-export';
import { CONTRACT_TEMPLATES } from '../src/engine/data/contracts';
import { EXCLUSIVE_FACTS, FACTS, NPCS } from '../src/engine/data/facts';
import { BACKERS } from '../src/engine/data/starts';
import { exploreAll } from './story-check';

const MAX_PATHS_PER_SCENE = 4000;
const MAX_SPLITS = 4; // unknown facts split per scene; more are left as conditions
const MAX_COMBOS = 40000;
const EXPLORER_RUNS = Number(process.env.RUNS ?? 400);
const EXPLORER_WEEKS = 30;

type State = Record<string, boolean | string>; // fact → known value; '@backer' → backer id; '@fired:<scene>' → it happened
const BACKER_IDS = Object.keys(BACKERS);
const FACT_IDS = new Set(Object.keys(FACTS));
const TEMPLATE = Object.fromEntries(CONTRACT_TEMPLATES.map((t) => [t.id, t]));

// ---------------------------------------------------------------------------
// Conditions, as story-export writes them ("not vorn_q_want and (a or b)"),
// evaluated three ways: true, false, or unknown (undefined).
// ---------------------------------------------------------------------------

type Val = boolean | undefined;
const TOKEN = /\w+\((?:[^()]|\([^()]*\))*\)|\(|\)|[^\s()]+/g;

interface CondCtx {
  st: State;
  local?: (f: string) => Val; // defaults for facts only this scene sets
  needs?: Set<string>; // unknown facts and '@backer' met while evaluating
}

function atom(text: string, c: CondCtx): Val {
  const t = text.trim();
  if (FACT_IDS.has(t)) {
    if (t in c.st) return c.st[t] === true;
    const l = c.local?.(t);
    if (l !== undefined) return l;
    c.needs?.add(t);
    return undefined;
  }
  const backer = /^(?:backer is (\w+)|opensFor\('(\w+)'\)|backedBy\('(\w+)'\)|start includes (\w+))$/.exec(t);
  if (backer) {
    const id = backer[1] ?? backer[2] ?? backer[3] ?? backer[4];
    if (!BACKER_IDS.includes(id)) return undefined;
    if (typeof c.st['@backer'] === 'string') return c.st['@backer'] === id;
    c.needs?.add('@backer');
    return undefined;
  }
  const fired = /^scene (\w+) has (not )?happened$/.exec(t);
  if (fired) {
    const v = c.st[`@fired:${fired[1]}`];
    if (typeof v !== 'boolean') return undefined;
    return fired[2] ? !v : v;
  }
  return undefined;
}

export function evalCond(text: string | undefined, c: CondCtx): Val {
  if (!text || !text.trim()) return true;
  const toks = text.match(TOKEN) ?? [];
  let i = 0;
  const and3 = (a: Val, b: Val): Val => (a === false || b === false ? false : a === true && b === true ? true : undefined);
  const or3 = (a: Val, b: Val): Val => (a === true || b === true ? true : a === false && b === false ? false : undefined);
  function parseOr(): Val {
    let v = parseAnd();
    while (toks[i] === 'or') {
      i++;
      v = or3(v, parseAnd());
    }
    return v;
  }
  function parseAnd(): Val {
    let v = parseUnary();
    while (toks[i] === 'and') {
      i++;
      v = and3(v, parseUnary());
    }
    return v;
  }
  function parseUnary(): Val {
    if (toks[i] === 'not') {
      i++;
      const v = parseUnary();
      return v === undefined ? undefined : !v;
    }
    if (toks[i] === '(') {
      i++;
      const v = parseOr();
      if (toks[i] === ')') i++;
      return v;
    }
    const words: string[] = [];
    while (i < toks.length && !['and', 'or', ')'].includes(toks[i])) words.push(toks[i++]);
    return atom(words.join(' '), c);
  }
  try {
    const v = parseOr();
    return i < toks.length ? undefined : v;
  } catch {
    return undefined;
  }
}

/** Facts (and '@backer') a condition mentions. */
function condFacts(text: string | undefined): Set<string> {
  const out = new Set<string>();
  if (!text) return out;
  for (const w of text.match(/\b\w+\b/g) ?? []) if (FACT_IDS.has(w)) out.add(w);
  if (/backer is |opensFor\(|backedBy\(/.test(text)) out.add('@backer');
  return out;
}

// ---------------------------------------------------------------------------
// Text with [IF …] [ELSE] [END] markers, resolved where the facts are known
// ---------------------------------------------------------------------------

type Seg = string | { kind: 'if'; branches: { cond?: string; body: Seg[] }[] } | { kind: 'depends'; on: string; parts: Seg[][] } | { kind: 'oneof'; parts: Seg[][] };
const MARK = /\[(IF [^\]]*|ELSE IF [^\]]*|ELSE|END|DEPENDS ON [^\]]*|OR|ONE OF)\]/g;

function parseMarked(text: string): Seg[] {
  const toks: string[] = [];
  let last = 0;
  for (const m of text.matchAll(MARK)) {
    toks.push(text.slice(last, m.index));
    toks.push(m[0]);
    last = m.index! + m[0].length;
  }
  toks.push(text.slice(last));
  let i = 0;
  const isMark = (t: string) => /^\[(IF |ELSE|END|DEPENDS ON |OR\]|ONE OF\])/.test(t);
  function seq(stop: (t: string) => boolean): Seg[] {
    const out: Seg[] = [];
    while (i < toks.length && !stop(toks[i])) {
      const t = toks[i];
      if (!isMark(t)) {
        if (t) out.push(t);
        i++;
        continue;
      }
      if (t.startsWith('[IF ')) {
        i++;
        const branches: { cond?: string; body: Seg[] }[] = [{ cond: t.slice(4, -1), body: [] }];
        branches[0].body = seq((x) => x.startsWith('[ELSE') || x === '[END]');
        while (toks[i]?.startsWith('[ELSE')) {
          const h = toks[i++];
          const b: { cond?: string; body: Seg[] } = { cond: h.startsWith('[ELSE IF ') ? h.slice(9, -1) : undefined, body: [] };
          b.body = seq((x) => x.startsWith('[ELSE') || x === '[END]');
          branches.push(b);
        }
        if (toks[i] === '[END]') i++;
        out.push({ kind: 'if', branches });
        continue;
      }
      if (t.startsWith('[DEPENDS ON ') || t === '[ONE OF]') {
        i++;
        const parts: Seg[][] = [seq((x) => x === '[OR]' || x === '[END]')];
        while (toks[i] === '[OR]') {
          i++;
          parts.push(seq((x) => x === '[OR]' || x === '[END]'));
        }
        if (toks[i] === '[END]') i++;
        out.push(t === '[ONE OF]' ? { kind: 'oneof', parts } : { kind: 'depends', on: t.slice(12, -1), parts });
        continue;
      }
      // a stray [ELSE]/[END]/[OR]: keep it as text
      out.push(t);
      i++;
    }
    return out;
  }
  return seq(() => false);
}

function renderSegs(segs: Seg[], c: CondCtx): string {
  return segs
    .map((s) => {
      if (typeof s === 'string') return s;
      if (s.kind === 'if') {
        for (let k = 0; k < s.branches.length; k++) {
          const b = s.branches[k];
          const v = b.cond === undefined ? true : evalCond(b.cond, c);
          if (v === true) return renderSegs(b.body, c);
          if (v === undefined) {
            // unknown from here on: show the remaining versions
            const rest = s.branches.slice(k);
            return rest.map((r, j) => `${r.cond === undefined ? '[ELSE]' : `[${j ? 'ELSE IF' : 'IF'} ${r.cond}]`}${renderSegs(r.body, c)}`).join('') + '[END]';
          }
        }
        return '';
      }
      if (s.kind === 'depends' && /backer/.test(s.on) && typeof c.st['@backer'] === 'string') {
        const want = `${c.st['@backer']}: `;
        const part = s.parts.find((p) => typeof p[0] === 'string' && p[0].startsWith(want));
        if (part) return renderSegs([(part[0] as string).slice(want.length), ...part.slice(1)], c);
      }
      const head = s.kind === 'depends' ? `[DEPENDS ON ${s.on}]` : '[ONE OF]';
      return `${head} ${s.parts.map((p) => renderSegs(p, c)).join(' [OR] ')} [END]`;
    })
    .join('')
    .replace(/ {2,}/g, ' ');
}
const resolveText = (text: string, c: CondCtx) => renderSegs(parseMarked(text), c).replace(/\n{3,}/g, '\n\n').trim();

// ---------------------------------------------------------------------------
// Characters named in a scene's text but missing from its `npcs`
// ---------------------------------------------------------------------------

/**
 * Characters who can leave play: Marta, Isbet, Mayne and Plaice can die in a guild war (STORY.md §3b),
 * and Coster leaves Varrow after `coster_exposed`. A scene that names one of them must either list them
 * in `npcs` (so it can't fire once they are gone) or keep the name inside a branch that checks on them.
 */
const MORTAL = ['marta', 'isbet', 'mayne', 'plaice', 'coster'] as const;
const NAME_TITLES = new Set(['Factor', 'Lord', 'Treasurer', 'Alderman', 'Sister', 'Lady', 'Captain', 'Master', 'Assayer', 'Hobb']);
const nameWords = (id: string) => (NPCS as Record<string, { name: string }>)[id].name.split(' ').filter((w) => !NAME_TITLES.has(w));

interface Named {
  npc: string;
  where: string;
  text: string;
  guarded: boolean;
}

/** Every place a scene names a character who can leave play without listing them in `npcs`. */
function namedOutsideNpcs(scene: Scene): Named[] {
  const listed = new Set(scene.def.npcs ?? []);
  const out: Named[] = [];
  const guardsFor = (id: string, conds: (string | undefined)[]) => conds.some((c) => !!c && (c.includes(`'${id}'`) || new RegExp(`\\b${id}\\b`).test(c)));
  const triggerGuards = (id: string) => guardsFor(id, scene.trigger);
  const scan = (segs: Seg[], conds: (string | undefined)[], where: string) => {
    for (const s of segs) {
      if (typeof s === 'string') {
        for (const id of MORTAL) {
          if (listed.has(id)) continue;
          const w = nameWords(id).find((x) => new RegExp(`\\b${x}\\b`).test(s));
          if (w) out.push({ npc: id, where, text: s.trim().slice(0, 90), guarded: guardsFor(id, conds) || triggerGuards(id) });
        }
      } else if (s.kind === 'if') {
        // a later branch is also guarded by the earlier conditions it falls through
        s.branches.forEach((b, k) => scan(b.body, [...conds, ...s.branches.slice(0, k + 1).map((x) => x.cond)], where));
      } else for (const p of s.parts) scan(p, s.kind === 'depends' ? [...conds, s.on] : conds, where);
    }
  };
  for (const n of scene.nodes) {
    scan(parseMarked(`${n.speaker ?? ''} ${n.text}`), [], `${n.key} text`);
    for (const c of n.choices) {
      for (const [field, t] of [['label', c.label], ['detail', c.detail], ['result', c.result], ['failure', c.fail]] as const) {
        if (t) scan(parseMarked(t), [c.shownIf], `${n.key}/${c.label.slice(0, 40)} ${field}`);
      }
    }
  }
  return out;
}

/** The conditions inside [IF …] markers of a text. */
function textConds(text: string): string[] {
  return [...text.matchAll(/\[(?:ELSE )?IF ([^\]]*)\]/g)].map((m) => m[1]);
}

// ---------------------------------------------------------------------------
// Which facts matter later
// ---------------------------------------------------------------------------

const settersOf = (f: string) => SETTERS[f] ?? [];
/** A fact some content other than the scene that sets it reacts to. */
function readLater(f: string): boolean {
  const own = new Set(settersOf(f).filter((r) => r.kind === 'scene').map((r) => r.id));
  return (READERS[f] ?? []).some((r) => !(r.kind === 'scene' && own.has(r.id) && settersOf(f).every((s) => s.kind === 'scene' && s.id === r.id)));
}
const FIRED_READ = new Set<string>();
for (const s of SCENES) for (const t of s.trigger) for (const m of t.matchAll(/scene (\w+) has/g)) FIRED_READ.add(m[1]);

/**
 * Trim a combination to what still matters: who backed the guild; facts this
 * thread sets that anything outside the thread reads (its outputs); and any
 * fact a scene still to come in this thread reads.
 */
function project(st: State, later: Scene[], threadSceneIds: Set<string>): State {
  const laterReads = new Set<string>();
  for (const s of later) for (const k of sceneReads(s)) laterReads.add(k);
  const out: State = {};
  for (const [k, v] of Object.entries(st)) {
    if (k === '@backer') {
      // who backed the guild matters while a later scene reads it, and in a thread whose scenes only fire for one backer
      if (laterReads.has(k) || [...threadSceneIds].some((id) => SCENES.find((x) => x.id === id)?.trigger.some((t) => /^when .*(?:opensFor|backedBy)\(/.test(t)))) out[k] = v;
    } else if (k.startsWith('@fired:')) {
      if (FIRED_READ.has(k.slice(7)) && later.some((s) => s.trigger.some((t) => t.includes(`scene ${k.slice(7)} has`)))) out[k] = v;
    } else if (laterReads.has(k)) out[k] = v;
    else if (readLater(k) && setInThread(k, threadSceneIds) && readOutside(k, threadSceneIds)) out[k] = v;
  }
  return out;
}
function setInThread(f: string, ids: Set<string>) {
  return settersOf(f).some((r) => (r.kind === 'scene' && ids.has(r.id)) || (r.kind === 'contract' && contractOfThread(r.id, ids)));
}
function readOutside(f: string, ids: Set<string>) {
  return (READERS[f] ?? []).some((r) => !(r.kind === 'scene' && ids.has(r.id)) && !(r.kind === 'contract' && contractOfThread(r.id, ids)));
}
const stateKey = (st: State) =>
  Object.keys(st)
    .sort()
    .map((k) => `${k}=${st[k]}`)
    .join(',');

function describeState(st: State, only?: Set<string>): string {
  const keys = Object.keys(st)
    .filter((k) => !only || only.has(k))
    .sort();
  if (!keys.length) return 'any earlier choices';
  return keys
    .map((k) => {
      const v = st[k];
      if (k === '@backer') return `backed by ${BACKERS[v as keyof typeof BACKERS]?.name ?? v} (\`${v}\`)`;
      if (k.startsWith('@fired:')) return `${k.slice(7)} ${v ? 'happened' : 'did not happen'}`;
      return v ? `\`${k}\`` : `not \`${k}\``;
    })
    .join(', ');
}

// ---------------------------------------------------------------------------
// Walking one scene
// ---------------------------------------------------------------------------

interface Step {
  node: string;
  speaker?: string;
  text: string; // node text as the player reads it here
  label: string;
  detail?: string;
  choiceId: string;
  outcome: 'chosen' | 'success' | 'failure';
  check?: string;
  cond?: string; // shown only if (where that is still unknown here)
  result?: string;
  sets: string[];
  clears: string[];
  contracts: string[];
  line: number;
}
interface ScenePath {
  steps: Step[];
  end: 'closes' | 'no-choices' | 'cut';
  sets: string[];
  clears: string[];
  contracts: string[];
}

function sceneLocal(scene: Scene) {
  return (f: string): Val => (settersOf(f).length && settersOf(f).every((r) => r.kind === 'scene' && r.id === scene.id) ? false : undefined);
}

function walkScene(scene: Scene, st: State): { paths: ScenePath[]; truncated: boolean } {
  const paths: ScenePath[] = [];
  let truncated = false;
  const nodeOf = (k: string) => scene.nodes.find((n) => n.key === k);
  const menuOf = (k: string) => {
    const n = nodeOf(k);
    if (!n) return [];
    return n.sameAs ? nodeOf(n.sameAs)?.choices ?? [] : n.choices;
  };
  const local = sceneLocal(scene);
  function dfs(key: string, ls: State, steps: Step[], used: Set<string>) {
    if (paths.length >= MAX_PATHS_PER_SCENE) {
      truncated = true;
      return;
    }
    const node = nodeOf(key);
    if (!node) {
      paths.push(finish(steps, 'cut'));
      return;
    }
    const c: CondCtx = { st: ls, local };
    const text = resolveText(node.text, c);
    const choices = menuOf(key).filter((ch) => !used.has(ch.id) && evalCond(ch.shownIf, c) !== false);
    if (!choices.length) {
      paths.push(finish([...steps, { node: key, speaker: node.speaker, text, label: '', choiceId: '', outcome: 'chosen', sets: [], clears: [], contracts: [], line: node.line }], 'no-choices'));
      return;
    }
    if (steps.length > 24) {
      paths.push(finish(steps, 'cut'));
      return;
    }
    for (const ch of choices) {
      const known = evalCond(ch.shownIf, c);
      const outcomes: Step['outcome'][] = ch.check ? ['success', 'failure'] : ['chosen'];
      for (const oc of outcomes) {
        const fail = oc === 'failure';
        const sets = fail ? ch.failSets : ch.sets;
        const step: Step = {
          node: key,
          speaker: node.speaker,
          text,
          label: resolveText(ch.label, c),
          detail: ch.detail && resolveText(ch.detail, c),
          choiceId: ch.id.replace(/\/[^/]+\/(c\d+)$/, `/${key}/$1`), // shared menus: name the node the player is at
          outcome: oc,
          check: ch.check,
          cond: known === undefined ? ch.shownIf : undefined,
          result: resolveText((fail ? ch.fail : ch.result) ?? '', c) || undefined,
          sets: [...new Set(sets)],
          clears: ch.clears,
          contracts: ch.contracts,
          line: ch.line,
        };
        const ns: State = { ...ls };
        for (const f of step.sets) ns[f] = true;
        for (const f of step.clears) ns[f] = false;
        const next = fail ? ch.failNext ?? ch.next : ch.next;
        const u = new Set(used).add(ch.id);
        if (next) dfs(next, ns, [...steps, step], u);
        else paths.push(finish([...steps, step], 'closes'));
      }
    }
  }
  function finish(steps: Step[], end: ScenePath['end']): ScenePath {
    const sets = new Set<string>();
    const clears = new Set<string>();
    const contracts = new Set<string>();
    for (const s of steps) {
      for (const f of s.sets) {
        sets.add(f);
        clears.delete(f);
      }
      for (const f of s.clears) {
        clears.add(f);
        sets.delete(f);
      }
      for (const k of s.contracts) contracts.add(k);
    }
    return { steps, end, sets: [...sets].sort(), clears: [...clears].sort(), contracts: [...contracts].sort() };
  }
  dfs('root', { ...st }, [], new Set());
  return { paths, truncated };
}

/** Facts and '@backer' a scene's text, choices and trigger depend on. */
function sceneReads(scene: Scene): Set<string> {
  const out = new Set<string>();
  const add = (t?: string) => condFacts(t).forEach((f) => out.add(f));
  for (const t of scene.trigger) add(t);
  for (const n of scene.nodes) {
    for (const c of textConds(n.text)) add(c);
    if (/\[DEPENDS ON [^\]]*backer/.test(n.text)) out.add('@backer');
    for (const ch of n.choices) {
      add(ch.shownIf);
      for (const t of [ch.label, ch.detail ?? '', ch.result ?? '', ch.fail ?? '']) {
        for (const c of textConds(t)) add(c);
        if (/\[DEPENDS ON [^\]]*backer/.test(t)) out.add('@backer');
      }
    }
  }
  return out;
}

// "when …" and the member a scene picks ("picks a member where …") both gate it
const triggerCond = (scene: Scene) =>
  scene.trigger
    .filter((t) => t.startsWith('when ') || t.startsWith('picks a member where '))
    .map((t) => `(${t.replace(/^when |^picks a member where /, '')})`)
    .join(' and ');
const optional = (scene: Scene) => scene.kind !== 'story';

// ---------------------------------------------------------------------------
// Outcomes: routes grouped by what they leave behind
// ---------------------------------------------------------------------------

interface Outcome {
  key: string;
  sets: string[];
  clears: string[];
  contracts: string[];
  paths: ScenePath[];
  end: ScenePath['end'];
  quiet: string[]; // facts some routes set that nothing later reads
}
function outcomesOf(paths: ScenePath[]): Outcome[] {
  const m = new Map<string, Outcome>();
  for (const p of paths) {
    // only facts something later reads tell outcomes apart
    const sets = p.sets.filter(readLater);
    const clears = p.clears.filter(readLater);
    const key = `${sets.join('+')}|${clears.join('+')}|${p.contracts.join('+')}|${p.end}`;
    const o = m.get(key) ?? { key, sets, clears, contracts: p.contracts, paths: [], end: p.end, quiet: [] };
    o.paths.push(p);
    for (const f of p.sets) if (!readLater(f) && !o.quiet.includes(f)) o.quiet.push(f);
    m.set(key, o);
  }
  return [...m.values()];
}
/** One line naming a route by its choices. */
const routeName = (p: ScenePath) => p.steps.filter((s) => s.label).map((s) => `${s.label}${s.outcome === 'success' ? ' (passes)' : s.outcome === 'failure' ? ' (fails)' : ''}`).join(' → ') || '(no choice)';
/** Routes that take the same choices in a different order are one route. */
function distinctRoutes(paths: ScenePath[]): { rep: ScenePath; orders: number }[] {
  const m = new Map<string, { rep: ScenePath; orders: number }>();
  for (const p of paths) {
    const k = p.steps.map((s) => `${s.choiceId}:${s.outcome}`).sort().join('|') + `#${p.steps[p.steps.length - 1]?.choiceId}`;
    const e = m.get(k);
    if (e) e.orders++;
    else m.set(k, { rep: p, orders: 1 });
  }
  return [...m.values()];
}

interface ContractEnd {
  id: string;
  end: 'done' | 'failed' | 'never sent';
  sets: string[];
}
function contractEnds(id: string): ContractEnd[] {
  const t = TEMPLATE[id];
  if (!t || !(t.successFlag || t.failFlag || t.expireFlags?.length)) return [];
  return [
    { id, end: 'done', sets: t.successFlag ? [t.successFlag] : [] },
    { id, end: 'failed', sets: t.failFlag ? [t.failFlag] : [] },
    { id, end: 'never sent', sets: t.expireFlags ?? [] },
  ];
}

// ---------------------------------------------------------------------------
// Readers: what a fact changes later
// ---------------------------------------------------------------------------

interface Effect {
  where: string; // scene or item
  thread?: string;
  how: string[]; // the text or branch it changes
}
function snippetsFor(f: string, text: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`\\b${f}\\b`);
  const walk = (segs: Seg[]) => {
    for (const s of segs) {
      if (typeof s === 'string') continue;
      if (s.kind === 'if') {
        const hit = s.branches.some((b) => b.cond && re.test(b.cond));
        if (hit) {
          const t = s.branches.map((b) => `${b.cond ? `[IF ${b.cond}]` : '[ELSE]'} ${renderSegs(b.body, { st: {} })}`).join(' ') + ' [END]';
          out.push(t.length > 360 ? t.slice(0, 357) + '…' : t);
        }
        for (const b of s.branches) walk(b.body);
      } else for (const p of s.parts) walk(p);
    }
  };
  walk(parseMarked(text));
  return out;
}
function effectsOf(f: string, exceptScene?: string): Effect[] {
  const out: Effect[] = [];
  const re = new RegExp(`\\b${f}\\b`);
  for (const r of READERS[f] ?? []) {
    if (r.kind === 'scene' && r.id === exceptScene) continue;
    if (r.kind === 'scene') {
      const s = SCENES.find((x) => x.id === r.id);
      if (!s) continue;
      const how: string[] = [];
      for (const t of s.trigger) if (re.test(t)) how.push(`fires ${t}`);
      for (const n of s.nodes) {
        for (const sn of snippetsFor(f, n.text)) how.push(`text at \`${n.key}\`: ${sn}`);
        for (const ch of n.choices) {
          if (ch.shownIf && re.test(ch.shownIf)) how.push(`choice "${ch.label}" at \`${n.key}\` shown only if ${ch.shownIf}`);
          for (const t of [ch.label, ch.detail ?? '', ch.result ?? '', ch.fail ?? '']) for (const sn of snippetsFor(f, t)) how.push(`choice "${ch.label.slice(0, 50)}": ${sn}`);
          if (ch.check && re.test(ch.check)) how.push(`choice "${ch.label}": ${ch.check}`);
        }
      }
      out.push({ where: `scene ${s.title} (\`${s.id}\`)`, thread: s.thread, how: how.length ? how : ['reads it in code the export cannot show as text (see the scene source)'] });
      continue;
    }
    out.push({ where: refName(r), thread: r.thread, how: itemHow(r, f) });
  }
  return out;
}
function refName(r: Ref) {
  if (r.kind === 'contract') return `contract ${contractTitle(r.id)} (\`${r.id}\`)`;
  if (r.kind === 'rules') return `rules in \`${r.id}\``;
  return `${r.kind} "${r.title}" (\`${r.id}\`)`;
}
function itemHow(r: Ref, f: string): string[] {
  if (r.kind === 'expedition line') {
    const l = STORY_LINE_BY_ID[r.id];
    return l ? [`trip line at ${l.at}${l.sites ? ` (${l.sites.join(', ')})` : ''}: "${l.text}"`] : [];
  }
  const item = ALL_ITEMS.find((i) => i.id === r.id && i.use.reads.has(f));
  if (!item) return [];
  const re = new RegExp(`\\b${f}\\b`);
  const how: string[] = [];
  for (const fl of item.fields) {
    const sn = snippetsFor(f, fl.text);
    if (sn.length) how.push(...sn.map((x) => `${fl.key}: ${x}`));
    else if (re.test(fl.text)) how.push(`${fl.key}: ${fl.text.slice(0, 200)}`);
  }
  const t = TEMPLATE[r.id];
  if (t?.requiresFlag === f) how.push('posted on the board only once this is true');
  return how.length ? how : [`${r.kind === 'codex' ? 'unlocks or changes this entry' : 'reads it'}`];
}

// ---------------------------------------------------------------------------
// The walk over a thread
// ---------------------------------------------------------------------------

interface Variant {
  when: State; // the facts this scene reads, as known for this group of combinations
  combos: number; // how many incoming combinations share it
  outcomes: Outcome[];
  truncated: boolean;
  skipped?: string; // the scene can't fire in this variant
  varies?: string[]; // facts that differ between the merged variants and make no difference here
  members?: State[]; // the variants merged into this one
}

/** Variants the player would read identically are one variant. */
function mergeVariants(scene: Scene, vs: Variant[]): Variant[] {
  const sig = (v: Variant) =>
    v.skipped
      ? 'skipped'
      : JSON.stringify([
          resolveText(scene.nodes[0].text, { st: v.when, local: sceneLocal(scene) }),
          v.outcomes.map((o) => [o.key, o.paths.map((p) => p.steps.map((x) => [x.text, x.label, x.detail, x.result, x.cond, x.choiceId, x.outcome]))]),
        ]);
  const groups = new Map<string, Variant[]>();
  for (const v of vs) {
    const k = sig(v);
    groups.set(k, [...(groups.get(k) ?? []), v]);
  }
  return [...groups.values()].map((g) => {
    if (g.length === 1) return g[0];
    const keys = new Set(g.flatMap((v) => Object.keys(v.when)));
    const when: State = {};
    const varies: string[] = [];
    for (const k of keys) {
      const vals = new Set(g.map((v) => v.when[k]));
      if (vals.size === 1 && g.every((v) => k in v.when)) when[k] = g[0].when[k];
      else varies.push(k);
    }
    return { ...g[0], when, varies: varies.sort(), members: g.map((v) => v.when), combos: g.reduce((n, v) => n + v.combos, 0) };
  });
}
interface SceneReport {
  scene: Scene;
  reads: string[];
  variants: Variant[];
  rawPaths: number;
}
interface Combo {
  st: State;
  count: number; // raw route combinations behind it
  history: string[][]; // up to three example histories
}
interface ThreadReport {
  id: string;
  name: string;
  who: string;
  scenes: SceneReport[];
  combos: Combo[];
  rawCombos: number;
  truncated: boolean;
  inputs: Set<string>;
}

/** False when two facts that can never be true together are both true. */
const possible = (st: State) => EXCLUSIVE_FACTS.every((g) => g.filter((f) => st[f] === true).length < 2);

function splitOn(combos: Combo[], keys: string[], inputs: Set<string>): Combo[] {
  let out = combos;
  for (const k of keys) {
    const next: Combo[] = [];
    for (const c of out) {
      if (k in c.st) {
        next.push(c);
        continue;
      }
      inputs.add(k);
      const vals: (boolean | string)[] = k === '@backer' ? BACKER_IDS : [true, false];
      for (const v of vals) {
        const st = { ...c.st, [k]: v };
        if (possible(st)) next.push({ st, count: c.count, history: c.history });
      }
    }
    out = next;
  }
  return out;
}

function walkThread(threadId: string): ThreadReport {
  const t = THREADS.find((x) => x.id === threadId)!;
  const scenes = threadScenes(threadId);
  const threadSceneIds = new Set(scenes.map((s) => s.id));
  const inputs = new Set<string>();
  let combos: Combo[] = [{ st: {}, count: 1, history: [[]] }];
  let truncated = false;
  const reports: SceneReport[] = [];

  for (const scene of scenes) {
    const reads = sceneReads(scene);
    const local = sceneLocal(scene);
    // facts this scene reads that are still unknown and come from elsewhere: split
    const unknown = [...reads].filter((f) => f === '@backer' || (local(f) === undefined && settersOf(f).length > 0));
    const toSplit = unknown.slice(0, MAX_SPLITS);
    combos = splitOn(combos, toSplit, inputs);

    const variantOf = (c: Combo): State => {
      const v: State = {};
      for (const k of reads) if (k in c.st) v[k] = c.st[k];
      return v;
    };
    const variants = new Map<string, Variant>();
    const next: Combo[] = [];
    let rawPaths = 0;
    for (const c of combos) {
      const when = variantOf(c);
      const vk = stateKey(when);
      let v = variants.get(vk);
      if (!v) {
        const ctx: CondCtx = { st: when, local };
        const trig = triggerCond(scene);
        const fires = evalCond(trig, ctx);
        if (fires === false) v = { when, combos: 0, outcomes: [], truncated: false, skipped: `its trigger (${trig}) is false here` };
        else {
          const { paths, truncated: tr } = walkScene(scene, when);
          rawPaths += paths.length;
          v = { when, combos: 0, outcomes: outcomesOf(paths), truncated: tr };
          if (tr) truncated = true;
        }
        variants.set(vk, v);
      }
      v.combos++;
      // the next combinations
      const base: State = { ...c.st };
      const branches: { st: State; mult: number; label: string }[] = [];
      if (v.skipped) branches.push({ st: { ...base, [`@fired:${scene.id}`]: false }, mult: 1, label: `${scene.id}: does not fire` });
      else {
        if (optional(scene)) branches.push({ st: { ...base, [`@fired:${scene.id}`]: false }, mult: 1, label: `${scene.id}: not drawn` });
        v.outcomes.forEach((o, oi) => {
          const st: State = { ...base, [`@fired:${scene.id}`]: true };
          for (const f of o.sets) st[f] = true;
          for (const f of o.clears) st[f] = false;
          // facts this scene could have set but didn't: false, when only this thread sets them
          for (const ch of scene.nodes.flatMap((n) => n.choices))
            for (const f of [...ch.sets, ...ch.failSets, ...ch.contracts.flatMap((k) => contractEnds(k).flatMap((e) => e.sets))])
              if (!(f in st) && settersOf(f).every((r) => (r.kind === 'scene' && threadSceneIds.has(r.id)) || (r.kind === 'contract' && contractOfThread(r.id, threadSceneIds)))) st[f] = false;
          let alts = [{ st, label: `${scene.id}#${oi + 1}` }];
          for (const k of o.contracts) {
            const ends = contractEnds(k);
            if (!ends.length) continue;
            alts = alts.flatMap((a) =>
              ends.map((e) => {
                const s2: State = { ...a.st };
                for (const f of e.sets) s2[f] = true;
                for (const other of ends) for (const f of other.sets) if (!(f in s2)) s2[f] = false;
                return { st: s2, label: `${a.label} + ${k} ${e.end}` };
              }),
            );
          }
          for (const a of alts) branches.push({ st: a.st, mult: o.paths.length, label: a.label });
        });
      }
      for (const b of branches) next.push({ st: b.st, count: c.count * b.mult, history: c.history.map((h) => [...h, b.label]) });
    }
    // merge combinations that agree on everything something later reads
    const merged = new Map<string, Combo>();
    for (const c of next) {
      const st = project(c.st, scenes.slice(scenes.indexOf(scene) + 1), threadSceneIds);
      const k = stateKey(st);
      const m = merged.get(k);
      if (m) {
        m.count += c.count;
        if (m.history.length < 3) m.history.push(...c.history.slice(0, 3 - m.history.length));
      } else merged.set(k, { st, count: c.count, history: c.history.slice(0, 3) });
    }
    combos = [...merged.values()];
    if (combos.length > MAX_COMBOS) {
      truncated = true;
      combos = combos.slice(0, MAX_COMBOS);
    }
    reports.push({ scene, reads: [...reads].sort(), variants: mergeVariants(scene, [...variants.values()]), rawPaths });
  }
  // a fact this thread sets that a combination never touched is false there, not unknown
  const keys = new Set(combos.flatMap((c) => Object.keys(c.st)).filter((k) => FACT_IDS.has(k) && setInThread(k, threadSceneIds)));
  const filled = new Map<string, Combo>();
  for (const c of combos) {
    const st: State = { ...c.st };
    for (const k of keys) if (!(k in st)) st[k] = false;
    const key = stateKey(st);
    const m = filled.get(key);
    if (m) {
      m.count += c.count;
      if (m.history.length < 3) m.history.push(...c.history.slice(0, 3 - m.history.length));
    } else filled.set(key, { ...c, st });
  }
  combos = [...filled.values()];
  const rawCombos = combos.reduce((n, c) => n + c.count, 0);
  return { id: t.id, name: t.name, who: t.who, scenes: reports, combos, rawCombos, truncated, inputs };
}
function contractOfThread(id: string, sceneIds: Set<string>): boolean {
  return SCENES.some((s) => sceneIds.has(s.id) && s.nodes.some((n) => n.choices.some((c) => c.contracts.includes(id))));
}

// ---------------------------------------------------------------------------
// Explorer: which combinations real (random-choice) games reach
// ---------------------------------------------------------------------------

// Act I from week 1, and Act II from the week-26 starts (scripts/story-check.ts, exploreAll)
const explorer = exploreAll(EXPLORER_RUNS, EXPLORER_WEEKS).all;
function seenIn(st: State): number {
  let n = 0;
  for (const g of explorer.finals) {
    const on = new Set(g.facts);
    let ok = true;
    for (const [k, v] of Object.entries(st)) {
      if (k.startsWith('@fired:')) continue;
      if (k === '@backer') ok = g.backer === v;
      else ok = on.has(k) === v;
      if (!ok) break;
    }
    if (ok) n++;
  }
  return n;
}

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

const quote = (t: string) =>
  t
    .split('\n')
    .map((l) => (l.trim() ? `> ${l}` : '>'))
    .join('\n');
const facts = (xs: string[]) => xs.map((f) => `\`${f}\``).join(', ');
const fmtCount = (n: number) => (n >= 1e6 ? n.toExponential(2) : String(n));

function scriptMd(p: ScenePath, opening: string): string[] {
  const L: string[] = [];
  let lastText = opening;
  for (const s of p.steps) {
    if (s.text && s.text !== lastText) {
      if (L.length && L[L.length - 1] !== '') L.push('');
      L.push(`*Node \`${s.node}\`${s.speaker ? `, ${s.speaker}` : ''}:*`, '', quote(s.text), '');
      lastText = s.text;
    }
    if (!s.label) {
      L.push(`**No choice is available here.** The scene is stuck at node \`${s.node}\`.`, '');
      continue;
    }
    const tags = [s.check && `${s.check}, ${s.outcome === 'success' ? 'passed' : 'failed'}`, s.cond && `shown only if ${s.cond}`].filter(Boolean).join('; ');
    L.push(`- **You choose:** ${s.label}${s.detail ? ` · _${s.detail}_` : ''}${tags ? ` (${tags})` : ''} · \`${s.choiceId}\``);
    if (s.result) L.push(`  - **Result:** ${s.result.replace(/\n+/g, ' ')}`);
    const eff = [s.sets.length && `sets ${facts(s.sets)}`, s.clears.length && `clears ${facts(s.clears)}`, ...s.contracts.map((k) => `adds contract ${contractTitle(k)} (\`${k}\`)`)].filter(Boolean);
    if (eff.length) L.push(`  - **Effects:** ${eff.join('; ')}`);
  }
  L.push('');
  return L;
}

function contractMd(id: string): string[] {
  const t = TEMPLATE[id];
  if (!t) return [];
  const L = [`*Story contract ${contractTitle(id)} (\`${id}\`):* ${t.description}`];
  const ends = contractEnds(id);
  for (const e of ends) {
    const fx = e.sets.length ? `sets ${facts(e.sets)}` : 'sets nothing';
    L.push(`- ${e.end === 'done' ? 'Done' : e.end === 'failed' ? 'Failed' : 'Never sent'}: ${fx}.${e.end === 'never sent' && t.expire ? ` Player reads: **${t.expire.title}.** ${t.expire.text}` : ''}`);
  }
  return [...L, ''];
}

function leadsMd(sr: SceneReport, scene: Scene): string[] {
  const L: string[] = [];
  const os = sr.variants.flatMap((v) => v.outcomes);
  const allSets = new Set(os.flatMap((o) => [...o.sets, ...o.clears, ...o.contracts.flatMap((k) => contractEnds(k).flatMap((e) => e.sets))]));
  for (const f of [...allSets].sort()) {
    const eff = effectsOf(f, scene.id);
    if (!eff.length) {
      L.push(`- \`${f}\`: nothing later reads it.`);
      continue;
    }
    L.push(`- \`${f}\` changes:`);
    for (const e of eff) {
      L.push(`  - ${e.where}${e.thread && e.thread !== scene.thread ? ` (thread: ${THREADS.find((x) => x.id === e.thread)?.name ?? e.thread})` : ''}`);
      for (const h of e.how.slice(0, 4)) L.push(`    - ${h.replace(/\n+/g, ' ')}`);
      if (e.how.length > 4) L.push(`    - …and ${e.how.length - 4} more places in it`);
    }
  }
  return L;
}

/** Where the rules queue a scene (for queued scenes, whose gate lives in code). */
function queuedBy(id: string): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = `${dir}/${f}`;
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.ts$/.test(f) && !/\/data\//.test(p))
        readFileSync(p, 'utf8')
          .split('\n')
          .forEach((l, i) => {
            if (l.includes(`'${id}'`) || l.includes(`EVENT_DEFS.${id}`)) out.push(`\`${p.replace(/^src\/engine\//, '')}:${i + 1}\``);
          });
    }
  };
  walk('src/engine');
  return out.slice(0, 4);
}

const NAMES = Object.fromEntries(Object.entries(NPCS).map(([k, v]) => [k, v.name])) as Record<string, string>;

/** Which story jobs were open, and where, when the explorer saw this scene fire. */
function jobsLine(id: string): string | undefined {
  const fired = explorer.fired[id] ?? 0;
  const jobs = Object.entries(explorer.jobsAtFiring[id] ?? {});
  if (!fired || !jobs.length) return undefined;
  const byJob: Record<string, { board: number; road: number }> = {};
  for (const [k, n] of jobs) {
    const [t, where] = k.split(':');
    (byJob[t] ??= { board: 0, road: 0 })[where as 'board' | 'road'] += n;
  }
  const parts = Object.entries(byJob)
    .sort((a, b) => b[1].board + b[1].road - (a[1].board + a[1].road))
    .map(([t, v]) => `\`${t}\` on the board ${v.board}, on the road ${v.road}`);
  return `**Story jobs open when it fired** (of ${fired} firings in ${EXPLORER_RUNS} explorer games): ${parts.join('; ')}. A scene whose text or choices assume a job is waiting on the board, or already done, should check where it is.`;
}

function threadMd(r: ThreadReport, n: number): string[] {
  const L: string[] = [];
  const pathTotal = r.scenes.reduce((a, s) => a + s.rawPaths, 0);
  const outcomeTotal = r.scenes.reduce((a, s) => a + s.variants.reduce((b, v) => b + v.outcomes.length, 0), 0);
  L.push(`## ${n}. ${r.name}`, '');
  L.push(`${r.who}. Scenes in order: ${r.scenes.map((s) => `\`${s.scene.id}\``).join(' → ')}.`, '');
  L.push(`**Counts:** ${pathTotal} routes through its scenes (every choice and check result, every order), ${outcomeTotal} distinct outcomes. ${fmtCount(r.rawCombos)} combinations of routes across the thread, grouped into **${r.combos.length}** that differ in something later content reads.${r.truncated ? ' **Cut short:** a limit was reached; see the JSON.' : ''}`, '');
  if (r.inputs.size) L.push(`**Inputs from outside this thread** (split true/false where first read): ${[...r.inputs].map((k) => (k === '@backer' ? 'who backed the guild' : `\`${k}\` (set by ${settersOf(k).map((x) => x.id).join(', ') || 'nothing'})`)).join('; ')}.`, '');

  r.scenes.forEach((sr, si) => {
    const s = sr.scene;
    L.push(`### ${n}.${si + 1} ${s.title} (\`${s.id}\`)`, '');
    L.push(`${s.kind === 'story' ? 'Story beat' : s.kind === 'follow-up' ? 'Follow-up (random draw)' : s.kind === 'road' ? 'Road decision' : s.kind === 'queued' ? 'Queued scene' : 'World event'} · ${s.file}:${s.line} · **When:** ${s.trigger.join('; ') || 'see source'}.`, '');
    if (s.kind === 'queued') L.push(`**Queued by the rules, not drawn:** its real gate is in code (${queuedBy(s.id).join(', ') || 'not found'}); this report treats it as possible.`, '');
    if (sr.reads.length) L.push(`**Reads:** ${sr.reads.map((k) => (k === '@backer' ? 'who backed the guild' : `\`${k}\``)).join(', ')}.`, '');
    const named = namedOutsideNpcs(s);
    if (named.length) {
      L.push(`**Names a character who can leave play, without listing them in \`npcs\`:**`);
      for (const x of named) L.push(`- ${x.guarded ? 'checked' : '**not checked**'}: ${NAMES[x.npc]} in ${x.where} ("${x.text}")`);
      L.push('');
    }
    const jobs = jobsLine(s.id);
    if (jobs) L.push(jobs, '');
    sr.variants.forEach((v, vi) => {
      const tag = sr.variants.length > 1 ? `Variant ${String.fromCharCode(65 + vi)}: ` : '';
      const vk = new Set(v.varies ?? []);
      const alts = v.members ? [...new Set(v.members.map((m) => describeState(m, vk)))] : [];
      const varies = v.skipped || !vk.size ? '' : alts.length <= 6 ? `, and one of: ${alts.join(' / ')}` : ` (whatever ${[...vk].map((k) => (k === '@backer' ? 'the backer' : `\`${k}\``)).join(', ')}: no difference here)`;
      L.push(`#### ${n}.${si + 1}${sr.variants.length > 1 ? String.fromCharCode(65 + vi) : ''} ${tag}${v.skipped ? 'does not fire' : !Object.keys(v.when).length && varies ? varies.replace(/^, and one/, 'One') : describeState(v.when) + varies}`, '');
      if (v.skipped) {
        L.push(`The scene does not fire: ${v.skipped}.${v.members ? ` That is the case for: ${[...new Set(v.members.map((m) => describeState(m, condFacts(triggerCond(s)))))].join('; ')}.` : ''}`, '');
        return;
      }
      const opening = resolveText(s.nodes[0].text, { st: v.when, local: sceneLocal(s) });
      L.push(`*Opening${s.nodes[0].speaker ? `, ${s.nodes[0].speaker}` : ''}:*`, '', quote(opening), '');
      const total = v.outcomes.reduce((a, o) => a + o.paths.length, 0);
      L.push(`${total} route${total === 1 ? '' : 's'}, ${v.outcomes.length} outcome${v.outcomes.length === 1 ? '' : 's'}${v.truncated ? ' (cut short at the limit)' : ''}.`, '');
      v.outcomes.forEach((o, oi) => {
        const routes = distinctRoutes(o.paths);
        const head = [o.sets.length ? `sets ${facts(o.sets)}` : 'sets no fact', o.clears.length && `clears ${facts(o.clears)}`, o.contracts.length && `adds ${o.contracts.map((k) => `\`${k}\``).join(', ')}`, o.end !== 'closes' && `**ends ${o.end === 'no-choices' ? 'with no choice available' : 'cut off'}**`].filter(Boolean).join('; ');
        L.push(`**Path ${n}.${si + 1}${sr.variants.length > 1 ? String.fromCharCode(65 + vi) : ''}.${oi + 1}** · ${head} · ${o.paths.length} route${o.paths.length === 1 ? '' : 's'}${routes.length < o.paths.length ? ` (${routes.length} once question order is ignored)` : ''}`, '');
        // write out up to four routes in full (they differ in results and failure text); list the rest
        routes.slice(0, 4).forEach((rt, ri) => {
          if (ri) L.push(`*Route ${ri + 1}:*`, '');
          L.push(...scriptMd(rt.rep, opening));
        });
        if (routes.length > 4) {
          L.push(`Other routes to the same outcome:`);
          for (const rt of routes.slice(4, 12)) L.push(`- ${routeName(rt.rep)}${rt.orders > 1 ? ` (${rt.orders} orders)` : ''}`);
          if (routes.length > 12) L.push(`- …and ${routes.length - 12} more`);
          L.push('');
        }
        for (const k of o.contracts) L.push(...contractMd(k));
        if (o.quiet.length) L.push(`Also set on some of these routes, read by nothing later: ${facts(o.quiet.sort())}.`, '');
      });
    });
    const leads = leadsMd(sr, s);
    if (leads.length) L.push(`**What the facts this scene sets change later** (\`${s.id}\`):`, '', ...leads, '');
  });

  L.push(`### ${n}.${r.scenes.length + 1} Combinations at the end of the thread`, '');
  L.push(`Each row is one group of route combinations that leaves the same facts for later content to read. "Seen" is how many of ${EXPLORER_RUNS} explorer games (random story choices, ${EXPLORER_WEEKS} weeks) ended with exactly these values; 0 means no random game reached it, which is worth a look.`, '');
  L.push('| # | Facts later content reads | Route combinations | Seen | Example history |', '|---|---|---|---|---|');
  const rows = [...r.combos].sort((a, b) => b.count - a.count);
  rows.slice(0, 60).forEach((c, i) => {
    L.push(`| ${i + 1} | ${describeState(c.st).replace(/\|/g, '/')} | ${fmtCount(c.count)} | ${seenIn(c.st)} | ${c.history[0].filter((h) => !/(not drawn|does not fire)$/.test(h)).join(' → ').replace(/\|/g, '/') || '—'} |`);
  });
  if (rows.length > 60) L.push('', `…and ${rows.length - 60} more rows in the JSON.`);
  L.push('');
  return L;
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

const ORDER = THREADS.map((t) => t.id);
const reports = ORDER.map(walkThread).filter((r) => r.scenes.length);

const totals = {
  threads: reports.length,
  scenes: reports.reduce((n, r) => n + r.scenes.length, 0),
  routes: reports.reduce((n, r) => n + r.scenes.reduce((a, s) => a + s.rawPaths, 0), 0),
  outcomes: reports.reduce((n, r) => n + r.scenes.reduce((a, s) => a + s.variants.reduce((b, v) => b + v.outcomes.length, 0), 0), 0),
  combos: reports.reduce((n, r) => n + r.combos.length, 0),
  stuck: reports.flatMap((r) => r.scenes.flatMap((s) => s.variants.flatMap((v) => v.outcomes.filter((o) => o.end !== 'closes').map((o) => `${s.scene.id}: ${routeName(o.paths[0])} (${o.end})`)))),
  unseen: reports.reduce((n, r) => n + r.combos.filter((c) => seenIn(c.st) === 0).length, 0),
  unchecked: reports.flatMap((r) => r.scenes.flatMap((s) => namedOutsideNpcs(s.scene).filter((x) => !x.guarded).map((x) => `${s.scene.id}: ${NAMES[x.npc]} (${x.where})`))),
  jobGone: explorer.violations.filter((v) => v.kind === 'job-gone').map((v) => v.detail),
};

const md: string[] = [
  '# Story paths',
  '',
  `_Generated by \`npm run paths\` (\`scripts/story-paths.ts\`). Do not edit by hand. Machine-readable copy: \`docs/reports/story-paths.json\`._`,
  '',
  `${totals.threads} threads, ${totals.scenes} scenes, **${totals.routes} routes** through them, ${totals.outcomes} distinct scene outcomes, and **${totals.combos} thread-end combinations** that differ in something later content reads. ${totals.unseen} of those combinations were reached by none of ${EXPLORER_RUNS} random-choice explorer games.`,
  '',
  '**How to read it.** Each thread lists its scenes in order. A scene is shown once for each combination of the earlier facts it reads (a _variant_), with the text resolved as the player sees it under those facts. Text that still depends on something unknown keeps its `[IF …] … [END]` markers. Under each variant, routes that set the same facts are one _path_: one route is written out as a script, the others are listed by their choices. "What this path changes later" names every scene, contract, Date, Codex entry or rule that reads the facts it sets, and how. The table at the end of each thread groups every combination of routes by the facts later content reads, with how often random games reach it.',
  '',
  '**Limits.** Conditions the export cannot read as facts (standing, silver, a member\'s level, whether a character is alive) are shown as "shown only if" and treated as possible. Follow-up scenes are random draws, so each may also not happen. A story contract\'s three endings (done, failed, never sent) are followed as branches. Order across threads is by beat, not by week, so two threads\' scenes can interleave differently in play. Facts from other threads are split true/false where first read, so a variant can pair facts that never meet in play: check the source, and the Seen column, before calling one a bug. Values computed in code (`{owed}`, a difficulty that depends on a fact) stay as placeholders. **Effects** lists facts and contracts only; silver, standing and other costs are in each choice\'s detail line. Queued scenes\' real gates are in the code named under them. Where a story job stands (on the board or on the road) is not followed as a branch; under each scene, "Story jobs open when it fired" gives it from the explorer games instead.',
  '',
  totals.stuck.length ? `**Routes that end without closing the scene: ${totals.stuck.length}.** ${totals.stuck.slice(0, 10).join('; ')}` : '**Every route closes its scene.**',
  '',
  totals.unchecked.length
    ? `**Characters named without a check: ${totals.unchecked.length}.** A scene names someone who can die or leave (Marta, Isbet, Mayne, Plaice, Coster) without listing them in \`npcs\` or checking on them in that branch: ${totals.unchecked.join('; ')}.`
    : '**Every character who can leave play is either in the scene\'s `npcs` or named only inside a branch that checks on them.**',
  '',
  totals.jobGone.length
    ? `**Choices that act on a story job no longer on the board: ${totals.jobGone.length}** in explorer games. ${[...new Set(totals.jobGone)].slice(0, 6).join('; ')}.`
    : '**No choice acted on a story job that had left the board** in the explorer games (a squad that has left is sealed, so a tag or reveal would do nothing). Under each scene, "Story jobs open when it fired" says where each open job was.',
  '',
  '## Contents',
  '',
  ...reports.map((r, i) => `${i + 1}. [${r.name}](#${i + 1}-${r.name.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')}): ${r.scenes.length} scenes, ${r.scenes.reduce((a, s) => a + s.rawPaths, 0)} routes, ${r.combos.length} combinations`),
  '',
  ...reports.flatMap((r, i) => threadMd(r, i + 1)),
];

const json = {
  generated: 'npm run paths',
  explorer: { runs: EXPLORER_RUNS, weeks: EXPLORER_WEEKS },
  totals,
  threads: reports.map((r) => ({
    id: r.id,
    name: r.name,
    inputs: [...r.inputs],
    rawCombos: r.rawCombos,
    truncated: r.truncated,
    scenes: r.scenes.map((sr) => ({
      id: sr.scene.id,
      title: sr.scene.title,
      kind: sr.scene.kind,
      file: `${sr.scene.file}:${sr.scene.line}`,
      trigger: sr.scene.trigger,
      reads: sr.reads,
      routes: sr.rawPaths,
      variants: sr.variants.map((v) => ({
        when: v.when,
        varies: v.varies,
        skipped: v.skipped,
        truncated: v.truncated,
        outcomes: v.outcomes.map((o) => ({
          sets: o.sets,
          clears: o.clears,
          contracts: o.contracts.map((k) => ({ id: k, title: contractTitle(k), ends: contractEnds(k) })),
          end: o.end,
          routes: o.paths.length,
          paths: distinctRoutes(o.paths).map((rt) => ({
            orders: rt.orders,
            steps: rt.rep.steps.map((s) => ({ node: s.node, choice: s.choiceId, label: s.label, outcome: s.outcome, check: s.check, shownIf: s.cond, result: s.result, sets: s.sets, clears: s.clears, contracts: s.contracts, line: s.line })),
          })),
        })),
      })),
    })),
    // one example history per combination keeps the file under GitHub's 50 MB advice (the backers thread has about 19,000 combinations)
    combos: r.combos.map((c) => ({ state: c.st, routes: c.count, seen: seenIn(c.st), examples: c.history.slice(0, 1) })),
  })),
};

mkdirSync('docs/reports', { recursive: true });
writeFileSync('docs/reports/story-paths.md', md.join('\n') + '\n');
writeFileSync('docs/reports/story-paths.json', JSON.stringify(json, null, 1) + '\n');
console.log(
  `story paths: ${totals.threads} threads, ${totals.scenes} scenes, ${totals.routes} routes, ${totals.outcomes} outcomes, ${totals.combos} combinations (${totals.unseen} unseen in ${EXPLORER_RUNS} games); ${totals.stuck.length} routes end without closing; ${totals.unchecked.length} unchecked character names; ${totals.jobGone.length} choices on a job that had left; ${Math.round(md.join('\n').length / 1024)} KB`,
);
for (const r of reports) if (r.truncated) console.log(`  cut short: ${r.id}`);
void CONTRACT_BY_ID;
