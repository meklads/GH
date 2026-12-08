#!/usr/bin/env node
/**
 * Adds the "Services store" item to the Services panel of every built page,
 * right before the existing "view all" link. Touches ONLY that line; idempotent.
 * Usage: node scripts/patch-header-store-link.mjs [--dry-run] [--root <dir>]
 * (Never the full `npm run build`.)
 */
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ri = args.indexOf('--root');
const ROOT = path.resolve(ri >= 0 ? args[ri + 1] : path.join(path.dirname(new URL(import.meta.url).pathname), '..'));
const SKIP = new Set(['node_modules', '.git', 'partials', '_hold', 'docs']);
// <indent><a href="PREFIX index(-ar).html" class="mm-svc-all">
const RE = /^([ \t]*)<a href="([^"]*?)(index-ar|index)\.html" class="mm-svc-all">/m;

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let patched = 0, already = 0;
const changed = [];
for (const f of walk(ROOT, [])) {
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes('class="mm-svc-all"')) continue;
  if (s.includes('mm-svc-store')) { already++; continue; }
  const m = s.match(RE);
  if (!m) { console.warn('no match (left unchanged):', path.relative(ROOT, f)); continue; }
  const [, indent, prefix, idx] = m;
  const ar = idx === 'index-ar';
  const line = ar
    ? `${indent}<a href="${prefix}shop.html" class="mm-svc-all mm-svc-store">متجر الخدمات <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>\n`
    : `${indent}<a href="${prefix}shop-en.html" class="mm-svc-all mm-svc-store">Services store <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>\n`;
  const out = s.slice(0, m.index) + line + s.slice(m.index);
  changed.push(path.relative(ROOT, f));
  if (!DRY) fs.writeFileSync(f, out);
  patched++;
}
console.log(`${DRY ? '[dry-run] would patch' : 'patched'} ${patched} pages; already had the item: ${already}`);
if (DRY) changed.forEach((c) => console.log('  ' + c));
