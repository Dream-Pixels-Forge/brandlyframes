/**
 * Frame context, video config, audio data provider, and frame hooks — all
 * framework-free React context and hooks for the BrandlyFrames timeline engine.
 *
 * Every hook requires a {@link FrameContextProvider} ancestor (mounted
 * automatically by <Composition>). Without one they throw a helpful error,
 * keeping SSR and render workers deterministic.
 */
export { FrameContext, VideoConfigContext, type VideoConfig } from './frame-context';
export { FrameContextProvider, type FrameContextProviderProps } from './frame-context-provider';
export { FreezeContext, type FreezeContextProviderProps } from './freeze-context';
export { FreezeContextProvider } from './freeze-context';
export { AudioDataContext, AudioDataProvider, type AudioDataProviderProps } from './audio-data-context';

/** Environment hook. */
export { useBrandlyFramesEnvironment } from '../hooks/use-brandly-frames-environment';
export type { BrandlyFramesEnvironment } from '@brandlyframes/core-utils';

/** Frame-scoped hooks. */
export { useCurrentFrame } from '../hooks/use-current-frame';
export { useVideoConfig } from '../hooks/use-video-config';
export { usePixelDensity } from '../hooks/use-pixel-density';
export { useCurrentScale } from '../hooks/use-current-scale';
export { useIsInsideNonPremountFreeze } from '../hooks/use-is-inside-non-premount-freeze';
export { useBufferState, type BufferState, type BufferedRange, type MediaElementLike } from '../hooks/use-buffer-state';
export { computeBufferState } from '../hooks/use-buffer-state';

/** Audio-reactive hooks (require AudioDataProvider + FrameContextProvider). */
export {
  useAudioData,
  useBeat,
  useLoudness,
  useSpectrum,
  type AudioFrameData,
} from '../hooks/use-audio-data';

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
} from '../hooks/audio-analysis';