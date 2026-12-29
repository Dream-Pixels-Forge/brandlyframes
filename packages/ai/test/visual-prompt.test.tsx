/**
 * BF-526: `<VisualPrompt>` — deterministic AI visual locked to (prompt, seed, frame).
 *
 * All providers under test are fakes — no network is ever used.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import {
  AIProvider,
  registerAIProvider,
  VisualPrompt,
} from '../src/index';
import {
  getCachedVisualPrompt,
  setCachedVisualPrompt,
  visualPromptCacheKey,
} from '../src/ai-cache';

// ---------------------------------------------------------------------------
// visualPromptCacheKey
// ---------------------------------------------------------------------------

describe('visualPromptCacheKey', () => {
  it('is deterministic: same args → same key (repeated calls)', () => {
    const results = Array.from({ length: 10 }, () =>
      visualPromptCacheKey('neon cathedral', 42, 7),
    );
    expect(results.every((v) => v === results[0])).toBe(true);
  });

  it('is keyed by prompt + seed + frame (each input changes the key)', () => {
    const base = visualPromptCacheKey('neon cathedral', 42, 7);
    expect(visualPromptCacheKey('neon cathedral', 42, 7)).toBe(base);
    expect(visualPromptCacheKey('other prompt', 42, 7)).not.toBe(base);
    expect(visualPromptCacheKey('neon cathedral', 99, 7)).not.toBe(base);
    expect(visualPromptCacheKey('neon cathedral', 42, 8)).not.toBe(base);
  });
});

// ---------------------------------------------------------------------------
// visual prompt cache
// ---------------------------------------------------------------------------

describe('visual prompt cache', () => {
  it('returns undefined on a cache miss', () => {
    expect(getCachedVisualPrompt('vp-miss', 1, 0)).toBeUndefined();
  });

  it('returns the stored result on a cache hit', () => {
    setCachedVisualPrompt('vp-hit', 3, 5, 'https://cache.example/vp-hit.png');
    expect(getCachedVisualPrompt('vp-hit', 3, 5)).toBe('https://cache.example/vp-hit.png');
  });
});

// ---------------------------------------------------------------------------
// <VisualPrompt>
// ---------------------------------------------------------------------------

const vpCalls: Array<{ prompt: string; seed: number }> = [];

const vpProvider: AIProvider = {
  generateImage: (_p, opts) => {
    vpCalls.push({ prompt: _p, seed: Number(opts?.seed ?? 0) });
    return Promise.resolve(`data:image/fake,${_p}`);
  },
  generateVideo: () => Promise.resolve('data:video/fake'),
};

beforeEach(() => {
  vpCalls.length = 0;
  registerAIProvider('vp-default', vpProvider);
});

describe('<VisualPrompt>', () => {
  it('renders the placeholder when no provider is registered', () => {
    const element = VisualPrompt({
      prompt: 'vp none',
      seed: 1,
      frame: 0,
      provider: 'vp-nonexistent',
    });
    expect(element.type).toBe('img');
    expect(element.props.style).toMatchObject({ opacity: 0.2 });
  });

  it('renders children as placeholder when no provider is registered', () => {
    const element = VisualPrompt({
      prompt: 'vp kids',
      seed: 2,
      frame: 0,
      provider: 'vp-nonexistent',
      children: 'generating...',
    });
    expect(element.type).toBe('span');
    expect(element.props.children).toBe('generating...');
  });

  it('cache miss → provider called once; placeholder rendered while generating', () => {
    const element = VisualPrompt({
      prompt: 'vp miss',
      seed: 10,
      frame: 0,
      provider: 'vp-default',
    });
    expect(vpCalls).toEqual([{ prompt: 'vp miss', seed: 10 }]);
    expect(element.type).toBe('img'); // placeholder while generating
  });

  it('pre-populated cache → provider NOT called; cached image returned', () => {
    setCachedVisualPrompt('vp cached', 20, 3, 'https://cache.example/vp-cached.png');
    const element = VisualPrompt({
      prompt: 'vp cached',
      seed: 20,
      frame: 3,
      provider: 'vp-default',
    });
    expect(vpCalls).toEqual([]); // cache hit: no provider call
    expect(element.type).toBe('img');
    expect(element.props.src).toBe('https://cache.example/vp-cached.png');
  });

  it('different frame → provider called again (animation advances)', () => {
    VisualPrompt({ prompt: 'vp anim', seed: 30, frame: 0, provider: 'vp-default' });
    expect(vpCalls).toEqual([{ prompt: 'vp anim', seed: 30 }]);

    VisualPrompt({ prompt: 'vp anim', seed: 30, frame: 1, provider: 'vp-default' });
    expect(vpCalls).toEqual([
      { prompt: 'vp anim', seed: 30 },
      { prompt: 'vp anim', seed: 30 },
    ]);
  });

  it('different seed → provider called again', () => {
    VisualPrompt({ prompt: 'vp seed', seed: 40, frame: 0, provider: 'vp-default' });
    VisualPrompt({ prompt: 'vp seed', seed: 41, frame: 0, provider: 'vp-default' });
    expect(vpCalls).toHaveLength(2);
    expect(vpCalls.map((c) => c.seed)).toEqual([40, 41]);
  });
});
