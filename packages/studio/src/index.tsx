import { ReactNode, useCallback, useState, MouseEvent } from 'react';
import { Button } from '@brandlyframes/design';
import { suggestFix } from './errorCapture.js';
import { FrameHistory } from './frameHistory.js';
import { InspectorRegistry, inspectElement, InspectedElement } from './inspector.js';

export { ErrorCapture, suggestFix, extractComponentName } from './errorCapture.js';
export type { CapturedRenderError, RecordErrorInput } from './errorCapture.js';
export { FrameHistory } from './frameHistory.js';
export { InspectorRegistry, inspectElement, resolveElementProps, getElementStyles } from './inspector.js';
export type { InspectedElement } from './inspector.js';

// Template gallery + no-code props form (BF-481): browse the core template
// registry, pick a template, fill the Zod-driven form, render from it.
export {
  TemplateGallery,
  NoCodePropsForm,
  coreTemplateGalleryRegistry,
  readTemplatePayload,
} from './gallery.js';
export type {
  GalleryRegistry,
  GalleryTemplate,
  GalleryTemplatePayload,
  NoCodePropsFormProps,
  PropsSchema,
  TemplateGalleryProps,
} from './gallery.js';

// Studio Shell - Main container for the Studio interface
// Includes: composition sidebar, canvas, scrubber, hot reload (BF-011)
export const StudioShell = ({ children }: { children: ReactNode }) => {
  return (
    <div className="studio-shell">
      <aside className="studio-sidebar">Sidebar</aside>
      <main className="studio-main">
        <div className="studio-canvas">Canvas</div>
        <div className="studio-scrubber">Scrubber</div>
      </main>
      {children}
    </div>
  );
};

