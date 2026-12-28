import { describe, expect, it } from 'vitest';
import * as sdk from '../src/index';
import * as templates from '../src/template-registry';

describe('brandlyframes shim', () => {
  it('re-exports the full pre-split core contract', () => {
    const expected = [
      // timing
      'isSequenceVisible', 'resolveSequenceFrame', 'computeSeriesStarts',
      'totalSeriesDuration', 'isLoopActive', 'resolveLoopFrame',
      'resolveFreezeFrame', 'formatInvalidValue', 'validateFrame',
      'validateLayout', 'validatePositiveInteger', 'validateVideoConfig',
      'formatSequenceTrace',
      // context + hooks
      'FrameContext', 'VideoConfigContext', 'FrameContextProvider',
      'AudioDataProvider', 'useCurrentFrame', 'useVideoConfig',
      'usePixelDensity', 'useCurrentScale', 'useIsInsideNonPremountFreeze',
      'useBufferState', 'computeBufferState',
      // components (restored into core-runtime)
      'Sequence', 'Series', 'Loop', 'Freeze', 'AbsoluteFill', 'HtmlInCanvas',
      // animation
      'Easing', 'interpolate', 'interpolateColors', 'spring',
      // registry
      'Composition', 'assertValidCompositionValues', 'clearCompositions',
      'getCompositions', 'registerComposition', 'unregisterComposition',
      'validateCompositionProps', 'resolveCompositionMetadata',
      // runtime
      'assertNoLeakedHolds', 'clearFrameHolds', 'getActiveHolds',
      'getLeakedHolds', 'holdFrame', 'releaseFrame', 'warnWallClock',
      'installVirtualClock', 'uninstallVirtualClock', 'setVirtualClockFrame',
      'getVirtualClockFrame', 'isVirtualClockActive', 'isWallClockUnsafe',
      'CSS_ADAPTER_NAME', 'createCssAnimationAdapter', 'getAnimationAdapter',
      'pauseAllAnimations', 'registerAnimationAdapter', 'resumeAllAnimations',
      'seekAllAnimations', 'unregisterAnimationAdapter',
      'Audio', 'AudioForPreview', 'AudioForRendering', 'Img', 'Video',
      'VideoForPreview', 'VideoForRendering',
      'CompositionMarkersProvider', 'MarkerContext', 'useMarker',
      'getRootComponent', 'registerRoot',
      // utils
      'getInputProps', 'setInputProps', 'random', 'randomInt', 'randomPick',
      'staticFile', 'watchStaticFile', 'MediaCache', 'ms', 'sec', 'tc',
    ];
    for (const name of expected) {
      expect(sdk, `missing export: ${name}`).toHaveProperty(name);
    }
    expect(sdk.BRANDLYFRAMES_VERSION).toBe('1.3.0');
  });

  it('single module instance across the shim (registry state shared)', () => {
    // registerComposition through the shim must be visible to getCompositions
    // through the shim — proves the shim re-exports, never bundles, the
    // core-* packages (a bundle would duplicate the registry Map).
    sdk.registerComposition({
      id: 'shim-smoke',
      component: () => null,
      durationInFrames: 10,
      fps: 30,
      width: 100,
      height: 100,
    });
    try {
      const found = sdk.getCompositions().find((c) => c.id === 'shim-smoke');
      expect(found).toBeDefined();
    } finally {
      sdk.unregisterComposition('shim-smoke');
    }
  });

  it('template-registry subpath re-exports the template API', () => {
    expect(typeof templates.registerTemplate).toBe('function');
    expect(typeof templates.getTemplate).toBe('function');
    expect(typeof templates.listTemplates).toBe('function');
    expect(typeof templates.clearTemplates).toBe('function');
  });
});