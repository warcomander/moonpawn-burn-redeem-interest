// 36 moons, 54 relics (18 families x 3 tiers, every tier wired to a
// real number in the duel), 30 night rules (10 moons x 3 phases).
export const RELIC_FAMILIES = [
  { id: 'pawn-stamp', name: 'PAWN STAMP', effect: 'pawn payout', unit: 'moonlight' },
  { id: 'interest-cap', name: 'INTEREST CAP', effect: 'interest per turn', unit: '' },
  { id: 'redeem-ribbon', name: 'REDEEM RIBBON', effect: 'redeem discount', unit: 'moonlight' },
  { id: 'grace-bell', name: 'GRACE BELL', effect: 'extra collect turns', unit: 'turns' },
  { id: 'ember-lens', name: 'EMBER LENS', effect: 'EMBER beasts ATK', unit: '' },
  { id: 'shell-lens', name: 'SHELL LENS', effect: 'SHELL beasts HP', unit: '' },
  { id: 'gale-lens', name: 'GALE LENS', effect: 'GALE beasts ATK', unit: '' },
  { id: 'wave-lens', name: 'WAVE LENS', effect: 'WAVE beasts HP', unit: '' },
  { id: 'anchor-chain', name: 'ANCHOR CHAIN', effect: 'ANCHOR ward', unit: 'shield' },
  { id: 'surge-spur', name: 'SURGE SPUR', effect: 'SURGE strike ATK', unit: '' },
  { id: 'salvage-net', name: 'SALVAGE NET', effect: 'SALVAGE draw chance', unit: '' },
  { id: 'broadside-bell', name: 'BROADSIDE BELL', effect: 'BROADSIDE splash', unit: 'ATK' },
  { id: 'hull-plating', name: 'HULL PLATING', effect: 'max hull', unit: '' },
  { id: 'moon-jar', name: 'MOON JAR', effect: 'moonlight per turn', unit: '' },
  { id: 'debt-shield', name: 'DEBT SHIELD', effect: 'shield when you pawn', unit: '' },
  { id: 'collector-bribe', name: 'COLLECTOR BRIBE', effect: 'collected card ATK down', unit: '' },
  { id: 'draft-loupe', name: 'DRAFT LOUPE', effect: 'draft grade up', unit: '' },
  { id: 'night-compass', name: 'NIGHT COMPASS', effect: 'forecast shows THEN too', unit: '' },
];
export const RELIC_TIERS = ['BRASS', 'SILVER', 'MOONLIT'];
export function buildAll54Relics() {
  const relics = [];
  for (const family of RELIC_FAMILIES) RELIC_TIERS.forEach((tier, i) => {
    relics.push({ relicId: `${family.id}-${i + 1}`, name: `${tier} ${family.name}`,
      family: family.id, tier: i + 1, effect: family.effect, value: i + 1, unit: family.unit });
  });
  return relics;
}
export const ALL_RELICS = buildAll54Relics();
export function relicBonus(relics, familyId) {
  return relics.filter((r) => r.family === familyId).reduce((sum, r) => sum + r.value, 0);
}
const NIGHT_MOONS = ['NEW MOON', 'WAXING MOON', 'HALF MOON', 'GIBBOUS MOON', 'FULL MOON',
  'BLOOD MOON', 'BLUE MOON', 'HARVEST MOON', 'ECLIPSE MOON', 'PAWN MOON'];
const NIGHT_PHASES = [
  { name: 'RISE', pawnBonus: 1, interestAdd: 0, laneAtk: 0 },
  { name: 'ZENITH', pawnBonus: 0, interestAdd: 1, laneAtk: 1 },
  { name: 'FALL', pawnBonus: 0, interestAdd: 0, laneAtk: -1 },
];
export function buildAll30NightRules() {
  const rules = [];
  for (const moon of NIGHT_MOONS) for (const phase of NIGHT_PHASES) {
    rules.push({ name: `${moon} ${phase.name}`, pawnBonus: phase.pawnBonus,
      interestAdd: phase.interestAdd, laneAtk: phase.laneAtk,
      text: phase.pawnBonus ? 'pawning pays +1 moonlight'
        : phase.interestAdd ? 'interest +1, lanes +1 ATK' : 'lanes -1 ATK, interest sleeps' });
  }
  return rules;
}
export const ALL_NIGHT_RULES = buildAll30NightRules();
export function nightRuleForMoon(moon) { return ALL_NIGHT_RULES[(moon - 1) % ALL_NIGHT_RULES.length]; }
export const MOON_KINDS = ['duel', 'duel', 'elite', 'duel', 'rest', 'duel', 'elite', 'draft', 'duel'];
export function moonKind(moon) {
  if (moon === 36) return 'final';
  return MOON_KINDS[(moon - 1) % MOON_KINDS.length];
}
