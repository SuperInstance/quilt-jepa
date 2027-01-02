// quilt-jepa wave-49 FAIL law: mean surprise dilutes a local event.
// This experiment puts a pong-like ball on the 16x16 grid, flips its velocity,
// and compares mean-cell surprise with max-cell surprise.

import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const { World, GRID } = require('../../core/world.js');

const here = dirname(fileURLToPath(import.meta.url));
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

function surprise(prev, next) {
  const d = [];
  for (let i = 0; i < prev.length; i++) d.push(Math.abs(next[i] - prev[i]));
  const mean = d.reduce((a, b) => a + b, 0) / d.length;
  const max = Math.max(...d);
  return { mean, max };
}

function run(seed) {
  const world = new World(seed);
  const frames = [];
  for (let t = 0; t < 24; t++) {
    frames.push(Float32Array.from(world.observe()));
    world.step();
  }
  const baseline = [];
  for (let i = 1; i < frames.length; i++) baseline.push(surprise(frames[i - 1], frames[i]));
  const baseMean = baseline.reduce((a, b) => a + b.mean, 0) / baseline.length;
  const baseMax = baseline.reduce((a, b) => a + b.max, 0) / baseline.length;

  // Inject a velocity flip: reverse ball, keep the wave field.
  world.bvx = -world.bvx;
  world.bvy = -world.bvy;
  const before = Float32Array.from(world.observe());
  world.step();
  const after = Float32Array.from(world.observe());
  const hit = surprise(before, after);

  return {
    seed,
    grid: GRID,
    baseline_mean: baseMean,
    baseline_max: baseMax,
    flip_mean: hit.mean,
    flip_max: hit.max,
    mean_ratio: hit.mean / baseMean,
    max_ratio: hit.max / baseMax,
  };
}

const seeds = [1, 7, 13, 99, 2133245488];
const rows = seeds.map(run);
const meanWins = rows.filter((r) => r.mean_ratio > 3).length;
const maxWins = rows.filter((r) => r.max_ratio > 3).length;

const body = {
  experiment: 'jepa_pong_surprise',
  law: 'wave-49 P3 used a 3x mean-surprise bar and FAILED at 1.098',
  rows,
  mean_crosses_3x: meanWins,
  max_crosses_3x: maxWins,
  n: rows.length,
  verdict: {
    mean_detects: meanWins === rows.length,
    max_detects: maxWins === rows.length,
    concentration_beats_mean: maxWins > meanWins,
  },
};

const tip = sha(JSON.stringify(body));
mkdirSync(join(here, 'receipts'), { recursive: true });
writeFileSync(join(here, 'receipts', 'pong_surprise.json'), JSON.stringify({ body, tip }, null, 2));
console.log(JSON.stringify({ rows, verdict: body.verdict, tip }, null, 2));
