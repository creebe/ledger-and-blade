// Act II's close (weeks 76–96). docs/design/ARC.md §1.8, scenes 53–56: Marta steps down and an heir
// runs Hobb & Daughters (53), the bank offers the Ninth a year's pay (54), Wenna Pask counts the ships
// the bank has hired (55, minor), and Two Years (56), the act's summary. Wired into STORY_EVENTS
// (events.ts). The Hobbs' succession rules are in rivals/hobbs.ts (handOverHobbs, hobbsHead) and rivals/war.ts (afterLeaderDies). See
// docs/STORY.md §5i.
import type { AnswerId, EventChoice, GameState } from '../core/types';
import type { EventDef } from './events';

const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join('\n\n');
const alive = (s: GameState, id: keyof GameState['npcs']) => s.npcs[id]?.status === 'alive';

// ---------------------------------------------------------------------------
// 53 Marta Steps Down (Marta Hobb; Wren alone after the guild killed Isbet; a report at open war).
// Marta retires to the coast. Isbet runs the firm and keeps the bank's work, or Wren runs it and drops
// it, and Isbet goes to collect for the bank herself. Reads Marta's question (33) if it came.
// ---------------------------------------------------------------------------

/** Isbet's truce lasts 16 weeks from the scene (ARC 53: "a 16-week truce"), as long as a pact. */
export const ISBET_TRUCE_WEEKS = 16;
/** Influence the truce costs; Isbet wants more after the guild wouldn't answer her mother (heir_none) or told her mother about her river offer (isbet_betrayed). */
export const ISBET_TRUCE_COST = 2;
export const ISBET_TRUCE_COST_COLD = 3;
/** Influence Wren's pact costs after the guild killed Isbet. */
export const WREN_PACT_COST_COLD = 3;

/** Who takes over from Marta: Wren after the guild's advice or with Isbet dead, else Isbet. */
export const martaHeir = (s: GameState): 'isbet' | 'wren' => (s.flags.heir_wren || !alive(s, 'isbet') ? 'wren' : 'isbet');

// open war with a rival: the stage last reached (rivals/war.ts feudStage reads the same field)
const warWith = (s: GameState, id: 'hobbs' | 'ninth') => (s.rivals[id]?.stage ?? 0) >= 2;
const atWar = (s: GameState) => warWith(s, 'hobbs');

