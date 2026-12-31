# `handoff-spec` v0.1

## 1. File Location

A project SHOULD store its active handoff at either:
- `.handoff/handoff.md` (tool-agnostic), or
- `<tool-dir>/handoff.md` (for example, `.leiter/handoff.md`).

Avoid committing active handoff files containing temporary notes unless your team intentionally reviews them in pull requests.

## 2. Frontmatter (Required)

Every `handoff.md` MUST begin with a YAML frontmatter block containing:

| Field | Required | Allowed / Format |
| --- | --- | --- |
| `spec` | Yes | Must be `handoff/0.1` |
| `task` | Yes | Short single-line task summary |
| `status` | Yes | `draft`, `ready-for-implementation`, `in-review`, or `blocked` |
| `updated` | Yes | ISO date (`YYYY-MM-DD`) |

## 3. Required Headings

Documents MUST contain all five level-2 (`##`) headings in English (teams MAY localize body text):

1. `## Goal` — Desired outcome in 1–3 sentences.
2. `## Current State` — Verified facts only (exact errors, test output, git state). Never invent unverified claims.
3. `## Files Touched` — Exact relative paths with brief reason per file.
4. `## Next Steps` — Ordered, executable actions for the next agent or engineer.
5. `## Risks & Constraints` — Explicit boundaries, non-goals, and compatibility rules.

## 4. Token Budget

- **Recommended target:** `<= 600` estimated tokens (`Math.ceil(chars / 4)`).
- **Hard review warning:** `> 900` estimated tokens — trim prose, remove raw logs, and link file paths + line numbers instead.

## 5. Security & Privacy

A `handoff.md` MUST NOT contain:
- API keys, OAuth tokens, passwords, or `.env` values.
- Database connection strings or private certificates.
- Real customer emails, phone numbers, or payment identifiers.
