/* Services store (shop.html / shop-en.html): reveal, request dialog, worker submit (intent=store, service=<id>), then WhatsApp with a ready message. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  var F = window.GH_FORMS || {};
  var KEY = (window.GH_QUOTE_FORM || {}).turnstileSiteKey || F.turnstileSiteKey || '';
  var WA = '966502786513';
  var PAGE = document.body.getAttribute('data-page') || 'services_store';
  var q = new URLSearchParams(location.search);

  function track(n, p) {
    try { if (window.ghTrack) window.ghTrack(n, p); else if (window.gtag) window.gtag('event', n, p); } catch (e) {}
  }

  /* calm reveal; ?static shows everything at once (print, screenshots) */
  var calm = q.has('static') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.ss .rv').forEach(function (el) { io.observe(el); });
  }

  var M = EN
    ? { fill: 'Please enter your name and a valid mobile number.', sec: 'Please complete the security check.', sending: 'Sending…', fail: 'Could not send. You can still continue on WhatsApp.', hi: 'Hello Graphics House, I would like to request:', name: 'Name', co: 'Company', notes: 'Notes', general: 'General enquiry' }
    : { fill: 'يرجى إدخال الاسم ورقم جوال صحيح.', sec: 'يرجى إكمال التحقق الأمني.', sending: 'جارٍ الإرسال…', fail: 'تعذّر الإرسال. يمكنك المتابعة عبر واتساب.', hi: 'السلام عليكم Graphics House، أرغب في طلب:', name: 'الاسم', co: 'الشركة', notes: 'ملاحظات', general: 'استفسار عام' };

  var dlg = document.getElementById('ssDlg');
  var form = document.getElementById('ssForm');
  if (!dlg || !form) return;
  var sel = form.elements.service;
  var fb = document.getElementById('ssFb');
  var sb = document.getElementById('ssSubmit');
  var waBtn = document.getElementById('ssWa');
  var ts = document.getElementById('ssTs');
  var label = sb.textContent;
  var wid = null, tsLoaded = false, lastFocus = null;

  function svcName(id) {
    var o = sel.querySelector('option[value="' + id + '"]');
    return o ? o.textContent : M.general;
  }
  function waText(d) {
    var t = M.hi + ' ' + svcName(d.service);
    if (d.name) t += '\n' + M.name + ': ' + d.name;
    if (d.company) t += '\n' + M.co + ': ' + d.company;
    if (d.notes) t += '\n' + M.notes + ': ' + d.notes;
    return t;
  }
  function waUrl(d) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(waText(d)); }

  function loadTs() {
    if (tsLoaded || !KEY || !ts) return;
    tsLoaded = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = function () {
      try { if (window.turnstile) wid = window.turnstile.render(ts, { sitekey: KEY, theme: 'light', language: EN ? 'en' : 'ar' }); } catch (e) {}
    };
    document.head.appendChild(s);
  }

  function open(id) {
    lastFocus = document.activeElement;
    dlg.classList.remove('is-done');
    fb.className = 'ss-fb'; fb.textContent = '';
    if (id && sel.querySelector('option[value="' + id + '"]')) sel.value = id;
    document.documentElement.classList.add('ss-lock');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    loadTs();
    var n = form.elements.name; if (n) n.focus();
    track('store_request_open', { page: PAGE, service: sel.value });
  }
  function close() {
    if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    document.documentElement.classList.remove('ss-lock');
  }
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('ss-lock'); if (lastFocus && lastFocus.focus) lastFocus.focus(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  document.querySelectorAll('[data-ss-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.querySelectorAll('[data-ss-open]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); open(b.getAttribute('data-ss-open')); });
  });
  if (q.get('service')) {
    var pre = q.get('service');
    if (sel.querySelector('option[value="' + pre + '"]')) sel.value = pre;
  }
  document.querySelectorAll('a[href*="wa.me"]').forEach(function (a) {
    a.addEventListener('click', function () { track('click_whatsapp', { page: PAGE, cta: a.getAttribute('data-cta') || 'whatsapp' }); });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (form.elements.botcheck.value.trim()) return;
    var v = function (n) { return form.elements[n] ? String(form.elements[n].value || '').trim() : ''; };
    var d = { service: v('service') || 'general', name: v('name'), phone: v('phone'), company: v('company'), notes: v('notes') };
    if (!d.name || d.phone.replace(/\D/g, '').length < 8) { fb.className = 'ss-fb err'; fb.textContent = M.fill; return; }
    var tok = '';
    try { tok = KEY && wid !== null && window.turnstile ? (window.turnstile.getResponse(wid) || '') : ''; } catch (e) {}
    if (KEY && wid !== null && !tok) { fb.className = 'ss-fb err'; fb.textContent = M.sec; return; }
    sb.disabled = true; sb.textContent = M.sending; fb.className = 'ss-fb'; fb.textContent = '';
    var wa = waUrl(d);
    var payload = {
      subject: 'Graphics House: ' + (EN ? 'Services store request' : 'طلب من متجر الخدمات') + ' (' + d.service + ')',
      from_name: 'Services store ' + (EN ? 'EN' : 'AR'),
      intent: 'store',
      service: d.service,
      service_name: svcName(d.service),
      name: d.name, phone: d.phone, company: d.company,
      message: waText(d),
      page: location.origin + location.pathname + '?intent=store&service=' + encodeURIComponent(d.service),
      source: 'store',
      language: EN ? 'en' : 'ar',
      botcheck: ''
    };
    if (tok) payload['cf-turnstile-response'] = tok;
    waBtn.href = wa;
    fetch(F.formEndpoint || 'https://3dgraphicshouse.com/api/form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!(res && res.success)) throw new Error('x');
        track('generate_lead', { form_name: 'services_store', service: d.service, lang: EN ? 'en' : 'ar' });
        dlg.classList.add('is-done');
        var w = null;
        try { w = window.open(wa, '_blank', 'noopener'); } catch (e) {}
        waBtn.focus();
        return w;
      })
      .catch(function () {
        fb.className = 'ss-fb err'; fb.innerHTML = '';
        fb.appendChild(document.createTextNode(M.fail + ' '));
        var a = document.createElement('a'); a.href = wa; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'WhatsApp'; a.className = 'ss-link';
        fb.appendChild(a);
        if (wid !== null && window.turnstile) { try { window.turnstile.reset(wid); } catch (e) {} }
      })
      .then(function () { sb.disabled = false; sb.textContent = label; });
  });
})();
