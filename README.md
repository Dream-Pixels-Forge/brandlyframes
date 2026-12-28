# BrandlyFrames

> **Mission:** programmatic video for React — **a video is a pure function of the frame number: `frame → pixels`.**
> Write components, preview them live, render frame-exact MP4 / WebM / GIF / PNG.

47 packages (pnpm workspace + Turborepo), MIT, no render fees, free for commercial use.

**Status:** code-complete on `main`, all gates green in CI (build · type-check · test · lint). First npm publish is pending registry credentials — every `@brandlyframes/*` name and the `brandlyframes` entry package will be created by the first release. Backlog and history: [`dev-notes/Goals/`](dev-notes/Goals/) · agent-native design: [`docs/agent-native.md`](docs/agent-native.md).

## The determinism contract

Every render is reproducible because every pixel derives from the frame:

- **`frame → pixels`:** components read `useCurrentFrame()` / `useVideoConfig()`; nothing else moves.
- **Seeded randomness only:** `random(seed)`, never `Math.random()` in render paths.
- **No wall clock:** `spring()`, `interpolate()`, `Easing` are pure math — no `Date.now()`.
- **Byte-identical re-renders:** same `(frame, seed, props)` → same bytes; tests assert this everywhere.

That contract is what makes headless capture, resume, frame caching, and agent-driven rendering trustworthy.

## Quickstart

BrandlyFrames apps are ordinary React + Vite apps. Register a root, declare compositions, render by URL.

```tsx
// main.tsx
import { createRoot } from 'react-dom/client';
import { registerRoot } from 'brandlyframes';
import Root from './Root';

registerRoot(Root);
createRoot(document.getElementById('root')!).render(<Root />);
```

```tsx
// Root.tsx — a composition is a function of the frame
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
  const pop = spring({ frame, fps: 30 });
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${pop})`, background: '#0a0a0a' }}>
      <h1 style={{ color: '#fafafa' }}>Hello, BrandlyFrames</h1>
    </AbsoluteFill>
  );
};

const Outro = () => <AbsoluteFill style={{ background: '#ff6a00' }} />;

// Hoist composition components: <Composition> registers its id on render,
// and ids must stay unique.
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

`<Composition>` registers itself (id, `component`, `durationInFrames`, `fps`, `width`, `height`, optional Zod `schema` + `defaultProps`); `<Sequence from durationInFrames>` scopes time; `<Series>`, `<Loop>`, `<Freeze>` compose further. Serve the app with Vite, then render against its URL.

Scaffolding exists (`npx create-brandlyframes hello-world` — templates: `blank`, `hello-world`, `captions`, `product-promo`, `frame-video-demo`); templates target this monorepo, so external projects should start from the pattern above.

## Rendering

```bash
brandlyframes render <url> <outDir> <start> <end>   # headless capture → frames (resume, frame cache, parallel tabs)
brandlyframes still   <url> <frame> <out>           # single PNG frame
brandlyframes compositions <inputDir> <output>      # stitch frames → video (ffmpeg)
brandlyframes batch   <input.csv|json> <outDir>     # N variants with prop templating + crash-resume
brandlyframes poster  <url> <out> <start> <end>     # print-ready poster PDF
brandlyframes frames probe|extract|cache …          # frame-exact video inspection
brandlyframes doctor | benchmark | upgrade          # environment health, perf, codemods
```

The `dev` / `export` / `build` commands exist but are not implemented yet — the render pipeline above is production. Programmatic access lives in `@brandlyframes/renderer` (`captureFrame`, `runRenderJob`, `stitchFrames`). Playback lives in `@brandlyframes/player`: it resolves your registered composition from the registry, mounts it inside its own clock-driven frame context, and adds controls, an imperative ref API (play/pause/seek/rate), event callbacks and render-parity diffing.

## AI tools over MCP — agent-native by design

The SDK is built to be driven by coding agents. `@brandlyframes/mcp` serves an MCP stdio server (`brandlyframes-mcp [--entry <module>]`) with **13 tools**:

- **Compositions:** `list_compositions`, `read_composition_props`, `edit_composition_props`, `inspect_timeline`
- **Rendering:** `render_still`, `render_video`, `read_render_status`
- **AI:** `ai_generate_image`, `ai_generate_video`, `ai_auto_captions`, `ai_translate_text`, `ai_dub_audio`, `ai_list_providers`

AI capabilities come from `@brandlyframes/ai` — an **injectable provider registry**, so the SDK itself makes zero network calls:

```ts
import { registerAIProvider, generateImage, autoCaptions } from '@brandlyframes/ai';

registerAIProvider('default', {
  generateImage: (prompt) => myImageService.generate(prompt), // your adapter
  generateVideo: (prompt) => myVideoService.generate(prompt),
  autoCaptions: (src) => myTranscriber.transcribe(src), // optional capability
});

const asset = await generateImage('a cinematic product shot'); // { uri, provider, cached }
const captions = await autoCaptions('clip.mp4'); // frame-aligned segments
```

`generateImage` / `generateVideo` cache by prompt + seed + model; `translateText` and `dubAudio` round out the creator toolkit. See [`docs/agent-native.md`](docs/agent-native.md) for wiring the server into your agent.

## Packages

| Group               | Packages                                                                                                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entry**           | `brandlyframes` — the public API (re-export shim over core-*)                                                                                                                                 |
| **Core engine**     | `core-timing` · `core-context` · `core-registry` · `core-runtime` · `core-animation` · `core-utils` · `zod-types`                                                                             |
| **Render pipeline** | `renderer` · `renderer-webgpu` · `cli` · `bundler` · `export-browser` · `cache` · `frames` · `media-parser` · `media-utils` · `webcodecs`                                                     |
| **Creative**        | `fx` · `transitions` · `procedural` · `shapes` · `paths` · `noise` · `three` · `motion-blur` · `lottie` · `gif` · `captions` · `fonts` · `aspect` · `camera` · `presets` · `design` · `brand` |
| **AI & audio**      | `ai` · `mcp` · `whisper` · `audio-reactive`                                                                                                                                                   |
| **Apps**            | `studio` · `player` · `cloud`                                                                                                                                                                 |
| **Tooling**         | `create-brandlyframes` · `test` · `interop` · `profiler` · `benchmark`                                                                                                                        |

## Contributing

- **Toolchain:** Node ≥ 24, pnpm 11.5.1 (workspace), TypeScript strict, Vitest, ESLint 9 + Prettier.
- **Gates:** `pnpm build` · `pnpm type-check` · `pnpm test` · `pnpm lint` from the root (add `--continue` to see every failure, not just the first).
- **Culture:** tests before code (RED → GREEN → REFACTOR), conventional commits, feature branches + PR review before merge, lockstep changesets (all packages release together).
- Agent operating instructions: [`AGENTS.md`](AGENTS.md) · goal specs: [`dev-notes/Goals/`](dev-notes/Goals/).

## Clean-room note

BrandlyFrames studies Remotion's _architecture and concepts_ — never its source code, docs text, or assets (Remotion uses a custom license). All code here is written from scratch under MIT; public API names are BrandlyFrames' own. Parity gaps and dispositions are tracked, evidence-first, in [`dev-notes/Goals/GOAL_03_REMOTION_PARITY_AND_AI_MCP.md`](dev-notes/Goals/GOAL_03_REMOTION_PARITY_AND_AI_MCP.md).

## License

MIT © Dream-Pixels-Forge
