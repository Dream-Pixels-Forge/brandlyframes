---
"@brandlyframes/ai": minor
---

BF-526 — text-to-visual prompts: deterministic `<VisualPrompt prompt seed frame />`.

**NEW `<VisualPrompt>`** in `@brandlyframes/ai`: an AI-generated visual locked to `(prompt, seed, frame)`. Results are cached by `visualPromptCacheKey(prompt, seed, frame)` so re-renders make zero provider calls; different seed or frame yields a different visual. Generation is fire-and-forget (never blocks or breaks render) through the injectable provider registry; a `children` placeholder shows while generating. Cache hit returns the cached `` directly.

**NEW `visualPromptCacheKey`, `getCachedVisualPrompt`, `setCachedVisualPrompt`** in the AI cache — pure, deterministic, frame-aware keying.

Determinism tests included; 30 tests across the ai package pass.
