// Writes docs/playtest/act2-2-samples.md: every Act II part A scene (31–37) with its text and
// choices as the player sees them, rendered from the scene definitions for each set of earlier
// facts that changes the text. For the owner to read on a phone. Run: npx vite-node scripts/act2-samples.ts
import { writeFileSync } from 'node:fs';
import { newGame, type GameState } from '../src/engine';
import { ACT2_STORY, ACT2_CONTRACTS } from '../src/engine/data/act2-scenes';
import type { EventDef } from '../src/engine/data/events';
import type { EventChoice } from '../src/engine/core/types';

type Case = { label: string; facts?: string[]; backer?: string; set?: (s: GameState) => void; node?: string };

const CASES: Record<string, Case[]> = {
  fenn_numbers: [
    { label: 'After the guild delivered the silver and took a seat at the Treasury table', facts: ['silver_delivered', 'fenn_ally'] },
    { label: 'After the silver was lost', facts: ['silver_lost'] },
    { label: 'After the guild turned the commission down (the Hobbs carried it)', facts: ['silver_declined'] },
    { label: 'Asking "Which answer do you lean toward?", after the silver was lost', facts: ['silver_lost', 'fenn_q_lean'], node: 'lean' },
    { label: 'The same question, the silver delivered, Coin Trust 45 or more', facts: ['silver_delivered', 'fenn_q_lean'], set: (s) => (s.clocks.cointrust = 50), node: 'lean' },
    { label: 'The same question, the silver delivered, Coin Trust below 45', facts: ['silver_delivered', 'fenn_q_lean'], set: (s) => (s.clocks.cointrust = 40), node: 'lean' },
  ],
  vorn_treaty: [
    { label: 'Version A: Vorn let slip the bank wants to write the next treaty', facts: ['vorn_slip'] },
    { label: 'Version A, after the guild told Fenn the bank\'s aim', facts: ['vorn_slip', 'fenn_stakes'] },
    { label: 'Version A, after the bank paid 200 silver of the loan (the first call)', facts: ['vorn_slip', 'bank_paid_loan'] },
    { label: 'Version B: the guild takes bank work, no slip', facts: ['ostranders_open'] },
    { label: 'Version B, after the bank paid 200 silver of the loan (the first call)', facts: ['ostranders_open', 'bank_paid_loan'] },
  ],
  marta_succession: [
    { label: 'Isbet alive, no deals with either daughter', facts: [] },
    { label: 'After Isbet\'s private split of the river work, with the Hobbs\' share sold', facts: ['isbet_pact', 'hobbs_share'] },
    { label: 'After the guild told Marta about Isbet\'s offer', facts: ['isbet_betrayed'] },
    { label: 'Isbet dead (killed in a guild war)', facts: [], set: (s) => (s.npcs.isbet.status = 'dead') },
  ],
  vets_muster: [
    { label: 'After the ledger and the pensions paid', backer: 'veterans', facts: ['vets_books', 'vets_pensions_paid'] },
    { label: 'After the promised share, then refusing to pay it', backer: 'veterans', facts: ['vets_share', 'vets_owed'] },
    { label: 'After "the guild is yours to run", then paying back the 80', backer: 'veterans', facts: ['vets_shut'] },
    { label: 'After "the guild is yours to run", then refusing the 80', backer: 'veterans', facts: ['vets_shut', 'vets_owed'] },
  ],
  orme_votes: [
    { label: 'After first call and a good half year', backer: 'merchant', facts: ['orme_first_call'] },
    { label: 'After the guild told the Council about the treaty', backer: 'merchant', facts: ['orme_fair', 'treaty_exposed'] },
    { label: 'After promising Vorn the sale', backer: 'merchant', facts: ['orme_fair', 'vorn_carry'] },
    { label: 'After refusing Orme (the license bought him nothing)', backer: 'merchant', facts: ['orme_refused'] },
  ],
  coop_fund: [
    { label: 'After standing in the collectors\' way', backer: 'coop', facts: ['coop_stood'] },
    { label: 'After calling the co-op\'s money a gift', backer: 'coop', facts: ['coop_snub', 'coop_stayed_out'] },
    { label: 'After repaying 30 and staying out', backer: 'coop', facts: ['coop_repaid', 'coop_stayed_out'] },
  ],
  college_penny: [
    { label: 'After paying for Mirela\'s tests', backer: 'college', facts: ['college_tests'] },
    { label: 'After she brewed for the guild', backer: 'college', facts: ['college_brew'] },
  ],
};

