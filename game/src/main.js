// Ember Clash — boot: canvas, the frame loop, and the ?shot= staging used
// to capture the game's own screenshots. One clear job: run the game.

import { ARENA } from './config.js';
import { drawArena } from './arena.js';
import { drawGame } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Match, drawTitle, stageShot } from './game.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const input = new Input(canvas);
const sfx = new SoundBank();
const match = new Match(sfx);
// A handle for automated play-testing in a browser console.
window.__emberClash = match;

// ?shot=start|fight|block|ko stages a fixed pose for screenshots, and ?seed= is
// accepted so the URL reads like the kit's starter. Otherwise the game
// opens on its title screen.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'start' || shot === 'fight' || shot === 'block' || shot === 'ko') {
  stageShot(match, shot);
}

let paused = false;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  // M mutes, P pauses (not while the title is up).
  if (input.wasPressed('KeyM')) sfx.muted = !sfx.muted;
  if (input.wasPressed('KeyP') && match.phase !== 'title') paused = !paused;

  // Hover state for the title's FIGHT button and the rematch button.
  const m = input.mouse;
  match.hoverFight = m.x >= match.fightButton.x && m.x <= match.fightButton.x + match.fightButton.w
    && m.y >= match.fightButton.y && m.y <= match.fightButton.y + match.fightButton.h;

  if (!paused) {
    match.step(input);
    // The first real input unlocks audio (browsers block it before then).
    if (input.held.size > 0) sfx.ensure();
  }

  // Paint.
  ctx.clearRect(0, 0, ARENA.width, ARENA.height);
  const t = match.frame;
  drawArena(ctx, t);
  if (match.phase === 'title') {
    drawTitle(ctx, match, t);
  } else {
    drawGame(ctx, match, t);
  }
  if (paused) {
    ctx.fillStyle = 'rgba(10, 6, 18, 0.6)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.fillStyle = '#fff3e0';
    ctx.font = 'bold 48px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED — press P to resume', ARENA.width / 2, ARENA.height / 2);
  }
  // Mute note, bottom-left.
  if (sfx.muted) {
    ctx.fillStyle = 'rgba(255, 243, 224, 0.8)';
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('muted (M)', 12, ARENA.height - 12);
  }

  input.endFrame();
  requestAnimationFrame(frame);
  void dt;
}

requestAnimationFrame(frame);
