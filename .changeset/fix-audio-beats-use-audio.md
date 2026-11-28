---
'@brandlyframes/audio-reactive': patch
---

Fix beat detection and `useAudio`.

- `spectrumFrames` now normalises by the loudest bin in the whole clip instead of per row, so the spectrum keeps loudness over time. Per-row normalisation erased the onsets beat detection depends on: a 2 and a 4 beats/sec signal produced the same beats.
- `detectBeats` uses log-compressed spectral flux with offline peak picking (local max within ±`peakWindowSec`, above `threshold` × the local mean and an absolute `floor`), keeps the stronger onset inside the refractory gap, and timestamps beats at the window centre. The default `minBeatGapSec` is now 0.1. The `baseline` option is replaced by `averageWindowSec`. New options: `floor`, `peakWindowSec`, `compression`, `windowSize`.
- `analyzeAudio` maps each frame to the spectrum row centred on it, and loads `node:fs` only when given a path, so the package bundles for the browser.
- `useAudio` accepts WAV bytes as well as a path, memoizes on option values (inline options no longer re-analyze every render), caches buffer analyses across components, and returns stable accessors. `react` is now a declared peer dependency.
