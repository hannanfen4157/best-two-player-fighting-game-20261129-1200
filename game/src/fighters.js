// Ember Clash — fighters: one fighter's body, moves and states.
// One clear job: given inputs, move a fighter, swing its moves, and report
// the hitboxes other code tests. Rendering lives in render.js.

import { ARENA, MOVES } from './config.js';

const WALK_SPEED = 3.4;
const JUMP_SPEED = -13.5;
const BODY_W = 54;
const BODY_H = 108;

// States a fighter can be in. 'attack' covers every move; the move's own
// startup/active/recover clocks decide when it can hit and when it ends.
export const STATES = ['idle', 'walk', 'jump', 'crouch', 'block', 'attack', 'hit', 'ko'];

export function makeFighter(def, x, facing) {
  return {
    def,
    x, y: ARENA.floorY,
    vx: 0, vy: 0,
    facing, // 1 faces right, -1 faces left
    state: 'idle',
    stateT: 0,
    health: 100,
    meter: 0,
    move: null, // the MOVES key being performed, or null
    moveT: 0,
    hasHit: false,
    blocking: false,
    crouching: false,
    airborne: false,
    wins: 0,
    flash: 0, // frames of white hit-flash left
    walkPhase: 0,
  };
}

/** The fighter's hurtbox, in arena coordinates. */
export function hurtbox(f) {
  const h = f.state === 'crouch' || f.state === 'block' && f.crouching ? 78 : BODY_H;
  return { x: f.x - BODY_W / 2, y: f.y - h, w: BODY_W, h };
}

/** The active attack's hitbox, or null when no move is in its active frames. */
export function attackBox(f) {
  if (f.state !== 'attack' || !f.move) return null;
  const m = MOVES[f.move];
  if (f.moveT < m.startup || f.moveT >= m.startup + m.active) return null;
  const reach = m.reach;
  const front = f.x + f.facing * BODY_W / 2;
  const top = m.low ? f.y - 34 : f.y - 92;
  const h = m.low ? 34 : 46;
  return {
    x: f.facing === 1 ? front : front - reach,
    y: top, w: reach, h,
    move: f.move,
  };
}

