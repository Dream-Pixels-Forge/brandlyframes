/**
 * @brandlyframes/pose — pose/mocap-driven animation [BF-533]
 *
 * Two phases, strictly separated:
 *  - Record (wall-clock OK): `detectPose` runs an injectable pose model on a
 *    webcam frame; `buildPoseTrack` bakes detections into a deterministic
 *    `PoseTrack` addressed by composition frame (rational timebase).
 *  - Render (deterministic): `poseAtFrame`, `cameraFromPose`, `rigFromPose`
 *    are pure functions of their inputs; `<PoseDrivenCamera>` and `<PoseRig>`
 *    read `useCurrentFrame()` only — never wall clock, never Math.random.
 *
 * The SDK ships no pose model: `PoseModel` is an interface the host implements
 * (e.g. MediaPipe, TensorFlow.js) and injects via `detectPose`.
 */

/** One detected joint: normalized (0..1) position plus detector confidence. */
export interface Keypoint {
  readonly x: number;
  readonly y: number;
  readonly confidence: number;
}

/** Map of body part name -> keypoint (nose, leftShoulder, rightWrist, …). */
export interface Keypoints {
  readonly [part: string]: Keypoint;
}

/** Pose samples baked at record time, addressed by composition frame. */
export interface PoseSample {
  readonly frame: number;
  readonly keypoints: Keypoints;
}

export interface PoseTrack {
  readonly samples: readonly PoseSample[];
}

/** Injectable pose model. The host provides the real implementation. */
export interface PoseModel {
  detect(imageData: ImageData): Promise<Keypoints>;
}

/** Record phase: run the pose model on a single webcam frame. */
export const detectPose = (
  model: PoseModel,
  imageData: ImageData,
): Promise<Keypoints> => {
  return model.detect(imageData);
};

/** Seconds -> microseconds, integer math for the rational timebase. */
const MICROS_PER_SECOND = 1_000_000;
const MIN_CONFIDENCE = 0.5;

/**
 * Record phase: map webcam detections (wall-clock seconds) to composition
 * frames on a rational timebase (num/den), no float drift. Deterministic:
 * same detections + fps + duration always yield the same track. Frames are
 * clamped to [0, durationInFrames - 1]; multiple detections for one frame
 * keep the last.
 */
export const buildPoseTrack = (
  detections: ReadonlyArray<{
    readonly webcamTimeSeconds: number;
    readonly keypoints: Keypoints;
  }>,
  compositionFps: number,
  durationInFrames: number,
): PoseTrack => {
  const byFrame = new Map<number, Keypoints>();
  const lastFrame = Math.max(0, durationInFrames - 1);

  for (const { webcamTimeSeconds, keypoints } of detections) {
    const micros = Math.round(webcamTimeSeconds * MICROS_PER_SECOND);
    let frame = Math.round((micros * compositionFps) / MICROS_PER_SECOND);
    if (frame < 0) frame = 0;
    if (frame > lastFrame) frame = lastFrame;
    byFrame.set(frame, keypoints);
  }

  const samples: PoseSample[] = [];
  const ordered = [...byFrame.entries()].sort((a, b) => a[0] - b[0]);
  for (const [frame, keypoints] of ordered) {
    samples.push({ frame, keypoints });
  }
  return { samples };
};

/**
 * Render phase: pure per-frame pose lookup. Clamps to the first/last sample
 * outside the track and linearly interpolates between bracketing samples.
 * Returns null for an empty track.
 */
export const poseAtFrame = (track: PoseTrack, frame: number): Keypoints | null => {
  const { samples } = track;
  if (samples.length === 0) return null;
  if (frame <= samples[0].frame) return samples[0].keypoints;
  if (frame >= samples[samples.length - 1].frame) {
    return samples[samples.length - 1].keypoints;
  }

  let prev = samples[0];
  let next: PoseSample | undefined;
  for (let i = 1; i < samples.length; i++) {
    const sample = samples[i];
    if (sample.frame === frame) return sample.keypoints;
    if (sample.frame > frame) {
      next = sample;
      break;
    }
    prev = sample;
  }
  if (!next) return prev.keypoints;

  const t = (frame - prev.frame) / (next.frame - prev.frame);
  return interpolateKeypoints(prev.keypoints, next.keypoints, t);
};

