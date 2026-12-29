/**
 * Frame context, video config, audio data provider, and frame hooks — all
 * framework-free React context and hooks for the BrandlyFrames timeline engine.
 *
 * Every hook requires a {@link FrameContextProvider} ancestor (mounted
 * automatically by <Composition>). Without one they throw a helpful error,
 * keeping SSR and render workers deterministic.
 */
export { FrameContext, VideoConfigContext, type VideoConfig } from './frame-context.js';
export { FrameContextProvider, type FrameContextProviderProps } from './frame-context-provider.js';
export { FreezeContext, type FreezeContextProviderProps } from './freeze-context.js';
export { FreezeContextProvider } from './freeze-context.js';
export { AudioDataContext, AudioDataProvider, type AudioDataProviderProps } from './audio-data-context.js';

/** Environment hook. */
export { useBrandlyFramesEnvironment } from '../hooks/use-brandly-frames-environment.js';
export type { BrandlyFramesEnvironment } from '@brandlyframes/core-utils';

/** Frame-scoped hooks. */
export { useCurrentFrame } from '../hooks/use-current-frame.js';
export { useVideoConfig } from '../hooks/use-video-config.js';
export { usePixelDensity } from '../hooks/use-pixel-density.js';
export { useCurrentScale } from '../hooks/use-current-scale.js';
export { useIsInsideNonPremountFreeze } from '../hooks/use-is-inside-non-premount-freeze.js';
export { useBufferState, type BufferState, type BufferedRange, type MediaElementLike } from '../hooks/use-buffer-state.js';
export { computeBufferState } from '../hooks/use-buffer-state.js';

/** Audio-reactive hooks (require AudioDataProvider + FrameContextProvider). */
export {
  useAudioData,
  useBeat,
  useLoudness,
  useSpectrum,
  type AudioFrameData,
} from '../hooks/use-audio-data.js';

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
} from '../hooks/audio-analysis.js';