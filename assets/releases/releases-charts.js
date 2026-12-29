/* ==========================================================================
   K-POP INC. DAILY — Releases & Charts (live)
   Reads data/releases.json and data/charts.json so the daily 08:30 routine
   can swap the JSON alone and the pages update themselves.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadJSON(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
      return r.json();
    });
  }

  /* ------------------------------------------------------------------------
     Shared chrome: ribbon share button + tab scroll on phones
     ------------------------------------------------------------------------ */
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

  function initRibbon() {
    var sh = $('#v2RibbonShare');
    if (!sh) return;
    sh.addEventListener('click', function () {
      var url = 'https://kpop-inc-daily.vercel.app/';
      var payload = { title: 'K-POP INC. DAILY — Live Visual Magazine', text: 'K-POP INC. DAILY · daily K-pop magazine', url: url };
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
    // only nudge the scrolling pill bar when the active tab is clipped
    if (a.left < b.left + 16) box.scrollLeft -= (b.left + 16 - a.left);
    else if (a.right > b.right - 16) box.scrollLeft += (a.right - (b.right - 16));
  }

  /* ========================================================================
     RELEASES
     ======================================================================== */
  var R = null;

  function daysUntil(iso) {
    if (!iso) return null;
    var a = new Date(R.as_of + '').getTime();
    if (isNaN(a)) a = Date.now();
    var p = iso.split('-');
    var b = Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var a0 = new Date(R.as_of);
    var aU = Date.UTC(a0.getUTCFullYear(), a0.getUTCMonth(), a0.getUTCDate());
    // use the calendar date written in as_of (already local KST)
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(R.as_of || '');
    if (m) aU = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Math.round((b - aU) / 86400000);
  }

  /* Cover: official art (clean) or photo/poster (mockup photo treatment).
     Every image cover keeps the typographic placeholder behind it, so a
     failed image simply falls back instead of leaving a broken <img>. */
  function coverHTML(item) {
    var c = item.cover || {};
    var style = '--c-bg:' + (c.bg || '#14141b') + ';--c-ink:' + (c.ink || '#f6f2ea') + ';--c-accent:' + (c.accent || '#ff3b7f') + ';';
    var ghost = '<span class="cover-ghost">' + esc(c.ghost || '') + '</span>';
    var top = '<div class="cover-top"><span>' + esc(c.label || '') + '</span><span class="cover-mk">' + esc(c.mark || '') + '</span></div>';
    var title = '<div class="cover-title">' + (item.album_title_html || esc(item.album_title || '')) + '</div>';
    var foot = '<div class="cover-foot"><span class="rule"></span>' + esc(item.photo_foot || item.artist) + '</div>';
    var credit = c.credit ? '<span class="cover-credit">' + esc(c.credit) + '</span>' : '';

    if (c.image) {
      if (c.kind === 'photo') {
        // photo overlay treatment (same as the approved XTNS card)
        return '<div class="cover has-photo" style="' + style + '" aria-hidden="true">' +
          '<img class="cover-photo" src="' + esc(c.image) + '" alt="" loading="lazy" onerror="this.closest(\'.cover\').classList.remove(\'has-photo\');this.remove();">' +
          '<div class="cover-photo-shade"></div>' + ghost + top + title + foot + credit +
          '</div>';
      }
      // official artwork: clean image, typography hidden behind it as fallback
      return '<div class="cover has-art" style="' + style + '" aria-hidden="true">' +
        '<div class="cover-typo">' + (c.ring ? '<span class="cover-ring"></span>' : '') + ghost + top + title + foot + '</div>' +
        '<img class="cover-photo-img" src="' + esc(c.image) + '" alt="" loading="lazy" onerror="this.closest(\'.cover\').classList.remove(\'has-art\');this.remove();">' +
        credit +
        '</div>';
    }

    // no public image found → typographic placeholder
    return '<div class="cover" style="' + style + '" aria-hidden="true">' +
      (c.ring ? '<span class="cover-ring"></span>' : '') + ghost + top + title + foot +
      '</div>';
  }

  function releaseCard(item, mode) {
    var featured = !!item.featured;
    var isBtn = !!item.interview;
    var tag = isBtn ? 'button' : 'article';
    var cls = 'release-card' + (featured ? ' is-featured' : '');
    var dd = item.date_iso ? daysUntil(item.date_iso) : null;

    var tags = '';
    if (item.tag === 'today') tags += '<span class="rc-tag today">OUT TODAY</span>';
    if (mode === 'upcoming' && dd !== null && dd >= 0) tags += '<span class="rc-tag today">D-' + dd + '</span>';
    if (item.interview) tags += '<span class="rc-tag interview">Interview</span>';

    var track = '';
    if (item.title_track) {
      track = '<p class="rc-track"><span class="lab">TITLE TRACK</span><strong>' + esc(item.title_track) + '</strong></p>';
    }

    var preview = '';
    if (item.preview && item.preview.length) {
      preview = '<ul class="rc-preview">' + item.preview.map(function (t, i) {
        return '<li><span class="pn">' + (i + 1) + '</span><span>' + esc(t) + '</span></li>';
      }).join('') + '</ul>';
    }

    var links = '';
    if (item.links && item.links.length) {
      links = '<div class="rc-links">' + item.links.map(function (l) {
        return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ' ↗</a>';
      }).join('') + '</div>';
    }

    var foot = '';
    if (isBtn) {
      foot = '<div class="rc-foot">Open interview <span class="arrow" aria-hidden="true">→</span></div>';
    }

    var attrs = isBtn
      ? ' type="button" data-interview="' + esc(item.id) + '" aria-haspopup="dialog"'
      : '';

    return '<' + tag + ' class="' + cls + '"' + attrs + '>' +
      '<div class="rc-coverwrap">' + coverHTML(item) + '</div>' +
      '<div class="rc-body">' +
        '<div class="rc-meta"><span class="rc-date">' + esc(item.date_short) + '</span>' +
          (item.album_note ? '<span class="sep">·</span><span>' + esc(item.album_note) + '</span>' : '') +
          tags + '</div>' +
        '<div class="rc-artist">' + esc(item.artist) + (item.artist_sub ? '<span>' + esc(item.artist_sub) + '</span>' : '') + '</div>' +
        '<h3 class="rc-title">' + esc(item.album_title) + '</h3>' +
        track +
        '<p class="rc-concept">' + esc(item.concept) + '</p>' +
        preview + links + foot +
      '</div>' +
    '</' + tag + '>';
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function initReleases() {
    var grid = $('#releasesGrid');
    if (!grid || !R) return;

    var tabs = $$('.subtab');
    var state = { tab: 'new' };

    // header figures from JSON
    var nNew = (R.new_releases || []).length, nUp = (R.upcoming || []).length;
    var nIv = (R.new_releases || []).concat(R.upcoming || []).filter(function (x) { return x.interview; }).length;
    var nLinks = (R.new_releases || []).concat(R.upcoming || []).filter(function (x) { return x.links && x.links.length; }).length;
    var set = function (sel, txt) { var el = $(sel); if (el) el.textContent = txt; };
    set('#relWeekKicker', 'Releases · ' + (R.week_label || ''));
    set('#relStampNum', pad2(nNew));
    set('#relStampSub', nIv + ' interview' + (nIv === 1 ? '' : 's') + ' · 22–29 DEC');
    set('[data-tab="new"] .cnt', String(nNew));
    set('[data-tab="upcoming"] .cnt', String(nUp));
    set('#relNewTabKo', R.new_tab_ko || '(Last 7 Days)');
    set('#relUpTabKo', R.upcoming_tab_ko || '(Comebacks)');

    // notes list from JSON
    var notes = $('#relNotes');
    if (notes && R.notes) {
      notes.innerHTML = R.notes.map(function (n) {
        return '<li><b>' + esc(n.label) + '</b> — ' + n.text + '</li>';
      }).join('');
    }

    function tabMeta() {
      if (state.tab === 'new') {
        return 'Updated ' + (R.as_of_label || '') + ' · ' + nNew + ' releases · ' + nIv + ' interview' + (nIv === 1 ? '' : 's');
      }
      return 'Announced as of ' + (R.as_of_label || '') + ' · dates can move';
    }

    function render() {
      var list = state.tab === 'new' ? R.new_releases : R.upcoming;
      grid.innerHTML = (list || []).map(function (it) { return releaseCard(it, state.tab); }).join('');
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', String(t.getAttribute('data-tab') === state.tab));
      });
      var note = $('#releasesMeta');
      if (note) note.textContent = tabMeta();
      $$('[data-interview]', grid).forEach(function (b) {
        b.addEventListener('click', function () { openDrawer(b.getAttribute('data-interview'), b); });
      });
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { state.tab = t.getAttribute('data-tab'); render(); });
    });

    render();

    // deep link: ?open=itzy-all-in
    try {
      var q = new URLSearchParams(location.search).get('open');
      if (q) setTimeout(function () { openDrawer(q); }, 80);
    } catch (e) { /* noop */ }
  }

  /* ------------------------------------------------------------------------
     Interview drawer (verified official/curated summaries only)
     ------------------------------------------------------------------------ */
  var lastFocus = null;

  function findRelease(id) {
    var all = (R.new_releases || []).concat(R.upcoming || []);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function drawerHTML(item, iv) {
    var meta = (iv.meta || []).map(function (m) {
      return '<div><dt>' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd></div>';
    }).join('');

    var points = (iv.points || []).map(function (p, i) {
      return '<li><span class="n">' + (i + 1 < 10 ? '0' + (i + 1) : (i + 1)) + '</span><p>' + p + '</p></li>';
    }).join('');

    var quote = iv.quote
      ? '<blockquote class="d-quote"><p>“' + esc(iv.quote.text) + '”</p><cite>' + esc(iv.quote.cite) + '</cite></blockquote>'
      : '';

    var tracks = (iv.tracks || []).map(function (t) {
      return '<li><span class="tn">' + esc(t[0]) + '</span><span class="tt' + (t[3] === 'new' ? ' new' : '') + '">' +
        esc(t[1]) + '</span><span class="tm">' + esc(t[2]) + '</span></li>';
    }).join('');

    var links = (iv.links || []).map(function (l) {
      return '<a class="d-link" href="' + esc(l.url) + '" target="_blank" rel="noopener">' +
        '<span><span class="dl-l">' + esc(l.label) + '</span><span class="dl-u">' + esc(l.url) + '</span></span>' +
        '<span class="dl-a" aria-hidden="true">↗</span></a>';
    }).join('');

    var badge = '<span class="rc-tag interview">Interview</span>' +
      (iv.korean_label ? '<span class="rc-tag today">' + esc(iv.korean_label) + '</span>' : '');

    var chapter = iv.chapter ? (
      '<section class="d-sec">' +
        '<div class="d-chapter">' +
          '<span class="ch-lab">' + esc(iv.chapter.lab) + '</span>' +
          '<h4>' + esc(iv.chapter.title) + '</h4>' +
          '<p>' + esc(iv.chapter.desc) + '</p>' +
          '<a href="' + esc(iv.chapter.url) + '" target="_blank" rel="noopener">Read in the book ↗</a>' +
        '</div>' +
      '</section>') : '';

    return '' +
      '<div class="drawer-head">' +
        '<span class="drawer-kicker">' + esc(iv.kind_label || 'INTERVIEW · CURATED SUMMARY') + '</span>' +
        '<button class="drawer-close" type="button" aria-label="Close interview drawer">✕</button>' +
      '</div>' +
      '<div class="drawer-inner">' +
        '<div class="d-hero">' +
          '<div class="d-cover">' + coverHTML(item) + '</div>' +
          '<div>' +
            '<div class="d-artist">' + esc(item.artist) + (item.artist_sub ? ' · ' + esc(item.artist_sub) : '') + '</div>' +
            '<h2 class="d-title" id="drawerTitle">' + esc(item.album_title) + '</h2>' +
            '<p class="d-sub">' + esc(iv.hero_sub || '') + '</p>' +
            '<div class="d-badges">' + badge + '</div>' +
          '</div>' +
        '</div>' +
        '<dl class="d-meta">' + meta + '</dl>' +
        '<section class="d-sec">' +
          '<h3 class="d-sec-h">' + esc(iv.points_title || 'Interview · Key Points') + ' <span class="ko">' + esc(iv.korean_label || '') + '</span></h3>' +
          '<ol class="d-points">' + points + '</ol>' +
          quote +
        '</section>' +
        '<section class="d-sec">' +
          '<h3 class="d-sec-h">Tracklist <span class="ko">' + (iv.tracks || []).length + ' track' + ((iv.tracks || []).length === 1 ? '' : 's') + '</span></h3>' +
          '<ul class="d-tracks">' + tracks + '</ul>' +
          '<p class="ex-foot" style="margin-top:8px">' + esc(iv.tracks_note || '') + '</p>' +
        '</section>' +
        '<section class="d-sec">' +
          '<h3 class="d-sec-h">Source links <span class="ko">Original articles</span></h3>' +
          '<div class="d-links">' + links + '</div>' +
        '</section>' +
        chapter +
        '<p class="d-foot">Summaries and quotes only — read the full originals at the links above · K-POP INC. DAILY</p>' +
      '</div>';
  }

  function openDrawer(id, opener) {
    if (!R) return;
    var item = findRelease(id);
    var iv = R.interviews ? R.interviews[id] : null;
    if (!item || !iv) return;
    var drawer = $('#drawer');
    var backdrop = $('#drawerBackdrop');
    if (!drawer) return;

    drawer.innerHTML = drawerHTML(item, iv);
    document.body.classList.add('drawer-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (backdrop) backdrop.hidden = false;
    lastFocus = opener || document.activeElement;
    var closeBtn = $('.drawer-close', drawer);
    if (closeBtn) {
      closeBtn.addEventListener('click', closeDrawer);
      closeBtn.focus({ preventScroll: true });
    }
    drawer.scrollTop = 0;
  }

  function closeDrawer() {
    var drawer = $('#drawer');
    var backdrop = $('#drawerBackdrop');
    if (!drawer) return;
    document.body.classList.remove('drawer-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (backdrop) backdrop.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function initDrawer() {
    var backdrop = $('#drawerBackdrop');
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) closeDrawer();
    });
  }

  /* ========================================================================
     CHARTS
     ======================================================================== */
  var C = null;

  function changeHTML(str) {
    if (str == null || str === '—' || str === '') return '<span class="chg-same">—</span>';
    if (str === 'NEW') return '<span class="chg-new">NEW</span>';
    if (str.charAt(0) === '▲') return '<span class="chg-up">' + esc(str) + '</span>';
    if (str.charAt(0) === '▼') return '<span class="chg-down">' + esc(str) + '</span>';
    if (str === 'RE') return '<span class="chg-new">RE</span>';
    return '<span class="chg-same">' + esc(str) + '</span>';
  }

  function viewRows(view) {
    var songs = C.songs || [];
    if (view === 'all') {
      return songs.filter(function (s) { return s.allRank != null; })
        .sort(function (a, b) { return a.allRank - b.allRank; })
        .map(function (s) { return { s: s, rank: s.allRank, sub: '', chg: s.chg.all }; });
    }
    if (view === 'billboard') {
      return songs.filter(function (s) { return s.billboard != null; })
        .sort(function (a, b) { return a.billboard.rank - b.billboard.rank; })
        .map(function (s) { return { s: s, rank: s.billboard.rank, sub: s.billboard.chart, chg: s.chg.billboard }; });
    }
    return songs.filter(function (s) { return s[view] != null; })
      .sort(function (a, b) { return a[view] - b[view]; })
      .map(function (s) { return { s: s, rank: s[view], sub: '', chg: s.chg[view] }; });
  }

  function platCell(song, key, view) {
    var on = key === view ? ' col-on' : '';
    var v = '', sub = '';
    var cl = 'c-plat' + on;
    var inner = '';

    if (key === 'melon') {
      if (song.melon == null) inner = '<span class="na" title="Not collected from the public weekly chart">N/A</span>';
      else { v = String(song.melon); sub = song.melonNote ? song.melonNote : ''; }
    } else if (key === 'circle') {
      if (song.circle == null) inner = '<span class="na" title="Outside the public top 10 — not collected">N/A</span>';
      else { v = String(song.circle); sub = song.circlePts || ''; }
    } else if (key === 'spotify') {
      if (song.spotify == null) inner = '<span class="na" title="Not collected from the public weekly chart">N/A</span>';
      else { v = String(song.spotify); sub = song.spotifyStreams || ''; }
    } else if (key === 'billboard') {
      if (song.billboard == null) inner = '<span class="dash">—</span>';
      else { v = String(song.billboard.rank); sub = song.billboard.chart; }
    }

    if (!inner) {
      inner = '<span class="v">' + esc(v) + '</span>' +
        (sub ? '<span class="sub">' + esc(sub) + '</span>' : '');
    }

    var tip = v ? (sub && sub !== 'NEW PEAK' ? ('No. ' + v + ' · ' + sub) : ('No. ' + v)) : '';
    return '<td class="' + cl + ' cen" title="' + esc(v ? tip : '') + '"><div class="c-plat-in">' + inner + '</div></td>';
  }

  /* mobile 1-line row: compact M/C/S/B rank tokens at the right edge.
     In ALL view the best placement is gold; with a platform chip the selected
     chart's rank is gold. */
  function miniPlats(song, view) {
    var keys = ['melon', 'circle', 'spotify', 'billboard'];
    var letters = { melon: 'M', circle: 'C', spotify: 'S', billboard: 'B' };
    var names = { melon: 'Melon', circle: 'Circle', spotify: 'Spotify', billboard: 'Billboard' };
    function val(k) {
      if (k === 'billboard') return song.billboard ? song.billboard.rank : null;
      return song[k] == null ? null : song[k];
    }
    var bestKey = null, bestVal = Infinity;
    keys.forEach(function (k) {
      var v = val(k);
      if (v != null && v < bestVal) { bestVal = v; bestKey = k; }
    });
    var activeKey = view === 'all' ? bestKey : view;
    return '<span class="crow-plats" aria-hidden="true">' + keys.map(function (k) {
      var v = val(k);
      var cls = 'mp' + (k === activeKey ? ' on' : '') + (v == null ? ' off' : '');
      var tip = names[k] + ' ' + (v == null ? 'not listed · N/A' : 'No. ' + v);
      return '<span class="' + cls + '" title="' + tip + '"><i>' + letters[k] + '</i>' + (v == null ? '–' : v) + '</span>';
    }).join('') + '</span>';
  }

  function mobilePlat(song, key, view) {
    var on = key === view ? ' on' : '';
    var val = '', sub = '';
    if (key === 'melon') {
      if (song.melon == null) val = '<span class="na">N/A</span>';
      else { val = String(song.melon); sub = song.melonNote || ''; }
    } else if (key === 'circle') {
      if (song.circle == null) val = '<span class="na">N/A</span>';
      else { val = String(song.circle); sub = song.circlePts || ''; }
    } else if (key === 'spotify') {
      if (song.spotify == null) val = '<span class="na">N/A</span>';
      else { val = String(song.spotify); sub = song.spotifyStreams || ''; }
    } else if (key === 'billboard') {
      if (song.billboard == null) val = '<span class="na">—</span>';
      else { val = String(song.billboard.rank); sub = song.billboard.chart; }
    }
    var lab = key === 'billboard' ? 'Billboard' : (key === 'melon' ? 'Melon' : key === 'circle' ? 'Circle' : 'Spotify');
    return '<div class="ccard-plat' + on + '"><span class="l">' + lab + '</span><span class="v">' + val + '</span>' +
      (sub ? '<span class="s">' + esc(sub) + '</span>' : '') + '</div>';
  }

  function renderExtras() {
    var e = C.extras || {};
    var a = $('#albumList');
    if (a && e.albums) {
      a.innerHTML = e.albums.map(function (x) {
        return '<li><span class="ex-n">' + esc(x[0]) + '</span><span class="ex-t"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></span><span class="ex-r">' + esc(x[3]) + '</span></li>';
      }).join('');
    }
    var g = $('#globalKpopList');
    if (g && e.globalKpop) {
      g.innerHTML = e.globalKpop.map(function (x) {
        return '<li><span class="ex-n">' + esc(x[0]) + '</span><span class="ex-t"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></span><span class="ex-r">' + esc(x[3]) + '</span></li>';
      }).join('');
    }
    var b = $('#billboard200List');
    if (b && e.billboard200) {
      b.innerHTML = e.billboard200.map(function (x) {
        return '<li><span class="ex-n">' + esc(x[0]) + '</span><span class="ex-t"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></span><span class="ex-r ' + esc(x[4]) + '">' + esc(x[3]) + '</span></li>';
      }).join('');
    }
    var set = function (sel, txt) { var el = $(sel); if (el && txt != null) el.textContent = txt; };
    set('#albumsFoot', e.albumsFoot);
    set('#globalKpopFoot', e.globalKpopFoot);
    set('#billboardFoot', e.billboardFoot);
  }

  function initCharts() {
    var tbody = $('#chartBody');
    if (!tbody || !C) return;

    // header / stamp from JSON
    var set = function (sel, txt) { var el = $(sel); if (el && txt != null) el.textContent = txt; };
    set('#chartKicker', C.kicker || '');
    set('#stampLab', C.stamp_lab || '');
    set('#stampNum', C.stamp_num || '');
    set('#stampSub', C.stamp_sub || '');
    var wk = $('#weekMeta');
    if (wk && C.week_meta) wk.innerHTML = C.week_meta;
    var hl = $('#highlightBar');
    if (hl && C.highlight) {
      hl.innerHTML = '<span class="tag">' + esc(C.highlight.tag || 'HIGHLIGHT') + '</span><p>' + (C.highlight.text || '') + '</p>';
    }
    var src = $('#chartsSources');
    if (src && C.sources) {
      src.innerHTML = C.sources.map(function (s) { return '<li><b>' + esc(s.label) + '</b> — ' + s.text + '</li>'; }).join('');
    }

    // chips from JSON views (keeps the same ALL · Melon · Circle · Spotify · Billboard order)
    var chipBox = $('#chartChips');
    if (chipBox && C.views) {
      chipBox.innerHTML = C.views.map(function (v) {
        var ko = v.ko ? ' <span class="ko">' + esc(v.ko) + '</span>' : '';
        return '<button class="chip" type="button" data-view="' + esc(v.id) + '" aria-pressed="' + (v.id === 'all' ? 'true' : 'false') + '">' + esc(v.label) + ko + '</button>';
      }).join('');
    }

    var state = { view: 'all' };
    var chips = $$('.chip');
    var table = $('#chartTable');
    var cards = $('#chartCards');
    var note = $('#viewNote');

    function render() {
      var view = state.view;
      var rows = viewRows(view);

      tbody.innerHTML = rows.map(function (r) {
        var s = r.s;
        var title = esc(s.title) + (s.ko ? '<span class="ko">' + esc(s.ko) + '</span>' : '');
        var fullTitle = s.title + (s.ko ? ' (' + s.ko + ')' : '');
        return '<tr>' +
          '<td class="c-rankcell"><div class="c-rank">' + esc(r.rank) + '</div></td>' +
          '<td class="c-chg">' + changeHTML(r.chg) + '</td>' +
          '<td class="c-song"><div class="c-song-in"><div class="c-title" title="' + esc(fullTitle) + '">' + title + '</div><div class="c-artist" title="' + esc(s.artist) + '">' + esc(s.artist) + '</div></div></td>' +
          platCell(s, 'melon', view) + platCell(s, 'circle', view) + platCell(s, 'spotify', view) + platCell(s, 'billboard', view) +
          '<td class="c-comment"><span class="c-comment-in" title="' + esc(s.comment) + '">' + esc(s.comment) + '</span></td>' +
        '</tr>';
      }).join('');

      if (table) {
        var colIdx = { melon: 4, circle: 5, spotify: 6, billboard: 7 }[view] || 0;
        $$('th', table).forEach(function (th, i) {
          th.classList.toggle('col-on', i + 1 === colIdx);
        });
      }

      cards.innerHTML = rows.map(function (r) {
        var s = r.s;
        var title = esc(s.title) + (s.ko ? '<span class="ko">' + esc(s.ko) + '</span>' : '');
        return '<article class="ccard">' +
          '<button type="button" class="crow" aria-expanded="false">' +
            '<span class="crow-rank">' + esc(r.rank) + '</span>' +
            '<span class="crow-chg c-chg">' + changeHTML(r.chg) + '</span>' +
            '<span class="crow-song"><span class="crow-title">' + title + '</span><span class="crow-artist">' + esc(s.artist) + '</span></span>' +
            miniPlats(s, view) +
          '</button>' +
          '<div class="ccard-detail" hidden>' +
            '<div class="ccard-plats">' +
              mobilePlat(s, 'melon', view) + mobilePlat(s, 'circle', view) + mobilePlat(s, 'spotify', view) + mobilePlat(s, 'billboard', view) +
            '</div>' +
            '<div class="ccard-comment">' + esc(s.comment) + '</div>' +
          '</div>' +
        '</article>';
      }).join('');

      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', String(c.getAttribute('data-view') === view));
      });
      if (note) {
        var pn = (C.platform_notes || {})[view] || '';
        note.innerHTML = '<span class="vn-k">View</span> ' + esc(pn) + ' · <span>' + rows.length + ' songs</span>' +
          '<span class="vn-hint">Tap a song to see its ranks across all four charts and the one-line note</span>';
      }
      if (cards) cards.scrollTop = 0;
    }

    // mobile: tap a row to expand the 4-chart detail + comment
    if (cards) {
      cards.addEventListener('click', function (ev) {
        var t = ev.target;
        var btn = t && t.closest ? t.closest('.crow') : null;
        if (!btn) return;
        var card = btn.closest('.ccard');
        var det = card ? card.querySelector('.ccard-detail') : null;
        if (!det) return;
        var open = !card.classList.contains('is-open');
        card.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
        det.hidden = !open;
      });
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () { state.view = c.getAttribute('data-view'); render(); });
    });

    render();
    renderExtras();
  }

  /* ========================================================================
     boot
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    initRibbon();
    centerActiveTab();
    initDrawer();

    var page = document.body.getAttribute('data-page');
    if (page === 'releases') {
      loadJSON('data/releases.json').then(function (d) { R = d; initReleases(); })
        .catch(function (e) { console.error('releases.json', e); });
    } else if (page === 'charts') {
      loadJSON('data/charts.json').then(function (d) { C = d; initCharts(); })
        .catch(function (e) { console.error('charts.json', e); });
    }
  });

  window.addEventListener('hashchange', centerActiveTab);
})();
