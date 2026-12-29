/**
 * Framework-free utilities — no React, no DOM (safe in render workers and
 * Node): seeded randomness (BF-400), time helpers (BF-401), static asset
 * paths, media cache and input props bootstrap.
 */
export { random, randomInt, randomPick, type RandomSeed } from './random.js';
export { ms, sec, tc } from './time-helpers.js';
export { staticFile } from './static-file.js';
export { watchStaticFile } from './watch-static-file.js';
export { MediaCache } from './media-cache.js';
export { getInputProps, setInputProps } from './input-props.js';
export {
  getBrandlyFramesEnvironment,
  type BrandlyFramesEnvironment,
} from './environment.js';export { parseQueryParams, resolveChoice } from '../variant-resolver.js';
export type { ChoiceResolution, ResolveChoiceOptions } from '../variant-resolver.js';
