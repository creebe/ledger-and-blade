// Style check for player-facing writing, against docs/STORY.md §7 ("Plain
// writing"). Two parts:
//
// 1. Banned terms (BANNED below): the plain terms the owner decided
//    (docs/plan/DECISIONS.md) and American spelling. A banned term in a
//    player-facing string FAILS the check (exit code 1), so `npm run check`
//    and CI fail. Ids, fact names and other code are not prose and are never
//    read. A line that must keep a banned word (a quoted historical name, say)
//    carries a `// plain-words: allow <reason>` comment on the same line.
//    Docs (CHANGELOG history, docs/playtest) are never scanned.
// 2. Style flags (RULES below): habits the owner rejected, such as flavor
//    asides, negation descriptions, tacked-on ", and ..." tails, narrated
//    subtext and pauses. Advisory: they never fail the check.
//
// `npm run style`. ALL=1 lists every flag; RULE=<id> limits the report to one
// rule; FILE=<substring> to some files.
//
// Not flagged as style:
// - initials ("M. H.", "J. Plaice"): a single capital and a full stop doesn't end a sentence;
// - spelled-out numbers ("two hundred and eighty"): read as one word, so their "and" isn't a list or a tail;
// - a line marked as a character's deliberate voice, with `// style: voice` at its end or on the line
//   above. Use it only for speech whose short sentences are how that character talks, never for narration.
//   (The marker never excuses a banned term.)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { BANNED } from './plain-words';

