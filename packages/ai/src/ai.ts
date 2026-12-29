/**
 * @brandlyframes/ai — generation API [GAP-008]
 *
 * Top-level generation functions over the injectable provider registry
 * (`registerAIProvider`/`getAIProvider`). Zero network: every call goes
 * through a registered adapter, so tests and deterministic renders can swap
 * in fakes. Image/video results are cached by prompt + seed + model (BF-221)
 * so re-renders make zero provider calls.
 *
 * autoCaptions is provider-driven. The `@brandlyframes/whisper` package can
 * serve as a local captioning path once an audio-decoding bridge (src → PCM
 * samples) exists; until then register a provider that implements
 * `autoCaptions`.
 */

import { getCached, setCached } from './ai-cache.js';
import {
  getAIProvider,
  listAIProviders,
  type AIAsset,
  type AIImageOptions,
  type AIVideoOptions,
  type AICaptionOptions,
} from './ai-provider.js';

/** Props shared by the AI React components and the component class. */
export interface AIComponentProps {
  prompt: string;
  model?: string;
}

/** A caption segment aligned to composition frames. */
export interface CaptionSegment {
  startFrame: number;
  endFrame: number;
  text: string;
}

/** Translation request: source and target language (BCP-47). */
export interface TranslationOptions {
  sourceLang: string;
  targetLang: string;
}

/** Dubbing request: voice id and target language. */
export interface DubbingOptions {
  voice: string;
  language: string;
}

/** Provider selection shared by every top-level generation function. */
export interface GenerateOptions {
  /** Registered provider name; defaults to `"default"`. */
  readonly provider?: string;
}

/** Resolve a provider or throw a helpful error listing what is registered. */
function requireProvider(name: string) {
  const adapter = getAIProvider(name);
  if (!adapter) {
    const available = listAIProviders();
    throw new Error(
      `No AI provider registered under "${name}". ` +
        `Available providers: ${available.length > 0 ? available.join(', ') : '(none)'}. ` +
        `Register one with registerAIProvider().`,
    );
  }
  return adapter;
}

/** Build the clear error thrown when a provider lacks an optional capability. */
function capabilityError(name: string, providerName: string): Error {
  return new Error(
    `AI provider "${providerName}" does not support ${name}(). ` +
      `Register a provider that implements it.`,
  );
}

/**
 * Generate an image from a prompt through a registered provider. Repeats of
 * the same (prompt, seed, model) are served from the BF-221 cache without
 * calling the provider again (`cached: true`).
 */
export async function generateImage(
  prompt: string,
  options?: AIImageOptions & GenerateOptions,
): Promise<AIAsset> {
  const { provider = 'default', model, seed } = options ?? {};
  const adapter = requireProvider(provider);
  const cacheModel = model ?? '';
  const cacheSeed = seed ?? 0;
  const hit = getCached(prompt, cacheSeed, cacheModel);
  if (hit !== undefined) {
    return { uri: hit, provider, cached: true };
  }
  const uri = await adapter.generateImage(prompt, options);
  setCached(prompt, cacheSeed, cacheModel, uri);
  return { uri, provider, cached: false };
}

/**
 * Generate a video from a prompt through a registered provider. Same caching
 * contract as {@link generateImage}.
 */
export async function generateVideo(
  prompt: string,
  options?: AIVideoOptions & GenerateOptions,
): Promise<AIAsset> {
  const { provider = 'default', model, seed } = options ?? {};
  const adapter = requireProvider(provider);
  const cacheModel = model ?? '';
  const cacheSeed = seed ?? 0;
  const hit = getCached(prompt, cacheSeed, `video::${cacheModel}`);
  if (hit !== undefined) {
    return { uri: hit, provider, cached: true };
  }
  const uri = await adapter.generateVideo(prompt, options);
  setCached(prompt, cacheSeed, `video::${cacheModel}`, uri);
  return { uri, provider, cached: false };
}

/**
 * Auto-captions for an audio/video source: delegate to the provider's
 * optional `autoCaptions` capability and return frame-aligned segments.
 */
export async function autoCaptions(
  src: string,
  options?: AICaptionOptions & GenerateOptions,
): Promise<CaptionSegment[]> {
  const { provider = 'default', ...rest } = options ?? {};
  const adapter = requireProvider(provider);
  if (typeof adapter.autoCaptions !== 'function') {
    throw capabilityError('autoCaptions', provider);
  }
  return adapter.autoCaptions(src, rest);
}

