# Spec: BF-532 — Real-time collaborative Studio

**Status:** drafted
**ID:** BF-532
**Theme:** Developer tooling & collaborative (next gen)
**Package:** `@brandlyframes/studio` (`packages/studio`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-532 is unchecked)

---

## 1. Problem

Users want multiplayer Studio: shared cursors, shared render progress, and frame-accurate comments pinned to frames. Today `@brandlyframes/studio` has `LiveServer`/`HttpLiveTransport` (BF-303 live mode) for broadcast overlays, but no multi-user presence (cursors), no shared render progress across clients, and no comment system pinned to composition frames.

---

## 2. Goal

A real-time collaboration layer over the existing `LiveServer`/`HttpLiveTransport`:

- **Multiplayer cursors:** each connected client broadcasts its cursor position (x, y) + selection; all clients render remote cursors with author color/label.
- **Shared render progress:** when any client starts a render, all clients receive frame-progress updates (current frame / total) and a shared render status (queued/rendering/complete/failed).
- **Frame-accurate comments:** users add comments pinned to a specific composition frame; comments are broadcast to all clients and rendered as markers on the timeline at that frame.
- Presence: join/leave events with author id + color.

Reuses `LiveTransport` (injectable interface) so it works over WebSocket (local) and can be swapped for a real signaling server later. Pure where testable: presence state, comment list, cursor positions, and render-progress aggregation are pure functions of incoming messages.

---

## 3. Public API

Add to `packages/studio/src/live-collab.ts` (new file):

```ts
export interface Cursor { readonly authorId: string; readonly x: number; readonly y: number; readonly color: string; readonly label: string; readonly updatedAt: number; }
export interface Comment { readonly id: string; readonly frame: number; readonly authorId: string; readonly text: string; readonly createdAt: number; }
export interface RenderProgress { readonly status: 'idle'|'queued'|'rendering'|'complete'|'failed'; readonly currentFrame: number; readonly totalFrames: number; readonly authorId?: string; }

export interface CollabMessage {
  readonly type: 'cursor' | 'comment' | 'render-progress' | 'join' | 'leave';
  readonly authorId: string;
  readonly payload: unknown;
}

/** Pure reducer: apply a collab message to collaboration state. */
export const applyCollabMessage = (state: CollabState, msg: CollabMessage): CollabState => { ... };

export interface CollabState {
  readonly cursors: Map<string, Cursor>;
  readonly comments: readonly Comment[];
  readonly renderProgress: RenderProgress;
  readonly authors: Map<string, { color: string; label: string }>;
}

/** Add a comment pinned to a frame. */
export const addComment = (state, frame, authorId, text): CollabState => { ... };

/** Render progress update (called by the render pipeline). */
export const setRenderProgress = (state, progress): CollabState => { ... };
```

Re-export from `packages/studio/src/index.tsx`.

React components (Studio integration):
- `<MultiplayerCursors>` — renders remote cursors from `cursors` map.
- `<FrameComments>` — renders comment markers on the timeline at pinned frames.
- `<SharedRenderProgress>` — shows shared render status/progress.

These are thin UI over `CollabState` (out of scope for pure spec; listed for completeness).

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Pure reducer** | `applyCollabMessage` depends only on `(state, msg)`; returns new state (immutable). |
| **Comment frame pin** | `addComment` creates a comment with the exact `frame`; comments sorted by frame. |
| **Render progress monotonic** | `currentFrame` only increases during `rendering`; `totalFrames` fixed per render. |
| **Cursor TTL** | Cursors older than a TTL (e.g. 5s) are dropped on the next state update (stale presence cleanup). |
| **Author color stable** | Same `authorId` → same color across messages (deterministic color assignment). |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/studio/src/live-collab.ts` | **create** — `CollabState`, `applyCollabMessage`, `addComment`, `setRenderProgress`, types |
| `packages/studio/src/index.tsx` | **edit** — re-export collab API |
| `packages/studio/test/live-collab.test.ts` | **create** — vitest: cursor join/leave, comment pin, render progress, TTL, immutability |

No changeset at spec time; one added at merge (`@brandlyframes/studio`: minor).

---

## 6. Tests required

1. `applyCollabMessage` with a `join` message adds an author with deterministic color.
2. `cursor` message updates that author's cursor (x, y, updatedAt).
3. `leave` message removes the author/cursor.
4. `addComment(state, frame, author, text)` → comment with exact frame, sorted by frame.
5. Multiple comments → ordered by frame ascending.
6. `setRenderProgress` updates status/currentFrame/totalFrames; other state unchanged.
7. `applyCollabMessage` does not mutate input state (immutable).
8. Cursor TTL: cursor older than TTL is removed on next update.

---

## 7. Definition of done (BF-532)

- [ ] Source: `live-collab.ts` (state, reducer, comment, render progress), index re-export
- [ ] Type-check clean (`pnpm type-check` in `packages/studio`)
- [ ] Tests: all #8 pass
- [ ] Lint clean
- [ ] Changeset added (`@brandlyframes/studio`: minor)
- [ ] GOAL_00 §11 BF-532 ticked

---

## 8. Open questions

1. **Transport:** collab messages ride on `HttpLiveTransport` (WebSocket) — confirm the message framing matches `LiveFrameMessage` or needs a new `CollabFrameMessage` type.
2. **Persistence:** comments are in-memory only (lost on reconnect); persistence to a database is a follow-up.
3. **Color assignment:** deterministic hash of `authorId` → a Cinema Black-compatible accent color; confirm the palette.

*Next step: implement `live-collab.ts` reducer → index re-export → tests (TDD).*