const sistersChoices = (s: GameState): EventChoice[] => {
  const heir = martaHeir(s);
  if (atWar(s))
    return [
      {
        label: 'Continue',
        detail:
          heir === 'isbet'
            ? 'Isbet runs Hobb & Daughters, and the firm keeps working for the bank.'
            : 'Wren runs Hobb & Daughters, and the firm stops working for the bank. Hobb & Daughters become less aggressive.',
        effects: { hobbsHeir: heir },
        resultText: 'Jory writes the new name in the ledger beside Hobb & Daughters.',
      },
    ];
  // a cold Isbet: the guild wouldn't answer her mother, or told her mother about her river offer
  const cold = !!(s.flags.heir_none || s.flags.isbet_betrayed);
  if (heir === 'isbet') {
    const cost = cold ? ISBET_TRUCE_COST_COLD : ISBET_TRUCE_COST;
    const pact = s.flags.isbet_pact ? ' Isbet keeps to the split of the river work.' : '';
    return [
      {
        label: 'Propose a truce for sixteen weeks.',
        detail: `−${cost} Influence. Truce with Hobb & Daughters until week ${s.week + ISBET_TRUCE_WEEKS}: no raids, thefts or attacks either way.${pact}`,
        requires: { influence: cost },
        effects: { influence: -cost, hobbsHeir: 'isbet', truce: { rival: 'hobbs', until: s.week + ISBET_TRUCE_WEEKS }, flag: 'isbet_truce' },
        resultText: `"Until week ${s.week + ISBET_TRUCE_WEEKS}, then," Isbet says. "I'll tell my crews tonight."`,
      },
      {
        label: 'Congratulate her.',
        detail: `Isbet +5.${pact}`,
        effects: { hobbsHeir: 'isbet', npc: { id: 'isbet', attitude: 5 } },
        resultText: '"Thank you," Isbet says. "I\'ll send you the firm\'s rates for next year."',
      },
    ];
  }
  // Wren after the guild killed Isbet: the pact costs the guild Influence, and she won't be wished well
  if (!alive(s, 'isbet'))
    return [
      {
        label: 'Offer Wren a pact for next year.',
        detail: `−${WREN_PACT_COST_COLD} Influence. Wren signs a promise that Hobb & Daughters will stand with the guild against whoever the bank hires to collect next year. Hobb & Daughters stop lobbying the Council for the bank and become less aggressive.`,
        requires: { influence: WREN_PACT_COST_COLD },
        effects: { influence: -WREN_PACT_COST_COLD, hobbsHeir: 'wren', flag: 'wren_pact' },
        resultText: '"I\'ll sign it for the firm\'s sake, not for yours," Wren says.',
      },
      {
        label: 'Tell her the guild is sorry about Isbet.',
        detail: 'Wren +5. Hobb & Daughters stop lobbying the Council for the bank and become less aggressive.',
        effects: { hobbsHeir: 'wren', npc: { id: 'wren', attitude: 5 } },
        resultText: '"Thank you for saying it," Wren says. "The firm and your guild still have to work together."',
      },
    ];
  return [
    {
      label: 'Offer Wren a pact for next year.',
      detail:
        'No cost. Wren signs a promise that Hobb & Daughters will stand with the guild against whoever the bank hires to collect next year. Hobb & Daughters stop lobbying the Council for the bank and become less aggressive.',
      effects: { hobbsHeir: 'wren', flag: 'wren_pact' },
      resultText: '"Agreed," Wren says. "I\'ll write it down and sign it."',
    },
    {
      label: 'Wish her well.',
      detail: "Wren +10, Intel +2: Wren tells the guild what the bank's clerks have been asking the firm. Hobb & Daughters stop lobbying the Council for the bank and become less aggressive.",
      effects: { hobbsHeir: 'wren', intel: 2, npc: { id: 'wren', attitude: 10 } },
      resultText: '"Thank you," Wren says. "The bank\'s clerks came to the firm last week and asked which streets in the Lower Town owe the most. I thought you should know."',
    },
  ];
};

