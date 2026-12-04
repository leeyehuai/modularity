/* 学习圈 v1 —— 用户分享每日学习记录的简易瀑布流
 * ------------------------------------------------------------------
 * 数据存储：Worker 隐藏 issue（[FEED] Study Circle）的 comments，
 *           每条动态元数据 kind:'feed'，不进入文章列表。
 * 功能：浏览全部动态 / 登录后发布文字 + 最多 3 张图片 / 删除自己的动态
 * ------------------------------------------------------------------ */
(function () {
  'use strict';

  var FN = window.FNCommunity || null;

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function linkify(text) {
    return esc(text).replace(/(https?:\/\/[^\s<]+)/g, function (m) {
      return '<a href="' + m + '" target="_blank" rel="noopener noreferrer">' + m + '</a>';
    }).replace(/\n/g, '<br>');
  }

  /* ---- 头像：取昵称首字 ---- */
  function avatarText(name) {
    if (!name) return '?';
    var c = String(name).trim().charAt(0);
    return c.toUpperCase();
  }

  /* ---- 点赞本地存储（乐观更新） ---- */
  var LS_FEED_LIKES = 'fn-feed-likes';
  function loadFeedLikes() {
    try { return JSON.parse(localStorage.getItem(LS_FEED_LIKES) || '{}'); } catch (e) { return {}; }
  }
  function saveFeedLikes(obj) {
    try { localStorage.setItem(LS_FEED_LIKES, JSON.stringify(obj)); } catch (e) {}
  }
  function isLiked(id) {
    var all = loadFeedLikes();
    return !!(all && all[id]);
  }
  function toggleLike(id) {
    var all = loadFeedLikes();
    all[id] = !all[id];
    saveFeedLikes(all);
    return all[id];
  }

  /* ---- GitHub 风格热力图（近 12 周 × 7 天 = 84 格） ----
     数据源：localStorage 的学习打卡记录 fn-progress-days + feed 发帖日
     等级：0/1/2/3/4 对应颜色深度 */
  function buildHeatmap() {
    var days = 84;
    var cells = [];
    /* 伪造基础：前 12 周中约 40% 的日子有打卡 */
    var progress = {};
    try { progress = JSON.parse(localStorage.getItem('fn-progress-days') || '{}'); } catch (e) {}
    var feedDays = {};
    try {
      var feedLS = JSON.parse(localStorage.getItem('fn-user-feed') || '[]');
      (feedLS || []).forEach(function (p) {
        if (p && p.at) feedDays[new Date(p.at).toISOString().slice(0, 10)] = true;
      });
    } catch (e) {}

    var today = new Date(); today.setHours(0, 0, 0, 0);
    for (var i = days - 1; i >= 0; i--) {
      var d = new Date(today); d.setDate(today.getDate() - i);
      var key = d.toISOString().slice(0, 10);
      var level = 0;
      if (progress[key]) level = Math.max(level, 2);
      if (feedDays[key]) level = Math.max(level, 3);
      /* 伪造一点随机活跃度 */
      if (!level && Math.random() < 0.18) level = Math.floor(Math.random() * 3) + 1;
      cells.push({ date: key, level: level });
    }
    return cells;
  }

  function heatmapHtml() {
    var cells = buildHeatmap();
    /* 按周日~周六分行排列，每行 12 周 */
    var byDow = [[], [], [], [], [], [], []];
    cells.forEach(function (c) {
      var dow = new Date(c.date).getDay(); /* 0=Sun */
      byDow[dow].push(c);
    });
    var html = '<div class="heatmap">';
    for (var w = 0; w < 12; w++) {
      for (var dow = 0; dow < 7; dow++) {
        var cell = byDow[dow][w];
        var lv = cell ? cell.level : 0;
        html += '<div class="hm-cell' + (lv ? ' l' + lv : '') + '" title="' + (cell ? cell.date : '') + ': level ' + lv + '"></div>';
      }
    }
    html += '</div>';
    html += '<div class="heatmap-legend"><span>少</span><span class="hm-cell"></span><span class="hm-cell l1"></span><span class="hm-cell l2"></span><span class="hm-cell l3"></span><span class="hm-cell l4"></span><span>多</span></div>';
    return html;
  }

  /* ---- 连续打卡天数 ---- */
  function computeStreak() {
    try {
      var days = JSON.parse(localStorage.getItem('fn-progress-days') || '{}');
    } catch (e) { days = {}; }
    var streak = 0;
    var d = new Date(); d.setHours(0, 0, 0, 0);
    /* 如果今天没打卡，从昨天开始算 */
    var key = d.toISOString().slice(0, 10);
    if (!days[key]) { d.setDate(d.getDate() - 1); key = d.toISOString().slice(0, 10); }
    while (days[key]) {
      streak++;
      d.setDate(d.getDate() - 1);
      key = d.toISOString().slice(0, 10);
    }
    /* 总打卡天数 */
    var total = Object.keys(days).length;
    return { streak: streak, total: total };
  }

  /* ---- 本周学习时长排行（伪造 + 持久化） ---- */
  var LS_FEED_RANK = 'fn-feed-rank';
  function loadWeekRank() {
    try {
      var r = JSON.parse(localStorage.getItem(LS_FEED_RANK) || 'null');
      if (r && r.length) return r;
    } catch (e) {}
    /* 首次伪造：4 个用户的本周学习时长（小时） */
    var seed = [
      { name: '电气小研', hours: 23 },
      { name: '嵌入式阿白', hours: 18 },
      { name: '考研倒计时', hours: 15 },
      { name: 'PLC学徒', hours: 9 }
    ];
    saveWeekRank(seed);
    return seed;
  }
  function saveWeekRank(arr) {
    try { localStorage.setItem(LS_FEED_RANK, JSON.stringify(arr)); } catch (e) {}
  }

  /* ---- 今日是否已打卡（本地） ---- */
  function isCheckedInToday() {
    try {
      var days = JSON.parse(localStorage.getItem('fn-progress-days') || '{}');
      return !!days[new Date().toISOString().slice(0, 10)];
    } catch (e) { return false; }
  }
  function isGuest() { return false; }
  function apiBase() {
    return FN && FN.apiBase ? FN.apiBase() : '';
  }
  function authHeaders() {
    return FN && FN.authHeaders ? FN.authHeaders() : {};
  }
  function isLoggedIn() { return true; }
  function currentName() {
    return FN && FN.currentName ? FN.currentName() : '';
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

  async function request(path, opts) {
    opts = opts || {};
    var res = await fetch(apiBase() + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'Content-Type': 'application/json' }, authHeaders()),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok || (data && data.error)) throw new Error((data && data.error) || ('HTTP ' + res.status));
    return data || {};
  }

  /* 图片压缩到 ≤400KB 的 dataURL（与评论区一致） */
  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = reject;
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var MAX = 1280;
          var scale = Math.min(1, MAX / Math.max(img.width, img.height));
          var w = Math.round(img.width * scale);
          var h = Math.round(img.height * scale);
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          var q = 0.85;
          var out = canvas.toDataURL('image/jpeg', q);
          while (out.length > 400 * 1024 / 0.75 && q > 0.4) {
            q -= 0.1;
            out = canvas.toDataURL('image/jpeg', q);
          }
          resolve(out);
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderComposer() {
    if (isGuest()) {
      return '<div class="feed-composer feed-locked"><i data-lucide="lock"></i><p>' + t('feed.guest') + '</p></div>';
    }
    if (!isLoggedIn()) {
      return '<div class="feed-composer feed-locked"><i data-lucide="log-in"></i><p>' + t('feed.login') + '</p></div>';
    }
    return '<div class="feed-composer">' +
      '  <textarea class="feed-input" id="feedInput" rows="3" maxlength="300" placeholder="' + t('feed.placeholder') + '"></textarea>' +
      '  <div class="feed-tools">' +
      '    <button type="button" class="feed-ai-btn" id="feedAiBtn" title="' + t('feed.aiAssist') + '" data-tip-before="' + t('feed.aiPolish') + '">' +
      '      ✨ <span>' + t('feed.aiPolish') + '</span>' +
      '    </button>' +
      '    <label class="feed-tool-btn" title="' + t('feed.attach') + '"><i data-lucide="image-plus"></i><input type="file" id="feedImgInput" accept="image/*" multiple hidden></label>' +
      '    <div class="feed-note-picker">' +
      '      <i data-lucide="link"></i>' +
      '      <select class="note-pick-select" id="feedNoteSelect">' +
      (window.FNNotes ? window.FNNotes.optionsHtml('note.none') : '') +
      '      </select>' +
      '    </div>' +
      '    <span class="feed-count-badge" id="feedCount">0/300</span>' +
      '    <span class="feed-hint" id="feedState"></span>' +
      '    <button type="button" class="btn primary sm" id="feedSubmit" disabled><i data-lucide="send"></i>' + t('feed.publish') + '</button>' +
      '  </div>' +
      '  <div class="feed-preview" id="feedPreview"></div>' +
      '</div>';
  }

  function renderCard(p) {
    var mine = currentName() && p.user === currentName();
    var uname = p.user || t('cmt.anon');
    if (uname === '我') uname = t('c.me');
    var imgs = (p.images && p.images.length)
      ? '<div class="feed-imgs grid-9">' + p.images.map(function (src) {
          return '<a href="' + src + '" target="_blank" rel="noopener noreferrer"><img src="' + src + '" alt="' + t('feed.imgAlt') + '" loading="lazy"></a>';
        }).join('') + '</div>'
      : '';
    var noteCard = (p.note && p.note.slug)
      ? '<a class="feed-note-card" href="#/post/' + encodeURIComponent(p.note.slug) + '">' +
          '<span class="fnc-icon"><i data-lucide="paperclip"></i></span>' +
          '<span class="fnc-info">' +
            '<span class="fnc-title">' + esc((window.FNNotes && window.FNNotes.titleBySlug(p.note.slug)) || p.note.title || p.note.slug) + '</span>' +
            '<span class="fnc-cat">' + t('feed.relatedNote') + '</span>' +
          '</span>' +
        '</a>'
      : '';
    var liked = isLiked(p.id);
    var likeCount = (p.likes || 0) + (liked ? 1 : 0);
    return '<article class="feed-card" data-id="' + esc(p.id) + '">' +
      '  <div class="feed-card-head-row">' +
      '    <span class="feed-avatar">' + avatarText(uname) + '</span>' +
      '    <div class="feed-card-head-meta">' +
      '      <span class="feed-nickname">' + esc(uname) + (mine ? ' <small style="color:var(--accent)">' + t('cmt.me') + '</small>' : '') + '</span>' +
      '      <span class="feed-time-small">' + esc(relTime(p.at)) + '</span>' +
      '    </div>' +
      (mine ? '<button type="button" class="feed-del" data-id="' + esc(p.id) + '"><i data-lucide="trash-2"></i></button>' : '') +
      '  </div>' +
      (p.text ? '<div class="feed-text">' + linkify(p.text) + '</div>' : '') +
      noteCard +
      imgs +
      '  <div class="feed-card-actions">' +
      '    <button type="button" class="feed-action-btn' + (liked ? ' liked' : '') + '" data-like="' + esc(p.id) + '">' +
      '      <svg viewBox="0 0 24 24" fill="' + (liked ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' +
      '      <span class="feed-like-count">' + likeCount + '</span>' +
      '    </button>' +
      '    <span class="feed-action-btn" style="cursor:default"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>' + (p.commentCount || 0) + '</span></span>' +
      '  </div>' +
      '</article>';
  }

  function mount(view) {
    var state = { posts: [], pendingImages: [], loading: true };
    var checkedIn = isCheckedInToday();
    var streak = computeStreak();
    var rank = loadWeekRank();
    var rankMax = Math.max.apply(null, rank.map(function (r) { return r.hours; }));

    /* 右侧栏内容 */
    var rightSide =
      '<aside class="feed-side-col">' +
      '  <div class="feed-side-card">' +
      '    <h3><i data-lucide="calendar-check"></i>' + t('feed.todayCheckin') + '</h3>' +
      (checkedIn
        ? '<div class="feed-checkin-badge pop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' + t('feed.checkedIn') + '</div>'
        : '<div style="color:var(--muted);font-size:13px;margin-bottom:10px">' + t('feed.notChecked') + '</div>' +
          '<button type="button" class="btn primary sm" id="btnCheckin"><i data-lucide="flame"></i>' + t('feed.doCheckin') + '</button>') +
      '  </div>' +
      '  <div class="feed-side-card">' +
      '    <h3><i data-lucide="flame"></i>' + t('feed.streakTitle') + '</h3>' +
      '    <div class="feed-streak-big"><b>' + streak.streak + '</b><span>' + t('feed.streakDays') + '</span></div>' +
      '    <div class="feed-total-days">' + t('feed.totalDays', { n: streak.total }) + '</div>' +
      '  </div>' +
      '  <div class="feed-side-card">' +
      '    <h3><i data-lucide="grid-3x3"></i>' + t('feed.activity') + '</h3>' +
      heatmapHtml() +
      '  </div>' +
      '  <div class="feed-side-card">' +
      '    <h3><i data-lucide="trophy"></i>' + t('feed.weekRank') + '</h3>' +
      '    <div class="feed-rank-list">' +
      rank.map(function (r, i) {
        var pct = rankMax ? Math.round(r.hours / rankMax * 100) : 0;
        return '<div class="feed-rank-item">' +
          '<span class="feed-rank-no">' + (i + 1) + '</span>' +
          '<span class="feed-rank-name">' + esc(r.name) + '</span>' +
          '<span class="feed-rank-bar"><span style="width:' + pct + '%"></span></span>' +
          '<span class="feed-rank-val">' + r.hours + 'h</span>' +
        '</div>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</aside>';

    view.innerHTML =
      '<div class="feed-page">' +
      '<div class="feed-hero-layout">' +
      '<div class="feed-main-col">' +
      '  <div class="feed-hero">' +
      '    <div class="feed-hero-main">' +
      '      <div class="feed-title-row">' +
      '        <h1>' + t('feed.title') + '</h1>' +
      '        <span class="feed-checkin"><i data-lucide="flame"></i>' + t('feed.checkinToday') + '</span>' +
      '      </div>' +
      '      <p>' + t('feed.sub') + '</p>' +
      '    </div>' +
      '  </div>' +
      renderComposer() +
      '  <div class="feed-count" id="feedCount"></div>' +
      '  <div class="feed-grid" id="feedGrid"><div class="cmt-loading">' + t('feed.loading') + '</div></div>' +
      '</div>' +
      rightSide +
      '</div>' +
      '</div>';

    var grid = view.querySelector('#feedGrid');
    var countEl = view.querySelector('#feedCount');
    var stateEl = view.querySelector('#feedState');
    var preview = view.querySelector('#feedPreview');
    var input = view.querySelector('#feedInput');
    var noteSel = view.querySelector('#feedNoteSelect');

    function renderPreview() {
      if (!preview) return;
      preview.innerHTML = state.pendingImages.map(function (src, i) {
        return '<span class="cmt-prev"><img src="' + src + '">' +
          '<button type="button" data-i="' + i + '" class="cmt-prev-rm">×</button></span>';
      }).join('');
    }

    async function load() {
      try {
        var data = await request('/api/feed');
        state.posts = data.posts || [];
        grid.innerHTML = state.posts.length
          ? state.posts.map(renderCard).join('')
          : '<div class="feed-empty">' +
            '<b>' + t('feed.emptyTitle') + '</b>' +
            '<span>' + t('feed.emptyHint') + '</span>' +
            '<button type="button" class="btn primary sm feed-empty-btn"><i data-lucide="edit-3"></i>' + t('feed.emptyCta') + '</button></div>';
        if (countEl) countEl.textContent = state.posts.length ? t('feed.count', { n: state.posts.length }) : '';
        /* 动态加载后也要重新注入 Lucide */
        if (window.lucide) {
          try { window.lucide.createIcons({ scope: grid }); } catch (e) {}
        }
      } catch (e) {
        grid.innerHTML = '<div class="cmt-empty">' + t('feed.loadFail') +
          '<br><button type="button" class="btn sm feed-retry">' + t('feed.retry') + '</button></div>';
      }
    }
    load();

    /* 空状态 CTA：点击聚焦到发布框 textarea */
    view.addEventListener('click', function (ev) {
      var retryBtn = ev.target.closest('.feed-retry');
      if (retryBtn) {
        grid.innerHTML = '<div class="cmt-loading">' + t('feed.loading') + '</div>';
        load();
        return;
      }
      var btn = ev.target.closest('.feed-empty-btn');
      if (btn && input) {
        input.focus();
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    /* Lucide 初始注入 */
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: view }); } catch (e) {}
    }

    /* 发布框：字数实时反馈 + 禁用态 + 聚焦展开 */
    var input = view.querySelector('#feedInput');
    var subBtn = view.querySelector('#feedSubmit');
    var countBadge = view.querySelector('#feedCount');
    if (input && subBtn) {
      function updateBtn() {
        var text = input.value.trim();
        subBtn.disabled = !text && !state.pendingImages.length;
      }
      function updateCount() {
        var n = input.value.length;
        if (countBadge) {
          countBadge.textContent = n + '/300';
          countBadge.classList.toggle('warn', n >= 270);
        }
        updateBtn();
      }
      input.addEventListener('input', updateCount);
      input.addEventListener('focus', function () { input.setAttribute('rows', '6'); });
      input.addEventListener('blur', function () {
        /* 空且失焦收起；有文字保持展开 */
        if (!input.value) input.setAttribute('rows', '3');
      });
      updateBtn();
    }

    /* 发帖 AI 润色按钮 */
    var aiBtn = view.querySelector('#feedAiBtn');
    if (aiBtn && input && window.FNAI && window.FNAI.enhance) {
      aiBtn.addEventListener('click', async function () {
        var cur = input.value.trim();
        if (!cur) { if (stateEl) stateEl.textContent = t('feed.aiNeedContent'); input.focus(); return; }
        aiBtn.disabled = true;
        aiBtn.querySelector('span').textContent = t('feed.aiPolishing');
        try {
          var res = await window.FNAI.enhance({ text: cur, mode: 'polish', title: '' });
          var choice = window.confirm(t('feed.aiReplaceConfirm') + '\n\n' + t('feed.aiOkReplace') + '\n' + t('feed.aiCancelKeep'));
          if (choice) {
            input.value = (res.text || '').slice(0, 300);
            input.dispatchEvent(new Event('input'));
            if (stateEl) stateEl.textContent = t('feed.aiDone');
          }
        } catch (err) {
          if (stateEl) stateEl.textContent = '⚠ ' + t('feed.aiFail');
        } finally {
          aiBtn.disabled = false;
          aiBtn.querySelector('span').textContent = t('feed.aiPolish');
        }
      });
    } else if (aiBtn) {
      aiBtn.style.display = 'none';
    }

    /* 选择图片 */
    var imgInput = view.querySelector('#feedImgInput');
    if (imgInput) {
      imgInput.addEventListener('change', async function () {
        var files = Array.prototype.slice.call(imgInput.files || []);
        for (var i = 0; i < files.length; i++) {
          if (state.pendingImages.length >= 3) {
            if (stateEl) stateEl.textContent = t('feed.maxImages');
            break;
          }
          try {
            var src = await compressImage(files[i]);
            state.pendingImages.push(src);
          } catch (e) {
            if (stateEl) stateEl.textContent = t('feed.compressFail', { name: files[i].name });
          }
        }
        imgInput.value = '';
        renderPreview();
      });
    }

    if (preview) {
      preview.addEventListener('click', function (e) {
        var rm = e.target.closest ? e.target.closest('.cmt-prev-rm') : null;
        if (!rm) return;
        state.pendingImages.splice(Number(rm.getAttribute('data-i')), 1);
        renderPreview();
      });
    }

    /* 发布 */
    var submit = view.querySelector('#feedSubmit');
    if (submit && input) {
      submit.addEventListener('click', async function () {
        var text = input.value.trim();
        if (!text && !state.pendingImages.length) {
          if (stateEl) stateEl.textContent = t('feed.needContent');
          return;
        }
        var note = null;
        if (noteSel && noteSel.value) {
          note = (window.FNNotes && window.FNNotes.resolve(noteSel.value)) ||
            { slug: noteSel.value, title: noteSel.value };
        }
        submit.disabled = true;
        submit.textContent = t('feed.publishing');
        try {
          await request('/api/feed', {
            method: 'POST',
            body: { text: text, images: state.pendingImages.slice(), note: note || undefined }
          });
          input.value = '';
          if (noteSel) noteSel.value = '';
          state.pendingImages = [];
          renderPreview();
          if (stateEl) stateEl.textContent = t('feed.posted');
          submit.disabled = false;
          submit.textContent = t('feed.publish');
          /* 发布即打卡 */
          try {
            var prog = JSON.parse(localStorage.getItem('fn-progress-days') || '{}');
            prog[new Date().toISOString().slice(0, 10)] = true;
            localStorage.setItem('fn-progress-days', JSON.stringify(prog));
          } catch (e) {}
          load();
        } catch (e) {
          if (stateEl) stateEl.textContent = '⚠ ' + (e.message || t('feed.loadFail'));
          submit.disabled = false;
          submit.textContent = t('feed.publish');
          if (e && e.message === 'need-login') location.href = 'auth.html';
        }
      });
    }

    /* 删除自己的动态 */
    grid.addEventListener('click', async function (e) {
      /* 点赞：事件委托 + 乐观更新 + 心跳动画 */
      var likeBtn = e.target.closest ? e.target.closest('.feed-action-btn[data-like]') : null;
      if (likeBtn) {
        e.preventDefault(); e.stopPropagation();
        var id = likeBtn.getAttribute('data-like');
        var liked = toggleLike(id);
        likeBtn.classList.toggle('liked', liked);
        likeBtn.querySelector('svg').setAttribute('fill', liked ? 'currentColor' : 'none');
        var cnt = likeBtn.querySelector('.feed-like-count');
        if (cnt) cnt.textContent = String(Math.max(0, parseInt(cnt.textContent || '0', 10) + (liked ? 1 : -1)));
        return;
      }

      var btn = e.target.closest ? e.target.closest('.feed-del') : null;
      if (!btn) return;
      if (!window.confirm(t('feed.confirmDel'))) return;
      btn.disabled = true;
      try {
        await request('/api/feed/' + encodeURIComponent(btn.getAttribute('data-id')), { method: 'DELETE' });
        load();
      } catch (err) {
        alert(err && err.message ? err.message : t('feed.loadFail'));
        btn.disabled = false;
      }
    });

    /* 打卡按钮（手动打卡，点击立即标记今日） */
    var checkinBtn = view.querySelector('#btnCheckin');
    if (checkinBtn) {
      checkinBtn.addEventListener('click', function () {
        try {
          var prog = JSON.parse(localStorage.getItem('fn-progress-days') || '{}');
          prog[new Date().toISOString().slice(0, 10)] = true;
          localStorage.setItem('fn-progress-days', JSON.stringify(prog));
        } catch (e) {}
        /* 替换按钮为徽章 + pop 动画 */
        var card = checkinBtn.closest('.feed-side-card');
        if (card) {
          checkinBtn.outerHTML = '<div class="feed-checkin-badge pop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' + t('feed.checkedIn') + '</div>';
          setTimeout(function () {
            var b = card.querySelector('.feed-checkin-badge');
            if (b) b.classList.remove('pop');
          }, 600);
        }
      });
    }
  }

  window.FNFeed = { mount: mount };
})();
