/**
 * Deterministic QR encoder — byte mode, versions 1–10, EC levels L/M/Q/H
 * [BF-520]. Pure TypeScript, zero runtime dependencies: GF(256) Reed–
 * Solomon, BCH format/version info, spec mask-penalty selection.
 *
 * `encodeQr(text, opts)` is a total function of (text, opts): the same
 * input always yields the same matrix — the frame → pixels contract holds
 * for scannable video frames too.
 */

import { rsEncode } from './gf256.js';
import { dataCodewords, getVersionInfo, type EcLevel, type QrVersionInfo } from './tables.js';

export type { EcLevel } from './tables.js';

export interface QrEncodeOptions {
  /** Error-correction level. Default `'M'`. */
  readonly ecLevel?: EcLevel;
  /** Force a version (1–10); default: the smallest that fits. */
  readonly version?: number;
  /** Force a mask (0–7); default: lowest-penalty per the spec rules. */
  readonly mask?: number;
}

/** An encoded QR symbol. */
export interface QrCode {
  readonly version: number;
  readonly size: number;
  readonly ecLevel: EcLevel;
  readonly mask: number;
  /** size×size module grid, row-major; `true` = dark. */
  readonly modules: readonly (readonly boolean[])[];
  /** The final interleaved codeword sequence (data then EC) — debug/tests. */
  readonly codewords: readonly number[];
}

const EC_FORMAT_BITS: Record<EcLevel, number> = { L: 0b01, M: 0b00, Q: 0b11, H: 0b10 };
const PAD_CW = [0xec, 0x11] as const;
const FORMAT_MASK = 0x5412;
const FORMAT_GEN = 0x537;
const VERSION_GEN = 0x1f25;

/** Mask predicates (i = row, j = column of a DATA module). */
const MASKS: readonly ((i: number, j: number) => boolean)[] = [
  (i, j) => (i + j) % 2 === 0,
  (i) => i % 2 === 0,
  (_i, j) => j % 3 === 0,
  (i, j) => (i + j) % 3 === 0,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
  (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0,
];

const getBit = (value: number, index: number): boolean => ((value >>> index) & 1) === 1;

/** Smallest version (1–10) whose data capacity fits `byteLength`, or null. */
const pickVersion = (byteLength: number, level: EcLevel): number | null => {
  for (let version = 1; version <= 10; version++) {
    const cw = dataCodewords(getVersionInfo(version), level);
    const countBits = version <= 9 ? 8 : 16;
    const capacity = Math.floor((cw * 8 - 4 - countBits) / 8);
    if (capacity >= byteLength) return version;
  }
  return null;
};

/** Mode+count+payload bitstream, terminated and padded to whole codewords. */
const buildDataCodewords = (bytes: Uint8Array, version: number, level: EcLevel): number[] => {
  const info = getVersionInfo(version);
  const cw = dataCodewords(info, level);
  const countBits = version <= 9 ? 8 : 16;
  const capacityBits = cw * 8;

  const bits: number[] = [];
  const push = (value: number, width: number): void => {
    for (let i = width - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4); // byte mode
  push(bytes.length, countBits);
  for (const b of bytes) push(b, 8);

  // Terminator: up to four 0 bits (never exceeds capacity).
  const term = Math.min(4, capacityBits - bits.length);
  push(0, term);
  // Pad to the codeword boundary, then alternate pad codewords.
  while (bits.length % 8 !== 0) bits.push(0);
  let padIndex = 0;
  while (bits.length < capacityBits) {
    push(PAD_CW[padIndex % 2], 8);
    padIndex++;
  }

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
    codewords.push(byte);
  }
  return codewords;
};

/** Split into RS blocks, compute EC per block, interleave data+EC. */
const interleave = (data: number[], version: number, level: EcLevel): number[] => {
  const info = getVersionInfo(version);
  const { ecCodewordsPerBlock: ecLen, g1Blocks, g1DataCodewords, g2Blocks, g2DataCodewords } =
    info.levels[level];

  const blocks: { data: number[]; ec: number[] }[] = [];
  let cursor = 0;
  for (let b = 0; b < g1Blocks; b++) {
    const chunk = data.slice(cursor, cursor + g1DataCodewords);
    cursor += g1DataCodewords;
    blocks.push({ data: chunk, ec: Array.from(rsEncode(chunk, ecLen)) });
  }
  for (let b = 0; b < g2Blocks; b++) {
    const chunk = data.slice(cursor, cursor + g2DataCodewords);
    cursor += g2DataCodewords;
    blocks.push({ data: chunk, ec: Array.from(rsEncode(chunk, ecLen)) });
  }

  const out: number[] = [];
  const maxData = Math.max(...blocks.map((bl) => bl.data.length));
  for (let i = 0; i < maxData; i++) {
    for (const bl of blocks) if (i < bl.data.length) out.push(bl.data[i]);
  }
  for (let i = 0; i < ecLen; i++) {
    for (const bl of blocks) out.push(bl.ec[i]);
  }
  return out;
};

interface MatrixBuilder {
  readonly size: number;
  readonly modules: boolean[][];
  readonly isFunction: boolean[][];
}

const setModule = (m: MatrixBuilder, row: number, col: number, dark: boolean): void => {
  m.modules[row][col] = dark;
  m.isFunction[row][col] = true;
};

/** Finder patterns + separators at the three corners. */
const drawFinders = (m: MatrixBuilder): void => {
  const { size } = m;
  const corners: readonly (readonly [number, number])[] = [
    [0, 0],
    [0, size - 7],
    [size - 7, 0],
  ];
  for (const [top, left] of corners) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const row = top + r;
        const col = left + c;
        if (row < 0 || row >= size || col < 0 || col >= size) continue;
        const inFinder = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark =
          inFinder &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        m.modules[row][col] = dark;
        m.isFunction[row][col] = true;
      }
    }
  }
};

