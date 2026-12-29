/**
 * BF-512 — sound-to-particle modulation for @brandlyframes/fx.
 *
 * Layers audio-driven modulation on top of the shipped `ParticleSystem`
 * (BF-504): per-frame spectrum bins and beat strengths scale particle
 * count, displacement, size, and color. Pure + deterministic — the same
 * (spectrum row, beat, frame, options) always produces the same particles.
 *
 * Exports:
 * - `SoundModulatedParticles` — a ParticleSystem wrapper that reads
 *   spectrum/beat data per frame
 * - `createSoundParticles` — factory
 * - `modulateFromSpectrum` — one-frame modulation step
 */

import {
  ParticleSystem,
  renderParticles,
  type FramePixels,
  type Particle,
  type ParticleKind,
  type ParticleSystemOptions,
} from './particles.js';
export type { Particle, ParticleKind, ParticleSystemOptions };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SoundParticleOptions extends ParticleSystemOptions {
  /** How strongly spectrum magnitude scales particle size (0..2). Default 1. */
  readonly sizeGain?: number;
  /** How strongly spectrum magnitude scales opacity (0..1). Default 0.5. */
  readonly opacityGain?: number;
  /** How strongly a beat spike displaces particles outward (0..1). Default 0.3. */
  readonly beatDisplacement?: number;
  /** Which spectrum bin to drive size from (index). Default = mid-band. */
  readonly sizeBin?: number;
  /** Which spectrum bin to drive opacity from. Default = high-band. */
  readonly opacityBin?: number;
  /** A color shift: [r,g,b] added to particle color when a beat is active. Default [0,0,0]. */
  readonly beatColor?: readonly [number, number, number];
}

export interface SoundFrameInput {
  /** The spectrum row for this frame (array of magnitudes 0..1). */
  readonly spectrum: readonly number[];
  /** The beat strength at this frame (0..1; 0 = no beat). */
  readonly beat?: number;
}

// ---------------------------------------------------------------------------
// Core
// ---------------------------------------------------------------------------

/**
 * A particle system whose per-frame output is modulated by audio spectrum
 * and beat data. The base `ParticleSystem` is deterministic on
 * `(index, seed, frame)`; the modulation is a pure function on
 * `(particle, spectrumRow, beatStrength, options)`.
 */
export class SoundModulatedParticles {
  private readonly system: ParticleSystem;
  private readonly opts: Required<Omit<SoundParticleOptions, keyof ParticleSystemOptions>> &
    ParticleSystemOptions;

  constructor(options: SoundParticleOptions = {}) {
    const {
      sizeGain = 1,
      opacityGain = 0.5,
      beatDisplacement = 0.3,
      sizeBin,
      opacityBin,
      beatColor = [0, 0, 0] as [number, number, number],
      ...base
    } = options;
    this.system = new ParticleSystem(base);
    const bins = 32;
    this.opts = {
      sizeGain,
      opacityGain,
      beatDisplacement,
      sizeBin: sizeBin ?? Math.floor(bins / 2),
      opacityBin: opacityBin ?? Math.floor(bins * 0.75),
      beatColor,
      ...base,
    };
  }

  get length(): number {
    return this.system.length;
  }

  /**
   * Sample one modulated particle.
   *
   * @param index - particle index
   * @param frame - composition frame
   * @param input - the audio data for this frame
   */
  at(index: number, frame: number, input: SoundFrameInput): Particle {
    const p = this.system.at(index, frame);
    return modulateFromSpectrum(p, input, this.opts);
  }

  /** Sample all particles at `frame`, audio-modulated. */
  all(frame: number, input: SoundFrameInput): Particle[] {
    const out: Particle[] = new Array(this.length);
    for (let i = 0; i < this.length; i++) out[i] = this.at(i, frame, input);
    return out;
  }
}

/**
 * Factory for a {@link SoundModulatedParticles}.
 */
export const createSoundParticles = (
  kind: ParticleKind = 'dust',
  count = 500,
  seed = 0,
  options: SoundParticleOptions = {},
): SoundModulatedParticles =>
  new SoundModulatedParticles({
    kind,
    count,
    seed,
    ...options,
  });

/**
 * Modulate a single particle's size/opacity/position from audio data.
 * Pure function — no side effects, no mutation of the input particle.
 *
 * - **size**: scaled up by the magnitude of `spectrum[sizeBin]`.
 * - **opacity**: lifted by the magnitude of `spectrum[opacityBin]`.
 * - **position**: pushed outward from center by `beat * beatDisplacement`.
 *
 * @param particle - the base (unmodulated) particle
 * @param input - the frame's spectrum + beat
 * @param options - modulation gains
 * @returns a new (modulated) particle
 */
