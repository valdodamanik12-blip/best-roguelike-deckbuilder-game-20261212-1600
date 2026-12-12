// Run state: one descent through the reliquary.
import { TUNING } from './config.js';
import { makeRng } from './random.js';
import { starterDeck, RELICS } from './cards.js';
import { generateMap } from './mapgen.js';

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'title', // title | map | combat | reward | shop | rest | event | treasure | gameover | victory
    overlay: null, // 'deck' | 'help' | null
    hp: TUNING.playerHp, maxHp: TUNING.playerHp, gold: TUNING.startGold,
    deck: starterDeck(), relics: [], potions: ['heal'],
    map: generateMap(rng), currentNodeId: null, floor: 0,
    combat: null, reward: null, shop: null, event: null,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0, bestHit: 0 },
    log: ['The reliquary door seals behind you. Choose a path.'],
    floaters: [], shake: 0, selectedCard: -1, message: '',
    startedAt: Date.now(),
  };
}

export function hasRelic(run, id) { return run.relics.includes(id); }
export function gainRelic(run, id) {
  if (!run.relics.includes(id)) {
    run.relics.push(id);
    if (id === 'heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
    run.log.push(`Relic gained: ${RELICS[id].name} — ${RELICS[id].text}`);
  }
}
export function randomRelic(run) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return pool.length ? run.rng.pick(pool) : null;
}
export function gainGold(run, base) {
  const amount = Math.round(base * (hasRelic(run, 'coin') ? 1.35 : 1));
  run.gold += amount; run.stats.goldEarned += amount;
  return amount;
}
export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}
export function log(run, text) {
  run.log.push(text);
  if (run.log.length > 7) run.log.shift();
}
export function floater(run, x, y, text, color) {
  run.floaters.push({ x, y, text, color, born: performance.now() });
}
