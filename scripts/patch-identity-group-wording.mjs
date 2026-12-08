#!/usr/bin/env node
// INBOX 35.1: identity pages (who-we-are, index, collaborators AR/EN) drop the
// «شركات شقيقة / companies of Tasami» framing and the turriva.com card.
// Wording: Graphics House handles on-site execution; Bees Motion is the
// marketing arm of Graphics House. The footer line «Graphics House، شركة من
// مجموعة تسامي» stays. Idempotent.
//   node scripts/patch-identity-group-wording.mjs [--dry-run] [--root <dir>]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ri = args.indexOf('--root');
const ROOT = path.resolve(ri >= 0 ? args[ri + 1] : process.cwd());

const BEES_A = '<a href="https://beesmotion.com" target="_blank" rel="noopener noreferrer" style="color:rgba(201,168,76,.85);text-decoration:none">';
const TURRIVA_CARD = /[ \t]*<a class="col-group-card" href="https:\/\/turriva\.com\/"[^>]*>\n[^\n]*\n[^\n]*\n[^\n]*\n[ \t]*<\/a>\n/;

const EDITS = {
  'who-we-are.html': [
    [`من الشركات الشقيقة في المجموعة ${BEES_A}بيزموشن</a> و<a href="https://turriva.com" target="_blank" rel="noopener noreferrer" style="color:rgba(201,168,76,.85);text-decoration:none">توريفا</a>.`,
     `التنفيذ الميداني تتولاه Graphics House مباشرة، و${BEES_A}Bees Motion</a> هي الذراع التسويقي لـGraphics House.`],
  ],
  'who-we-are-en.html': [
    [`Sister companies in the group include ${BEES_A}Bees Motion</a> and <a href="https://turriva.com" target="_blank" rel="noopener noreferrer" style="color:rgba(201,168,76,.85);text-decoration:none">Turriva</a>.`,
     `On-site execution is handled by Graphics House directly, and ${BEES_A}Bees Motion</a> is the marketing arm of Graphics House.`],
  ],
  'index.html': [
    ['Sales gallery and spatial décor design, with physical delivery through Turriva.',
     'Sales gallery and spatial décor design, with on-site execution by Graphics House.'],
  ],
  'collaborators.html': [
    ['للتعاون في مشاريع مجموعة تسامي.">', 'للتعاون في مشاريع جرافيكس هاوس.">'],
    ['للتعاون في مشاريع جرافيكس هاوس ومجموعة تسامي.">', 'للتعاون في مشاريع جرافيكس هاوس.">'],
    ['للتعاون في مشاريع جرافيكس هاوس، وشركات مجموعة تسامي، وبعض احتياجات العملاء', 'للتعاون في مشاريع جرافيكس هاوس وبعض احتياجات العملاء'],
    ['في جرافيكس هاوس أو إحدى شركات تسامي أو دعم عميل', 'في جرافيكس هاوس أو دعم عميل'],
    ['<h2 class="col-h2">ثلاث شركات متخصصة… ومظلة واحدة</h2>', '<h2 class="col-h2">علامة واحدة… وأدوار واضحة</h2>'],
    ['. كل شركة لها دور واضح: التسويق والحملة، الإطلاق البصري والتجربة، ثم التنفيذ المكاني. الاطلاع على مواقع المجموعة يساعد على فهم أين قد يُطلب تعاونك.',
     '. الأدوار واضحة: Graphics House للإطلاق البصري والتنفيذ الميداني، وBees Motion الذراع التسويقي لـGraphics House. الاطلاع على المواقع يساعد على فهم أين قد يُطلب تعاونك.'],
    ['<span>المظلة التي تجمع الشركات المتخصصة بقدرات متكاملة.</span>', '<span>المظلة التي تنتمي إليها Graphics House.</span>'],
    ['<span>الإطلاق البصري: إظهار، مجسمات، CGI، وتجارب مبيعات.</span>', '<span>الإطلاق البصري والتنفيذ الميداني: إظهار، مجسمات، CGI، صالات بيع وتجارب مبيعات.</span>'],
    ['<span>التسويق الرقمي والإنتاج الإبداعي، والحملات التي تحرّك السوق.</span>', '<span>الذراع التسويقي لـGraphics House: التسويق الرقمي والإنتاج الإبداعي والحملات.</span>'],
    [TURRIVA_CARD, ''],
  ],
  'collaborators-en.html': [
    ['for project collaboration with Graphics House, Tasami Group companies, and selected client needs.', 'for project collaboration with Graphics House and selected client needs.'],
    ['at Graphics House, a Tasami company, or client support,', 'at Graphics House or client support,'],
    ['<h2 class="col-h2">Three specialist companies. One umbrella.</h2>', '<h2 class="col-h2">One brand. Clear roles.</h2>'],
    ['. Each company has a clear role: marketing and campaigns, visual launch and experience, then spatial execution. Browse the group sites to see where your craft may be called in.',
     '. The roles are clear: Graphics House leads visual launch and on-site execution, and Bees Motion is the marketing arm of Graphics House. Browse the sites to see where your craft may be called in.'],
    ['<span>The umbrella behind complementary specialist companies.</span>', '<span>The umbrella Graphics House belongs to.</span>'],
    ['<span>Visual launch: archviz, maquettes, CGI, and sales experiences.</span>', '<span>Visual launch and on-site execution: archviz, maquettes, CGI, sales galleries, and sales experiences.</span>'],
    ['<span>Digital marketing and creative production that moves the market.</span>', '<span>The marketing arm of Graphics House: digital marketing, creative production, and campaigns.</span>'],
    [TURRIVA_CARD, ''],
  ],
};

let total = 0;
for (const [file, pairs] of Object.entries(EDITS)) {
  const f = path.join(ROOT, file);
  if (!fs.existsSync(f)) { console.log(`missing ${file}`); continue; }
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  let n = 0;
  for (const [from, to] of pairs) {
    if (from instanceof RegExp ? from.test(s) : s.includes(from)) {
      s = from instanceof RegExp ? s.replace(from, to) : s.split(from).join(to);
      n++;
    }
  }
  if (s !== before) {
    if (!DRY) fs.writeFileSync(f, s);
    total += n;
    console.log(`${DRY ? '[dry-run] ' : ''}${file}: ${n} edits`);
  }
}
console.log(`${DRY ? '[dry-run] ' : ''}edits=${total}`);

// Three group cards now (Tasami, Graphics House, Bees Motion): 3 columns from 700px.
const GRID_CSS = '<style id="col-group-3">@media (min-width:700px){.col-group-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}</style>\n</head>';
for (const file of ['collaborators.html', 'collaborators-en.html']) {
  const f = path.join(ROOT, file);
  if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes('id="col-group-3"') || !s.includes('</head>')) continue;
  if (!DRY) fs.writeFileSync(f, s.replace('</head>', GRID_CSS));
  console.log(`${DRY ? '[dry-run] ' : ''}${file}: grid 3 columns`);
}
