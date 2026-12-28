import { describe, expect, it } from 'vitest';
import { assertValidInterpolateEasingOption } from '../../src/animation/interpolate';

describe('assertValidInterpolateEasingOption', () => {
  it('accepts a function easing', () => {
    expect(() => assertValidInterpolateEasingOption((t) => t)).not.toThrow();
    expect(() => assertValidInterpolateEasingOption(Math.sin)).not.toThrow();
  });

  it('returns true when the easing is valid (type guard)', () => {
    const easing = (t: number) => t;
    const result = assertValidInterpolateEasingOption(easing);
    expect(result).toBe(true);
    // TypeScript narrowing: easing is now EasingFunction
    expect(typeof easing).toBe('function');
  });

  it('throws for undefined', () => {
    expect(() => assertValidInterpolateEasingOption(undefined)).toThrow(/easing/);
  });

  it('throws for null', () => {
    expect(() => assertValidInterpolateEasingOption(null)).toThrow(/easing/);
  });

  it('throws for a string', () => {
    expect(() => assertValidInterpolateEasingOption('linear' as never)).toThrow(/easing/);
  });

  it('throws for a number', () => {
    expect(() => assertValidInterpolateEasingOption(42 as never)).toThrow(/easing/);
  });

  it('throws for an object', () => {
    expect(() => assertValidInterpolateEasingOption({} as never)).toThrow(/easing/);
  });
});
