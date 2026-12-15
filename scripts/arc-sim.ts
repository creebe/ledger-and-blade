// Four-year balance check: survival, silver, the world clocks, feuds and Legends over 192 weeks.
// Run with: npm run sim:arc [games] [bots] [answer]
//   bots: a comma list of careful, cautious, bold, provoking (default: all four)
//   answer: sell, tax, debase or default forces the Council's Answer in week 72 (the bots never lobby, so
//   left alone it is almost always sell); the clocks after week 72 then show that answer's world
// Clocks "at 71" are the week before the vote resolves (ARC §8.3's "week 72, before the vote").
// Targets are in docs/design/ARC.md §8 and .claude/agents/balance-reviewer.md.
// Silver and clocks are medians over the guilds still alive at that week.
import { advanceWeek, fameTier, feudStage, newGame, passedAnswer, weeklyCosts, type AnswerId, type GameState, type RivalId } from '../src/engine';
import { botTurn, type BotOpts } from './sim';

const BOTS: Record<string, BotOpts> = {
  bold: { minChance: 0.35, prep: 'good' },
  careful: { minChance: 0.5, prep: 'good' },
  cautious: { minChance: 0.65, prep: 'good' },
  provoking: { minChance: 0.5, prep: 'good', provoke: true },
};
const MARKS = [26, 48, 71, 72, 96, 120, 144, 176, 192];
const CLOCKS = ['arrears', 'leverage', 'unrest', 'cointrust'] as const;

const topStage = (s: GameState) => Math.max(0, ...(Object.keys(s.rivals) as RivalId[]).filter((id) => s.rivals[id].active).map((id) => feudStage(s, id)));
const q = (xs: number[], p: number) => {
  if (!xs.length) return NaN;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(p * a.length))];
};

/** In the week of the vote, put every voting seat-holder on the forced answer. */
function forceAnswer(s: GameState, force?: AnswerId) {
  const q = s.council.question;
  if (!force || !q || s.week !== q.voteWeek) return;
  for (const h of Object.keys(q.positions) as (keyof typeof q.positions)[]) if (q.positions[h] !== 'abstain') q.positions[h] = force;
  q.follows = [];
}

export function arcSim(games: number, bot: string, force?: AnswerId) {
  const opts = BOTS[bot];
  const alive: Record<number, number> = {};
  const silver: Record<number, number[]> = {};
  const net: Record<number, number[]> = {};
  const roster: Record<number, number[]> = {};
  const costs: Record<number, number[]> = {};
  const clocks: Record<string, Record<number, number[]>> = Object.fromEntries(CLOCKS.map((c) => [c, {}]));
  const deathsByYear = [0, 0, 0, 0];
  const causes: Record<string, number> = {};
  let feudY1 = 0, warBy96 = 0, warBy144 = 0, warBy192 = 0, legends96 = 0, legends192 = 0;
  const loanPaid: number[] = [];
  const paid = [0, 0, 0, 0], missed = [0, 0, 0, 0];
  const answers: Record<string, number> = {};
  for (let g = 0; g < games; g++) {
    const s = newGame(1000 + g * 7919);
    let maxY1 = 0, max96 = 0, max144 = 0, max192 = 0;
    let paidOff = 0;
    for (let w = 0; w < 192 && !s.gameOver; w++) {
      forceAnswer(s, force);
      botTurn(s, opts);
      if (advanceWeek(s) && !s.gameOver) {
        forceAnswer(s, force);
        botTurn(s, opts);
        advanceWeek(s);
      }
      if (s.gameOver) break;
      const stage = topStage(s);
      if (s.week <= 48) maxY1 = Math.max(maxY1, stage);
      if (s.week <= 96) max96 = Math.max(max96, stage);
      if (s.week <= 144) max144 = Math.max(max144, stage);
      max192 = Math.max(max192, stage);
      if (!paidOff && !s.loans.length) paidOff = s.week;
      const wk = s.week - 1; // the week just played
      if (wk % 12 === 0) {
        const y = Math.min(3, Math.floor((wk - 1) / 48));
        for (const p of s.crownPayments) if (p.week === wk) (p.paid ? paid : missed)[y]++;
      }
      if (wk === 72) answers[passedAnswer(s) ?? 'none'] = (answers[passedAnswer(s) ?? 'none'] ?? 0) + 1;
      if (MARKS.includes(wk)) {
        alive[wk] = (alive[wk] ?? 0) + 1;
        (silver[wk] ??= []).push(s.crowns);
        const last = s.ledger.slice(-12);
        (net[wk] ??= []).push(last.length ? (last[last.length - 1].balance - (s.ledger[s.ledger.length - 13]?.balance ?? last[0].balance)) / last.length : 0);
        (roster[wk] ??= []).push(s.members.filter((m) => m.status !== 'dead' && m.status !== 'left').length);
        (costs[wk] ??= []).push(weeklyCosts(s));
        for (const c of CLOCKS) (clocks[c][wk] ??= []).push(s.clocks[c]);
        if (wk === 96) legends96 += s.members.filter((m) => fameTier(m) === 3).length;
        if (wk === 192) legends192 += s.members.filter((m) => fameTier(m) === 3).length;
      }
    }
    if (s.gameOver) {
      const y = Math.min(3, Math.floor((s.gameOver.week - 1) / 48));
      deathsByYear[y]++;
      const k = `y${y + 1} ${s.gameOver.reason}`;
      causes[k] = (causes[k] ?? 0) + 1;
    }
    if (maxY1 >= 1) feudY1++;
    if (max96 === 2) warBy96++;
    if (max144 === 2) warBy144++;
    if (max192 === 2) warBy192++;
    if (paidOff) loanPaid.push(paidOff);
  }
  const pct = (n: number, d: number) => `${((n / Math.max(1, d)) * 100).toFixed(1)}%`;
  const a = (wk: number) => alive[wk] ?? 0;
  const row = (xs: Record<number, number[]>, p = 0.5) => Object.fromEntries(MARKS.map((m) => [m, Math.round(q(xs[m] ?? [], p))]));
  return {
    bot,
    games,
    forced: force ?? 'no',
    survival: {
      year1: pct(a(48), games),
      year2GivenYear1: pct(a(96), a(48)),
      year3GivenYear2: pct(a(144), a(96)),
      year4GivenYear3: pct(a(192), a(144)),
      reach96: pct(a(96), games),
      reach192: pct(a(192), games),
    },
    causes,
    medianSilver: row(silver),
    p90Silver: row(silver, 0.9),
    medianNetPerWeek: row(net),
    medianRoster: row(roster),
    medianWeeklyCosts: row(costs),
    crownMissedShareByYear: missed.map((m, i) => pct(m, m + paid[i])),
    answerAtWeek72: answers,
    clocks: Object.fromEntries(CLOCKS.map((c) => [c, { median: row(clocks[c]), p90: row(clocks[c], 0.9) }])),
    feudInYear1: pct(feudY1, games),
    warBy96: pct(warBy96, games),
    warBy144: pct(warBy144, games),
    warBy192: pct(warBy192, games),
    legendsAt96PerSurvivor: +(legends96 / Math.max(1, a(96))).toFixed(2),
    legendsAt192PerSurvivor: +(legends192 / Math.max(1, a(192))).toFixed(2),
    medianLoanPaidOffWeek: q(loanPaid, 0.5),
  };
}

const games = Number(process.argv[2] ?? 300);
const bots = (process.argv[3] ?? 'careful,cautious,bold,provoking').split(',');
const force = process.argv[4] as AnswerId | undefined;
for (const b of bots) console.log(JSON.stringify(arcSim(games, b, force)));
