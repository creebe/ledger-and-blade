// Writes docs/playtest/act2-3-samples.md: every Act II part B scene (38, 40, 41, 42 and 44) with its
// text and choices as the player sees them, rendered from the scene definitions for each set of earlier
// facts that changes the text, plus the Answer's posting and the vote's result. For the owner to read on
// a phone. Run: npx vite-node scripts/act2-council-samples.ts
import { writeFileSync } from 'node:fs';
import { applyEventEffect, declareAnswer, lobbyAnswer, newGame, postAnswer, resolveAnswer, type GameState } from '../src/engine';
import { ACT2_COUNCIL_STORY, ACT2_COUNCIL_CONTRACTS, ANSWER_VOTE } from '../src/engine/data/act2-council';
import type { EventDef } from '../src/engine/data/events';
import type { AnswerId, EventChoice } from '../src/engine/core/types';

type Case = { label: string; facts?: string[]; backer?: string; set?: (s: GameState) => void };

/** The Answer posted in week 67 and the guild's declared answer, for the braid's samples (week 72). */
const atVote = (a: AnswerId | undefined, lobby: string[] = []) => (s: GameState) => {
  s.week = 67;
  postAnswer(s);
  if (a) declareAnswer(s, a);
  for (const h of lobby) {
    lobbyAnswer(s, h as never);
    s.week += 1;
  }
  s.week = 72;
};

const CASES: Record<string, Case[]> = {
  fourteen_split: [
    { label: 'Version A, Lady Aske: the guild saved her family silver last year', facts: ['met_fourteen', 'aske_plate_saved'] },
    { label: 'Version A: the silver was lost on the road', facts: ['met_fourteen', 'aske_plate_lost'] },
    { label: 'Version A: the guild stayed out of the silver', facts: ['met_fourteen'] },
    { label: 'Version B, Lord Ferrers: the guild told the bank\'s assessors about the silver', facts: ['met_fourteen', 'aske_betrayed'] },
  ],
  coster_votes: [
    { label: 'Wool merchant\'s start: Orme brings the proof', backer: 'merchant' },
    { label: 'Wool merchant\'s start, after Orme bought the lender\'s votes for the guild', backer: 'merchant', facts: ['orme_votes_bought'] },
    { label: 'Another start, after the guild buys through Pask\'s market', backer: 'veterans', facts: ['pask_deal'] },
    { label: 'Another start, no deal with Pask: a clerk from the lender', backer: 'coop' },
    { label: 'The clerk, after the guild used Coster\'s page from the river strongbox (and holds it)', backer: 'coop', facts: ['coster_ledger', 'coster_squeezed'] },
    { label: 'The clerk, after the audit passed in the spring (leaving Coster no longer closes the tax)', backer: 'coop', facts: ['seat_audit_passed'] },
  ],
  dagny_strike: [
    { label: 'Dagny is a friend (the guild fed the bread riot), Ansel freed', facts: ['met_dagny', 'dagny_friend', 'ansel_freed'] },
    { label: 'The co-op\'s start: the guild paid into the strike fund and lent the hall', backer: 'coop', facts: ['met_dagny', 'coop_fund_paid', 'coop_hall'] },
    { label: 'After the guild refused to help with Ansel (cold)', facts: ['met_dagny', 'dagny_refused', 'ansel_lost'] },
    { label: 'Under the Act Against Strikes, with Coster left selling the lender\'s votes', facts: ['met_dagny', 'coster_left'], set: (s) => s.council.active.push({ id: 'combination_act', untilWeek: 72 }) },
    { label: 'A guild that never met Dagny', facts: [], set: (s) => delete s.flags.met_dagny },
  ],
  fenn_choice: [
    { label: 'Version A, Fenn trusts the guild (told him the bank\'s aim, delivered the silver); Coin Trust 50', facts: ['fenn_stakes', 'silver_delivered'], set: (s) => (s.clocks.cointrust = 50) },
    { label: 'Version A, after asking his lean last autumn, and after promising Vorn the sale', facts: ['fenn_stakes', 'silver_delivered', 'fenn_q_lean', 'vorn_carry'], set: (s) => (s.clocks.cointrust = 50) },
    { label: 'Version A, after the Fourteen bought the bank\'s seats and the guild joined the strike', facts: ['fenn_stakes', 'silver_delivered', 'strike_joined'], set: (s) => { s.clocks.cointrust = 40; s.council.seats = { exchequer: 3, weighhouse: 2, fourteen: 2, lowertown: 2 }; } },
    { label: 'Version B, Fenn doesn\'t trust the guild enough; the silver was lost', facts: ['silver_lost', 'fenn_q_lean'] },
    { label: 'Version B: Coin Trust below 45, the co-op\'s strike fund paid', facts: ['coop_fund_paid'], set: (s) => (s.clocks.cointrust = 40) },
    { label: 'Version B: Coin Trust below 45', facts: [], set: (s) => (s.clocks.cointrust = 40) },
  ],
  answer_vote: [
    { label: 'The guild backs thinner pennies; Dagny and Brune are friends; nothing else built', facts: ['dagny_friend', 'salts_delivered'], set: atVote('debase') },
    { label: 'The guild backs the household tax; Coster left selling; Brune and Vorn\'s words to hand', facts: ['coster_left', 'salts_delivered', 'vorn_slip', 'vorn_refused'], set: atVote('tax', ['exchequer', 'exchequer', 'exchequer']) },
    { label: 'The guild backs stopping payment; the Fourteen hold the bank\'s seats; Fenn leans toward selling', facts: ['seats_bought', 'silver_lost'], set: (s) => { s.council.seats = { exchequer: 3, weighhouse: 2, fourteen: 2, lowertown: 2 }; atVote('default')(s); } },
    { label: 'The guild backs selling (the promise to Vorn kept)', facts: ['vorn_carry', 'dagny_friend', 'salts_delivered'], set: atVote('sell') },
    { label: 'The guild backed no answer; Brune and Vorn\'s words to hand', facts: ['salts_delivered', 'vorn_slip'], set: atVote(undefined) },
    { label: 'The guild joined the strike and backs thinner pennies: no move would change a vote', facts: ['strike_joined'], set: atVote('debase') },
  ],
};

