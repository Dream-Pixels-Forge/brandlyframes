---
"@brandlyframes/qr": minor
"@brandlyframes/captions": minor
"@brandlyframes/core-runtime": minor
---

Wave #94 — scannable video + creator toolkit (issues #94, BF-520..523).

**NEW `@brandlyframes/qr` (BF-520)** — deterministic pure-TypeScript QR encoder, zero runtime dependencies: byte mode (UTF-8), versions 1–10, EC levels L/M/Q/H. GF(256) Reed–Solomon, BCH(15,5)/BCH(18,6) format/version info, spec penalty-rule mask selection. Verified module-for-module against the reference `qrcode` encoder during development: 225-symbol byte-for-byte grid sweep across every level/length/version/mask combination, plus auto-mask agreement and UTF-8 payloads (dev-time only — not a dependency). Components: `<QRCode>` (inline SVG, quiet zone, deterministic path output) and `<FrameQRCode urlTemplate>` for per-frame URL symbols in animated video; `qrForFrameUrl(template, frame)` pure core.

**`@brandlyframes/captions` (BF-521/522)** — `<ReactionLayout main reactor lowerThird>` picture-in-picture reaction layout (corner PiP, 4:3 panel, margin + lower-third band) with `computeReactionLayout` pure geometry and `duckingEnvelope` audio-ducking gain ramps; `<Ticker entries frame>` live-data marquee with `resolveTickerSlot` deterministic scheduling and `tickerOffset` scroll math. Fetching stays injectable — the SDK never fetches.

**`@brandlyframes/core-runtime` (BF-523)** — haptic/olfactory sidecar cue sheets: `HapticCue` validation, `buildCueSheet` (frame-sorted, frozen), `serializeCueSheet` (deterministic fixed-key JSON for VR/4D playback systems), and the `<Haptic>` declarative hidden marker (data attributes; zero visual change).
