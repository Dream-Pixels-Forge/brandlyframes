/**
 * BF-520: QR encoder — structural invariants, determinism, capacity,
 * version tables, and known-answer goldens. The encoder itself is verified
 * module-for-module against the reference `qrcode` package in development
 * (225-symbol byte-for-byte sweep across levels/versions/masks + UTF-8
 * payloads) — see the wave #94 PR. These committed tests guard the
 * contract without adding a runtime or test dependency.
 */
import { describe, expect, it } from 'vitest';
import { encodeQr, qrForFrameUrl } from '../src/qr-code';
import { validateVersionTables, VERSIONS } from '../src/tables';

describe('version tables', () => {
  it('satisfy the codeword invariant for all 40 version/level rows', () => {
    expect(validateVersionTables()).toBeNull();
    expect(VERSIONS).toHaveLength(10);
  });
});

describe('encodeQr structure', () => {
  const code = encodeQr('HELLO', { ecLevel: 'M' });

  it('sizes as 4·version+17', () => {
    expect(code.size).toBe(4 * code.version + 17);
  });

  it('draws finder patterns at the three corners', () => {
    const { modules, size } = code;
    const corners: readonly (readonly [number, number])[] = [
      [0, 0],
      [0, size - 7],
      [size - 7, 0],
    ];
    for (const [top, left] of corners) {
      // 7×7 ring: outer dark, inner 3×3 dark, middle light
      expect(modules[top][left]).toBe(true);
      expect(modules[top + 3][left + 3]).toBe(true);
      expect(modules[top + 1][left + 1]).toBe(false);
      expect(modules[top + 2][left + 2]).toBe(true);
    }
  });

  it('alternates the timing patterns', () => {
    const { modules, size } = code;
    for (let i = 8; i < size - 8; i++) {
      expect(modules[6][i]).toBe(i % 2 === 0);
      expect(modules[i][6]).toBe(i % 2 === 0);
    }
  });

  it('sets the dark module at (size-8, 8)', () => {
    expect(code.modules[code.size - 8][8]).toBe(true);
  });

  it('is deterministic — identical matrices for identical input', () => {
    const a = encodeQr('https://example.com/{x}', { ecLevel: 'Q' });
    const b = encodeQr('https://example.com/{x}', { ecLevel: 'Q' });
    expect(a.modules).toEqual(b.modules);
    expect(a.mask).toBe(b.mask);
  });

  it('picks growing versions with payload length', () => {
    expect(encodeQr('a', { ecLevel: 'L' }).version).toBe(1);
    expect(encodeQr('x'.repeat(200), { ecLevel: 'M' }).version).toBeGreaterThanOrEqual(9);
  });

  it('throws past version-10 capacity', () => {
    expect(() => encodeQr('x'.repeat(400), { ecLevel: 'L' })).toThrow(RangeError);
  });

  it('honours a forced mask and rejects invalid ones', () => {
    const m3 = encodeQr('HI', { ecLevel: 'M', mask: 3 });
    expect(m3.mask).toBe(3);
    expect(() => encodeQr('HI', { mask: 8 })).toThrow(RangeError);
  });

  it('rejects invalid ecLevel', () => {
    expect(() => encodeQr('HI', { ecLevel: 'X' as never })).toThrow(/ecLevel/);
  });
});

describe('known-answer goldens (verified against the reference encoder)', () => {
  it("'HELLO' @ M → v1, mask 4, spec data codewords", () => {
    const code = encodeQr('HELLO', { ecLevel: 'M' });
    expect(code.version).toBe(1);
    expect(code.mask).toBe(4);
    expect(code.ecLevel).toBe('M');
    // byte mode: 0100 + count(5) + 'HELLO' + terminator + pad EC/11 alternation
    expect(
      code.codewords.slice(0, 16).map((c) => c.toString(16).padStart(2, '0')).join(' '),
    ).toBe('40 54 84 54 c4 c4 f0 ec 11 ec 11 ec 11 ec 11 ec');
  });

  it('capacity boundary at v10-M: 213 bytes fit, 214 throw', () => {
    expect(encodeQr('x'.repeat(213), { ecLevel: 'M' }).version).toBe(10);
    expect(() => encodeQr('x'.repeat(214), { ecLevel: 'M' })).toThrow(RangeError);
  });
});

describe('qrForFrameUrl', () => {
  it('substitutes {frame} — different frames encode different payloads', () => {
    const a = qrForFrameUrl('https://e.example/watch/{frame}', 1, { ecLevel: 'L' });
    const b = qrForFrameUrl('https://e.example/watch/{frame}', 2, { ecLevel: 'L' });
    expect(a.modules).not.toEqual(b.modules);
  });

  it('is deterministic per frame', () => {
    const a = qrForFrameUrl('u/{frame}', 7);
    const b = qrForFrameUrl('u/{frame}', 7);
    expect(a.modules).toEqual(b.modules);
  });

  it('rejects negative frames', () => {
    expect(() => qrForFrameUrl('u/{frame}', -1)).toThrow();
  });
});
