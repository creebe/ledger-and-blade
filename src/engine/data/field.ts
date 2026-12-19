// Decisions at the door of an expedition: they fire as a squad sets out on
// the road to a distant site, before the trip is sealed. Text and choice
// functions receive one squad member; missionOf() finds their expedition.
import { chanceFrom, counteredTags, knownTags, squadScore } from '../missions/odds';
import type { Approach, GameState, Member, Mission } from '../core/types';
import type { EventDef } from './events';
import { seasonOf } from '../core/calendar';

export function missionOf(s: GameState, m?: Member): Mission | undefined {
  return m ? s.missions.find((x) => x.id === m.missionId) : undefined;
}
export function squadOf(s: GameState, ms?: Mission): Member[] {
  return ms ? ms.memberIds.map((id) => s.members.find((x) => x.id === id)!).filter((x) => x && x.status === 'mission') : [];
}
/** A once-a-game door scene the guild called its squad back from, now come up again (story/scenes.ts). */
const seenBefore = (s: GameState, id: string) => s.eventWeeks[`recalled:${id}`] !== undefined;
const first = (m?: Member) => (m ? m.name.split(' ')[0] : 'The squad');
const pct = (p: number) => `${Math.round(p * 100)}%`;
/** where the squad is bound, ready to sit inside a sentence ("the Saltfens", "Drover's Road") */
const placeOf = (s: GameState, m?: Member) => (missionOf(s, m)?.contract.region ?? 'the job').replace(/^The /, 'the ');

/** Best single squad member's chance at a field check (for detail text). */
export function squadCheck(s: GameState, ms: Mission | undefined, approach: Approach, difficulty: number) {
  const squad = squadOf(s, ms);
  let best = 0;
  if (!ms) return 0;
  for (const m of squad) best = Math.max(best, squadScore(s, approach, { tags: knownTags(ms.contract), countered: counteredTags(s, [m], []), members: [m] }).score);
  return chanceFrom(best, difficulty);
}

/** The job has people at the end of it (thugs, soldiers, guards, hedge-wizards or a crowd), counting dangers not yet known. */
const PEOPLE_TAGS = ['thugs', 'soldiers', 'guards', 'warded', 'crowd'];
const peopleAtJob = (s: GameState, m: Member) => {
  const c = missionOf(s, m)?.contract;
  return !!c && [...c.tags, ...c.hidden.map((h) => h.trueTag)].some((t) => PEOPLE_TAGS.includes(t));
};

const onRoad = (s: GameState, m: Member) => {
  const ms = missionOf(s, m);
  return !!ms && !ms.report && ms.contract.travelWeeks > 0;
};

/**
 * The last choice of every door scene: keep the squad home. It follows Call off's rules (the pack goes
 * back to the stores and the job back on the board) and costs the squad a little morale, as a squad
 * withdrawn at the door always has. See callBackAtDoor() in expeditions/run.ts.
 */
const callBack = () => ({
  label: 'Call them back',
  detail: 'The squad stays home and the job goes back on the board. Their pack returns to the stores. Squad morale −3.',
  effects: { mission: { callBack: true } },
  resultText: 'The squad unpacks and stays in the hall.',
});

