/**
 * BF-511: props-driven, deterministic SVG components over the
 * spectrum-geometry pure functions. Compositions feed them the frame's
 * spectrum row (`useSpectrum(src)` from core-context, or `useAudio` here).
 *
 * No context required: every input is a prop, so renders are a pure function
 * of (spectrum, size, options) — byte-identical per frame.
 */

import { spectrumToBars, spectrumToRingPath } from './spectrum-geometry.js';

export interface SpectrumBarsProps {
  /** The frame's spectrum row (magnitudes 0..1). */
  readonly spectrum: readonly number[];
  readonly width?: number;
  readonly height?: number;
  readonly barCount?: number;
  readonly gain?: number;
  readonly floor?: number;
  readonly gap?: number;
  /** Bar fill colour. Default '#fafafa'. */
  readonly color?: string;
  readonly className?: string;
}

/** A bar visualiser: one rect per spectrum bucket, bottom-aligned. */
export const SpectrumBars = ({
  spectrum,
  width = 320,
  height = 120,
  barCount = 8,
  gain,
  floor,
  gap,
  color = '#fafafa',
  className,
}: SpectrumBarsProps) => {
  const bars = spectrumToBars(spectrum, { barCount, gain, floor, gap });
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      data-testid="spectrum-bars"
    >
      {bars.map((bar, i) => {
        const h = bar.height * height;
        return (
          <rect
            key={i}
            x={bar.x * width}
            y={height - h}
            width={bar.width * width}
            height={h}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

export interface SpectrumRingProps {
  /** The frame's spectrum row (magnitudes 0..1). */
  readonly spectrum: readonly number[];
  readonly width?: number;
  readonly height?: number;
  readonly points?: number;
  readonly baseRadius?: number;
  readonly gain?: number;
  /** Stroke colour. Default '#ff6a00'. */
  readonly color?: string;
  readonly className?: string;
}

/** A radial visualiser: closed path whose radius tracks the spectrum. */
export const SpectrumRing = ({
  spectrum,
  width = 200,
  height = 200,
  points,
  baseRadius,
  gain,
  color = '#ff6a00',
  className,
}: SpectrumRingProps) => {
  const d = spectrumToRingPath(spectrum, { points, baseRadius, gain });
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 1 1"
      preserveAspectRatio="xMidYMid meet"
      data-testid="spectrum-ring"
    >
      {d ? (
        <path d={d} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      ) : null}
    </svg>
  );
};
