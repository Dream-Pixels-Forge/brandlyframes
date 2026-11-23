/**
 * Frame-scoped hooks — re-exported from {@link @brandlyframes/core-context}.
 * Kept as a shim so existing `brandlyframes` callers keep working.
 */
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