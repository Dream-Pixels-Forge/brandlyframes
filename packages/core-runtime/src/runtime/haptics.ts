/**
 * BF-523: olfactory/haptic sync cues — deterministic sidecar cue sheets for
 * VR/4D cinema playback. Pure data + serialization: no DOM, no visuals.
 * The <Haptic> component (components/haptic.tsx) declares cues in a
 * composition; `buildCueSheet` + `serializeCueSheet` export them for the
 * playback system.
 */

/** One haptic/olfactory cue, frame-locked. */
export interface HapticCue {
  /** Cue name (e.g. 'rumble', 'pulse', 'scent-warm'). */
  readonly cue: string;
  /** Composition frame the cue fires on (non-negative integer). */
  readonly frame: number;
  /** Intensity 0..1. Default 1. */
  readonly intensity?: number;
  /** Duration in milliseconds (positive finite). Omit for device default. */
  readonly durationMs?: number;
}

/** An export-ready cue sheet (version 1). */
export interface HapticCueSheet {
  readonly version: 1;
  /** Cues sorted by frame (ties keep declaration order). */
  readonly cues: readonly HapticCue[];
}

/** Validate one cue; throws a descriptive Error on any violation. */
export const validateCue = (cue: HapticCue): void => {
  if (typeof cue.cue !== 'string' || cue.cue.length === 0) {
    throw new Error(`Haptic cue: 'cue' must be a non-empty string, got ${JSON.stringify(cue.cue)}.`);
  }
  if (!Number.isInteger(cue.frame) || cue.frame < 0) {
    throw new Error(`Haptic cue '${cue.cue}': frame must be a non-negative integer, got ${String(cue.frame)}.`);
  }
  if (cue.intensity !== undefined && (!Number.isFinite(cue.intensity) || cue.intensity < 0 || cue.intensity > 1)) {
    throw new Error(`Haptic cue '${cue.cue}': intensity must be in [0,1], got ${String(cue.intensity)}.`);
  }
  if (cue.durationMs !== undefined && (!Number.isFinite(cue.durationMs) || cue.durationMs <= 0)) {
    throw new Error(`Haptic cue '${cue.cue}': durationMs must be a positive finite number, got ${String(cue.durationMs)}.`);
  }
};

/**
 * Build a cue sheet: validates every cue, sorts by frame (stable — ties keep
 * declaration order), freezes the result. Deterministic.
 */
export const buildCueSheet = (cues: readonly HapticCue[]): HapticCueSheet => {
  for (const cue of cues) validateCue(cue);
  const sorted = [...cues].sort((a, b) => a.frame - b.frame);
  return Object.freeze({ version: 1 as const, cues: Object.freeze(sorted) });
};

/**
 * Serialize a cue sheet to deterministic JSON: fixed key order
 * (version, cues; cue, frame, intensity, durationMs — omitting undefined),
 * two-space indent, trailing newline. Same sheet → same bytes, always.
 */
export const serializeCueSheet = (sheet: HapticCueSheet): string => {
  const cueLines = sheet.cues.map((cue) => {
    const fields = [`    "cue": ${JSON.stringify(cue.cue)}`, `    "frame": ${cue.frame}`];
    if (cue.intensity !== undefined) fields.push(`    "intensity": ${cue.intensity}`);
    if (cue.durationMs !== undefined) fields.push(`    "durationMs": ${cue.durationMs}`);
    return `  {\n${fields.join(',\n')}\n  }`;
  });
  return `{\n  "version": ${sheet.version},\n  "cues": [\n${cueLines.join(',\n')}\n  ]\n}\n`;
};
