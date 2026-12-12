// Emberfall Reliquary — entry point: canvas, input, game loop.
import { W, H } from './config.js';
import { seedFromQuery } from './random.js';
import { createRun } from './state.js';
import { render, hits, setMouse } from './render.js';
import { handleAction } from './actions.js';
import { playCard, endTurn, usePotion } from './combat.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let run = createRun(seedFromQuery());
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(run, shot);

function restart() {
  run = createRun(Math.floor(Math.random() * 900000) + 100000);
  run.screen = 'map';
  window.__game = run;
}
window.__game = run;

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
canvas.addEventListener('mousemove', (e) => { const p = toGameCoords(e); setMouse(p.x, p.y); });
canvas.addEventListener('click', (e) => {
  const p = toGameCoords(e);
  // Topmost hit wins (later registrations draw on top).
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
      handleAction(run, h.action, h.data, restart);
      return;
    }
  }
  run.selectedCard = -1; run.message = '';
});
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') { e.preventDefault(); if (run.screen === 'combat') endTurn(run); }
  else if (e.key >= '1' && e.key <= '9' && run.screen === 'combat') playCard(run, Number(e.key) - 1);
  else if (e.key === 'm' || e.key === 'M') handleAction(run, 'map', null, restart);
  else if (e.key === 'd' || e.key === 'D') handleAction(run, 'deck', null, restart);
  else if (e.key === 'p' || e.key === 'P') usePotion(run);
  else if (e.key === 'n' || e.key === 'N') handleAction(run, 'mute', null, restart);
  else if (e.key === 'Escape') { run.overlay = null; run.selectedCard = -1; }
});

function frame(t) {
  render(ctx, run, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
