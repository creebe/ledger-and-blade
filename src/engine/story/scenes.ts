import { EVENT_DEFS, STORY_IDS } from '../data/registry';
import { RANDOM_EVENTS, STORY_EVENTS, type EventDef } from '../data/events';
import { feudStage, raiseFeud } from '../rivals/war';
import { handOverHobbs } from '../rivals/hobbs';
import { FIELD_EVENTS, squadOf } from '../data/field';
import { callBackAtDoor, sealExpedition, withdrawAtDoor } from '../expeditions/run';
import { doorFoeScale } from '../expeditions/odds';
import { TRAITS } from '../data/traits';
import { chanceFrom, counteredTags, squadScore } from '../missions/odds';
import { chance, nextFloat, pick, uid, weighted } from '../core/rng';
import type { EventChoice, EventEffect, GameEvent, GameState, Member } from '../core/types';
import type { GoodId } from '../expeditions/types';
import { GOODS } from '../expeditions/data/content';
import { addDispatch, clamp, living } from '../core/util';
import { addItem } from '../economy/items';
import { addStoryContract } from '../economy/board';
import { applyContractEffect, earn, spend } from '../core/effects';
import { createMember } from '../people/members';
import { moveSeats, seatsOf } from '../politics/council';
import { braidMove, fennLean, syncAnswerSeats } from '../politics/answer';
import { FACTIONS } from '../data/factions';

function memberOf(state: GameState, ev: { memberId?: string }): Member | undefined {
  return ev.memberId ? state.members.find((m) => m.id === ev.memberId) : undefined;
}

/** Fill the event's visible text, speaker and choices from its current node. */
function enterNode(state: GameState, ev: GameEvent, nodeId?: string) {
  const def = EVENT_DEFS[ev.defId];
  const m = memberOf(state, ev);
  const node = nodeId ? def.nodes?.[nodeId] : undefined;
  const src = node ?? def;
  ev.node = nodeId;
  ev.text = typeof src.text === 'function' ? src.text(state, m) : src.text;
  ev.speaker = src.speaker;
  const choices = typeof src.choices === 'function' ? src.choices(state, m) : src.choices;
  ev.choices = choices.filter((c) => (!c.ifFlag || state.flags[c.ifFlag]) && (!c.ifNotFlag || !state.flags[c.ifNotFlag]));
}

function instantiate(state: GameState, def: EventDef, member?: Member, missionId?: string): GameEvent {
  const ev: GameEvent = { uid: uid(state, 'e'), defId: def.id, title: def.title, text: '', choices: [], week: state.week, transcript: [], memberId: member?.id, missionId };
  enterNode(state, ev);
  return ev;
}

/** Door scenes: as a squad sets out for a distant site, something on the road may want a decision. */
export function triggerDoorScene(state: GameState, ms: GameState['missions'][number]) {
  if (ms.report || ms.sealed || ms.contract.travelWeeks === 0) return;
  if (ms.fieldWeeks?.includes(state.week)) return;
  const squad = squadOf(state, ms);
  if (!squad.length || !chance(state, 0.4)) return;
  const who = pick(state, squad);
  const eligible = FIELD_EVENTS.filter((d) => {
    const last = state.eventWeeks[d.id];
    if (last !== undefined && state.week - last < (d.cooldown ?? 3)) return false;
    return (!d.member || d.member(state, who)) && (!d.condition || d.condition(state)) && npcsAvailable(state, d);
  });
  if (!eligible.length) return;
  const def = weighted(state, eligible.map((d) => ({ item: d, weight: d.weight ?? 1 })));
  ms.fieldWeeks = [...(ms.fieldWeeks ?? []), state.week];
  state.eventWeeks[def.id] = state.week;
  const ev = instantiate(state, def, who, ms.id);
  ev.title = `At the door: ${def.title}`;
  // in the job's last week, calling back means it expires before it can go out again: say so before the choice
  if (ms.contract.expiresWeek <= state.week)
    // a copy: the choice may be the scene's own shared data
    ev.choices = ev.choices.map((c) => (c.effects.mission?.callBack ? { ...c, detail: `${c.detail ?? ''} This is the job's last week, so it will expire.`.trim() } : c));
  state.pendingEvents.push(ev);
}

