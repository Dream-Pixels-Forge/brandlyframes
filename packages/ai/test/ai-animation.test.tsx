/**
 * BF-527: <AIAnimation> component tests.
 * All providers are fakes — no network.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { AIAnimation, AIProvider, registerAIProvider, styleLockSeed } from '../src/index.js';
import { setCachedVisualPrompt } from '../src/ai-cache.js';

const calls: Array<{ prompt: string; seed: number }> = [];

const provider: AIProvider = {
  generateImage: (_p, opts) => {
    calls.push({ prompt: _p, seed: Number(opts?.seed ?? 0) });
    return Promise.resolve(`data:image/fake,${_p}`);
  },
  generateVideo: () => Promise.resolve('data:video/fake'),
};

beforeEach(() => {
  calls.length = 0;
  registerAIProvider('bf527-default', provider);
});

describe('<AIAnimation>', () => {
  it('renders placeholder when no provider is registered', () => {
    const element = AIAnimation({
      prompt: 'bf527-none-prompt',
      styleSeed: 1,
      frame: 0,
      provider: 'bf527-nonexistent',
    });
    expect(element.type).toBe('img');
    expect(element.props.style).toMatchObject({ opacity: 0.2 });
  });

  it('renders children as placeholder when no provider is registered', () => {
    const element = AIAnimation({
      prompt: 'bf527-kids-prompt',
      styleSeed: 2,
      frame: 0,
      provider: 'bf527-nonexistent',
      children: 'generating...',
    });
    expect(element.type).toBe('span');
    expect(element.props.children).toBe('generating...');
  });

  it('cache miss → provider called once', () => {
    const element = AIAnimation({
      prompt: 'bf527-miss-prompt',
      styleSeed: 10,
      frame: 0,
      provider: 'bf527-default',
    });
    expect(calls).toHaveLength(1);
    expect(element.type).toBe('img');
  });

  it('pre-populated cache → provider NOT called; cached image returned', () => {
    const seed = styleLockSeed('bf527-hit-prompt', 20) ^ (3 >>> 0);
    setCachedVisualPrompt('bf527-hit-prompt', seed, 3, 'https://cache.example/hit.png');
    const second = AIAnimation({ prompt: 'bf527-hit-prompt', styleSeed: 20, frame: 3, provider: 'bf527-default' });
    expect(calls).toHaveLength(0); // cache hit: no provider call
    expect(second.type).toBe('img');
    expect(second.props.src).toBe('https://cache.example/hit.png');
  });

  it('different frame → provider called again (animation advances)', () => {
    AIAnimation({ prompt: 'bf527-anim-prompt', styleSeed: 30, frame: 0, provider: 'bf527-default' });
    AIAnimation({ prompt: 'bf527-anim-prompt', styleSeed: 30, frame: 1, provider: 'bf527-default' });
    expect(calls).toHaveLength(2);
  });

  it('different characterLock → provider called again', () => {
    AIAnimation({ prompt: 'bf527-char-prompt', styleSeed: 40, frame: 0, characterLock: 'mage', provider: 'bf527-default' });
    AIAnimation({ prompt: 'bf527-char-prompt', styleSeed: 40, frame: 0, characterLock: 'warrior', provider: 'bf527-default' });
    expect(calls).toHaveLength(2);
  });
});
