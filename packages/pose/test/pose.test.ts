import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import {
  buildPoseTrack,
  cameraFromPose,
  poseAtFrame,
  rigFromPose,
  type Keypoint,
  type Keypoints,
  type PoseTrack,
} from '../src/pose.js';
import { PoseDrivenCamera, PoseRig } from '../src/pose-camera.js';
import { FrameContextProvider } from '@brandlyframes/core-context';

const keypoint = (x: number, y: number, confidence = 0.9): Keypoint => ({
  x,
  y,
  confidence,
});

const baseKeypoints = (): Keypoints => ({
  nose: keypoint(0.5, 0.1),
  leftShoulder: keypoint(0.4, 0.3, 0.95),
  rightShoulder: keypoint(0.6, 0.3, 0.95),
  leftElbow: keypoint(0.3, 0.5),
  leftWrist: keypoint(0.25, 0.7),
  rightElbow: keypoint(0.7, 0.5),
  rightWrist: keypoint(0.75, 0.7),
});

const detection = (webcamTimeSeconds: number, keypoints: Keypoints) => ({
  webcamTimeSeconds,
  keypoints,
});

describe('buildPoseTrack', () => {
  it('maps webcam time to composition frames with rational timebase (30fps -> 24fps)', () => {
    const k = baseKeypoints();
    const track = buildPoseTrack(
      [detection(0, k), detection(1 / 30, k), detection(2 / 30, k)],
      24,
      100,
    );
    expect(track.samples.map((s) => s.frame)).toEqual([0, 1, 2]);
  });

  it('clamps frames to the composition duration', () => {
    const k = baseKeypoints();
    const track = buildPoseTrack(
      [detection(100, k), detection(200, k)],
      24,
      50,
    );
    expect(track.samples.map((s) => s.frame)).toEqual([49]);
  });

  it('is deterministic: same input yields the same track', () => {
    const k = baseKeypoints();
    const input = [
      detection(0.1, k),
      detection(0.5, k),
      detection(0.3, k),
    ];
    const a = buildPoseTrack(input, 24, 100);
    const b = buildPoseTrack(input, 24, 100);
    expect(b).toEqual(a);
    expect(a.samples.map((s) => s.frame)).toEqual([2, 7, 12]);
  });

  it('keeps one sample per composition frame (last detection wins)', () => {
    const k = baseKeypoints();
    const track = buildPoseTrack(
      [detection(0, { ...k, nose: keypoint(0.1, 0.1) }), detection(0, k)],
      24,
      100,
    );
    expect(track.samples).toHaveLength(1);
    expect(track.samples[0].keypoints.nose.x).toBe(0.5);
  });
});

describe('poseAtFrame', () => {
  const track: PoseTrack = {
    samples: [
      { frame: 0, keypoints: { nose: keypoint(0, 0) } },
      { frame: 10, keypoints: { nose: keypoint(10, 0) } },
    ],
  };

  it('returns the sample keypoints at an exact frame', () => {
    expect(poseAtFrame(track, 0)?.nose).toEqual({ x: 0, y: 0, confidence: 0.9 });
    expect(poseAtFrame(track, 10)?.nose).toEqual({ x: 10, y: 0, confidence: 0.9 });
  });

  it('interpolates linearly between samples', () => {
    const mid = poseAtFrame(track, 5);
    expect(mid?.nose.x).toBe(5);
    expect(mid?.nose.y).toBe(0);
    expect(mid?.nose.confidence).toBe(0.9);
  });

  it('clamps to the first sample before the track starts', () => {
    expect(poseAtFrame(track, -3)?.nose.x).toBe(0);
  });

  it('clamps to the last sample after the track ends', () => {
    expect(poseAtFrame(track, 100)?.nose.x).toBe(10);
  });

  it('returns null for an empty track', () => {
    expect(poseAtFrame({ samples: [] }, 0)).toBeNull();
  });

  it('is pure: same frame, same output', () => {
    expect(poseAtFrame(track, 5)).toEqual(poseAtFrame(track, 5));
  });
});

