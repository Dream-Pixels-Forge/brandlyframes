/**
 * BF-528 — deterministic per-edition seed for @brandlyframes/brandlyframes.
 *
 * `edition -> seed`: a pure function of `(number, total, seed)` with no
 * `Math.random`, no wall clock and no GPU. The same inputs always yield the
 * same integer seed, so every frame of one edition is stable and different
 * editions differ. The seed can be fed straight into any deterministic fx
 * that accepts a `seed` option (film grain, bokeh, particle systems, …).
 *
 * Mirrors the hash scheme already used in `fx/film.ts` and `fx/lens.ts`.
 */

// Deterministic 32-bit hash → [0, 1). Same scheme as film.ts / lens.ts.
const hash = (n: number): number => {
  n = (n ^ 61) ^ (n >>> 16);
  n = n + (n << 3);
  n = n ^ (n >>> 4);
  n = n * 0x27d4eb2d;
  n = n ^ (n >>> 15);
  return (n >>> 0) / 0xFFFFFFFF;
};

/** The edition context exposed to descendants of {@link Edition}. */
export interface EditionContext {
  /** 1-based edition number. */
  readonly number: number;
  /** Total number of editions (>= number). */
  readonly total: number;
  /** Deterministic per-edition seed (integer [0, 2^32)). */
  readonly seed: number;
}

/** Options for {@link editionSeed}. */
export interface EditionSeedOptions {
  /** 1-based edition number. */
  readonly number: number;
  /** Total number of editions (>= number). */
  readonly total: number;
  /** Optional base seed mixed into the result. Default 0. */
  readonly seed?: number;
}

/**
 * Pure deterministic per-edition seed.
 *
 * Same `(number, total, seed)` → same seed, every call. Different `number`
 * (with the same `total`) → different seed (well distributed). The `total`
 * is mixed into the hash so edition 3 of 10 differs from edition 3 of 100.
 *
 * @param options - edition number, total and optional base seed
 * @returns a 32-bit integer seed
 * @throws if `number` or `total` is not a positive integer, or `number > total`
 */
export const editionSeed = (
  options: EditionSeedOptions,
): number => {
  const { number, total, seed = 0 } = options;

  if (!Number.isInteger(number) || number < 1) {
    throw new Error(
      `editionSeed: number must be a positive integer, got ${JSON.stringify(number)}`,
    );
  }
  if (!Number.isInteger(total) || total < 1) {
    throw new Error(
      `editionSeed: total must be a positive integer, got ${JSON.stringify(total)}`,
    );
  }
  if (number > total) {
    throw new Error(
      `editionSeed: number (${number}) cannot exceed total (${total})`,
    );
  }

  const mixed =
    number * 374761393 ^ total * 668265263 ^ ((seed >>> 0) * 1442695041) >>> 0;
  const h = hash(mixed);
  return Math.floor(h * 0xFFFFFFFF);
};
