#!/usr/bin/env node
// Mobile QA for every form / modal on the GH site (INBOX 37).
// Opens each modal at 375 and 430 px, AR and EN, takes a screenshot and FAILS when:
//   1. background: a point inside the modal shows through to the page (no solid
//      background between the visible element and the modal root), or page
//      content is painted on top of the modal;
//   2. overlap: two text runs inside the modal overlap each other;
//   3. offscreen: a field / button sticks out of the viewport, or the modal
//      scrolls sideways;
//   4. lock: the page behind a modal is not scroll-locked (wheel over the modal
//      after its own content reached the end must not move the page).
// Inline forms (contact page) get checks 2 and 3 only.
//
//   npm run qa:mobile            (needs: npx playwright install chromium)
//   node scripts/qa-mobile-modals.mjs [--only shop] [--out qa-artifacts/mobile-modals]
// Serves the repo root on a local port; no network requests leave the machine
// except third-party scripts the pages load themselves (Turnstile, fonts).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const oi = args.indexOf('--only');
const ONLY = oi >= 0 ? args[oi + 1] : null;
const ooi = args.indexOf('--out');
const OUT = path.resolve(ooi >= 0 ? args[ooi + 1] : 'qa-artifacts/mobile-modals');
const WIDTHS = [375, 430];

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm' };

// Each scenario: page, how to open, root selector of the open modal.
// open(): runs in the page; returns true if something was opened.
const SCENARIOS = [
  { id: 'shop-request', pages: ['shop.html', 'shop-en.html'], kind: 'modal', root: '#ssDlg',
    open: () => { const b = document.querySelector('[data-ss-open="maquettes"]') || document.querySelector('[data-ss-open]'); if (!b) return false; b.click(); return true; } },
  { id: 'shop-request-long-service', pages: ['shop.html', 'shop-en.html'], kind: 'modal', root: '#ssDlg',
    open: () => { const b = document.querySelector('[data-ss-open="outsourced-sales"]') || document.querySelector('[data-ss-open]'); if (!b) return false; b.click(); return true; } },
  { id: 'enquiry-popup', pages: ['index-ar.html', 'index.html', 'services/maquettes.html', 'services/maquettes-en.html'], kind: 'modal', root: '#ghPopup',
    open: () => { if (typeof window.ghOpenPopup !== 'function') return false; window.ghOpenPopup(); return true; } },
  { id: 'chat', pages: ['index-ar.html', 'index.html', 'services/maquettes.html', 'services/maquettes-en.html'], kind: 'modal', root: '#ghChatPanel',
    open: () => {
      const b = document.querySelector('[aria-controls="ghChatPanel"]') || [...document.querySelectorAll('button')].find((x) => /assistant|مساعد/i.test(x.getAttribute('aria-label') || ''));
      if (!b) return false; b.click(); return true;
    } },
  { id: 'gh-direct-lead', pages: ['Packages.html', 'Packages-en.html', 'client-hub-gh-direct.html', 'client-hub-gh-direct-en.html'], kind: 'modal', root: '#ghd-lead-modal',
    open: async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); const b = document.querySelector('[data-ghd-meeting-form]') || document.querySelector('[data-lead-pkg]'); if (!b) return false; b.click(); return true; } },
  { id: 'contact-form', pages: ['contact-us.html', 'contact-us-en.html'], kind: 'inline', root: 'main form, form',
    open: () => { const f = document.querySelector('main form') || document.querySelector('form'); if (!f) return false; f.scrollIntoView({ block: 'start' }); return true; } },
];

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

