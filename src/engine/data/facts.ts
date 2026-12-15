// The story's "facts": every flag the narrative can set or read, with a note on
// what it means. Using an unregistered fact is a compile error, and the story
// checker (tests/story.test.ts) verifies each one is both set and used.

export const FACTS = {
  // Act I: setup
  start_arms: 'Chose to arm the guild at founding (grants gear).',
  ostranders_open: "The bank sends work: Ostrander's contracts can appear.",
  vorn_q_people: 'Asked Vorn what happens to the people the bank collects from.',
  vorn_q_hobbs: 'Asked Vorn why the bank does not just use Hobb & Daughters.',
  vorn_q_want: 'Asked Vorn what the bank really wants, and learned nothing.',
  vorn_slip: 'Vorn let slip that the bank wants to draft the next treaty.',
  hobbs_share: 'Sold Marta Hobb a quarter share of contract income.',
  dagny_contact: 'Dagny Fell feeds the guild dock gossip.',
  dagny_friend: 'Dagny Fell respects the guild for feeding the Lower Town for nothing.',
  // Act I: the Crown's silver
  fenn_route: 'Asked Fenn who knows the convoy route (reveals a danger on accepting).',
  fenn_stakes: "Told Fenn the bank's real aim; Fenn now trusts the guild.",
  fenn_pay: 'Asked Fenn what the commission pays.',
  fenn_haggled: 'Haggled with Fenn and failed.',
  silver_bonus: 'Haggled with Fenn and won +60 silver on the convoy.',
  silver_accepted: "Accepted the commission for the Crown's silver.",
  silver_declined: 'Declined the commission; Hobb & Daughters carried the silver.',
  silver_delivered: "The guild delivered the Crown's silver: the payment was made.",
  silver_lost: "The Crown's silver was lost or never sent: the Crown defaulted.",
  silver_abandoned: 'Accepted the commission but never sent the convoy.',
  fenn_ally: 'Took a seat at the Treasury table after the payment.',
  // Economy
  bank_paid_loan: "Let Ostrander's pay 200 silver of the guild's loan to the lender, for first call on the guild's time.",
  // Act I: the wider cast
  vorn_told: 'Told Vorn when the silver wagons would leave.',
  vorn_misled: 'Gave Vorn the wrong date for the silver wagons, and she believed it.',
  hobbs_skim_proved: "Proved that Hobb & Daughters skimmed the Crown's silver; the firm paid it back.",
  vorn_honest: 'Asked Vorn straight out whether the bank wants the silver to fail.',
  riot_fed: 'Fed the bread riot (supplies or bakers).',
  riot_held: 'Held the line in the bread market without drawing blood.',
  riot_broken: 'Broke up the bread riot for the Treasury.',
  riot_barred: 'Barred the hall doors during the bread riot.',
  dagny_refused: 'Turned Dagny down when she asked for help with her brother; Ansel went to the galleys.',
  met_dagny: 'Met Dagny Fell, at the bread riot or when she came to ask about her brother.',
  coster_job: "Took Coster's job checking the weights at Hesketh's grain store.",
  coster_terms: 'Haggled better terms on the loan from Coster.',
  weights_exposed: "Proved Hesketh's grain store was using short weights.",
  weights_failed: "Failed to prove the short weights at Hesketh's.",
  coster_ledger: "Bought the page from the river strongbox that ties Coster to an insurance fraud.",
  coster_exposed: 'Handed Coster\'s page to the lender\'s masters.',
  coster_squeezed: "Used Coster's page against him: leaned on him for the loan, or sold it to Vorn.",
  pask_deal: 'Buys through Wenna Pask\'s low-tide market.',
  pask_reported: 'Reported Wenna Pask to the toll-men.',
  brune_q_bank: "Asked Sister Brune about the bank's donations.",
  salts_delivered: "Brought the fever salts back to Saint Oda's.",
  salts_failed: "Failed to bring back the fever salts.",
  mayne_q_ford: 'Asked Mayne what happened to the Ninth after Cassel Ford.',
  isbet_pact: "Agreed to Isbet's private split of the river work.",
  isbet_betrayed: "Told Marta about Isbet's offer.",
  ansel_freed: "Freed Dagny's brother Ansel from the river chain.",
  ansel_lost: "Ansel Fell was sent to the galleys at Anselm.",
  tapestry_sold: "Sold the Treasury's last tapestry quietly in Harrowmere.",
  tapestry_lost: "Lost the Treasury's last tapestry on the road.",
  tapestry_bought: "Bought the Treasury's last tapestry yourself.",
  aske_plate_saved: 'Got the Aske family silver out before the assessors came.',
  aske_plate_lost: 'Lost the Aske family silver on the way out.',
  aske_betrayed: "Told the bank's assessors about the Aske family silver.",
  // Factions and rivals met during the story
  met_oda: "Met Sister Agathe Brune: Saint Oda's is known to the guild.",
  met_fourteen: 'Met Lady Honora Aske: the Fourteen are known to the guild.',
  met_mudlarks: 'Met Wenna Pask: the Mudlarks are known to the guild.',
  ninth_active: 'Captain Mayne has come to Varrow: the Ninth compete for work.',
  assay_licensed: 'Paid for an Assay Office license: the stillroom and foci are no longer fined.',
  assay_active: 'Master Assayer Plaice has taken notice: the Assay Office watches the guild.',
  // The backers (docs/STORY.md §5e): one thread per start backer
  vets_books: 'Showed Gil Hendry the ledger; the old soldiers trust the guild.',
  vets_share: 'Promised the four old soldiers a share of the profits (100 silver, due at the half year).',
  vets_shut: 'Told Gil Hendry the guild is yours to run; the old soldiers want their money back.',
  vets_pensions_skipped: 'Turned down or let lapse the pension job; the Treasury guard carried the pensions.',
  vets_pensions_paid: 'Carried the Cassel Ford pensions to the Copper Kettle and paid them out.',
  vets_pensions_lost: 'Lost the Cassel Ford pension chest on the way to the Copper Kettle.',
  vets_comrade_hired: "Took on Tobin Moss's old comrade from the Copper Kettle.",
  vets_debt_paid: "Paid Tobin Moss's comrade's debt at the Copper Kettle.",
  vets_turned_away: "Turned Tobin Moss's comrade away; they went to Hobb & Daughters (or the docks, if the firm has closed).",
  orme_first_call: 'Gave Matthias Orme first call on the guild.',
  orme_fair: 'Offered Matthias Orme the posted rate, like anyone else.',
  orme_refused: 'Told Matthias Orme the license bought him nothing more.',
  orme_dyer_squeezed: "Collected all of Elsie Varley's debt for Orme; she lost her shop.",
  orme_dyer_plan: 'Agreed a payment plan with Elsie Varley for Orme.',
  orme_job_refused: "Orme's debt job went to the Hobbs, or another firm if they have closed (refused, or the plan failed).",
  coop_repaid: "Paid the co-op 30 silver back through Nan Tolley.",
  coop_hire: 'Promised co-op families first place when the guild hires.',
  coop_snub: "Told Nan Tolley the co-op's money was a gift.",
  coop_stood: "Stood in the bank's collectors' way on the river steps.",
  coop_paid: "Paid the co-op porters' river tolls.",
  coop_stayed_out: 'Stayed out while the bank took the co-op porters\' carts.',
  college_tests: "Paid for Mirela Dask's tests on the college fire.",
  college_brew: 'Mirela Dask brews in the guild cellar.',
  college_bond: "Paid Amos Kettering's bond to the Assay Office.",
  college_spoke: 'Spoke for Amos Kettering to Plaice, and the charge was dropped.',
  college_amos_fined: 'Amos Kettering was fined by the Assay Office and left for Port Anselm.',
  vets_comrade_ninth: "Sent Tobin Moss's old comrade to Captain Mayne's Ninth.",
  // The hall
  roll_names_hung: 'Hung the names of the dead on a board in the hall (A Page in the Roll).',
  roll_struck: 'Had Jory strike the pages of the dead through (A Page in the Roll).',
  // Act II: the Council engine (docs/design/ARC.md §1.2, M2). The Council and its helpers read
  // these; the scenes that set the levers arrive in act2-2 to act2-5 (see PENDING_FACTS).
  count_done: "Did the Treasury's count of the Crown's stores.",
  penny_sold_fenn: "Sold Mirela Dask's proof about the penny to Fenn.",
  coop_fund_paid: "Put 60 silver into the co-op's strike fund.",
  fenn_heard: 'Fenn heard the guild out without trusting it: the Treasury needs one lobby step fewer on the Answer.',
  advice_sell: "Advised Fenn to sell what the Crown still owns: the Treasury's seats vote for it.",
  advice_tax: "Advised Fenn to tax every household: the Treasury's seats vote for it.",
  advice_debase: "Advised Fenn to put less silver in the penny: the Treasury's seats vote for it.",
  advice_default: "Advised Fenn to stop paying the bank: the Treasury's seats vote for it.",
  advice_none: 'Left the Answer to Fenn: the Treasury votes his own way.',
  seats_bought: "The Fourteen bought Ostrander's two Council seats.",
  seat_audit_passed: 'The Council passed An Audit of the Bought Seats: Ostrander\'s seats abstain on the Crown\'s debt.',
  treaty_exposed: 'Told the Council the bank wants to write the next treaty: the lender is undecided on the Answer.',
  coster_ruined: "Took Coster's vote-selling to the lender's board: the lender is undecided on the Answer.",
  coster_owned: "Told Coster the lender votes the guild's way now.",
  coster_left: "Left Coster's vote-selling alone: the lender votes to sell.",
  orme_votes_bought: "Orme delivers the lender's votes on the Answer to the guild's side (except the penny).",
  strike_joined: "Stood with the porters' strike: the Lower Town votes the guild's way (except a household tax).",
  strike_broken: "Opened the quays for the lender: the Lower Town won't hear the guild, and the lender leans to a tax.",
  vorn_carry: 'Promised Vorn to argue for the sale at the Council.',
  vorn_promise_broken: 'Promised Vorn the sale, then backed another answer.',
  answer_sell: 'The Council answered the bank: sell what the Crown still owns.',
  answer_tax: 'The Council answered the bank: tax every household in Varrow.',
  answer_debase: 'The Council answered the bank: put less silver in the penny.',
  answer_default: 'The Council answered the bank: the Crown stops paying.',
  answer_guild_won: "The answer the guild declared won the vote.",
  answer_guild_lost: "The answer the guild declared lost the vote.",
  // Act II, part A: the Crown's numbers (act2-2; docs/design/ARC.md §1.6)
  count_failed: "Failed or let lapse the Treasury's count of the Crown's stores.",
  fenn_q_lean: 'Asked Fenn which answer to the bank he leans toward.',
  vorn_silence: "Took Vorn's silver (or settled the bank's first call) to keep the bank's aim for the next treaty from the Council.",
  vorn_first_look: 'Vorn promised to show the guild anything the bank sells before anyone else sees it.',
  vorn_refused: "Refused Vorn's offer and kept what she said about the treaty to use later.",
  vorn_declined: 'Told Vorn the guild decides for itself which answer it backs.',
  heir_isbet: 'Told Marta that Isbet should run Hobb & Daughters after her.',
  heir_wren: 'Told Marta that Wren should run Hobb & Daughters after her (or Isbet is dead, so Wren will).',
  heir_none: 'Told Marta her heir is for her family to decide: she will choose Isbet.',
  vets_owed: 'Refused the old soldiers their money at the half year (the promised share, or the 80 silver back).',
  vets_ready: 'Asked the Cassel Ford men in the Lower Town to be ready to turn out for the guild.',
  vets_home: 'Told the old soldiers to stay home if it comes to fighting.',
  orme_votes_refused: "Turned down Orme's offer of the lender's votes on the Crown's Answer.",
  coop_hall: "Lent the hall to the co-op for its strike-fund meetings.",
  coop_fund_refused: "Asked the co-op to call off its strike fund.",
  penny_proof: "Kept Mirela Dask's proof that the Treasury's new pennies are already light.",
  first_call_refused: "Refused the bank's first call on the guild's time after the bank paid 200 silver of the loan for it.",
} as const;

