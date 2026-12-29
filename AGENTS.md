# Agent Operating Instructions (Lightweight)

> **Authority:** Governs how every agent (pi, subagents, brandly, prides) operates in this workspace.
> **Delegation:** Detailed per-pillar rules live in the pillar's own `rules.md` — this file stays thin and points there.
> **Engineering foundation:** Built on Matt Pocock's 4 failure modes + fixes, Karpathy discipline, TDD, and PRIDES SDLC.
> **Foundational docs:** `_admin/VISION.md` (vision/mission), `_admin/SKILLS-TRIAGE.md` (skill prioritization).

---

## What Is Dream-Pixels-Forge

**Software engineering consultancy and framework developer specializing in quality-gated development methodologies.**

DPF is the creator of the **PRIDES Framework** (Prototype → Review → Implement → Deploy → Extend → Secure) — a deterministic SDLC with five quality gates (code review, test coverage, security scan, performance, accessibility) — and **Agentic PRIDES+**, a multi-agent automation architecture with formal mathematical specifications that constrain stochastic AI agents by deterministic quality gates.

**Three pillars:** `Dev/` (software), `Prod/` (video), `Mix/` (music — MzikArt).

---

## Three Pillars → Their Rules

| Pillar | Directory | Rules file | What it covers |
|--------|-----------|------------|----------------|
| **Dev** | `Dream-Pixels-Forge/Dev/` | `Dev/rules.md` | Project structure, toolchain, quality gates, git, CI/CD, security baseline, agent skills integration |
| **Prod** | `Dream-Pixels-Forge/Prod/` | `Prod/rules.md` | File naming, quality standards, Dev→Prod promotion workflow |
| **Mix** | `Dream-Pixels-Forge/Mix/` | `Mix/rules.md` | Album structure, metadata format, file naming, pre-release checklist |

**Always read the pillar's `rules.md` first** before working in that pillar.

---

## Matt Pocock's 4 Failure Modes & Fixes (Cross-Cutting)

These apply to every agent, every task, in every pillar.

| # | Failure mode | Symptom | Fix (skill) | When to use |
|---|-------------|---------|-------------|-------------|
| 1 | **Misalignment** | Agent builds something different from what you wanted | `/grill-me` | Before every non-trivial change; EVERY time you change direction |
| 2 | **Verbosity** | Agent uses 20 words where 1 will do; no shared language | `CONTEXT.md` | Create once per project; update as decisions crystallize |
| 3 | **Broken code** | Agent produces code without feedback loops; flies blind | `/tdd` + `/diagnose` | TDD: always. Diagnose: for hard bugs / regressions |
| 4 | **Ball of mud** | Codebase entropy accelerates; deep modules erode | `/zoom-out` + `/improve-codebase-architecture` | Zoom-out: periodically. Improve-architecture: every few days |

### /grill-me (Misalignment fix)
Get relentlessly interviewed about your plan/design until every branch of the decision tree is resolved. **Use before starting any non-trivial feature.** Resolves ambiguous requirements before code is written.

### CONTEXT.md (Verbosity fix)
Shared language / ubiquitous language per project. One file per repo that defines domain terms so agents and humans speak the same vocabulary. Example: instead of "lesson inside section of course is made 'real'", write "problem with materialization cascade". 20 words → 1 word. Fewer tokens, better navigation.

**Scaffold once per repo** (30-second setup): issue tracker, triage labels, CONTEXT.md, ADRs layout. Use `/setup-matt-pocock-skills`.

---

## Skills Triage — What Matters Most

See `_admin/SKILLS-TRIAGE.md` for the full 263-skill breakdown.

| Tier | Count | Usage | Governance |
|------|-------|-------|------------|
| **Tier 1 — Mission-Critical** | ~33 | Daily, every task | Mandatory — no exceptions |
| **Tier 2 — Pillar-Critical** | ~110 | Per-pillar, as needed | Required for pillar work |
| **Tier 3 — Enabling** | ~50 | Occasional | Optional, context-dependent |
| **Tier 4 — Experimental** | ~70 | Rarely | Only when explicitly requested |

