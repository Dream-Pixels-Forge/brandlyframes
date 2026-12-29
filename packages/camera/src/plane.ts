/**
 * BF-516: 2.5D multiplane camera — Disney-style depth layering.
 *
 * A plane sits at depth `z` (distance from the camera plane); the focus
 * plane (`z = focusDepth`) moves 1:1 with the camera, nearer planes move
 * and scale further, farther planes less. Pure math + one React wrapper.
 */

import { computeCameraTransform } from './camera-transform.js';
import type { CameraMoveConfig } from './types.js';

/** Depth-scaled plane transform for one frame. */
export interface PlaneTransform {
  /** Horizontal offset in px (camera translate × depth factor). */
  readonly x: number;
  /** Vertical offset in px. */
  readonly y: number;
  /** Scale = 1 + (camera scale − 1) × depth factor. */
  readonly scale: number;
  /** The depth factor applied (focusDepth / z, clamped to maxFactor). */
  readonly depthFactor: number;
}

export interface PlaneTransformOptions {
  /** Depth of the plane that moves 1:1 with the camera. Default 1. */
  readonly focusDepth?: number;
  /** Upper clamp for the depth factor (z → 0 would explode). Default 8. */
  readonly maxFactor?: number;
}

/**
 * The parallax transform for a plane at depth `z` under a camera move.
 * Throws for non-positive or non-finite depth.
 */
export const computePlaneTransform = (
  z: number,
  move: CameraMoveConfig,
  frame: number,
  options: PlaneTransformOptions = {},
): PlaneTransform => {
  const { focusDepth = 1, maxFactor = 8 } = options;
  if (!Number.isFinite(z) || z <= 0) {
    throw new RangeError(`computePlaneTransform(): z must be a positive finite depth, got ${z}.`);
  }
  if (!Number.isFinite(focusDepth) || focusDepth <= 0) {
    throw new RangeError(`computePlaneTransform(): focusDepth must be positive, got ${focusDepth}.`);
  }
  const base = computeCameraTransform(frame, move);
  const depthFactor = Math.min(focusDepth / z, maxFactor);
  return {
    x: base.translateX * depthFactor,
    y: base.translateY * depthFactor,
    scale: 1 + (base.scaleX - 1) * depthFactor,
    depthFactor,
  };
};

export interface DepthMapOptions {
  /** Peak parallax weight at maximum depth. Default 24. */
  readonly maxOffset?: number;
  /** When true, dark = near (invert the depth convention). Default false. */
  readonly invert?: boolean;
}

/**
 * Per-cell parallax weights (0..maxOffset) from a grayscale depth map —
 * the "depth map from 2D artwork" utility. Callers apply a weight along
 * the camera's pan direction per cell. Values clamp to 0..1 as depth.
 */
export const depthMapToParallax = (
  map: readonly (readonly number[])[],
  options: DepthMapOptions = {},
): readonly (readonly number[])[] => {
  const { maxOffset = 24, invert = false } = options;
  if (map.length === 0 || map[0].length === 0) {
    throw new Error('depthMapToParallax(): depth map must not be empty.');
  }
  return map.map((row) =>
    row.map((depth) => {
      const clamped = depth < 0 ? 0 : depth > 1 ? 1 : depth;
      return maxOffset * (invert ? 1 - clamped : clamped);
    }),
  );
};
