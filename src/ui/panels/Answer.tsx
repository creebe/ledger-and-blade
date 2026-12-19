// The Crown's Answer: the summer vote of year two, four options (docs/design/ARC.md §1.2, M2).
import {
  ANSWER_IDS,
  answerLobbyCloses,
  ANSWERS,
  answerLobbyCost,
  answerTally,
  answerVote,
  canLobbyAnswer,
  declareAnswer,
  FACTIONS,
  holderName,
  lobbyAnswer,
  seatHolders,
  seatsOf,
  stepsNeeded,
  vornPromiseWarning,
  VORN_PROMISE_COST,
  type AnswerId,
  type AnswerPos,
  type FactionId,
  type GameState,
} from '../../engine';
import { useStore } from '../../store';
import { Btn } from '../kit/common';
import { Icon } from '../kit/icons';
import { short } from '../kit/shortfall';

/** Short names for a holder's vote, for the seat-holder rows. */
export const ANSWER_SHORT: Record<AnswerPos, string> = { sell: 'Sell', tax: 'Tax households', debase: 'Less silver', default: 'Stop paying', none: 'Undecided', abstain: 'Not voting' };

const seatsWord = (n: number) => `${n} ${n === 1 ? 'seat' : 'seats'}`;

export function AnswerCard({ g }: { g: GameState }) {
  const act = useStore((s) => s.act);
  const q = g.council.question!;
  const t = answerTally(g);
  const voteWeek = g.week >= q.voteWeek;
  const winning = q.player && t.winner === q.player;

  const declare = (a: AnswerId) => {
    if (q.player === a) return;
    // a blocked choice explains itself instead of doing nothing
    if (voteWeek) return useStore.getState().notify("The vote is at the end of this week. The guild's answer is locked.");
    const done = () => act((s) => declareAnswer(s, a)) && useStore.getState().notify(`The guild backs "${ANSWERS[a].label}".`);
    const breaksPromise = g.flags.vorn_carry && a !== 'sell' && !g.flags.vorn_promise_broken;
    // switching answers throws away Influence already spent on steps
    const lostSteps = q.player ? Object.values(q.steps).reduce((n, v) => n + (v ?? 0), 0) : 0;
    if (breaksPromise) {
      useStore.getState().confirm({
        title: 'Break your promise to Vorn?',
        body: [
          `The guild promised Vorn it would argue for selling what the Crown owns. Backing "${ANSWERS[a].label}" breaks that promise, and it stays broken if you switch back.`,
          ...(lostSteps ? [`Lobbying steps toward "${ANSWERS[q.player!].label}" are lost.`] : []),
        ],
        cost: `Ostrander's standing −${-VORN_PROMISE_COST} · Vorn trusts the guild less`,
        confirmLabel: 'Back it anyway',
        danger: true,
        onConfirm: done,
      });
      return;
    }
    if (lostSteps) {
      useStore.getState().confirm({
        title: `Back "${ANSWERS[a].label}" instead?`,
        body: [`The guild has made ${lostSteps} lobbying ${lostSteps === 1 ? 'step' : 'steps'} toward "${ANSWERS[q.player!].label}". Changing the answer starts every seat-holder's steps from zero. The Influence spent on them is lost.`],
        confirmLabel: 'Change answer',
        danger: true,
        onConfirm: done,
      });
      return;
    }
    done();
  };

  const doLobby = (h: FactionId) => {
    const cost = answerLobbyCost(g, h);
    const steps = (q.steps[h] ?? 0) + 1;
    const need = stepsNeeded(g, h);
    const name = FACTIONS[h].name;
    // "the lender" mid-sentence, "The lender" at the start of one
    const inName = name.replace(/^The /, 'the ');
    const label = `"${ANSWERS[q.player!].label}"`;
    useStore.getState().confirm({
      title: `Lobby ${inName}`,
      body: [
        steps >= need ? `This step moves ${inName} to vote for ${label}.` : `This is step ${steps} of ${need}. ${name} votes for ${label} after step ${need}.`,
        'Each seat-holder can be lobbied once a week. Each further step on the same seat-holder costs more.',
      ],
      cost: `Costs ${cost} Influence · you have ${g.influence}`,
      confirmLabel: 'Lobby',
      onConfirm: () => act((s) => lobbyAnswer(s, h)) && useStore.getState().notify(steps >= need ? `${FACTIONS[h].short} will vote your way.` : `${FACTIONS[h].short}: step ${steps} of ${need}.`),
    });
  };

  return (
    <div className="decree answer-card">
      <b>The Crown's Answer</b>
      <p className="small muted">
        The Crown can't make next year's payments to the bank. The Council chooses how it answers at the end of week {q.voteWeek}. Back one answer, then lobby the seat-holders with Influence until the end of week {answerLobbyCloses(q)}. A tie goes to the Treasury's choice.
      </p>
      <div className="answer-opts" role="radiogroup" aria-label="The answer the guild backs">
        {ANSWER_IDS.map((a) => (
          <button key={a} className={`answer-opt ${q.player === a ? 'on' : ''}`} role="radio" aria-checked={q.player === a} aria-disabled={voteWeek || undefined} onClick={() => declare(a)}>
            <span className="answer-opt-head">
              <span className="answer-opt-check" aria-hidden>
                {q.player === a && <Icon name="check" size={12} />}
              </span>
              <b>{ANSWERS[a].label}</b>
              <span className="answer-opt-count">{seatsWord(t.counts[a])}</span>
            </span>
            <span className="tiny muted">Who pays: {ANSWERS[a].who}</span>
          </button>
        ))}
      </div>
      <p className={`small ${q.player ? (winning ? 'good' : 'bad') : 'muted'}`}>
        <b>As things stand: {ANSWERS[t.winner].label}</b>
        {t.tied ? " (a tie, decided by the Treasury's choice)" : ''}
      </p>
      {g.rivals.hobbs.active && !g.flags.hobbs_wren && g.week < answerLobbyCloses(q) && (
        <p className="tiny muted">Hobb & Daughters lobby for selling until the end of week {answerLobbyCloses(q) - 1}. They can't move a seat-holder that a scene has settled.</p>
      )}
      {voteWeek && <p className="tiny muted">The vote is at the end of this week. The guild's answer is locked.</p>}
      {!q.player && <p className="tiny muted">Choose the answer the guild backs before you lobby. Factions on your side gain standing with you, more if you win.</p>}
      {g.flags.vorn_carry && !g.flags.vorn_promise_broken && q.player !== 'sell' && !voteWeek && <p className="tiny muted answer-vorn-promise">{vornPromiseWarning(q.voteWeek)}</p>}
      <div className="council-factions">
        {seatHolders(g).map((h) => {
          const v = answerVote(g, h);
          const n = seatsOf(g, h);
          const faction = h !== 'guild' && h !== 'vacant' ? h : undefined;
          const steps = faction ? q.steps[faction] ?? 0 : 0;
          const blocked = faction ? canLobbyAnswer(g, faction) : undefined;
          const cost = faction ? answerLobbyCost(g, faction) : 0;
          const locked = faction && q.player && q.locks[faction]?.includes(q.player) && v !== q.player;
          const showLobby = faction && q.player && v !== q.player && v !== 'abstain' && !locked;
          return (
            <div key={h} className="cf-row">
              <span className="meta" style={{ color: 'var(--ink)' }}>
                {faction && <Icon name={faction} size={14} style={{ color: FACTIONS[faction].color }} />}
                {holderName(h)}
                <small className="muted"> · {seatsWord(n)}</small>
              </span>
              <span className="stance">{ANSWER_SHORT[v]}</span>
              {faction && q.player && steps > 0 && <span className="tiny muted answer-steps">Steps toward your answer: {steps} of {stepsNeeded(g, faction)}</span>}
              {locked && <span className="tiny muted answer-steps">{blocked}.</span>}
              {showLobby && (
                <span className="cf-actions">
                  <Btn className="btn ghost small" blocked={blocked ?? short(g, 'influence', cost, 'Lobbying')} title={blocked ?? `${cost} Influence`} onClick={() => doLobby(faction)}>
                    <Icon name="seal" size={14} /> Lobby · {cost}
                  </Btn>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
