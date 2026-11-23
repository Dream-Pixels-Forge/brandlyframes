/**
 * Runtime primitives — re-exported from {@link @brandlyframes/core-runtime}.
 * Kept as a re-export shim so existing `brandlyframes` callers keep working
 * during the expand–contract migration.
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
export {
  CSS_ADAPTER_NAME,
  type AnimationAdapter,
  type AnimationElement,
  createCssAnimationAdapter,
  getAnimationAdapter,
  pauseAllAnimations,
  registerAnimationAdapter,
  resumeAllAnimations,
  seekAllAnimations,
  unregisterAnimationAdapter,
} from '@brandlyframes/core-runtime';
export {
  installVirtualClock,
  uninstallVirtualClock,
  setVirtualClockFrame,
  getVirtualClockFrame,
  isVirtualClockActive,
  isWallClockUnsafe,
} from '@brandlyframes/core-runtime';
export {
  Audio,
  type AudioProps,
  AudioForPreview,
  type AudioPreviewProps,
  AudioForRendering,
  type AudioRenderingProps,
  Img,
  type ImgProps,
  DEFAULT_IMG_TIMEOUT_IN_MILLISECONDS,
  Video,
  type VideoProps,
  DEFAULT_VIDEO_TIMEOUT_IN_MILLISECONDS,
  VideoForPreview,
  type VideoPreviewProps,
  VideoForRendering,
  type VideoRenderingProps,
} from '@brandlyframes/core-runtime';
export {
  CompositionMarkersProvider,
  MarkerContext,
  useMarker,
  type CompositionMarkers,
  type CompositionMarkersProviderProps,
} from '@brandlyframes/core-runtime';
export { getRootComponent, registerRoot } from '@brandlyframes/core-runtime';