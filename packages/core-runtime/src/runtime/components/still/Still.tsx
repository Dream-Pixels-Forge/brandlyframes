/**
 * `<Still>` — a single-frame composition (durationInFrames: 1, fps: 1).
 * Renders its children inside a one-frame frame context, useful for static
 * title cards, posters, or any content that doesn't animate.
 *
 * Registers itself as a composition (via @brandlyframes/core-registry)
 * so the Studio/Player/renderer can discover it, then renders children
 * pinned to frame 0 with a 1 fps video config.
 */

import type { FC, ReactNode } from 'react';
import { Composition } from '@brandlyframes/core-registry';
import { FrameContextProvider, type VideoConfig } from '@brandlyframes/core-context';

/** Video config for a still composition: 1 frame at 1 fps, 1920×1080. */
const STILL_VIDEO_CONFIG: VideoConfig = {
  fps: 1,
  width: 1920,
  height: 1080,
  durationInFrames: 1,
};

/** Internal renderer used by the registered composition (renders nothing — registration only). */
const StillRenderer: FC = () => null;

export type StillProps = {
  children?: ReactNode;
};

/**
 * Registers a one-frame composition (side effect via `<Composition>`) and
 * renders children inside a `<FrameContextProvider>` pinned to frame 0.
 */
export const Still: FC<StillProps> = ({ children }) => (
  <>
    <Composition
      id="still"
      component={StillRenderer}
      durationInFrames={1}
      fps={1}
      width={1920}
      height={1080}
    />
    <FrameContextProvider currentFrame={0} videoConfig={STILL_VIDEO_CONFIG}>
      {children}
    </FrameContextProvider>
  </>
);
