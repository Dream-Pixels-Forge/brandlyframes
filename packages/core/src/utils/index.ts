/**
 * Framework-free utilities — re-exported from {@link @brandlyframes/core-utils}.
 * Kept as a re-export shim so existing `brandlyframes` callers keep working
 * during the expand–contract migration of the monolithic core package.
 */
export { random, randomInt, randomPick, type RandomSeed } from '@brandlyframes/core-utils';
export { ms, sec, tc } from '@brandlyframes/core-utils';
export { staticFile } from '@brandlyframes/core-utils';
export { watchStaticFile } from '@brandlyframes/core-utils';
export { MediaCache } from '@brandlyframes/core-utils';
export { getInputProps, setInputProps } from '@brandlyframes/core-utils';
export {
  registerPlugin,
  getPlugin,
  listPlugins,
  clearPlugins,
  type Plugin,
} from '../plugins';
export {
  registerTemplate,
  getTemplate,
  listTemplates,
  clearTemplates,
  type Template,
} from '../template-registry';
export {
  startFrameProfile,
  endFrameProfile,
  getFrameProfile,
  clearFrameProfile,
  type FrameProfileEntry,
} from './frame-profiler';
export {
  analyzeLoudness,
  detectClipping,
  checkAVDrift,
  type LoudnessAnalysis,
  type ClippingReport,
  type AvDriftReport,
} from './loudness';
export { fetchAutoHold } from './fetch-hold';