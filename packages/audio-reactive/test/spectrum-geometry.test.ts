/**
 * BF-511: spectrum-to-geometry — pure, deterministic mappings from a
 * spectrum row to SVG-ready bar rects and ring paths.
 */
import { describe, expect, it } from 'vitest';
import { spectrumToBars, spectrumToRingPath } from '../src/spectrum-geometry';

describe('spectrumToBars', () => {
  const spectrum = [0.1, 0.5, 0.9, 0.3, 0.2, 0.8, 0.4, 0.6];

  it('groups bins into barCount bars with bucket-max values', () => {
    const bars = spectrumToBars(spectrum, { barCount: 4 });
    expect(bars).toHaveLength(4);
    // 4 bars over 8 bins = adjacent pairs; value = bucket max
    expect(bars.map((b) => b.value)).toEqual([0.5, 0.9, 0.8, 0.6]);
  });

  it('lays bars out as fractions of the unit width with a gap', () => {
    const bars = spectrumToBars(spectrum, { barCount: 4, gap: 0.5 });
    // each slot = 0.25 wide; bar width = slot*(1-gap) = 0.125
    for (const b of bars) {
      expect(b.width).toBeCloseTo(0.125, 6);
    }
    expect(bars[0].x).toBeCloseTo(0.0625, 6);
    expect(bars[3].x + bars[3].width).toBeCloseTo(0.9375, 6);
  });

  it('height = gain * value (clamped 0..1), floor lifts zeros', () => {
    // buckets: [0,0] -> max 0 (floor only), [1,0] -> max 1
    const bars = spectrumToBars([0, 0, 1, 0], { barCount: 2, gain: 0.8, floor: 0.05 });
    expect(bars[0].height).toBeCloseTo(0.05, 6);
    expect(bars[1].height).toBeCloseTo(0.85, 6); // 0.05 + 0.8*1
  });

  it('clamps out-of-range values', () => {
    const bars = spectrumToBars([0, 5, -3], { barCount: 1, gain: 1 });
    expect(bars[0].value).toBe(1);
    expect(bars[0].height).toBe(1);
  });

  it('handles an empty spectrum with zero-height bars', () => {
    const bars = spectrumToBars([], { barCount: 3 });
    expect(bars).toHaveLength(3);
    expect(bars.every((b) => b.height === 0 && b.value === 0)).toBe(true);
  });

  it('is deterministic', () => {
    expect(spectrumToBars(spectrum, { barCount: 4 })).toEqual(spectrumToBars(spectrum, { barCount: 4 }));
  });
});

describe('spectrumToRingPath', () => {
  const spectrum = [0.2, 0.6, 1, 0.4, 0.8, 0.3, 0.5, 0.7];

  it('returns a closed SVG path in unit space', () => {
    const d = spectrumToRingPath(spectrum, { points: 8 });
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    // 8 points -> 8 coordinate pairs
    expect(d.split('L').length).toBe(8);
  });

  it('bigger values push the radius outward (longer path coordinates)', () => {
    const quiet = spectrumToRingPath([0, 0, 0, 0], { points: 4, baseRadius: 0.3, gain: 0.6 });
    const loud = spectrumToRingPath([1, 1, 1, 1], { points: 4, baseRadius: 0.3, gain: 0.6 });
    const maxCoord = (d: string) =>
      Math.max(...d.slice(1, -1).split(/[ML ]+/).filter(Boolean).map(Number).map(Math.abs));
    expect(maxCoord(loud)).toBeGreaterThan(maxCoord(quiet));
  });

  it('is deterministic and fixed-precision (stable strings)', () => {
    const a = spectrumToRingPath(spectrum, { points: 8 });
    const b = spectrumToRingPath(spectrum, { points: 8 });
    expect(a).toBe(b);
    expect(a).toMatch(/^M -?\d+\.\d{4} -?\d+\.\d{4}/);
  });

  it('degrades to empty string for degenerate inputs', () => {
    expect(spectrumToRingPath([], { points: 8 })).toBe('');
    expect(spectrumToRingPath([0.5], { points: 8 })).toBe('');
  });

  it('samples down when points < spectrum length', () => {
    const d = spectrumToRingPath(spectrum, { points: 4 });
    expect(d.split('L').length).toBe(4);
  });
});