export const FIELD_EVENTS: EventDef[] = [
  {
    id: 'field_bridge',
    title: 'The Bridge Is Out',
    weight: 2,
    member: onRoad,
    text: (s, m) => `A coal carter comes into the yard. He says the river is up and the bridge on the way to ${placeOf(s, m)} has gone. ${first(m)} has the squad packed and wants to know which way to go.`,
    choices: (s, m) => {
      const ms = missionOf(s, m);
      const p = squadCheck(s, ms, 'endurance', 8 + (ms?.contract.threat ?? 3));
      return [
        { label: 'Send them by the marsh road', detail: 'No delay, but the squad will face Swamp as well.', effects: { mission: { tag: 'swamp' }, log: 'They took the marsh road, as ordered, because the bridge was out.' }, resultText: 'The squad sets out by the marsh road.' },
        { label: 'Tell them to wait for the ferry', detail: `One week's delay. Costs ${squadOf(s, ms).length} supplies, bought at the crossing.`, effects: { mission: { delay: 1, supplies: -squadOf(s, ms).length }, log: 'They waited a week for the ferry, as ordered.' }, resultText: 'The squad sets out for the ferry crossing, a week behind.' },
        {
          label: 'Tell them to ford the river',
          detail: `Endurance check (${pct(p)}). Failure: someone is swept off their feet and everyone arrives exhausted.`,
          check: { approach: 'endurance', difficulty: 8 + (ms?.contract.threat ?? 3) },
          effects: { log: 'They forded the flooded river, roped together, as ordered.' },
          failEffects: { mission: { wounds: 14, fatigue: 15 }, log: 'While they forded the river as ordered, the current knocked one of them off their feet. The others dragged them out half-drowned.' },
          resultText: 'The squad sets out to ford the river, roped together.',
        },
        callBack(),
      ];
    },
  },
  {
    id: 'field_deserter',
    title: 'A Deserter at the Door',
    weight: 2,
    member: (s, m) => onRoad(s, m) && !!missionOf(s, m)?.contract.hidden.some((h) => !h.revealed),
    text: (s, m) => `A man is waiting at the hall door as the squad gets ready for ${placeOf(s, m)}. He is a deserter who has just come back along that road, and he'll tell them what is waiting at the job for a price.`,
    choices: (s, m) => {
      const ms = missionOf(s, m);
      const p = squadCheck(s, ms, 'guile', 11);
      return [
        { label: 'Pay him', detail: '−20 silver. Reveals what the squad will face.', requires: { crowns: 20 }, effects: { crowns: -20, mission: { reveal: true }, log: 'Before they left, a deserter sold them the truth about what lay ahead.' }, resultText: 'He tells the squad what they will face, then leaves quickly.' },
        {
          label: 'Talk it out of him',
          detail: `Guile check (${pct(p)}). Success reveals everything for free. Failure: Heat +2.`,
          check: { approach: 'guile', difficulty: 11 },
          effects: { mission: { reveal: true }, log: `Before they left, ${first(m)} talked a deserter into telling them what lay ahead.` },
          failEffects: { heat: 2 },
          resultText: 'After a couple of drinks he tells them everything he knows.',
          failText: 'He takes fright and bolts down Tallow Street.',
        },
        { label: 'Send him on his way', effects: {}, resultText: 'He goes off down the street.' },
        {
          label: 'Call them back',
          detail: 'The squad stays home and the job goes back on the board. Their pack returns to the stores. Squad morale −3.',
          effects: { mission: { callBack: true } },
          resultText: 'The squad unpacks and stays in the hall. The deserter goes back the way he came.',
        },
      ];
    },
  },
  {
    id: 'field_shadowed',
    title: 'Watched',
    weight: 2,
    member: (s, m) => onRoad(s, m) && peopleAtJob(s, m),
    text: (_s, m) => `The stable boy says a pair of riders have been watching the yard for two days from the corner of Tallow Street. Their horses are saddled. ${first(m)} thinks they mean to follow the squad and warn whoever is waiting at the job.`,
    choices: (s, m) => {
      const ms = missionOf(s, m);
      const t = ms?.contract.threat ?? 3;
      const pa = squadCheck(s, ms, 'assault', 14 + t * 1.5);
      const ps = squadCheck(s, ms, 'stealth', 9 + t);
      return [
        {
          label: 'Ambush them on the road',
          detail: `Assault check (${pct(pa)}). Success makes the fights there easier. Failure: someone is hurt.`,
          check: { approach: 'assault', difficulty: 14 + t * 1.5 },
          effects: { mission: { chain: 0.85 }, log: 'They ambushed the riders who followed them out of town, so the enemy got no warning.' },
          failEffects: { mission: { wounds: 16 }, log: 'They tried to ambush the riders who followed them out of town. The riders were ready for them. One of the squad was hurt.' },
          resultText: 'The squad rides out with orders to catch the riders on the road.',
        },
        {
          label: 'Lose them on the road',
          detail: `Stealth check (${pct(ps)}). Success: the fights there are a little easier. Failure: the enemy is warned (the fights there will be harder).`,
          check: { approach: 'stealth', difficulty: 9 + t },
          effects: { mission: { chain: 0.9 }, log: 'By the second morning out, they had lost the riders who followed them out of town.' },
          failEffects: { mission: { chain: 1.15 }, log: 'They tried to lose the riders who followed them out of town and failed. The enemy knew they were coming.' },
          resultText: 'The squad rides out with orders to lose the riders on the road.',
        },
        { label: 'Let them follow', detail: 'The enemy will be expecting them (the fights there will be harder).', effects: { mission: { chain: 1.1 }, log: 'Riders followed them from the yard all the way there. The enemy was expecting them.' }, resultText: 'The squad rides out with the two riders behind them.' },
        callBack(),
      ];
    },
  },
  {
    id: 'field_guide',
    title: 'A Local Guide',
    weight: 1.5,
    member: onRoad,
    text: (s, m) => `An old drover is drinking in the hall after a sale. He hears where the squad is bound and offers to take them to ${placeOf(s, m)} by the sheep tracks. He says they are quicker and drier than the road.`,
    choices: [
      { label: 'Hire the guide', detail: '−25 silver. The squad arrives fresher and better placed (the fights a little easier).', requires: { crowns: 25 }, effects: { crowns: -25, mission: { difficulty: 0.94, fatigue: -15 }, log: 'An old drover guided them by the back ways.' }, resultText: 'He finishes his drink and goes with the squad.' },
      { label: 'Decline', effects: {}, resultText: 'The squad will keep to the road.' },
      callBack(),
    ],
  },
  {
    id: 'field_traveler',
    title: 'A Wounded Carter',
    weight: 1.5,
    member: onRoad,
    text: (_s, m) => `A carter limps into the yard on a broken leg while ${first(m)} is loading up. He says bandits overturned his wagon two days ago, a mile out on the road the squad is about to take.`,
    choices: [
      { label: 'Help him', detail: '−3 supplies. Renown +1. Squad fatigue +5.', requires: { supplies: 3 }, effects: { supplies: -3, renown: 1, mission: { fatigue: 5 }, log: 'They splinted a carter\'s leg in the yard and righted his wagon on their way out of town.' }, resultText: 'The squad splints his leg and says they will right his wagon on the way past. He promises to tell everyone at the market.' },
      { label: 'Leave him', effects: {}, resultText: 'The squad leaves without him.' },
      {
        label: 'Call them back',
        detail: 'The squad stays home and the job goes back on the board. Their pack returns to the stores. Squad morale −3.',
        effects: { mission: { callBack: true } },
        resultText: 'The squad unpacks and stays in the hall. The carter limps off to find help at the market.',
      },
    ],
  },
  {
    id: 'field_rivals',
    title: 'Hobb\'s People Are Packing',
    weight: 3,
    // whoever runs the firm leads the crew: Isbet, or Wren once she has taken over (Isbet then collects for the bank)
    member: (s, m) => onRoad(s, m) && missionOf(s, m)?.contract.contestedBy === 'hobbs' && s.npcs[s.flags.hobbs_wren ? 'wren' : 'isbet']?.status === 'alive',
    text: (s, m) =>
      `The pot boy from the Copper Kettle runs in to say that Hobb & Daughters are loading packs in their yard for the same job you've given ${first(m)}: "${missionOf(s, m)?.contract.title}". ${s.flags.hobbs_wren ? 'Wren Hobb' : 'Isbet Hobb'} is leading them, and they mean to leave today.` +
      (s.flags.hobbs_wren
        ? ''
        : s.flags.isbet_betrayed && s.npcs.marta?.status === 'alive'
          ? `\n\nHe has a message from Isbet. She sends her mother's regards.`
          : s.flags.isbet_pact
            ? `\n\nHe has a message from Isbet. She says this job is outside your arrangement on the river.`
            : ''),
    choices: (s, m) => {
      const ms = missionOf(s, m);
      const t = ms?.contract.threat ?? 3;
      // whoever leads the crew takes the raid personally: Isbet, or Wren once she runs the firm
      const lead = s.flags.hobbs_wren ? 'wren' : 'isbet';
      const Lead = lead === 'wren' ? 'Wren' : 'Isbet';
      const snub = !!s.flags.isbet_betrayed && !s.flags.hobbs_wren;
      const pe = squadCheck(s, ms, 'endurance', 8 + t);
      const ps = squadCheck(s, ms, 'stealth', 10 + t);
      const bonus = Math.round((ms?.contract.reward ?? 100) * 0.2);
      return [
        {
          label: 'Race them there',
          detail: `Endurance check (${pct(pe)}). Success: the patron pays a bonus (+${bonus}). Failure: the squad arrives exhausted.`,
          check: { approach: 'endurance', difficulty: 8 + t },
          effects: { mission: { reward: bonus }, log: 'They were ordered to race Hobb & Daughters to the job. They got there first, and the patron will pay a bonus.' },
          failEffects: { mission: { fatigue: 20 }, log: 'They were ordered to race Hobb & Daughters, and they wore themselves out doing it.' },
          resultText: 'The squad leaves at once to get there ahead of the Hobbs.',
        },
        {
          label: 'Raid their camp on the road',
          detail: `Stealth check (${pct(ps)}). Success: Hobb & Daughters lose face (rival renown −3), Heat +2, ${Lead} −10. Failure: Heat +5, ${Lead} −15 and a fight.`,
          check: { approach: 'stealth', difficulty: 10 + t },
          effects: { heat: 2, rivalRenown: -3, npc: { id: lead, attitude: -10 }, log: "On the first night out, they cut the girths on Hobb & Daughters' saddles and scattered their horses." },
          failEffects: { heat: 5, mission: { wounds: 14 }, npc: { id: lead, attitude: -15 }, log: `On the first night out, ${Lead} was waiting for them in the Hobbs' camp. There was a fight.` },
          resultText: "The squad leaves with orders to raid the Hobbs' camp on the first night out.",
        },
        {
          label: 'Let them go first',
          detail: 'They will have stirred things up (the fights there will be harder).',
          effects: { mission: { chain: 1.1 }, log: 'As ordered, the squad let Hobb & Daughters go first. The Hobbs had stirred things up before the squad arrived.' },
          resultText: snub ? 'The Hobbs are out of town by noon. Isbet rides past the hall door without looking at it.' : 'The Hobbs are out of town by noon.',
        },
        {
          label: 'Call them back',
          detail: 'The squad stays home and Hobb & Daughters take the job (their renown +1). The squad\'s pack returns to the stores. Squad morale −3.',
          effects: { mission: { callBack: true, rivalTakes: true } },
          resultText: snub
            ? 'The squad unpacks and stays in the hall. The Hobbs leave for the job by noon. Isbet rides past the hall door without looking at it.'
            : 'The squad unpacks and stays in the hall. The Hobbs leave for the job by noon.',
        },
      ];
    },
  },
  {
    id: 'field_weather',
    title: 'The Weather Turns',
    weight: 2,
    member: (s, m) => onRoad(s, m) && ['Autumn', 'Winter'].includes(seasonOf(s.week)),
    text: (s, m) => `A drover just in from ${placeOf(s, m)} says ${seasonOf(s.week) === 'Winter' ? 'snow' : 'freezing rain'} has set in out there. ${first(m)} wants to know whether to push on through it or shelter and wait.`,
    choices: (s, m) => [
      { label: 'Tell them to push on', detail: 'Everyone arrives tired (fatigue +15).', effects: { mission: { fatigue: 15 }, log: 'They marched through the storm, as ordered.' }, resultText: 'They set off into the weather.' },
      { label: 'Tell them to shelter and wait', detail: `One week's delay. Costs ${squadOf(s, missionOf(s, m)).length} supplies.`, effects: { mission: { delay: 1, supplies: -squadOf(s, missionOf(s, m)).length }, log: 'They sat out the storm in a shepherd\'s hut, as ordered.' }, resultText: 'The drover tells them where to find a shepherd\'s hut on the way.' },
      callBack(),
    ],
  },
  {
    id: 'field_tracks',
    title: 'Fresh Tracks',
    weight: 2.5,
    member: (s, m) => onRoad(s, m) && squadOf(s, missionOf(s, m)).some((x) => x.profession === 'scout' || x.profession === 'skirmisher') && !!missionOf(s, m)?.contract.hidden.some((h) => !h.revealed),
    text: (s, m) => {
      const sc = squadOf(s, missionOf(s, m)).find((x) => x.profession === 'scout' || x.profession === 'skirmisher');
      return `A tinker who came in from ${placeOf(s, m)} saw fresh tracks a mile from the job. ${first(sc)} wants leave to spend a day following them once the squad gets there.`;
    },
    choices: [
      { label: 'Follow the tracks', detail: 'Reveals what the squad will face, and the fights there are a little easier. Fatigue +10.', effects: { mission: { reveal: true, chain: 0.9, fatigue: 10 }, log: 'They spent a day on the tracks the tinker had seen, and learned what they were walking into.' }, resultText: 'The tinker draws them a map of where he saw the tracks.' },
      { label: 'Stay on schedule', effects: {}, resultText: 'They will go straight to the job.' },
      callBack(),
    ],
  },
  {
    id: 'field_crown_wagons',
    title: "The Crown's Wagons",
    weight: 4,
    cooldown: 999,
    npcs: ['fenn'],
    member: (s, m) => onRoad(s, m) && !!s.flags.silver_abandoned && missionOf(s, m)?.contract.expedition?.site === 'anselm',
    text: (s, m) =>
      seenBefore(s, 'field_crown_wagons')
        ? `The carter from the coast road is back with the same news for ${first(m)}: the Crown's empty wagons are still at Wenmouth ford, and the Treasury clerk is still living in one of them.`
        : `A carter in from the coast road tells ${first(m)} that the Crown's wagons are still at Wenmouth ford. The Treasury's guard took them that far to meet the escort the Crown had hired, and the escort never came. When the ships had sailed, the guard took the silver back to the vault. The empty wagons are still there, with a Treasury clerk living in one of them. Nobody has ordered him home.`,
    choices: [
      {
        label: 'Bring the clerk home',
        detail: 'Treasury +3, Fenn +10. The squad stops at the ford for him (fatigue +8).',
        effects: { standing: { exchequer: 3 }, npc: { id: 'fenn', attitude: 10 }, mission: { fatigue: 8 }, log: 'At Wenmouth ford they found the Treasury clerk, who had been living in an empty Crown wagon since the silver, and sent him home with a carter.' },
        resultText: 'The squad will stop at Wenmouth ford for the clerk. Fenn will hear who brought him home.',
      },
      {
        label: 'Leave him there',
        effects: {},
        resultText: 'The squad will leave the clerk at the ford.',
      },
      {
        label: 'Call them back',
        detail: 'The squad stays home and the job goes back on the board. Their pack returns to the stores. Squad morale −3.',
        effects: { mission: { callBack: true } },
        resultText: 'The squad unpacks and stays in the hall. The clerk stays at the ford.',
      },
    ],
  },
  {
    id: 'field_writ',
    title: 'A Treasury Writ',
    weight: 4,
    cooldown: 999,
    npcs: ['fenn'],
    member: (s, m) => onRoad(s, m) && !!s.flags.fenn_ally,
    text: (s, m) =>
      seenBefore(s, 'field_writ')
        ? `The Treasury clerk is back with the same request. Fenn's writ still lets your people change horses at the Crown's post-houses on the way to ${placeOf(s, m)}, and the Lower Town will see ${first(m)}'s squad riding with the Crown's post-riders.`
        : `A clerk from the Treasury is in the yard with a writ under the Lord Treasurer's seal. Fenn heard at the table that your people are going to ${placeOf(s, m)}, and the writ lets them change horses at the Crown's post-houses on the way. The post-riders wear the Crown's colors, so the Lower Town will see ${first(m)}'s squad riding with them.`,
    choices: [
      {
        label: 'Take the writ',
        detail: 'The squad arrives fresher (fatigue −15). Lower Town −2: the street sees who they ride with.',
        effects: { standing: { lowertown: -2 }, mission: { fatigue: -15 }, log: "They rode out with the Crown's post-riders on a Treasury writ, and changed horses at every post-house." },
        resultText: 'The clerk hands the writ to the squad.',
      },
      {
        label: 'Thank Fenn, and send the squad without it',
        effects: {},
        resultText: 'The clerk takes the writ back. He says Fenn will understand.',
      },
      {
        label: 'Call them back',
        detail: 'The squad stays home and the job goes back on the board. Their pack returns to the stores. Squad morale −3.',
        effects: { mission: { callBack: true } },
        resultText: 'The squad unpacks and stays in the hall. The clerk takes the writ back to the Treasury.',
      },
    ],
  },
];