const txt = (t: EventDef['text'], s: GameState) => (typeof t === 'function' ? t(s) : t);
const shown = (cs: EventChoice[], s: GameState) => cs.filter((c) => (!c.ifFlag || s.flags[c.ifFlag]) && (!c.ifNotFlag || !s.flags[c.ifNotFlag]));

function render(def: EventDef, s: GameState): string[] {
  const L: string[] = [];
  if (def.speaker) L.push(`*${def.speaker}*`, '');
  for (const p of txt(def.text, s).split('\n\n')) L.push(`> ${p}`, '>');
  L.pop();
  L.push('');
  for (const c of shown(typeof def.choices === 'function' ? def.choices(s) : def.choices, s)) {
    L.push(`- **${c.label}**${c.detail ? ` — ${c.detail}` : ''}`);
    if (c.resultText) L.push(`  - ${c.resultText}`);
  }
  return L;
}

function fresh(week: number, c: Case): GameState {
  const s = newGame(31);
  s.week = week;
  s.pendingEvents = [];
  s.crowns = 1000;
  s.influence = 20;
  s.rivals.hobbs.active = false;
  for (const f of ['met_dagny', 'dagny_friend', 'dagny_contact', 'ansel_freed', 'salts_delivered', 'vorn_slip', 'vorn_q_want', 'silver_delivered', 'silver_lost', 'silver_declined', 'silver_abandoned', 'fenn_stakes', 'fenn_ally', 'aske_plate_saved', 'aske_plate_lost', 'aske_betrayed', 'pask_deal', 'coster_ledger', 'tapestry_lost', 'tapestry_sold', 'tapestry_bought'])
    delete (s.flags as Record<string, boolean>)[f];
  s.flags.met_dagny = true;
  if (c.backer) s.start = { ...s.start!, backer: c.backer as never };
  for (const f of c.facts ?? []) (s.flags as Record<string, boolean>)[f] = true;
  c.set?.(s);
  return s;
}

