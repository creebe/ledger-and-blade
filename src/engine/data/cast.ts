// The wider cast of Act I: a face for every faction and rival, and follow-ups
// that react to what the guild did earlier. See docs/STORY.md, sections 4 and 5.
import { ANSWER_VOTE } from './act2-council';
import { loanStillDue } from '../core/util';
import type { EventChoice, GameState, Member } from '../core/types';

/** Met Dagny already. A save from before v0.19.4 has dagny_contact or dagny_friend but no met_dagny. */
const metDagny = (s: GameState) => !!(s.flags.met_dagny || s.flags.dagny_contact || s.flags.dagny_friend);
import type { EventDef } from './events';
import { epithetOptions, signatureOptions, SIGNATURES } from '../people/legends';

const first = (m?: Member) => (m ? m.name.split(' ')[0] : 'They');
const fired = (s: GameState, id: string) => s.eventWeeks[id] !== undefined;
const FIGHTERS = ['vanguard', 'skirmisher', 'marksman'];

// ---------------------------------------------------------------------------
// Story beats
// ---------------------------------------------------------------------------

const costerChoices: EventChoice[] = [
  {
    label: 'Take the job',
    detail: 'Adds the story contract "Short Weight at Hesketh\'s". Success: Lender +6, Lower Town +4, loan −40.',
    effects: { unlockContract: 'false_weights', flag: 'coster_job', npc: { id: 'coster', attitude: 10 } },
    resultText: '"Good. Keep the receipt. Hesketh will say you bought the sack somewhere else."', // style: voice
  },
  {
    label: 'Ask for something now as well',
    detail: 'Guile check. Success: loan −20 today, and the job. Failure: Coster −5, and the job.',
    check: { approach: 'guile', difficulty: 13 },
    effects: { unlockContract: 'false_weights', flag: 'coster_terms', flags: ['coster_job'], loan: -20, npc: { id: 'coster', attitude: 5 } },
    failEffects: { unlockContract: 'false_weights', flag: 'coster_job', npc: { id: 'coster', attitude: -5 } },
    resultText: 'He does a quick sum and agrees to take twenty off the note today.',
    failText: '"No," he says. "The job is still yours."',
  },
  {
    label: 'Decline',
    detail: 'Coster −10, Lender −2',
    effects: { standing: { weighhouse: -2 }, npc: { id: 'coster', attitude: -10 } },
    resultText: '"As you like." He makes a note of it on a card.',
  },
];

function paskChoices(): EventChoice[] {
  return [
    {
      label: "We'll buy through you.",
      detail: "Mudlarks +22 (supplies cost 10% less at 20 or more). Heat +4, Ostrander's −3.",
      effects: { flags: ['met_mudlarks', 'pask_deal'], standing: { mudlarks: 22, ostranders: -3 }, heat: 4, npc: { id: 'pask', attitude: 15 } },
      resultText: '"Good." She spits in her palm and holds it out. You shake on it.',
    },
    {
      label: 'Just this once. Sell us a cartload.',
      detail: '−25 silver, +15 supplies, Mudlarks +6',
      requires: { crowns: 25 },
      effects: { flag: 'met_mudlarks', crowns: -25, supplies: 15, standing: { mudlarks: 6 } },
      resultText: 'Two boys bring the sacks up the river steps after dark.',
    },
    {
      label: 'Report her to the toll-men',
      detail: "Ostrander's +6, Mudlarks −30. At −25 or worse, things go missing from your stores.",
      effects: { flags: ['met_mudlarks', 'pask_reported'], standing: { ostranders: 6, mudlarks: -30 }, npc: { id: 'pask', attitude: -40 } },
      resultText: "The toll-men raid the flats the next morning and find only a warm brazier. Pask's people start watching your back door.",
    },
    {
      label: 'Not for us',
      detail: 'Mudlarks −2',
      effects: { flag: 'met_mudlarks', standing: { mudlarks: -2 } },
      resultText: '"Suit yourself."',
    },
  ];
}

function bruneChoices(s: GameState): EventChoice[] {
  const c: (EventChoice | false)[] = [
    {
      label: "We'll fetch the salts.",
      detail: 'Adds the story contract "Salts for Saint Oda\'s". It pays little. Success: Saint Oda\'s +12, Lower Town +4.',
      effects: { unlockContract: 'fever_salts', flag: 'met_oda', npc: { id: 'brune', attitude: 10 } },
      resultText: '"Thank you. Bring dry sacks, because wet salt is useless."',
    },
    !s.flags.brune_q_bank && {
      label: 'Ask how the almshouse pays for its firewood',
      effects: { flag: 'brune_q_bank' },
      next: 'bank',
      resultText: '',
    },
    {
      label: 'Give her the money instead',
      detail: "−40 silver, Saint Oda's +8",
      requires: { crowns: 40 },
      effects: { flag: 'met_oda', crowns: -40, standing: { oda: 8 }, npc: { id: 'brune', attitude: 5 } },
      resultText: 'She counts it and thanks you.',
    },
    {
      label: "We can't spare anyone.",
      detail: "Saint Oda's −4",
      effects: { flag: 'met_oda', standing: { oda: -4 }, npc: { id: 'brune', attitude: -5 } },
      resultText: '"I understand. It\'s a hard year for everyone."',
    },
  ];
  return c.filter(Boolean) as EventChoice[];
}

