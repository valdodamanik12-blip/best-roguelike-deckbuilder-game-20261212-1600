// Card catalogue. Effects are plain data; combat.js interprets them.
// Fields: dmg (per hit), hits, block, draw, energy, poison, vuln, weak,
// strength, dexterity, heal, aoe, exhaust, selfDmg, thorns, retainBlock.
export const CARDS = {
  strike:      { name: 'Ember Strike', cost: 1, type: 'Attack', rarity: 'starter', icon: '⚔', dmg: 6, up: { dmg: 9 } },
  guard:       { name: 'Ashen Guard', cost: 1, type: 'Skill', rarity: 'starter', icon: '⛨', block: 5, up: { block: 8 } },
  bash:        { name: 'Relic Bash', cost: 2, type: 'Attack', rarity: 'starter', icon: '✦', dmg: 8, vuln: 2, up: { dmg: 10, vuln: 3 } },
  twin:        { name: 'Twin Cinders', cost: 1, type: 'Attack', rarity: 'common', icon: '✧', dmg: 4, hits: 2, up: { dmg: 5 } },
  cleave:      { name: 'Censer Sweep', cost: 1, type: 'Attack', rarity: 'common', icon: '☄', dmg: 5, aoe: true, up: { dmg: 8 } },
  venom:       { name: 'Venom Vial', cost: 1, type: 'Skill', rarity: 'common', icon: '☠', poison: 5, up: { poison: 8 } },
  shrug:       { name: 'Shrug It Off', cost: 1, type: 'Skill', rarity: 'common', icon: '◈', block: 6, draw: 1, up: { block: 9 } },
  pommel:      { name: 'Pommel Verse', cost: 1, type: 'Attack', rarity: 'common', icon: '♪', dmg: 5, draw: 1, up: { dmg: 7, draw: 2 } },
  sunder:      { name: 'Sunder Seal', cost: 1, type: 'Attack', rarity: 'common', icon: '⚡', dmg: 7, weak: 1, up: { dmg: 9, weak: 2 } },
  meditate:    { name: 'Stillwater', cost: 0, type: 'Skill', rarity: 'common', icon: '☾', block: 4, up: { block: 7 } },
  ignite:      { name: 'Ignite', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '♨', energy: 1, exhaust: true, up: { energy: 2 } },
  barrage:     { name: 'Shard Barrage', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '✹', dmg: 3, hits: 4, up: { hits: 5 } },
  aegis:       { name: 'Aegis Litany', cost: 2, type: 'Skill', rarity: 'uncommon', icon: '✚', block: 12, up: { block: 16 } },
  insight:     { name: 'Deep Insight', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '👁', draw: 3, exhaust: true, up: { draw: 4 } },
  venombloom:  { name: 'Venom Bloom', cost: 2, type: 'Skill', rarity: 'uncommon', icon: '❀', poison: 4, aoe: true, up: { poison: 6 } },
  execution:   { name: 'Execution', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '†', dmg: 14, up: { dmg: 19 } },
  bloodrite:   { name: 'Blood Rite', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '♥', selfDmg: 3, energy: 2, draw: 1, exhaust: true, up: { selfDmg: 2, energy: 3 } },
  thornveil:   { name: 'Thorn Veil', cost: 1, type: 'Power', rarity: 'uncommon', icon: '♣', thorns: 3, up: { thorns: 5 } },
  emberheart:  { name: 'Ember Heart', cost: 1, type: 'Power', rarity: 'uncommon', icon: '♡', strength: 2, up: { strength: 3 } },
  stoneform:   { name: 'Stone Form', cost: 1, type: 'Power', rarity: 'uncommon', icon: '⬢', dexterity: 2, up: { dexterity: 3 } },
  mend:        { name: 'Mend Wounds', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '✿', heal: 6, exhaust: true, up: { heal: 9 } },
  cataclysm:   { name: 'Cataclysm', cost: 3, type: 'Attack', rarity: 'rare', icon: '☀', dmg: 12, aoe: true, vuln: 1, up: { dmg: 16 } },
  reaper:      { name: 'Soul Reaper', cost: 2, type: 'Attack', rarity: 'rare', icon: '☽', dmg: 9, heal: 4, up: { dmg: 12, heal: 6 } },
  tempest:     { name: 'Tempest Dance', cost: 2, type: 'Attack', rarity: 'rare', icon: '↯', dmg: 5, hits: 3, draw: 1, up: { dmg: 7 } },
  sanctuary:   { name: 'Sanctuary', cost: 2, type: 'Skill', rarity: 'rare', icon: '⌂', block: 10, retainBlock: true, up: { block: 14 } },
  overclock:   { name: 'Overclock Relic', cost: 1, type: 'Power', rarity: 'rare', icon: '⚙', energyPerTurn: 1, selfDmg: 2, up: { selfDmg: 0 } },
  plague:      { name: 'Plague Hymn', cost: 2, type: 'Skill', rarity: 'rare', icon: '♬', poison: 9, weak: 2, up: { poison: 13 } },
  colossus:    { name: 'Colossus Blow', cost: 3, type: 'Attack', rarity: 'rare', icon: '♜', dmg: 26, up: { dmg: 34 } },
  riposte:     { name: 'Riposte', cost: 1, type: 'Skill', rarity: 'common', icon: '↩', block: 7, thorns: 2, up: { block: 10, thorns: 3 } },
  adrenaline:  { name: 'Adrenaline', cost: 0, type: 'Skill', rarity: 'rare', icon: '➤', energy: 1, draw: 2, exhaust: true, up: { draw: 3 } },
  immolate:    { name: 'Immolate', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '♨', dmg: 10, aoe: true, selfDmg: 2, up: { dmg: 14 } },
};

