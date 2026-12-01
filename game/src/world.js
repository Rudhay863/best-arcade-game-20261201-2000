// Starfall Harvest — the simulation: state, spawning, movement, collisions, scoring.
// One clear job: pure game logic with no drawing and no DOM. The renderer only
// reads this state. Screens: 'title' | 'playing' | 'over'.

import { TUNE, VIEW, SHOT_SEED } from './config.js';
import { mulberry32, spreadX } from './random.js';

export function createWorld(seed = null) {
  const rng = mulberry32(seed ?? ((Math.random() * 0xffffffff) >>> 0));
  return {
    screen: 'title',
    score: 0,
    best: 0,
    lives: TUNE.lives,
    round: 1,
    combo: 0,
    bestCombo: 0,
    caught: 0,
    roundCaught: 0,
    basketX: VIEW.width / 2,
    basketDir: 0,
    dashTime: 0,
    dashCooldown: 0,
    dashing: false,
    falling: [],
    particles: [],
    floatingTexts: [],
    fireflies: [],
    spawnTimer: 0.15,
    shake: 0,
    flash: 0,
    message: '',
    messageTimer: 0,
    time: 0,
    rng,
    events: [], // sound cues consumed by main.js: 'catch' | 'berry' | 'comet' | 'hurt' | 'shatter' | 'round' | 'over' | 'start' | 'dash'
  };
}

function fallSpeed(round, rng) {
  const base = TUNE.fallBase + (round - 1) * TUNE.fallStep;
  return base * (0.9 + rng() * 0.25);
}

function spawnKind(rng) {
  const roll = rng();
  if (roll < TUNE.cometChance) return 'comet';
  if (roll < TUNE.cometChance + TUNE.berryChance) return 'berry';
  if (roll < TUNE.cometChance + TUNE.berryChance + TUNE.meteorChance) return 'ember';
  return 'seed';
}

function spawnItem(world) {
  const kind = spawnKind(world.rng);
  const speed = fallSpeed(world.round, world.rng) * (kind === 'comet' ? 1.45 : kind === 'ember' ? 1.15 : 1);
  const x = spreadX(world.rng, world.basketX, 620, 30);
  const drift = (world.rng() - 0.5) * 40;
  world.falling.push({
    kind,
    x,
    y: -24,
    vy: speed,
    drift,
    spin: world.rng() * Math.PI * 2,
    spinSpeed: (world.rng() - 0.5) * 3,
    radius: kind === 'comet' ? 15 : kind === 'berry' ? 13 : 12,
    wobble: world.rng() * Math.PI * 2,
  });
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = world.rng() * Math.PI * 2;
    const v = speed * (0.4 + world.rng() * 0.8);
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 40,
      life: 0.5 + world.rng() * 0.35,
      age: 0,
      size: 2 + world.rng() * 3,
      color,
    });
  }
}

function addFloat(world, x, y, text, color) {
  world.floatingTexts.push({ x, y, text, color, age: 0, life: 0.9 });
}

function showMessage(world, text) {
  world.message = text;
  world.messageTimer = 1.6;
}

function loseLife(world, reason) {
  world.lives -= 1;
  world.combo = 0;
  world.shake = 0.45;
  world.flash = 0.35;
  world.events.push('hurt');
  burst(world, world.basketX, VIEW.basketY - 30, '#ff5a3c', 18, 190);
  if (world.lives <= 0) {
    world.screen = 'over';
    world.best = Math.max(world.best, world.score);
    world.events.push('over');
  } else {
    showMessage(world, reason);
  }
}

function catchItem(world, item) {
  const basketTop = VIEW.basketY - TUNE.basketHeight;
  const withinX = Math.abs(item.x - world.basketX) <= TUNE.basketWidth / 2 + item.radius * 0.4;
  const withinY = item.y + item.radius >= basketTop && item.y - item.radius <= VIEW.basketY + 6;
  return withinX && withinY;
}

