/**
 * GAP-008 — @brandlyframes/ai generation API on the injectable provider
 * registry. All providers under test are fakes — no network is ever used.
 */

import { describe, expect, it } from 'vitest';
import {
  AIVideoComponent,
  autoCaptions,
  dubAudio,
  generateImage,
  generateVideo,
  getAIProvider,
  listAIProviders,
  registerAIProvider,
  translateText,
  type AIProvider,
} from '../src/index';

const fakeProvider = (name: string, overrides: Partial<AIProvider> = {}): AIProvider => ({
  generateImage: (p) => Promise.resolve(`img:${name}:${p}`),
  generateVideo: (p) => Promise.resolve(`vid:${name}:${p}`),
  ...overrides,
});

describe('listAIProviders', () => {
  it('includes every registered provider name', () => {
    registerAIProvider('gap008-list-a', fakeProvider('gap008-list-a'));
    registerAIProvider('gap008-list-b', fakeProvider('gap008-list-b'));
    const names = listAIProviders();
    expect(names).toContain('gap008-list-a');
    expect(names).toContain('gap008-list-b');
  });
});

describe('generateImage / generateVideo', () => {
  it('resolves the named provider and returns an AIAsset', async () => {
    registerAIProvider('gap008-gen', fakeProvider('gap008-gen'));
    const asset = await generateImage('a cat', { provider: 'gap008-gen', model: 'm1', seed: 3 });
    expect(asset).toEqual({ uri: 'img:gap008-gen:a cat', provider: 'gap008-gen', cached: false });
    const video = await generateVideo('a dog', { provider: 'gap008-gen' });
    expect(video.uri).toBe('vid:gap008-gen:a dog');
    expect(video.provider).toBe('gap008-gen');
  });

  it('defaults to the "default" provider', async () => {
    registerAIProvider('default', fakeProvider('default'));
    const asset = await generateImage('sunrise');
    expect(asset.provider).toBe('default');
    expect(asset.uri).toBe('img:default:sunrise');
  });

  it('serves repeats from the cache without calling the provider twice', async () => {
    let calls = 0;
    registerAIProvider(
      'gap008-cache',
      fakeProvider('gap008-cache', {
        generateImage: (p) => {
          calls += 1;
          return Promise.resolve(`img:cached:${p}`);
        },
      }),
    );
    const first = await generateImage('cache-key-unique-001', { provider: 'gap008-cache', seed: 9, model: 'mm' });
    const second = await generateImage('cache-key-unique-001', { provider: 'gap008-cache', seed: 9, model: 'mm' });
    expect(calls).toBe(1);
    expect(first.cached).toBe(false);
    expect(second.cached).toBe(true);
    expect(second.uri).toBe(first.uri);
  });

  it('throws a helpful error when no provider is registered', async () => {
    await expect(generateImage('x', { provider: 'gap008-missing' })).rejects.toThrow(
      /gap008-missing/,
    );
    await expect(generateImage('x', { provider: 'gap008-missing' })).rejects.toThrow(
      /registerAIProvider/,
    );
  });
});

describe('autoCaptions / translateText / dubAudio', () => {
  it('autoCaptions delegates to the provider and returns segments', async () => {
    const segments = [{ startFrame: 0, endFrame: 30, text: 'hello' }];
    registerAIProvider(
      'gap008-cap',
      fakeProvider('gap008-cap', {
        autoCaptions: (src) => Promise.resolve(src === 'clip.mp4' ? segments : []),
      }),
    );
    const result = await autoCaptions('clip.mp4', { provider: 'gap008-cap' });
    expect(result).toEqual(segments);
  });

  it('autoCaptions throws when the provider lacks the capability', async () => {
    registerAIProvider('gap008-nocap', fakeProvider('gap008-nocap'));
    await expect(autoCaptions('clip.mp4', { provider: 'gap008-nocap' })).rejects.toThrow(
      /autoCaptions/,
    );
  });

  it('translateText delegates with source/target language', async () => {
    registerAIProvider(
      'gap008-tr',
      fakeProvider('gap008-tr', {
        translateText: (text, options) =>
          Promise.resolve(`${text}|${options.sourceLang}>${options.targetLang}`),
      }),
    );
    const out = await translateText('hello', {
      provider: 'gap008-tr',
      sourceLang: 'en',
      targetLang: 'fr',
    });
    expect(out).toBe('hello|en>fr');
  });

  it('dubAudio delegates with voice and language', async () => {
    registerAIProvider(
      'gap008-dub',
      fakeProvider('gap008-dub', {
        dubAudio: (src, options) =>
          Promise.resolve(`dub:${src}:${options.voice}:${options.language}`),
      }),
    );
    const out = await dubAudio('clip.mp4', {
      provider: 'gap008-dub',
      voice: 'voice-1',
      language: 'es',
    });
    expect(out).toBe('dub:clip.mp4:voice-1:es');
  });

  it('capability methods throw when the provider is missing entirely', async () => {
    await expect(
      translateText('x', { provider: 'gap008-nope', sourceLang: 'en', targetLang: 'fr' }),
    ).rejects.toThrow(/gap008-nope/);
    await expect(
      dubAudio('x', { provider: 'gap008-nope', voice: 'v', language: 'en' }),
    ).rejects.toThrow(/gap008-nope/);
  });
});

describe('AIVideoComponent', () => {
  it('delegates generate() to the generateVideo pipeline', async () => {
    registerAIProvider('default', fakeProvider('default'));
    const component = new AIVideoComponent({ prompt: 'component-prompt' });
    const uri = await component.generate();
    expect(uri).toBe('vid:default:component-prompt');
  });
});

describe('registry sanity', () => {
  it('getAIProvider still returns the registered fake', () => {
    const fake = fakeProvider('gap008-sanity');
    registerAIProvider('gap008-sanity', fake);
    expect(getAIProvider('gap008-sanity')).toBe(fake);
  });
});