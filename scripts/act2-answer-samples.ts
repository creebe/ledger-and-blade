// Writes docs/playtest/act2-4-samples.md: every Act II part C scene (45–52) with its text and choices
// as the player sees them, rendered from the scene definitions for each set of earlier facts that
// changes the text, plus the Holding Aske contract, the vote's note from Vorn when the promise was kept,
// the week-110 dispatch, and the act2-3 scenes whose text changed here. For the owner to read on a phone.
// Run: npx vite-node scripts/act2-answer-samples.ts
import { writeFileSync } from 'node:fs';
import { declareAnswer, newGame, postAnswer, resolveAnswer, type GameState } from '../src/engine';
import { ACT2_ANSWER_STORY, ACT2_ANSWER_CONTRACTS } from '../src/engine/data/act2-answer';
import { ACT2_COUNCIL_STORY } from '../src/engine/data/act2-council';
import { answerAftermath, PENNY_TRUTH_WEEK } from '../src/engine/politics/aftermath';
import type { EventDef } from '../src/engine/data/events';
import type { AnswerId, EventChoice } from '../src/engine/core/types';

type Case = { label: string; facts?: string[]; backer?: string; set?: (s: GameState) => void };

const CASES: Record<string, Case[]> = {
  chain_house_sold: [
    { label: 'The sale passed; Hobb & Daughters still work', facts: ['answer_sell'], set: (s) => (s.rivals.hobbs.active = true) },
    { label: 'The guild kept its promise to Vorn to back the sale', facts: ['answer_sell', 'vorn_carry'], set: (s) => (s.rivals.hobbs.active = true) },
    { label: "The guild read Vorn's words into the record at the vote; the Hobbs' firm has closed", facts: ['answer_sell', 'vorn_words_read'] },
  ],
  aske_foreclosure: [
    { label: 'Version A, Lady Aske: the guild backed Lord Ferrers at the families\' meeting', facts: ['answer_sell', 'met_fourteen', 'fourteen_ferrers'] },
    { label: 'Version A: the seat money never reached Quay Street', facts: ['answer_sell', 'met_fourteen', 'seat_silver_lost'] },
    { label: 'Version A: the guild stayed out of the families\' business', facts: ['answer_sell', 'met_fourteen', 'fourteen_out'] },
    { label: 'Version B, Lord Ferrers: the guild told the bank\'s assessors about her silver, and backed Ferrers', facts: ['answer_sell', 'met_fourteen', 'aske_betrayed', 'fourteen_ferrers'] },
    { label: 'Version B: the guild told the assessors, and said no to Ferrers', facts: ['answer_sell', 'met_fourteen', 'aske_betrayed', 'fourteen_out'] },
  ],
  almoner_seat: [
    { label: 'The household tax passed; the guild brought the fever salts home', facts: ['answer_tax', 'met_oda', 'salts_delivered'] },
    { label: 'The salts failed', facts: ['answer_tax', 'met_oda', 'salts_failed'] },
  ],
  levy_riot: [
    { label: 'Unrest 62: Dagny comes, after the guild stood on the picket', facts: ['answer_tax', 'met_dagny', 'strike_joined'], set: (s) => (s.clocks.unrest = 62) },
    { label: 'Unrest 62: Dagny comes, after the guild left Ansel to the galleys', facts: ['answer_tax', 'met_dagny', 'dagny_refused', 'strike_out'], set: (s) => (s.clocks.unrest = 62) },
    { label: 'Unrest 62, after the guild broke the strike (Dagny no longer deals with it)', facts: ['answer_tax', 'met_dagny', 'strike_broken'], set: (s) => (s.clocks.unrest = 62) },
    { label: 'Unrest 50: the tax is being paid (a report)', facts: ['answer_tax'], set: (s) => (s.clocks.unrest = 50) },
  ],
  plaice_penny: [
    { label: 'Thinner pennies passed; Plaice is alive', facts: ['answer_debase', 'assay_active'] },
    { label: "The guild kept Mirela Dask's figures (the Arcanists' start)", backer: 'college', facts: ['answer_debase', 'assay_active', 'penny_proof'] },
    { label: 'Plaice died in a guild war: the new Master Assayer (a report)', facts: ['answer_debase', 'assay_active'], set: (s) => (s.npcs.plaice.status = 'dead') },
  ],
  scales_fight: [
    { label: 'Coster is still master of the city scales, and the guild owns his votes; Plaice published', facts: ['answer_debase', 'coster_owned', 'penny_published'] },
    { label: "Wool merchant's start, Coster gone: Orme; the guild sold the weights to the lender", backer: 'merchant', facts: ['answer_debase', 'coster_ruined', 'penny_sold_lender'], set: (s) => (s.npcs.coster.status = 'gone') },
    { label: 'Another start, Coster gone: Alderman Joan Pruitt; Plaice is waiting until next summer', backer: 'coop', facts: ['answer_debase', 'coster_exposed', 'penny_delayed'], set: (s) => (s.npcs.coster.status = 'gone') },
  ],
  notice_of_collection: [
    { label: 'The Crown stopped paying', facts: ['answer_default'] },
    { label: 'The guild kept its promise to Vorn to back the sale', facts: ['answer_default', 'vorn_carry'] },
    { label: "The guild refused the bank's first call after the bank paid 200 of its loan", facts: ['answer_default', 'first_call_refused', 'vorn_declined'] },
    { label: "The guild read Vorn's words into the record", facts: ['answer_default', 'vorn_words_read'] },
  ],
  seats_walk: [
    { label: 'Ostrander\'s holds its two seats; the guild has met the Fourteen', facts: ['answer_default', 'met_fourteen'] },
    { label: 'The guild never met the Fourteen, and has 2 Influence', facts: ['answer_default'], set: (s) => (s.influence = 2) },
  ],
};

