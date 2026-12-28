/**
 * `useBrandlyFramesEnvironment()` — React hook that returns the current
 * BrandlyFrames execution environment (`'server' | 'render' | 'browser'`).
 * Pure delegation to `getBrandlyFramesEnvironment()` from @brandlyframes/core-utils.
 * Safe to call in any component; no context provider required.
 */

import { useMemo } from 'react';
import { getBrandlyFramesEnvironment, type BrandlyFramesEnvironment } from '@brandlyframes/core-utils';

/**
 * Returns `'browser'` when `document` and `window` exist, `'render'` inside
 * a worker/offscreen render context, or `'server'` for Node/SSR.
 */
export const useBrandlyFramesEnvironment = (): BrandlyFramesEnvironment =>
  useMemo(() => getBrandlyFramesEnvironment(), []);
