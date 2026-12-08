#!/usr/bin/env node
// INBOX 33 (2): reply time -> 24 hours in the enquiry popup (float widgets) and the
// GH Direct "scope confirmed" line on the Packages pages. Source + generated + baked
// HTML; bumps GH Direct data cache versions. Idempotent; no build.
//   node scripts/patch-reply-time-24h.mjs [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
const DRY = process.argv.includes('--dry-run');
const TEXT = [
  ['شاركنا بعض التفاصيل وسنرد خلال يوم عمل واحد.', 'شاركنا بعض التفاصيل وسنرد خلال 24 ساعة.'],
  ['Share a few details and we will respond within one business day.', 'Share a few details and we will respond within 24 hours.'],
  ['Scope confirmed within one business day', 'Scope confirmed within 24 hours'],
  ['تأكيد النطاق خلال يوم عمل', 'تأكيد النطاق خلال 24 ساعة'],
];
const VERS = [['gh-direct-data.js?v=80', 'gh-direct-data.js?v=81'], ['gh-direct-data-public.js?v=85', 'gh-direct-data-public.js?v=86']];
const SKIP = new Set(['node_modules', '.git', '_hold', 'docs']);
const walk = (d, o) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.(html|js)$/.test(e.name) && !e.name.endsWith('.bak')) o.push(p); } return o; };
const rep = (s, pairs) => { let n = 0; for (const [a, b] of pairs) { const k = s.split(a).length - 1; if (k) { n += k; s = s.split(a).join(b); } } return [s, n]; };
let files = 0, hits = 0, dataTouched = false;
const changed = [];
for (const f of walk(process.cwd(), [])) {
  if (f.includes(`${path.sep}scripts${path.sep}`)) continue;
  const s0 = fs.readFileSync(f, 'utf8'); const [s, n] = rep(s0, TEXT);
  if (n) { files++; hits += n; changed.push(f); if (/gh-direct-data/.test(f)) dataTouched = true; if (!DRY) fs.writeFileSync(f, s); }
}
let bumped = 0;
if (dataTouched) for (const f of walk(process.cwd(), [])) {
  if (!f.endsWith('.html')) continue;
  const s0 = fs.readFileSync(f, 'utf8'); const [s, n] = rep(s0, VERS);
  if (n) { bumped++; if (!DRY) fs.writeFileSync(f, s); }
}
console.log(`${DRY ? '[dry-run] ' : ''}files=${files} replacements=${hits} versionBumpFiles=${bumped}`);
console.log('non-html:', changed.filter((f) => !f.endsWith('.html')).map((f) => path.relative(process.cwd(), f)).join(', '));
