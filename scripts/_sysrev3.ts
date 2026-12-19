import { newGame, advanceWeek } from '../src/engine';
import { botTurn } from './sim';
const n = Number(process.argv[2] ?? 100);
let alive = 0, missed53 = 0, ninthOn = 0, missed54 = 0, mud = 0, missed55 = 0, two = 0, wk53: number[] = [];
for (let i = 0; i < n; i++) {
  const s = newGame(31337 + i * 101);
  const o = { minChance: 0.5, prep: 'good' as const };
  while (s.week <= 100 && !s.gameOver) { botTurn(s, o); const e = advanceWeek(s); if (e && !s.gameOver) { botTurn(s, o); advanceWeek(s); } }
  if (s.gameOver) continue;
  alive++;
  if (s.rivals.hobbs.active && s.npcs.marta.status === 'alive') missed53++;
  if (s.eventWeeks.hobbs_sisters !== undefined) wk53.push(s.eventWeeks.hobbs_sisters);
  if (s.flags.ninth_active && s.rivals.ninth.active) { ninthOn++; if (s.eventWeeks.mayne_sides === undefined) missed54++; }
  if (s.flags.met_mudlarks && !s.flags.pask_reported) { mud++; if (s.eventWeeks.pask_ships === undefined) missed55++; }
  if (s.eventWeeks.act2_end !== undefined) two++;
}
console.log({ alive, missed53, ninthOn, missed54, mud, missed55, two, wk53max: Math.max(...wk53) });
