import test from 'node:test';
import assert from 'node:assert/strict';
import { BARS } from '../bars.js';
import { bearing, distance, nearest, turn } from '../geo.js';

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const find = (s) => BARS.find((b) => b.name.startsWith(s));

test('bearing: cardinal directions', () => {
  const o = { lat: 55, lon: 24 };
  near(bearing(o, { lat: 56, lon: 24 }), 0, 0.01);
  near(bearing(o, { lat: 55, lon: 24.01 }), 90, 0.01);
  near(bearing(o, { lat: 54, lon: 24 }), 180, 0.01);
  near(bearing(o, { lat: 55, lon: 23.99 }), 270, 0.01);
});
test('distance: one degree of latitude', () => near(distance({ lat: 54, lon: 25 }, { lat: 55, lon: 25 }), 111195, 5));
test('turn takes the short way over north', () => {
  assert.equal(turn(350, 10), 20);
  assert.equal(turn(10, 350), -20);
});
test('bars: 11 distinct, each within its city', () => {
  assert.equal(BARS.length, 11);
  for (const b of BARS) {
    const c = b.name.endsWith('Kaunas') ? { lat: 54.897, lon: 23.91 } : { lat: 54.69, lon: 25.25 };
    assert.ok(distance(b, c) < 8000, b.name);
    for (const o of BARS) if (o !== b) assert.ok(distance(b, o) > 40, `${b.name} / ${o.name}`);
  }
});
test('nearest: standing at a bar finds that bar; Klaipėda goes to Kaunas', () => {
  for (const b of BARS) assert.equal(nearest(b, BARS), b);
  assert.match(nearest({ lat: 55.7, lon: 21.13 }, BARS).name, /Kaunas/);
});
test('bars: known geography', () => {
  near(bearing(find('Laisvės al. 93'), find('Laisvės al. 53')), 100, 25); // Laisvės al. runs west-east
  assert.ok(bearing(find('Gedimino'), find('Vilniaus g.')) > 90 && bearing(find('Gedimino'), find('Vilniaus g.')) < 270);
});
