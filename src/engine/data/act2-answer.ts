// Act II, part C: the Answer (weeks 73–96). docs/design/ARC.md §1.8, scenes 45–52. Two scenes for
// each answer the Council can give the bank, each firing only on that answer: the sale (45, 46), the
// household tax (47, 48), thinner pennies (49, 50) and stopping payment (51, 52). Wired into
// STORY_EVENTS (events.ts) and, for Aske's castle, CONTRACT_TEMPLATES (contracts.ts). The weekly pay
// and costs these choices carry are in politics/aftermath.ts. See docs/STORY.md §5h.
import type { EventChoice, GameState, PhaseDef } from '../core/types';
import type { ContractTemplate } from './contracts';
import { CHAIN_GUARD_PAY, CHAIN_GUARD_UNTIL } from '../politics/aftermath';
import type { EventDef } from './events';

const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join('\n\n');

// ---------------------------------------------------------------------------
// 45 The Bank Buys the Chain House (Vorn; the sale). The sale gave Ostrander's the chain house and
// its tolls. The bank's own guards come in the spring; until then Vorn needs people on the chain.
// ---------------------------------------------------------------------------

const chainChoices = (s: GameState): EventChoice[] =>
  [
    {
      label: "We'll guard the chain house.",
      detail: `+${CHAIN_GUARD_PAY} silver a week through week ${CHAIN_GUARD_UNTIL}, when the bank's own guards arrive. Ostrander's +10, Lower Town −8, Mudlarks −10.`,
      effects: { standing: { ostranders: 10, lowertown: -8, mudlarks: -10 }, flag: 'chain_guard' },
      resultText: '"Good," Vorn says. "The first watch starts tomorrow night. The bank pays every week."',
    },
    s.rivals.hobbs.active && {
      label: 'Ask Hobb & Daughters.',
      detail: `No cost. Hobb & Daughters take the bank's pay for the chain house: their renown +3${s.npcs.isbet?.status === 'alive' ? ', Isbet +10' : ''}.`,
      effects: { rival: 'hobbs', rivalRenown: 3, flag: 'chain_hobbs', ...(s.npcs.isbet?.status === 'alive' ? { npcs: [{ id: 'isbet', attitude: 10 }] } : {}) },
      resultText: '"Hobb & Daughters work for the bank already," Vorn says. "I\'ll ask them."',
    },
    {
      label: 'No.',
      detail: 'No change.',
      effects: { flag: 'chain_declined' },
      resultText: '"Then I\'ll find someone else," Vorn says.',
    },
  ].filter(Boolean) as EventChoice[];

const CHAIN_HOUSE_SOLD: EventDef = {
  id: 'chain_house_sold',
  story: true,
  npcs: ['vorn'],
  window: [74, 80],
  // a story beat stays ready after its window closes: the bank's guards arrive in the spring of year three
  condition: (s) => !!s.flags.answer_sell && s.week <= 84,
  title: 'The Bank Buys the Chain House',
  speaker: 'Factor Vorn',
  text: (s) =>
    lines(
      'Factor Vorn comes to the hall.',
      s.flags.vorn_carry && !s.flags.vorn_promise_broken && '"The guild argued for the sale, as it promised," she says. "So I came to you first."',
      s.flags.vorn_words_read && '"You read my words to the Council. I\'m here anyway, because I need people."',
      '"The sale gave Ostrander\'s the chain house, where the river chain is raised and the tolls are paid. The bank\'s own guards arrive in the spring. Until then I need people at the chain house day and night."',
      `"I'll pay ${CHAIN_GUARD_PAY} silver a week through the winter. The porters and the Mudlarks won't like seeing the guild guard the bank's chain."`,
    ),
  choices: chainChoices,
};

// ---------------------------------------------------------------------------
// 46 The Assessors Come for Aske (Lady Aske; Lord Ferrers after aske_betrayed; the sale). The sale
// paid the bank for a year, and the bank now collects the castles the Fourteen pledged to it, Aske's
// first. Lord Ferrers, whose families pay the bank or will be next, asks the guild to keep out of it.
// ---------------------------------------------------------------------------

