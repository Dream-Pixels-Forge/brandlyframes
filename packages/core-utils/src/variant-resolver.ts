/**
 * BF-518: viewer-choice personalization — pure query-string → variant
 * resolution. `?choice=A` picks a variant; the resolver is a total function
 * of (params, choices) so renders stay deterministic and testable without
 * a browser.
 */

/**
 * Parse a query string (`'?choice=A&b=2'` or `'choice=A'`) into a frozen
 * record. Duplicate keys follow URLSearchParams semantics (last wins).
 * Records pass through immutably.
 */
export const parseQueryParams = (
  source: string | Readonly<Record<string, string>>,
): Readonly<Record<string, string>> => {
  if (typeof source === 'string') {
    return Object.freeze(
      Object.fromEntries(new URLSearchParams(source.startsWith('?') ? source.slice(1) : source)),
    );
  }
  return Object.freeze({ ...source });
};

/** A resolved variant: the param key and the chosen value. */
export interface ChoiceResolution<T> {
  readonly key: string;
  readonly value: T;
}

export interface ResolveChoiceOptions {
  /** Query param carrying the choice key. Default `'choice'`. */
  readonly param?: string;
}

/**
 * Resolve `?param=KEY` against a choices record. Returns undefined when the
 * param is missing or its key is unknown — callers render their own
 * fallback (the resolver never invents a variant).
 */
export const resolveChoice = <T>(
  source: string | Readonly<Record<string, string>>,
  choices: Readonly<Record<string, T>>,
  options: ResolveChoiceOptions = {},
): ChoiceResolution<T> | undefined => {
  const param = options.param ?? 'choice';
  const params = parseQueryParams(source);
  const key = params[param];
  if (key === undefined || !Object.hasOwn(choices, key)) return undefined;
  return { key, value: choices[key] };
};
