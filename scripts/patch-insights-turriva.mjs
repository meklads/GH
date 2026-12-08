#!/usr/bin/env node
// INBOX 30 (b): insights articles / projects / reports. Replace (not delete) Turriva
// references with on-site execution via Graphics House. Patches both the source JSON
// (insights/data) and the baked HTML, because build-insights.mjs no longer reproduces
// the live pages byte-for-byte. Idempotent. No build.
//   node scripts/patch-insights-turriva.mjs [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
const DRY = process.argv.includes('--dry-run');
const ROOT = path.join(process.cwd(), 'insights');
const GH = 'Graphics House';
const RULES = [
  // 1) links -> plain token
  [/\[Turriva\]\(https:\/\/turriva\.com\/?\)/g, 'Turriva'],
  [/<a [^>]*href="https:\/\/turriva\.com\/?"[^>]*>(Turriva|توريفا)<\/a>/g, 'Turriva'],
  // 2) phrases that need a context-fitting wording
  [/ما دور Turriva؟/g, 'ما دور التنفيذ الميداني؟'],
  [/What is Turriva(?:'|’|&#39;|&#x27;|\\')s role\?/g, 'What is the role of on-site execution?'],
  [/متى ننسّق مع Turriva؟/g, 'متى ننسّق التنفيذ الميداني؟'],
  [/When do we coordinate with Turriva\?/g, 'When do we coordinate on-site execution?'],
  [/تنفيذ Turriva بعد/g, 'التنفيذ الميداني بعد'],
  [/تنفيذ تشطيب Turriva/g, 'تنفيذ التشطيب الميداني'],
  [/Turriva execution after sample lock/g, 'On-site execution after sample lock'],
  [/Turriva finish execution alignment/g, 'On-site finish execution alignment'],
  [/Turriva\/المواصفات/g, 'التنفيذ الميداني/المواصفات'],
  [/execution partners such as Turriva/g, `on-site execution via ${GH}`],
  [/تنفيذ مثل Turriva/g, `تنفيذ ميداني عبر ${GH}`],
  [/Turriva شريك طبيعي بعد/g, `يأتي دور ${GH} بعد`],
  // 3) everything else
  [/Turriva|توريفا/g, GH],
];
function walk(d, o) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, o); else if (/\.(json|html)$/.test(e.name)) o.push(p);
  }
  return o;
}
let files = 0, total = 0;
for (const f of walk(ROOT, [])) {
  const s0 = fs.readFileSync(f, 'utf8'); let s = s0, n = 0;
  for (const [re, to] of RULES) s = s.replace(re, (...m) => { n++; return to; });
  if (s !== s0) { files++; total += n; if (!DRY) fs.writeFileSync(f, s); }
}
console.log(`${DRY ? '[dry-run] ' : ''}files=${files} replacements=${total}`);