const CHANGED: Record<string, Case[]> = {
  fourteen_split: [{ label: 'Version A: the guild took the Aske silver job and never sent anyone (new: aske_plate_lapsed)', facts: ['met_fourteen', 'aske_plate_lost', 'aske_plate_lapsed'] }],
  coster_votes: [{ label: "Wool merchant's start, after Orme bought the lender's votes (Leave it now costs a lobby step)", backer: 'merchant', facts: ['orme_votes_bought'] }],
  fenn_choice: [
    { label: "Version B, Fenn doesn't trust the guild enough; Coin Trust 40 (his lean is settled here now)", facts: [], set: (s) => (s.clocks.cointrust = 40) },
    { label: 'Version A, Fenn trusts the guild; Coin Trust 50', facts: ['fenn_stakes', 'silver_delivered'], set: (s) => (s.clocks.cointrust = 50) },
  ],
};

const txt = (t: EventDef['text'], s: GameState) => (typeof t === 'function' ? t(s) : t);

function render(def: EventDef, s: GameState): string[] {
  const L: string[] = [];
  if (def.speaker) L.push(`*${def.speaker}*`, '');
  for (const p of txt(def.text, s).split('\n\n')) L.push(`> ${p}`, '>');
  L.pop();
  L.push('');
  for (const c of (typeof def.choices === 'function' ? def.choices(s) : def.choices) as EventChoice[]) {
    L.push(`- **${c.label}**${c.detail ? ` — ${c.detail}` : ''}`);
    if (c.resultText) L.push(`  - ${c.check ? 'Passed: ' : ''}${c.resultText}`);
    if (c.failText) L.push(`  - Failed: ${c.failText}`);
  }
  return L;
}

function fresh(week: number, c: Case): GameState {
  const s = newGame(31);
  s.week = week;
  s.pendingEvents = [];
  s.crowns = 1000;
  s.influence = 20;
  s.supplies = 60;
  s.rivals.hobbs.active = false;
  for (const f of ['met_dagny', 'dagny_friend', 'dagny_contact', 'dagny_refused', 'ansel_freed', 'ansel_lost', 'salts_delivered', 'salts_failed', 'vorn_slip', 'vorn_q_want', 'silver_delivered', 'silver_lost', 'silver_declined', 'silver_abandoned', 'fenn_stakes', 'fenn_ally', 'aske_plate_saved', 'aske_plate_lost', 'aske_betrayed', 'pask_deal', 'coster_ledger', 'tapestry_lost', 'tapestry_sold', 'tapestry_bought', 'met_fourteen', 'met_oda'])
    delete (s.flags as Record<string, boolean>)[f];
  if (c.backer) s.start = { ...s.start!, backer: c.backer as never };
  for (const f of c.facts ?? []) (s.flags as Record<string, boolean>)[f] = true;
  c.set?.(s);
  return s;
}

