---
title: "Add public hsb() color constructor"
id: "01kzkrfvj"
status: completed
priority: medium
type: feature
tags: ["color", "api", "hsb"]
created_at: "2026-08-09"
phase: core
completed_at: 2026-08-09
---

# Add public hsb() color constructor

## Objective

Expose a public top-level `hsb(h, s, b, a?)` constructor that builds a `Color`
from HSB/HSV values, mirroring the existing `hsl()` constructor. All the
machinery already exists — `hsbToRgb`/`rgbToHsb` conversions (`src/hsb.ts`), the
`Hsb`/`Hsba` types, and the `Color` class's HSB readers/mutators (`.hsb`,
`.brightness`, `.withBrightness`, `.toHsb()`, private `fromHsb`/`mapHsb`). The
only gap is that you cannot *construct* a color from HSB numbers the way
`hsl(120, 70, 90)` works: `src/parse.ts` exports `rgb`, `hex`, `hsl`,
`grayscale` but no `hsb`, and the `kleur.ts` facade wires `kleur.hsl` but not
`kleur.hsb`.

HSB channels: `h` 0–360, `s` 0–100, `b` 0–100, optional `a` 0–1 (consistent with
`hsl()`).

## Approach

Mirror the existing `hsl()` implementation (`src/parse.ts:66`):

```ts
// src/parse.ts
import { hsbToRgb } from "./hsb.js";

export function hsb(h: number, s: number, b: number, a?: number): Color {
  const { r, g, b: bl } = hsbToRgb(h, s, b);
  return a === undefined ? rgb(r, g, bl) : rgb(r, g, bl, a);
}
```

Then wire it into the facade next to `kleur.hsl = hsl` in `src/kleur.ts`
(import, `KleurApi` type field, and assignment).

## Tasks

- [x] Add `hsb(h, s, b, a?)` to `src/parse.ts`, mirroring `hsl()` and delegating
  to the existing `hsbToRgb`
- [x] ~~Add an `hsba(...)` alias~~ — N/A: there is no `hsla()` constructor, only
  `hsl()` with an optional alpha argument. `hsb()` matches that convention.
- [x] Wire `hsb` into the `kleur.ts` facade: import, add to the `KleurApi` type
  (`hsb: typeof hsb`), and assign `kleur.hsb = hsb`
- [x] ~~Export `hsb` from `src/index.ts`~~ — N/A: `index.ts` re-exports only
  `resolve`; every other constructor (`rgb`/`hex`/`hsl`/…) is reached via the
  `kleur` facade. `hsb` follows the same convention.
- [x] ~~CSS `hsb(...)` string parsing~~ — out of scope: CSS has no standard
  `hsb()` function, so `css()` intentionally stays limited to `rgb`/`hsl`.
- [x] Add tests mirroring the `hsl()` constructor tests (round-trip
  `hsb(h,s,b)` → `.hsb` getter, known-value vectors like pure red
  `hsb(0,100,100)`, white `hsb(0,0,100)`, black `hsb(0,0,0)`, alpha handling)
- [x] Update docs to list `hsb()` alongside `hsl()`
- [x] Run the project checks (`make check`)

## Acceptance Criteria

- `kleur.hsb(120, 70, 90)` returns a `Color` equivalent to the HSB→RGB
  conversion of those channels (distinct from `kleur.hsl(120, 70, 90)`)
- Alpha variant works (`hsb(h, s, b, a)` and/or `hsba(...)`), consistent with the
  `hsl`/`hsla` convention
- `hsb` is reachable both as a named export and on the `kleur` facade, typed in
  `KleurApi`
- Round-trip tests pass: constructing from HSB then reading `.hsb` returns the
  original channels (within rounding tolerance)
- Known-value vectors pass (pure red / white / black)
- Docs list the new constructor

## Related

- Downstream consumer: echoder task `01kzkrg39` (surface `color.hsb()` in the
  echoder color DSL) depends on this constructor existing.
