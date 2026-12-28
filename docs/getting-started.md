# Getting Started with BrandlyFrames

Build your first programmatic video. **A video is a pure function of the frame number — `frame → pixels`.** Every visual derives from the current frame: no wall clock, no unseeded randomness, byte-identical re-renders.

## Prerequisites

- Node.js ≥ 24
- pnpm 11.5.1+ (or npm/yarn — the package manager is your choice outside this monorepo)

## Installation

```bash
npm install brandlyframes
```

> **Note:** the first npm publish is pending registry credentials. Until `brandlyframes` and the `@brandlyframes/*` packages are live, install them from the monorepo workspace (`"brandlyframes": "workspace:*"`) or from source.

## Your first composition

BrandlyFrames apps are ordinary React + Vite apps. Register a root, declare compositions, and let the frame drive everything.

```tsx
// main.tsx
import { createRoot } from 'react-dom/client';
import { registerRoot } from 'brandlyframes';
import Root from './Root';

registerRoot(Root);
createRoot(document.getElementById('root')!).render(<Root />);
```

```tsx
// Root.tsx
import {
  AbsoluteFill,
  Composition,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
} from 'brandlyframes';

const Intro = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1]);
  const pop = spring({ frame, fps: 30, to: 1 });
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${pop})`, background: '#0a0a0a' }}>
      <h1 style={{ color: '#fafafa' }}>Hello, BrandlyFrames</h1>
    </AbsoluteFill>
  );
};

const Outro = () => <AbsoluteFill style={{ background: '#ff6a00' }} />;

const Full = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={90}>
      <Intro />
    </Sequence>
    <Sequence from={90} durationInFrames={30}>
      <Outro />
    </Sequence>
  </AbsoluteFill>
);

// Hoist composition components: <Composition> registers its id when it
// renders, and ids must stay unique.
export default function Root() {
  return (
    <>
      <Composition
        id="intro"
        component={Intro}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="full"
        component={Full}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
}
```

### `<Composition>` props

| Prop                | Type       | Notes                                                 |
| ------------------- | ---------- | ----------------------------------------------------- |
| `id`                | `string`   | Unique composition id (re-registering throws)         |
| `component`         | `FC`       | The composition component — reads `useCurrentFrame()` |
| `durationInFrames`  | `number`   | Total frames (positive integer)                       |
| `fps`               | `number`   | Frames per second (fractional like 29.97 allowed)     |
| `width` / `height`  | `number`   | Pixels (positive integers)                            |
| `defaultProps`      | `object`   | Optional; used when no input props are provided       |
| `schema`            | `ZodType`  | Optional; props are validated against it (BF-008)     |
| `calculateMetadata` | `function` | Optional async metadata override                      |

Compositions can also be registered programmatically with `registerComposition(config)` / read back with `getCompositions()`.

## Timeline & animation

- **`<Sequence from durationInFrames layout?>`** — offsets and truncates time for its children; wraps them in `<AbsoluteFill>` by default.
- **`<Series>` / `<Loop>` / `<Freeze>`** — lay children back-to-back, wrap time, or pin a frame.
- **`useCurrentFrame()` / `useVideoConfig()`** — the frame and `{ fps, width, height, durationInFrames }`.
- **`interpolate(input, inputRange, outputRange, options?)`** — pure range mapping.
- **`spring({ frame, fps, config?, from?, to?, durationInFrames? })`** — physics motion as a single object argument; `durationInFrames` pins the settle frame.
- **`Easing`** — easing curve collection.
- **`random(seed)` / `randomInt` / `randomPick`** — seeded, deterministic randomness. Never `Math.random()` in render paths.
- **`sec()` / `ms()` / `tc()`** — frame↔time helpers.

## Preview & rendering

Serve the app with Vite, then render against its URL:

```bash
brandlyframes still  <url> <frame> <out>        # one PNG frame
brandlyframes render <url> <outDir> <start> <end>  # frame sequence (resume, frame cache, parallel tabs)
brandlyframes compositions <inputDir> <output>  # stitch frames → video (ffmpeg)
brandlyframes batch    <input.csv|json> <outDir>  # N prop-templated variants + crash-resume
brandlyframes poster   <url> <out> <start> <end>  # print-ready poster PDF
```

Also available: `frames probe|extract|cache`, `doctor`, `benchmark`, `upgrade --check`. The `dev` / `export` / `build` commands exist but are not implemented yet.

- **Playback:** `@brandlyframes/player` mounts a registered composition inside its own clock-driven frame context — controls, imperative ref API (play/pause/seek/rate), event callbacks, render-parity diffing. Register the composition **before** mounting the player:

```tsx
import { Player } from '@brandlyframes/player';
import { registerComposition } from 'brandlyframes';

registerComposition({
  id: 'full',
  component: Full,
  durationInFrames: 120,
  fps: 30,
  width: 1920,
  height: 1080,
});

<Player compositionId="full" autoPlay loop controls />;
```

`inputProps` merge over the composition's `defaultProps` and are schema-validated; an unknown `compositionId` renders an error view and fires `onError`. See [`API.md`](API.md).

- **Programmatic rendering:** `@brandlyframes/renderer` — `captureFrame`, `runRenderJob`, `stitchFrames` (headless Chrome capture + FFmpeg stitching).

## Agent-native: MCP + AI tools

`@brandlyframes/mcp` serves an MCP stdio server (`brandlyframes-mcp [--entry <module>]`) with 13 tools — compositions (`list_compositions`, `read_composition_props`, `edit_composition_props`, `inspect_timeline`), rendering (`render_still`, `render_video`, `read_render_status`) and AI (`ai_generate_image`, `ai_generate_video`, `ai_auto_captions`, `ai_translate_text`, `ai_dub_audio`, `ai_list_providers`).

AI capabilities come from `@brandlyframes/ai` — an injectable provider registry, so the SDK makes zero network calls:

```ts
import { registerAIProvider, generateImage } from '@brandlyframes/ai';

registerAIProvider('default', {
  generateImage: (prompt) => myImageService.generate(prompt),
  generateVideo: (prompt) => myVideoService.generate(prompt),
});

const { uri, cached } = await generateImage('a cinematic product shot');
```

Full wiring: [`agent-native.md`](agent-native.md).

## Where next

- [`API.md`](API.md) — full API reference
- [`agent-native.md`](agent-native.md) — MCP server setup for agents
- [`../README.md`](../README.md) — package map, determinism contract, contributing
- [`../dev-notes/Goals/`](../dev-notes/Goals/) — roadmap and Remotion-parity ledger