const HOBBS_SISTERS: EventDef = {
  id: 'hobbs_sisters',
  story: true,
  npcs: ['marta'],
  window: [76, 90],
  // no `after`: Marta's question may never have come (open war, the firm closed, or past week 60), and she
  // steps down anyway. A story beat stays ready after its window closes: last week 94, before Two Years
  condition: (s) => s.week <= 94 && !!s.rivals.hobbs?.active && !s.flags.hobbs_isbet && !s.flags.hobbs_wren,
  title: 'Marta Steps Down',
  text: (s) => {
    const heir = martaHeir(s);
    const isbet = alive(s, 'isbet');
    const asked = s.eventWeeks.marta_succession !== undefined;
    if (atWar(s))
      return lines(
        'Marta Hobb has stepped down and gone to live on the coast.',
        heir === 'isbet'
          ? `Isbet Hobb runs Hobb & Daughters now. The firm keeps working for the bank. ${asked ? 'Wren' : 'Her younger sister, Wren Hobb,'} stays at the firm.`
          : `${asked ? 'Wren Hobb' : "Wren Hobb, Marta's younger daughter,"} runs Hobb & Daughters now. She has stopped the firm from working for the bank.${isbet ? " Isbet has gone to collect for Ostrander's on Quay Street." : ''}${s.flags.chain_hobbs ? ' Wren has told Factor Vorn to find other guards for the chain house.' : ''}`,
        'Hobb & Daughters are still at open war with your guild.',
      );
    if (heir === 'isbet')
      return lines(
        'Marta Hobb comes to the hall with her daughter Isbet.',
        '"I\'m stepping down this month, dear," Marta says. "The physician says I must, so I\'m going to live on the coast. Isbet runs Hobb & Daughters from today."',
        s.flags.heir_isbet && '"You told me she should. I hope you were right."',
        s.flags.heir_none && '"You left it to me, so I chose Isbet."',
        asked ? '"Wren stays at the firm and works for her sister."' : '"My younger girl, Wren, stays at the firm and works for her sister."',
        '"The firm keeps collecting for Ostrander\'s," Isbet says. "The bank pays better than anyone else in Varrow."',
        s.flags.isbet_pact && '"Our split of the river work stands."',
        s.flags.hobbs_share && '"You still pay the firm a quarter of what you earn," Isbet says. "I\'ll keep checking the books."',
        s.flags.heir_none && '"You wouldn\'t tell my mother who should run the firm, so I owe you nothing. A truce costs more now."',
        s.flags.isbet_betrayed && !s.flags.heir_none && '"You told my mother about my offer on the river. If you want a truce now, it costs more."',
      );
    if (isbet)
      return lines(
        'Marta Hobb comes to the hall with her younger daughter, Wren.',
        `"I'm stepping down this month, dear," Marta says. "The physician says I must, so I'm going to live on the coast. Wren runs Hobb & Daughters from today${s.flags.heir_wren ? ', as you advised' : ''}."`,
        '"Isbet has gone to work for Ostrander\'s. She collects for the bank on Quay Street now."',
        '"The firm has stopped collecting for the bank," Wren says. "We\'ll collect for the merchants, and we\'ll give people time to pay. Next year the bank will hire people to collect by force. I don\'t want my crews fighting yours when that happens."',
        s.flags.hobbs_share && '"You still pay the firm a quarter of what you earn. That stays as it is."',
        s.flags.isbet_pact && '"I\'ll keep to Isbet\'s split of the river work with you."',
        s.flags.chain_hobbs && '"I\'ve told Factor Vorn to find other guards for the chain house."',
      );
    // the guild killed Isbet: Marta won't come, so Wren comes alone
    return lines(
      asked ? 'Wren Hobb comes to the hall.' : "Wren Hobb, Marta's younger daughter, comes to the hall. She deals with the families Hobb & Daughters collect from.",
      '"My mother has stepped down and gone to live on the coast," Wren says. "I run Hobb & Daughters now."',
      '"Your people killed my sister. I\'m here because the firm still has to deal with your guild."',
      '"The firm has stopped collecting for the bank. Next year the bank will hire people to collect by force. I don\'t want my crews fighting yours when that happens."',
      s.flags.hobbs_share && '"You still pay the firm a quarter of what you earn. That stays as it is."',
      s.flags.chain_hobbs && '"I\'ve told Factor Vorn to find other guards for the chain house."',
    );
  },
  choices: sistersChoices,
};

// ---------------------------------------------------------------------------
// 54 Mayne Is Offered the Bank's Money (Captain Mayne; a report at open war). The bank is hiring soldiers
// for next year and has offered the Ninth a year's pay to march with the company it is bringing in.
// ---------------------------------------------------------------------------

/** What the bank offers the Ninth for a year, and what the guild pays to match it. */
export const NINTH_PAY = 250;
/** A Ninth on the guild's pay keep a truce with it for 24 weeks (ARC 78's "pact ally for 24 weeks"). */
export const NINTH_TRUCE_WEEKS = 24;
/** The guile check to keep the Ninth out of the fighting; easier once Mayne likes the guild (the colors). */
export const NINTH_GUILE = 15;
export const NINTH_GUILE_FRIEND = 11;
export const NINTH_FRIEND_AT = 20;
/** The Ninth's aggression when they take the bank's pay. */
export const NINTH_BANK_AGGRESSION = 0.2;

