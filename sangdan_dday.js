/* 초등상인 오픈 카운트다운 — 현게임 홈 왼쪽 아래 작은 배지 (12월 2일 오픈, 12월 31일까지 표시) */
(function () {
  try {
    var OPEN = Date.UTC(2026, 11, 1, 15, 0, 0);   // 2026-12-02 00:00 (한국 시간)
    var END = Date.UTC(2026, 11, 31, 15, 0, 0);   // 2027-01-01 00:00 (한국 시간)
    var now = Date.now();
    if (now >= END) return;
    try { if (sessionStorage.getItem('sd_dday_x') === '1') return; } catch (e) {}
    var day = 86400000, kst = function (t) { return Math.floor((t + 9 * 3600000) / day); };
    var left = kst(OPEN) - kst(now), big, small;
    if (left > 0) { big = 'D-' + left; small = '시즌 0 「첫 장날」 오픈까지 · 12월 31일 종료'; }
    else if (left === 0) { big = 'D-DAY'; small = '시즌 0 「첫 장날」 오늘 오픈! · 12월 31일 종료'; }
    else { big = 'OPEN'; small = '시즌 0 「첫 장날」 · 12월 31일 종료 · 🔥성장 3배'; }
    var css = document.createElement('style');
    css.textContent =
      '#sdDday{position:fixed;left:14px;bottom:14px;z-index:9000;display:flex;align-items:center;gap:10px;padding:8px 30px 8px 10px;border-radius:14px;' +
      'background:linear-gradient(135deg,#2a1406,#5a2a08);border:2px solid #e0a23a;box-shadow:0 6px 18px rgba(0,0,0,.35);color:#fff;text-decoration:none;' +
      'font-family:inherit;max-width:calc(100vw - 28px);animation:sdIn .5s ease-out}' +
      '#sdDday b{display:block;min-width:58px;padding:6px 8px;border-radius:10px;background:linear-gradient(180deg,#ffe08a,#e08a1e);color:#3a1600;font-size:20px;font-weight:900;text-align:center;letter-spacing:1px}' +
      '#sdDday span{font-size:13px;line-height:1.35;font-weight:700;color:#ffe9c2}#sdDday span em{display:block;font-style:normal;font-size:16px;font-weight:900;color:#fff}' +
      '#sdDday i{position:absolute;right:8px;top:4px;font-style:normal;font-size:14px;color:#e8c690;cursor:pointer;padding:2px 4px}' +
      '#sdDday:hover{filter:brightness(1.08)}@keyframes sdIn{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}' +
      '@media (max-width:520px){#sdDday{left:8px;bottom:8px;padding:6px 26px 6px 8px}#sdDday b{font-size:16px;min-width:48px}#sdDday span{font-size:11px}#sdDday span em{font-size:14px}}';
    var a = document.createElement('a');
    a.id = 'sdDday'; a.href = '/arcade/intro/sangdan/'; a.target = '_blank'; a.rel = 'noopener';
    a.title = '초등상인 소개 보기';
    a.innerHTML = '<b>' + big + '</b><span>' + small + '<em>⚔ 초등상인</em></span><i title="닫기">✕</i>';
    a.querySelector('i').addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); a.remove();
      try { sessionStorage.setItem('sd_dday_x', '1'); } catch (x) {}
    });
    var go = function () { document.head.appendChild(css); document.body.appendChild(a); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  } catch (e) {}
})();