const askeChoices = (s: GameState): EventChoice[] => {
  if (s.flags.aske_betrayed)
    return [{ label: 'Continue', detail: "Lady Aske's castle is lost to the bank.", effects: { flag: 'aske_castle_lost' }, resultText: 'Lord Ferrers leaves for Drover\'s Road.' }];
  // the guild has met Lord Ferrers: every outcome of The Fourteen Split names him (the seats bought never reach this scene)
  const ferrers = !!(s.flags.fourteen_ferrers || s.flags.fourteen_out || s.flags.seat_silver_lost);
  return [
    {
      label: "We'll help you hold it.",
      detail: `Adds the story contract "Holding Aske". Success: the castle stays with the family, Fourteen +10, Ostrander's −10, Aske +15. Failure, or letting it lapse: the castle is lost.${ferrers ? ' Ferrers −10: he asked the guild to stay out of it.' : ''}`,
      effects: { unlockContract: 'hold_aske', ...(ferrers ? { npcs: [{ id: 'ferrers', attitude: -10 }] } : {}) },
      resultText: '"Wonderful," Lady Aske says. "The assessors come at the end of the month. I\'ll have the gate barred until your people arrive."',
    },
    {
      label: "We'll help you leave with what you can carry.",
      detail: 'Aske +10, Fourteen +4. The castle is lost to the bank.',
      effects: { standing: { fourteen: 4 }, flag: 'aske_castle_lost', npc: { id: 'aske', attitude: 10 } },
      resultText: 'Your people load two carts at Aske before the assessors arrive. Lady Aske goes to her cousins in Harrowmere.',
    },
    {
      label: "We'll help the assessors.",
      detail: "+150 silver. Ostrander's +10, Aske −40, Fourteen −15. The castle is lost to the bank, and the guild's people put Lady Aske out of it.",
      effects: { crowns: 150, standing: { ostranders: 10, fourteen: -15 }, flags: ['aske_castle_lost', 'aske_evicted'], npc: { id: 'aske', attitude: -40 } },
      resultText: "Your people go to Aske with the bank's assessors. Lady Aske hands over the keys at the gate.",
    },
  ];
};

const ASKE_FORECLOSURE: EventDef = {
  id: 'aske_foreclosure',
  story: true,
  window: [80, 90],
  // Aske speaks unless she won't deal with the guild; then Lord Ferrers brings the news. A story beat stays ready after its window: last week 94
  condition: (s) => !!s.flags.answer_sell && !!s.flags.met_fourteen && !s.flags.seats_bought && s.week <= 94 && s.npcs[s.flags.aske_betrayed ? 'ferrers' : 'aske']?.status === 'alive',
  title: 'The Assessors Come for Aske',
  text: (s) =>
    s.flags.aske_betrayed
      ? lines(
          s.flags.fourteen_ferrers || s.flags.fourteen_out ? 'Lord Simon Ferrers comes to the hall.' : 'Lord Simon Ferrers comes to the hall. He leads the families of the Fourteen who would rather pay the bank than lose their land.',
          '"The bank\'s assessors took Lady Aske\'s castle this week," he says. "The sale paid the bank for a year, so it is collecting the castles the families pledged to it. It started with hers."',
          '"She asked nobody for help. She hasn\'t forgiven the guild for telling the assessors about her silver."',
          s.flags.fourteen_ferrers ? '"My families pay the bank every year, so it leaves our castles alone. I came to tell you before you heard it in the street."' : '"My families will be next. I came to tell you before you heard it in the street."',
        )
      : lines(
          'Lady Aske comes to the hall.',
          '"The Council sold what the Crown owned, and that paid the bank for a year," she says. "Now the bank is collecting the castles the Fourteen pledged to it, and it starts with mine. The assessors come to Aske at the end of the month with men from Quay Street to take the keys."',
          s.flags.fourteen_ferrers && '"You backed Lord Ferrers at the families\' meeting. His families pay the bank every year, so the assessors leave their castles alone. Mine comes first."',
          s.flags.seat_silver_lost && '"The seat money never reached Quay Street, so the bank kept its two seats. The families have no vote on the Council to stop this."',
          s.flags.fourteen_out && '"The guild stayed out of the families\' business last spring. I\'m asking anyway."',
          '"I would like the guild\'s people at my gate when they come."',
          (s.flags.fourteen_ferrers || s.flags.fourteen_out || s.flags.seat_silver_lost) &&
            (s.flags.fourteen_ferrers
              ? 'Lord Ferrers has sent a letter to the hall as well. "The families\' agreement with Ostrander\'s depends on the bank\'s goodwill," he writes. "I ask the guild not to fight the bank\'s assessors at Aske."'
              : 'Lord Ferrers has sent a letter to the hall as well. "If the guild fights the bank\'s assessors at Aske, the bank will come for the rest of the families sooner," he writes. "I ask the guild to keep out of it."'),
        ),
  choices: askeChoices,
};

