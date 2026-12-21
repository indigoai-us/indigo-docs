// Fails if any docs page names a fixed credit expiry start date or says all,
// existing or converted credits expire. Credits held with no end date when 30-day expiry starts
// never expire, and HQ does not announce a start date in the docs.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(root, 'src', 'content', 'docs');

const banned = [
  { pattern: /December\s+28/i, label: 'names December 28' },
  { pattern: /\bDec\.?\s+28\b/i, label: 'names Dec 28' },
  { pattern: /\b2026[-/.]12[-/.]28\b/, label: 'names 2026-12-28' },
  { pattern: /(?<![\d/.])12\/28\b/, label: 'names 12/28' },
];

// "all credits ... expire", "every credit expires", "existing credits expire", "converted
// credits expire" and the like. Skipped only when the negation sits on the expire verb itself
// ("never expire", "do not expire", "don't expire") or on the subject ("not all credits
// expire"). A negation elsewhere in the clause ("All credits, not just packs, expire") still
// fails.
const claims = [
  { pattern: /\ball credits\b([^.]*?)\bexpire/gi, label: 'says all credits expire' },
  { pattern: /\bevery credit\b([^.]*?)\bexpire/gi, label: 'says every credit expires' },
  {
    pattern: /\b(?:existing|converted|migrated) (?:credits|balances?)\b([^.]*?)\bexpire/gi,
    label: 'says existing or converted credits expire',
  },
  { pattern: /\bcredits (?:converted|migrated)\b([^.]*?)\bexpire/gi, label: 'says converted credits expire' },
];
// The words right before "expire": "never", "not", "no longer", or a "n't" contraction,
// optionally followed by "ever".
const negation = /(?:\bnever|\bnot|\bno longer|n't)(?:\s+ever)?\s+$/i;

function check(text) {
  const hits = banned.filter(({ pattern }) => pattern.test(text)).map(({ label }) => label);
  for (const { pattern, label } of claims) {
    for (const m of text.matchAll(pattern)) {
      const before = text.slice(Math.max(0, m.index - 8), m.index);
      if (negation.test(m[1]) || /\bnot\s+$/i.test(before)) continue;
      hits.push(label);
      break;
    }
  }
  return hits;
}

// Controls so the patterns cannot silently stop matching.
const controls = [
  ['Starting December 28, 2026, all credits expire 30 days after purchase.', true],
  ['expires 30 days (Dec 28)', true],
  ['Expiry starts Dec. 28 for every workspace.', true],
  ['The switch is set for 2026-12-28.', true],
  ['The switch is set for 2026/12/28.', true],
  ['Packs bought after 12/28 expire in 30 days.', true],
  ['All credits, including purchased packs, expire 30 days after purchase.', true],
  ['Your existing credits expire 30 days after the switch.', true],
  ['Converted credits expire 30 days after purchase.', true],
  ['Credits converted from your plan expire after 30 days.', true],
  ['All credits, not just packs, expire 30 days after purchase.', true],
  ['Every credit expires 30 days after you buy it.', true],
  ['Existing balances expire once 30-day expiry starts.', true],
  ['Your existing balance will expire next month.', true],
  ['Once HQ moves to 30-day credit expiry, new credits expire 30 days after you buy or receive them.', false],
  ['Not all credits expire.', false],
  ['All credits you held with no end date when 30-day expiry starts never expire.', false],
  ['Credits converted before 30-day expiry starts, including the 20% migration bonus, never expire.', false],
  ['Your converted credits are also stored with no end date and do not expire.', false],
  ["Existing credits with no end date don't expire.", false],
  ['Every credit you hold today will never expire.', false],
  ['Version 3.12/28 build', false],
];
let failed = false;
for (const [text, shouldFail] of controls) {
  const hit = check(text).length > 0;
  if (hit !== shouldFail) {
    console.error(`FAIL control: ${JSON.stringify(text)} expected ${shouldFail ? 'reject' : 'accept'}`);
    failed = true;
  }
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(md|mdx)$/.test(name) ? [full] : [];
  });
}

let pages = 0;
for (const file of walk(docsDir)) {
  pages += 1;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    for (const label of check(line)) {
      console.error(`FAIL ${path.relative(root, file)}:${i + 1} ${label}`);
      failed = true;
    }
  });
}

if (failed) process.exit(1);
console.log(`PASS: checked ${pages} docs pages; no fixed expiry date and no "all, existing or converted credits expire" copy`);
