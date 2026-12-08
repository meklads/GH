#!/usr/bin/env node
// INBOX 30 (c): services/galleries, locations/riyadh, solutions/project-launch-oman
// (pages + their generator sources). Replace, not delete. Idempotent; no build.
// services/branding (Turriva identity showcase) is intentionally left for an owner decision.
//   node scripts/patch-services-turriva.mjs [--dry-run]
import fs from 'node:fs';
const DRY = process.argv.includes('--dry-run');
const TURRIVA_LINK_AR = '<a href="https://turriva.com" target="_blank" rel="noopener noreferrer">توريفا</a>';
const TURRIVA_LINK_EN = '<a href="https://turriva.com" target="_blank" rel="noopener noreferrer">Turriva</a>';
const BEES_AR = '<a href="https://beesmotion.com/propmotion/?lang=ar" target="_blank" rel="noopener noreferrer">Bees Motion</a>';
const BEES_EN = '<a href="https://beesmotion.com/propmotion/?lang=en" target="_blank" rel="noopener noreferrer">Bees Motion</a>';
const PLAN = {
  'services/galleries.html': [
    ['ويُنفَّذ المشروع ميدانيًا عبر توريفا، الذراع التنفيذية لمجموعة تسامي في المعارض وصالات البيع.', 'ويُنفَّذ المشروع ميدانيًا عبر Graphics House في المعارض وصالات البيع.']],
  'services/galleries-en.html': [
    ['and the project is delivered on site through Turriva: Tasami Group’s executive arm for exhibitions and sales galleries.', 'and the project is delivered on site through Graphics House for exhibitions and sales galleries.']],
  'scripts/build-galleries-service.mjs': [
    ['ويُنفَّذ المشروع ميدانيًا عبر توريفا، الذراع التنفيذية لمجموعة تسامي في المعارض وصالات البيع.', 'ويُنفَّذ المشروع ميدانيًا عبر Graphics House في المعارض وصالات البيع.'],
    ['and the project is delivered on site through Turriva — Tasami Group’s executive arm for exhibitions and sales galleries.', 'and the project is delivered on site through Graphics House for exhibitions and sales galleries.'],
    ['is additional via Turriva design-and-build.', 'is additional (design-and-build).']],
  'locations/riyadh.html': [
    [`نتعاون مع <a href="https://turriva.com" target="_blank" rel="noopener noreferrer">Turriva</a> على تخطيط الحملة والمحتوى.`, `نتعاون مع ${BEES_AR}، الذراع التسويقي لـGraphics House، على تخطيط الحملة والمحتوى.`]],
  'locations/riyadh-en.html': [
    [`we collaborate with ${TURRIVA_LINK_EN} on planning and content.`, `we collaborate with ${BEES_EN}, the marketing arm of Graphics House, on planning and content.`]],
  'locations/data/riyadh.json': [
    ['نتعاون مع [Turriva](https://turriva.com) على تخطيط الحملة والمحتوى.', 'نتعاون مع [Bees Motion](https://beesmotion.com/propmotion/?lang=ar)، الذراع التسويقي لـGraphics House، على تخطيط الحملة والمحتوى.'],
    ['we collaborate with [Turriva](https://turriva.com) on planning and content.', 'we collaborate with [Bees Motion](https://beesmotion.com/propmotion/?lang=en), the marketing arm of Graphics House, on planning and content.']],
  'solutions/project-launch-oman.html': [
    [`تشطيب الصالة يمكن مواءمته مع ${TURRIVA_LINK_AR} بعد قفل المواصفات`, 'تشطيب الصالة يمكن مواءمته مع التنفيذ الميداني عبر Graphics House بعد قفل المواصفات']],
  'solutions/project-launch-oman-en.html': [
    [`Gallery finishes can align with ${TURRIVA_LINK_EN} when specs lock`, 'Gallery finishes can align with on-site execution via Graphics House when specs lock']],
  'scripts/build-project-launch-oman.mjs': [
    [`تشطيب الصالة يمكن مواءمته مع ${TURRIVA_LINK_AR} بعد قفل المواصفات`, 'تشطيب الصالة يمكن مواءمته مع التنفيذ الميداني عبر Graphics House بعد قفل المواصفات'],
    [`Gallery finishes can align with ${TURRIVA_LINK_EN} when specs lock`, 'Gallery finishes can align with on-site execution via Graphics House when specs lock']],
};
let total = 0;
for (const [f, pairs] of Object.entries(PLAN)) {
  let s = fs.readFileSync(f, 'utf8'); const b = s; let n = 0;
  for (const [x, y] of pairs) { const k = s.split(x).length - 1; n += k; s = s.split(x).join(y); }
  total += n; console.log(`${f}: ${n}`);
  if (s !== b && !DRY) fs.writeFileSync(f, s);
}
console.log(`${DRY ? '[dry-run] ' : ''}replacements=${total}`);
