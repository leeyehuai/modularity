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
  function isGuest() {
    return /[?&]guest=1/.test(location.search);
  }
  function apiBase() {
    return FN && FN.apiBase ? FN.apiBase() : '';
  }
  function authHeaders() {
    return FN && FN.authHeaders ? FN.authHeaders() : {};
  }
  function isLoggedIn() {
    return !!(FN && FN.isLoggedIn && FN.isLoggedIn());
  }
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
      ? '<div class="feed-imgs">' + p.images.map(function (src) {
          return '<a href="' + src + '" target="_blank" rel="noopener noreferrer"><img src="' + src + '" alt="' + t('feed.imgAlt') + '" loading="lazy"></a>';
        }).join('') + '</div>'
      : '';
    return '<article class="feed-card" data-id="' + esc(p.id) + '">' +
      '  <div class="feed-card-head">' +
      '    <span class="feed-user"><i data-lucide="sparkles"></i> ' + esc(uname) + (mine ? t('cmt.me') : '') + '</span>' +
      '    <span class="feed-time">' + esc(relTime(p.at)) + '</span>' +
      '  </div>' +
      (p.text ? '<div class="feed-text">' + linkify(p.text) + '</div>' : '') +
      (p.note && p.note.slug
        ? '<a class="note-chip note-chip-sm" href="#/post/' + encodeURIComponent(p.note.slug) + '"><i data-lucide="paperclip"></i> ' +
          esc((window.FNNotes && window.FNNotes.titleBySlug(p.note.slug)) || p.note.title || p.note.slug) + '</a>'
        : '') +
      imgs +
      (mine ? '<button type="button" class="feed-del" data-id="' + esc(p.id) + '"><i data-lucide="trash-2"></i></button>' : '') +
      '</article>';
  }

  function mount(view) {
    var state = { posts: [], pendingImages: [], loading: true };

    view.innerHTML =
      '<div class="feed-page">' +
      '  <div class="feed-hero">' +
      '    <div class="feed-hero-main">' +
      '      <div class="feed-title-row">' +
      '        <h1>' + t('feed.title') + '</h1>' +
      '        <span class="feed-checkin"><i data-lucide="flame"></i>' + t('feed.checkinToday') + '</span>' +
      '      </div>' +
      '      <p>' + t('feed.sub') + '</p>' +
      '    </div>' +
      '</div>' +
      renderComposer() +
      '  <div class="feed-count" id="feedCount"></div>' +
      '  <div class="feed-grid" id="feedGrid"><div class="cmt-loading">' + t('feed.loading') + '</div></div>' +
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
            '<img class="empty-art" src="assets/images/empty/empty-feed.jpg" alt="" loading="lazy">' +
            '<b>' + t('feed.emptyTitle') + '</b>' +
            '<span>' + t('feed.emptyHint') + '</span>' +
            '<button type="button" class="btn primary sm feed-empty-btn"><i data-lucide="edit-3"></i>' + t('feed.emptyCta') + '</button></div>';
        if (countEl) countEl.textContent = state.posts.length ? t('feed.count', { n: state.posts.length }) : '';
        /* 动态加载后也要重新注入 Lucide */
        if (window.lucide) {
          try { window.lucide.createIcons({ scope: grid }); } catch (e) {}
        }
      } catch (e) {
        grid.innerHTML = '<div class="cmt-empty">' + t('feed.loadFail') + '</div>';
      }
    }
    load();

    /* 空状态 CTA：点击聚焦到发布框 textarea */
    view.addEventListener('click', function (ev) {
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
  }

  window.FNFeed = { mount: mount };
})();
