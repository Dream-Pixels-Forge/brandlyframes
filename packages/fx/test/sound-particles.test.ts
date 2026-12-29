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

// ---------------------------------------------------------------------------
// BF-512 completion: band-driven particle COUNT and beat-driven COLOR shift
// ---------------------------------------------------------------------------

describe('soundParticleCount (BF-512)', () => {
  it('scales with band energy and clamps to [min, max]', async () => {
    const { soundParticleCount } = await import('../src/sound-particles');
    const loud = new Array(32).fill(1);
    const half = new Array(32).fill(0.5);
    expect(soundParticleCount(100, { spectrum: half }, { countGain: 1 })).toBe(150);
    expect(soundParticleCount(100, { spectrum: loud }, { countGain: 1, max: 120 })).toBe(120);
    expect(soundParticleCount(100, { spectrum: new Array(32).fill(0) }, { countGain: 1 })).toBe(100);
  });

  it('respects the energy band', async () => {
    const { soundParticleCount } = await import('../src/sound-particles');
    const bassHeavy = [...new Array(16).fill(1), ...new Array(16).fill(0)];
    // Full-row energy = 0.5 -> 150; bass band (0..16) energy = 1 -> 200
    expect(soundParticleCount(100, { spectrum: bassHeavy }, { countGain: 1 })).toBe(150);
    expect(
      soundParticleCount(100, { spectrum: bassHeavy }, { energyStart: 0, energyEnd: 16, countGain: 1 }),
    ).toBe(200);
  });

  it('handles empty spectra and empty bands without NaN', async () => {
    const { soundParticleCount } = await import('../src/sound-particles');
    expect(soundParticleCount(50, { spectrum: [] }, {})).toBe(50);
    expect(soundParticleCount(50, { spectrum: flatSpec }, { energyStart: 4, energyEnd: 2 })).toBe(50);
  });

  it('is deterministic', async () => {
    const { soundParticleCount } = await import('../src/sound-particles');
    const input: SoundFrameInput = { spectrum: flatSpec, beat: 1 };
    expect(soundParticleCount(100, input, { countGain: 0.5 })).toBe(soundParticleCount(100, input, { countGain: 0.5 }));
  });
});

describe('renderSoundParticles color + count mods (BF-512)', () => {
  const sumChannel = (px: Uint8ClampedArray, channel: number): number => {
    let sum = 0;
    for (let i = channel; i < px.length; i += 4) sum += px[i];
    return sum;
  };

  it('blends the render color toward beatColor with beat intensity', async () => {
    const { createSoundParticles, renderSoundParticles } = await import('../src/sound-particles');
    const system = createSoundParticles('dust', 40, 1);
    const input: SoundFrameInput = { spectrum: flatSpec, beat: 1 };
    const red = renderSoundParticles(system, 0, 48, 48, input, [255, 255, 255], { beatColor: [255, 0, 0] });
    const plain = renderSoundParticles(system, 0, 48, 48, input);
    // White -> red blend at full beat: green/blue collapse to 0, red stays.
    expect(sumChannel(red, 1)).toBe(0);
    expect(sumChannel(red, 2)).toBe(0);
    expect(sumChannel(red, 0)).toBe(sumChannel(plain, 0));
  });

  it('limits rendered particles via band-energy count (fewer ink pixels)', async () => {
    const { createSoundParticles, renderSoundParticles } = await import('../src/sound-particles');
    const system = createSoundParticles('dust', 200, 2);
    const loud: SoundFrameInput = { spectrum: new Array(32).fill(1), beat: 0 };
    const quiet: SoundFrameInput = { spectrum: new Array(32).fill(0), beat: 0 };
    const ink = (px: Uint8ClampedArray): number => {
      let n = 0;
      for (let i = 0; i < px.length; i += 4) if (px[i] > 0) n++;
      return n;
    };
    // Different active-count caps make the rendered ink differ deterministically.
    const loudInk = ink(renderSoundParticles(system, 0, 96, 96, loud, [255, 255, 255], {
      countGain: 1,
      max: 60,
    }));
    const quietInk = ink(renderSoundParticles(system, 0, 96, 96, quiet, [255, 255, 255], {
      countGain: 1,
      max: 20,
    }));
    expect(quietInk).toBeLessThan(loudInk);
    expect(quietInk).toBeGreaterThan(0);
  });

  it('stays deterministic with mods', async () => {
    const { createSoundParticles, renderSoundParticles } = await import('../src/sound-particles');
    const system = createSoundParticles('dust', 60, 3);
    const input: SoundFrameInput = { spectrum: flatSpec, beat: 0.5 };
    const mods = { beatColor: [0, 255, 0] as [number, number, number], countGain: 1 };
    const a = renderSoundParticles(system, 5, 48, 48, input, [255, 255, 255], mods);
    const b = renderSoundParticles(system, 5, 48, 48, input, [255, 255, 255], mods);
    expect(Array.from(a)).toEqual(Array.from(b));
  });
});
