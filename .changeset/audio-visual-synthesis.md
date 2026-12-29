---
"@brandlyframes/audio-reactive": minor
"@brandlyframes/camera": minor
"@brandlyframes/captions": minor
"@brandlyframes/fx": minor
---

Wave #92 — audio-driven visual synthesis (BF-511/BF-512), all deterministic given (audio source, frame):

**@brandlyframes/audio-reactive** — spectrum-to-geometry: `spectrumToBars` (bucket-max bars in unit fractions) and `spectrumToRingPath` (closed radial SVG path, fixed-precision strings) pure functions, plus props-driven `<SpectrumBars>` / `<SpectrumRing>` SVG components (no context required — feed them `useSpectrum(src)`).

**@brandlyframes/camera** — beat-synchronized shake: `computeBeatShake(beats, frame, opts)` maps the most recent beat to an `{x, y, rotation, scale}` perturbation with quadratic decay; directions come from an integer hash of (seed, beat frame) — never `Math.random`. `useBeatShake` hook composes with the current frame.

**@brandlyframes/captions** — lyric-driven kinetic typography: `kineticTypography(words, frame, fps, opts)` derives per-word emphasis/scale/lift/opacity from karaoke word timings (attack ramp, squared decay), and `<KineticLyrics>` renders one emphasized span per word. First React component in the package (props-driven like `AutoCaptions`).

**@brandlyframes/fx** — BF-512 completion: `soundParticleCount` (band-energy → active particle count, clamped) and `renderSoundParticles` mods — `beatColor` blend (color shift with beat intensity) + `activeCount` limit. Deterministic and fixture-tested.