export function triggerEvents(state: GameState) {
  // a new Legend is named the week after they earn it
  for (const id of state.pendingLegends ?? []) {
    const m = state.members.find((x) => x.id === id && x.status !== 'dead' && x.status !== 'left');
    if (m) state.pendingEvents.push(instantiate(state, EVENT_DEFS.legend_named, m));
  }
  state.pendingLegends = [];
  // the Ninth's colors come home from Skell Gap: Captain Mayne hears about it the week they arrive (not in open war)
  const colours = EVENT_DEFS.ninth_colours;
  const broughtHome = state.history.some((m) => m.returnWeek === state.week - 1 && (m.report?.trip?.loot?.colours ?? 0) > 0);
  if (broughtHome && (state.goods?.colours ?? 0) > 0 && state.eventWeeks.ninth_colours === undefined && state.flags.ninth_active && feudStage(state, 'ninth') < 2 && npcsAvailable(state, colours)) {
    state.eventWeeks.ninth_colours = state.week;
    state.pendingEvents.push(instantiate(state, colours));
  }
  // the Crown's Answer (the act's braid): the week of the vote, outside the one-beat-a-week rule, so it can't slip past the vote
  const q = state.council.question;
  if (q && state.week === q.voteWeek && state.eventWeeks.answer_vote === undefined) {
    state.eventWeeks.answer_vote = state.week;
    state.pendingEvents.push(instantiate(state, EVENT_DEFS.answer_vote));
  }
  // story beats: each fires once, somewhere inside its window. At most one a week.
  // Main beats come first, in window order; minor beats (the backers' threads)
  // only take a week no main beat wants, so they never push the main story late.
  const ready = STORY_EVENTS.filter((def) => {
    if (state.eventWeeks[def.id] !== undefined) return false;
    const [from] = def.window ?? [1, 1];
    if (state.week < from) return false;
    if (def.condition && !def.condition(state)) return false;
    if (!npcsAvailable(state, def)) return false;
    return !(def.after ?? []).some((id) => state.eventWeeks[id] === undefined || state.eventWeeks[id] === state.week);
  });
  const forced = (def: EventDef) => state.week >= (def.window ?? [1, 1])[1];
  const passes: ((d: EventDef) => boolean)[] = [(d) => !d.minor, (d) => !!d.minor];
  for (const pass of passes) {
    for (const def of ready.filter(pass)) {
      const focus = def.member ? living(state).filter((m) => def.member!(state, m)).sort((a, b) => b.level - a.level || b.xp - a.xp)[0] : undefined;
      if (def.member && !focus) continue;
      if (!forced(def) && !chance(state, def.chance ?? 0.45)) continue;
      state.eventWeeks[def.id] = state.week;
      state.pendingEvents.push(instantiate(state, def, focus));
      return; // at most one story beat per week
    }
  }
  if (state.week <= 2) return;
  if (!chance(state, 0.4)) return;
  const eligible: { def: EventDef; members: Member[] }[] = [];
  for (const d of RANDOM_EVENTS) {
    const last = state.eventWeeks[d.id];
    if (last !== undefined && state.week - last < (d.cooldown ?? 6)) continue;
    if (d.condition && !d.condition(state)) continue;
    if (!npcsAvailable(state, d)) continue;
    const members = d.member ? living(state).filter((m) => d.member!(state, m)) : [];
    if (d.member && !members.length) continue;
    eligible.push({ def: d, members });
  }
  if (!eligible.length) return;
  const choice = weighted(state, eligible.map((e) => ({ item: e, weight: e.def.weight ?? 1 })));
  state.eventWeeks[choice.def.id] = state.week;
  state.pendingEvents.push(instantiate(state, choice.def, choice.members.length ? pick(state, choice.members) : undefined));
}