/**
 * Facts the engine already reads (the Council, the Answer, Fenn's trust and lean) whose
 * setting scenes come in later act PRs, or that the Council sets after week 30, past the
 * story checker's horizon. The checker doesn't count them as unused; each PR that adds a
 * scene setting one removes it from here (tests/story.test.ts holds the list honest).
 */
export const PENDING_FACTS = [
  'fenn_heard',
  'advice_sell', 'advice_tax', 'advice_debase', 'advice_default', 'advice_none',
  'seats_bought', 'seat_audit_passed', 'coster_ruined', 'coster_owned', 'coster_left',
  'strike_joined', 'strike_broken', 'vorn_promise_broken',
  'answer_sell', 'answer_tax', 'answer_debase', 'answer_default', 'answer_guild_won', 'answer_guild_lost',
] as const satisfies readonly (keyof typeof FACTS)[];

export type FactId = keyof typeof FACTS;

/** Facts that can never be true together. The story checker enforces these. */
export const EXCLUSIVE_FACTS: FactId[][] = [
  ['silver_delivered', 'silver_lost'],
  ['silver_delivered', 'silver_declined'],
  ['silver_accepted', 'silver_declined'],
  ['silver_bonus', 'fenn_haggled'],
  ['vorn_slip', 'vorn_q_want'],
  ['vorn_told', 'vorn_misled'],
  ['coster_exposed', 'coster_squeezed'],
  ['vorn_told', 'vorn_honest'],
  ['vorn_misled', 'vorn_honest'],
  ['dagny_contact', 'dagny_friend'],
  ['riot_fed', 'riot_held'],
  ['riot_fed', 'riot_broken'],
  ['riot_held', 'riot_broken'],
  ['riot_fed', 'riot_barred'],
  ['riot_held', 'riot_barred'],
  ['riot_broken', 'riot_barred'],
  ['weights_exposed', 'weights_failed'],
  ['pask_deal', 'pask_reported'],
  ['salts_delivered', 'salts_failed'],
  ['isbet_pact', 'isbet_betrayed'],
  ['ansel_freed', 'ansel_lost'],
  ['tapestry_sold', 'tapestry_lost'],
  ['tapestry_sold', 'tapestry_bought'],
  ['tapestry_lost', 'tapestry_bought'],
  ['aske_plate_saved', 'aske_plate_lost'],
  ['aske_plate_saved', 'aske_betrayed'],
  ['aske_plate_lost', 'aske_betrayed'],
  ['vets_books', 'vets_share', 'vets_shut'],
  ['vets_pensions_skipped', 'vets_pensions_paid', 'vets_pensions_lost'],
  ['vets_comrade_hired', 'vets_debt_paid', 'vets_turned_away', 'vets_comrade_ninth'],
  ['roll_names_hung', 'roll_struck'],
  ['orme_first_call', 'orme_fair', 'orme_refused'],
  ['orme_dyer_squeezed', 'orme_dyer_plan', 'orme_job_refused'],
  ['coop_repaid', 'coop_hire', 'coop_snub'],
  ['coop_stood', 'coop_paid', 'coop_stayed_out'],
  ['college_tests', 'college_brew'],
  ['college_bond', 'college_spoke', 'college_amos_fined'],
  ['advice_sell', 'advice_tax', 'advice_debase', 'advice_default', 'advice_none'],
  ['coster_ruined', 'coster_owned', 'coster_left'],
  ['strike_joined', 'strike_broken'],
  ['answer_sell', 'answer_tax', 'answer_debase', 'answer_default'],
  ['answer_guild_won', 'answer_guild_lost'],
  ['count_done', 'count_failed'],
  ['vorn_silence', 'treaty_exposed', 'vorn_refused', 'vorn_carry', 'vorn_declined'],
  ['heir_isbet', 'heir_wren', 'heir_none'],
  ['vets_ready', 'vets_home'],
  ['orme_votes_bought', 'orme_votes_refused'],
  ['coop_fund_paid', 'coop_hall', 'coop_fund_refused'],
  ['penny_proof', 'penny_sold_fenn'],
  ['vorn_silence', 'first_call_refused'],
  ['vorn_carry', 'first_call_refused'],
];

