import test from 'node:test';
import assert from 'node:assert/strict';
import { SKINS, createCombo, findSkin, nextSkin } from '../skins.js';

test('cycling visits every skin and returns to the arrow', () => {
  const seen = [];
  let id = 'arrow';
  do { seen.push(id); id = nextSkin(id).id; } while (id !== 'arrow' && seen.length < 100);
  assert.deepEqual(seen, SKINS.map((s) => s.id));
});

test('unknown or missing saved skin falls back to the arrow', () => {
  assert.equal(findSkin('gone').id, 'arrow');
  assert.equal(findSkin(null).id, 'arrow');
});

test('only three quick taps trigger, and each combo starts afresh', () => {
  const tap = createCombo();
  assert.deepEqual([0, 200, 400, 600, 800, 1000].map(tap), [false, false, true, false, false, true]);
  const slow = createCombo();
  assert.deepEqual([0, 600, 1200, 1800].map(slow), [false, false, false, false]);
});
