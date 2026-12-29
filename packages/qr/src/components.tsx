/**
 * BF-520: deterministic SVG renderers for encoded QR symbols — a static
 * <QRCode> and a frame-driven <FrameQRCode> for animated scannable video
 * (per-frame URLs via a `{frame}` template).
 */

import { useCurrentFrame } from '@brandlyframes/core-context';
import { encodeQr, qrForFrameUrl, type QrCode, type QrEncodeOptions } from './qr-code.js';

export interface QRCodeProps extends QrEncodeOptions {
  /** The text/URL to encode. */
  readonly data: string;
  /** Rendered size in px (square). Default 200. */
  readonly size?: number;
  /** Quiet-zone margin in modules. Default 4 (spec minimum). */
  readonly quietZone?: number;
  /** Dark-module colour. Default '#000000'. */
  readonly color?: string;
  /** Background colour. Default '#ffffff'. */
  readonly bgColor?: string;
  readonly className?: string;
}

/** Compact deterministic path data: one subpath per dark module. */
const modulesToPath = (qr: QrCode, cell: number, quiet: number): string => {
  const parts: string[] = [];
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (!qr.modules[r][c]) continue;
      const x = (c + quiet) * cell;
      const y = (r + quiet) * cell;
      parts.push(`M${x} ${y}h${cell}v${cell}h-${cell}z`);
    }
  }
  return parts.join('');
};

const renderSvg = (
  qr: QrCode,
  { size, quietZone, color, bgColor }: Required<Pick<QRCodeProps, 'size' | 'quietZone' | 'color' | 'bgColor'>>,
  className?: string,
) => {
  const cell = size / (qr.size + 2 * quietZone);
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      shapeRendering="crispEdges"
      data-testid="qr-code"
      data-qr-version={qr.version}
      data-qr-mask={qr.mask}
    >
      <rect width={size} height={size} fill={bgColor} />
      <path d={modulesToPath(qr, cell, quietZone)} fill={color} />
    </svg>
  );
};

/** A static QR symbol as inline SVG. */
export const QRCode = ({
  data,
  size = 200,
  quietZone = 4,
  color = '#000000',
  bgColor = '#ffffff',
  className,
  ...options
}: QRCodeProps) => renderSvg(encodeQr(data, options), { size, quietZone, color, bgColor }, className);

export interface FrameQRCodeProps extends Omit<QRCodeProps, 'data'> {
  /** URL template with a `{frame}` placeholder — e.g. 'https://x.example/watch/{frame}'. */
  readonly urlTemplate: string;
}

/**
 * Frame-driven QR: encodes `urlTemplate` with `{frame}` replaced by the
 * current composition frame — the per-frame URL symbol for animated
 * scannable video. Deterministic: same (template, frame, opts) → same SVG.
 */
export const FrameQRCode = ({
  urlTemplate,
  size = 200,
  quietZone = 4,
  color = '#000000',
  bgColor = '#ffffff',
  className,
  ...options
}: FrameQRCodeProps) => {
  const frame = useCurrentFrame();
  return renderSvg(
    qrForFrameUrl(urlTemplate, frame, options),
    { size, quietZone, color, bgColor },
    className,
  );
};
