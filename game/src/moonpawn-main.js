// MOONPAWN main: run state, duel setup, DOM rendering and input.
// Burn a card for moonlight, redeem it with interest — or the captain
// collects it. 240 card forms, 20 captains, 36 moons, 54 relics,
// 30 night rules. Keyboard and mouse, offline, no network.
import { ALL_FORMS, formById, starterDeckForms, suitOf } from './60-designs-240-card-forms.js';
import { captainForMoon, declareIntentNextThen } from './20-captains-who-collect-your-debt.js';
import { ALL_RELICS, nightRuleForMoon, moonKind, relicBonus } from './36-moons-54-relics-30-night-rules.js';
import { pawnSelectedCard, redeemWithInterest, deploySelectedCard, forecastEndTurn,
  pawnPayout, redeemPrice, LANE_NAMES } from './burn-a-card-redeem-with-interest.js';
import { endTurnCollectInterestAndDraw } from './lanes-clash-and-captain-acts.js';
import { beastSvg, cardFaceHtml, suitShapeSvg } from './neon-myth-beast-card-faces.js';
import { damageNumberHtml, intentArrowHtml, playPawnStampSound, playDeploySnapSound,
  playHullHitSound, playRedeemBellSound } from './damage-numbers-that-land.js';
import { titleScreenHtml, victoryScreenHtml, defeatScreenHtml, draftScreenHtml, DEPTH_STRIP }
  from './title-victory-defeat-draft-screens.js';
import { overlayHtml } from './deck-discard-relic-glossary-screens.js';

export function seededRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function newRunState(seed = 20261218) {
  return {
    screen: 'title', overlay: null, moon: 1, hull: 40, maxHull: 40, shield: 0,
    hand: [], deckPile: [], discard: [], relics: [], selected: 0, holdUsed: false,
    muted: false, draft: [], duel: null, frozenDamage: [], rng: seededRng(seed),
    ledger: { pawned: 0, redeemed: 0, collected: 0, deployed: 0, slain: 0, interestPaid: 0 },
    runDeck: starterDeckForms(),
  };
}
export function shuffle(state, cards) {
  const pile = [...cards];
  for (let i = pile.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]];
  }
  return pile;
}
export function drawCard(state) {
  if (!state.deckPile.length) {
    if (!state.discard.length) return false;
    state.deckPile = shuffle(state, state.discard); state.discard = [];
  }
  state.hand.push(state.deckPile.pop());
  return true;
}
export function rivalCardForMoon(state) {
  const gradePool = state.moon < 8 ? ['cub', 'adult'] : state.moon < 22 ? ['adult', 'elder'] : ['elder', 'mythic'];
  const pool = ALL_FORMS.filter((f) => gradePool.includes(f.grade));
  return { ...pool[Math.floor(state.rng() * pool.length)] };
}
export function refillRivalHand(state) {
  while (state.duel.rivalHand.length < 4) state.duel.rivalHand.push(rivalCardForMoon(state));
}
export function startDuel(state) {
  const captain = captainForMoon(state.moon);
  state.deckPile = shuffle(state, state.runDeck);
  state.discard = []; state.hand = []; state.shield = 0; state.frozenDamage = [];
  state.duel = {
    captain, rivalHull: captain.hull, turn: 1, moonlight: 3, maxMoonlight: 6,
    lanes: [{ mine: null, theirs: null }, { mine: null, theirs: null }, { mine: null, theirs: null }],
    rivalHand: [], pawnLedger: [], nightRule: nightRuleForMoon(state.moon),
    log: [`Moon ${state.moon}: ${captain.name} — ${captain.trait}.`],
  };
  for (let i = 0; i < 5; i++) drawCard(state);
  refillRivalHand(state);
  // Captain opens with one beast already on the table.
  state.duel.lanes[1].theirs = { ...state.duel.rivalHand.shift() };
  refillRivalHand(state);
  state.selected = 0; state.holdUsed = false; state.screen = 'duel';
}
export function checkDuelEnd(state) {
  if (state.hull <= 0) { state.hull = 0; state.screen = 'defeat'; return true; }
  if (state.duel && state.duel.rivalHull <= 0) {
    if (state.moon >= 36) { state.screen = 'victory'; return true; }
    state.moon += 1;
    state.draft = makeDraftChoices(state);
    state.screen = 'draft';
    return true;
  }
  return false;
}
export function makeDraftChoices(state) {
  const grade = state.moon < 14 ? 'elder' : 'mythic';
  const pool = ALL_FORMS.filter((f) => f.grade === grade);
  const rare = { ...pool[Math.floor(state.rng() * pool.length)] };
  const relicPool = ALL_RELICS.filter((r) => !state.relics.some((o) => o.relicId === r.relicId));
  const relic = relicPool[Math.floor(state.rng() * relicPool.length)];
  return [{ kind: 'card', card: rare }, { kind: 'repair' }, { kind: 'relic', relic }];
}
export function takeDraftChoice(state, index) {
  const choice = state.draft[index];
  if (!choice) return;
  if (choice.kind === 'card') state.runDeck.push(choice.card);
  if (choice.kind === 'repair') state.hull = Math.min(state.maxHull, state.hull + 6);
  if (choice.kind === 'relic') {
    state.relics.push(choice.relic);
    if (choice.relic.family === 'hull-plating') { state.maxHull += choice.relic.value; state.hull += choice.relic.value; }
  }
  if (moonKind(state.moon) === 'rest') state.hull = Math.min(state.maxHull, state.hull + 4);
  startDuel(state);
}
export function holdForShield(state) {
  if (state.holdUsed) return { ok: false, why: 'already held this turn' };
  state.holdUsed = true;
  state.shield += 4;
  state.duel.log.unshift('You HOLD: +4 shield, card kept for next turn.');
  return { ok: true };
}
export function endTurn(state) {
  const hullBefore = state.hull;
  const events = endTurnCollectInterestAndDraw(state, drawCard, refillRivalHand);
  state.frozenDamage = events.flatMap((e) => [
    ...(e.myDmg ? [{ lane: e.lane, value: `-${e.myDmg}`, good: true, top: 30 }] : []),
    ...(e.theirDmg ? [{ lane: e.lane, value: `-${e.theirDmg}`, good: false, top: 112 }] : []),
  ]);
  if (state.hull < hullBefore) playHullHitSound(state.muted);
  checkDuelEnd(state);
}

