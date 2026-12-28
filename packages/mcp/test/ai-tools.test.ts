/**
 * GAP-009: AI-tool MCP surface for content creators.
 *
 * Drives the real server over an in-memory MCP transport with injected fake
 * AI deps (no network), then verifies the DEFAULT deps are wired to the real
 * @brandlyframes/ai registry using a registered fake provider.
 */

import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { registerAIProvider } from '@brandlyframes/ai';
import { BrandlyFramesMCPServer, type McpServerDeps } from '../src/index.js';

const AI_TOOLS = [
  'ai_list_providers',
  'ai_generate_image',
  'ai_generate_video',
  'ai_auto_captions',
  'ai_translate_text',
  'ai_dub_audio',
];

/** Connects a fresh in-process MCP client to a fresh server instance. */
async function makeClient(deps: McpServerDeps = {}) {
  const server = new BrandlyFramesMCPServer(deps);
  const client = new Client({ name: 'ai-tools-test', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { server, client };
}

const payload = (result: unknown) =>
  JSON.parse((result as { content: Array<{ text: string }> }).content[0]!.text);

const rawText = (result: unknown): string =>
  (result as { content: Array<{ text: string }> }).content[0]!.text;

const isError = (result: unknown): boolean =>
  (result as { isError?: boolean }).isError === true;

/** Fake AI deps recording what the server passed through. */
function fakeAIDeps(overrides: Partial<McpServerDeps['ai']> = {}): NonNullable<McpServerDeps['ai']> {
  return {
    listProviders: () => ['fake-a', 'fake-b'],
    generateImage: (prompt, options) =>
      Promise.resolve({ uri: `img:${prompt}`, provider: options?.provider ?? 'default', cached: false }),
    generateVideo: (prompt, options) =>
      Promise.resolve({ uri: `vid:${prompt}`, provider: options?.provider ?? 'default', cached: false }),
    autoCaptions: (src) =>
      Promise.resolve([{ startFrame: 0, endFrame: 30, text: `captions:${src}` }]),
    translateText: (text, options) =>
      Promise.resolve(`${text}|${options.sourceLang}>${options.targetLang}`),
    dubAudio: (src, options) => Promise.resolve(`dub:${src}:${options.voice}:${options.language}`),
    ...overrides,
  };
}

describe('AI tools on the MCP surface (GAP-009)', () => {
  it('registers the six AI tools alongside the render tools', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name);
    for (const tool of AI_TOOLS) {
      expect(names).toContain(tool);
    }
  });

  it('ai_list_providers returns the registered provider names', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const result = payload(
      await client.callTool({ name: 'ai_list_providers', arguments: {} }),
    );
    expect(result.providers).toEqual(['fake-a', 'fake-b']);
  });

  it('ai_generate_image passes prompt + options through and returns the asset', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const result = payload(
      await client.callTool({
        name: 'ai_generate_image',
        arguments: { prompt: 'a cat', provider: 'fake-a', model: 'm1', seed: 7, width: 512, height: 512 },
      }),
    );
    expect(result).toEqual({ uri: 'img:a cat', provider: 'fake-a', cached: false });
  });

  it('ai_generate_video passes prompt + options through and returns the asset', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const result = payload(
      await client.callTool({
        name: 'ai_generate_video',
        arguments: { prompt: 'a dog', provider: 'fake-b', durationInSeconds: 5, fps: 30 },
      }),
    );
    expect(result).toEqual({ uri: 'vid:a dog', provider: 'fake-b', cached: false });
  });

  it('ai_auto_captions returns frame-aligned segments for the source', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const result = payload(
      await client.callTool({
        name: 'ai_auto_captions',
        arguments: { src: 'clip.mp4', provider: 'fake-a', language: 'en' },
      }),
    );
    expect(result.segments).toEqual([{ startFrame: 0, endFrame: 30, text: 'captions:clip.mp4' }]);
  });

  it('ai_translate_text translates with source/target language', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const result = payload(
      await client.callTool({
        name: 'ai_translate_text',
        arguments: { text: 'hello', sourceLang: 'en', targetLang: 'fr', provider: 'fake-a' },
      }),
    );
    expect(result.text).toBe('hello|en>fr');
  });

  it('ai_dub_audio dubs with voice + language', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const result = payload(
      await client.callTool({
        name: 'ai_dub_audio',
        arguments: { src: 'clip.mp4', voice: 'voice-1', language: 'es', provider: 'fake-a' },
      }),
    );
    expect(result.uri).toBe('dub:clip.mp4:voice-1:es');
  });

  it('provider failures surface as isError results, not crashes', async () => {
    const { client } = await makeClient({
      ai: fakeAIDeps({
        generateImage: () => Promise.reject(new Error('No AI provider registered under "default"')),
      }),
    });
    const result = await client.callTool({
      name: 'ai_generate_image',
      arguments: { prompt: 'x' },
    });
    expect(isError(result)).toBe(true);
    expect(rawText(result)).toContain('No AI provider registered');
  });

  it('invalid input is rejected by the Zod schema', async () => {
    const { client } = await makeClient({ ai: fakeAIDeps() });
    const result = await client.callTool({
      name: 'ai_translate_text',
      arguments: { text: 'hello' }, // missing sourceLang/targetLang
    });
    expect(isError(result)).toBe(true);
  });

  it('default deps wire to the real @brandlyframes/ai registry (fake provider, no network)', async () => {
    registerAIProvider(
      'mcp-default-test',
      {
        generateImage: (p) => Promise.resolve(`real-img:${p}`),
        generateVideo: (p) => Promise.resolve(`real-vid:${p}`),
        autoCaptions: (src) => Promise.resolve([{ startFrame: 0, endFrame: 10, text: `cap:${src}` }]),
        translateText: (t, o) => Promise.resolve(`${t}~${o.targetLang}`),
        dubAudio: (s, o) => Promise.resolve(`d~${s}~${o.voice}`),
      },
    );
    const { client } = await makeClient(); // NO injected ai deps — real defaults
    const providers = payload(await client.callTool({ name: 'ai_list_providers', arguments: {} }));
    expect(providers.providers).toContain('mcp-default-test');

    const image = payload(
      await client.callTool({
        name: 'ai_generate_image',
        arguments: { prompt: 'hero', provider: 'mcp-default-test' },
      }),
    );
    expect(image).toEqual({ uri: 'real-img:hero', provider: 'mcp-default-test', cached: false });

    const captions = payload(
      await client.callTool({
        name: 'ai_auto_captions',
        arguments: { src: 'v.mp4', provider: 'mcp-default-test' },
      }),
    );
    expect(captions.segments).toEqual([{ startFrame: 0, endFrame: 10, text: 'cap:v.mp4' }]);
  });
});