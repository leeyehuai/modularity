/* =====================================================================
 * 跨设备用户数据同步（使用痕迹）
 * ---------------------------------------------------------------------
 * 错题本 / 背单词 / 收藏点赞 / 阅读进度已有专用接口，但下面这些数据
 * 过去只存在本机 localStorage，换设备（电脑 → 手机）就“消失”：
 *   fn-progress-days      学习打卡（热力图 / 连续天数）
 *   fn-notify             通知中心已读状态
 *   fn-trash              回收站
 *   fn-feed-likes         学习圈点赞
 *   fn-vocab-prefs        每关词数选择
 *   fn-temp-<user>        摘录批注
 *   fn-anno-<slug>-<user> 文章批注
 *
 * 本模块把这些键打包同步到 Worker /api/me/kv-state：
 *   - 登录成功 / 页面加载 → 拉取远端，按“键级时间戳 + 结构合并”落地
 *   - 本地写入 → 1.5s 防抖推送
 *   - 退出后换账号登录 → 清空上一个账号在本机的同步痕迹再拉取
 * 只同步当前账号自己的数据，服务端按 token 归属存取。
 * ===================================================================== */
(function () {
  'use strict';

  var API_BASE = 'https://notes-api.3229573185.workers.dev';
  var TS_KEY = 'fn-sync-ts';       /* 每个逻辑键的最后修改时间 */
  var USER_KEY = 'fn-sync-user';   /* 上一次同步的账号 */
  var BASE_KEYS = ['fn-progress-days', 'fn-notify', 'fn-trash', 'fn-feed-likes', 'fn-vocab-prefs', 'fn-vocab-familiar'];
  var PER_ITEM_LIMIT = 8000;       /* 单个键序列化上限（Worker 侧 9000） */

  var rawSet = Storage.prototype.setItem;
  var ts = {};
  var ready = false;      /* 首次拉取完成前不推送，避免用旧数据覆盖云端 */
  var pushing = false;
  var pushTimer = null;
  var pullTimer = null;

  try { ts = JSON.parse(localStorage.getItem(TS_KEY) || '{}') || {}; } catch (e) { ts = {}; }
  if (!ts || typeof ts !== 'object') ts = {};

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

  /* ---------------- 逻辑键 ↔ 实际 localStorage 键 ---------------- */
  function logicalOf(raw, user) {
    if (!raw) return null;
    if (BASE_KEYS.indexOf(raw) !== -1) return raw;
    var u = user || userName();
    if (!u) return null;
    if (raw === 'fn-temp-' + u) return 'fn-temp';
    var prefix = 'fn-anno-';
    if (raw.indexOf(prefix) === 0) {
      var rest = raw.slice(prefix.length);
      var suffix = '-' + u;
      if (rest.length > suffix.length && rest.slice(-suffix.length) === suffix) {
        var slug = rest.slice(0, -suffix.length);
        if (slug) return 'fn-anno:' + slug;
      }
    }
    return null;
  }
  function rawOf(lg) {
    if (BASE_KEYS.indexOf(lg) !== -1) return lg;
    var u = userName();
    if (!u) return null;
    if (lg === 'fn-temp') return 'fn-temp-' + u;
    if (lg.indexOf('fn-anno:') === 0) return 'fn-anno-' + lg.slice(8) + '-' + u;
    return null;
  }

  /* ---------------- 体积裁剪：回收站去掉正文，只同步可恢复的元信息 ---------------- */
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
    if ((lg === 'fn-temp' || lg.indexOf('fn-anno:') === 0) && Array.isArray(v)) {
      return v.slice(0, 200);
    }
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

  /* ---------------- 结构合并（尽量不丢任何一端的痕迹） ---------------- */
  function mergeValue(lg, local, remote) {
    if (local === undefined || local === null) return remote;
    if (remote === undefined || remote === null) return local;
    if (lg === 'fn-progress-days') {
      var days = {};
      Object.keys(remote || {}).forEach(function (k) { days[k] = remote[k]; });
      Object.keys(local || {}).forEach(function (k) {
        if (days[k] === undefined) days[k] = local[k];
        else if (typeof days[k] === 'number' && typeof local[k] === 'number') days[k] = Math.max(days[k], local[k]);
      });
      return days;
    }
    if (lg === 'fn-vocab-familiar') {
      if (!local || typeof local !== 'object' || Array.isArray(local)) return remote;
      if (!remote || typeof remote !== 'object' || Array.isArray(remote)) return local;
      var fam = {};
      Object.keys(local).forEach(function (d) {
        fam[d] = Array.isArray(local[d]) ? local[d].slice() : [];
      });
      Object.keys(remote).forEach(function (d) {
        if (!Array.isArray(fam[d])) fam[d] = [];
        (Array.isArray(remote[d]) ? remote[d] : []).forEach(function (w) {
          if (fam[d].indexOf(w) === -1) fam[d].push(w);
        });
      });
      return fam;
    }
    if (lg === 'fn-feed-likes') {
      var likes = {};
      Object.keys(remote || {}).forEach(function (k) { likes[k] = remote[k]; });
      Object.keys(local || {}).forEach(function (k) {
        if (!likes[k] && local[k]) likes[k] = true;
      });
      return likes;
    }
    if (lg === 'fn-notify') {
      var notify = {};
      Object.keys(remote || {}).forEach(function (k) { notify[k] = remote[k]; });
      Object.keys(local || {}).forEach(function (k) {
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
    if (lg === 'fn-trash') {
      if (!Array.isArray(local) || !Array.isArray(remote)) return null;
      var arr = [], seen = {};
      local.concat(remote).forEach(function (p) {
        if (!p || !p.slug || seen[p.slug]) return;
        seen[p.slug] = 1;
        arr.push(p);
      });
      arr.sort(function (a, b) { return (Number(b.deletedAt) || 0) - (Number(a.deletedAt) || 0); });
      return arr.slice(0, 30);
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
    return null; /* 标量类（如每关词数）按时间戳新者胜 */
  }

  /* ---------------- 本地写入监听 ---------------- */
  function onLocalWrite(raw) {
    if (!loggedIn()) return;
    var lg = logicalOf(raw);
    if (!lg) return;
    ts[lg] = Date.now();
    saveTs();
    if (ready) schedulePush();
  }
  Storage.prototype.setItem = function (key, value) {
    var ret = rawSet.apply(this, arguments);
    try { if (this === window.localStorage) onLocalWrite(key); } catch (e) {}
    return ret;
  };

  /* ---------------- 收集本机数据 ---------------- */
  function collect() {
    var items = {}, now = Date.now();
    for (var i = 0; i < localStorage.length; i++) {
      var raw = localStorage.key(i);
      var lg = logicalOf(raw);
      if (!lg) continue;
      var v;
      try { v = JSON.parse(localStorage.getItem(raw)); } catch (e) { continue; }
      var fitted = fitValue(lg, v);
      if (fitted === undefined) continue;
      items[lg] = { v: fitted, t: ts[lg] || now };
    }
    return items;
  }

  /* ---------------- 推送（1.5s 防抖） ---------------- */
  function schedulePush() {
    if (!loggedIn()) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      pushTimer = null;
      push();
    }, 1500);
  }
  function push() {
    if (!loggedIn() || pushing) return;
    var items = collect();
    if (!Object.keys(items).length) return;
    pushing = true;
    fetch(API_BASE.replace(/\/$/, '') + '/api/me/kv-state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token() },
      body: JSON.stringify({ keys: items })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.keys) {
          Object.keys(d.keys).forEach(function (k) {
            var t = Number(d.keys[k] && d.keys[k].t) || 0;
            if (t > (ts[k] || 0)) ts[k] = t;
          });
          saveTs();
        }
      })
      .catch(function () {})
      .then(function () { pushing = false; });
  }
  function flush() {
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    push();
  }

  /* ---------------- 拉取 + 合并 ---------------- */
  function resetPrevUser() {
    var prev = '';
    try { prev = localStorage.getItem(USER_KEY) || ''; } catch (e) {}
    var cur = userName();
    if (!prev || prev === cur) return;
    var kill = [];
    for (var i = 0; i < localStorage.length; i++) {
      var raw = localStorage.key(i);
      if (logicalOf(raw, prev)) kill.push(raw);
    }
    kill.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    ts = {};
    saveTs();
  }

  function pull() {
    if (!loggedIn()) { ready = true; return; }
    var cur = userName();
    try {
      resetPrevUser();
      rawSet.call(localStorage, USER_KEY, cur);
    } catch (e) {}

    fetch(API_BASE.replace(/\/$/, '') + '/api/me/kv-state', {
      headers: { 'Authorization': 'Bearer ' + token() }
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.keys) { ready = true; return; }
        var dirty = false;
        Object.keys(d.keys).forEach(function (lg) {
          var item = d.keys[lg];
          if (!item || typeof item !== 'object') return;
          var raw = rawOf(lg);
          if (!raw) return;
          var has = false, localV;
          try {
            var s = localStorage.getItem(raw);
            if (s !== null) {
              has = true;
              try { localV = JSON.parse(s); } catch (e2) { localV = s; }
            }
          } catch (e) {}
          var localTs = Number(ts[lg]) || 0;
          var remoteT = Number(item.t) || 0;
          var merged = has ? mergeValue(lg, localV, item.v) : item.v;
          if (merged === null) merged = (remoteT >= localTs) ? item.v : localV;

          var mergedJson = JSON.stringify(merged);
          var localJson = has ? JSON.stringify(localV) : null;
          if (!has || mergedJson !== localJson) {
            try { rawSet.call(localStorage, raw, mergedJson); } catch (e) {}
          }
          /* 合并结果与云端不同 → 需要把本机新增部分推回云端 */
          if (mergedJson !== JSON.stringify(item.v)) {
            dirty = true;
            ts[lg] = Math.max(Date.now(), remoteT + 1);
          } else if (remoteT > localTs) {
            ts[lg] = remoteT;
          } else if (localTs > remoteT) {
            dirty = true;
          }
        });
        saveTs();
        ready = true;
        if (dirty) schedulePush();
        try { window.dispatchEvent(new CustomEvent('fn-userdata-updated')); } catch (e) {}
      })
      .catch(function () { ready = true; });
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    if (loggedIn()) pull();
    window.addEventListener('fn-session-changed', function () {
      if (pullTimer) clearTimeout(pullTimer);
      pullTimer = setTimeout(pull, 300);
    });
    /* 同浏览器多标签页写入时，标记时间并推送 */
    window.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      var lg = logicalOf(e.key);
      if (!lg) return;
      ts[lg] = Date.now();
      saveTs();
      if (ready) schedulePush();
    });
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flush();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.FNUserSync = { pull: pull, push: push, flush: flush };
})();
