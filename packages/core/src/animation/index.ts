/**
 * Animation utilities for BrandlyFrames — pure TypeScript, zero React or
 * DOM imports (safe to use in render workers and Node).
 */
export { Easing, type EasingCollection, type EasingFunction } from './easing.js';
export { interpolate, type ExtrapolateType, type InterpolateOptions } from './interpolate.js';
export { interpolateColors } from './interpolate-colors.js';
export { spring, type SpringConfig, type SpringProps } from './spring.js';
