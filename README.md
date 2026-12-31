# handoff-spec

**A minimal, human-readable `handoff.md` standard for switching between AI coding agents without pasting entire chat histories.**

Switching from one model or tool to another (for example, planning in one AI, implementing in another, reviewing in a third) usually wastes thousands of tokens on repeated chat context. **`handoff-spec`** defines a strict 5-section Markdown format plus a zero-dependency validator that keeps handoffs compact, reviewable, and secret-free.

> **Version:** `0.1` · **License:** MIT · **Org:** [YesaTech Studio](https://github.com/yesatech-studio)

---

## Why

| Approach | Typical Context | Human Reviewable | Safe Across Tools |
| --- | --- | --- | --- |
| Pasting full chat transcript | 4,000–25,000+ tokens | No | Often noisy |
| Ad-hoc summary | Inconsistent | Sometimes | Drops constraints |
| **`handoff.md` (`handoff-spec v0.1`)** | **~250–600 tokens** | **Yes** | **Works everywhere** |

## The 5 Required Sections

```markdown
---
spec: handoff/0.1
task: Fix rounding error in checkout subtotal
status: ready-for-implementation
updated: 2026-12-30
---

## Goal
One to three sentences stating the exact outcome.

## Current State
Verified facts only (what works, what fails, tests already run).

## Files Touched
- `src/cart/pricing.ts` — subtotal uses floating-point addition

## Next Steps
1. Switch subtotal math to integer cents.
2. Add unit tests for fractional discounts.

## Risks & Constraints
- Do not change the public API response shape.
- Never paste secrets, API keys, or customer PII.
```

See the full rules in [`SPEC.md`](./SPEC.md) or copy [`template/handoff.md`](./template/handoff.md).

## Quickstart (Zero Dependencies)

Requires Node.js 18+.

```bash
# Validate the included example against a typical 4,200-token chat transcript
node cli/validate.mjs examples/sample-handoff.md --baseline-tokens 4200
```

Example output:

```text
PASS  examples/sample-handoff.md (spec handoff/0.1)
  Estimated tokens : ~291 tok (budget: <= 600)
  Baseline compare : 4,200 tok -> ~291 tok (93% saved)
  Secret scan      : clean
```

## Security Rules Built In

`cli/validate.mjs` warns if a handoff appears to contain common secret patterns (API keys, GitHub tokens, JWTs, or private key blocks) before you share it with another model or teammate.

## Ecosystem

Created by **[YesaTech Studio](https://yesatech.com.mx)** while building **[Leiter Desktop](https://github.com/sayh09/leiter-releases)** — a native macOS/Windows AI orchestrator that automates compressed agent handoffs with human review.
