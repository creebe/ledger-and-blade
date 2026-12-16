import { newGame, type GameState } from '../src/engine';
import { triggerEvents } from '../src/engine/story/scenes';
import { STORY_EVENTS } from '../src/engine/data/events';
const ACT2 = ['fenn_numbers', 'vorn_treaty', 'marta_succession', 'vets_muster', 'orme_votes', 'coop_fund', 'college_penny'];
for (const backer of ['merchant','veterans','coop','college']) {
  const s = newGame(31) as GameState;
  s.start = { ...s.start!, backer: backer as never };
  for (const d of STORY_EVENTS) if (!ACT2.includes(d.id)) s.eventWeeks[d.id] = 20;
  s.flags.bank_paid_loan = true;
  s.week = 80;
  const fired: string[] = [];
  for (let i = 0; i < 6; i++) { s.pendingEvents = []; triggerEvents(s); fired.push(...s.pendingEvents.filter(e=>ACT2.includes(e.defId)).map(e => `${s.week}:${e.defId}`)); s.week++; }
  console.log(backer, fired.join(' '));
}
