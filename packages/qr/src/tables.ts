/**
 * QR version tables for versions 1–10 [BF-520] — total codewords, error-
 * correction block structure per level, alignment-pattern centers, and
 * remainder bits. Every entry satisfies the codeword invariant:
 *
 *   total == g1Blocks·(ec + g1Data) + g2Blocks·(ec + g2Data)
 *
 * which {@link validateVersionTables} asserts for all 40 combinations
 * (versions 1–10 × levels L/M/Q/H) at module load in tests.
 */

/** QR error-correction levels. */
export type EcLevel = 'L' | 'M' | 'Q' | 'H';

/** EC block structure for one version/level combination. */
export interface EcBlockInfo {
  /** EC codewords per block (all blocks share this count). */
  readonly ecCodewordsPerBlock: number;
  /** Blocks in group 1. */
  readonly g1Blocks: number;
  /** Data codewords per group-1 block. */
  readonly g1DataCodewords: number;
  /** Blocks in group 2 (0 when the level has a single group). */
  readonly g2Blocks: number;
  /** Data codewords per group-2 block. */
  readonly g2DataCodewords: number;
}

/** Full table row for one version. */
export interface QrVersionInfo {
  readonly version: number;
  readonly totalCodewords: number;
  /** Alignment-pattern centers (empty for version 1). */
  readonly alignmentCenters: readonly number[];
  /** Unused remainder bits after interleaving (0 for v1 and v7–10, 7 for v2–6). */
  readonly remainderBits: number;
  readonly levels: Readonly<Record<EcLevel, EcBlockInfo>>;
}

const v = (
  version: number,
  totalCodewords: number,
  alignmentCenters: readonly number[],
  remainderBits: number,
  L: EcBlockInfo,
  M: EcBlockInfo,
  Q: EcBlockInfo,
  H: EcBlockInfo,
): QrVersionInfo => ({ version, totalCodewords, alignmentCenters, remainderBits, levels: { L, M, Q, H } });

