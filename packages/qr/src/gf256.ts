/**
 * GF(256) arithmetic over the QR primitive polynomial x⁸+x⁴+x³+x²+1 (0x11D)
 * and Reed–Solomon encoding [BF-520]. Pure tables + integer math — no
 * randomness, no wall clock, byte-identical output for identical input.
 */

const PRIMITIVE_POLY = 0x11d;

/** exp[i] = α^i for i < 512 (duplicated wrap for cheap modular adds). */
const EXP = new Uint8Array(512);
/** log[α^i] = i for 1 ≤ α^i ≤ 255. */
const LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= PRIMITIVE_POLY;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

/** Field multiply (log/exp tables). */
export const gfMul = (a: number, b: number): number =>
  a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];

/**
 * Reed–Solomon generator polynomial of the given degree: the product of
 * (x − α^i) for i = 0..degree−1, coefficients descending (monic, leading 1).
 */
export const rsGeneratorPoly = (degree: number): Uint8Array => {
  if (!Number.isInteger(degree) || degree < 1) {
    throw new Error(`rsGeneratorPoly(): degree must be an integer >= 1, got ${degree}.`);
  }
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const root = EXP[i];
    const next = new Uint8Array(poly.length + 1);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]; // multiply by x (shift)
      next[j + 1] ^= gfMul(poly[j], root); // multiply by root
    }
    poly = next;
  }
  return poly;
};

/**
 * Reed–Solomon error-correction codewords for `data` (systematic encoding):
 * the remainder of data·x^degree mod generator.
 */
export const rsEncode = (data: readonly number[], ecLen: number): Uint8Array => {
  if (!Number.isInteger(ecLen) || ecLen < 1) {
    throw new Error(`rsEncode(): ecLen must be an integer >= 1, got ${ecLen}.`);
  }
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(data.length + ecLen);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.subarray(data.length);
};
