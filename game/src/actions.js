// Game flow: map travel, rooms, rewards, shop, rest, events.
import { TUNING } from './config.js';
import { makeCard, cardDef } from './cards.js';
import { startCombat, playCard, endTurn, usePotion, makeShop } from './combat.js';
import { gainGold, gainRelic, randomRelic, heal, log } from './state.js';
import { sfx, toggleMute } from './audio.js';

const EVENTS = [
  {
    title: '? THE WEEPING STATUE',
    body: 'A statue weeps molten gold. Its plinth reads: "Give, and be given."',
    choices: [
      { label: 'Offer 30 HP — gain a relic', apply(run) { run.hp -= 30; const r = randomRelic(run); if (r) gainRelic(run, r); return 'The statue sighs. A relic is yours.'; } },
      { label: 'Pry out the gold eyes (+80 gold)', apply(run) { gainGold(run, 80); return 'The eyes come free. Somewhere, something wakes.'; } },
      { label: 'Walk away', apply() { return 'You leave the statue to its grief.'; } },
    ],
  },
  {
    title: '? THE FORGE SPIRIT',
    body: 'A spirit of the old forge offers to reforge one card — for a price in blood.',
    choices: [
      { label: 'Lose 8 HP — upgrade a random card', apply(run) {
        run.hp -= 8;
        const pool = run.deck.filter((c) => !c.upgraded);
        if (pool.length) { const c = run.rng.pick(pool); c.upgraded = true; return `${cardDef(c).name} reforged (+)!`; }
        return 'Every card already gleams.';
      } },
      { label: 'Take 50 gold instead', apply(run) { gainGold(run, 50); return 'The spirit shrugs and pays.'; } },
    ],
  },
  {
    title: '? THE SUNKEN LIBRARY',
    body: 'Waterlogged tomes whisper card names. Reading one will change your deck forever.',
    choices: [
      { label: 'Read a tome — gain a random rare card', apply(run) {
        const rares = ['cataclysm', 'reaper', 'tempest', 'sanctuary', 'colossus', 'plague'];
        const id = run.rng.pick(rares); run.deck.push(makeCard(id));
        return `${cardDef(makeCard(id)).name} joins your deck!`;
      } },
      { label: 'Rest among the shelves — heal 15', apply(run) { heal(run, 15); return 'Quiet pages, mended wounds.'; } },
    ],
  },
];

export function enterNode(run, nodeId) {
  const node = run.map.byId[nodeId];
  if (!node) return;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  run.overlay = null;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
  } else if (node.type === 'shop') { node.visited = true; makeShop(run); }
  else if (node.type === 'rest') { node.visited = true; run.screen = 'rest'; }
  else if (node.type === 'treasure') { node.visited = true; run.screen = 'treasure'; }
  else if (node.type === 'event') {
    node.visited = true;
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  }
}

function toMap(run) {
  run.screen = 'map';
  run.combat = null; run.reward = null; run.shop = null; run.event = null;
  run.selectedCard = -1; run.message = '';
}

export function handleAction(run, action, data, restart) {
  switch (action) {
    case 'begin': run.screen = 'map'; sfx.turn(); break;
    case 'newrun': restart(); break;
    case 'deck': run.overlay = run.overlay === 'deck' ? null : 'deck'; break;
    case 'help': run.overlay = run.overlay === 'help' ? null : 'help'; break;
    case 'closedeck': run.overlay = null; break;
    case 'map': if (run.screen !== 'combat') run.screen = 'map'; else run.overlay = null; break;
    case 'mute': toggleMute(); break;
    case 'node': enterNode(run, data); break;
    case 'card': playCard(run, data); break;
    case 'target': if (run.selectedCard >= 0) playCard(run, run.selectedCard, data); break;
    case 'endturn': endTurn(run); break;
    case 'potion': usePotion(run); break;
    case 'reward':
      run.deck.push(makeCard(data));
      log(run, `${cardDef(makeCard(data)).name} added to your deck (${run.deck.length} cards).`);
      sfx.card(); toMap(run); break;
    case 'skipreward': log(run, 'Skipped the card — a lean deck draws better.'); toMap(run); break;
    case 'buy': {
      const entry = run.shop.cards[data];
      if (entry && !entry.sold && run.gold >= entry.price) {
        run.gold -= entry.price; entry.sold = true;
        run.deck.push(entry.card); sfx.gold();
        log(run, `Bought ${cardDef(entry.card).name}.`);
      } break;
    }
    case 'buyrelic':
      if (run.shop.relic && run.gold >= run.shop.relicPrice) {
        run.gold -= run.shop.relicPrice; run.shop.relicSold = true;
        gainRelic(run, run.shop.relic); sfx.gold();
      } break;
    case 'removecard': {
      if (!run.shop.removed && run.gold >= TUNING.removePrice && run.deck.length > 5) {
        run.gold -= TUNING.removePrice; run.shop.removed = true;
        // Remove the weakest starter card first — the classic deck-thinning move.
        const idx = run.deck.findIndex((c) => c.id === 'strike') >= 0
          ? run.deck.findIndex((c) => c.id === 'strike')
          : run.deck.findIndex((c) => c.id === 'guard');
        const removed = run.deck.splice(idx >= 0 ? idx : 0, 1)[0];
        log(run, `Removed ${cardDef(removed).name} from your deck.`);
        sfx.card();
      } break;
    }
    case 'buypotion':
      if (run.gold >= 40 && run.potions.length < 2) {
        run.gold -= 40; run.potions.push('heal'); sfx.gold();
        log(run, 'Bought a healing draught (P to drink).');
      } break;
    case 'leave': toMap(run); break;
    case 'restheal': {
      const h = heal(run, Math.round(run.maxHp * TUNING.restHealFraction));
      log(run, `Rested at the shrine (+${h} HP).`); toMap(run); break;
    }
    case 'restupgrade': {
      const pool = run.deck.filter((c) => !c.upgraded);
      if (pool.length) {
        const c = pool.slice().sort((a, b) => cardDef(b).cost - cardDef(a).cost)[0];
        c.upgraded = true;
        log(run, `${cardDef(c).name} upgraded (+)!`);
      }
      toMap(run); break;
    }
    case 'opencache': {
      const relic = randomRelic(run);
      const gold = gainGold(run, run.rng.int(25, 50));
      if (relic) gainRelic(run, relic);
      log(run, `Cache opened: +${gold} gold${relic ? ' and a relic' : ''}!`);
      sfx.gold(); toMap(run); break;
    }
    case 'eventchoice': {
      const choice = run.event.choices[data];
      const result = choice.apply(run);
      log(run, result);
      if (run.hp <= 0) { run.screen = 'gameover'; sfx.lose(); }
      else toMap(run);
      break;
    }
    default: break;
  }
}
