// Teleport follow-up: move the ball instead of flipping its velocity, and
// measure surprise against the same 24-tick baseline as run.mjs. Every target
// cell is tried for every seed, so there is no choice of target to cherry-pick.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
const { World, GRID } = createRequire(import.meta.url)('../../core/world.js');
const here = dirname(fileURLToPath(import.meta.url));

function surprise(a, b) {
  const d = Array.from(a, (v, i) => Math.abs(b[i] - v));
  return { mean: d.reduce((x, y) => x + y, 0) / d.length, max: Math.max(...d) };
}
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

function run(seed) {
  const world = new World(seed);
  const frames = [];
  for (let t = 0; t < 24; t++) { frames.push(world.observe()); world.step(); }
  const base = frames.slice(1).map((f, i) => surprise(frames[i], f));
  const baseMean = avg(base.map((b) => b.mean)), baseMax = avg(base.map((b) => b.max));
  const before = world.observe();
  const mean = [], max = [];
  for (let y = 1; y < GRID - 1; y++) for (let x = 1; x < GRID - 1; x++) {
    if (x === world.bx && y === world.by) continue;
    const w = Object.assign(new World(seed), { ...world, bx: x, by: y });
    w.tickN++; // the wave advances one tick, the ball lands on the target
    const s = surprise(before, w.observe());
    mean.push(s.mean / baseMean); max.push(s.max / baseMax);
  }
  return { seed, targets: mean.length,
    mean_ratio: [Math.min(...mean), Math.max(...mean)], max_ratio: [Math.min(...max), Math.max(...max)] };
}
const rows = [1, 7, 13, 99, 2133245488].map(run);
const body = { experiment: 'jepa_pong_teleport', bar: 3, rows,
  any_mean_crosses: rows.some((r) => r.mean_ratio[1] > 3), any_max_crosses: rows.some((r) => r.max_ratio[1] > 3) };
const tip = crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex');
mkdirSync(join(here, 'receipts'), { recursive: true });
writeFileSync(join(here, 'receipts', 'pong_teleport.json'), JSON.stringify({ body, tip }, null, 2));
console.log(JSON.stringify({ body, tip }, null, 2));
