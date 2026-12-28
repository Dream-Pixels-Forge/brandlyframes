/**
 * `<Solid>` — a solid-color div (width, height, backgroundColor) with
 * style/className passthrough. The BrandlyFrames counterpart of Remotion's
 * `<Solid>`: a plain colored rectangle useful as a background, placeholder
 * or color matte. Purely presentational — no frame logic, usable anywhere.
 */

import type { ComponentPropsWithoutRef, CSSProperties, FC } from 'react';

export type SolidProps = ComponentPropsWithoutRef<'div'> & {
  /** Fill color (CSS color value). Defaults to black. */
  color?: string;
  /** Width in CSS pixels. */
  width?: number | string;
  /** Height in CSS pixels. */
  height?: number | string;
};

/**
 * Renders a `<div>` sized to `width`/`height` filled with `color`.
 * Extra props (style, className, event handlers, aria, …) pass through to the div.
 */
export const Solid: FC<SolidProps> = ({
  color = '#000000',
  width,
  height,
  style,
  className,
  ...rest
}) => {
  const baseStyle: CSSProperties = {
    backgroundColor: color,
    ...(width !== undefined ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...(height !== undefined ? { height: typeof height === 'number' ? `${height}px` : height } : {}),
  };
  return <div {...rest} style={{ ...baseStyle, ...style }} className={className} />;
};