const L: string[] = [
  '# Act II, part C: the Answer — samples',
  '',
  'Every scene of act2-4 (v0.21.3) as the player sees it: the title, who speaks, the text, and each choice with its detail line and result. Each scene is shown once per set of earlier choices that changes what it says. Generated by `npx vite-node scripts/act2-answer-samples.ts` from the scene definitions, so it matches the game.',
  '',
  "Each answer the Council can give the bank has two scenes, and they fire only on that answer: the sale (45, 46), the household tax (47, 48), thinner pennies (49, 50) and stopping payment (51, 52). All are main story beats in weeks 74–92 of year two (autumn is weeks 73–84, winter 85–96).",
  '',
];
const GROUPS: [AnswerId, string][] = [['sell', 'If the Council sold what the Crown owns'], ['tax', 'If the Council taxed every household'], ['debase', 'If the Council put less silver in the penny'], ['default', 'If the Council stopped paying the bank']];
const BY_ANSWER: Record<AnswerId, string[]> = { sell: ['chain_house_sold', 'aske_foreclosure'], tax: ['almoner_seat', 'levy_riot'], debase: ['plaice_penny', 'scales_fight'], default: ['notice_of_collection', 'seats_walk'] };
for (const [a, heading] of GROUPS) {
  L.push(`# ${heading}`, '');
  for (const id of BY_ANSWER[a]) {
    const def = ACT2_ANSWER_STORY.find((d) => d.id === id)!;
    L.push(`## ${def.title} (\`${def.id}\`)`, '', `Weeks ${def.window![0]}–${def.window![1]}.`, '');
    for (const c of CASES[def.id]) {
      L.push(`### ${c.label}`, '', ...render(def, fresh(def.window![0], c)), '');
    }
  }
}

L.push('# The story contract', '');
for (const t of ACT2_ANSWER_CONTRACTS) {
  L.push(`## ${t.titles[0]} (\`${t.id}\`)`, '', `> ${t.description}`, '');
  L.push(`Threat ${t.threat[0]}, Drover's Road, pays ${t.baseReward} silver. Steps: ${t.phases.map((p) => `*${p.name}* (${p.text})`).join('; ')}.`, '');
  L.push(`- Done: \`${t.successFlag}\`: the castle stays with the family, Fourteen +10, Ostrander's −10, Aske +15. Failed: \`${t.failFlag}\`. Never sent: \`${t.expireFlags?.join(', ')}\`, and the player reads **${t.expire?.title}.** ${t.expire?.text}`, '');
}

L.push('# At the vote: Vorn\'s note when the guild kept its promise', '', 'The end of the result dispatch at the end of week 72, when the guild promised Vorn the sale and backed it. First when the sale won, then when the Council chose the household tax.', '');
for (const a of ['sell', 'tax'] as AnswerId[]) {
  const s = fresh(67, { label: '', facts: ['vorn_carry'] });
  postAnswer(s);
  declareAnswer(s, 'sell');
  const q = s.council.question!;
  for (const h of Object.keys(q.positions) as (keyof typeof q.positions)[]) q.positions[h] = a;
  q.follows = [];
  s.week = 72;
  resolveAnswer(s);
  L.push(`> ${s.dispatches.at(-1)!.body.find((l) => l.startsWith('Factor Vorn'))}`, '');
}

L.push(`# Week ${PENNY_TRUTH_WEEK}: the weights come out (after *Ask him to wait until next summer*)`, '');
{
  const s = fresh(PENNY_TRUTH_WEEK, { label: '', facts: ['answer_debase', 'penny_delayed'] });
  answerAftermath(s);
  const d = s.dispatches.at(-1)!;
  L.push(`**${d.title}**`, '', ...d.body.map((l) => `> ${l}`), '');
}

L.push('# Act II part B scenes whose text changed in act2-4', '');
for (const [id, cases] of Object.entries(CHANGED)) {
  const def = ACT2_COUNCIL_STORY.find((d) => d.id === id)!;
  L.push(`## ${def.title} (\`${def.id}\`)`, '');
  for (const c of cases) L.push(`### ${c.label}`, '', ...render(def, fresh(def.window![0], c)), '');
}

writeFileSync('docs/playtest/act2-4-samples.md', L.join('\n'));
console.log(`wrote docs/playtest/act2-4-samples.md (${L.length} lines)`);
