/**
 * Frame-driven media primitives (BF-007): deterministic `<Img>`, `<Audio>`
 * and `<Video>` render trees. Thin by design — P3 (renderer) and P5
 * (frame-exact video) extend them.
 */
export { Audio, type AudioProps } from './Audio.js';
export { AudioForPreview, type AudioPreviewProps } from './AudioForPreview.js';
export { AudioForRendering, type AudioRenderingProps } from './AudioForRendering.js';
export { Img, type ImgProps } from './Img.js';
export { Video, type VideoProps } from './Video.js';
export { VideoForPreview, type VideoPreviewProps } from './VideoForPreview.js';
export { VideoForRendering, type VideoRenderingProps } from './VideoForRendering.js';
