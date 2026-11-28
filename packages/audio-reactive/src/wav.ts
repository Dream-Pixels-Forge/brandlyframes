/**
 * Deterministic WAV decoding + FFT spectrum + beat detection for
 * @brandlyframes/audio-reactive.
 *
 * No external deps: a hand-rolled 16-bit PCM WAV reader and a radix-2
 * Cooley-Tukey FFT (Bit-reversed order, iterative). All operations are
 * pure — same buffer + options → same output.
 */

// ---------------------------------------------------------------------------
// WAV reader (16-bit PCM, mono/stereo interleaved)
// ---------------------------------------------------------------------------

export interface WavData {
  /** Interleaved samples (stereo kept interleaved: [L0, R0, L1, R1, …]). */
  readonly samples: Float32Array;
  /** Sample rate in Hz. */
  readonly sampleRate: number;
  /** Number of channels (1 or 2). */
  readonly channels: number;
  /** Total frames (samples.length / channels). */
  readonly frameCount: number;
}

/**
 * Parse a RIFF/WAVE buffer into normalized (-1..1) float samples.
 * Supports 16-bit PCM only (the common case for test fixtures).
 *
 * @throws if the buffer is not a valid 16-bit PCM WAV.
 */
export const decodeWav = (buffer: Uint8Array | ArrayBuffer): WavData => {
  const b = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const ascii = (o: number, n: number): string => {
    let s = '';
    for (let i = 0; i < n; i++) s += String.fromCharCode(b[o + i]);
    return s;
  };
  if (ascii(0, 4) !== 'RIFF' || ascii(8, 4) !== 'WAVE') {
    throw new Error('decodeWav: not a RIFF/WAVE file');
  }
  let off = 12;
  let channels = 0;
  let sampleRate = 0;
  let bits = 0;
  let dataOff = -1;
  let dataLen = 0;
  while (off + 8 <= b.length) {
    const id = ascii(off, 4);
    const len = view.getUint32(off + 4, true);
    if (id === 'fmt ') {
      channels = view.getUint16(off + 10, true);
      sampleRate = view.getUint32(off + 12, true);
      bits = view.getUint16(off + 22, true);
    } else if (id === 'data') {
      dataOff = off + 8;
      dataLen = len;
    }
    off += 8 + len + (len & 1); // data blocks are word-aligned
  }
  if (bits !== 16) throw new Error(`decodeWav: unsupported bit depth ${bits} (need 16)`);
  if (channels < 1 || channels > 2)
    throw new Error(`decodeWav: unsupported channel count ${channels}`);
  if (dataOff < 0) throw new Error('decodeWav: no data chunk found');
  const nSamples = Math.min(Math.floor(dataLen / 2), Math.floor((b.length - dataOff) / 2));
  const samples = new Float32Array(nSamples);
  for (let i = 0; i < nSamples; i++) {
    samples[i] = view.getInt16(dataOff + i * 2, true) / 32768;
  }
  return { samples, sampleRate, channels, frameCount: Math.floor(nSamples / channels) };
};

// ---------------------------------------------------------------------------
// FFT (radix-2 iterative Cooley-Tukey, in-place)
// ---------------------------------------------------------------------------

/**
 * In-place real FFT. `re`/`im` must have a length that is a power of two.
 * Deterministic.
 */
export const fft = (re: Float32Array, im: Float32Array): void => {
  const n = re.length;
  if ((n & (n - 1)) !== 0) throw new Error('fft: length must be a power of two');
  // Bit-reversal permutation.
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k];
        const ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr;
        im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr;
        im[i + k + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = ncr;
      }
    }
  }
};

// ---------------------------------------------------------------------------
// Spectrum framing
// ---------------------------------------------------------------------------

/**
 * Next power of two ≥ n (for FFT window sizing).
 */
export const nextPow2 = (n: number): number => {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
};

export interface SpectrumFrameOptions {
  /** FFT window size (power of two). Default 1024. */
  readonly windowSize?: number;
  /** Hop between successive frames, in samples. Default = windowSize/2. */
  readonly hop?: number;
  /** Number of frequency bins to keep (from the lower half of the FFT).
   *  Default 64. */
  readonly bins?: number;
  /** Apply a Hann window before the FFT. Default true. */
  readonly window?: boolean;
}

/**
 * Compute a per-frame magnitude spectrum from interleaved PCM samples.
 * Returns one row per frame; each row has `bins` values in [0,1].
 *
 * Rows are normalised by the single loudest bin across the whole clip, not
 * per row, so relative loudness over time is preserved (a decaying hit
 * shrinks; a quiet passage stays quiet) while the result is independent of
 * the file's overall gain. That loudness contour is what
 * {@link detectBeats} reads onsets from.
 *
 * Row `i` covers samples `[i * hop, i * hop + windowSize)`.
 *
 * Pure + deterministic.
 */
