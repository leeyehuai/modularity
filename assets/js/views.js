/* 阅读计数：按账号隔离，本地与远端取最大值，并应用服务端合并结果。 */
window.FNViews = (function () {
  'use strict';
  var LS_KEY = 'fn-views';
  var LS_USER_PREFIX = 'fn-views:u:';
  var SESSION_KEY = 'fn-views-session';
  var API_BASE = window.FN_API_BASE || 'https://notes-api.3229573185.workers.dev';
  var _cache = null;
  var _remoteSynced = false;
  var _syncTimer = null;
  var _pulling = null;
  var _pushing = false;
  var _pushingContext = null;
  var _pushPending = false;
  var _dirty = false;

  function _name() {
    try {
      var c = window.FNCommunity;
      if (c && c.isLoggedIn && c.isLoggedIn() && c.currentName) {
        var n = String(c.currentName() || '');
        if (n && n !== '游客') return n;
      }
    } catch (e) {}
    return '';
  }
  function _key() {
    var name = _name();
    return name ? LS_USER_PREFIX + name.toLowerCase() : LS_KEY;
  }
  var legacyMigrationAllowed = !!_name();
  function _readLocal() {
    try {
      var key = _key();
      if (key !== LS_KEY && legacyMigrationAllowed && !localStorage.getItem(key)) {
        var legacy = localStorage.getItem(LS_KEY);
        if (legacy) {
          localStorage.setItem(key, legacy);
          localStorage.removeItem(LS_KEY);
        }
      }
      var obj = JSON.parse(localStorage.getItem(key) || '{}');
      return (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
    } catch (e) { return {}; }
  }
  function _writeLocal(obj) {
    try { localStorage.setItem(_key(), JSON.stringify(obj || {})); } catch (e) {}
  }
  function _context() {
    var c = window.FNCommunity;
    return c && c.getSyncContext ? c.getSyncContext() : null;
  }
  function _valid(ctx) {
    var c = window.FNCommunity;
    return !!ctx && ctx.token && (!c.isSyncContext || c.isSyncContext(ctx));
  }
  function _counts(obj) {
    var out = {};
    Object.keys(obj || {}).forEach(function (k) {
      var n = Math.max(0, Math.floor(Number(obj[k]) || 0));
      if (n) out[k] = n;
    });
    return out;
  }
  function _mergeRemote(remote) {
    var local = _counts(_cache || _readLocal());
    var remoteSafe = _counts(remote);
    var merged = {}, keys = Object.keys(local);
    Object.keys(remoteSafe).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
    keys.forEach(function (k) { merged[k] = Math.max(local[k] || 0, remoteSafe[k] || 0); });
    var changed = JSON.stringify(merged) !== JSON.stringify(local);
    _cache = merged;
    if (changed) {
      _writeLocal(merged);
      try { window.dispatchEvent(new CustomEvent('fn-views-updated')); } catch (e) {}
    }
    _dirty = JSON.stringify(merged) !== JSON.stringify(remoteSafe);
    return merged;
  }

  function _syncFromRemote(force) {
    var ctx = _context();
    if (!_valid(ctx) || !API_BASE || _pulling || (_remoteSynced && !force)) return Promise.resolve(false);
    var task = fetch(API_BASE.replace(/\/$/, '') + '/api/me/read-counts', {
      headers: { 'Authorization': 'Bearer ' + ctx.token }
    }).then(function (r) {
      if (!r.ok) throw new Error('sync-failed');
      return r.json();
    }).then(function (d) {
      if (!_valid(ctx)) return false;
      _mergeRemote(d || {});
      _remoteSynced = true;
      if (_dirty) _syncToRemote(true);
      return true;
    }).catch(function () { return false; }).then(function (ok) {
      if (_pulling === task) _pulling = null;
      return ok;
    });
    _pulling = task;
    return task;
  }

  function _syncToRemote(immediate) {
    var ctx = _context();
    if (!_valid(ctx) || !API_BASE) return;
    if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
    function run() {
      if (_pushing) { _pushPending = true; return; }
      var runCtx = _context();
      if (!_valid(runCtx)) return;
      var snapshot = _counts(_cache || _readLocal());
      _pushing = true;
      _pushingContext = runCtx;
      fetch(API_BASE.replace(/\/$/, '') + '/api/me/read-counts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + runCtx.token },
        body: JSON.stringify(snapshot),
        keepalive: true
      }).then(function (r) {
        if (!r.ok) throw new Error('sync-failed');
        return r.json();
      }).then(function (d) {
        if (!_valid(runCtx) || _pushingContext !== runCtx) return;
        if (d && d.merged) _mergeRemote(d.merged);
        else _dirty = JSON.stringify(_counts(_cache || _readLocal())) !== JSON.stringify(snapshot);
        _pushing = false;
        _pushingContext = null;
        if (_pushPending || _dirty) {
          _pushPending = false;
          _syncToRemote(true);
        }
      }).catch(function () {
        if (!_valid(runCtx) || _pushingContext !== runCtx) return;
        _dirty = true;
        _pushing = false;
        _pushingContext = null;
      });
    }
    if (immediate) run();
    else _syncTimer = setTimeout(function () { _syncTimer = null; run(); }, 2500);
  }

  function _ensureInit() {
    if (!_cache) {
      _cache = _readLocal();
      _syncFromRemote(false);
    }
  }
  function getViews(slug) {
    _ensureInit();
    var n = _cache[slug];
    return (typeof n === 'number' && isFinite(n) && n > 0) ? Math.floor(n) : 0;
  }
  function incrViews(slug) {
    if (!slug) return 0;
    _ensureInit();
    try {
      var seen = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]');
      if (Array.isArray(seen) && seen.indexOf(slug) !== -1) return getViews(slug);
      seen.push(slug);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(seen));
    } catch (e) {}
    _cache[slug] = (_cache[slug] || 0) + 1;
    _dirty = true;
    _writeLocal(_cache);
    _syncToRemote(false);
    return _cache[slug];
  }
  function topPosts(list, n) {
    return (list || []).slice().sort(function (a, b) {
      var va = getViews(a.slug), vb = getViews(b.slug);
      if (vb !== va) return vb - va;
      return (b.date || '') < (a.date || '') ? 1 : -1;
    }).slice(0, n || 3);
  }
  function fmt(n) {
    n = Math.floor(n || 0);
    if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  window.addEventListener('beforeunload', function () { if (_cache) _syncToRemote(true); });
  window.addEventListener('pagehide', function () { if (_cache) _syncToRemote(true); });
  window.addEventListener('fn-user-sync-refresh', function () {
    _syncFromRemote(true);
  });

  return {
    getViews: getViews,
    incrViews: incrViews,
    topPosts: topPosts,
    fmt: fmt,
    syncFromRemote: function (force) {
      _remoteSynced = false;
      _ensureInit();
      return _syncFromRemote(force !== false);
    },
    flushRemoteSync: function () { if (_cache) _syncToRemote(true); },
    clearCache: function (previousName, removeLocal) {
      legacyMigrationAllowed = false;
      if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
      _cache = null;
      _remoteSynced = false;
      _pulling = null;
      _pushing = false;
      _pushingContext = null;
      _pushPending = false;
      _dirty = false;
      if (removeLocal && previousName) {
        try { localStorage.removeItem(LS_USER_PREFIX + String(previousName).toLowerCase()); } catch (e) {}
      }
    }
  };
})();
