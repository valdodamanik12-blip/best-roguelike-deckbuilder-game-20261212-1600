// Emberfall Reliquary — shared layout, palette and tuning constants.
export const W = 1280;
export const H = 720;
export const TITLE = 'EMBERFALL RELIQUARY';
export const SUBTITLE = 'a roguelike deckbuilder in the drowned reliquary';

export const PAL = {
  ink: '#f4e8d8', dim: '#c9b299', faint: '#8d7a68',
  bg0: '#17101f', bg1: '#2a1830', bg2: '#3d1f33',
  gold: '#f2b544', ember: '#ff7a3c', blood: '#e5484d',
  teal: '#3fd0c9', violet: '#a678ff', green: '#7ed957',
  cardFace: '#f6ead2', cardInk: '#2b1c22',
  panel: 'rgba(24,14,30,0.88)', panelEdge: '#6b4a63',
};

export const TYPE_COLORS = {
  Attack: '#c0392b', Skill: '#2471a3', Power: '#7d3c98', Curse: '#4a4a55',
};
export const RARITY_COLORS = {
  starter: '#9a8a7a', common: '#b8c4ce', uncommon: '#3fd0c9', rare: '#f2b544',
};

export const VERSION = '1.0 — the Guardian update';
export const TUNING = {
  playerHp: 72, energy: 3, handSize: 5, startGold: 99,
  mapRows: 12, mapCols: 5, bossRow: 12,
  shopCardPrice: { common: 45, uncommon: 70, rare: 130 },
  removePrice: 75, restHealFraction: 0.3,
};
