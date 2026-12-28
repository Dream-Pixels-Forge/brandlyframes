/**
 * Animation utilities for BrandlyFrames — pure TypeScript, zero React or
 * DOM imports (safe to use in render workers and Node).
 */
export { Easing, type EasingCollection, type EasingFunction } from './easing';
export {
  interpolate,
  assertValidInterpolateEasingOption,
  type ExtrapolateType,
  type InterpolateOptions,
} from './interpolate';
export { interpolateColors } from './interpolate-colors';
export { parseColor, type RgbaColor } from './parse-color';
export { spring, measureSpring, type SpringConfig, type SpringProps } from './spring';
