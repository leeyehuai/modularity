/* 社区模块 v2 —— 对接 Cloudflare Worker（跨设备多用户）
 * ------------------------------------------------------------------
 * 数据流向：
 *   浏览器 ──HTTPS──> Worker ──> GitHub Issues（文章库）
 *   注册/登录 → Worker 校验 → 签发 session token（存 localStorage）
 *   发文/改文/删文 → Worker 鉴权（只能改自己 user:<name> label 的 issue）
 *
 * 兼容降级：
 *   若未配置 API_BASE（或请求失败），自动回退到本机 localStorage 模式，
 *   保证离线/未部署时站点仍可本地演示。
 * ------------------------------------------------------------------ */
(function () {
  'use strict';

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }

  /* 注册/登录账号：昵称或邮箱都允许；邮箱不区分大小写 */
  function isEmailAccount(s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim());
  }

  /* ★ 你的 Worker 地址 */
  var API_BASE = 'https://notes-api.3229573185.workers.dev';

  var LS_TOKEN = 'fn-token';
  var LS_NAME = 'fn-name';
  var LS_POSTS_LOCAL = 'fn-user-posts';   /* 降级模式用 */
  var LS_ACCOUNTS = 'fn-accounts';        /* 降级模式：本地用户表（密码哈希保存，任何人无法得知明文） */
  var LS_REMEMBER = 'fn-remember';        /* 自动登录（记住邮箱） */
  var LS_AUTO = 'fn-auto-login';          /* 是否已勾选自动登录 */
  var LS_PROFILE = 'fn-profile-data';      /* 个人信息：性别/星座/偏好 */
  var LS_ROLE = 'fn-role';                /* 当前会话角色（admin/user），Worker 返回 */
  var LS_OFFLINE_FLAG = 'fn-offline-draft'; /* 当前是否处于离线降级模式 */

  /* ---------- 内部错误码 → 人话 ---------- */
  function humanizeSaveErr(e) {
    if (!e) return t('ed.unknownErr');
    var m = e.message || String(e);
    if (m === 'need-login' || m === 'remote-auth-needed') return t('ed.needLogin');
    if (m === 'rate-limit' || m.indexOf('429') !== -1) return t('ed.rateLimit');
    if (m.indexOf('timeout') !== -1) return t('ed.timeout');
    if (m.indexOf('GitHub') !== -1 || m.indexOf('issue') !== -1) return t('ed.saveFailedGeneric');
    if (m.indexOf('offline') !== -1) return t('ed.offlineOnlyLocal');
    /* 如果是 HTML 格式的错误页（GitHub 偶发），也抓一下 */
    if (m && m.length > 200) return t('ed.saveFailedGeneric');
    return t('ed.saveFailedGeneric');
  }

  /* ---------- 离线模式横幅（一次性显示，关闭后隐藏） ---------- */
  function showOfflineBanner() {
    var key = 'fn-offline-banner-seen-' + new Date().toISOString().slice(0, 10);
    if (!document.body || document.getElementById('offlineBanner')) return;
    try { localStorage.setItem(LS_OFFLINE_FLAG, '1'); } catch (e) {}
    var banner = document.createElement('div');
    banner.id = 'offlineBanner';
    banner.innerHTML =
      '<span class="ob-ic">⚠️</span>' +
      '<span class="ob-txt">' + t('ed.offlineBanner') + '</span>' +
      '<button type="button" class="ob-x" aria-label="close">×</button>';
    banner.addEventListener('click', function (e) { if (e.target.classList.contains('ob-x')) banner.remove(); });
    document.body.appendChild(banner);
  }
  function clearOfflineFlag() { try { localStorage.removeItem(LS_OFFLINE_FLAG); } catch (e) {} }
  function checkOfflineAndShow() {
    try { if (localStorage.getItem(LS_OFFLINE_FLAG)) showOfflineBanner(); } catch (e) {}
  }

  /* ---------- 编辑器草稿自动保存（localStorage） ---------- */
  /* 生成草稿 key：new / edit:slug；含作者避免多人共用 */
  function draftKey(existing, author) {
    var who = author || 'anon';
    var which = existing ? ('edit:' + (existing.slug || '') + ':' + who) : ('new:' + who);
    return 'fn-draft:' + which;
  }
  function saveDraft(existing, snap) {
    try {
      localStorage.setItem(draftKey(existing, snap.author), JSON.stringify({ t: Date.now(), d: snap }));
    } catch (e) { /* localStorage 满了静默忽略 */ }
  }
  function loadDraft(existing, author) {
    try {
      var raw = localStorage.getItem(draftKey(existing, author));
      if (!raw) return null;
      var obj = JSON.parse(raw);
      return obj && obj.d ? obj.d : null;
    } catch (e) { return null; }
  }
  function clearDraft(existing, author) {
    try { localStorage.removeItem(draftKey(existing, author)); } catch (e) {}
  }

  /* ---------- DOMPurify-lite：白名单 HTML 清洗（零依赖） ----------
   * 保留常见标签 + href/src 安全属性；剥离 script / onXxx / javascript: 伪协议 */
  var SAFE_TAGS = {
    a: 1, b: 1, strong: 1, i: 1, em: 1, u: 1, del: 1, ins: 1, s: 1,
    p: 1, br: 1, hr: 1,
    h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1,
    ul: 1, ol: 1, li: 1,
    blockquote: 1, pre: 1, code: 1,
    img: 1, figure: 1, figcaption: 1,
    table: 1, thead: 1, tbody: 1, tr: 1, th: 1, td: 1,
    span: 1, div: 1, details: 1, summary: 1, math: 1,
    input: 1, label: 1, small: 1
  };
  var SAFE_ATTRS = {
    href: 1, src: 1, alt: 1, title: 1, width: 1, height: 1,
    id: 1, class: 1, name: 1, type: 1, checked: 1, open: 1,
    colspan: 1, rowspan: 1, align: 1, dataSlug: 1, dataTarget: 1,
    dataOriginalUrl: 1, dataInline: 1, dataFormula: 1
  };
  function sanitizeHtml(raw) {
    if (!raw) return '';
    var wrap = document.createElement('div');
    wrap.innerHTML = String(raw).slice(0, 60000);
    /* 先粗暴干掉危险标签 */
    var dangerous = wrap.querySelectorAll('script,style,iframe,object,embed,link,meta,svg');
    for (var i = 0; i < dangerous.length; i++) dangerous[i].remove();
    /* 遍历所有节点，过滤属性 & 非法标签 */
    var walk = function (node) {
      var children = Array.prototype.slice.call(node.childNodes || []);
      for (var j = 0; j < children.length; j++) {
        var c = children[j];
        if (c.nodeType === 1) { /* element */
          var tag = c.nodeName.toLowerCase();
          if (!SAFE_TAGS[tag]) {
            /* 非法标签：把内部文本提出来 */
            node.insertBefore(document.createTextNode(c.textContent || ''), c);
            node.removeChild(c);
            continue;
          }
          /* 过滤属性 */
          var attrs = Array.prototype.slice.call(c.attributes || []);
          for (var k = 0; k < attrs.length; k++) {
            var attr = attrs[k];
            var name = attr.name.toLowerCase();
            var okName = SAFE_ATTRS[name] || (name.indexOf('data-') === 0);
            var val = (attr.value || '').trim();
            var okVal = !/^(javascript|vbscript|data):/i.test(val); /* 禁伪协议 */
            var hasOn = name.indexOf('on') === 0; /* 禁所有 onXxx */
            if (!okName || !okVal || hasOn) c.removeAttribute(attr.name);
          }
          walk(c);
        }
      }
    };
    walk(wrap);
    return wrap.innerHTML;
  }

  var state = {
    token: localStorage.getItem(LS_TOKEN) || '',
    name: localStorage.getItem(LS_NAME) || '',
    email: localStorage.getItem(LS_REMEMBER) || '',
    role: localStorage.getItem(LS_ROLE) || '',
    remotePosts: [],       /* 从 Worker 拉来的文章 */
    usingRemote: false
  };
  var sessionVersion = 0;

  function getSyncContext() {
    return { username: state.name || '', token: state.token || '', version: sessionVersion };
  }
  function isSyncContext(ctx) {
    return !!ctx && ctx.version === sessionVersion &&
      ctx.username === (state.name || '') && ctx.token === (state.token || '');
  }
  function emitSessionChanged() {
    try {
      window.dispatchEvent(new CustomEvent('fn-session-changed', { detail: getSyncContext() }));
    } catch (e) {}
  }
  function clearUserModules(previousName, removeLocal) {
    ['FNQuiz', 'FNVocab', 'FNViews'].forEach(function (key) {
      var mod = window[key];
      if (mod && typeof mod.clearCache === 'function') {
        try { mod.clearCache(previousName || '', !!removeLocal); } catch (e) {}
      }
    });
    if (removeLocal && previousName) {
      var keys = [
        'fn-vocab-progress:u:' + String(previousName).toLowerCase(),
        'fn-vocab-sync-pending:u:' + String(previousName).toLowerCase(),
        'fn-vocab-word-status:u:' + String(previousName).toLowerCase(),
        'fn-views:u:' + String(previousName).toLowerCase(),
        'fn-quiz-wrong_' + previousName,
        'fn-quiz-stats_' + previousName,
        'fn-quiz-resume_' + previousName,
        'fn-quiz-removed_' + previousName
      ];
      keys.forEach(function (key) { try { localStorage.removeItem(key); } catch (e) {} });
    }
  }

  /* ---------------- 本地身份（降级 + 缓存） ---------------- */
  function getProfile() {
    if (state.name) return { name: state.name };
    try {
      var p = JSON.parse(localStorage.getItem('fn-profile') || 'null');
      if (p && p.name) return p;
    } catch (e) {}
    return null;
  }
  function setProfile(name) {
    state.name = name;
    localStorage.setItem(LS_NAME, name);
    try { localStorage.setItem('fn-profile', JSON.stringify({ name: name, since: Date.now() })); } catch (e) {}
  }
  function logout() {
    var previousName = state.name || '';
    sessionVersion++;
    clearUserModules(previousName, true);
    state.token = '';
    state.name = '';
    state.email = '';
    state.role = '';
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_NAME);
    localStorage.removeItem(LS_ROLE);
    localStorage.removeItem('fn-profile');
    localStorage.removeItem(LS_REMEMBER);
    localStorage.removeItem(LS_AUTO);
    emitSessionChanged();
  }

  function authHeaders() {
    return state.token ? { 'Authorization': 'Bearer ' + state.token } : {};
  }

  /* ---------------- 本地密码哈希（降级模式：保存账号密码，但只存哈希，无法反查明文） ---------------- */
  function localAccounts() {
    try {
      var arr = JSON.parse(localStorage.getItem(LS_ACCOUNTS) || '[]');
      if (Array.isArray(arr)) return arr;
    } catch (e) {}
    return [];
  }
  function saveLocalAccounts(arr) {
    try { localStorage.setItem(LS_ACCOUNTS, JSON.stringify(arr)); } catch (e) {}
  }
  async function hashLocal(str) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fn-salt::' + str));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  async function localRegister(email, password, nickname) {
    var accounts = localAccounts();
    var key = email.toLowerCase();
    if (accounts.some(function (a) { return a.email === key; })) throw new Error(t('c.errEmailRegistered'));
    if (nickname && accounts.some(function (a) { return a.nickname === nickname; })) throw new Error(t('c.errNickTaken'));
    accounts.push({
      email: key,
      nickname: nickname || email.split('@')[0],
      ph: await hashLocal(key + '::' + password),
      since: Date.now()
    });
    saveLocalAccounts(accounts);
  }

  /* 支持用「邮箱」或「昵称」登录本地账号表 */
  async function localLogin(account, password) {
    var accounts = localAccounts();
    var key = account.trim().toLowerCase();
    var hit = accounts.find(function (a) {
      return a.email === key || a.nickname.toLowerCase() === key;
    });
    if (!hit) throw new Error(t('c.errNoAccount'));
    if (hit.ph !== await hashLocal(hit.email + '::' + password)) throw new Error(t('c.errWrongPwd'));
    return hit;
  }

  /* 忘记密码：校验账号 + 邮箱是否匹配，再更新密码哈希 */
  async function localResetPassword(account, email, newPassword) {
    var accounts = localAccounts();
    var key = account.trim().toLowerCase();
    var ekey = email.trim().toLowerCase();
    var hit = accounts.find(function (a) {
      return a.email === key || a.nickname.toLowerCase() === key;
    });
    if (!hit) throw new Error(t('c.errAccountNotFound'));
    if (hit.email !== ekey) throw new Error(t('c.errEmailMismatch'));
    hit.ph = await hashLocal(hit.email + '::' + newPassword);
    saveLocalAccounts(accounts);
  }

  /* 当前登录账号对象（本地表） */
  function currentAccount() {
    var email = (state.email || '').toLowerCase();
    if (!email) return null;
    return localAccounts().find(function (a) { return a.email === email; }) || null;
  }

  /* 修改密码：校验旧密码；改完保持当前会话不退出 */
  async function changePassword(oldPwd, newPwd) {
    var hit = currentAccount();
    if (!hit) throw new Error(t('c.errNotLoggedIn'));
    if (hit.ph !== await hashLocal(hit.email + '::' + oldPwd)) throw new Error(t('c.errOldPwd'));
    hit.ph = await hashLocal(hit.email + '::' + newPwd);
    saveLocalAccounts(localAccounts());
    /* 改密后不强制登出，当前会话继续有效；下次登录用新密码 */
  }

  /* 修改昵称：本地表 + 全局 profile 同步 */
  function changeNickname(nickname) {
    if (!nickname || nickname.length < 2 || nickname.length > 24) throw new Error(t('c.errNickLen'));
    var hit = currentAccount();
    if (!hit) throw new Error(t('c.errNotLoggedIn'));
    var accounts = localAccounts();
    var dup = accounts.find(function (a) {
      return a.email !== hit.email && a.nickname.toLowerCase() === nickname.toLowerCase();
    });
    if (dup) throw new Error(t('c.errNickTaken'));
    hit.nickname = nickname;
    saveLocalAccounts(accounts);
    state.name = nickname;
    localStorage.setItem(LS_NAME, nickname);
    setProfile(nickname);
  }

  /* 个人信息：远端优先、本地降级
   * 字段：gender（性别）/ targetSchool（目标院校）/ targetMajor（报考专业）/ targetYear（考研年份）/ preference（学习偏好）
   * 头像：合并进 profile.avatarUrl 字段，和个人资料一起上云
   *
   * 同步/异步策略：
   *   - getProfileData() 是同步调用（UI 直接读），先返回本地缓存，再异步拉远端覆盖
   *   - saveProfileData() 本地先存再异步 PUT 远端，保证 UI 即时反馈
   */
  var LS_AVATAR = 'fn-avatar-data';
  var profileRevision = 0;
  function _profileDefault() {
    return { gender: '', targetSchool: '', targetMajor: '', targetYear: '', preference: '', avatarUrl: '', readProgress: '', interests: '' };
  }
  function _readLocalProfile() {
    var email = (state.email || '').toLowerCase();
    if (!email) return _profileDefault();
    try {
      var all = JSON.parse(localStorage.getItem(LS_PROFILE) || '{}');
      var p = all[email] || {};
      // 向后兼容：老用户可能只有 zodiac（星座），自动迁移到空的考研字段
      var merged = _profileDefault();
      for (var k in p) { if (p[k] !== undefined && p[k] !== null) merged[k] = p[k]; }
      // 如果老头像在 LS_AVATAR 里，迁移到 avatarUrl
      if (!merged.avatarUrl) {
        try {
          var avatars = JSON.parse(localStorage.getItem(LS_AVATAR) || '{}');
          if (avatars[email]) merged.avatarUrl = avatars[email];
        } catch (e) {}
      }
      return merged;
    } catch (e) { return _profileDefault(); }
  }
  function _writeLocalProfile(data) {
    var email = (state.email || '').toLowerCase();
    if (!email) return;
    var all = {};
    try { all = JSON.parse(localStorage.getItem(LS_PROFILE) || '{}'); } catch (e) {}
    all[email] = data;
    try { localStorage.setItem(LS_PROFILE, JSON.stringify(all)); } catch (e) {}
  }

  function pullProfileData() {
    if (!state.token || !API_BASE) return;
    var ctx = getSyncContext();
    var revision = profileRevision;
    api('/api/me/profile').then(function (res) {
      if (!isSyncContext(ctx) || revision !== profileRevision || !res || !res.profile) return;
      _writeLocalProfile(res.profile);
      try { window.dispatchEvent(new CustomEvent('fn-profile-updated', { detail: res.profile })); } catch (e) {}
    }).catch(function () { /* 远端失败不影响本地展示 */ });
  }
  window.addEventListener('fn-user-sync-refresh', pullProfileData);

  /* 同步返回本地缓存，同时异步拉远端覆盖 —— UI 不会感知远端网络延迟 */
  function getProfileData() {
    var local = _readLocalProfile();
    pullProfileData();
    return local;
  }

  /* 同步写本地 + 异步 PUT 远端 */
  function saveProfileData(data) {
    var merged = Object.assign(_readLocalProfile(), data || {});
    _writeLocalProfile(merged);
    profileRevision++;
    if (state.token && API_BASE) {
      var ctx = getSyncContext();
      var revision = profileRevision;
      api('/api/me/profile', { method: 'PUT', body: merged }).then(function (res) {
        if (!isSyncContext(ctx) || revision !== profileRevision || !res || !res.profile) return;
        _writeLocalProfile(res.profile);
        try { window.dispatchEvent(new CustomEvent('fn-profile-updated', { detail: res.profile })); } catch (e) {}
      }).catch(function () {
        /* 远端暂不可达时静默，下次 save 会重试；极端情况数据只落本地但不丢 */
      });
    }
  }

  /* 头像：getAvatar / saveAvatar 现在是 profile.avatarUrl 的薄封装 */
  function getAvatar() {
    var p = getProfileData();
    return p.avatarUrl || '';
  }
  function saveAvatar(dataUrl) {
    var email = (state.email || '').toLowerCase();
    if (!email) throw new Error(t('c.errNotLoggedIn'));
    if (dataUrl && dataUrl.length > 260000) {
      throw new Error(t('c.errAvatarTooLarge') || '头像过大');
    }
    saveProfileData({ avatarUrl: dataUrl || '' });
  }

  /* ---------------- 远端 API ---------------- */
  async function api(path, options) {
    if (!API_BASE) throw new Error('no-api');
    options = options || {};
    var res;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, Number(options.timeoutMs) || 6000) : null;
    try {
      res = await fetch(API_BASE + path, {
        headers: Object.assign({ 'Content-Type': 'application/json' }, authHeaders(), (options.headers || {})),
        method: options.method || 'GET',
        body: options.body ? JSON.stringify(options.body) : undefined,
        keepalive: !!options.keepalive,
        signal: controller ? controller.signal : undefined
      });
    } catch (netErr) {
      /* 无 VPN / 弱网时快速结束等待，让调用方立即使用本机数据。 */
      var ne = new Error(netErr && netErr.name === 'AbortError' ? 'timeout' : 'network-error');
      ne.network = true;
      throw ne;
    } finally {
      if (timer) clearTimeout(timer);
    }
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      var err = new Error(data.error || ('HTTP ' + res.status));
      /* 调试：记录非 200 响应的真实状态，帮助定位问题 */
      console.warn('[api]', path, 'HTTP', res.status, data);
      throw err;
    }
    return data;
  }

  /* 统一落库：登录/注册成功后调用 */
  function applySession(name, email, token, remember, role) {
    var previousName = state.name || '';
    sessionVersion++;
    clearUserModules(previousName, !!previousName && previousName !== name);
    state.token = token;
    state.name = name;
    state.email = (email || '').toLowerCase();
    state.role = role || 'user';
    localStorage.setItem(LS_TOKEN, token);
    localStorage.setItem(LS_NAME, name);
    localStorage.setItem(LS_ROLE, state.role);
    setProfile(name);
    if (remember) {
      localStorage.setItem(LS_REMEMBER, state.email);
      localStorage.setItem(LS_AUTO, '1');
    } else {
      localStorage.removeItem(LS_REMEMBER);
      localStorage.removeItem(LS_AUTO);
    }
    /* 登录/注册成功后，立即从 Worker 拉一次 profile + quiz-state + read-counts 覆盖本地缓存 ——
       换设备登录时，Worker 上已有 profile/错题本/统计/阅读数 数据，立刻同步下来 */
    if (API_BASE) {
      pullProfileData();
      if (window.FNQuiz && typeof window.FNQuiz.syncFromRemote === 'function') {
        window.FNQuiz.syncFromRemote();
      }
      if (window.FNVocab && typeof window.FNVocab.syncFromRemote === 'function') {
        window.FNVocab.syncFromRemote();
      }
      if (window.FNViews && typeof window.FNViews.syncFromRemote === 'function') {
        window.FNViews.syncFromRemote();
      }
    }
    emitSessionChanged();
  }

  /* 连通性探测：判断 Worker 是否可达。
     远端可达时优先用远端账号/发文；不可达才降级到本地。 */
  async function pingRemote() {
    if (!API_BASE) return false;
    try {
      await api('/api/config', { timeoutMs: 2500 });
      state.usingRemote = true;
      console.warn('[pingRemote] Worker 可达');
      return true;
    } catch (e) {
      state.usingRemote = false;
      console.warn('[pingRemote] Worker 不可达，降级模式。错误:', e && e.message, 'network:', e && e.network);
      return false;
    }
  }

  async function register(nickname, email, password, remember) {
    var emailInput = String(email || '').trim();
    var nickInput = String(nickname || '').trim();
    var usingEmail = isEmailAccount(emailInput);
    var name = usingEmail ? emailInput.toLowerCase() : nickInput;
    var accountKey = usingEmail ? name : (nickInput || name).toLowerCase();

    /* 直接请求 Worker；仅在真实网络故障时降级到本机账号。 */
    try {
      var body = { username: name, password: password };
      var data = await api('/api/register', { method: 'POST', body: body });
      /* 远端注册成功 → 本地保留离线兜底账号。 */
      try { await localRegister(accountKey, password, name); } catch (e) {}
      applySession(data.username, accountKey, data.token, remember, data.role);
      return data;
    } catch (e) {
      /* 昵称占用、限流等业务拒绝必须直接反馈，不能降级绕过。 */
      console.warn('[register] 远端调用失败，错误类型:', e && e.message, 'network标记:', e && e.network);
      if (!(e && (e.network || e.message === 'no-api'))) throw e;
      console.warn('[register] 判定为网络错误，降级到本地注册');
    }

    /* 远端不可达：本地落库 */
    await localRegister(accountKey, password, name);
    var hit = await localLogin(accountKey, password);
    applySession(hit.nickname, hit.email, 'local-' + Date.now(), remember, 'user');
    return { username: state.name };
  }

  async function login(account, password, remember) {
    var acc = account.trim();
    var usingEmail = isEmailAccount(acc);
    var loginName = usingEmail ? acc.toLowerCase() : acc;

    /* 核心修复：不再先 ping 探测（探测可能因浏览器插件/代理误报失败），
       直接尝试发登录请求到 Worker。
       只有请求真的网络失败（network-error / no-api）才降级到本地。 */
    try {
      var body = { username: loginName, password: password };
      var data = await api('/api/login', { method: 'POST', body: body });
      /* 远端登录成功 → 本地账号表同步一份（首次跨设备时可能本地没有） */
      try {
        var localHit = localAccounts().find(function (a) {
          return a.email === loginName.toLowerCase() || a.nickname.toLowerCase() === loginName.toLowerCase();
        });
        if (!localHit) {
          /* 本地没账号时，用远端返回的昵称补一份；密码哈希留待用户下次本地登录时校验 */
          var emailKey = usingEmail ? loginName : (acc + '@remote.local');
          var arr = localAccounts();
          arr.push({
            email: emailKey,
            nickname: data.username,
            ph: await hashLocal(emailKey + '::' + password),
            since: Date.now()
          });
          saveLocalAccounts(arr);
        }
      } catch (e) {}
      applySession(data.username, usingEmail ? loginName : acc, data.token, remember, data.role);
      return data;
    } catch (e) {
      /* 只有「Worker 真的连不上」（no-api / network-error）才允许降级到本地登录；
         密码错误、限流及其他业务拒绝都直接反馈，绝不降级。 */
      console.warn('[login] 远端调用失败，错误类型:', e && e.message, 'network标记:', e && e.network);
      if (!(e && (e.network || e.message === 'no-api'))) throw e;
      /* 走到这里 = 远端真的不可达，允许本地降级 */
      console.warn('[login] 判定为网络错误，降级到本地登录');
    }

    /* 远端不可达或临时网络错：回退到本地账号表 */
    console.warn('[login] 走本地降级登录路径');
    var hit = await localLogin(acc, password);
    applySession(hit.nickname, hit.email, 'local-' + Date.now(), remember, 'user');
    return { username: hit.nickname };
  }

  /* 忘记密码：本地降级模式下直接重置 */
  async function resetPassword(account, email, newPassword) {
    await localResetPassword(account, email, newPassword);
  }

  /* 拉取远端文章；失败则回退到本机 localStorage */
  async function refreshPosts() {
    if (!API_BASE) {
      state.usingRemote = false;
      state.remotePosts = [];
      return loadLocalPosts();
    }
    try {
      var data = await api('/api/posts');
      state.usingRemote = true;
      state.remotePosts = data.posts || [];
      if (data.me) { state.name = data.me; localStorage.setItem(LS_NAME, data.me); }
      return state.remotePosts;
    } catch (e) {
      state.usingRemote = false;
      state.remotePosts = [];
      return loadLocalPosts();
    }
  }

  /* ---------------- 版本探测（跨设备同步确认） ----------------
   * pollVersion({ onStaticChange, onPostsChange, interval })
   *   onStaticChange(staticCommit): 静态网站 commit 变化 → 建议整页刷新
   *   onPostsChange(postsMaxAt):   文章库最新更新时间变化 → 仅刷新文章列表
   * 首次调用只记录基准值，不触发回调（避免刚打开页面就弹出"已更新"）。
   */
  var versionTimer = null;
  var versionVisibleHandler = null;
  var versionStopped = true;
  async function fetchVersion() {
    if (!API_BASE) return null;
    try { return await api('/api/version'); } catch (e) { return null; }
  }
  function ignoredCommit() {
    try { return sessionStorage.getItem('fn-sync-ignore-commit') || ''; } catch (e) { return ''; }
  }
  function pollVersion(opts) {
    opts = opts || {};
    /* 基础间隔 120–300 秒（默认 180），每次 ±60 秒抖动；失败指数退避到 10 分钟 */
    var baseInterval = Math.max(120, Math.min(300, Number(opts.interval) || 180));
    var maxInterval = 600;
    var curInterval = baseInterval;
    var base = null;
    versionStopped = false;

    function jitterMs(sec) {
      return Math.max(30, sec + (Math.random() * 120 - 60)) * 1000;
    }
    function schedule(sec) {
      if (versionStopped) return;
      if (versionTimer) clearTimeout(versionTimer);
      versionTimer = setTimeout(tick, jitterMs(sec));
    }
    async function tick() {
      if (versionStopped) return;
      /* 后台标签页不请求，回到前台由 visibilitychange 立即补一次 */
      if (typeof document !== 'undefined' && document.hidden) return;
      var v = await fetchVersion();
      if (versionStopped) return;
      if (!v) {
        curInterval = Math.min(maxInterval, curInterval * 2);
        schedule(curInterval);
        return;
      }
      curInterval = baseInterval;
      if (!base) { base = v; schedule(curInterval); return; }
      if (v.staticCommit && base.staticCommit && v.staticCommit !== base.staticCommit) {
        base = v;
        if (v.staticCommit !== ignoredCommit() && opts.onStaticChange) opts.onStaticChange(v.staticCommit);
        schedule(curInterval);
        return;
      }
      if (v.postsMaxAt && base.postsMaxAt && v.postsMaxAt !== base.postsMaxAt) {
        base = v;
        if (opts.onPostsChange) opts.onPostsChange(v.postsMaxAt);
      }
      schedule(curInterval);
    }
    function onVisible() {
      if (document.visibilityState !== 'visible' || versionStopped) return;
      curInterval = baseInterval;
      tick();
    }

    if (versionTimer) clearTimeout(versionTimer);
    if (versionVisibleHandler) document.removeEventListener('visibilitychange', versionVisibleHandler);
    versionVisibleHandler = onVisible;
    document.addEventListener('visibilitychange', versionVisibleHandler);
    tick();
  }
  function stopPollVersion() {
    versionStopped = true;
    if (versionTimer) { clearTimeout(versionTimer); versionTimer = null; }
    if (versionVisibleHandler) {
      document.removeEventListener('visibilitychange', versionVisibleHandler);
      versionVisibleHandler = null;
    }
  }

  /* ---------------- 本机降级存储 ---------------- */
  function loadLocalPosts() {
    try {
      var arr = JSON.parse(localStorage.getItem(LS_POSTS_LOCAL) || '[]');
      if (Array.isArray(arr)) return arr;
    } catch (e) {}
    return [];
  }
  function saveLocalPosts(arr) {
    try { localStorage.setItem(LS_POSTS_LOCAL, JSON.stringify(arr)); } catch (e) {}
  }
  function upsertLocal(post) {
    var arr = loadLocalPosts();
    var i = arr.findIndex(function (p) { return p.slug === post.slug; });
    post.updatedAt = Date.now();
    if (i === -1) arr.unshift(post); else arr[i] = post;
    saveLocalPosts(arr);
    return post;
  }
  function deleteLocal(slug) {
    saveLocalPosts(loadLocalPosts().filter(function (p) { return p.slug !== slug; }));
  }

  /* ---------------- 统一的发文/改文/删文 ---------------- */
  async function savePost(post) {
    /* 游客始终先写本机，不探测 Worker；无 VPN 时也能立即保存和继续编辑。 */
    var guestLocal = !state.token;
    var remoteOk = guestLocal ? false : await pingRemote();
    if (remoteOk && state.token.indexOf('local-') === 0) {
      /* 远端通但当前是本地会话：抛特定错误，由编辑器弹窗引导用户重新登远端 */
      throw new Error('remote-auth-needed');
    }
    if (remoteOk) {
      if (post.issueNumber) {
        await api('/api/posts/' + post.issueNumber, { method: 'PUT', body: {
          title: post.title, content: post.rawHtml || post.content,
          category: post.category, major: post.major, tags: post.tags
        }});
      } else {
        var created = await api('/api/posts', { method: 'POST', body: {
          title: post.title, content: post.rawHtml || post.content,
          category: post.category, major: post.major, tags: post.tags
        }});
        post.slug = created.slug;
        post.issueNumber = created.issueNumber;
      }
      post.isUserPost = true;
      post.isMine = true;
      post.author = state.name;
      /* 补上 date 字段，避免前端显示 Invalid Date */
      if (!post.date) {
        var d = new Date();
        post.date = d.getFullYear() + '-' +
          String(d.getMonth() + 1).padStart(2, '0') + '-' +
          String(d.getDate()).padStart(2, '0');
      }
      /* 立即把刚发的文章写入本地缓存列表，不用等 refreshPosts 回来 */
      upsertRemoteCache(post);
      await refreshPosts();
      return post;
    }
    /* 游客 / 降级：写本机 */
    if (!post.slug) post.slug = 'u-' + Date.now().toString(36);
    post.isUserPost = true;
    if (guestLocal) {
      post.isMine = true;
      post.author = '游客';
    }
    if (!post.date) {
      var localDate = new Date();
      post.date = localDate.getFullYear() + '-' +
        String(localDate.getMonth() + 1).padStart(2, '0') + '-' +
        String(localDate.getDate()).padStart(2, '0');
    }
    upsertLocal(post);
    return post;
  }

  /* 在远端文章缓存里立即插入/更新刚发的文章，保证「我的编辑」第一时间看到 */
  function upsertRemoteCache(post) {
    if (!state.usingRemote) return;
    var i = state.remotePosts.findIndex(function (p) { return p.slug === post.slug; });
    post.updatedAt = Date.now();
    if (i === -1) state.remotePosts.unshift(post); else state.remotePosts[i] = post;
  }

  async function removePost(post) {
    var remoteOk = state.token ? await pingRemote() : false;
    if (remoteOk && state.token && state.token.indexOf('local-') !== 0 && post.issueNumber) {
      await api('/api/posts/' + post.issueNumber, { method: 'DELETE' });
      /* 立即从远端缓存移除，不用等 refreshPosts */
      state.remotePosts = state.remotePosts.filter(function (p) { return p.slug !== post.slug; });
      await refreshPosts();
      return;
    }
    deleteLocal(post.slug);
  }

  /* ====================================================================
   * 评论模块：一篇文章一个评论区
   * --------------------------------------------------------------------
   * 远端模式：调 Worker /api/posts/:issueNumber/comments
   *   - GET 公开拉取评论列表（游客也能看）
   *   - POST 需登录，Worker 侧 IP 双重限流（每分钟3条/每天30条）
   * 降级模式：Worker 不可达时，落到本机 localStorage（仅本人可见）
   * ==================================================================== */
  var LS_COMMENTS = 'fn-local-comments';   /* 降级模式评论库 { [issueNumber]: [...] } */

  function loadLocalComments(issueNumber) {
    try {
      var all = JSON.parse(localStorage.getItem(LS_COMMENTS) || '{}');
      return Array.isArray(all[issueNumber]) ? all[issueNumber] : [];
    } catch (e) { return []; }
  }
  function saveLocalComments(issueNumber, list) {
    try {
      var all = {};
      try { all = JSON.parse(localStorage.getItem(LS_COMMENTS) || '{}'); } catch (e) {}
      all[issueNumber] = list;
      localStorage.setItem(LS_COMMENTS, JSON.stringify(all));
    } catch (e) {}
  }

  /* 评论目标：文章用 issueNumber / slug；题库题目用 quizId。
     统一成 { key, endpoint }，远端和本机降级共用一套读写逻辑。 */
  function commentKey(target) {
    if (!target) return '';
    if (target.quizId) return 'quiz:' + target.quizId;
    return target.issueNumber || target.slug || '';
  }
  function commentEndpoint(target) {
    if (target && target.quizId) {
      return '/api/quiz/' + encodeURIComponent(target.quizId) + '/comments';
    }
    return '/api/posts/' + target.issueNumber + '/comments';
  }
  function isRemoteTarget(target) {
    return !!(state.usingRemote && (target.quizId || target.issueNumber));
  }

  /* 拉取评论列表。
   *  - 远端：文章 / 题目都走 Worker
   *  - 内置笔记或 Worker 不可达 → 本机 localStorage（仅本人可见）
   */
  async function fetchComments(target) {
    var key = commentKey(target);
    if (!key) return [];
    if (isRemoteTarget(target)) {
      try {
        var data = await api(commentEndpoint(target));
        return data.comments || [];
      } catch (e) {
        if (!(e && e.network)) throw e;
        return loadLocalComments(key);
      }
    }
    return loadLocalComments(key);
  }

  /* 发表评论 / 回复。
   *  - 游客/未登录时抛 need-login，由调用方弹登录框
   *  - parentId 非空表示回复某条评论
   */
  async function postComment(target, text, images, parentId, note) {
    var key = commentKey(target);
    if (!key) throw new Error(t('c.errNoPost'));
    var clean = String(text == null ? '' : text).trim();
    var safeImages = Array.isArray(images) ? images.filter(function (s) {
      return typeof s === 'string' && s.indexOf('data:image/') === 0 && s.length <= 400 * 1024 / 0.75;
    }).slice(0, 3) : [];
    if (!clean && safeImages.length === 0) throw new Error(t('c.errCommentNeedContent'));
    if (clean.length > 500) throw new Error(t('c.errCommentTooLong'));
    var pid = parentId ? String(parentId) : '';
    var safeNote = (note && note.slug)
      ? { slug: String(note.slug).slice(0, 120), title: String(note.title || '').slice(0, 80) }
      : null;

    /* 远端 → 走 Worker（游客无 token 时降级到本地） */
    if (isRemoteTarget(target) && state.token) {
      var data = await api(commentEndpoint(target), {
        method: 'POST',
        body: { text: clean, images: safeImages, parentId: pid || undefined, note: safeNote || undefined }
      });
      return data;
    }
    /* 降级：写本机 */
    var list = loadLocalComments(key);
    list.push({
      id: 'local-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      user: state.name || '我',
      text: clean,
      images: safeImages,
      at: Date.now(),
      createdAt: new Date().toISOString(),
      parentId: pid || null,
      note: safeNote || null
    });
    saveLocalComments(key, list);
    return { ok: true };
  }

  /* 删除评论：仅本人可删；已有回复的评论暂不允许删除 */
  async function deleteComment(target, commentId) {
    var key = commentKey(target);
    if (!key) throw new Error(t('c.errNoPost'));

    if (isRemoteTarget(target) && state.token) {
      var data = await api(commentEndpoint(target) + '/' + encodeURIComponent(commentId), { method: 'DELETE' });
      return data;
    }

    /* 本机降级：从数组里物理移除 */
    var list = loadLocalComments(key);
    var idx = list.findIndex(function (c) { return String(c.id) === String(commentId); });
    if (idx === -1) throw new Error(t('c.errCommentNotFound'));
    if (list[idx].user !== state.name) throw new Error(t('c.errCommentNotMine'));
    var hasChildren = list.some(function (c) { return String(c.parentId) === String(commentId); });
    if (hasChildren) throw new Error(t('c.errHasReplies'));
    list.splice(idx, 1);
    saveLocalComments(key, list);
    return { ok: true };
  }

  /* ---------------- 相关笔记（公开读取 / 登录后覆盖保存） ---------------- */
  async function fetchRelated(slug) {
    if (!API_BASE || !slug) return [];
    var data = await api('/api/related/' + encodeURIComponent(slug));
    return Array.isArray(data.list) ? data.list : [];
  }
  async function saveRelated(slug, list) {
    /* 游客无 token → 跳过远端同步，静默成功 */
    if (!state.token) return Array.isArray(list) ? list : [];
    var data = await api('/api/related/' + encodeURIComponent(slug), {
      method: 'POST', body: { list: Array.isArray(list) ? list : [] }
    });
    return Array.isArray(data.list) ? data.list : [];
  }

  /* ---------------- 编辑器弹窗（含登录/注册） ---------------- */
  var EMAIL_RE = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;

  function openAuthModal(mode, onDone) {
    var mask = document.createElement('div');
    mask.className = 'ed-mask';

    function renderBody(innerMode, presetEmail) {
      if (innerMode === 'register') {
        return '' +
          '    <label class="ed-label">' + t('auth.nickLabel') + '</label>' +
          '    <input class="ed-input" id="auNick" maxlength="64" placeholder="' + t('auth.nickPlaceholder') + '" autocomplete="username">' +
          '    <label class="ed-label">' + t('auth.pwdLabel') + '</label>' +
          '    <input class="ed-input" id="auPwd" type="password" maxlength="64" placeholder="' + t('auth.pwdPlaceholder') + '" autocomplete="new-password">' +
          '    <label class="cap-check"><input type="checkbox" id="auRemember"> ' + t('auth.remember') + '</label>' +
          '    <div class="ed-save-state" id="auState"></div>';
      }
      if (innerMode === 'forgot') {
        return '' +
          '    <label class="ed-label">' + t('auth.accountLabel') + ' <span class="ed-hint">' + t('auth.forgotAccountHint') + '</span></label>' +
          '    <input class="ed-input" id="auAccount" maxlength="64" placeholder="' + t('auth.accountPlaceholder') + '" autocomplete="username" value="' + esc(presetEmail || '') + '">' +
          '    <label class="ed-label">' + t('auth.bindEmailLabel') + '</label>' +
          '    <input class="ed-input" id="auEmail" type="email" maxlength="64" placeholder="' + t('auth.bindEmailPlaceholder') + '" autocomplete="email">' +
          '    <label class="ed-label">' + t('auth.newPwdLabel') + '</label>' +
          '    <input class="ed-input" id="auPwd" type="password" maxlength="64" placeholder="' + t('auth.pwdPlaceholder') + '" autocomplete="new-password">' +
          '    <label class="ed-label">' + t('auth.newPwd2Label') + '</label>' +
          '    <input class="ed-input" id="auPwd2" type="password" maxlength="64" placeholder="' + t('auth.newPwd2Placeholder') + '" autocomplete="new-password">' +
          '    <div class="ed-save-state" id="auState"></div>';
      }
      /* login */
      return '' +
        '    <label class="ed-label">' + t('auth.accountLabel') + ' <span class="ed-hint">' + t('auth.accountHint') + '</span></label>' +
        '    <input class="ed-input" id="auAccount" maxlength="64" placeholder="' + t('auth.accountPlaceholder') + '" autocomplete="username" value="' + esc(presetEmail || '') + '">' +
        '    <label class="ed-label">' + t('auth.pwdLabel') + '</label>' +
        '    <input class="ed-input" id="auPwd" type="password" maxlength="64" placeholder="' + t('auth.pwdLoginPlaceholder') + '" autocomplete="current-password">' +
        '    <label class="cap-check"><input type="checkbox" id="auRemember"' + (presetEmail ? ' checked' : '') + '> ' + t('auth.remember') + '</label>' +
        '    <div class="ed-save-state" id="auState"></div>' +
        '    <div class="auth-switch">' +
        '      <a href="javascript:;" id="auGoForgot">' + t('auth.forgotLink') + '</a>' +
        '　' + t('auth.noAccount2') + '<a href="javascript:;" id="auGoReg">' + t('auth.goRegister2') + '</a>' +
        '    </div>';
    }

    function render(innerMode) {
      var title = innerMode === 'login' ? t('auth.tabLogin')
        : innerMode === 'register' ? t('auth.tabRegister')
        : t('auth.forgotTitle');
      var okText = innerMode === 'login' ? t('auth.loginOk')
        : innerMode === 'register' ? t('auth.registerOk')
        : t('auth.forgotOk');
      mask.innerHTML =
        '<div class="ed-modal auth-modal">' +
        '  <div class="ed-head"><b>' + title + '</b>' +
        '    <button type="button" class="ed-x">×</button></div>' +
        '  <div class="ed-body">' + renderBody(innerMode, state.email) + '</div>' +
        '  <div class="ed-foot"><span></span><span class="ed-actions">' +
        (innerMode !== 'login'
          ? '<button type="button" class="btn ghost" id="auBackLogin">' + t('auth.backLogin') + '</button>'
          : '<button type="button" class="btn ghost" id="auCancel">' + t('auth.cancel') + '</button>') +
        '    <button type="button" class="btn primary" id="auOk">' + okText + '</button>' +
        '  </span></div></div>';

      var $ = function (s) { return mask.querySelector(s); };
      var close = function () { mask.remove(); };

      $('.ed-x').addEventListener('click', close);

      /* 返回登录 / 取消 */
      var backBtn = innerMode === 'login' ? $('#auCancel') : $('#auBackLogin');
      if (backBtn) backBtn.addEventListener('click', function () { render('login'); });

      /* 登录页：跳转注册 / 忘记密码 */
      if (innerMode === 'login') {
        var goReg = $('#auGoReg');
        if (goReg) goReg.addEventListener('click', function () { render('register'); });
        var goForgot = $('#auGoForgot');
        if (goForgot) goForgot.addEventListener('click', function () { render('forgot'); });

        $('#auOk').addEventListener('click', async function () {
          var account = $('#auAccount').value.trim();
          var pwd = $('#auPwd').value;
          var stateI = $('#auState');
          if (!account) { stateI.textContent = t('auth.errAccount'); return; }
          if (!pwd) { stateI.textContent = t('auth.errPwd'); return; }
          stateI.textContent = t('auth.logging');
          try {
            await login(account, pwd, $('#auRemember').checked);
            close();
            if (onDone) onDone(true);
          } catch (e) {
            stateI.textContent = '⚠ ' + e.message;
          }
        });
      } else if (innerMode === 'register') {
        $('#auOk').addEventListener('click', async function () {
          var account = $('#auNick').value.trim();
          var pwd = $('#auPwd').value;
          var stateI = $('#auState');
          var isEmail = isEmailAccount(account);
          if (account.indexOf('@') !== -1) {
            if (!isEmail) { stateI.textContent = t('auth.errEmail'); return; }
          } else if (account.length < 2 || account.length > 24) {
            stateI.textContent = t('auth.errNick'); return;
          }
          if (pwd.length < 6) { stateI.textContent = t('auth.errPwdShort'); return; }
          stateI.textContent = t('auth.registering');
          try {
            await register(isEmail ? '' : account, isEmail ? account : '', pwd, $('#auRemember').checked);
            close();
            if (onDone) onDone(true);
          } catch (e) {
            stateI.textContent = '⚠ ' + e.message;
          }
        });
      } else {
        /* forgot */
        $('#auOk').addEventListener('click', async function () {
          var account = $('#auAccount').value.trim();
          var email = $('#auEmail').value.trim();
          var pwd = $('#auPwd').value;
          var pwd2 = $('#auPwd2').value;
          var stateI = $('#auState');
          if (!account) { stateI.textContent = t('auth.errAccountFull'); return; }
          if (!EMAIL_RE.test(email)) { stateI.textContent = t('auth.errEmail'); return; }
          if (pwd.length < 6) { stateI.textContent = t('auth.errNewPwdShort'); return; }
          if (pwd !== pwd2) { stateI.textContent = t('auth.errPwdMismatch'); return; }
          stateI.textContent = t('auth.submitting');
          try {
            await resetPassword(account, email, pwd);
            stateI.textContent = t('auth.resetDone');
            setTimeout(function () {
              render('login');
              if (onDone) onDone(false);
            }, 700);
          } catch (e) {
            stateI.textContent = '⚠ ' + e.message;
          }
        });
      }
    }

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    document.body.appendChild(mask);
    render(mode === 'register' ? 'register' : 'login');
  }

  var MAJOR_KEY = { '工科': 'major.gongke', '英语': 'major.yingyu', '数学': 'major.shuxue', '政治': 'major.zhengzhi', '编程语言': 'major.bianchengyuyan' };
  function majorLabel(m) {
    var k = MAJOR_KEY[m];
    return k ? t(k) : m;
  }
  var NEW_MAJOR = '__new_major__';
  function cleanMajorName(value) {
    return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, '').trim().replace(/\s+/g, ' ').slice(0, 30);
  }
  function editorMajorNames() {
    if (window.FNNotes && typeof window.FNNotes.majors === 'function') {
      return window.FNNotes.majors().map(function (item) { return item.name; });
    }
    return ['工科', '英语', '数学', '政治', '编程语言'];
  }

  function openEditor(opts) {
    opts = opts || {};
    var existing = opts.post || null;
    /* 游客也有稳定的本机作者身份，不再因 Worker 不可达而弹登录拦截。 */
    var profile = getProfile() || { name: '游客' };
    var majorNames = editorMajorNames();
    if (existing && existing.major && majorNames.indexOf(existing.major) === -1) majorNames.push(existing.major);

    var mask = document.createElement('div');
    mask.className = 'ed-mask';
    mask.innerHTML =
      '<div class="ed-modal">' +
      '  <div class="ed-head"><b>' + (existing ? t('ed.editTitle') : t('ed.newTitle')) + '</b>' +
      '    <button type="button" class="ed-x">×</button></div>' +
      '  <div class="ed-body">' +
      '    <div class="ed-row"><div><label class="ed-label">' + t('ed.author') + '</label>' +
      '      <input class="ed-input" id="edName" readonly value="' + esc(profile ? profile.name : '') + '"></div>' +
      '    <div><label class="ed-label">' + t('ed.major') + '</label>' +
      '      <select class="ed-input" id="edMajor">' +
      majorNames.map(function (m) {
        return '<option value="' + esc(m) + '">' + esc(majorLabel(m)) + '</option>';
      }).join('') +
      '        <option value="' + NEW_MAJOR + '">' + t('ed.newMajorOption') + '</option>' +
      '      </select>' +
      '      <input class="ed-input ed-major-new" id="edMajorNew" maxlength="30" placeholder="' + t('ed.newMajorPlaceholder') + '" hidden></div>' +
      '    <div><label class="ed-label">' + t('ed.subcat') + '</label>' +
      '      <input class="ed-input" id="edCat" maxlength="12" placeholder="' + t('ed.subcatPlaceholder') + '"></div></div>' +
      '    <label class="ed-label">' + t('ed.title') + '</label>' +
      '    <input class="ed-input" id="edTitle" maxlength="80" placeholder="' + t('ed.titlePlaceholder') + '">' +
      '    <label class="ed-label">' + t('ed.titleEn') + ' <span class="ed-hint">' + t('ed.titleEnHint') + '</span></label>' +
      '    <input class="ed-input" id="edTitleEn" maxlength="120" placeholder="' + t('ed.titleEnPlaceholder') + '">' +
      '    <label class="ed-label">' + t('ed.tags') + ' <span class="ed-hint">' + t('ed.tagsHint') + '</span></label>' +
      '    <div class="ed-tag-input" id="edTagInput">' +
      '      <input class="ed-tag-field" id="edTagField" type="text" maxlength="16" placeholder="' + t('ed.tagPlaceholder') + '" autocomplete="off">' +
      '    </div>' +
      '    <label class="ed-label">' + t('ed.body') + ' <span class="ed-hint">' + t('ed.bodyHint') + '</span></label>' +
      '    <textarea class="ed-textarea" id="edBody" rows="14" placeholder="' + t('ed.bodyPlaceholder') + '"></textarea>' +
      '    <div class="ed-ai-row" id="edAiRow">' +
      '      <span class="ed-ai-label">✨ ' + t('ed.aiAssist') + '</span>' +
      '      <button type="button" class="btn ghost sm" data-ai-act="polish"><i data-lucide="sparkles"></i>' + t('ed.aiPolish') + '</button>' +
      '      <button type="button" class="btn ghost sm" data-ai-act="expand"><i data-lucide="plus-square"></i>' + t('ed.aiExpand') + '</button>' +
      '      <button type="button" class="btn ghost sm" data-ai-act="condense"><i data-lucide="minimize-2"></i>' + t('ed.aiCondense') + '</button>' +
      '      <button type="button" class="btn ghost sm" data-ai-act="format"><i data-lucide="layout"></i>' + t('ed.aiFormat') + '</button>' +
      '    </div>' +
      '    <div class="note-insert-row">' +
      '      <select class="ed-input note-insert-select" id="edNotePick">' +
      (window.FNNotes ? window.FNNotes.optionsHtml('note.pick') : '') +
      '      </select>' +
      '      <button type="button" class="btn ghost sm" id="edNoteInsert">' + t('note.insert') + '</button>' +
      '    </div>' +
      '    <div class="ed-hint note-insert-hint">' + t('note.insertHint') + '</div>' +
      '    <label class="ed-label">' + t('ed.attachments') + '</label>' +
      '    <input type="file" id="edFile" multiple>' +
      '    <div class="ed-filelist" id="edFileList"></div>' +
      '  </div>' +
      '  <div class="ed-foot">' +
      '    <span class="ed-save-state" id="edState">' + (state.usingRemote && state.token ? t('ed.remoteState') : t('ed.localState')) + '</span>' +
      '    <span class="ed-actions">' +
      (existing ? '<button type="button" class="btn ghost danger" id="edDel">' + t('ed.delete') + '</button>' : '') +
      '    <button type="button" class="btn ghost" id="edCancel">' + t('ed.cancel') + '</button>' +
      '    <button type="button" class="btn primary" id="edSave">' + t('ed.save') + '</button>' +
      '  </span></div></div>';
    document.body.appendChild(mask);

    var $ = function (s) { return mask.querySelector(s); };
    var nameI = $('#edName'), titleI = $('#edTitle'), titleEnI = $('#edTitleEn'), catI = $('#edCat'), majorI = $('#edMajor'),
        newMajorI = $('#edMajorNew'), bodyI = $('#edBody'), fileI = $('#edFile'), listBox = $('#edFileList'), stateI = $('#edState');

    function ensureMajorOption(major) {
      for (var i = 0; i < majorI.options.length; i++) {
        if (majorI.options[i].value === major) return;
        if (majorI.options[i].value === NEW_MAJOR) {
          var opt = document.createElement('option');
          opt.value = major;
          opt.textContent = majorLabel(major);
          majorI.insertBefore(opt, majorI.options[i]);
          return;
        }
      }
    }
    function syncMajorInput(shouldFocus) {
      var creating = majorI.value === NEW_MAJOR;
      newMajorI.hidden = !creating;
      if (creating && shouldFocus) newMajorI.focus();
    }
    function currentMajor() {
      return cleanMajorName(majorI.value === NEW_MAJOR ? newMajorI.value : majorI.value);
    }
    majorI.addEventListener('change', function () { syncMajorInput(true); });

    var attachments = [];
    if (existing) {
      titleI.value = existing.title || '';
      if (titleEnI) titleEnI.value = existing.title_en || '';
      catI.value = existing.category || '';
      if (existing.major) {
        ensureMajorOption(existing.major);
        majorI.value = existing.major;
      }
      bodyI.value = existing.rawHtml != null ? existing.rawHtml : (existing.content || '');
      attachments = existing.attachments || [];
    }

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    /* ---------------- 插入笔记链接（[[标题]]，渲染时自动变成站内链接） ---------------- */
    var notePick = $('#edNotePick');
    var noteInsertBtn = $('#edNoteInsert');
    if (notePick && noteInsertBtn) {
      noteInsertBtn.addEventListener('click', function () {
        var slug = notePick.value;
        if (!slug) { stateI.textContent = t('note.pickFirst'); return; }
        var title = (window.FNNotes && window.FNNotes.titleBySlug(slug)) || slug;
        var token = '[[' + title + ']]';
        var start = bodyI.selectionStart || 0;
        var end = bodyI.selectionEnd || 0;
        var val = bodyI.value;
        bodyI.value = val.slice(0, start) + token + val.slice(end);
        var pos2 = start + token.length;
        bodyI.focus();
        bodyI.setSelectionRange(pos2, pos2);
        stateI.textContent = t('note.inserted');
      });
    }

    /* ---------------- 标签输入栏（# 开头，回车/空格添加，最多 3 个） ---------------- */
    var tagInputBox = $('#edTagInput');
    var tagField = $('#edTagField');
    var selectedTags = [];          /* 已添加的标签（不含 # 前缀），最多 3 个 */
    var MAX_TAGS = 3;

    function renderTagInput() {
      /* 已添加的标签作为前置 chip 插入到输入框前 */
      var chipsHtml = selectedTags.map(function (t, i) {
        return '<span class="ed-tag-chip on" data-i="' + i + '">#' + esc(tag) +
          '<button type="button" class="ed-tag-rm" data-i="' + i + '" aria-label="' + t('ed.ariaRemoveTag') + '">×</button></span>';
      }).join('');
      var count = '<span class="ed-tags-count">' + selectedTags.length + ' / ' + MAX_TAGS + '</span>';
      tagInputBox.innerHTML = chipsHtml +
        '<input class="ed-tag-field" id="edTagField" type="text" maxlength="16" placeholder="' +
        (selectedTags.length >= MAX_TAGS ? t('ed.tagLimit', { n: MAX_TAGS }) : t('ed.tagPlaceholder')) +
        '" autocomplete="off">' + count;
      tagField = tagInputBox.querySelector('#edTagField');
      if (tagField) tagField.focus();
    }

    function addTag(raw) {
      var tag = String(raw || '').trim().replace(/^#+/, '').trim();
      if (!tag) return;
      if (tag.length > 16) { stateI.textContent = t('ed.tagTooLong'); return; }
      if (selectedTags.indexOf(tag) !== -1) { stateI.textContent = t('ed.tagExists', { t: tag }); return; }
      if (selectedTags.length >= MAX_TAGS) {
        stateI.textContent = t('ed.tagMax', { n: MAX_TAGS });
        return;
      }
      selectedTags.push(tag);
      stateI.textContent = '';
      renderTagInput();
    }

    /* 输入：回车 / 空格 / 逗号 → 添加标签 */
    tagInputBox.addEventListener('keydown', function (e) {
      var f = e.target;
      if (f.tagName !== 'INPUT') return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === '，' || e.key === ',') {
        e.preventDefault();
        addTag(f.value);
        f.value = '';
        return;
      }
      /* 退格且输入框为空 → 删最后一个标签 */
      if (e.key === 'Backspace' && !f.value && selectedTags.length) {
        selectedTags.pop();
        renderTagInput();
      }
    });
    /* 失焦时若输入框还有内容则直接添加 */
    tagInputBox.addEventListener('focusout', function (e) {
      var f = e.target;
      if (f && f.tagName === 'INPUT' && f.value.trim()) {
        addTag(f.value);
      }
    });
    /* 点击 × 删除标签 */
    tagInputBox.addEventListener('click', function (e) {
      var rm = e.target.closest ? e.target.closest('.ed-tag-rm') : null;
      if (!rm) return;
      selectedTags.splice(Number(rm.getAttribute('data-i')), 1);
      renderTagInput();
    });

    /* 编辑已有文章：把已有标签预置进去 */
    if (existing && existing.tags && existing.tags.length) {
      selectedTags = existing.tags.slice(0, MAX_TAGS);
    }
    renderTagInput();

    fileI.addEventListener('change', function () {
      Array.prototype.slice.call(fileI.files || []).forEach(function (f) {
        var reader = new FileReader();
        reader.onload = function () {
          attachments.push({ name: f.name, size: f.size, type: f.type, dataUrl: reader.result });
          listBox.innerHTML = attachments.map(function (a, i) {
            return '<div class="ed-file"><span class="ed-file-name">' + esc(a.name) + '</span>' +
              '<button type="button" data-i="' + i + '" class="ed-file-rm">' + t('ed.remove') + '</button></div>';
          }).join('');
        };
        reader.readAsDataURL(f);
      });
      fileI.value = '';
    });
    listBox.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.ed-file-rm') : null;
      if (!btn) return;
      attachments.splice(Number(btn.getAttribute('data-i')), 1);
      listBox.dispatchEvent(new Event('refresh'));
    });

    /* ---------------- 草稿自动保存 ---------------- */
    var autoSaveTimer = null;
    function autoSave() {
      var snap = {
        title: titleI.value, title_en: titleEnI ? titleEnI.value : '',
        category: catI.value, major: currentMajor(), majorCustom: majorI.value === NEW_MAJOR,
        body: bodyI.value, tags: selectedTags.slice(),
        author: nameI.value.trim() || '游客'
      };
      saveDraft(existing, snap);
    }
    /* 初次打开检查有没有草稿 */
    var authorNow = profile ? profile.name : '';
    var draft = loadDraft(existing, authorNow);
    if (draft && (draft.title || draft.body)) {
      /* 草稿比现有内容更长或不同 → 提示恢复 */
      var existingLen = (existing && existing.content ? existing.content.length : 0);
      var draftLen = (draft.body ? draft.body.length : 0);
      if (!existing || draftLen > existingLen + 50) {
        if (window.confirm(t('ed.draftFound', { when: new Date(draft.t).toLocaleString() }))) {
          if (draft.title) titleI.value = draft.title;
          if (draft.title_en && titleEnI) titleEnI.value = draft.title_en;
          if (draft.category) catI.value = draft.category;
          if (draft.majorCustom) {
            majorI.value = NEW_MAJOR;
            newMajorI.value = draft.major || '';
            syncMajorInput(false);
          } else if (draft.major && majorI) {
            ensureMajorOption(draft.major);
            majorI.value = draft.major;
          }
          if (draft.body) bodyI.value = draft.body;
          if (Array.isArray(draft.tags)) { selectedTags = draft.tags.slice(0, MAX_TAGS); renderTagInput(); }
        }
      }
    }

    /* 输入时 debounce 保存（每 2s） */
    function scheduleSave() {
      if (autoSaveTimer) clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(autoSave, 1500);
      stateI.textContent = t('ed.autoSaved');
    }
    [titleI, titleEnI, catI, majorI, newMajorI, bodyI, tagField].forEach(function (el) {
      if (el && el.addEventListener) el.addEventListener('input', scheduleSave);
    });

    var close = function () {
      if (autoSaveTimer) clearTimeout(autoSaveTimer);
      /* 有关闭未保存内容的提示吗？草稿自动保存已经兜底了，直接关 */
      mask.remove();
    };
    $('.ed-x').addEventListener('click', close);
    $('#edCancel').addEventListener('click', close);

    /* ---------------- AI 辅助写作（美化/扩写/精简） ---------------- */
    var aiRow = mask.querySelector('#edAiRow');
    if (aiRow && window.FNAI && window.FNAI.enhance) {
      aiRow.addEventListener('click', async function (e) {
        var btn = e.target.closest('button[data-ai-act]');
        if (!btn || btn.disabled) return;
        var act = btn.getAttribute('data-ai-act');
        var cur = bodyI.value.trim();
        if (!cur) { stateI.textContent = t('ed.aiNeedContent'); return; }
        var labelMap = { polish: t('ed.aiPolishing'), expand: t('ed.aiExpanding'), condense: t('ed.aiCondensing'), format: t('ed.aiFormatting') };
        btn.disabled = true; btn.querySelector('i').className = 'fa fa-spinner fa-spin';
        stateI.textContent = labelMap[act] || 'AI...';
        try {
          var result = await window.FNAI.enhance({ text: cur, mode: act, title: titleI.value.trim() });
          /* 让用户选择覆盖 or 追加 */
          var modeName = { polish: t('ed.aiPolish'), expand: t('ed.aiExpand'), condense: t('ed.aiCondense'), format: t('ed.aiFormat') }[act] || act;
          var choice = window.confirm(t('ed.aiReplaceConfirm', { act: modeName }) + '\n\n' + t('ed.aiOkReplace') + '\n' + t('ed.aiCancelKeep'));
          if (choice) {
            bodyI.value = result.text;
            scheduleSave();
            stateI.textContent = t('ed.aiDone');
          } else {
            stateI.textContent = t('ed.aiKept');
          }
        } catch (err) {
          stateI.textContent = '⚠ ' + humanizeSaveErr(err);
        } finally {
          btn.disabled = false;
          if (btn.querySelector('i')) btn.querySelector('i').className = '';
          /* 恢复 lucide 图标 */
          if (window.lucide) { try { window.lucide.createIcons({ scope: aiRow }); } catch (e) {} }
        }
      });
    } else if (aiRow) {
      aiRow.style.display = 'none'; /* 没 FNAI 就隐藏整行 */
    }

    var delBtn = $('#edDel');
    if (delBtn) delBtn.addEventListener('click', async function () {
      if (!existing) return;
      if (!window.confirm(t('ed.confirmDelete', { title: existing.title }))) return;
      await removePost(existing);
      close();
      if (opts.onSaved) opts.onSaved('deleted');
    });

    $('#edSave').addEventListener('click', async function () {
      if (this.disabled) return;           /* 防重复提交 */
      var title = titleI.value.trim();
      var body = bodyI.value.trim();
      var cat = catI.value.trim();
      var major = currentMajor();
      if (majorI.value === NEW_MAJOR && (!major || major === NEW_MAJOR)) {
        stateI.textContent = t('ed.majorRequired');
        newMajorI.focus();
        return;
      }
      if (!title) { stateI.textContent = t('ed.titleRequired'); titleI.focus(); return; }
      if (!body) { stateI.textContent = t('ed.bodyRequired'); bodyI.focus(); return; }
      if (!cat) { stateI.textContent = t('ed.categoryRequired'); catI.focus(); return; }

      var post = existing || {};
      post.title = title.slice(0, 80);
      /* 英文标题为可选字段：填了就存 title_en，清空则删除该字段 */
      var titleEn = titleEnI ? titleEnI.value.trim() : '';
      if (titleEn) post.title_en = titleEn.slice(0, 120);
      else delete post.title_en;
      post.major = major || '编程语言';
      post.category = cat.slice(0, 12) || '原创';
      /* 标签：取用户选中的（最多 3 个）；若未选任何标签，则兜底用子分类 */
      post.tags = selectedTags.length ? selectedTags.slice(0, MAX_TAGS) : [post.category];
      /* 正文硬上限 50KB（约 1.5 万中文字） + 白名单清洗防 XSS，前端兜底 */
      var raw = body.length > 50000 ? body.slice(0, 50000) : body;
      var safeHtml = sanitizeHtml(raw);
      post.rawHtml = safeHtml;
      post.content = safeHtml;
      post.attachments = attachments;
      post.author = nameI.value.trim();
      post.minutes = Math.max(1, Math.round(raw.length / 320));

      var saveBtn = this;
      saveBtn.disabled = true;
      saveBtn.textContent = t('ed.saving');
      stateI.textContent = t('ed.saving');
      try {
        await savePost(post);
        stateI.textContent = t('ed.saved');
        /* 保存成功：清草稿 */
        clearDraft(existing, post.author);
        setTimeout(close, 400);
        if (opts.onSaved) opts.onSaved(existing ? 'updated' : 'created');
      } catch (e) {
        /* Worker 返回 401 时自动拉登录窗，登录后把刚才填的内容重新打开 */
        if (e && (e.message === 'need-login' || e.message === 'remote-auth-needed')) {
          stateI.textContent = t('ed.needLogin');
          close();
          var savedSnap = {
            post: post, opts: opts, existing: existing,
            attachments: attachments.slice(), selectedTags: selectedTags.slice()
          };
          openAuthModal('login', function () {
            /* 登录成功 → 再打开编辑器，把草稿恢复 */
            openEditor(opts);
            /* 把刚才自动存的草稿恢复进去 */
            if (savedSnap.post && loadDraft(existing, savedSnap.post.author)) {
              /* 草稿已存在，openEditor 会自动提示恢复 */
            }
          });
          return;
        }
        stateI.textContent = '⚠ ' + humanizeSaveErr(e);
        saveBtn.disabled = false;
        saveBtn.textContent = t('ed.save');
      }
    });

    titleI.focus();
  }

  /* ---------------- 管理员后台接口（仅 role=admin 用户可调用） ----------------
   * 这些接口在 Worker 侧会再校验一次 ADMIN_USERNAMES 白名单，
   * 前端只是体验层封装，不能替代服务端鉴权。
   * ------------------------------------------------------------------------- */

  /* 启动校验：当前 token 是否有效 + 是不是管理员 */
  async function fetchAdminMe() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    var data = await api('/api/admin/me');
    /* 同步更新本地 role（防止旧 session 里 role 过期） */
    if (data && typeof data.isAdmin === 'boolean') {
      state.role = data.isAdmin ? 'admin' : 'user';
      localStorage.setItem(LS_ROLE, state.role);
    }
    return data;
  }

  /* 拉所有云端文章的评论聚合列表 */
  async function fetchAdminComments() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    var data = await api('/api/admin/comments');
    return data.comments || [];
  }

  /* 拉数据概览统计 */
  async function fetchAdminStats() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    return await api('/api/admin/stats');
  }

  /* 拉 AI 今日 token 用量（管理员） */
  async function fetchAdminAiUsage() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    return await api('/api/admin/ai-usage');
  }

  /* 提交意见箱反馈（游客也可提交，无需登录） */
  async function sendFeedback(payload) {
    return await api('/api/feedback', { method: 'POST', body: payload });
  }

  /* 管理员：拉未处理的反馈列表 */
  async function fetchAdminFeedback() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    var data = await api('/api/admin/feedback');
    return (data && data.items) || [];
  }

  /* 管理员：把某条反馈标记为已处理（关闭 issue） */
  async function adminCloseFeedback(number) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    await api('/api/admin/feedback/' + number + '/close', { method: 'POST' });
  }

  /* 管理员软删除文章（加 trashed label + state=closed，可恢复） */
  async function adminTrashPost(post) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    if (!post || !post.issueNumber) throw new Error(t('c.errPostNoDelete'));
    await api('/api/admin/posts/' + post.issueNumber + '/trash', { method: 'POST' });
  }

  /* 管理员恢复软删除的文章 */
  async function adminRestorePost(issueNumber) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    await api('/api/admin/posts/' + issueNumber + '/restore', { method: 'POST' });
  }

  /* 管理员彻底删除文章（不可逆） */
  async function adminDeletePost(post) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    if (!post || !post.issueNumber) throw new Error(t('c.errPostNoDelete'));
    await api('/api/admin/posts/' + post.issueNumber, { method: 'DELETE' });
  }

  /* 管理员软删除评论（body 前缀 [DELETED]，可恢复） */
  async function adminTrashComment(issueNumber, commentId) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    await api('/api/admin/posts/' + issueNumber + '/comments/' + commentId + '/trash', { method: 'POST' });
  }

  /* 管理员彻底删除评论（不可逆） */
  async function adminDeleteComment(issueNumber, commentId) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    if (!issueNumber || !commentId) throw new Error(t('c.errParams'));
    await api('/api/admin/posts/' + issueNumber + '/comments/' + commentId, { method: 'DELETE' });
  }

  /* 管理员：学习圈动态列表 */
  async function fetchAdminFeed() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    var data = await api('/api/admin/feed');
    return data.posts || [];
  }

  /* 管理员软删除学习圈动态 */
  async function adminTrashFeed(commentId) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    /* feed comment 挂在固定 issue 上 — 复用评论软删除路径，但 issueNumber 未知 */
    /* 简化：直接走评论软删除（Worker 端 feed/trash 路由已被我改成直接 comment PATCH） */
    await api('/api/admin/feed/' + commentId + '/trash', { method: 'POST' });
  }

  /* 管理员：回收站列表 */
  async function fetchAdminTrash() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    var data = await api('/api/admin/trash');
    return data.items || [];
  }

  /* 管理员：删除任意人的学习圈动态（保留向后兼容） */
  async function adminDeleteFeed(commentId) {
    if (!API_BASE || !state.token) throw new Error('need-login');
    await api('/api/admin/feed/' + commentId, { method: 'DELETE' });
  }

  /* 管理员：互动明细（点赞/收藏） */
  async function fetchAdminReactions() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    var data = await api('/api/admin/reactions');
    return data.posts || [];
  }

  /* 管理员：注册用户列表 */
  async function fetchAdminUsers() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    var data = await api('/api/admin/users');
    return data.users || [];
  }

  /* 管理员：考点掌握热力图（聚合所有用户题库统计） */
  async function fetchAdminQuizHeatmap() {
    if (!API_BASE || !state.token) throw new Error('need-login');
    return await api('/api/admin/quiz-heatmap');
  }

  /* ====================================================================
   * 点赞 / 收藏
   * --------------------------------------------------------------------
   *  - 远端模式：调 Worker /api/posts/:issueNumber/{like|collect}
   *  - 降级模式（Worker 不可达 / 文章无 issueNumber）：写本机 localStorage
   *    仅当前账号可见，刷新不丢，但跨设备不同步
   * ==================================================================== */
  var LS_REACT = 'fn-local-reactions';
  /* 形如 { [issueNumber]: { liked: bool, collected: bool, likes: number, collects: number } } */
  function loadLocalReactions() {
    try {
      var obj = JSON.parse(localStorage.getItem(LS_REACT) || '{}');
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }
  function saveLocalReactions(obj) {
    try { localStorage.setItem(LS_REACT, JSON.stringify(obj)); } catch (e) {}
  }
  function localKey(post) { return post && (post.issueNumber ? String(post.issueNumber) : post.slug); }

  async function fetchReactions(post) {
    if (!post) throw new Error(t('c.errNoPost'));
    var num = post.issueNumber;
    if (num && state.usingRemote) {
      try {
        var data = await api('/api/posts/' + num + '/reactions');
        /* 同步到本地缓存（用于降级模式兜底） */
        var obj = loadLocalReactions();
        obj[localKey(post)] = {
          liked: !!data.liked, collected: !!data.collected,
          likes: Number(data.likes) || 0, collects: Number(data.collects) || 0
        };
        saveLocalReactions(obj);
        return data;
      } catch (e) {
        if (!(e && e.network)) throw e;
      }
    }
    /* 降级：返回本机快照（若没有就兜底 { likes: 0, collects: 0, liked: false, collected: false }） */
    var snap = loadLocalReactions()[localKey(post)] || {};
    return {
      likes: snap.likes || 0,
      collects: snap.collects || 0,
      liked: !!snap.liked,
      collected: !!snap.collected
    };
  }

  async function toggleReaction(post, kind) {
    if (!post) throw new Error(t('c.errNoPost'));
    if (kind !== 'like' && kind !== 'collect') throw new Error(t('c.errUnknownAction'));
    /* 远端模式且有 issueNumber 且已登录：走 Worker
       未登录（游客）：降级到本地存储，体验不中断 */
    if (post.issueNumber && state.usingRemote && state.token) {
      var data = await api('/api/posts/' + post.issueNumber + '/' + kind, { method: 'POST' });
      /* 同步远端结果到本地缓存 */
      var obj = loadLocalReactions();
      var k = localKey(post);
      var prev = obj[k] || {};
      obj[k] = {
        liked: kind === 'like' ? !!data.liked : (prev.liked || false),
        collected: kind === 'collect' ? !!data.collected : (prev.collected || false),
        likes: typeof data.likes === 'number' ? data.likes : (prev.likes || 0),
        collects: typeof data.collects === 'number' ? data.collects : (prev.collects || 0)
      };
      saveLocalReactions(obj);
      /* 关键修复：同步更新 state.remotePosts 里对应文章的 liked/collected 字段，
         这样「我点赞过的 / 我收藏的」列表下次拉取时能立即看到刚操作的文章，
         不用等下次 refreshPosts。 */
      var cachedPost = state.remotePosts.find(function (p) { return p.slug === post.slug; });
      if (cachedPost) {
        if (kind === 'like' && typeof data.liked === 'boolean') {
          cachedPost.liked = data.liked;
          if (typeof data.likes === 'number') cachedPost.likes = data.likes;
        }
        if (kind === 'collect' && typeof data.collected === 'boolean') {
          cachedPost.collected = data.collected;
          if (typeof data.collects === 'number') cachedPost.collects = data.collects;
        }
      }
      return data;
    }
    /* 降级：本机 toggle */
    if (!state.token) {
      var nl = new Error('need-login');
      throw nl;
    }
    var o2 = loadLocalReactions();
    var key = localKey(post);
    var cur = o2[key] || { likes: 0, collects: 0, liked: false, collected: false };
    if (kind === 'like') {
      cur.liked = !cur.liked;
      cur.likes = Math.max(0, (cur.likes || 0) + (cur.liked ? 1 : -1));
    } else {
      cur.collected = !cur.collected;
      cur.collects = Math.max(0, (cur.collects || 0) + (cur.collected ? 1 : -1));
    }
    o2[key] = cur;
    saveLocalReactions(o2);
    return cur;
  }

  /* 拉当前登录用户「我点赞过的 / 我收藏的」文章（个人主页用） */
  async function fetchMyReactions() {
    /* 游客无 token → 返回空列表，前端 UI 正常渲染 */
    if (!state.token) return { liked: [], collected: [] };
    /* 关键修复：优先从 state.remotePosts 里过滤（/api/posts 已带 liked/collected 字段），
       避免再调 /api/me/reactions 扫 100 篇 issue 的 comments（慢 + 易限流）。
       同时保证刚点赞的文章立刻出现在列表里（/api/posts 是实时的）。 */
    if (!state.usingRemote || !state.remotePosts.length) {
      try { await pingRemote(); } catch (e) {}
    }
    if (state.usingRemote && state.remotePosts.length) {
      var likedFromPosts = state.remotePosts
        .filter(function (p) { return p.liked; })
        .map(function (p) { return { issueNumber: p.issueNumber, slug: p.slug, title: p.title, date: p.date }; });
      var collectedFromPosts = state.remotePosts
        .filter(function (p) { return p.collected; })
        .map(function (p) { return { issueNumber: p.issueNumber, slug: p.slug, title: p.title, date: p.date }; });
      /* 如果本地缓存已经有数据，直接返回；如果为空，再 fallback 到 Worker 接口 */
      if (likedFromPosts.length || collectedFromPosts.length) {
        return { liked: likedFromPosts, collected: collectedFromPosts };
      }
      /* 本地缓存为空时，再调 Worker 接口兜底（比如刚登录还没 refreshPosts） */
      try {
        var data = await api('/api/me/reactions');
        return { liked: data.liked || [], collected: data.collected || [] };
      } catch (e) {
        if (!(e && e.network)) throw e;
      }
    }
    /* 降级：扫本机 reactions，把 liked/collected 的 key 映射回 post 列表 */
    var obj = loadLocalReactions();
    var liked = [], collected = [];
    for (var k in obj) {
      var v = obj[k];
      if (!v) continue;
      var slug = k;
      if (/^\d+$/.test(k)) slug = 'issue-' + k;
      var title = '';
      /* 尽量从本机文章列表反查标题 */
      var localPosts = loadLocalPosts();
      for (var i = 0; i < localPosts.length; i++) {
        if (String(localPosts[i].issueNumber || '') === k || localPosts[i].slug === slug) {
          title = localPosts[i].title || '';
          break;
        }
      }
      if (v.liked) liked.push({ issueNumber: /^\d+$/.test(k) ? Number(k) : null, slug: slug, title: title });
      if (v.collected) collected.push({ issueNumber: /^\d+$/.test(k) ? Number(k) : null, slug: slug, title: title });
    }
    return { liked: liked, collected: collected };
  }

  /* ---------------- 对外接口 ---------------- */

  /* 页面加载后检查离线横幅（有过离线降级记录才显示） */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkOfflineAndShow);
  } else {
    checkOfflineAndShow();
  }

  window.FNCommunity = {
    getProfile: getProfile,
    setProfile: setProfile,
    logout: logout,
    isLoggedIn: function () { return !!(state.token && state.name); },
    getSyncContext: getSyncContext,
    isSyncContext: isSyncContext,
    currentName: function () { return state.name || '游客'; },
    currentEmail: function () { return state.email; },
    currentRole: function () { return state.role || 'user'; },
    isAdmin: function () { return state.role === 'admin'; },
    /* 当前是否为本机离线降级账号（token 以 local- 开头，未与云端校验） */
    isLocalSession: function () { return /^local-/.test(state.token || ''); },
    isRemote: function () { return state.usingRemote; },
    isAutoLogin: function () {
      return localStorage.getItem(LS_AUTO) === '1' && !!(state.token && state.name);
    },
    refreshPosts: refreshPosts,
    loadPosts: function () {
      if (!state.usingRemote) return loadLocalPosts();
      /* 云端可用时也保留游客 / 离线文章；同 slug 以较新的本机版本为准。 */
      var seen = {};
      return loadLocalPosts().concat(state.remotePosts).filter(function (p) {
        if (!p || !p.slug || seen[p.slug]) return false;
        seen[p.slug] = true;
        return true;
      });
    },
    login: login,
    register: register,
    savePost: savePost,
    removePost: removePost,
    openEditor: openEditor,
    openAuthModal: openAuthModal,
    setApiBase: function (url) { API_BASE = url || ''; },
    apiBase: function () { return API_BASE; },
    authHeaders: authHeaders,
    fetchVersion: fetchVersion,
    pollVersion: pollVersion,
    stopPollVersion: stopPollVersion,
    /* 个人中心相关 */
    getProfileData: getProfileData,
    saveProfileData: saveProfileData,
    changeNickname: changeNickname,
    changePassword: changePassword,
    getAvatar: getAvatar,
    saveAvatar: saveAvatar,
    /* 评论模块 */
    fetchComments: fetchComments,
    postComment: postComment,
    deleteComment: deleteComment,
    fetchRelated: fetchRelated,
    saveRelated: saveRelated,
    /* 点赞 / 收藏 */
    fetchReactions: fetchReactions,
    toggleReaction: toggleReaction,
    fetchMyReactions: fetchMyReactions,
    /* 背单词闯关进度（只读写当前登录用户自己的存储） */
    getVocabState: function () { return api('/api/me/vocab-state'); },
    saveVocabState: function (state) { return api('/api/me/vocab-state', { method: 'PUT', body: state, keepalive: true }); },
    /* 管理员后台 */
    fetchAdminMe: fetchAdminMe,
    fetchAdminComments: fetchAdminComments,
    fetchAdminStats: fetchAdminStats,
    fetchAdminAiUsage: fetchAdminAiUsage,
    sendFeedback: sendFeedback,
    fetchAdminFeedback: fetchAdminFeedback,
    adminCloseFeedback: adminCloseFeedback,
    adminDeletePost: adminDeletePost,
    adminDeleteComment: adminDeleteComment,
    fetchAdminFeed: fetchAdminFeed,
    adminDeleteFeed: adminDeleteFeed,
    fetchAdminReactions: fetchAdminReactions,
    fetchAdminUsers: fetchAdminUsers,
    fetchAdminQuizHeatmap: fetchAdminQuizHeatmap
  };
})();
