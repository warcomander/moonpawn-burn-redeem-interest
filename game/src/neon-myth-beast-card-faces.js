// One visual language: original neon myth-beasts drawn as bold SVG
// silhouettes with a glowing suit-colour outline, same stroke weight and
// palette on every card, captain portrait and title screen. No emoji,
// no borrowed characters.
import { suitOf } from './60-designs-240-card-forms.js';

const BEAST_PATHS = {
  owl: 'M50 12 L66 30 L78 22 L74 48 Q88 66 70 86 L58 76 L50 88 L42 76 L30 86 Q12 66 26 48 L22 22 L34 30 Z',
  kraken: 'M50 10 Q76 10 78 38 Q92 52 82 66 Q88 84 74 90 Q68 76 60 84 Q56 96 48 90 Q42 78 34 88 Q24 94 26 78 Q12 70 20 54 Q20 12 50 10 Z',
  stag: 'M38 8 L46 30 L30 18 L40 40 Q28 54 40 70 L34 92 L46 92 L50 74 L56 92 L68 92 L60 68 Q74 52 60 38 L72 16 L56 30 L62 8 L50 26 Z',
  moth: 'M50 30 Q30 6 12 16 Q8 40 34 48 Q16 56 24 78 Q40 84 50 62 Q60 84 76 78 Q84 56 66 48 Q92 40 88 16 Q70 6 50 30 Z',
  turtle: 'M18 62 Q18 30 50 28 Q82 30 82 62 L90 72 L78 78 L76 90 L62 90 L58 78 L42 78 L38 90 L24 90 L22 78 L10 72 Z',
  fox: 'M24 10 L44 30 L56 30 L76 10 L72 44 Q84 62 66 78 L50 94 L34 78 Q16 62 28 44 Z',
  serpent: 'M66 8 Q86 24 72 40 Q50 52 66 66 Q80 80 62 92 L40 92 Q58 78 42 64 Q24 48 44 34 Q60 24 52 12 Z',
  bat: 'M50 34 L40 14 L46 30 Q24 14 8 30 Q20 40 14 56 Q30 50 36 66 L44 56 L50 70 L56 56 L64 66 Q70 50 86 56 Q80 40 92 30 Q76 14 54 30 L60 14 Z',
  bear: 'M28 20 Q20 6 34 8 Q42 10 44 18 L56 18 Q58 10 66 8 Q80 6 72 20 Q86 34 78 58 L84 90 L64 90 L60 72 L40 72 L36 90 L16 90 L22 58 Q14 34 28 20 Z',
  crane: 'M72 10 L58 30 Q78 34 86 52 L62 48 Q66 68 52 80 L58 94 L44 94 L42 74 Q24 66 28 46 Q14 40 16 24 L36 36 Q44 20 62 20 Z',
  wolf: 'M26 8 L42 28 L58 28 L74 8 L70 40 Q84 56 68 74 L50 94 L32 74 Q16 56 30 40 Z',
  frog: 'M30 26 Q22 10 36 12 Q44 14 44 24 L56 24 Q56 14 64 12 Q78 10 70 26 Q86 38 80 62 L88 84 L66 84 L60 70 L40 70 L34 84 L12 84 L20 62 Q14 38 30 26 Z',
  phoenix: 'M50 8 Q62 26 54 40 Q76 30 90 44 Q70 50 66 66 Q82 66 86 82 Q64 84 54 68 L50 94 L44 68 Q34 84 14 82 Q18 66 34 66 Q30 50 10 44 Q24 30 46 40 Q38 26 50 8 Z',
  snail: 'M64 22 Q88 22 88 48 Q88 72 62 72 L20 72 Q8 72 12 58 L34 52 Q30 30 52 24 L44 8 L56 16 L62 6 Z',
  dragon: 'M30 6 L44 26 Q64 14 82 28 L64 38 Q84 52 72 70 L84 90 L58 84 L50 96 L40 80 Q18 74 24 52 L8 40 L28 34 Q20 18 30 6 Z',
};
export function beastSvg(beastId, suitId, size = 92) {
  const suit = suitOf({ suit: suitId });
  const path = BEAST_PATHS[beastId] || BEAST_PATHS.owl;
  return `<svg class="beast-art" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">`
    + `<circle cx="50" cy="52" r="44" fill="#141b3d" stroke="${suit.color}" stroke-width="3"/>`
    + `<path d="${path}" fill="${suit.color}" fill-opacity="0.88" stroke="#0b0f26" stroke-width="2.5" stroke-linejoin="round"/>`
    + `<circle cx="41" cy="44" r="4.5" fill="#0b0f26"/><circle cx="59" cy="44" r="4.5" fill="#0b0f26"/>`
    + `</svg>`;
}
export function suitShapeSvg(suitId, size = 22) {
  const suit = suitOf({ suit: suitId });
  const shapes = {
    triangle: '<path d="M11 2 L20 19 L2 19 Z"/>',
    hexagon: '<path d="M11 1 L20 6 L20 16 L11 21 L2 16 L2 6 Z"/>',
    swirl: '<path d="M11 11 m-8 0 a8 8 0 1 1 8 8 a5.5 5.5 0 1 0 -5.5 -5.5 a3 3 0 1 1 3 3" fill="none" stroke-width="3"/>',
    droplet: '<path d="M11 1 Q19 11 19 15 a8 7 0 1 1 -16 0 Q3 11 11 1 Z"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 22 22" aria-hidden="true"><g fill="${suit.color}" stroke="${suit.color}">${shapes[suit.shape]}</g></svg>`;
}
export function cardFaceHtml(card, opts = {}) {
  const suit = suitOf(card);
  const selected = opts.selected ? ' selected' : '';
  const small = opts.small ? ' small' : '';
  const tag = opts.tag ? `<div class="card-tag">${opts.tag}</div>` : '';
  return `<div class="card${selected}${small}" data-suit="${card.suit}" style="--suit:${suit.color}" ${opts.attrs || ''}>`
    + tag
    + `<div class="card-top"><span class="card-cost">${card.cost}</span>${suitShapeSvg(card.suit, opts.small ? 16 : 22)}<span class="card-grade">${card.grade.toUpperCase()}</span></div>`
    + beastSvg(card.beast, card.suit, opts.small ? 46 : 52)
    + `<div class="card-name">${card.name}</div>`
    + `<div class="card-keyword">${card.keyword}</div>`
    + `<div class="card-stats"><span class="atk">${card.atk} ATK</span><span class="hp">${card.hp} HP</span></div>`
    + `<div class="card-pawn">PAWN +2 MOONLIGHT</div></div>`;
}
