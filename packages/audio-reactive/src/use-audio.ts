/**
 * `useAudio` — React hook wrapper over {@link analyzeAudio}.
 *
 * Analyzes a WAV source once and exposes the analysis plus `frame`-indexed
 * accessors. The analysis is memoized on the source and on the option
 * *values*, so callers can pass an inline options object without
 * re-analyzing on every render. Buffer sources are also cached across
 * components, so several layers reacting to the same track share one pass.
 * Deterministic: the same source + options always yields the same analysis.
 */

import { useMemo } from 'react';
import {
  analyzeAudio,
  getBeatAtFrame,
  type AnalyzeAudioOptions,
  type AudioAnalysis,
  type Beat,
} from './audio-reactive.js';

export interface UseAudioResult {
  /** The full analysis, or null if the source could not be decoded. */
  readonly analysis: AudioAnalysis | null;
  /** The beat at or before the given composition frame. */
  readonly beatAt: (frame: number) => Beat | null;
  /** The spectrum row at the given composition frame. */
  readonly spectrumAt: (frame: number) => readonly number[] | undefined;
  /** Loudness [0,1] at the given composition frame. */
  readonly loudnessAt: (frame: number) => number;
}

/** A WAV file path (Node only) or the WAV bytes (any environment). */
export type AudioSource = string | Uint8Array | ArrayBuffer;

/** Buffer source → (options key → analysis). Entries die with the buffer. */
const bufferCache = new WeakMap<object, Map<string, AudioAnalysis | null>>();

/** Stable key for the option values (plain numbers/booleans only). */
const optionsKey = (o: AnalyzeAudioOptions): string =>
  JSON.stringify([
    o.fps,
    o.spectrum && Object.entries(o.spectrum).sort(),
    o.beats && Object.entries(o.beats).sort(),
  ]);

const analyzeSafely = (src: AudioSource, options: AnalyzeAudioOptions): AudioAnalysis | null => {
  try {
    return analyzeAudio(src, options);
  } catch {
    return null;
  }
};

const analyzeCached = (src: AudioSource, options: AnalyzeAudioOptions, key: string) => {
  if (typeof src === 'string') return analyzeSafely(src, options);
  let byOptions = bufferCache.get(src);
  if (!byOptions) bufferCache.set(src, (byOptions = new Map()));
  if (!byOptions.has(key)) byOptions.set(key, analyzeSafely(src, options));
  return byOptions.get(key)!;
};

/**
 * Analyze a WAV source and expose per-frame accessors.
 *
 * Pass the WAV bytes to use it in a browser; a file path is read with
 * `node:fs` and so only works under Node (SSR, build-time, rendering).
 *
 * @param src - WAV file path, or the WAV bytes
 * @param options - fps, spectrum, beats options
 */
export function useAudio(src: AudioSource, options: AnalyzeAudioOptions = {}): UseAudioResult {
  const key = optionsKey(options);
  // `options` is read through `key`; its identity is deliberately ignored.
  const analysis = useMemo(() => analyzeCached(src, options, key), [src, key]);

  return useMemo(
    () => ({
      analysis,
      beatAt: (frame: number) => (analysis ? getBeatAtFrame(analysis, frame) : null),
      spectrumAt: (frame: number) => analysis?.spectrum[frame],
      loudnessAt: (frame: number) => analysis?.loudness[frame] ?? 0,
    }),
    [analysis],
  );
}
