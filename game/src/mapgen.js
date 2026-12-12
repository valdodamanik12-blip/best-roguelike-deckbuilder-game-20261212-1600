// Branching room map: 12 rows of choices, then the boss. Every path ends the run.
import { TUNING } from './config.js';

export const NODE_META = {
  fight:    { icon: '⚔', label: 'Fight', color: '#e5484d' },
  elite:    { icon: '♛', label: 'Elite', color: '#f2b544' },
  shop:     { icon: '⚖', label: 'Shop', color: '#3fd0c9' },
  rest:     { icon: '🔥', label: 'Rest', color: '#7ed957' },
  treasure: { icon: '◆', label: 'Treasure', color: '#a678ff' },
  event:    { icon: '?', label: 'Mystery', color: '#f4e8d8' },
  boss:     { icon: '☠', label: 'BOSS', color: '#ff7a3c' },
};

export function generateMap(rng) {
  const rows = TUNING.mapRows, cols = TUNING.mapCols;
  const nodes = [];
  const byRow = [];
  for (let row = 0; row < rows; row++) {
    const rowNodes = [];
    const count = row === 0 ? 3 : rng.int(2, 4);
    const chosenCols = rng.shuffle([...Array(cols).keys()]).slice(0, count).sort((a, b) => a - b);
    for (const col of chosenCols) {
      let type;
      if (row === 0) type = 'fight';
      else if (row === 5) type = rng.chance(0.6) ? 'treasure' : 'event';
      else if (row === 3 && col === chosenCols[0]) type = 'shop'; // an early shop on every map
      else if (row === 8 && col === chosenCols[chosenCols.length - 1]) type = 'rest';
      else if (row === rows - 1) type = 'rest';
      else {
        const roll = rng.next();
        type = roll < 0.48 ? 'fight' : roll < 0.60 ? 'elite' : roll < 0.72 ? 'event'
          : roll < 0.84 ? 'shop' : roll < 0.93 ? 'rest' : 'treasure';
      }
      const node = {
        id: `r${row}c${col}`, row, col, type, next: [], visited: false,
        x: 300 + col * 150, y: 640 - row * 48,
      };
      rowNodes.push(node); nodes.push(node);
    }
    byRow.push(rowNodes);
  }
  const boss = { id: 'boss', row: rows, col: 2, type: 'boss', next: [], visited: false, x: 600, y: 640 - rows * 48 };
  nodes.push(boss);
  // Link each node to 1–2 nodes in the next row (nearest columns first).
  for (let row = 0; row < rows; row++) {
    const nextRow = row === rows - 1 ? [boss] : byRow[row + 1];
    for (const node of byRow[row]) {
      const sorted = nextRow.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // Guarantee every next-row node is reachable from somewhere.
    for (const target of nextRow) {
      if (!byRow[row].some((n) => n.next.includes(target.id))) {
        const nearest = byRow[row].slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])), startRow: byRow[0].map((n) => n.id) };
}

export function reachableIds(run) {
  if (!run.currentNodeId) return run.map.startRow.slice();
  const cur = run.map.byId[run.currentNodeId];
  return cur ? cur.next.slice() : [];
}
