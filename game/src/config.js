// Starfall Harvest — tuning constants and the design tokens for the night orchard.
// One clear job: every number and colour the game uses lives here, so balance and
// the look can be tuned without touching the simulation or the drawing code.

export const VIEW = { width: 960, height: 640, groundY: 592, basketY: 548 };

export const TOKENS = {
  // Deep night sky: teal-green dark, warm amber horizon. No purple-blue gradient.
  skyTop: '#0b2e2b',
  skyMid: '#123f33',
  horizon: '#e8a34c',
  hillFar: '#173f31',
  hillNear: '#0f2f26',
  ground: '#1d4a33',
  groundLine: '#3f7a52',
  // Play pieces: amber seeds, rose moonberries, coral embers, pale gold comet.
  seed: '#ffc94d',
  seedCore: '#fff3c4',
  berry: '#ff7d9c',
  berryCore: '#ffd6e0',
  ember: '#ff5a3c',
  emberCore: '#ffb199',
  comet: '#ffe9a3',
  basket: '#b07a3e',
  basketDark: '#7d5222',
  basketRim: '#e0a558',
  firefly: '#d8ff7a',
  ink: '#0a1f1a',
  panel: '#0d2b24',
  panelEdge: '#4d8a6a',
  text: '#f6ead2',
  textDim: '#b8cdb4',
  danger: '#ff6b4a',
  good: '#8fe388',
};

export const TUNE = {
  basketWidth: 118,
  basketHeight: 30,
  basketSpeed: 560, // px per second, keyboard
  dashSpeed: 980,
  dashTime: 0.16,
  dashCooldown: 1.1,
  lives: 3,
  seedsPerRound: 15, // catches needed to advance a round
  seedScore: 10,
  berryScore: 25,
  cometScore: 50,
  shatterScore: 5,
  spawnBase: 0.72, // seconds between spawns at round 1
  spawnMin: 0.34,
  fallBase: 150, // px per second at round 1
  fallStep: 14, // extra px/s per round
  meteorChance: 0.22, // share of spawns that are embers
  berryChance: 0.14,
  cometChance: 0.05,
  maxFalling: 9,
};

export const SHOT_SEED = 20261201;