const mayneChoices = (s: GameState): EventChoice[] => {
  if (warWith(s, 'ninth'))
    return [
      {
        label: 'Continue',
        detail: "The Ninth march with the bank's company next year.",
        effects: {
          flag: 'ninth_bank',
          rival: 'ninth',
          rivalAggression: NINTH_BANK_AGGRESSION,
        },
        resultText: 'Jory files the notice.',
      },
    ];
  const friend = (s.npcs.mayne?.attitude ?? 0) >= NINTH_FRIEND_AT;
  const guile = friend ? NINTH_GUILE_FRIEND : NINTH_GUILE;
  return [
    {
      label: "We'll match it.",
      detail: `−${NINTH_PAY} silver. Mayne +15. The Ninth take the guild's pay next year instead of the bank's. Truce with the Ninth until week ${s.week + NINTH_TRUCE_WEEKS}: no raids, thefts or attacks either way, and Mayne stops recruiting from the guild.`,
      requires: { crowns: NINTH_PAY },
      effects: {
        crowns: -NINTH_PAY,
        flag: 'ninth_ours',
        truce: { rival: 'ninth', until: s.week + NINTH_TRUCE_WEEKS },
        npc: { id: 'mayne', attitude: 15 },
      },
      resultText: '"Done!" Mayne says. "The Ninth march for your guild next year."',
    },
    {
      label: 'Ask him to sit it out.',
      detail: `Guile check (difficulty ${guile}${friend ? ', lower because Mayne likes the guild' : ''}). Success: no cost, and the guild has Mayne's word that the Ninth won't march with the bank's company. Failure: the Ninth take the bank's pay and march with its company, and they become more aggressive toward the guild.`,
      check: { approach: 'guile', difficulty: guile },
      effects: { flag: 'ninth_neutral' },
      failEffects: {
        flag: 'ninth_bank',
        rival: 'ninth',
        rivalAggression: NINTH_BANK_AGGRESSION,
      },
      resultText: '"All right. The Ninth sit this one out," Mayne says. "Don\'t make me sorry for it."',
      failText: '"Sitting out doesn\'t pay my men," Mayne says. "I\'m taking the bank\'s silver."',
    },
    {
      label: "Tell him to take the bank's money.",
      detail: "Mayne +5, Intel +3: Mayne tells the guild where the bank's company means to march. The Ninth march with it next year, and they become more aggressive toward the guild.",
      effects: { flag: 'ninth_bank', rival: 'ninth', rivalAggression: NINTH_BANK_AGGRESSION, intel: 3, npc: { id: 'mayne', attitude: 5 } },
      resultText: '"No hard feelings, then," Mayne says. "The company lands at Port Anselm and marches up the river road. I\'ll tell you when."',
    },
  ];
};

const MAYNE_SIDES: EventDef = {
  id: 'mayne_sides',
  story: true,
  npcs: ['mayne'],
  window: [84, 94],
  // a story beat stays ready after its window closes: last week 94, before Two Years
  condition: (s) => s.week <= 94 && !!s.flags.ninth_active && !!s.rivals.ninth?.active,
  title: "Mayne Is Offered the Bank's Money",
  text: (s) => {
    if (warWith(s, 'ninth'))
      return lines(
        "Captain Mayne has signed the Ninth on with Ostrander's for next year. They will march with the foreign company the bank is hiring to collect.",
        'The Ninth are still at open war with your guild.',
      );
    const friend = (s.npcs.mayne?.attitude ?? 0) >= NINTH_FRIEND_AT;
    return lines(
      'Captain Mayne comes to the hall.',
      `"The bank is hiring soldiers for next year!" Mayne says. "It's bringing in a foreign company to collect what the Crown owes, and it has offered the Ninth a year's pay, ${NINTH_PAY} silver, to march with them. That's more than the Crown paid us in our last three years!"`,
      friend && s.eventWeeks.ninth_colours !== undefined && '"You brought our colors home. I wanted you to hear it from me first."',
      s.flags.mayne_q_ford &&
        '"You asked me once what happened to us after Cassel Ford. We lost, and the Crown paid us off in pennies that were worth half a year later. I\'d like to be on the winning side for once."',
      s.flags.vets_ready && `"${s.flags.vets_shut ? 'Tobin Moss' : 'Gil Hendry'} says the old soldiers in the Lower Town will turn out for your guild."`,
      '"So who pays the Ninth next year?"',
    );
  },
  choices: mayneChoices,
};

