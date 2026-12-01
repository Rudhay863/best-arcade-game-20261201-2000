// Starfall Harvest — canvas drawing, the whole look of the night orchard.
// One clear job: turn world state into pixels. HUD, sky, hills, basket, falling
// pieces, particles, title and game-over screens are all drawn here, in code.

import { TOKENS, TUNE, VIEW } from './config.js';

const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";
const DISPLAY = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, TOKENS.skyTop);
  g.addColorStop(0.55, TOKENS.skyMid);
  g.addColorStop(1, TOKENS.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Stars, fixed by a cheap hash so they never twinkle out of place.
  ctx.fillStyle = '#f6ead2';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 137.5) % VIEW.width;
    const sy = (i * 89.3) % 380;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(world.time * 0.9 + i));
    ctx.globalAlpha = 0.25 + 0.6 * tw;
    const r = i % 7 === 0 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A big low moon, the orchard's lamp.
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(815, 108, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2d894';
  ctx.beginPath();
  ctx.arc(800, 96, 9, 0, Math.PI * 2);
  ctx.arc(830, 122, 6, 0, Math.PI * 2);
  ctx.arc(822, 88, 4, 0, Math.PI * 2);
  ctx.fill();

  // Fireflies.
  for (const fly of world.fireflies) {
    const glow = 0.5 + 0.5 * Math.sin(fly.phase * 2);
    ctx.globalAlpha = 0.25 + 0.6 * glow;
    ctx.fillStyle = TOKENS.firefly;
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Rolling hills and the orchard floor.
  ctx.fillStyle = TOKENS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(240, 420, 480, 462);
  ctx.quadraticCurveTo(720, 500, 960, 452);
  ctx.lineTo(960, VIEW.groundY);
  ctx.lineTo(0, VIEW.groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = TOKENS.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(300, 480, 620, 516);
  ctx.quadraticCurveTo(820, 540, 960, 508);
  ctx.lineTo(960, VIEW.groundY);
  ctx.lineTo(0, VIEW.groundY);
  ctx.closePath();
  ctx.fill();
  // Orchard trees silhouetted on the far hill: depth without clutter.
  ctx.fillStyle = '#0c2a20';
  const trees = [[90, 478, 26], [210, 452, 32], [700, 470, 28], [880, 458, 34], [420, 446, 22]];
  for (const [tx, ty, tr] of trees) {
    ctx.fillRect(tx - 2, ty, 4, 26);
    ctx.beginPath();
    ctx.arc(tx, ty - 6, tr, 0, Math.PI * 2);
    ctx.arc(tx - tr * 0.6, ty + 4, tr * 0.6, 0, Math.PI * 2);
    ctx.arc(tx + tr * 0.6, ty + 4, tr * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = TOKENS.ground;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = TOKENS.groundLine;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 3);
}

function drawSeed(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(Math.sin(item.spin) * 0.35);
  // Four-point star: the seed itself.
  ctx.fillStyle = TOKENS.seed;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? 15 : 6;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = TOKENS.seedCore;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBerry(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(Math.sin(item.spin) * 0.2);
  ctx.fillStyle = TOKENS.berry;
  ctx.beginPath();
  ctx.arc(-4, 0, 8, 0, Math.PI * 2);
  ctx.arc(4, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(0, 18, 11, 2);
  ctx.quadraticCurveTo(0, 10, -11, 2);
  ctx.fill();
  ctx.fillStyle = TOKENS.berryCore;
  ctx.beginPath();
  ctx.arc(-3, -3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d8a6a';
  ctx.fillRect(-1.5, -13, 3, 6);
  ctx.restore();
}

function drawEmber(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.spin);
  ctx.fillStyle = TOKENS.ember;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.quadraticCurveTo(11, -2, 9, 6);
  ctx.quadraticCurveTo(5, 13, 0, 14);
  ctx.quadraticCurveTo(-5, 13, -9, 6);
  ctx.quadraticCurveTo(-11, -2, 0, -15);
  ctx.fill();
  ctx.fillStyle = TOKENS.emberCore;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(5, 0, 4, 5);
  ctx.quadraticCurveTo(2, 9, 0, 9);
  ctx.quadraticCurveTo(-2, 9, -4, 5);
  ctx.quadraticCurveTo(-5, 0, 0, -6);
  ctx.fill();
  ctx.restore();
}

function drawComet(ctx, item) {
  // A real comet: a glowing trail of fading embers behind a starburst head.
  ctx.save();
  ctx.translate(item.x, item.y);
  for (let i = 5; i >= 1; i--) {
    ctx.globalAlpha = 0.12 + 0.1 * (6 - i) / 5;
    ctx.fillStyle = TOKENS.comet;
    ctx.beginPath();
    ctx.arc(-i * 7, -i * 9, 9 - i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = TOKENS.comet;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? 14 : 5;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFloatingTexts(ctx, world) {
  ctx.textAlign = 'center';
  for (const text of world.floatingTexts) {
    const frac = text.age / text.life;
    ctx.globalAlpha = Math.max(0, 1 - frac);
    ctx.font = `800 ${text.text.startsWith('STREAK') ? 22 : 19}px ${DISPLAY}`;
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, text.x, text.y - frac * 44);
  }
  ctx.globalAlpha = 1;
}

function drawFalling(ctx, world) {
  for (const item of world.falling) {
    if (item.kind === 'seed') drawSeed(ctx, item);
    else if (item.kind === 'berry') drawBerry(ctx, item);
    else if (item.kind === 'ember') drawEmber(ctx, item);
    else drawComet(ctx, item);
  }
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawFloatingTexts(ctx, world);
}

function drawBasket(ctx, world) {
  const x = world.basketX;
  const y = VIEW.basketY;
  const w = TUNE.basketWidth;
  const h = TUNE.basketHeight;
  ctx.save();
  if (world.dashing) {
    ctx.shadowColor = TOKENS.seed;
    ctx.shadowBlur = 18;
  }
  // Woven body: trapezoid with weave lines.
  ctx.fillStyle = TOKENS.basket;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h);
  ctx.lineTo(x + w / 2, y - h);
  ctx.lineTo(x + w / 2 - 14, y);
  ctx.lineTo(x - w / 2 + 14, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = TOKENS.basketDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const yy = y - h + (i * h) / 4;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 4, yy);
    ctx.lineTo(x + w / 2 - 4, yy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - w / 4, y - h);
  ctx.lineTo(x - w / 4 + 6, y);
  ctx.moveTo(x + w / 4, y - h);
  ctx.lineTo(x + w / 4 - 6, y);
  ctx.stroke();
  // Rim and Pip the firefly gardener riding on top.
  ctx.fillStyle = TOKENS.basketRim;
  roundRect(ctx, x - w / 2 - 4, y - h - 6, w + 8, 10, 5);
  ctx.fill();
  const bob = Math.sin(world.time * 3) * 2;
  ctx.fillStyle = '#20241c';
  ctx.beginPath();
  ctx.arc(x, y - h - 20 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = TOKENS.firefly;
  ctx.beginPath();
  ctx.arc(x, y - h - 14 + bob, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20241c';
  ctx.beginPath();
  ctx.arc(x - 3.5, y - h - 22 + bob, 1.6, 0, Math.PI * 2);
  ctx.arc(x + 3.5, y - h - 22 + bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Dash cooldown pip under the basket.
  if (world.dashCooldown > 0) {
    const frac = 1 - world.dashCooldown / TUNE.dashCooldown;
    ctx.fillStyle = 'rgba(246,234,210,0.25)';
    roundRect(ctx, x - 26, y + 8, 52, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = TOKENS.seed;
    roundRect(ctx, x - 26, y + 8, 52 * frac, 5, 2.5);
    ctx.fill();
  }
}

function drawLives(ctx, world) {
  // Lives counted in the top-left corner as little baskets.
  const label = 'LIVES';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(label, 24, 34);
  for (let i = 0; i < TUNE.lives; i++) {
    const bx = 78 + i * 34;
    const by = 26;
    ctx.globalAlpha = i < world.lives ? 1 : 0.22;
    ctx.fillStyle = TOKENS.basketRim;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by);
    ctx.lineTo(bx + 11, by);
    ctx.lineTo(bx + 7, by + 9);
    ctx.lineTo(bx - 7, by + 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = TOKENS.basketDark;
    ctx.fillRect(bx - 11, by - 2, 22, 3);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  // Score across the top, centred and biggest; round top-right.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.fillText('SCORE', VIEW.width / 2, 30);
  ctx.font = `800 40px ${DISPLAY}`;
  ctx.fillStyle = TOKENS.text;
  ctx.fillText(String(world.score), VIEW.width / 2, 66);
  if (world.combo >= 2) {
    ctx.font = `800 18px ${DISPLAY}`;
    ctx.fillStyle = TOKENS.seed;
    ctx.fillText(`COMBO x${(1 + Math.min(world.combo - 1, 8) * 0.5).toFixed(1)}  (${world.combo} in a row)`, VIEW.width / 2, 92);
  }
  // Round progress: catches left until the next round, as a thin bar under the score.
  const progress = world.roundCaught / TUNE.seedsPerRound;
  ctx.fillStyle = 'rgba(246,234,210,0.22)';
  roundRect(ctx, VIEW.width / 2 - 70, 100, 140, 6, 3);
  ctx.fill();
  ctx.fillStyle = TOKENS.seed;
  roundRect(ctx, VIEW.width / 2 - 70, 100, 140 * progress, 6, 3);
  ctx.fill();
  ctx.font = `400 11px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.textAlign = 'center';
  ctx.fillText(`${world.roundCaught}/${TUNE.seedsPerRound} to round ${world.round + 1}`, VIEW.width / 2, 122);
  drawLives(ctx, world);
  ctx.textAlign = 'right';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.fillText('ROUND', VIEW.width - 24, 34);
  ctx.font = `800 34px ${DISPLAY}`;
  ctx.fillStyle = TOKENS.text;
  ctx.fillText(String(world.round), VIEW.width - 24, 66);
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.fillText(`BEST ${world.best}`, VIEW.width - 24, 88);

  if (world.messageTimer > 0 && world.message) {
    ctx.globalAlpha = Math.min(1, world.messageTimer);
    ctx.textAlign = 'center';
    ctx.font = `800 24px ${DISPLAY}`;
    ctx.fillStyle = TOKENS.seed;
    ctx.fillText(world.message, VIEW.width / 2, 150);
    ctx.globalAlpha = 1;
  }
  if (world.screen === 'playing') {
    ctx.textAlign = 'center';
    ctx.font = `400 13px ${FONT}`;
    ctx.fillStyle = TOKENS.textDim;
    ctx.fillText('Move: mouse or arrow keys   •   Dash: Space (shatters embers)   •   M: mute', VIEW.width / 2, VIEW.height - 12);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10, 31, 26, 0.82)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = TOKENS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(8, 24, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 180, 96, 600, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = TOKENS.seed;
  ctx.font = `800 15px ${FONT}`;
  ctx.fillText('A NIGHT-ORCHARD ARCADE GAME', VIEW.width / 2, 138);
  ctx.fillStyle = TOKENS.text;
  ctx.font = `800 58px ${DISPLAY}`;
  ctx.fillText('STARFALL', VIEW.width / 2, 202);
  ctx.fillText('HARVEST', VIEW.width / 2, 262);
  ctx.font = `400 19px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.fillText('Pip the firefly needs your basket. Catch the falling', VIEW.width / 2, 306);
  ctx.fillText('star-seeds, dodge the embers, chain combos for big scores.', VIEW.width / 2, 332);
  ctx.font = `700 17px ${FONT}`;
  ctx.fillStyle = TOKENS.text;
  ctx.fillText('Move: mouse or arrow keys  •  Dash: Space', VIEW.width / 2, 372);
  ctx.fillStyle = TOKENS.seed;
  roundRect(ctx, VIEW.width / 2 - 130, 398, 260, 52, 12);
  ctx.fill();
  ctx.fillStyle = TOKENS.ink;
  ctx.font = `800 22px ${DISPLAY}`;
  ctx.fillText('START HARVEST', VIEW.width / 2, 432);
  ctx.font = `400 14px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.fillText('Seeds 10  •  Moonberries 25  •  Golden comets 50  •  3 lives', VIEW.width / 2, 476);
  if (world.best > 0) {
    ctx.fillStyle = TOKENS.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText(`Best score so far: ${world.best}`, VIEW.width / 2, 120);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(8, 24, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 210, 110, 540, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = TOKENS.danger;
  ctx.font = `800 44px ${DISPLAY}`;
  ctx.fillText('GAME OVER', VIEW.width / 2, 178);
  ctx.fillStyle = TOKENS.textDim;
  ctx.font = `400 17px ${FONT}`;
  ctx.fillText('The orchard goes quiet. Pip hangs up the basket.', VIEW.width / 2, 210);
  ctx.fillStyle = TOKENS.textDim;
  ctx.font = `700 14px ${FONT}`;
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 258);
  ctx.fillStyle = TOKENS.text;
  ctx.font = `800 64px ${DISPLAY}`;
  ctx.fillText(String(world.score), VIEW.width / 2, 326);
  ctx.font = `400 17px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.fillText(`Round ${world.round}  •  ${world.caught} seeds caught  •  Best combo ${world.bestCombo}`, VIEW.width / 2, 362);
  ctx.fillStyle = world.score >= world.best && world.score > 0 ? TOKENS.good : TOKENS.textDim;
  ctx.font = `700 16px ${FONT}`;
  ctx.fillText(world.score >= world.best && world.score > 0 ? 'A new best harvest!' : `Best harvest: ${world.best}`, VIEW.width / 2, 392);
  ctx.fillStyle = TOKENS.seed;
  roundRect(ctx, VIEW.width / 2 - 130, 414, 260, 52, 12);
  ctx.fill();
  ctx.fillStyle = TOKENS.ink;
  ctx.font = `800 20px ${DISPLAY}`;
  ctx.fillText('PLAY AGAIN', VIEW.width / 2, 448);
  ctx.font = `400 14px ${FONT}`;
  ctx.fillStyle = TOKENS.textDim;
  ctx.fillText('Press Enter or click to restart', VIEW.width / 2, 486);
}

export function renderWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const mag = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawSky(ctx, world);
  drawFalling(ctx, world);
  drawBasket(ctx, world);
  drawHud(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'over') drawGameOver(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 90, 60, ${world.flash * 0.5})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  ctx.restore();
}
