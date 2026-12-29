/**
 * BF-530 — `<Template>`: one-click restyle via the template registry.
 *
 * Resolves a registered template by `id` via {@link getTemplate}, applies
 * `remix` overrides on top of the template's `defaultProps` (shallow merge,
 * remix wins), validates the resolved props against the template's
 * `propsSchema` (Zod `safeParse`), and renders the template's component.
 *
 * Pure & deterministic: same `(id, remix, frame)` → same output; the frame
 * is read from {@link useCurrentFrame()} and forwarded to the component as
 * the `frame` prop, so every render is a pure function of the frame.
 *
 * Templates are registered in-process via {@link registerTemplate} with a
 * {@link RenderableTemplatePayload} payload, so the component reference
 * stays valid within the bundle.
 */

import { useCurrentFrame } from '@brandlyframes/core-context';
import { getTemplate } from '@brandlyframes/core-registry';
import { z } from '@brandlyframes/zod-types';
import { type ComponentType, type FC, type ReactNode } from 'react';

/**
 * The renderable template payload contract: a component plus base props and
 * an optional Zod validation schema. Registered in-process via
 * {@link registerTemplate} so the component reference stays valid.
 */
export interface RenderableTemplatePayload {
  readonly component: ComponentType<Record<string, unknown>>;
  readonly defaultProps: Record<string, unknown>;
  readonly propsSchema?: z.ZodType<Record<string, unknown>>;
}

/** Props for {@link Template}. */
export interface TemplateProps {
  readonly id: string;
  readonly remix?: Record<string, unknown>;
  readonly children?: ReactNode;
}

const unknownTemplateError = (id: string): Error =>
  new Error(
    `<Template id="${id}">: no template registered with id "${id}". Register it with registerTemplate({ name: "${id}", version, payload }) first.`,
  );

const notRenderableError = (id: string): Error =>
  new Error(
    `<Template id="${id}">: template payload is not a renderable template — expected { component, defaultProps, propsSchema? } (see RenderableTemplatePayload).`,
  );

const invalidRemixError = (
  id: string,
  issue: z.ZodError<Record<string, unknown>>,
): Error => {
  const paths = issue.issues.map((i) => i.path.join('.') || '<root>').join(', ');
  return new Error(
    `<Template id="${id}">: invalid remix props — validation failed at ${paths}. Fix the remix or the template's propsSchema.`,
  );
};

/**
 * Resolves a registered template by id, applies `remix` overrides, validates
 * against the template's props schema, and renders it.
 * Same (id, remix, frame) → same output; deterministic.
 */
export const Template: FC<TemplateProps> = ({ id, remix, children }) => {
  const frame = useCurrentFrame();
  const registered = getTemplate(id);
  if (!registered) {
    throw unknownTemplateError(id);
  }

  const payload = registered.payload as RenderableTemplatePayload | undefined;
  if (!payload || typeof payload.component !== 'function') {
    throw notRenderableError(id);
  }

  const resolvedProps: Record<string, unknown> = {
    ...payload.defaultProps,
    ...(remix ?? {}),
  };
  if (payload.propsSchema) {
    const result = payload.propsSchema.safeParse(resolvedProps);
    if (!result.success) {
      throw invalidRemixError(id, result.error);
    }
  }

  return (
    <payload.component
      {...resolvedProps}
      {...(children ? { children } : {})}
      frame={frame}
    />
  );
};