// ---------------------------------------------------------------------------
// 55 Pask Counts the Bank's Ships (Wenna Pask; minor). The bank has hired ships at Port Anselm to close the
// river at the chain next spring. Her count helps the guild's own stores, or Fenn's grain for the Lower Town.
// ---------------------------------------------------------------------------

/** What Pask asks for her count of the bank's ships. */
export const PASK_COUNT_PRICE = 30;

const PASK_SHIPS: EventDef = {
  id: 'pask_ships',
  story: true,
  minor: true,
  npcs: ['pask'],
  window: [86, 94],
  // a story beat stays ready after its window closes: last week 94, before Two Years
  condition: (s) => s.week <= 94 && !!s.flags.met_mudlarks && !s.flags.pask_reported,
  title: "Pask Counts the Bank's Ships",
  speaker: 'Wenna Pask',
  text: (s) =>
    lines(
      'Wenna Pask comes to the hall.',
      '"Count the ships at Port Anselm and you\'ll find twelve more than last year," she says. "Ostrander\'s hired every one of them. Why would a bank need ships?"',
      `"They'll close the river at the chain ${s.flags.answer_default ? 'as soon as the spring comes, now that the Crown has stopped paying' : 'in the spring'}. After that, everything that comes up the river will cost more."`,
      s.flags.pask_deal && '"You buy at my market, so you hear it first."',
      s.flags.chain_guard && '"Your people stand on the bank\'s chain. Does that make your silver worth less to me?"',
      `"I have the whole count: which ships, how many men, and when they sail. It's yours for ${PASK_COUNT_PRICE} silver. Who you show it to is your business."`,
    ),
  choices: [
    {
      label: "We'll buy the count for the guild.",
      detail: `−${PASK_COUNT_PRICE} silver, Intel +4. The guild keeps Pask's count of the bank's ships.`,
      requires: { crowns: PASK_COUNT_PRICE },
      effects: { crowns: -PASK_COUNT_PRICE, intel: 4, flag: 'pask_warned' },
      resultText: "Pask leaves a page of figures on Jory's desk.",
    },
    {
      label: "We'll buy it for Lord Treasurer Fenn.",
      detail: `−${PASK_COUNT_PRICE} silver. Treasury +4, Fenn +5. The Treasury gets the count and can buy in grain before the river closes.`,
      requires: { crowns: PASK_COUNT_PRICE },
      effects: {
        crowns: -PASK_COUNT_PRICE,
        standing: { exchequer: 4 },
        flag: 'fenn_warned',
        npc: { id: 'fenn', attitude: 5 },
      },
      resultText: "Jory takes Pask's figures to the Treasury the same afternoon.",
    },
    {
      label: 'No.',
      detail: 'No cost.',
      effects: {},
      resultText: '"Someone on Quay Street will pay for it," Pask says.',
    },
  ],
};

// ---------------------------------------------------------------------------
// 56 Two Years (no speaker). The act's summary, like Half a Year: one line for each Act II outcome Act III
// doesn't read, and the bank's next move for the answer that passed. It waits for the week after every
// part C and act2-5 scene's last week (94), so it can report them.
// ---------------------------------------------------------------------------

const BACKED: Record<AnswerId, string> = {
  sell: 'selling what the Crown still owns',
  tax: 'a tax on every household',
  debase: 'putting less silver in the penny',
  default: 'stopping payment to the bank',
};

const ANSWERED: Record<AnswerId, string> = {
  sell: "In the summer the Council answered the bank by selling what the Crown still owned: the chain house, the Crown mills, the Treasury's buildings on Quay Street and one of the Treasury's three Council seats.",
  tax: 'In the summer the Council answered the bank with a tax on every household in Varrow.',
  debase: 'In the summer the Council answered the bank by putting less silver in the penny.',
  default: "In the summer the Council answered the bank by stopping the Crown's payments to it.",
};

