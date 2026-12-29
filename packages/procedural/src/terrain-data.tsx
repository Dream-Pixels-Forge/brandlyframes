/**
 * BF-515: data-driven terrain — the noise generator's sibling. Instead of
 * fBm, the ridge comes from an elevation matrix (DEM, artwork depth pass,
 * or spectrum rows via {@link spectrumToElevationRows}).
 *
 * Pure and deterministic: same (data, frame, opts) → same points.
 */

/** One ridge point in pixel space (mirrors getTerrainPoints' output). */
export interface TerrainPoint {
  readonly x: number;
  readonly y: number;
}

export interface DataTerrainOptions {
  /** Output width in pixels — one ridge point per column. Default 800. */
  readonly width?: number;
  /** Output height in pixels (elevation maps onto 0..height). Default 400. */
  readonly height?: number;
  /** Flyover speed in data rows per frame. Default 1. */
  readonly speed?: number;
  /** Wrap the row cursor (flyover loops) vs clamp at the last row. Default true. */
  readonly wrap?: boolean;
  /** Explicit [min, max] elevation range; default: the data's own extent. */
  readonly elevationRange?: readonly [number, number];
}

const validateData = (data: readonly (readonly number[])[]): void => {
  if (data.length === 0) {
    throw new Error('getTerrainPointsFromData(): data must not be empty.');
  }
  const cols = data[0].length;
  if (cols === 0) {
    throw new Error('getTerrainPointsFromData(): data rows must not be empty.');
  }
  for (let i = 1; i < data.length; i++) {
    if (data[i].length !== cols) {
      throw new Error(
        `getTerrainPointsFromData(): ragged elevation matrix — row 0 has ${cols} columns but row ${i} has ${data[i].length}.`,
      );
    }
  }
};

/**
 * Ridge points for one frame of a data-driven flyover: the frame scrolls a
 * row cursor through the elevation matrix (wrap or clamp per opts); every
 * output column samples one data column, and elevation maps to y
 * (higher elevation = smaller y = up).
 */
export const getTerrainPointsFromData = (
  data: readonly (readonly number[])[],
  frame: number,
  options: DataTerrainOptions = {},
): readonly TerrainPoint[] => {
  validateData(data);
  const { width = 800, height = 400, speed = 1, wrap = true } = options;
  if (!Number.isInteger(frame) || frame < 0) {
    throw new Error(`getTerrainPointsFromData(): frame must be a non-negative integer, got ${frame}.`);
  }
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new Error('getTerrainPointsFromData(): width and height must be integers >= 1.');
  }
  const rows = data.length;
  const cols = data[0].length;

  let [lo, hi] = options.elevationRange ?? [Infinity, -Infinity];
  if (options.elevationRange === undefined) {
    for (const row of data) {
      for (const v of row) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
  }
  if (!(hi > lo)) {
    throw new Error(
      `getTerrainPointsFromData(): elevation range must satisfy max > min, got [${lo}, ${hi}].`,
    );
  }

  const rawRow = Math.floor(frame * speed);
  const row = wrap ? ((rawRow % rows) + rows) % rows : Math.min(rawRow, rows - 1);
  const points: TerrainPoint[] = [];
  for (let x = 0; x < width; x++) {
    const col = Math.min(cols - 1, Math.floor((x * cols) / width));
    const norm = Math.min(1, Math.max(0, (data[row][col] - lo) / (hi - lo)));
    points.push({ x, y: height * (1 - norm) });
  }
  return points;
};

/**
 * Bridge from per-frame audio spectra to an elevation matrix: each spectrum
 * row becomes one elevation row (bin = column). Feed the result to
 * {@link getTerrainPointsFromData} for spectrum-extruded flyover terrain.
 */
export const spectrumToElevationRows = (
  spectrumRows: readonly (readonly number[])[],
): readonly (readonly number[])[] => spectrumRows.map((row) => [...row]);

// ---------------------------------------------------------------------------
// <TerrainData> component (BF-515)
// ---------------------------------------------------------------------------

import type { CSSProperties, FC } from 'react';
import { useCurrentFrame } from '@brandlyframes/core-context';
import { pointsToPath } from './terrain.js';

export interface TerrainDataProps {
  /** Elevation matrix (rows = flyover distance, columns = lateral). */
  readonly data: readonly (readonly number[])[];
  readonly width?: number;
  readonly height?: number;
  readonly speed?: number;
  readonly wrap?: boolean;
  readonly elevationRange?: readonly [number, number];
  readonly fillColor?: string;
  readonly lineColor?: string;
  readonly style?: CSSProperties;
  readonly className?: string;
}

/**
 * Data-driven terrain ridgeline: the SVG twin of {@link Terrain}, driven by
 * an elevation matrix instead of noise. Frame-exact and deterministic —
 * `frame` scrolls the flyover cursor.
 */
export const TerrainData: FC<TerrainDataProps> = ({
  data,
  width = 800,
  height = 400,
  speed = 1,
  wrap = true,
  elevationRange,
  fillColor = '#0A0A0A',
  lineColor = '#FF6A00',
  ...rest
}) => {
  const frame = useCurrentFrame();
  const points = getTerrainPointsFromData(data, frame, {
    width,
    height,
    speed,
    wrap,
    elevationRange,
  });
  return (
    <svg
      width={width}
      height={height}
      style={{ display: 'block', ...rest.style }}
      className={rest.className}
    >
      <path
        d={pointsToPath([...points])}
        fill={fillColor}
        stroke={lineColor}
        strokeWidth={2}
        strokeLinejoin="round"
        opacity={0.9}
      />
    </svg>
  );
};
