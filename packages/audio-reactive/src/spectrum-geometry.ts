/**
 * BF-511: spectrum-to-geometry — pure, deterministic mappings from a spectrum
 * row (per-frame magnitudes 0..1, as produced by `analyzeAudio`) to
 * SVG-ready shapes. No React, no DOM: components live in `components.tsx`
 * and compositions wire them to `useSpectrum(src)`.
 *
 * Every function is total: empty/degenerate inputs yield zero-shaped or
 * empty results, never NaN.
 */

/** One bar of a spectrum visualisation, in unit fractions (0..1). */
export interface BarSpec {
  /** Left edge as a fraction of the visual width. */
  readonly x: number;
  /** Bar width as a fraction of the visual width. */
  readonly width: number;
  /** Bar height as a fraction of the visual height (0 = invisible). */
  readonly height: number;
  /** Normalised bucket value (0..1) the height derives from. */
  readonly value: number;
}

export interface SpectrumBarsOptions {
  /** Number of bars to bucket the spectrum into. Default 8. */
  readonly barCount?: number;
  /** Value → height multiplier. Default 1. */
  readonly gain?: number;
  /** Minimum height for silent bars (fraction). Default 0. */
  readonly floor?: number;
  /** Fraction of each bar's slot left empty between bars. Default 0.25. */
  readonly gap?: number;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Buckets the spectrum into `barCount` adjacent groups (bucket value = the
 * group max, the visually natural peak per bar) and lays the bars out across
 * the unit width with a gap.
 */
export const spectrumToBars = (
  spectrum: readonly number[],
  options: SpectrumBarsOptions = {},
): readonly BarSpec[] => {
  const { barCount = 8, gain = 1, floor = 0, gap = 0.25 } = options;
  if (!Number.isInteger(barCount) || barCount < 1) {
    throw new Error(`spectrumToBars(): barCount must be an integer >= 1, but got ${barCount}.`);
  }
  const slot = 1 / barCount;
  const width = slot * (1 - gap);
  const bars: BarSpec[] = [];
  for (let i = 0; i < barCount; i++) {
    const from = Math.floor((i * spectrum.length) / barCount);
    const to = Math.floor(((i + 1) * spectrum.length) / barCount);
    let value = 0;
    for (let b = from; b < to; b++) {
      const v = spectrum[b];
      if (v > value) value = v;
    }
    value = clamp01(value);
    bars.push({
      x: i * slot + (slot * gap) / 2,
      width,
      height: clamp01(floor + gain * value),
      value,
    });
  }
  return bars;
};

export interface SpectrumRingOptions {
  /** Radial sample points (default: one per bin, sampled down when larger). */
  readonly points?: number;
  /** Radius at value 0 (unit space). Default 0.35. */
  readonly baseRadius?: number;
  /** Value → radius growth factor. Default 0.65. */
  readonly gain?: number;
  /** Centre in unit space. Default [0.5, 0.5]. */
  readonly center?: readonly [number, number];
}

const f4 = (n: number): string => n.toFixed(4);

/**
 * A closed radial SVG path (unit space) whose radius at angle tracks the
 * spectrum magnitude. Fewer than 3 usable points (or an empty spectrum)
 * yields the empty string — a ring needs at least a triangle.
 */
export const spectrumToRingPath = (
  spectrum: readonly number[],
  options: SpectrumRingOptions = {},
): string => {
  const { points, baseRadius = 0.35, gain = 0.65, center = [0.5, 0.5] } = options;
  if (spectrum.length === 0) return '';
  const requested = points ?? spectrum.length;
  if (!Number.isInteger(requested) || requested < 3) return '';
  const n = Math.min(requested, spectrum.length);
  if (n < 3) return '';

  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    // Linear sample position across the bins (deterministic, no randomness).
    const bin = n === spectrum.length ? i : Math.round((i * (spectrum.length - 1)) / (n - 1));
    const value = clamp01(spectrum[bin]);
    const radius = baseRadius * (1 + gain * value);
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    const x = center[0] + radius * Math.cos(angle);
    const y = center[1] + radius * Math.sin(angle);
    parts.push(i === 0 ? `M ${f4(x)} ${f4(y)}` : `L ${f4(x)} ${f4(y)}`);
  }
  return `${parts.join(' ')} Z`;
};
