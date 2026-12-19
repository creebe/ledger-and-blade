// Writes docs/playtest/act2-5-samples.md: every scene of Act II's close (53–56) with its text and choices as
// the player sees them, rendered from the scene definitions for each set of earlier facts that changes the
// text, plus the dispatches when a Hobbs leader dies in a war after the hand-over. For the owner to read on
// a phone. Run: npx vite-node scripts/act2-close-samples.ts
import { writeFileSync } from 'node:fs';
import { newGame, type GameState } from '../src/engine';
import { ACT2_CLOSE_STORY } from '../src/engine/data/act2-close';
import { afterLeaderDies } from '../src/engine/rivals/war';
import type { EventDef } from '../src/engine/data/events';
import type { AnswerId, EventChoice } from '../src/engine/core/types';

type Case = { label: string; facts?: string[]; backer?: string; set?: (s: GameState) => void };

const answered = (a: AnswerId, player?: AnswerId) => (s: GameState) => {
  s.council.answerResult = { week: 72, answer: a, counts: { sell: 0, tax: 0, debase: 0, default: 0 }, player };
  (s.flags as Record<string, boolean>)[`answer_${a}`] = true;
  if (player) (s.flags as Record<string, boolean>)[player === a ? 'answer_guild_won' : 'answer_guild_lost'] = true;
};
const both = (...fs: ((s: GameState) => void)[]) => (s: GameState) => fs.forEach((f) => f(s));
const war = (id: 'hobbs' | 'ninth') => (s: GameState) => {
  s.rivals[id].stage = 2;
  s.rivals[id].feud = 70;
};

