/**
 * Integer-cents currency utilities.
 * All monetary amounts in Startup Simulator are stored as safe integers in cents
 * (1 unit = 100 cents) to prevent floating-point rounding drift.
 */

export const CENTS_PER_UNIT = 100;

export function assertCents(value, label = 'amount') {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`Expected safe integer cents for ${label}, received: ${value}`);
  }
  return value;
}

export function toCents(units) {
  if (typeof units !== 'number' || !Number.isFinite(units)) {
    throw new TypeError(`Expected finite number for toCents, received: ${units}`);
  }
  return Math.round(units * CENTS_PER_UNIT);
}

export function addCents(a, b) {
  return assertCents(assertCents(a, 'a') + assertCents(b, 'b'), 'sum');
}

export function subtractCents(a, b) {
  return assertCents(assertCents(a, 'a') - assertCents(b, 'b'), 'difference');
}

export function applyRateCents(amountCents, rate) {
  assertCents(amountCents, 'amountCents');
  if (typeof rate !== 'number' || !Number.isFinite(rate)) {
    throw new TypeError(`Expected finite rate, received: ${rate}`);
  }
  return Math.round(amountCents * rate);
}

export function formatCents(cents, { showDecimals = true, showSign = false } = {}) {
  assertCents(cents, 'cents');
  const isNegative = cents < 0;
  const absCents = Math.abs(cents);
  const whole = Math.floor(absCents / CENTS_PER_UNIT);
  const frac = absCents % CENTS_PER_UNIT;

  const formattedWhole = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = isNegative ? '-' : (showSign && cents > 0 ? '+' : '');

  if (!showDecimals) {
    return `${sign}$${formattedWhole}`;
  }
  const paddedFrac = String(frac).padStart(2, '0');
  return `${sign}$${formattedWhole},${paddedFrac}`;
}
