// All drawing: canvas scenes, cards, creatures, map, HUD.
// Layout rule: enemy name/HP/intent stay above the hand fan, always readable.
import { W, H, PAL, TITLE, SUBTITLE, TYPE_COLORS, RARITY_COLORS } from './config.js';
import { cardDef, cardText, RELICS } from './cards.js';
import { intentText } from './enemies.js';
import { NODE_META, reachableIds } from './mapgen.js';
import { livingEnemies } from './combat.js';

export const hits = [];
export let mouse = { x: -99, y: -99 };
export function setMouse(x, y) { mouse = { x, y }; }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size = 18, color = PAL.ink, align = 'left', bold = false) {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size, color, lh = 19) {
  ctx.font = `${size}px Georgia, serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) {
      text(ctx, line.trim(), x, yy, size, color, 'center'); line = ''; yy += lh;
    }
    line += w + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), x, yy, size, color, 'center');
  return yy;
}
export function button(ctx, x, y, w, h, label, action, data = null, opts = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = opts.disabled ? '#3a2c3a' : hover ? '#7a3b4f' : '#4a2438';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = opts.disabled ? '#5a4a5a' : PAL.gold; ctx.lineWidth = hover ? 3 : 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.disabled ? PAL.faint : PAL.ink, 'center', true);
  if (!opts.disabled) hits.push({ x, y, w, h, action, data });
}

function background(ctx, t, variant = 'combat') {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, PAL.bg1); g.addColorStop(0.55, PAL.bg2); g.addColorStop(1, '#140a18');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Reliquary arches
  ctx.strokeStyle = 'rgba(242,181,68,0.16)'; ctx.lineWidth = 10;
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 270;
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 230);
    ctx.quadraticCurveTo(x + 95, 90, x + 190, 230); ctx.lineTo(x + 190, 560); ctx.stroke();
  }
  // Stained-glass glow
  const rg = ctx.createRadialGradient(640, 210, 30, 640, 210, 430);
  rg.addColorStop(0, 'rgba(255,150,70,0.34)'); rg.addColorStop(1, 'rgba(255,150,70,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // Floor
  ctx.fillStyle = '#1d1024'; ctx.fillRect(0, 560, W, 160);
  ctx.strokeStyle = 'rgba(242,181,68,0.14)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 170 - 80, 720); ctx.lineTo(430 + i * 55, 560); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(W, 560); ctx.stroke();
  // Rising embers
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + ((t / 28) * (1 + (i % 3)))) % W;
    const y = H - ((i * 97 + t / (9 + (i % 5))) % H);
    ctx.fillStyle = i % 4 ? 'rgba(255,140,60,0.55)' : 'rgba(255,210,120,0.8)';
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, 7); ctx.fill();
  }
  if (variant === 'map') { ctx.fillStyle = 'rgba(10,6,16,0.45)'; ctx.fillRect(0, 0, W, H); }
}

function topBar(ctx, run) {
  ctx.fillStyle = 'rgba(14,8,20,0.92)'; ctx.fillRect(0, 0, W, 56);
  ctx.strokeStyle = PAL.panelEdge; ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(W, 56); ctx.stroke();
  text(ctx, '🧙 The Ember Keeper', 22, 29, 20, PAL.ink, 'left', true);
  // HP bar
  ctx.fillStyle = '#3a1620'; rr(ctx, 250, 16, 190, 24, 6); ctx.fill();
  ctx.fillStyle = PAL.blood; rr(ctx, 250, 16, Math.max(0, 190 * run.hp / run.maxHp), 24, 6); ctx.fill();
  text(ctx, `♥ ${Math.max(0, run.hp)} / ${run.maxHp}`, 345, 29, 17, '#fff', 'center', true);
  text(ctx, `🪙 ${run.gold}`, 478, 29, 19, PAL.gold, 'left', true);
  text(ctx, `Floor ${run.floor} / 13`, 565, 29, 18, PAL.dim, 'left', true);
  text(ctx, `Seed ${run.seed}`, 690, 29, 15, PAL.faint, 'left');
  run.relics.forEach((id, i) => text(ctx, RELICS[id].icon, 790 + i * 34, 29, 22, PAL.ink, 'center'));
  button(ctx, 1010, 10, 82, 36, `🂠 Deck ${run.deck.length}`, 'deck', null, { size: 15 });
  button(ctx, 1100, 10, 82, 36, '🗺 Map', 'map', null, { size: 15 });
  button(ctx, 1190, 10, 72, 36, '? Help', 'help', null, { size: 15 });
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const d = cardDef(card);
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  const lift = opts.lift ? -16 : hover && opts.hoverable ? -12 : 0;
  y += lift;
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = opts.dim ? '#b8a88f' : PAL.cardFace;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? PAL.gold : TYPE_COLORS[d.type];
  ctx.lineWidth = opts.selected ? 5 : 4; rr(ctx, x, y, w, h, 14); ctx.stroke();
  // Header
  ctx.fillStyle = TYPE_COLORS[d.type]; rr(ctx, x + 5, y + 5, w - 10, 34, 9); ctx.fill();
  text(ctx, d.name + (card.upgraded ? '+' : ''), x + w / 2 + 8, y + 23, w > 170 ? 19 : 16, '#fff', 'center', true);
  // Cost orb
  ctx.fillStyle = opts.unaffordable ? '#8a2f35' : '#f39c2c';
  ctx.beginPath(); ctx.arc(x + 22, y + 22, 19, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, String(d.cost), x + 22, y + 23, 22, '#fff', 'center', true);
  // Art window
  const ag = ctx.createLinearGradient(x, y + 46, x, y + 46 + h * 0.34);
  ag.addColorStop(0, '#3d1f33'); ag.addColorStop(1, '#7a2e35');
  ctx.fillStyle = ag; rr(ctx, x + 10, y + 46, w - 20, h * 0.34, 9); ctx.fill();
  text(ctx, d.icon, x + w / 2, y + 46 + h * 0.17, h * 0.24, '#ffd166', 'center');
  // Type + rarity
  text(ctx, `${d.type} · ${d.rarity}`, x + w / 2, y + 58 + h * 0.34, 14, '#6b4a63', 'center', true);
  ctx.fillStyle = RARITY_COLORS[d.rarity];
  ctx.beginPath(); ctx.arc(x + w - 20, y + 58 + h * 0.34, 7, 0, 7); ctx.fill();
  // Rules text
  let ty = y + 82 + h * 0.34;
  for (const line of cardText(card)) ty = wrap(ctx, line, x + w / 2, ty, w - 24, w > 170 ? 17 : 15, PAL.cardInk, 20) + 20;
  if (opts.keyHint) text(ctx, opts.keyHint, x + w - 16, y + h - 14, 14, '#8d7a68', 'center', true);
  ctx.restore();
  return { x, y, w, h };
}

function drawPlayer(ctx, run, t) {
  const c = run.combat;
  const bob = Math.sin(t / 480) * 4;
  const x = 215, y = 430 + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x, 552, 86, 17, 0, 0, 7); ctx.fill();
  // Cloak
  const g = ctx.createLinearGradient(x, y - 150, x, y + 120);
  g.addColorStop(0, '#5b2a6e'); g.addColorStop(1, '#24122e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y - 155);
  ctx.quadraticCurveTo(x + 78, y - 90, x + 66, y + 118);
  ctx.quadraticCurveTo(x, y + 92, x - 66, y + 118);
  ctx.quadraticCurveTo(x - 78, y - 90, x, y - 155); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.stroke();
  // Hood + face
  ctx.fillStyle = '#2a1830'; ctx.beginPath(); ctx.arc(x, y - 108, 42, 0, 7); ctx.fill();
  ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(x, y - 100, 27, 0, 7); ctx.fill();
  ctx.fillStyle = '#24122e';
  ctx.beginPath(); ctx.arc(x - 10, y - 104, 4, 0, 7); ctx.arc(x + 10, y - 104, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a4a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 90, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Ember lantern staff
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 58, y + 105); ctx.lineTo(x + 82, y - 118); ctx.stroke();
  const flick = 26 + Math.sin(t / 90) * 4;
  const lg = ctx.createRadialGradient(x + 86, y - 132, 2, x + 86, y - 132, flick * 2.2);
  lg.addColorStop(0, 'rgba(255,200,90,0.95)'); lg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + 86, y - 132, flick * 2.2, 0, 7); ctx.fill();
  text(ctx, '🏮', x + 86, y - 132, 34, PAL.ink, 'center');
  text(ctx, 'EMBER KEEPER', x, y + 138, 15, PAL.gold, 'center', true);
  if (c) {
    const badges = [];
    if (c.block) badges.push(`⛨ Block ${c.block}`);
    if (c.strength) badges.push(`▲ Str ${c.strength}`);
    if (c.dexterity) badges.push(`◆ Dex ${c.dexterity}`);
    if (c.thorns) badges.push(`🌵 Thorns ${c.thorns}`);
    if (c.poison) badges.push(`☠ Poison ${c.poison}`);
    if (c.weak) badges.push(`▼ Weak ${c.weak}`);
    if (c.vuln) badges.push(`▼ Vulnerable ${c.vuln}`);
    badges.forEach((b, i) => {
      ctx.fillStyle = 'rgba(14,8,20,0.85)'; rr(ctx, x - 92, y - 205 + i * 30, 184, 26, 8); ctx.fill();
      text(ctx, b, x, y - 191 + i * 30, 16, '#9ad1ff', 'center', true);
    });
  }
}

function drawCreature(ctx, e, t) {
  const { x, y } = e;
  const s = e.def.boss ? 1.45 : e.def.elite ? 1.2 : 1;
  const bob = Math.sin(t / 520 + x) * 5;
  const flash = performance.now() - e.flash < 160;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 118, 82, 15, 0, 0, 7); ctx.fill();
  const body = flash ? '#ffffff' : { cultist: '#6e2434', slime: '#3f9e4d', bat: '#4a2a6e', wraith: '#7fb3c8', spider: '#33222e', golem: '#7a6a55', knight: '#5a6270', serpent: '#c75b26', boss: '#8a2432' }[e.shape] || '#555';
  ctx.fillStyle = body; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  if (e.shape === 'slime') {
    ctx.beginPath(); ctx.ellipse(0, 55, 78, 62, 0, Math.PI, 0); ctx.quadraticCurveTo(60, 118, 0, 112);
    ctx.quadraticCurveTo(-60, 118, -78, 55); ctx.fill(); ctx.stroke();
  } else if (e.shape === 'bat') {
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 18, 10);
      ctx.quadraticCurveTo(dir * 105, -55, dir * 118, 25);
      ctx.quadraticCurveTo(dir * 72, 5, dir * 62, 48);
      ctx.quadraticCurveTo(dir * 34, 22, dir * 18, 55); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, 28, 42, 52, 0, 0, 7); ctx.fill(); ctx.stroke();
  } else if (e.shape === 'spider') {
    ctx.strokeStyle = body; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(dir * 34, 30 + i * 16);
      ctx.quadraticCurveTo(dir * 92, -12 + i * 26, dir * 104, 72 + i * 13); ctx.stroke();
    }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 52, 62, 54, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -2, 36, 0, 7); ctx.fill();
  } else if (e.shape === 'serpent') {
    ctx.strokeStyle = body; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-72, 104); ctx.quadraticCurveTo(58, 112, 30, 44);
    ctx.quadraticCurveTo(8, -8, 52, -42); ctx.stroke();
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(62, -48, 34, 25, 0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e5484d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(92, -42); ctx.lineTo(116, -34); ctx.moveTo(92, -42); ctx.lineTo(112, -52); ctx.stroke();
  } else if (e.shape === 'wraith') {
    ctx.globalAlpha = 0.88;
    ctx.beginPath(); ctx.moveTo(0, -92);
    ctx.quadraticCurveTo(64, -70, 56, 40);
    for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(44 - i * 22, 92 + (i % 2) * 26, 34 - i * 22, 52);
    ctx.quadraticCurveTo(-64, -70, 0, -92); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
  } else { // humanoid: cultist / golem / knight / boss
    ctx.beginPath(); ctx.moveTo(-52, 112); ctx.lineTo(-40, -28); ctx.quadraticCurveTo(0, -52, 40, -28);
    ctx.lineTo(52, 112); ctx.quadraticCurveTo(0, 92, -52, 112); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -62, 38, 0, 7); ctx.fill(); ctx.stroke();
    if (e.shape === 'boss' || e.shape === 'knight') {
      ctx.fillStyle = '#d9c9a8';
      for (const dir of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(dir * 26, -88); ctx.quadraticCurveTo(dir * 74, -118, dir * 66, -58);
        ctx.quadraticCurveTo(dir * 44, -76, dir * 30, -62); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#2b1c22'; rr(ctx, -34, -96, 68, 16, 5); ctx.fill();
      text(ctx, '◆ ◆ ◆', 0, -87, 13, PAL.gold, 'center');
    }
    if (e.shape === 'golem') {
      ctx.fillStyle = 'rgba(255,150,60,0.9)';
      ctx.beginPath(); ctx.arc(0, 18, 17 + Math.sin(t / 160) * 3, 0, 7); ctx.fill();
    }
    if (e.shape === 'cultist') text(ctx, '☠', 0, 22, 44, '#f4e8d8', 'center');
  }
  // Eyes
  ctx.fillStyle = flash ? '#e5484d' : '#ffd166';
  const ey = e.shape === 'slime' ? 34 : e.shape === 'spider' ? -8 : e.shape === 'serpent' ? -56 : -66;
  const ex = e.shape === 'serpent' ? 66 : 0;
  ctx.beginPath(); ctx.arc(ex - 15, ey, 6, 0, 7); ctx.arc(ex + 15, ey, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#1a0d14';
  ctx.beginPath(); ctx.arc(ex - 15, ey, 2.6, 0, 7); ctx.arc(ex + 15, ey, 2.6, 0, 7); ctx.fill();
  // Fangs / mouth
  ctx.fillStyle = '#fff';
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(ex + dir * 12 - 5, ey + 20); ctx.lineTo(ex + dir * 12 + 5, ey + 20);
    ctx.lineTo(ex + dir * 12, ey + 34); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawEnemy(ctx, run, e, idx, t) {
  const c = run.combat;
  const living = livingEnemies(run);
  const spread = living.length === 1 ? [880] : living.length === 2 ? [760, 1040] : [680, 880, 1080];
  e.x = spread[idx] ?? 880; e.y = e.def.boss ? 292 : 308;
  const move = e.def.moves[e.moveIdx % e.def.moves.length];
  // Intent bubble — the plan you must answer
  const label = `INTENT: ${intentText(move, e.strength)}`;
  ctx.font = '700 19px Georgia, serif';
  const w = Math.max(190, ctx.measureText(label).width + 34);
  ctx.fillStyle = move.kind === 'attack' || move.kind === 'multi' ? 'rgba(122,22,32,0.94)' : 'rgba(28,42,72,0.94)';
  rr(ctx, e.x - w / 2, e.y - 232, w, 42, 12); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(e.x - 12, e.y - 190); ctx.lineTo(e.x + 12, e.y - 190); ctx.lineTo(e.x, e.y - 168);
  ctx.closePath(); ctx.fillStyle = 'rgba(20,12,24,0.94)'; ctx.fill();
  text(ctx, label, e.x, e.y - 210, 19, '#fff', 'center', true);
  drawCreature(ctx, e, t);
  text(ctx, e.name, e.x, e.y + 152, e.def.boss ? 21 : 18, PAL.ink, 'center', true);
  // HP bar
  const bw = e.def.boss ? 300 : 210;
  ctx.fillStyle = '#2a0f16'; rr(ctx, e.x - bw / 2, e.y + 166, bw, 24, 7); ctx.fill();
  ctx.fillStyle = PAL.blood; rr(ctx, e.x - bw / 2, e.y + 166, Math.max(0, bw * e.hp / e.maxHp), 24, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke();
  text(ctx, `♥ ${Math.max(0, e.hp)} / ${e.maxHp}${e.block ? `   ⛨ ${e.block}` : ''}`, e.x, e.y + 179, 16, '#fff', 'center', true);
  const st = [];
  if (e.poison) st.push(`☠ Poison ${e.poison}`);
  if (e.vuln) st.push(`▼ Vulnerable ${e.vuln}`);
  if (e.weak) st.push(`▼ Weak ${e.weak}`);
  if (e.strength) st.push(`▲ Str ${e.strength}`);
  if (st.length) {
    ctx.fillStyle = 'rgba(14,8,20,0.85)';
    const label = st.join('   ');
    ctx.font = '700 16px Georgia, serif';
    const sw = ctx.measureText(label).width + 28;
    rr(ctx, e.x - sw / 2, e.y - 176, sw, 28, 9); ctx.fill();
    text(ctx, label, e.x, e.y - 161, 16, '#ffd166', 'center', true);
  }
  if (run.selectedCard >= 0) {
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]); rr(ctx, e.x - 105, e.y - 150, 210, 300, 18); ctx.stroke(); ctx.setLineDash([]);
    hits.push({ x: e.x - 105, y: e.y - 150, w: 210, h: 300, action: 'target', data: idx });
  }
  void c;
}

function drawCombat(ctx, run, t) {
  const c = run.combat;
  text(ctx, c.nodeType === 'boss' ? '☠ FINAL BOSS — end the run, or it ends you'
    : c.nodeType === 'elite' ? '♛ ELITE FIGHT — a relic awaits' : `⚔ Floor ${run.floor} — Turn ${c.turn}`,
  400, 84, 22, PAL.gold, 'center', true);
  drawPlayer(ctx, run, t);
  livingEnemies(run).forEach((e, i) => drawEnemy(ctx, run, e, i, t));
  // Combat log
  ctx.fillStyle = PAL.panel; rr(ctx, 18, 92, 330, 118, 12); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.stroke();
  run.log.slice(-4).forEach((line, i) => text(ctx, line.slice(0, 44), 32, 116 + i * 24, 15, i === 3 ? PAL.ink : PAL.dim));
  if (run.message) text(ctx, run.message, 640, 116, 22, PAL.gold, 'center', true);
  // Energy orb
  const eg = ctx.createRadialGradient(96, 600, 8, 96, 600, 62);
  eg.addColorStop(0, '#ffe29a'); eg.addColorStop(0.6, '#f39c2c'); eg.addColorStop(1, '#b3541e');
  ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(96, 600, 58, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, `${c.energy}/${c.maxEnergy + c.bonusEnergy}`, 96, 592, 34, '#fff', 'center', true);
  text(ctx, 'ENERGY', 96, 624, 15, '#fff', 'center', true);
  // Piles
  const pile = (x, label, count, icon) => {
    ctx.fillStyle = '#33203e'; rr(ctx, x, 648, 74, 58, 9); ctx.fill();
    ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, icon, x + 37, 668, 24, PAL.gold, 'center');
    text(ctx, `${label} ${count}`, x + 37, 694, 14, PAL.ink, 'center', true);
  };
  pile(176, 'DECK', c.drawPile.length, '🂠');
  pile(1030, 'DISCARD', c.discard.length, '🗑');
  if (run.potions.length) button(ctx, 18, 222, 158, 40, '🧪 Heal 14 [P]', 'potion', null, { size: 16 });
  button(ctx, 1052, 556, 196, 64, 'END TURN ▸', 'endturn', null, { size: 23 });
  text(ctx, '[Space]', 1150, 636, 14, PAL.faint, 'center');
  // Hand of cards, fanned
  const n = c.hand.length;
  const cw = 162, ch = 224;
  const totalW = n > 1 ? (n - 1) * 150 + cw : cw;
  const startX = 640 - totalW / 2;
  c.hand.forEach((card, i) => {
    const d = cardDef(card);
    const x = startX + i * 150, y = 486 + Math.abs(i - (n - 1) / 2) * 7;
    const rect = drawCard(ctx, card, x, y, cw, ch, {
      hoverable: true, selected: run.selectedCard === i,
      unaffordable: d.cost > c.energy, dim: d.cost > c.energy,
      keyHint: `[${i + 1}]`,
    });
    hits.push({ ...rect, action: 'card', data: i });
  });
  if (!n) text(ctx, 'Hand empty — end your turn.', 640, 600, 22, PAL.dim, 'center', true);
}

function drawMap(ctx, run, t) {
  text(ctx, '🗺 THE RELIQUARY — choose your path', 470, 84, 28, PAL.gold, 'center', true);
  text(ctx, 'Every road climbs to the Guardian. The boss ends the run.', 470, 112, 17, PAL.dim, 'center');
  const reach = reachableIds(run);
  // Edges
  for (const node of run.map.nodes) {
    for (const nid of node.next) {
      const target = run.map.byId[nid];
      const active = reach.includes(nid) && (!run.currentNodeId || node.id === run.currentNodeId);
      const walked = node.visited && target.visited;
      ctx.strokeStyle = active ? PAL.gold : walked ? '#7ed957' : 'rgba(200,170,140,0.32)';
      ctx.lineWidth = active ? 4 : 2;
      ctx.setLineDash(active ? [9, 6] : []);
      ctx.beginPath(); ctx.moveTo(node.x - 130, 652 - node.row * 41); ctx.lineTo(target.x - 130, 652 - target.row * 41); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const node of run.map.nodes) {
    const meta = NODE_META[node.type];
    const x = node.x - 130, y = 652 - node.row * 41;
    const isReach = reach.includes(node.id);
    const isCurrent = run.currentNodeId === node.id;
    const pulse = isReach ? 3 + Math.sin(t / 220) * 2 : 0;
    ctx.fillStyle = node.visited ? '#2e4a2e' : isReach ? '#5a2a3a' : '#241830';
    ctx.beginPath(); ctx.arc(x, y, (node.type === 'boss' ? 34 : 25) + pulse, 0, 7); ctx.fill();
    ctx.strokeStyle = isCurrent ? '#7ed957' : isReach ? PAL.gold : meta.color;
    ctx.lineWidth = isReach || isCurrent ? 4 : 2.5; ctx.stroke();
    text(ctx, meta.icon, x, y + 1, node.type === 'boss' ? 30 : 23, meta.color, 'center', true);
    if (node.type === 'boss') text(ctx, 'BOSS ☠', x + 78, y, 18, PAL.ember, 'left', true);
    if (isReach) hits.push({ x: x - 32, y: y - 32, w: 64, h: 64, action: 'node', data: node.id });
  }
  // Legend + run panel
  ctx.fillStyle = PAL.panel; rr(ctx, 880, 92, 368, 560, 16); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'ROOMS', 1064, 126, 22, PAL.gold, 'center', true);
  Object.entries(NODE_META).forEach(([key, meta], i) => {
    text(ctx, `${meta.icon}  ${meta.label}`, 930, 164 + i * 34, 19, meta.color, 'left', true);
    const desc = { fight: 'win gold + a card', elite: 'hard — win a relic', shop: 'buy cards, remove one', rest: 'heal or upgrade', treasure: 'free relic + gold', event: 'a strange choice', boss: 'win the run' }[key];
    text(ctx, desc, 1045, 164 + i * 34, 16, PAL.dim, 'left');
    void key;
  });
  text(ctx, `Deck: ${run.deck.length} cards   ·   Relics: ${run.relics.length}`, 1064, 428, 18, PAL.ink, 'center', true);
  run.relics.forEach((id, i) => text(ctx, `${RELICS[id].icon} ${RELICS[id].name}`, 1064, 462 + i * 28, 16, PAL.dim, 'center'));
  if (!run.relics.length) text(ctx, 'No relics yet — elites and treasure hold them.', 1064, 462, 15, PAL.faint, 'center');
  text(ctx, run.currentNodeId ? 'Glowing rooms are reachable. Click one.' : 'Click a glowing room to begin the descent.', 470, 700, 19, PAL.gold, 'center', true);
}

function panel(ctx, title, sub) {
  ctx.fillStyle = 'rgba(10,6,16,0.62)'; ctx.fillRect(0, 56, W, H - 56);
  text(ctx, title, 640, 118, 36, PAL.gold, 'center', true);
  if (sub) text(ctx, sub, 640, 156, 19, PAL.dim, 'center');
}

function drawReward(ctx, run) {
  const r = run.reward;
  panel(ctx, '✦ VICTORY — choose a card for your deck', `+${r.gold} gold${r.relic ? ` · Relic: ${RELICS[r.relic].icon} ${RELICS[r.relic].name}` : ''} · Deck ${run.deck.length} → ${run.deck.length + 1} cards`);
  r.cards.forEach((id, i) => {
    const rect = drawCard(ctx, { id, upgraded: false }, 300 + i * 250, 200, 210, 300, { hoverable: true });
    hits.push({ ...rect, action: 'reward', data: id });
  });
  button(ctx, 545, 548, 190, 54, 'Skip card', 'skipreward');
}

function drawShop(ctx, run) {
  const s = run.shop;
  panel(ctx, '⚖ THE SUNKEN BAZAAR', `You have 🪙 ${run.gold} — build the deck that beats the Guardian`);
  s.cards.forEach((entry, i) => {
    const x = 70 + i * 205;
    if (entry.sold) {
      ctx.fillStyle = 'rgba(20,12,24,0.8)'; rr(ctx, x, 196, 185, 262, 14); ctx.fill();
      text(ctx, 'SOLD', x + 92, 327, 26, PAL.faint, 'center', true);
    } else {
      const rect = drawCard(ctx, entry.card, x, 196, 185, 262, { hoverable: run.gold >= entry.price, dim: run.gold < entry.price });
      if (run.gold >= entry.price) hits.push({ ...rect, action: 'buy', data: i });
      button(ctx, x + 22, 470, 140, 42, `🪙 ${entry.price}`, 'buy', i, { disabled: run.gold < entry.price });
    }
  });
  if (s.relic && !s.relicSold) {
    button(ctx, 180, 548, 420, 56, `${RELICS[s.relic].icon} ${RELICS[s.relic].name} — 🪙 ${s.relicPrice}`, 'buyrelic', null,
      { disabled: run.gold < s.relicPrice, size: 18 });
    text(ctx, RELICS[s.relic].text, 390, 626, 16, PAL.dim, 'center');
  }
  button(ctx, 640, 548, 250, 56, s.removed ? 'Card removed ✓' : `✂ Remove a card — 🪙 75`, 'removecard', null,
    { disabled: s.removed || run.gold < 75, size: 17 });
  button(ctx, 930, 548, 190, 56, 'Leave ▸', 'leave');
  button(ctx, 640, 616, 250, 44, '🧪 Healing draught — 🪙 40', 'buypotion', null, { disabled: run.gold < 40 || run.potions.length >= 2, size: 16 });
}

function drawChoice(ctx, run) {
  if (run.screen === 'rest') {
    panel(ctx, '🔥 EMBER SHRINE — rest', `HP ${run.hp}/${run.maxHp} · choose one`);
    button(ctx, 300, 260, 300, 110, `♥ Heal ${Math.round(run.maxHp * 0.3)} HP`, 'restheal', null, { size: 24 });
    button(ctx, 680, 260, 300, 110, '⬆ Upgrade a card', 'restupgrade', null, { size: 24 });
    text(ctx, 'Upgrading makes a card permanently stronger (+).', 640, 430, 18, PAL.dim, 'center');
  } else if (run.screen === 'treasure') {
    panel(ctx, '◆ RELIQUARY CACHE', 'Something glitters in the dark…');
    button(ctx, 490, 280, 300, 90, 'Open the cache', 'opencache', null, { size: 24 });
  } else if (run.screen === 'event') {
    const ev = run.event;
    panel(ctx, ev.title, '');
    wrap(ctx, ev.body, 640, 210, 760, 20, PAL.ink, 28);
    ev.choices.forEach((choice, i) => {
      button(ctx, 390, 300 + i * 86, 500, 66, choice.label, 'eventchoice', i, { size: 19 });
    });
  }
}

function drawTitle(ctx, run, t) {
  drawPlayer(ctx, { ...run, combat: null }, t);
  // Preview enemy silhouettes
  drawCreature(ctx, { x: 1020, y: 350, shape: 'boss', def: { boss: true }, flash: 0 }, t);
  text(ctx, TITLE, 640, 150, 58, PAL.gold, 'center', true);
  text(ctx, SUBTITLE, 640, 202, 24, PAL.dim, 'center');
  const lines = [
    '🂠 Build a deck from card rewards after every fight',
    '⚡ Spend Energy each turn — read enemy INTENT before it hits',
    '🗺 Climb a branching map of fights, elites, shops and shrines',
    '☠ Slay the Reliquary Guardian to end the run',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 272 + i * 40, 21, PAL.ink, 'center'));
  button(ctx, 490, 462, 300, 68, '▶  BEGIN THE RUN', 'begin', null, { size: 26 });
  text(ctx, 'Mouse or keys 1–9 play cards · Space ends turn · M map · D deck', 640, 570, 17, PAL.faint, 'center');
  text(ctx, `Seed ${run.seed} — same seed, same reliquary`, 640, 602, 15, PAL.faint, 'center');
}

function drawEnd(ctx, run, won) {
  panel(ctx, won ? '🏆 THE RELIQUARY IS YOURS' : '💀 THE EMBER DIES',
    won ? 'The Guardian crumbles. The deck you built carried you home.'
      : `You fell on floor ${run.floor}. The reliquary keeps your cards.`);
  const s = run.stats;
  const rows = [
    ['Floors climbed', run.floor], ['Fights won', s.fights], ['Elites slain', s.elites],
    ['Cards played', s.cardsPlayed], ['Damage dealt', s.damageDealt],
    ['Gold earned', s.goldEarned], ['Final deck', `${run.deck.length} cards`], ['Relics', run.relics.length],
  ];
  rows.forEach(([k, v], i) => {
    const x = 400 + (i % 2) * 330, y = 250 + Math.floor(i / 2) * 56;
    text(ctx, k, x, y, 19, PAL.dim, 'left');
    text(ctx, String(v), x + 240, y, 21, PAL.ink, 'right', true);
  });
  button(ctx, 490, 520, 300, 64, '↻  NEW RUN', 'newrun', null, { size: 24 });
}

function drawDeckOverlay(ctx, run) {
  ctx.fillStyle = 'rgba(8,5,14,0.94)'; ctx.fillRect(0, 56, W, H - 56);
  text(ctx, `🂠 YOUR DECK — ${run.deck.length} cards`, 640, 96, 30, PAL.gold, 'center', true);
  const sorted = run.deck.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  sorted.slice(0, 24).forEach((card, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    drawCard(ctx, card, 52 + col * 150, 130 + row * 182, 140, 172, {});
  });
  if (sorted.length > 24) text(ctx, `…and ${sorted.length - 24} more`, 640, 690, 17, PAL.dim, 'center');
  button(ctx, 1090, 76, 150, 44, '✕ Close', 'closedeck');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(8,5,14,0.94)'; ctx.fillRect(0, 56, W, H - 56);
  text(ctx, '? HOW TO PLAY', 640, 104, 32, PAL.gold, 'center', true);
  const lines = [
    'Each turn you draw 5 cards and gain 3 Energy. Cards cost Energy (orange orb).',
    'Click a card to play it. Attack cards ask you to click an enemy target.',
    'Enemies telegraph their INTENT — block, kill, or weaken them before it lands.',
    'Block absorbs damage but fades at the start of your turn.',
    'Poison ticks every turn. Vulnerable = +50% damage taken. Weak = −25% damage dealt.',
    'After each fight, add 1 of 3 cards to your deck — or skip to stay lean.',
    'Climb the map: elites drop relics, shops sell cards, shrines heal or upgrade.',
    'Beat the Guardian on floor 13 to win. Death ends the run — roguelike rules!',
    'Keys: 1–9 play card · Space end turn · M map · D deck · P potion',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 170 + i * 46, 20, PAL.ink, 'center'));
  button(ctx, 1090, 76, 150, 44, '✕ Close', 'closedeck');
}

export function render(ctx, run, t) {
  hits.length = 0;
  ctx.save();
  if (performance.now() - run.shake < 220) {
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
  }
  background(ctx, t, run.screen === 'map' ? 'map' : 'combat');
  if (run.screen === 'title') drawTitle(ctx, run, t);
  else if (run.screen === 'map') { drawMap(ctx, run, t); }
  else if (run.screen === 'combat') drawCombat(ctx, run, t);
  else if (run.screen === 'reward') { drawCombatBackdrop(ctx, run, t); drawReward(ctx, run); }
  else if (run.screen === 'shop') drawShop(ctx, run);
  else if (['rest', 'event', 'treasure'].includes(run.screen)) drawChoice(ctx, run);
  else if (run.screen === 'victory') drawEnd(ctx, run, true);
  else if (run.screen === 'gameover') drawEnd(ctx, run, false);
  if (run.screen !== 'title') topBar(ctx, run);
  if (run.overlay === 'deck') drawDeckOverlay(ctx, run);
  if (run.overlay === 'help') drawHelp(ctx);
  // Floating combat numbers
  const now = performance.now();
  run.floaters = run.floaters.filter((f) => now - f.born < 1300);
  for (const f of run.floaters) {
    const age = (now - f.born) / 1300;
    ctx.globalAlpha = 1 - age;
    text(ctx, f.text, f.x, f.y - age * 56, 27, f.color, 'center', true);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawCombatBackdrop(ctx, run, t) {
  drawPlayer(ctx, run, t);
}
