# Spec: BF-533 — Pose/mocap-driven animation

**Status:** drafted
**ID:** BF-533
**Theme:** Interactive & participatory (next gen)
**Package:** new `@brandlyframes/pose` (`packages/pose`) — or `@brandlyframes/frames`
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-533 is unchecked)

---

## 1. Problem

Users want webcam pose estimation to drive a character rig or camera movement. Today there is no pose estimation in BrandlyFrames: no keypoint detection, no rig mapping, no camera-from-pose. Pose estimation is inherently wall-clock dependent (webcam frames arrive in real time), so it must be clearly separated from the deterministic render path — pose samples are captured at record time and baked into deterministic per-frame data.

---

## 2. Goal

A pose-driven animation pipeline with two phases:

**Phase A — Record (wall-clock OK):** webcam → pose keypoints per webcam frame → sampled at BrandlyFrames composition frames → stored as deterministic per-frame pose data.

- `capturePose(webcamFrame)` → keypoints (nose, shoulders, wrists, hips, etc.) via an injectable pose model (MediaPipe-style interface, no real dependency in the SDK).
- `samplePoseAtFrame(keypoints, compositionFrame, webcamFps)` → maps webcam time → composition frame (rational timebase, like BF-051).
- Output: `PoseTrack` = `Map<frame, Keypoints[]>` — pure, deterministic, frame-addressable.

**Phase B — Render (deterministic):** `<PoseDrivenCamera poseTrack={...}>` or `<PoseRig poseTrack={...}>` reads `useCurrentFrame()`, looks up the keypoints for that frame, and drives:
- camera transform (dolly/pan/rotation from torso position),
- character rig (limb IK from joint positions),
- with smoothing (deterministic EMA per joint).

All render-phase functions are pure `frame -> pixels` (no wall clock, no `Math.random`).

---

## 3. Public API

New package `packages/pose`:

```ts
export interface Keypoint { readonly x: number; readonly y: number; readonly confidence: number; }
export interface Keypoints { readonly [part: string]: Keypoint; } // nose, leftShoulder, rightWrist, ...
export interface PoseSample { readonly frame: number; readonly keypoints: Keypoints; }
export interface PoseTrack { readonly samples: readonly PoseSample[]; }

/** Injectable pose model interface (host provides the real implementation). */
export interface PoseModel {
  detect(imageData: ImageData): Promise<Keypoints>;
}

/** Record phase: detect pose on a webcam frame. */
export const detectPose = (model: PoseModel, imageData: ImageData): Promise<Keypoints> => { ... };

/** Record phase: map detected poses (webcam time) to composition frames. */
export const buildPoseTrack = (
  detections: Array<{ webcamTimeSeconds: number; keypoints: Keypoints }>,
  compositionFps: number,
  durationInFrames: number,
): PoseTrack => { ... };

/** Render phase: pure per-frame pose lookup (frame -> keypoints, interpolated). */
export const poseAtFrame = (track: PoseTrack, frame: number): Keypoints | null => { ... };

/** Render phase: camera transform from pose (torso position -> dolly/pan). */
export const cameraFromPose = (keypoints: Keypoints, frame: number): { translateX; translateY; scale; rotation } => { ... };

/** Render phase: rig joint angles from pose. */
export const rigFromPose = (keypoints: Keypoints): Record<string, number> => { ... };

// React
export interface PoseDrivenCameraProps { readonly poseTrack: PoseTrack; readonly children: React.ReactNode; }
export const PoseDrivenCamera: FC<PoseDrivenCameraProps> = ({ poseTrack, children }) => { ... };
```

Re-export from `packages/pose/src/index.ts`.

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Render-phase pure** | `poseAtFrame`, `cameraFromPose`, `rigFromPose` depend only on inputs; same frame → same output. |
| **Pose track immutable** | `buildPoseTrack` returns a new `PoseTrack`; deterministic given same detections + fps. |
| **Time mapping rational** | `webcamTimeSeconds -> compositionFrame` uses rational timebase (num/den), no float drift (BF-051 pattern). |
| **Interpolation deterministic** | `poseAtFrame` between samples uses linear interpolation — deterministic. |
| **No wall clock in render** | `PoseDrivenCamera` reads `useCurrentFrame()` only. |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/pose/package.json` | **create** — new workspace package (React peer dep, vitest) |
| `packages/pose/src/pose.ts` | **create** — `Keypoint`, `Keypoints`, `PoseSample`, `PoseTrack`, `PoseModel`, `detectPose`, `buildPoseTrack`, `poseAtFrame`, `cameraFromPose`, `rigFromPose` |
| `packages/pose/src/pose-camera.tsx` | **create** — `<PoseDrivenCamera>` + `<PoseRig>` |
| `packages/pose/src/index.ts` | **create** — re-exports |
| `packages/pose/test/pose.test.ts` | **create** — vitest: buildPoseTrack, poseAtFrame, cameraFromPose, rigFromPose, time mapping |
| `packages/pnpm-workspace.yaml` | **edit** — add `packages/pose` |

No changeset at spec time; one added at merge (`@brandlyframes/pose`: minor).

---

## 6. Tests required

Pose track:
1. `buildPoseTrack` maps webcam detections to composition frames deterministically (same input → same track).
2. `poseAtFrame(frame)` returns the keypoints for that frame (or interpolated between samples).
3. `poseAtFrame` before first sample → null (or clamped to first).
4. `poseAtFrame` after last sample → null (or clamped to last).
5. Rational time mapping: 30fps webcam → 24fps composition gives expected frame indices.

Camera/rig:
6. `cameraFromPose` deterministic: same keypoints → same transform.
7. `rigFromPose` deterministic: same keypoints → same joint angles.
8. `cameraFromPose`/`rigFromPose` handle missing low-confidence keypoints (graceful fallback).

---

## 7. Definition of done (BF-533)

- [ ] New package `packages/pose` with workspace wiring
- [ ] Source: pose model interface, buildPoseTrack, poseAtFrame, cameraFromPose, rigFromPose, `<PoseDrivenCamera>`, re-exports
- [ ] Type-check clean (`pnpm type-check` in `packages/pose`)
- [ ] Tests: all #8 pass
- [ ] Lint clean
- [ ] Changeset added (`@brandlyframes/pose`: minor)
- [ ] GOAL_00 §11 BF-533 ticked

---

## 8. Open questions

1. **Package placement:** new `@brandlyframes/pose` vs in `@brandlyframes/frames`? Spec: new package (pose is a distinct concern from frame-video decoding); merge into frames later if it stays small.
2. **Pose model dependency:** the SDK ships no pose model; `PoseModel` is an injectable interface the host implements (e.g. MediaPipe, TensorFlow.js). Confirm this is acceptable vs bundling a lightweight model.
3. **Keypoint schema:** which parts (nose, eyes, ears, shoulders, elbows, wrists, hips, knees, ankles)? Spec: a minimal set (nose, shoulders, elbows, wrists, hips) — expandable.
4. **Smoothing:** EMA smoothing factor is deterministic but frame-rate dependent; define it as a pure function of frame (not wall time).

*Next step: implement pose model interface → buildPoseTrack → poseAtFrame → cameraFromPose/rigFromPose → `<PoseDrivenCamera>` → tests (TDD).*