let uid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}
export function cardDef(card) {
  const base = CARDS[card.id];
  return card.upgraded && base.up ? { ...base, ...base.up } : base;
}
export function starterDeck() {
  return ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'bash', 'venom']
    .map((id) => makeCard(id));
}
export function rewardPool(rng, n = 3) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const weighted = [];
  for (const id of ids) {
    const r = CARDS[id].rarity;
    const w = r === 'rare' ? 1 : r === 'uncommon' ? 3 : 5;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const out = [];
  while (out.length < n) {
    const id = rng.pick(weighted);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}
export function cardText(card) {
  const d = cardDef(card);
  const lines = [];
  if (d.dmg) lines.push(`Deal ${d.dmg}${d.hits > 1 ? ` × ${d.hits}` : ''} damage${d.aoe ? ' to ALL' : ''}.`);
  if (d.block) lines.push(`Gain ${d.block} Block.`);
  if (d.poison) lines.push(`Apply ${d.poison} Poison${d.aoe ? ' to ALL' : ''}.`);
  if (d.vuln) lines.push(`Apply ${d.vuln} Vulnerable${d.aoe ? ' to ALL' : ''}.`);
  if (d.weak) lines.push(`Apply ${d.weak} Weak.`);
  if (d.draw) lines.push(`Draw ${d.draw} card${d.draw > 1 ? 's' : ''}.`);
  if (d.energy) lines.push(`Gain ${d.energy} Energy.`);
  if (d.energyPerTurn) lines.push(`Gain ${d.energyPerTurn} Energy each turn.`);
  if (d.strength) lines.push(`Gain ${d.strength} Strength.`);
  if (d.dexterity) lines.push(`Gain ${d.dexterity} Dexterity.`);
  if (d.thorns) lines.push(`Gain ${d.thorns} Thorns.`);
  if (d.heal) lines.push(`Heal ${d.heal} HP.`);
  if (d.selfDmg) lines.push(`Lose ${d.selfDmg} HP.`);
  if (d.retainBlock) lines.push('Block is not lost next turn.');
  if (d.exhaust) lines.push('Exhaust.');
  return lines;
}
export function needsTarget(card) {
  const d = cardDef(card);
  return !d.aoe && (d.dmg || d.poison || d.vuln || d.weak);
}

export const RELICS = {
  lantern:  { name: 'Tide Lantern', icon: '🏮', text: 'Start each combat with 6 Block.' },
  anchor:   { name: 'Iron Anchor', icon: '⚓', text: 'Start each combat with 1 Strength.' },
  quill:    { name: 'Oracle Quill', icon: '🪶', text: 'Draw 1 extra card on turn 1.' },
  chalice:  { name: 'Ember Chalice', icon: '🍷', text: 'Heal 4 HP after each combat.' },
  coin:     { name: 'Sunken Coin', icon: '🪙', text: 'Gain 35% more gold.' },
  bell:     { name: 'War Bell', icon: '🔔', text: 'Gain 1 Energy on turn 1.' },
  fang:     { name: 'Glass Fang', icon: '🦷', text: 'Enemies start combat with 3 Poison.' },
  heart:    { name: 'Stone Heart', icon: '🫀', text: 'Gain 12 Max HP and heal 12.' },
};
