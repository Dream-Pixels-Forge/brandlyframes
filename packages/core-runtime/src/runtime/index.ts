/**
 * Runtime primitives for BrandlyFrames: the entry-point bootstrap
 * (`registerRoot`, BF-002), frame-blocking async readiness (`holdFrame`/
 * `releaseFrame`, BF-006), composition markers (`useMarker`, BF-401) and the
 * frame-driven media primitives (`<Img>`, `<Audio>`, `<Video>`, BF-007).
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
} from './holds.js';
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
} from './animation-adapter.js';
export {
  installVirtualClock,
  uninstallVirtualClock,
  setVirtualClockFrame,
  getVirtualClockFrame,
  isVirtualClockActive,
  isWallClockUnsafe,
} from './virtual-clock.js';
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
} from './media/index.js';
export {
  CompositionMarkersProvider,
  MarkerContext,
  useMarker,
  type CompositionMarkers,
  type CompositionMarkersProviderProps,
} from './markers.js';
export { getRootComponent, registerRoot } from './register-root.js';

/**
 * Frame-scoping timeline components (restored from the pre-split core):
 * Sequence/Series/Loop/Freeze scope time, AbsoluteFill is the layout
 * baseline, HtmlInCanvas renders HTML into a canvas fast lane.
 */
export {
  Sequence,
  type SequenceLayout,
  type SequenceProps,
  Series,
  type SeriesProps,
  type SeriesSequenceProps,
  Loop,
  type LoopProps,
  Freeze,
  type FreezeProps,
  AbsoluteFill,
  type AbsoluteFillProps,
  HtmlInCanvas,
  type HtmlInCanvasProps,
  Solid,
  type SolidProps,
  Still,
  type StillProps,
  Personalized,
  type PersonalizedProps,
  Haptic,
  type HapticProps,
} from './components/index.js';

/** BF-523: haptic/olfactory sidecar cue sheets (pure data + serialization). */
export {
  buildCueSheet,
  serializeCueSheet,
  validateCue,
  type HapticCue,
  type HapticCueSheet,
} from './haptics.js';

/** BF-519: live-audience vote scheduling core (pure; live sources injectable). */
export {
  pickBranch,
  planVoteWindows,
  votesInWindow,
  ReplayVoteSource,
  type PickBranchOptions,
  type ReplayVoteSourceOptions,
  type VoteEvent,
  type VoteSource,
  type VoteWindow,
} from './vote-scheduler.js';
