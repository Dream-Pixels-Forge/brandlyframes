/**
 * Pure timing math — re-exported from {@link @brandlyframes/core-timing}.
 * Kept as a re-export shim so existing `brandlyframes` callers keep working
 * during the expand–contract migration of the monolithic core package.
 */
export {
  isSequenceVisible,
  resolveSequenceFrame,
  computeSeriesStarts,
  totalSeriesDuration,
  isLoopActive,
  resolveLoopFrame,
  resolveFreezeFrame,
  formatSequenceTrace,
  type SequenceScope,
  type FreezeFrameOverride,
  formatInvalidValue,
  validateFrame,
  validateLayout,
  validatePositiveInteger,
  validateVideoConfig,
  type VideoConfig,
} from '@brandlyframes/core-timing';