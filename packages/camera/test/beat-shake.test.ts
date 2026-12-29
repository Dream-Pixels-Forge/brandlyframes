/**
 * BF-511: beat-synchronized camera shake — deterministic given
 * (beat list, frame, opts). No randomness sources; hashed directions.
 */
import { describe, expect, it } from 'vitest';
import { computeBeatShake } from '../src/beat-shake';

const beats = [
  { frame: 10, strength: 1 },
  { frame: 25, strength: 0.5 },
];

describe('computeBeatShake', () => {
  it('is the identity transform with no beats or before the first beat', () => {
    expect(computeBeatShake([], 5)).toEqual({ x: 0, y: 0, rotation: 0, scale: 1 });
    expect(computeBeatShake(beats, 5)).toEqual({ x: 0, y: 0, rotation: 0, scale: 1 });
  });

  it('peaks at the beat frame and decays to identity after decayFrames', () => {
    const atBeat = computeBeatShake(beats, 10, { amplitude: 12, decayFrames: 15 });
    expect(Math.hypot(atBeat.x, atBeat.y)).toBeGreaterThan(0);
    expect(Math.hypot(atBeat.x, atBeat.y)).toBeLessThanOrEqual(12 + 1e-9);

    const mid = computeBeatShake(beats, 17, { amplitude: 12, decayFrames: 15 });
    expect(Math.hypot(mid.x, mid.y)).toBeLessThan(Math.hypot(atBeat.x, atBeat.y));

    const after = computeBeatShake(beats, 25, { amplitude: 12, decayFrames: 15 });
    // frame 25 has its own (weaker) beat — check a frame past the LAST beat's decay
    const gone = computeBeatShake(beats, 45, { amplitude: 12, decayFrames: 15 });
    expect(gone).toEqual({ x: 0, y: 0, rotation: 0, scale: 1 });
    expect(after.scale).not.toBe(1);
  });

  it('scales with beat strength', () => {
    const strong = computeBeatShake([{ frame: 0, strength: 1 }], 0, { amplitude: 10, decayFrames: 10 });
    const weak = computeBeatShake([{ frame: 0, strength: 0.5 }], 0, { amplitude: 10, decayFrames: 10 });
    expect(Math.hypot(weak.x, weak.y)).toBeCloseTo(Math.hypot(strong.x, strong.y) / 2, 6);
  });

  it('is deterministic — same inputs, identical transform', () => {
    expect(computeBeatShake(beats, 12)).toEqual(computeBeatShake(beats, 12));
  });

  it('seed changes the direction but keeps magnitudes bounded', () => {
    const a = computeBeatShake(beats, 12, { amplitude: 12, seed: 1 });
    const b = computeBeatShake(beats, 12, { amplitude: 12, seed: 2 });
    expect(a).not.toEqual(b);
    // x and y are independent components — each bounded by the amplitude.
    expect(Math.abs(a.x)).toBeLessThanOrEqual(12 + 1e-9);
    expect(Math.abs(a.y)).toBeLessThanOrEqual(12 + 1e-9);
    expect(Math.abs(a.rotation)).toBeLessThanOrEqual(1.5 + 1e-9);
    expect(Math.abs(a.scale - 1)).toBeLessThanOrEqual(0.03 + 1e-9);
  });

  it('never produces NaN for edge configs', () => {
    const t = computeBeatShake([{ frame: 0, strength: 0 }], 0, { decayFrames: 0 });
    expect(Number.isFinite(t.x) && Number.isFinite(t.y) && Number.isFinite(t.rotation) && Number.isFinite(t.scale)).toBe(true);
  });
});
