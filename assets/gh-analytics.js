(function () {
  'use strict';

  var META_PIXEL_ID = '3188605111224081';
  var isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

  if (!isLocal && META_PIXEL_ID) {
    try {
      if (!window.fbq) {
        !(function (f, b, e, v, n, t, s) {
          if (f.fbq) return;
          n = f.fbq = function () {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
          };
          if (!f._fbq) f._fbq = n;
          n.push = n;
          n.loaded = true;
          n.version = '2.0';
          n.queue = [];
          t = b.createElement(e);
          t.async = true;
          t.src = v;
          s = b.getElementsByTagName(e)[0];
          if (s && s.parentNode) s.parentNode.insertBefore(t, s);
          else (b.head || b.documentElement).appendChild(t);
        })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      }
      if (!window.__ghMetaInit) {
        window.__ghMetaInit = true;
        window.fbq('init', META_PIXEL_ID);
        window.fbq('track', 'PageView');
      }
      if (!window.__ghMetaWaBound) {
        window.__ghMetaWaBound = true;
        document.addEventListener('click', function (e) {
          var el = e.target && e.target.closest ? e.target.closest('a[href*="wa.me"], a[href*="whatsapp"]') : null;
          if (!el || typeof window.fbq !== 'function') return;
          window.fbq('track', 'Contact', { content_name: location.pathname || '/' });
        });
      }
    } catch (_) {}
  }

  window.ghTrack = function (eventName, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {});
    }
    if (typeof window.fbq === 'function') {
      try {
        if (/generate_lead|form_submit|quote_submit/i.test(String(eventName || ''))) {
          window.fbq('track', 'Lead', { content_name: (params && (params.service || params.form_name)) || location.pathname });
        }
      } catch (_) {}
    }
  };
})();