// Runs inside the page. Returns { ok, problems[], info }.
function inspect({ rootSel, kind }) {
  const problems = [];
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const root = document.querySelector(rootSel);
  if (!root) return { problems: [`root ${rootSel} not found`] };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
  if (!visible(root)) return { problems: [`${rootSel} is not visible after opening`] };
  const alpha = (c) => { if (!c || c === 'transparent') return 0; const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 1; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length >= 4 ? parseFloat(p[3]) : 1; };
  const hasPaint = (el) => { const cs = getComputedStyle(el); return alpha(cs.backgroundColor) >= 0.9 || (cs.backgroundImage && cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)); };

  // The "panel": the largest visible descendant-or-self that paints a background,
  // or the root itself. Checks run inside the panel's on-screen box.
  let panel = root;
  const rootR = root.getBoundingClientRect();
  if (!hasPaint(root) && rootR.width * rootR.height >= vw * vh * 0.9) {
    // Full-screen overlay: the panel is the largest painted descendant.
    let best = null, area = 0;
    for (const el of root.querySelectorAll('*')) { if (!visible(el) || !hasPaint(el)) continue; const r = el.getBoundingClientRect(); const a = Math.min(r.width, vw) * Math.min(r.height, vh); if (a > area) { area = a; best = el; } }
    if (best && area > vw * vh * 0.15) panel = best;
  }
  const rr = panel.getBoundingClientRect();
  const box = { l: Math.max(0, rr.left), t: Math.max(0, rr.top), r: Math.min(vw, rr.right), b: Math.min(vh, rr.bottom) };

  // 1. background: sample a grid of points inside the visible panel box.
  if (kind === 'modal') {
    let through = 0, onTop = 0, samples = 0;
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 8; j++) {
      const x = box.l + ((box.r - box.l) * i) / 7;
      const y = box.t + ((box.b - box.t) * j) / 9;
      const hit = document.elementFromPoint(x, y);
      if (!hit) continue;
      samples++;
      if (!root.contains(hit) && hit !== root) {
        // Something outside the modal painted over it (header, float widgets are allowed only at the edges).
        if (!hit.closest('.gh-float, .cf-turnstile, iframe')) onTop++;
        continue;
      }
      let el = hit, painted = false;
      while (el) { if (hasPaint(el)) { painted = true; break; } if (el === root) break; el = el.parentElement; }
      if (!painted) through++;
    }
    if (samples === 0) problems.push('background: no sample points hit the modal');
    if (through > 0) problems.push(`background: ${through}/${samples} points inside the modal have no solid background (page shows through)`);
    if (onTop > 2) problems.push(`background: page content painted over the modal at ${onTop}/${samples} points`);
  }

  // 3. offscreen fields and sideways scroll.
  const ctrls = [...root.querySelectorAll('input:not([type=hidden]), select, textarea, button, a.ss-btn, [role=button]')].filter((el) => visible(el) && !el.closest('[aria-hidden="true"], .hp'));
  for (const el of ctrls) {
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.right > vw + 1) problems.push(`offscreen: ${el.tagName.toLowerCase()}${el.id ? '#' + el.id : el.name ? '[name=' + el.name + ']' : ''} spans ${Math.round(r.left)}..${Math.round(r.right)} of ${vw}px`);
  }
  const scrollers = [root, ...root.querySelectorAll('*')].filter((el) => { const cs = getComputedStyle(el); return /(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2; });
  for (const el of scrollers.slice(0, 3)) problems.push(`offscreen: ${el.tagName.toLowerCase()}${el.id ? '#' + el.id : '.' + (el.className || '').toString().split(' ')[0]} scrolls sideways (${el.scrollWidth} > ${el.clientWidth})`);
  if (document.documentElement.scrollWidth > vw + 2 && kind === 'inline') problems.push(`offscreen: page scrolls sideways (${document.documentElement.scrollWidth} > ${vw})`);

  // 2. overlapping text runs (text-node line boxes) inside the modal.
  const runs = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim().length > 1 && n.parentElement && visible(n.parentElement) && !n.parentElement.closest('option, script, style, [aria-hidden="true"], .hp, .ss-sr, .sr-only, .material-symbols-outlined')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  let n;
  const srOnly = (el) => { for (let e = el; e && e !== root.parentElement; e = e.parentElement) { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); if ((r.width <= 2 && r.height <= 2) || (cs.clip && cs.clip !== 'auto') || /inset\(50%\)/.test(cs.clipPath)) return true; } return false; };
  while ((n = walker.nextNode())) {
    if (srOnly(n.parentElement)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) if (r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < vh) runs.push({ r, t: n.textContent.trim().slice(0, 24), el: n.parentElement });
  }
  // Text inside form controls (select value, input value) as runs too.
  for (const el of ctrls.filter((c) => c.tagName === 'SELECT')) { const r = el.getBoundingClientRect(); runs.push({ r: { left: r.left + 12, right: r.right - 36, top: r.top + 8, bottom: r.bottom - 8, width: r.width - 48, height: r.height - 16 }, t: '[select]', el, ctrl: true }); }
  let overlaps = 0;
  for (let i = 0; i < runs.length && overlaps < 5; i++) for (let j = i + 1; j < runs.length && overlaps < 5; j++) {
    const a = runs[i], b = runs[j];
    if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
    const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 4 && h > Math.min(a.r.height, b.r.height) * 0.35) { overlaps++; problems.push(`overlap: "${a.t}" and "${b.t}" overlap (${Math.round(w)}x${Math.round(h)}px)`); }
  }
  return { problems, info: { vw, controls: ctrls.length, runs: runs.length } };
}