export function npcsAvailable(state: GameState, def: EventDef): boolean {
  return (def.npcs ?? []).every((id) => state.npcs[id]?.status === 'alive');
}

/** Members at home who can handle an event check. */
function homeMembers(state: GameState): Member[] {
  return living(state).filter((m) => m.status !== 'mission');
}

export function eventCheckChance(state: GameState, choice: EventChoice, ev?: GameEvent): number | undefined {
  return checkDetail(state, choice, ev)?.chance;
}

/** Checks are made by the best member present: the squad for field events, otherwise whoever is at home. */
export function checkDetail(state: GameState, choice: EventChoice, ev?: GameEvent): { chance: number; who?: string } | undefined {
  if (!choice.check) return undefined;
  const ms = ev?.missionId ? state.missions.find((m) => m.id === ev.missionId) : undefined;
  const members = ms ? squadOf(state, ms) : homeMembers(state);
  if (!members.length) return { chance: 0.03 };
  let best = 0;
  let who: string | undefined;
  for (const m of members) {
    const s = squadScore(state, choice.check.approach, { tags: ['urban'], countered: counteredTags(state, [m], []), members: [m] }).score;
    if (s > best) {
      best = s;
      who = m.name;
    }
  }
  return { chance: chanceFrom(best, choice.check.difficulty), who };
}

export function canChoose(state: GameState, choice: EventChoice): string | undefined {
  const r = choice.requires;
  if (!r) return undefined;
  if (r.crowns && state.crowns < r.crowns) return `Needs ${r.crowns} silver`;
  if (r.supplies && state.supplies < r.supplies) return `Needs ${r.supplies} supplies`;
  if (r.influence && state.influence < r.influence) return `Needs ${r.influence} influence`;
  if (r.intel && state.intel < r.intel) return `Needs ${r.intel} intel`;
  return undefined;
}

export function resolveEvent(state: GameState, eventUid: string, choiceIndex: number): string | undefined {
  const ev = state.pendingEvents.find((e) => e.uid === eventUid);
  if (!ev) return 'No such event';
  const choice = ev.choices[choiceIndex];
  if (!choice) return 'No such choice';
  const blocked = canChoose(state, choice);
  if (blocked) return blocked;
  let effects = choice.effects;
  let text = choice.resultText;
  let next = choice.next;
  let checkNote = '';
  let hideLines = false;
  if (choice.check) {
    const p = eventCheckChance(state, choice, ev) ?? 0;
    const ok = nextFloat(state) < p;
    // A door scene is the squad's last order in the yard (STORY.md §5b). A check that plays out on the road
    // (a door choice with no failText of its own) is only known from the trip log, so the result repeats
    // the order and the note gives the odds, not the outcome. A check settled in the yard reads as usual.
    const door = !!ev.missionId && !choice.failText;
    if (!ok) {
      effects = choice.failEffects ?? {};
      text = door ? (choice.resultText ?? '') : (choice.failText ?? '');
      next = choice.failNext ?? choice.next;
    }
    checkNote = door ? `${Math.round(p * 100)}% chance. The trip log will say how it went` : `${ok ? 'Success' : 'Failure'} at ${Math.round(p * 100)}%`;
    hideLines = door; // "X was hurt" or a Heat change would give the outcome away in the yard
  }
  const lines: string[] = [];
  const held: string[] = [];
  applyEventEffect(state, effects, ev, hideLines ? held : lines);
  // the lines held back at the door go into the trip log, where the outcome is revealed
  if (held.length) {
    const ms = state.missions.find((m) => m.id === ev.missionId);
    if (ms) ms.fieldLog = [...(ms.fieldLog ?? []), ...held];
  }
  ev.transcript = [...(ev.transcript ?? []), { choice: choice.label, reply: [checkNote && `(${checkNote})`, text, ...lines].filter(Boolean).join(' ') }];

  if (next && EVENT_DEFS[ev.defId]?.nodes?.[next]) {
    enterNode(state, ev, next);
    return undefined;
  }
  state.pendingEvents = state.pendingEvents.filter((e) => e.uid !== eventUid);
  const summary = (ev.transcript ?? []).map((t) => `▸ ${t.choice}${t.reply ? `: ${t.reply}` : ''}`);
  addDispatch(state, STORY_IDS[ev.defId] ? 'story' : ev.missionId ? 'mission' : 'info', ev.title, summary);
  return undefined;
}

