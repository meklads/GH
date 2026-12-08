#!/usr/bin/env node
// INBOX 30 (d): chat assistant + solution finder + web-solutions copy.
// Bees Motion = marketing arm of Graphics House; on-site execution via Graphics House.
// Idempotent. Bumps cache versions of the two client JS files. No full build.
//   node scripts/patch-chat-group-wording.mjs [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
const DRY = process.argv.includes('--dry-run');
const ROOT = process.cwd();
const AR_ARM = 'Bees Motion، الذراع التسويقي لـGraphics House';
const EN_ARM = 'Bees Motion, the marketing arm of Graphics House';
const TEXT = [
  ['تنفذه Bees Motion، شركتنا الشقيقة في مجموعة تسامي.', `تنفذه ${AR_ARM}.`],
  ['delivered by Bees Motion, our sister company in Tasami Group.', `delivered by ${EN_ARM}.`],
  ['عبر شركتنا الشقيقة Bees Motion:', `عبر ${AR_ARM}:`],
  ['through our sister company Bees Motion:', `through ${EN_ARM}:`],
  // chat reply, worker source (plain quotes) and generated client data (escaped quotes)
  ['التنفيذ الميداني عبر <a href="https://turriva.com" target="_blank" rel="noopener">توريفا</a>', 'التنفيذ الميداني عبر Graphics House'],
  ['Physical delivery via <a href="https://turriva.com" target="_blank" rel="noopener">Turriva</a>', 'Physical delivery via Graphics House'],
  ['التنفيذ الميداني عبر <a href=\\"https://turriva.com\\" target=\\"_blank\\" rel=\\"noopener\\">توريفا</a>', 'التنفيذ الميداني عبر Graphics House'],
  ['Physical delivery via <a href=\\"https://turriva.com\\" target=\\"_blank\\" rel=\\"noopener\\">Turriva</a>', 'Physical delivery via Graphics House'],
  // services/web-solutions(-en) body
  ['مع التسويق عبر شركتنا الشقيقة Bees Motion ضمن', `مع التسويق عبر ${AR_ARM}، ضمن`],
  ['by our sister company Bees Motion through', `by ${EN_ARM}, through`],
];
const FILES = ['assets/gh-chat-knowledge-data.js', 'assets/gh-solution-finder.js', 'workers/gh-chat-knowledge.js',
  'services/web-solutions.html', 'services/web-solutions-en.html'];
const VERS = [['gh-chat-knowledge-data.js?v=5', 'gh-chat-knowledge-data.js?v=6'], ['gh-solution-finder.js?v=3', 'gh-solution-finder.js?v=4']];
const SKIP = new Set(['node_modules', '.git', '_hold', 'docs']);
function walk(d, o) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, o); else if (e.name.endsWith('.html')) o.push(p);
  }
  return o;
}
const rep = (s, pairs) => { let n = 0; for (const [a, b] of pairs) { const k = s.split(a).length - 1; if (k) { n += k; s = s.split(a).join(b); } } return [s, n]; };
let textHits = 0, verFiles = 0;
for (const rel of FILES) {
  const f = path.join(ROOT, rel); const s0 = fs.readFileSync(f, 'utf8');
  const [s, n] = rep(s0, TEXT); textHits += n;
  if (n) { console.log(`${rel}: ${n}`); if (!DRY) fs.writeFileSync(f, s); }
}
if (textHits) for (const f of walk(ROOT, [])) {
  const s0 = fs.readFileSync(f, 'utf8'); const [s, n] = rep(s0, VERS);
  if (n) { verFiles++; if (!DRY) fs.writeFileSync(f, s); }
}
console.log(`${DRY ? '[dry-run] ' : ''}textReplacements=${textHits} versionBumpFiles=${verFiles}`);
