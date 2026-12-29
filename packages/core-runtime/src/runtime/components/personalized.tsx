/**
 * BF-518: <Personalized> — render one of N variants based on the viewer's
 * `?choice=` param. Deterministic: pass `params` explicitly (tests, SSR,
 * pre-rendered URLs) or rely on `window.location.search` in a browser.
 */

import type { ReactNode } from 'react';
import { resolveChoice } from '@brandlyframes/core-utils';

export interface PersonalizedProps {
  /** Variant map: choice key → node to render. */
  readonly choices: Readonly<Record<string, ReactNode>>;
  /** Rendered when the param is missing or unknown. Default null. */
  readonly fallback?: ReactNode;
  /** Query param carrying the choice key. Default `'choice'`. */
  readonly param?: string;
  /**
   * Injected query string (e.g. `'?choice=A'`). When omitted, the browser's
   * `window.location.search` is used; on the server the fallback renders.
   */
  readonly params?: string;
}

export const Personalized = ({
  choices,
  fallback = null,
  param = 'choice',
  params,
}: PersonalizedProps) => {
  const source =
    params ??
    (typeof window !== 'undefined' && window.location !== undefined
      ? window.location.search
      : '');
  const resolution = resolveChoice(source, choices, { param });
  return <>{resolution !== undefined ? resolution.value : fallback}</>;
};
