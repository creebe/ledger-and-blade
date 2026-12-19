import { newGame, advanceWeek, type GameState } from '../src/engine';
import { botTurn, resolvePending } from './sim';
import { canChoose } from '../src/engine';
function run(match: boolean, provoke: boolean, seeds: number) {
  let ninthWar = 0, ninthFeudWeeks = 0, fired = 0, matched = 0, survivors = 0, silver: number[] = [];
  for (let i = 0; i < seeds; i++) {
    const s = newGame(9000 + i);
    const chooser = (st: GameState, ev: any) => {
      const ok = ev.choices.map((c: any, j: number) => ({ c, j })).filter(({ c }: any) => !canChoose(st, c) && c.effects.flag !== 'hobbs_share');
      if (ev.defId === 'mayne_sides') { fired++; const want = ok.find(({ c }: any) => match ? c.effects.flag === 'ninth_ours' : c.effects.flag === 'ninth_bank'); if (want) { if (match) matched++; return want.j; } }
      return ok.find(({ c }: any) => (c.effects.crowns ?? 0) >= 0 && !c.effects.mission?.withdraw && !c.effects.mission?.callBack)?.j ?? ok[0]?.j ?? 0;
    };
    let warSeen = false;
    while (s.week < 144 && !s.gameOver) {
      const o = { minChance: 0.5, chooser, provoke }; botTurn(s, o); const e = advanceWeek(s); if (e && !s.gameOver) { botTurn(s, o); advanceWeek(s); }
      if (s.week > 90 && (s.rivals.ninth.stage ?? 0) >= 2) warSeen = true;
      if (s.week > 90 && (s.rivals.ninth.stage ?? 0) >= 1) ninthFeudWeeks++;
    }
    if (!s.gameOver) { survivors++; silver.push(s.crowns); }
    if (warSeen) ninthWar++;
  }
  silver.sort((a,b)=>a-b);
  console.log({ match, provoke, fired, matched, survivors, ninthWarAfter90: ninthWar, ninthFeudWeeks, medSilver: silver[silver.length>>1] });
}
const n = Number(process.argv[2] ?? 60);
run(true, false, n); run(false, false, n); run(true, true, n); run(false, true, n);
