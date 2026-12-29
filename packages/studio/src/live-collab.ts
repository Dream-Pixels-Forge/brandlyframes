/**
 * BF-532 — Real-time collaborative Studio.
 *
 * Pure, deterministic collaboration layer over `LiveTransport`:
 * multiplayer cursors, frame-accurate comments, shared render progress.
 *
 * `applyCollabMessage` is a pure reducer: presence, comments and render
 * progress are pure functions of incoming messages. Cursor presence uses a
 * TTL so disconnected authors stop showing as active. Nothing here touches
 * the network — the transport (WS, HTTP, a signaling server) is the
 * consumer's concern.
 */

const CURSOR_TTL_MS = 5000;

export interface Cursor {
  readonly authorId: string;
  readonly x: number;
  readonly y: number;
  readonly color: string;
  readonly label: string;
  readonly updatedAt: number;
}

export interface Comment {
  readonly id: string;
  readonly frame: number;
  readonly authorId: string;
  readonly text: string;
  readonly createdAt: number;
}

export interface RenderProgress {
  readonly status: 'idle' | 'queued' | 'rendering' | 'complete' | 'failed';
  readonly currentFrame: number;
  readonly totalFrames: number;
  readonly authorId?: string;
}

export interface CollabMessage {
  readonly type: 'cursor' | 'comment' | 'render-progress' | 'join' | 'leave';
  readonly authorId: string;
  readonly payload: unknown;
}

export interface CollabState {
  readonly cursors: Map<string, Cursor>;
  readonly comments: readonly Comment[];
  readonly renderProgress: RenderProgress;
  readonly authors: Map<string, { readonly color: string; readonly label: string }>;
}

export interface CollabJoinPayload {
  readonly label?: string;
  readonly color?: string;
}

export interface CollabCursorPayload {
  readonly x: number;
  readonly y: number;
}

export interface CollabCommentPayload {
  readonly frame: number;
  readonly text: string;
}

export interface CollabRenderProgressPayload {
  readonly status?: RenderProgress['status'];
  readonly currentFrame?: number;
  readonly totalFrames?: number;
  readonly authorId?: string;
}

const defaultAuthor = (authorId: string) => ({
  color: authorColor(authorId),
  label: authorId,
});

/** Deterministic accent color from `authorId` — same id, same color. */
export const authorColor = (authorId: string): string => {
  let hash = 5381;
  for (let i = 0; i < authorId.length; i++) {
    hash = ((hash << 5) + hash + authorId.charCodeAt(i)) | 0;
  }
  return `#${(Math.abs(hash) & 0xffffff).toString(16).padStart(6, '0')}`;
};

/** Pure reducer: apply a collab message to collaboration state. */
export const applyCollabMessage = (
  state: CollabState,
  msg: CollabMessage,
  now: number = Date.now(),
): CollabState => {
  const authors = new Map(state.authors);
  const cursors = new Map(state.cursors);
  let author = authors.get(msg.authorId)!;

  switch (msg.type) {
    case 'join': {
      const payload = msg.payload as CollabJoinPayload | undefined;
      authors.set(msg.authorId, {
        color: payload?.color ?? authorColor(msg.authorId),
        label: payload?.label ?? msg.authorId,
      });
      author = authors.get(msg.authorId)!;
      break;
    }
    case 'leave':
      authors.delete(msg.authorId);
      cursors.delete(msg.authorId);
      break;
    default:
      if (!author) {
        authors.set(msg.authorId, defaultAuthor(msg.authorId));
        author = authors.get(msg.authorId)!;
      }
  }

  let comments = state.comments;
  let renderProgress = state.renderProgress;

  switch (msg.type) {
    case 'cursor': {
      const payload = msg.payload as CollabCursorPayload | undefined;
      const x = payload?.x;
      const y = payload?.y;
      if (typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y)) {
        cursors.set(msg.authorId, {
          authorId: msg.authorId,
          x,
          y,
          color: author.color,
          label: author.label,
          updatedAt: now,
        });
      }
      break;
    }
    case 'comment': {
      const payload = msg.payload as CollabCommentPayload | undefined;
      if (payload?.frame != null && typeof payload.text === 'string') {
        comments = addCommentComments(state.comments, payload.frame, msg.authorId, payload.text, now);
      }
      break;
    }
    case 'render-progress': {
      const payload = msg.payload as CollabRenderProgressPayload | undefined;
      renderProgress = setRenderProgress(state, {
        ...payload,
        authorId: payload?.authorId ?? msg.authorId,
      }).renderProgress;
      break;
    }
  }

  // Cursor TTL: drop stale presence on every update.
  for (const [cursorAuthorId, cursor] of cursors) {
    if (now - cursor.updatedAt > CURSOR_TTL_MS) cursors.delete(cursorAuthorId);
  }

  return { cursors, comments, renderProgress, authors };
};

/** Add a comment pinned to a frame. Comments sort by frame ascending. */
export const addComment = (
  state: CollabState,
  frame: number,
  authorId: string,
  text: string,
  now: number = Date.now(),
): CollabState => {
  const authors = new Map(state.authors);
  if (!authors.has(authorId)) authors.set(authorId, defaultAuthor(authorId));

  const comment: Comment = {
    id: `comment-${frame}-${authorId}-${state.comments.filter((c) => c.frame === frame).length + 1}`,
    frame,
    authorId,
    text,
    createdAt: now,
  };
  const comments = [...state.comments, comment].sort((a, b) => a.frame - b.frame);
  return { ...state, comments, authors };
};

/** Comment list helper used by both `addComment` and the `comment` message. */
const addCommentComments = (
  comments: readonly Comment[],
  frame: number,
  authorId: string,
  text: string,
  now: number,
): readonly Comment[] => {
  const comment: Comment = {
    id: `comment-${frame}-${authorId}-${comments.filter((c) => c.frame === frame).length + 1}`,
    frame,
    authorId,
    text,
    createdAt: now,
  };
  return [...comments, comment].sort((a, b) => a.frame - b.frame);
};

/**
 * Render progress update (called by the render pipeline or a
 * `render-progress` collab message).
 * `currentFrame` only increases while `rendering`; `totalFrames` is fixed
 * per render once set.
 */
export const setRenderProgress = (
  state: CollabState,
  progress: CollabRenderProgressPayload,
): CollabState => {
  const current = state.renderProgress;
  const { status, currentFrame: nextFrame, totalFrames: nextTotal, authorId: nextAuthor } = progress;
  let currentFrame = current.currentFrame;
  if (typeof nextFrame === 'number' && Number.isFinite(nextFrame)) {
    if (status === 'rendering') {
      currentFrame = Math.max(current.currentFrame, nextFrame);
    } else {
      currentFrame = nextFrame;
    }
  }
  const totalFrames =
    typeof nextTotal === 'number' && Number.isFinite(nextTotal) ? nextTotal : current.totalFrames;
  return {
    ...state,
    renderProgress: {
      status: status ?? current.status,
      currentFrame,
      totalFrames,
      authorId: nextAuthor ?? current.authorId,
    },
  };
};
