/** Environment hook. */
export { useBrandlyFramesEnvironment } from './use-brandly-frames-environment.js';
export type { BrandlyFramesEnvironment } from '@brandlyframes/core-utils';

/** Frame-scoped hooks. */
export { useCurrentFrame } from './use-current-frame.js';
export { useVideoConfig } from './use-video-config.js';
export { usePixelDensity } from './use-pixel-density.js';
export { useCurrentScale } from './use-current-scale.js';
export { useIsInsideNonPremountFreeze } from './use-is-inside-non-premount-freeze.js';
export { useBufferState, type BufferState, type BufferedRange, type MediaElementLike } from './use-buffer-state.js';
export { computeBufferState } from './use-buffer-state.js';

/** Audio-reactive hooks (require AudioDataProvider + FrameContextProvider). */
export {
  useAudioData,
  useBeat,
  useLoudness,
  useSpectrum,
  type AudioFrameData,
} from './use-audio-data.js';

/** Audio analysis engine (parse once, sample per frame). */
export {
  analyzeAudioBuffer,
  getAudioAnalysis,
  getLoudnessAtFrame,
  getSpectrumAtFrame,
  getBeatAtFrame,
  type AudioAnalysis,
  type AnalyzeAudioOptions,
  type AudioBufferLike,
  type Beat,
} from './audio-analysis.js';