import test from 'node:test';
import assert from 'node:assert/strict';
import { turn } from '../geo.js';
import { createSmoother, headingFromAngles } from '../motion.js';

const DT = 1 / 60;

test('heading is the same flat, tilted, upright and past upright', () => {
  for (let h = 0; h < 360; h += 15)
    for (const beta of [0, 30, 60, 85, 90, 95, 110])
      assert.ok(Math.abs(turn(headingFromAngles(360 - h, beta, 0), h)) < 0.01, `${h} at ${beta}`);
});
test('sideways roll while flat does not skew the heading', () =>
  assert.ok(Math.abs(turn(headingFromAngles(270, 0, 30), 90)) < 0.01));
test('noise of ±10° leaves the arrow almost still, also across north', () => {
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const s = createSmoother();
  s(0, DT);
  const seen = [];
  for (let i = 0; i < 1800; i++) {
    const v = s((360 + (rnd() - 0.5) * 20) % 360, DT);
    if (i > 300) seen.push(v);
  }
  const range = Math.max(...seen) - Math.min(...seen);
  console.log(`arrow moves within ${range.toFixed(2)}° for a 20° wide noise`);
  assert.ok(range < 2.5);
});
test('a 90° turn is mostly followed within half a second', () => {
  const s = createSmoother();
  s(0, DT);
  let v;
  for (let i = 0; i < 30; i++) v = s(90, DT);
  console.log(`after 0.5 s: ${v.toFixed(0)}° of 90°`);
  assert.ok(v > 70 && v <= 90);
});
