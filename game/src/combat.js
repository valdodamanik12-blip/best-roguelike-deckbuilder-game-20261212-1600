// Turn-based combat: energy, hand, intents, statuses, rewards.
import { TUNING } from './config.js';
import { cardDef, makeCard, needsTarget, rewardPool } from './cards.js';
import { ENEMIES, encounterFor, intentText } from './enemies.js';
import { hasRelic, gainGold, gainRelic, randomRelic, heal, log, floater } from './state.js';
import { sfx } from './audio.js';

export function startCombat(run, node) {
  const ids = encounterFor(run.rng, node.type, run.floor);
  const enemies = ids.map((id, i) => {
    const def = ENEMIES[id];
    const hp = run.rng.int(def.hp[0], def.hp[1]) + Math.floor(run.floor / 4) * 2;
    return {
      id, def, name: def.name, shape: def.shape, hp, maxHp: hp, block: 0,
      poison: hasRelic(run, 'fang') ? 3 : 0, vuln: 0, weak: 0, strength: 0,
      moveIdx: run.rng.int(0, def.moves.length - 1), x: 0, y: 0, flash: 0,
    };
  });
  run.combat = {
    nodeType: node.type, enemies,
    drawPile: run.rng.shuffle(run.deck.slice()), hand: [], discard: [], exhaustPile: [],
    energy: TUNING.energy, maxEnergy: TUNING.energy, turn: 1,
    block: hasRelic(run, 'lantern') ? 6 : 0,
    strength: hasRelic(run, 'anchor') ? 1 : 0, dexterity: 0, thorns: 0,
    poison: 0, weak: 0, vuln: 0, retainBlock: false, bonusEnergy: 0,
    over: false,
  };
  run.screen = 'combat';
  run.selectedCard = -1;
  drawCards(run, TUNING.handSize + (hasRelic(run, 'quill') ? 1 : 0));
  if (hasRelic(run, 'bell')) run.combat.energy += 1;
  log(run, `${enemies.map((e) => e.name).join(' + ')} blocks the way!`);
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = run.rng.shuffle(c.discard); c.discard = [];
      log(run, 'Discard pile shuffled into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(run, enemy, raw) {
  const c = run.combat;
  let amount = raw + c.strength;
  if (c.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = performance.now();
  run.stats.damageDealt += dealt;
  if (dealt > run.stats.bestHit) run.stats.bestHit = dealt;
  if (enemy.hp <= 0 && dealt > 0) log(run, `${enemy.name} is slain!`);
  floater(run, enemy.x, enemy.y - 110, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? '#ffd166' : '#9ad1ff');
  if (dealt > 0) sfx.hit(); else sfx.block();
  return dealt;
}

function damagePlayer(run, raw, source) {
  const c = run.combat;
  let amount = raw;
  if (source && source.weak > 0) amount = Math.floor(amount * 0.75);
  if (c.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  run.shake = performance.now();
  floater(run, 215, 300, dealt > 0 ? `-${dealt} HP` : 'BLOCKED', dealt > 0 ? '#ff6b6b' : '#9ad1ff');
  if (dealt > 0) sfx.hurt(); else sfx.block();
  if (source && c.thorns > 0 && dealt >= 0) {
    source.hp -= c.thorns;
    floater(run, source.x, source.y - 80, `🌵-${c.thorns}`, '#7ed957');
  }
  return dealt;
}

export function livingEnemies(run) { return run.combat.enemies.filter((e) => e.hp > 0); }

export function playCard(run, handIndex, targetIdx = -1) {
  const c = run.combat;
  if (!c || c.over) return false;
  const card = c.hand[handIndex];
  if (!card) return false;
  const d = cardDef(card);
  if (d.cost > c.energy) { run.message = 'Not enough Energy!'; return false; }
  const living = livingEnemies(run);
  let target = living[targetIdx] || living[0];
  if (needsTarget(card) && living.length > 1 && targetIdx < 0) {
    run.selectedCard = handIndex;
    run.message = `Choose a target for ${d.name} →`;
    return false;
  }
  c.energy -= d.cost;
  c.hand.splice(handIndex, 1);
  run.selectedCard = -1;
  run.message = '';
  run.stats.cardsPlayed++;
  sfx.card();
  const targets = d.aoe ? living : (target ? [target] : []);
  if (d.selfDmg) { run.hp -= d.selfDmg; floater(run, 215, 320, `-${d.selfDmg} HP`, '#ff6b6b'); }
  if (d.block) { c.block += d.block + c.dexterity; floater(run, 215, 350, `⛨ +${d.block + c.dexterity}`, '#9ad1ff'); }
  if (d.strength) c.strength += d.strength;
  if (d.dexterity) c.dexterity += d.dexterity;
  if (d.thorns) c.thorns += d.thorns;
  if (d.energy) c.energy += d.energy;
  if (d.energyPerTurn) c.bonusEnergy += d.energyPerTurn;
  if (d.retainBlock) c.retainBlock = true;
  if (d.heal) { const h = heal(run, d.heal); floater(run, 215, 280, `+${h} HP`, '#7ed957'); }
  for (const e of targets) {
    if (d.poison) { e.poison += d.poison; floater(run, e.x, e.y - 130, `☠ +${d.poison}`, '#7ed957'); sfx.poison(); }
    if (d.vuln) e.vuln += d.vuln;
    if (d.weak) e.weak += d.weak;
    if (d.dmg) for (let h = 0; h < (d.hits || 1); h++) if (e.hp > 0) damageEnemy(run, e, d.dmg);
  }
  if (d.draw) drawCards(run, d.draw);
  log(run, `Played ${d.name}${card.upgraded ? '+' : ''}.`);
  if (d.type === 'Power' || d.exhaust) c.exhaustPile.push(card); else c.discard.push(card);
  checkCombatEnd(run);
  if (run.hp <= 0) endRun(run, false);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  sfx.turn();
  c.discard.push(...c.hand); c.hand = [];
  run.selectedCard = -1;
  // Enemies act on their shown intent.
  for (const e of livingEnemies(run)) {
    const move = e.def.moves[e.moveIdx % e.def.moves.length];
    log(run, `${e.name}: ${intentText(move, e.strength)}`);
    if (move.kind === 'attack') damagePlayer(run, move.amt + e.strength, e);
    else if (move.kind === 'multi') for (let h = 0; h < move.hits; h++) if (run.hp > 0) damagePlayer(run, move.amt + e.strength, e);
    else if (move.kind === 'block') e.block += move.amt;
    else if (move.kind === 'buff') e.strength += move.amt;
    else if (move.kind === 'debuff') { if (move.label.includes('Weak')) c.weak += move.amt; else c.vuln += move.amt; }
    else if (move.kind === 'poison') { c.poison += move.amt; floater(run, 215, 260, `☠ Poison ${move.amt}`, '#7ed957'); }
    e.moveIdx++;
    if (run.hp <= 0) { endRun(run, false); return; }
    if (e.hp <= 0) floater(run, e.x, e.y - 100, 'SLAIN', '#f2b544');
  }
  if (checkCombatEnd(run)) return;
  // Start of player turn: poison ticks, statuses decay, fresh hand.
  c.turn++; run.stats.turns++;
  if (c.poison > 0) { run.hp -= c.poison; floater(run, 215, 290, `☠ -${c.poison}`, '#7ed957'); c.poison--; }
  for (const e of livingEnemies(run)) {
    if (e.poison > 0) { e.hp -= e.poison; floater(run, e.x, e.y - 120, `☠ -${e.poison}`, '#7ed957'); e.poison--; }
    e.vuln = Math.max(0, e.vuln - 1); e.weak = Math.max(0, e.weak - 1); e.block = 0;
  }
  c.weak = Math.max(0, c.weak - 1); c.vuln = Math.max(0, c.vuln - 1);
  if (!c.retainBlock) c.block = 0;
  c.retainBlock = false;
  c.energy = c.maxEnergy + c.bonusEnergy;
  if (checkCombatEnd(run)) return;
  if (run.hp <= 0) { endRun(run, false); return; }
  drawCards(run, TUNING.handSize);
  log(run, `Turn ${c.turn} — your move.`);
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over || livingEnemies(run).length > 0) return false;
  c.over = true;
  const node = run.map.byId[run.currentNodeId];
  run.stats.fights++;
  if (c.nodeType === 'elite') run.stats.elites++;
  if (hasRelic(run, 'chalice')) heal(run, 4);
  if (c.nodeType === 'boss') { endRun(run, true); return true; }
  const gold = gainGold(run, c.nodeType === 'elite' ? run.rng.int(30, 45) : run.rng.int(12, 24));
  const relic = c.nodeType === 'elite' ? randomRelic(run) : null;
  if (relic) gainRelic(run, relic);
  run.reward = { gold, relic, cards: rewardPool(run.rng, 3), nodeType: c.nodeType };
  run.screen = 'reward';
  sfx.gold();
  log(run, `Victory! +${gold} gold. Choose a card.`);
  if (node) node.visited = true;
  return true;
}

export function endRun(run, won) {
  run.screen = won ? 'victory' : 'gameover';
  if (won) sfx.win(); else sfx.lose();
}

export function usePotion(run) {
  if (!run.potions.length || run.hp >= run.maxHp) return;
  run.potions.pop();
  const h = heal(run, 14);
  floater(run, 215, 280, `🧪 +${h} HP`, '#7ed957');
  log(run, `Drank a healing draught (+${h} HP).`);
}

export function makeShop(run) {
  const cards = rewardPool(run.rng, 5).map((id) => ({
    card: makeCard(id), sold: false,
    price: TUNING.shopCardPrice[cardDef(makeCard(id)).rarity] || 50,
  }));
  const relic = randomRelic(run);
  run.shop = { cards, relic, relicPrice: 150, relicSold: false, potionPrice: 40, removed: false };
  run.screen = 'shop';
}