// ---------- rendering ----------
function unitHtml(unit, emptyText) {
  if (!unit) return `<div class="unit empty">${emptyText}</div>`;
  return `<div class="unit" style="--suit:${suitOf(unit).color}">${beastSvg(unit.beast, unit.suit, 46)}
    <div><div class="u-name">${unit.name}</div>
    <div class="u-stats"><span class="atk">${unit.atk} ATK</span> <span class="hp">${unit.hp} HP</span></div></div></div>`;
}
export function duelScreenHtml(state) {
  const duel = state.duel;
  const intent = declareIntentNextThen(duel);
  const forecast = forecastEndTurn(state);
  const selected = state.hand[state.selected];
  const cheapestRedeem = duel.pawnLedger.length
    ? Math.min(...duel.pawnLedger.map((e) => redeemPrice(state, e))) : null;
  const lanes = duel.lanes.map((lane, i) => {
    const targeted = intent.next && intent.next.lane === i;
    const dmg = state.frozenDamage.filter((d) => d.lane === i)
      .map((d) => damageNumberHtml(d.value, d.good, `top:${d.top}px;right:10px`)).join('');
    return `<div class="lane${targeted ? ' targeted' : ''}" data-action="lane" data-lane="${i}">
      <div class="lane-name">${LANE_NAMES[i]} LANE</div>${dmg}
      ${unitHtml(lane.theirs, 'NO CAPTAIN BEAST')}
      ${targeted ? intentArrowHtml(LANE_NAMES[i]) : '<div class="vs">VS</div>'}
      ${unitHtml(lane.mine, 'DEPLOY HERE (Q/W/E)')}</div>`;
  }).join('');
  const ledger = duel.pawnLedger.length ? duel.pawnLedger.map((entry, i) =>
    `<div class="ledger-entry"><div class="le-name">${entry.card.name}</div>
     <div class="le-price">REDEEM ${redeemPrice(state, entry)} MOONLIGHT (interest +${entry.interest})</div>
     <div class="${entry.turnsLeft <= 1 ? 'le-danger' : 'le-price'}">${entry.turnsLeft <= 1
       ? 'COLLECTED NEXT TURN!' : `collected in ${entry.turnsLeft} turns`}</div>
     <button class="call-btn redeem" data-action="redeem" data-index="${i}">REDEEM ${redeemPrice(state, entry)}</button></div>`).join('')
    : '<div class="ledger-entry"><div class="le-name">Ledger empty</div><div class="le-price">Pawn a card to borrow moonlight.</div></div>';
  const relics = state.relics.length
    ? state.relics.map((r) => `<span class="relic-chip">${r.name.replace(/^(BRASS|SILVER|MOONLIT) /, '')} +${r.value}</span>`).join('')
    : '<span class="relic-chip">no relics yet — draft one</span>';
  return `<div id="hud-bar"><span class="logo">MOONPAWN</span>
      <span class="moon">MOON ${state.moon} OF 36</span>
      <span class="rule">${duel.nightRule.name}: ${duel.nightRule.text}</span>
      <div class="hull-box">
        <div class="hull rival">CAPTAIN HULL<b>${Math.max(0, duel.rivalHull)}</b></div>
        <div class="moonlight">MOONLIGHT<b>${duel.moonlight}/${duel.maxMoonlight}</b></div>
        <div class="hull you">YOUR HULL<b>${state.hull}${state.shield ? ` +${state.shield}` : ''}</b></div>
      </div></div>
    <div id="duel-grid">
      <div id="left-rail">
        <div class="panel" id="captain-box">${beastSvg(duel.captain.beast, 'gale', 50)}
          <div class="cap-name">${duel.captain.name}</div>
          <div class="cap-trait">${duel.captain.trait}</div></div>
        <div class="panel"><h3>PAWN LEDGER (DEBT)</h3>${ledger}</div>
        <div class="panel"><h3>RELICS ${state.relics.length}/54 EQUIPPED</h3><div class="relic-row">${relics}</div></div>
        <div class="panel"><h3>BATTLE LOG</h3><div id="battle-log">${duel.log.slice(0, 3).map((l) => `<div>${l}</div>`).join('')}</div></div>
        <div id="counters"><span>DECK ${state.deckPile.length}</span><span>DISCARD ${state.discard.length}</span><span>TURN ${duel.turn}</span></div>
      </div>
      <div id="centre">
        <div class="row-label">CAPTAIN'S HAND — FACE-UP, READ HER INTENT</div>
        <div id="rival-hand">${duel.rivalHand.map((c, i) =>
          cardFaceHtml(c, { small: true, tag: intent.next && c === intent.next.card ? 'NEXT' : '' })).join('')}</div>
        <div id="lanes">${lanes}</div>
        <div class="row-label">YOUR HAND — CLICK A CARD, THEN DEPLOY, PAWN OR HOLD</div>
        <div id="your-hand">${state.hand.map((c, i) =>
          cardFaceHtml(c, { selected: i === state.selected, attrs: `data-action="select" data-index="${i}"` })).join('')}</div>
      </div>
      <div id="call-panel">
        <div class="panel"><h3>YOUR CALL</h3>
          ${intent.next ? `<div class="intent-line">${intent.next.text}</div>` : ''}
          ${intent.then ? `<div class="intent-line then">${intent.then.text}</div>` : ''}
          <div id="forecast">${forecast.text}<br>${forecast.lines.slice(0, 2).join('<br>')}</div>
        </div>
        <button class="call-btn deploy" data-action="deploy-best" ${!selected || duel.moonlight < selected.cost ? 'disabled' : ''}>
          DEPLOY ${selected ? selected.name : ''} — ${selected ? selected.cost : '-'} MOONLIGHT
          <small>${selected && duel.moonlight < selected.cost ? `you hold ${duel.moonlight}: pawn something first` : 'into the first open lane, or click a lane'}</small></button>
        <button class="call-btn pawn" data-action="pawn" ${!selected ? 'disabled' : ''}>
          PAWN IT — +${selected ? pawnPayout(state, selected) : 2} MOONLIGHT
          <small>redeem later at cost + interest, or she collects it</small></button>
        <button class="call-btn redeem" data-action="redeem" data-index="0" ${cheapestRedeem === null || duel.moonlight < cheapestRedeem ? 'disabled' : ''}>
          REDEEM CHEAPEST — ${cheapestRedeem ?? '-'} MOONLIGHT<small>interest rises +1 every turn</small></button>
        <button class="call-btn hold" data-action="hold" ${state.holdUsed ? 'disabled' : ''}>
          HOLD — +4 SHIELD<small>keep the card, brace for her strike</small></button>
        <button class="call-btn end" data-action="end-turn">END TURN</button>
        <div class="panel suit-wheel">COUNTERS +2 ATK: ${suitShapeSvg('ember', 15)} EMBER &gt; ${suitShapeSvg('shell', 15)} SHELL &gt; ${suitShapeSvg('gale', 15)} GALE &gt; ${suitShapeSvg('wave', 15)} WAVE &gt; EMBER</div>
        <div class="depth-strip">${DEPTH_STRIP}</div>
      </div>
    </div>`;
}
export function render(state, root) {
  const screens = { title: titleScreenHtml, victory: victoryScreenHtml,
    defeat: defeatScreenHtml, draft: draftScreenHtml, duel: duelScreenHtml };
  root.innerHTML = screens[state.screen](state) + (state.overlay ? overlayHtml(state) : '');
}

