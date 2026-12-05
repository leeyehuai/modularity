/* 启动封面编排 v8 —— 纯 CSS 方块拼合（不再等 video）
 * ---------------------------------------------------------------
 * 节奏：0.95s 拼完 + 0.9s 停 + 0.42s 淡出 → 共 ≈2.3s
 * 移动端/离线秒秒都能看，没有视频依赖
 * --------------------------------------------------------------- */
(function () {
  'use strict';

  var SPLASH_KEY = 'fn-splash-shown';
  var embedded = /[?&]embed=1/.test(location.search);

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

  if (embedded) {
    removeSplashSilently();
    return;
  }

  if (alreadyShown() || /[?&]from=auth/.test(location.search) || /[?&]guest=1/.test(location.search)) {
    markShown();
    removeSplashSilently();
    return;
  }

  var splash = document.getElementById('splash');
  if (!splash) return;

  /* 动画定时器集合：点击“跳过”时全部取消，避免动画残留 */
  var timers = [];
  var dismissed = false;

  function readSession() {
    try {
      var token = localStorage.getItem('fn-token') || '';
      var name = localStorage.getItem('fn-name') || '';
      return !!(token && name);
    } catch (e) { return false; }
  }

  function dismiss(skipped) {
    if (dismissed) return;
    dismissed = true;
    timers.forEach(function (id) { clearTimeout(id); });
    timers.length = 0;
    markShown();
    if (skipped) {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
      return;
    }
    splash.classList.add('splash-out');
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, 500);
  }

  window.FNSplashDismiss = function () { dismiss(true); };

  /* 跳过按钮：不想看动画、或动画卡住时点击即可立刻进入 */
  var skipBtn = document.getElementById('splashSkip');
  if (skipBtn) {
    skipBtn.addEventListener('click', function () { dismiss(true); });
  }

  /* 拼合 0.95s + 停 0.9s → 路由切换 */
  timers.push(setTimeout(function () {
    splash.classList.add('splash-settled');
  }, 950));

  timers.push(setTimeout(function () {
    dismiss(false);
  }, 1850));
})();
