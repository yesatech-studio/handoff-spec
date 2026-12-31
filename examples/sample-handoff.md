---
spec: handoff/0.1
task: Fix checkout subtotal rounding bug on percentage discounts
status: ready-for-implementation
updated: 2026-12-30
---

## Goal
Eliminate 1-cent rounding mismatches in the checkout subtotal calculation when percentage discounts are applied to multi-item carts.

## Current State
- Repro confirmed with `npm test -- pricing.test.ts`: 3 items at `$19.99` with `15%` off returns `$50.9745` instead of `5097` cents.
- Database schema already stores unit prices as integers in cents.

## Files Touched
- `src/cart/pricing.ts` — currently multiplies floats and rounds only at render time.
- `src/cart/pricing.test.ts` — missing fractional discount and zero-tax edge cases.

## Next Steps
1. Refactor `calculateSubtotal()` in `src/cart/pricing.ts` to compute strictly in integer cents using `Math.round()` only at the discount step.
2. Add 4 unit tests in `src/cart/pricing.test.ts` covering `10%`, `15%`, `33%`, and `$0` carts.
3. Run `npm test` and confirm all suites pass.

## Risks & Constraints
- Keep the exported return shape `{ subtotalCents, discountCents, totalCents }` unchanged.
- Do not modify UI formatting helpers in this pass.
