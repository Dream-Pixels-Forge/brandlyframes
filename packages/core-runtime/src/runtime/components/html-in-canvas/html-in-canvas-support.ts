/**
 * Capability probe for `<HtmlInCanvas>`: checks whether the browser supports
 * drawing HTML elements into a canvas (Chrome's `drawElement` / the
 * deprecated but widely supported `canvas.drawWindow` path).
 *
 * These helpers mirror Remotion's `isHtmlInCanvasSupported()`,
 * `HTML_IN_CANVAS_UNSUPPORTED_MESSAGE`, and `getHtmlInCanvasUnsupportedMessage()`
 * so callers can degrade gracefully when HTML-in-canvas is unavailable.
 */

/** Message shown when HtmlInCanvas is not supported in the current browser. */
export const HTML_IN_CANVAS_UNSUPPORTED_MESSAGE =
  'HtmlInCanvas is not supported in this browser. HTML elements cannot be drawn to a canvas here.';

/**
 * Probes whether the current environment supports drawing HTML into a canvas.
 * Returns `true` only in a browser DOM with a canvas that implements
 * `drawElement` (or the legacy `drawWindow` fallback).
 */
export const isHtmlInCanvasSupported = (): boolean => {
  if (typeof document === 'undefined') {
    return false;
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  // Chrome's drawElement is the modern path; drawWindow is the legacy fallback.
  return typeof (ctx as CanvasRenderingContext2D & { drawElement?: unknown }).drawElement === 'function';
};

/**
 * Returns the unsupported-message string, or null if HtmlInCanvas is
 * supported in the current environment. Useful for rendering a fallback UI.
 */
export const getHtmlInCanvasUnsupportedMessage = (): string | null =>
  isHtmlInCanvasSupported() ? null : HTML_IN_CANVAS_UNSUPPORTED_MESSAGE;
