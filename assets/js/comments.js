/* 评论模块 v2 —— 一篇文章一个评论区（全文章开放）
 * ------------------------------------------------------------------
 * 支持：文字 / 图片（≤3张，自动压缩）/ 链接（自动识别成可点）
 *       其他文件（压缩包、PDF、doc 等）→ 仅本机降级保存，仅本人可见
 *
 * 存储规则：
 *   - 远端已登录 + 文章有 issueNumber → Worker（GitHub Issue 评论）
 *   - 其他情况（内置笔记 / 降级模式）→ 本机 localStorage
 *
 * 防灌水：
 *   - Worker 侧每分钟 3 条 / 每天 30 条 IP 限流
 *   - 前端校验：文字 ≤500 字，图片 ≤3 张、单张 ≤400KB
 * ------------------------------------------------------------------ */
(function () {
  'use strict';

  var FN = window.FNCommunity;

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function isGuest() {
    return /[?&]guest=1/.test(location.search);
  }

  /* 相对时间 */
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

  /* 把文字里的 http(s) 链接自动变成可点 <a>，并保留换行 */
  function linkify(text) {
    var safe = esc(text);
    return safe.replace(/(https?:\/\/[^\s<]+)/g, function (m) {
      return '<a href="' + m + '" target="_blank" rel="noopener noreferrer">' + m + '</a>';
    }).replace(/\n/g, '<br>');
  }

  /* 渲染图片缩略图墙（点击放大） */
  function renderImages(images) {
    if (!images || !images.length) return '';
    return '<div class="cmt-images">' + images.map(function (src) {
      return '<a class="cmt-img" href="' + src + '" target="_blank" rel="noopener noreferrer">' +
        '<img src="' + src + '" alt="' + t('cmt.imgAlt') + '" loading="lazy"></a>';
    }).join('') + '</div>';
  }

  /* 渲染本机附件（压缩包/PDF/doc 等，仅本人降级模式可见） */
  function renderFiles(files) {
    if (!files || !files.length) return '';
    return '<div class="cmt-files">' + files.map(function (f) {
      return '<a class="cmt-file" href="' + f.dataUrl + '" download="' + esc(f.name || 'file') + '">' +
        '📎 ' + esc(f.name || t('cmt.fileFallback')) + '</a>';
    }).join('') + '</div>';
  }

  /* 渲染单条评论（删除后已物理消失，这里只渲染有效评论） */
  function renderItem(c, currentName) {
    var mine = currentName && c.user === currentName;
    var uname = c.user || t('cmt.anon');
    if (uname === '我') uname = t('c.me');
    return '<div class="cmt-item">' +
      '  <div class="cmt-head">' +
      '    <span class="cmt-user">💬 ' + esc(uname) + (mine ? t('cmt.me') : '') + '</span>' +
      '    <span class="cmt-head-right">' +
      '      <span class="cmt-time">' + esc(relTime(c.at)) + '</span>' +
      (mine ? '<button type="button" class="cmt-del-btn" data-id="' + esc(c.id) + '">' + t('cmt.del') + '</button>' : '') +
      '    </span>' +
      '  </div>' +
      (c.text ? '<div class="cmt-text">' + linkify(c.text) + '</div>' : '') +
      renderImages(c.images) +
      renderFiles(c.files) +
      '</div>';
  }

  function renderList(comments) {
    if (!comments || !comments.length) {
      return '<div class="cmt-empty">' + t('cmt.empty') + '</div>';
    }
    var me = FN && FN.currentName ? FN.currentName() : '';
    return comments.map(function (c) { return renderItem(c, me); }).join('');
  }

  /* 渲染输入框（登录态） */
  function renderComposer() {
    var logged = FN && FN.isLoggedIn && FN.isLoggedIn();
    if (isGuest()) {
      return '<div class="cmt-composer cmt-composer-locked">' +
        '  <p>' + t('cmt.guestLocked') + '</p>' +
        '</div>';
    }
    if (!logged) {
      return '<div class="cmt-composer cmt-composer-locked">' +
        '  <p>' + t('cmt.loginLocked') + '</p>' +
        '</div>';
    }
    return '<div class="cmt-composer">' +
      '  <textarea id="cmtInput" class="cmt-input" rows="3" maxlength="500" placeholder="' + t('cmt.inputPlaceholder') + '"></textarea>' +
      '  <div class="cmt-attach-row">' +
      '    <label class="cmt-attach-btn">' + t('cmt.attachImg') + '<input type="file" id="cmtImgInput" accept="image/*" multiple hidden></label>' +
      '    <label class="cmt-attach-btn">' + t('cmt.attachFile') + '<input type="file" id="cmtFileInput" multiple hidden></label>' +
      '    <span class="cmt-hint">' + t('cmt.hint') + '</span>' +
      '  </div>' +
      '  <div class="cmt-preview" id="cmtPreview"></div>' +
      '  <div class="cmt-foot">' +
      '    <span class="cmt-hint">' + t('cmt.postAs', { name: esc(FN.currentName()) }) + '</span>' +
      '    <button type="button" class="btn primary sm" id="cmtSubmitBtn">' + t('cmt.submit') + '</button>' +
      '  </div>' +
      '  <div class="cmt-state" id="cmtState"></div>' +
      '</div>';
  }

  /* 把一张图压缩成 ≤400KB 的 dataURL（canvas 重采样） */
  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = reject;
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          /* 最长边缩到 1280px 以内，逐步降质量直到 ≤400KB */
          var MAX = 1280;
          var scale = Math.min(1, MAX / Math.max(img.width, img.height));
          var w = Math.round(img.width * scale);
          var h = Math.round(img.height * scale);
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          var q = 0.85;
          var out = canvas.toDataURL('image/jpeg', q);
          /* 还超就降质量 */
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

  /* 主挂载函数 */
  function mount(container, post) {
    if (!container || !post) return;

    /* 所有文章都开放评论（不再区分内置 vs 用户笔记） */
    var pendingImages = [];   /* 待发表的图片 dataURL */
    var pendingFiles = [];    /* 待发表的本机附件 */

    container.innerHTML =
      '<section class="comments-block" id="commentsBlock">' +
      '  <h3 class="cmt-title">' + t('cmt.title') + ' <span class="cmt-count" id="cmtCount"></span></h3>' +
      renderComposer() +
      '  <div class="cmt-list" id="cmtList"><div class="cmt-loading">' + t('cmt.loading') + '</div></div>' +
      '</section>';

    var listBox = container.querySelector('#cmtList');
    var countBox = container.querySelector('#cmtCount');
    var stateBox = container.querySelector('#cmtState');
    var previewBox = container.querySelector('#cmtPreview');

    function refreshPreview() {
      var html = '';
      pendingImages.forEach(function (src, i) {
        html += '<span class="cmt-prev"><img src="' + src + '">' +
          '<button type="button" data-i="' + i + '" class="cmt-prev-rm">×</button></span>';
      });
      pendingFiles.forEach(function (f, i) {
        html += '<span class="cmt-prev cmt-prev-file">📎 ' + esc(f.name) +
          '<button type="button" data-i="' + (i + pendingImages.length) + '" class="cmt-prev-rm">×</button></span>';
      });
      if (previewBox) previewBox.innerHTML = html;
    }
    refreshPreview();

    /* 拉取并渲染评论列表 */
    async function refresh() {
      try {
        var comments = await FN.fetchComments(post);
        listBox.innerHTML = renderList(comments);
        countBox.textContent = comments.length ? t('cmt.count', { n: comments.length }) : '';
      } catch (e) {
        listBox.innerHTML = '<div class="cmt-empty">' + t('cmt.loadFail', { msg: esc(e && e.message ? e.message : t('cmt.networkError')) }) + '</div>';
      }
    }
    refresh();

    /* 删除评论：作者本人可见的「删除」按钮，二次确认后调用 deleteComment */
    listBox.addEventListener('click', async function (e) {
      var btn = e.target.closest ? e.target.closest('.cmt-del-btn') : null;
      if (!btn) return;
      var commentId = btn.getAttribute('data-id');
      if (!window.confirm(t('cmt.confirmDel'))) return;
      btn.disabled = true;
      btn.textContent = t('cmt.deleting');
      try {
        await FN.deleteComment(post, commentId);
        refresh();
      } catch (err) {
        var msg = err && err.message ? err.message : t('cmt.delFail');
        alert(msg);
        btn.disabled = false;
        btn.textContent = t('cmt.del');
      }
    });

    /* 未登录：点「登录」弹登录框 */
    var loginBtn = container.querySelector('#cmtLoginBtn');
    if (loginBtn) {
      loginBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (FN && FN.openAuthModal) {
          FN.openAuthModal('login', function () { mount(container, post); refresh(); });
        } else {
          location.href = 'auth.html';
        }
      });
    }

    /* 选图：压缩后入 pendingImages */
    var imgInput = container.querySelector('#cmtImgInput');
    if (imgInput) {
      imgInput.addEventListener('change', async function () {
        var files = Array.prototype.slice.call(imgInput.files || []);
        for (var i = 0; i < files.length; i++) {
          if (pendingImages.length >= 3) {
            if (stateBox) stateBox.textContent = t('cmt.maxImages');
            break;
          }
          try {
            var src = await compressImage(files[i]);
            pendingImages.push(src);
          } catch (e) {
            if (stateBox) stateBox.textContent = t('cmt.compressFail', { name: files[i].name });
          }
        }
        imgInput.value = '';
        refreshPreview();
      });
    }

    /* 选其他文件：读成 dataURL 存 pendingFiles（仅本机保存） */
    var fileInput = container.querySelector('#cmtFileInput');
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var files = Array.prototype.slice.call(fileInput.files || []);
        files.forEach(function (f) {
          if (f.size > 5 * 1024 * 1024) {   /* 单文件 ≤5MB */
            if (stateBox) stateBox.textContent = t('cmt.fileTooLarge', { name: f.name });
            return;
          }
          var reader = new FileReader();
          reader.onload = function () {
            pendingFiles.push({ name: f.name, size: f.size, type: f.type, dataUrl: reader.result });
            refreshPreview();
          };
          reader.readAsDataURL(f);
        });
        fileInput.value = '';
      });
    }

    /* 预览删除 */
    if (previewBox) {
      previewBox.addEventListener('click', function (e) {
        var rm = e.target.closest ? e.target.closest('.cmt-prev-rm') : null;
        if (!rm) return;
        var i = Number(rm.getAttribute('data-i'));
        if (i < pendingImages.length) pendingImages.splice(i, 1);
        else pendingFiles.splice(i - pendingImages.length, 1);
        refreshPreview();
      });
    }

    /* 发表评论 */
    var submitBtn = container.querySelector('#cmtSubmitBtn');
    var input = container.querySelector('#cmtInput');
    if (submitBtn && input) {
      submitBtn.addEventListener('click', async function () {
        var text = input.value.trim();
        if (!text && !pendingImages.length && !pendingFiles.length) {
          if (stateBox) stateBox.textContent = t('cmt.needContent');
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = t('cmt.posting');
        if (stateBox) stateBox.textContent = '';
        try {
          /* 远端走 Worker 时只发图片，文件留本机降级 */
          var useRemote = post.issueNumber && FN.isRemote();
          var imagesToSend = useRemote ? pendingImages.slice() : pendingImages.slice();
          await FN.postComment(post, text, imagesToSend);

          /* 文件类附件仅在本机降级模式下保存（远端不支持，体积过大） */
          if (pendingFiles.length) {
            try {
              /* 把文件附加到本机降级评论（即使远端也写一份本机备份） */
              var all = {};
              try { all = JSON.parse(localStorage.getItem('fn-local-comments') || '{}'); } catch (e) {}
              var key = post.issueNumber || post.slug;
              var arr = Array.isArray(all[key]) ? all[key] : [];
              if (arr[0]) arr[0].files = pendingFiles.slice();
              all[key] = arr;
              localStorage.setItem('fn-local-comments', JSON.stringify(all));
            } catch (e) {}
          }

          input.value = '';
          pendingImages = [];
          pendingFiles = [];
          refreshPreview();
          if (stateBox) { stateBox.textContent = t('cmt.posted'); stateBox.className = 'cmt-state ok'; }
          refresh();
        } catch (e) {
          var msg = e && e.message ? e.message : t('cmt.postFail');
          if (msg === 'need-login') {
            if (stateBox) stateBox.textContent = t('cmt.sessionExpired');
            if (FN && FN.openAuthModal) {
              FN.openAuthModal('login', function () { mount(container, post); refresh(); });
            }
          } else {
            if (stateBox) { stateBox.textContent = '⚠ ' + msg; stateBox.className = 'cmt-state err'; }
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = t('cmt.submit');
        }
      });
    }
  }

  window.Comments = { mount: mount };
})();
