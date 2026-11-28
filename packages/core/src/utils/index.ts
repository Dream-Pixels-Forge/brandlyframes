/**
 * Framework-free utilities — no React, no DOM (safe in render workers and
 * Node): input props bootstrap, static asset paths, seeded randomness
 * (BF-400) and time helpers (BF-401).
 */
export { getInputProps, setInputProps } from './input-props.js';
export { random, randomInt, randomPick, type RandomSeed } from './random.js';
export { staticFile } from './static-file.js';
export { watchStaticFile } from './watch-static-file.js';
export { MediaCache } from './media-cache.js';
export { ms, sec, tc } from './time-helpers.js';
export {
  registerPlugin,
  getPlugin,
  listPlugins,
  clearPlugins,
  type Plugin,
} from '../plugins.js';
export {
  registerTemplate,
  getTemplate,
  listTemplates,
  clearTemplates,
  type Template,
} from '../template-registry.js';
export {
  startFrameProfile,
  endFrameProfile,
  getFrameProfile,
  clearFrameProfile,
  type FrameProfileEntry,
} from './frame-profiler.js';
export {
  analyzeLoudness,
  detectClipping,
  checkAVDrift,
  type LoudnessAnalysis,
  type ClippingReport,
  type AvDriftReport,
} from './loudness.js';
export { fetchAutoHold } from './fetch-hold.js';
