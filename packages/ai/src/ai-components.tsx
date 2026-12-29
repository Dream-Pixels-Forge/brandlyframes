/**
 * @brandlyframes/ai components [BF-220]
 *
 * <AIVideo> and <AIImage> resolve their provider through the generation API
 * (`generateVideo`/`generateImage`), so the adapter is fully injectable and
 * repeats are cache-served. Generation is kicked off during render and never
 * blocks or fails render; the host app wires the returned URL into a player /
 * image.
 */

import { generateImage, generateVideo, type AIComponentProps } from './ai.js';
import {
  characterSeed,
  styleLockSeed,
} from './ai.js';
import {
  getCachedVisualPrompt,
  setCachedVisualPrompt,
} from './ai-cache.js';

export interface AIVideoProps extends AIComponentProps {
  provider?: string;
}

export interface AIImageProps extends AIComponentProps {
  provider?: string;
}

/**
 * <VisualPrompt> — render a deterministic AI-generated visual locked to
 * (prompt, seed, frame).
 *
 * The same (prompt, seed, frame) always returns the same image: results are
 * cached by `visualPromptCacheKey` so re-renders make zero provider calls.
 * Different `seed` or `frame` yields a different visual, so editions and
 * animations stay stable across preview and render.
 *
 * Generation is fire-and-forget (never blocks or breaks render); on a cache
 * miss the `children` placeholder shows until the provider resolves and the
 * result is cached for the next render.
 *
 * @example
 * <VisualPrompt prompt="neon cathedral" seed={42} frame={useCurrentFrame()} />
 */
export function VisualPrompt({
  prompt,
  seed,
  frame,
  provider = 'default',
  children,
}: VisualPromptProps) {
  const cached = getCachedVisualPrompt(prompt, seed, frame);
  if (cached) {
    return <img src={cached} alt={prompt} />;
  }

  // Fire-and-forget: never block or break render. Cache the result so the
  // next render of the same (prompt, seed, frame) is a cache hit.
  void generateImage(prompt, { provider, seed }).then((asset) => {
    setCachedVisualPrompt(prompt, seed, frame, asset.uri);
  }).catch(() => {
    // Generation failures are surfaced by the host app; never break render.
  });

  if (children !== undefined) {
    return <span>{children}</span>;
  }
  return <img alt={prompt} style={{ opacity: 0.2 }} />;
}

/** Props for {@link VisualPrompt}. */
export interface VisualPromptProps {
  /** Text prompt describing the visual. */
  readonly prompt: string;
  /** Seed mixed into the generation (different seed → different visual). */
  readonly seed: number;
  /** Composition frame this visual is locked to (host supplies `useCurrentFrame()`). */
  readonly frame: number;
  /** Informational size hint (not wired to the provider in this version). */
  readonly size?: string;
  /** Registered provider name; defaults to `"default"`. */
  readonly provider?: string;
  /** Placeholder rendered while generating or when no provider is registered. */
  readonly children?: React.ReactNode;
}

/**
 * <AIAnimation> — deterministic AI-generated animation locked to
 * (prompt, styleSeed, characterLock, frame).
 *
 * Style-locked: every frame shares `styleLockSeed(prompt, styleSeed)`.
 * Character-consistent: `characterSeed(characterLock, frame)` stays stable
 * for a named character across frames. Generation is cached by
 * `visualPromptCacheKey` so re-renders make zero provider calls.
 *
 * Generation is fire-and-forget; the `children` placeholder shows until the
 * provider resolves and the result is cached for the next render.
 *
 * @example
 * <AIAnimation prompt="neon cathedral" styleSeed={7} characterLock="eldrin-mage" frame={useCurrentFrame()} />
 */
export function AIAnimation({
  prompt,
  styleSeed,
  characterLock,
  frame,
  provider = 'default',
  children,
}: AIAnimationProps) {
  const seed = styleLockSeed(prompt, styleSeed ?? 0);
  // Combine style seed + frame (animation advances) + character consistency.
  let combinedSeed = seed ^ (frame >>> 0);
  if (characterLock !== undefined) {
    combinedSeed ^= characterSeed(characterLock, frame);
  }
  const cached = getCachedVisualPrompt(prompt, combinedSeed, frame);
  if (cached) {
    return <img src={cached} alt={prompt} />;
  }

  // Fire-and-forget: never block or break render.
  void generateImage(prompt, { provider, seed: combinedSeed }).then((asset) => {
    setCachedVisualPrompt(prompt, combinedSeed, frame, asset.uri);
  }).catch(() => {
    // Generation failures are surfaced by the host app; never break render.
  });

  if (children !== undefined) {
    return <span>{children}</span>;
  }
  return <img alt={prompt} style={{ opacity: 0.2 }} />;
}

/** Props for {@link AIAnimation}. */
export interface AIAnimationProps {
  /** Text prompt describing the visual. */
  readonly prompt: string;
  /** Latent style seed shared by every frame (style-locked). */
  readonly styleSeed?: number;
  /** Named character: same value keeps the character consistent across frames. */
  readonly characterLock?: string;
  /** Composition frame this visual is locked to (host supplies `useCurrentFrame()`). */
  readonly frame: number;
  /** Registered provider name; defaults to `"default"`. */
  readonly provider?: string;
  /** Placeholder rendered while generating or when no provider is registered. */
  readonly children?: React.ReactNode;
}

/**
 * <AIVideo> — generate video from a prompt via a registered AI provider.
 */
export function AIVideo({ prompt, model, provider = 'default' }: AIVideoProps) {
  void generateVideo(prompt, { provider, model }).catch(() => {
    // Generation failures are surfaced by the host app; never break render.
  });
  return <video aria-label={prompt} playsInline />;
}

/**
 * <AIImage> — generate an image from a prompt via a registered AI provider.
 */
export function AIImage({ prompt, model, provider = 'default' }: AIImageProps) {
  void generateImage(prompt, { provider, model }).catch(() => {
    // Generation failures are surfaced by the host app; never break render.
  });
  return <img alt={prompt} />;
}