// ---------------------------------------------------------------------------
// 47 A Council Seat for Saint Oda's (Sister Brune; the household tax). Fenn offers the church one of
// the Treasury's seats if Brune tells the Lower Town from the pulpit to pay the tax. The one way
// Saint Oda's gains a seat (ARC §4).
// ---------------------------------------------------------------------------

const ODA_SEAT = "Saint Oda's takes one of the Treasury's three Council seats and votes on decrees from the next Council.";

const ALMONER_SEAT: EventDef = {
  id: 'almoner_seat',
  story: true,
  npcs: ['brune'],
  window: [74, 80],
  // a story beat stays ready after its window closes: last week 84
  condition: (s) => !!s.flags.answer_tax && !!s.flags.met_oda && s.week <= 84 && (s.council.seats.exchequer ?? 0) > 0,
  title: "A Council Seat for Saint Oda's",
  speaker: 'Sister Brune',
  text: (s) =>
    lines(
      'Sister Brune comes to the hall.',
      '"Lord Treasurer Fenn has offered Saint Oda\'s one of the Treasury\'s three Council seats," she says. "The price is that I tell the Lower Town from the pulpit to pay the household tax."',
      '"With a seat, the almshouse has a vote when the Council decides the money for firewood and bread. Without one, I go to the Treasury every winter and ask. The people at our gate are the ones paying the tax."',
      s.flags.salts_delivered && '"Your people brought the fever salts back from the Saltfens when nobody else would. I want the guild\'s advice."',
      '"What would you do?"',
    ),
  choices: [
    {
      label: 'Take the seat.',
      detail: `${ODA_SEAT} Saint Oda's +10, Lower Town −6, Brune +5. Brune tells the Lower Town to pay the tax.`,
      effects: { seat: { from: 'exchequer', to: 'oda', n: 1 }, standing: { oda: 10, lowertown: -6 }, flag: 'oda_seat', npc: { id: 'brune', attitude: 5 } },
      resultText: '"Then I\'ll preach it on Sunday," Brune says. "God forgive me, the almshouse needs the vote."',
    },
    {
      label: 'Take the seat and preach against the tax anyway.',
      detail: `${ODA_SEAT} Saint Oda's +10, Lower Town +4, Brune +5, Treasury −8, Fenn −15. Fenn gave the seat for the sermon and won't get it.`,
      effects: { seat: { from: 'exchequer', to: 'oda', n: 1 }, standing: { oda: 10, lowertown: 4, exchequer: -8 }, flags: ['oda_seat', 'oda_defiant'], npc: { id: 'brune', attitude: 5 }, npcs: [{ id: 'fenn', attitude: -15 }] },
      resultText: '"Fenn will be angry," Brune says. "The seat is written in the Council\'s book by then."',
    },
    {
      label: 'Refuse it.',
      detail: "Lower Town +6, Treasury −4. The Treasury keeps its three seats.",
      effects: { standing: { lowertown: 6, exchequer: -4 }, flag: 'oda_refused' },
      resultText: '"Then I\'ll keep asking every winter," Brune says.',
    },
  ],
};

// ---------------------------------------------------------------------------
// 48 The Tax Collectors on Tallow Street (Dagny Fell, else the narrator; the household tax). The tax's
// cost in the street outside the hall. Below Unrest 55 the tax is being paid, and the scene is a report.
// ---------------------------------------------------------------------------

/** Unrest at which the collectors meet a crowd on Tallow Street (ARC §1.8, 48). */
export const LEVY_RIOT_UNREST = 55;

const levyChoices = (s: GameState): EventChoice[] => {
  if (s.clocks.unrest < LEVY_RIOT_UNREST)
    return [{ label: 'Continue', detail: 'No change.', effects: {}, resultText: 'Jory enters the guild\'s own household tax in the ledger.' }];
  // Dagny speaks for the street while she still deals with the guild
  const dagny = !!s.flags.met_dagny && !s.flags.strike_broken && s.npcs.dagny?.status === 'alive';
  return [
    {
      label: 'Guard the collectors.',
      detail: `+150 silver. Treasury +8, Lower Town −12, Unrest −5${dagny ? ', Dagny −15' : ''}.`,
      effects: { crowns: 150, standing: { exchequer: 8, lowertown: -12 }, clocks: { unrest: -5 }, flag: 'collectors_guarded', ...(dagny ? { npc: { id: 'dagny', attitude: -15 } } : {}) },
      resultText: 'Your people walk the cart down Tallow Street. The crowd breaks up when the watch arrives.',
    },
    {
      label: 'Shelter the families in the hall.',
      detail: `−20 supplies. Lower Town +10, Treasury −6, Heat +4${dagny ? ', Dagny +5' : ''}.`,
      requires: { supplies: 20 },
      effects: { supplies: -20, standing: { lowertown: 10, exchequer: -6 }, heat: 4, flag: 'hall_shelter', ...(dagny ? { npc: { id: 'dagny', attitude: 5 } } : {}) },
      resultText: 'Six families sleep in the hall\'s common room for a week. Jory feeds them from the stores.',
    },
    {
      label: 'Stay out.',
      detail: 'Unrest +5.',
      effects: { clocks: { unrest: 5 }, flag: 'levy_out' },
      resultText: 'The crowd turns the collectors\' cart over at the end of the street. The watch comes at dusk.',
    },
  ];
};

