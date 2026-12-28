/**
 * Environment detection for BrandlyFrames — pure, deterministic, no React,
 * no DOM, no wall clock. Returns the execution context so code can branch
 * on server / render / browser without importing platform-specific APIs.
 *
 * Mirrors Remotion's `getRemotionEnvironment()` / `useRemotionEnvironment()`
 * but uses BrandlyFrames naming and is implemented from scratch.
 */

export type BrandlyFramesEnvironment = 'server' | 'render' | 'browser';

/**
 * Detects the current execution environment:
 * - `'render'` — inside a render worker / offscreen capture (no DOM, no
 *   `window`, but `self` may exist as a WorkerGlobalScope).
 * - `'browser'` — a real browser DOM (`document` and `window` exist).
 * - `'server'` — Node.js / SSR (no `document`).
 */
export const getBrandlyFramesEnvironment = (): BrandlyFramesEnvironment => {
  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    return 'browser';
  }
  // Inside a Worker: `self` is the global scope, `DedicatedWorkerGlobalScope`
  // may be present, but there is no `document`/`window`.
  if (
    typeof self !== 'undefined' &&
    typeof self.constructor !== 'undefined' &&
    typeof (self as unknown as { DedicatedWorkerGlobalScope?: unknown }).DedicatedWorkerGlobalScope !==
      'undefined'
  ) {
    return 'render';
  }
  return 'server';
};