/**
 * Translate text through the provider's optional `translateText` capability.
 */
export async function translateText(
  text: string,
  options: TranslationOptions & GenerateOptions,
): Promise<string> {
  const { provider = 'default', sourceLang, targetLang } = options;
  const adapter = requireProvider(provider);
  if (typeof adapter.translateText !== 'function') {
    throw capabilityError('translateText', provider);
  }
  return adapter.translateText(text, { sourceLang, targetLang });
}

/**
 * Dub an audio source through the provider's optional `dubAudio` capability.
 * Returns the dubbed asset URI.
 */
export async function dubAudio(
  src: string,
  options: DubbingOptions & GenerateOptions,
): Promise<string> {
  const { provider = 'default', voice, language } = options;
  const adapter = requireProvider(provider);
  if (typeof adapter.dubAudio !== 'function') {
    throw capabilityError('dubAudio', provider);
  }
  return adapter.dubAudio(src, { voice, language });
}

// ---------------------------------------------------------------------------
// BF-527: Generative frame synthesis — style-locked latent seed, character
// consistency, and frame blending. All pure and deterministic.
// ---------------------------------------------------------------------------

/** Deterministic hash → [0, 1). Mirrors fx/film.ts + fx/lens.ts scheme. */
function hash(n: number): number {
  n = (n ^ 61) ^ (n >>> 16);
  n = n + (n << 3);
  n = n ^ (n >>> 4);
  n = n * 0x27d4eb2d;
  n = n ^ (n >>> 15);
  return (n >>> 0) / 0xFFFFFFFF;
}

/**
 * One latent seed driving style across every frame of a video.
 * Same (prompt, styleSeed) → same seed. Style-locked: all frames share it.
 */
export const styleLockSeed = (prompt: string, styleSeed: number): number => {
  let mixed = 0;
  for (let i = 0; i < prompt.length; i++) {
    mixed = (mixed * 31 + prompt.charCodeAt(i)) >>> 0;
  }
  mixed = (mixed ^ styleSeed) >>> 0;
  const h = hash(mixed);
  return Math.floor(h * 0xFFFFFFFF);
};

/**
 * Per-frame seed consistent for a named character.
 * Same (characterLock, frame) → same seed. Different characterLock → different seed.
 */
export const characterSeed = (characterLock: string, frame: number): number => {
  let mixed = 0;
  for (let i = 0; i < characterLock.length; i++) {
    mixed = (mixed * 37 + characterLock.charCodeAt(i)) >>> 0;
  }
  mixed = (mixed ^ (frame >>> 0)) >>> 0;
  const h = hash(mixed);
  return Math.floor(h * 0xFFFFFFFF);
};

/**
 * Crossfade two same-length RGBA frames at t in [0, 1].
 * t=0 → frame A; t=1 → frame B; t=0.5 → midpoint average.
 * Deterministic, non-mutating. Throws on length mismatch.
 */
export const blendFrames = (
  a: Uint8ClampedArray,
  b: Uint8ClampedArray,
  t: number,
): Uint8ClampedArray => {
  if (a.length !== b.length) {
    throw new Error(`blendFrames: frame lengths differ (${a.length} vs ${b.length})`);
  }
  const tt = Math.min(1, Math.max(0, t));
  const out = new Uint8ClampedArray(a.length);
  for (let i = 0; i < a.length; i++) {
    out[i] = Math.floor(a[i] * (1 - tt) + b[i] * tt);
  }
  return out;
};

/**
 * Compose a deterministic generation seed for a visual-prompt frame that is
 * style-locked and character-consistent:
 *   seed = styleLockSeed(prompt, styleSeed) ^ characterSeed(characterLock, frame)
 * Missing characterLock or frame → style-only seed.
 */
export const generationSeed = (
  prompt: string,
  options: {
    readonly styleSeed?: number;
    readonly characterLock?: string;
    readonly frame?: number;
  } = {},
): number => {
  const style = styleLockSeed(prompt, options.styleSeed ?? 0);
  if (options.characterLock !== undefined && options.frame !== undefined) {
    return style ^ characterSeed(options.characterLock, options.frame);
  }
  return style;
};

/**
 * Imperative wrapper around video generation for host code that prefers a
 * class (the React components use the function API directly).
 */
export class AIVideoComponent {
  constructor(private props: AIComponentProps) {}

  /** Generate the video and return its asset URI. */
  async generate(): Promise<string> {
    const asset = await generateVideo(this.props.prompt, { model: this.props.model });
    return asset.uri;
  }
}