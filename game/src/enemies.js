// Enemy catalogue. Moves cycle in order, so intents are readable plans.
// kind: attack | multi | block | buff | debuff | poison
export const ENEMIES = {
  cultist:  { name: 'Ash Cultist', shape: 'cultist', hp: [26, 32], moves: [
    { kind: 'buff', amt: 2, label: 'Ritual +2 Str' }, { kind: 'attack', amt: 6 }, { kind: 'attack', amt: 7 }] },
  slime:    { name: 'Mire Slime', shape: 'slime', hp: [24, 30], moves: [
    { kind: 'attack', amt: 5 }, { kind: 'debuff', amt: 1, label: 'Slimed: Weak 1' }, { kind: 'attack', amt: 8 }] },
  bat:      { name: 'Cinder Bat', shape: 'bat', hp: [18, 24], moves: [
    { kind: 'multi', amt: 3, hits: 2 }, { kind: 'attack', amt: 6 }] },
  wraith:   { name: 'Drowned Wraith', shape: 'wraith', hp: [30, 38], moves: [
    { kind: 'attack', amt: 8 }, { kind: 'debuff', amt: 1, label: 'Chill: Vulnerable 1' }, { kind: 'attack', amt: 10 }] },
  spider:   { name: 'Reliquary Spider', shape: 'spider', hp: [28, 36], moves: [
    { kind: 'poison', amt: 3, label: 'Venom: Poison 3' }, { kind: 'attack', amt: 7 }, { kind: 'multi', amt: 4, hits: 2 }] },
  golem:    { name: 'Chapel Golem', shape: 'golem', hp: [44, 54], moves: [
    { kind: 'block', amt: 10, label: 'Stone Skin +10' }, { kind: 'attack', amt: 11 }, { kind: 'attack', amt: 13 }] },
  knight:   { name: 'Hollow Knight', shape: 'knight', hp: [40, 48], moves: [
    { kind: 'attack', amt: 9 }, { kind: 'block', amt: 8, label: 'Raise Shield +8' }, { kind: 'multi', amt: 5, hits: 2 }] },
  serpent:  { name: 'Ember Serpent', shape: 'serpent', hp: [34, 42], moves: [
    { kind: 'multi', amt: 4, hits: 3 }, { kind: 'buff', amt: 2, label: 'Coil +2 Str' }, { kind: 'attack', amt: 12 }] },
  acolyte:  { name: 'Bell Acolyte', shape: 'cultist', hp: [32, 40], moves: [
    { kind: 'block', amt: 9, label: 'Chime Ward +9' }, { kind: 'attack', amt: 9 },
    { kind: 'debuff', amt: 1, label: 'Toll: Weak 1' }] },
  // Elites
  sentinel: { name: 'ELITE · Brass Sentinel', shape: 'golem', elite: true, hp: [78, 88], moves: [
    { kind: 'attack', amt: 12 }, { kind: 'block', amt: 14, label: 'Fortify +14' },
    { kind: 'multi', amt: 6, hits: 2 }, { kind: 'buff', amt: 2, label: 'Overwind +2 Str' }] },
  matriarch:{ name: 'ELITE · Venom Matriarch', shape: 'spider', elite: true, hp: [70, 80], moves: [
    { kind: 'poison', amt: 4, label: 'Venom: Poison 4' }, { kind: 'multi', amt: 5, hits: 3 }, { kind: 'attack', amt: 14 }] },
  // Boss
  guardian: { name: 'THE RELIQUARY GUARDIAN', shape: 'boss', boss: true, hp: [165, 175], moves: [
    { kind: 'attack', amt: 13 }, { kind: 'debuff', amt: 2, label: 'Judgement: Vulnerable 2' },
    { kind: 'multi', amt: 6, hits: 3 }, { kind: 'block', amt: 18, label: 'Seal the Vault +18' },
    { kind: 'buff', amt: 3, label: 'Wrath +3 Str' }, { kind: 'attack', amt: 18 }] },
};

export function intentText(move, strength = 0) {
  if (!move) return '';
  switch (move.kind) {
    case 'attack': return `⚔ Attack ${move.amt + strength}`;
    case 'multi': return `⚔ Attack ${move.amt + strength} × ${move.hits}`;
    case 'block': return `⛨ ${move.label}`;
    case 'buff': return `▲ ${move.label}`;
    case 'debuff': return `▼ ${move.label}`;
    case 'poison': return `☠ ${move.label}`;
    default: return move.label || move.kind;
  }
}

export function encounterFor(rng, nodeType, floor) {
  if (nodeType === 'boss') return ['guardian'];
  if (nodeType === 'elite') return [rng.pick(['sentinel', 'matriarch'])];
  const early = [['cultist'], ['slime'], ['bat', 'bat'], ['cultist', 'slime']];
  const mid = [['wraith'], ['spider'], ['knight'], ['bat', 'cultist'], ['slime', 'slime'], ['serpent'], ['acolyte', 'bat']];
  const late = [['golem'], ['knight', 'bat'], ['wraith', 'spider'], ['serpent', 'cultist'], ['golem', 'bat']];
  const table = floor <= 3 ? early : floor <= 7 ? mid : late;
  return rng.pick(table).slice();
}
