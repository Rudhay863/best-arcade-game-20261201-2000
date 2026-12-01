// Starfall Harvest — the game loop and wiring.
// One clear job: own the animation frame, feed input into the simulation, play
// the sounds the simulation queues, and hand the world to the renderer. It also
// honours prefers-reduced-motion by freezing the ambient firefly drift.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, startGame, updateWorld } from './world.js';
import { renderWorld } from './render.js';
import { worldForUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = VIEW.width * scale;
  canvas.height = VIEW.height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const input = createInput(canvas);
const audio = createAudio();

const shotWorld = worldForUrl(window.location.search);
let world = shotWorld ?? createWorld();
const shotMode = shotWorld !== null;
if (reducedMotion) {
  // Keep the sky still for players who ask for less motion; the game still plays.
  world.fireflies = [];
}

function playQueuedSounds() {
  for (const event of world.events) {
    if (event === 'catch') audio.catch(world.combo);
    else if (event === 'berry') audio.berry();
    else if (event === 'comet') audio.comet();
    else if (event === 'hurt') audio.hurt();
    else if (event === 'shatter') audio.shatter();
    else if (event === 'round') audio.roundUp();
    else if (event === 'over') audio.gameOver();
    else if (event === 'start') audio.start();
    else if (event === 'dash') audio.dash();
  }
  world.events.length = 0;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (input.consumeMute()) {
    const muted = audio.toggleMute();
    document.getElementById('mute-note').textContent = muted ? 'Sound off (M)' : 'Sound on (M)';
  }
  if (input.consumeStart()) {
    audio.unlock();
    if (world.screen !== 'playing') startGame(world);
  }
  // Screenshot scenes are frozen: the staged sky must not drift before capture.
  if (!shotMode) updateWorld(world, dt, input);
  playQueuedSounds();
  renderWorld(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
