/**
 * BF-522: live-data ticker — the deterministic core of data-driven text
 * composition. Fetching is injected (the SDK never fetches); the frame →
 * entry mapping and scroll offset are pure functions.
 */

/** One visible data entry (already stringified by the adapter layer). */
export interface TickerEntry {
  readonly text: string;
  /** Frames this entry stays on screen. Default 90. */
  readonly durationInFrames?: number;
}

export interface ResolveTickerOptions {
  /** Default per-entry duration when the entry omits it. Default 90. */
  readonly defaultDurationInFrames?: number;
}

export interface TickerSlot {
  readonly index: number;
  readonly entry: TickerEntry;
  /** Frame at which this entry becomes visible. */
  readonly startFrame: number;
  readonly endFrame: number;
}

/**
 * Deterministic frame → entry schedule: entries play back-to-back from
 * frame 0 using their own durations (or the default). The same (entries,
 * frame) always yields the same slot.
 */
export const resolveTickerSlot = (
  entries: readonly TickerEntry[],
  frame: number,
  options: ResolveTickerOptions = {},
): TickerSlot | null => {
  const { defaultDurationInFrames = 90 } = options;
  if (entries.length === 0) return null;
  if (!Number.isInteger(frame) || frame < 0) {
    throw new Error(`resolveTickerSlot(): frame must be a non-negative integer, got ${frame}.`);
  }
  let start = 0;
  for (let index = 0; index < entries.length; index++) {
    const duration = entries[index].durationInFrames ?? defaultDurationInFrames;
    if (!Number.isInteger(duration) || duration <= 0) {
      throw new Error(`resolveTickerSlot(): entry ${index} durationInFrames must be a positive integer, got ${duration}.`);
    }
    const end = start + duration;
    if (frame < end) {
      return { index, entry: entries[index], startFrame: start, endFrame: end };
    }
    start = end;
  }
  // Past the last entry: hold the final one (deterministic, no blank).
  const last = entries.length - 1;
  const lastDuration = entries[last].durationInFrames ?? defaultDurationInFrames;
  return {
    index: last,
    entry: entries[last],
    startFrame: start - lastDuration,
    endFrame: start,
  };
};

/**
 * Horizontal position (px) of the entry's left edge for a full marquee
 * pass: `containerWidth` (off-screen right) at the slot's first frame to
 * `-textWidth` (off-screen left) at its last. Pure and deterministic.
 */
export const tickerOffset = (
  frame: number,
  slot: TickerSlot,
  containerWidth: number,
  textWidth: number,
): number => {
  const progress =
    slot.endFrame > slot.startFrame
      ? Math.min(1, Math.max(0, (frame - slot.startFrame) / (slot.endFrame - slot.startFrame)))
      : 0;
  return containerWidth - (containerWidth + textWidth) * progress;
};
