/**
 * Re-exported from {@link @brandlyframes/core-runtime}.
 * Kept as a shim so existing `brandlyframes` callers keep working.
 */
export {
  installVirtualClock,
  uninstallVirtualClock,
  setVirtualClockFrame,
  getVirtualClockFrame,
  isVirtualClockActive,
  isWallClockUnsafe,
} from '@brandlyframes/core-runtime';