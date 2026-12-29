# HANDOFF_004 — Wave Marathon Complete, Release Pending Token

**Date:** 2026-12-29 · **Repo:** `~/Dream-Pixels-Forge/Dev/Packages/brandlyframes`
**State:** `main` @ `3ed9bd3` · 0 open PRs · tree clean (except pre-existing dirty `AGENTS.md`, `.pi/`, `AGENTS.md.bak` — NEVER commit these)
**Previous handoffs:** `HANDOFF_001-003.md` (foundation/CLI/docs era — historical)

---

## 1. Mission & where we are

Autonomous continuation of BrandlyFrames (deterministic React video SDK, Remotion-parity, MIT). This session closed:

| Item | Result |
|---|---|
| Remotion parity gaps (GOAL_03) | GAP-001..010 closed — PRs #112, #116 (differential numeric verification found a real spring defect) |
| Docs/player/scaffold | PRs #114, #115 |
| Node-importable dist + CI guard | PR #117 (`scripts/check-exports.mjs`, `pnpm check:exports`) |
| 1.4.0 version staging | commit `0c3be1b` — **publish blocked on npm token** |
| Wave #92 (issues #92) | PR #118 — spectrum/beat-sync/kinetic type |
| Wave #93 (issues #93) | PR #119 — TerrainData/Plane/HDR-10bit/Personalized/VoteScheduler |
| Wave #94 (issues #94) | PR #120 — **new `@brandlyframes/qr` package** (verified pure-TS QR encoder) + ReactionLayout/Ticker/Haptic |

**Remaining:** waves **#95** and **#96** (scopes below), then publish 1.4.0 when the token lands.

## 2. THE blocker: npm publish

`npm whoami` → `E401`; all package names 404 (first publish creates them). Need `NPM_TOKEN` (automation token, npmjs.com → Settings → Access Tokens).

**When the token arrives, do this in order:**
1. `echo //registry.npmjs.org/:_authToken=$NPM_TOKEN > ~/.npmrc` (or CI secret)
2. `pnpm changeset publish --access public` (5 changesets staged: goal-03, player, wave-92, wave-93, wave-94 → **1.4.0 lockstep**, all packages same version)
3. `git tag v1.4.0 && git push origin v1.4.0`
4. GitHub Release `v1.4.0` (notes: parity + waves + QR encoder)
5. **Three-way verify** (AGENTS §8): code version ↔ git tag ↔ registry — all must match. Never reuse a published version.

## 3. Next waves (pick up here)

### Wave #95 — issue #95, BF-525..528
- **BF-525** Game-engine interchange serializers (UE5/Unity/Blender export)
- **BF-526** `<VisualPrompt>` via the ai provider registry (packages/ai — reuse the existing `AIProvider` interface + `createAIRegistry` pattern from BF-211)
- **BF-527** Generative synthesis primitives
- **BF-528** `<Edition number total>` seed scheme — deterministic per-edition seeding via the existing `random(seed)` in core-animation

### Wave #96 — issue #96, BF-529..533 (LARGEST — needs scoped design docs first)
- **BF-529** Node editor + TSX codegen
- **BF-530** Remix templates
- **BF-531** Multi-author 3-way diff
- **BF-532** Realtime collaboration
- **BF-533** Pose-driven adapter

## 4. Mandatory workflow (non-negotiable, repo AGENTS.md)

1. **Branch** `feat/wave-NNN-<slug>` from `main` (pull first).
2. **TDD**: failing test → implement → green. No exceptions.
3. **Gates before every commit/push** (always `--continue`, turbo fail-fast masks failures):
   ```bash
   pnpm build --continue        # expect 49/49
   pnpm type-check --continue   # expect 72/72
   pnpm test --continue         # expect 97/97
   pnpm lint                    # clean
   pnpm check:exports           # expect 148+ entries OK
   ```
