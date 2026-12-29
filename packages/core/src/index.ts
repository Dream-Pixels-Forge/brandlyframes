/**
 * BrandlyFrames core — programmatic video SDK for React.
 *
 * A video is a pure function of the frame number (frame -> pixels): every
 * component below reads {@link useCurrentFrame} (and optionally
 * {@link useVideoConfig}) and renders deterministically for that frame, so
 * rendering frame N always produces the same output.
 *
 * Entry point: call {@link registerRoot} once in your entry file, declare
 * compositions with {@link Composition}, scope time with {@link Sequence},
 * {@link Series}, {@link Loop} and {@link Freeze}, and animate with
 * {@link interpolate}, {@link spring} and {@link interpolateColors}.
 *
 * This package is the user-facing re-export shim over the `@brandlyframes/
 * core-*` packages. It re-exports the same public contract as the pre-split
 * monolithic core; import from `brandlyframes` in application code.
 *
 * Strictly typed: the public API contains no `any`.
 */

/**
 * Version of the `brandlyframes` package (mirrors package.json).
 */
export const BRANDLYFRAMES_VERSION = '1.3.0';

/**
 * Pure timing math: the frame computations behind the timeline components,
 * as total deterministic functions with no React, DOM or wall-clock
 * dependency. Useful for testing layouts and for building custom timeline
 * components on the same math.
 */
export {
  isSequenceVisible,
  resolveSequenceFrame,
  computeSeriesStarts,
  totalSeriesDuration,
  isLoopActive,
  resolveLoopFrame,
  resolveFreezeFrame,
  type FreezeFrameOverride,
  formatInvalidValue,
  validateFrame,
  validateLayout,
  validatePositiveInteger,
  validateVideoConfig,
  formatSequenceTrace,
  type SequenceScope,
} from '@brandlyframes/core-timing';

/**
 * Frame context: the provider that carries the current frame and the video
 * config through the component tree. The timeline components mount it for
 * you; export it for advanced runtimes (Player, Studio, custom scopes).
 */
export {
  FrameContext,
  VideoConfigContext,
  type VideoConfig,
  FrameContextProvider,
  type FrameContextProviderProps,
  AudioDataProvider,
  type AudioDataProviderProps,
} from '@brandlyframes/core-context';

/**
 * Frame hooks: the inputs every visual component needs — the current frame,
 * the composition config and the device pixel ratio. All throw a helpful
 * error when used outside a {@link FrameContextProvider}.
 */
export {
  useCurrentFrame,
  useVideoConfig,
  usePixelDensity,
  useCurrentScale,
  useIsInsideNonPremountFreeze,
  useBufferState,
  computeBufferState,
} from '@brandlyframes/core-context';

/**
 * Timeline components: frame-scoping building blocks. {@link Sequence}
 * offsets and truncates time, {@link Series} lays out children back-to-back,
 * {@link Loop} wraps time, {@link Freeze} pins it, {@link AbsoluteFill} is
 * the style baseline for every layer, and {@link HtmlInCanvas} renders HTML
 * into a canvas fast lane.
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
} from '@brandlyframes/core-runtime';

/**
 * Animation utilities: pure TypeScript, zero React or DOM imports (safe in
 * render workers and Node). {@link interpolate} maps values across ranges,
 * {@link Easing} provides easing curves, {@link spring} provides
 * physics-based motion, and {@link interpolateColors} interpolates colors.
 */
export {
  Easing,
  type EasingCollection,
  type EasingFunction,
  interpolate,
  type ExtrapolateType,
  type InterpolateOptions,
  interpolateColors,
  spring,
  type SpringConfig,
  type SpringProps,
} from '@brandlyframes/core-animation';

/**
 * Composition registry and Zod props validation: declare compositions with
 * {@link Composition}, read them back with {@link getCompositions}, and
 * resolve runtime metadata (async `calculateMetadata` overrides,
 * schema-validated props) with {@link resolveCompositionMetadata}.
 */
export {
  Composition,
  assertValidCompositionValues,
  clearCompositions,
  getCompositions,
  registerComposition,
  unregisterComposition,
  validateCompositionProps,
  type CalculateMetadataContext,
  type CalculateMetadataFunction,
  type CompositionComponent,
  type CompositionConfig,
  type CompositionMetadataOverride,
  type CompositionSchema,
  type RegisteredCalculateMetadata,
  type RegisteredComposition,
  resolveCompositionMetadata,
  type ResolvedCompositionMetadata,
} from '@brandlyframes/core-registry';

/**
 * Runtime primitives: the entry-point bootstrap ({@link registerRoot}),
 * frame-blocking async readiness ({@link holdFrame}/{@link releaseFrame}),
 * named composition markers ({@link useMarker}) and the frame-driven media
 * primitives {@link Img}, {@link Audio} and {@link Video}.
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
  installVirtualClock,
  uninstallVirtualClock,
  setVirtualClockFrame,
  getVirtualClockFrame,
  isVirtualClockActive,
  isWallClockUnsafe,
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
  Audio,
  type AudioProps,
  AudioForPreview,
  type AudioPreviewProps,
  AudioForRendering,
  type AudioRenderingProps,
  Img,
  type ImgProps,
  Video,
  type VideoProps,
  VideoForPreview,
  type VideoPreviewProps,
  VideoForRendering,
  type VideoRenderingProps,
  CompositionMarkersProvider,
  MarkerContext,
  useMarker,
  type CompositionMarkers,
  type CompositionMarkersProviderProps,
  getRootComponent,
  registerRoot,
} from '@brandlyframes/core-runtime';

/**
 * Framework-free utilities — no React, no DOM (safe in render workers and
 * Node): input props bootstrap, static asset paths, seeded randomness
 * ({@link random}) and time helpers ({@link sec}, {@link ms}, {@link tc}).
 */
export {
  getInputProps,
  setInputProps,
  random,
  randomInt,
  randomPick,
  type RandomSeed,
  staticFile,
  watchStaticFile,
  MediaCache,
  ms,
  sec,
  tc,
} from '@brandlyframes/core-utils';

/**
 * Generative art / long-form editions: {@link Edition} provides a
 * deterministic per-edition seed (via {@link editionSeed}) to descendants,
 * so the same composition renders a different but stable variation per
 * edition number. {@link useEdition} reads the current edition (or `null`
 * outside one). All pure: same (number, total, seed) → same seed, every
 * frame, every render.
 */
export {
  Edition,
  useEdition,
  type EditionProps,
} from './edition-component.js';
export { editionSeed, type EditionSeedOptions, type EditionContext } from './edition.js';

/**
 * Template system (BF-530): resolve registered templates by id, apply remix
 * overrides, and render them declaratively.
 */
export {
  Template,
  type TemplateProps,
  type RenderableTemplatePayload,
} from './template.js';