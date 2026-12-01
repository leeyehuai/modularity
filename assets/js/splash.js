/* 启动封面编排 v8 —— 纯 CSS 方块拼合（不再等 video）
 * ---------------------------------------------------------------
 * 节奏：0.95s 拼完 + 0.9s 停 + 0.42s 淡出 → 共 ≈2.3s
 * 移动端/离线秒秒都能看，没有视频依赖
 * --------------------------------------------------------------- */
(function () {
  'use strict';

  var SPLASH_KEY = 'fn-splash-shown';

  function alreadyShown() {
    try { return sessionStorage.getItem(SPLASH_KEY) === '1'; }
    catch (e) { return false; }
  }
  function markShown() {
    try { sessionStorage.setItem(SPLASH_KEY, '1'); } catch (e) {}
  }
  function removeSplashSilently() {
    var el = document.getElementById('splash');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  if (alreadyShown() || /[?&]from=auth/.test(location.search) || /[?&]guest=1/.test(location.search)) {
    markShown();
    removeSplashSilently();
    return;
  }

  var splash = document.getElementById('splash');
  if (!splash) return;

  function readSession() {
    try {
      var token = localStorage.getItem('fn-token') || '';
      var name = localStorage.getItem('fn-name') || '';
      return !!(token && name);
    } catch (e) { return false; }
  }

  function dismiss() {
    markShown();
    splash.classList.add('splash-out');
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, 500);
  }

  /* 拼合 0.95s + 停 0.9s → 路由切换 */
  setTimeout(function () {
    splash.classList.add('splash-settled');
  }, 950);

  setTimeout(function () {
    if (/[?&]guest=1/.test(location.search)) { dismiss(); return; }
    if (!readSession()) {
      markShown();
      window.location.replace('auth.html');
      return;
    }
    dismiss();
  }, 1850);
})();
