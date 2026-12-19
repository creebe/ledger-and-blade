// Act II, part C: the Answer (weeks 73–96). docs/design/ARC.md §1.8, scenes 45–52. Two scenes for
// each answer the Council can give the bank, each firing only on that answer: the sale (45, 46), the
// household tax (47, 48), thinner pennies (49, 50) and stopping payment (51, 52). Wired into
// STORY_EVENTS (events.ts) and, for Aske's castle, CONTRACT_TEMPLATES (contracts.ts). The weekly pay
// and costs these choices carry are in politics/aftermath.ts. See docs/STORY.md §5h.
import type { EventChoice, GameState, PhaseDef } from '../core/types';
import type { ContractTemplate } from './contracts';
import { CHAIN_GUARD_PAY, CHAIN_GUARD_UNTIL, PENNY_TRUTH_WEEK } from '../politics/aftermath';
import { PENNIES_BY_COUNT_PRICE, PENNIES_BY_COUNT_UNTIL } from './decrees';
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
      detail: `+${CHAIN_GUARD_PAY} silver a week through week ${CHAIN_GUARD_UNTIL}, when the bank's own guards arrive, while the guild's standing with Ostrander's is 0 or more. Ostrander's +10, Lower Town −8${s.flags.met_mudlarks ? ', Mudlarks −10' : ''}.${s.factions.ostranders.standing + 10 < 0 ? " The guild's standing with Ostrander's would still be below 0, so the bank won't pay until it rises." : ''}`,
      effects: { standing: { ostranders: 10, lowertown: -8, ...(s.flags.met_mudlarks ? { mudlarks: -10 } : {}) }, flag: 'chain_guard' },
      resultText: '"Good," Vorn says. "The first watch starts tomorrow night. The bank pays every week."',
    },
    // not once Wren runs the firm: she has stopped it working for the bank
    s.rivals.hobbs.active && !s.flags.hobbs_wren && {
      label: 'Send her to Hobb & Daughters.',
      detail: `No cost. Hobb & Daughters take the bank's pay for the chain house: their renown +3${s.npcs.isbet?.status === 'alive' ? ', Isbet +10' : ''}.`,
      effects: { rival: 'hobbs', rivalRenown: 3, flag: 'chain_hobbs', ...(s.npcs.isbet?.status === 'alive' ? { npcs: [{ id: 'isbet', attitude: 10 }] } : {}) },
      resultText: '"Hobb & Daughters work for the bank already," Vorn says. "I\'ll ask them."',
    },
    {
      label: 'No.',
      detail: 'Lower Town +3: the porters see the guild turn down the bank\'s work at the chain house.',
      effects: { standing: { lowertown: 3 }, flag: 'chain_declined' },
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
      s.flags.vorn_promise_broken && !s.flags.vorn_words_read && '"The guild promised to argue for the sale and didn\'t. I\'m here because I need people, not because I trust the guild."',
      '"The sale gave Ostrander\'s the chain house, where the river chain is raised and the tolls are paid. The bank\'s own guards arrive in the spring. Until then I need people at the chain house day and night."',
      `"I'll pay ${CHAIN_GUARD_PAY} silver a week through the winter. The porters won't like seeing the guild guard the bank's chain${s.flags.met_mudlarks ? ', and neither will the Mudlarks' : ''}."`,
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
      detail: `Adds the story contract "Holding Aske". Success: the castle stays with the family, Fourteen +10, Ostrander's −10, Aske +15. Failure, or letting it lapse: the castle is lost.${ferrers ? ' Ferrers −10: he asked the guild to stay out of it.' : ''}${s.flags.chain_guard ? " The bank stops paying for the chain house while the guild's standing with Ostrander's is below 0." : ''}`,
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
      detail: "+150 silver from the bank. Ostrander's +10, Aske −40, Fourteen −15. The castle is lost to the bank. The guild's people put Lady Aske out of it.",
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
          '"The bank\'s assessors took Lady Aske\'s castle this week," he says. "The sale paid the bank for a year, and the bank no longer needs the families\' goodwill on the Council. So it is collecting the castles the families pledged to it. It started with hers."',
          '"She went to her cousins in Harrowmere without asking the guild for help. She hasn\'t forgiven the guild for telling the assessors about her silver."',
          s.flags.fourteen_ferrers ? '"My families pay the bank every year, so it leaves our land and our tenants alone. I came to tell you before you heard it in the street."' : '"My families will be next. I came to tell you before you heard it in the street."',
        )
      : lines(
          'Lady Aske comes to the hall.',
          '"The Council sold what the Crown owned. That paid the bank for a year," she says. "The bank no longer needs the families\' goodwill on the Council, so now it is collecting the castles the Fourteen pledged to it. It starts with mine. The assessors come to Aske, my family\'s castle on Drover\'s Road, at the end of the month with men from Quay Street to take the keys."',
          s.flags.fourteen_ferrers && '"You backed Lord Ferrers at the families\' meeting. His families pay the bank every year, so the assessors leave their castles alone. Mine comes first."',
          s.flags.seat_silver_lost && '"The seat money never reached Quay Street, so the bank kept its two seats. The sale gave it a third. The families have no vote on the Council to stop this."',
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

const ODA_SEAT = "Saint Oda's takes one of the Treasury's three Council seats and votes on decrees from now on, including any the Council is about to vote on.";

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
      '"If the almshouse has a seat, it votes when the Council sets the Crown\'s money for firewood and bread. Now I go to the Treasury every winter and ask for it. The people at our gate are the ones paying the tax."',
      s.flags.salts_delivered && '"Your people brought the fever salts back from the Saltfens when the almshouse had none left. I want the guild\'s advice."',
      '"What would you do?"',
    ),
  choices: [
    {
      label: 'Take the seat.',
      detail: `${ODA_SEAT} Saint Oda's +10, Lower Town −6, Brune +5. Brune tells the Lower Town to pay the tax.`,
      effects: { seat: { from: 'exchequer', to: 'oda', n: 1 }, standing: { oda: 10, lowertown: -6 }, flag: 'oda_seat', npc: { id: 'brune', attitude: 5 } },
      resultText: '"Then I\'ll preach it on Sunday," Brune says. "God forgive me, but the almshouse needs the vote."',
    },
    {
      label: 'Take the seat and preach against the tax anyway.',
      detail: `${ODA_SEAT} Saint Oda's +10, Lower Town +4, Brune +5, Treasury −8, Fenn −15. Fenn gave the seat in return for a sermon in favor of the tax. He won't get it.`,
      effects: { seat: { from: 'exchequer', to: 'oda', n: 1 }, standing: { oda: 10, lowertown: 4, exchequer: -8 }, flags: ['oda_seat', 'oda_defiant'], npc: { id: 'brune', attitude: 5 }, npcs: [{ id: 'fenn', attitude: -15 }] },
      resultText: '"Fenn will be angry," Brune says. "The seat goes into the Council\'s book on Friday, and I preach on Sunday."',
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
    return [{ label: 'Continue', detail: 'No change.', effects: {}, resultText: "Jory files the Treasury's notice of the household tax." }];
  // Dagny speaks for the street while she still deals with the guild
  const dagny = !!s.flags.met_dagny && !s.flags.strike_broken && s.npcs.dagny?.status === 'alive';
  return [
    {
      label: 'Guard the collectors.',
      detail: `+150 silver. Treasury +8, Lower Town −12, Unrest −5${dagny ? ', Dagny −15' : ''}.`,
      effects: { crowns: 150, standing: { exchequer: 8, lowertown: -12 }, clocks: { unrest: -5 }, flag: 'collectors_guarded', ...(dagny ? { npc: { id: 'dagny', attitude: -15 } } : {}) },
      resultText: 'Your people walk the cart down Tallow Street. The crowd breaks up when more of the watch arrives.',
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
  // below Unrest 55 the tax is paid quietly: the report waits for the end of the window, in case the street turns
  condition: (s) => !!s.flags.answer_tax && s.week <= 94 && (s.clocks.unrest >= LEVY_RIOT_UNREST || s.week >= 90),
  title: 'The Tax Collectors on Tallow Street',
  text: (s) => {
    if (s.clocks.unrest < LEVY_RIOT_UNREST)
      return lines(
        "The Treasury's tax collectors go street by street through the Lower Town. Most households pay.",
        `Unrest is below ${LEVY_RIOT_UNREST}, so the street stays calm. The collectors finish Tallow Street in a day.`,
      );
    const dagny = s.npcs.dagny?.status === 'alive';
    return lines(
      s.flags.met_dagny && !s.flags.strike_broken && dagny
        ? 'Dagny Fell comes to the hall. "The tax collectors are on Tallow Street with a cart," she says. "Families who can\'t pay are losing their beds to it. There\'s a crowd outside. By dark it\'ll be a bloody fight."'
        : "The Treasury's tax collectors come to Tallow Street with a cart and four men from the watch. Families who can't pay are losing their furniture to the cart. A crowd has gathered outside the hall.",
      s.flags.met_dagny && !s.flags.strike_broken && dagny && s.flags.strike_joined && '"Your people stood on the picket with us at the strike. Stand with us again."',
      s.flags.met_dagny && !s.flags.strike_broken && dagny && s.flags.dagny_refused && !s.flags.strike_joined && '"You left Ansel to the galleys, so I don\'t expect much from you."',
      'The Treasury will pay 150 silver to a guild that guards its collectors. Families who have lost their beds need somewhere to sleep.',
    );
  },
  choices: levyChoices,
};

// ---------------------------------------------------------------------------
// 49 Plaice Tests the New Penny (Master Assayer Plaice, else the new Master Assayer; thinner pennies).
// The new penny is lighter than the Council's decree allows: the mint is taking a second cut. Plaice's
// license obliges him to publish; Fenn has asked him to wait. After penny_proof the guild holds
// Mirela Dask's figures on the same pennies.
// ---------------------------------------------------------------------------

/** What the guild gets from the lender for the weights: more with Mirela's figures as well (penny_proof). */
const figuresPrice = (s: GameState) => (s.flags.penny_proof ? 200 : 150);

const pennyChoices = (s: GameState): EventChoice[] => {
  if (s.npcs.plaice?.status !== 'alive')
    return [{ label: 'Continue', detail: 'Coin Trust −10.', effects: { clocks: { cointrust: -10 }, flag: 'penny_published' }, resultText: "The lender's moneychangers start weighing every penny the same afternoon." }];
  return [
    {
      label: "We'll guard you.",
      detail: "Coin Trust −10, Treasury −8, the lender +8, Plaice +20. The Assay Office's feud with the guild −15. Plaice publishes the weights at the Assay Office door.",
      effects: { clocks: { cointrust: -10 }, standing: { exchequer: -8, weighhouse: 8 }, rival: 'assay', feud: -15, flag: 'penny_published', npc: { id: 'plaice', attitude: 20 } },
      resultText: 'Your people stand at the Assay Office door while Plaice pins up the weights. By evening the moneychangers on Quay Street have copied them out.',
    },
    {
      label: 'Ask him to wait until next summer.',
      detail: `−3 Influence. Treasury +6, Fenn +10, Plaice −10. The truth comes out anyway in week ${PENNY_TRUTH_WEEK}: Coin Trust −15 then.`,
      requires: { influence: 3 },
      effects: { influence: -3, standing: { exchequer: 6 }, flag: 'penny_delayed', npc: { id: 'plaice', attitude: -10 }, npcs: [{ id: 'fenn', attitude: 10 }] },
      resultText: `"Clause four allows a delay at the Crown's request," Plaice says. "I will publish next summer."`,
    },
    {
      label: 'Sell the figures to the lender.',
      detail: `+${figuresPrice(s)} silver${s.flags.penny_proof ? ", with Mirela's figures sold as well" : ''}. The lender +10, Treasury −10, Plaice −15. The lender's moneychangers start weighing pennies before the news is out. Plaice publishes at the end of the month anyway: Coin Trust −10.`,
      effects: { crowns: figuresPrice(s), clocks: { cointrust: -10 }, standing: { weighhouse: 10, exchequer: -10 }, flag: 'penny_sold_lender', npc: { id: 'plaice', attitude: -15 } },
      resultText: "The lender's clerk counts out the silver. The moneychangers have new scales on their tables by the end of the week.",
    },
  ];
};

const PLAICE_PENNY: EventDef = {
  id: 'plaice_penny',
  story: true,
  window: [74, 82],
  // a story beat stays ready after its window closes: last week 86
  condition: (s) => !!s.flags.answer_debase && !!s.flags.assay_active && s.week <= 86,
  title: 'Plaice Tests the New Penny',
  text: (s) =>
    s.npcs.plaice?.status !== 'alive'
      ? lines(
          `${(s.rivals.assay.dormantUntil ?? 0) > s.week ? "The Assay Office's clerks have pinned the Office's test" : "The new Master Assayer has pinned the Assay Office's test"} of the new penny to its door. The penny carries less silver than the Council's decree allows: the decree takes a fifth of the silver out, and the mint has taken a quarter.`,
          `The Assay Office's license from the Crown obliges it to publish what it finds in the city's coin. ${(s.rivals.assay.dormantUntil ?? 0) > s.week ? 'The clerks' : 'The Master Assayer'} published at once.`,
        )
      : lines(
          'Master Assayer Plaice comes to the hall.',
          '"The new penny is lighter than the Council\'s decree allows," he says. "The decree takes a fifth of the silver out. The mint is taking a quarter. Someone at the Treasury\'s mint has taken a second cut. Here are my figures."',
          '"Clause four of the Assay Office\'s license from the Crown obliges me to publish what I find in the city\'s coin. Lord Treasurer Fenn has asked me to wait until next summer."',
          s.flags.penny_proof && '"I am told the guild holds Mirela Dask\'s figures on the Treasury\'s pennies from last year. They show the same thing."',
          '"I publish at the Assay Office door at the end of the month. The Treasury will be angry with me, and the lender will start weighing every penny. I would like the guild\'s people at the door that day."',
        ),
  choices: pennyChoices,
};

// ---------------------------------------------------------------------------
// 50 The Lender Weighs Every Penny (Coster; else Orme in the wool merchant's start, else Alderman Joan
// Pruitt; thinner pennies). The lender's moneychangers weigh every penny and refuse the light ones,
// and stalls in the Lower Town close.
// ---------------------------------------------------------------------------

const scalesChoices = (s: GameState): EventChoice[] => {
  const coster = s.npcs.coster?.status === 'alive';
  return [
    {
      label: 'Guard the scales.',
      detail: `+100 silver. The lender +10, Lower Town −8${coster ? ', Coster +10' : ''}.`,
      effects: { crowns: 100, standing: { weighhouse: 10, lowertown: -8 }, flag: 'scales_guarded', ...(coster ? { npc: { id: 'coster', attitude: 10 } } : {}) },
      resultText: "Your people stand by the city scales for a month. The crowds stay back.",
    },
    {
      label: 'Take pennies by count at the hall.',
      detail: `Lower Town +8, the lender −6. The guild's suppliers want more pennies for the same goods: supplies cost ${Math.round((PENNIES_BY_COUNT_PRICE - 1) * 100)}% more through week ${PENNIES_BY_COUNT_UNTIL}.`,
      effects: { standing: { lowertown: 8, weighhouse: -6 }, flag: 'pennies_by_count' },
      resultText: 'Jory chalks a sign on the hall door: the guild takes a penny as a penny. The stalls on Tallow Street send the guild their trade.',
    },
    {
      label: 'Stay out.',
      detail: 'Unrest +3.',
      effects: { clocks: { unrest: 3 }, flag: 'scales_out' },
      resultText: 'Two more stalls close on Fish Quay that week.',
    },
  ];
};

const SCALES_FIGHT: EventDef = {
  id: 'scales_fight',
  story: true,
  window: [82, 92],
  // a story beat stays ready after its window closes: last week 94
  condition: (s) => !!s.flags.answer_debase && s.week <= 94,
  title: 'The Lender Weighs Every Penny',
  text: (s) =>
    lines(
      s.npcs.coster?.status === 'alive'
        ? s.flags.coster_squeezed
          ? 'Alderman Coster has avoided your people since the guild used his page from the river strongbox. He sends a clerk from the city scales with a letter.'
          : 'Alderman Coster comes to the hall.'
        : s.start?.backer === 'merchant'
          ? 'Matthias Orme comes to the hall.'
          : 'Alderman Joan Pruitt, who now speaks for the lender at the city scales, comes to the hall.',
      s.npcs.coster?.status === 'alive'
        ? `"The lender weighs every penny at the city scales against a full-weight penny of the old king\'s, to the grain," Coster ${s.flags.coster_squeezed ? 'writes' : 'says'}. "A light penny is taken at what it weighs. Two stalls on Fish Quay closed yesterday, and a crowd threw mud at my clerks this morning. The lender will pay 100 silver for the guild to guard the scales for a month."`
        : s.start?.backer === 'merchant'
          ? '"The lender\'s moneychangers weigh every penny now," Orme says. "They take a light penny at what it weighs. Stalls are closing in the Lower Town. The crowds blame the scales. I\'d count it a favor if your people guarded the city scales for a month. The lender pays 100 silver."'
          : '"The lender\'s moneychangers weigh every penny now," Pruitt says. "They take a light penny at what it weighs. Stalls are closing in the Lower Town. The crowds blame the scales. The lender will pay 100 silver for the guild to guard the city scales for a month."',
      s.npcs.coster?.status === 'alive' && s.flags.coster_owned && '"Before the vote you made the lender vote your way. I would like something back for it."',
      s.flags.penny_sold_lender && "The lender has had the Assay Office's figures since the guild sold them. The Assay Office pinned the weights to its door at the end of that month.",
      s.flags.penny_published && "The Assay Office's weights for the new penny are pinned on its door.",
      s.flags.penny_delayed && "The Assay Office hasn't published the weights of the new penny yet. The moneychangers use their own scales.",
      "The Lower Town's traders want someone who will take a penny as a penny.",
    ),
  choices: scalesChoices,
};

// ---------------------------------------------------------------------------
// 51 Notice of Collection (Vorn; stopping payment). The bank's formal answer: under the treaty it may
// collect from any Crown property, starting with the river. Vorn offers the guild a retainer first.
// ---------------------------------------------------------------------------

/** The bank's retainer for a licensed guild after the Crown stops paying (scene 51). */
export const BANK_RETAINER = 300;

const NOTICE_OF_COLLECTION: EventDef = {
  id: 'notice_of_collection',
  story: true,
  npcs: ['vorn'],
  window: [74, 78],
  // a story beat stays ready after its window closes: last week 82
  condition: (s) => !!s.flags.answer_default && s.week <= 82,
  title: 'Notice of Collection',
  speaker: 'Factor Vorn',
  text: (s) =>
    lines(
      'Factor Vorn comes to the hall with a printed notice.',
      s.flags.vorn_carry && !s.flags.vorn_promise_broken && '"The guild argued for the sale, as it promised," she says. "The Council stopped paying anyway. I came to you first."',
      s.flags.vorn_words_read && '"You read my words to the Council. I\'m here anyway, because the bank wants licensed guilds on its side."',
      s.flags.vorn_promise_broken && !s.flags.vorn_words_read && '"The guild promised to argue for the sale and didn\'t. The bank still wants licensed guilds on its side."',
      '"This is Ostrander\'s notice to the Crown. The Crown has stopped paying, so under the treaty the bank may collect from any Crown property it chooses. It starts by closing the river at the chain."',
      `"Before it starts, the bank is offering licensed guilds a retainer: ${BANK_RETAINER} silver now, for the guild's work when the bank calls on it next year."`,
      s.flags.first_call_refused && '"You already turned down the bank once, after it paid 200 silver of your loan. I\'m asking again."',
    ),
  choices: [
    {
      label: "We'll take the retainer.",
      detail: `+${BANK_RETAINER} silver. Ostrander's +20, Lower Town −10, Treasury −10. The guild has promised the bank its work next year.`,
      effects: { crowns: BANK_RETAINER, standing: { ostranders: 20, lowertown: -10, exchequer: -10 }, flag: 'bank_side' },
      resultText: '"Good," Vorn says. She counts the silver onto Jory\'s desk. "The bank will send for you in the spring."',
    },
    {
      label: 'No.',
      detail: "Ostrander's −10, Lower Town +4.",
      effects: { standing: { ostranders: -10, lowertown: 4 }, flag: 'bank_refused' },
      resultText: '"Then the bank will hire someone else," Vorn says.',
    },
    {
      label: 'Give us until the spring.',
      detail: 'Guile check (difficulty 14). Success: no cost, and the bank asks again in the spring. Failure: Ostrander\'s −10 and Vorn −10, and Vorn writes it down as a no.',
      check: { approach: 'guile', difficulty: 14 },
      effects: { flag: 'bank_undecided' },
      failEffects: { flag: 'bank_refused', standing: { ostranders: -10 }, npc: { id: 'vorn', attitude: -10 } },
      resultText: '"The spring, then," Vorn says. "The bank will ask again."',
      failText: '"The bank wants an answer now," Vorn says. "I\'ll write it down as a no."',
    },
  ],
};

// ---------------------------------------------------------------------------
// 52 The Empty Seats (Fenn; stopping payment). Ostrander's members have left the Council since the Crown
// stopped paying. Fenn asks whom the guild would back for the bank's seats (ARC §4).
// ---------------------------------------------------------------------------

/** Influence the guild spends to back someone for the bank's empty seats (scene 52). */
export const SEATS_WALK_COST = 3;

const seatsChoices = (s: GameState): EventChoice[] => {
  const n = s.council.seats.ostranders ?? 0;
  const seats = n === 1 ? "Ostrander's seat" : `Ostrander's ${n} seats`;
  return [
    s.flags.met_fourteen && {
      label: 'The Fourteen.',
      detail: `−${SEATS_WALK_COST} Influence. The Fourteen take ${seats} and vote on decrees from now on, including any the Council is about to vote on. Fourteen +8, Lower Town −4.`,
      requires: { influence: SEATS_WALK_COST },
      effects: { influence: -SEATS_WALK_COST, seat: { from: 'ostranders', to: 'fourteen', n }, standing: { fourteen: 8, lowertown: -4 }, flag: 'seats_fourteen' },
      resultText: '"Then I\'ll put the families\' names to the Council," Fenn says.',
    },
    {
      label: 'The Lower Town.',
      detail: `−${SEATS_WALK_COST} Influence. The Lower Town takes ${seats} and votes on decrees from now on, including any the Council is about to vote on. Lower Town +8, the lender −4.`,
      requires: { influence: SEATS_WALK_COST },
      effects: { influence: -SEATS_WALK_COST, seat: { from: 'ostranders', to: 'lowertown', n }, standing: { lowertown: 8, weighhouse: -4 }, flag: 'seats_lowertown' },
      resultText: '"The aldermen won\'t like it," Fenn says. "I\'ll put it to the Council."',
    },
    {
      label: 'Leave them empty.',
      detail: `No cost. ${n === 1 ? 'The seat stays empty' : 'The seats stay empty'} and ${n === 1 ? "doesn't" : "don't"} vote.`,
      effects: { seat: { from: 'ostranders', to: 'vacant', n }, flag: 'seats_empty' },
      resultText: '"Very well. I\'ll tell the Council the seats stay empty," Fenn says.',
    },
  ].filter(Boolean) as EventChoice[];
};

const SEATS_WALK: EventDef = {
  id: 'seats_walk',
  story: true,
  npcs: ['fenn'],
  window: [78, 86],
  // a story beat stays ready after its window closes: last week 90
  condition: (s) => !!s.flags.answer_default && (s.council.seats.ostranders ?? 0) > 0 && s.week <= 90,
  title: 'The Empty Seats',
  speaker: 'Lord Treasurer Fenn',
  text: (s) => {
    const n = s.council.seats.ostranders ?? 0;
    return lines(
      'Lord Treasurer Fenn comes to the hall.',
      `"I'm sorry to trouble you," he says. "Since the Crown stopped paying, Ostrander's ${n === 1 ? 'member hasn\'t' : `${n === 2 ? 'two' : 'three'} members haven't`} come to the Council. ${n === 1 ? 'The seat counts' : 'The seats count'} as empty until the Council gives ${n === 1 ? 'it' : 'them'} to someone else."`,
      s.flags.bank_side && '"I know the bank paid the guild a retainer. I\'m asking anyway."',
      `"I would like the guild's view on who should have ${n === 1 ? 'it' : 'them'}. Backing anyone for ${n === 1 ? 'it' : 'them'} will cost the guild ${SEATS_WALK_COST} Influence in favors at the Council."`,
    );
  },
  choices: seatsChoices,
};

export const ACT2_ANSWER_STORY: EventDef[] = [CHAIN_HOUSE_SOLD, ASKE_FORECLOSURE, ALMONER_SEAT, LEVY_RIOT, PLAICE_PENNY, SCALES_FIGHT, NOTICE_OF_COLLECTION, SEATS_WALK];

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
      "Ostrander's assessors are coming to Lady Aske's castle on Drover's Road with men from Quay Street to take the keys. Hold the gate with her people and send the assessors back to Varrow without the keys.",
    regions: ['drovers'],
    threat: [5, 5],
    tags: ['open_road'],
    hidden: [['thugs', 'soldiers']],
    phases: [
      P('Barring the Gate', ['endurance', 'assault'], 0.9, 0.4, "Get to Aske before the assessors and bar the gate with Lady Aske's people."),
      P("The Assessors' Men", ['assault', 'guile'], 1.2, 0.9, 'The men from Quay Street try the gate. Hold it.'),
      P('Sending Them Home', ['guile', 'assault'], 0.9, 0.5, 'Make the assessors leave without the keys. Avoid a fight the bank could hold against the guild.'),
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
