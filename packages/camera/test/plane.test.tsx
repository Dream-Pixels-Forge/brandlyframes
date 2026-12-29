/**
 * BF-516: 2.5D multiplane — depth-scaled parallax transforms + <Plane>.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { computePlaneTransform, depthMapToParallax, Plane } from '../src/index';
import { FrameContextProvider } from '@brandlyframes/core-context';

const panMove = { mode: 'pan' as const, startFrame: 0, endFrame: 30, panX: 100, panY: 0 };

describe('computePlaneTransform', () => {
  it('the focus-depth plane moves 1:1 with the camera', () => {
    const focus = computePlaneTransform(1, panMove, 30, { focusDepth: 1 });
    const atEnd = computePlaneTransform(1, panMove, 30);
    expect(focus).toEqual(atEnd);
    expect(atEnd.x).toBeCloseTo(100, 6);
  });

  it('nearer planes (smaller z) move further; farther planes move less', () => {
    const near = computePlaneTransform(0.5, panMove, 30, { focusDepth: 1 });
    const far = computePlaneTransform(2, panMove, 30, { focusDepth: 1 });
    expect(Math.abs(near.x)).toBeGreaterThan(Math.abs(far.x));
    expect(near.x).toBeCloseTo(200, 6); // factor 1/0.5 = 2
    expect(far.x).toBeCloseTo(50, 6); // factor 1/2 = 0.5
  });

  it('scales dolly movement with depth too', () => {
    const dolly = { mode: 'dolly' as const, startFrame: 0, endFrame: 10, zoom: 2 };
    const near = computePlaneTransform(0.5, dolly, 10, { focusDepth: 1 });
    expect(near.scale).toBeCloseTo(1 + (2 - 1) * 2, 6); // (scale-1) doubled at factor 2
  });

  it('clamps the depth factor for very near planes', () => {
    const t = computePlaneTransform(0.0001, panMove, 30, { focusDepth: 1, maxFactor: 8 });
    expect(Math.abs(t.x)).toBeLessThanOrEqual(100 * 8 + 1e-6);
  });

  it('throws for non-positive depth', () => {
    expect(() => computePlaneTransform(0, panMove, 0)).toThrow();
    expect(() => computePlaneTransform(-3, panMove, 0)).toThrow();
  });

  it('is deterministic', () => {
    expect(computePlaneTransform(2, panMove, 15)).toEqual(computePlaneTransform(2, panMove, 15));
  });
});

describe('depthMapToParallax', () => {
  it('maps depth values to parallax weights per cell', () => {
    const map = [
      [0, 1],
      [0.5, 0.25],
    ];
    const w = depthMapToParallax(map, { maxOffset: 20 });
    expect(w).toEqual([
      [0, 20],
      [10, 5],
    ]);
  });

  it('inverts when asked (dark = near)', () => {
    const w = depthMapToParallax([[0, 1]], { maxOffset: 20, invert: true });
    expect(w[0][0]).toBe(20);
    expect(w[0][1]).toBe(0);
  });

  it('throws on empty maps', () => {
    expect(() => depthMapToParallax([])).toThrow();
  });
});

describe('Plane', () => {
  const render = (frame: number, z = 1) =>
    renderToString(
      <FrameContextProvider currentFrame={frame} videoConfig={{ fps: 30, width: 100, height: 100, durationInFrames: 30 }}>
        <Plane z={z} move={panMove}>
          <div data-testid="layer">art</div>
        </Plane>
      </FrameContextProvider>,
    );

  it('renders children with a depth-scaled transform', () => {
    const html = render(30, 0.5);
    expect(html).toContain('art');
    expect(html).toMatch(/translateX\(200px\)/); // pan 100 × factor 2
  });

  it('is deterministic', () => {
    expect(render(15, 2)).toBe(render(15, 2));
  });

  it('without a move renders children untransformed (static layer)', () => {
    const html = renderToString(
      <FrameContextProvider currentFrame={0} videoConfig={{ fps: 30, width: 100, height: 100, durationInFrames: 30 }}>
        <Plane z={1}>
          <div>static</div>
        </Plane>
      </FrameContextProvider>,
    );
    expect(html).toContain('static');
    expect(html).not.toMatch(/translateX\([1-9]/);
  });
});
