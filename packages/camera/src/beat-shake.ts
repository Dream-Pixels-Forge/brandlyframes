/**
 * BF-511: beat-synchronized camera shake — a pure, deterministic mapping
 * from (beat list, frame) to a 2D camera transform perturbation.
 *
 * Directions come from an integer hash of (seed, beat frame), never
 * Math.random: the same beats + frame + options always produce the same
 * transform (frame -> pixels contract).
 */

import { useCurrentFrame } from '@brandlyframes/core-context';

/** Minimal beat shape — structurally compatible with audio-reactive's `Beat`. */
export interface BeatLike {
  readonly frame: number;
  readonly strength: number;
}

/** The shake perturbation applied on top of a camera transform. */
export interface BeatShakeTransform {
  /** X offset in px. */
  readonly x: number;
  /** Y offset in px. */
  readonly y: number;
  /** Rotation in degrees. */
  readonly rotation: number;
  /** Multiplicative scale (1 = none). */
  readonly scale: number;
}

export interface BeatShakeOptions {
  /** Peak pixel offset at full strength. Default 12. */
  readonly amplitude?: number;
  /** Frames over which the shake decays to identity. Default 15. */
  readonly decayFrames?: number;
  /** Peak rotation in degrees. Default 1.5. */
  readonly rotationAmplitude?: number;
  /** Peak scale perturbation. Default 0.03. */
  readonly scaleAmplitude?: number;
  /** Deterministic direction seed — change it for a different shake flavour. */
  readonly seed?: number;
}

const IDENTITY: BeatShakeTransform = { x: 0, y: 0, rotation: 0, scale: 1 };

/** Deterministic 32-bit integer hash → [0,1). No wall clock, no Math.random. */
const hash01 = (a: number, b: number): number => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
};

/**
 * The shake transform at `frame` from the most recent beat at or before it.
 * Envelope: quadratic decay over `decayFrames`, scaled by beat strength.
 * Returns the identity when no beat is active — composing it with a camera
 * transform is then a no-op.
 */
export const computeBeatShake = (
  beats: readonly BeatLike[],
  frame: number,
  options: BeatShakeOptions = {},
): BeatShakeTransform => {
  const {
    amplitude = 12,
    decayFrames = 15,
    rotationAmplitude = 1.5,
    scaleAmplitude = 0.03,
    seed = 0,
  } = options;

  if (!Number.isInteger(frame) || frame < 0 || decayFrames <= 0) return IDENTITY;

  let active: BeatLike | null = null;
  for (const beat of beats) {
    if (beat.frame <= frame && (active === null || beat.frame > active.frame)) active = beat;
  }
  if (active === null) return IDENTITY;

  const elapsed = frame - active.frame;
  if (elapsed > decayFrames) return IDENTITY;

  const strength = active.strength < 0 ? 0 : active.strength > 1 ? 1 : active.strength;
  const envelope = strength * (1 - elapsed / decayFrames) ** 2;
  if (envelope <= 0) return IDENTITY;

  const angleA = hash01(seed, active.frame) * 2 * Math.PI;
  const angleB = hash01(seed ^ 0x9e3779b9, active.frame) * 2 * Math.PI;
  const rotH = hash01(seed ^ 0x85ebca6b, active.frame) - 0.5;
  const scaleH = hash01(seed ^ 0xc2b2ae35, active.frame) - 0.5;

  return {
    x: Math.cos(angleA) * amplitude * envelope,
    y: Math.sin(angleB) * amplitude * envelope,
    rotation: rotH * 2 * rotationAmplitude * envelope,
    scale: 1 + scaleH * 2 * scaleAmplitude * envelope,
  };
};

/**
 * React hook: the shake transform for the current composition frame.
 * Requires a `FrameContextProvider` ancestor (mounted by `<Composition>`).
 */
export const useBeatShake = (
  beats: readonly BeatLike[],
  options: BeatShakeOptions = {},
): BeatShakeTransform => computeBeatShake(beats, useCurrentFrame(), options);