export function applyEventEffect(state: GameState, e: EventEffect, ev: GameEvent, lines: string[]) {
  const sourceId = ev.defId;
  if (e.crowns) {
    if (e.crowns > 0) earn(state, 'Events', e.crowns);
    else spend(state, 'Events', -e.crowns);
    lines.push(`${e.crowns > 0 ? '+' : ''}${e.crowns} silver.`);
  }
  if (e.supplies) {
    state.supplies = Math.max(0, state.supplies + e.supplies);
    lines.push(`${e.supplies > 0 ? '+' : ''}${e.supplies} supplies.`);
  }
  for (const [g, n] of Object.entries(e.goods ?? {}) as [GoodId, number][]) {
    const before = state.goods[g] ?? 0;
    state.goods[g] = Math.max(0, before + n);
    const d = state.goods[g]! - before;
    if (d) lines.push(d < 0 ? `${GOODS[g].name}: gone from the guild's goods.` : `+${d} ${GOODS[g].name}.`);
  }
  if (e.intel) {
    state.intel = Math.max(0, state.intel + e.intel);
    lines.push(`${e.intel > 0 ? '+' : ''}${e.intel} intel.`);
  }
  const cl: string[] = [];
  applyContractEffect(state, e, cl);
  lines.push(...cl.map((l) => `${l}.`));
  if (e.morale) for (const m of living(state)) m.morale = clamp(m.morale + e.morale, 0, 100);
  if (e.loyalty) for (const m of living(state)) m.loyalty = clamp(m.loyalty + e.loyalty, 0, 100);
  const rival = state.rivals[e.rival ?? 'hobbs'];
  if (e.rivalRenown) rival.renown = Math.max(0, rival.renown + e.rivalRenown);
  if (e.rivalAggression) rival.aggression = clamp(rival.aggression + e.rivalAggression, 0, 1);
  if (e.feud) raiseFeud(state, e.rival ?? 'hobbs', e.feud);
  if (e.unflag) delete state.flags[e.unflag];
  if (e.seat && moveSeats(state, e.seat.from, e.seat.to, e.seat.n)) {
    const after: string[] = [];
    syncAnswerSeats(state, after);
    lines.push(`${e.seat.to === 'guild' ? 'The guild' : e.seat.to === 'vacant' ? 'Empty seats' : FACTIONS[e.seat.to].name} now ${e.seat.to === 'vacant' ? 'make up' : 'holds'} ${seatsOf(state, e.seat.to)} of the nine Council seats.`);
    lines.push(...after);
  }
  if (e.answerMove) braidMove(state, e.answerMove.holder, e.answerMove.to, lines);
  if (e.freezeLean) state.council.fennLean = fennLean(state);
  if (e.hobbsHeir) handOverHobbs(state, e.hobbsHeir);
  if (e.truce) {
    const r = state.rivals[e.truce.rival];
    r.truceUntil = Math.max(r.truceUntil ?? 0, e.truce.until);
    // as the truce operation does, a hostile move planned this week is dropped; and the guild's own planned operations against them leave the board (the detail lines say so)
    if (r.plan && r.plan.kind !== 'contract') r.plan = { kind: 'none', revealed: true, countered: false };
    const ops = state.board.filter((c) => c.op?.rival === e.truce!.rival).length;
    state.board = state.board.filter((c) => c.op?.rival !== e.truce!.rival);
    if (ops) lines.push(`Your operations against ${r.name} are off the board.`);
    lines.push(`A truce with ${r.name} until week ${r.truceUntil}.`);
  }
  for (const f of e.flags ?? []) {
    state.flags[f] = true;
    if (f === 'ninth_active') state.rivals.ninth.active = true;
    if (f === 'assay_active') state.rivals.assay.active = true;
  }
  if (e.addTag) {
    const { template, tag } = e.addTag;
    const c = state.board.find((x) => x.templateId === template);
    const ms = state.missions.find((x) => x.contract.templateId === template && !x.report);
    if (c && !c.tags.includes(tag)) c.tags.push(tag);
    else if (ms && !ms.contract.tags.includes(tag) && !(ms.extraTags ?? []).includes(tag)) ms.extraTags = [...(ms.extraTags ?? []), tag];
  }
  if (e.grantItem) {
    addItem(state, e.grantItem);
    lines.push('Item added to the armory.');
  }
  if (e.unlockContract) {
    addStoryContract(state, e.unlockContract);
    if (e.unlockContract === 'silver_convoy' && state.flags.silver_bonus) {
      const c = state.board.find((x) => x.templateId === 'silver_convoy');
      if (c) c.reward += 60;
    }
    lines.push('New contract on the board.');
  }
  if (e.revealContract) {
    const c = state.board.find((x) => (e.revealContract === 'any' || x.templateId === e.revealContract) && x.hidden.some((h) => !h.revealed));
    const h = c?.hidden.find((x) => !x.revealed);
    if (c && h) {
      h.revealed = true;
      lines.push(`Revealed on "${c.title}": ${h.trueTag}.`);
    }
  }
  if (e.freeRecruit) {
    const m = createMember(state, sourceId === 'charter' ? 'arcanist' : pick(state, ['skirmisher', 'scout', 'vanguard', 'marksman'] as const));
    if (sourceId !== 'charter') {
      m.wage = Math.max(4, m.wage - 3);
      m.loyalty = 75;
    }
    for (const t of e.recruitNoTraits ?? []) {
      if (!m.traits.includes(t)) continue;
      m.traits = m.traits.filter((x) => x !== t);
      m.wage = Math.max(4, m.wage - (TRAITS[t]?.wage ?? 0));
    }
    if (e.recruitTrait && !m.traits.includes(e.recruitTrait)) m.traits.push(e.recruitTrait);
    state.members.push(m);
    lines.push(`${m.name} joins the guild.`);
  }
  if (e.wounds) {
    const pool = homeMembers(state);
    if (pool.length) {
      const v = pick(state, pool);
      v.health = Math.max(10, v.health - e.wounds);
      lines.push(`${v.name} was hurt.`);
    }
  }
  if (e.member) {
    const m = memberOf(state, ev);
    if (m) {
      const x = e.member;
      if (x.morale) m.morale = clamp(m.morale + x.morale, 0, 100);
      if (x.loyalty) m.loyalty = clamp(m.loyalty + x.loyalty, 0, 100);
      if (x.health) m.health = clamp(m.health + x.health, 5, 100);
      if (x.fatigue) m.fatigue = clamp(m.fatigue + x.fatigue, 0, 100);
      if (x.wage) m.wage += x.wage;
      if (x.xp) m.xp += x.xp;
      // traits from events are a coin flip, never guaranteed
      if (x.trait && !m.traits.includes(x.trait) && chance(state, 0.4)) {
        m.traits.push(x.trait);
        lines.push(`${m.name.split(' ')[0]} is now ${TRAITS[x.trait]?.name ?? x.trait}.`);
      }
      if (x.removeTrait) m.traits = m.traits.filter((t) => t !== x.removeTrait);
      if (x.epithet) m.epithet = x.epithet;
      if (x.signature) m.signature = x.signature;
      if (x.leaves && m.status !== 'mission') {
        m.status = 'left';
        m.causeOfDeath = 'Left the guild';
        m.loadout = { consumables: [] };
        lines.push(`${m.name} leaves the guild. Their gear stays in the armory.`);
      }
    }
  }
  if (e.mission || e.log) {
    const ms = ev.missionId ? state.missions.find((m) => m.id === ev.missionId) : undefined;
    if (ms) applyMissionEffect(state, ms, e, lines, ev);
  }
  for (const x of [e.npc, ...(e.npcs ?? [])]) {
    if (!x) continue;
    const n = state.npcs[x.id];
    if (x.attitude) n.attitude = clamp(n.attitude + x.attitude, -100, 100);
    if (x.status) n.status = x.status;
  }
  if (e.flag) {
    state.flags[e.flag] = true;
    if (e.flag === 'start_arms') {
      addItem(state, 'mail_hauberk');
      addItem(state, 'fire_oil');
      addItem(state, 'fire_oil');
      lines.push('A Mail Hauberk and 2 Fire Oils are added to the armory.');
    }
    if (e.flag === 'ninth_active') state.rivals.ninth.active = true;
    if (e.flag === 'assay_active') state.rivals.assay.active = true;
    if (e.flag === 'bank_paid_loan' && state.loans[0]) {
      state.loans[0].principal = Math.max(0, state.loans[0].principal - 200);
      lines.push('Your loan is reduced by 200 silver.');
    }
  }
}

