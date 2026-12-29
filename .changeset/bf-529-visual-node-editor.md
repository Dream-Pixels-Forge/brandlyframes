---
"@brandlyframes/node-editor": minor
---

BF-529 — visual node editor.

**NEW `@brandlyframes/node-editor`** — a drag-drop graph canvas connecting audio → spectrum → color grade → output, with TSX export (code stays source of truth).

- Pure, immutable graph model (`graph.ts`): nodes, typed ports (audio/spectrum/color/output), edges, add/remove/move, cycle-free connection validation.
- TSX serialization (`serialize.ts`): `graphToTSX`/`tsxToGraph` round-trip (`tsxToGraph(graphToTSX(g))` → `g`).
- `<NodeEditor>` React canvas: pan/zoom, draggable nodes, SVG edges/wires, port hit-testing. Reports interactions via `onChange(graph)`; host owns state.
- Deterministic: same inputs → same output; no `Math.random`, no wall clock.