export type NpcId = 'vorn' | 'fenn' | 'marta' | 'isbet' | 'dagny' | 'coster' | 'brune' | 'aske' | 'pask' | 'mayne' | 'plaice' | 'jory' | 'wren';
export type NpcStatus = 'alive' | 'dead' | 'gone';

export const NPCS: Record<NpcId, { name: string; role: string; faction: string }> = {
  vorn: { name: 'Factor Maelis Vorn', role: "Runs Ostrander's office on Quay Street. She tells you the truth, but she works for the bank.", faction: 'ostranders' },
  fenn: { name: 'Lord Treasurer Aubrey Fenn', role: 'Head of the Treasury. He is running out of ways to make the Crown\'s payments.', faction: 'exchequer' },
  marta: { name: 'Marta Hobb', role: 'Has run Hobb & Daughters for thirty years. She remembers the names of everyone she deals with.', faction: 'hobbs' },
  isbet: { name: 'Isbet Hobb', role: "Marta's eldest daughter and heir. She speaks mostly in prices and figures.", faction: 'hobbs' },
  dagny: { name: 'Dagny Fell', role: "A carrier in the Porters' Fraternity who hears the dock news first.", faction: 'lowertown' },
  coster: { name: 'Alderman Piet Coster', role: 'Master of the city scales, and the man who holds your loan. He weighs every coin before he accepts it.', faction: 'weighhouse' },
  brune: { name: 'Sister Agathe Brune', role: "Almoner of Saint Oda's. She runs the almshouse and needs money and supplies for it.", faction: 'oda' },
  aske: { name: 'Lady Honora Aske', role: 'Head of one of the Fourteen. Her castle is pledged to the bank.', faction: 'fourteen' },
  pask: { name: 'Wenna Pask', role: 'Runs the low-tide market on the river flats, where things that fell off barges are sold.', faction: 'mudlarks' },
  mayne: { name: 'Captain Rufus Mayne', role: 'Commands the Ninth. He was a sergeant at Cassel Ford. He is always recruiting.', faction: 'ninth' },
  plaice: { name: 'Master Assayer Corwin Plaice', role: 'Runs the Assay Office. He enforces the licensing rules clause by clause.', faction: 'assay' },
  wren: { name: 'Wren Hobb', role: "Marta's younger daughter. She deals with the families Hobb & Daughters collect from. She gives them time to pay.", faction: 'hobbs' },
  jory: { name: 'Jory Abbot', role: 'The hall\'s clerk. He came with the building and has kept its books through three guildmasters.', faction: 'guild' },
};