function walk(dir: string, ext: RegExp): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, ext));
    else if (ext.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

const FILES = [
  ...walk('src/engine/data', /\.ts$/),
  ...walk('src/engine/story', /\.ts$/),
  'src/engine/missions/narrative.ts',
  ...walk('src/engine/expeditions/data', /\.ts$/),
  'src/engine/expeditions/dive.ts',
  'src/engine/people/legends.ts',
  'src/engine/rivals/war.ts',
  'src/engine/rivals/rival.ts',
  'src/engine/core/turn.ts',
  'src/engine/politics/council.ts',
  'src/engine/politics/answer.ts',
  'src/engine/economy/board.ts',
  ...walk('src/ui', /\.tsx?$/),
  'src/App.tsx',
].filter((f) => !/registry\.ts$|\/types\.ts$/.test(f));

// Every file with player-facing text, for the banned-term check: all of src/
// except tests, types and the fact registry (whose meanings are for writers).
const BANNED_FILES = [...walk('src', /\.tsx?$/)].filter((f) => !/core\/types\.ts$|data\/facts\.ts$|data\/registry\.ts$|ui\/kit\/icons\.tsx$/.test(f));

type Test = { test: (s: string) => boolean };

// A sentence ends at . ! or ? (and a closing quote), unless the full stop follows a lone capital (an
// initial) or the next word starts lowercase (a dialogue tag: "Abner Crewe!" he says.).
// Pieces with no letters, such as a quote mark left over from a string split across lines, are dropped.
const sentences = (s: string) =>
  s
    .replace(/^['"`]|['"`]$/g, '')
    .split(/(?<!(?:^|[\s.(“"'])[A-Z]\.)(?<=[.!?]["'”]?)\s+(?![a-z])/)
    .filter((x) => /[A-Za-z]/.test(x));

// "two hundred and eighty", "a hundred", "twenty-five": a number in words is one word to the rules.
const UNITS = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen';
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety';
const SMALL = `(?:(?:${TENS})(?:-(?:${UNITS}))?|${UNITS})`;
const NUMBER_WORDS = new RegExp(`\\b(?:${SMALL}|a) (?:hundred|thousand)(?: and ${SMALL})?\\b`, 'gi');
const plainNumbers = (s: string) => s.replace(NUMBER_WORDS, (m) => (/^[A-Z]/.test(m) ? 'Many' : 'many'));

const RULES: { id: string; why: string; re: RegExp | Test }[] = [
  // --- plain-writing rules (owner, 2026-11-29) ---
  {
    id: 'negation',
    why: 'Negation used to describe something ("does not wait", "nobody", "never"). Say what happens. Keep only when the fact itself is negative.',
    re: /\b(does not|doesn't|did not|didn't|do not|nobody|no one|never|not a|not an)\b/i,
  },
  {
    id: 'and-tail',
    why: 'Sentence ending in a short ", and ..." tail. One idea per sentence; cut the tail or give it its own sentence.',
    re: { test: (s: string) => !/[+−]\d|Success:|Failure:/.test(s) && /, and (?:\S+ ){0,4}\S+[.!?]["']?(?:\s|$|['"`])/i.test(s) },
  },
  {
    id: 'subtext',
    why: 'Narrated subtext or character commentary ("the kind of", "the way a clerk...", "as if"). Give the line and let it stand.',
    re: /\bthe kind of\b|\bthe way an? \b|\bas if\b|\bas though\b|means something else|which is worse|doesn't blink|without blinking|and means it|\bshe means\b|\bhe means\b/i,
  },
  {
    id: 'pause-beat',
    why: 'Pauses and beats ("a beat", "for a long moment", "straight away").',
    re: /\bA pause\b|\ba beat\b|for a long moment|for a moment|straight away|right away|\bthen nods\b|\blets the\b[^.]{0,20}\bsit\b/i,
  },
  {
    id: 'and-chain',
    why: 'Sentence with three or more "and"s chained together. Split it.',
    re: { test: (s: string) => sentences(s).some((x) => (x.match(/\band\b/gi) ?? []).length >= 3) },
  },
  // --- older rules ---
  { id: 'triad', why: 'Lists of exactly three for rhythm. Vary: one, two, or four, or no list.', re: /\b[\w'-]+(?: [\w'-]+){0,2}, [\w'-]+(?: [\w'-]+){0,2},? and [\w'-]+(?: [\w'-]+){0,2}[.!?]/ },
  { id: 'manner-adverb', why: 'Stock manner adverbs on dialogue tags.', re: /\b(pleasantly|thinly|kindly|dryly|wryly|softly|quietly)\b/i },
  { id: 'simile', why: 'Similes. Keep one in a scene at most, and make it specific to the speaker.', re: /\blike a\b/i },
  { id: 'aphorism', why: 'Closing on a neat moral or maxim.', re: /\b(always|only|every|nothing|everyone)\b[^.]{0,40}\.\s*$|is the only [a-z]+ that/i },
  { id: 'not-but', why: '"Not X, but Y" / "X, not Y" reversals.', re: /\bnot [^.,]{1,30}, but\b|, not [a-z]+\b[.]/i },
  { id: 'quotable', why: 'Dialogue that sounds like a line written to be quoted.', re: /"[^"]{0,60}\b(the ledger|the realm|the bank)\b[^"]{0,40}(always|never|wins|remembers)/i },
  {
    id: 'fragments',
    why: 'Clipped fragments in a row for punch. Use complete sentences of varied length.',
    // two or more consecutive sentences of three words or fewer
    re: {
      test: (s: string) => {
        // cost and effect summaries are meant to be terse
        if (/[+−-]\d|\d+%|\bcheck\b|Unlocks|standing/i.test(s)) return false;
        let run = 0;
        for (const x of sentences(s)) {
          run = x.trim().split(/\s+/).length <= 3 ? run + 1 : 0;
          if (run >= 2) return true;
        }
        return false;
      },
    },
  },
];

// Looks like prose: has a space and a letter, and isn't a class name, key or path.
const prose = (s: string) =>
  /[A-Za-z]{2,} [a-z]+ [a-z]+/.test(s) && !/\?\? ['"`]|\? ['"`]|=\{|=>|className|aria-|\bx-[a-z]|^['"`][\w-]+(?: [\w-]+)*['"`]$/.test(s);

/** A line marked `// style: voice`, at its end or on the line above: a character's own way of speaking. */
const VOICE = /\/\/\s*style:\s*voice\b/;
const voice = (lines: string[], i: number) => VOICE.test(lines[i]) || (i > 0 && /^\s*\/\/\s*style:\s*voice\b/.test(lines[i - 1]));

// Self-check: the exemptions above must not hide real flags. Fails the run if they drift.
const flags = (t: string) => RULES.filter((r) => r.re.test(plainNumbers(t))).map((r) => r.id);
const expect = (t: string, rule: string, want: boolean) => {
  if (flags(t).includes(rule) !== want) throw new Error(`style-lint self-check: ${JSON.stringify(t)} should ${want ? '' : 'not '}be flagged ${rule}`);
};
expect("'With compliments on the progress. M. H.'", 'fragments', false);
expect("'\"Abner Crewe!\" he says. \"I stood next to that man for years.\"'", 'fragments', false);
expect("'\"All right, two hundred and eighty. Please keep it quiet.\"'", 'triad', false);
expect("'Good. Fine. The squad leaves at dawn.'", 'fragments', true);
expect("'He stops. A pause. Then he leaves the hall.'", 'fragments', true);
expect("'They took iron, timber and leather.'", 'triad', true);
expect("'Two hundred silver is gone, and it hurts.'", 'and-tail', true);

// Expedition and dive text belongs to a separate pass; count it apart.
const area = (f: string) => (/expeditions\/|missions\/narrative/.test(f) ? 'expeditions' : 'story+ui');
const byArea: Record<string, number> = {};
let total = 0;
const byRule: Record<string, number> = {};
const samples: Record<string, string[]> = {};
const only = process.env.RULE;
const fileFilter = process.env.FILE;
for (const f of FILES) {
  if (fileFilter && !f.includes(fileFilter)) continue;
  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // comments
    if (/^\s*import\b/.test(line)) return;
    // string literals, plus JSX text in .tsx files
    const strings = (line.match(/(['"`])(?:\\.|(?!\1).){12,}\1/g) ?? []).filter((s) => /\s/.test(s) && prose(s));
    // JSX text: skip what is really code between tags, such as a ternary (`(x ? <`)
    if (f.endsWith('.tsx')) for (const m of line.matchAll(/>([^<>{}]{12,})</g)) if (!/ \? |&&|\(\w+\.\w+/.test(m[1])) strings.push(`>${m[1]}<`);
    if (voice(lines, i)) return;
    for (const raw of strings) {
      const s = plainNumbers(raw);
      // an accessibility label is terse on purpose: it names a control, so short pieces are fine there
      const label = /aria-label=\{?\s*$/.test(line.slice(0, Math.max(0, line.indexOf(raw))));
      for (const r of RULES) {
        if (only && r.id !== only) continue;
        if (label && r.id === 'fragments') continue;
        if (r.re.test(s)) {
          total++;
          byArea[area(f)] = (byArea[area(f)] ?? 0) + 1;
          byRule[r.id] = (byRule[r.id] ?? 0) + 1;
          (samples[r.id] ??= []).length < (process.env.ALL ? 9999 : 4) && samples[r.id].push(`${f}:${i + 1}  ${raw.slice(1, 110)}`);
        }
      }
    }
  });
}
// --- banned terms: these fail the check ---
const bannedHits: string[] = [];
for (const f of BANNED_FILES) {
  if (fileFilter && !f.includes(fileFilter)) continue;
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line) || /^\s*import\b/.test(line)) return;
      if (/\/\/\s*plain-words: allow\b/.test(line)) return;
      const code = line.replace(/\/\/.*$/, (c) => (/['"`]/.test(c) ? c : '')); // drop a trailing comment
      const strings = (code.match(/(['"`])(?:\\.|(?!\1).)*?\1/g) ?? []).filter((x) => /[A-Za-z]+\s+[A-Za-z]{2,}|[A-Za-z]{2,}\s+[A-Za-z]/.test(x) || /^['"`][A-Z][a-z]+s?['"`]$/.test(x)); // prose, or a capitalized display name ("Draughts"); lowercase single words are ids
      if (f.endsWith('.tsx')) for (const m of code.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) strings.push(`>${m[1]}<`);
      for (const raw of strings) {
        const str = raw.replace(/\$\{[^}]*\}/g, '{…}'); // template code is not prose
        for (const b of BANNED) {
          const m = b.re.exec(str);
          if (m) bannedHits.push(`${f}:${i + 1}  [${b.id}] "${m[0]}" → ${b.use}  ·  ${str.slice(1, 90)}`);
        }
      }
    });
}

console.log(`Style flags: ${total} (${Object.entries(byArea).map(([a, n]) => `${a} ${n}`).join(', ')})\n`);
for (const r of RULES) {
  if (!byRule[r.id]) continue;
  console.log(`${r.id} ×${byRule[r.id]}: ${r.why}`);
  for (const s of samples[r.id]) console.log(`   ${s}`);
}

console.log(`\nBanned terms in player text: ${bannedHits.length}${bannedHits.length ? ' (these fail the check; see docs/plan/DECISIONS.md)' : ''}`);
for (const h of bannedHits) console.log(`   ${h}`);
if (bannedHits.length) process.exitCode = 1;
