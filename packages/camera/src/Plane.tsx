/**
 * BF-516: <Plane> — a multiplane layer. Wrap artwork in a Plane at depth
 * `z`; give it the active camera `move` and the layer parallaxes against
 * the focus plane, frame-exactly and deterministically.
 */

import type { CSSProperties, FC, ReactNode } from 'react';
import { useCurrentFrame } from '@brandlyframes/core-context';
import { computePlaneTransform, type PlaneTransformOptions } from './plane.js';
import type { CameraMoveConfig } from './types.js';

export interface PlaneProps extends PlaneTransformOptions {
  /** Depth from the camera plane (positive; focus planes move 1:1). */
  readonly z: number;
  /** The active camera move; without it the layer renders static. */
  readonly move?: CameraMoveConfig;
  readonly children?: ReactNode;
  readonly style?: CSSProperties;
  readonly className?: string;
}

export const Plane: FC<PlaneProps> = ({
  z,
  move,
  focusDepth,
  maxFactor,
  children,
  style,
  className,
}) => {
  const frame = useCurrentFrame();
  const transform = move
    ? computePlaneTransform(z, move, frame, { focusDepth, maxFactor })
    : null;
  return (
    <div
      className={className}
      style={{
        ...(transform
          ? {
              transform: `translateX(${transform.x}px) translateY(${transform.y}px) scale(${transform.scale})`,
              transformOrigin: 'center center',
            }
          : null),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
