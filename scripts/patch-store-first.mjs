#!/usr/bin/env node
// Moves the «متجر الخدمات» / "Services store" link to the top of the
// «خدماتنا» / Services mega menu (before the six capability cards) as a
// lightly highlighted bar, and bumps site-header.css?v=70 -> v=71 so the new
// styles are fetched. Idempotent. Never runs the full build.
//   node scripts/patch-store-first.mjs [--dry-run] [--root <dir>]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ri = args.indexOf('--root');
const ROOT = path.resolve(ri >= 0 ? args[ri + 1] : process.cwd());
const SKIP = new Set(['node_modules', '.git', '_hold', 'docs']);
const CSS_FROM = 'site-header.css?v=70';
const CSS_TO = 'site-header.css?v=71';

const OLD_LINE = /^[ \t]*<a href="([^"]*?)shop(-en)?\.html" class="mm-svc-all mm-svc-store">[^\n]*<\/a>\n/m;
const LIST_LINE = /^([ \t]*)<div class="mm-svc-list">/m;

function topBar(indent, prefix, en) {
  const href = `${prefix}${en ? 'shop-en.html' : 'shop.html'}`;
  const name = en ? 'Services store' : 'متجر الخدمات';
  const sub = en ? 'Quick services with a clear scope' : 'خدمات سريعة بنطاق واضح';
  return `${indent}<a href="${href}" class="mm-svc-store-top" data-cta="nav-store"><span class="mm-svc-store-name">${name}</span><span class="mm-svc-store-sub">${sub}</span><span class="material-symbols-outlined mm-svc-store-arrow" aria-hidden="true">arrow_forward</span></a>\n`;
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let moved = 0, already = 0, cssOnly = 0, noMenu = 0;
for (const f of walk(ROOT, [])) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  if (!s.includes('mm-svc-store-top')) {
    const m = s.match(OLD_LINE);
    const l = s.match(LIST_LINE);
    if (m && l) {
      s = s.replace(OLD_LINE, '');
      s = s.replace(LIST_LINE, (all, indent) => topBar(indent, m[1], Boolean(m[2])) + all);
      moved++;
    } else {
      noMenu++;
    }
  } else {
    already++;
  }
  if (s.includes(CSS_FROM)) s = s.split(CSS_FROM).join(CSS_TO);
  if (s !== before) {
    if (s.includes('mm-svc-store-top') && before.includes('mm-svc-store-top')) cssOnly++;
    if (!DRY) fs.writeFileSync(f, s);
  }
}
console.log(`${DRY ? '[dry-run] ' : ''}moved=${moved} already=${already} cssOnly=${cssOnly} noMenu=${noMenu}`);

// Packages pages: a small strip after the package footnotes pointing to the store.
const STRIP_CSS = `<style id="gh-pkg-store-strip-css">
.gh-pkg-store-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 14px;max-width:46rem;margin:28px auto 0;padding:14px 20px;border:1px solid rgba(201,168,76,.45);border-radius:12px;background:rgba(201,168,76,.07);font-size:15px;line-height:1.5;text-align:center}
.gh-pkg-store-strip a{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#b8923a;text-decoration:none;border-bottom:1px solid currentColor}
.gh-pkg-store-strip a:hover{color:#c9a84c}
.gh-pkg-store-strip .material-symbols-outlined{font-size:18px}
html[dir="rtl"] .gh-pkg-store-strip .material-symbols-outlined{transform:scaleX(-1)}
</style>
</head>`;
const PKG = [
  ['Packages.html', 'تحتاج مخرجًا واحدًا لا باقة كاملة؟', 'shop.html', 'متجر الخدمات'],
  ['Packages-en.html', 'Need a single deliverable, not a full package?', 'shop-en.html', 'Services store'],
];
let strips = 0;
for (const [file, q, href, label] of PKG) {
  const f = path.join(ROOT, file);
  if (!fs.existsSync(f)) continue;
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('gh-pkg-store-strip')) continue;
  const anchor = /(<p class="gh-pkg-rule" id="gh-pkg-rule">[^\n]*<\/p>\n[ \t]*<\/div>\n)/;
  if (!anchor.test(s) || !s.includes('</head>')) { console.log(`skip ${file}: anchor not found`); continue; }
  const strip = ` <p class="gh-pkg-store-strip"><span>${q}</span> <a href="${href}" data-cta="pkg-to-store">${label} <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a></p>\n`;
  s = s.replace(anchor, `$1${strip}`).replace('</head>', STRIP_CSS);
  if (!DRY) fs.writeFileSync(f, s);
  strips++;
}
console.log(`${DRY ? '[dry-run] ' : ''}packagesStrips=${strips}`);
