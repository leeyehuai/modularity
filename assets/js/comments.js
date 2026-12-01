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

  /* 关联笔记小卡片（评论可挂一篇笔记） */
  function renderNoteChip(note) {
    if (!note || !note.slug) return '';
    var title = (window.FNNotes && window.FNNotes.titleBySlug(note.slug)) || note.title || note.slug;
    return '<a class="note-chip note-chip-sm" href="#/post/' + encodeURIComponent(note.slug) + '">📎 ' + esc(title) + '</a>';
  }

  /* 渲染单条评论（含回复按钮 / 删除按钮） */
  function renderItem(c, ctx) {
    var mine = ctx.me && c.user === ctx.me;
    var uname = c.user || t('cmt.anon');
    if (uname === '我') uname = t('c.me');
    var kids = ctx.children[String(c.id)] || [];
    var canReply = ctx.logged && !ctx.guest;
    var delBtn = '';
    if (mine) {
      delBtn = kids.length
        ? '<button type="button" class="cmt-del-btn" disabled title="' + t('cmt.delBlocked') + '">' + t('cmt.del') + '</button>'
        : '<button type="button" class="cmt-del-btn" data-id="' + esc(c.id) + '">' + t('cmt.del') + '</button>';
    }
    return '<div class="cmt-item" data-cid="' + esc(c.id) + '">' +
      '  <div class="cmt-head">' +
      '    <span class="cmt-user">💬 ' + esc(uname) + (mine ? t('cmt.me') : '') + '</span>' +
      '    <span class="cmt-head-right">' +
      '      <span class="cmt-time">' + esc(relTime(c.at)) + '</span>' +
      (canReply ? '<button type="button" class="cmt-reply-btn" data-id="' + esc(c.id) + '" data-user="' + esc(uname) + '">' + t('cmt.reply') + '</button>' : '') +
      delBtn +
      '    </span>' +
      '  </div>' +
      (c.text ? '<div class="cmt-text">' + linkify(c.text) + '</div>' : '') +
      renderNoteChip(c.note) +
      renderImages(c.images) +
      renderFiles(c.files) +
      '</div>';
  }

  /* 按 parentId 组装成树：顶层 + 任意层级回复 */
  function renderList(comments, emptyKey) {
    if (!comments || !comments.length) {
      return '<div class="cmt-empty">' + t(emptyKey || 'cmt.empty') + '</div>';
    }
    var me = FN && FN.currentName ? FN.currentName() : '';
    var ctx = {
      me: me,
      logged: !!(FN && FN.isLoggedIn && FN.isLoggedIn()),
      guest: isGuest(),
      children: {}
    };
    var roots = [];
    var idSet = {};
    comments.forEach(function (c) { idSet[String(c.id)] = true; });
    comments.forEach(function (c) {
      var pid = c.parentId ? String(c.parentId) : '';
      if (pid && idSet[pid]) {
        (ctx.children[pid] = ctx.children[pid] || []).push(c);
      } else {
        roots.push(c);
      }
    });

    function walk(c, depth) {
      var kids = ctx.children[String(c.id)] || [];
      var html = '<div class="cmt-node' + (depth ? ' cmt-node-child' : '') + '">' + renderItem(c, ctx);
      if (kids.length) {
        html += '<div class="cmt-children">' + kids.map(function (k) { return walk(k, depth + 1); }).join('') + '</div>';
      }
      html += '</div>';
      return html;
    }
    return roots.map(function (c) { return walk(c, 0); }).join('');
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
      '  <div class="note-pick-row">' +
      '    <label class="note-pick-label" for="cmtNoteSelect">' + t('note.linkLabel') + '</label>' +
      '    <select class="note-pick-select" id="cmtNoteSelect">' +
      (window.FNNotes ? window.FNNotes.optionsHtml('note.none') : '') +
      '    </select>' +
      '  </div>' +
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

  /* 主挂载函数
   * container: 容器节点
   * target: 文章 { issueNumber, slug } 或题目 { quizId, slug }
   * opts: { titleKey, emptyKey } 可选，用于题库讨论区等场景
   */
  function mount(container, target, opts) {
    if (!container || !target) return;
    opts = opts || {};

    /* 所有文章 / 题目都开放评论（不再区分内置 vs 用户笔记） */
    var pendingImages = [];   /* 待发表的图片 dataURL */
    var pendingFiles = [];    /* 待发表的本机附件 */

    container.innerHTML =
      '<section class="comments-block" id="commentsBlock">' +
      '  <h3 class="cmt-title">' + t(opts.titleKey || 'cmt.title') + ' <span class="cmt-count" id="cmtCount"></span></h3>' +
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
        var comments = await FN.fetchComments(target);
        listBox.innerHTML = renderList(comments, opts.emptyKey);
        countBox.textContent = comments.length ? t('cmt.count', { n: comments.length }) : '';
      } catch (e) {
        listBox.innerHTML = '<div class="cmt-empty">' + t('cmt.loadFail', { msg: esc(e && e.message ? e.message : t('cmt.networkError')) }) + '</div>';
      }
    }
    refresh();

    /* 评论区事件委托：回复 / 取消回复 / 发送回复 / 删除 */
    listBox.addEventListener('click', async function (e) {
      var node = e.target;

      /* 打开回复框 */
      var replyBtn = node.closest ? node.closest('.cmt-reply-btn') : null;
      if (replyBtn) {
        var parentId = replyBtn.getAttribute('data-id');
        var uname = replyBtn.getAttribute('data-user') || '';
        var item = replyBtn.closest('.cmt-item');
        listBox.querySelectorAll('.cmt-reply-form').forEach(function (f) { f.remove(); });
        if (item) {
          item.insertAdjacentHTML('afterend',
            '<div class="cmt-reply-form" data-parent="' + esc(parentId) + '">' +
            '  <textarea class="cmt-input cmt-reply-input" rows="2" maxlength="500" placeholder="' +
            esc(t('cmt.replyPlaceholder', { name: uname })) + '"></textarea>' +
            '  <div class="cmt-reply-actions">' +
            '    <button type="button" class="btn ghost sm cmt-reply-cancel">' + t('cmt.cancelReply') + '</button>' +
            '    <button type="button" class="btn primary sm cmt-reply-send" data-parent="' + esc(parentId) + '">' + t('cmt.replySubmit') + '</button>' +
            '  </div>' +
            '  <div class="cmt-state cmt-reply-state"></div>' +
            '</div>');
          var box = item.nextElementSibling;
          var ta = box && box.querySelector('.cmt-reply-input');
          if (ta) ta.focus();
        }
        return;
      }

      /* 取消回复 */
      var cancelBtn = node.closest ? node.closest('.cmt-reply-cancel') : null;
      if (cancelBtn) {
        var form0 = cancelBtn.closest('.cmt-reply-form');
        if (form0) form0.remove();
        return;
      }

      /* 发送回复 */
      var sendBtn = node.closest ? node.closest('.cmt-reply-send') : null;
      if (sendBtn) {
        var form = sendBtn.closest('.cmt-reply-form');
        var ta2 = form ? form.querySelector('.cmt-reply-input') : null;
        var pid = sendBtn.getAttribute('data-parent');
        var val = ta2 ? ta2.value.trim() : '';
        var stateEl = form ? form.querySelector('.cmt-reply-state') : null;
        if (!val) {
          if (stateEl) stateEl.textContent = t('cmt.replyNeedContent');
          return;
        }
        sendBtn.disabled = true;
        sendBtn.textContent = t('cmt.posting');
        try {
          await FN.postComment(target, val, [], pid);
          refresh();
        } catch (err) {
          var m2 = err && err.message ? err.message : t('cmt.postFail');
          if (m2 === 'need-login') {
            if (stateEl) stateEl.textContent = t('cmt.sessionExpired');
            if (FN && FN.openAuthModal) {
              FN.openAuthModal('login', function () { mount(container, target, opts); });
            }
          } else if (stateEl) {
            stateEl.textContent = '⚠ ' + m2;
          }
          sendBtn.disabled = false;
          sendBtn.textContent = t('cmt.replySubmit');
        }
        return;
      }

      /* 删除评论 */
      var btn = node.closest ? node.closest('.cmt-del-btn') : null;
      if (!btn) return;
      var commentId = btn.getAttribute('data-id');
      if (!window.confirm(t('cmt.confirmDel'))) return;
      btn.disabled = true;
      btn.textContent = t('cmt.deleting');
      try {
        await FN.deleteComment(target, commentId);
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
          FN.openAuthModal('login', function () { mount(container, target, opts); refresh(); });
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
    var noteSel = container.querySelector('#cmtNoteSelect');
    if (submitBtn && input) {
      submitBtn.addEventListener('click', async function () {
        var text = input.value.trim();
        if (!text && !pendingImages.length && !pendingFiles.length) {
          if (stateBox) stateBox.textContent = t('cmt.needContent');
          return;
        }
        var note = null;
        if (noteSel && noteSel.value) {
          note = (window.FNNotes && window.FNNotes.resolve(noteSel.value)) ||
            { slug: noteSel.value, title: noteSel.value };
        }
        submitBtn.disabled = true;
        submitBtn.textContent = t('cmt.posting');
        if (stateBox) stateBox.textContent = '';
        try {
          await FN.postComment(target, text, pendingImages.slice(), '', note);

          /* 文件类附件仅在本机保存（远端不支持，体积过大） */
          if (pendingFiles.length) {
            try {
              var all = {};
              try { all = JSON.parse(localStorage.getItem('fn-local-comments') || '{}'); } catch (e) {}
              var key = target.quizId ? ('quiz:' + target.quizId) : (target.issueNumber || target.slug);
              var arr = Array.isArray(all[key]) ? all[key] : [];
              /* 本机列表按时间顺序追加，最新一条在末尾 */
              if (arr.length) arr[arr.length - 1].files = pendingFiles.slice();
              all[key] = arr;
              localStorage.setItem('fn-local-comments', JSON.stringify(all));
            } catch (e) {}
          }

          input.value = '';
          pendingImages = [];
          pendingFiles = [];
          if (noteSel) noteSel.value = '';
          refreshPreview();
          if (stateBox) { stateBox.textContent = t('cmt.posted'); stateBox.className = 'cmt-state ok'; }
          refresh();
        } catch (e) {
          var msg = e && e.message ? e.message : t('cmt.postFail');
          if (msg === 'need-login') {
            if (stateBox) stateBox.textContent = t('cmt.sessionExpired');
            if (FN && FN.openAuthModal) {
              FN.openAuthModal('login', function () { mount(container, target, opts); refresh(); });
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
