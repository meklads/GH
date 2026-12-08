#!/usr/bin/env node
// INBOX 34.1: the remaining reply/review-time wording «خلال يوم عمل (واحد)» /
// "within one business day" becomes «خلال 24 ساعة» / "within 24 hours"
// (GH Direct data + pages, Packages, services/galleries, services/maquettes,
// solutions/land-vision, lp/rendering and its lpgen generators).
// Delivery durations ("7 business days", "3 to 5 business days") are NOT touched.
// Bumps gh-direct-data.js v81->v82 and gh-direct-data-public.js v86->v87.
// Idempotent. Never runs the full build.
//   node scripts/patch-reply-time-24h-remaining.mjs [--dry-run] [--root <dir>]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ri = args.indexOf('--root');
const ROOT = path.resolve(ri >= 0 ? args[ri + 1] : process.cwd());
const SKIP = new Set(['node_modules', '.git', '_hold', 'docs']);
const EXT = /\.(html|js|mjs|py|json)$/;
const SELF = /^patch-.*\.mjs$/;

const RULES = [
  [/خلال يوم عمل(?: واحد)?/g, 'خلال 24 ساعة'],
  [/within one business day/g, 'within 24 hours'],
];
const VERS = [
  ['gh-direct-data.js?v=81', 'gh-direct-data.js?v=82'],
  ['gh-direct-data-public.js?v=86', 'gh-direct-data-public.js?v=87'],
];

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXT.test(e.name) && !SELF.test(e.name)) out.push(p);
  }
  return out;
}

let files = 0, reps = 0, bumps = 0;
for (const f of walk(ROOT, [])) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  for (const [re, to] of RULES) {
    s = s.replace(re, () => { reps++; return to; });
  }
  for (const [from, to] of VERS) {
    if (s.includes(from)) { s = s.split(from).join(to); bumps++; }
  }
  if (s !== before) {
    files++;
    if (!DRY) fs.writeFileSync(f, s);
    console.log(`${DRY ? '[dry-run] ' : ''}${path.relative(ROOT, f)}`);
  }
}
console.log(`${DRY ? '[dry-run] ' : ''}files=${files} replacements=${reps} versionBumps=${bumps}`);
