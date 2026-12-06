/* =====================================================================
 * /admin 管理后台（独立页面）
 * ---------------------------------------------------------------------
 * 启动流程：
 *   1. 未登录 → 拦截页「请先登录管理员账号」→ 跳 auth.html
 *   2. 已登录但 role !== admin → 拦截页「当前账号不是管理员」
 *   3. 已登录且 isAdmin → 渲染工作台（3 个 Tab）
 *
 * Tab：
 *   - 概览：统计卡片 + 最近动态
 *   - 文章管理：内置笔记（只读提示）+ 云端文章（查看/编辑/删除）
 *   - 评论管理：聚合所有云端文章的评论，可删任意人
 * ===================================================================== */
(function () {
  'use strict';

  var FN = window.FNCommunity;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function t(key, params) {
    if (!window.FNI18N) return key;
    var raw = window.FNI18N.t(key, params);
    /* 保留 HTML 占位（用于内嵌 <b> 等） */
    return raw;
  }

  function relTime(ts) {
    var ms = Number(ts) || 0;
    if (!ms) return '';
    var diff = Date.now() - ms;
    if (diff < 60 * 1000) return t('cmt.justNow');
    if (diff < 60 * 60 * 1000) return t('cmt.minutesAgo', { n: Math.floor(diff / 60000) });
    if (diff < 24 * 3600 * 1000) return t('cmt.hoursAgo', { n: Math.floor(diff / 3600000) });
    if (diff < 7 * 24 * 3600 * 1000) return t('cmt.daysAgo', { n: Math.floor(diff / 86400000) });
    var d = new Date(ms);
    return t('cmt.monthDay', { m: d.getMonth() + 1, d: d.getDate() });
  }

  var CAT_KEY = {
    '网络': 'cat.http', '性能': 'cat.perf', '工程化': 'cat.devops',
    '考研英语': 'cat.kaoyan-english', '考研数学': 'cat.kaoyan-math', '考研政治': 'cat.kaoyan-politics',
    '高等数学': 'cat.gaodengshuxue', '电力电子': 'cat.dianli-dianzi',
    '电力系统': 'cat.dianli-xitong', '原创': 'cat.yuanchuang'
  };
  function catLabel(c) {
    if (!c) return t('cat.yuanchuang');
    return CAT_KEY[c] ? t(CAT_KEY[c]) : c;
  }

  var bodyBox = document.getElementById('adminBody');
  var footBox = document.getElementById('adminFoot');
  var footText = document.getElementById('adminFootText');

  /* ---------------- 顶部按钮绑定 ---------------- */
  var langBtn = document.getElementById('adminLangBtn');
  if (langBtn && window.FNI18N) {
    var syncLang = function () {
      var cur = window.FNI18N.getLang();
      langBtn.querySelector('.lang-current').textContent = cur === 'en' ? 'EN' : '中';
      document.title = t('admin.title');
    };
    syncLang();
    langBtn.addEventListener('click', function () {
      var cur = window.FNI18N.getLang();
      window.FNI18N.setLang(cur === 'en' ? 'zh-CN' : 'en');
    });
    window.addEventListener('fn-langchange', function () {
      syncLang();
      renderFoot();
      /* 当前激活的 Tab 重新渲染 */
      if (state.activeTab) renderTab(state.activeTab);
    });
  }

  var logoutBtn = document.getElementById('adminLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      if (!window.confirm(t('admin.logoutTip'))) return;
      FN.logout();
      window.location.replace('auth.html');
    });
  }

  /* ---------------- 状态 ---------------- */
  var state = {
    activeTab: '',       /* 'overview' | 'posts' | 'comments' | 'feed' | 'reactions' | 'users' */
    me: null,            /* /api/admin/me 返回 */
    stats: null,         /* /api/admin/stats 返回 */
    comments: [],        /* /api/admin/comments 返回 */
    cloudPosts: [],      /* Worker /api/posts 返回 */
    builtinCount: 18,    /* 内置笔记数量（posts/*.js），写死 */
    feedList: [],        /* /api/admin/feed 返回 */
    reactionList: [],    /* /api/admin/reactions 返回 */
    userList: [],        /* /api/admin/users 返回 */
    feedbackList: []     /* /api/admin/feedback 返回 */
  };

  /* ---------------- 拦截页（未登录 / 非管理员 / 离线账号 / 连不上后端） ---------------- */
  var BLOCK_META = {
    'need-login':   { title: 'admin.needLoginTitle',  msg: 'admin.guestBlock',   action: 'login' },
    'need-admin':   { title: 'admin.noPermTitle',     msg: 'admin.needAdmin',    action: 'login' },
    'need-local':   { title: 'admin.localTitle',      msg: 'admin.localBlock',   action: 'login' },
    'need-network': { title: 'admin.networkTitle',    msg: 'admin.networkBlock', action: 'retry' }
  };

  function renderBlock(kind) {
    var meta = BLOCK_META[kind] || BLOCK_META['need-login'];
    var hint = (kind === 'need-network' && FN && FN.apiBase)
      ? '<p class="admin-block-hint">API: ' + esc(FN.apiBase()) + '</p>'
      : '';
    bodyBox.innerHTML =
      '<div class="admin-block">' +
      '  <div class="admin-block-card">' +
      '    <h2>⚠️ ' + esc(t(meta.title)) + '</h2>' +
      '    <p>' + esc(t(meta.msg)) + '</p>' +
      hint +
      '    <button class="btn primary" id="blockActionBtn">' + esc(t(meta.action === 'retry' ? 'admin.retry' : 'admin.goLogin')) + '</button>' +
      '  </div>' +
      '</div>';
    footBox.hidden = true;
    document.getElementById('blockActionBtn').addEventListener('click', function () {
      if (meta.action === 'retry') {
        bodyBox.innerHTML = '<div class="admin-loading">' + esc(t('admin.loading')) + '</div>';
        bootstrap();
        return;
      }
      window.location.href = 'auth.html';
    });
  }

  /* ---------------- 底部状态 ---------------- */
  function renderFoot() {
    if (!state.me) { footBox.hidden = true; return; }
    footBox.hidden = false;
    var roleLabel = state.me.isAdmin ? t('admin.roleAdmin') : t('admin.roleUser');
    var remoteLabel = FN.isRemote() ? t('admin.remoteOn') : t('admin.remoteOff');
    footText.textContent = t('admin.footer', {
      name: state.me.username,
      role: roleLabel,
      remote: remoteLabel
    });
  }

  /* ---------------- 工作台主框架 ---------------- */
  function renderShell() {
    bodyBox.innerHTML =
      '<div class="admin-tabs" id="adminTabs">' +
      '  <button type="button" data-tab="overview" class="active">' + esc(t('admin.tabOverview')) + '</button>' +
      '  <button type="button" data-tab="posts">' + esc(t('admin.tabPosts')) + '</button>' +
      '  <button type="button" data-tab="comments">' + esc(t('admin.tabComments')) + '</button>' +
      '  <button type="button" data-tab="feed">' + esc(t('admin.tabFeed')) + '</button>' +
      '  <button type="button" data-tab="reactions">' + esc(t('admin.tabReactions')) + '</button>' +
      '  <button type="button" data-tab="users">' + esc(t('admin.tabUsers')) + '</button>' +
      '  <button type="button" data-tab="feedback">' + esc(t('admin.tabFeedback')) + '</button>' +
      '  <button type="button" data-tab="heatmap">' + esc(t('admin.tabHeatmap')) + '</button>' +
      '</div>' +
      '<div id="adminTabBody"></div>';

    document.getElementById('adminTabs').addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-tab]') : null;
      if (!btn) return;
      var tab = btn.getAttribute('data-tab');
      this.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderTab(tab);
    });

    renderTab('overview');
  }

  /* ---------------- Tab 渲染分发 ---------------- */
  function renderTab(tab) {
    state.activeTab = tab;
    var body = document.getElementById('adminTabBody');
    if (!body) return;
    body.innerHTML = '<div class="admin-loading">' + esc(t('admin.loading')) + '</div>';
    if (tab === 'overview') renderOverview(body);
    else if (tab === 'posts') renderPostsTab(body);
    else if (tab === 'comments') renderCommentsTab(body);
    else if (tab === 'feed') renderFeedTab(body);
    else if (tab === 'reactions') renderReactionsTab(body);
    else if (tab === 'users') renderUsersTab(body);
    else if (tab === 'feedback') renderFeedbackTab(body);
    else if (tab === 'heatmap') renderHeatmapTab(body);
  }

  /* ---------------- Tab 1: 概览 ---------------- */
  function fmtNum(n) {
    try { return Number(n || 0).toLocaleString('en-US'); } catch (e) { return String(n || 0); }
  }
  /* AI 今日用量卡片：调用次数 / 输入 / 输出 / 合计 + 预算进度条 */
  function renderAiUsage(u) {
    if (!u) return '<div class="admin-empty">⚠ ' + esc(t('admin.aiUsageFail')) + '</div>';
    var total = Number(u.totalTokens) || 0;
    var budget = Number(u.budget) || 0;
    var pct = budget > 0 ? Math.min(100, Math.round(total * 100 / budget)) : 0;
    var tone = pct >= 90 ? 'danger' : (pct >= 70 ? 'warn' : '');
    return '<div class="admin-ai-usage">' +
      '<div class="admin-ai-nums">' +
      '<div class="admin-ai-cell"><b>' + fmtNum(u.calls) + '</b><span>' + esc(t('admin.aiUsageCalls')) + '</span></div>' +
      '<div class="admin-ai-cell"><b>' + fmtNum(u.inputTokens) + '</b><span>' + esc(t('admin.aiUsageInput')) + '</span></div>' +
      '<div class="admin-ai-cell"><b>' + fmtNum(u.outputTokens) + '</b><span>' + esc(t('admin.aiUsageOutput')) + '</span></div>' +
      '<div class="admin-ai-cell"><b>' + fmtNum(total) + '</b><span>' + esc(t('admin.aiUsageTotal')) + '</span></div>' +
      '</div>' +
      '<div class="admin-ai-bar"><div class="' + tone + '" style="width:' + pct + '%"></div></div>' +
      '<div class="admin-ai-hint">' +
      esc(t('admin.aiUsageBudget')) + ' ' + fmtNum(budget) + ' tokens · ' +
      esc(t('admin.aiUsagePct', { n: pct })) + ' — ' + esc(t('admin.aiUsageHint')) +
      '</div></div>';
  }

  async function renderOverview(body) {
    var s, feedCount = 0, activeUsers = 0;
    try {
      body.innerHTML = '<div class="admin-loading">' + esc(t('admin.loading')) + '</div>';
      s = await FN.fetchAdminStats();
      state.stats = s;
    } catch (e) {
      body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>';
      return;
    }
    /* 并发拉：学习圈数量 + 互动明细 + 用户列表（用于扩展指标） */
    try {
      var feeds = await FN.fetchAdminFeed();
      feedCount = feeds.length;
      state.feedList = feeds;
    } catch (e) { /* 忽略 */ }
    try {
      var reactions = await FN.fetchAdminReactions();
      state.reactionList = reactions;
      /* 有过点赞/收藏的用户数 = 去重 likedBy + collectedBy */
      var activeSet = {};
      reactions.forEach(function (p) {
        (p.likedBy || []).forEach(function (u) { activeSet[u] = 1; });
        (p.collectedBy || []).forEach(function (u) { activeSet[u] = 1; });
      });
      activeUsers = Object.keys(activeSet).length;
    } catch (e) { /* 忽略 */ }
    try { state.userList = await FN.fetchAdminUsers(); }
    catch (e) { /* 忽略 */ }
    var aiUsage = null;
    try { if (FN.fetchAdminAiUsage) aiUsage = await FN.fetchAdminAiUsage(); }
    catch (e) { /* 忽略 */ }

    /* 拉最近 5 条评论 */
    if (!state.comments.length) {
      try { state.comments = await FN.fetchAdminComments(); }
      catch (e) { /* 忽略 */ }
    }
    var recent = state.comments.slice(0, 5);

    body.innerHTML =
      '<div class="admin-stats-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.statOverview')) + '</div>' +
      '  <button type="button" class="btn ghost sm" id="adminRefreshStats">🔄 ' + esc(t('admin.refresh')) + '</button>' +
      '</div>' +
      '<div class="admin-stats">' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">' + (s.postCount || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.statPosts')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">' + (s.commentCount || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.statComments')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">' + (s.userCount || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.statUsers')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">👍 ' + (s.totalLikes || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.statLikes')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">⭐ ' + (s.totalCollects || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.statCollects')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">📝 ' + feedCount + '</div><div class="admin-stat-label">' + esc(t('admin.statFeed')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">🔥 ' + activeUsers + '</div><div class="admin-stat-label">' + esc(t('admin.statActive')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">' + state.builtinCount + '</div><div class="admin-stat-label">' + esc(t('admin.postsBuiltin')) + '</div></div>' +
      '</div>' +
      '<div class="admin-section-head"><div class="admin-section-title">' + esc(t('admin.aiUsageTitle')) + '</div></div>' +
      renderAiUsage(aiUsage) +
      '<div class="admin-section-head"><div class="admin-section-title">' + esc(t('admin.statRecent')) + '</div></div>' +
      '<div class="admin-list">' +
      (recent.length
        ? recent.map(function (c) {
            return '<div class="admin-item">' +
              '  <div class="admin-item-main">' +
              '    <div class="admin-item-title">💬 ' + esc(c.user) + '</div>' +
              '    <div class="admin-item-meta">' + esc(t('admin.commentsFrom', { title: c.postTitle })) + ' · ' + esc(relTime(c.at)) + '</div>' +
              '  </div>' +
              '</div>';
          }).join('')
        : '<div class="admin-empty">' + esc(t('admin.commentsEmpty')) + '</div>') +
      '</div>';

    /* 绑定刷新按钮：重新拉 stats + 清空所有缓存 */
    var refreshBtn = document.getElementById('adminRefreshStats');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        state.comments = [];
        state.feedList = [];
        state.reactionList = [];
        state.userList = [];
        renderOverview(body);
      });
    }
  }

  /* ---------------- Tab 2: 文章管理 ---------------- */
  async function renderPostsTab(body) {
    /* 拉云端文章列表 */
    try {
      await FN.refreshPosts();
      state.cloudPosts = FN.loadPosts() || [];
    } catch (e) {
      body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>';
      return;
    }

    /* 内置笔记列表（只读展示） */
    var builtinHtml =
      '<div class="admin-item">' +
      '  <div class="admin-item-main">' +
      '    <div class="admin-item-title">📚 ' + esc(t('admin.postsBuiltin')) + '（' + state.builtinCount + '）</div>' +
      '    <div class="admin-item-meta">' + esc(t('admin.postsBuiltinHint')) + '</div>' +
      '  </div>' +
      '  <span class="admin-badge builtin">' + esc(t('admin.postsBuiltin')) + '</span>' +
      '</div>';

    /* 云端文章列表 */
    var cloudHtml = state.cloudPosts.length
      ? state.cloudPosts.map(function (p, i) {
          var likes = Number(p.likes) || 0;
          var collects = Number(p.collects) || 0;
          return '<div class="admin-item" data-idx="' + i + '">' +
            '  <div class="admin-item-main">' +
            '    <div class="admin-item-title">' + esc(p.title || t('admin.untitled')) + '</div>' +
            '    <div class="admin-item-meta">' + esc(p.author || '') + ' · ' + esc(p.date || '') + ' · ' + esc(catLabel(p.category)) + '</div>' +
            '    <div class="admin-item-meta" style="margin-top:4px;color:var(--text-3,var(--text-2))">' +
            '      👍 ' + likes + ' · ⭐ ' + collects +
            '    </div>' +
            '  </div>' +
            '  <span class="admin-badge cloud">' + esc(t('admin.postsCloud')) + '</span>' +
            '  <div class="admin-item-actions">' +
            '    <button type="button" class="btn ghost sm" data-act="view">' + esc(t('admin.postsView')) + '</button>' +
            '    <button type="button" class="btn ghost sm" data-act="edit">' + esc(t('admin.postsEdit')) + '</button>' +
            '    <button type="button" class="btn ghost danger sm" data-act="del">' + esc(t('admin.postsDel')) + '</button>' +
            '  </div>' +
            '</div>';
        }).join('')
      : '<div class="admin-empty">' + esc(t('admin.postsEmpty')) + '</div>';

    body.innerHTML =
      '<div class="admin-section-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.postsTitle')) + '</div>' +
      '  <button class="btn primary" id="adminNewPost">' + esc(t('admin.postsNew')) + '</button>' +
      '</div>' +
      '<div class="admin-list">' + builtinHtml + cloudHtml + '</div>';

    /* 新建文章 */
    document.getElementById('adminNewPost').addEventListener('click', function () {
      FN.openEditor({
        onSaved: function () { renderTab('posts'); }
      });
    });

    /* 列表按钮事件 */
    body.querySelector('.admin-list').addEventListener('click', async function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-act]') : null;
      if (!btn) return;
      var itemEl = e.target.closest('.admin-item');
      if (!itemEl || !itemEl.hasAttribute('data-idx')) return;
      var idx = Number(itemEl.getAttribute('data-idx'));
      var post = state.cloudPosts[idx];
      if (!post) return;
      var act = btn.getAttribute('data-act');

      if (act === 'view') {
        window.open('./#/post/' + encodeURIComponent(post.slug), '_blank');
      } else if (act === 'edit') {
        FN.openEditor({
          post: post,
          onSaved: function (result) {
            if (result === 'deleted') { renderTab('posts'); }
            else renderTab('posts');
          }
        });
      } else if (act === 'del') {
        if (!window.confirm(t('admin.postsDelConfirm', { title: post.title || '' }))) return;
        try {
          await FN.adminDeletePost(post);
          renderTab('posts');
        } catch (err) {
          alert(err && err.message ? err.message : t('admin.delFail'));
        }
      }
    });
  }

  /* ---------------- Tab 3: 评论管理 ---------------- */
  async function renderCommentsTab(body) {
    var list;
    try { list = await FN.fetchAdminComments(); }
    catch (e) { body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>'; return; }
    state.comments = list;

    var html = list.length
      ? list.map(function (c, i) {
          return '<div class="admin-item" data-idx="' + i + '">' +
            '  <div class="admin-item-main">' +
            '    <div class="admin-item-title">💬 ' + esc(c.user) + '</div>' +
            '    <div class="admin-item-meta">' + esc(t('admin.commentsFrom', { title: c.postTitle })) + ' · ' + esc(relTime(c.at)) + '</div>' +
            '    <div class="admin-item-meta" style="margin-top:6px;color:var(--text-3,var(--text-2));font-size:13px">' + esc(c.text || t('admin.picComment')) + '</div>' +
            '  </div>' +
            '  <div class="admin-item-actions">' +
            '    <button type="button" class="btn ghost danger sm" data-act="del">' + esc(t('admin.commentsDel')) + '</button>' +
            '  </div>' +
            '</div>';
        }).join('')
      : '<div class="admin-empty">' + esc(t('admin.commentsEmpty')) + '</div>';

    body.innerHTML =
      '<div class="admin-section-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.commentsTitle')) + '（' + list.length + '）</div>' +
      '  <button class="btn ghost" id="adminRefresh">' + esc(t('admin.refresh')) + '</button>' +
      '</div>' +
      '<div class="admin-list">' + html + '</div>';

    document.getElementById('adminRefresh').addEventListener('click', function () {
      state.comments = [];
      renderTab('comments');
    });

    body.querySelector('.admin-list').addEventListener('click', async function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-act="del"]') : null;
      if (!btn) return;
      var itemEl = e.target.closest('.admin-item');
      if (!itemEl || !itemEl.hasAttribute('data-idx')) return;
      var idx = Number(itemEl.getAttribute('data-idx'));
      var c = state.comments[idx];
      if (!c) return;
      if (!window.confirm(t('admin.commentsDelConfirm'))) return;
      btn.disabled = true;
      btn.textContent = '…';
      try {
        await FN.adminDeleteComment(c.issueNumber, c.commentId);
        renderTab('comments');
      } catch (err) {
        alert(err && err.message ? err.message : t('admin.delFail'));
        btn.disabled = false;
        btn.textContent = t('admin.commentsDel');
      }
    });
  }

  /* ---------------- Tab 4: 学习圈管理 ---------------- */
  async function renderFeedTab(body) {
    if (!state.feedList.length) {
      try { state.feedList = await FN.fetchAdminFeed(); }
      catch (e) { body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>'; return; }
    }
    var list = state.feedList;
    var html = list.length
      ? list.map(function (p, i) {
          return '<div class="admin-item" data-idx="' + i + '">' +
            '  <div class="admin-item-main">' +
            '    <div class="admin-item-title">🗣 ' + esc(p.user) + '</div>' +
            '    <div class="admin-item-meta">' + esc(relTime(p.at)) + (p.images ? ' · 🖼 ' + p.images : '') + '</div>' +
            '    <div class="admin-item-meta" style="margin-top:6px;color:var(--text-3,var(--text-2));font-size:13px">' + esc(p.text || '') + '</div>' +
            '  </div>' +
            '  <div class="admin-item-actions">' +
            '    <button type="button" class="btn ghost danger sm" data-act="del">' + esc(t('admin.feedDel')) + '</button>' +
            '  </div>' +
            '</div>';
        }).join('')
      : '<div class="admin-empty">' + esc(t('admin.feedEmpty')) + '</div>';

    body.innerHTML =
      '<div class="admin-section-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.feedTitle')) + '（' + list.length + '）</div>' +
      '  <button class="btn ghost" id="adminRefreshFeed">' + esc(t('admin.refresh')) + '</button>' +
      '</div>' +
      '<div class="admin-list">' + html + '</div>';

    document.getElementById('adminRefreshFeed').addEventListener('click', function () {
      state.feedList = [];
      renderFeedTab(body);
    });

    body.querySelector('.admin-list').addEventListener('click', async function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-act="del"]') : null;
      if (!btn) return;
      var itemEl = e.target.closest('.admin-item');
      if (!itemEl || !itemEl.hasAttribute('data-idx')) return;
      var idx = Number(itemEl.getAttribute('data-idx'));
      var p = state.feedList[idx];
      if (!p) return;
      if (!window.confirm(t('admin.feedDelConfirm'))) return;
      btn.disabled = true;
      btn.textContent = '…';
      try {
        await FN.adminDeleteFeed(p.id);
        state.feedList.splice(idx, 1);
        renderFeedTab(body);
      } catch (err) {
        alert(err && err.message ? err.message : t('admin.delFail'));
        btn.disabled = false;
        btn.textContent = t('admin.feedDel');
      }
    });
  }

  /* ---------------- Tab 5: 互动明细 ---------------- */
  async function renderReactionsTab(body) {
    if (!state.reactionList.length) {
      try { state.reactionList = await FN.fetchAdminReactions(); }
      catch (e) { body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>'; return; }
    }
    var list = state.reactionList;
    var html = list.length
      ? list.map(function (p, i) {
          var likesHtml = (p.likedBy || []).slice(0, 10).map(function (u) { return esc(u); }).join(', ');
          if ((p.likedBy || []).length > 10) likesHtml += ' …';
          var collectsHtml = (p.collectedBy || []).slice(0, 10).map(function (u) { return esc(u); }).join(', ');
          if ((p.collectedBy || []).length > 10) collectsHtml += ' …';
          return '<div class="admin-item" data-idx="' + i + '">' +
            '  <div class="admin-item-main">' +
            '    <div class="admin-item-title">📄 ' + esc(p.title) + '</div>' +
            '    <div class="admin-item-meta">👍 ' + (p.likes || 0) + ' · ⭐ ' + (p.collects || 0) + '</div>' +
            '    <div class="admin-item-meta" style="margin-top:4px;color:var(--text-3,var(--text-2));font-size:12px">👍: ' + (likesHtml || esc(t('admin.reactNone'))) + '</div>' +
            '    <div class="admin-item-meta" style="color:var(--text-3,var(--text-2));font-size:12px">⭐: ' + (collectsHtml || esc(t('admin.reactNone'))) + '</div>' +
            '  </div>' +
            '  <div class="admin-item-actions">' +
            '    <button type="button" class="btn ghost sm" data-act="view">' + esc(t('admin.postsView')) + '</button>' +
            '  </div>' +
            '</div>';
        }).join('')
      : '<div class="admin-empty">' + esc(t('admin.reactEmpty')) + '</div>';

    body.innerHTML =
      '<div class="admin-section-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.reactTitle')) + '</div>' +
      '  <button class="btn ghost" id="adminRefreshReact">' + esc(t('admin.refresh')) + '</button>' +
      '</div>' +
      '<div class="admin-list">' + html + '</div>';

    document.getElementById('adminRefreshReact').addEventListener('click', function () {
      state.reactionList = [];
      renderReactionsTab(body);
    });

    body.querySelector('.admin-list').addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-act="view"]') : null;
      if (!btn) return;
      var itemEl = e.target.closest('.admin-item');
      if (!itemEl || !itemEl.hasAttribute('data-idx')) return;
      var idx = Number(itemEl.getAttribute('data-idx'));
      var p = state.reactionList[idx];
      if (!p) return;
      window.open('./#/post/' + encodeURIComponent(p.slug), '_blank');
    });
  }

  /* ---------------- Tab: 反馈 ---------------- */
  async function renderFeedbackTab(body) {
    if (!state.feedbackList.length) {
      try { state.feedbackList = await FN.fetchAdminFeedback(); }
      catch (e) { body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>'; return; }
    }
    var list = state.feedbackList;
    var typeLabel = {
      suggestion: t('fb.typeSuggestion'),
      bug: t('fb.typeBug'),
      content: t('fb.typeContent'),
      other: t('fb.typeOther')
    };
    var html = list.length
      ? list.map(function (f, i) {
          return '<div class="admin-item" data-idx="' + i + '">' +
            '  <div class="admin-item-main">' +
            '    <div class="admin-item-title">✉ ' + esc(typeLabel[f.type] || t('fb.typeOther')) + '</div>' +
            '    <div class="admin-item-meta">' + esc(t('admin.feedbackFrom', { user: f.user })) + ' · ' + esc(relTime(f.at)) + '</div>' +
            '    <div class="admin-item-meta" style="margin-top:6px;color:var(--text-3,var(--text-2));font-size:13px;white-space:pre-wrap">' + esc(f.text || '') + '</div>' +
            (f.contact ? '<div class="admin-item-meta" style="margin-top:4px;font-size:12px">' + esc(t('admin.feedbackContact', { c: f.contact })) + '</div>' : '') +
            '  </div>' +
            '  <div class="admin-item-actions">' +
            '    <button type="button" class="btn ghost sm" data-act="close">' + esc(t('admin.feedbackResolve')) + '</button>' +
            '  </div>' +
            '</div>';
        }).join('')
      : '<div class="admin-empty">' + esc(t('admin.feedbackEmpty')) + '</div>';

    body.innerHTML =
      '<div class="admin-section-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.tabFeedback')) + '（' + list.length + '）</div>' +
      '  <button class="btn ghost" id="adminRefreshFeedback">' + esc(t('admin.refresh')) + '</button>' +
      '</div>' +
      '<div class="admin-list">' + html + '</div>';

    document.getElementById('adminRefreshFeedback').addEventListener('click', function () {
      state.feedbackList = [];
      renderFeedbackTab(body);
    });

    body.querySelector('.admin-list').addEventListener('click', async function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-act="close"]') : null;
      if (!btn) return;
      var itemEl = e.target.closest('.admin-item');
      if (!itemEl || !itemEl.hasAttribute('data-idx')) return;
      var idx = Number(itemEl.getAttribute('data-idx'));
      var f = state.feedbackList[idx];
      if (!f) return;
      btn.disabled = true;
      btn.textContent = '…';
      try {
        await FN.adminCloseFeedback(f.number);
        state.feedbackList.splice(idx, 1);
        renderFeedbackTab(body);
      } catch (err) {
        alert(err && err.message ? err.message : t('admin.feedbackResolved'));
        btn.disabled = false;
        btn.textContent = t('admin.feedbackResolve');
      }
    });
  }

  /* ---------------- Tab 6: 用户管理 ---------------- */
  async function renderUsersTab(body) {
    if (!state.userList.length) {
      try { state.userList = await FN.fetchAdminUsers(); }
      catch (e) { body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>'; return; }
    }
    var list = state.userList;
    var html = list.length
      ? list.map(function (u) {
          var adminBadge = u.isAdmin
            ? '<span class="admin-badge cloud">👑 ' + esc(t('admin.roleAdmin')) + '</span>'
            : '<span class="admin-badge builtin">' + esc(t('admin.roleUser')) + '</span>';
          var stateLabel = u.state === 'closed' ? '🔒 ' + esc(t('admin.userClosed')) : '✅ ' + esc(t('admin.userActive'));
          var created = u.createdAt ? u.createdAt.slice(0, 10) : '-';
          return '<div class="admin-item">' +
            '  <div class="admin-item-main">' +
            '    <div class="admin-item-title">👤 ' + esc(u.username) + ' ' + adminBadge + '</div>' +
            '    <div class="admin-item-meta">' + esc(t('admin.userReg')) + ' ' + created + ' · ' + stateLabel + '</div>' +
            '  </div>' +
            '</div>';
        }).join('')
      : '<div class="admin-empty">' + esc(t('admin.usersEmpty')) + '</div>';

    body.innerHTML =
      '<div class="admin-section-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.usersTitle')) + '（' + list.length + '）</div>' +
      '  <button class="btn ghost" id="adminRefreshUsers">' + esc(t('admin.refresh')) + '</button>' +
      '</div>' +
      '<div class="admin-list">' + html + '</div>';

    document.getElementById('adminRefreshUsers').addEventListener('click', function () {
      state.userList = [];
      renderUsersTab(body);
    });
  }

  /* ---------------- Tab 7: 考点掌握热力图 ---------------- */
  async function renderHeatmapTab(body) {
    var data;
    try {
      data = await FN.fetchAdminQuizHeatmap();
    } catch (e) {
      body.innerHTML = '<div class="admin-empty">⚠ ' + esc(e.message) + '</div>';
      return;
    }
    var banks = (data && data.banks) || [];
    var totals = (data && data.totals) || {};
    var heatHtml = '<div class="admin-empty">' + esc(t('admin.heatEmpty')) + '</div>';
    if (banks.length) {
      heatHtml = '<div class="heat">' + banks.map(function (g) {
        var bname = t('quiz.bankName.' + g.bankId);
        if (!bname || bname === 'quiz.bankName.' + g.bankId) bname = g.bankId;
        return '<div class="heat-bank">' +
          '<div class="heat-bank-head"><b>' + esc(bname) + '</b>' +
          '<span>' + (g.acc || 0) + '% · ' + (g.done || 0) + ' ' + esc(t('admin.heatDone')) + '</span></div>' +
          '<div class="heat-cells">' + (g.chapters || []).map(function (c) {
            var lv = c.done === 0 ? 'lv0' : (c.acc >= 80 ? 'lv4' : (c.acc >= 60 ? 'lv3' : (c.acc >= 40 ? 'lv2' : 'lv1')));
            return '<div class="heat-cell ' + lv + '" title="' + esc(c.chapter) + '">' +
              '<span class="hc-name">' + esc(c.chapter) + '</span>' +
              '<span class="hc-acc">' + (c.done ? c.acc + '%' : '—') + '</span>' +
              '</div>';
          }).join('') + '</div></div>';
      }).join('') + '</div>';
    }
    body.innerHTML =
      '<div class="admin-stats-head">' +
      '  <div class="admin-section-title">' + esc(t('admin.tabHeatmap')) + '</div>' +
      '  <button class="btn ghost sm" id="adminRefreshHeat">' + esc(t('admin.refresh')) + '</button>' +
      '</div>' +
      '<div class="admin-stats">' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">' + (totals.users || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.heatUsers')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">' + (totals.wrongs || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.heatWrong')) + '</div></div>' +
      '  <div class="admin-stat-card"><div class="admin-stat-num">' + (totals.topics || 0) + '</div><div class="admin-stat-label">' + esc(t('admin.heatChapters')) + '</div></div>' +
      '</div>' + heatHtml;
    document.getElementById('adminRefreshHeat').addEventListener('click', function () { renderHeatmapTab(body); });
  }

  /* ---------------- 启动流程 ---------------- */
  async function bootstrap() {
    /* 未登录 → 拦截 */
    if (!FN.isLoggedIn()) {
      renderBlock('need-login');
      return;
    }
    /* 本机离线账号（token 以 local- 开头）：云端管理员身份无从校验，单独提示 */
    if (FN.isLocalSession && FN.isLocalSession()) {
      renderBlock('need-local');
      return;
    }
    /* 拉当前用户身份（含 role 判断） */
    try {
      state.me = await FN.fetchAdminMe();
    } catch (e) {
      /* 网络不可达（无 VPN / 超时）→ 明确提示，而不是误报「需要登录」 */
      if (e && e.network) {
        renderBlock('need-network');
        return;
      }
      /* 401 等其他错误 → 视为需要重新登录 */
      renderBlock('need-login');
      return;
    }
    /* 非管理员 → 拦截 */
    if (!state.me || !state.me.isAdmin) {
      renderBlock('need-admin');
      return;
    }
    /* 通过校验 → 渲染工作台 */
    renderFoot();
    renderShell();
  }

  bootstrap();
})();
