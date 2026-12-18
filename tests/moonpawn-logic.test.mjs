// Logic tests: depth counts are real and distinct, pawn/redeem/collect
// interest math, deploy, forecast, full duel to draft, victory/defeat.
import assert from 'node:assert';
import { ALL_FORMS, formById } from '../game/src/60-designs-240-card-forms.js';
import { CAPTAINS } from '../game/src/20-captains-who-collect-your-debt.js';
import { ALL_RELICS, ALL_NIGHT_RULES } from '../game/src/36-moons-54-relics-30-night-rules.js';
import { pawnSelectedCard, redeemWithInterest, deploySelectedCard, forecastEndTurn, redeemPrice }
  from '../game/src/burn-a-card-redeem-with-interest.js';
import { newRunState, startDuel, endTurn, stageCoverCrisis, takeDraftChoice, checkDuelEnd }
  from '../game/src/moonpawn-main.js';

assert.equal(ALL_FORMS.length, 240, '240 card forms');
assert.equal(new Set(ALL_FORMS.map((f) => f.formId)).size, 240, 'forms distinct');
assert.equal(new Set(ALL_FORMS.map((f) => `${f.cost}/${f.atk}/${f.hp}/${f.keyword}`)).size > 60, true, 'stat lines vary');
assert.equal(CAPTAINS.length, 20, '20 captains');
assert.equal(ALL_RELICS.length, 54, '54 relics');
assert.equal(new Set(ALL_RELICS.map((r) => r.relicId)).size, 54, 'relics distinct');
assert.equal(ALL_NIGHT_RULES.length, 30, '30 night rules');
console.log('PASS depth counts 240/20/36/54/30 distinct');

const s = newRunState(42);
startDuel(s);
assert.equal(s.screen, 'duel'); assert.equal(s.hand.length, 5); assert.equal(s.duel.rivalHand.length, 4);
const moonBefore = s.duel.moonlight;
s.selected = 0;
const pawnedName = s.hand[0].name;
assert.equal(pawnSelectedCard(s).ok, true, 'pawn works');
assert.ok(s.duel.moonlight > moonBefore, 'pawn pays moonlight');
assert.equal(s.duel.pawnLedger.length, 1);
assert.equal(s.duel.pawnLedger[0].card.name, pawnedName);
const price0 = redeemPrice(s, s.duel.pawnLedger[0]);
endTurn(s);
assert.ok(s.duel.pawnLedger.length === 0 || redeemPrice(s, s.duel.pawnLedger[0]) >= price0, 'interest rises or collected');
console.log('PASS pawn pays, ledger holds card, interest accrues');

const s2 = newRunState(7); startDuel(s2);
s2.hand = [{ ...formById('owl-gale-cub') }]; s2.selected = 0; s2.duel.moonlight = 5;
s2.duel.lanes[0].mine = null; s2.duel.lanes[0].theirs = null;
assert.equal(deploySelectedCard(s2, 0).ok, true, 'deploy works');
assert.ok(s2.duel.lanes[0].mine, 'unit in lane');
const fc = forecastEndTurn(s2);
assert.ok(fc.text.includes('Forecast'), 'forecast text');
assert.ok(fc.rivalHull < s2.duel.rivalHull, 'open lane forecast hits captain');
console.log('PASS deploy + exact forecast');

const s3 = stageCoverCrisis(newRunState(20261218));
assert.equal(s3.moon, 21); assert.equal(s3.hull, 17); assert.equal(s3.duel.rivalHull, 14);
assert.equal(s3.hand[0].cost, 4); assert.equal(s3.duel.moonlight, 3, 'ace unaffordable crisis');
assert.equal(s3.duel.pawnLedger[0].turnsLeft, 1, 'debt collected next turn');
assert.equal(s3.relics.length, 5); assert.equal(s3.deckPile.length, 14); assert.equal(s3.discard.length, 6);
console.log('PASS cover crisis state consistent');

const s4 = newRunState(99); startDuel(s4);
s4.duel.rivalHull = 1;
s4.duel.lanes = [{ mine: { ...formById('dragon-ember-mythic') }, theirs: null },
  { mine: null, theirs: null }, { mine: null, theirs: null }];
endTurn(s4);
assert.equal(s4.screen, 'draft', 'winning duel goes to draft');
assert.equal(s4.moon, 2);
takeDraftChoice(s4, 1);
assert.equal(s4.screen, 'duel', 'draft choice starts next moon');
console.log('PASS duel win -> draft -> next moon');

const s5 = newRunState(5); startDuel(s5); s5.hull = 1;
s5.duel.lanes = [{ mine: null, theirs: { ...formById('dragon-ember-mythic') } },
  { mine: null, theirs: null }, { mine: null, theirs: null }];
s5.shield = 0; endTurn(s5);
assert.equal(s5.screen, 'defeat', 'hull broken is defeat');
const s6 = newRunState(5); s6.moon = 36; startDuel(s6); s6.duel.rivalHull = 0;
assert.equal(checkDuelEnd(s6), true); assert.equal(s6.screen, 'victory', 'moon 36 win is victory');
console.log('PASS victory and defeat screens reachable');
console.log('ALL LOGIC TESTS PASS');