function mayneChoices(s: GameState, m?: Member): EventChoice[] {
  const loyal = (m?.loyalty ?? 0) >= 50;
  const c: (EventChoice | false)[] = [
    !s.flags.mayne_q_ford && {
      label: 'Ask what happened to the Ninth after the war',
      detail: '+1 Intel',
      effects: { flag: 'mayne_q_ford', intel: 1 },
      next: 'ford',
      resultText: '',
    },
    {
      label: 'Match his offer',
      detail: `${first(m)}: wage +2, loyalty +15. Mayne −5. The Ninth will remember being outbid.`,
      effects: { flag: 'ninth_active', member: { wage: 2, loyalty: 15 }, rival: 'ninth', rivalAggression: 0.1, npc: { id: 'mayne', attitude: -5 } },
      resultText: 'Mayne laughs. "Fair enough! I\'d have done the same."',
    },
    {
      label: `Let ${first(m)} decide`,
      detail: `If ${first(m)}'s loyalty is under 50 (it is ${Math.round(m?.loyalty ?? 0)}), they go with Mayne.`,
      effects: loyal
        ? { flag: 'ninth_active', member: { loyalty: 10 }, npc: { id: 'mayne', attitude: 5 } }
        : { flag: 'ninth_active', member: { leaves: true }, rival: 'ninth', rivalRenown: 2, npc: { id: 'mayne', attitude: 10 } },
      resultText: loyal
        ? `${first(m)} thanks Mayne for the drink and says no. Mayne takes it well.`
        : `${first(m)} says they'll go with Mayne. They collect their things the next morning.`,
    },
    {
      label: 'Remind them they are under contract',
      detail: `${first(m)}: loyalty −15. Mayne −10.`,
      effects: { flag: 'ninth_active', member: { loyalty: -15 }, npc: { id: 'mayne', attitude: -10 } },
      resultText: `${first(m)} finishes the drink and stays. Mayne lets it go, but he is annoyed with you.`,
    },
  ];
  return c.filter(Boolean) as EventChoice[];
}

function isbetChoices(): EventChoice[] {
  return [
    {
      label: 'Agreed',
      detail: 'Isbet +20. Hobb & Daughters contest fewer of your contracts.',
      effects: { flag: 'isbet_pact', rivalAggression: -0.1, npc: { id: 'isbet', attitude: 20 } },
      resultText: 'She writes the split on a beer mat, tears it in half and gives you one half.',
    },
    {
      label: 'Tell Marta about this',
      detail: 'Marta +20, Isbet −30. The Hobbs ease off a little.',
      effects: { flag: 'isbet_betrayed', rivalAggression: -0.1, npc: { id: 'marta', attitude: 20 }, npcs: [{ id: 'isbet', attitude: -30 }] },
      resultText: 'You send Marta a short note. She replies with a cake and a card that says "Thank you, dear." Isbet stops going to the Copper Kettle when your people are there.',
    },
    {
      label: 'No arrangement',
      detail: 'Isbet −5',
      effects: { npc: { id: 'isbet', attitude: -5 } },
      resultText: '"All right. It was a good offer."',
    },
  ];
}

function askeChoices(): EventChoice[] {
  return [
    {
      label: "We'll do it.",
      detail: 'Adds the story contract "The Aske Silver". It is illegal and well paid. Success: Fourteen +14, Ostrander\'s −6, Heat +6.',
      effects: { unlockContract: 'aske_plate', flag: 'met_fourteen', npc: { id: 'aske', attitude: 15 } },
      resultText: 'She shakes your hand with both of hers. She leaves the pay vague, but it turns out to be generous.',
    },
    {
      label: "Tell the bank's assessors",
      detail: "Ostrander's +8, Fourteen −20",
      effects: { flags: ['met_fourteen', 'aske_betrayed'], standing: { ostranders: 8, fourteen: -20 }, npc: { id: 'aske', attitude: -40 }, npcs: [{ id: 'vorn', attitude: 5 }] },
      resultText: 'The assessors reach Aske two days early and list every spoon. Lady Aske sends you a copy of the inventory with your name underlined.',
    },
    {
      label: 'Not our business',
      detail: 'Fourteen −3',
      effects: { flag: 'met_fourteen', standing: { fourteen: -3 } },
      resultText: '"No, I suppose it isn\'t." She climbs back into her carriage and leaves.',
    },
  ];
}

