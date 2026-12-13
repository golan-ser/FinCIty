/* FinCity subpages: mobile menu toggle (no dependencies) */
(function () {
  var btn = document.querySelector('.burger');
  var menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { btn.click(); btn.focus(); }
  });
})();
