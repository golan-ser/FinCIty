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
      '#fc-cookie-banner{position:fixed;inset-inline:12px;bottom:12px;z-index:1000;width:max-content;max-width:calc(100% - 24px);margin-inline:auto;direction:rtl;text-align:right;' +
      "font-family:'Heebo',sans-serif;color:#eef4ff;background:rgba(13,30,54,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);" +
      'border:1px solid rgba(125,178,255,.16);border-radius:999px;box-shadow:0 6px 20px -10px rgba(0,0,0,.55);' +
      'padding:7px 8px 7px 8px;padding-inline-start:18px;display:flex;align-items:center;gap:14px;flex-wrap:nowrap}' +
      '#fc-cookie-banner p{margin:0;flex:0 1 auto;font-size:13px;line-height:1.4;color:#b8c7e0;white-space:nowrap}' +
      '#fc-cookie-banner a{color:#7dd3fc;text-decoration:underline;text-underline-offset:3px}' +
      '#fc-cookie-banner .fc-cookie-actions{display:flex;align-items:center;gap:4px;flex:0 0 auto}' +
      '#fc-cookie-banner button{font:inherit;font-size:13px;font-weight:700;cursor:pointer;border-radius:999px;padding:5px 14px;min-height:30px;line-height:1.3;transition:border-color .2s,background .2s,color .2s}' +
      '#fc-cookie-banner .fc-cookie-accept{background:rgba(56,189,248,.9);color:#031425;border:1px solid transparent}' +
      '#fc-cookie-banner .fc-cookie-accept:hover{background:#7dd3fc}' +
      '#fc-cookie-banner .fc-cookie-decline{background:transparent;color:#a9bbdb;border:1px solid transparent;font-weight:600}' +
      '#fc-cookie-banner .fc-cookie-decline:hover{color:#eef4ff;background:rgba(148,178,219,.08)}' +
      '#fc-cookie-banner button:focus-visible,#fc-cookie-banner a:focus-visible{outline:2px solid #7dd3fc;outline-offset:2px}' +
      '@media (max-width:560px){#fc-cookie-banner{inset-inline:8px;bottom:8px;width:auto;max-width:none;border-radius:14px;padding:6px 8px;padding-inline-start:12px;gap:6px}' +
      '#fc-cookie-banner p{flex:1 1 auto;font-size:12px;line-height:1.35;white-space:normal}' +
      '#fc-cookie-banner button{font-size:12px;padding:4px 10px;min-height:28px}}' +
      '@media (max-width:360px){#fc-cookie-banner{flex-wrap:wrap;row-gap:4px}#fc-cookie-banner p{flex-basis:100%}}';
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