const NEXT_MOVE: Record<AnswerId, string> = {
  sell: "The sale covers one year of the Crown's payments. Ostrander's now owns the chain house and wants the rest of the debt in silver it can ship.",
  tax: "The household tax is coming in short. Ostrander's says it will collect the rest itself.",
  debase: "Ostrander's now takes payment only in silver bars. The Treasury has few left.",
  default: 'The Crown has stopped paying. Under the treaty the bank can collect however it likes, and Vorn says it will start with the river.',
};

/** Holding Aske still on the board (nobody sent yet), or on the road. */
const askeOnBoard = (s: GameState) => s.board.some((c) => c.templateId === 'hold_aske');
const askeOnRoad = (s: GameState) => s.missions.some((m) => m.contract.templateId === 'hold_aske' && !m.report);

const ACT2_END: EventDef = {
  id: 'act2_end',
  story: true,
  // after the last weeks of part C and of 53–55 (94), so every one of them has fired or can't any more.
  // It needs the Council's answer, not the braid's scene: an old save can have the vote without the scene
  window: [95, 96],
  chance: 0.6,
  condition: (s) => !!s.council.answerResult,
  title: 'Two Years',
  // in the order things happened: the vote, then what led to it, then what followed, then next year
  text: (s) => {
    const r = s.council.answerResult;
    const answer = r?.answer;
    return lines(
      [
        'Two years have passed since the Treasury issued your guild license.',
        answer === 'sell' && s.council.history.some((h) => h.id === 'crown_mills' && h.passed)
          ? "In the summer the Council answered the bank by selling what the Crown still owned: the chain house, the Treasury's buildings on Quay Street and one of the Treasury's three Council seats. The Crown mills were sold in the spring."
          : answer
            ? ANSWERED[answer]
            : 'In the summer the Council answered the bank.',
        s.flags.answer_guild_won && 'The guild backed that answer and won the vote.',
        s.flags.answer_guild_lost && r?.player && `The guild backed ${BACKED[r.player]} and lost the vote.`,
        !s.flags.answer_guild_won && !s.flags.answer_guild_lost && 'The guild backed no answer.',
        s.flags.gallery_porters && "Dagny's porters filled the Council's gallery for the vote because the guild asked them to.",
        s.flags.brune_spoke && "Sister Brune told the Council that the lender charged the almshouse interest on last winter's firewood. The lender's aldermen left before the vote.",
        s.flags.aske_spoke && 'Lady Aske spoke for the families at the vote because the guild asked her to.',
        s.flags.vorn_words_read && "The guild read into the record what Vorn said about the bank writing the next treaty, so the Council kept Ostrander's members out of the vote.",
        s.flags.aldermen_paid && "The guild paid the lender's aldermen 300 silver for their votes.",
        (s.flags.advice_sell || s.flags.advice_tax || s.flags.advice_debase || s.flags.advice_default) && "Fenn voted the Treasury's seats as the guild advised.",
        s.flags.advice_none && "The guild gave Fenn no advice on the Treasury's vote.",
      ]
        .filter(Boolean)
        .join(' '),
      [
        s.flags.count_done && "The guild's count of the Crown's stores on the river quays is in the Treasury's books.",
        s.flags.count_failed && "Fenn took the Treasury's figures from before the war to the Council, because the guild never brought in its count of the Crown's stores.",
        s.flags.vorn_carry && !s.flags.vorn_promise_broken && 'The guild kept its promise to Vorn and argued for the sale.',
        s.flags.vorn_promise_broken && 'The guild promised Vorn it would argue for the sale, then backed another answer.',
        s.flags.vorn_silence && "The guild kept the bank's plan for the next treaty from the Council, as it promised Vorn.",
        s.flags.treaty_exposed && 'The guild told the Council that the bank wants to write the next treaty.',
        s.flags.vorn_refused && !s.flags.vorn_words_read && "The guild turned down Vorn's offer and kept what she said about the next treaty from the Council.",
        s.flags.vorn_declined && "The guild turned down Vorn's request to argue for the sale.",
        s.flags.first_call_refused && "The guild turned down the bank's first call on its time, after the bank paid 200 silver of the guild's loan.",
        s.flags.vets_ready && 'The old soldiers from Cassel Ford are ready to turn out for the guild.',
        s.flags.vets_home && 'The old soldiers stayed home, as the guild asked.',
        s.flags.orme_votes_bought && !s.flags.orme_refused && !s.flags.orme_job_refused && "Orme expects the guild's people for his wool convoy to Harrowmere in the spring.",
        s.flags.orme_votes_refused && "The guild turned down Orme's offer of the lender's votes.",
        s.flags.coop_fund_paid && "The co-op's strike fund still holds the guild's 60 silver.",
        s.flags.coop_fund_refused && 'The co-op kept collecting its strike fund after the guild asked it to stop.',
        s.flags.penny_proof && "Mirela's figures on the light pennies are in the guild's strongbox.",
        s.flags.penny_sold_fenn && "Fenn keeps Mirela's figures on the light pennies at the Treasury.",
        s.flags.seats_bought && 'The Fourteen hold two seats on the Council.',
        s.flags.fourteen_ferrers && "Lord Ferrers' families pay the bank every year to keep their castles.",
        s.flags.seat_silver_lost && "The Fourteen's seat money never reached Quay Street, so the bank kept its seats for the vote.",
        s.flags.fourteen_out && "The guild stayed out of the Fourteen's quarrel over the bank's seats.",
        s.flags.seat_audit_passed && (s.council.seats.ostranders ?? 0) > 0 && "The Council's audit of the bought seats stands, so Ostrander's members can't vote on the Crown's debt.",
        s.flags.coster_ruined && s.npcs.coster?.status !== 'dead' && "Coster lost the city scales after the guild took his deal with the bank to the lender's board.",
        s.flags.coster_owned && alive(s, 'coster') && "Coster does what the guild tells him on the lender's board.",
        s.flags.coster_left && s.npcs.coster?.status !== 'dead' && "The guild left Coster's deal with the bank alone.",
        s.flags.strike_joined && "Your people stood on the porters' picket during the strike.",
        s.flags.strike_broken && 'Dagny Fell has refused to deal with the guild since it opened the quays during the strike.',
        s.flags.strike_out && "The guild stayed out of the porters' strike.",
        s.flags.coop_hall && 'The co-op still meets in your hall on Thursday nights.',
      ]
        .filter(Boolean)
        .join(' '),
      [
        s.flags.chain_guard && "Your people guarded the chain house for the bank from the summer. The bank's own guards take over in the spring.",
        s.flags.chain_hobbs &&
          (s.flags.hobbs_wren ? 'Hobb & Daughters guarded the chain house for the bank until Wren Hobb took over the firm.' : 'Hobb & Daughters guarded the chain house for the bank from the summer.'),
        s.flags.chain_declined && "The guild turned down the bank's work at the chain house.",
        s.flags.aske_castle_held && "Lady Aske still holds her castle on Drover's Road. Your people sent the bank's assessors home.",
        s.flags.aske_evicted && "Your people helped the bank's assessors put Lady Aske out of her castle. She lives with her cousins in Harrowmere.",
        s.flags.aske_castle_lost && !s.flags.aske_evicted && 'Lady Aske lost her castle to the bank. She lives with her cousins in Harrowmere.',
        askeOnRoad(s) && "Your people are still at Aske, holding the gate against the bank's assessors.",
        askeOnBoard(s) && !askeOnRoad(s) && "Lady Aske is waiting for the guild's people at her gate. Holding Aske is still on the notice board.",
        s.flags.collectors_guarded && 'Your people guarded the tax collectors on Tallow Street.',
        s.flags.hall_shelter && 'Families who lost their beds to the tax collectors slept in your hall.',
        s.flags.levy_out && 'The guild stayed in the hall when the tax collectors met a crowd on Tallow Street.',
        s.flags.oda_seat && !s.flags.oda_defiant && "Saint Oda's holds one of the Treasury's old Council seats.",
        s.flags.oda_defiant && "Saint Oda's holds one of the Treasury's old Council seats, and Sister Brune preaches against the household tax.",
        s.flags.oda_refused && "Saint Oda's turned down the Treasury's Council seat.",
        s.flags.penny_published && "The Assay Office has published the new penny's weights. It carries less silver than the Council's decree allows.",
        s.flags.penny_delayed && `${alive(s, 'plaice') ? 'Master Assayer Plaice' : 'The Assay Office'} will publish the new penny's weights in week 110.`,
        s.flags.penny_sold_lender && "The guild sold the new penny's weights to the lender before they were published.",
        s.flags.scales_guarded && "Your people guarded the lender's scales while its moneychangers weighed every penny.",
        s.flags.pennies_by_count && 'The guild took pennies by count at the hall while the lender weighed them.',
        s.flags.scales_out && 'The guild stayed out when the lender weighed every penny.',
        s.flags.bank_side && "The guild took the bank's retainer, so the bank expects its work next year.",
        s.flags.bank_refused && "The guild turned down the bank's retainer.",
        s.flags.bank_undecided && "The guild owes Vorn an answer on the bank's retainer this spring.",
        s.flags.seats_fourteen && "The Fourteen sit in the bank's old Council seats.",
        s.flags.seats_lowertown && "The Lower Town holds the bank's old Council seats as well as its own.",
        (s.flags.seats_empty || (s.flags.answer_default && !s.flags.seats_fourteen && !s.flags.seats_lowertown && (s.council.seats.vacant ?? 0) > 0)) && "The bank's old Council seats stand empty.",
      ]
        .filter(Boolean)
        .join(' '),
      [
        s.flags.hobbs_isbet && alive(s, 'isbet') && s.rivals.hobbs.active && 'Isbet Hobb runs Hobb & Daughters, and the firm still works for the bank.',
        s.flags.isbet_truce &&
          alive(s, 'isbet') &&
          s.rivals.hobbs.active &&
          (s.rivals.hobbs.truceUntil ?? 0) >= s.week &&
          `She has agreed to a truce with the guild until week ${s.rivals.hobbs.truceUntil}.`,
        s.flags.hobbs_wren && alive(s, 'wren') && s.rivals.hobbs.active && 'Wren Hobb runs Hobb & Daughters. The firm has stopped working for the bank.',
        s.flags.hobbs_wren && alive(s, 'isbet') && "Isbet Hobb collects for Ostrander's on Quay Street.",
        s.flags.wren_pact && alive(s, 'wren') && s.rivals.hobbs.active && 'Wren has signed a promise to stand with the guild against whoever the bank hires next year.',
        s.eventWeeks.hobbs_arrive !== undefined && !s.rivals.hobbs.active && 'Hobb & Daughters have closed. Their debts were sold to the bank.',
        s.flags.ninth_ours && s.rivals.ninth.active && "The Ninth take the guild's pay next year.",
        s.flags.ninth_neutral && alive(s, 'mayne') && "Captain Mayne has given his word that the Ninth will stay out of next year's fighting.",
        s.flags.ninth_bank && s.rivals.ninth.active && "The Ninth have taken the bank's pay for next year.",
        s.flags.ninth_active && !s.rivals.ninth.active && s.npcs.mayne?.status === 'dead' && 'The Ninth broke up after Captain Mayne was killed.',
        s.flags.pask_warned && "Jory has Pask's count of the ships the bank has hired.",
        s.flags.fenn_warned && "Fenn has Pask's count of the ships the bank has hired and is buying in grain.",
      ]
        .filter(Boolean)
        .join(' '),
      answer ? NEXT_MOVE[answer] : '',
      'This is where the scripted story ends for now. Contracts, rivals, the Council and the Debt carry on. You can keep playing.',
    );
  },
  choices: [{ label: 'Continue', effects: {}, resultText: 'Back to work.' }],
};

export const ACT2_CLOSE_STORY: EventDef[] = [HOBBS_SISTERS, MAYNE_SIDES, PASK_SHIPS, ACT2_END];

/** Every sentence of Two Years, in paragraphs (for tests and the samples). */
export const twoYearsText = (s: GameState) => (ACT2_END.text as (s: GameState) => string)(s);
