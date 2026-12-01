/* =====================================================================
   현게임 기록 잇기 (hg_sync.js) — 초등섬 기록을 한 주소로 모아요
   현게임 주소가 여러 개라(hyungame.com · hyungame.duckdns.org · hyunstock.duckdns.org)
   브라우저는 주소마다 기록을 따로 보관해요. 그래서 같은 섬이 두 개 생기면
   옛날 섬이 새 섬을 덮어쓰는 일이 생겼어요(2026-12-01).
   이제 초등섬은 hyungame.duckdns.org 한 곳으로 모아요.
   - 다른 주소로 들어오면: 그 주소의 섬을 들고 hyungame.duckdns.org로 옮겨 가요.
     (학교에서 그 주소가 막혀 있으면 지금 주소에서 그대로 해요)
   - 두 곳에 섬이 다 있으면 최근에 논 섬을 쓰고, 다른 섬은 '바로 전 섬'으로 보관해요.
   © 현게임
   ===================================================================== */
(function () {
  'use strict';
  // 서버가 응답 속 주소 글자를 바꿔 끼우는 일이 있어서(sub_filter) 주소를 조각으로 나눠 적어요
  var DUCK = 'hyungame' + '.' + 'duckdns' + '.' + 'org', COM = 'hyungame' + '.' + 'com', STOCK = 'hyunstock' + '.' + 'duckdns' + '.' + 'org';
  var PRIMARY = DUCK;
  var DOMAINS = [COM, DUCK, STOCK];
  var KEY = 'scienceIsland' + '.v1';            // 초등섬 기록
  var BACKUP = 'scienceIsland' + '.backup';     // 바로 전 섬(게임의 되돌리기 버튼이 씀)
  var CARRY = /^scienceIsland/;                 // 함께 옮길 기록 이름
  var FLAG = 'hgsync.tried', MFAIL = 'hgmove.fail', MDONE = 'hgmove.done';
  var host = location.hostname.replace(/^www\./, '');
  if (DOMAINS.indexOf(host) < 0) return;        // 내 컴퓨터 시험 주소 등은 건너뜀
  function ls() { try { return window.localStorage; } catch (e) { return null; } }
  var L = ls(); if (!L) return;
  function has() { try { var v = L.getItem(KEY); return !!(v && v.length > 2); } catch (e) { return false; } }
  function others() { return DOMAINS.filter(function (d) { return d !== host; }); }
  function syncURL(d, back, tried) {
    return 'https://' + d + '/arcade/sync.html?back=' + encodeURIComponent(back) + '&tried=' + encodeURIComponent(tried);
  }
  function parse(s) { try { return JSON.parse(s); } catch (e) { return null; } }
  function when(o) { return o ? Math.max(+o.savedAt || 0, +(o.cloud && o.cloud.at) || 0) : 0; }
  function stripHash(name) {
    var clean = location.hash.replace(new RegExp('[#&]?' + name + '=[^&]*'), '').replace(/^#&/, '#');
    try { history.replaceState(null, '', location.pathname + location.search + (clean && clean !== '#' ? clean : '')); } catch (e) { }
  }
  /* 들고 온 기록을 이 주소 기록과 합치기 — 바뀌었으면 true */
  function merge(data) {
    var inc = data && data[KEY];
    if (!inc || inc.length <= 2) return false;
    if (!has()) {
      for (var k in data) if (CARRY.test(k) && typeof data[k] === 'string') try { L.setItem(k, data[k]); } catch (e) { }
      return true;
    }
    var cur = L.getItem(KEY);
    if (cur === inc) return false;
    var a = parse(cur), b = parse(inc);
    if (!b || !b.name) return false;
    for (var k2 in data) if (CARRY.test(k2) && k2 !== KEY && k2 !== BACKUP && L.getItem(k2) == null && typeof data[k2] === 'string') try { L.setItem(k2, data[k2]); } catch (e) { }
    if (a && when(a) >= when(b)) {               // 이 주소 섬이 더 최근 → 들고 온 섬은 '바로 전 섬'으로 보관
      try { L.setItem(BACKUP, inc); } catch (e) { }
      return false;
    }
    try { L.setItem(BACKUP, cur); L.setItem(KEY, inc); } catch (e) { }   // 들고 온 섬이 더 최근 → 그 섬으로, 이 주소 섬은 보관
    return true;
  }

  // ⓪ 다른 주소에서 섬을 들고 옮겨 왔을 때 (모으는 주소)
  var mv = /[#&]hgmove=([^&]*)/.exec(location.hash);
  if (mv) {
    var changed = false;
    if (mv[1] !== 'none') { var dm = parse(decodeURIComponent(mv[1])); if (dm) changed = merge(dm); }
    try { L.setItem(FLAG, String(Date.now())); L.setItem(MDONE, String(Date.now())); } catch (e) { }
    stripHash('hgmove');
    if (changed) { location.reload(); return; }
  }

  // ① 다른 주소에서 기록을 들고 돌아왔을 때 (기록 잇기)
  var m = /[#&]hgsync=([^&]*)/.exec(location.hash);
  if (m) {
    var got = false;
    if (m[1] !== 'none') { var ds = parse(decodeURIComponent(m[1])); if (ds) got = merge(ds); }
    try { L.setItem(FLAG, String(Date.now())); } catch (e) { }
    stripHash('hgsync');
    if (got) { location.reload(); return; }
  }

  function ping(d, ok, fail) {
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; fail(); } }, 3500);
    fetch('https://' + d + '/arcade/hg_sync.js?ping=' + Date.now(), { mode: 'no-cors', cache: 'no-store' })
      .then(function () { if (done) return; done = true; clearTimeout(t); ok(); })
      .catch(function () { if (done) return; done = true; clearTimeout(t); fail(); });
  }

  function go(manual) {
    var list = others(); if (!list.length) return false;
    try { L.setItem(FLAG, String(Date.now())); } catch (e) { }
    var back = location.href.split('#')[0];
    // 그 주소가 열리는 학교인지 먼저 살짝 확인 (막힌 학교에서 오류 화면이 뜨지 않게)
    var tryAt = function (i) {
      if (i >= list.length) { if (manual) alert('다른 현게임 주소에 연결할 수 없어요. (학교에서 막혀 있을 수 있어요)'); return; }
      ping(list[i], function () { location.href = syncURL(list[i], back, host); }, function () { tryAt(i + 1); });
    };
    tryAt(0);
    return true;
  }

  // 게임에서 버튼으로 부를 수 있게
  window.HGSYNC = { has: has, pull: function () { return go(true); }, primary: PRIMARY };

  if (window.top !== window.self) return;
  var isIsland = /^\/island(\/|$)/.test(location.pathname);

  // ② 초등섬을 다른 주소로 열었으면 → 섬을 들고 hyungame.duckdns.org로 옮겨 가기
  if (isIsland && host !== PRIMARY && !m && !mv) {
    var lastFail = 0; try { lastFail = +L.getItem(MFAIL) || 0; } catch (e) { }
    if (Date.now() - lastFail > 30 * 60000) {              // 막힌 학교면 30분 동안 다시 안 해 봄
      var de = document.documentElement, vis = de.style.visibility;
      de.style.visibility = 'hidden';                      // 옮겨 가는 동안 화면이 번쩍이지 않게
      var show = function () { de.style.visibility = vis; };
      var guard = setTimeout(show, 4500);
      ping(PRIMARY, function () {
        var data = {}, n = 0;
        try { for (var i = 0; i < L.length; i++) { var k = L.key(i); if (CARRY.test(k)) { data[k] = L.getItem(k); n++; } } } catch (e) { }
        var done0 = 0; try { done0 = +L.getItem(MDONE) || 0; } catch (e) { }
        var fresh = !done0 || when(parse(L.getItem(KEY))) > done0;   // 한 번 옮긴 뒤 여기서 또 놀았을 때만 다시 들고 감
        var pay = n && has() && fresh ? encodeURIComponent(JSON.stringify(data)) : 'none';
        if (pay.length > 1800000) { clearTimeout(guard); show(); return; }   // 너무 크면 옮기지 않고 여기서 해요
        try { L.setItem(MDONE, String(Date.now())); } catch (e) { }
        var h = location.hash.replace(/^#/, '');
        location.replace('https://' + PRIMARY + location.pathname + location.search + '#hgmove=' + pay + (h ? '&' + h : ''));
      }, function () {
        try { L.setItem(MFAIL, String(Date.now())); } catch (e) { }
        clearTimeout(guard); show();
      });
      return;
    }
  }

  // ③ 이 주소에 기록이 없으면 한 번만 자동으로 가져오기 (실패했으면 3일 동안 다시 안 함)
  if (has() || m || mv) return;
  var last = 0; try { last = +L.getItem(FLAG) || 0; } catch (e) { }
  if (Date.now() - last < 3 * 864e5) return;
  go(false);
})();