4. **GOAL_00**: tick the BF-xxx lines in `dev-notes/Goals/GOAL_00.md` (wave↔issue map at the bottom of that file).
5. **Changeset**: one lockstep changeset per wave (`.changeset/wave-NNN-<slug>.md`, `minor` for every touched package).
6. **Commit**: conventional commit; `git add -A packages dev-notes .changeset pnpm-lock.yaml` — **ALWAYS check `git status` first**: path-scoped adds miss root files (lockfile!) and CI `--frozen-lockfile` fails.
7. **PR** (body template at `gh pr create --body-file`; include Summary + Evidence + Merge Danger sections), then CI:
   ```bash
   RID=$(gh run list --branch <b> --limit 1 --json databaseId -q '.[0].databaseId')
   # poll: gh run view $RID --json status,conclusion
   # logs on failure: gh run view $RID --log | grep -E "FAIL|##[error]"  (NOT --log-failed)
   ```
8. **Merge** squash with subject `feat: wave #NNN — <summary> (#PR)`, delete branch, pull main.
9. **Records**: update `~/Dream-Pixels-Forge/_admin/NOW.md` + memorius session summary (tags include `session-summary`).
10. **Independent review** before declaring done (`agents.reviewer` via forgery_exec, or careful self-audit) — the writer never signs off alone.

## 5. Architecture rules (clean-room + determinism)

