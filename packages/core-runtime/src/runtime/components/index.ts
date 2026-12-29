/**
 * Frame-scoping components of the BrandlyFrames timeline engine.
 */
export { Sequence, type SequenceLayout, type SequenceProps } from './sequence/index.js';
export { Series, type SeriesProps, type SeriesSequenceProps } from './series/index.js';
export { Loop, type LoopProps } from './loop/index.js';
export { Freeze, type FreezeProps } from './freeze/index.js';
export type { FreezeFrameOverride } from './freeze/index.js';
export { AbsoluteFill, type AbsoluteFillProps } from './absolute-fill/index.js';
export { HtmlInCanvas, type HtmlInCanvasProps } from './html-in-canvas/index.js';
export { Solid, type SolidProps } from './solid/index.js';
export { Still, type StillProps } from './still/index.js';

/** BF-518: viewer-choice variant injection. */
export { Personalized, type PersonalizedProps } from './personalized.js';

/** BF-523: declarative non-visual haptic cue marker. */
export { Haptic, type HapticProps } from './haptic.js';