// ---------- screenshot scenes (real renders of this game's own code) ----------
export function stageCoverCrisis(state) {
  state.moon = 21; state.hull = 17;
  startDuel(state);
  state.shield = 4;
  state.duel.captain = { ...captainForMoon(21), hull: 26 };
  state.duel.rivalHull = 14; state.duel.moonlight = 3; state.duel.turn = 6;
  state.duel.nightRule = nightRuleForMoon(21);
  state.hand = ['owl-ember-mythic', 'fox-gale-elder', 'turtle-shell-adult', 'moth-wave-elder', 'stag-gale-adult']
    .map((id) => ({ ...formById(id) }));
  state.selected = 0;
  state.duel.rivalHand = ['kraken-wave-elder', 'wolf-ember-elder', 'bat-gale-adult', 'serpent-wave-adult']
    .map((id) => ({ ...formById(id) }));
  state.duel.lanes = [
    { mine: { ...formById('bear-shell-elder'), hp: 9 }, theirs: { ...formById('fox-ember-elder'), hp: 4 } },
    { mine: null, theirs: { ...formById('kraken-gale-elder'), hp: 8 } },
    { mine: { ...formById('crane-wave-elder'), hp: 5 }, theirs: null },
  ];
  state.duel.pawnLedger = [
    { card: { ...formById('dragon-ember-elder') }, interest: 2, turnsLeft: 1 },
    { card: { ...formById('frog-shell-adult') }, interest: 1, turnsLeft: 2 },
  ];
  state.relics = ['redeem-ribbon-1', 'grace-bell-1', 'ember-lens-2', 'debt-shield-1', 'moon-jar-1']
    .map((id) => ALL_RELICS.find((r) => r.relicId === id));
  state.deckPile = ALL_FORMS.slice(0, 14).map((f) => ({ ...f }));
  state.discard = ALL_FORMS.slice(20, 26).map((f) => ({ ...f }));
  state.ledger = { pawned: 9, redeemed: 5, collected: 1, deployed: 21, slain: 17, interestPaid: 7 };
  state.duel.log = ['MOONLIT clash: BEAR -11, FOX -7.',
    'Pawned ELDER PAWN DRAGON: +3 moonlight.',
    'VESPERA collected your LEDGER BAT.'];
  state.frozenDamage = [
    { lane: 0, value: '-11', good: false, top: 112 },
    { lane: 0, value: '-7', good: true, top: 30 },
    { lane: 2, value: '-5', good: true, top: 112 },
  ];
  state.screen = 'duel';
  return state;
}
export function stageShotScene(state, shot) {
  if (shot === 'cover') return stageCoverCrisis(state);
  if (shot === 'title') { state.moon = 21; state.screen = 'title'; return state; }
  if (shot === 'victory') {
    state.moon = 36; state.hull = 17;
    state.relics = ALL_RELICS.slice(0, 11);
    state.ledger = { pawned: 41, redeemed: 33, collected: 3, deployed: 88, slain: 64, interestPaid: 29 };
    state.screen = 'victory'; return state;
  }
  if (shot === 'defeat') {
    state.moon = 21; state.hull = 0;
    state.ledger = { pawned: 23, redeemed: 14, collected: 4, deployed: 52, slain: 38, interestPaid: 16 };
    state.screen = 'defeat'; return state;
  }
  if (shot === 'draft') {
    state.moon = 22; state.hull = 17; state.draft = makeDraftChoices(state);
    state.screen = 'draft'; return state;
  }
  return state;
}

