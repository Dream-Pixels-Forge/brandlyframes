/**
 * Re-exported from {@link @brandlyframes/core-runtime}.
 * Kept as a shim so existing `brandlyframes` callers keep working.
 */
export {
  assertNoLeakedHolds,
  clearFrameHolds,
  getActiveHolds,
  getLeakedHolds,
  holdFrame,
  releaseFrame,
  warnWallClock,
  type ActiveFrameHold,
  type FrameHold,
  type HoldFrameOptions,
} from '@brandlyframes/core-runtime';