const LEVY_RIOT: EventDef = {
  id: 'levy_riot',
  story: true,
  window: [80, 90],
  // a story beat stays ready after its window closes: last week 94
  condition: (s) => !!s.flags.answer_tax && s.week <= 94,
  title: 'The Tax Collectors on Tallow Street',
  text: (s) => {
    if (s.clocks.unrest < LEVY_RIOT_UNREST)
      return lines(
        "The Treasury's tax collectors go street by street through the Lower Town. Most households pay the household tax.",
        `Jory says the street is calm enough that the collectors finished Tallow Street in a day. A crowd gathers against the collectors when Unrest is ${LEVY_RIOT_UNREST} or more.`,
      );
    const dagny = !!s.flags.met_dagny && !s.flags.strike_broken && s.npcs.dagny?.status === 'alive';
    return lines(
      dagny
        ? 'Dagny Fell comes to the hall. "The tax collectors are on Tallow Street with a cart," she says. "Families who can\'t pay are losing their beds to it. There\'s a crowd outside, and it will turn ugly before dark."'
        : "The Treasury's tax collectors come to Tallow Street with a cart and four men from the watch. Families who can't pay are losing their furniture to the cart. A crowd has gathered outside the hall.",
      dagny && s.flags.strike_joined && '"Your people stood on the picket with us last summer. Stand with us again."',
      dagny && s.flags.dagny_refused && '"You left Ansel to the galleys, so I don\'t expect much from you."',
      'The Treasury will pay a guild to guard its collectors. The families who lose their beds need somewhere to sleep.',
    );
  },
  choices: levyChoices,
};

export const ACT2_ANSWER_STORY: EventDef[] = [CHAIN_HOUSE_SOLD, ASKE_FORECLOSURE, ALMONER_SEAT, LEVY_RIOT];

// ---------------------------------------------------------------------------
// Act II part C story contracts
// ---------------------------------------------------------------------------

const P = (name: string, approaches: PhaseDef['approaches'], weight: number, danger: number, text: string): PhaseDef => ({ name, approaches, weight, danger, text });

export const ACT2_ANSWER_CONTRACTS: ContractTemplate[] = [
  {
    id: 'hold_aske',
    type: 'Story',
    titles: ['Holding Aske'],
    patrons: ['fourteen'],
    description:
      "Ostrander's assessors are coming to Lady Aske's castle on Drover's Road with men from Quay Street to take the keys. Hold the gate with her people and send them back to Varrow without them.",
    regions: ['drovers'],
    threat: [5, 5],
    tags: ['open_road'],
    hidden: [['thugs', 'soldiers']],
    phases: [
      P('Barring the Gate', ['endurance', 'assault'], 0.9, 0.4, "Get to Aske before the assessors and bar the gate with Lady Aske's people."),
      P("The Assessors' Men", ['assault', 'guile'], 1.2, 0.9, 'The men from Quay Street try the gate. Hold it.'),
      P('Sending Them Home', ['guile', 'assault'], 0.9, 0.5, 'Make the assessors leave without the keys and without a fight they can take back to the bank.'),
    ],
    expedition: { length: 'medium' },
    baseReward: 60,
    perThreat: 0,
    onSuccess: { standing: { fourteen: 10, ostranders: -10 } },
    onFailure: {},
    successStory: { npcs: [{ id: 'aske', attitude: 15 }] },
    contestChance: 0,
    minSquad: 2,
    maxSquad: 5,
    weight: 0,
    story: true,
    successFlag: 'aske_castle_held',
    failFlag: 'aske_castle_lost',
    expireFlags: ['aske_castle_lost'],
    expire: { title: 'The assessors took Aske', text: "No squad went to Aske. The bank's assessors took the keys, and Lady Aske left for her cousins in Harrowmere." },
  },
];
