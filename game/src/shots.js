// Starfall Harvest — deterministic screenshot scenes.
// One clear job: read ?shot=start|play|end&seed=N from the URL and stage that
// exact scene through world.stageShot, so screenshots are real renders of the
// game's own code with a fixed seed. Live play ignores these parameters.

import { stageShot } from './world.js';

export function worldForUrl(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seedParam = Number(params.get('seed'));
  const seed = Number.isFinite(seedParam) ? seedParam : 20261201;
  if (!['start', 'play', 'end'].includes(shot)) return null;
  return stageShot(shot, seed);
}
