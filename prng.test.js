import test from 'node:test';
import assert from 'node:assert/strict';
import { createPrng } from '../src/engine/simulation/prng.js';

test('PRNG produces identical deterministic sequences for the same seed', () => {
  const rngA = createPrng('STARTUP-2026');
  const rngB = createPrng('STARTUP-2026');

  const seqA = Array.from({ length: 20 }, () => rngA.nextFloat());
  const seqB = Array.from({ length: 20 }, () => rngB.nextFloat());

  assert.deepEqual(seqA, seqB);
});

test('PRNG restores exact sequence from serialized internal state', () => {
  const rngA = createPrng('SEED-SAVE-TEST');
  for (let i = 0; i < 10; i++) rngA.nextFloat();

  const savedState = rngA.getState();
  const rngRestored = createPrng('IGNORED-WHEN-STATE-PROVIDED', savedState);

  for (let i = 0; i < 15; i++) {
    assert.equal(rngA.nextUint32(), rngRestored.nextUint32());
  }
});

test('PRNG nextInt respects inclusive bounds', () => {
  const rng = createPrng('RANGE-TEST');
  for (let i = 0; i < 200; i++) {
    const val = rng.nextInt(3, 7);
    assert.ok(val >= 3 && val <= 7);
  }
});
