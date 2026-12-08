#!/usr/bin/env node
// Launch Systems mega menu: "our sister company Bees Motion" -> "Bees Motion, the
// marketing arm of Graphics House" (AR + EN). Idempotent; no full build.
//   node scripts/patch-nav-bees-arm.mjs [--dry-run] [--root <dir>]
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ri = args.indexOf('--root');
const ROOT = path.resolve(ri >= 0 ? args[ri + 1] : process.cwd());
const SKIP = new Set(['node_modules', '.git', '_hold', 'docs']);
const SUBS = [
  ['والتسويق عبر شركتنا الشقيقة Bees Motion،', 'والتسويق عبر Bees Motion، الذراع التسويقي لـGraphics House،'],
  ['marketing through our sister company Bees Motion,', 'marketing through Bees Motion, the marketing arm of Graphics House,'],
];
function walk(d, o) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, o); else if (e.name.endsWith('.html')) o.push(p);
  }
  return o;
}
let files = 0, hits = 0;
for (const f of walk(ROOT, [])) {
  let s = fs.readFileSync(f, 'utf8'); const b = s;
  for (const [a, r] of SUBS) { const n = s.split(a).length - 1; if (n) { hits += n; s = s.split(a).join(r); } }
  if (s !== b) { files++; if (!DRY) fs.writeFileSync(f, s); }
}
console.log(`${DRY ? '[dry-run] ' : ''}files=${files} replacements=${hits}`);
