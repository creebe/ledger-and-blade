import { freshCouncil } from '../politics/council';
import { START_SEATS } from '../data/decrees';
import { freshTutorial } from '../story/tutorial';
import { freshCodex } from '../story/codex';
import { freshFacilities } from '../economy/buildings';
import type { GameState } from './types';
import { freshNpcs } from '../data/facts';
import { freshFactions } from '../politics/factions';
import { freshRivals } from '../rivals/rival';
import { stageOfFeud } from '../rivals/war';
import { freshDates, scheduleDates } from '../story/dates';
import { migrateToExpeditions } from '../expeditions/migrate';
import { fennLeanNow } from '../politics/answer';

export const SAVE_VERSION = 21;

/** Upgrade older saves in place. Returns null if the save can't be used. */
export function migrateSave(g: GameState): GameState | null {
  if (!g || typeof g.week !== 'number') return null;
  if (g.version === 1) {
    for (const m of g.members) m.record = m.record ?? [];
    for (const r of g.recruits) r.member.record = r.member.record ?? [];
    for (const e of g.pendingEvents) e.transcript = e.transcript ?? [];
    g.version = 2;
  }
  if (g.version === 2) {
    g.npcs = freshNpcs();
    g.version = 3;
  }
  if (g.version === 3) {
    g.facilities = freshFacilities();
    g.craftQueue = [];
    g.version = 4;
  }
  if (g.version === 4) {
    g.council = freshCouncil();
    g.version = 5;
  }
  if (g.version === 5) {
    g.tutorial = freshTutorial();
    g.version = 6;
  }
  if (g.version === 6) {
    g.codex = freshCodex(g);
    g.crierSeen = [];
    g.crierRecent = [];
    g.version = 7;
  }
  if (g.version === 7) {
    // rewards were paid automatically before: everything done counts as collected
    g.tutorial.claimed = [...g.tutorial.done];
    g.version = 8;
  }
  if (g.version === 8) {
    // the wider cast: new characters, factions met in the story, more rivals
    g.npcs = { ...freshNpcs(), ...g.npcs };
    g.factions = { ...freshFactions(), ...g.factions };
    const fresh = freshRivals();
    g.rivals = { ...fresh, ...g.rivals, hobbs: { ...g.rivals.hobbs, active: true } };
    g.version = 9;
  }
  if (g.version === 9) {
    // campaigns before varied starts began like a merchant-backed guild
    g.start = { backer: 'merchant', circumstances: [] };
    g.version = 10;
  }
  if (g.version === 10) {
    for (const r of Object.values(g.rivals)) r.feud = r.feud ?? 0;
    g.version = 11;
  }
  if (g.version === 11) {
    // Dates: older campaigns get their first one from the current week
    g.dates = freshDates();
    scheduleDates(g);
    g.version = 12;
  }
  if (g.version === 12) {
    // expeditions: contracts are walked as trips to real sites (docs/EXPEDITIONS-API.md)
    migrateToExpeditions(g);
    g.version = 13;
  }
  if (g.version === 13) {
    // bosses on every site: "the Kiln Engine is broken" becomes a list of sites whose boss is beaten
    const d = g.delve as typeof g.delve & { kilnBroken?: boolean };
    d.bossesBeaten = d.kilnBroken ? ['pellam'] : [];
    delete d.kilnBroken;
    // trips already sealed walked one zone outside Old Pellam: keep their logs matching their stored outcomes
    for (const ms of [...g.missions, ...g.history]) if (ms.setup && ms.setup.site !== 'pellam') ms.setup.oneZone = true;
    g.version = 14;
  }
  if (g.version === 14) {
    // feud stages hold a little below their lines: start each rival at the stage its feud shows
    for (const r of Object.values(g.rivals)) r.stage = stageOfFeud(r.feud ?? 0);
    g.version = 15;
  }
  if (g.version === 15) {
    // early loan repayments now count toward the next collection; older saves start with no credit
    for (const l of g.loans) l.paidAhead = l.paidAhead ?? 0;
    g.version = 16;
  }
  if (g.version === 16) {
    // trips can carry story lines (DiveSetup.storyLines), chosen when a trip is sealed.
    // Trips already out were sealed without them and keep reading as they did
    g.version = 17;
  }
  if (g.version === 17) {
    // the Council engine (act2-1): seats held in state, and a record of the Crown's payment days.
    // No seat has ever changed hands in an older save, so it gets the start table.
    g.council.seats = { ...START_SEATS };
    g.crownPayments = [];
    g.version = 18;
  }
  if (g.version === 18) {
    // act2-2 tracks Wren Hobb, Marta's younger daughter (docs/design/ARC.md M11): alive, with no opinion of the guild yet
    g.npcs.wren = g.npcs.wren ?? { status: 'alive', attitude: 0 };
    g.version = 19;
  }
  if (g.version === 19) {
    // act2-3 tracks Lord Simon Ferrers of the Fourteen (docs/design/ARC.md M11): alive, with no opinion of the guild yet
    g.npcs.ferrers = g.npcs.ferrers ?? { status: 'alive', attitude: 0 };
    // the Fourteen won't be lobbied to sell (act2-3): an Answer already posted gets the same lock
    if (g.council.question && !g.council.question.locks.fourteen) g.council.question.locks.fourteen = ['sell'];
    g.version = 20;
  }
  if (g.version === 20) {
    // act2-4 settles Fenn's own lean in Fenn Asks What You Would Do (council.fennLean). A save past that
    // scene with the Answer not yet posted settles it now, as he would have stated it; otherwise it stays unset
    if (g.eventWeeks?.fenn_choice !== undefined && !g.council.question && !g.council.answerResult && g.week <= 67) g.council.fennLean = fennLeanNow(g);
    g.version = 21;
  }
  return g.version === SAVE_VERSION ? g : null;
}