const CASES: Record<string, Case[]> = {
  hobbs_sisters: [
    { label: 'The guild told Marta that Isbet should run the firm; the guild has a river pact with Isbet', facts: ['heir_isbet', 'isbet_pact'], set: (s) => (s.eventWeeks.marta_succession = 40) },
    { label: "The guild told Marta it was for her family to decide (heir_none): Isbet's truce costs 3 Influence", facts: ['heir_none'], set: (s) => (s.eventWeeks.marta_succession = 40) },
    { label: "Marta never asked the guild (her question didn't come): she chooses Isbet herself", facts: [] },
    { label: "The guild told Marta about Isbet's private river offer in Act I: Isbet's truce costs 3 Influence; the guild sold Marta a quarter share", facts: ['heir_isbet', 'isbet_betrayed', 'hobbs_share'], set: (s) => (s.eventWeeks.marta_succession = 40) },
    { label: 'Wren takes over after the Hobbs guarded the chain house for the bank; the guild has a river pact with Isbet', facts: ['heir_wren', 'chain_hobbs', 'isbet_pact', 'answer_sell'], set: (s) => (s.eventWeeks.marta_succession = 40) },
    { label: 'The guild told Marta that Wren should run the firm; the guild pays the firm a quarter share', facts: ['heir_wren', 'hobbs_share'], set: (s) => (s.eventWeeks.marta_succession = 40) },
    { label: 'The guild killed Isbet in a war (Marta wrote that Wren would take over): Wren comes alone', facts: ['heir_wren'], set: (s) => ((s.npcs.isbet.status = 'dead'), (s.eventWeeks.marta_succession = 40)) },
    { label: 'Hobb & Daughters is at open war with the guild, Isbet takes over (a report)', facts: ['heir_isbet'], set: both((s) => (s.eventWeeks.marta_succession = 40), war('hobbs')) },
    { label: 'At open war, after the guild advised Wren (a report)', facts: ['heir_wren'], set: both((s) => (s.eventWeeks.marta_succession = 40), war('hobbs')) },
  ],
  mayne_sides: [
    { label: 'The Ninth compete for work; Mayne has no special regard for the guild', facts: ['ninth_active'] },
    { label: "The guild brought the Ninth's colors home (Mayne +20 or more), asked Mayne about Cassel Ford, and the old soldiers are ready", backer: 'veterans', facts: ['ninth_active', 'mayne_q_ford', 'vets_ready'], set: (s) => ((s.npcs.mayne.attitude = 25), (s.eventWeeks.ninth_colours = 60)) },
    { label: 'The Ninth are at open war with the guild (a report)', facts: ['ninth_active'], set: war('ninth') },
  ],
  pask_ships: [
    { label: 'The guild buys at the low-tide market; the Council sold what the Crown owns', facts: ['met_mudlarks', 'pask_deal', 'answer_sell'] },
    { label: 'The Crown stopped paying the bank', facts: ['met_mudlarks', 'answer_default'] },
  ],
  act2_end: [
    {
      label: 'A sale the guild backed and won, keeping its promise to Vorn and paying the aldermen; the guild guarded the chain house and held Aske; Isbet runs the Hobbs with a truce; the Ninth sit it out; the old soldiers are ready',
      backer: 'veterans',
      facts: ['vorn_carry', 'aldermen_paid', 'vets_ready', 'advice_sell', 'count_done', 'chain_guard', 'aske_castle_held', 'met_fourteen', 'fourteen_out', 'strike_joined', 'coster_owned', 'hobbs_isbet', 'isbet_truce', 'ninth_neutral', 'pask_warned'],
      set: both(answered('sell', 'sell'), (s) => ((s.rivals.hobbs.active = true), (s.rivals.hobbs.truceUntil = 104))),
    },
    {
      label: 'A household tax the guild lost (it backed stopping payment); Sister Brune spoke; the guild sheltered families; Saint Oda\'s turned down the seat; Wren runs the Hobbs with a pact; the Ninth take the guild\'s pay',
      facts: ['brune_spoke', 'salts_delivered', 'met_oda', 'met_fourteen', 'met_dagny', 'advice_none', 'treaty_exposed', 'hall_shelter', 'oda_refused', 'seat_silver_lost', 'strike_broken', 'coster_left', 'hobbs_wren', 'wren_pact', 'ninth_ours', 'fenn_warned', 'coop_hall'],
      set: both(answered('tax', 'default'), (s) => (s.rivals.hobbs.active = true)),
    },
    {
      label: 'Thinner pennies; the guild backed no answer and broke its promise to Vorn; it sold the weights to the lender and guarded the scales; the Ninth took the bank\'s pay',
      facts: ['vorn_carry', 'vorn_promise_broken', 'count_failed', 'penny_sold_lender', 'scales_guarded', 'fourteen_ferrers', 'strike_out', 'coster_ruined', 'seat_audit_passed', 'ninth_bank'],
      set: answered('debase'),
    },
    {
      label: "The Crown stopped paying, as the guild backed and won; Vorn's words read into the record; the guild took the retainer; the Lower Town has the bank's seats",
      facts: ['vorn_refused', 'vorn_words_read', 'advice_default', 'bank_side', 'seats_lowertown', 'seats_bought'],
      set: answered('default', 'default'),
    },
    { label: "The Crown stopped paying; Fenn's scene about the empty seats never came; the guild refused the retainer", facts: ['bank_refused', 'vorn_declined'], set: both(answered('default'), (s) => (s.council.seats = { exchequer: 3, weighhouse: 2, lowertown: 2, vacant: 2 })) },
    {
      label: "A sale the guild lost (it backed thinner pennies); Dagny's porters in the gallery; Holding Aske still on the road; the guild turned down the chain house",
      facts: ['gallery_porters', 'dagny_friend', 'met_dagny', 'chain_declined', 'met_fourteen', 'fourteen_out', 'vorn_silence'],
      set: both(answered('sell', 'debase'), (s) => void s.missions.push({ id: 'm1', contract: { templateId: 'hold_aske' } } as never)),
    },
    { label: 'Thinner pennies; Plaice is waiting until next summer; pennies by count at the hall; the guild paid the aldermen', facts: ['aldermen_paid', 'penny_delayed', 'pennies_by_count', 'vorn_declined'], set: answered('debase', 'debase') },
    { label: 'A tax; the guild guarded the collectors; Saint Oda\'s took the seat and preached against the tax', facts: ['collectors_guarded', 'oda_seat', 'oda_defiant', 'advice_tax'], set: answered('tax', 'tax') },
    { label: 'A tax; the guild stayed out on Tallow Street; Saint Oda\'s took the seat', facts: ['levy_out', 'oda_seat'], set: answered('tax') },
    { label: 'Stopping payment; the Fourteen took the bank\'s seats; the guild owes Vorn an answer', facts: ['seats_fourteen', 'bank_undecided', 'met_fourteen'], set: answered('default') },
    { label: 'Stopping payment, as the guild backed: the Fourteen had bought the bank\'s seats and Lady Aske spoke; the co-op\'s strike fund', backer: 'coop', facts: ['seats_bought', 'aske_spoke', 'met_fourteen', 'coop_fund_paid', 'bank_refused'], set: both(answered('default', 'default'), (s) => (s.council.seats = { exchequer: 3, weighhouse: 2, lowertown: 2, fourteen: 2 })) },
    { label: "A sale; Holding Aske still on the notice board (nobody sent yet); the wool merchant's convoy is owed", backer: 'merchant', facts: ['met_fourteen', 'fourteen_ferrers', 'orme_votes_bought', 'chain_guard'], set: both(answered('sell'), (s) => void s.board.push({ id: 'c1', templateId: 'hold_aske' } as never)) },
    { label: 'A sale; the Hobbs closed after the guild killed Wren; the Ninth broke up after the guild killed Mayne', facts: ['ninth_active', 'hobbs_wren', 'chain_declined'], set: both(answered('sell'), (s) => ((s.eventWeeks.hobbs_arrive = 2), (s.rivals.hobbs.active = false), (s.npcs.wren.status = 'dead'), (s.rivals.ninth.active = false), (s.npcs.mayne.status = 'dead'))) },
    { label: 'A sale; Hobb & Daughters guarded the chain house; the guild helped evict Lady Aske', facts: ['chain_hobbs', 'aske_castle_lost', 'aske_evicted', 'met_fourteen', 'fourteen_out'], set: answered('sell') },
    { label: 'Thinner pennies; Plaice published; the guild stayed out at the scales', facts: ['penny_published', 'scales_out'], set: answered('debase') },
    { label: 'A sale; Lady Aske lost her castle (the guild helped her leave)', facts: ['aske_castle_lost'], set: answered('sell') },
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
  s.rivals.hobbs.active = true;
  s.rivals.hobbs.stage = 0;
  s.rivals.hobbs.feud = 0;
  s.rivals.ninth.active = true;
  s.rivals.ninth.stage = 0;
  s.rivals.ninth.feud = 0;
  for (const f of ['met_dagny', 'dagny_friend', 'dagny_contact', 'dagny_refused', 'ansel_freed', 'ansel_lost', 'salts_delivered', 'salts_failed', 'vorn_slip', 'vorn_q_want', 'silver_delivered', 'silver_lost', 'silver_declined', 'silver_abandoned', 'fenn_stakes', 'fenn_ally', 'aske_plate_saved', 'aske_plate_lost', 'aske_betrayed', 'pask_deal', 'coster_ledger', 'tapestry_lost', 'tapestry_sold', 'tapestry_bought', 'met_fourteen', 'met_oda', 'isbet_pact', 'isbet_betrayed', 'hobbs_share', 'mayne_q_ford'])
    delete (s.flags as Record<string, boolean>)[f];
  if (c.backer) s.start = { ...s.start!, backer: c.backer as never };
  for (const f of c.facts ?? []) (s.flags as Record<string, boolean>)[f] = true;
  c.set?.(s);
  return s;
}

const L: string[] = [
  "# Act II's close — samples",
  '',
  "Every scene of act2-5 (v0.22.0) as the player sees it: the title, who speaks, the text, and each choice with its detail line and result. Each scene is shown once per set of earlier choices that changes what it says. Generated by `npx vite-node scripts/act2-close-samples.ts` from the scene definitions, so it matches the game.",
  '',
  "These four scenes come in the winter of year two (weeks 76–96; winter is weeks 85–96) whatever the Council answered. Marta Steps Down, Mayne Is Offered the Bank's Money and Two Years are main story beats; Pask Counts the Bank's Ships is minor (it only takes a week no main beat wants). Two Years waits for week 95, after every other Act II scene's last week, and ends the scripted story for now.",
  '',
];
for (const def of ACT2_CLOSE_STORY) {
  L.push(`## ${def.title} (\`${def.id}\`)`, '', `Weeks ${def.window![0]}–${def.window![1]}${def.minor ? ' (minor)' : ''}.`, '');
  for (const c of CASES[def.id]) L.push(`### ${c.label}`, '', ...render(def, fresh(def.window![0], c)), '');
}

L.push('# When a Hobbs leader dies in a war after the hand-over', '', 'The dispatch when the guild kills whoever runs Hobb & Daughters (docs/design/ARC.md M11).', '');
const deaths: [string, (s: GameState) => void, 'marta' | 'isbet' | 'wren'][] = [
  ['Isbet runs the firm and is killed: Wren takes over', (s) => ((s.flags.hobbs_isbet = true), (s.npcs.marta.status = 'gone'), (s.eventWeeks.hobbs_sisters = 80)), 'isbet'],
  ['Wren runs the firm and is killed: it closes', (s) => ((s.flags.hobbs_wren = true), (s.npcs.marta.status = 'gone'), (s.eventWeeks.hobbs_sisters = 80)), 'wren'],
  ['Marta is killed after Isbet, once Marta has named Wren: Wren takes over', (s) => ((s.npcs.isbet.status = 'dead'), (s.flags.heir_wren = true), (s.eventWeeks.marta_succession = 40)), 'marta'],
  ['Marta is killed with Isbet alive: Isbet takes over (as before; it now also sets hobbs_isbet)', () => undefined, 'marta'],
];
for (const [label, set, who] of deaths) {
  const s = fresh(100, { label });
  set(s);
  s.npcs[who].status = 'dead';
  afterLeaderDies(s, 'hobbs', who);
  const d = s.dispatches.at(-1)!;
  L.push(`### ${label}`, '', `**${d.title}.** ${d.body.join(' ')}`, '');
}

writeFileSync('docs/playtest/act2-5-samples.md', L.join('\n'));
console.log('wrote docs/playtest/act2-5-samples.md');
