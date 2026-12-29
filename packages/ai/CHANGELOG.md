# @brandlyframes/ai

## 1.4.0

### Minor Changes

- 634ac84: GOAL_03 — Remotion parity gap wave + AI/MCP feature for content creators.

  **Restored entry point & timeline engine:** the monorepo split had deleted `packages/core` instead of keeping it as the re-export shim — the user-facing `brandlyframes` package and the `<Sequence>`/`<Series>`/`<Loop>`/`<Freeze>`/`<AbsoluteFill>`/`<HtmlInCanvas>` components were gone. Both are restored (components live in `@brandlyframes/core-runtime`, the shim re-exports the full pre-split contract from the `core-*` packages; plain `tsc` emit so registry state stays single-instance).

  **Remotion 4.0.552 parity (GAP-001..007):** `Solid`, `Still`, `MediaPlaybackError`, HtmlInCanvas support helpers (`isHtmlInCanvasSupported`, `HTML_IN_CANVAS_UNSUPPORTED_MESSAGE`, `getHtmlInCanvasUnsupportedMessage`), `measureSpring` (pure spring-convergence frames), `assertValidInterpolateEasingOption`, and environment detection (`getBrandlyFramesEnvironment()` + `useBrandlyFramesEnvironment()` → `'server' | 'render' | 'browser'`). Full gap ledger with dispositions in `dev-notes/Goals/GOAL_03_REMOTION_PARITY_AND_AI_MCP.md`.

  **AI generation API (`@brandlyframes/ai`, GAP-008):** the BF-220 stubs are now real — `generateImage`/`generateVideo` over the injectable provider registry with prompt+seed+model caching (BF-221) and `AIAsset` provenance; `autoCaptions`/`translateText`/`dubAudio` via optional provider capabilities with clear capability errors; `listAIProviders`. Zero network: every call goes through a registered adapter.

  **MCP AI tools (`@brandlyframes/mcp`, GAP-009):** six new agent tools — `ai_list_providers`, `ai_generate_image`, `ai_generate_video`, `ai_auto_captions`, `ai_translate_text`, `ai_dub_audio` — so coding agents can drive AI generation for content creators straight from the MCP session. Injectable `McpAIDeps`; defaults wire to the real registry. Tool surface 7 → 13.

  **Build health:** fixed dist/exports layout drift (`rootDir`), docs-site `noEmit` + `@/` alias, design tokens copy, studio phantom dep, camera devDeps, stale three mock, fx lint. Gates: build 48/48, type-check 71/71, test 95/95 tasks, lint clean.

### Patch Changes

- @brandlyframes/zod-types@1.4.0

## 1.3.0

### Patch Changes

- brandlyframes@1.3.0
  - @brandlyframes/zod-types@1.3.0

## 1.2.0

### Patch Changes

- brandlyframes@1.2.0
  - @brandlyframes/zod-types@1.2.0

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
  - @brandlyframes/zod-types@1.1.0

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

### Patch Changes

- Updated dependencies [f61922c]
- Updated dependencies
  - brandlyframes@1.0.0
  - @brandlyframes/zod-types@1.0.0