// ---------- browser boot + input ----------
export function bootMoonpawn() {
  const params = new URLSearchParams(location.search);
  const state = newRunState(Number(params.get('seed') || 20261218));
  const root = document.getElementById('stage');
  if (params.get('shot')) stageShotScene(state, params.get('shot'));
  const redraw = () => render(state, root);
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'play') startDuel(state);
    if (action === 'restart') Object.assign(state, newRunState(20261218));
    if (action === 'overlay') state.overlay = el.dataset.overlay;
    if (action === 'close-overlay') state.overlay = null;
    if (action === 'mute') state.muted = !state.muted;
    if (action === 'select') state.selected = Number(el.dataset.index);
    if (action === 'lane' && state.screen === 'duel') {
      if (deploySelectedCard(state, Number(el.dataset.lane)).ok) playDeploySnapSound(state.muted);
      checkDuelEnd(state);
    }
    if (action === 'deploy-best') {
      const lane = state.duel.lanes.findIndex((l) => !l.mine);
      if (lane >= 0 && deploySelectedCard(state, lane).ok) playDeploySnapSound(state.muted);
      checkDuelEnd(state);
    }
    if (action === 'pawn' && pawnSelectedCard(state).ok) playPawnStampSound(state.muted);
    if (action === 'redeem' && redeemWithInterest(state, Number(el.dataset.index || 0)).ok) playRedeemBellSound(state.muted);
    if (action === 'hold') holdForShield(state);
    if (action === 'end-turn') endTurn(state);
    if (action === 'draft') takeDraftChoice(state, Number(el.dataset.index));
    redraw();
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'escape') state.overlay = null;
    else if (key === 'm') state.muted = !state.muted;
    else if (state.screen === 'title' && key === 'enter') startDuel(state);
    else if (state.screen === 'duel') {
      if (/^[1-7]$/.test(key)) state.selected = Math.min(state.hand.length - 1, Number(key) - 1);
      else if (key === 'q' || key === 'w' || key === 'e') {
        if (deploySelectedCard(state, 'qwe'.indexOf(key)).ok) playDeploySnapSound(state.muted);
        checkDuelEnd(state);
      }
      else if (key === 's' && pawnSelectedCard(state).ok) playPawnStampSound(state.muted);
      else if (key === 'r' && redeemWithInterest(state, 0).ok) playRedeemBellSound(state.muted);
      else if (key === 'h') holdForShield(state);
      else if (key === ' ') { event.preventDefault(); endTurn(state); }
      else if (key === 'd') state.overlay = 'deck';
      else if (key === 'x') state.overlay = 'discard';
      else if (key === 'l') state.overlay = 'relics';
      else if (key === 'g') state.overlay = 'glossary';
      else if (key === 'p') state.overlay = 'pause';
    }
    redraw();
  });
  window.__moonpawn = { state, startDuel, endTurn };
  redraw();
  return state;
}
if (typeof document !== 'undefined') bootMoonpawn();
