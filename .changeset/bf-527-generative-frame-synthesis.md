---
"@brandlyframes/ai": minor
---

BF-527 — generative frame synthesis: style-locked latent seed + character consistency + frame blending.

**NEW `styleLockSeed`, `characterSeed`, `blendFrames`, `generationSeed`** in `@brandlyframes/ai` — pure deterministic functions for AI video synthesis:
- `styleLockSeed(prompt, styleSeed)` — one latent seed driving style across every frame of a video.
- `characterSeed(characterLock, frame)` — per-frame seed consistent for a named character across frames.
- `blendFrames(a, b, t)` — crossfade two RGBA frames at t in [0,1] (t=0→A, t=1→B, t=0.5→midpoint).
- `generationSeed(prompt, {styleSeed, characterLock, frame})` — combined style-locked + character-consistent seed.

**NEW `<AIAnimation>`** — React component that renders a deterministic AI visual locked to `(prompt, styleSeed, characterLock, frame)`, cached by `visualPromptCacheKey` so re-renders make zero provider calls.

All pure where testable: no `Math.random`, no wall clock. Generation goes through the injectable provider registry (BF-220); caching (BF-221) makes repeats zero provider calls.
