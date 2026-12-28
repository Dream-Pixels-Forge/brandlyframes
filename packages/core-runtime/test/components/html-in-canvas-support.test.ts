import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HTML_IN_CANVAS_UNSUPPORTED_MESSAGE,
  getHtmlInCanvasUnsupportedMessage,
  isHtmlInCanvasSupported,
} from '../../src/runtime/components/html-in-canvas';

describe('HtmlInCanvas support helpers', () => {
  beforeEach(() => {
    vi.stubGlobal('document', undefined as unknown as Document);
    vi.stubGlobal('HTMLCanvasElement', undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns false when there is no DOM', () => {
    expect(isHtmlInCanvasSupported()).toBe(false);
  });

  it('returns true when canvas 2d context exists but drawElement does not', () => {
    const ctx = {
      getContext: () => ({ fillRect: () => undefined }),
    } as unknown as HTMLCanvasElement;
    vi.stubGlobal('document', {
      createElement: () => ctx,
    } as unknown as Document);
    // drawElement not present → not supported
    expect(isHtmlInCanvasSupported()).toBe(false);
  });

  it('returns true when drawElement is present on the canvas context', () => {
    const ctx = {
      getContext: () => ({
        fillRect: () => undefined,
        drawElement: () => undefined,
      }),
    } as unknown as HTMLCanvasElement;
    vi.stubGlobal('document', {
      createElement: () => ctx,
    } as unknown as Document);
    expect(isHtmlInCanvasSupported()).toBe(true);
  });

  it('HTML_IN_CANVAS_UNSUPPORTED_MESSAGE is a non-empty string', () => {
    expect(typeof HTML_IN_CANVAS_UNSUPPORTED_MESSAGE).toBe('string');
    expect(HTML_IN_CANVAS_UNSUPPORTED_MESSAGE.length).toBeGreaterThan(0);
  });

  it('getHtmlInCanvasUnsupportedMessage returns null when supported', () => {
    const ctx = {
      getContext: () => ({
        fillRect: () => undefined,
        drawElement: () => undefined,
      }),
    } as unknown as HTMLCanvasElement;
    vi.stubGlobal('document', {
      createElement: () => ctx,
    } as unknown as Document);
    expect(getHtmlInCanvasUnsupportedMessage()).toBeNull();
  });

  it('getHtmlInCanvasUnsupportedMessage returns the message when not supported', () => {
    vi.stubGlobal('document', undefined as unknown as Document);
    expect(getHtmlInCanvasUnsupportedMessage()).toBe(HTML_IN_CANVAS_UNSUPPORTED_MESSAGE);
  });
});
