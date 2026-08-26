---
id: "01m0mtqk6"
title: "Clamp HSL inputs before conversion: sat>100 combined with negative lightness yields non-black"
status: completed
priority: low
effort: small
dependencies: []
tags: ["bug", "color-math"]
created_at: 2026-08-22
phase: core
completed_at: 2026-08-26
---

# Clamp HSL inputs before conversion: sat>100 combined with negative lightness yields non-black

## Objective

`hsl()` clamps out-of-range inputs only *after* the HSL→RGB conversion (on the
final RGB channels), not before. Each out-of-range input alone happens to clamp
correctly, but the degenerate combination of saturation > 100 **and** lightness < 0
runs the conversion math on the raw values and produces a non-black color:

```js
kleur.hsl(0, 100, -10)    // rgba(0,0,0,1)   — correct (black)
kleur.hsl(40, 150, 50)    // rgba(255,191,0) — sat merely skews instead of clamping
kleur.hsl(40, 150, -10)   // rgba(0,0,13,1)  — WRONG: negative lightness should be black
```

With s = 1.5 and l = -0.1 the intermediate `m = l - C/2` math goes negative in a
way that leaves one channel slightly positive after the final RGB clamp. Clamping
the inputs to their documented domains (h wrapped mod 360, s and l clamped to
0–100, alpha 0–1) before conversion fixes both the non-black result and the
skewed sat > 100 behavior.

Found via echoder's color DSL range review (echoder consumes these builders
directly and deliberately relies on clamp-don't-throw semantics for
signal-driven channels).

## Tasks

- [x] Clamp/wrap h, s, l (and alpha) to their domains at the top of the HSL→RGB conversion, before any math
- [x] Audit `hsb()` for the same post-hoc-clamp pattern and fix if present
- [x] Add unit tests for the degenerate combinations: `hsl(40, 150, -10)` → black, `hsl(40, 150, 110)` → white, `hsl(40, 150, 50)` ≡ `hsl(40, 100, 50)`, negative hue wrap
- [x] Confirm no behavior change for all in-range inputs (existing test vectors still pass)

## Acceptance Criteria

- `hsl(h, s, l)` with any out-of-range s/l is identical to the same call with s/l clamped to 0–100
- Negative or >360 hue wraps identically before and after the fix
- All existing tests pass; new degenerate-combination tests lock the behavior in
