// End of turn: three lanes clash left to right, keywords fire, the
// captain plays the NEXT intent card she declared, interest accrues,
// and unpaid debt is collected. Every number was forecast first.
import { counterBonus } from './60-designs-240-card-forms.js';
import { declareIntentNextThen } from './20-captains-who-collect-your-debt.js';
import { captainCollectsUnpaidDebt, logLine, LANE_NAMES } from './burn-a-card-redeem-with-interest.js';
import { relicBonus } from './36-moons-54-relics-30-night-rules.js';

export function resolveLanesLeftToRight(state, drawCard) {
  const duel = state.duel;
  const events = [];
  duel.lanes.forEach((lane, i) => {
    const mine = lane.mine, theirs = lane.theirs;
    const ruleAtk = duel.nightRule.laneAtk;
    if (mine && theirs) {
      const myDmg = Math.max(0, mine.atk + ruleAtk + counterBonus(mine, theirs));
      const theirDmg = Math.max(0, theirs.atk + ruleAtk + counterBonus(theirs, mine));
      theirs.hp -= myDmg; mine.hp -= theirDmg;
      events.push({ lane: i, myDmg, theirDmg });
      logLine(state, `${LANE_NAMES[i]} clash: ${mine.name} -${theirDmg}, ${theirs.name} -${myDmg}.`);
      if (mine.keyword === 'BROADSIDE' || theirs.keyword === 'BROADSIDE') {
        const splash = 2 + relicBonus(state.relics, 'broadside-bell');
        for (const j of [i - 1, i + 1]) {
          if (duel.lanes[j] && mine.keyword === 'BROADSIDE' && duel.lanes[j].theirs) duel.lanes[j].theirs.hp -= splash;
          if (duel.lanes[j] && theirs.keyword === 'BROADSIDE' && duel.lanes[j].mine) duel.lanes[j].mine.hp -= splash;
        }
        logLine(state, `BROADSIDE splash ${splash} to neighbouring lanes.`);
      }
    } else if (mine) {
      const dmg = Math.max(0, mine.atk + ruleAtk);
      duel.rivalHull -= dmg;
      events.push({ lane: i, myDmg: dmg, theirDmg: 0, hullHit: 'rival' });
      logLine(state, `${LANE_NAMES[i]} open: ${mine.name} hits captain hull -${dmg}.`);
    } else if (theirs) {
      let dmg = Math.max(0, theirs.atk + ruleAtk);
      if (theirs.keyword === 'ANCHOR') dmg = Math.max(0, dmg - 2);
      const absorbed = Math.min(state.shield, dmg);
      state.shield -= absorbed;
      state.hull -= (dmg - absorbed);
      events.push({ lane: i, myDmg: 0, theirDmg: dmg, hullHit: 'you' });
      logLine(state, `${LANE_NAMES[i]} open: ${theirs.name} hits your hull -${dmg - absorbed}.`);
    }
  });
  // Deaths: SALVAGE draws, ANCHOR wards, bodies go to discard.
  duel.lanes.forEach((lane) => {
    if (lane.mine && lane.mine.hp <= 0) {
      if (lane.mine.keyword === 'SALVAGE') { drawCard(state); logLine(state, `SALVAGE: ${lane.mine.name} draws you a card.`); }
      if (lane.mine.keyword === 'ANCHOR') state.shield += 2 + relicBonus(state.relics, 'anchor-chain');
      state.discard.push(lane.mine); lane.mine = null;
    }
    if (lane.theirs && lane.theirs.hp <= 0) {
      state.ledger.slain += 1;
      logLine(state, `${lane.theirs.name} is defeated.`);
      lane.theirs = null;
    }
  });
  return events;
}
export function captainPlaysDeclaredIntent(state) {
  const duel = state.duel;
  const intent = declareIntentNextThen(duel);
  if (!intent.next) return null;
  const card = intent.next.card;
  const lane = duel.lanes[intent.next.lane];
  duel.rivalHand = duel.rivalHand.filter((c) => c !== card);
  if (!lane.theirs) {
    lane.theirs = { ...card };
    logLine(state, `${duel.captain.name} plays ${card.name} to ${LANE_NAMES[intent.next.lane]}.`);
  } else {
    lane.theirs.atk += 2;
    logLine(state, `${duel.captain.name} feeds ${card.name} into ${lane.theirs.name}: +2 ATK.`);
  }
  return intent;
}
export function endTurnCollectInterestAndDraw(state, drawCard, refillRivalHand) {
  const duel = state.duel;
  const events = resolveLanesLeftToRight(state, drawCard);
  if (duel.rivalHull > 0 && state.hull > 0) captainPlaysDeclaredIntent(state);
  captainCollectsUnpaidDebt(state);
  duel.turn += 1;
  const rent = duel.captain.trait.includes('rent') ? 1 : 0;
  duel.moonlight = Math.max(1, 3 + Math.min(2, relicBonus(state.relics, 'moon-jar')) - rent);
  duel.maxMoonlight = 6;
  while (state.hand.length < 5) { if (!drawCard(state)) break; }
  refillRivalHand(state);
  state.holdUsed = false;
  return events;
}
