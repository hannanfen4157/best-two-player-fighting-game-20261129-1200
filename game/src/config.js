// Ember Clash — shared tuning: arena size, fighter stats, controls, colours.
// One clear job: every number the rest of the game reads lives here.

export const ARENA = {
  width: 960,
  height: 540,
  floorY: 452,
  leftWall: 48,
  rightWall: 912,
  gravity: 0.85,
  roundTime: 60,
  roundsToWin: 2,
};

// P1 (left, Ember the fox) and P2 (right, Glacier the wolf) share the same
// move set so the match-up is about reads, not hidden stats. The only
// differences are colour, silhouette and name.
export const FIGHTER_DEFS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    title: 'the Fox of Cinders',
    body: '#e8632c',
    belly: '#f7b267',
    dark: '#8f2f10',
    accent: '#ffd166',
    ear: '#c94f1e',
  },
  glacier: {
    id: 'glacier',
    name: 'GLACIER',
    title: 'the Wolf of Frost',
    body: '#3f7fbf',
    belly: '#bcd9f2',
    dark: '#1d3f66',
    accent: '#aee6ff',
    ear: '#2c5f96',
  },
};

// A move: how far it reaches, how long it takes to come out, how long the
// fighter is stuck after it, and how much it hurts. Distinct reach and
// recovery is what makes the match-up learnable.
export const MOVES = {
  jab:   { name: 'Jab',      damage: 5,  reach: 62,  startup: 5,  active: 3,  recover: 9,  push: 3,  hitstop: 4,  meter: 8 },
  heavy: { name: 'Heavy Kick', damage: 12, reach: 96, startup: 12, active: 4, recover: 18, push: 9,  hitstop: 8,  meter: 14 },
  sweep: { name: 'Sweep',    damage: 8,  reach: 78,  startup: 9,  active: 4,  recover: 16, push: 6,  hitstop: 6,  meter: 11, low: true },
  fire:  { name: 'Emberbolt', damage: 10, reach: 0, startup: 14, active: 2, recover: 22, push: 4,  hitstop: 5,  meter: -50, projectile: true },
};

export const CONTROLS = {
  p1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    jab: 'KeyF', heavy: 'KeyG', sweep: 'KeyH', fire: 'KeyR',
    label: 'P1 — A/D move · W jump · S block · F jab · G kick · H sweep · R bolt',
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    jab: 'Comma', heavy: 'Period', sweep: 'Slash', fire: 'ShiftRight',
    label: 'P2 — ←/→ move · ↑ jump · ↓ block · , jab · . kick · / sweep · Shift bolt',
  },
};

export const COLOURS = {
  skyTop: '#1c1033',
  skyMid: '#5b2a4a',
  skyLow: '#c96f3f',
  sun: '#ffd166',
  mountainFar: '#4a2b52',
  mountainNear: '#2e1a33',
  floor: '#3a2430',
  floorLine: '#ffd166',
  hudBack: 'rgba(10, 6, 18, 0.72)',
  hudFrame: '#ffd166',
  healthFull: '#7ee081',
  healthMid: '#ffd166',
  healthLow: '#ef476f',
  meter: '#4cc9f0',
  text: '#fff3e0',
  dim: '#cbb6a0',
};
