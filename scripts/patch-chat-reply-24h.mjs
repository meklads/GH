#!/usr/bin/env node
// INBOX 32 (2): chat reply time -> 24 hours (group rule). Source (workers/) + generated
// client data + chat UI strings; bumps cache versions. Idempotent; no build.
//   node scripts/patch-chat-reply-24h.mjs [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
const DRY = process.argv.includes('--dry-run');
const TEXT = [
  ['نرد خلال يوم عمل واحد', 'نرد خلال 24 ساعة'],
  ['We reply within one business day', 'We reply within 24 hours'],
  ['اترك رقمك وسنعاود الاتصال خلال يوم عمل', 'اترك رقمك وسنعاود الاتصال خلال 24 ساعة'],
  ['Leave your number — we reply within one business day', 'Leave your number — we reply within 24 hours'],
  ['وسيتواصل معك الفريق خلال يوم عمل.', 'وسيتواصل معك الفريق خلال 24 ساعة.'],
  ['the team will call within one business day.', 'the team will call within 24 hours.'],
];
const FILES = ['workers/gh-site-knowledge.js', 'assets/gh-chat-knowledge-data.js', 'assets/gh-chat-assistant.js'];
const VERS = [['gh-chat-knowledge-data.js?v=6', 'gh-chat-knowledge-data.js?v=7'], ['gh-chat-assistant.js?v=11', 'gh-chat-assistant.js?v=12']];
const SKIP = new Set(['node_modules', '.git', '_hold', 'docs']);
const walk = (d, o) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (e.name.endsWith('.html')) o.push(p); } return o; };
const rep = (s, pairs) => { let n = 0; for (const [a, b] of pairs) { const k = s.split(a).length - 1; if (k) { n += k; s = s.split(a).join(b); } } return [s, n]; };
let t = 0, v = 0;
for (const f of FILES) { const s0 = fs.readFileSync(f, 'utf8'); const [s, n] = rep(s0, TEXT); if (n) { t += n; console.log(`${f}: ${n}`); if (!DRY) fs.writeFileSync(f, s); } }
if (t) for (const f of walk(process.cwd(), [])) { const s0 = fs.readFileSync(f, 'utf8'); const [s, n] = rep(s0, VERS); if (n) { v++; if (!DRY) fs.writeFileSync(f, s); } }
console.log(`${DRY ? '[dry-run] ' : ''}textReplacements=${t} versionBumpFiles=${v}`);
