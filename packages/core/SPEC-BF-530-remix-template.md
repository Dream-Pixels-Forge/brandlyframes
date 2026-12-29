# Spec: BF-530 — Remix template system

**Status:** drafted
**ID:** BF-530
**Theme:** Developer tooling & collaborative (next gen)
**Package:** `@brandlyframes/brandlyframes` (`packages/core`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-530 is unchecked)

---

## 1. Problem

Users want one-click restyle: `<Template id="cyberpunk-intro" remix={{ text: "My Brand" }} />`. Today `@brandlyframes/core` has a template registry (`registerTemplate`/`getTemplate` from BF-302) and a gallery payload convention (`GalleryTemplatePayload` + `readTemplatePayload` in `studio/src/template-payload.ts`), but no declarative `<Template>` component that resolves a template by id, applies `remix` overrides, and renders it.

The registry `Template` is `{name, version, payload: unknown}` — payload is opaque. BF-530 must define a *renderable* template payload contract (component + default props) so `<Template>` can actually render.

---

## 2. Goal

A React component:

```tsx
<Template id="cyberpunk-intro" remix={{ text: "My Brand" }} />
```

- Resolves the registered template by `id` via `getTemplate(id)`.
- Reads the template's `propsSchema` (Zod) and `defaultProps` from the payload.
- Applies `remix` overrides on top of `defaultProps` (shallow merge, `remix` wins).
- Validates resolved props against `propsSchema` (Zod `safeParse`); throws a clear error on invalid remix.
- Renders the template's component with resolved props (component lives in the payload under a known key, or the template is a registered composition).
- Pure & deterministic: same `(id, remix, frame)` → same rendered output; reads frame from `useCurrentFrame()` internally.
- Unknown `id` → throws a clear error naming the id.

---

## 3. Public API

Add to `packages/core/src/template.tsx` (new file, sibling to `template-registry.ts` which stays the pure re-export shim):

```tsx
export interface TemplateProps {
  readonly id: string;
  readonly remix?: Record<string, unknown>;
  readonly children?: React.ReactNode;
}

/**
 * Resolves a registered template by id, applies `remix` overrides, validates
 * against the template's props schema, and renders it.
 * Same (id, remix, frame) → same output; deterministic.
 */
export const Template: FC<TemplateProps> = ({ id, remix, children }) => { ... };
```

The template payload contract (renderable template):

```ts
export interface RenderableTemplatePayload {
  readonly component: React.ComponentType<any>;   // the template's render function
  readonly defaultProps: Record<string, unknown>;  // base props
  readonly propsSchema?: z.ZodType<Record<string, unknown>>;  // validation
}
```

Re-export from `packages/core/src/index.ts`:

```ts
export { Template, type TemplateProps } from './template.js';
```

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Pure resolution** | `getTemplate(id)` + `remix` merge → same resolved props for same inputs. |
| **Remix wins** | `remix` overrides `defaultProps` (shallow, top-level keys only). |
| **Validation** | Invalid `remix` (fails `propsSchema.safeParse`) throws a clear error. |
| **Unknown id** | `getTemplate(id)` returns `undefined` → `<Template>` throws naming the id. |
| **Deterministic render** | Same `(id, remix, frame)` → identical rendered output. |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/core/src/template.tsx` | **create** — `Template` component + `TemplateProps` + `RenderableTemplatePayload` type |
| `packages/core/src/index.ts` | **edit** — re-export `Template`, `TemplateProps` |
| `packages/core/test/template.test.tsx` | **create** — vitest: lookup, remix merge, validation, unknown-id error, determinism |
| `packages/core/package.json` | no change (react already a peer dep) |

Changeset at merge (`brandlyframes`: minor).

---

## 6. Tests required

Setup: register a fake renderable template via `registerTemplate('test-tpl', { name, version, payload: { component, defaultProps, propsSchema } })`.

1. Unknown `id` → `Template` throws a clear error naming the id.
2. Registered template renders with `defaultProps` when no `remix`.
3. `remix` overrides `defaultProps` (shallow merge; `remix` wins).
4. Invalid `remix` (fails `propsSchema`) throws a clear validation error.
5. Deterministic: same `(id, remix)` renders identical output twice.
6. Different `remix` → different rendered output.
7. `children` passed through to the template component.

---

## 7. Definition of done (BF-530)

- [ ] Source: `template.tsx`, `RenderableTemplatePayload`, index re-export
- [ ] Type-check clean (`pnpm type-check` in `packages/core`)
- [ ] Tests: all #7 pass
- [ ] Lint clean
- [ ] Changeset added (`brandlyframes`: minor)
- [ ] GOAL_00 §11 BF-530 ticked

---

## 8. Open questions

1. **Component in payload:** `React.ComponentType` in an opaque `unknown` payload is not serializable/network-safe. Confirm templates are registered in-process (same bundle) so the component reference is valid — or define a separate `componentId` registry mapping id → component.
2. **Shallow vs deep merge:** Spec = shallow (top-level keys). Confirm nested overrides require full replacement (documented limitation).
3. **`children` semantics:** `children` wrapped around the template render output (like `<Template><Content/></Template>`) — confirm this is the desired contract vs `children` as a prop in `remix`.

*Next step: implement `template.tsx` → index re-export → tests (TDD).*