- **Clean-room vs Remotion**: replicate architecture/concepts ONLY — never copy source text, docs, or assets (custom license). All code from scratch, MIT, BrandlyFrames' own API names. Differential testing of *pure function outputs* is the sanctioned verification method (see `dev-notes/reports/remotion-differential-parity.md`).
- **Determinism contract**: `frame → pixels`. No `Math.random()` in render paths (ESLint-enforced), no wall clock, no `Date.now()` in composition code. Seeded randomness only (`random(seed)` from core-animation). Byte-identical re-renders.
- **Injectable everything external**: AI providers (`AIProvider` interface + registry), fetchers (SDK never fetches), clocks (inject `now`), vote sources (`VoteSource`). Tests: zero network.
- **Lockstep versions**: all packages version together (`.changeset/config.json` fixed group). `workspace:*` deps internally, `^x.y.z` in published templates.
- **No `any` in public APIs**, TSDoc on every export, `type` over `interface` for prop aliases where the codebase does, explicit `returnType` on complex generics.
- **ESM everywhere**: `"type": "module"` in every package; relative imports WITH `.js` extensions (CI guard `pnpm check:exports` enforces); tests import from `../src/index` (source), never dist.
- **New package checklist**: package.json (name `@brandlyframes/<x>`, version 1.4.0, type module, exports → `./dist/index.js`, peerDeps react+react-dom, devDeps typescript/vitest/@types), tsconfig.json + tsconfig.build.json (extend root, mirror core's), vitest.config.ts, src/index.ts barrel, README.md (required by publish!), then `pnpm install` (updates lockfile + workspace symlinks).

## 6. Pitfalls learned (each cost real time this session)

1. **Path-scoped `git add` misses `pnpm-lock.yaml`** → CI `--frozen-lockfile` fails. Always `git status` before commit.
2. **A package with zero React code still needs `react` + `react-dom` + `types` ALL added together** — partial adds hit hoisted React 18 jsx-runtime vs React 19 react-dom → "Objects are not valid as a React child". tsc/build catch it, vitest may pass.
3. **Cross-package imports in tests resolve to built dist** — rebuild the dependency after adding exports, or tests fail confusingly.
4. **JSX in `.ts` files fails esbuild** — component tests must be `.tsx`.
5. **`interface X extends A, B`** conflicts on overlapping keys → declare props explicitly or use `Omit<>`.
6. **TS narrowing lost inside `.map()` closures** — hoist to a `const` first.
7. **Never write `packages/*/src` inside a JSDoc block comment** — `*/` terminates it.
8. **Coordinate-order traps**: nayuki-style QR APIs take `(x=col, y=row)`; BrandlyFrames matrices are `[row][col]`. Transposition bugs are invisible until a grid diff. Same class of bug as the format-info transpose (found by verification, not by tests).
9. **Verification harnesses in /tmp are ephemeral** — `/tmp/qr-verify` (qrcode/jsqr/zxing scratch) and `/tmp/remotion-compare` may be gone; rebuild from §7 if needed.
10. **jsQR/zxing decoders returned null on valid renders in this Node env** — for QR work, grid-identity vs the `qrcode` reference is the proof, not decode round-trips.
11. **`node -e` one-liners can hang** — write `.mjs`/`.cjs` script files with explicit timeouts instead.
12. **turbo `--continue` is mandatory** for gate commands; without it the first failure masks everything else.
13. **React 19 + `react-dom/server`**: `renderToString` works in vitest with the repo's setup; `FrameContextProvider` drives frame in component tests (see `packages/captions/test/`, `packages/qr/test/components.test.tsx` for patterns).
14. **Empty interfaces fail lint** (`no-empty-object-type`) → `export type XProps = Base;`.
15. **Unused destructured bindings fail lint** — check `pnpm lint` output, it's part of the gate.

## 7. Verification harnesses (rebuild if /tmp was cleared)

**QR cross-check** (proven method — keep out of the repo):
```bash
mkdir /tmp/qr-verify && cd /tmp/qr-verify && npm init -y && npm i qrcode jsqr
# bundle encoder: node_modules/.bin/esbuild <repo>/packages/qr/src/qr-code.ts --bundle --format=esm --outfile=qr.mjs
# compare grids with QRCode.create(text, {errorCorrectionLevel, version, maskPattern: qr.mask})
#   → force byte mode via segments: [{ data: text, mode: 'byte' }]
```

**Remotion differential** (parity proof pattern): `remotion@4.0.552` in `/tmp/remotion-compare`, bundle the BrandlyFrames side with esbuild, diff pure-function outputs numerically. Report: `dev-notes/reports/remotion-differential-parity.md`.

## 8. Records & references

| What | Where |
|---|---|
| Current Forge state | `~/Dream-Pixels-Forge/_admin/NOW.md` (update every wave) |
| Feature ledger | `dev-notes/Goals/GOAL_00.md` (BF-xxx lines + wave↔issue map) |
| Parity ledger | `dev-notes/Goals/GOAL_03_REMOTION_PARITY_AND_AI_MCP.md` (GAP-001..010 + deferrals) |
| Session memories | memorius (query tags: `brandlyframes`, `session-summary`) |
| Issues | #95, #96 open with exact BF scopes; #92–94 closed |
| Parity report | `dev-notes/reports/remotion-differential-parity.md` |

## 9. Deferred follow-ups (documented, not forgotten)

- **Whisper `autoCaptions`**: src→PCM decoding bridge (media layer) — see GOAL_03 deferrals.
- **Parity gaps deferred by disposition**: `Config`, `Artifact`, `Interactive`, effects pack, `Track`, `IFrame` — re-open only if a user need surfaces.
- **P3 `smpte432` / DNxHD profile tokens**: unverified against local ffmpeg — ship only after verification.
- **BF-521 auto-framing** (face tracking): needs the media-analysis layer; layout/ducking shipped, framing deferred.
- **CLI `dev`/`export`/`build` commands**: documented as unimplemented in README.
- **`@brandlyframes/qr` capacity ceiling**: versions 1–10 (271 bytes @ L). Bump to full 1–40 only if a user needs it (table extension is mechanical: add rows + re-run the grid sweep).

## 10. First actions for the next agent

```bash
cd ~/Dream-Pixels-Forge/Dev/Packages/brandlyframes
git checkout main && git pull                      # should be 3ed9bd3 or later
pnpm install && pnpm test --continue               # confirm 97/97 green baseline
# then: check for NPM_TOKEN → if present, §2 publish flow; else wave #95 (§3)
```

— End of HANDOFF_004. Session memories are in memorius; this file is the authoritative resume point.