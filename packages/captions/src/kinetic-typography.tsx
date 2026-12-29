/**
 * BF-511: lyric-driven kinetic typography — per-word emphasis, scale and
 * lift derived from karaoke word timings (seconds) and the composition
 * frame. Pure and deterministic: same (words, frame, fps, opts) → same
 * states, byte-identical renders.
 */

import type { CSSProperties } from 'react';
import type { KaraokeWord } from './index.js';

/** Per-word kinetic state at one frame. */
export interface KineticWordState {
  readonly text: string;
  /** First frame of the word's window (startTime · fps, rounded). */
  readonly startFrame: number;
  /** First frame AFTER the word (endTime · fps, rounded) — exclusive. */
  readonly endFrame: number;
  /** 0..1 emphasis: 1 at onset, decaying; 0 outside the active window. */
  readonly emphasis: number;
  /** Rendered scale = 1 + scaleAmount · emphasis. */
  readonly scale: number;
  /** Vertical lift in px (negative = up) = -yLift · emphasis. */
  readonly y: number;
  /** 0 before onset, attack-ramped inside the window, 1 after. */
  readonly opacity: number;
  /** True while the frame is inside [startFrame, endFrame). */
  readonly active: boolean;
}

export interface KineticTypographyOptions {
  /** Peak scale added at onset. Default 0.25. */
  readonly scaleAmount?: number;
  /** Peak lift in px at onset. Default 12. */
  readonly yLift?: number;
  /** Frames over which emphasis decays after onset. Default 10. */
  readonly decayFrames?: number;
  /** Frames over which opacity ramps in at onset. Default 3. */
  readonly attackFrames?: number;
}

/**
 * Per-word kinetic states for `frame`. Words not yet started are invisible
 * (opacity 0); spoken words stay visible at rest (opacity 1, emphasis 0).
 */
export const kineticTypography = (
  words: readonly KaraokeWord[],
  frame: number,
  fps: number,
  options: KineticTypographyOptions = {},
): readonly KineticWordState[] => {
  const { scaleAmount = 0.25, yLift = 12, decayFrames = 10, attackFrames = 3 } = options;
  return words.map((word) => {
    const startFrame = Math.round(word.startTime * fps);
    const endFrame = Math.round(word.endTime * fps);
    const active = frame >= startFrame && frame < endFrame;

    if (!active) {
      const spoken = frame >= endFrame;
      return {
        text: word.text,
        startFrame,
        endFrame,
        emphasis: 0,
        scale: 1,
        y: 0,
        opacity: spoken ? 1 : 0,
        active: false,
      };
    }

    const sinceOnset = frame - startFrame;
    const decay = decayFrames > 0 ? Math.max(0, 1 - sinceOnset / decayFrames) : 0;
    const emphasis = decay * decay;
    const attack = attackFrames > 0 ? Math.min(1, (sinceOnset + 1) / attackFrames) : 1;
    return {
      text: word.text,
      startFrame,
      endFrame,
      emphasis,
      scale: 1 + scaleAmount * emphasis,
      y: -yLift * emphasis,
      opacity: attack,
      active: true,
    };
  });
};

export interface KineticLyricsProps {
  /** Karaoke word timings (seconds). */
  readonly words: readonly KaraokeWord[];
  /** Current composition frame. */
  readonly frame: number;
  /** Frame rate — converts word seconds to frames. */
  readonly fps: number;
  readonly scaleAmount?: number;
  readonly yLift?: number;
  readonly decayFrames?: number;
  readonly attackFrames?: number;
  /** Base style for the lyrics container. */
  readonly style?: CSSProperties;
  /** Per-word base style merged over the kinetic transform. */
  readonly wordStyle?: CSSProperties;
  readonly className?: string;
}

/**
 * Kinetic lyric line: one span per word, emphasised (scale + lift + opacity)
 * as the frame crosses each word's window. Props-driven like `AutoCaptions` —
 * no context required, deterministic renders.
 */
export const KineticLyrics = ({
  words,
  frame,
  fps,
  scaleAmount,
  yLift,
  decayFrames,
  attackFrames,
  style,
  wordStyle,
  className,
}: KineticLyricsProps) => {
  const states = kineticTypography(words, frame, fps, {
    scaleAmount,
    yLift,
    decayFrames,
    attackFrames,
  });
  return (
    <div className={className} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35em', ...style }}>
      {states.map((state, i) => (
        <span
          key={`${state.startFrame}-${i}`}
          data-kinetic-word={state.text}
          data-emphasis={state.emphasis.toFixed(3)}
          style={{
            display: 'inline-block',
            opacity: state.opacity,
            transform: `scale(${state.scale}) translateY(${state.y}px)`,
            transformOrigin: 'center bottom',
            ...wordStyle,
          }}
        >
          {state.text}
        </span>
      ))}
    </div>
  );
};
