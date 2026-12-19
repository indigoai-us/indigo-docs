// Fails if any docs page names a fixed credit expiry start date or says all
// credits expire. Credits held with no end date when 30-day expiry starts
// never expire, and HQ does not announce a start date in the docs.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(root, 'src', 'content', 'docs');

const banned = [
  { pattern: /December\s+28/i, label: 'names December 28' },
  { pattern: /\bDec\.?\s+28\b/i, label: 'names Dec 28' },
  { pattern: /all credits(?:[^.]*?)\bexpire/i, label: 'says all credits expire' },
];

function check(text) {
  return banned.filter(({ pattern }) => pattern.test(text)).map(({ label }) => label);
}

// Controls so the patterns cannot silently stop matching.
const controls = [
  ['Starting December 28, 2026, all credits expire 30 days after purchase.', true],
  ['expires 30 days (Dec 28)', true],
  ['All credits, including purchased packs, expire 30 days after purchase.', true],
  ['Once HQ moves to 30-day credit expiry, new credits expire 30 days after you buy or receive them.', false],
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
console.log(`PASS: checked ${pages} docs pages; no fixed expiry date and no "all credits expire" copy`);
