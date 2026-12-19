import { describe, expect, it } from 'vitest';
import { BANNED } from '../scripts/plain-words';

const hit = (text: string) => BANNED.filter((b) => b.re.test(text)).map((b) => b.id);

describe('plain-words banned terms', () => {
  it('catches the decided-against terms', () => {
    expect(hit('It costs 40 crowns.')).toContain('crowns');
    expect(hit('The Weighhouse wants its money.')).toContain('weighhouse');
    expect(hit('The Exchequer sealed it.')).toContain('exchequer');
    expect(hit('Your charter is safe.')).toContain('charter');
    expect(hit('Arrears rose again.')).toContain('arrears');
    expect(hit('Quarter-day is close.')).toContain('quarter-day');
    expect(hit('The wagons went to the Kell.')).toContain('kell');
    expect(hit('Pay it from your treasury.')).toContain('guild-treasury');
    expect(hit('Choose one of the Callings.')).toContain('callings');
    for (const w of ['The door is warded.', 'Fresh wards on the gate.', 'Buy a Wardstone.', 'warding spells']) expect(hit(w), w).toContain('ward');
  });
  it('catches British spellings', () => {
    for (const w of ['colour', 'Coldharbour', 'armoury', 'grey coat', 'a draught', 'licence', 'travelled', 'realise', 'organisation', 'centre', 'whilst']) expect(hit(w), w).toContain('british-spelling');
  });
  it('leaves the plain terms and ordinary words alone', () => {
    for (const ok of [
      'The Crown owes 4 million silver.',
      'the Kell mines',
      'the Treasury, the Crown office that issues guild licenses',
      "the Crown's payment day",
      'late payments',
      'Professions',
      'toward the reward, afterward, the warden, a wardrobe',
      'rise, wise, noise, promise, otherwise, advise, surprise, exercise, expertise',
      'gray, color, harbor, draft, license, center',
      'quarter of the city',
    ])
      expect(hit(ok), ok).toEqual([]);
  });
});
