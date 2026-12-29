/**
 * BF-518: viewer-choice personalization — pure query-string → variant
 * resolution. Deterministic given (params, choices).
 */
import { describe, expect, it } from 'vitest';
import { parseQueryParams, resolveChoice } from '../src/variant-resolver';

const choices = { A: 'Ada', B: 'Grace' };

describe('parseQueryParams', () => {
  it('parses a query string with leading ?', () => {
    expect(parseQueryParams('?choice=A&lang=fr')).toEqual({ choice: 'A', lang: 'fr' });
  });
  it('parses without the leading ?', () => {
    expect(parseQueryParams('choice=A')).toEqual({ choice: 'A' });
  });
  it('decodes percent-encoding', () => {
    expect(parseQueryParams('?name=Ada%20L')).toEqual({ name: 'Ada L' });
  });
  it('last duplicate wins (URLSearchParams semantics)', () => {
    expect(parseQueryParams('?choice=A&choice=B').choice).toBe('B');
  });
  it('empty source → empty record', () => {
    expect(parseQueryParams('')).toEqual({});
  });
  it('passes records through immutably', () => {
    const src = { choice: 'A' };
    const parsed = parseQueryParams(src);
    expect(parsed).toEqual(src);
    expect(() => { (parsed as Record<string, string>).choice = 'B'; }).toThrow();
  });
});

describe('resolveChoice', () => {
  it('resolves a known choice', () => {
    expect(resolveChoice('?choice=B', choices)).toEqual({ key: 'B', value: 'Grace' });
  });
  it('returns undefined for an unknown or missing choice', () => {
    expect(resolveChoice('?choice=Z', choices)).toBeUndefined();
    expect(resolveChoice('?other=1', choices)).toBeUndefined();
    expect(resolveChoice('', choices)).toBeUndefined();
  });
  it('supports a custom param name', () => {
    expect(resolveChoice('?variant=A', choices, { param: 'variant' })).toEqual({ key: 'A', value: 'Ada' });
  });
  it('is deterministic', () => {
    expect(resolveChoice('?choice=A', choices)).toEqual(resolveChoice('?choice=A', choices));
  });
});