describe('cameraFromPose', () => {
  const centered = baseKeypoints();

  it('derives a deterministic transform from the torso', () => {
    const a = cameraFromPose(centered, 0);
    const b = cameraFromPose(centered, 0);
    expect(b).toEqual(a);
    expect(typeof a.translateX).toBe('number');
    expect(typeof a.translateY).toBe('number');
    expect(typeof a.scale).toBe('number');
    expect(typeof a.rotation).toBe('number');
  });

  it('moves with the torso (shoulders at x=0.2 -> negative dolly)', () => {
    const left = keypoint(0.2, 0.3, 0.95);
    const right = keypoint(0.3, 0.3, 0.95);
    const a = cameraFromPose(
      { ...centered, leftShoulder: left, rightShoulder: right },
      0,
    );
    const b = cameraFromPose(centered, 0);
    expect(a.translateX).toBeLessThan(b.translateX);
  });

  it('falls back to identity when shoulders are missing or low confidence', () => {
    expect(cameraFromPose({}, 0)).toEqual({
      translateX: 0,
      translateY: 0,
      scale: 1,
      rotation: 0,
    });
    expect(
      cameraFromPose(
        { ...centered, leftShoulder: keypoint(0.4, 0.3, 0.4) },
        0,
      ),
    ).toEqual({ translateX: 0, translateY: 0, scale: 1, rotation: 0 });
  });
});

describe('rigFromPose', () => {
  it('derives deterministic joint angles', () => {
    const a = rigFromPose(baseKeypoints());
    const b = rigFromPose(baseKeypoints());
    expect(b).toEqual(a);
    expect(typeof a.leftElbow).toBe('number');
    expect(typeof a.rightElbow).toBe('number');
    expect(a.leftElbow).toBeGreaterThanOrEqual(0);
    expect(a.leftElbow).toBeLessThanOrEqual(180);
  });

  it('omits angles for missing or low-confidence joints', () => {
    const noArms = { nose: keypoint(0.5, 0.1) };
    expect(rigFromPose(noArms)).toEqual({});
    const lowConf = {
      ...baseKeypoints(),
      leftElbow: keypoint(0.3, 0.5, 0.4),
    };
    expect(rigFromPose(lowConf).leftElbow).toBeUndefined();
  });
});

describe('<PoseDrivenCamera> / <PoseRig>', () => {
  const track: PoseTrack = {
    samples: [{ frame: 3, keypoints: baseKeypoints() }],
  };

  const render = (frame: number, ui: React.ReactElement): string =>
    renderToString(
      React.createElement(
        FrameContextProvider,
        { currentFrame: frame, videoConfig: { fps: 24, width: 1920, height: 1080, durationInFrames: 100 } },
        ui,
      ),
    );

  it('PoseDrivenCamera wraps children in the camera transform at the current frame', () => {
    const html = render(
      3,
      React.createElement(
        PoseDrivenCamera,
        { poseTrack: track },
        React.createElement('div', null, 'hero'),
      ),
    );
    expect(html).toContain('hero');
    expect(html).toMatch(/style=/);
  });

  it('PoseDrivenCamera renders children unwrapped when the track has no sample', () => {
    const empty: PoseTrack = { samples: [] };
    const html = render(
      3,
      React.createElement(
        PoseDrivenCamera,
        { poseTrack: empty },
        React.createElement('div', null, 'hero'),
      ),
    );
    expect(html).toBe('<div>hero</div>');
  });

  it('PoseRig renders children with a rig-driven transform', () => {
    const html = render(
      3,
      React.createElement(
        PoseRig,
        { poseTrack: track },
        React.createElement('div', null, 'rig'),
      ),
    );
    expect(html).toContain('rig');
  });
});