export const CAST_STORY: EventDef[] = [
  {
    id: 'coster_interest',
    story: true,
    npcs: ['coster'],
    window: [3, 5],
    chance: 0.5,
    title: 'The Man with the Scales',
    speaker: 'Alderman Piet Coster',
    text: (s) =>
      'Alderman Piet Coster, one of the merchants who run the lender, arrives with a clerk and a small brass balance.\n\n' +
      (s.loans[0] && (s.loans[0].paidAhead ?? 0) > 0
        ? `"Your first payment on the note falls due in week six. You've already paid ${Math.floor(s.loans[0].paidAhead ?? 0)} silver early, so ${loanStillDue(s.loans[0])} silver is still due."\n\n`
        : `"Your first payment on the note falls due in week six: ${s.loans[0] ? loanStillDue(s.loans[0]) : 48} silver exactly."\n\n`) +
      '"I also have a small job, if you want it."',
    choices: [
      { label: "What's the job?", effects: {}, next: 'job', resultText: '' },
      {
        label: "We'll pay on time.",
        detail: 'Coster +2',
        effects: { npc: { id: 'coster', attitude: 2 } },
        resultText: '"Good. Week six, then."',
      },
    ],
    nodes: {
      job: {
        speaker: 'Alderman Coster',
        text:
          '"Hesketh, on Fish Quay. He sells grain by the bushel, and I think his bushel is short by a fifteenth. I can\'t prove it myself. We both work for the lender, so if I\'m seen checking his store there will be a complaint against me."\n\n' +
          '"Buy a sack and weigh it on honest scales, then get a look at the measure he keeps under the counter. If I\'m right, I\'ll take forty silver off your note."',
        choices: [{ label: 'Who buys from Hesketh?', detail: '+1 Intel', effects: { intel: 1 }, next: 'who', resultText: '' }, ...costerChoices],
      },
      who: {
        speaker: 'Alderman Coster',
        text: '"Half the bakers in the Lower Town."',
        choices: costerChoices,
      },
    },
  },
  {
    id: 'pask_chain',
    story: true,
    npcs: ['pask'],
    window: [6, 10],
    chance: 0.45,
    title: 'Under the Chain',
    text: (s) =>
      (fired(s, 'informant')
        ? 'The mudlark girl who offered you gossip comes back with a message. '
        : 'A girl from the river, filthy to the knees, brings you a message. ') +
      'Someone wants to meet you on the flats under Fish Quay at low tide.\n\n' +
      'She is a small woman in an oilskin coat, sitting on a crate in the mud beside a brazier with a kettle on it. People around her are selling salvage from the river. They are the Mudlarks, the scavengers and smugglers who work the river flats.\n\n' +
      '"I\'m Wenna Pask. Will you have some tea?"',
    choices: [
      { label: 'Take the tea', effects: {}, next: 'pitch', resultText: '' },
      { label: 'Ask why she picked your guild', effects: {}, next: 'why', resultText: '' },
    ],
    nodes: {
      why: {
        speaker: 'Wenna Pask',
        text: (s) =>
          (s.flags.riot_fed
            ? '"Who fed the Lower Town when the levy came in? People down here remember that."'
            : s.flags.riot_broken
              ? '"Who cleared the bread market for the Treasury? A guild like that can stomach a little smuggling."'
              : '"Who else is new in town and short of money?"') +
          '\n\n"The bank takes a toll on everything that comes under the chain, your supplies included." She points at a gap in the river wall where the water runs shallow. "Some things come in another way."\n\n' +
          '"Buy through me and you\'ll pay what things are worth instead of what Ostrander\'s charges. It breaks the treaty, but what has the treaty done for you?"',
        choices: paskChoices,
      },
      pitch: {
        speaker: 'Wenna Pask',
        text:
          '"The bank takes a toll on everything that comes under the chain, your supplies included." She points at a gap in the river wall where the water runs shallow. "Some things come in another way."\n\n' +
          '"Buy through me and you\'ll pay what things are worth instead of what Ostrander\'s charges. It breaks the treaty, but what has the treaty done for you?"',
        choices: paskChoices,
      },
    },
  },
  {
    id: 'brune_salts',
    story: true,
    npcs: ['brune'],
    window: [8, 11],
    chance: 0.45,
    title: 'Fever Salts',
    speaker: 'Sister Agathe Brune',
    text:
      "A Sister from Saint Oda's, the hospital church by the river gate, is waiting in your counting-room.\n\n" +
      '"I\'m Agathe Brune, the almoner. I\'ll be quick, because I\'ve left forty sick people at the almshouse.\n\n' +
      '"The fever is bad in the Lower Town this year. It\'s the water, it always is. I need salts from the Saltfens marshes to treat it, and the apothecaries want two silver an ounce. I can\'t pay that."',
    choices: bruneChoices,
    nodes: {
      bank: {
        speaker: 'Sister Brune',
        text:
          '"Some of it is the bank\'s money. Ostrander\'s gives to the almshouse every quarter. I preach against usury on Sunday and buy firewood with the bank\'s money on Monday."\n\n' +
          '"If that bothers you, help me do without it."',
        choices: bruneChoices,
      },
    },
  },
  {
    id: 'mayne_offer',
    story: true,
    npcs: ['mayne'],
    window: [10, 14],
    chance: 0.45,
    title: 'An Offer for Your Best',
    speaker: 'Captain Rufus Mayne',
    member: (_s, m) => m.status === 'idle' && (FIGHTERS.includes(m.profession) || m.level >= 2),
    text: (_s, m) =>
      'A new company has come to Varrow: the Ninth, a royal regiment disbanded after the war that now works for hire. They have rented the upstairs of the Copper Kettle, and their captain is recruiting.\n\n' +
      `Today he is buying drinks for ${m?.name}. You find the two of them at a corner table. Captain Rufus Mayne gets up to shake your hand.\n\n` +
      `"You'll be the guildmaster! I've been telling ${first(m)} what we pay. I'll be honest with you: it's more than you pay."` +
      (m?.traits.includes('veteran') ? `\n\n${first(m)} and Mayne both fought at Cassel Ford, the battle that lost the war.` : ''),
    choices: mayneChoices,
    nodes: {
      ford: {
        speaker: 'Captain Mayne',
        text: (_s, m) =>
          '"Disbanded, under article nine of the treaty! They paid us off in silver pennies, and a year later the pennies were worth half."\n\n' +
          '"So we kept the name and went freelance."' +
          (m?.traits.includes('veteran') ? ` ${first(m)} was paid off the same way.` : ''),
        choices: mayneChoices,
      },
    },
  },
  {
    id: 'vorn_board',
    story: true,
    npcs: ['vorn'],
    after: ['ostrander_agent', 'silver_summons'],
    window: [8, 14],
    chance: 0.9,
    // only while the convoy is still on the board: once a squad has left with it, the date can't matter
    condition: (s) => !!s.flags.silver_accepted && s.board.some((c) => c.templateId === 'silver_convoy'),
    title: 'Vorn Asks About the Silver',
    speaker: 'Factor Vorn',
    text: () =>
      'Vorn calls in on her way back from the river.\n\n"I hear you\'ve taken the Crown\'s silver," she says. "I\'d like to know when it leaves. The bank has a factor waiting for it at Anselm."',
    choices: (s) =>
      [
        {
          label: 'Tell her when the wagons leave',
          detail: "Ostrander's +6. The convoy will meet more trouble on the road.",
          effects: { standing: { ostranders: 6 }, flag: 'vorn_told', addTag: { template: 'silver_convoy', tag: 'soldiers' }, npc: { id: 'vorn', attitude: 10 } },
          resultText: 'She writes the date in her small book. "Thank you. That\'s very helpful."', // style: voice
        },
        {
          label: 'Give her the wrong date',
          detail: 'Guile check. Failure: Vorn −10.',
          check: { approach: 'guile', difficulty: 13 },
          effects: { flag: 'vorn_misled' },
          failEffects: { npc: { id: 'vorn', attitude: -10 } },
          resultText: 'You give her a date a week out. She writes it down and thanks you.',
          failText: 'She writes it down, then looks up. "That isn\'t true, is it?"',
        },
        !!(s.flags.vorn_slip || s.flags.vorn_q_want) && {
          label: 'Ask her straight out whether the bank wants the silver to fail',
          detail: 'Vorn +5. Reveals a danger on the convoy.',
          effects: { flag: 'vorn_honest', revealContract: 'silver_convoy', npc: { id: 'vorn', attitude: 5 } },
          resultText: '"Some of the partners would prefer it. I wouldn\'t, because I\'d have to clean up the mess." Before she goes, she tells you which stretch of the road to worry about.',
        },
        {
          label: "Tell her it's guild business",
          detail: 'Vorn −3',
          effects: { npc: { id: 'vorn', attitude: -3 } },
          resultText: '"Fair enough." She leaves.',
        },
      ].filter(Boolean) as EventChoice[],
  },
  {
    id: 'dagny_brother',
    story: true,
    npcs: ['dagny'],
    after: ['bread_riot'],
    window: [11, 15],
    chance: 0.5,
    title: 'Dagny Asks',
    speaker: 'Dagny Fell',
    // Every riot outcome leads here. A guild that fed the crowd already knows her; any other guild meets her now,
    // and how it handled the riot sets how she starts with it.
    text: (s) =>
      (metDagny(s)
        ? 'Dagny comes in without knocking.\n\n'
        : 'A big woman with a cargo hook on her belt comes in without knocking. "Dagny Fell. I carry for the Porters\' Fraternity, the porters of the Lower Town."\n\n') +
      '"My idiot brother Ansel got caught under the chain with a boatload of wool. The bank\'s toll-men have him in the chain-house. When the next cart of prisoners leaves for the galleys at Port Anselm, he goes with it."\n\n' +
      (metDagny(s)
        ? '"I hate asking for help. I\'m asking."' + (s.flags.dagny_friend ? ' "You helped us with the bread. I\'m hoping you\'ll help again."' : '')
        : s.flags.riot_held
          ? '"Your people held the line in the bread market without hurting anyone. The porters noticed. That\'s why I\'m asking you."'
          : s.flags.riot_broken
            ? '"Porters got hurt when your people cleared the bread market for the Treasury. I haven\'t forgotten it. But the toll-men won\'t let Ansel go for asking. Your people don\'t scare."'
            : s.flags.riot_barred
              ? '"You barred your doors when the Lower Town was rioting. Everyone on the river knows it. I\'m asking anyway. The other guilds want more than I can pay."'
              : '"I hate asking for help. I\'m asking."'),
    choices: (s) => {
      // how she starts with a guild she meets here: warmer after the held line, colder after the broken crowd or the barred doors
      const start = metDagny(s) ? 0 : s.flags.riot_held ? 10 : s.flags.riot_broken ? -15 : -10;
      const cold = !metDagny(s) && !s.flags.riot_held;
      return [
        {
          label: "We'll get him out.",
          detail: 'Adds the story contract "Ansel Fell at the Chain". Success: Lower Town +10, Ostrander\'s −4, and Dagny sends you news from the docks. Failure: Lower Town −4.',
          effects: { unlockContract: 'ansel_chain', flags: ['met_dagny'], npc: { id: 'dagny', attitude: start + 10 } },
          resultText: cold ? '"Right. Get him out and we\'re square."' : '"Right. I owe you."',
        },
        !!s.flags.pask_deal && {
          label: 'Get him out, and ask Wenna Pask about the chain-house',
          detail: 'Adds the contract and reveals one of its dangers. Mudlarks +3. Success: Lower Town +10, Ostrander\'s −4, and Dagny sends you news from the docks. Failure: Lower Town −4.',
          effects: { unlockContract: 'ansel_chain', revealContract: 'ansel_chain', standing: { mudlarks: 3 }, flags: ['met_dagny'], npc: { id: 'dagny', attitude: start + 10 } },
          resultText: 'Two of Pask\'s cousins have been held in the chain-house. She draws you a plan of it.',
        },
        {
          label: 'Pay his fine',
          detail: '−90 silver. Ansel is freed. Lower Town +6, and Dagny sends you news from the docks.',
          requires: { crowns: 90 },
          effects: { crowns: -90, flag: 'ansel_freed', flags: ['met_dagny'], standing: { lowertown: 6 }, npc: { id: 'dagny', attitude: start + 15 } },
          resultText: "The toll-captain takes the fine and lets Ansel out. Dagny takes him home.",
        },
        {
          label: "We can't.",
          detail: `Dagny −${25 - start}, Lower Town −3. Ansel goes to the galleys.` + (s.flags.dagny_contact ? ' Dagny stops sending you news from the docks.' : ''),
          effects: { unflag: 'dagny_contact', flags: ['met_dagny', 'ansel_lost', 'dagny_refused'], standing: { lowertown: -3 }, npc: { id: 'dagny', attitude: start - 25 } },
          resultText: (cold ? '"That\'s what I expected from you."' : '"I didn\'t think so."') + ' Ansel goes to the galleys at Port Anselm.' + (s.flags.dagny_contact ? ' After that she stops sending you news from the docks.' : ''),
        },
      ].filter(Boolean) as EventChoice[];
    },
  },
  {
    id: 'isbet_kettle',
    story: true,
    npcs: ['marta', 'isbet'],
    after: ['hobbs_arrive'],
    window: [12, 16],
    chance: 0.45,
    title: 'The Copper Kettle',
    speaker: 'Isbet Hobb',
    text: (s) =>
      'A note signed "I. H." asks you to meet at the Copper Kettle.\n\n' +
      'Isbet Hobb is waiting at the back with two cups of small beer.\n\n' +
      '"There are about thirty jobs a season that both our firms go after," she says. "Mostly escorts and collections. My mother wants all thirty. I would settle for eighteen, and you would have the other twelve."' +
      (s.flags.hobbs_share ? '\n\n"I know you already pay us a quarter. This is a separate arrangement, between you and me."' : ''),
    choices: () => [{ label: 'Does your mother know you are here?', effects: {}, next: 'mother', resultText: '' }, ...isbetChoices()],
    nodes: {
      mother: {
        speaker: 'Isbet Hobb',
        text: '"She knows I drink here. She\'s sixty-eight. In a few years I\'ll be running the firm, and I\'d rather start with an agreement than a feud. My mother prefers feuds."',
        choices: isbetChoices,
      },
    },
  },
  {
    id: 'plaice_inspection',
    story: true,
    npcs: ['plaice'],
    window: [12, 18],
    chance: 0.4,
    title: 'Clause Eleven',
    speaker: 'Master Assayer Corwin Plaice',
    text: (s) =>
      (s.facilities.stillroom
        ? 'When you come down in the morning, a man from the Assay Office, which licenses magic in Varrow, is in your stillroom opening your jars.\n\n"Corwin Plaice, Master Assayer. Your door was open, which under section four of the Reagents Act counts as an invitation. These jars are labeled below standard."' +
          (s.start?.backer === 'college' ? ' "I knew your founders at the college. I wrote the report on the fire."' : '')
        : s.start?.backer === 'college'
          ? 'A man from the Assay Office, which licenses magic in Varrow, is waiting in your yard.\n\n"Corwin Plaice, Master Assayer. I knew your founders at the college. I wrote the report on the fire. I\'ve kept your guild on my list since the day you got your guild license."'
          : 'A man from the Assay Office, which licenses magic in Varrow, is waiting in your yard.\n\n"Corwin Plaice, Master Assayer. I\'m making a list of the guilds in Varrow that use licensed magic. Your guild will be on it soon."') +
      '\n\n"Under clause eleven, any guild that keeps reagents or keyed foci must hold a license from the Assay Office. The license costs sixty silver. The fine for not holding one is assessed at the time of inspection."',
    choices: (s) =>
      [
        {
          label: 'Buy the license',
          detail: '−60 silver. The Assay Office will not fine you.',
          requires: { crowns: 60 },
          effects: { crowns: -60, flags: ['assay_active', 'assay_licensed'], npc: { id: 'plaice', attitude: 10 } },
          resultText: 'He writes out the license and reads it back to you in full.',
        },
        {
          label: 'Slip him something to forget your name',
          detail: '−25 silver. Guile check. Success: counts as licensed, Heat +2. Failure: the money comes back, with Heat +6, and Plaice takes it personally.',
          requires: { crowns: 25 },
          check: { approach: 'guile', difficulty: 15 },
          effects: { crowns: -25, heat: 2, flags: ['assay_active', 'assay_licensed'] },
          failEffects: { heat: 6, flag: 'assay_active', rival: 'assay', rivalAggression: 0.2, npc: { id: 'plaice', attitude: -20 } },
          resultText: 'He pockets the coins and writes "licensed" next to your name.',
          failText: 'He gives the coins back and writes down how many there were. "Thank you for the evidence."',
        },
        s.influence >= 3 && {
          label: 'Have the Treasury stay the matter',
          detail: '−3 Influence. No license, so Plaice will be back, and less patient.',
          requires: { influence: 3 },
          effects: { influence: -3, flag: 'assay_active', rival: 'assay', rivalAggression: 0.15, npc: { id: 'plaice', attitude: -15 } },
          resultText: 'A letter from the Treasury arrives the same afternoon. Plaice reads it and leaves.',
        },
        {
          label: "We'll take our chances.",
          detail: 'The Assay Office may inspect you and fine you.',
          effects: { flag: 'assay_active' },
          resultText: '"Most people do." He adds your name to his list.',
        },
      ].filter(Boolean) as EventChoice[],
  },
  {
    id: 'fenn_tapestry',
    story: true,
    npcs: ['fenn'],
    after: ['quarter_day'],
    window: [15, 20],
    chance: 0.45,
    title: 'The Last Tapestry',
    speaker: 'Lord Treasurer Fenn',
    text: (s) =>
      'Lord Treasurer Fenn comes to Tallow Street himself, on foot and alone.\n\n' +
      (s.flags.silver_delivered
        ? '"You did us a great service with the silver. I\'m sorry to ask for another."'
        : s.flags.silver_lost
          ? '"You\'ll know we missed the payment. The bank has frozen the Crown\'s accounts on Quay Street, so I can\'t pay my own clerks."'
          : s.flags.hobbs_skim_proved
            ? '"I gave the silver to Hobb & Daughters last time. Thanks to you, they paid back what went missing on the way to the coast."'
            : '"I gave the silver to Hobb & Daughters last time, and some of it went missing on the way. That was my mistake."') +
      '\n\n"There is one tapestry left in the Treasury. It\'s the Siege of Carrow, and it has hung in the great hall for two hundred years. A wool merchant in Harrowmere will pay four hundred silver for it, as long as nobody learns that the Crown is selling it. I need someone to take it there in secret."',
    choices: [
      {
        label: "We'll take it.",
        detail: 'Adds the story contract "The Treasury\'s Last Tapestry". Success: Treasury +8, Late payments −3. Failure: Treasury −6.',
        effects: { unlockContract: 'last_tapestry', npc: { id: 'fenn', attitude: 10 } },
        resultText: '"Thank you. Please don\'t let them fold it. It\'s very old."',
      },
      {
        label: 'Pay the Crown 150 and hang the tapestry here',
        detail: '−150 silver. It hangs in your hall. Treasury +6, Renown +2.',
        requires: { crowns: 150 },
        effects: { crowns: -150, flag: 'tapestry_bought', standing: { exchequer: 6 }, renown: 2, npc: { id: 'fenn', attitude: 15 } },
        resultText: '"It\'s a third of what the merchant offered," Fenn says, "but it stays in Varrow, and nobody has to carry it." It takes four of your people to hang it in the hall.',
      },
      {
        label: "We can't help this time.",
        detail: 'Treasury −3, Fenn −10',
        effects: { standing: { exchequer: -3 }, npc: { id: 'fenn', attitude: -10 } },
        resultText: '"No, of course. Thank you for your time."',
      },
    ],
  },
  {
    id: 'aske_plate',
    story: true,
    npcs: ['aske'],
    after: ['quarter_day'],
    window: [17, 22],
    chance: 0.45,
    title: 'The Family Silver',
    speaker: 'Lady Honora Aske',
    text: (s) =>
      'An old carriage stops outside the hall. A noblewoman in a mended coat climbs down. Her family is one of the Fourteen, the noble families who founded Varrow.\n\n' +
      '"Honora Aske. Lady Aske, if you like.' +
      (s.flags.silver_lost
        ? ' Since the Crown missed its payment, the bank has started listing what it\'s owed. They could reach my castle at Aske any day."'
        : ' The bank is listing what it will take if the Crown ever misses a payment. They could reach my castle at Aske any day."') +
      '\n\n"I would like my family\'s silver to be somewhere else when they arrive. There are two hundred years of it, most of it engraved with our name. I\'m told hiding it is illegal. I\'m also told you\'re short of money."',
    choices: () => [{ label: 'Why not sell it and pay the bank?', effects: {}, next: 'why', resultText: '' }, ...askeChoices()],
    nodes: {
      why: {
        speaker: 'Lady Aske',
        text: '"Because then it\'s just silver. The castle can go. It\'s damp, and the roof costs more than I have. But I would like my grandchildren to eat off the same plates I did, even if they eat in a rented house."',
        choices: askeChoices,
      },
    },
  },
];

