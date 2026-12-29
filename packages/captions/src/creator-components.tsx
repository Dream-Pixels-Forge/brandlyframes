/**
 * BF-521/522: props-driven creator components — <ReactionLayout> (PiP +
 * optional lower third) and <Ticker> (live-data marquee). Same contract as
 * <AutoCaptions>: explicit `frame`/`fps` props, no context required,
 * byte-identical renders for identical inputs.
 */

import type { CSSProperties, ReactNode } from 'react';
import { computeReactionLayout, type ReactionLayoutOptions } from './reaction-layout.js';
import { resolveTickerSlot, tickerOffset } from './ticker.js';

export interface ReactionLayoutProps extends ReactionLayoutOptions {
  /** Main video node (fills the layout minus the lower-third band). */
  readonly main: ReactNode;
  /** Reactor camera node (corner PiP panel). */
  readonly reactor: ReactNode;
  /** Optional lower-third overlay node. */
  readonly lowerThird?: ReactNode;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** Picture-in-picture reaction layout: main + corner reactor + lower third. */
export const ReactionLayout = ({
  main,
  reactor,
  lowerThird,
  width = 1920,
  height = 1080,
  reactorScale,
  margin,
  corner = 'bottom-right',
  lowerThirdHeight = 0,
  className,
  style,
}: ReactionLayoutProps) => {
  const layout = computeReactionLayout({ width, height, reactorScale, margin, corner, lowerThirdHeight });
  const box = (rect: { x: number; y: number; width: number; height: number }): CSSProperties => ({
    position: 'absolute',
    left: rect.x,
    top: rect.y,
    width: rect.width,
    height: rect.height,
    overflow: 'hidden',
  });
  return (
    <div
      className={className}
      data-testid="reaction-layout"
      style={{ position: 'relative', width, height, ...style }}
    >
      <div style={box(layout.main)} data-region="main">{main}</div>
      <div style={box(layout.reactor)} data-region="reactor">{reactor}</div>
      {lowerThird !== undefined && layout.lowerThird !== null ? (
        <div style={box(layout.lowerThird)} data-region="lower-third">{lowerThird}</div>
      ) : null}
    </div>
  );
};

export interface TickerProps {
  /** The entries to cycle through (back-to-back). */
  readonly entries: readonly { text: string; durationInFrames?: number }[];
  /** Current composition frame. */
  readonly frame: number;
  /** Container width in px (marquee track). Default 800. */
  readonly width?: number;
  /** Approximate rendered text width in px. Default: 16px per character. */
  readonly textWidth?: number;
  readonly defaultDurationInFrames?: number;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** Live-data ticker: one entry per slot, scrolled deterministically by frame. */
export const Ticker = ({
  entries,
  frame,
  width = 800,
  textWidth,
  defaultDurationInFrames,
  className,
  style,
}: TickerProps) => {
  const slot = resolveTickerSlot(entries, frame, { defaultDurationInFrames });
  if (slot === null) return null;
  const estimated = textWidth ?? slot.entry.text.length * 16;
  const offset = tickerOffset(frame, slot, width, estimated);
  return (
    <div
      className={className}
      data-testid="ticker"
      data-ticker-index={slot.index}
      style={{
        position: 'relative',
        width,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span style={{ position: 'absolute', left: offset, top: 0 }}>{slot.entry.text}</span>
    </div>
  );
};
