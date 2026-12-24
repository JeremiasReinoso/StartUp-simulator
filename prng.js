/**
 * Deterministic serializable PRNG (Mulberry32).
 * Allows reproducible simulation runs and full persistence of RNG state in saves.
 */

export function hashSeed(seedInput) {
  if (typeof seedInput === 'number' && Number.isFinite(seedInput)) {
    return (seedInput >>> 0) || 1;
  }
  const str = String(seedInput ?? 'startup-simulator');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

export function createPrng(seedInput, savedState = null) {
  let state = savedState !== null ? (savedState >>> 0) : hashSeed(seedInput);

  function nextUint32() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  }

  function nextFloat() {
    return nextUint32() / 4294967296;
  }

  function nextInt(min, max) {
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
      throw new RangeError(`Invalid integer range: [${min}, ${max}]`);
    }
    return min + Math.floor(nextFloat() * (max - min + 1));
  }

  function pick(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return undefined;
    }
    return items[nextInt(0, items.length - 1)];
  }

  function getState() {
    return state >>> 0;
  }

  return {
    nextUint32,
    nextFloat,
    nextInt,
    pick,
    getState,
  };
}
