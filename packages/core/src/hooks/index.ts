export { useCurrentFrame } from './use-current-frame.js';
export { useVideoConfig } from './use-video-config.js';
export { usePixelDensity } from './use-pixel-density.js';
export { useCurrentScale } from './use-current-scale.js';
export { useIsInsideNonPremountFreeze } from './use-is-inside-non-premount-freeze.js';
export { useBufferState, type BufferState, type BufferedRange, type MediaElementLike } from './use-buffer-state.js';
export { computeBufferState } from './use-buffer-state.js';
export { useAudioData, useBeat, useLoudness, useSpectrum, type AudioFrameData } from './use-audio-data.js';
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
