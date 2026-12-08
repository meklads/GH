#!/usr/bin/env node
// INBOX 30 (a): PropMotion card label in the Launch Systems mega menu.
// "شركة شقيقة" / "Sister company" -> marketing arm of Graphics House. Idempotent; no full build.
//   node scripts/patch-nav-propmotion-label.mjs [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
const DRY = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const SKIP = new Set(['node_modules', '.git', '_hold', 'docs']);
const SUBS = [
  ['<div class="mm-sub">التسويق وتوليد الاستفسارات · شركة شقيقة</div>', '<div class="mm-sub">التسويق وتوليد الاستفسارات · الذراع التسويقي لـGraphics House</div>'],
  ['<div class="mm-sub">Marketing &amp; Lead Generation · Sister company</div>', '<div class="mm-sub">Marketing &amp; Lead Generation · Marketing arm of Graphics House</div>'],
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
