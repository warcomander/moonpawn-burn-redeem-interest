// THE inversion: every card you burn is a loan. Pawning pays moonlight
// now and puts the card in the PAWN LEDGER; redeeming buys it back at
// cost + interest (+1 each turn); unpaid, the captain collects it into
// their own face-up hand. Deploy-or-pawn is never a dead hand, only a
// priced one.
import { counterBonus } from './60-designs-240-card-forms.js';
import { relicBonus } from './36-moons-54-relics-30-night-rules.js';

export const LANE_NAMES = ['MOONLIT', 'LEDGER', 'ECLIPSE'];

export function pawnPayout(state, card) {
  const rule = state.duel.nightRule;
  let pay = 2 + (rule ? rule.pawnBonus : 0)
    + Math.min(1, relicBonus(state.relics, 'pawn-stamp'));
  if (state.duel.captain.name.includes('BAD-DEBT')) pay = Math.max(1, pay - 1);
  return pay + (card.grade === 'mythic' ? 1 : 0);
}
export function redeemPrice(state, entry) {
  const discount = Math.min(2, relicBonus(state.relics, 'redeem-ribbon'));
  const surcharge = state.duel.captain.trait.includes('redeeming costs +1') ? 1 : 0;
  return Math.max(1, entry.card.cost + entry.interest + surcharge - discount);
}
export function pawnSelectedCard(state) {
  const duel = state.duel;
  const card = state.hand[state.selected];
  if (!card) return { ok: false, why: 'no card selected' };
  const pay = pawnPayout(state, card);
  state.hand.splice(state.selected, 1);
  duel.moonlight += pay;
  const clock = duel.captain.collectClock + Math.min(2, relicBonus(state.relics, 'grace-bell'));
  duel.pawnLedger.push({ card, interest: 0, turnsLeft: clock });
  state.ledger.pawned += 1;
  state.shield += relicBonus(state.relics, 'debt-shield');
  logLine(state, `Pawned ${card.name}: +${pay} moonlight, redeem ${card.cost} rising.`);
  state.selected = Math.min(state.selected, Math.max(0, state.hand.length - 1));
  return { ok: true, pay };
}
export function redeemWithInterest(state, index = 0) {
  const duel = state.duel;
  const entry = duel.pawnLedger[index];
  if (!entry) return { ok: false, why: 'ledger empty' };
  const price = redeemPrice(state, entry);
  if (duel.moonlight < price) return { ok: false, why: `redeem costs ${price}, you hold ${duel.moonlight}` };
  duel.moonlight -= price;
  duel.pawnLedger.splice(index, 1);
  state.hand.push(entry.card);
  state.ledger.redeemed += 1;
  state.ledger.interestPaid += entry.interest;
  logLine(state, `Redeemed ${entry.card.name} for ${price} (interest ${entry.interest}).`);
  return { ok: true, price };
}
export function captainCollectsUnpaidDebt(state) {
  const duel = state.duel;
  const collected = [];
  duel.pawnLedger = duel.pawnLedger.filter((entry) => {
    entry.turnsLeft -= 1;
    const interestStep = Math.max(0, 1 + duel.nightRule.interestAdd
      - Math.min(1, relicBonus(state.relics, 'interest-cap')));
    entry.interest += interestStep;
    if (entry.turnsLeft <= 0) { collected.push(entry); return false; }
    return true;
  });
  for (const entry of collected) {
    const bribe = relicBonus(state.relics, 'collector-bribe');
    const stolen = { ...entry.card, atk: Math.max(1, entry.card.atk - bribe) };
    duel.rivalHand.push(stolen);
    state.ledger.collected += 1;
    logLine(state, `${duel.captain.name} COLLECTED your ${entry.card.name}!`);
  }
  return collected;
}
export function deploySelectedCard(state, laneIndex) {
  const duel = state.duel;
  const card = state.hand[state.selected];
  if (!card) return { ok: false, why: 'no card selected' };
  if (duel.lanes[laneIndex].mine) return { ok: false, why: `${LANE_NAMES[laneIndex]} lane is full` };
  if (duel.moonlight < card.cost) return { ok: false, why: `costs ${card.cost}, you hold ${duel.moonlight}` };
  duel.moonlight -= card.cost;
  state.hand.splice(state.selected, 1);
  const lens = relicBonus(state.relics, `${card.suit}-lens`);
  const unit = { ...card, hp: card.hp + (card.suit === 'shell' || card.suit === 'wave' ? lens : 0),
    atk: card.atk + (card.suit === 'ember' || card.suit === 'gale' ? lens : 0) };
  duel.lanes[laneIndex].mine = unit;
  state.ledger.deployed += 1;
  logLine(state, `Deployed ${card.name} to ${LANE_NAMES[laneIndex]}.`);
  if (card.keyword === 'SURGE') {
    const foe = duel.lanes[laneIndex].theirs;
    const dmg = unit.atk + relicBonus(state.relics, 'surge-spur') + counterBonus(unit, foe);
    if (foe) { foe.hp -= dmg; logLine(state, `SURGE: ${card.name} strikes ${foe.name} for ${dmg}.`); }
    else { duel.rivalHull -= dmg; logLine(state, `SURGE: ${card.name} hits captain hull for ${dmg}.`); }
  }
  state.selected = Math.min(state.selected, Math.max(0, state.hand.length - 1));
  return { ok: true };
}
export function forecastEndTurn(state) {
  // Exact forecast before you commit: simulate lane clashes on copies.
  const duel = state.duel;
  let rivalHull = duel.rivalHull, hull = state.hull, shield = state.shield;
  const lines = [];
  duel.lanes.forEach((lane, i) => {
    const mine = lane.mine ? { ...lane.mine } : null;
    const theirs = lane.theirs ? { ...lane.theirs } : null;
    const ruleAtk = duel.nightRule.laneAtk;
    if (mine && theirs) {
      const myDmg = Math.max(0, mine.atk + ruleAtk + counterBonus(mine, theirs));
      const theirDmg = Math.max(0, theirs.atk + ruleAtk + counterBonus(theirs, mine));
      lines.push(`${LANE_NAMES[i]}: you deal ${myDmg}, take ${theirDmg}`);
      if (theirs.hp - myDmg <= 0 && mine.hp - theirDmg > 0) lines.push(`${LANE_NAMES[i]} lane breaks open`);
    } else if (mine) {
      const dmg = Math.max(0, mine.atk + ruleAtk);
      rivalHull -= dmg; lines.push(`${LANE_NAMES[i]} open: captain hull -${dmg}`);
    } else if (theirs) {
      const dmg = Math.max(0, theirs.atk + ruleAtk);
      const through = Math.max(0, dmg - shield); shield = Math.max(0, shield - dmg);
      hull -= through; lines.push(`${LANE_NAMES[i]} open: your hull -${through}`);
    }
  });
  return { rivalHull, hull, lines,
    text: `Forecast: captain hull ${duel.rivalHull} -> ${rivalHull}, your hull ${state.hull} -> ${hull}` };
}
export function logLine(state, text) {
  state.duel.log.unshift(text);
  state.duel.log = state.duel.log.slice(0, 6);
}
