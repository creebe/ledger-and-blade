import { APPROACH_INFO } from '../../engine';
import { Sheet } from '../kit/common';
import { Icon } from '../kit/icons';
import { APPROACHES, ApproachChip, OddsPill } from '../kit/visual';

export function HelpSheet() {
  return (
    <Sheet title="How to play">
      <div className="help">
        <p>
          You run <b>Ledger & Blade</b>, a guild for hire in Varrow, the capital. The Crown, the king's government, owes Ostrander's, a foreign bank, more than it can pay. That debt drives the city's politics. Money is counted in silver. Each turn is one week. Make your plans, then press{' '}
          <b>End Week</b>. Everything you planned happens at once.
        </p>
        <h4>Reading the colors</h4>
        <div className="legend">
          {APPROACHES.map((a) => (
            <div key={a} className="legend-row">
              <ApproachChip a={a} small />
              <span className="small muted">{APPROACH_INFO[a].blurb}</span>
            </div>
          ))}
          <div className="legend-row">
            <span className="tag enemy">
              <Icon name="soldiers" size={14} /> Enemy
            </span>
            <span className="tag env">
              <Icon name="cold" size={14} /> Terrain
            </span>
            <span className="small muted">Tags show what you'll face. A dashed “?” tag is still unknown.</span>
          </div>
          <div className="legend-row">
            <OddsPill min={0.8} max={0.8} />
            <OddsPill min={0.45} max={0.65} />
            <OddsPill min={0.2} max={0.3} />
            <span className="small muted">Odds: good, uncertain and poor.</span>
          </div>
        </div>
        <h4>The ledger</h4>
        <p>
          You pay wages, hall upkeep and supplies every week. From the second year, the Treasury also charges license dues on the silver you hold. From level 5 to level 10, each level a member gains adds 2 to their wage. A payment on your loan is due every four weeks. The guild is finished if you can't pay wages four weeks in a row, or if you miss three loan payments.
          The Hall shows what your coin will be over the next four weeks.
        </p>
        <h4>Contracts</h4>
        <p>
          Each contract on the board is a trip to a place on the map, with a route and a goal at the end. Open one to plan it. You choose who goes, where each of them walks in the line, and what goes in the pack. You also
          set their standing orders. Once the squad leaves, you can't change them.
        </p>
        <p>
          The odds come from playing out your exact plan a few hundred times against the dangers you know about. They change when you change the squad, a position, the pack or an order. Tap <b>Why?</b> to see how those
          trips went and who was most likely to die. A “?” danger is tried each way it could turn out, so some odds show as a range. The board shows the odds for the squad the plan suggests. Odds stay between 3% and 97%,
          because a scene at the door can still change things.
        </p>
        <h4>Tags and preparation</h4>
        <p>
          Enemies and places have <b>tags</b>. Armored enemies resist blades and take extra damage from hammers. Fireborn resist fire and take extra damage from frost. Cold drains endurance unless someone packs furs.
          Weapons, oils, salts and other kit counter tags. A “?” tag is a danger you haven't found out yet. Spend Intel or send a Scout ahead to reveal it, so you know what to pack and who to send.
        </p>
        <h4>People</h4>
        <p>
          Members get tired and wounded, gain levels, and can die for good. Wounded and exhausted members do badly, so rest them. Members at home can train, gather rumors for Intel, work the docks, or scout a contract.
          Unpaid or unhappy members lose loyalty. Hobb & Daughters, a rival guild, try to hire away members with low loyalty.
        </p>
        <h4>The realm</h4>
        <p>
          Most contracts raise your standing with one faction and lower it with another. Watch your standing with the Treasury (the Crown office that issues your guild license), the lender (the merchants who hold your loan), Ostrander's (the bank) and the Lower Town (the poor district below the walls). Keep your Heat
          low: shady work raises it, and at 100 your guild license is in danger. The Debt tab on the Realm screen shows how late the Crown is with its payments, how much of the city the bank controls, how angry the Lower Town is and how much people trust the Crown's coins.
        </p>
      </div>
    </Sheet>
  );
}
