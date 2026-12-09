// INBOX 39: bump cache-busting ?v= for the CSS files that carry the scroll-lock
// and RTL-safe hidden-helper fixes. Idempotent: a second run changes nothing.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TARGETS = [
  { re: /assets\/gh-float-widgets\.css\?v=(\d+)/g, to: 16 },
  { re: /assets\/gh-chat-assistant\.css\?v=(\d+)/g, to: 12 },
  { re: /assets\/gh-direct\.css\?v=(\d+)/g, to: 83 },
];
const SKIP = new Set(['node_modules', '.git', '_archive', 'docs']);

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.html') || p.endsWith(path.join('scripts', 'build-services-store.mjs'))) yield p;
  }
}

let files = 0, edits = 0;
for (const f of walk(ROOT)) {
  const src = fs.readFileSync(f, 'utf8');
  let n = 0;
  let out = src;
  for (const t of TARGETS) {
    out = out.replace(t.re, (m, v) => {
      if (Number(v) >= t.to) return m;
      n++;
      return m.replace(`?v=${v}`, `?v=${t.to}`);
    });
  }
  if (n) { fs.writeFileSync(f, out); files++; edits += n; }
}
console.log(`files=${files} edits=${edits}`);
