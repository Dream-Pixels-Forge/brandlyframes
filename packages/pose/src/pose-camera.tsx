/**
 * @brandlyframes/pose render components [BF-533]
 *
 * Render-phase components: read `useCurrentFrame()` only (no wall clock,
 * never Math.random) and turn the baked `PoseTrack` into a camera transform
 * or a character rig.
 */

import React from 'react';
import { useCurrentFrame } from '@brandlyframes/core-context';
import {
  cameraFromPose,
  poseAtFrame,
  rigFromPose,
  type PoseTrack,
} from './pose.js';

export interface PoseDrivenCameraProps {
  readonly poseTrack: PoseTrack;
  readonly children?: React.ReactNode;
}

/**
 * <PoseDrivenCamera> — dollies/pans/scales/rotates a wrapper around its
 * children from the torso of the pose at the current composition frame.
 * Pure `frame -> pixels`: same track + same frame always yields the same
 * transform; renders children unwrapped when the track has no sample.
 */
export function PoseDrivenCamera({
  poseTrack,
  children,
}: PoseDrivenCameraProps) {
  const frame = useCurrentFrame();
  const keypoints = poseAtFrame(poseTrack, frame);
  if (!keypoints) {
    return children;
  }
  const { translateX, translateY, scale, rotation } = cameraFromPose(
    keypoints,
    frame,
  );
  return (
    <div
      style={{
        transform: `translate(${translateX}px, ${translateY}px) scale(${scale}) rotate(${rotation}deg)`,
      }}
    >
      {children}
    </div>
  );
}

export interface PoseRigProps {
  readonly poseTrack: PoseTrack;
  readonly children?: React.ReactNode;
}

/**
 * <PoseRig> — drives a deterministic rig transform (average of both elbow
 * angles as rotation) from the pose at the current composition frame.
 */
export function PoseRig({ poseTrack, children }: PoseRigProps) {
  const frame = useCurrentFrame();
  const keypoints = poseAtFrame(poseTrack, frame);
  const rig = keypoints ? rigFromPose(keypoints) : {};
  const rotation = ((rig.leftElbow ?? 0) + (rig.rightElbow ?? 0)) / 2;
  return (
    <div style={{ transform: `rotate(${rotation}deg)` }}>
      {children}
    </div>
  );
}
