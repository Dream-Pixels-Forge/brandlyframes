/** Environment hook. */
export { useBrandlyFramesEnvironment } from './use-brandly-frames-environment';
export type { BrandlyFramesEnvironment } from '@brandlyframes/core-utils';

/** Frame-scoped hooks. */
export { useCurrentFrame } from './use-current-frame';
export { useVideoConfig } from './use-video-config';
export { usePixelDensity } from './use-pixel-density';
export { useCurrentScale } from './use-current-scale';
export { useIsInsideNonPremountFreeze } from './use-is-inside-non-premount-freeze';
export { useBufferState, type BufferState, type BufferedRange, type MediaElementLike } from './use-buffer-state';
export { computeBufferState } from './use-buffer-state';

/** Audio-reactive hooks (require AudioDataProvider + FrameContextProvider). */
export {
  useAudioData,
  useBeat,
  useLoudness,
  useSpectrum,
  type AudioFrameData,
} from './use-audio-data';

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
} from './audio-analysis';