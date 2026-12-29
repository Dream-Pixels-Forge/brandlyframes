/**
 * BF-527: Generative frame synthesis — styleLockSeed, characterSeed, blendFrames.
 * Pure, deterministic, no network.
 */

import { describe, expect, it } from 'vitest';
import {
  blendFrames,
  characterSeed,
  styleLockSeed,
} from '../src/ai.js';

describe('styleLockSeed', () => {
  it('is deterministic: same args → same seed (repeated calls)', () => {
    const results = Array.from({ length: 10 }, () =>
      styleLockSeed('neon cathedral', 7),
    );
    expect(results.every((v) => v === results[0])).toBe(true);
  });

  it('returns a 32-bit integer seed', () => {
    const s = styleLockSeed('prompt', 0);
    expect(Number.isInteger(s)).toBe(true);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThan(0xFFFFFFFF);
  });

  it('different prompt → different seed', () => {
    expect(styleLockSeed('neon cathedral', 7)).not.toBe(
      styleLockSeed('other prompt', 7),
    );
  });

  it('different styleSeed → different seed', () => {
    expect(styleLockSeed('prompt', 1)).not.toBe(styleLockSeed('prompt', 2));
  });
});

describe('characterSeed', () => {
  it('is deterministic: same args → same seed', () => {
    const results = Array.from({ length: 10 }, () =>
      characterSeed('eldrin-mage', 42),
    );
    expect(results.every((v) => v === results[0])).toBe(true);
  });

  it('same characterLock + same frame → same seed (character consistency)', () => {
    expect(characterSeed('eldrin-mage', 42)).toBe(
      characterSeed('eldrin-mage', 42),
    );
  });

  it('different characterLock → different seed', () => {
    expect(characterSeed('eldrin-mage', 42)).not.toBe(
      characterSeed('other-character', 42),
    );
  });

  it('different frame → different seed', () => {
    expect(characterSeed('eldrin-mage', 0)).not.toBe(
      characterSeed('eldrin-mage', 1),
    );
  });
});

describe('blendFrames', () => {
  const A = new Uint8ClampedArray([0, 100, 200, 255]);
  const B = new Uint8ClampedArray([255, 155, 55, 255]);

  it('t=0 → frame A', () => {
    expect(blendFrames(A, B, 0)).toEqual(A);
  });

  it('t=1 → frame B', () => {
    expect(blendFrames(A, B, 1)).toEqual(B);
  });

  it('t=0.5 → midpoint average', () => {
    expect(blendFrames(A, B, 0.5)).toEqual(
      new Uint8ClampedArray([127, 127, 127, 255]),
    );
  });

  it('is deterministic', () => {
    expect(blendFrames(A, B, 0.3)).toEqual(blendFrames(A, B, 0.3));
  });

  it('does not mutate inputs', () => {
    const aCopy = new Uint8ClampedArray(A);
    const bCopy = new Uint8ClampedArray(B);
    blendFrames(A, B, 0.5);
    expect(A).toEqual(aCopy);
    expect(B).toEqual(bCopy);
  });

  it('clamps t to [0,1]', () => {
    expect(blendFrames(A, B, -1)).toEqual(A);
    expect(blendFrames(A, B, 2)).toEqual(B);
  });

  it('throws on length mismatch', () => {
    expect(() =>
      blendFrames(new Uint8ClampedArray([0]), new Uint8ClampedArray([0, 0]), 0.5),
    ).toThrow();
  });
});