/** Versions 1–10 [ISO/IEC 18004 tables]. */
export const VERSIONS: readonly QrVersionInfo[] = [
  v(1, 26, [], 0,
    { ecCodewordsPerBlock: 7, g1Blocks: 1, g1DataCodewords: 19, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 10, g1Blocks: 1, g1DataCodewords: 16, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 13, g1Blocks: 1, g1DataCodewords: 13, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 17, g1Blocks: 1, g1DataCodewords: 9, g2Blocks: 0, g2DataCodewords: 0 }),
  v(2, 44, [6, 18], 7,
    { ecCodewordsPerBlock: 10, g1Blocks: 1, g1DataCodewords: 34, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 16, g1Blocks: 1, g1DataCodewords: 28, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 22, g1Blocks: 1, g1DataCodewords: 22, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 28, g1Blocks: 1, g1DataCodewords: 16, g2Blocks: 0, g2DataCodewords: 0 }),
  v(3, 70, [6, 22], 7,
    { ecCodewordsPerBlock: 15, g1Blocks: 1, g1DataCodewords: 55, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 26, g1Blocks: 1, g1DataCodewords: 44, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 18, g1Blocks: 2, g1DataCodewords: 17, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 22, g1Blocks: 2, g1DataCodewords: 13, g2Blocks: 0, g2DataCodewords: 0 }),
  v(4, 100, [6, 26], 7,
    { ecCodewordsPerBlock: 20, g1Blocks: 1, g1DataCodewords: 80, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 18, g1Blocks: 2, g1DataCodewords: 32, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 26, g1Blocks: 2, g1DataCodewords: 24, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 16, g1Blocks: 4, g1DataCodewords: 9, g2Blocks: 0, g2DataCodewords: 0 }),
  v(5, 134, [6, 30], 7,
    { ecCodewordsPerBlock: 26, g1Blocks: 1, g1DataCodewords: 108, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 24, g1Blocks: 2, g1DataCodewords: 43, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 18, g1Blocks: 2, g1DataCodewords: 15, g2Blocks: 2, g2DataCodewords: 16 },
    { ecCodewordsPerBlock: 22, g1Blocks: 2, g1DataCodewords: 11, g2Blocks: 2, g2DataCodewords: 12 }),
  v(6, 172, [6, 34], 7,
    { ecCodewordsPerBlock: 18, g1Blocks: 2, g1DataCodewords: 68, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 16, g1Blocks: 4, g1DataCodewords: 27, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 24, g1Blocks: 4, g1DataCodewords: 19, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 28, g1Blocks: 4, g1DataCodewords: 15, g2Blocks: 0, g2DataCodewords: 0 }),
  v(7, 196, [6, 22, 38], 0,
    { ecCodewordsPerBlock: 20, g1Blocks: 2, g1DataCodewords: 78, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 18, g1Blocks: 4, g1DataCodewords: 31, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 18, g1Blocks: 2, g1DataCodewords: 14, g2Blocks: 4, g2DataCodewords: 15 },
    { ecCodewordsPerBlock: 26, g1Blocks: 4, g1DataCodewords: 13, g2Blocks: 1, g2DataCodewords: 14 }),
  v(8, 242, [6, 24, 42], 0,
    { ecCodewordsPerBlock: 24, g1Blocks: 2, g1DataCodewords: 97, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 22, g1Blocks: 2, g1DataCodewords: 38, g2Blocks: 2, g2DataCodewords: 39 },
    { ecCodewordsPerBlock: 22, g1Blocks: 4, g1DataCodewords: 18, g2Blocks: 2, g2DataCodewords: 19 },
    { ecCodewordsPerBlock: 26, g1Blocks: 4, g1DataCodewords: 14, g2Blocks: 2, g2DataCodewords: 15 }),
  v(9, 292, [6, 26, 46], 0,
    { ecCodewordsPerBlock: 30, g1Blocks: 2, g1DataCodewords: 116, g2Blocks: 0, g2DataCodewords: 0 },
    { ecCodewordsPerBlock: 22, g1Blocks: 3, g1DataCodewords: 36, g2Blocks: 2, g2DataCodewords: 37 },
    { ecCodewordsPerBlock: 20, g1Blocks: 4, g1DataCodewords: 16, g2Blocks: 4, g2DataCodewords: 17 },
    { ecCodewordsPerBlock: 24, g1Blocks: 4, g1DataCodewords: 12, g2Blocks: 4, g2DataCodewords: 13 }),
  v(10, 346, [6, 28, 50], 0,
    { ecCodewordsPerBlock: 18, g1Blocks: 2, g1DataCodewords: 68, g2Blocks: 2, g2DataCodewords: 69 },
    { ecCodewordsPerBlock: 26, g1Blocks: 4, g1DataCodewords: 43, g2Blocks: 1, g2DataCodewords: 44 },
    { ecCodewordsPerBlock: 24, g1Blocks: 6, g1DataCodewords: 19, g2Blocks: 2, g2DataCodewords: 20 },
    { ecCodewordsPerBlock: 28, g1Blocks: 6, g1DataCodewords: 15, g2Blocks: 2, g2DataCodewords: 16 }),
];

/** Look up a version row (1-based). */
export const getVersionInfo = (version: number): QrVersionInfo => {
  const info = VERSIONS.find((row) => row.version === version);
  if (info === undefined) {
    throw new RangeError(`encodeQr(): versions 1–10 are supported, got ${version}.`);
  }
  return info;
};

/** Data-codeword capacity of a version/level (before mode+count overhead). */
export const dataCodewords = (info: QrVersionInfo, level: EcLevel): number => {
  const { g1Blocks, g1DataCodewords, g2Blocks, g2DataCodewords } = info.levels[level];
  return g1Blocks * g1DataCodewords + g2Blocks * g2DataCodewords;
};

/**
 * Assert the codeword invariant for every version/level row:
 * total == Σ blocks·(ec + data). Returns the first violation or null.
 */
export const validateVersionTables = (): string | null => {
  for (const info of VERSIONS) {
    for (const level of ['L', 'M', 'Q', 'H'] as const) {
      const { ecCodewordsPerBlock: ec, g1Blocks, g1DataCodewords, g2Blocks, g2DataCodewords } =
        info.levels[level];
      const total = g1Blocks * (ec + g1DataCodewords) + g2Blocks * (ec + g2DataCodewords);
      if (total !== info.totalCodewords) {
        return `v${info.version}-${level}: blocks sum to ${total}, table says ${info.totalCodewords}`;
      }
    }
  }
  return null;
};
