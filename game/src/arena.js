// Ember Clash — the stage: a dusk sky over twin peaks, a torii gate and a
// stone floor, all drawn with canvas shapes. One clear job: paint the
// background behind the fighters, never fighting the sprites for attention.

import { ARENA, COLOURS } from './config.js';

function ridge(ctx, baseY, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, ARENA.height);
  ctx.lineTo(0, baseY);
  let x = 0;
  let i = 0;
  while (x < ARENA.width) {
    const w = 120 + ((seed * (i + 3)) % 90);
    const h = baseY - amp * (0.4 + ((seed * (i + 7)) % 60) / 100);
    ctx.lineTo(x + w / 2, h);
    ctx.lineTo(x + w, baseY);
    x += w;
    i++;
  }
  ctx.lineTo(ARENA.width, ARENA.height);
  ctx.closePath();
  ctx.fill();
}

function torii(ctx, cx, baseY, scale) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a83226';
  // Two pillars.
  ctx.fillRect(-52, -150, 14, 150);
  ctx.fillRect(38, -150, 14, 150);
  // Top lintel and second beam, gently curved by two stacked bars.
  ctx.fillRect(-70, -168, 140, 14);
  ctx.fillRect(-62, -164, 124, 6);
  ctx.fillStyle = '#7e2118';
  ctx.fillRect(-58, -140, 116, 10);
  // Centre plaque.
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-12, -142, 24, 18);
  ctx.restore();
}

function lantern(ctx, x, y, t) {
  const sway = Math.sin(t / 38 + x) * 3;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.strokeStyle = '#2e1a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, -8);
  ctx.stroke();
  ctx.fillStyle = '#ff9e4f';
  ctx.beginPath();
  ctx.ellipse(0, 8, 13, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(0, 8, 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a83226';
  ctx.fillRect(-13, -12, 26, 5);
  ctx.fillRect(-13, 24, 26, 5);
  ctx.restore();
}

export function drawArena(ctx, t) {
  // Dusk gradient sky.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.floorY);
  sky.addColorStop(0, COLOURS.skyTop);
  sky.addColorStop(0.55, COLOURS.skyMid);
  sky.addColorStop(1, COLOURS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.floorY + 2);

  // Low sun with a soft halo.
  const halo = ctx.createRadialGradient(700, 150, 10, 700, 150, 130);
  halo.addColorStop(0, 'rgba(255, 209, 102, 0.85)');
  halo.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(560, 10, 280, 280);
  ctx.fillStyle = COLOURS.sun;
  ctx.beginPath();
  ctx.arc(700, 150, 46, 0, Math.PI * 2);
  ctx.fill();

  // Drifting embers in the air.
  ctx.fillStyle = 'rgba(255, 180, 90, 0.7)';
  for (let i = 0; i < 26; i++) {
    const px = (i * 173 + t * 0.35) % ARENA.width;
    const py = 60 + ((i * 97) % 300) - ((t * 0.22 + i * 40) % 90);
    ctx.fillRect(px, py, 2.5, 2.5);
  }

  ridge(ctx, 330, 90, COLOURS.mountainFar, 31);
  ridge(ctx, 390, 70, COLOURS.mountainNear, 57);
  torii(ctx, 480, 452, 1.05);
  lantern(ctx, 90, 300, t);
  lantern(ctx, 872, 300, t);

  // Stone floor with a glowing centre line.
  const floor = ctx.createLinearGradient(0, ARENA.floorY, 0, ARENA.height);
  floor.addColorStop(0, '#4a2f3c');
  floor.addColorStop(1, '#241120');
  ctx.fillStyle = floor;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
  ctx.fillStyle = COLOURS.floorLine;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, 3);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.18)';
  for (let x = 24; x < ARENA.width; x += 96) {
    ctx.fillRect(x, ARENA.floorY + 18, 48, 3);
  }
}
