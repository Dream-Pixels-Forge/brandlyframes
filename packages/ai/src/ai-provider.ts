/**
 * @brandlyframes/ai provider registry [BF-220]
 *
 * Providers are injectable: register an adapter with `registerAIProvider` and
 * resolve it by name with `getAIProvider`. Tests (and host apps) can swap in
 * a fake provider — no network, ever.
 *
 * Capability model: `generateImage`/`generateVideo` are required; captioning,
 * translation and dubbing are OPTIONAL capabilities a provider may implement
 * (`autoCaptions?`, `translateText?`, `dubAudio?`). The top-level functions in
 * `ai.ts` throw a clear capability error when a provider lacks one.
 */

import type { CaptionSegment, DubbingOptions, TranslationOptions } from './ai.js';

/** Options accepted by `AIProvider.generateImage`. */
export interface AIImageOptions {
  /** Provider-specific model name (also part of the generation cache key). */
  readonly model?: string;
  /** Deterministic seed (also part of the generation cache key). */
  readonly seed?: string | number;
  /** Requested image width in pixels. */
  readonly width?: number;
  /** Requested image height in pixels. */
  readonly height?: number;
}

/** Options accepted by `AIProvider.generateVideo`. */
export interface AIVideoOptions {
  /** Provider-specific model name (also part of the generation cache key). */
  readonly model?: string;
  /** Deterministic seed (also part of the generation cache key). */
  readonly seed?: string | number;
  /** Requested duration in seconds. */
  readonly durationInSeconds?: number;
  /** Requested frames per second. */
  readonly fps?: number;
}

/** Options accepted by `AIProvider.autoCaptions`. */
export interface AICaptionOptions {
  /** BCP-47 language hint for the transcription. */
  readonly language?: string;
}

/**
 * A resolved generation result: the asset URI plus provenance. `cached` is
 * true when the result was served from the generation cache (BF-221) without
 * calling the provider.
 */
export interface AIAsset {
  readonly uri: string;
  readonly provider: string;
  readonly cached: boolean;
}

/**
 * An AI provider adapter. Generation methods return the asset URI (string);
 * the top-level `generateImage`/`generateVideo` functions wrap results in
 * {@link AIAsset} and apply the cache.
 */
export interface AIProvider {
  generateImage(prompt: string, options?: AIImageOptions): Promise<string>;
  generateVideo(prompt: string, options?: AIVideoOptions): Promise<string>;
  /** OPTIONAL: transcribe/caption an audio or video source into frame segments. */
  autoCaptions?(src: string, options?: AICaptionOptions): Promise<CaptionSegment[]>;
  /** OPTIONAL: translate text between languages. */
  translateText?(text: string, options: TranslationOptions): Promise<string>;
  /** OPTIONAL: dub an audio source with a voice in a language. */
  dubAudio?(src: string, options: DubbingOptions): Promise<string>;
}

const providers = new Map<string, AIProvider>();

/** Register an AI provider adapter under `name`. */
export function registerAIProvider(name: string, adapter: AIProvider): void {
  providers.set(name, adapter);
}

/** Return the registered provider for `name`, or `undefined` if none. */
export function getAIProvider(name: string): AIProvider | undefined {
  return providers.get(name);
}

/** Every registered provider name (registration order). */
export function listAIProviders(): readonly string[] {
  return [...providers.keys()];
}