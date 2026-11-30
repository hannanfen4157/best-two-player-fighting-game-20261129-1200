// Ember Clash — rendering: the fighters (vector-drawn fox and wolf,
// distinct in silhouette and colour), hit sparks, the HUD and the banners.
// One clear job: paint one frame of the match from the match state.

import { ARENA, COLOURS, MOVES } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFighter(ctx, f, t) {
  const d = f.def;
  const dir = f.facing;
  const bob = f.state === 'walk' ? Math.sin(f.walkPhase) * 3 : Math.sin(t / 22) * 1.5;
  const crouch = f.state === 'crouch' || (f.state === 'block' && f.crouching) ? 26 : 0;
  const hScale = crouch ? 0.78 : 1;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(dir, 1);
  if (f.state === 'ko') {
    // Flat on the floor, feet up.
    ctx.translate(0, -12);
    ctx.rotate(-Math.PI / 2 * 0.94);
    ctx.translate(0, 0);
  }
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = f.flash > 0;
  const body = flash ? '#ffffff' : d.body;
  const belly = flash ? '#ffffff' : d.belly;
  const dark = flash ? '#dddddd' : d.dark;

  ctx.translate(0, -bob * 0.4);
  ctx.scale(1, hScale);

  // Tail: fox bushy and raised, wolf long and low.
  ctx.fillStyle = body;
  ctx.beginPath();
  if (d.id === 'ember') {
    ctx.moveTo(-22, -58);
    ctx.quadraticCurveTo(-58, -78, -52, -34);
    ctx.quadraticCurveTo(-40, -44, -24, -34);
  } else {
    ctx.moveTo(-22, -40);
    ctx.quadraticCurveTo(-62, -34, -56, -8);
    ctx.quadraticCurveTo(-38, -16, -24, -18);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(-38, d.id === 'ember' ? -52 : -26, 9, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Legs: a walk cycle, or planted when still.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 8 : 0;
  ctx.fillStyle = dark;
  ctx.fillRect(-14 + step, -34, 10, 34);
  ctx.fillRect(4 - step, -34, 10, 34);
  ctx.fillStyle = belly;
  ctx.fillRect(-14 + step, -6, 10, 6);
  ctx.fillRect(4 - step, -6, 10, 6);

  // Body.
  ctx.fillStyle = body;
  rr(ctx, -24, -88, 48, 58, 14);
  ctx.fill();
  ctx.fillStyle = belly;
  rr(ctx, -14, -82, 28, 44, 10);
  ctx.fill();

  // Attacking arm: jab snaps out, heavy kick swings the leg up, sweep low.
  const m = f.move ? MOVES[f.move] : null;
  const winding = f.state === 'attack' && m && f.moveT < m.startup;
  const striking = f.state === 'attack' && m && f.moveT >= m.startup && f.moveT < m.startup + m.active;
  ctx.fillStyle = body;
  if (f.move === 'heavy' && (winding || striking)) {
    // Heavy kick: rear leg extended.
    const ext = striking ? 78 : 46;
    ctx.save();
    ctx.translate(10, -40);
    ctx.rotate(striking ? -0.5 : 0.5);
    ctx.fillRect(0, -7, ext, 14);
    ctx.fillStyle = belly;
    ctx.fillRect(ext - 12, -7, 12, 14);
    ctx.restore();
  } else if (f.move === 'sweep' && (winding || striking)) {
    const ext = striking ? 66 : 40;
    ctx.fillRect(6, -14, ext, 11);
  } else {
    // Guard / punch arm.
    const reach = f.move === 'jab' && striking ? 46 : f.move === 'jab' && winding ? 26 : 16;
    const armY = f.state === 'block' ? -72 : -62;
    ctx.fillRect(8, armY, reach, 11);
    ctx.fillStyle = belly;
    ctx.fillRect(8 + reach - 9, armY, 9, 11);
    // Rear arm stays tucked.
    ctx.fillStyle = dark;
    ctx.fillRect(-20, -66, 12, 10);
  }

  // Head with ears: fox tall and pointed, wolf broad with a snout.
  ctx.fillStyle = body;
  if (d.id === 'ember') {
    ctx.beginPath();
    ctx.moveTo(-16, -96);
    ctx.lineTo(-20, -124);
    ctx.lineTo(-4, -102);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -98);
    ctx.lineTo(18, -126);
    ctx.lineTo(26, -100);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.moveTo(-14, -98);
    ctx.lineTo(-16, -114);
    ctx.lineTo(-7, -101);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-18, -94);
    ctx.lineTo(-22, -118);
    ctx.lineTo(-6, -100);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -96);
    ctx.lineTo(16, -120);
    ctx.lineTo(24, -98);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(4, -96, 20, 0, Math.PI * 2);
  ctx.fill();
  // Snout and nose.
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(20, -90, d.id === 'ember' ? 9 : 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1033';
  ctx.beginPath();
  ctx.arc(d.id === 'ember' ? 28 : 31, -92, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Eye: narrowed when blocking, wide otherwise.
  ctx.fillStyle = '#fff3e0';
  if (f.state === 'block') ctx.fillRect(8, -102, 8, 2.5);
  else {
    ctx.beginPath();
    ctx.arc(12, -102, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1033';
    ctx.beginPath();
    ctx.arc(13, -102, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Headband accent.
  ctx.fillStyle = d.accent;
  ctx.fillRect(-14, -112, 36, 4);
  ctx.restore();
}

function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const a = Math.max(0, s.life / s.max);
    ctx.globalAlpha = a;
    ctx.fillStyle = s.color;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.fillRect(-s.size / 2, -1.5, s.size, 3);
    ctx.fillRect(-1.5, -s.size / 2, 3, s.size);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawFireballs(ctx, balls) {
  for (const b of balls) {
    const g = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 26);
    g.addColorStop(0, '#fff3e0');
    g.addColorStop(0.4, b.color);
    g.addColorStop(1, 'rgba(232, 99, 44, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function bar(ctx, x, y, w, h, frac, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 2, y - 2, w + 4, h + 4, 4);
  ctx.fill();
  const fw = Math.max(0, w * frac);
  const fx = flip ? x + w - fw : x;
  const col = frac > 0.5 ? COLOURS.healthFull : frac > 0.25 ? COLOURS.healthMid : COLOURS.healthLow;
  ctx.fillStyle = col;
  rr(ctx, fx, y, fw, h, 3);
  ctx.fill();
  // Segment ticks.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  for (let i = 1; i < 4; i++) ctx.fillRect(x + (w / 4) * i - 1, y, 2, h);
}

function drawHud(ctx, match) {
  const { p1, p2, timeLeft, round } = match;
  ctx.fillStyle = COLOURS.hudBack;
  rr(ctx, 16, 12, ARENA.width - 32, 66, 10);
  ctx.fill();
  ctx.strokeStyle = COLOURS.hudFrame;
  ctx.lineWidth = 2;
  rr(ctx, 16, 12, ARENA.width - 32, 66, 10);
  ctx.stroke();

  // Names and round pips.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(p1.def.name, 28, 38);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.name, ARENA.width - 28, 38);
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.wins ? COLOURS.sun : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(34 + i * 20, 58, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.wins ? COLOURS.sun : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(ARENA.width - 34 - i * 20, 58, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Health bars, draining toward the centre.
  bar(ctx, 150, 24, 300, 20, p1.health / 100, false);
  bar(ctx, ARENA.width - 450, 24, 300, 20, p2.health / 100, true);

  // Timer in the middle.
  ctx.fillStyle = '#1c1033';
  ctx.beginPath();
  ctx.arc(ARENA.width / 2, 40, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLOURS.hudFrame;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timeLeft))), ARENA.width / 2, 49);

  // Meter bars under the health.
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, 150, 50, 300, 8, 4);
  ctx.fill();
  rr(ctx, ARENA.width - 450, 50, 300, 8, 4);
  ctx.fill();
  ctx.fillStyle = COLOURS.meter;
  rr(ctx, 150, 50, 300 * (p1.meter / 100), 8, 4);
  ctx.fill();
  rr(ctx, ARENA.width - 450 + 300 * (1 - p2.meter / 100), 50, 300 * (p2.meter / 100), 8, 4);
  ctx.fill();

  // Round label.
  ctx.fillStyle = COLOURS.dim;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`ROUND ${round}`, ARENA.width / 2, 74);

  // Move readout: what each fighter is doing, so a spectator can read the fight.
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOURS.dim;
  const m1 = p1.move ? MOVES[p1.move].name : p1.state;
  const m2 = p2.move ? MOVES[p2.move].name : p2.state;
  ctx.fillText(`P1: ${m1}`, 28, 100);
  ctx.textAlign = 'right';
  ctx.fillText(`P2: ${m2}`, ARENA.width - 28, 100);
}

function banner(ctx, text, sub, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.fillText(text, ARENA.width / 2, 250);
  ctx.shadowBlur = 0;
  if (sub) {
    ctx.fillStyle = COLOURS.text;
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText(sub, ARENA.width / 2, 292);
  }
  ctx.restore();
}

export function drawGame(ctx, match, t) {
  const shake = match.shake;
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }
  // The caller paints the arena first; here come the fighters and effects.
  drawFighter(ctx, match.p1, t);
  drawFighter(ctx, match.p2, t);
  drawFireballs(ctx, match.fireballs);
  drawSparks(ctx, match.sparks);
  ctx.restore();

  drawHud(ctx, match);

  if (match.phase === 'intro') {
    banner(ctx, `ROUND ${match.round}`, 'FIGHT!', COLOURS.sun);
  } else if (match.phase === 'roundEnd') {
    banner(ctx, match.banner, match.bannerSub, '#ef476f');
  } else if (match.phase === 'matchEnd') {
    banner(ctx, `${match.winner.def.name} WINS`, match.bannerSub, COLOURS.sun);
  }
}