// ---------------------------------------------------------------------------
// Follow-ups: fire once, when the world is in the right state
// ---------------------------------------------------------------------------

export const CAST_RANDOM: EventDef[] = [
  {
    id: 'marta_cake',
    npcs: ['marta'],
    title: 'A Cake from Hobb & Daughters',
    weight: 2,
    cooldown: 999,
    // no cake while the Hobbs are at open war with the guild
    condition: (s) => fired(s, 'hobbs_arrive') && (s.rivals.hobbs?.stage ?? 0) < 2,
    member: (_s, m) => m.level >= 3 && m.status !== 'mission',
    text: (s, m) => {
      const att = s.npcs.marta.attitude;
      const card =
        att >= 10
          ? `'Congratulations on the promotion, dear. Your mother must be proud. M. H.'`
          : att <= -20
            ? `'I hear ${first(m)} is doing very well. Do tell them to be careful on the roads. M. H.'`
            : `'With compliments on ${first(m)}'s progress. M. H.'`;
      return `A cake arrives from Hobb & Daughters, iced, with ${m?.name}'s name written on top in blue. The card says: ${card}\n\n${first(m)} wants to know how Marta Hobb heard about the promotion.`;
    },
    choices: (s, m) =>
      [
        { label: 'Eat it', detail: 'Everyone: morale +4', effects: { morale: 4 }, resultText: 'Jory tastes it first and says it\'s safe to eat.' },
        {
          label: 'Send it back with a note',
          detail: 'Renown +1, Marta −5',
          effects: { renown: 1, npc: { id: 'marta', attitude: -5 } },
          resultText: `Marta replies the same day. She thanks you for your note and asks after ${first(m)}'s mother by name.`,
        },
        !!s.flags.met_oda && {
          label: 'Give it to the almshouse',
          detail: "Saint Oda's +3",
          effects: { standing: { oda: 3 } },
          resultText: 'Sister Brune cuts it into forty pieces for the almshouse.',
        },
      ].filter(Boolean) as EventChoice[],
  },
  {
    id: 'hobbs_audit',
    // Isbet sells the share back for her mother, or for herself once she runs the firm (act2-5)
    npcs: ['isbet'],
    title: 'Isbet Checks the Books',
    speaker: 'Isbet Hobb',
    weight: 2,
    cooldown: 999,
    condition: (s) => !!s.flags.hobbs_share && s.week >= 14 && (s.npcs.marta?.status === 'alive' || !!s.flags.hobbs_isbet),
    text: (s) =>
      "Isbet Hobb arrives with a ledger and spends the afternoon at your counting-room table, going through every contract you've taken since you sold her mother the share. She finds nothing wrong.\n\n" +
      (s.flags.hobbs_isbet
        ? 'When she has finished, she closes the ledger. "I run the firm now, and I would sell the share back. Two hundred and fifty silver."'
        : 'When she has finished, she closes the ledger. "My mother would sell the share back. Two hundred and fifty silver. She thinks you\'ll say no."'),
    choices: [
      {
        label: 'Buy it back',
        detail: '−250 silver. You keep all your contract pay again, and the Hobbs start competing in earnest.',
        requires: { crowns: 250 },
        effects: { crowns: -250, unflag: 'hobbs_share', rivalAggression: 0.25, npc: { id: 'isbet', attitude: 5 } },
        resultText: 'Isbet counts the money and tears up the old agreement. "I\'m glad to have the silver."',
      },
      { label: 'Keep the arrangement', effects: {}, resultText: '"Then the quarter stays as it is," Isbet says.' },
    ],
  },
  {
    id: 'coster_bank',
    npcs: ['coster'],
    title: 'Coster Takes It Personally',
    speaker: 'Alderman Coster',
    weight: 2,
    cooldown: 999,
    // after the guild has used his page against him, he has no grievance left to bring
    condition: (s) => !!s.flags.bank_paid_loan && !s.flags.coster_squeezed,
    text: (s) =>
      "Alderman Coster comes to the hall.\n\n" +
      '"I hear the bank paid off part of your note," he says. "I lent you that money when nobody else at the lender would.' +
      (s.flags.coster_terms ? ' I took twenty silver off the note for you.' : s.flags.coster_job ? ' I gave you work.' : '') +
      ' I\'d like to know what I did wrong."',
    choices: [
      {
        label: 'Apologize, and promise the lender first call on your work',
        detail: 'Lender +6, Coster +10',
        effects: { standing: { weighhouse: 6 }, npc: { id: 'coster', attitude: 10 } },
        resultText: '"First call, then, in writing." You write it out and you both sign it.',
      },
      {
        label: 'Tell him the bank made a better offer',
        detail: 'Lender −3, Coster −15',
        effects: { standing: { weighhouse: -3 }, npc: { id: 'coster', attitude: -15 } },
        resultText: '"Two hundred silver from the bank. I\'ll write that down. When the bank\'s first call costs you more than two hundred, come and see me."',
      },
    ],
  },
  {
    id: 'pask_strongbox',
    // the page is about Coster, so the scene needs him in Varrow
    npcs: ['pask', 'coster'],
    title: 'What Came Up in the Strongbox',
    speaker: 'Wenna Pask',
    weight: 2,
    cooldown: 999,
    condition: (s) => !!s.flags.met_mudlarks && !s.flags.pask_reported && s.week >= 13,
    text: (s) =>
      ((s.crierSeen ?? []).includes('strongbox') ? 'You heard about the strongbox the mudlarks pulled out of the river, the one that was empty. ' : 'The mudlarks have pulled an empty strongbox out of the river. ') +
      "Wenna Pask sends for you at low tide. She has a wet strongbox open on her crate.\n\n" +
      '"Was it empty? Someone emptied it, threw it in the river and claimed the loss from the bank\'s insurers. They left the lining in." She peels back the leather. Underneath is a folded page from a ledger, with the lender\'s stamp on every line and a signature at the bottom.\n\n' +
      '"Piet Coster\'s signature. Who\'d have thought it?"',
    choices: [
      {
        label: 'Buy the page',
        detail: '−40 silver. It gives you a hold over Alderman Coster.',
        requires: { crowns: 40 },
        effects: { crowns: -40, flag: 'coster_ledger', standing: { mudlarks: 3 } },
        resultText: 'She folds it into a square of oilcloth for you. "Keep it dry."',
      },
      {
        label: 'Trade gossip for it',
        detail: '−3 Intel. It gives you a hold over Alderman Coster.',
        requires: { intel: 3 },
        effects: { intel: -3, flag: 'coster_ledger' },
        resultText: 'She takes three pieces of gossip about the lender in exchange.',
      },
      {
        label: 'Leave it',
        detail: 'Mudlarks −1',
        effects: { standing: { mudlarks: -1 } },
        resultText: '"Your loss." She sells it to someone else before the tide comes in.',
      },
    ],
  },
  {
    id: 'coster_page',
    npcs: ['coster'],
    title: "Coster's Page",
    weight: 2,
    cooldown: 999,
    condition: (s) => !!s.flags.coster_ledger && !s.flags.coster_exposed,
    text: "Coster's page is in your strongbox. He has been very polite to you lately, so he probably knows you have it.",
    choices: (s) =>
      [
        {
          label: 'Lean on him',
          detail: `${(s.loans[0]?.principal ?? 0) > 0 ? 'Loan −150' : '+150 silver'}. Lender −3, Heat +3. Coster turns against you for good.`,
          effects: { flag: 'coster_squeezed', ...((s.loans[0]?.principal ?? 0) > 0 ? { loan: -150 } : { crowns: 150 }), standing: { weighhouse: -3 }, heat: 3, npc: { id: 'coster', attitude: -30 } },
          resultText:
            (s.loans[0]?.principal ?? 0) > 0
              ? 'You show him the page at his own counting table. He takes out a pen and reduces your note by a hundred and fifty silver.'
              : 'You show him the page at his own counting table. He counts a hundred and fifty silver out of his own strongbox.',
        },
        {
          label: 'Hand it to the lender\'s masters',
          detail: 'Lender +8, Renown +2. Coster is finished in Varrow.',
          effects: { flag: 'coster_exposed', standing: { weighhouse: 8 }, renown: 2, npc: { id: 'coster', status: 'gone' } },
          resultText: 'The masters meet behind closed doors for a day and a half. Coster leaves Varrow the following week.',
        },
        !!s.flags.ostranders_open && {
          label: 'Sell it to Vorn',
          detail: "+80 silver, Ostrander's +6. The bank gains a hold over the lender (Leverage +3).",
          effects: { flag: 'coster_squeezed', crowns: 80, standing: { ostranders: 6 }, clocks: { leverage: 3 }, npc: { id: 'coster', attitude: -20 } },
          resultText: 'Vorn reads it and pays you eighty silver. "That\'s what it\'s worth to the bank."',
        },
      ].filter(Boolean) as EventChoice[],
  },
  {
    id: 'brune_donation',
    npcs: ['brune'],
    title: "The Bank's Gift",
    speaker: 'Sister Brune',
    weight: 2,
    cooldown: 999,
    condition: (s) => !!s.flags.met_oda && !!s.flags.ostranders_open && s.week >= 16,
    text: (s) =>
      'Sister Brune catches you outside the bread market with a letter in her hand.\n\n' +
      "\"Ostrander's has offered the almshouse five hundred silver. That's a year of firewood and a new roof.\" She hands you the letter. The last paragraph asks the Sisters to stop preaching about the Debt.\n\n" +
      (s.flags.salts_failed
        ? '"We buried four people waiting for those salts. I still want your advice." '
        : s.flags.salts_delivered
          ? '"The salts you brought broke the fever. Now I need your advice." '
          : '') +
      (s.flags.brune_q_bank ? '"You asked me once how I paid for the firewood. Now you know what it costs." ' : '') +
      '"What would you do?"',
    choices: [
      {
        label: 'Take the money',
        detail: "Saint Oda's +3, Ostrander's +4, Lower Town −4, Leverage +1",
        effects: { standing: { oda: 3, ostranders: 4, lowertown: -4 }, clocks: { leverage: 1 } },
        resultText: 'She takes it. The Sisters stop preaching about the Debt. The Lower Town thinks less of them for it.',
      },
      {
        label: "Refuse it, and we'll help with the firewood",
        detail: "−50 silver. Saint Oda's +10, Lower Town +3",
        requires: { crowns: 50 },
        effects: { crowns: -50, standing: { oda: 10, lowertown: 3 }, npc: { id: 'brune', attitude: 15 } },
        resultText: "She sends the bank's letter back with a refusal. Your people carry firewood up to the almshouse.",
      },
      {
        label: 'Refuse it',
        detail: "Saint Oda's +4, Lower Town +2, Ostrander's −3",
        effects: { standing: { oda: 4, lowertown: 2, ostranders: -3 } },
        resultText: '"Good. I needed someone to say it." She turns the money down. The almshouse is cold that winter.',
      },
    ],
  },
  {
    id: 'fenn_letter',
    npcs: ['fenn'],
    title: 'A Letter from Fenn',
    weight: 2,
    cooldown: 999,
    condition: (s) => fired(s, 'bread_riot') && fired(s, 'silver_summons'),
    text: (s) =>
      'A short letter from Lord Treasurer Fenn, in his own hand:\n\n' +
      (s.flags.riot_broken
        ? '"My clerk tells me you cleared the bread market for us. I\'m grateful, and I\'m sorry it had to be your people. The Lower Town will remember it. So will I."'
        : s.flags.riot_held
          ? '"My clerk tells me you held the bread market without bloodshed. I have spent six years telling the city council that was possible. Thank you."'
          : s.flags.riot_fed
            ? '"I hear you fed the Lower Town when the levy came in, at your own expense. Officially, the Treasury can\'t approve. Unofficially, thank you. I wish we had done it."'
            : '"I hear you kept your doors shut during the bread riot. That was sensible. I wish I could have done the same."') ,
    choices: [
      { label: 'Write back', detail: 'Fenn +5', effects: { npc: { id: 'fenn', attitude: 5 } }, resultText: 'You write a short reply. A week later he writes back.' },
      { label: 'File it', effects: {}, resultText: 'Jory files the letter.' },
    ],
  },
  {
    id: 'jory_page',
    npcs: ['jory'],
    title: 'A Page in the Roll',
    speaker: 'Jory Abbot',
    weight: 2,
    cooldown: 999,
    condition: (s) => s.members.some((m) => m.status === 'dead'),
    text: (s) => {
      const dead = s.members.filter((d) => d.status === 'dead').sort((a, b) => (b.diedWeek ?? 0) - (a.diedWeek ?? 0))[0];
      return (
        `Jory Abbot brings you the guild roll, open at ${dead?.name ?? 'the latest'}'s page.\n\n` +
        '"The guildmaster before last struck the dead through," he says. "The one after him hung their names in the hall. Which would you like?"'
      );
    },
    choices: [
      {
        label: 'Hang their names in the hall',
        detail: '−15 silver. Everyone: morale +8. Later deaths go on the board too.',
        requires: { crowns: 15 },
        effects: { crowns: -15, morale: 8, flag: 'roll_names_hung', npc: { id: 'jory', attitude: 10 } },
        resultText: 'Jory paints the names on a board in the hall. People stop to read it on their way out to a job.',
      },
      {
        label: 'Strike them through',
        detail: 'Everyone: morale −3',
        effects: { morale: -3, flag: 'roll_struck', npc: { id: 'jory', attitude: -10 } },
        resultText: 'He strikes the page through with a ruler.',
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Queued by the engine for a particular member, not drawn at random
// ---------------------------------------------------------------------------

export const QUEUED_EVENTS: EventDef[] = [
  // queued by triggerEvents in the week of the vote on the Crown's Answer (Act II's braid, data/act2-council.ts)
  ANSWER_VOTE,
  {
    // queued by triggerEvents the week a squad brings the Ninth's colors home from Skell Gap
    id: 'ninth_colours',
    npcs: ['mayne'],
    title: "The Ninth's Colors",
    speaker: 'Captain Rufus Mayne',
    text:
      "Captain Mayne is at the hall before the squad has finished unpacking. He has heard about the colors.\n\n" +
      '"Abner Crewe!" he says. "I stood next to that man for twenty years, and he walked off with the colors, the daft sod!" He looks at the bundle on the table. "They were at Cassel Ford. What do you want for them?"',
    choices: [
      {
        label: 'Give them back to the Ninth',
        detail: "The colors go. Renown +2, Mayne +20, the Ninth's renown +3",
        effects: { goods: { colours: -1 }, renown: 2, npc: { id: 'mayne', attitude: 20 }, rival: 'ninth', rivalRenown: 3 },
        resultText: 'Mayne carries them down Tallow Street himself at the slow march. By evening the whole Ninth is drinking to your guild.',
      },
      {
        label: 'Sell them to him',
        detail: 'The colors go. +200 silver, Mayne −5',
        effects: { goods: { colours: -1 }, crowns: 200, npc: { id: 'mayne', attitude: -5 } },
        resultText: 'Mayne pays in silver pennies. "Worth every one! I\'ll be telling the lads what it cost, mind."',
      },
      {
        label: 'Hang them in the hall',
        detail: 'The colors stay and are not for sale. Renown +3, Mayne −15, the Ninth grow more aggressive',
        effects: { goods: { colours: -1 }, renown: 3, npc: { id: 'mayne', attitude: -15 }, rival: 'ninth', rivalAggression: 0.1 },
        resultText: 'Jory hangs them over the hall door. Mayne says the guild has a nerve. Then he asks two of your people whether they have thought of joining the Ninth.',
      },
    ],
  },
  {
    id: 'legend_named',
    title: 'A Name in the Streets',
    speaker: 'Jory Abbot',
    text: (_s, m) =>
      `People have started calling ${m?.name} by a nickname. Jory has heard two versions in the Copper Kettle and asks which one should go in the roll.`,
    choices: (_s, m) =>
      m
        ? epithetOptions(m).map((name) => ({ label: `"${name}"`, detail: 'The name the guild will use', effects: { member: { epithet: name } }, next: 'signature', resultText: `Jory writes it in the roll: ${name}.` }))
        : [],
    nodes: {
      signature: {
        speaker: 'Jory Abbot',
        text: (_s, m) => `${first(m)} has a way of working that the others have started to rely on. Jory asks what to write down.`,
        choices: (_s, m) =>
          m
            ? signatureOptions(m).map((id) => ({
                label: SIGNATURES[id].name,
                detail: SIGNATURES[id].text,
                effects: { member: { signature: id } },
                resultText: `Jory writes it in the roll: ${SIGNATURES[id].name}.`,
              }))
            : [],
      },
    },
  },
];
