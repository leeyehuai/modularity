/* 资料共享区 —— PDF 课件 / 实验报告模板 / 代码片段
 * --------------------------------------------------------------
 * 数据来自 Worker /api/resources（底层用 GitHub Issues 存储）：
 *   所有访客可浏览；登录用户可上传文件、贴链接或直接粘贴代码片段。
 * 上传的文件写入仓库 resources/ 目录，经 Worker 代理下载，
 * 因此即使数据仓库是私有的，访客也能正常访问。
 * -------------------------------------------------------------- */
window.FNResources = (function () {
  'use strict';

  var MAX_FILE = 10 * 1024 * 1024;   /* 与 Worker 保持一致：10MB */

  var state = { items: [], cat: '', loading: true, error: '' };
  var root = null;

  var CAT_KEYS = { pdf: 'res.catPdf', report: 'res.catReport', code: 'res.catCode' };
  var CATS = ['pdf', 'report', 'code'];

  /* 各分类可选文件类型（与 Worker 的 RESOURCE_EXT 对应） */
  var ACCEPT = {
    pdf: '.pdf,application/pdf',
    report: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.md,.txt,.csv',
    code: '.txt,.md,.js,.ts,.jsx,.tsx,.py,.java,.c,.cpp,.cc,.h,.hpp,.go,.rs,.json,' +
          '.html,.css,.scss,.sql,.sh,.bat,.ipynb,.zip,.rar,.7z'
  };

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function apiBase() {
    return (window.FNCommunity && window.FNCommunity.apiBase) ? window.FNCommunity.apiBase() : '';
  }
  function authHeaders() {
    return (window.FNCommunity && window.FNCommunity.authHeaders) ? window.FNCommunity.authHeaders() : {};
  }
  function isLoggedIn() {
    return !!(window.FNCommunity && window.FNCommunity.isLoggedIn && window.FNCommunity.isLoggedIn());
  }
  function isAdmin() {
    return !!(window.FNCommunity && window.FNCommunity.isAdmin && window.FNCommunity.isAdmin());
  }
  function catLabel(c) {
    return t(CAT_KEYS[c] || 'res.catCode');
  }

  function fmtSize(n) {
    n = Number(n) || 0;
    if (!n) return '';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(1) + ' MB';
  }
  function fmtDate(v) {
    var d = v ? new Date(v) : new Date();
    if (isNaN(d.getTime())) return '';
    try {
      return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
    } catch (e) { return ''; }
  }
  function extOf(name) {
    var m = String(name || '').toLowerCase().match(/\.([a-z0-9]+)$/);
    return m ? m[1].toUpperCase() : 'FILE';
  }
  function fileHref(it) {
    return apiBase() + '/api/resources/file?p=' + encodeURIComponent(it.path || '');
  }

  /* ---------------- 列表 ---------------- */
  async function load() {
    state.loading = true;
    state.error = '';
    renderGrid();
    try {
      var res = await fetch(apiBase() + '/api/resources', { headers: authHeaders() });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
      state.items = Array.isArray(data.items) ? data.items : [];
    } catch (e) {
      state.error = (e && e.message) || 'error';
    }
    state.loading = false;
    renderGrid();
  }

  function shell() {
    var tabs = [{ k: '', label: t('res.all') }].concat(CATS.map(function (c) {
      return { k: c, label: catLabel(c) };
    }));
    var tabHtml = tabs.map(function (x) {
      return '<button type="button" class="chip' + (state.cat === x.k ? ' on' : '') +
        '" data-res-cat="' + x.k + '">' + esc(x.label) + '</button>';
    }).join('');

    return '<div class="res-page">' +
      '<div class="breadcrumb"><a href="#/">' + t('art.breadcrumbHome') + '</a><span class="sep">/</span><span>' + t('res.breadcrumb') + '</span></div>' +
      '<header class="res-head">' +
        '<div>' +
          '<h1>' + t('res.title') + '</h1>' +
          '<p class="res-sub">' + t('res.subtitle') + '</p>' +
        '</div>' +
        '<button type="button" class="btn primary" data-res-share>' + t('res.share') + '</button>' +
      '</header>' +
      '<div class="res-tabs">' + tabHtml + '</div>' +
      '<div class="res-grid" data-res-grid></div>' +
    '</div>';
  }

  function renderGrid() {
    if (!root) return;
    var grid = root.querySelector('[data-res-grid]');
    if (!grid) return;

    if (state.loading) {
      grid.innerHTML = '<div class="empty res-empty">' + t('res.loading') + '</div>';
      return;
    }
    if (state.error) {
      grid.innerHTML = '<div class="empty res-empty">' + esc(t('res.loadFail')) +
        '<br><button type="button" class="btn" data-res-retry style="margin-top:12px">' + t('res.retry') + '</button></div>';
      return;
    }

    var list = state.items.filter(function (it) {
      return !state.cat || it.cat === state.cat;
    });
    if (!list.length) {
      grid.innerHTML = '<div class="empty res-empty">' + t('res.empty') +
        '<br><span class="res-hint">' + t('res.emptyHint') + '</span></div>';
      return;
    }
    grid.innerHTML = list.map(card).join('');
  }

  function card(it) {
    var isCode = it.type === 'code';
    var isLink = it.type === 'link';
    var iconCls = it.cat;
    var iconTxt = isCode ? 'CODE' : (isLink ? 'URL' : extOf(it.filename));

    var meta = esc(it.author || '') + ' · ' + fmtDate(it.at);
    if (it.type === 'file' && it.size) meta += ' · ' + fmtSize(it.size);

    var action;
    if (isCode) {
      action = '<button type="button" class="btn primary" data-res-code="' + it.number + '">' + t('res.viewCode') + '</button>';
    } else {
      var href = isLink ? it.url : fileHref(it);
      action = '<a class="btn primary" href="' + esc(href) + '" target="_blank" rel="noopener">' +
        (isLink ? t('res.openLink') : t('res.openFile')) + '</a>';
    }
    /* 上传者本人或管理员可删除 */
    var canDelete = it.isMine || (isAdmin() && it.author);
    if (canDelete) {
      action += '<button type="button" class="btn res-del" data-res-del="' + it.number + '">' + t('res.delete') + '</button>';
    }

    return '<article class="res-card">' +
      '<div class="res-card-top">' +
        '<span class="res-icon ' + esc(iconCls) + '">' + esc(iconTxt) + '</span>' +
        '<span class="cat-badge">' + esc(catLabel(it.cat)) + '</span>' +
      '</div>' +
      '<h3>' + esc(it.title) + '</h3>' +
      '<p>' + esc(it.desc || t('res.noDesc')) + '</p>' +
      '<div class="res-meta">' + meta + '</div>' +
      '<div class="res-actions">' + action + '</div>' +
    '</article>';
  }

  /* ---------------- 代码片段查看 ---------------- */
  function openCode(it) {
    var mask = document.createElement('div');
    mask.className = 'ed-mask';
    mask.innerHTML = '<div class="ed-modal res-modal">' +
      '<div class="ed-head"><h3>' + esc(it.title) + '</h3><button type="button" class="ed-x" data-close aria-label="close">×</button></div>' +
      '<div class="ed-body">' +
        '<div class="res-hint">' + esc(it.author || '') + ' · ' + fmtDate(it.at) +
          (it.lang ? ' · ' + esc(it.lang) : '') + '</div>' +
        '<div class="res-code-view"><pre><code>' + esc(it.content || '') + '</code></pre></div>' +
      '</div>' +
      '<div class="ed-foot"><span class="ed-save-state" data-state></span>' +
        '<div class="ed-actions">' +
          '<button type="button" class="btn" data-copy>' + t('res.copy') + '</button>' +
          '<button type="button" class="btn primary" data-close>' + t('res.close') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    document.body.appendChild(mask);

    function close() { mask.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target.closest('[data-close]')) close();
    });
    var copyBtn = mask.querySelector('[data-copy]');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var done = function () {
          var st = mask.querySelector('[data-state]');
          if (st) st.textContent = t('res.copied');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(it.content || '').then(done, function () {});
        } else {
          var ta = document.createElement('textarea');
          ta.value = it.content || '';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); } catch (e) {}
          ta.remove();
        }
      });
    }
  }

  /* ---------------- 删除资料 ---------------- */
  function confirmDelete(it) {
    var mask = document.createElement('div');
    mask.className = 'ed-mask';
    mask.innerHTML = '<div class="ed-modal res-modal">' +
      '<div class="ed-head"><h3>' + t('res.deleteTitle') + '</h3><button type="button" class="ed-x" data-close aria-label="close">×</button></div>' +
      '<div class="ed-body">' +
        '<p class="res-confirm-text">' + t('res.confirmDelete', { title: esc(it.title) }) + '</p>' +
        '<div class="res-err" data-err hidden></div>' +
      '</div>' +
      '<div class="ed-foot"><span class="ed-save-state"></span>' +
        '<div class="ed-actions">' +
          '<button type="button" class="btn" data-close>' + t('res.cancel') + '</button>' +
          '<button type="button" class="btn res-danger" data-confirm>' + t('res.delete') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    document.body.appendChild(mask);

    function close() { mask.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target.closest('[data-close]')) close();
    });

    var btn = mask.querySelector('[data-confirm]');
    var err = mask.querySelector('[data-err]');
    btn.addEventListener('click', async function () {
      btn.disabled = true;
      btn.textContent = t('res.deleting');
      err.hidden = true;
      try {
        var res = await fetch(apiBase() + '/api/resources/' + it.number, {
          method: 'DELETE',
          headers: authHeaders()
        });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
        close();
        state.items = state.items.filter(function (x) { return x.number !== it.number; });
        renderGrid();
      } catch (e) {
        err.hidden = false;
        err.textContent = (e && e.message) || String(e);
        btn.disabled = false;
        btn.textContent = t('res.delete');
      }
    });
  }

  /* ---------------- 上传弹窗 ---------------- */
  function readAsBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        resolve(String(reader.result || '').replace(/^data:[^;]*;base64,/, ''));
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function openUpload() {
    /* 未登录 → 先走现有登录弹窗，登录成功后继续打开上传框 */
    if (!isLoggedIn()) {
      if (window.FNCommunity && window.FNCommunity.openAuthModal) {
        window.FNCommunity.openAuthModal('login', function () { openUpload(); });
        return;
      }
      return;
    }

    var type = 'file';
    var cat = state.cat || 'pdf';

    var catOpts = CATS.map(function (c) {
      return '<option value="' + c + '"' + (c === cat ? ' selected' : '') + '>' + esc(catLabel(c)) + '</option>';
    }).join('');

    var mask = document.createElement('div');
    mask.className = 'ed-mask';
    mask.innerHTML = '<div class="ed-modal res-modal">' +
      '<div class="ed-head"><h3>' + t('res.uploadTitle') + '</h3><button type="button" class="ed-x" data-close aria-label="close">×</button></div>' +
      '<div class="ed-body">' +
        '<div class="res-types">' +
          '<button type="button" data-type="file" class="on">' + t('res.typeFile') + '</button>' +
          '<button type="button" data-type="link">' + t('res.typeLink') + '</button>' +
          '<button type="button" data-type="code">' + t('res.typeCode') + '</button>' +
        '</div>' +
        '<label class="res-field"><span>' + t('res.fieldCat') + '</span>' +
          '<select class="ed-input res-select" data-cat>' + catOpts + '</select></label>' +
        '<label class="res-field"><span>' + t('res.fieldTitle') + '</span>' +
          '<input class="ed-input" type="text" maxlength="120" data-title></label>' +
        '<label class="res-field"><span>' + t('res.fieldDesc') + '</span>' +
          '<textarea class="ed-input res-textarea" rows="2" maxlength="300" data-desc></textarea></label>' +

        '<div class="res-pane" data-pane="file">' +
          '<label class="res-field"><span>' + t('res.fieldFile') + '</span>' +
            '<input class="ed-input" type="file" data-file accept="' + ACCEPT[cat] + '"></label>' +
          '<div class="res-hint">' + t('res.fileHint') + '</div>' +
        '</div>' +

        '<div class="res-pane" data-pane="link" hidden>' +
          '<label class="res-field"><span>' + t('res.fieldUrl') + '</span>' +
            '<input class="ed-input" type="url" placeholder="https://" data-url></label>' +
        '</div>' +

        '<div class="res-pane" data-pane="code" hidden>' +
          '<label class="res-field"><span>' + t('res.fieldLang') + '</span>' +
            '<input class="ed-input" type="text" maxlength="24" placeholder="javascript / python / cpp" data-lang></label>' +
          '<label class="res-field"><span>' + t('res.fieldCode') + '</span>' +
            '<textarea class="ed-input res-textarea res-code-area" rows="8" maxlength="30000" data-code spellcheck="false"></textarea></label>' +
        '</div>' +

        '<div class="res-err" data-err hidden></div>' +
      '</div>' +
      '<div class="ed-foot"><span class="ed-save-state" data-state></span>' +
        '<div class="ed-actions">' +
          '<button type="button" class="btn" data-close>' + t('res.cancel') + '</button>' +
          '<button type="button" class="btn primary" data-submit>' + t('res.publish') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    document.body.appendChild(mask);

    var catSel = mask.querySelector('[data-cat]');
    var fileInput = mask.querySelector('[data-file]');
    var errEl = mask.querySelector('[data-err]');
    var submitBtn = mask.querySelector('[data-submit]');
    var stateEl = mask.querySelector('[data-state]');

    function close() { mask.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);

    function showErr(msg) {
      errEl.hidden = !msg;
      errEl.textContent = msg || '';
    }

    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target.closest('[data-close]')) close();
    });

    /* 类型切换：只显示对应的输入区 */
    mask.querySelectorAll('[data-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        type = btn.getAttribute('data-type');
        mask.querySelectorAll('[data-type]').forEach(function (b) { b.classList.toggle('on', b === btn); });
        mask.querySelectorAll('[data-pane]').forEach(function (p) {
          p.hidden = p.getAttribute('data-pane') !== type;
        });
        showErr('');
      });
    });

    /* 分类切换：联动文件选择框的 accept */
    catSel.addEventListener('change', function () {
      cat = catSel.value;
      fileInput.setAttribute('accept', ACCEPT[cat] || '');
    });

    submitBtn.addEventListener('click', async function () {
      showErr('');
      var title = mask.querySelector('[data-title]').value.trim();
      var desc = mask.querySelector('[data-desc]').value.trim();
      if (!title) { showErr(t('res.required')); return; }

      cat = catSel.value;
      var payload = { cat: cat, type: type, title: title, desc: desc };

      try {
        if (type === 'link') {
          var u = mask.querySelector('[data-url]').value.trim();
          if (!/^https?:\/\/[^\s]+$/i.test(u)) { showErr(t('res.needUrl')); return; }
          payload.url = u;
        } else if (type === 'code') {
          var code = mask.querySelector('[data-code]').value;
          if (!code.trim()) { showErr(t('res.needCode')); return; }
          payload.content = code;
          payload.lang = mask.querySelector('[data-lang]').value.trim();
        } else {
          var f = fileInput.files && fileInput.files[0];
          if (!f) { showErr(t('res.needFile')); return; }
          if (f.size > MAX_FILE) { showErr(t('res.tooLarge')); return; }
          stateEl.textContent = t('res.reading');
          payload.filename = f.name;
          payload.mime = f.type || '';
          payload.fileBase64 = await readAsBase64(f);
          stateEl.textContent = '';
        }

        submitBtn.disabled = true;
        submitBtn.textContent = t('res.publishing');

        var res = await fetch(apiBase() + '/api/resources', {
          method: 'POST',
          headers: Object.assign({ 'Content-Type': 'application/json' }, authHeaders()),
          body: JSON.stringify(payload)
        });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));

        close();
        state.cat = cat;
        syncTabs();
        load();
      } catch (e) {
        showErr((e && e.message) || String(e));
        submitBtn.disabled = false;
        submitBtn.textContent = t('res.publish');
      }
    });
  }

  /* ---------------- 事件绑定 ---------------- */
  function syncTabs() {
    if (!root) return;
    root.querySelectorAll('[data-res-cat]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-res-cat') === state.cat);
    });
  }

  function bind() {
    root.addEventListener('click', function (e) {
      var catBtn = e.target.closest('[data-res-cat]');
      if (catBtn) {
        state.cat = catBtn.getAttribute('data-res-cat') || '';
        syncTabs();
        renderGrid();
        return;
      }
      if (e.target.closest('[data-res-share]')) { openUpload(); return; }
      if (e.target.closest('[data-res-retry]')) { load(); return; }

      var codeBtn = e.target.closest('[data-res-code]');
      if (codeBtn) {
        var num = Number(codeBtn.getAttribute('data-res-code'));
        var item = state.items.find(function (x) { return x.number === num; });
        if (item) openCode(item);
        return;
      }

      var delBtn = e.target.closest('[data-res-del]');
      if (delBtn) {
        var dnum = Number(delBtn.getAttribute('data-res-del'));
        var ditem = state.items.find(function (x) { return x.number === dnum; });
        if (ditem) confirmDelete(ditem);
      }
    });
  }

  /* ---------------- 对外入口 ---------------- */
  function mount(container) {
    root = container;
    state.loading = true;
    state.error = '';
    container.innerHTML = shell();
    bind();
    load();
  }

  return { mount: mount };
})();