/** Timing patterns (row 6 / column 6 between the separators). */
const drawTiming = (m: MatrixBuilder): void => {
  const { size } = m;
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    setModule(m, 6, i, dark);
    setModule(m, i, 6, dark);
  }
};

/** Alignment patterns at every center pair except the finder corners. */
const drawAlignments = (m: MatrixBuilder, centers: readonly number[]): void => {
  const { size } = m;
  const last = size - 7;
  for (const row of centers) {
    for (const col of centers) {
      const nearFinder =
        (row === 6 && col === 6) || (row === 6 && col === last) || (row === last && col === 6);
      if (nearFinder) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
          setModule(m, row + r, col + c, dark);
        }
      }
    }
  }
};

/** Dark module + reserved format/version areas (values filled later). */
const drawReserved = (m: MatrixBuilder, version: number): void => {
  const { size } = m;
  // Dark module (always).
  setModule(m, size - 8, 8, true);
  // Format info reserves: row 8 and column 8 around both top corners,
  // plus the strips beside the bottom-left / top-right finders. Index 6
  // is the TIMING row/column — already drawn as function modules, never
  // overwritten (clobbering it destroys the alternation and the symbol).
  for (let i = 0; i <= 8; i++) {
    if (i === 6) continue;
    setModule(m, 8, i, false);
    setModule(m, i, 8, false);
  }
  for (let i = 0; i < 8; i++) {
    setModule(m, 8, size - 1 - i, false);
    // The column-8 strip below the format copy covers rows size-7..size-1
    // only — stopping short of the dark module at (size-8, 8).
    if (i < 7) setModule(m, size - 1 - i, 8, false);
  }
  // Version info reserves (v ≥ 7): 6×3 blocks beside the opposite corners.
  if (version >= 7) {
    for (let i = 0; i < 18; i++) {
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setModule(m, r, c, false);
      setModule(m, c, r, false);
    }
  }
};

/** Zigzag data placement; returns the ordered data-module positions. */
const placeData = (
  m: MatrixBuilder,
  bits: readonly boolean[],
): { row: number; col: number }[] => {
  const { size } = m;
  const positions: { row: number; col: number }[] = [];
  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // skip the vertical timing column
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (m.isFunction[row][col]) continue;
        const dark = bitIndex < bits.length ? bits[bitIndex] : false; // remainder bits = 0
        bitIndex++;
        m.modules[row][col] = dark;
        positions.push({ row, col });
      }
    }
  }
  return positions;
};

