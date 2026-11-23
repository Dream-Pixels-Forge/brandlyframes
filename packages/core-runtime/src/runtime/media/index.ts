/**
 * Frame-driven media primitives (BF-007): deterministic `<Img>`, `<Audio>`
 * and `<Video>` render trees. Thin by design — P3 (renderer) and P5
 * (frame-exact video) extend them.
 */
export { Audio, type AudioProps } from './Audio';
export { AudioForPreview, type AudioPreviewProps } from './AudioForPreview';
export { AudioForRendering, type AudioRenderingProps } from './AudioForRendering';
export { Img, type ImgProps, DEFAULT_IMG_TIMEOUT_IN_MILLISECONDS } from './Img';
export { Video, type VideoProps, DEFAULT_VIDEO_TIMEOUT_IN_MILLISECONDS } from './Video';
export { VideoForPreview, type VideoPreviewProps } from './VideoForPreview';
export { VideoForRendering, type VideoRenderingProps } from './VideoForRendering';
