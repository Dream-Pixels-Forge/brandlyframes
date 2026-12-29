---
"brandlyframes": patch
"@brandlyframes/core-animation": patch
"@brandlyframes/mcp": patch
---

The SDK is now consumable from plain Node, not just bundlers — and a CI guard keeps it that way.

Three packaging defects found by smoke-testing every built entry under bare Node (vitest resolves leniently and had masked all of them):

1. **Extensionless relative imports in dist ESM** — 353 specifiers across 123 source files emitted `from './x'`, which plain Node ESM rejects (`ERR_MODULE_NOT_FOUND`). Codemodded to `./x.js` / `./dir/index.js` (tsc bundler resolution, vitest and esbuild all accept the forms). 20 of 31 packages were unimportable before; all 31 are now.
2. **15 packages pointed their `import` condition at `./dist/index.mjs`** — a file no build emits (template dual-package hangover). Repointed to the emitted `.js`.
3. **22 packages lacked `"type": "module"`** — Node re-parsed every ESM `.js` as CJS first (MODULE_TYPELESS_PACKAGE_JSON warnings, e.g. from the `brandlyframes-mcp` binary).

Production impact: the `brandlyframes-mcp` stdio binary and any Node-side consumer (MCP hosts, render scripts, Node CLIs) now import cleanly with zero warnings; `brandlyframes` shim, `core-*`, `renderer`, `player`, `studio` included.

Guard: `scripts/check-exports.mjs` (re-landed from the old #111 branch, rewritten review) resolves every `exports`/`main`/`types`/`bin` target, verifies existence, and **imports each JS entry in a child process under plain Node** — wired as `pnpm check:exports` and a CI step after Build. It catches this whole defect class permanently: 144 entries verified.
