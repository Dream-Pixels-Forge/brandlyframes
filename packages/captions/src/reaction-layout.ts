/**
 * BF-521: reaction video auto-layout — deterministic geometry for the
 * main/reactor picture-in-picture arrangement plus audio-ducking envelopes.
 * Pure math; the <ReactionLayout> component renders it.
 */

/** One layout rect in pixels. */
export interface LayoutRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Corner placement for the reactor PiP. */
export type ReactionCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface ReactionLayoutOptions {
  /** Frame width. Default 1920. */
  readonly width?: number;
  /** Frame height. Default 1080. */
  readonly height?: number;
  /** Reactor width as a fraction of the frame. Default 0.28. */
  readonly reactorScale?: number;
  /** Margin around the frame and between panels, px. Default 32. */
  readonly margin?: number;
  /** Which corner holds the reactor. Default 'bottom-right'. */
  readonly corner?: ReactionCorner;
  /** Reserve a lower-third band (px height) over the main video. Default 0 (off). */
  readonly lowerThirdHeight?: number;
}

/** Resolved layout for one frame. */
export interface ReactionLayoutResult {
  readonly main: LayoutRect;
  readonly reactor: LayoutRect;
  readonly lowerThird: LayoutRect | null;
}

/**
 * The deterministic reaction layout: the main video fills the frame less
 * any reserved lower-third band; the reactor PiP sits in the chosen corner
 * at `reactorScale` of the frame width, inside the margin.
 */
export const computeReactionLayout = (
  options: ReactionLayoutOptions = {},
): ReactionLayoutResult => {
  const {
    width = 1920,
    height = 1080,
    reactorScale = 0.28,
    margin = 32,
    corner = 'bottom-right',
    lowerThirdHeight = 0,
  } = options;
  if (width <= 0 || height <= 0) {
    throw new Error(`computeReactionLayout(): width/height must be > 0, got ${width}×${height}.`);
  }
  if (reactorScale <= 0 || reactorScale >= 1) {
    throw new Error(`computeReactionLayout(): reactorScale must be in (0,1), got ${reactorScale}.`);
  }
  const rw = Math.round(width * reactorScale);
  const rh = Math.round((rw * 3) / 4); // 4:3 reactor panel
  const left = corner === 'top-left' || corner === 'bottom-left' ? margin : width - margin - rw;
  const topBase = corner === 'top-left' || corner === 'top-right' ? margin : height - margin - rh;
  const mainHeight = lowerThirdHeight > 0 ? height - lowerThirdHeight : height;
  const top = corner === 'top-left' || corner === 'top-right'
    ? margin
    : Math.min(topBase, mainHeight - margin - rh);

  return {
    main: { x: 0, y: 0, width, height: mainHeight },
    reactor: { x: left, y: Math.max(margin, top), width: rw, height: rh },
    lowerThird:
      lowerThirdHeight > 0
        ? { x: 0, y: height - lowerThirdHeight, width, height: lowerThirdHeight }
        : null,
  };
};

/** A ducking window in frames: [from, to). */
export interface DuckWindow {
  readonly from: number;
  readonly to: number;
}

export interface DuckingOptions {
  /** Gain multiplier during full duck. Default 0.25 (-12 dB-ish). */
  readonly duckGain?: number;
  /** Ramp length in frames at each edge. Default 6. */
  readonly rampFrames?: number;
}

/**
 * Per-frame gain multipliers for audio ducking: 1 outside duck windows,
 * ramping linearly to `duckGain` inside them (attack and release ramps of
 * `rampFrames`). Deterministic given (duration, windows, options).
 */
export const duckingEnvelope = (
  durationInFrames: number,
  windows: readonly DuckWindow[],
  options: DuckingOptions = {},
): readonly number[] => {
  const { duckGain = 0.25, rampFrames = 6 } = options;
  if (!Number.isInteger(durationInFrames) || durationInFrames <= 0) {
    throw new Error(`duckingEnvelope(): durationInFrames must be a positive integer, got ${durationInFrames}.`);
  }
  if (duckGain < 0 || duckGain > 1) {
    throw new Error(`duckingEnvelope(): duckGain must be in [0,1], got ${duckGain}.`);
  }
  const out = new Array<number>(durationInFrames).fill(1);
  for (let frame = 0; frame < durationInFrames; frame++) {
    let gain = 1;
    for (const w of windows) {
      if (frame < w.from || frame >= w.to) continue;
      const attack = rampFrames > 0 ? Math.min(1, (frame - w.from + 1) / rampFrames) : 1;
      const release = rampFrames > 0 ? Math.min(1, (w.to - frame) / rampFrames) : 1;
      const ramp = Math.min(attack, release);
      gain = Math.min(gain, 1 - (1 - duckGain) * ramp);
    }
    out[frame] = gain;
  }
  return out;
};
