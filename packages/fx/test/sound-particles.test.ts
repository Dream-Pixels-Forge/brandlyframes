import { describe, expect, it } from 'vitest';
import {
  createSoundParticles,
  modulateFromSpectrum,
  renderSoundParticles,
  type SoundFrameInput,
  type Particle,
} from '../src/sound-particles';

const flatSpec = new Array(32).fill(0.5);
const quietSpec = new Array(32).fill(0.05);

const baseParticle: Particle = { x: 0.5, y: 0.5, size: 2, opacity: 0.6, id: 7 };

describe('modulateFromSpectrum', () => {
  it('scales particle size up with the size-bin magnitude', () => {
    const big = modulateFromSpectrum(baseParticle, { spectrum: flatSpec, beat: 0 });
    const small = modulateFromSpectrum(baseParticle, { spectrum: quietSpec, beat: 0 });
    expect(big.size).toBeGreaterThan(small.size);
  });

  it('lifts opacity with the opacity-bin magnitude', () => {
    const bright = modulateFromSpectrum(baseParticle, { spectrum: flatSpec, beat: 0 });
    const dim = modulateFromSpectrum(baseParticle, { spectrum: quietSpec, beat: 0 });
    expect(bright.opacity).toBeGreaterThan(dim.opacity);
  });

  it('a beat pushes particles radially outward from center', () => {
    const edge: Particle = { x: 0.8, y: 0.5, size: 1, opacity: 0.5, id: 1 };
    const noBeat = modulateFromSpectrum(edge, { spectrum: quietSpec, beat: 0 });
    const beat = modulateFromSpectrum(edge, { spectrum: quietSpec, beat: 1 });
    // x=0.8 is right of center → beat pushes it further right.
    expect(beat.x).toBeGreaterThan(noBeat.x);
    expect(beat.y).toBe(noBeat.y); // no vertical offset
  });

  it('clamps opacity to 1', () => {
    const hot: Particle = { x: 0.5, y: 0.5, size: 1, opacity: 0.99, id: 0 };
    const out = modulateFromSpectrum(hot, { spectrum: flatSpec, beat: 1 });
    expect(out.opacity).toBeLessThanOrEqual(1.0001);
  });

  it('is deterministic: same particle + input → same output', () => {
    const a = modulateFromSpectrum(baseParticle, { spectrum: flatSpec, beat: 0.4 });
    const b = modulateFromSpectrum(baseParticle, { spectrum: flatSpec, beat: 0.4 });
    expect(a).toEqual(b);
  });
});

describe('createSoundParticles', () => {
  const input: SoundFrameInput = { spectrum: flatSpec, beat: 0.5 };

  it('samples deterministically per frame + audio', () => {
    const sys = createSoundParticles('embers', 64, 42);
    const a = sys.at(3, 10, input);
    const b = sys.at(3, 10, input);
    expect(a).toEqual(b);
  });

  it('different audio inputs produce different modulation on the same particle', () => {
    const sys = createSoundParticles('dust', 32, 1);
    const loud = sys.at(0, 0, { spectrum: flatSpec, beat: 1 });
    const quiet = sys.at(0, 0, { spectrum: quietSpec, beat: 0 });
    expect(loud.size).toBeGreaterThan(quiet.size);
  });

  it('.all() returns the full modulated field', () => {
    const sys = createSoundParticles('dust', 16, 0);
    const field = sys.all(0, input);
    expect(field).toHaveLength(16);
  });
});

describe('renderSoundParticles', () => {
  it('renders a transparent-to-opaque field (non-empty output on a beat)', () => {
    const sys = createSoundParticles('embers', 40, 99);
    const out = renderSoundParticles(sys, 5, 32, 32, { spectrum: flatSpec, beat: 1 });
    // At least some pixels are lit.
    let lit = 0;
    for (let i = 0; i < out.length; i += 4) {
      if (out[i]! > 0 || out[i + 1]! > 0 || out[i + 2]! > 0) lit++;
    }
    expect(lit).toBeGreaterThan(0);
  });

  it('is deterministic: same frame + audio → identical pixels', () => {
    const sys = createSoundParticles('snow', 40, 7);
    const input: SoundFrameInput = { spectrum: flatSpec, beat: 0.3 };
    const a = renderSoundParticles(sys, 2, 16, 16, input);
    const b = renderSoundParticles(sys, 2, 16, 16, input);
    expect(a).toEqual(b);
  });

  it('louder audio (bigger size bins) produces more lit pixels', () => {
    const sys = createSoundParticles('dust', 40, 7);
    const count = (out: Uint8ClampedArray) => {
      let n = 0;
      for (let i = 0; i < out.length; i += 4) {
        if (out[i]! > 0 || out[i + 1]! > 0 || out[i + 2]! > 0) n++;
      }
      return n;
    };
    const quiet = count(renderSoundParticles(sys, 2, 32, 32, { spectrum: quietSpec, beat: 0 }));
    const loud = count(renderSoundParticles(sys, 2, 32, 32, { spectrum: flatSpec, beat: 1 }));
    expect(loud).toBeGreaterThanOrEqual(quiet);
  });
});