// Props Editor - Generated from Zod schema (BF-012)
// Renders one input per schema property and reports changes via _onChange.
export const PropsEditor = <T extends Record<string, unknown>>({ 
  schema, 
  _initialData, 
  _onChange 
}: { 
  schema: Record<string, unknown>; 
  _initialData?: T; 
  _onChange: (data: T) => void 
}) => {
  const rawSchema = schema as { properties?: Record<string, { type?: string; title?: string }> } | undefined;
  const properties = rawSchema?.properties ?? {};

  const handleChange = (key: string, value: unknown) => {
    _onChange({ ...(_initialData ?? {}), [key]: value } as T);
  };

  const initial = (_initialData ?? {}) as Record<string, unknown>;

  return (
    <div className="props-editor">
      <div className="props-editor-header">Props Editor</div>
      <div className="props-editor-content">
        {Object.entries(properties).map(([key, field]) => (
          <div key={key} className="props-field">
            <label className="props-field-label">{field.title ?? key}</label>
            <input
              className="props-field-input"
              type={field.type === 'number' ? 'number' : 'text'}
              value={String(initial[key] ?? '')}
              onChange={(e) => {
                const nextValue = field.type === 'number' ? Number(e.target.value) : e.target.value;
                handleChange(key, nextValue);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// Error Overlay - shows failing component, frame number, props snapshot, and suggested fix (BF-411)
export const ErrorOverlay = ({ 
  error, 
  frameNumber, 
  componentStack, 
  suggestedFix,
  componentName,
  propsSnapshot
}: { 
  error?: Error; 
  frameNumber: number; 
  componentStack?: string; 
  suggestedFix?: string;
  componentName?: string;
  propsSnapshot?: Record<string, unknown>;
}) => {
  if (!error) {
    return null;
  }
  
  return (
    <div className="error-overlay" data-testid="error-overlay" role="alert">
      <div className="error-overlay-header">Render Error</div>
      <div className="error-overlay-content">
        <div className="error-message" data-testid="error-message">{error.message}</div>
        <div className="error-frame" data-testid="error-frame">Frame: {frameNumber}</div>
        {componentName && (
          <div className="error-component-name" data-testid="error-component-name">Component: {componentName}</div>
        )}
        {propsSnapshot && (
          <pre className="error-props-snapshot" data-testid="error-props-snapshot">
            {JSON.stringify(propsSnapshot, null, 2)}
          </pre>
        )}
        <div className="error-component-stack">{componentStack}</div>
        <div className="error-suggested-fix" data-testid="error-suggested-fix">
          <strong>Suggested fix:</strong> {suggestedFix ?? suggestFix(error)}
        </div>
      </div>
    </div>
  );
};

// Frame Inspector - click any element to see its computed props/styles at the current frame (BF-412)
export const FrameInspector = ({ 
  element, 
  frameNumber, 
  computedProps, 
  computedStyles 
}: { 
  element: Element | null; 
  frameNumber: number; 
  computedProps: Record<string, unknown>; 
  computedStyles: Record<string, string> 
}) => {
  if (!element) {
    return null;
  }
  
  return (
    <div className="frame-inspector">
      <div className="frame-inspector-header">Frame Inspector</div>
      <div className="frame-inspector-content">
        <div className="frame-info">Frame: {frameNumber}</div>
        <div className="element-info">Element: {element.tagName}</div>
        <div className="props-section">
          <strong>Computed Props:</strong>
          <pre>{JSON.stringify(computedProps, null, 2)}</pre>
        </div>
        <div className="styles-section">
          <strong>Computed Styles:</strong>
          <pre>{JSON.stringify(computedStyles, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
};
// Time-Travel Debugger - scrub back/forward through already-rendered frames, jump to first error (BF-241)
export const TimeTravelDebugger = ({
  history,
  firstErrorFrame,
  onSeek,
}: {
  history: FrameHistory;
  firstErrorFrame?: number | null;
  onSeek?: (frame: number) => void;
}) => {
  const [frame, setFrame] = useState<number | null>(history.current);

  const seek = (frame: number | null) => {
    if (frame === null) return;
    setFrame(frame);
    onSeek?.(frame);
  };

  return (
    <div className="time-travel-debugger" data-testid="time-travel-debugger">
      <div className="time-travel-frame" data-testid="time-travel-frame">
        Frame: {frame ?? '—'}
      </div>
      <button
        className="time-travel-back"
        data-testid="time-travel-back"
        disabled={!history.canBack()}
        onClick={() => seek(history.back())}
      >
        ◀ Back
      </button>
      <button
        className="time-travel-forward"
        data-testid="time-travel-forward"
        disabled={!history.canForward()}
        onClick={() => seek(history.forward())}
      >
        Forward ▶
      </button>
      {firstErrorFrame != null && (
        <button
          className="time-travel-jump-to-error"
          data-testid="time-travel-jump-to-error"
          onClick={() => {
            history.jump(firstErrorFrame);
            seek(firstErrorFrame);
          }}
        >
          Jump to first error (frame {firstErrorFrame})
        </button>
      )}
    </div>
  );
};

// Frame Inspector hook - click any element in the preview to inspect it (BF-412)
// Pair with <FrameInspector element={inspected.element} ... /> and the studio canvas onPointerDown.
export function useFrameInspector(registry?: InspectorRegistry) {
  const [inspected, setInspected] = useState<(InspectedElement & { element: Element }) | null>(null);

  const handlePreviewClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      const element = event.target as Element;
      setInspected({ element, ...inspectElement(element, registry) });
    },
    [registry],
  );

  return { inspected, handlePreviewClick };
}

// Cache Counters - surfaces content-addressed cache hit/miss stats (BF-112)
export const CacheCounters = ({
  stats
}: {
  stats: { hits: number; misses: number; hitRate: number }
}) => {
  return (
    <div className="cache-counters">
      <div className="cache-counters-header">Frame Cache</div>
      <div className="cache-counters-content">
        <div className="cache-hits">hits: {stats.hits}</div>
        <div className="cache-misses">misses: {stats.misses}</div>
        <div className="cache-hit-rate">hit rate: {(stats.hitRate * 100).toFixed(1)}%</div>
      </div>
    </div>
  );
};

// Render-parity toggle (BF-440): one-click "diff preview vs render".
// The studio consumer wires onToggle to the Player:
//   const [parity, setParity] = useState(false);
//   <RenderParityButton onToggle={setParity} />
//   <Player renderParityMode={parity} onRenderFrame={renderFrame} ... />
export const RenderParityButton = ({
  defaultEnabled = false,
  onToggle,
  offLabel = 'Diff preview vs render',
  onLabel = 'Showing render',
}: {
  defaultEnabled?: boolean;
  onToggle?: (enabled: boolean) => void;
  offLabel?: string;
  onLabel?: string;
}) => {
  const [enabled, setEnabled] = useState(defaultEnabled);

  const handleClick = () => {
    const next = !enabled;
    setEnabled(next);
    onToggle?.(next);
  };

  return (
    <Button
      variant="secondary"
      onClick={handleClick}
      data-testid="render-parity-button"
      aria-pressed={enabled}
    >
      {enabled ? onLabel : offLabel}
    </Button>
  );
};

// Visual timeline (BF-120): clips as draggable/resizable blocks with trim
// handles, markers, and a playhead scrub synced with the studio preview
// (wire `onSeek` to the player). Pure model reducers ship alongside so the
// drag/trim clamping rules are testable without a DOM.
export { TimelinePanel, type TimelinePanelProps } from './timeline/TimelinePanel.js';
export {
  clamp,
  formatTimecode,
  frameToPx,
  moveClip,
  pxPerFrame,
  pxToFrame,
  trimClipEnd,
  trimClipStart,
  type TimelineClip,
  type TimelineClipPatch,
  type TimelineMarker,
} from './timeline/timeline-model.js';
// BF-121 keyframe editor: per-property keyframe tracks, bezier/spring curve
// editor, live value preview. Pure model in timeline/keyframe-model.ts so
// the easing/spring math is testable without a DOM.
export { KeyframePanel, type KeyframePanelProps } from './timeline/KeyframePanel.js';
export {
  type EasingKind,
  type Keyframe,
  type KeyframeTrack,
  bezierEasing,
  moveKeyframe,
  removeKeyframe,
  sampleKeyframeTrack,
  upsertKeyframe,
} from './timeline/keyframe-model.js';

// BF-122 AST write-back: serialize timeline/keyframe edits back to source.
// parse → edit → write → parse produces identical semantics; where no edit
// occurred the output text is byte-identical (lossless round-trip, Babel AST).
export {
  type AnimateTrack,
  type ClipEdit,
  type WriteBackOptions,
  generateSource,
  keyframeTrackToAnimateCall,
  parseCompositionSource,
  verifyNoEditRoundTrip,
  writeBackTimeline,
} from './timeline/ast-writeback.js';

// BF-532 real-time collaborative Studio: multiplayer cursors, shared render
// progress, frame-accurate comments. Pure reducer over collab messages.
export {
  applyCollabMessage,
  addComment,
  setRenderProgress,
  authorColor,
  type CollabState,
  type CollabMessage,
  type Cursor,
  type Comment,
  type RenderProgress,
  type CollabJoinPayload,
  type CollabCursorPayload,
  type CollabCommentPayload,
  type CollabRenderProgressPayload,
} from './live-collab.js';
