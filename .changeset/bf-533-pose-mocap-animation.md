---
'@brandlyframes/pose': minor
---

BF-533: add `@brandlyframes/pose` — pose/mocap-driven animation. New package with an injectable `PoseModel` interface, `detectPose`, `buildPoseTrack` (rational webcam-time → composition frame mapping), pure render-phase `poseAtFrame` / `cameraFromPose` / `rigFromPose`, and `<PoseDrivenCamera>` / `<PoseRig>` components reading `useCurrentFrame()` only.
