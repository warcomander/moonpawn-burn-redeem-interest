// 20 named captains. Each declares NEXT and THEN intent from a face-up
// hand, and each collects unpaid pawn debt on their own terms: the
// collectClock is how many turns a pawned card may sit before it is
// dealt into the captain's hand.
export const CAPTAINS = [
  { name: 'VESPERA THE PAWNBROKER', trait: 'collects debt in 2 turns', collectClock: 2, hull: 26, aggression: 3, beast: 'moth' },
  { name: 'CAPTAIN IOU', trait: 'interest +2 on your pawns', collectClock: 3, hull: 22, aggression: 2, beast: 'bat' },
  { name: 'MOTHER MORTGAGE', trait: 'ANCHOR beasts +2 HP', collectClock: 3, hull: 28, aggression: 2, beast: 'turtle' },
  { name: 'THE INTEREST FOX', trait: 'SURGE beasts strike first', collectClock: 3, hull: 20, aggression: 4, beast: 'fox' },
  { name: 'ADMIRAL ARREARS', trait: 'BROADSIDE splashes both lanes', collectClock: 3, hull: 30, aggression: 3, beast: 'kraken' },
  { name: 'SISTER COLLATERAL', trait: 'redeeming costs +1', collectClock: 2, hull: 24, aggression: 3, beast: 'moth' },
  { name: 'BARON BAD-DEBT', trait: 'pawn payout -1 moonlight', collectClock: 3, hull: 27, aggression: 3, beast: 'bear' },
  { name: 'THE MOON AUDITOR', trait: 'reads your held card, counters it', collectClock: 3, hull: 25, aggression: 3, beast: 'crane' },
  { name: 'CAPTAIN OVERDUE', trait: 'collects debt in 2 turns', collectClock: 2, hull: 23, aggression: 4, beast: 'wolf' },
  { name: 'LADY LEDGERLINE', trait: 'SALVAGE draws her a card', collectClock: 3, hull: 24, aggression: 2, beast: 'frog' },
  { name: 'THE GILDED LANDLORD', trait: 'rent: -1 moonlight each turn', collectClock: 3, hull: 29, aggression: 3, beast: 'dragon' },
  { name: 'PRINCE PAWNTICKET', trait: 'pawned cards return MYTHIC', collectClock: 3, hull: 26, aggression: 3, beast: 'stag' },
  { name: 'WIDOW WRITE-OFF', trait: 'defeated beasts haunt a lane', collectClock: 3, hull: 25, aggression: 3, beast: 'serpent' },
  { name: 'THE NIGHT CASHIER', trait: 'interest +2 on your pawns', collectClock: 3, hull: 24, aggression: 4, beast: 'bat' },
  { name: 'CAPTAIN FORECLOSE', trait: 'collects debt in 2 turns', collectClock: 2, hull: 28, aggression: 4, beast: 'bear' },
  { name: 'DUCHESS DUE-DATE', trait: 'redeeming costs +1', collectClock: 2, hull: 26, aggression: 3, beast: 'phoenix' },
  { name: 'THE SLOW SNAIL BANK', trait: 'ANCHOR beasts +3 HP', collectClock: 4, hull: 32, aggression: 2, beast: 'snail' },
  { name: 'MARSHAL MARGIN-CALL', trait: 'SURGE beasts +2 ATK', collectClock: 3, hull: 27, aggression: 5, beast: 'wolf' },
  { name: 'QUEEN OF ARREARS', trait: 'collects debt in 2 turns, interest +1', collectClock: 2, hull: 30, aggression: 4, beast: 'dragon' },
  { name: 'THE MOONPAWN HIMSELF', trait: 'collects in 2, interest +2, rent -1', collectClock: 2, hull: 36, aggression: 5, beast: 'dragon' },
];
export function captainForMoon(moon) {
  // 36 moons cycle the 20 captains; later moons scale hull and hand grade.
  const captain = CAPTAINS[(moon - 1) % CAPTAINS.length];
  const tier = Math.floor((moon - 1) / CAPTAINS.length);
  return { ...captain, hull: captain.hull + tier * 8 + Math.floor(moon / 6), tier };
}
export function declareIntentNextThen(duel) {
  // Intent is read off the captain's face-up hand: strongest affordable
  // card NEXT, second card THEN, each aimed at the weakest lane.
  const sorted = [...duel.rivalHand].sort((a, b) => b.atk - a.atk);
  const laneScores = duel.lanes.map((l) => (l.mine ? l.mine.hp : 0) - (l.theirs ? l.theirs.atk : 0));
  const weakest = laneScores.indexOf(Math.min(...laneScores));
  const second = laneScores.indexOf(Math.min(...laneScores.filter((_, i) => i !== weakest)));
  const laneNames = ['MOONLIT', 'LEDGER', 'ECLIPSE'];
  return {
    next: sorted[0] ? { card: sorted[0], lane: weakest, text: `NEXT: ${sorted[0].name} ATK ${sorted[0].atk} -> ${laneNames[weakest]}` } : null,
    then: sorted[1] ? { card: sorted[1], lane: second, text: `THEN: ${sorted[1].name} ATK ${sorted[1].atk} -> ${laneNames[second]}` } : null,
  };
}
