/**
 * Pure timing math for the BrandlyFrames timeline engine.
 * Every frame computation used by the timeline components lives here as a
 * total, deterministic function with no React, DOM or wall-clock dependency.
 */
export { isSequenceVisible, resolveSequenceFrame } from './sequence-frames.js';
export { computeSeriesStarts, totalSeriesDuration } from './series-frames.js';
export { isLoopActive, resolveLoopFrame } from './loop-frames.js';
export { resolveFreezeFrame, type FreezeFrameOverride } from './freeze-frames.js';
export { formatSequenceTrace, type SequenceScope } from './sequence-stack-traces.js';
export {
  formatInvalidValue,
  validateFrame,
  validateLayout,
  validatePositiveInteger,
  validateVideoConfig,
  type VideoConfig,
} from './validate-frame-inputs.js';
