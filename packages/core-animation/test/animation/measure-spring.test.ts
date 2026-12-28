import { describe, expect, it } from 'vitest';
import { measureSpring, spring } from '../../src/animation/spring';

describe('measureSpring', () => {
  it('returns a positive integer frame count for a default spring', () => {
    const frames = measureSpring({ fps: 30 });
    expect(Number.isInteger(frames)).toBe(true);
    expect(frames).toBeGreaterThan(0);
  });

  it('returns the same value for identical inputs (deterministic)', () => {
    const args = { fps: 30, config: { damping: 12, mass: 1.5, stiffness: 80 }, from: 10, to: 40 };
    expect(measureSpring(args)).toBe(measureSpring(args));
  });

  it('takes more frames to settle with lower damping', () => {
    const fast = measureSpring({ fps: 30, config: { damping: 20 } });
    const slow = measureSpring({ fps: 30, config: { damping: 1 } });
    expect(slow).toBeGreaterThan(fast);
  });

  // relationship to spring()

  it('matches the frame at which spring() is effectively at rest', () => {
    const fps = 30;
    const settleFrame = measureSpring({ fps });
    // At settleFrame, spring() should be within rest threshold of `to`.
    const value = spring({ frame: settleFrame, fps });
    expect(Math.abs(value - 1)).toBeLessThan(0.01);
  });

  it('is consistent with durationInFrames derivation: measureSpring gives the natural duration', () => {
    const natural = measureSpring({ fps: 30 });
    // A spring with durationInFrames = natural should reach ~target at frame `natural`.
    const value = spring({ frame: natural, fps: 30, durationInFrames: natural });
    expect(Math.abs(value - 1)).toBeLessThan(0.05);
  });

  // validation edge cases

  it('throws for invalid fps (inherited from spring validation)', () => {
    expect(() => measureSpring({ fps: 0 } as never)).toThrow();
    expect(() => measureSpring({ fps: -30 } as never)).toThrow();
  });

  it('returns 0 when from === to (already at rest)', () => {
    expect(measureSpring({ fps: 30, from: 5, to: 5 })).toBe(0);
  });
});
