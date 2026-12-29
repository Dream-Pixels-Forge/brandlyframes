/**
 * BF-515: data-driven terrain — elevation matrices (not noise) drive the
 * ridge points; spectrum rows build elevation matrices for flyovers.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { FrameContextProvider } from '@brandlyframes/core-context';
import { getTerrainPointsFromData, spectrumToElevationRows, TerrainData } from '../src/terrain-data';

const data = [
  [0, 0.5, 1, 0.2],
  [0.1, 0.6, 0.9, 0.3],
  [0.2, 0.7, 0.8, 0.4],
];

describe('getTerrainPointsFromData', () => {
  it('returns one ridge point per output column', () => {
    const pts = getTerrainPointsFromData(data, 0, { width: 8, height: 100 });
    expect(pts).toHaveLength(8);
    for (const p of pts) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(100);
    }
  });

  it('maps higher elevation to smaller y (up on screen)', () => {
    // column 2 holds the 1.0 peak; column 0 the low values
    const pts = getTerrainPointsFromData(data, 0, { width: 4, height: 100 });
    expect(pts[2].y).toBeLessThan(pts[0].y);
  });

  it('scrolls rows with frame (flyover) and wraps', () => {
    const a = getTerrainPointsFromData(data, 0, { width: 4, height: 100, speed: 1 });
    const b = getTerrainPointsFromData(data, 1, { width: 4, height: 100, speed: 1 });
    expect(a).not.toEqual(b);
    // speed 1, 3 rows: frame 3 wraps to row 0 → identical to frame 0
    const c = getTerrainPointsFromData(data, 3, { width: 4, height: 100, speed: 1 });
    expect(c).toEqual(a);
  });

  it('clamp mode stops at the last row instead of wrapping', () => {
    const pts = getTerrainPointsFromData(data, 99, { width: 4, height: 100, speed: 1, wrap: false });
    const last = getTerrainPointsFromData(data, 2, { width: 4, height: 100, speed: 1 });
    expect(pts).toEqual(last);
  });

  it('honours an explicit elevation range', () => {
    const normal = getTerrainPointsFromData(data, 0, { width: 4, height: 100 });
    const shifted = getTerrainPointsFromData(data, 0, {
      width: 4, height: 100, elevationRange: [0, 2],
    });
    // range [0,2] doubles the denominator → every norm halves → y moves toward height
    expect(shifted[2].y).toBeGreaterThan(normal[2].y);
  });

  it('is deterministic', () => {
    expect(getTerrainPointsFromData(data, 2, { width: 8, height: 100 }))
      .toEqual(getTerrainPointsFromData(data, 2, { width: 8, height: 100 }));
  });

  it('throws on empty or ragged data', () => {
    expect(() => getTerrainPointsFromData([], 0)).toThrow(/empty/i);
    expect(() => getTerrainPointsFromData([[0, 1], [0]], 0)).toThrow(/ragged/i);
  });
});

describe('spectrumToElevationRows', () => {
  it('maps spectrum rows into an elevation matrix', () => {
    const rows = [
      [0.1, 0.5, 0.9],
      [0.9, 0.5, 0.1],
    ];
    const matrix = spectrumToElevationRows(rows);
    expect(matrix).toHaveLength(2);
    expect(matrix[0]).toHaveLength(3);
    expect(matrix[0][2]).toBe(0.9);
  });

  it('is deterministic and passes values through unchanged', () => {
    const rows = [[0.25, 0.75]];
    expect(spectrumToElevationRows(rows)).toEqual(spectrumToElevationRows(rows));
    expect(spectrumToElevationRows(rows)[0]).toEqual([0.25, 0.75]);
  });
});

// ---------------------------------------------------------------------------
// <TerrainData> component (BF-515)
// ---------------------------------------------------------------------------

describe('TerrainData component', () => {
  const render = (frame: number) =>
    renderToString(
      <FrameContextProvider currentFrame={frame} videoConfig={{ fps: 30, width: 800, height: 400, durationInFrames: 30 }}>
        <TerrainData data={data} width={8} height={100} />
      </FrameContextProvider>,
    );

  it('renders an svg path ridge', () => {
    const html = render(0);
    expect(html).toContain('<svg');
    expect(html).toContain('<path');
  });

  it('frame scrolls the flyover (different d per frame)', () => {
    expect(render(0)).not.toEqual(render(1));
  });

  it('is deterministic', () => {
    expect(render(2)).toBe(render(2));
  });
});
