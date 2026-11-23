/**
 * Animation utilities — re-exported from {@link @brandlyframes/core-animation}.
 * Kept as a re-export shim so existing `brandlyframes` callers keep working
 * during the expand–contract migration of the monolithic core package.
 */
export { Easing, type EasingCollection, type EasingFunction } from '@brandlyframes/core-animation';
export { interpolate, type ExtrapolateType, type InterpolateOptions } from '@brandlyframes/core-animation';
export { interpolateColors } from '@brandlyframes/core-animation';
export { parseColor, type RgbaColor } from '@brandlyframes/core-animation';
export { spring, type SpringConfig, type SpringProps } from '@brandlyframes/core-animation';