function collect(world, item) {
  if (item.kind === 'seed' || item.kind === 'berry' || item.kind === 'comet') {
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    const base = item.kind === 'seed' ? TUNE.seedScore : item.kind === 'berry' ? TUNE.berryScore : TUNE.cometScore;
    // Risk pays: the combo multiplier grows with the streak, capped at x5.
    const mult = 1 + Math.min(world.combo - 1, 8) * 0.5;
    const gained = Math.round(base * mult);
    world.score += gained;
    world.caught += 1;
    world.roundCaught += 1;
    addFloat(world, item.x, item.y - 14, `+${gained}`, item.kind === 'seed' ? '#ffc94d' : item.kind === 'berry' ? '#ff7d9c' : '#ffe9a3');
    // Streak milestones pay a bonus and call it out: the first 30 seconds teach
    // the player that keeping the streak alive is where the points live.
    if (world.combo === 5 || world.combo === 10 || world.combo === 15) {
      const bonus = world.combo * 5;
      world.score += bonus;
      addFloat(world, world.basketX, VIEW.basketY - 70, `STREAK x${world.combo}! +${bonus}`, '#8fe388');
      showMessage(world, `${world.combo} in a row — streak bonus +${bonus}!`);
    }
    burst(world, item.x, item.y, item.kind === 'seed' ? '#ffc94d' : item.kind === 'berry' ? '#ff7d9c' : '#ffe9a3', item.kind === 'comet' ? 22 : 10, 150);
    world.events.push(item.kind === 'seed' ? 'catch' : item.kind);
    if (world.roundCaught >= TUNE.seedsPerRound) {
      world.roundCaught = 0;
      world.round += 1;
      world.events.push('round');
      showMessage(world, `Round ${world.round} — the sky falls faster!`);
    }
    return true;
  }
  return false;
}

export function startGame(world) {
  const best = world.best;
  const fresh = createWorld();
  fresh.best = best;
  fresh.screen = 'playing';
  fresh.events.push('start');
  // Keep the same object identity so the renderer keeps its reference.
  Object.keys(world).forEach((key) => delete world[key]);
  Object.assign(world, fresh);
}

