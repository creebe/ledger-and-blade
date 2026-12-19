// Story lines on expeditions: extra log lines that show the story on the trip.
// Each one is tied to facts registered in data/facts.ts, and some also to the
// state of the world (a beaten boss, a feud, the Lower Town's mood, who is
// alive). They are chosen when the trip is sealed (`chooseStoryLines` in
// expeditions/story.ts), from the facts as they are then, and written into the
// log at four fixed points:
//
// - setout: as the squad leaves (the yard on Tallow Street, or the first week
//   on the road);
// - arrive: as the squad starts work at the site;
// - encounter: after the first sight of the first group whose lead one of the
//   trip's encounter lines names in `meets`; once a trip;
// - home: just before the last line of a trip that saw its route through.
//
// They never use the dive's random draws and never change what happens: a
// trip with story lines plays out exactly as it would without them.
//
// Placeholders: {a} the squad's lead (the first member still standing),
// {p} the site's name (it may start with "The", so it never follows "the").
// Writing rules: docs/STORY.md §7. Every line says something true about how
// the story shows up on this trip.
import type { FactId, NpcId } from '../../data/facts';
import type { RivalId } from '../../core/types';
import type { MonsterId, SiteId } from '../types';

export type StoryPoint = 'setout' | 'arrive' | 'encounter' | 'home';
export const STORY_POINTS: StoryPoint[] = ['setout', 'arrive', 'encounter', 'home'];

export interface StoryLineDef {
  id: string;
  at: StoryPoint;
  /** every one of these facts is true */
  facts: FactId[];
  /** and none of these */
  not?: FactId[];
  /** only on trips to these sites (any site if left out) */
  sites?: SiteId[];
  /** encounter lines: only when the first group met is led by one of these */
  meets?: MonsterId[];
  /** this site's boss has been beaten */
  bossBeaten?: SiteId;
  /** a feud (1) or open war (2) with this rival, at least */
  feud?: { rival: RivalId; stage: 1 | 2 };
  /** the Lower Town's unrest clock is at least this */
  unrest?: number;
  /** this scene (an event id) has fired: the player has seen it */
  after?: string;
  /** this scene has not fired yet */
  before?: string;
  /** these characters are alive */
  alive?: NpcId[];
  /** these characters are dead */
  dead?: NpcId[];
  text: string;
}

