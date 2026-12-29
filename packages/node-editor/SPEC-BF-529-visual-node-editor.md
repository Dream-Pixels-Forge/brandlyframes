# Spec: BF-529 — Visual node editor

**Status:** drafted
**ID:** BF-529
**Theme:** Developer tooling & collaborative (next gen)
**Package:** new `@brandlyframes/node-editor` (`packages/node-editor`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-529 is unchecked)

---

## 1. Problem

Users want a drag-drop graph connecting audio → spectrum → color grade → output, then export it as TSX (code stays source of truth). Today there is no node-graph canvas in BrandlyFrames: no draggable nodes, no edges/wires, no hit-testing, no pan/zoom, no TSX export.

---

## 2. Goal

A React node-editor canvas:

- Draggable nodes with typed ports (audio, spectrum, color, output).
- Edges/wires connecting output port → input port.
- Pan/zoom canvas with dark-mode aesthetics (Cinema Black: `#0A0A0A` / `#FF6A00` accent).
- Hit-testing for node selection and port dragging.
- Export: serialize the graph to TSX that renders the same pipeline (e.g. `<AudioReactive><SpectrumBars><ColorGrade/><Output/></AudioReactive>`).
- Import: parse TSX back into the graph (round-trip).

Pure where testable: graph model (nodes, edges, ports) is plain TypeScript; layout/hit-test are pure functions of node positions; React only for the canvas rendering.

---

## 3. Public API

New package `packages/node-editor`:

```ts
// Graph model (pure, React-free)
export interface NodePort { readonly id: string; readonly name: string; readonly type: 'audio'|'spectrum'|'color'|'output'; readonly direction: 'input'|'output'; }
export interface Node { readonly id: string; readonly type: string; readonly x: number; readonly y: number; readonly ports: readonly NodePort[]; }
export interface Edge { readonly id: string; readonly sourceNode: string; readonly sourcePort: string; readonly targetNode: string; readonly targetPort: string; }
export interface Graph { readonly nodes: readonly Node[]; readonly edges: readonly Edge[]; }

export const createNode = (id, type, x, y, ports): Node => { ... };
export const addEdge = (graph, edge): Graph => { ... };
export const removeEdge = (graph, edgeId): Graph => { ... };
export const moveNode = (graph, nodeId, x, y): Graph => { ... };
export const isValidConnection = (graph, src, dst): boolean => { ... }; // type + direction checks, no cycles

// Serialization
export const graphToTSX = (graph): string => { ... };
export const tsxToGraph = (tsx): Graph => { ... };

// React canvas
export interface NodeEditorProps { readonly graph: Graph; readonly onChange: (graph: Graph) => void; }
export const NodeEditor: FC<NodeEditorProps> = ({ graph, onChange }) => { ... };
```

Re-export from `packages/node-editor/src/index.ts`.

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Pure graph ops** | `createNode`/`addEdge`/`removeEdge`/`moveNode` depend only on inputs; return new graph (immutable). |
| **Deterministic layout** | Hit-test / port geometry are pure functions of `(x, y, width, height)`. |
| **Round-trip** | `tsxToGraph(graphToTSX(g))` → `g` (nodes, edges, ports preserved). |
| **No cycles** | `isValidConnection` rejects edges that create a cycle. |
| **Type safety** | `isValidConnection` rejects output→output or input→input, and mismatched port types. |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/node-editor/package.json` | **create** — new workspace package (React peer dep, vitest) |
| `packages/node-editor/src/graph.ts` | **create** — `Node`, `Edge`, `Graph`, `NodePort`, pure ops |
| `packages/node-editor/src/serialize.ts` | **create** — `graphToTSX`, `tsxToGraph` |
| `packages/node-editor/src/node-editor.tsx` | **create** — `<NodeEditor>` canvas (pan/zoom, drag, wires, hit-test) |
| `packages/node-editor/src/index.ts` | **create** — re-exports |
| `packages/node-editor/test/graph.test.ts` | **create** — vitest: node/edge ops, validity, immutability |
| `packages/node-editor/test/serialize.test.ts` | **create** — vitest: round-trip TSX |
| `packages/pnpm-workspace.yaml` | **edit** — add `packages/node-editor` |

No changeset at spec time; one added at merge (`@brandlyframes/node-editor`: minor).

---

## 6. Tests required

Graph:
1. `createNode` returns a node with given id/type/position/ports.
2. `addEdge` appends an edge; `removeEdge` removes it; graph is immutable (original unchanged).
3. `moveNode` returns new graph with node at new position; other nodes unchanged.
4. `isValidConnection` rejects: output→output, input→input, mismatched types, self-loop, cycle-creating edge.
5. `isValidConnection` accepts: output→input of compatible type.

Serialization:
6. `graphToTSX` produces TSX containing node types and edge connections.
7. `tsxToGraph(graphToTSX(g))` round-trips nodes and edges.
8. `tsxToGraph` on invalid TSX throws a clear error.

Canvas (render-level):
9. `<NodeEditor>` renders nodes at their `(x, y)` positions.
10. `<NodeEditor>` renders edges between connected ports.

---

## 7. Definition of done (BF-529)

- [ ] New package `packages/node-editor` with workspace wiring
- [ ] Source: graph model, serialize, `<NodeEditor>`, re-exports
- [ ] Type-check clean (`pnpm type-check` in `packages/node-editor`)
- [ ] Tests: all #10 pass
- [ ] Lint clean
- [ ] Changeset added (`@brandlyframes/node-editor`: minor)
- [ ] GOAL_00 §11 BF-529 ticked

---

## 8. Open questions

1. **Canvas library:** custom pan/zoom + SVG wires (zero new deps) vs React Flow (@xyflow/react). Spec: custom, zero new deps, to match the "no new dependency for a few lines" rule — but a canvas is more than a few lines; confirm with the user before adding React Flow.
2. **TSX node mapping:** which node types map to which BrandlyFrames components (audio → `<Audio>`, spectrum → `<SpectrumBars>`, color → `<ColorGrade>`, output → `<Output>`). Confirm component names exist or are placeholders.
3. **Port coordinates:** ports are positioned relative to node (top/bottom/left/right); define the convention.

*Next step: implement graph model → serialize → `<NodeEditor>` → tests (TDD).*