/** 15-bit format info (BCH(15,5) + mask XOR) for a level/mask pair. */
const formatBits = (level: EcLevel, mask: number): number => {
  const data = (EC_FORMAT_BITS[level] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) {
    rem = (rem << 1) ^ ((rem >>> 9) * FORMAT_GEN);
  }
  return ((data << 10) | (rem & 0x3ff)) ^ FORMAT_MASK;
};

/**
 * Write format bits (both copies) onto a matrix.
 *
 * Layout (setModule takes row, col): copy 1 puts bits 0–5 down column 8
 * (rows 0–5), bit 6 at (7,8), bit 7 at (8,8), bit 8 at (8,7), bits 9–14
 * along row 8 (cols 5→0); copy 2 puts bits 0–7 along row 8 (cols
 * size−1→size−8) and bits 8–14 down column 8 (rows size−15+i).
 */
const drawFormat = (m: MatrixBuilder, level: EcLevel, mask: number): void => {
  const bits = formatBits(level, mask);
  const { size } = m;
  for (let i = 0; i <= 5; i++) setModule(m, i, 8, getBit(bits, i));
  setModule(m, 7, 8, getBit(bits, 6));
  setModule(m, 8, 8, getBit(bits, 7));
  setModule(m, 8, 7, getBit(bits, 8));
  for (let i = 9; i < 15; i++) setModule(m, 8, 14 - i, getBit(bits, i));
  for (let i = 0; i < 8; i++) setModule(m, 8, size - 1 - i, getBit(bits, i));
  for (let i = 8; i < 15; i++) setModule(m, size - 15 + i, 8, getBit(bits, i));
};

/** 18-bit version info (BCH(18,6)) for versions ≥ 7. */
const drawVersion = (m: MatrixBuilder, version: number): void => {
  if (version < 7) return;
  let rem = version;
  for (let i = 0; i < 12; i++) {
    rem = (rem << 1) ^ ((rem >>> 11) * VERSION_GEN);
  }
  const bits = (version << 12) | (rem & 0xfff);
  const { size } = m;
  for (let i = 0; i < 18; i++) {
    const bit = getBit(bits, i);
    const a = size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    setModule(m, b, a, bit);
    setModule(m, a, b, bit);
  }
};

