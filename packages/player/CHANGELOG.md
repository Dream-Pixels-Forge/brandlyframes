# @brandlyframes/player

## 1.4.0

### Minor Changes

- 9cf705a: The Player now mounts composition content. It was the SDK's last placeholder: controls, clock and ref API existed, but the composition never rendered (and video config was read from an outer frame context that had to exist).

  The Player is now self-contained and registry-driven:

  - resolves the composition by `compositionId` from the BrandlyFrames registry (`<Composition>` declarations or `registerComposition`) — register before mount
  - merges `defaultProps` under `inputProps` and schema-validates them (BF-008) at resolution time
  - mounts the component inside a `FrameContextProvider` driven by the player's internal `requestAnimationFrame` clock — playback and frame-exact seeks now drive real content
  - unknown `compositionId` or invalid props render an error view (`role="alert"`) and fire `onError` once, instead of a broken playback shell
  - all existing behavior preserved: controls, imperative ref API, render-parity overlay + diffing, loop, playback rate, event callbacks

  Tests grew 24 → 37 (TDD: clock-driven frames, frame-exact seeks, prop merging, error view, schema rejection). docs-site: all 13 player examples audited against the implementation — canonical `registerComposition` pattern; fabricated `onSeeked` prop, ARIA live-region and keyboard-shortcut claims removed.

  Note: `calculateMetadata` overrides are resolved by the renderer/studio path; the player plays the statically registered composition config.

### Patch Changes

- Updated dependencies [634ac84]
  - @brandlyframes/core-runtime@1.4.0
  - @brandlyframes/core-context@1.4.0
  - @brandlyframes/core-registry@1.4.0
  - @brandlyframes/design@1.4.0

## 1.3.0

### Patch Changes

- brandlyframes@1.3.0
  - @brandlyframes/design@1.3.0

## 1.2.0

### Patch Changes

- brandlyframes@1.2.0
  - @brandlyframes/design@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies [efd26c7]
- Updated dependencies [a4451f5]
- Updated dependencies [46eabf7]
- Updated dependencies [5c74417]
- Updated dependencies [2b9c535]
- Updated dependencies [9c4ec35]
- Updated dependencies [5581e9c]
- Updated dependencies [5f0f50b]
- Updated dependencies [6510b97]
  - brandlyframes@1.1.0
  - @brandlyframes/design@1.1.0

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

- 97498e6: v0.1 "Premiere" player phase (BF-030 to BF-032).

  - **BF-030** — `<Player>` component: embeddable web player with controls, loop, autoplay, inputProps, width/height, className/style, and event callbacks (onPlay, onPause, onFrameChange, onEnded, onError).
  - **BF-031** — Imperative ref API: play(), pause(), seekTo(frame), getCurrentFrame(), getDurationInFrames(), getPlaybackRate(), setPlaybackRate(rate), isPlaying() via forwardRef + useImperativeHandle.
  - **BF-032** — Frame-exact seeking: seekTo lands precisely on the requested 0-indexed frame without timestamp drift, across browsers. Seek-accuracy test suite added.

  Also: docs page at `/docs/player`, code examples in `docs-site/src/code-examples/player.ts`, and a changeset for the `@brandlyframes/player` package (v0.1.0 → v0.2.0).

### Patch Changes

- Updated dependencies [f61922c]
- Updated dependencies
  - brandlyframes@1.0.0
  - @brandlyframes/design@1.0.0