async function checkLock(page, rootSel) {
  // Scroll the modal's own content to its end, then wheel over the modal centre.
  const before = await page.evaluate((sel) => {
    const root = document.querySelector(sel);
    [root, ...root.querySelectorAll('*')].forEach((el) => { if (el.scrollHeight > el.clientHeight + 2) el.scrollTop = el.scrollHeight; });
    const r = root.getBoundingClientRect();
    return { y: window.scrollY, cx: Math.max(10, Math.min(window.innerWidth - 10, r.left + r.width / 2)), cy: Math.max(10, Math.min(window.innerHeight - 10, r.top + r.height / 2)) };
  }, rootSel);
  await page.mouse.move(before.cx, before.cy);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(350);
  const after = await page.evaluate(() => window.scrollY);
  return Math.abs(after - before.y) <= 2 ? null : `lock: page behind the modal scrolled ${Math.round(after - before.y)}px`;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch();
  const results = [];
  for (const sc of SCENARIOS) {
    if (ONLY && !sc.id.includes(ONLY)) continue;
    for (const file of sc.pages) {
      if (!fs.existsSync(path.join(ROOT, file))) { results.push({ name: `${sc.id} ${file}`, problems: [`page ${file} missing`] }); continue; }
      for (const w of WIDTHS) {
        const name = `${sc.id} ${file} @${w}`;
        const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: w, height: w >= 430 ? 932 : 812 }, deviceScaleFactor: 2 });
        // Keep the run local: block analytics/beacons and the live API; page assets come from the local server.
        await ctx.route(/googletagmanager|google-analytics|clarity\.ms|facebook|doubleclick|\/api\//, (r) => r.abort());
        const page = await ctx.newPage();
        let problems = [];
        try {
          await page.goto(base + file, { waitUntil: 'load', timeout: 45000 });
          await page.waitForTimeout(800);
          // Dismiss any auto-shown popup so the scenario starts from a clean page.
          await page.evaluate(() => { const p = document.getElementById('ghPopup'); if (p && p.classList.contains('open') && typeof window.ghClosePopup === 'function') window.ghClosePopup(); });
          const opened = await page.evaluate(`(${sc.open.toString()})()`);

          if (!opened) problems.push('could not find the control that opens this modal');
          else {
            await page.waitForTimeout(700);
            const res = await page.evaluate(inspect, { rootSel: sc.root, kind: sc.kind });
            problems = problems.concat(res.problems || []);
            if (sc.kind === 'modal' && !(res.problems || []).some((p) => p.includes('not visible') || p.includes('not found'))) {
              const lock = await checkLock(page, sc.root);
              if (lock) problems.push(lock);
            }
          }
          const shot = path.join(OUT, `${sc.id}__${file.replace(/[\/]/g, '_').replace('.html', '')}__${w}.png`);
          await page.screenshot({ path: shot });
        } catch (e) {
          problems.push(`error: ${e.message.split('\n')[0]}`);
        }
        results.push({ name, problems });
        await ctx.close();
      }
    }
  }
  await browser.close();
  srv.close();

  // Known failures that already exist on main (scripts/qa-mobile-modals.known.json):
  // they are reported as KNOWN and do not fail the run. Anything else fails.
  // The list may only shrink: fix the issue, then delete its line.
  const KNOWN_FILE = path.join(ROOT, 'scripts/qa-mobile-modals.known.json');
  const known = fs.existsSync(KNOWN_FILE) ? JSON.parse(fs.readFileSync(KNOWN_FILE, 'utf8')).known || {} : {};
  const cat = (p) => p.split(':')[0].replace(/^#.*not visible.*/, 'not-visible');
  const keyOf = (r) => r.name.replace(/ @\d+$/, '');
  let failed = 0, knownCount = 0;
  const lines = [], current = {};
  for (const r of results) {
    const k = keyOf(r);
    const cats = [...new Set(r.problems.map(cat))];
    if (cats.length) current[k] = [...new Set([...(current[k] || []), ...cats])];
    const allowed = known[k] || [];
    const fresh = r.problems.filter((p) => !allowed.includes(cat(p)));
    if (fresh.length) { failed++; lines.push(`FAIL ${r.name}`); fresh.forEach((p) => lines.push(`     - ${p}`)); }
    else if (r.problems.length) { knownCount++; lines.push(`KNOWN ${r.name} (${cats.join(', ')}; listed in qa-mobile-modals.known.json)`); }
    else lines.push(`ok   ${r.name}`);
  }
  const stale = Object.entries(known).flatMap(([k, cs]) => cs.filter((c) => !(current[k] || []).includes(c)).map((c) => `${k}: ${c}`));
  if (stale.length && !ONLY) { lines.push('', 'Fixed since the baseline, remove from qa-mobile-modals.known.json:'); stale.forEach((x) => lines.push(`  - ${x}`)); }
  if (args.includes('--write-known')) fs.writeFileSync(KNOWN_FILE, JSON.stringify({ note: 'Known mobile modal failures on main. Only remove entries; never add without owner approval.', known: current }, null, 2) + '\n');
  const summary = `${results.length - failed - knownCount} ok, ${knownCount} known, ${failed} failed of ${results.length}. Screenshots: ${path.relative(ROOT, OUT)}`;
  lines.push('', summary);
  fs.writeFileSync(path.join(OUT, 'report.txt'), lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
