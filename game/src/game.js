// Ember Clash — the match: title screen, rounds, timer, fireballs, hit
// sparks, hit-stop and the winner. One clear job: own the match state and
// step it one frame at a time from the two players' inputs.

import { ARENA, COLOURS, CONTROLS, FIGHTER_DEFS, MOVES } from './config.js';
import { applyHit, makeFighter, stepFighter, testAttack } from './fighters.js';
import { hurtbox } from './fighters.js';

const INTRO_FRAMES = 90;
const ROUND_END_FRAMES = 150;
const MATCH_END_FRAMES = 420;

function controlsFor(input, def) {
  const pressed = (code) => input.wasPressed(code);
  return {
    left: input.isHeld(def.left),
    right: input.isHeld(def.right),
    jump: input.isHeld(def.jump),
    block: input.isHeld(def.block),
    pressed: {
      jump: pressed(def.jump),
      jab: pressed(def.jab),
      heavy: pressed(def.heavy),
      sweep: pressed(def.sweep),
      fire: pressed(def.fire),
    },
  };
}

function spawnSparks(match, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.8);
    match.sparks.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1,
      life: 14 + Math.random() * 10, max: 24,
      size: 14 + Math.random() * 22,
      rot: Math.random() * Math.PI,
      color,
    });
  }
}

export class Match {
  constructor(sfx) {
    this.sfx = sfx;
    this.phase = 'title'; // title | intro | fight | roundEnd | matchEnd
    this.phaseT = 0;
    this.round = 1;
    this.timeLeft = ARENA.roundTime;
    this.p1 = makeFighter(FIGHTER_DEFS.ember, 300, 1);
    this.p2 = makeFighter(FIGHTER_DEFS.glacier, 660, -1);
    this.fireballs = [];
    this.sparks = [];
    this.hitstop = 0;
    this.shake = 0;
    this.banner = '';
    this.bannerSub = '';
    this.winner = null;
    this.fightButton = { x: 380, y: 400, w: 200, h: 56 };
    this.rematchButton = { x: 380, y: 330, w: 200, h: 56 };
    this.frame = 0;
    this.frozen = false; // staged screenshots hold one pose; the game never steps.
  }

  resetRound() {
    this.p1 = makeFighter(FIGHTER_DEFS.ember, 300, 1);
    this.p2 = makeFighter(FIGHTER_DEFS.glacier, 660, -1);
    this.p1.wins = this.p1wins;
    this.p2.wins = this.p2wins;
    this.fireballs = [];
    this.sparks = [];
    this.timeLeft = ARENA.roundTime;
    this.hitstop = 0;
    this.shake = 0;
  }

  startMatch() {
    this.p1wins = 0;
    this.p2wins = 0;
    this.p1.wins = 0;
    this.p2.wins = 0;
    this.round = 1;
    this.winner = null;
    this.resetRound();
    this.phase = 'intro';
    this.phaseT = 0;
    this.sfx.bell();
  }

  endRound(winner, reason) {
    const loser = winner === this.p1 ? this.p2 : this.p1;
    loser.state = 'ko';
    loser.stateT = 0;
    loser.move = null;
    winner.wins++;
    if (winner === this.p1) this.p1wins++;
    else this.p2wins++;
    this.phase = 'roundEnd';
    this.phaseT = 0;
    this.banner = reason === 'time' ? 'TIME UP' : 'K.O.!';
    this.bannerSub = `${winner.def.name} takes Round ${this.round}`;
    this.sfx.ko();
    this.shake = 14;
    spawnSparks(this, loser.x, loser.y - 60, '#ffd166', 26, 6);
  }

  endMatch() {
    this.winner = this.p1wins > this.p2wins ? this.p1 : this.p2;
    this.phase = 'matchEnd';
    this.phaseT = 0;
    this.bannerSub = 'Click REMATCH or press R to fight again';
  }

