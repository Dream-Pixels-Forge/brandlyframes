/**
 * @brandlyframes/procedural — procedural composition generators [BF-513]
 *
 * Procedural composition generators for BrandlyFrames: L-systems, cellular
 * automata, noise-based terrain, fractals — all pure (frame) -> ReactNode
 * functions. Deterministic: same frame number always yields same pixels.
 */

import { LSystem, getLSystemAtFrame } from './lsystem.js';
import type { LSystemProps, LSystemConfig } from './lsystem.js';

import {
  CellularAutomata,
  gameOfLifeRule,
  getCellularStateAtFrame,
} from './cellular.js';
import type { CellularConfig } from './cellular.js';

import { Terrain, defaultTerrainConfig, getTerrainPoints } from './terrain.js';
import type { TerrainConfig } from './terrain.js';

import {
  FractalZoom,
  defaultFractalConfig,
  getFractalPoints,
} from './fractal.js';
import type { FractalConfig, FractalType } from './fractal.js';

export { LSystem, getLSystemAtFrame };
export type { LSystemProps, LSystemConfig };

export { CellularAutomata, gameOfLifeRule, getCellularStateAtFrame };
export type { CellularConfig };

export { Terrain, defaultTerrainConfig, getTerrainPoints };
export type { TerrainConfig };

export { FractalZoom, defaultFractalConfig, getFractalPoints };
export type { FractalConfig, FractalType };

// ---------------------------------------------------------------------------
// BF-514 — L-system & fractal growth (frame-by-frame)
// ---------------------------------------------------------------------------
import {
  lSystemGrowthPath,
  countLSystemCommands,
  lSystemTotalCommands,
  plantGrowth,
  coralGrowth,
  lightningGrowth,
  GROWTH_PRESETS,
  resolveGrowthPreset,
  growthPathForPreset,
} from './growth.js';
import type { GrowthPreset, GrowthOptions } from './growth.js';

export {
  lSystemGrowthPath,
  countLSystemCommands,
  lSystemTotalCommands,
  plantGrowth,
  coralGrowth,
  lightningGrowth,
  GROWTH_PRESETS,
  resolveGrowthPreset,
  growthPathForPreset,
};
export type { GrowthPreset, GrowthOptions };

export default {
  LSystem,
  CellularAutomata,
  Terrain,
  FractalZoom,
  plantGrowth,
  coralGrowth,
  lightningGrowth,
};
export * from './broll.js';
export { getTerrainPointsFromData, spectrumToElevationRows, TerrainData } from './terrain-data.js';
export type { DataTerrainOptions, TerrainPoint, TerrainDataProps } from './terrain-data.js';
