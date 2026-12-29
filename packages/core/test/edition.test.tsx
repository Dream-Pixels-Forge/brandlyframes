/**
 * BF-528 — `<Edition>` / `useEdition` / `editionSeed` determinism tests.
 *
 * Pure `edition -> seed`: same (number, total, seed) always yields the same
 * seed, every frame, every render. No Math.random, no wall clock.
 */

import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import {
  editionSeed,
  type EditionSeedOptions,
} from '../src/edition.js';
import { Edition, useEdition } from '../src/edition-component.js';

// Probe component that renders the current edition context (or "none").
const EditionProbe = () => {
  const e = useEdition();
  if (!e) {
    return <span data-edition="none">none</span>;
  }
  return (
    <span data-edition="yes" data-seed={String(e.seed)} data-number={String(e.number)}>
      {e.number}/{e.total}
    </span>
  );
};

describe('editionSeed (pure function)', () => {
  const base: EditionSeedOptions = { number: 3, total: 100 };

  it('is deterministic: same args → same seed (repeated calls)', () => {
    const results = Array.from({ length: 10 }, () => editionSeed(base));
    expect(results.every((v) => v === results[0])).toBe(true);
  });

  it('is stable across "frames": same args called many times → identical', () => {
    const results = Array.from({ length: 30 }, () => editionSeed({ number: 7, total: 50, seed: 9 }));
    expect(results.every((v) => v === results[0])).toBe(true);
  });

  it('returns a 32-bit integer seed', () => {
    const s = editionSeed(base);
    expect(Number.isInteger(s)).toBe(true);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThan(0xFFFFFFFF);
  });

  it('different edition numbers → different seeds (pairwise distinct)', () => {
    const total = 100;
    const seeds = Array.from({ length: 5 }, (_, i) =>
      editionSeed({ number: i + 1, total }),
    );
    const unique = new Set(seeds);
    expect(unique.size).toBe(seeds.length);
  });

  it('different base seed → different output', () => {
    const a = editionSeed({ number: 3, total: 100, seed: 0 });
    const b = editionSeed({ number: 3, total: 100, seed: 1 });
    expect(a).not.toBe(b);
  });

  it('default seed equals explicit seed: 0', () => {
    expect(editionSeed({ number: 3, total: 100 })).toBe(
      editionSeed({ number: 3, total: 100, seed: 0 }),
    );
  });

  it('includes total in the hash (edition 3 of 10 ≠ edition 3 of 100)', () => {
    expect(editionSeed({ number: 3, total: 10 })).not.toBe(
      editionSeed({ number: 3, total: 100 }),
    );
  });

  it.each([
    { number: 0, total: 100 },
    { number: -5, total: 100 },
    { number: 101, total: 100 },
    { number: 1, total: 0 },
    { number: 1, total: -3 },
    { number: 1.5, total: 100 },
    { number: 3, total: 100.5 },
  ])('throws for invalid options: %j', (options) => {
    expect(() => editionSeed(options as EditionSeedOptions)).toThrow();
  });
});

describe('useEdition / <Edition> (React context)', () => {
  it('useEdition() returns null outside <Edition>', () => {
    const html = renderToString(<EditionProbe />);
    expect(html).toContain('data-edition="none"');
    expect(html).not.toContain('data-edition="yes"');
  });

  it('<Edition> provides number, total and a deterministic seed', () => {
    const html = renderToString(
      <Edition number={3} total={100}>
        <EditionProbe />
      </Edition>,
    );
    expect(html).toContain('data-edition="yes"');
    expect(html).toContain('data-number="3"');
    expect(html).toContain('100'); // total rendered as a text node
    expect(html).toContain(`data-seed="${String(editionSeed({ number: 3, total: 100 }))}"`);
  });

  it('is byte-identical across two renders of the same edition', () => {
    const a = renderToString(
      <Edition number={1} total={10}>
        <EditionProbe />
      </Edition>,
    );
    const b = renderToString(
      <Edition number={1} total={10}>
        <EditionProbe />
      </Edition>,
    );
    expect(a).toBe(b);
  });

  it('differs between edition numbers', () => {
    const e1 = renderToString(
      <Edition number={1} total={10}>
        <EditionProbe />
      </Edition>,
    );
    const e2 = renderToString(
      <Edition number={2} total={10}>
        <EditionProbe />
      </Edition>,
    );
    expect(e1).not.toBe(e2);
  });

  it('nested <Edition>: inner shadows outer', () => {
    const html = renderToString(
      <Edition number={1} total={10}>
        <Edition number={9} total={10}>
          <EditionProbe />
        </Edition>
      </Edition>,
    );
    expect(html).toContain('data-number="9"');
    expect(html).toContain('10'); // total rendered as a text node
    expect(html).not.toContain('1/10');
  });
});