**Tier 1 skills you must know:** `pipeline-orchestrator`, `dsh-production-agentic-engineering`, `goal-loop`, `goal-met`, `goal-writer`, `dpf-agentic-engineer`, `dpf-agentic-brainstorm`, `subagent-driven-development`, `test-driven-development`, `tdd`, `code-review`, `systematic-debugging`, `diagnosing-bugs`, `memorius`, `dpf-obsidian-wiki`, `context-management`, `versioning-releases-driven-development`, `dpf-publisher`, `rollback-procedures`, `cybersecurity`, `security-driven-development`, `ci-driven-development`, `setup-pre-commit`, `codebase-design`, `domain-modeling`, `spec-driven-development`, `writing-plans`, `writing-for-agents`.

---

## Cross-Cutting Mandates (Apply Everywhere)

### 1. Karpathy Discipline
Think before coding. Simplicity first. Surgical changes. Surface tradeoffs. Verifiable done.

### 2. TDD — Non-Negotiable
Tests before code, every time. RED → GREEN → REFACTOR. No production code without a failing test first.

### 3. Git & Branches
- `feat/`, `fix/`, `chore/`, `refactor/` branches from `main`
- Conventional commits (`feat:`, `fix:`, `chore:`, `refactor:`)
- Rebase before PR; review before merge

### 4. Security
- No secrets in code. `.env` never committed.
- Auth on protected routes. Input validation on all endpoints.
- `pnpm audit` / `pip-audit` regularly.

### 5. Memorius Persistence
Store bugs, decisions, conventions, learnings, and milestones to `memorius`. Mine at end of significant sessions.

### 6. Parallel Subagents
Dispatch one subagent per independent task. Clear scope, input/output contracts, boundaries, and verification for each.

### 7. End-of-Task Checklist
- [ ] Tests pass
- [ ] Committed on correct branch
- [ ] Pushed to origin
- [ ] PR opened (or merged if hotfix)
- [ ] Summary stored to `memorius`
- [ ] `_admin/NOW.md` mis à jour (état, blocages, prochaines actions)

### 8. Version Verification (Releases)
Before declaring a release done, all must match:
- Code version (`pyproject.toml` / `package.json`)
- Git tag (local + remote)
- PyPI / npm registry
- GitHub Release

Never reuse a published version — bump instead.

### 9. Goal Loop (STRICT)
```
goal-writer → execute (TDD) → goal-met (independent audit) → MET/NOT-MET/BLOCKED
```
The agent that wrote the code never signs off on it. Use `goal-loop` skill.

---

## Non-Negotiable Rules

- No skipping mandates. No silent overrides.
- No merge without PR review.
- No code without a failing test first.
- No ship with unresolved security findings.
- No critical action (push, deploy, secret, delete) without guardrail pass.
- No goal declared "done" without `goal-met` verdict.
- **No non-trivial change without `/grill-me` first** (misalignment prevention).
- **Every project must have a `CONTEXT.md`** (shared language / ubiquitous language).
- **`_admin/NOW.md` toujours à jour** : à chaque changement significatif (verdict, décision, blocage levé, nouveau projet). Responsable : ForgerMemorius.

---

## Where to Find What

- **Vision & Mission:** `_admin/VISION.md`
- **Skills Triage:** `_admin/SKILLS-TRIAGE.md`
- **Pillar structure:** `AGENTS.md` (Section 1) in the repo root
- **Dev rules:** `Dev/rules.md`
- **Prod rules:** `Prod/rules.md`
- **Mix rules:** `Mix/rules.md`
- **Skills:** `~/.agents/skills/` (each with its own `SKILL.md`)
- **Context7 docs:** for library/API references

---

## Fichiers de cadrage à consulter avant chaque projet

Avant de commencer tout projet (client ou interne), jeter un coup d'œil sur ces fichiers :

| Fichier | Rôle |
|---|---|
| `_admin/NOW.md` | État actuel de la Forge et des projets en cours |
| `_admin/GOAL.md` | Objectifs de la Forge et définition du fini |
| `_admin/CONTEXT.md` | Langage partagé / ubiquitous language |
| `_admin/FUTURE.md` | Idées et projets futurs (backlog stratégique) |
| `_admin/MISSION.md` | Mission de la Forge et les 3 piliers (Dev/Prod/Mix) |
| `_admin/VISION.md` | Vision et mission de la Forge |
| `_admin/SKILLS-TRIAGE.md` | Compétences prioritaires (Tier 1 à 4) |
| `ROSTER.md` | Agents disponibles et leurs rôles |

Ces fichiers garantissent que chaque projet démarre avec le bon contexte, les bonnes règles et les bons spécialistes du roster.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