const interpolateKeypoints = (
  a: Keypoints,
  b: Keypoints,
  t: number,
): Keypoints => {
  const out: Record<string, Keypoint> = {};
  for (const part of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const ka = a[part];
    const kb = b[part];
    if (ka && kb) {
      out[part] = {
        x: ka.x + (kb.x - ka.x) * t,
        y: ka.y + (kb.y - ka.y) * t,
        confidence: ka.confidence + (kb.confidence - ka.confidence) * t,
      };
    } else {
      out[part] = ka ?? kb!;
    }
  }
  return out as Keypoints;
};

export interface CameraTransform {
  readonly translateX: number;
  readonly translateY: number;
  readonly scale: number;
  readonly rotation: number;
}

const IDENTITY: CameraTransform = {
  translateX: 0,
  translateY: 0,
  scale: 1,
  rotation: 0,
};

/**
 * Render phase: camera transform from the pose (torso position -> dolly/pan,
 * shoulder width -> scale, shoulder line -> rotation). Identity when the
 * shoulders are missing or below confidence.
 */
export const cameraFromPose = (keypoints: Keypoints, _frame: number): CameraTransform => {
  const left = keypoints.leftShoulder;
  const right = keypoints.rightShoulder;
  if (!left || !right || left.confidence < MIN_CONFIDENCE || right.confidence < MIN_CONFIDENCE) {
    return IDENTITY;
  }

  const torsoX = (left.x + right.x) / 2;
  const torsoY = (left.y + right.y) / 2;
  const dx = right.x - left.x;
  const dy = right.y - left.y;

  return {
    translateX: (torsoX - 0.5) * 400,
    translateY: (torsoY - 0.5) * 400,
    scale: 1 + Math.hypot(dx, dy),
    rotation: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
};

const jointAngle = (shoulder: Keypoint, elbow: Keypoint, wrist: Keypoint): number | null => {
  const ux = shoulder.x - elbow.x;
  const uy = shoulder.y - elbow.y;
  const vx = wrist.x - elbow.x;
  const vy = wrist.y - elbow.y;
  const normU = Math.hypot(ux, uy);
  const normV = Math.hypot(vx, vy);
  if (normU === 0 || normV === 0) return null;
  let cos = (ux * vx + uy * vy) / (normU * normV);
  if (cos < -1) cos = -1;
  else if (cos > 1) cos = 1;
  return Math.round((Math.acos(cos) * 180) / Math.PI);
};

/**
 * Render phase: rig joint angles (degrees, 0..180) from joint positions.
 * Omits angles for missing or low-confidence joints.
 */
export const rigFromPose = (keypoints: Keypoints): Record<string, number> => {
  const rig: Record<string, number> = {};
  const add = (
    name: string,
    shoulder: Keypoint | undefined,
    elbow: Keypoint | undefined,
    wrist: Keypoint | undefined,
  ) => {
    if (
      !shoulder || !elbow || !wrist ||
      shoulder.confidence < MIN_CONFIDENCE ||
      elbow.confidence < MIN_CONFIDENCE ||
      wrist.confidence < MIN_CONFIDENCE
    ) {
      return;
    }
    const angle = jointAngle(shoulder, elbow, wrist);
    if (angle !== null) rig[name] = angle;
  };
  add('leftElbow', keypoints.leftShoulder, keypoints.leftElbow, keypoints.leftWrist);
  add('rightElbow', keypoints.rightShoulder, keypoints.rightElbow, keypoints.rightWrist);
  return rig;
};
