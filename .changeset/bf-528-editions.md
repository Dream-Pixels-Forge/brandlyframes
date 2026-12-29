---
"brandlyframes": minor
---

BF-528 — generative art / long-form editions: deterministic per-edition seed.

**NEW `<Edition>` + `useEdition` + `editionSeed`** — a pure `edition -> seed` function so the same composition renders a different but fully stable variation per edition number. Same `(number, total, seed)` always yields the same seed (every frame, every render — no `Math.random`, no wall clock); different edition numbers differ. The seed feeds straight into any deterministic fx that accepts a `seed` option (film grain, bokeh, particles, …).

- `<Edition number={n} total={m} seed={?}>` provides the resolved seed via React context; `useEdition()` reads it (or `null` outside one); nested editions shadow the outer.
- `editionSeed({ number, total, seed })` is a standalone pure function (32-bit integer seed), React-free and safe in render workers.
- Validation: throws if `number`/`total` isn't a positive integer or `number > total`.

Golden-frame determinism tests included; byte-identical across re-renders of the same edition, different across edition numbers.
