#!/usr/bin/env node
/**
 * Zero-dependency validator for handoff-spec v0.1 files.
 * Usage: node cli/validate.mjs <path/to/handoff.md> [--baseline-tokens 4200]
 */
import fs from 'node:fs';
import path from 'node:path';

const REQUIRED_FIELDS = ['spec', 'task', 'status', 'updated'];
const ALLOWED_STATUSES = new Set([
  'draft',
  'ready-for-implementation',
  'in-review',
  'blocked',
]);
const REQUIRED_HEADINGS = [
  '## Goal',
  '## Current State',
  '## Files Touched',
  '## Next Steps',
  '## Risks & Constraints',
];
const SECRET_PATTERNS = [
  { name: 'OpenAI/Anthropic-style key', re: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'JWT token', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  { name: 'Private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

const args = process.argv.slice(2);
const fileArg = args.find((a) => !a.startsWith('--'));
const baselineIdx = args.indexOf('--baseline-tokens');
const baselineTokens =
  baselineIdx !== -1 && args[baselineIdx + 1]
    ? Number(args[baselineIdx + 1])
    : null;

if (!fileArg) {
  console.error('Usage: node cli/validate.mjs <handoff.md> [--baseline-tokens N]');
  process.exit(2);
}

const resolved = path.resolve(fileArg);
if (!fs.existsSync(resolved)) {
  console.error(`FAIL  File not found: ${fileArg}`);
  process.exit(2);
}

const content = fs.readFileSync(resolved, 'utf8');
const errors = [];
const warnings = [];

// 1. Parse YAML-like frontmatter
const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
const meta = {};
if (!fmMatch) {
  errors.push('Missing YAML frontmatter block (--- ... ---).');
} else {
  for (const line of fmMatch[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx > 0) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim();
      meta[k] = v;
    }
  }
  for (const field of REQUIRED_FIELDS) {
    if (!meta[field]) errors.push(`Missing frontmatter field: "${field}".`);
  }
  if (meta.spec && meta.spec !== 'handoff/0.1') {
    errors.push(`Invalid "spec" value "${meta.spec}" (expected "handoff/0.1").`);
  }
  if (meta.status && !ALLOWED_STATUSES.has(meta.status)) {
    errors.push(
      `Invalid "status" value "${meta.status}" (allowed: ${[...ALLOWED_STATUSES].join(', ')}).`
    );
  }
  if (meta.updated && !/^\d{4}-\d{2}-\d{2}$/.test(meta.updated)) {
    errors.push(`Invalid "updated" date "${meta.updated}" (expected YYYY-MM-DD).`);
  }
}

// 2. Check required sections
for (const heading of REQUIRED_HEADINGS) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^${escaped}\\s*$`, 'm');
  if (!re.test(content)) {
    errors.push(`Missing required section: "${heading}".`);
  }
}

// 3. Token estimate & soft budget
const estTokens = Math.ceil(content.length / 4);
if (estTokens > 900) {
  warnings.push(
    `Estimated size (~${estTokens} tok) exceeds 900 tok. Trim prose or raw logs.`
  );
} else if (estTokens > 600) {
  warnings.push(
    `Estimated size (~${estTokens} tok) is above recommended 600 tok target.`
  );
}

// 4. Secret scan
const secretsFound = SECRET_PATTERNS.filter((p) => p.re.test(content)).map(
  (p) => p.name
);
if (secretsFound.length > 0) {
  errors.push(`Potential secret detected: ${secretsFound.join(', ')}.`);
}

// 5. Report
if (errors.length > 0) {
  console.error(`FAIL  ${fileArg}`);
  for (const e of errors) console.error(`  - ${e}`);
  for (const w of warnings) console.warn(`  ! ${w}`);
  process.exit(1);
}

console.log(`PASS  ${fileArg} (spec ${meta.spec})`);
console.log(`  Estimated tokens : ~${estTokens} tok (budget: <= 600)`);
if (baselineTokens && Number.isFinite(baselineTokens) && baselineTokens > 0) {
  const savedPct = Math.max(
    0,
    Math.round(((baselineTokens - estTokens) / baselineTokens) * 100)
  );
  console.log(
    `  Baseline compare : ${baselineTokens.toLocaleString('en-US')} tok -> ~${estTokens} tok (${savedPct}% saved)`
  );
}
console.log(`  Secret scan      : clean`);
for (const w of warnings) console.warn(`  WARN  ${w}`);
