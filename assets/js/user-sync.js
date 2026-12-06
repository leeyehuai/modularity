/* =====================================================================
 * 跨设备用户数据同步（使用痕迹）
 * 只推本机修改过的逻辑键；会话切换后，旧请求不得再落地或继续推送。
 * 主题、字号、语言等显示偏好不在这里同步。
 * ===================================================================== */
(function () {
  'use strict';

  var API_BASE = 'https://notes-api.3229573185.workers.dev';
  var TS_KEY = 'fn-sync-ts';
  var USER_KEY = 'fn-sync-user';
  var PREFS_KEY = 'fn-vocab-prefs';
  var PREFS_PREFIX = 'fn-vocab-prefs:';
  var BASE_KEYS = ['fn-progress-days', 'fn-notify', 'fn-trash', 'fn-feed-likes', 'fn-vocab-familiar'];
  var PER_ITEM_LIMIT = 8000;

  var rawSet = Storage.prototype.setItem;
  var ts = {};
  var dirty = {};
  var ready = false;
  var pushing = false;
  var pushPending = false;
  var pushingContext = null;
  var pulling = null;
  var pushTimer = null;
  var pullTimer = null;
  var pollTimer = null;
  var pollDelay = 180;
  var guestDirty = false;
  var initialUser = '';

  try { ts = JSON.parse(localStorage.getItem(TS_KEY) || '{}') || {}; } catch (e) { ts = {}; }
  if (!ts || typeof ts !== 'object' || Array.isArray(ts)) ts = {};

  function saveTs() {
    try { rawSet.call(localStorage, TS_KEY, JSON.stringify(ts)); } catch (e) {}
  }
  function token() {
    try { return localStorage.getItem('fn-token') || ''; } catch (e) { return ''; }
  }
  function userName() {
    try {
      var c = window.FNCommunity;
      var n = (c && typeof c.currentName === 'function') ? c.currentName() : '';
      if (!n || n === '游客') n = localStorage.getItem('fn-name') || '';
      return (n && n !== '游客') ? String(n) : '';
    } catch (e) { return ''; }
  }
  function loggedIn() { return !!(token() && userName()); }
  function getContext() {
    var c = window.FNCommunity;
    if (c && typeof c.getSyncContext === 'function') return c.getSyncContext();
    return { username: userName(), token: token(), version: 0 };
  }
  function validContext(ctx) {
    var c = window.FNCommunity;
    if (c && typeof c.isSyncContext === 'function') return c.isSyncContext(ctx);
    return !!ctx && ctx.username === userName() && ctx.token === token();
  }
  initialUser = userName();

  function isPrefKey(lg) {
    return typeof lg === 'string' && lg.indexOf(PREFS_PREFIX) === 0 &&
      /^[A-Za-z0-9_-]{1,40}$/.test(lg.slice(PREFS_PREFIX.length));
  }
  function logicalOf(raw, user) {
    if (!raw) return null;
    if (BASE_KEYS.indexOf(raw) !== -1 || raw === PREFS_KEY) return raw;
    var u = user || userName();
    if (!u) return null;
    if (raw === 'fn-temp-' + u) return 'fn-temp';
    if (raw.indexOf('fn-anno-') === 0) {
      var rest = raw.slice(8);
      var suffix = '-' + u;
      if (rest.length > suffix.length && rest.slice(-suffix.length) === suffix) {
        var slug = rest.slice(0, -suffix.length);
        if (slug) return 'fn-anno:' + slug;
      }
    }
    return null;
  }
  function rawOf(lg) {
    if (BASE_KEYS.indexOf(lg) !== -1 || lg === PREFS_KEY || isPrefKey(lg)) {
      return lg === PREFS_KEY || isPrefKey(lg) ? PREFS_KEY : lg;
    }
    var u = userName();
    if (!u) return null;
    if (lg === 'fn-temp') return 'fn-temp-' + u;
    if (lg.indexOf('fn-anno:') === 0) return 'fn-anno-' + lg.slice(8) + '-' + u;
    return null;
  }
  function knownLogicalKey(lg) {
    return BASE_KEYS.indexOf(lg) !== -1 || lg === PREFS_KEY || lg === 'fn-temp' ||
      isPrefKey(lg) || (lg.indexOf('fn-anno:') === 0 && lg.length <= 140);
  }

  function readLogical(lg) {
    var raw = rawOf(lg);
    if (!raw) return { has: false, v: undefined, t: 0 };
    var parsed;
    try {
      var s = localStorage.getItem(raw);
      if (s === null) return { has: false, v: undefined, t: Number(ts[lg]) || 0 };
      parsed = JSON.parse(s);
    } catch (e) { return { has: false, v: undefined, t: Number(ts[lg]) || 0 }; }
    if (isPrefKey(lg)) {
      var deck = lg.slice(PREFS_PREFIX.length);
      var has = parsed && typeof parsed === 'object' && !Array.isArray(parsed) &&
        Object.prototype.hasOwnProperty.call(parsed, deck);
      return { has: has, v: has ? parsed[deck] : undefined, t: Number(ts[lg]) || 0 };
    }
    return { has: true, v: parsed, t: Number(ts[lg]) || 0 };
  }
  function writeLogical(lg, value) {
    var raw = rawOf(lg);
    if (!raw) return false;
    try {
      if (isPrefKey(lg)) {
        var all = {};
        try { all = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (e2) {}
        if (typeof all !== 'object' || Array.isArray(all)) all = {};
        var deck = lg.slice(PREFS_PREFIX.length);
        if (JSON.stringify(all[deck]) === JSON.stringify(value)) return false;
        all[deck] = value;
        rawSet.call(localStorage, PREFS_KEY, JSON.stringify(all));
        return true;
      }
      var next = JSON.stringify(value);
      if (localStorage.getItem(raw) === next) return false;
      rawSet.call(localStorage, raw, next);
      return true;
    } catch (e) { return false; }
  }

  function sanitizeValue(lg, v) {
    if (lg === 'fn-vocab-familiar' && v && typeof v === 'object' && !Array.isArray(v)) {
      var fam = {};
      Object.keys(v).forEach(function (d) {
        fam[d] = Array.isArray(v[d]) ? v[d].slice(0, 250) : [];
      });
      return fam;
    }
    if (lg === 'fn-trash' && Array.isArray(v)) {
      return v.slice(0, 30).map(function (p) {
        if (!p || typeof p !== 'object') return p;
        return {
          slug: p.slug, title: p.title, desc: p.desc, major: p.major, category: p.category,
          tags: p.tags, date: p.date, minutes: p.minutes, issueNumber: p.issueNumber,
          isUserPost: p.isUserPost, isMine: p.isMine, author: p.author,
          title_en: p.title_en, desc_en: p.desc_en, deletedAt: p.deletedAt
        };
      });
    }
    if ((lg === 'fn-temp' || lg.indexOf('fn-anno:') === 0) && Array.isArray(v)) return v.slice(0, 200);
    return v;
  }
  function fitValue(lg, v) {
    v = sanitizeValue(lg, v);
    var s;
    try { s = JSON.stringify(v); } catch (e) { return undefined; }
    if (typeof s === 'undefined') return undefined;
    if (s.length <= PER_ITEM_LIMIT) return v;
    if (Array.isArray(v)) {
      while (v.length > 1 && JSON.stringify(v).length > PER_ITEM_LIMIT) {
        v = v.slice(0, Math.max(1, Math.floor(v.length / 2)));
      }
      return v.length ? v : undefined;
    }
    return undefined;
  }

  /* 只有可安全做结构合并的键在这里处理；允许撤销的键必须整键新者胜。 */
  function mergeValue(lg, local, remote) {
    if (lg === 'fn-progress-days') {
      if (!local || typeof local !== 'object' || !remote || typeof remote !== 'object') return null;
      var days = {};
      Object.keys(remote).forEach(function (k) { days[k] = remote[k]; });
      Object.keys(local).forEach(function (k) {
        if (days[k] === undefined) days[k] = local[k];
        else if (typeof days[k] === 'number' && typeof local[k] === 'number') days[k] = Math.max(days[k], local[k]);
      });
      return days;
    }
    if (lg === 'fn-notify') {
      if (!local || typeof local !== 'object' || !remote || typeof remote !== 'object') return null;
      var notify = {};
      Object.keys(remote).forEach(function (k) { notify[k] = remote[k]; });
      Object.keys(local).forEach(function (k) {
        if (!notify[k]) { notify[k] = local[k]; return; }
        if (typeof notify[k] !== 'object' || typeof local[k] !== 'object') return;
        var merged = {};
        Object.keys(notify[k]).forEach(function (f) { merged[f] = notify[k][f]; });
        Object.keys(local[k]).forEach(function (f) { if (merged[f] === undefined) merged[f] = local[k][f]; });
        if (notify[k].read || local[k].read) merged.read = true;
        notify[k] = merged;
      });
      return notify;
    }
    if (lg === 'fn-temp' || lg.indexOf('fn-anno:') === 0) {
      if (!Array.isArray(local) || !Array.isArray(remote)) return null;
      var notes = local.slice(), ids = {};
      local.forEach(function (n) { if (n && n.id) ids[n.id] = 1; });
      remote.forEach(function (n) {
        if (!n || !n.id || ids[n.id]) return;
        notes.push(n);
      });
      notes.sort(function (a, b) {
        return (Number(b.updatedAt) || Number(b.createdAt) || Number(b.t) || 0) -
          (Number(a.updatedAt) || Number(a.createdAt) || Number(a.t) || 0);
      });
      return notes.slice(0, 200);
    }
    return null;
  }

  function markDirty(lg) {
    if (!knownLogicalKey(lg) || lg === PREFS_KEY) return;
    ts[lg] = Math.max(Date.now(), (Number(ts[lg]) || 0) + 1);
    dirty[lg] = true;
  }
  function onLocalWrite(raw, value, previousValue) {
    if (!loggedIn()) {
      if (logicalOf(raw, '__guest__') || raw === PREFS_KEY) guestDirty = true;
      return;
    }
    if (raw === PREFS_KEY) {
      var prefs = {}, before = {};
      try { prefs = JSON.parse(value) || {}; } catch (e) {}
      try { before = JSON.parse(previousValue) || {}; } catch (e2) {}
      if (typeof prefs !== 'object' || Array.isArray(prefs)) prefs = {};
      if (typeof before !== 'object' || Array.isArray(before)) before = {};
      var decks = {};
      Object.keys(prefs).forEach(function (d) { decks[d] = true; });
      Object.keys(before).forEach(function (d) { decks[d] = true; });
      Object.keys(decks).forEach(function (deck) {
        if (JSON.stringify(prefs[deck]) !== JSON.stringify(before[deck])) markDirty(PREFS_PREFIX + deck);
      });
    } else {
      var lg = logicalOf(raw);
      if (lg && lg !== PREFS_KEY) markDirty(lg);
    }
    saveTs();
    if (ready) schedulePush();
  }
  Storage.prototype.setItem = function (key, value) {
    var previousValue;
    try { if (this === window.localStorage && key === PREFS_KEY) previousValue = localStorage.getItem(PREFS_KEY); } catch (e) {}
    var ret = rawSet.apply(this, arguments);
    try { if (this === window.localStorage) onLocalWrite(key, value, previousValue); } catch (e2) {}
    return ret;
  };

  function collectAll() {
    var items = {};
    for (var i = 0; i < localStorage.length; i++) {
      var raw = localStorage.key(i);
      var parsed;
      try { parsed = JSON.parse(localStorage.getItem(raw)); } catch (e) { continue; }
      if (raw === PREFS_KEY) {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue;
        Object.keys(parsed).forEach(function (deck) {
          var lg = PREFS_PREFIX + deck;
          if (!isPrefKey(lg)) return;
          var fittedPref = fitValue(lg, parsed[deck]);
          if (fittedPref !== undefined) items[lg] = { v: fittedPref, t: Number(ts[lg]) || 0 };
        });
        continue;
      }
      var lg = logicalOf(raw);
      if (!lg || lg === PREFS_KEY) continue;
      var fitted = fitValue(lg, parsed);
      if (fitted !== undefined) items[lg] = { v: fitted, t: Number(ts[lg]) || 0 };
    }
    return items;
  }
  function collectDirty() {
    var items = {}, now = Date.now();
    Object.keys(dirty).forEach(function (lg) {
      var cur = readLogical(lg);
      if (!cur.has) return;
      var fitted = fitValue(lg, cur.v);
      if (fitted === undefined) return;
      items[lg] = { v: fitted, t: Number(ts[lg]) || now };
    });
    return items;
  }
  function expandRemote(keys) {
    var out = {};
    Object.keys(keys || {}).forEach(function (lg) {
      if (!knownLogicalKey(lg)) return;
      var item = keys[lg];
      if (!item || typeof item !== 'object' || item.v === undefined || item.v === null) return;
      var time = Math.max(0, Number(item.t) || 0);
      if (lg === PREFS_KEY && typeof item.v === 'object' && !Array.isArray(item.v)) {
        Object.keys(item.v).forEach(function (deck) {
          var split = PREFS_PREFIX + deck;
          if (isPrefKey(split)) out[split] = { v: item.v[deck], t: time };
        });
        return;
      }
      out[lg] = { v: item.v, t: time };
    });
    return out;
  }

  /* 把远端与当前本机状态合并；返回是否还需要把本机新增部分推回。 */
  function applyRemote(remote) {
    var local = collectAll();
    var names = {}, changed = false, needsPush = false;
    Object.keys(local).forEach(function (k) { names[k] = true; });
    Object.keys(remote).forEach(function (k) { names[k] = true; });
    Object.keys(names).forEach(function (lg) {
      var L = local[lg], R = remote[lg];
      var merged, mergedT;
      if (L && R) {
        merged = mergeValue(lg, L.v, R.v);
        if (merged === null) merged = R.t >= L.t ? R.v : L.v;
      } else {
        merged = L ? L.v : R.v;
      }
      var mergedJson = JSON.stringify(merged);
      var remoteJson = R ? JSON.stringify(R.v) : null;
      var localJson = L ? JSON.stringify(L.v) : null;
      if (mergedJson !== remoteJson) {
        mergedT = Math.max(Date.now(), L ? L.t : 0, R ? R.t + 1 : 0);
        dirty[lg] = true;
        needsPush = true;
      } else {
        mergedT = R.t;
        delete dirty[lg];
      }
      ts[lg] = mergedT;
      if (!L || localJson !== mergedJson) {
        if (writeLogical(lg, merged)) changed = true;
      }
    });
    saveTs();
    return { changed: changed, needsPush: needsPush };
  }
  function notifyUpdated() {
    try { window.dispatchEvent(new CustomEvent('fn-userdata-updated')); } catch (e) {}
  }

  function schedulePush() {
    if (!loggedIn() || !ready) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      pushTimer = null;
      push();
    }, 1500);
  }
  function push() {
    if (!loggedIn() || !ready) return Promise.resolve(false);
    if (pushing) { pushPending = true; return Promise.resolve(false); }
    var items = collectDirty();
    var sentKeys = Object.keys(items);
    if (!sentKeys.length) return Promise.resolve(true);
    var ctx = getContext();
    pushing = true;
    pushingContext = ctx;
    return fetch(API_BASE.replace(/\/$/, '') + '/api/me/kv-state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + ctx.token },
      body: JSON.stringify({ keys: items }),
      keepalive: true
    }).then(function (r) {
      if (!r.ok) throw new Error('sync-failed');
      return r.json();
    }).then(function (d) {
      if (!validContext(ctx) || pushingContext !== ctx) return false;
      sentKeys.forEach(function (lg) {
        var cur = readLogical(lg);
        if (cur.has && Number(ts[lg]) === Number(items[lg].t) &&
            JSON.stringify(fitValue(lg, cur.v)) === JSON.stringify(items[lg].v)) delete dirty[lg];
      });
      if (d && d.keys) {
        var result = applyRemote(expandRemote(d.keys));
        if (result.changed) notifyUpdated();
        if (result.needsPush) pushPending = true;
      }
      saveTs();
      pushing = false;
      pushingContext = null;
      if (pushPending || Object.keys(dirty).length) {
        pushPending = false;
        schedulePush();
      }
      return true;
    }).catch(function () {
      if (validContext(ctx) && pushingContext === ctx) {
        pushing = false;
        pushingContext = null;
      }
      return false;
    });
  }
  function flush() {
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    return push();
  }

  function clearTrackedLocal(user, guestOnly) {
    var kill = [];
    for (var i = 0; i < localStorage.length; i++) {
      var raw = localStorage.key(i);
      var lg = logicalOf(raw, user);
      if (lg && (!guestOnly || BASE_KEYS.indexOf(raw) !== -1 || raw === PREFS_KEY)) kill.push(raw);
    }
    kill.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
  }
  function resetPrevUser() {
    var prev = '';
    try { prev = localStorage.getItem(USER_KEY) || ''; } catch (e) {}
    var cur = userName();
    if (prev === cur) return;
    if (prev) clearTrackedLocal(prev, false);
    else if (cur && (cur !== initialUser || guestDirty)) clearTrackedLocal('', true);
    ts = {};
    dirty = {};
    guestDirty = false;
    saveTs();
    try { rawSet.call(localStorage, USER_KEY, cur); } catch (e) {}
  }

  function pull() {
    if (!loggedIn()) { ready = false; return Promise.resolve(false); }
    if (pulling) return pulling;
    var ctx = getContext();
    resetPrevUser();
    var task = fetch(API_BASE.replace(/\/$/, '') + '/api/me/kv-state', {
      headers: { 'Authorization': 'Bearer ' + ctx.token }
    }).then(function (r) {
      if (!r.ok) throw new Error('sync-failed');
      return r.json();
    }).then(function (d) {
      if (!validContext(ctx)) return false;
      var result = applyRemote(expandRemote(d && d.keys));
      ready = true;
      if (result.changed) notifyUpdated();
      if (result.needsPush) schedulePush();
      return true;
    }).catch(function () { return false; }).then(function (ok) {
      if (pulling === task) pulling = null;
      return ok;
    });
    pulling = task;
    return task;
  }

  function broadcast(force) {
    try { window.dispatchEvent(new CustomEvent('fn-user-sync-refresh', { detail: { force: !!force } })); } catch (e) {}
  }
  function jitterSeconds(sec) {
    return Math.max(30, Math.min(600, sec + (Math.random() * 120 - 60))) * 1000;
  }
  function schedulePoll() {
    if (pollTimer) clearTimeout(pollTimer);
    pollTimer = null;
    if (!loggedIn() || document.hidden) return;
    var ctx = getContext();
    pollTimer = setTimeout(function () {
      pollTimer = null;
      if (!validContext(ctx) || document.hidden) return;
      broadcast(false);
      pull().then(function (ok) {
        if (!validContext(ctx)) return;
        pollDelay = ok ? 180 : Math.min(600, pollDelay * 2);
        schedulePoll();
      });
    }, jitterSeconds(pollDelay));
  }
  function refreshNow(force) {
    if (!loggedIn()) return Promise.resolve(false);
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    broadcast(!!force);
    return pull().then(function (ok) {
      if (ok) pollDelay = 180;
      schedulePoll();
      return ok;
    });
  }
  function resetSession() {
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    if (pullTimer) { clearTimeout(pullTimer); pullTimer = null; }
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    ready = false;
    pushing = false;
    pushPending = false;
    pushingContext = null;
    pulling = null;
    dirty = {};
    pollDelay = 180;
  }

  function boot() {
    if (loggedIn()) refreshNow(false);
    window.addEventListener('fn-session-changed', function () {
      resetSession();
      if (!loggedIn()) { resetPrevUser(); return; }
      pullTimer = setTimeout(function () {
        pullTimer = null;
        refreshNow(true);
      }, 0);
    });
    window.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      if (e.key === PREFS_KEY) onLocalWrite(PREFS_KEY, e.newValue, e.oldValue);
      else onLocalWrite(e.key, e.newValue, e.oldValue);
    });
    window.addEventListener('pagehide', flush);
    window.addEventListener('pageshow', function () { refreshNow(false); });
    window.addEventListener('online', function () { refreshNow(false); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
        flush();
      } else {
        refreshNow(false);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.FNUserSync = { pull: pull, push: push, flush: flush, refresh: refreshNow };
})();
