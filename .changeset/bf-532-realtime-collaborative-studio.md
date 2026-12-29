---
"@brandlyframes/studio": minor
---

BF-532 — real-time collaborative Studio: multiplayer cursors, shared render progress, and frame-accurate comments.

New `@brandlyframes/studio` module `live-collab` (re-exported from the package root):
- `CollabState`, `CollabMessage`, `Cursor`, `Comment`, `RenderProgress` types
- `applyCollabMessage(state, msg)` — pure, immutable reducer for cursor/join/leave/comment/render-progress messages
- `addComment(state, frame, authorId, text)` — comment pinned to the exact frame, sorted by frame ascending
- `setRenderProgress(state, progress)` — `currentFrame` only increases while rendering; `totalFrames` fixed per render
- Cursor TTL (5s) drops stale presence on the next update; author color is a deterministic hash of `authorId`
