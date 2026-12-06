/* 双模式分屏 v1 —— 左右独立站内页面 / 网页浏览器
 * 通过 iframe 隔离站内路由与 DOM，避免复制 app.js 的单例视图。
 */
(function () {
  'use strict';

  var MIN_VIEWPORT = 360;
  var MIN_PANEL = 320;
  var MIN_PANEL_VERTICAL = 140;
  var VERTICAL_BREAKPOINT = 720;
  var LS_RATIO = 'fn-split-ratio';
  var splitBtn = document.getElementById('splitBtn');
  var embedded = /[?&]embed=1/.test(location.search) || window !== window.top;

  if (embedded) {
    if (splitBtn) splitBtn.hidden = true;
    return;
  }
  if (!splitBtn) return;

  var active = false;
  var root = null;
  var workspace = null;
  var divider = null;
  var panels = [];
  var snapshot = null;
  var ratio = loadRatio();
  var draggingId = null;

  function t(key) {
    return window.FNI18N ? window.FNI18N.t(key) : key;
  }

  function loadRatio() {
    var saved = NaN;
    try { saved = parseFloat(localStorage.getItem(LS_RATIO)); } catch (e) {}
    return isFinite(saved) && saved >= 0.3 && saved <= 0.7 ? saved : 0.5;
  }

  function saveRatio() {
    try { localStorage.setItem(LS_RATIO, String(ratio)); } catch (e) {}
  }

  function isVertical() {
    return window.innerWidth < VERTICAL_BREAKPOINT;
  }

  function clampRatio(value, available, vertical) {
    var minPanel = vertical ? MIN_PANEL_VERTICAL : MIN_PANEL;
    var min = Math.max(0.3, minPanel / available);
    var max = Math.min(0.7, 1 - minPanel / available);
    if (min > max) return 0.5;
    return Math.min(max, Math.max(min, value));
  }

  function applyRatio() {
    if (!active || panels.length !== 2 || !workspace) return;
    var vertical = isVertical();
    workspace.classList.toggle('vertical', vertical);
    var dividerSize = divider ? (vertical ? divider.offsetHeight || 8 : divider.offsetWidth || 8) : 0;
    var rect = workspace.getBoundingClientRect();
    var available = Math.max(1, (vertical ? rect.height : rect.width) - dividerSize);
    ratio = clampRatio(ratio, available, vertical);
    var firstSize = Math.round(available * ratio);
    panels[0].el.style.flex = '0 0 ' + firstSize + 'px';
    panels[1].el.style.flex = '1 1 0';
    var minPanel = vertical ? MIN_PANEL_VERTICAL : MIN_PANEL;
    var min = Math.max(0.3, minPanel / available);
    var max = Math.min(0.7, 1 - minPanel / available);
    divider.setAttribute('aria-orientation', vertical ? 'horizontal' : 'vertical');
    divider.setAttribute('aria-label', t(vertical ? 'split.dividerHeight' : 'split.divider'));
    divider.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    divider.setAttribute('aria-valuemin', String(Math.round(min * 100)));
    divider.setAttribute('aria-valuemax', String(Math.round(max * 100)));
  }

  function buildSiteUrl(route) {
    var url = new URL('index.html', location.href);
    url.search = '';
    url.searchParams.set('embed', '1');
    var hash = route || '#/';
    url.hash = hash.charAt(0) === '#' ? hash.slice(1) : hash;
    return url.href;
  }

  function detachSiteListener(panel) {
    if (!panel.siteWindow || !panel.siteHashHandler) return;
    try { panel.siteWindow.removeEventListener('hashchange', panel.siteHashHandler); } catch (e) {}
    panel.siteWindow = null;
    panel.siteHashHandler = null;
  }

  function updateSiteTitle(panel) {
    if (!panel.iframe || panel.mode !== 'site') return;
    try {
      var win = panel.iframe.contentWindow;
      panel.siteRoute = win.location.hash || '#/';
      panel.title.textContent = win.document.title || t('split.site');
    } catch (e) {
      panel.title.textContent = t('split.site');
    }
  }

  function watchSite(panel) {
    detachSiteListener(panel);
    try {
      var win = panel.iframe.contentWindow;
      panel.siteWindow = win;
      panel.siteHashHandler = function () { updateSiteTitle(panel); };
      win.addEventListener('hashchange', panel.siteHashHandler);
      updateSiteTitle(panel);
    } catch (e) {
      panel.title.textContent = t('split.site');
    }
  }

  function cleanupPanel(panel) {
    if (!panel) return;
    if (panel.iframe) {
      try { panel.siteRoute = panel.iframe.contentWindow.location.hash || panel.siteRoute; } catch (e) {}
    }
    detachSiteListener(panel);
    if (panel.browser) {
      panel.browser.close();
      panel.browser = null;
    }
    if (panel.iframe) {
      panel.iframe.onload = null;
      panel.iframe.remove();
      panel.iframe = null;
    }
    panel.body.innerHTML = '';
  }

  function setMode(panel, mode) {
    if (!panel || panel.mode === mode) return;
    cleanupPanel(panel);
    panel.mode = mode;
    panel.el.setAttribute('data-mode', mode);
    panel.siteControls.hidden = mode !== 'site';
    panel.el.querySelectorAll('[data-panel-mode]').forEach(function (button) {
      var selected = button.getAttribute('data-panel-mode') === mode;
      button.classList.toggle('on', selected);
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    if (mode === 'web') {
      panel.title.textContent = t('br.title');
      panel.browser = window.FNBrowser.create(panel.body, {
        showClose: false,
        autoFocus: false,
        onRequestClose: function () { closePanel(panel); }
      });
      return;
    }

    panel.title.textContent = t('br.loading');
    var frame = document.createElement('iframe');
    frame.className = 'split-site-frame';
    frame.setAttribute('title', t('split.siteFrame'));
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-modals');
    frame.src = buildSiteUrl(panel.siteRoute || '#/');
    panel.iframe = frame;
    frame.onload = function () { watchSite(panel); };
    panel.body.appendChild(frame);
  }

  function siteBack(panel) {
    if (!panel.iframe) return;
    try { panel.iframe.contentWindow.history.back(); } catch (e) {}
  }

  function siteForward(panel) {
    if (!panel.iframe) return;
    try { panel.iframe.contentWindow.history.forward(); } catch (e) {}
  }

  function siteReload(panel) {
    if (!panel.iframe) return;
    try { panel.iframe.contentWindow.location.reload(); }
    catch (e) { panel.iframe.src = panel.iframe.src; }
  }

  function createPanel(key, mode, route) {
    var section = document.createElement('section');
    section.className = 'split-panel';
    section.setAttribute('data-panel', key);
    section.setAttribute('aria-label', t(key === 'left' ? 'split.leftPanel' : 'split.rightPanel'));
    section.innerHTML =
      '<div class="split-panel-bar">' +
      '  <div class="split-mode" role="group" aria-label="' + t('split.mode') + '">' +
      '    <button type="button" data-panel-mode="site" data-i18n="split.site" aria-pressed="false">站内</button>' +
      '    <button type="button" data-panel-mode="web" data-i18n="split.web" aria-pressed="false">网页</button>' +
      '  </div>' +
      '  <div class="split-site-controls" data-site-controls hidden>' +
      '    <button type="button" class="split-nav-btn" data-site-action="back" data-i18n-title="br.back" title="后退">‹</button>' +
      '    <button type="button" class="split-nav-btn" data-site-action="forward" data-i18n-title="br.forward" title="前进">›</button>' +
      '    <button type="button" class="split-nav-btn" data-site-action="reload" data-i18n-title="br.reload" title="刷新">⟳</button>' +
      '  </div>' +
      '  <span class="split-panel-title"></span>' +
      '  <button type="button" class="split-panel-close" data-panel-close data-i18n-title="split.closePanel" title="关闭此屏">×</button>' +
      '</div>' +
      '<div class="split-panel-body"></div>';

    var panel = {
      key: key,
      el: section,
      body: section.querySelector('.split-panel-body'),
      title: section.querySelector('.split-panel-title'),
      siteControls: section.querySelector('[data-site-controls]'),
      siteRoute: route || '#/',
      siteWindow: null,
      siteHashHandler: null,
      iframe: null,
      browser: null,
      mode: null
    };

    section.querySelectorAll('[data-panel-mode]').forEach(function (button) {
      button.addEventListener('click', function () {
        setMode(panel, button.getAttribute('data-panel-mode'));
      });
    });
    section.querySelector('[data-panel-close]').addEventListener('click', function () { closePanel(panel); });
    section.querySelector('[data-site-action="back"]').addEventListener('click', function () { siteBack(panel); });
    section.querySelector('[data-site-action="forward"]').addEventListener('click', function () { siteForward(panel); });
    section.querySelector('[data-site-action="reload"]').addEventListener('click', function () { siteReload(panel); });
    return panel;
  }

  function closePanel(panel) {
    if (!active) return;
    if (panels.length === 1) {
      closeSplit();
      return;
    }
    var index = panels.indexOf(panel);
    if (index === -1) return;
    cleanupPanel(panel);
    panel.el.remove();
    panels.splice(index, 1);
    workspace.classList.add('single');
    divider.hidden = true;
    panels[0].el.style.flex = '1 1 auto';
    var focusTarget = panels[0].el.querySelector('[data-panel-close]');
    if (focusTarget) focusTarget.focus();
  }

  function makePageInert() {
    var records = [];
    Array.prototype.slice.call(document.body.children).forEach(function (el) {
      if (el === root || el.tagName === 'SCRIPT') return;
      records.push({ el: el, inert: !!el.inert, ariaHidden: el.getAttribute('aria-hidden') });
      el.inert = true;
      el.setAttribute('aria-hidden', 'true');
    });
    return records;
  }

  function restorePage(records) {
    records.forEach(function (record) {
      record.el.inert = record.inert;
      if (record.ariaHidden == null) record.el.removeAttribute('aria-hidden');
      else record.el.setAttribute('aria-hidden', record.ariaHidden);
    });
  }

  function openSplit() {
    if (active || window.innerWidth < MIN_VIEWPORT || !window.FNBrowser) return;
    active = true;
    snapshot = {
      scrollX: window.scrollX,
      scrollY: window.scrollY,
      focus: document.activeElement,
      overflow: document.body.style.overflow,
      pageRecords: []
    };

    root = document.createElement('div');
    root.className = 'split-root';
    root.id = 'splitRoot';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', t('split.title'));
    root.innerHTML =
      '<header class="split-topbar">' +
      '  <strong data-i18n="split.title">分屏学习</strong>' +
      '  <button type="button" class="split-exit" data-split-exit data-i18n="split.exit">退出分屏</button>' +
      '</header>' +
      '<div class="split-workspace">' +
      '  <div class="split-divider" role="separator" tabindex="0" aria-orientation="vertical" ' +
      '    data-i18n-aria="split.divider" aria-label="调整分屏宽度" aria-valuemin="30" aria-valuemax="70" aria-valuenow="50"></div>' +
      '</div>';
    document.body.appendChild(root);
    snapshot.pageRecords = makePageInert();
    document.body.style.overflow = 'hidden';
    document.body.classList.add('split-active');
    splitBtn.setAttribute('aria-pressed', 'true');

    workspace = root.querySelector('.split-workspace');
    divider = root.querySelector('.split-divider');
    var currentRoute = location.hash || '#/';
    var left = createPanel('left', 'site', currentRoute);
    var right = createPanel('right', 'web', currentRoute);
    panels = [left, right];
    workspace.insertBefore(left.el, divider);
    workspace.appendChild(right.el);
    setMode(left, 'site');
    setMode(right, 'web');
    applyRatio();

    root.querySelector('[data-split-exit]').addEventListener('click', closeSplit);
    root.addEventListener('keydown', function (event) { event.stopPropagation(); });
    root.addEventListener('click', function (event) { event.stopPropagation(); });
    divider.addEventListener('pointerdown', startDrag);
    divider.addEventListener('pointermove', moveDrag);
    divider.addEventListener('pointerup', endDrag);
    divider.addEventListener('pointercancel', endDrag);
    divider.addEventListener('dblclick', resetRatio);
    divider.addEventListener('keydown', resizeWithKeyboard);
    window.addEventListener('resize', onResize);
    window.addEventListener('fn-langchange', onLanguageChange);

    if (window.FNI18N) window.FNI18N.applyDom(root);
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: root }); } catch (e) {}
    }
    root.querySelector('[data-split-exit]').focus();
  }

  function closeSplit() {
    if (!active) return;
    var restore = snapshot;
    panels.forEach(cleanupPanel);
    panels = [];
    window.removeEventListener('resize', onResize);
    window.removeEventListener('fn-langchange', onLanguageChange);
    if (root) root.remove();
    root = null;
    workspace = null;
    divider = null;
    draggingId = null;
    document.body.classList.remove('split-active');
    document.body.style.overflow = restore.overflow;
    restorePage(restore.pageRecords);
    active = false;
    splitBtn.setAttribute('aria-pressed', 'false');
    snapshot = null;
    requestAnimationFrame(function () {
      window.scrollTo({ left: restore.scrollX, top: restore.scrollY, behavior: 'instant' });
      if (restore.focus && restore.focus.isConnected && restore.focus.focus) {
        try { restore.focus.focus({ preventScroll: true }); } catch (e) {}
      }
    });
  }

  function startDrag(event) {
    if (panels.length !== 2 || event.button !== 0) return;
    event.preventDefault();
    divider.focus({ preventScroll: true });
    draggingId = event.pointerId;
    divider.setPointerCapture(event.pointerId);
    root.classList.add('split-dragging');
  }

  function moveDrag(event) {
    if (draggingId !== event.pointerId || panels.length !== 2) return;
    var vertical = isVertical();
    var rect = workspace.getBoundingClientRect();
    var dividerSize = vertical ? (divider.offsetHeight || 8) : (divider.offsetWidth || 8);
    var available = Math.max(1, (vertical ? rect.height : rect.width) - dividerSize);
    var pos = vertical ? (event.clientY - rect.top) : (event.clientX - rect.left);
    ratio = clampRatio(pos / available, available, vertical);
    applyRatio();
  }

  function endDrag(event) {
    if (draggingId !== event.pointerId) return;
    draggingId = null;
    root.classList.remove('split-dragging');
    if (divider.hasPointerCapture(event.pointerId)) divider.releasePointerCapture(event.pointerId);
    saveRatio();
  }

  function resetRatio() {
    if (panels.length !== 2) return;
    ratio = 0.5;
    applyRatio();
    saveRatio();
  }

  function resizeWithKeyboard(event) {
    if (panels.length !== 2) return;
    var vertical = isVertical();
    var keys = vertical ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    if (keys.indexOf(event.key) === -1) return;
    event.preventDefault();
    var forward = event.key === keys[1];
    ratio += forward ? 0.05 : -0.05;
    applyRatio();
    saveRatio();
  }

  function onResize() {
    if (!active) return;
    if (window.innerWidth < MIN_VIEWPORT) closeSplit();
    else applyRatio();
  }

  function onLanguageChange() {
    if (!active || !root) return;
    if (window.FNI18N) window.FNI18N.applyDom(root);
    root.setAttribute('aria-label', t('split.title'));
    panels.forEach(function (panel) {
      panel.el.setAttribute('aria-label', t(panel.key === 'left' ? 'split.leftPanel' : 'split.rightPanel'));
      if (panel.mode === 'web') panel.title.textContent = t('br.title');
      else updateSiteTitle(panel);
      if (panel.iframe) panel.iframe.setAttribute('title', t('split.siteFrame'));
    });
  }

  splitBtn.addEventListener('click', function () {
    if (active) closeSplit();
    else openSplit();
  });
  splitBtn.setAttribute('aria-pressed', 'false');

  window.FNSplitView = {
    open: openSplit,
    close: closeSplit,
    isOpen: function () { return active; }
  };
})();
