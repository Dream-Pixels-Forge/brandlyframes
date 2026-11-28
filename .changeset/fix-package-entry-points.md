---
'@brandlyframes/ai': patch
'@brandlyframes/aspect': patch
'@brandlyframes/audio-reactive': patch
'@brandlyframes/benchmark': patch
'@brandlyframes/brand': patch
'@brandlyframes/bundler': patch
'@brandlyframes/cache': patch
'@brandlyframes/camera': patch
'@brandlyframes/captions': patch
'@brandlyframes/cli': patch
'@brandlyframes/cloud': patch
'brandlyframes': patch
'@brandlyframes/design': patch
'@brandlyframes/export-browser': patch
'@brandlyframes/fonts': patch
'@brandlyframes/frames': patch
'@brandlyframes/fx': patch
'@brandlyframes/gif': patch
'@brandlyframes/interop': patch
'@brandlyframes/lottie': patch
'@brandlyframes/mcp': patch
'@brandlyframes/media-parser': patch
'@brandlyframes/media-utils': patch
'@brandlyframes/motion-blur': patch
'@brandlyframes/noise': patch
'@brandlyframes/paths': patch
'@brandlyframes/player': patch
'@brandlyframes/presets': patch
'@brandlyframes/procedural': patch
'@brandlyframes/profiler': patch
'@brandlyframes/renderer-webgpu': patch
'@brandlyframes/renderer': patch
'@brandlyframes/shapes': patch
'@brandlyframes/studio': patch
'@brandlyframes/test': patch
'@brandlyframes/three': patch
'@brandlyframes/transitions': patch
'@brandlyframes/webcodecs': patch
'@brandlyframes/whisper': patch
'@brandlyframes/zod-types': patch
---

Fix published package entry points so every package imports under plain Node ESM. Built `dist/` previously used extensionless relative imports, several `exports` maps pointed at a `dist/index.mjs` that was never emitted, five packages (fonts, motion-blur, paths, shapes, transitions) emitted no JavaScript at all, `brand` nested its output under `dist/brand/src/`, and `design` did not ship `tokens.css`/`tokens.json`. All packages are now `"type": "module"` with an `exports` map whose targets exist; the `require` condition is dropped (Node ≥ 20.19 can `require()` ESM). A new `pnpm check-exports` CI step imports every built entry so this cannot regress.
