/**
 * BF-528 — `<Edition>` component and `useEdition` hook for
 * @brandlyframes/brandlyframes.
 *
 * `<Edition number={n} total={m}>` provides a deterministic per-edition seed
 * (via {@link editionSeed}) to descendants through React context, so every
 * child can render the same composition with a different, stable variation.
 *
 * - Same `(number, total, seed)` → same seed, every frame, every render.
 * - `useEdition()` returns `null` outside an `<Edition>`.
 * - Nested `<Edition>` shadows the outer one.
 *
 * No `Math.random`, no wall clock, no GPU.
 */

import {
  createContext,
  useContext,
  useMemo,
  type FC,
  type ReactNode,
} from 'react';
import { editionSeed, type EditionContext } from './edition.js';

/** Context carrying the resolved edition for the current subtree. (internal) */
const EditionContextKey = createContext<EditionContext | null>(null);

/** Props for {@link Edition}. */
export interface EditionProps {
  /** 1-based edition number. */
  readonly number: number;
  /** Total number of editions (>= number). */
  readonly total: number;
  /** Optional base seed mixed into the edition seed. Default 0. */
  readonly seed?: number;
  /** Child elements rendered within this edition's context. */
  readonly children: ReactNode;
}

/**
 * Provides a deterministic per-edition seed to descendants.
 *
 * Throws (via {@link editionSeed}) if `number` or `total` is invalid, so
 * a misconfigured edition fails loudly instead of rendering silently wrong.
 *
 * @example
 * <Edition number={3} total={100}>
 *   <FilmGrain stock="kodak-5219" seed={useEdition()?.seed} />
 * </Edition>
 */
export const Edition: FC<EditionProps> = ({ number, total, seed, children }) => {
  const context = useMemo<EditionContext>(() => {
    const resolvedSeed = editionSeed({ number, total, seed });
    return { number, total, seed: resolvedSeed };
  }, [number, total, seed]);
  return <EditionContextKey.Provider value={context}>{children}</EditionContextKey.Provider>;
};

/**
 * Reads the current edition context.
 *
 * @returns the {@link EditionContext} when inside an `<Edition>`, otherwise `null`.
 */
export const useEdition = (): EditionContext | null => {
  return useContext(EditionContextKey);
};