  step(input) {
    if (this.frozen) return; // a staged screenshot pose never advances.
    this.frame++;
    if (this.shake > 0) this.shake *= 0.86;
    if (this.shake < 0.4) this.shake = 0;
    this.phaseT++;

    if (this.phase === 'title') {
      const clicked = input.clickedIn(this.fightButton) || input.wasPressed('Enter');
      if (clicked) {
        this.sfx.select();
        this.startMatch();
      }
      return;
    }

    if (this.phase === 'matchEnd') {
      if (this.phaseT > 30 && (input.clickedIn(this.rematchButton) || input.wasPressed('KeyR'))) {
        this.sfx.select();
        this.startMatch();
      }
      return;
    }

    if (this.phase === 'intro') {
      if (this.phaseT >= INTRO_FRAMES) {
        this.phase = 'fight';
        this.phaseT = 0;
      }
      return;
    }

    if (this.phase === 'roundEnd') {
      for (const s of this.sparks) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.2; s.life--;
      }
      this.sparks = this.sparks.filter((s) => s.life > 0);
      if (this.phaseT >= ROUND_END_FRAMES) {
        if (this.p1wins >= ARENA.roundsToWin || this.p2wins >= ARENA.roundsToWin) {
          this.endMatch();
        } else {
          this.round++;
          this.resetRound();
          this.phase = 'intro';
          this.phaseT = 0;
          this.sfx.bell();
        }
      }
      return;
    }

    // --- fight phase ---
    if (this.hitstop > 0) {
      this.hitstop--;
      return; // hit-stop: the action freezes for a beat so the hit lands.
    }

    this.timeLeft -= 1 / 60;
    const c1 = controlsFor(input, CONTROLS.p1);
    const c2 = controlsFor(input, CONTROLS.p2);
    const events = [];
    stepFighter(this.p1, this.p2, c1, events, this.sfx);
    stepFighter(this.p2, this.p1, c2, events, this.sfx);
    testAttack(this.p1, this.p2, events, this.sfx);
    testAttack(this.p2, this.p1, events, this.sfx);

    // Fireballs fly, and hurt whoever they touch.
    for (const b of this.fireballs) {
      b.x += b.vx;
      b.life--;
      const foe = b.from === this.p1 ? this.p2 : this.p1;
      if (b.life > 0 && foe.state !== 'ko') {
        const hb = hurtbox(foe);
        if (b.x > hb.x && b.x < hb.x + hb.w && b.y > hb.y && b.y < hb.y + hb.h) {
          b.life = 0;
          applyHit(b.from, foe, 'fire', events, this.sfx);
          spawnSparks(this, b.x, b.y, b.color, 12, 4);
        }
      }
    }
    this.fireballs = this.fireballs.filter((b) => b.life > 0 && b.x > 0 && b.x < ARENA.width);

    // Sparks and hit-stop from this frame's events.
    for (const e of events) {
      if (e.type === 'fireball') {
        const from = e.from;
        this.fireballs.push({
          from,
          x: from.x + from.facing * 50,
          y: from.y - 70,
          vx: from.facing * 7,
          life: 120,
          color: from.def.id === 'ember' ? '#ff7b2f' : '#4cc9f0',
        });
      } else if (e.type === 'hit') {
        const m = MOVES[e.move];
        this.hitstop = m.hitstop;
        this.shake = e.move === 'heavy' ? 8 : 4;
        spawnSparks(this, e.victim.x - e.victim.facing * 20, e.victim.y - 70, '#ffd166', e.move === 'heavy' ? 18 : 10, 5);
      } else if (e.type === 'blocked') {
        this.hitstop = 2;
        spawnSparks(this, e.victim.x - e.victim.facing * 20, e.victim.y - 70, '#aee6ff', 6, 3);
      }
    }
    for (const s of this.sparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.2; s.life--;
      s.rot += 0.2;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);

    // The music walks under the fight.
    this.sfx.music(1 / 60);

