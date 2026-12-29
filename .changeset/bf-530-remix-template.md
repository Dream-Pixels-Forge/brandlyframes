---
"brandlyframes": minor
---

BF-530 — Remix template system: declarative `<Template id="..." remix={{...}} />` component.

**NEW `<Template>`** — resolves a registered template by id (via `registerTemplate`/`getTemplate` from BF-302), applies `remix` overrides on top of the template's `defaultProps` (shallow merge, remix wins), validates the resolved props against the template's `propsSchema` (Zod `safeParse`), and renders the template's component.

- New `packages/core/src/template.tsx`: `Template`, `TemplateProps`, and the `RenderableTemplatePayload` contract (`{ component, defaultProps, propsSchema? }`).
- Re-exported from `@brandlyframes/brandlyframes` (`packages/core/src/index.ts`).
- Pure & deterministic: same `(id, remix, frame)` → same output; the frame is read from `useCurrentFrame()` and forwarded as the `frame` prop.
- Unknown `id` and invalid `remix` throw clear errors naming the id / the failing props.
- 7 unit tests: unknown id, default props, remix merge (shallow), validation error, determinism, different-remix difference, children pass-through.