const TITLES = new Set(['Factor', 'Lord', 'Treasurer', 'Alderman', 'Sister', 'Lady', 'Captain', 'Master', 'Assayer']);
/**
 * Every name a story character uses: each word of the cast's names (titles dropped), plus
 * the other named people in scenes and expedition logs. Random members must never draw one.
 */
export const STORY_NAMES: string[] = [
  ...Object.values(NPCS).flatMap((n) => n.name.split(' ').filter((w) => !TITLES.has(w))),
  'Ansel', 'Hesketh', 'Harl', 'Moyle', 'Crewe', 'Abner', 'Rudd', 'Tull',
  // the backers' people (data/backer-scenes.ts)
  'Gil', 'Hendry', 'Tobin', 'Moss', 'Matthias', 'Orme', 'Nan', 'Tolley', 'Mirela', 'Dask', 'Amos', 'Kettering',
  // Act II's minor people (docs/design/ARC.md Appendix B): Marta's youngest daughter, and the lender's alderman
  'Lotte', 'Joan', 'Pruitt',
];

/** Every named character alive, with no opinion of the guild yet. */
export function freshNpcs(): Record<NpcId, { status: NpcStatus; attitude: number }> {
  return Object.fromEntries((Object.keys(NPCS) as NpcId[]).map((id) => [id, { status: 'alive' as NpcStatus, attitude: 0 }])) as Record<NpcId, { status: NpcStatus; attitude: number }>;
}
