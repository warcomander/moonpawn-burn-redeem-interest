// 60 designs x 4 grades = 240 distinct card forms. A design is one of
// 15 original neon myth-beasts in one of 4 suits (colour AND shape);
// a grade (Cub / Adult / Elder / Mythic) reprices cost, ATK and HP, so
// every form is a different decision, not a recolour.
export const SUITS = [
  { id: 'ember', name: 'EMBER', shape: 'triangle', color: '#ff7a29', beats: 'shell', wake: 'pawn ping: rival hull -2' },
  { id: 'shell', name: 'SHELL', shape: 'hexagon', color: '#9be15d', beats: 'gale', wake: 'pawn ward: your hull +3 shield' },
  { id: 'gale', name: 'GALE', shape: 'swirl', color: '#2ee6d6', beats: 'wave', wake: 'pawn gust: +1 moonlight' },
  { id: 'wave', name: 'WAVE', shape: 'droplet', color: '#4da3ff', beats: 'ember', wake: 'pawn tide: draw 1 card' },
];
export const GRADES = [
  { id: 'cub', name: 'CUB', costAdd: 0, atkAdd: 0, hpAdd: 0 },
  { id: 'adult', name: 'ADULT', costAdd: 1, atkAdd: 2, hpAdd: 2 },
  { id: 'elder', name: 'ELDER', costAdd: 2, atkAdd: 4, hpAdd: 4 },
  { id: 'mythic', name: 'MYTHIC', costAdd: 3, atkAdd: 7, hpAdd: 6 },
];
// 15 beasts, each with a keyword that changes how a lane resolves.
export const BEASTS = [
  { id: 'owl', name: 'MOON OWL', keyword: 'SURGE', baseCost: 1, baseAtk: 3, baseHp: 3 },
  { id: 'kraken', name: 'LANTERN KRAKEN', keyword: 'BROADSIDE', baseCost: 3, baseAtk: 5, baseHp: 6 },
  { id: 'stag', name: 'COMET STAG', keyword: 'SURGE', baseCost: 2, baseAtk: 4, baseHp: 4 },
  { id: 'moth', name: 'VELVET MOTH', keyword: 'SALVAGE', baseCost: 1, baseAtk: 2, baseHp: 3 },
  { id: 'turtle', name: 'VAULT TURTLE', keyword: 'ANCHOR', baseCost: 2, baseAtk: 2, baseHp: 8 },
  { id: 'fox', name: 'EMBER FOX', keyword: 'SURGE', baseCost: 2, baseAtk: 5, baseHp: 3 },
  { id: 'serpent', name: 'TIDE SERPENT', keyword: 'BROADSIDE', baseCost: 3, baseAtk: 4, baseHp: 7 },
  { id: 'bat', name: 'LEDGER BAT', keyword: 'SALVAGE', baseCost: 1, baseAtk: 3, baseHp: 2 },
  { id: 'bear', name: 'ECLIPSE BEAR', keyword: 'ANCHOR', baseCost: 3, baseAtk: 4, baseHp: 9 },
  { id: 'crane', name: 'PAPER CRANE', keyword: 'SALVAGE', baseCost: 1, baseAtk: 2, baseHp: 4 },
  { id: 'wolf', name: 'NEON WOLF', keyword: 'SURGE', baseCost: 2, baseAtk: 6, baseHp: 4 },
  { id: 'frog', name: 'COIN FROG', keyword: 'SALVAGE', baseCost: 2, baseAtk: 3, baseHp: 5 },
  { id: 'phoenix', name: 'ASH PHOENIX', keyword: 'BROADSIDE', baseCost: 4, baseAtk: 7, baseHp: 5 },
  { id: 'snail', name: 'CLOCK SNAIL', keyword: 'ANCHOR', baseCost: 1, baseAtk: 1, baseHp: 9 },
  { id: 'dragon', name: 'PAWN DRAGON', keyword: 'BROADSIDE', baseCost: 4, baseAtk: 8, baseHp: 7 },
];
export function buildAll240CardForms() {
  const forms = [];
  for (const beast of BEASTS) for (const suit of SUITS) for (const grade of GRADES) {
    forms.push({
      formId: `${beast.id}-${suit.id}-${grade.id}`,
      name: `${grade.name} ${beast.name}`,
      beast: beast.id, suit: suit.id, grade: grade.id, keyword: beast.keyword,
      cost: Math.max(1, beast.baseCost + grade.costAdd),
      atk: beast.baseAtk + grade.atkAdd + (suit.id === 'ember' ? 1 : 0),
      hp: beast.baseHp + grade.hpAdd + (suit.id === 'shell' ? 2 : 0),
    });
  }
  return forms;
}
export const ALL_FORMS = buildAll240CardForms();
export function formById(formId) { return ALL_FORMS.find((f) => f.formId === formId); }
export function suitOf(card) { return SUITS.find((s) => s.id === card.suit); }
export function counterBonus(attacker, defender) {
  if (!attacker || !defender) return 0;
  return suitOf(attacker).beats === defender.suit ? 2 : 0;
}
export function starterDeckForms() {
  // 18-card starter: cheap cubs/adults across all four suits and keywords.
  const ids = ['owl-gale-cub','fox-ember-cub','turtle-shell-cub','moth-wave-cub',
    'bat-ember-cub','stag-gale-adult','frog-shell-cub','crane-wave-cub',
    'wolf-ember-adult','snail-shell-adult','serpent-wave-adult','kraken-gale-cub',
    'bear-shell-cub','owl-ember-adult','fox-gale-cub','turtle-wave-adult',
    'dragon-ember-cub','phoenix-ember-cub'];
  return ids.map(formById);
}
