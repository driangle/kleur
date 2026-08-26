---
title: "Fix flaky random() warm hue test"
id: "01kzkrt0a"
status: completed
priority: low
type: bug
tags: ["test", "random", "flaky"]
created: "2026-08-09"
phase: polish
effort: small
completed_at: 2026-08-26
---

# Fix flaky random() warm hue test

## Steps to Reproduce

1. Run the TS test suite repeatedly: `cd ts && npx vitest run` (5–10 times).
2. Roughly 1 run in 5 fails on
   `tests/random.test.ts > random() > respects hue: 'warm' constraint`.

## Expected Behavior

`random({ hue: "warm" })` is documented to produce hues in 0–90 or 330–360, and
the test should pass deterministically.

## Actual Behavior

The test intermittently fails. The generator picks a warm `h`, but leaves `s`
and `l` unconstrained (`randInRange(0, 100)` for both, `src/random.ts`). When a
draw lands on a near-gray or near-black/near-white color, the hue is not
recoverable from the resulting rounded 0–255 RGB channels, so `c.hue` reads back
as an arbitrary value and the `h <= 91 || h >= 329` assertion fails.

Note the sibling test `respects hue: 'cool' constraint` already works around
this by pinning a high saturation ("Use high saturation so hue is meaningful
after round-trip"); the `'warm'` test does not.

## Approach

Decide between two framings and apply one:

- **Test-only fix** (matches the existing `'cool'` test): constrain saturation
  (and probably lightness) in the `'warm'` test so the hue survives the
  HSL → RGB → HSL round-trip.
- **Behavioral fix**: if hue fidelity is meant to be a guarantee of the `hue`
  option, have `random()` bias saturation/lightness away from the degenerate
  ranges when `hue` is constrained — and document it.

Prefer the test-only fix unless the guarantee is intended, per KISS.

## Tasks

- [x] Reproduce with a seeded `rng` so the failure is deterministic
- [x] Apply the chosen fix
- [x] Re-run the suite 10+ times (or with a seeded RNG sweep) to confirm stability
- [x] Run `make check`

## Acceptance Criteria

- `tests/random.test.ts` passes across at least 10 consecutive runs
- The fix does not weaken the assertion into a tautology — the test still fails
  if `randomHue`'s warm range is broken
- If `random()`'s behavior changed, docs (`apps/docs`) are updated