export function updateWorld(world, dt, input) {
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt);
  if (world.messageTimer > 0) world.messageTimer = Math.max(0, world.messageTimer - dt);

  // Fireflies drift all the time, on every screen.
  if (world.fireflies.length < 14 && world.rng() < dt * 2) {
    world.fireflies.push({
      x: world.rng() * VIEW.width,
      y: 120 + world.rng() * 380,
      phase: world.rng() * Math.PI * 2,
      speed: 0.4 + world.rng() * 0.8,
    });
  }
  for (const fly of world.fireflies) {
    fly.phase += dt * fly.speed;
    fly.x += Math.sin(fly.phase) * 12 * dt;
    fly.y += Math.cos(fly.phase * 0.7) * 8 * dt;
  }

  for (const p of world.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
  }
  world.particles = world.particles.filter((p) => p.age < p.life);
  for (const text of world.floatingTexts) text.age += dt;
  world.floatingTexts = world.floatingTexts.filter((t) => t.age < t.life);

  if (world.screen !== 'playing') return;

  // --- basket movement: mouse glides, keys steer, dash bursts ---
  const half = TUNE.basketWidth / 2;
  if (input.pointerActive && input.pointerX !== null) {
    const target = Math.max(half, Math.min(VIEW.width - half, input.pointerX));
    const dx = target - world.basketX;
    world.basketX += dx * Math.min(1, dt * 18);
    world.basketDir = Math.sign(dx);
  }
  let dir = 0;
  if (input.left) dir -= 1;
  if (input.right) dir += 1;
  if (dir !== 0) {
    world.basketDir = dir;
    const speed = world.dashing ? TUNE.dashSpeed : TUNE.basketSpeed;
    world.basketX += dir * speed * dt;
    input.pointerActive = false;
  }
  world.basketX = Math.max(half, Math.min(VIEW.width - half, world.basketX));

  if (input.consumeDash() && world.dashCooldown <= 0) {
    world.dashing = true;
    world.dashTime = TUNE.dashTime;
    world.dashCooldown = TUNE.dashCooldown;
    world.events.push('dash');
  }
  if (world.dashTime > 0) {
    world.dashTime -= dt;
    if (world.dashTime <= 0) world.dashing = false;
  }
  if (world.dashCooldown > 0) world.dashCooldown -= dt;

  // --- spawning: faster and denser as rounds climb ---
  world.spawnTimer -= dt;
  const interval = Math.max(TUNE.spawnMin, TUNE.spawnBase - (world.round - 1) * 0.07);
  if (world.spawnTimer <= 0 && world.falling.length < TUNE.maxFalling) {
    spawnItem(world);
    world.spawnTimer = interval * (0.75 + world.rng() * 0.5);
  }

  // --- falling, catching, missing ---
  const survivors = [];
  for (const item of world.falling) {
    item.y += item.vy * dt;
    item.x += item.drift * dt + Math.sin(world.time * 2 + item.wobble) * 14 * dt;
    item.spin += item.spinSpeed * dt;
    if (catchItem(world, item)) {
      if (item.kind === 'ember') {
        if (world.dashing) {
          // Dashing through an ember shatters it: the risky play pays a little.
          world.score += TUNE.shatterScore;
          addFloat(world, item.x, item.y - 14, `+${TUNE.shatterScore} SHATTER`, '#ff8a6b');
          burst(world, item.x, item.y, '#ff5a3c', 16, 220);
          world.events.push('shatter');
        } else {
          loseLife(world, 'An ember hit the basket!');
        }
      } else {
        collect(world, item);
      }
      if (world.screen !== 'playing') break;
      continue;
    }
    if (item.y - item.radius > VIEW.groundY) {
      if (item.kind !== 'ember') {
        // A dropped seed breaks the streak: the combo is the risk-reward core.
        if (world.combo >= 4) showMessage(world, 'Combo lost!');
        world.combo = 0;
      }
      continue;
    }
    survivors.push(item);
  }
  world.falling = survivors;
}

// Deterministic scenes for screenshots: the same seed always stages the same sky.
export function stageShot(shot, seed = SHOT_SEED) {
  const world = createWorld(seed);
  world.best = 1240;
  if (shot === 'start') {
    world.screen = 'title';
    return world;
  }
  if (shot === 'play') {
    world.screen = 'playing';
    world.score = 240;
    world.combo = 4;
    world.bestCombo = 6;
    world.round = 2;
    world.roundCaught = 7;
    world.lives = 3;
    world.basketX = 470;
    world.falling = [
      { kind: 'seed', x: 300, y: 180, vy: 170, drift: 8, spin: 0.4, spinSpeed: 1, radius: 12, wobble: 0 },
      { kind: 'berry', x: 620, y: 130, vy: 160, drift: -6, spin: 1.2, spinSpeed: -1, radius: 13, wobble: 2 },
      { kind: 'seed', x: 640, y: 250, vy: 180, drift: 4, spin: 2.1, spinSpeed: 1.5, radius: 12, wobble: 4 },
      { kind: 'ember', x: 760, y: 140, vy: 200, drift: -10, spin: 0.8, spinSpeed: 2, radius: 12, wobble: 1 },
      { kind: 'comet', x: 180, y: 320, vy: 260, drift: 12, spin: 0.2, spinSpeed: 2.5, radius: 15, wobble: 3 },
      { kind: 'seed', x: 430, y: 60, vy: 165, drift: 0, spin: 1.7, spinSpeed: -1.2, radius: 12, wobble: 5 },
    ];
    burst(world, 470, 520, '#ffc94d', 10, 140);
    world.floatingTexts.push({ x: 430, y: 470, text: '+25', color: '#ffc94d', age: 0.25, life: 0.9 });
    return world;
  }
  // 'end'
  world.screen = 'over';
  world.score = 860;
  world.best = 1240;
  world.round = 4;
  world.caught = 52;
  world.bestCombo = 9;
  world.lives = 0;
  world.basketX = 470;
  return world;
}
