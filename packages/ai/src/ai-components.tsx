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

export interface AIVideoProps extends AIComponentProps {
  provider?: string;
}

export interface AIImageProps extends AIComponentProps {
  provider?: string;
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