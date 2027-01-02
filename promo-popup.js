/* ==========================================================================
   K-POP INC. DAILY — Kindle free-promotion banner + modal (promo-popup.js)
   Self-contained: injects its own CSS and DOM. No dependencies.

   · Window 1 (FREE): 2026-12-31 17:00:00 KST – 2027-01-01 16:59:59 KST  (Dec 31, 00:00–23:59 PST · 24H)
   · Window 2 (FREE): 2027-01-02 17:00:00 KST – 2027-01-04 16:59:59 KST  (Jan 2–3, 00:00–23:59 PST · 48H)
   · Before / between windows → slim D-day banner at the very top (+ Details → preview modal)
   · During a window          → modal auto-opens once per day per browser (FREE NOW)
   · After window 2           → banner + modal hidden automatically
   · /preview/                → QR destination: banner stays, auto-open modal is OFF (the reader came for the issue)
   · ?previewPromo=1          → opens the FREE NOW modal immediately, ignoring date + dismissal + /preview/
   · Close keys               → any close (X, backdrop, Close, Don't show again, Esc) is remembered for the
                                day AND the phase: a pre-17:00 close ('pre') never hides the 17:00 live modal ('w1')
   · CTA is time-aware       → 'Get Free on Amazon' only while a free window is live; otherwise 'View on Amazon'
   · Times are shown as KST/JST (the two zones are the same clock).
   · Reader packs             → Two free Companion Packs (6 PDF files) for every reader, no purchase/
                                review/rating required; on email request all 6 are sent — 3 editions of each:
                                English, Korean (fashion magazine edition) and Japanese (artisan Oshinagaki).
                                  Bonus Pack #1 — 2027 K-POP Business Data Bonus Pack (PDF, 8 pages)
                                  Bonus Pack #2 — 2027 K-POP Seoul Fan Tour & Calendar Pack (PDF, 10–11 pages)
                                A review is a voluntary welcome, never a condition. Early Access (ARC) stays
                                an optional, voluntary sign-up.
   · Edition status line      → Kindle FREE Dec 31 & Jan 2–3 PST · Japanese edition planned Jan 3, 2027 ·
                                Korean edition in preparation.
   · Language                 → the banner and the modal ALWAYS stay in English, also on the
                                ?lang=ko / ?lang=ja page: both carry data-kp-i18n-skip so
                                kpop-i18n.js never touches them (kpop-inc-daily.vercel.app).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__kpPromoLoaded) return;
  window.__kpPromoLoaded = true;

  var W1S = Date.parse('2026-12-31T17:00:00+09:00');
  var W1E = Date.parse('2027-01-01T16:59:59+09:00');
  var W2S = Date.parse('2027-01-02T17:00:00+09:00');
  var W2E = Date.parse('2027-01-04T16:59:59+09:00');

  var AMAZON = 'https://www.amazon.com/dp/B0FR4BPQ6M';
  var EMAIL = 'levenspiel17@gmail.com';
  var MAILTO = 'mailto:levenspiel17@gmail.com?subject=K-POP%20INC.%202027%20Free%20Bonus%20Pack';
  var MAILTO_ARC = 'mailto:levenspiel17@gmail.com?subject=K-POP%20INC.%202027%20ARC%20Request';
  var SITE = 'https://levenspiel-esp.vercel.app/';
  var DISMISS_PREFIX = 'kpPromoDismissed_';

  /* ------------------------------------------------------------------ time */
  function phaseAt(now) {
    if (now >= W1S && now <= W1E) return 'w1';
    if (now >= W2S && now <= W2E) return 'w2';
    if (now < W1S) return 'pre';
    if (now < W2S) return 'between';
    return 'after';
  }
  function isLivePhase(p) { return p === 'w1' || p === 'w2'; }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* "today" = the visitor's local calendar day of the (mockable) Date.now().
     The key carries the phase too, so a pre-17:00 close (phase 'pre') never blocks the
     live modal that auto-opens at 17:00 (phase 'w1' / 'w2') on the same day. */
  function dayKey(now) {
    var d = new Date(now);
    return DISMISS_PREFIX + phaseAt(now) + '_' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate());
  }
  function readLS(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function writeLS(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function dismissedToday(now) { return readLS(dayKey(now)) === '1'; }
  function cleanOldKeys(now) {
    try {
      var cur = dayKey(now);
      for (var i = window.localStorage.length - 1; i >= 0; i--) {
        var k = window.localStorage.key(i);
        if (k && k.indexOf(DISMISS_PREFIX) === 0 && k !== cur) window.localStorage.removeItem(k);
      }
    } catch (e) {}
  }

  function fmtCountdown(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    if (d > 0) return d + 'd ' + h + 'h';
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }

  /* ------------------------------------------------------------------- css */
  var CSS = ""
    + "html.kp-promo-on{--promo-h:36px;--head-h:calc(var(--nav-h,58px) + var(--ribbon-h,38px) + var(--promo-h));}"
    + "html.kp-promo-on .v2head{top:var(--promo-h);}"
    + "@media (max-width:680px){html.kp-promo-on{--promo-h:34px;}}"

    /* ---- top D-day / FREE NOW banner ---- */
    + "#kpBanner{position:fixed;top:0;left:0;right:0;z-index:70;box-sizing:border-box;"
    + "height:calc(var(--promo-h,36px) + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 12px 0;"
    + "display:flex;align-items:center;justify-content:center;gap:10px;"
    + "background:#14040a;border-bottom:1px solid rgba(255,59,127,.55);color:#f6f2ea;cursor:pointer;"
    + "font-family:var(--s-sans,'Pretendard Variable','Pretendard','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "-webkit-font-smoothing:antialiased;}"
    + "#kpBanner[hidden]{display:none !important;}"
    + ".kp-b-chip{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;background:#ff3b7f;color:#14040a;"
    + "font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10px;font-weight:800;letter-spacing:.13em;text-transform:uppercase;padding:3px 8px;border-radius:2px;white-space:nowrap;line-height:1.4;}"
    + "#kpBanner.is-live .kp-b-chip::before{content:'';width:5px;height:5px;border-radius:50%;background:#14040a;display:inline-block;}"
    + ".kp-b-text{min-width:0;font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:13px;font-weight:600;letter-spacing:-.005em;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}"
    + ".kp-b-mob{display:none;}"
    + ".kp-b-cd{flex:0 0 auto;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10.5px;font-weight:600;letter-spacing:.04em;color:#e6bd6a;white-space:nowrap;}"
    + ".kp-b-btn{flex:0 0 auto;appearance:none;-webkit-appearance:none;background:transparent;border:1px solid rgba(255,59,127,.65);color:#ff86ae;"
    + "border-radius:2px;padding:3px 10px;cursor:pointer;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;line-height:1.5;white-space:nowrap;}"
    + ".kp-b-btn:hover{background:#ff3b7f;color:#14040a;}"
    + ".kp-b-btn:focus-visible{outline:2px solid #ffd36e;outline-offset:2px;}"
    + "@media (max-width:760px){"
    + ".kp-b-wide,.kp-b-cd{display:none;}"
    + ".kp-b-mob{display:inline;}"
    + ".kp-b-text{font-size:11.5px;}"
    + ".kp-b-chip{font-size:9px;padding:3px 6px;letter-spacing:.1em;}"
    + "#kpBanner{gap:7px;padding-left:8px;padding-right:8px;}"
    + ".kp-b-btn{padding:3px 7px;font-size:9px;letter-spacing:.08em;}"
    + "}"

    /* ---- modal ---- */
    + "#kpModal{position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;}"
    + "#kpModal[hidden]{display:none !important;}"
    + ".kp-backdrop{position:absolute;inset:0;background:rgba(3,3,6,.8);}"
    + ".kp-dialog{position:relative;z-index:1;width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;"
    + "background:#101017;color:#f6f2ea;border:1px solid rgba(246,242,234,.2);border-top:3px solid #ff3b7f;border-radius:3px;"
    + "box-shadow:0 30px 80px rgba(0,0,0,.62);outline:none;text-align:left;"
    + "font-family:var(--s-sans,'Pretendard Variable','Pretendard','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "-webkit-font-smoothing:antialiased;}"
    + ".kp-x{position:absolute;top:10px;right:10px;z-index:2;width:34px;height:34px;padding:0;border:1px solid rgba(246,242,234,.24);"
    + "background:#101017;color:#f6f2ea;border-radius:2px;font-size:20px;line-height:1;cursor:pointer;font-family:Arial,Helvetica,sans-serif;}"
    + ".kp-x:hover{border-color:#ff3b7f;color:#ff3b7f;}"
    + ".kp-x:focus-visible{outline:2px solid #ffd36e;outline-offset:2px;}"
    + ".kp-card{min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:22px 26px 20px;}"
    + ".kp-kicker{margin:0 40px 0 0;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#ff5c93;line-height:1.5;}"
    + ".kp-title{margin:10px 0 0;font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-weight:800;font-size:clamp(24px,4.2vw,33px);line-height:1.06;letter-spacing:-.025em;color:#f6f2ea;}"
    + ".kp-book{margin:14px 0 0;font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:15px;font-weight:600;line-height:1.35;color:#f6f2ea;}"
    + ".kp-book span{color:#a29d93;font-weight:500;}"
    + ".kp-meta{margin:5px 0 0;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10.5px;letter-spacing:.05em;color:#a29d93;}"
    + ".kp-wins{margin:16px 0 0;border-top:1px solid rgba(246,242,234,.14);border-bottom:1px solid rgba(246,242,234,.14);padding:4px 0;}"
    + ".kp-win{display:grid;grid-template-columns:74px 1fr;gap:2px 10px;padding:8px 6px 8px 9px;border-left:2px solid transparent;}"
    + ".kp-win + .kp-win{border-top:1px solid rgba(246,242,234,.08);}"
    + ".kp-win-k{font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:9.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#a29d93;padding-top:2px;white-space:nowrap;}"
    + ".kp-win-t{font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:13px;font-weight:600;line-height:1.4;color:#f6f2ea;}"
    + ".kp-win-t em{font-style:normal;color:#a29d93;font-weight:500;}"
    + ".kp-win-tag{grid-column:2;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10px;letter-spacing:.06em;color:#6f6b64;line-height:1.5;}"
    + ".kp-win-tag:empty{display:none;}"
    + ".kp-win.is-live{border-left-color:#ff3b7f;background:rgba(255,59,127,.08);}"
    + ".kp-win.is-live .kp-win-tag{color:#ff5c93;font-weight:700;}"
    + ".kp-win.is-next .kp-win-tag{color:#e6bd6a;font-weight:700;}"
    + ".kp-win.is-past{opacity:.58;}"
    + ".kp-cta{margin:16px 0 0;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;"
    + "padding:13px 16px;background:#ff3b7f;color:#14040a;text-decoration:none;border-radius:2px;"
    + "font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:15px;font-weight:800;letter-spacing:-.005em;line-height:1.2;}"
    + ".kp-cta:hover{background:#ff5c93;}"
    + ".kp-cta:focus-visible{outline:2px solid #ffd36e;outline-offset:2px;}"
    + ".kp-cta-note{margin:6px 0 0;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:9.5px;letter-spacing:.08em;color:#6f6b64;text-align:center;}"
    + ".kp-rule{margin:18px 0 0;border:0;border-top:1px solid rgba(246,242,234,.14);height:0;}"
    + ".kp-bk{margin:16px 0 0;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#e6bd6a;line-height:1.5;}"
    + ".kp-h3{margin:5px 0 0;font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:20px;font-weight:800;letter-spacing:-.015em;line-height:1.15;color:#f6f2ea;}"
    + ".kp-cond{margin:8px 0 0;font-size:13.5px;line-height:1.45;color:#f6f2ea;}"
    + ".kp-cond b{font-weight:700;}"
    + ".kp-how{margin:8px 0 0;font-size:12.5px;line-height:1.45;color:#a29d93;}"
    + ".kp-how a{color:#f6f2ea;text-decoration:underline;text-decoration-color:rgba(255,59,127,.8);text-underline-offset:2px;}"
    + ".kp-ed3{margin:10px 0 0;padding:9px 12px 10px;background:#15151d;border:1px solid rgba(230,189,106,.32);border-left:3px solid #e6bd6a;border-radius:2px;"
    + "font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:12.5px;line-height:1.5;color:#f6f2ea;}"
    + ".kp-ed3 b{color:#ffd36e;font-weight:800;}"
    + ".kp-edline{margin:8px 0 0;font-family:var(--s-sans,'Pretendard Variable','Pretendard','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:11.5px;font-weight:600;line-height:1.45;color:#e6bd6a;}"
    + ".kp-steps{margin:6px 0 0;padding:0;list-style:none;counter-reset:kpstep;font-size:12.5px;color:#a29d93;line-height:1.45;}"
    + ".kp-steps li{position:relative;padding-left:20px;margin-top:2px;}"
    + ".kp-steps li::before{counter-increment:kpstep;content:counter(kpstep);position:absolute;left:0;top:1px;"
    + "font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);font-size:10px;font-weight:700;color:#ff5c93;}"
    + ".kp-mail{margin:10px 0 0;display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border:1px solid rgba(255,59,127,.65);border-radius:2px;"
    + "color:#ff86ae;text-decoration:none;font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);"
    + "font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;line-height:1.4;background:transparent;}"
    + ".kp-mail:hover{background:#ff3b7f;color:#14040a;}"
    + ".kp-mail:focus-visible{outline:2px solid #ffd36e;outline-offset:2px;}"
    + ".kp-rewards{margin:14px 0 0;padding:0;list-style:none;display:grid;gap:8px;}"
    + ".kp-rewards li{display:grid;grid-template-columns:24px 1fr;gap:8px;padding:9px 10px;background:#15151d;border:1px solid rgba(246,242,234,.1);border-radius:2px;}"
    + ".kp-rl{font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:15px;font-weight:800;color:#e6bd6a;line-height:1.3;}"
    + ".kp-rewards b{display:block;font-family:var(--s-serif,'Inter','Pretendard Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif);"
    + "font-size:13px;font-weight:700;color:#f6f2ea;line-height:1.35;}"
    + ".kp-rd{display:block;font-size:12px;color:#a29d93;line-height:1.4;margin-top:1px;}"
    + ".kp-rd a{color:#f6f2ea;text-decoration:underline;text-decoration-color:rgba(255,59,127,.8);text-underline-offset:2px;}"
    + ".kp-fine{margin:12px 0 0;font-size:11px;line-height:1.45;color:#6f6b64;}"
    + ".kp-foot{margin:16px 0 0;padding-top:12px;border-top:1px solid rgba(246,242,234,.14);display:flex;align-items:center;justify-content:space-between;gap:10px;}"
    + ".kp-ghost{appearance:none;-webkit-appearance:none;background:transparent;border:0;padding:4px 0;cursor:pointer;color:#a29d93;"
    + "font-family:var(--s-mono,'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace);font-size:10.5px;font-weight:600;letter-spacing:.04em;"
    + "text-decoration:underline;text-decoration-color:rgba(162,157,147,.45);text-underline-offset:3px;}"
    + ".kp-ghost:hover{color:#f6f2ea;text-decoration-color:#ff3b7f;}"
    + ".kp-ghost:focus-visible{outline:2px solid #ffd36e;outline-offset:2px;}"
    + ".kp-ghost-2{color:#f6f2ea;border:1px solid rgba(246,242,234,.24);padding:6px 14px;border-radius:2px;text-decoration:none;text-transform:uppercase;letter-spacing:.1em;font-size:10px;}"
    + ".kp-ghost-2:hover{border-color:#ff3b7f;color:#ff5c93;}"
    + "@media (max-width:520px){"
    + "#kpModal{padding:8px;}"
    + ".kp-card{padding:18px 16px 16px;}"
    + ".kp-title{font-size:22px;}"
    + ".kp-book{font-size:14px;}"
    + ".kp-win{grid-template-columns:64px 1fr;}"
    + ".kp-win-t{font-size:12.5px;}"
    + ".kp-h3{font-size:18px;}"
    + ".kp-x{top:7px;right:7px;width:32px;height:32px;font-size:19px;}"
    + ".kp-cta{font-size:14.5px;padding:12px 12px;}"
    + ".kp-ghost{font-size:10px;}"
    + ".kp-ed3{font-size:12px;padding:8px 10px 9px;}"
    + ".kp-edline{font-size:11px;}"
    + "}";

  /* ------------------------------------------------------------------- dom */
  function el(id) { return document.getElementById(id); }

  var state = {
    phase: null,
    preview: false,
    previewPath: false,
    modalOpen: false,
    modalMode: null,   /* 'live' | 'upcoming' */
    lastFocus: null,
    timer: null,
    prevHtmlOverflow: ''
  };

  var banner, modal, dialog, card;

  function injectCSS() {
    var s = document.createElement('style');
    s.id = 'kpPromoCSS';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function buildBanner() {
    var b = document.createElement('div');
    b.id = 'kpBanner';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Kindle free promotion');
    b.setAttribute('data-kp-i18n-skip', '');   /* promo popup stays in English in every language */
    b.hidden = true;
    b.innerHTML = ''
      + '<span class="kp-b-chip" id="kpBChip"></span>'
      + '<span class="kp-b-text"><span class="kp-b-wide" id="kpBWide"></span><span class="kp-b-mob" id="kpBMob"></span></span>'
      + '<span class="kp-b-cd" id="kpBCd"></span>'
      + '<button class="kp-b-btn" id="kpBBtn" type="button">Details</button>';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      openModal(isLivePhase(state.phase) ? 'live' : 'upcoming', { manual: true });
    });
    return b;
  }

  function buildModal() {
    var m = document.createElement('div');
    m.id = 'kpModal';
    m.setAttribute('data-kp-i18n-skip', '');   /* promo popup stays in English in every language */
    m.hidden = true;
    m.innerHTML = ''
      + '<div class="kp-backdrop" data-kp-close="1"></div>'
      + '<div class="kp-dialog" role="dialog" aria-modal="true" aria-labelledby="kpTitle" tabindex="-1">'
      + '  <button class="kp-x" type="button" aria-label="Close" data-kp-close="1">&times;</button>'
      + '  <div class="kp-card" id="kpCard">'
      + '    <p class="kp-kicker" id="kpKicker"></p>'
      + '    <h2 class="kp-title" id="kpTitle"></h2>'
      + '    <p class="kp-book"><b>Soft Power Case Study : K-POP INC.</b> <span>(2027 Updated Edition)</span></p>'
      + '    <p class="kp-meta">148 pages &middot; 7 parts &middot; 23 chapters &middot; 5 data tables</p>'
      + '    <p class="kp-edline">Book editions: English (Kindle free Dec 31 &amp; Jan 2&ndash;3, Pacific Time) &middot; Japanese and Korean book editions in preparation &middot; Bonus PDFs: EN, KO &amp; JA available now</p>'
      + '    <div class="kp-wins">'
      + '      <div class="kp-win" id="kpWin1"><span class="kp-win-k">Window 1</span><span class="kp-win-t">Dec 31, 5:00 PM KST/JST &ndash; Jan 1, 4:59 PM KST/JST <em>(Dec 31 PST)</em></span><span class="kp-win-tag" id="kpWin1Tag"></span></div>'
      + '      <div class="kp-win" id="kpWin2"><span class="kp-win-k">Window 2</span><span class="kp-win-t">Jan 2, 5:00 PM KST/JST &ndash; Jan 4, 4:59 PM KST/JST <em>(Jan 2&ndash;3 PST)</em></span><span class="kp-win-tag" id="kpWin2Tag"></span></div>'
      + '    </div>'
      + '    <a class="kp-cta" href="' + AMAZON + '" target="_blank" rel="noopener">View on Amazon &#8599;</a>'
      + '    <p class="kp-cta-note">KINDLE EBOOK &middot; AMAZON.COM/DP/B0FR4BPQ6M</p>'
      + '    <hr class="kp-rule" />'
      + '    <p class="kp-bk">Free Bonus Packs &middot; Optional ARC</p>'
      + '    <h3 class="kp-h3">Free Companion Packs &mdash; for every reader</h3>'
      + '    <p class="kp-cond"><b>Two PDF bonus packs &mdash; 6 files in all</b> &mdash; free to every reader. No purchase, review or rating is required.</p>'
      + '    <p class="kp-ed3"><span class="kp-ed3-a">Request the free packs via email — </span><b class="kp-ed3-b">all 6 PDFs, sent in 3 editions</b><span class="kp-ed3-c">: English, Korean (fashion magazine edition), and Japanese (artisan Oshinagaki menu style).</span></p>'
      + '    <a class="kp-mail" href="' + MAILTO + '">Request the Free Packs &#8599;</a>'
      + '    <ul class="kp-rewards">'
      + '      <li><span class="kp-rl">A.</span><div><b>Bonus Pack #1 &mdash; 2027 K-POP Business Data Bonus Pack (PDF, 8 pages)</b><span class="kp-rd">EN &middot; KO &middot; JA &middot; Extra tables, charts &amp; updated figures &middot; free to every reader</span></div></li>'
      + '      <li><span class="kp-rl">B.</span><div><b>Bonus Pack #2 &mdash; 2027 K-POP Seoul Fan Tour &amp; Calendar Pack (PDF, 10&ndash;11 pages)</b><span class="kp-rd">EN &middot; KO &middot; JA &middot; 83 dated 2027 entries &mdash; venues, transit, food &amp; 4 booking platforms &middot; free to every reader</span></div></li>'
      + '      <li><span class="kp-rl">C.</span><div><b>Optional Early Access (ARC)</b><span class="kp-rd">Want to read the next book early? Sign up at <a href="' + SITE + '" target="_blank" rel="noopener">levenspiel-esp.vercel.app</a> or email <a href="' + MAILTO_ARC + '">' + EMAIL + '</a>. Open to any reader. Reviews are always welcome, never required.</span></div></li>'
      + '    </ul>'
      + '    <p class="kp-fine">Free reader bonus. Please share the link, not the file. Not affiliated with Amazon.</p>'
      + '    <div class="kp-foot">'
      + '      <button class="kp-ghost" type="button" id="kpDismiss">Don\'t show again</button>'
      + '      <button class="kp-ghost kp-ghost-2" type="button" id="kpClose">Close</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    var closeEls = m.querySelectorAll('[data-kp-close]');
    for (var i = 0; i < closeEls.length; i++) {
      closeEls[i].addEventListener('click', function () { closeModal(); });
    }
    m.querySelector('#kpClose').addEventListener('click', function () { closeModal(); });
    m.querySelector('#kpDismiss').addEventListener('click', function () { closeModal(); });
    return m;
  }

  /* --------------------------------------------------------------- renders */
  function renderBanner(now) {
    var ph = state.phase;
    if (ph === 'after') {
      banner.hidden = true;
      banner.className = '';
      document.documentElement.classList.remove('kp-promo-on');
      return;
    }
    document.documentElement.classList.add('kp-promo-on');
    banner.hidden = false;

    var live = isLivePhase(ph);
    banner.className = live ? 'is-live' : '';
    var chip, wide, mob, cd;
    if (ph === 'pre') {
      chip = 'FREE ON KINDLE';
      wide = 'Dec 31, 17:00 KST/JST (00:00 PST) \u2013 Jan 1, 16:59 KST/JST \u00B7 24H';
      mob = 'Dec 31, 17:00 \u2013 Jan 1, 16:59 KST/JST';
      cd = 'Starts in ' + fmtCountdown(W1S - now);
    } else if (ph === 'between') {
      chip = 'FREE AGAIN \u00B7 48H';
      wide = 'Jan 2, 17:00 KST/JST \u2013 Jan 4, 16:59 KST/JST \u00B7 48H \u00B7 JAN 2\u20133 PST';
      mob = 'JAN 2, 17:00 KST \u00B7 JAN 2\u20133 PST';
      cd = 'Starts in ' + fmtCountdown(W2S - now);
    } else if (ph === 'w1') {
      chip = 'FREE NOW';
      wide = '$0.00 on Kindle \u00B7 24 hours only \u2014 ends Jan 1, 16:59 KST/JST (Dec 31 PST)';
      mob = '$0.00 on Kindle \u00B7 24H only';
      cd = 'Ends in ' + fmtCountdown(W1E - now);
    } else { /* w2 */
      chip = 'FREE NOW \u00B7 48H';
      wide = '$0.00 on Kindle \u00B7 JAN 2\u20133 PST \u2014 48 hours only, ends Jan 4, 16:59 KST/JST';
      mob = '$0.00 \u00B7 JAN 2\u20133 PST';
      cd = 'Ends in ' + fmtCountdown(W2E - now);
    }
    el('kpBChip').textContent = chip;
    el('kpBWide').textContent = wide;
    el('kpBMob').textContent = mob;
    el('kpBCd').textContent = cd;
  }

  function renderModalContent(now) {
    var mode = state.modalMode;   /* 'live' | 'upcoming' */
    var ph = phaseAt(now);
    var live = (mode === 'live');
    /* the window this modal refers to: 1 before/inside W1, otherwise the 48H W2 (Jan 2–3 PST) */
    var tgt = (ph === 'pre' || ph === 'w1') ? 1 : 2;
    var tgt48 = (tgt === 2);

    el('kpKicker').textContent = live
      ? (tgt48 ? 'FREE NOW \u00B7 JAN 2\u20133 PST \u00B7 48H \u00B7 $0.00'
               : 'FREE TODAY \u00B7 24 HOURS ONLY \u00B7 $0.00 on Kindle')
      : (tgt48 ? 'KINDLE FREE EVENT \u00B7 JAN 2\u20133 PST \u00B7 48H'
               : 'KINDLE FREE EVENT \u00B7 PREVIEW');
    el('kpTitle').textContent = live
      ? (tgt48 ? 'FREE FOR 48H \u2014 JAN 2\u20133 PST'
               : 'FREE FOR 24 HOURS \u2014 $0.00 on Kindle')
      : (tgt48 ? 'UPCOMING 48H FREE EVENT' : 'UPCOMING 24H FREE EVENT');

    /* the CTA only says "Free" while a free window is actually live */
    var ctaEl = modal.querySelector('.kp-cta');
    var noteEl = modal.querySelector('.kp-cta-note');
    ctaEl.innerHTML = live ? 'Get Free on Amazon &#8599;' : 'View on Amazon &#8599;';
    noteEl.textContent = live
      ? 'CHECK THAT THE PRICE READS $0.00 BEFORE YOU BUY'
      : '$4.99 UNTIL THE FREE WINDOW OPENS';

    var w1 = el('kpWin1'), w2 = el('kpWin2');
    var t1 = el('kpWin1Tag'), t2 = el('kpWin2Tag');
    w1.className = 'kp-win';
    w2.className = 'kp-win';
    t1.textContent = '';
    t2.textContent = '';

    if (live) {
      /* active window: 1 during w1 (or before it); 2 during w2; for ?previewPromo=1 outside a window, the next one */
      var inLive = (ph === 'w1' || ph === 'w2');
      var active = tgt;
      var wa = active === 1 ? w1 : w2;
      var ta = active === 1 ? t1 : t2;
      wa.classList.add('is-live');
      if (inLive) {
        var end = active === 1 ? W1E : W2E;
        ta.textContent = 'ACTIVE \u00B7 ENDS IN ' + fmtCountdown(end - now);
        if (ph === 'w2') {
          w1.classList.add('is-past');
          t1.textContent = 'ENDED';
        }
      } else {
        ta.textContent = 'ACTIVE';
      }
    } else {
      /* upcoming preview: next window is 1 before W1, 2 between the windows (and after) */
      if (ph === 'pre') {
        w1.classList.add('is-next');
        t1.textContent = 'NEXT \u00B7 OPENS IN ' + fmtCountdown(W1S - now);
      } else if (ph === 'between') {
        w1.classList.add('is-past');
        t1.textContent = 'ENDED';
        w2.classList.add('is-next');
        t2.textContent = 'NEXT \u00B7 OPENS IN ' + fmtCountdown(W2S - now);
      } else if (isLivePhase(ph)) {
        /* opened during a live window: show it as the active one */
        var a2 = ph === 'w2' ? 2 : 1;
        (a2 === 1 ? w1 : w2).classList.add('is-live');
        (a2 === 1 ? t1 : t2).textContent = 'ACTIVE \u00B7 ENDS IN ' + fmtCountdown((a2 === 1 ? W1E : W2E) - now);
        if (ph === 'w2') { w1.classList.add('is-past'); t1.textContent = 'ENDED'; }
      } else {
        w1.classList.add('is-past'); w2.classList.add('is-past');
        t1.textContent = 'ENDED'; t2.textContent = 'ENDED';
      }
    }
  }

  /* ------------------------------------------------------------ modal open */
  function openModal(mode, opts) {
    opts = opts || {};
    state.modalMode = mode;
    state.modalOpen = true;
    renderModalContent(Date.now());
    modal.hidden = false;
    state.lastFocus = document.activeElement;
    state.prevHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (card) card.scrollTop = 0;
    try { dialog.focus({ preventScroll: true }); } catch (e) { dialog.focus(); }
    startTimer();
  }

  function closeModal() {
    if (!state.modalOpen) return;
    state.modalOpen = false;
    modal.hidden = true;
    /* any close path (X, backdrop, Close, Don't show again, Esc) is remembered for
       this phase + day; ?previewPromo=1 never touches the visitor's saved state */
    if (!state.preview) writeLS(dayKey(Date.now()), '1');
    document.documentElement.style.overflow = state.prevHtmlOverflow || '';
    if (state.lastFocus && state.lastFocus.focus && document.contains(state.lastFocus)) {
      try { state.lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    state.lastFocus = null;
    maybeStopTimer();
  }

  function onKey(e) {
    if (!state.modalOpen) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'Tab' || e.keyCode === 9) {
      var f = dialog.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      var active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || active === dialog) { e.preventDefault(); last.focus(); }
      } else {
        if (active === last) { e.preventDefault(); first.focus(); }
        else if (active === dialog) { e.preventDefault(); first.focus(); }
      }
    }
  }

  /* ------------------------------------------------------------------ tick */
  function tick() {
    var now = Date.now();
    var ph = phaseAt(now);
    var changed = (ph !== state.phase);
    if (changed) {
      var was = state.phase;
      state.phase = ph;
      renderBanner(now);
      if (state.modalOpen) {
        if (ph === 'after' && !state.preview) {
          closeModal();
        } else {
          /* follow the phase: a window just opened → live; a window closed → upcoming */
          if (!state.preview) {
            if (state.modalMode === 'upcoming' && isLivePhase(ph)) state.modalMode = 'live';
            else if (state.modalMode === 'live' && !isLivePhase(ph)) state.modalMode = 'upcoming';
          }
          renderModalContent(now);
        }
      }
      /* window just opened: auto-open once unless dismissed today (or preview mode / the /preview/ QR page) */
      if (isLivePhase(ph) && was && !isLivePhase(was) && !state.preview && !state.previewPath && !dismissedToday(now)) {
        openModal('live', { manual: false });
      }
      maybeStopTimer();
    } else {
      renderBanner(now);
      if (state.modalOpen) renderModalContent(now);
    }
  }

  function startTimer() {
    if (state.timer) return;
    state.timer = window.setInterval(tick, 1000);
  }
  function maybeStopTimer() {
    var need = state.modalOpen || (state.phase && state.phase !== 'after');
    if (!need && state.timer) {
      window.clearInterval(state.timer);
      state.timer = null;
    }
  }

  /* ------------------------------------------------------------------ init */
  function isPreviewRequested() {
    try {
      var sp = new URLSearchParams(window.location.search);
      if (sp.get('previewPromo') === '1') return true;
    } catch (e) {}
    return /(?:^|[?&])previewPromo=1(?:[&#]|$)/.test(window.location.search || '');
  }

  /* /preview/ is the QR destination from the printed book: the reader came for today's issue,
     so the banner stays but the modal never auto-opens there (?previewPromo=1 still forces it). */
  function isPreviewPath() {
    var p = String(window.location.pathname || '');
    return /\/preview\/?(?:index\.html)?$/i.test(p);
  }

  function init() {
    injectCSS();

    banner = buildBanner();
    document.body.insertBefore(banner, document.body.firstChild);

    modal = buildModal();
    document.body.appendChild(modal);
    dialog = modal.querySelector('.kp-dialog');
    card = el('kpCard');

    state.preview = isPreviewRequested();
    state.previewPath = isPreviewPath();

    var now = Date.now();
    state.phase = phaseAt(now);
    cleanOldKeys(now);
    renderBanner(now);

    document.addEventListener('keydown', onKey, true);

    if (state.preview) {
      /* ?previewPromo=1 — show the FREE NOW popup immediately, ignoring date + dismissal + /preview/ */
      openModal('live', { manual: true });
    } else if (isLivePhase(state.phase) && !state.previewPath) {
      if (!dismissedToday(now)) openModal('live', { manual: false });
    }

    if (state.phase !== 'after' || state.modalOpen) startTimer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
