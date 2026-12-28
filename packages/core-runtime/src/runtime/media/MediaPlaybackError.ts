/**
 * `MediaPlaybackError` — an Error subclass carrying the media `src` that
 * failed to play or load. Thrown by the media primitives (`<Video>`, `<Audio>`,
 * `<Img>`) when a media resource cannot be decoded, giving callers a typed
 * error to catch and inspect instead of a generic DOMException.
 */

export class MediaPlaybackError extends Error {
  /** The media URL that failed. */
  readonly src: string;

  constructor(src: string, message?: string) {
    super(message ?? `Media playback failed for: ${src}`);
    this.name = 'MediaPlaybackError';
    this.src = src;
  }
}