function applyMissionEffect(state: GameState, ms: GameState['missions'][number], e: EventEffect, lines: string[], ev: GameEvent) {
  const x = e.mission ?? {};
  if (x.callBack) {
    callBackAtDoor(state, ms, !!x.rivalTakes);
    // a once-a-game door scene that was called back from hasn't been used: it can come up on a later trip
    if ((FIELD_EVENTS.find((d) => d.id === ev.defId)?.cooldown ?? 0) >= 999) {
      delete state.eventWeeks[ev.defId];
      // when it comes up again, its opening says it's the same news (data/field.ts, seenBefore)
      state.eventWeeks[`recalled:${ev.defId}`] = state.week;
    }
    return;
  }
  const squad = squadOf(state, ms);
  if (e.log) ms.fieldLog = [...(ms.fieldLog ?? []), e.log];
  if (x.reveal) {
    const hidden = ms.contract.hidden.filter((h) => !h.revealed);
    for (const h of hidden) h.revealed = true;
    if (hidden.length) lines.push(`Now known: ${hidden.map((h) => h.trueTag).join(', ')}.`);
  }
  if (x.tag && !ms.contract.tags.includes(x.tag) && !(ms.extraTags ?? []).includes(x.tag)) {
    ms.extraTags = [...(ms.extraTags ?? []), x.tag];
    lines.push(`The squad will also face: ${x.tag}.`);
  }
  // a better or worse start makes the whole trip's fights easier or harder (the odds use the same sum)
  if (x.chain || x.difficulty) ms.foeScale = doorFoeScale(ms.foeScale, x);
  if (x.reward) ms.bonusReward = (ms.bonusReward ?? 0) + x.reward;
  if (x.delay) {
    ms.plannedWeeks += x.delay;
    lines.push(`Delayed ${x.delay} week.`);
  }
  if (x.supplies) {
    state.supplies = Math.max(0, state.supplies + x.supplies);
    lines.push(`${x.supplies > 0 ? '+' : ''}${x.supplies} supplies.`);
  }
  if (x.fatigue) for (const m of squad) m.fatigue = clamp(m.fatigue + x.fatigue, 0, 100);
  if (x.wounds && squad.length) {
    const v = pick(state, squad);
    v.health = Math.max(10, v.health - x.wounds);
    lines.push(`${v.name} was hurt.`);
  }
  if (x.withdraw) {
    withdrawAtDoor(state, ms);
    return;
  }
  // the trip is simulated again with what the door changed
  if (!ms.report && !ms.sealed) sealExpedition(state, ms);
}