export const STORY_LINES: StoryLineDef[] = [
  // ---- the Crown's silver ----
  {
    id: 'silver_delivered_road',
    at: 'arrive',
    facts: ['silver_delivered'],
    sites: ['anselm'],
    text: "This is the road the guild took the Crown's silver down. That silver reached Ostrander's ships, so the Crown made its payment on time.",
  },
  {
    id: 'silver_lost_road',
    at: 'arrive',
    facts: ['silver_lost'],
    not: ['silver_abandoned'],
    sites: ['anselm'],
    text: "The guild lost the Crown's silver on its way to Port Anselm. Ostrander's ships sailed without it, and the Crown missed its first payment in twenty-two years.",
  },
  {
    id: 'silver_abandoned_home',
    at: 'home',
    facts: ['silver_abandoned'],
    sites: ['anselm'],
    text: "On the way back they cross Wenmouth ford, where the Crown's wagons waited for the guild's escort until Ostrander's ships had sailed. The Crown missed its payment because of it.",
  },
  {
    id: 'silver_declined_road',
    at: 'arrive',
    facts: ['silver_declined'],
    sites: ['anselm'],
    after: 'quarter_day',
    text: "Hobb & Daughters carried the Crown's silver down this road after the guild turned the job down. Some of the silver went missing on the way to the ships.",
  },
  {
    id: 'fenn_ally_seals',
    at: 'arrive',
    facts: ['fenn_ally'],
    sites: ['pellam'],
    text: "The guild has a seat at the Treasury's table now. The Assay Office, which licenses magic in Varrow, lost its brass seals down here, and the Treasury wants them found before the Office can claim it still has them.",
  },

  // ---- the bread riot and the Lower Town ----
  {
    id: 'riot_fed_street',
    at: 'arrive',
    facts: ['riot_fed'],
    sites: ['varrow'],
    text: "People in the Lower Town remember that the guild fed them during the bread riot. They answer when {a} asks the way.",
  },
  {
    id: 'riot_held_street',
    at: 'arrive',
    facts: ['riot_held'],
    sites: ['varrow'],
    text: 'The porters on the corner remember the guild held the bread market without drawing blood. They let the squad through their carts.',
  },
  {
    id: 'riot_broken_street',
    at: 'arrive',
    facts: ['riot_broken'],
    sites: ['varrow'],
    text: 'The guild broke up the bread riot for the Treasury. People in the Lower Town close their shutters when the squad comes down the street.',
  },
  {
    id: 'riot_fed_rioters',
    at: 'encounter',
    facts: ['riot_fed'],
    meets: ['rioter'],
    text: "Some of these rioters ate the guild's bread during the bread riot. Hurting them costs the guild Renown.",
  },
  {
    id: 'riot_broken_rioters',
    at: 'encounter',
    facts: ['riot_broken'],
    meets: ['rioter'],
    text: "Some of these rioters were in the bread market when the guild broke up the riot. Hurting them costs the guild Renown.",
  },
  {
    id: 'unrest_broken',
    at: 'setout',
    facts: ['riot_broken'],
    unrest: 50,
    sites: ['pellam', 'varrow'],
    text: "The Lower Town is close to rioting again. People there remember that the guild broke up the bread riot.",
  },
  {
    id: 'unrest_fed',
    at: 'setout',
    facts: ['riot_fed'],
    unrest: 50,
    sites: ['pellam', 'varrow'],
    text: "The Lower Town is close to rioting again. People on Tallow Street still say the guild fed them during the bread riot.",
  },
  {
    id: 'dagny_tips',
    at: 'setout',
    facts: ['dagny_contact'],
    sites: ['varrow'],
    text: 'Dagny Fell meets the squad at the bottom of Tallow Street. She tells {a} which quays the watch is walking tonight.',
  },
  {
    id: 'dagny_friend_home',
    at: 'home',
    facts: ['dagny_friend'],
    sites: ['pellam', 'varrow'],
    not: ['ansel_lost'],
    text: "Dagny Fell and the other porters carry the haul up Tallow Street free of charge, because the guild fed the Lower Town during the bread riot.",
  },
  {
    id: 'weights_exposed_street',
    at: 'arrive',
    facts: ['weights_exposed'],
    sites: ['varrow'],
    text: "Hesketh's grain store has sold by honest weight since the guild proved its short weights. The Lower Town buys its flour there again.",
  },
  {
    id: 'weights_failed_street',
    at: 'arrive',
    facts: ['weights_failed'],
    sites: ['varrow'],
    text: "Hesketh's grain store still sells short weight. The guild's case against it came to nothing, so the Lower Town pays full price for short sacks.",
  },
  {
    id: 'ansel_freed_quays',
    at: 'arrive',
    facts: ['ansel_freed'],
    sites: ['varrow'],
    text: "Ansel Fell, Dagny's brother, is back at work on the quays because the guild got him out of the bank's chain-house. Dagny's family owes the guild for it.",
  },
  {
    id: 'ansel_lost_galleys',
    at: 'arrive',
    facts: ['ansel_lost'],
    sites: ['anselm'],
    text: "Ansel Fell, Dagny's brother, rows on the galleys out of Port Anselm. The guild's job to get him out of the bank's chain-house came to nothing.",
  },

  // ---- Old Pellam and the Kiln Engine ----
  {
    id: 'kiln_broken_vorn',
    at: 'arrive',
    facts: ['ostranders_open'],
    bossBeaten: 'pellam',
    sites: ['pellam'],
    text: "The Kiln Engine is broken. Ostrander's has lent the college money, so Factor Vorn of Ostrander's wants the guild to report what is left in the Sink.",
  },
  {
    id: 'kiln_broken_assay',
    at: 'encounter',
    facts: ['assay_active'],
    bossBeaten: 'pellam',
    meets: ['engine'],
    text: "With the Kiln Engine broken, the Assay Office's testing engines are the last machines still working in the Sink. The Office buys back their seals.",
  },
  {
    id: 'oda_salts_pellam',
    at: 'arrive',
    facts: ['met_oda'],
    sites: ['pellam'],
    text: "Saint Oda's buys reagent salts from the Sink for its fever beds. Sister Brune would rather buy them from the guild than from the apothecaries.",
  },
  {
    id: 'pask_channel',
    at: 'arrive',
    facts: ['pask_deal'],
    sites: ['pellam'],
    text: "Wenna Pask's Mudlarks use Pellam's buried river channel to get past the river chain without paying the bank's toll. Their chalk marks on the culvert walls show which ways are open.",
  },
  {
    id: 'assay_engines',
    at: 'encounter',
    facts: ['assay_licensed'],
    meets: ['engine'],
    text: "These testing engines belong to the Assay Office, which sold the guild its magic license. The Office pays for their brass seals.",
  },

  // ---- the Mudlarks and the river ----
  {
    id: 'pask_lightermen',
    at: 'encounter',
    facts: ['pask_deal'],
    meets: ['lighterman'],
    text: "These lightermen sell through Wenna Pask's low-tide market. The quay is still theirs at night, and they want the squad off it.",
  },
  {
    id: 'pask_reported_lightermen',
    at: 'encounter',
    facts: ['pask_reported'],
    meets: ['lighterman', 'smuggler', 'night_boatman'],
    text: "Word on the water is that the guild reported Wenna Pask to the toll-men. The Mudlarks' friends want the guild gone.",
  },
  {
    id: 'pask_mere',
    at: 'arrive',
    facts: ['pask_deal'],
    sites: ['harrowmere'],
    text: "Harrowmere's fishermen sell their catch through the Mudlarks. They know the guild trades with Wenna Pask, so they point the squad along the shore.",
  },
  {
    id: 'pask_reported_mere',
    at: 'arrive',
    facts: ['pask_reported'],
    sites: ['harrowmere'],
    text: "Harrowmere's fishermen sell through the Mudlarks and have heard the guild reported Wenna Pask. They keep their boats away from the squad.",
  },

  // ---- Saint Oda's and the fens ----
  {
    id: 'salts_delivered_fens',
    at: 'arrive',
    facts: ['salts_delivered'],
    sites: ['saltfens'],
    text: "The guild brought Saint Oda's its fever salts from these fens. The fever in the almshouse broke once they arrived.",
  },
  {
    id: 'salts_failed_fens',
    at: 'arrive',
    facts: ['salts_failed'],
    sites: ['saltfens'],
    text: "Saint Oda's buys its fever salts from apothecaries now. The guild's job to bring them from these fens came to nothing.",
  },
  {
    id: 'salts_delivered_home',
    at: 'home',
    facts: ['salts_delivered'],
    sites: ['pellam'],
    text: "The salts the guild brought from the fens broke the Sink fever in Saint Oda's almshouse. It is the same fever the squad risks down here.",
  },
  {
    id: 'college_tests_fens',
    at: 'arrive',
    facts: ['college_tests'],
    sites: ['saltfens'],
    before: 'college_proof',
    text: "The college buys its reagents from dealers in these fens. Mirela Dask, whose tests the guild paid for, thinks bad reagents caused the fire in the college's stillroom.",
  },

  // ---- the Treasury's tapestry and the Aske silver ----
  {
    id: 'tapestry_sold_mere',
    at: 'arrive',
    facts: ['tapestry_sold'],
    sites: ['harrowmere'],
    text: "The Siege of Carrow, the Treasury's last tapestry, hangs in a wool merchant's house by the lake. The guild sold it here for the Treasury.",
  },
  {
    id: 'tapestry_lost_mere',
    at: 'arrive',
    facts: ['tapestry_lost'],
    sites: ['harrowmere'],
    text: "The Treasury meant to sell the Siege of Carrow to a wool merchant here. The guild's job to bring it came to nothing, and the Crown got little or nothing for the tapestry.",
  },
  {
    id: 'tapestry_bought_hall',
    at: 'setout',
    facts: ['tapestry_bought'],
    text: 'The squad leaves under the Siege of Carrow, which hangs in the hall. The guild bought it from the Crown for 150 silver.',
  },
  {
    id: 'aske_saved_road',
    at: 'arrive',
    facts: ['aske_plate_saved'],
    sites: ['drovers'],
    text: "The guild carried the Aske family silver out by the back roads here, ahead of the bank's assessors. Lady Aske still has it.",
  },
  {
    id: 'aske_lost_agents',
    at: 'arrive',
    facts: ['aske_plate_lost'],
    sites: ['drovers'],
    text: "Lady Aske has lost her family silver. The guild's job to carry it out by the back roads came to nothing.",
  },
  {
    id: 'aske_betrayed_road',
    at: 'arrive',
    facts: ['aske_betrayed'],
    sites: ['drovers'],
    text: "The bank's assessors took the Aske family silver after the guild told them about it. Lady Aske's castle is still pledged to Ostrander's.",
  },

  // ---- the Ninth ----
  {
    id: 'ninth_deserters',
    at: 'encounter',
    facts: ['ninth_active'],
    alive: ['mayne'],
    meets: ['deserter'],
    sites: ['drovers', 'anselm'],
    text: "These deserters walked out of the Ninth with their mail and spears. Captain Mayne's Ninth takes paid work in Varrow, while these men rob travelers on the road.",
  },
  {
    id: 'ninth_crewe_beaten',
    at: 'arrive',
    facts: ['ninth_active'],
    bossBeaten: 'drovers',
    sites: ['drovers'],
    text: "Sergeant Crewe is beaten. Some of the deserters who walked out of the Ninth with him are back at the toll house at Skell Gap.",
  },
  {
    id: 'mayne_ford',
    at: 'encounter',
    facts: ['mayne_q_ford'],
    meets: ['deserter'],
    text: "These deserters fought at Cassel Ford. Mayne's Ninth were paid off in the same silver pennies, and these men left the Ninth to rob the road instead.",
  },

  // ---- Hobb & Daughters ----
  {
    id: 'hobbs_share_home',
    at: 'home',
    facts: ['hobbs_share'],
    text: "Hobb & Daughters takes a quarter of whatever this job pays. The guild sold Marta Hobb that share.",
  },
  {
    id: 'hobbs_war_share',
    at: 'setout',
    facts: ['hobbs_share'],
    feud: { rival: 'hobbs', stage: 2 },
    alive: ['marta'],
    text: "The guild is at open war with Hobb & Daughters, and Marta still takes a quarter of its pay. Hobb's people watch the squad leave Tallow Street.",
  },
  {
    id: 'hobbs_war_isbet',
    at: 'setout',
    facts: ['isbet_betrayed'],
    not: ['hobbs_wren'],
    feud: { rival: 'hobbs', stage: 1 },
    alive: ['isbet'],
    text: "Isbet Hobb knows the guild told her mother about her private split of the river work. The guild is in a feud with Hobb & Daughters.",
  },
  {
    id: 'hobbs_isbet_runs',
    at: 'arrive',
    facts: ['isbet_pact'],
    dead: ['marta'],
    alive: ['isbet'],
    sites: ['varrow'],
    text: "Isbet Hobb has run Hobb & Daughters since her mother, Marta, died in the war with the guild. Her crews still leave most of the guild's river work alone, as she agreed at the Copper Kettle.",
  },

  // ---- the bank and the lender ----
  {
    id: 'bank_tidewaiters',
    at: 'encounter',
    facts: ['ostranders_open'],
    meets: ['tidewaiter'],
    text: "These tidewaiters are customs men on Ostrander's books, and the guild works for the bank too. Killing them costs the guild standing with Ostrander's.",
  },

  // ---- the backers ----
  {
    id: 'vets_pensions_paid',
    at: 'setout',
    facts: ['vets_pensions_paid'],
    sites: ['pellam', 'varrow'],
    text: "The squad passes the Copper Kettle, where the guild paid out the Cassel Ford pensions to Gil Hendry's old comrades.",
  },
  {
    id: 'vets_pensions_lost',
    at: 'encounter',
    facts: ['vets_pensions_lost'],
    meets: ['footpad', 'thug'],
    text: "Men like these took the Cassel Ford pension chest from the guild. The veterans at the Copper Kettle are still owed.",
  },
  {
    id: 'orme_dyer_squeezed',
    at: 'setout',
    facts: ['orme_dyer_squeezed'],
    sites: ['pellam', 'varrow'],
    text: "They pass Elsie Varley's dye shop on Tallow Street. It has stood empty since the guild collected her whole debt for Orme.",
  },
  {
    id: 'orme_dyer_plan',
    at: 'setout',
    facts: ['orme_dyer_plan'],
    sites: ['pellam', 'varrow'],
    text: "They pass Elsie Varley's dye shop on Tallow Street. She is still open and pays Orme a little each month under the guild's plan.",
  },
  {
    id: 'coop_stood_steps',
    at: 'setout',
    facts: ['coop_stood'],
    sites: ['varrow'],
    text: "Nan Tolley's porters on the river steps remember that the guild stood between them and the bank's collectors.",
  },
  {
    id: 'coop_stayed_out_steps',
    at: 'setout',
    facts: ['coop_stayed_out'],
    sites: ['varrow'],
    text: "The co-op's porters on the river steps turn their backs as the squad passes. The guild stayed out when the bank took their carts.",
  },
  {
    id: 'amos_anselm',
    at: 'arrive',
    facts: ['college_amos_fined'],
    sites: ['anselm'],
    text: "Amos Kettering has worked on the docks at Port Anselm since the Assay Office fined him.",
  },
  {
    id: 'kiln_broken_treasury',
    at: 'arrive',
    facts: ['fenn_ally'],
    bossBeaten: 'pellam',
    sites: ['pellam'],
    text: "The Kiln Engine is broken, as the Crown asked on the college's behalf. The guild now has a seat at the Treasury's table, where that job was handed out.",
  },
  {
    id: 'unrest_held',
    at: 'setout',
    facts: ['riot_held'],
    unrest: 50,
    sites: ['pellam', 'varrow'],
    text: 'The Lower Town is close to rioting again. The porters remember that the guild held the bread market without drawing blood.',
  },
  {
    id: 'pask_smugglers',
    at: 'encounter',
    facts: ['pask_deal'],
    meets: ['smuggler', 'night_boatman'],
    text: "These boatmen sell through Wenna Pask's low-tide market, where the guild buys too. They guard their cargo all the same.",
  },
  {
    id: 'pask_reported_pellam',
    at: 'arrive',
    facts: ['pask_reported'],
    sites: ['pellam'],
    text: "Wenna Pask's Mudlarks use Pellam's buried river channel. Their chalk marks in the culverts are scrubbed out where the guild comes in, because the guild reported her to the toll-men.",
  },
  {
    id: 'hobbs_isbet_runs_cold',
    at: 'arrive',
    facts: ['isbet_betrayed'],
    dead: ['marta'],
    alive: ['isbet'],
    sites: ['varrow'],
    text: 'Isbet Hobb has run Hobb & Daughters since Marta died in the war with the guild. She knows the guild told her mother about her private split of the river work.',
  },
  {
    id: 'college_proof_fens',
    at: 'arrive',
    facts: ['college_tests'],
    after: 'college_proof',
    sites: ['saltfens'],
    text: "The college bought cheap reagents from a dealer in these fens. Mirela Dask's tests proved they started the fire in the college's stillroom.",
  },
];

export const STORY_LINE_BY_ID: Record<string, StoryLineDef> = Object.fromEntries(STORY_LINES.map((l) => [l.id, l]));