export const spectrumFrames = (wav: WavData, options: SpectrumFrameOptions = {}): number[][] => {
  const { windowSize = 1024, hop, bins = 64, window = true } = options;
  const h = hop ?? windowSize / 2;
  const w = nextPow2(windowSize);
  // Mixdown to mono (averaging channels) so the spectrum is channel-agnostic.
  const mono = wav.channels === 1 ? wav.samples : monoMixdown(wav.samples, wav.channels);
  const hann = window
    ? (() => {
        const a = new Float32Array(w);
        for (let i = 0; i < w; i++) a[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (w - 1)));
        return a;
      })()
    : undefined;
  const nFrames = Math.max(1, Math.floor((mono.length - w) / h) + 1);
  const useBins = Math.min(bins, w / 2);
  const out: number[][] = [];
  let peak = 0;
  for (let f = 0; f < nFrames; f++) {
    const start = f * h;
    const re = new Float32Array(w);
    const im = new Float32Array(w);
    for (let i = 0; i < w; i++) {
      const s = mono[start + i] ?? 0;
      re[i] = (hann ? s * hann[i]! : s) as number;
    }
    fft(re, im);
    // Raw magnitudes of the first `bins` positive-frequency bins (DC zeroed).
    const row = new Array<number>(useBins);
    row[0] = 0;
    for (let k = 1; k < useBins; k++) {
      const m = Math.hypot(re[k], im[k]);
      row[k] = m;
      if (m > peak) peak = m;
    }
    out.push(row);
  }
  // Global normalisation: the loudest bin in the clip becomes 1.0.
  if (peak > 0) for (const row of out) for (let k = 0; k < row.length; k++) row[k] = row[k]! / peak;
  return out;
};

/**
 * Average interleaved channels into one mono track.
 * @internal shared with `analysis.ts`; not re-exported from the package.
 */
export const monoMixdown = (samples: Float32Array, channels: number): Float32Array => {
  const n = Math.floor(samples.length / channels);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let c = 0; c < channels; c++) sum += samples[i * channels + c] ?? 0;
    out[i] = sum / channels;
  }
  return out;
};

// ---------------------------------------------------------------------------
// Beat detection (spectral-flux style, deterministic)
// ---------------------------------------------------------------------------

export interface BeatDetectionOptions {
  /**
   * Minimum seconds between two beats (refractory period). Within the gap
   * the stronger onset wins. Default 0.1 (up to 600 BPM).
   */
  readonly minBeatGapSec?: number;
  /** A beat must exceed this multiple of the local mean flux. Default 1.5. */
  readonly threshold?: number;
  /**
   * Absolute flux floor, as a fraction of the clip's largest flux, below
   * which nothing counts as a beat. Default 0.1.
   */
  readonly floor?: number;
  /** A beat must be the flux maximum within ± this many seconds. Default 0.03. */
  readonly peakWindowSec?: number;
  /** Half-width in seconds of the local-mean window. Default 0.1. */
  readonly averageWindowSec?: number;
  /**
   * Log-compression factor applied to magnitudes before flux:
   * `log1p(compression * m)`. Higher values weight quiet partials (hats,
   * transients) more against loud tonal energy. Default 100; 0 disables.
   */
  readonly compression?: number;
  /**
   * FFT window size the spectrum was computed with, used to timestamp each
   * row at its window centre. Default `2 * hop` (the {@link spectrumFrames}
   * default).
   */
  readonly windowSize?: number;
}

/**
 * Detect beats (onsets) from a pre-computed spectrum, offline.
 *
 * 1. Onset strength: positive spectral flux of log-compressed magnitudes
 *    (summed increase per bin since the previous row). The row before the
 *    clip counts as silence, so a clip that opens on a hit has a beat at
 *    frame 0.
 * 2. Peak picking: a row is a beat if it is the flux maximum within
 *    ±`peakWindowSec`, exceeds `threshold` × the mean flux within
 *    ±`averageWindowSec`, and exceeds the absolute `floor`.
 * 3. Refractory: two beats closer than `minBeatGapSec` keep the stronger.
 *
 * Each beat is timestamped at its window centre. Needs a spectrum that
 * preserves loudness over time, such as {@link spectrumFrames}' output;
 * rows normalised individually carry no onset information.
 * Pure + deterministic.
 *
 * @param spectrum - rows of magnitude bins (from {@link spectrumFrames})
 * @param sampleRate - the source sample rate
 * @param fps - target composition fps (beats are timestamped in frames)
 * @param hop - the spectrum's hop in samples
 * @returns beats sorted by frame, each with a strength in [0.5, 1]
 */