function startMove(f, key, sfx) {
  const m = MOVES[key];
  if (key === 'fire' && f.meter < 50) return false;
  if (key === 'fire') f.meter -= 50;
  f.state = 'attack';
  f.stateT = 0;
  f.move = key;
  f.moveT = 0;
  f.hasHit = false;
  f.vx = 0;
  if (key === 'fire') sfx.fire();
  else sfx.whiff();
  return true;
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Step one fighter one frame. `foe` is the other fighter (for facing and
 * push-apart), `ctl` is {left,right,jump,block,jab,heavy,sweep,fire} booleans
 * plus `pressed` edge versions, `events` collects what happened this frame
 * ({type:'hit'|'blocked'|'fireball', ...}) for the match to score.
 */
export function stepFighter(f, foe, ctl, events, sfx) {
  f.stateT++;
  if (f.flash > 0) f.flash--;
  if (f.state === 'ko') return;

  // Hit-stun and attack lock the fighter out of new inputs.
  if (f.state === 'hit') {
    if (f.stateT >= 14) { f.state = 'idle'; f.stateT = 0; }
  } else if (f.state === 'attack' && f.move) {
    const m = MOVES[f.move];
    f.moveT++;
    // A fireball leaves the fist at the end of startup.
    if (f.move === 'fire' && f.moveT === m.startup + 1) {
      events.push({ type: 'fireball', from: f });
    }
    if (f.moveT >= m.startup + m.active + m.recover) {
      f.state = 'idle'; f.stateT = 0; f.move = null;
    }
  }

  const free = f.state === 'idle' || f.state === 'walk' || f.state === 'crouch' || f.state === 'block';
  if (free) {
    // Face the foe whenever free: a fighting game's first rule.
    f.facing = foe.x >= f.x ? 1 : -1;
    f.blocking = false;
    f.crouching = false;
    const toward = f.facing === 1 ? ctl.right : ctl.left;
    const away = f.facing === 1 ? ctl.left : ctl.right;
    f.blocking = ctl.block && away && !f.airborne;
    f.crouching = ctl.block && !away && !f.airborne;

    if (ctl.pressed.jump && !f.airborne) {
      f.vy = JUMP_SPEED;
      f.airborne = true;
      f.state = 'jump';
      sfx.jump();
    } else if (ctl.pressed.jab) startMove(f, 'jab', sfx);
    else if (ctl.pressed.heavy) startMove(f, 'heavy', sfx);
    else if (ctl.pressed.sweep) startMove(f, 'sweep', sfx);
    else if (ctl.pressed.fire) startMove(f, 'fire', sfx);
    else if (f.blocking) f.state = 'block';
    else if (f.crouching) f.state = 'crouch';
    else if (toward || away) {
      f.state = 'walk';
      f.walkPhase += 0.18;
      // Walk toward the foe when pressing toward, away when pressing away.
      f.vx = toward ? WALK_SPEED * f.facing : -WALK_SPEED * f.facing;
    } else {
      f.state = 'idle';
      f.vx = 0;
    }
    if (f.state === 'block' || f.state === 'crouch') f.vx = 0;
  }

  // Gravity and the floor.
  if (f.airborne) {
    f.vy += ARENA.gravity;
    f.y += f.vy;
    if (f.y >= ARENA.floorY) {
      f.y = ARENA.floorY;
      f.vy = 0;
      f.airborne = false;
      if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; }
    }
  }

  // Walk the arena, never through the walls.
  f.x += f.vx;
  if (f.state !== 'walk') f.vx = 0;
  f.x = Math.max(ARENA.leftWall + BODY_W / 2, Math.min(ARENA.rightWall - BODY_W / 2, f.x));

  // Bodies never overlap: push apart.
  const gap = BODY_W - 6;
  const dx = foe.x - f.x;
  if (!f.airborne && !foe.airborne && Math.abs(dx) < gap && Math.abs(f.y - foe.y) < 40) {
    const push = (gap - Math.abs(dx)) / 2 * (dx >= 0 ? -1 : 1);
    f.x += push;
  }
}

/** Apply a landed hit to `victim`. Returns 'hit' or 'blocked'. */
export function applyHit(attacker, victim, moveKey, events, sfx) {
  const m = MOVES[moveKey];
  const blocked = victim.blocking && !m.low && victim.state === 'block';
  const chip = blocked ? Math.ceil(m.damage / 5) : m.damage;
  victim.health = Math.max(0, victim.health - chip);
  attacker.meter = Math.min(100, attacker.meter + m.meter);
  victim.meter = Math.min(100, victim.meter + Math.floor(m.meter / 2));
  if (blocked) {
    victim.vx = victim.facing * -4;
    sfx.block();
    events.push({ type: 'blocked', by: attacker, victim, move: moveKey });
    return 'blocked';
  }
  victim.state = 'hit';
  victim.stateT = 0;
  victim.move = null;
  victim.flash = 6;
  victim.vx = attacker.facing * m.push;
  victim.x += victim.vx;
  if (moveKey === 'heavy') sfx.heavyHit();
  else sfx.hit();
  events.push({ type: 'hit', by: attacker, victim, move: moveKey, damage: m.damage });
  return 'hit';
}

/** Test the attacker's active hitbox against the victim's hurtbox. */
export function testAttack(attacker, victim, events, sfx) {
  if (attacker.hasHit) return;
  const box = attackBox(attacker);
  if (!box) return;
  if (boxesOverlap(box, hurtbox(victim))) {
    attacker.hasHit = true;
    applyHit(attacker, victim, box.move, events, sfx);
  }
}
