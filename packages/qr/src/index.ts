/**
 * @brandlyframes/qr — deterministic pure-TypeScript QR encoding [BF-520].
 *
 * Byte mode, versions 1–10, EC levels L/M/Q/H. Zero runtime dependencies
 * beyond React (components) and core-context (FrameQRCode): the encoder is
 * plain math — same (text, options) → same matrix, always.
 */
export { encodeQr, qrForFrameUrl } from './qr-code.js';
export type { QrCode, QrEncodeOptions } from './qr-code.js';
export type { EcLevel } from './tables.js';
export { VERSIONS, getVersionInfo, dataCodewords, validateVersionTables } from './tables.js';
export type { EcBlockInfo, QrVersionInfo } from './tables.js';
export { QRCode, FrameQRCode } from './components.js';
export type { QRCodeProps, FrameQRCodeProps } from './components.js';