    // Round end: a KO, or the clock running out.
    if (this.p1.health <= 0) this.endRound(this.p2, 'ko');
    else if (this.p2.health <= 0) this.endRound(this.p1, 'ko');
    else if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      if (this.p1.health === this.p2.health) {
        // A drawn round goes to the fighter with more meter.
        this.endRound(this.p1.meter >= this.p2.meter ? this.p1 : this.p2, 'time');
      } else {
        this.endRound(this.p1.health > this.p2.health ? this.p1 : this.p2, 'time');
      }
    }
  }
}

// ---- title screen ----

export function drawTitle(ctx, match, t) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.sun;
  ctx.font = 'bold 88px "Trebuchet MS", sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.fillText('EMBER CLASH', ARENA.width / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText('A two-player duel of fox and wolf', ARENA.width / 2, 192);

  // The two fighters, facing each other across the title.
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = FIGHTER_DEFS.ember.body;
  ctx.fillText('EMBER — the Fox of Cinders', 250, 300);
  ctx.fillStyle = FIGHTER_DEFS.glacier.body;
  ctx.fillText('GLACIER — the Wolf of Frost', 710, 300);
  ctx.fillStyle = COLOURS.sun;
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillText('VS', ARENA.width / 2, 308);

  // FIGHT button (mouse-clickable, or press Enter).
  const b = match.fightButton;
  const hover = match.hoverFight;
  ctx.fillStyle = hover ? '#ff8c42' : '#e8632c';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = COLOURS.hudFrame;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff3e0';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('FIGHT', ARENA.width / 2, b.y + 38);

  ctx.fillStyle = COLOURS.dim;
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillText(CONTROLS.p1.label, ARENA.width / 2, 492);
  ctx.fillText(CONTROLS.p2.label, ARENA.width / 2, 514);
  ctx.fillText('Best of 3 rounds · 60 seconds a round · meter fills as you hit — R fires a bolt at 50 meter', ARENA.width / 2, 536);
  void t;
}

// ---- screenshot staging: ?shot=start|fight|ko&seed=1 puts the game in a
// fixed, readable pose so the maker can capture real renders of it.

export function stageShot(match, shot) {
  match.frozen = true;
  if (shot === 'start') {
    match.phase = 'title';
    match.phaseT = 0;
    return;
  }
  match.startMatch();
  if (shot === 'fight') {
    match.phase = 'fight';
    match.phaseT = 30;
    match.timeLeft = 47;
    match.p1.x = 380; match.p2.x = 560;
    match.p1.health = 72; match.p2.health = 58;
    match.p1.meter = 64; match.p2.meter = 38;
    match.p1.state = 'attack'; match.p1.move = 'heavy'; match.p1.moveT = 13;
    match.p2.state = 'hit'; match.p2.stateT = 3; match.p2.flash = 6;
    spawnSparks(match, 560, 380, '#ffd166', 14, 5);
    match.fireballs.push({ from: match.p1, x: 640, y: 380, vx: 7, life: 120, color: '#ff7b2f' });
  } else if (shot === 'block') {
    match.phase = 'fight';
    match.phaseT = 40;
    match.timeLeft = 38;
    match.p1.x = 400; match.p2.x = 520;
    match.p1.health = 88; match.p2.health = 81;
    match.p1.meter = 42; match.p2.meter = 55;
    match.p1.state = 'attack'; match.p1.move = 'jab'; match.p1.moveT = 6;
    match.p2.state = 'block'; match.p2.blocking = true; match.p2.stateT = 4;
    match.hitstop = 2;
    spawnSparks(match, 500, 380, '#aee6ff', 8, 3);
  } else if (shot === 'ko') {
    match.round = 2;
    match.p1wins = 1; match.p2wins = 0;
    match.p1.wins = 1; match.p2.wins = 0;
    match.p1.health = 34; match.p2.health = 0;
    match.p1.meter = 82; match.p2.meter = 12;
    match.timeLeft = 23;
    match.p2.state = 'ko';
    match.phase = 'roundEnd';
    match.phaseT = 40;
    match.banner = 'K.O.!';
    match.bannerSub = 'EMBER takes Round 2';
    spawnSparks(match, match.p2.x, match.p2.y - 60, '#ffd166', 18, 5);
  }
}
