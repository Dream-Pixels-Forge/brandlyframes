/**
 * BF-523: <Haptic> — a declarative, non-visual cue marker. Renders a hidden
 * `aria-hidden` element carrying the cue as data attributes so DOM-scanning
 * tooling can extract it; collect cues programmatically with
 * `buildCueSheet`/`serializeCueSheet` for the sidecar export.
 */

import { validateCue, type HapticCue } from '../haptics.js';

export type HapticProps = HapticCue;

export const Haptic = ({ cue, frame, intensity, durationMs }: HapticProps) => {
  validateCue({ cue, frame, intensity, durationMs });
  return (
    <div
      hidden
      aria-hidden="true"
      data-haptic-cue={cue}
      data-haptic-frame={frame}
      data-haptic-intensity={intensity ?? 1}
      data-haptic-duration-ms={durationMs}
      data-testid="haptic-cue"
    />
  );
};
