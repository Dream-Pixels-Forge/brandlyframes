---
"@brandlyframes/procedural": minor
"@brandlyframes/camera": minor
"@brandlyframes/renderer": minor
"@brandlyframes/core-utils": minor
"@brandlyframes/core-runtime": minor
---

Wave #93 — data-driven environments, 2.5D multiplane, HDR/HFR, personalization, vote scheduling (issues #93, BF-515..519).

**@brandlyframes/procedural (BF-515)** — data-driven terrain: `getTerrainPointsFromData` (elevation matrix → ridge points, frame-scrolled flyover with wrap/clamp), `spectrumToElevationRows` (spectrum → elevation bridge for audio-extruded terrain), and the `<TerrainData data={elevationMap} />` SVG component (twin of `<Terrain>`).

**@brandlyframes/camera (BF-516)** — 2.5D multiplane: `computePlaneTransform` (depth-scaled parallax — focus plane moves 1:1, nearer planes further, clamped factor), `depthMapToParallax` (artwork depth maps → per-cell weights), and `<Plane z={42} move={...}>` layer component.

**@brandlyframes/renderer (BF-517)** — HDR/HFR stitching: `h265-10bit` codec profile (yuv420p10le), `HDR_COLOR_SPACES` named presets (Rec.2020 PQ + HLG triplets, verified against real FFmpeg 10-bit encodes), `colorPrimaries`/`colorTransfer` options completing the metadata triplet, HFR 120/240fps passthrough. P3/DNxHD deferred (tokens unverified — reachable via free-string options).

**@brandlyframes/core-utils (BF-518)** — `parseQueryParams` + `resolveChoice`: pure viewer-choice resolution (`?choice=A`), URLSearchParams semantics, immutable records.

**@brandlyframes/core-runtime (BF-518/519)** — `<Personalized choices fallback param params?>` component (injected params for deterministic SSR/tests, browser search fallback); vote-scheduling core: `pickBranch` (weighted majority, deterministic ties), `votesInWindow`, `planVoteWindows`, `ReplayVoteSource` + injectable `VoteSource` interface (live sources documented wall-clock-dependent per the issue DoD).
