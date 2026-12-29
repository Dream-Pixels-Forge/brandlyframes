/**
 * BF-517: HDR / wide-gamut / HFR stitch profiles — pure argv construction,
 * verified without invoking ffmpeg.
 */
import { describe, expect, it } from 'vitest';
import { buildStitchArgs, CODEC_PROFILES, HDR_COLOR_SPACES } from '../src/stitch';

const base = { output: 'out.mp4', fps: 30 };

describe('CODEC_PROFILES extensions (BF-517)', () => {
  it('ships a 10-bit HEVC profile', () => {
    const p = CODEC_PROFILES['h265-10bit'];
    expect(p).toBeDefined();
    expect(p.encoder).toBe('libx265');
    expect(p.pixelFormat).toBe('yuv420p10le');
    expect(p.extension).toBe('mp4');
  });

  it('keeps every legacy codec profile intact', () => {
    for (const codec of ['h264', 'h265', 'vp8', 'vp9', 'prores', 'gif', 'png-sequence'] as const) {
      expect(CODEC_PROFILES[codec]).toBeDefined();
    }
  });
});

describe('HDR_COLOR_SPACES presets', () => {
  it('bt2020-pq emits the full colour triplet', () => {
    const args = buildStitchArgs('frames', {
      ...base,
      codec: 'h265-10bit',
      ...HDR_COLOR_SPACES['bt2020-pq'],
    });
    const joined = args.join(' ');
    expect(joined).toContain('-color_primaries bt2020');
    expect(joined).toContain('-color_trc smpte2084');
    expect(joined).toContain('-colorspace bt2020nc');
    expect(joined).toContain('-pix_fmt yuv420p10le');
  });

  it('every preset carries the three metadata fields', () => {
    for (const preset of Object.values(HDR_COLOR_SPACES)) {
      expect(preset.colorPrimaries).toBeTruthy();
      expect(preset.colorTransfer).toBeTruthy();
      expect(preset.colorSpace).toBeTruthy();
    }
  });

  it('free-string colour options still work without presets', () => {
    const args = buildStitchArgs('frames', { ...base, colorSpace: 'bt709' });
    expect(args.join(' ')).toContain('-colorspace bt709');
    expect(args.join(' ')).not.toContain('-color_primaries');
  });

  it('rejects empty colour strings', () => {
    expect(() => buildStitchArgs('frames', { ...base, colorPrimaries: '' })).toThrow();
    expect(() => buildStitchArgs('frames', { ...base, colorTransfer: '' })).toThrow();
  });
});

describe('HFR', () => {
  it('passes 120/240 fps through to -framerate', () => {
    expect(buildStitchArgs('frames', { ...base, fps: 120 }).join(' ')).toContain('-framerate 120');
    expect(buildStitchArgs('frames', { ...base, fps: 240 }).join(' ')).toContain('-framerate 240');
  });
});
