#!/usr/bin/env node
/**
 * Services store: renders shop.html (AR) and shop-en.html (EN) from data/services-store.json
 * plus the canonical header/footer/float partials. Touches ONLY these two files.
 * Run: node scripts/build-services-store.mjs   (never the full `npm run build`)
 * Preview phase: pages are noindex and out of the sitemap. Flip ROBOTS below at publish.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { renderPartial } from './layout-partials.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROBOTS = 'index,follow'; // published (owner approval)
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/services-store.json'), 'utf8'));
const WA = '966502786513';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n, en) => Number(n).toLocaleString('en-US');

const T = {
  ar: {
    file: 'shop.html', alt: 'shop-en.html', dir: 'rtl', page: 'services_store_ar',
    title: 'متجر الخدمات | Graphics House',
    desc: 'كل خدمات Graphics House في صفحة واحدة: المجسمات الذكية وأفلام CGI والعروض التفاعلية وصالات البيع، وخدمات سريعة لأعمالك بمدد وأسعار تقديرية. عرض خلال 24 ساعة.',
    kicker: 'متجر الخدمات',
    h1: 'من التصور المعماري والأفلام السينمائية إلى <u>التجارب التفاعلية</u> والخدمات العملية للأعمال.',
    sub: 'الخدمات الكبرى لإطلاق مشروعك، وخدمات سريعة بنطاق واضح، من فريق Graphics House.',
    explore: 'استكشف خدماتنا', discuss: 'ناقش مشروعك', quickLink: 'خدمات سريعة لأعمالك',
    digital: 'تبحث عن القوالب والدورات ومكتبة المواد؟ <a href="digital-products.html" data-cta="digital-products">المنتجات الرقمية</a>',
    heroAlt: 'نسيم الحرم في مكة المكرمة: منظور جوي CGI للمشروع', heroCap: 'من أعمالنا: نسيم الحرم، الراجحي · مكة المكرمة',
    idxLabel: 'أقسام الصفحة',
    majorK: 'الخدمات الكبرى', majorH: 'أربع خدمات لإطلاق مشروعك', majorP: 'نطاق كل مشروع يختلف، لذلك يصلك عرض سعر بعد فهم مشروعك.',
    quote: 'اطلب عرض سعر', details: 'التفاصيل',
    quickK: 'خدمات سريعة', gDesign: 'تصميم وعروض', gGrowth: 'نمو ومبيعات', quickH: 'خدمات سريعة بنطاق واضح', quickP: 'ست خدمات محددة المخرجات، تبدأ بسرعة وتناسب احتياجًا واحدًا.',
    from: 'ابتداءً من', askQuote: 'اطلب عرضًا', durNote: 'تقديرية', request: 'اطلب الخدمة', pdf: 'حمّل PDF',
    attr: 'الذراع التسويقي لـGraphics House',
    up: 'مشروعك يحتاج إطلاقًا كاملًا؟', upLink: 'الباقات', pkg: 'Packages.html',
    foot1: 'المدد تقديرية، تُؤكد بعد مراجعة المتطلبات.', foot2: 'الأسعار تقديرية وتُؤكد في عرض خلال 24 ساعة.',
    bandH: 'احصل على عرض خلال 24 ساعة', bandP: 'اختر الخدمة وأرسل بياناتك، ونرد عليك خلال 24 ساعة.', bandWa: 'أو راسلنا على واتساب',
    waMsg: 'السلام عليكم Graphics House، أرغب في الاستفسار عن خدماتكم.',
    dlgH: 'اطلب الخدمة', dlgSub: 'أرسل طلبك ونرد خلال 24 ساعة، ثم نكمل معك على واتساب.',
    fSvc: 'الخدمة', fName: 'الاسم', fPhone: 'الجوال / واتساب', fCo: 'الشركة / الجهة', fNotes: 'ملاحظات مختصرة', general: 'استفسار عام',
    send: 'أرسل الطلب', close: 'إغلاق', req: 'مطلوب',
    privacy: 'بإرسال النموذج توافق على <a href="privacy-policy.html" target="_blank" rel="noopener">سياسة الخصوصية</a>. نستخدم بياناتك للرد على طلبك فقط.',
    doneH: 'وصلنا طلبك', doneP: 'نرد خلال 24 ساعة. أكمل الآن على واتساب برسالة جاهزة.', doneWa: 'أكمل على واتساب',
    crumbs: ['الرئيسية', 'متجر الخدمات'], home: 'index-ar.html',
  },
  en: {
    file: 'shop-en.html', alt: 'shop.html', dir: 'ltr', page: 'services_store_en',
    title: 'Services Store | Graphics House',
    desc: 'All Graphics House services on one page: smart maquettes, CGI films, interactive experiences and sales galleries, plus quick business services with estimated timelines and prices. A quote within 24 hours.',
    kicker: 'Services store',
    h1: 'Visual Experiences. <u>Business Solutions.</u>',
    sub: 'Major services to launch your project, and quick services with a clear scope, from the Graphics House team.',
    explore: 'Explore our services', discuss: 'Discuss your project', quickLink: 'Quick services for your business',
    digital: '',
    heroAlt: 'Naseem Al Haram in Makkah: CGI aerial view of the project', heroCap: 'Our work: Naseem Al Haram, Al Rajhi · Makkah',
    idxLabel: 'On this page',
    majorK: 'Major services', majorH: 'Four services to launch your project', majorP: 'Every project has its own scope, so you receive a quote once we understand yours.',
    quote: 'Request a quote', details: 'Details',
    quickK: 'Quick services', gDesign: 'Design and presentations', gGrowth: 'Growth and sales', quickH: 'Quick services with a clear scope', quickP: 'Six services with defined deliverables that start fast and fit a single need.',
    from: 'From', askQuote: 'Request a quote', durNote: 'estimated', request: 'Request this service', pdf: 'Download PDF',
    attr: 'The marketing arm of Graphics House',
    up: 'Need a full project launch?', upLink: 'Packages', pkg: 'Packages-en.html',
    foot1: 'Timelines are estimates, confirmed after reviewing your requirements.', foot2: 'Prices are estimates and are confirmed in a quote within 24 hours.',
    bandH: 'Get a quote within 24 hours', bandP: 'Choose a service and send your details. We reply within 24 hours.', bandWa: 'Or message us on WhatsApp',
    waMsg: 'Hello Graphics House, I would like to ask about your services.',
    dlgH: 'Request a service', dlgSub: 'Send your request and we reply within 24 hours, then continue with you on WhatsApp.',
    fSvc: 'Service', fName: 'Name', fPhone: 'Mobile / WhatsApp', fCo: 'Company', fNotes: 'Short notes', general: 'General enquiry',
    send: 'Send request', close: 'Close', req: 'required',
    privacy: 'By sending this form you agree to the <a href="privacy-policy-en.html" target="_blank" rel="noopener">privacy policy</a>. We use your details only to reply to your request.',
    doneH: 'Request received', doneP: 'We reply within 24 hours. Continue now on WhatsApp with a ready message.', doneWa: 'Continue on WhatsApp',
    crumbs: ['Home', 'Services store'], home: '',
  },
};

const ARROW = '<span class="ss-arrow" aria-hidden="true">&rarr;</span>';

function img(im, L, { eager = false, sizes } = {}) {
  const w1 = im.w, h1 = im.h;
  const small = parseInt((im.src.match(/-(\d+)\.webp$/) || [])[1] || '1200', 10);
  const big = parseInt((im.src2x.match(/-(\d+)\.webp$/) || [])[1] || '2400', 10);
  return `<img src="${esc(im.src)}" srcset="${esc(im.src)} ${small}w, ${esc(im.src2x)} ${big}w" sizes="${sizes || '(min-width: 900px) 50vw, 100vw'}" width="${w1}" height="${h1}" alt="${esc(im.alt[L])}" ${eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>`;
}

function render(L) {
  const t = T[L];
  const en = L === 'en';
  const major = data.services.filter((s) => s.section === 'major' && s.visible).sort((a, b) => a.order - b.order);
  const quick = data.services.filter((s) => s.section === 'quick' && s.visible).sort((a, b) => a.order - b.order);
  const cur = data.currency[L];
  const waHref = `https://wa.me/${WA}?text=${encodeURIComponent(t.waMsg)}`;
  const url = `https://3dgraphicshouse.com/${t.file}`;

  const majorHtml = major.map((s) => `
      <article class="ss-mcard rv" id="svc-${s.id}">
        <div class="ss-mcard__img">${img(s.image, L)}</div>
        <div class="ss-mcard__body">
          <p class="ss-mcard__cap"><span class="ss-dot" aria-hidden="true"></span>${esc(s.image.caption[L])}</p>
          <h3>${esc(s.name[L])}</h3>
          <p>${esc(s.desc[L])}</p>
          <div class="ss-mcard__cta">
            <a class="ss-btn ss-btn--ink ss-btn--sm" href="#request" data-ss-open="${s.id}" data-cta="major-quote-${s.id}">${t.quote}</a>
            <a class="ss-btn ss-btn--line ss-btn--sm" href="${s.href[L]}" data-cta="major-details-${s.id}">${t.details} ${ARROW}</a>
          </div>
        </div>
      </article>`).join('');

  const quickCards = quick.map((s, i) => {
    const price = s.price_mode === 'from' && s.price
      ? `<p class="ss-qcard__price"><small>${t.from}</small>${fmt(s.price)} ${cur}</p>`
      : `<p class="ss-qcard__price ss-qcard__price--quote">${t.askQuote}</p>`;
    const dur = s.duration ? `<p class="ss-qcard__dur">${esc(s.duration[L])} (${t.durNote})</p>` : '';
    const note = s.note ? `<p class="ss-qcard__note">${esc(s.note[L])}</p>` : '';
    const attr = s.attribution ? `<p class="ss-qcard__attr">${t.attr}</p>` : '';
    const pdf = s.pdf
      ? `<a class="ss-btn ss-btn--line ss-btn--sm" href="${esc(s.pdf)}" download data-cta="quick-pdf-${s.id}">${t.pdf}</a>`
      : `<a class="ss-btn ss-btn--line ss-btn--sm" hidden data-pdf-slot="${s.id}">${t.pdf}</a>`;
    const html = `
      <article class="ss-qcard rv" id="q-${s.id}">${s.image ? `
        <figure class="ss-qcard__img">${img(s.image, L, { sizes: '(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 100vw' })}<figcaption>${esc(s.image.caption[L])}</figcaption></figure>` : ''}
        <div class="ss-qcard__top"><span class="ss-qcard__num">${String(i + 1).padStart(2, '0')}</span><span class="ss-qcard__name">${esc(s.name[L])}</span></div>
        <h3>${esc(s.title[L])}</h3>
        <ul>${s.outputs[L].map((o) => `<li><span class="ss-dot" aria-hidden="true"></span>${esc(o)}</li>`).join('')}</ul>
        <div class="ss-qcard__meta">${price}${dur}${note}${attr}</div>
        <div class="ss-qcard__cta">
          <a class="ss-btn ss-btn--ink ss-btn--sm" href="#request" data-ss-open="${s.id}" data-cta="quick-request-${s.id}">${t.request}</a>
          ${pdf}
        </div>
        <p class="ss-qcard__up">${t.up} <a href="${t.pkg}" data-cta="quick-upgrade-${s.id}">${t.upLink} ${ARROW}</a></p>
      </article>`;
    return { g: s.group || 'design', html };
  });

  const qGroup = (g, title) => `<div class="ss-qgroup"><h3 class="ss-qgroup__t">${title}</h3><div class="ss-qgrid">${quickCards.filter((c) => c.g === g).map((c) => c.html).join('')}</div></div>`;
  const quickHtml = qGroup('design', t.gDesign) + qGroup('growth', t.gGrowth);

  const options = [...major, ...quick].map((s) => `<option value="${s.id}">${esc(s.name[L])}</option>`).join('')
    + `<option value="general">${t.general}</option>`;

  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.crumbs[0], item: `https://3dgraphicshouse.com/${t.home}` },
      { '@type': 'ListItem', position: 2, name: t.crumbs[1], item: url },
    ],
  };

  return `<!DOCTYPE html>
<html dir="${t.dir}" lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Preview phase: noindex and out of sitemap. TODO-PUBLISH: index,follow + sitemap (scripts/build-services-store.mjs ROBOTS). -->
<meta name="robots" content="${ROBOTS}">
<title>${t.title}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ar" href="https://3dgraphicshouse.com/shop.html">
<link rel="alternate" hreflang="en" href="https://3dgraphicshouse.com/shop-en.html">
<link rel="alternate" hreflang="x-default" href="https://3dgraphicshouse.com/shop-en.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Graphics House">
<meta property="og:locale" content="${en ? 'en_US' : 'ar_SA'}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://3dgraphicshouse.com/assets/lp-v3/naseem-aerial-1200.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="assets/favicon/favicon-32.png">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="assets/gh-forms-config.js?v=2"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y67JVE898Z"></script>
<script>if(location.hostname==='localhost'||location.hostname==='127.0.0.1'){window['ga-disable-G-NKM4H1FFBL']=true;window['ga-disable-G-Y67JVE898Z']=true;}window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','G-Y67JVE898Z');gtag('config','G-NKM4H1FFBL');</script>
<script src="assets/gh-analytics.js?v=3"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL@20..48,100..700,0..1&icon_names=arrow_forward,close,event,expand_more,menu,open_in_new&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="assets/lp-v3/naseem-aerial-1200.webp" imagesrcset="assets/lp-v3/naseem-aerial-1200.webp 1200w, assets/lp-v3/naseem-aerial-2400.webp 2400w" imagesizes="(min-width: 960px) 48vw, 100vw">
<link rel="stylesheet" href="assets/tailwind.min.css?v=1">
<link rel="stylesheet" href="assets/gh-site-enhancements.css?v=50">
<link rel="stylesheet" href="assets/gh-tokens.css?v=2">
<link rel="stylesheet" href="assets/gh-float-widgets.css?v=16">
${en ? '' : '<link rel="stylesheet" href="assets/gh-ar-typography.css?v=7">\n'}<link rel="stylesheet" href="assets/site-header.css?v=70" data-gh-header-css="1">
<link rel="stylesheet" href="assets/gh-footer-lock.css?v=5" data-gh-footer-lock="1">
<link rel="stylesheet" href="assets/services-store.css?v=4">
<script defer src="assets/site-header.js?v=12"></script>
<script defer src="assets/lang-switch.js?v=2"></script>
<script defer src="assets/gh-cta-track.js?v=1"></script>
<script defer src="assets/services-store.js?v=2"></script>
</head>
<body class="ss-page" data-page="${t.page}">
${renderPartial(en ? 'header-en.html' : 'header-ar.html', 0, en)}
<main id="main-content" class="ss">
  <section class="ss-hero" aria-labelledby="ss-h1">
    <div class="ss-wrap ss-hero__grid">
      <div>
        <p class="ss-k">${t.kicker}</p>
        <h1 id="ss-h1">${t.h1}</h1>
        <p class="ss-hero__sub">${t.sub}</p>
        <div class="ss-hero__cta">
          <a class="ss-btn ss-btn--ink" href="#major" data-cta="hero-explore">${t.explore}</a>
          <a class="ss-btn ss-btn--line" href="#request" data-ss-open="general" data-cta="hero-discuss">${t.discuss}</a>
        </div>
        <p class="ss-hero__quick"><a class="ss-link" href="#quick" data-cta="hero-quick">${t.quickLink} ${ARROW}</a></p>
      </div>
      <figure class="ss-hero__media" style="margin:0">
        <img src="assets/lp-v3/naseem-aerial-1200.webp" srcset="assets/lp-v3/naseem-aerial-1200.webp 1200w, assets/lp-v3/naseem-aerial-2400.webp 2400w" sizes="(min-width: 960px) 48vw, 100vw" width="1200" height="675" alt="${esc(t.heroAlt)}" fetchpriority="high" decoding="async">
        <figcaption class="ss-cap"><span class="ss-dot" aria-hidden="true"></span>${esc(t.heroCap)}</figcaption>
      </figure>
    </div>
    <nav class="ss-wrap" aria-label="${t.idxLabel}">
      <ul class="ss-index">${major.map((s) => `<li><a href="#svc-${s.id}">${esc(s.name[L])}</a></li>`).join('')}<li><a href="#quick">${t.quickK}</a></li></ul>
    </nav>
  </section>

  <section class="ss-sec" id="major" aria-labelledby="ss-major-h">
    <div class="ss-wrap">
      <header class="ss-sec__head"><p class="ss-k">${t.majorK}</p><h2 id="ss-major-h">${t.majorH}</h2><p>${t.majorP}</p></header>
      <div class="ss-major">${majorHtml}
      </div>
    </div>
  </section>

  <section class="ss-sec ss-quick" id="quick" aria-labelledby="ss-quick-h">
    <div class="ss-wrap">
      <header class="ss-sec__head"><p class="ss-k">${t.quickK}</p><h2 id="ss-quick-h">${t.quickH}</h2><p>${t.quickP}</p></header>
      ${quickHtml}
      <div class="ss-qfoot"><p>${t.foot1}</p><p>${t.foot2}</p>${t.digital ? `<p class="ss-digital">${t.digital}</p>` : ''}</div>
    </div>
  </section>

  <section class="ss-band" id="request" aria-labelledby="ss-band-h">
    <div class="ss-wrap">
      <div class="ss-band__box rv">
        <h2 id="ss-band-h">${t.bandH}</h2>
        <p>${t.bandP}</p>
        <div class="ss-band__cta">
          <a class="ss-btn ss-btn--ink" href="#request" data-ss-open="general" data-cta="band-primary">${t.bandH}</a>
          <a class="ss-link" href="${waHref}" target="_blank" rel="noopener" data-cta="band-whatsapp">${t.bandWa}</a>
        </div>
      </div>
    </div>
  </section>
</main>

<dialog class="ss-dlg" id="ssDlg" aria-labelledby="ssDlgH" dir="${t.dir}">
  <div class="ss-dlg__in">
    <button type="button" class="ss-dlg__x" data-ss-close aria-label="${t.close}">&times;</button>
    <h2 id="ssDlgH">${t.dlgH}</h2>
    <p class="ss-dlg__sub">${t.dlgSub}</p>
    <form class="ss-f" id="ssForm" novalidate>
      <label for="ssSvc">${t.fSvc}<select id="ssSvc" name="service">${options}</select></label>
      <label for="ssName">${t.fName} <i aria-label="${t.req}">*</i><input id="ssName" name="name" autocomplete="name" required></label>
      <label for="ssPhone">${t.fPhone} <i aria-label="${t.req}">*</i><input id="ssPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required dir="ltr"></label>
      <label for="ssCo">${t.fCo}<input id="ssCo" name="company" autocomplete="organization"></label>
      <label for="ssNotes">${t.fNotes}<textarea id="ssNotes" name="notes" rows="3"></textarea></label>
      <div class="hp" aria-hidden="true"><label>Leave blank<input type="text" name="botcheck" tabindex="-1" autocomplete="off"></label></div>
      <div id="ssTs"></div>
      <p class="ss-fb" id="ssFb" role="status" aria-live="polite"></p>
      <button class="ss-btn ss-btn--ink" type="submit" id="ssSubmit" data-cta="store-form-submit">${t.send}</button>
      <p class="ss-fnote">${t.privacy}</p>
    </form>
    <div class="ss-done" role="status" aria-live="polite">
      <h3>${t.doneH}</h3>
      <p>${t.doneP}</p>
      <a class="ss-btn ss-btn--ink" id="ssWa" href="${waHref}" target="_blank" rel="noopener" data-cta="store-done-whatsapp">${t.doneWa}</a>
    </div>
  </div>
</dialog>

${renderPartial(en ? 'footer-en.html' : 'footer-ar.html', 0, en)}
<script defer src="assets/gh-float-widgets.js?v=15"></script>
${renderPartial(en ? 'float-widgets-en.html' : 'float-widgets-ar.html', 0, en)}
</body>
</html>
`;
}

const only = process.argv[2];
for (const L of ['ar', 'en']) {
  if (only && only !== L) continue;
  fs.writeFileSync(path.join(ROOT, T[L].file), render(L));
  console.log('wrote', T[L].file);
}
