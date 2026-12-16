import { newGame, type GameState } from '../src/engine';
import { triggerEvents } from '../src/engine/story/scenes';
import { answerSetup, answerTally, postAnswer, declareAnswer, fennLean } from '../src/engine/politics/answer';

// 1. a save past the vote that saw act1_slice_end: does fenn_numbers fire after the vote?
{
  const s = newGame(31) as GameState;
  s.pendingEvents = [];
  for (const id of ['quarter_day','fenn_tapestry','aske_plate','act1_slice_end','vets_year','orme_board','coop_meeting','college_proof','hobbs_arrive','silver_summons']) s.eventWeeks[id] = 20;
  s.week = 80;
  const fired: string[] = [];
  for (let i = 0; i < 6; i++) { s.pendingEvents = []; triggerEvents(s); fired.push(...s.pendingEvents.map(e => `${s.week}:${e.defId}`)); s.week++; }
  console.log('late fires', s.start?.backer, fired.join(' '));
}
// 2. Orme votes: can the guild win default for no Influence?
for (const lean of [30, 60]) {
  const s = newGame(31) as GameState;
  s.flags.orme_votes_bought = true;
  s.clocks.cointrust = lean;
  s.week = 67;
  postAnswer(s);
  for (const a of ['default','sell','tax'] as const) { declareAnswer(s, a); const t = answerTally(s); console.log('cointrust', lean, 'lean', fennLean(s), 'declare', a, 'winner', t.winner, JSON.stringify(t.counts)); }
}
// 3. vorn_carry: never declaring keeps the promise
{
  const s = newGame(31) as GameState;
  s.flags.vorn_carry = true; s.week = 67; postAnswer(s);
  declareAnswer(s, 'default'); declareAnswer(s, 'sell');
  console.log('broken after switch back', s.flags.vorn_promise_broken);
}