export const detectBeats = (
  spectrum: readonly number[][],
  sampleRate: number,
  fps: number,
  hop: number,
  options: BeatDetectionOptions = {},
): { readonly frame: number; readonly strength: number }[] => {
  const {
    minBeatGapSec = 0.1,
    threshold = 1.5,
    floor = 0.1,
    peakWindowSec = 0.03,
    averageWindowSec = 0.1,
    compression = 100,
    windowSize = 2 * hop,
  } = options;
  const rowsPerSec = sampleRate / hop;
  const toRows = (sec: number) => Math.max(1, Math.round(sec * rowsPerSec));
  const compress = compression > 0 ? (m: number) => Math.log1p(compression * m) : (m: number) => m;

  // 1. Onset strength per row.
  const flux: number[] = [];
  let prev: readonly number[] = [];
  let maxFlux = 0;
  for (const raw of spectrum) {
    const row = raw.map(compress);
    let f = 0;
    for (let k = 0; k < row.length; k++) {
      const d = row[k]! - (prev[k] ?? 0);
      if (d > 0) f += d;
    }
    flux.push(f);
    if (f > maxFlux) maxFlux = f;
    prev = row;
  }
  if (maxFlux === 0) return [];

  // 2. Peak picking.
  const peakRows = toRows(peakWindowSec);
  const avgRows = toRows(averageWindowSec);
  const absFloor = floor * maxFlux;
  const candidates: { row: number; flux: number }[] = [];
  for (let i = 0; i < flux.length; i++) {
    const v = flux[i]!;
    if (v <= absFloor) continue;
    let isMax = true;
    for (let j = Math.max(0, i - peakRows); j <= Math.min(flux.length - 1, i + peakRows); j++) {
      // Ties go to the earliest row so a flat-topped onset yields one beat.
      if (flux[j]! > v || (flux[j] === v && j < i)) {
        isMax = false;
        break;
      }
    }
    if (!isMax) continue;
    let sum = 0;
    let count = 0;
    for (let j = Math.max(0, i - avgRows); j <= Math.min(flux.length - 1, i + avgRows); j++) {
      sum += flux[j]!;
      count++;
    }
    if (v > threshold * (sum / count)) candidates.push({ row: i, flux: v });
  }

  // 3. Refractory: within the gap, the stronger onset wins.
  const gapRows = toRows(minBeatGapSec);
  const kept: { row: number; flux: number }[] = [];
  for (const c of candidates) {
    const last = kept[kept.length - 1];
    if (last && c.row - last.row < gapRows) {
      if (c.flux > last.flux) kept[kept.length - 1] = c;
    } else kept.push(c);
  }

  // Strengths rescaled to [0.5, 1]; the strongest beat in the clip = 1.0.
  const top = Math.max(...kept.map((c) => c.flux), 1e-9);
  return kept.map((c) => ({
    frame: Math.max(0, Math.round(((c.row * hop + windowSize / 2) / sampleRate) * fps)),
    strength: 0.5 + 0.5 * (c.flux / top),
  }));
};

// ---------------------------------------------------------------------------
// Synthetic test fixture — a deterministic WAV buffer
// ---------------------------------------------------------------------------

/**
 * Build a minimal 16-bit PCM WAV buffer in memory: a sine wave of
 * `frequency` Hz at `amplitude` (0..1) for `seconds`, at `sampleRate`.
 * Used by tests so CI never needs a real audio file.
 */
export const makeWav = (
  frequency: number,
  seconds: number,
  sampleRate = 44100,
  amplitude = 0.5,
): Uint8Array => {
  const nFrames = Math.floor(seconds * sampleRate);
  const nSamples = nFrames; // mono
  const dataSize = nSamples * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const b = new Uint8Array(buf);
  const view = new DataView(buf);
  const writeStr = (o: number, s: string): void => {
    for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i);
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  for (let i = 0; i < nSamples; i++) {
    const t = i / sampleRate;
    const s = Math.round(Math.sin(2 * Math.PI * frequency * t) * amplitude * 32767);
    view.setInt16(44 + i * 2, s, true);
  }
  return b;
};

/**
 * Build a WAV with periodic amplitude "hits" — a beat-like signal for
 * beat-detection tests: a 100 Hz tone, amplitude gated at `beatsPerSec`.
 */
export const makeBeatedWav = (
  frequency: number,
  seconds: number,
  beatsPerSec: number,
  sampleRate = 44100,
): Uint8Array => {
  const nFrames = Math.floor(seconds * sampleRate);
  const nSamples = nFrames;
  const dataSize = nSamples * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const b = new Uint8Array(buf);
  const view = new DataView(buf);
  const writeStr = (o: number, s: string): void => {
    for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i);
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  const beatPeriod = 1 / beatsPerSec;
  for (let i = 0; i < nSamples; i++) {
    const t = i / sampleRate;
    // Envelope: a short decay after each beat onset (every beatPeriod sec).
    const phase = t % beatPeriod;
    const env = Math.exp(-phase * 12) * 0.9 + 0.05; // decaying click + floor
    const s = Math.round(Math.sin(2 * Math.PI * frequency * t) * env * 32767);
    view.setInt16(44 + i * 2, s, true);
  }
  return b;
};
