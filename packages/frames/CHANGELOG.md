# @brandlyframes/frames

## 1.4.0

No changes in this release.

## 1.3.0

### Minor Changes

- 6bc05fb: Add branching narrative rendering (BF-505, part of #91): `createBranchManifest` (spine + choice points + rejoin frames, validated), `resolveCut` (splice one chosen branch per choice point into a contiguous cut-timeline with chapter markers), `planBranchExports` (per-branch and full cartesian-product multi-branch export plans), `rashomonCuts` (same scene, N interpretations), `stitchCut` (flatten a cut into per-frame source lookups for the MP4 encoder). Pure deterministic math — the React `<Choice>` component and MP4 encoder consume this manifest in `@brandlyframes/core`.

## 1.2.0

### Minor Changes

- b5d058d: Add deterministic time-warp math for polyrhythmic per-layer frame rates (BF-509) and reverse/ping-pong playback (BF-510): `reverseFrame`, `pingPongFrame`, `variableSpeedFrame`, `layerFrame`, `layerTimeline`, and `timeWarpFrame` — all pure functions, no wall clock or `Math.random`, so preview and render match.

## 1.1.0

### Minor Changes

- 6510b97: feat: add `<OffthreadVideo>` component + `OffthreadVideoDecoder` interface

  Add `<OffthreadVideo>` — renders decoded video frames into a canvas driven by
  the composition frame clock, reusing `mapFrameVideoIndex` (trim / playbackRate /
  reverse / freeze / ping-pong) for frame mapping. The decode backend is injected
  so the component is testable without real WebCodecs / FFmpeg.

## 1.0.0

### Major Changes

- # BrandlyFrames v1.0 — "Premiere Night"

  The first public release of BrandlyFrames, a programmatic video SDK for React. A video is a pure function of the frame number: `frame → pixels`.

  ## What's included

  **Core engine** (`brandlyframes` / `@brandlyframes/core`)
  - `registerRoot`, `<Composition>`, composition registry
  - `useCurrentFrame`, `useVideoConfig`, frame context provider
  - `<Sequence>`, `<Series>`, `<Loop>`, `<Freeze>`, `<AbsoluteFill>`
  - `interpolate`, `interpolateColors`, `Easing`, `spring`
  - `holdFrame` / `releaseFrame`, `getInputProps`, `staticFile`
  - `<Img>`, `<Audio>`, `<Video>`
  - Zod props schema + `calculateMetadata`
  - `random(seed)`, `sec()`, `ms()`, `tc()`, `useMarker()`

  **CLI** (`@brandlyframes/cli`) — `bin: brandlyframes`
  - `dev`, `build`, `export`, `create`, `render`, `still`, `compositions`
  - `frames probe | extract | cache`
  - `upgrade --check | --codemod <name>` (codemods + version-mismatch detection)
  - `doctor --fix | --json` (Node, FFmpeg, Chrome, renderer, version alignment)
  - `benchmark --concurrency <n> | --frames <n>` (auto-concurrency detection)

  **Renderer** (`@brandlyframes/renderer`)
  - Headless Chromium capture, parallel tabs, frame-range chunking
  - FFmpeg stitching: h264, h265, vp8, vp9, prores, gif, png-sequence
  - Audio mixing with volume curves
  - Transparent background and alpha output
  - Progress, cancellation, resumable chunks

  **Player** (`@brandlyframes/player`)
  - Embeddable web player with controls, loop, autoplay
  - Imperative ref API: play/pause/seekTo/getCurrentFrame/etc.
  - Frame-exact seeking without timestamp drift

  **Frame video** (`@brandlyframes/frames`)
  - `probeVideo` — rational fps, frame count, codec, color, alpha, VFR flag
  - Frame-exact timestamp mapping with rational timebase
  - FrameStore — content-hashed disk cache + LRU memory cache
  - `<FrameVideo>`: trim, playbackRate, reverse, freeze, ping-pong
  - fps conversion: exact / nearest / blend
  - VFR normalization via pts table
  - Alpha sources (VP9 alpha, ProRes 4444) and color-space handling
  - `useVideoFrame` (ImageBitmap/ImageData) and prefetch
  - `extractFrames` API

  **Plus 25+ additional packages:** bundler, studio, cloud, design, transitions, captions, shapes, paths, noise, motion-blur, three, lottie, gif, fonts, media-utils, media-parser, webcodecs, whisper, mcp, cache, audio-reactive, brand, fx, interop, test, zod-types, ai

  **Docs site** — getting started, core concepts, frame video, rendering guide, brand guide (Cinema Black design system), Remotion migration guide, API reference

  **5 templates** via `npm create brandlyframes@latest`: blank, hello-world, captions, product-promo, frame-video-demo

  ## Migration

  See the [Remotion → BrandlyFrames migration guide](/guides/migration) for a complete name-mapping table and before/after code examples.

  ## License

  MIT — free for commercial use, no render fees.

### Minor Changes

- c905c08: **BF-061** — frame-counter test clips and 4K/60 perf benchmark

  Add `TEST_CLIPS` (CFR, VFR, alpha, and 4K/60 perf clip specs) plus the
  test-clip generator utilities:

  - `generateFrameCounterText(frameIndex, totalFrames, fps)` — burned-in frame
    counter text with elapsed time
  - `createFrameCounterFrame(spec, frameIndex)` — synthetic RGB/RGBA frame with
    frame counter, deterministic for a given spec + frame index
  - `generateTestClipManifest()` / `writeTestClipManifest(outputDir)` — manifest
    JSON of all predefined clips
  - `runPerfBenchmark(clipSpec)` — frame decode/encode perf benchmark result

  See the new **Test Clips** docs page for usage examples.
