// @vitest-environment jsdom
import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as analysis from '../src/analysis';
import { useAudio, type UseAudioResult } from '../src/use-audio';
import { makeBeatedWav } from '../src/wav';

afterEach(() => vi.restoreAllMocks());

/** Renders `useAudio` and exposes a re-render trigger plus the latest result. */
const harness = (src: Parameters<typeof useAudio>[0], options?: Parameters<typeof useAudio>[1]) => {
  let rerender!: () => void;
  let latest!: UseAudioResult;
  const Probe = () => {
    const [, set] = useState(0);
    rerender = () => set((n) => n + 1);
    // Inline options literal: a new object on every render, like real callers.
    latest = useAudio(src, options ? { ...options } : undefined);
    return null;
  };
  render(<Probe />);
  return { rerender: () => act(rerender), result: () => latest };
};

describe('useAudio', () => {
  const wav = makeBeatedWav(200, 1, 2, 44100);

  it('analyzes once across re-renders, even with inline options', () => {
    const spy = vi.spyOn(analysis, 'analyzeAudio');
    const h = harness(wav, { fps: 30 });
    for (let i = 0; i < 5; i++) h.rerender();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(h.result().analysis?.fps).toBe(30);
  });

  it('keeps accessors referentially stable across re-renders', () => {
    const h = harness(wav, { fps: 30 });
    const first = h.result();
    h.rerender();
    expect(h.result().beatAt).toBe(first.beatAt);
    expect(h.result().loudnessAt).toBe(first.loudnessAt);
    expect(h.result().spectrumAt).toBe(first.spectrumAt);
  });

  it('shares one analysis between components using the same buffer', () => {
    const spy = vi.spyOn(analysis, 'analyzeAudio');
    const buf = makeBeatedWav(200, 1, 2, 44100);
    harness(buf, { fps: 24 });
    harness(buf, { fps: 24 });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('re-analyzes when an option value changes', () => {
    const spy = vi.spyOn(analysis, 'analyzeAudio');
    harness(wav, { fps: 25 });
    harness(wav, { fps: 50 });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('returns a null analysis and neutral accessors for undecodable input', () => {
    const h = harness(new Uint8Array([1, 2, 3, 4]));
    expect(h.result().analysis).toBeNull();
    expect(h.result().loudnessAt(0)).toBe(0);
    expect(h.result().beatAt(0)).toBeNull();
  });
});