const L: string[] = [
  '# Act II, part B: the Council — samples',
  '',
  'Every scene of act2-3 (v0.21.2) as the player sees it: the title, who speaks, the text, and each choice with its detail line and result. Each scene is shown once per set of earlier choices that changes what it says. Generated by `npx vite-node scripts/act2-council-samples.ts` from the scene definitions, so it matches the game. Numbers in the text (the count, Fenn\'s lean) come from the state each sample sets up.',
  '',
  "Scenes 38–42 are main story beats (weeks 50–66). Scene 44, *The Crown's Answer*, is the act's braid: it comes in the week of the vote (week 72), outside the one-beat-a-week rule, and offers only the moves that would change a seat's vote.",
  '',
];
for (const def of [...ACT2_COUNCIL_STORY, ANSWER_VOTE]) {
  const w = def.window;
  L.push(`## ${def.title} (\`${def.id}\`)`, '', w ? `Weeks ${w[0]}–${w[1]}.` : 'Week 72, the week of the vote.', '');
  for (const c of CASES[def.id] ?? [{ label: '' }]) {
    const s = fresh(w ? w[0] : 60, c);
    if (c.label) L.push(`### ${c.label}`, '');
    L.push(...render(def, s), '');
  }
}

L.push('## The story contract', '');
for (const t of ACT2_COUNCIL_CONTRACTS) {
  L.push(`### ${t.titles[0]} (\`${t.id}\`)`, '', `> ${t.description}`, '');
  L.push(`Threat ${t.threat[0]}, ${t.regions[0]}, pays ${t.baseReward} silver. Steps: ${t.phases.map((p) => `*${p.name}* (${p.text})`).join('; ')}.`, '');
  L.push(`- Done: \`${t.successFlag}\`: Ostrander's two Council seats pass to the Fourteen, Fourteen +12, Ostrander's −10, Aske +15. Failed: \`${t.failFlag}\`: Fourteen −6, Aske −10. Never sent: \`${t.expireFlags?.join(', ')}\`, Fourteen −6, Aske −10, and the player reads **${t.expire?.title}.** ${t.expire?.text}`, '');
}

L.push("## The Answer is posted (week 67)", '', "The dispatch the guild reads when the Council posts the Crown's Answer. This sample: Coster left selling the lender's votes, the guild stood on the picket, Fenn took the guild's advice to put less silver in the penny.", '');
{
  const s = fresh(67, { label: '', facts: ['coster_left', 'strike_joined', 'advice_debase'] });
  s.rivals.hobbs.active = true;
  postAnswer(s);
  for (const l of s.dispatches.at(-1)!.body) L.push(`> ${l}`, '>');
  L.pop();
  L.push('');
}
L.push("## The vote (end of week 72)", '', 'The result dispatch. This sample: the guild backed thinner pennies, and Dagny filled the gallery.', '');
{
  const s = fresh(60, { label: '', facts: ['dagny_friend'], set: atVote('debase') });
  const c = (ANSWER_VOTE.choices as (s: GameState) => EventChoice[])(s).find((x) => x.effects.flag === 'gallery_porters')!;
  applyEventEffect(s, c.effects, { uid: 'x', defId: 'answer_vote', title: '', text: '', choices: [], week: 72 }, []);
  resolveAnswer(s);
  for (const l of s.dispatches.at(-1)!.body) L.push(`> ${l}`, '>');
  L.pop();
  L.push('');
}
writeFileSync('docs/playtest/act2-3-samples.md', L.join('\n'));
console.log(`wrote docs/playtest/act2-3-samples.md (${L.length} lines)`);
