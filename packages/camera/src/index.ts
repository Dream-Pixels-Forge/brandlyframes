/**
 * @brandlyframes/camera — deterministic camera moves (dolly, pan, parallax)
 * for BrandlyFrames 2D layers.
 *
 * Every camera move is a pure function of the frame number
 * (`frame -> transform`): no `Math.random`, no `Date.now`, no wall clock.
 * Use {@link Camera} to move a subtree, or {@link useCameraTransform} to
 * drive custom layers from the current frame.
 */
export { Camera, type CameraProps } from './camera.js';
export { computeCameraTransform } from './camera-transform.js';
export { useCameraTransform } from './use-camera-transform.js';
export type { CameraMode, Transform2D, CameraTransform, CameraMoveConfig, DollyMove, PanMove, ParallaxMove } from './types.js';
export {
  computeBeatShake,
  useBeatShake,
  type BeatLike,
  type BeatShakeOptions,
  type BeatShakeTransform,
} from './beat-shake.js';
export {
  computePlaneTransform,
  depthMapToParallax,
  type PlaneTransform,
  type PlaneTransformOptions,
  type DepthMapOptions,
} from './plane.js';
export { Plane, type PlaneProps } from './Plane.js';
