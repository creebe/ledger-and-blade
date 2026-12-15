// Behaviour fingerprint: plays 40 seeded games for 60 weeks with the balance bot
// and hashes the final states. Run it before and after a refactor: an identical
// hash means the game behaves exactly the same. Any change to rules, content or
// randomness will (rightly) change it.
//
// BLANK=1 hashes with the prose blanked: the story lines chosen for a trip
// (`storyLines` on a trip's setup) and the save version are left out, so a
// change that only adds words to the log can be shown to leave every draw and
// outcome as it was.
import { createHash } from 'node:crypto';
import { advanceWeek, newGame } from '../src/engine';
import { botTurn } from './sim';
const blank = !!process.env.BLANK;
const replacer = blank ? (k: string, v: unknown) => (k === 'storyLines' ? undefined : v) : undefined;
const h = createHash('sha256');
for (let g = 0; g < 40; g++) {
  const s = newGame(123 + g * 7919);
  for (let w = 0; w < 60 && !s.gameOver; w++) {
    botTurn(s, { minChance: 0.55 });
    advanceWeek(s);
  }
  h.update(JSON.stringify(blank ? { ...s, version: 0 } : s, replacer));
}
console.log(h.digest('hex'));
