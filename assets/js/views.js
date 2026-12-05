/* 浏览计数表 —— 远端优先 / 本地降级
 * 与 quiz.js / community.js profile 同一套策略：
 *   - 本地先同步返回（UI 即时），后台异步与 Worker 合并
 *   - 登录时主动拉远端覆盖本地缓存
 *   - 节流 + beforeunload flush，避免频繁请求
 *   - Worker 端 merge 取 max，防止换设备丢阅读数历史
 */
window.FNViews = (function () {
  'use strict';
  var LS_KEY = 'fn-views';
  var SESSION_KEY = 'fn-views-session';
  var API_BASE = window.FN_API_BASE || 'https://notes-api.3229573185.workers.dev';
  var _cache = null;        // 当前内存中的完整计数
  var _remoteSynced = false; // 是否已完成一次 Worker 拉取
  var _syncTimer = null;

  function _readLocal() {
    try {
      var obj = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }
  function _writeLocal(obj) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(obj || {})); } catch (e) {}
  }
  function _token() {
    try { return localStorage.getItem('fn-token') || ''; } catch (e) { return ''; }
  }

  /* 从 Worker 拉取，与本地 merge（取 max） */
  function _syncFromRemote() {
    var token = _token();
    if (!token || !API_BASE || _remoteSynced) return;
    fetch(API_BASE.replace(/\/$/, '') + '/api/me/read-counts', {
      headers: { 'Authorization': 'Bearer ' + token }
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d !== 'object') return;
        // 两边取 max（阅读数是单调递增的历史计数，不应该倒退）
        var merged = {};
        var keys = Object.keys(_cache || {});
        Object.keys(d).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
        keys.forEach(function (k) {
          merged[k] = Math.max(Number(_cache[k]) || 0, Number(d[k]) || 0);
        });
        _cache = merged;
        _writeLocal(_cache);
        _remoteSynced = true;
      }).catch(function () { /* Worker 不可达时静默 */ });
  }

  /* 节流 PUT 远端（发送当前本地全量，后端再 merge max） */
  function _syncToRemote() {
    var token = _token();
    if (!token || !API_BASE) return;
    if (_syncTimer) clearTimeout(_syncTimer);
    _syncTimer = setTimeout(function () {
      fetch(API_BASE.replace(/\/$/, '') + '/api/me/read-counts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify(_cache || {})
      }).catch(function () {});
      _syncTimer = null;
    }, 2500);
  }

  /* 页面卸载时 flush 队列 */
  if (!window.__viewsBeforeUnloadHookInstalled) {
    window.addEventListener('beforeunload', function () {
      if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
      if (_cache && Object.keys(_cache).length) _syncToRemote();
    });
    window.__viewsBeforeUnloadHookInstalled = true;
  }

  /* 登录成功后主动触发一次远端拉取（换设备无缝） */
  if (!window.__viewsLoginHookInstalled) {
    window.addEventListener('fn-session-changed', function () {
      _remoteSynced = false;
      _syncFromRemote();
    });
    window.__viewsLoginHookInstalled = true;
  }

  /* 保证 _cache 已初始化（首次调用时触发 Worker 拉取） */
  function _ensureInit() {
    if (!_cache) { _cache = _readLocal(); _syncFromRemote(); }
  }

  function getViews(slug) {
    _ensureInit();
    var n = _cache[slug];
    return (typeof n === 'number' && isFinite(n) && n > 0) ? Math.floor(n) : 0;
  }

  function incrViews(slug) {
    if (!slug) return 0;
    _ensureInit();
    /* 同一浏览器会话内，重复打开同一篇文章不重复计数（防刷） */
    try {
      var seen = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]');
      if (Array.isArray(seen) && seen.indexOf(slug) !== -1) return getViews(slug);
      seen.push(slug);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(seen));
    } catch (e) {}

    _cache[slug] = (_cache[slug] || 0) + 1;
    _writeLocal(_cache);
    _syncToRemote();
    return _cache[slug];
  }

  /* 榜单：按阅读数降序，取前 n；阅读数相同时日期新者靠前 */
  function topPosts(list, n) {
    return (list || [])
      .slice()
      .sort(function (a, b) {
        var va = getViews(a.slug), vb = getViews(b.slug);
        if (vb !== va) return vb - va;
        return (b.date || '') < (a.date || '') ? 1 : -1;
      })
      .slice(0, n || 3);
  }

  /* 大数字格式化：1234 → 1.2k */
  function fmt(n) {
    n = Math.floor(n || 0);
    if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  /* 暴露给 community.js 登录后调用（手动触发一次 Worker 拉取） */
  function syncFromRemote() { _remoteSynced = false; _ensureInit(); _syncFromRemote(); }
  function flushRemoteSync() { if (_cache) _syncToRemote(); }

  return { getViews: getViews, incrViews: incrViews, topPosts: topPosts, fmt: fmt,
           syncFromRemote: syncFromRemote, flushRemoteSync: flushRemoteSync };
})();