const txt = (t: EventDef['text'], s: GameState) => (typeof t === 'function' ? t(s) : t);
const shown = (cs: EventChoice[], s: GameState) => cs.filter((c) => (!c.ifFlag || s.flags[c.ifFlag]) && (!c.ifNotFlag || !s.flags[c.ifNotFlag]));

function render(def: EventDef, s: GameState, node?: string): string[] {
  const src = node ? def.nodes![node] : def;
  const L: string[] = [];
  if (src.speaker) L.push(`*${src.speaker}*`, '');
  for (const p of txt(src.text, s).split('\n\n')) L.push(`> ${p}`, '>');
  L.pop();
  L.push('');
  for (const c of shown(typeof src.choices === 'function' ? src.choices(s) : src.choices, s)) {
    L.push(`- **${c.label}**${c.detail ? ` — ${c.detail}` : ''}`);
    if (c.resultText) L.push(`  - ${c.check ? 'Success: ' : ''}${c.resultText}`);
    else if (c.next) L.push(`  - (Fenn answers; see the question's own sample below.)`);
  }
  return L;
}

const L: string[] = [
  "# Act II, part A: the Crown's numbers — samples",
  '',
  'Every scene of act2-2 (v0.21.1) as the player sees it: the title, who speaks, the text, and each choice with its detail line and result. Each scene is shown once per set of earlier choices that changes what it says. Generated by `npx vite-node scripts/act2-samples.ts` from the scene definitions, so it matches the game.',
  '',
  'Scenes 31–33 are main story beats (weeks 30–46). Scenes 34–37 are the backers\' second beats: each fires only in its own backer\'s campaign, in a week no main beat wants (weeks 40–56).',
  '',
];
for (const def of ACT2_STORY) {
  L.push(`## ${def.title} (\`${def.id}\`)`, '', `Weeks ${def.window![0]}–${def.window![1]}${def.minor ? ', minor beat' : ''}.`, '');
  for (const c of CASES[def.id] ?? [{ label: '' }]) {
    const s = newGame(31);
    s.week = def.window![0];
    s.pendingEvents = [];
    if (c.backer) s.start = { ...s.start!, backer: c.backer as never };
    for (const f of c.facts ?? []) (s.flags as Record<string, boolean>)[f] = true;
    c.set?.(s);
    if (c.label) L.push(`### ${c.label}`, '');
    L.push(...render(def, s, c.node), '');
  }
}
L.push('## The story contract', '');
for (const t of ACT2_CONTRACTS) {
  L.push(`### ${t.titles[0]} (\`${t.id}\`)`, '', `> ${t.description}`, '');
  L.push(`Threat ${t.threat[0]}, ${t.regions[0]}, pays ${t.baseReward} silver. Steps: ${t.phases.map((p) => `*${p.name}* (${p.text})`).join('; ')}.`, '');
  L.push(`- Done: \`${t.successFlag}\`. Failed: \`${t.failFlag}\`. Never sent: \`${t.expireFlags?.join(', ')}\`, and the player reads **${t.expire?.title}.** ${t.expire?.text}`, '');
}
writeFileSync('docs/playtest/act2-2-samples.md', L.join('\n'));
console.log(`wrote docs/playtest/act2-2-samples.md (${L.length} lines)`);
