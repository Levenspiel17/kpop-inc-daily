/* ==========================================================================
   K-POP INC. DAILY — The 2027 One-Page Ledger (ledger.html)
   Print/Save button, ribbon share (copies this page's URL), mobile tab scroll.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function toast(msg) {
    var t = $('#rcToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'rcToast';
      t.className = 'v2-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t.__timer);
    t.__timer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  function initPrint() {
    $$('[data-print]').forEach(function (b) {
      b.addEventListener('click', function () { window.print(); });
    });
  }

  function initRibbon() {
    var sh = $('#v2RibbonShare');
    if (!sh) return;
    sh.addEventListener('click', function () {
      var url = 'https://kpop-inc-daily.vercel.app/ledger.html';
      var payload = { title: 'The 2027 One-Page Ledger · K-POP INC.', text: 'K-POP INC. — The 2027 One-Page Ledger', url: url };
      if (navigator.share) { navigator.share(payload).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }).catch(function () { toast(url); });
        return;
      }
      toast(url);
    });
  }

  function centerActiveTab() {
    var active = $('.v2nav-tabs [aria-current="page"]');
    if (!active) return;
    var box = active.closest('.v2nav-tabs');
    if (!box || box.scrollWidth <= box.clientWidth + 1) return;
    var b = box.getBoundingClientRect(), a = active.getBoundingClientRect();
    if (a.left < b.left + 16) box.scrollLeft -= (b.left + 16 - a.left);
    else if (a.right > b.right - 16) box.scrollLeft += (a.right - (b.right - 16));
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPrint();
    initRibbon();
    centerActiveTab();
  });

  window.addEventListener('hashchange', centerActiveTab);
  window.addEventListener('resize', centerActiveTab);
})();