/** Spec penalty score (rules N1–N4) for mask selection. */
const penalty = (modules: readonly (readonly boolean[])[]): number => {
  const size = modules.length;
  let score = 0;

  // N1: runs of 5+ same colour in rows and columns.
  for (let line = 0; line < size; line++) {
    for (const horizontal of [true, false]) {
      let run = 1;
      for (let i = 1; i < size; i++) {
        const at = horizontal ? modules[line][i] : modules[i][line];
        const prev = horizontal ? modules[line][i - 1] : modules[i - 1][line];
        if (at === prev) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
  }

  // N2: 2×2 same-colour blocks.
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const top = modules[r][c];
      if (top === modules[r][c + 1] && top === modules[r + 1][c] && top === modules[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // N3: finder-like 1011101 with four light modules on either side.
  const patternA = [true, false, true, true, true, false, true, false, false, false, false];
  const patternB = [...patternA].reverse();
  for (let line = 0; line < size; line++) {
    for (const horizontal of [true, false]) {
      for (let start = 0; start + 11 <= size; start++) {
        let matchA = true;
        let matchB = true;
        for (let k = 0; k < 11; k++) {
          const at = horizontal ? modules[line][start + k] : modules[start + k][line];
          if (at !== patternA[k]) matchA = false;
          if (at !== patternB[k]) matchB = false;
          if (!matchA && !matchB) break;
        }
        if (matchA) score += 40;
        if (matchB) score += 40;
      }
    }
  }

  // N4: dark-module balance.
  let dark = 0;
  for (const row of modules) for (const cell of row) if (cell) dark++;
  const percent = (dark * 100) / (size * size);
  score += 10 * Math.floor(Math.abs(percent - 50) / 5);

  return score;
};

/**
 * Encode text into a QR symbol. Byte mode (UTF-8), versions 1–10, EC
 * levels L/M/Q/H; mask auto-selected by the spec penalty rules (or forced).
 * Throws when the text exceeds version 10 capacity for the level.
 */
export const encodeQr = (text: string, options: QrEncodeOptions = {}): QrCode => {
  const ecLevel = options.ecLevel ?? 'M';
  if (!(ecLevel in EC_FORMAT_BITS)) {
    throw new Error(`encodeQr(): ecLevel must be one of L/M/Q/H, got '${ecLevel}'.`);
  }
  const bytes = new TextEncoder().encode(text);

  let version: number;
  if (options.version !== undefined) {
    version = options.version;
    getVersionInfo(version); // validates 1–10 (throws otherwise)
    const info = getVersionInfo(version);
    const countBits = version <= 9 ? 8 : 16;
    const capacity = Math.floor((dataCodewords(info, ecLevel) * 8 - 4 - countBits) / 8);
    if (bytes.length > capacity) {
      throw new RangeError(
        `encodeQr(): ${bytes.length} bytes exceed version ${version}-${ecLevel} capacity (${capacity}).`,
      );
    }
  } else {
    const picked = pickVersion(bytes.length, ecLevel);
    if (picked === null) {
      throw new RangeError(
        `encodeQr(): ${bytes.length} bytes exceed the version-10 '${ecLevel}' capacity.`,
      );
    }
    version = picked;
  }

  const info: QrVersionInfo = getVersionInfo(version);
  const dataCw = buildDataCodewords(bytes, version, ecLevel);
  const codewords = interleave(dataCw, version, ecLevel);

  // Bit list for placement (MSB-first per codeword) + remainder zero bits.
  const bits: boolean[] = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i--) bits.push(getBit(cw, i));
  }
  for (let i = 0; i < info.remainderBits; i++) bits.push(false);

  const size = 4 * version + 17;
  const base: MatrixBuilder = {
    size,
    modules: Array.from({ length: size }, () => Array<boolean>(size).fill(false)),
    isFunction: Array.from({ length: size }, () => Array<boolean>(size).fill(false)),
  };
  drawFinders(base);
  drawTiming(base);
  drawAlignments(base, info.alignmentCenters);
  drawReserved(base, version);
  const positions = placeData(base, bits);

  const buildCandidate = (mask: number): boolean[][] => {
    const modules = base.modules.map((row) => [...row]);
    const maskFn = MASKS[mask];
    for (const { row, col } of positions) {
      if (maskFn(row, col)) modules[row][col] = !modules[row][col];
    }
    const candidate: MatrixBuilder = {
      size,
      modules,
      isFunction: base.isFunction.map((row) => [...row]),
    };
    drawFormat(candidate, ecLevel, mask);
    drawVersion(candidate, version);
    return modules;
  };

  let mask: number;
  if (options.mask !== undefined) {
    if (!Number.isInteger(options.mask) || options.mask < 0 || options.mask > 7) {
      throw new RangeError(`encodeQr(): mask must be an integer 0–7, got ${options.mask}.`);
    }
    mask = options.mask;
  } else {
    let bestScore = Infinity;
    mask = 0;
    for (let candidate = 0; candidate < 8; candidate++) {
      const score = penalty(buildCandidate(candidate));
      if (score < bestScore) {
        bestScore = score;
        mask = candidate;
      }
    }
  }

  const modules = buildCandidate(mask);
  return {
    version,
    size,
    ecLevel,
    mask,
    modules,
    codewords,
  };
};

/**
 * Resolve a per-frame URL template and encode the frame's QR symbol —
 * the "animated QR linking to per-frame URLs" core [BF-520].
 *
 * @example
 * ```ts
 * const qr = qrForFrameUrl('https://example.com/watch/{frame}', 42);
 * // encodes 'https://example.com/watch/42'
 * ```
 */
export const qrForFrameUrl = (template: string, frame: number, options?: QrEncodeOptions): QrCode => {
  if (!Number.isInteger(frame) || frame < 0) {
    throw new Error(`qrForFrameUrl(): frame must be a non-negative integer, got ${frame}.`);
  }
  return encodeQr(template.replaceAll('{frame}', String(frame)), options);
};
