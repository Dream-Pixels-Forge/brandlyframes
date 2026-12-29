# @brandlyframes/core-runtime

## 1.4.0

### Minor Changes

- 634ac84: GOAL_03 — Remotion parity gap wave + AI/MCP feature for content creators.

  **Restored entry point & timeline engine:** the monorepo split had deleted `packages/core` instead of keeping it as the re-export shim — the user-facing `brandlyframes` package and the `<Sequence>`/`<Series>`/`<Loop>`/`<Freeze>`/`<AbsoluteFill>`/`<HtmlInCanvas>` components were gone. Both are restored (components live in `@brandlyframes/core-runtime`, the shim re-exports the full pre-split contract from the `core-*` packages; plain `tsc` emit so registry state stays single-instance).

  **Remotion 4.0.552 parity (GAP-001..007):** `Solid`, `Still`, `MediaPlaybackError`, HtmlInCanvas support helpers (`isHtmlInCanvasSupported`, `HTML_IN_CANVAS_UNSUPPORTED_MESSAGE`, `getHtmlInCanvasUnsupportedMessage`), `measureSpring` (pure spring-convergence frames), `assertValidInterpolateEasingOption`, and environment detection (`getBrandlyFramesEnvironment()` + `useBrandlyFramesEnvironment()` → `'server' | 'render' | 'browser'`). Full gap ledger with dispositions in `dev-notes/Goals/GOAL_03_REMOTION_PARITY_AND_AI_MCP.md`.

  **AI generation API (`@brandlyframes/ai`, GAP-008):** the BF-220 stubs are now real — `generateImage`/`generateVideo` over the injectable provider registry with prompt+seed+model caching (BF-221) and `AIAsset` provenance; `autoCaptions`/`translateText`/`dubAudio` via optional provider capabilities with clear capability errors; `listAIProviders`. Zero network: every call goes through a registered adapter.

  **MCP AI tools (`@brandlyframes/mcp`, GAP-009):** six new agent tools — `ai_list_providers`, `ai_generate_image`, `ai_generate_video`, `ai_auto_captions`, `ai_translate_text`, `ai_dub_audio` — so coding agents can drive AI generation for content creators straight from the MCP session. Injectable `McpAIDeps`; defaults wire to the real registry. Tool surface 7 → 13.

  **Build health:** fixed dist/exports layout drift (`rootDir`), docs-site `noEmit` + `@/` alias, design tokens copy, studio phantom dep, camera devDeps, stale three mock, fx lint. Gates: build 48/48, type-check 71/71, test 95/95 tasks, lint clean.

### Patch Changes

- Updated dependencies [634ac84]
  - @brandlyframes/core-context@1.4.0
  - @brandlyframes/core-registry@1.4.0
  - @brandlyframes/core-timing@1.4.0
