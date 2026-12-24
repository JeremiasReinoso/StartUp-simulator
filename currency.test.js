import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCents,
  subtractCents,
  toCents,
  applyRateCents,
  formatCents,
  assertCents,
} from '../src/engine/simulation/currency.js';

test('Currency operates strictly on integer cents without float drift', () => {
  const a = toCents(0.1);
  const b = toCents(0.2);
  assert.equal(addCents(a, b), 30);
  assert.equal(subtractCents(toCents(25000), toCents(1200.5)), 2379950);
  assert.equal(applyRateCents(toCents(1000), 0.18), 18000);
});

test('assertCents rejects non-integer numbers', () => {
  assert.throws(() => assertCents(12.34), TypeError);
  assert.throws(() => assertCents(NaN), TypeError);
});

test('formatCents formats positive, zero, and negative balances cleanly', () => {
  assert.equal(formatCents(2500000), '$25.000,00');
  assert.equal(formatCents(0), '$0,00');
  assert.equal(formatCents(-125050), '-$1.250,50');
  assert.equal(formatCents(2500000, { showDecimals: false }), '$25.000');
});
