import { describe, expect, it } from 'vitest';
import { MediaPlaybackError } from '../../src/runtime/media/MediaPlaybackError';

describe('MediaPlaybackError', () => {
  it('is an Error subclass with a src property', () => {
    const err = new MediaPlaybackError('https://example.com/video.mp4');
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('MediaPlaybackError');
    expect(err.src).toBe('https://example.com/video.mp4');
  });

  it('uses a default message containing the src', () => {
    const err = new MediaPlaybackError('https://example.com/video.mp4');
    expect(err.message).toContain('https://example.com/video.mp4');
    expect(err.message).toContain('Media playback failed');
  });

  // custom message

  it('accepts a custom message', () => {
    const err = new MediaPlaybackError('https://example.com/audio.mp3', 'Codec not supported');
    expect(err.message).toBe('Codec not supported');
    expect(err.src).toBe('https://example.com/audio.mp3');
  });

  it('can be caught and typed', () => {
    try {
      throw new MediaPlaybackError('https://example.com/x.mp4');
    } catch (err) {
      expect(err).toBeInstanceOf(MediaPlaybackError);
      if (err instanceof MediaPlaybackError) {
        expect(err.src).toBe('https://example.com/x.mp4');
      }
    }
  });
});
