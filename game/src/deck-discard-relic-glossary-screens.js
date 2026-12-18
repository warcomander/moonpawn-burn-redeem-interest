// Deck viewer, discard viewer, relic collection, keyword/counter
// glossary and pause/settings: every secondary system has a real
// screen, opened from the title menu or mid-duel keys.
import { cardFaceHtml } from './neon-myth-beast-card-faces.js';
import { ALL_RELICS } from './36-moons-54-relics-30-night-rules.js';

export function deckViewerHtml(state) {
  const cards = state.deckPile.map((c) => cardFaceHtml(c, { small: true })).join('');
  return `<h2>YOUR DECK — ${state.deckPile.length} CARDS</h2>
    <div class="overlay-cards">${cards || '<p class="glossary-line">Deck empty: discard reshuffles in.</p>'}</div>`;
}
export function discardViewerHtml(state) {
  const cards = state.discard.map((c) => cardFaceHtml(c, { small: true })).join('');
  return `<h2>DISCARD — ${state.discard.length} CARDS</h2>
    <div class="overlay-cards">${cards || '<p class="glossary-line">Nothing discarded yet.</p>'}</div>`;
}
export function relicCollectionHtml(state) {
  const owned = new Set(state.relics.map((r) => r.relicId));
  const chips = ALL_RELICS.map((r) =>
    `<span class="relic-chip" style="${owned.has(r.relicId) ? '' : 'opacity:.35;border-color:#3d4490'}">${r.name}: ${r.effect} +${r.value}</span>`).join('');
  return `<h2>RELIC COLLECTION — ${state.relics.length} OF 54 EQUIPPED</h2>
    <div class="relic-row" style="margin-top:18px">${chips}</div>`;
}
export function glossaryHtml() {
  return `<h2>GLOSSARY — KEYWORDS &amp; COUNTERS</h2>
    <p class="glossary-line">
    PAWN: burn a card for +2 moonlight; it waits in the pawn ledger.<br>
    REDEEM: buy it back at cost + interest; interest grows +1 each turn.<br>
    COLLECT: unpaid after the captain's clock, she deals it into her hand.<br>
    SURGE: strikes the moment it deploys. ANCHOR: wards your hull.<br>
    SALVAGE: draws a card when defeated. BROADSIDE: splashes both neighbours.<br>
    COUNTERS (+2 ATK): EMBER triangle beats SHELL hexagon beats GALE swirl
    beats WAVE droplet beats EMBER. Colour and shape, never text alone.</p>`;
}
export function pauseSettingsHtml(state) {
  return `<h2>PAUSED — SETTINGS</h2>
    <p class="glossary-line">Sound: ${state.muted ? 'OFF' : 'ON'} (M toggles procedural bell-and-wave audio)<br>
    Keys: 1-7 select card · Q/W/E deploy to lane · S pawn · R redeem · H hold<br>
    Space end turn · D deck · X discard · L relics · G glossary · Esc close<br>
    Mouse: click a card, then a priced YOUR CALL button or a lane.</p>
    <div class="menu-row"><button class="menu-btn primary" data-action="close-overlay">RESUME</button>
    <button class="menu-btn" data-action="mute">${state.muted ? 'SOUND ON' : 'SOUND OFF'}</button>
    <button class="menu-btn" data-action="restart">RESTART RUN</button></div>`;
}
export function overlayHtml(state) {
  const body = { deck: deckViewerHtml, discard: discardViewerHtml, relics: relicCollectionHtml,
    glossary: glossaryHtml, pause: pauseSettingsHtml }[state.overlay];
  if (!body) return '';
  return `<div id="overlay">${body(state)}
    <div class="menu-row"><button class="menu-btn" data-action="close-overlay">CLOSE (ESC)</button></div></div>`;
}
