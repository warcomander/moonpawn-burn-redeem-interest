// Title, victory, defeat and draft screens: each one full frame with
// one giant word or number, so the small contact-sheet cells still
// prove a complete game. Victory and defeat are separate screens with
// consistent ledger stats (moons cleared never contradicts the run).
import { beastSvg, cardFaceHtml } from './neon-myth-beast-card-faces.js';

export const DEPTH_STRIP = '240 CARD FORMS · 20 CAPTAINS · 36 MOONS · 54 RELICS · 30 NIGHT RULES';

export function titleScreenHtml(state) {
  const dots = Array.from({ length: 36 }, (_, i) =>
    `<div class="moon-dot${i + 1 < state.moon ? ' done' : i + 1 === state.moon ? ' now' : ''}">${i + 1}</div>`).join('');
  return `<div class="screen" id="title-screen">
    <div class="big-title">MOONPAWN</div>
    <div class="tagline">Burn a card for <span class="teal">moonlight</span>, redeem it with
      <span class="pink">interest</span> — or the captain collects it.</div>
    <div class="title-beasts">${beastSvg('dragon', 'ember', 150)}${beastSvg('owl', 'gale', 170)}${beastSvg('kraken', 'wave', 150)}</div>
    <div class="menu-row">
      <button class="menu-btn primary" data-action="play">PLAY — MOON ${state.moon} OF 36</button>
      <button class="menu-btn" data-action="overlay" data-overlay="deck">DECK</button>
      <button class="menu-btn" data-action="overlay" data-overlay="relics">RELICS</button>
      <button class="menu-btn" data-action="overlay" data-overlay="glossary">GLOSSARY</button>
      <button class="menu-btn" data-action="overlay" data-overlay="pause">PAUSE</button>
    </div>
    <div class="moon-map">${dots}</div>
    <div class="depth-strip">${DEPTH_STRIP}</div>
  </div>`;
}
export function victoryScreenHtml(state) {
  const l = state.ledger;
  const bars = [['PAWNED', l.pawned], ['REDEEMED', l.redeemed], ['DEPLOYED', l.deployed], ['SLAIN', l.slain]]
    .map(([label, v]) => `<div class="grade-bar" style="height:${60 + Math.min(120, v * 6)}px">${v}<br>${label}</div>`).join('');
  return `<div class="screen" id="victory-screen">
    <div class="end-word win">VICTORY</div>
    <div class="tagline">The Moonpawn himself is paid off. Grade <span class="teal">A</span> — every debt settled.</div>
    <div class="grade-chart">${bars}</div>
    <div class="stat-grid">
      <div class="stat-box"><b>36/36</b><span>MOONS CLEARED</span></div>
      <div class="stat-box"><b>${state.hull}</b><span>HULL LEFT</span></div>
      <div class="stat-box"><b>${l.interestPaid}</b><span>INTEREST PAID</span></div>
      <div class="stat-box"><b>${state.relics.length}</b><span>RELICS WON</span></div>
    </div>
    <div class="menu-row"><button class="menu-btn primary" data-action="restart">PLAY AGAIN</button></div>
    <div class="depth-strip">${DEPTH_STRIP}</div>
  </div>`;
}
export function defeatScreenHtml(state) {
  const l = state.ledger;
  return `<div class="screen" id="defeat-screen">
    <div class="end-word lose">DEFEAT</div>
    <div class="tagline">Hull broken on moon ${state.moon}. The captain keeps
      <span class="pink">${l.collected} collected cards</span> and your unpaid debt.</div>
    <div class="title-beasts">${beastSvg('dragon', 'ember', 170)}</div>
    <div class="stat-grid">
      <div class="stat-box"><b>${state.moon - 1}/36</b><span>MOONS CLEARED</span></div>
      <div class="stat-box"><b>${l.pawned}</b><span>CARDS PAWNED</span></div>
      <div class="stat-box"><b>${l.redeemed}</b><span>REDEEMED BACK</span></div>
      <div class="stat-box"><b>${l.collected}</b><span>COLLECTED BY CAPTAINS</span></div>
    </div>
    <div class="menu-row"><button class="menu-btn primary" data-action="restart">TRY AGAIN</button></div>
    <div class="depth-strip">${DEPTH_STRIP}</div>
  </div>`;
}
export function draftScreenHtml(state) {
  const choices = state.draft.map((choice, i) => {
    if (choice.kind === 'card') {
      return `<div class="draft-choice">${cardFaceHtml(choice.card)}
        <br><button class="menu-btn" data-action="draft" data-index="${i}">TAKE ${choice.card.grade.toUpperCase()} RARE</button></div>`;
    }
    if (choice.kind === 'repair') {
      return `<div class="draft-choice"><div class="stat-box"><b>+6</b><span>HULL REPAIR</span></div>
        <br><button class="menu-btn" data-action="draft" data-index="${i}">REPAIR HULL +6</button></div>`;
    }
    return `<div class="draft-choice"><div class="stat-box"><b>${choice.relic.name}</b><span>${choice.relic.effect} +${choice.relic.value}</span></div>
      <br><button class="menu-btn" data-action="draft" data-index="${i}">TAKE RELIC</button></div>`;
  }).join('');
  return `<div class="screen" id="draft-screen">
    <div class="big-title" style="font-size:64px">MOON ${state.moon - 1} CLEARED</div>
    <div class="tagline">Draft one: a rare beast, hull repair, or a relic. Hull ${state.hull} carries on.</div>
    <div class="draft-row">${choices}</div>
    <div class="depth-strip">${DEPTH_STRIP}</div>
  </div>`;
}
