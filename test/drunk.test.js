import test from 'node:test';
import assert from 'node:assert/strict';
import { drunkenness, stagger } from '../drunk.js';

const run = (m) => Array.from({ length: 13200 }, (_, i) => stagger(drunkenness(m), i / 60));
const peak = (m) => Math.max(...run(m).map((s) => Math.abs(s.angle)));

test('sober from 2 km: exact direction', () => assert.equal(peak(2000), 0));
test('sways more the closer it gets', () => {
  const p = [1500, 1000, 500, 250, 150].map(peak);
  console.log(`peak sway: ${p.map((x) => x.toFixed(0)).join(', ')}°`);
  for (let i = 1; i < p.length; i++) assert.ok(p[i] > p[i - 1]);
  assert.ok(p[3] < 15 && p[4] > 90);
});
test('hiccups only when wasted', () => {
  assert.ok(run(250).every((s) => s.scale === 1));
  assert.ok(run(150).some((s) => s.scale > 1.1));
});
test('wasted arrow still points the right way on average and most of the time', () => {
  const a = run(150).map((s) => s.angle);
  const mean = a.reduce((x, y) => x + y) / a.length;
  const good = a.filter((x) => Math.abs(x) < 30).length / a.length;
  console.log(`mean error ${mean.toFixed(1)}°, within 30° for ${(good * 100).toFixed(0)}% of the time`);
  assert.ok(Math.abs(mean) < 3 && good > 0.8);
});
test('moves without jumps between frames', () => {
  const a = run(150).map((s) => s.angle);
  for (let i = 1; i < a.length; i++) assert.ok(Math.abs(a[i] - a[i - 1]) < 8, `frame ${i}`);
});
