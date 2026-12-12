// Deterministic screenshot presets (?shot=combat|map|reward|boss&seed=1).
// Each preset drives the real game state into a representative moment.
import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { gainRelic } from './state.js';
import { ENEMIES } from './enemies.js';

function stagedEnemy(id, hp, moveIdx, extra = {}) {
  const def = ENEMIES[id];
  return {
    id, def, name: def.name, shape: def.shape, hp, maxHp: def.hp[1],
    block: 0, poison: 0, vuln: 0, weak: 0, strength: 0,
    moveIdx, x: 0, y: 0, flash: 0, ...extra,
  };
}

export function applyShot(run, shot) {
  if (!shot) return;
  run.floor = 6;
  run.gold = 187;
  run.hp = 54;
  gainRelic(run, 'lantern'); gainRelic(run, 'quill'); gainRelic(run, 'chalice');
  run.deck.push(makeCard('cleave'), makeCard('execution', true), makeCard('emberheart'), makeCard('venombloom'));
  // Mark one walked road up the map, so reachable rooms glow from it.
  let cursor = run.map.byId[run.map.startRow[0]];
  for (let row = 0; row < 5 && cursor; row++) {
    cursor.visited = true;
    cursor = run.map.byId[cursor.next[0]];
  }
  if (cursor) { run.currentNodeId = cursor.id; cursor.visited = true; }

  if (shot === 'map') { run.screen = 'map'; return; }
  if (shot === 'reward') {
    run.reward = { gold: 38, relic: null, cards: ['cataclysm', 'tempest', 'sanctuary'], nodeType: 'elite' };
    run.screen = 'reward';
    run.log = ['ELITE slain!', 'Victory! +38 gold. Choose a card.'];
    return;
  }
  if (shot === 'boss') {
    run.floor = 13; run.hp = 47;
    const boss = run.map.byId.boss;
    run.currentNodeId = 'boss';
    startCombat(run, boss);
    const c = run.combat;
    c.enemies[0].hp = 118; c.enemies[0].moveIdx = 2; // intent: multi-attack
    c.enemies[0].poison = 6; c.enemies[0].vuln = 2;
    c.hand = [makeCard('colossus'), makeCard('aegis'), makeCard('venom'), makeCard('twin'), makeCard('ignite')];
    c.energy = 3; c.block = 9; c.strength = 2; c.turn = 4;
    run.log = ['THE RELIQUARY GUARDIAN awakens!', 'Played Ember Heart.', 'Guardian: Judgement: Vulnerable 2', 'Turn 4 — your move.'];
    return;
  }
  // Default: mid-combat cover shot — hand, energy, intents, deck all visible.
  const node = { type: 'fight', row: 5 };
  startCombat(run, node);
  const c = run.combat;
  // Stage a readable two-enemy fight: one attacking, one debuffing.
  c.enemies = [
    stagedEnemy('cultist', 21, 1, { vuln: 1, poison: 3 }),
    stagedEnemy('slime', 26, 1),
  ];
  run.screen = 'combat';
  c.hand = [makeCard('bash'), makeCard('cleave'), makeCard('guard'), makeCard('venom'), makeCard('twin')];
  c.energy = 3; c.block = 5; c.turn = 2;
  run.log = ['Ash Cultist + Mire Slime block the way!', 'Played Ember Strike.', 'Turn 2 — your move.'];
}
