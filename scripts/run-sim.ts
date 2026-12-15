import { CAUTION, runSim } from './sim';
const games = Number(process.argv[2] ?? 100);
const weeks = Number(process.argv[3] ?? 48);
const show = (r: ReturnType<typeof runSim>) => {
  const { byStart, ...rest } = r;
  void byStart;
  return JSON.stringify(rest);
};
// "careful" is the bot CLAUDE.md's 65–75% first-year target is measured on
for (const [name, mc] of Object.entries(CAUTION)) console.log(`${name} (caution ${mc}), good prep`, show(runSim(games, weeks, mc, 'good')));
console.log(`careful (caution ${CAUTION.careful}), poor prep`, show(runSim(games, weeks, CAUTION.careful, 'poor')));
