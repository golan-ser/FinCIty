/* FinCity — Google Analytics 4 + Consent Mode v2 + cookie consent banner.
   Analytics storage is denied until the visitor clicks «מאשר». Advertising consent is always denied. */
(function () {
  'use strict';
  var GA_ID = 'G-H2HET8RFR8';
  var KEY = 'fincity_cookie_consent';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  function readChoice() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function saveChoice(v) {
    try { window.localStorage.setItem(KEY, v); } catch (e) {}
  }

  var choice = readChoice();
  if (choice === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
  }

  // Load Google tag
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);

  gtag('js', new Date());
  gtag('config', GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  function showBanner() {
    if (document.getElementById('fc-cookie-banner')) return;
    var css = document.createElement('style');
    css.textContent =
      '#fc-cookie-banner{position:fixed;inset-inline:12px;bottom:12px;z-index:1000;max-width:880px;margin-inline:auto;direction:rtl;text-align:right;' +
      "font-family:'Heebo',sans-serif;color:#eef4ff;background:linear-gradient(160deg,rgba(20,42,74,.96),rgba(10,25,47,.96));" +
      'border:1px solid rgba(125,178,255,.18);border-radius:16px;box-shadow:0 20px 50px -20px rgba(0,0,0,.7);' +
      'padding:14px 18px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}' +
      '#fc-cookie-banner p{margin:0;flex:1 1 320px;font-size:14px;line-height:1.6;color:#a9bbdb}' +
      '#fc-cookie-banner a{color:#7dd3fc;text-decoration:underline;text-underline-offset:3px}' +
      '#fc-cookie-banner .fc-cookie-actions{display:flex;gap:8px;flex:0 0 auto}' +
      '#fc-cookie-banner button{font:inherit;font-size:14px;font-weight:800;cursor:pointer;border-radius:12px;padding:9px 18px;min-height:40px;transition:border-color .2s,background .2s}' +
      '#fc-cookie-banner .fc-cookie-accept{background:linear-gradient(90deg,#0ea5e9,#22d3ee);color:#031425;border:1px solid transparent}' +
      '#fc-cookie-banner .fc-cookie-decline{background:rgba(148,178,219,.06);color:#eef4ff;border:1px solid rgba(125,178,255,.2)}' +
      '#fc-cookie-banner .fc-cookie-decline:hover{border-color:rgba(56,189,248,.35)}' +
      '#fc-cookie-banner button:focus-visible,#fc-cookie-banner a:focus-visible{outline:3px solid #7dd3fc;outline-offset:2px}' +
      '@media (max-width:560px){#fc-cookie-banner{inset-inline:8px;bottom:8px;padding:12px 14px;gap:10px}' +
      '#fc-cookie-banner p{flex-basis:100%;font-size:13px}#fc-cookie-banner .fc-cookie-actions{width:100%}#fc-cookie-banner button{flex:1 1 0}}';
    document.head.appendChild(css);

    var b = document.createElement('div');
    b.id = 'fc-cookie-banner';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'הודעת עוגיות');
    b.setAttribute('aria-describedby', 'fc-cookie-text');
    b.innerHTML =
      '<p id="fc-cookie-text">אנחנו משתמשים בעוגיות סטטיסטיקה כדי לשפר את האתר. <a href="/privacy/#p-5">מדיניות הפרטיות</a></p>' +
      '<div class="fc-cookie-actions">' +
      '<button type="button" class="fc-cookie-accept">מאשר</button>' +
      '<button type="button" class="fc-cookie-decline">לא, תודה</button>' +
      '</div>';
    document.body.appendChild(b);

    function close() { if (b.parentNode) b.parentNode.removeChild(b); }
    b.querySelector('.fc-cookie-accept').addEventListener('click', function () {
      saveChoice('granted');
      gtag('consent', 'update', { analytics_storage: 'granted' });
      close();
    });
    b.querySelector('.fc-cookie-decline').addEventListener('click', function () {
      saveChoice('denied');
      close();
    });
  }

  if (choice !== 'granted' && choice !== 'denied') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner);
    } else {
      showBanner();
    }
  }
})();