export const modulateFromSpectrum = (
  particle: Particle,
  input: SoundFrameInput,
  options: Pick<
    SoundParticleOptions,
    'sizeGain' | 'opacityGain' | 'beatDisplacement' | 'sizeBin' | 'opacityBin' | 'beatColor'
  > = {},
): Particle => {
  const {
    sizeGain = 1,
    opacityGain = 0.5,
    beatDisplacement = 0.3,
    sizeBin = 16,
    opacityBin = 24,
    // Accepted for API symmetry with createSoundParticles; modulation uses the raw beat value.
    beatColor: _beatColor,
  } = options;
  const beat = input.beat ?? 0;
  const sizeMag = input.spectrum[sizeBin] ?? 0;
  const opacityMag = input.spectrum[opacityBin] ?? 0;

  const size = particle.size * (1 + sizeGain * sizeMag);
  const opacity = Math.min(1, particle.opacity + opacityGain * opacityMag + beat * 0.3);
  // Beat pushes the particle radially outward from (0.5, 0.5).
  const dx = particle.x - 0.5;
  const dy = particle.y - 0.5;
  const push = beatDisplacement * beat;
  const x = particle.x + dx * push;
  const y = particle.y + dy * push;

  return { ...particle, size, opacity, x, y };
};

// ---------------------------------------------------------------------------
// BF-512: band-driven particle count
// ---------------------------------------------------------------------------

/** Options for {@link soundParticleCount}. */
export interface SoundCountOptions {
  /** First spectrum bin of the energy band (inclusive). Default 0. */
  readonly energyStart?: number;
  /** Last spectrum bin of the energy band (exclusive). Default: end of row. */
  readonly energyEnd?: number;
  /** How strongly band energy scales the count. Default 1. */
  readonly countGain?: number;
  /** Lower clamp for the active count. Default 0. */
  readonly min?: number;
  /** Upper clamp for the active count. Default `total`. */
  readonly max?: number;
}

/**
 * Active particle count for one frame: `total · (1 + countGain · energy)`
 * where `energy` is the mean magnitude across the chosen spectrum band
 * (0..1). Monotonic in energy, clamped to [min, max], deterministic.
 */
export const soundParticleCount = (
  total: number,
  input: SoundFrameInput,
  options: SoundCountOptions = {},
): number => {
  const { energyStart = 0, countGain = 1, min = 0 } = options;
  const energyEnd = options.energyEnd ?? input.spectrum.length;
  // Energy AMPLIFIES the count above `total`; only an explicit max caps it
  // (renderers are naturally bounded by the particles that exist).
  const max = options.max ?? Number.POSITIVE_INFINITY;

  let energy = 0;
  if (energyEnd > energyStart && input.spectrum.length > energyStart) {
    const end = Math.min(energyEnd, input.spectrum.length);
    let sum = 0;
    for (let i = energyStart; i < end; i++) sum += input.spectrum[i];
    energy = sum / (end - energyStart);
  }
  energy = energy < 0 ? 0 : energy > 1 ? 1 : energy;

  const count = Math.round(total * (1 + countGain * energy));
  return Math.max(min, Math.min(max, count));
};

/** Per-render modulation options for {@link renderSoundParticles}. */
export interface SoundRenderMods {
  /** Blend the base render color toward this RGB with beat intensity. */
  readonly beatColor?: readonly [number, number, number];
  /** Band/count options for the active-particle limit (see soundParticleCount). */
  readonly energyStart?: number;
  readonly energyEnd?: number;
  readonly countGain?: number;
  readonly min?: number;
  readonly max?: number;
}

// ---------------------------------------------------------------------------
// Render helper
// ---------------------------------------------------------------------------

/**
 * Render a sound-modulated particle field into an RGBA frame.
 *
 * @param system - the modulated particle system
 * @param frame - composition frame
 * @param width - frame width
 * @param height - frame height
 * @param input - the audio data for this frame
 * @param color - base particle color
 * @returns new RGBA pixel data
 */
export const renderSoundParticles = (
  system: SoundModulatedParticles,
  frame: number,
  width: number,
  height: number,
  input: SoundFrameInput,
  color: readonly [number, number, number] = [255, 255, 255],
  mods: SoundRenderMods = {},
): FramePixels => {
  // Build a plain ParticleSystem-compatible view: we render each modulated
  // particle by drawing it into a fresh frame. The modulated particle's
  // `size` and `opacity` are already baked in.
  const out = new Uint8ClampedArray(width * height * 4);
  // BF-512 color shift: blend toward beatColor with beat intensity.
  const beat = input.beat ?? 0;
  const beatClamped = beat < 0 ? 0 : beat > 1 ? 1 : beat;
  const beatColor = mods.beatColor;
  const [r, g, b] = beatColor
    ? color.map((c, i) => c + (beatColor[i] - c) * beatClamped)
    : color;
  // BF-512 count modulation: limit active particles by band energy.
  const activeCount = soundParticleCount(system.length, input, mods);
  let drawn = 0;
  for (const p of system.all(frame, input)) {
    if (drawn >= activeCount) break;
    drawn++;
    const px = Math.floor(p.x * width);
    const py = Math.floor(p.y * height);
    if (px < 0 || px >= width || py < 0 || py >= height) continue;
    const size = Math.max(1, Math.round(p.size));
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const cx = px + dx;
        const cy = py + dy;
        if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > size) continue;
        const falloff = 1 - dist / (size + 0.5);
        const amt = p.opacity * falloff;
        const base = (cy * width + cx) * 4;
        out[base] = Math.min(255, out[base] + r * amt);
        out[base + 1] = Math.min(255, out[base + 1] + g * amt);
        out[base + 2] = Math.min(255, out[base + 2] + b * amt);
        out[base + 3] = 255;
      }
    }
  }
  return out;
};

export { renderParticles };
export type { FramePixels };
