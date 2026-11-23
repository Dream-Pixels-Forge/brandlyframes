/**
 * Frame context, video config, audio data provider, and frame hooks — re-exported
 * from {@link @brandlyframes/core-context}. Kept as a re-export shim so existing
 * `brandlyframes` callers keep working during the expand–contract migration.
 */
export { FrameContext, VideoConfigContext, type VideoConfig } from '@brandlyframes/core-context';
export { FrameContextProvider, type FrameContextProviderProps } from '@brandlyframes/core-context';
export { FreezeContext, type FreezeContextProviderProps } from '@brandlyframes/core-context';
export { FreezeContextProvider } from '@brandlyframes/core-context';
export { AudioDataContext, AudioDataProvider, type AudioDataProviderProps } from '@brandlyframes/core-context';
export { useCurrentFrame } from '@brandlyframes/core-context';
export { useVideoConfig } from '@brandlyframes/core-context';
export { usePixelDensity } from '@brandlyframes/core-context';
export { useCurrentScale } from '@brandlyframes/core-context';
export { useIsInsideNonPremountFreeze } from '@brandlyframes/core-context';
export { useBufferState, type BufferState, type BufferedRange, type MediaElementLike } from '@brandlyframes/core-context';
export { computeBufferState } from '@brandlyframes/core-context';
export {
  useAudioData,
  useBeat,
  useLoudness,
  useSpectrum,
  type AudioFrameData,
} from '@brandlyframes/core-context';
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
} from '@brandlyframes/core-context';