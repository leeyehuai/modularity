/* 网页内置浏览器 v2 —— 支持全屏弹窗与分屏多实例
 * ------------------------------------------------------------------
 * FNBrowser.open()：保持原有全屏搜索面板。
 * FNBrowser.create(host, options)：在指定容器创建独立浏览器实例。
 * ------------------------------------------------------------------ */
(function () {
  'use strict';

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }

  var ENGINES = [
    { key: 'so360', nameKey: 'br.so360', home: 'https://www.so.com/', search: function (q) { return 'https://www.so.com/s?q=' + encodeURIComponent(q); } },
    { key: 'sogou', nameKey: 'br.sogou', home: 'https://www.sogou.com/', search: function (q) { return 'https://www.sogou.com/web?query=' + encodeURIComponent(q); } },
    { key: 'google', name: 'Google', home: 'https://www.google.com/webhp?igu=1', search: function (q) { return 'https://www.google.com/search?igu=1&q=' + encodeURIComponent(q); } }
  ];

  /* 默认服务调整后使用新偏好键，避免继续继承旧的默认设置。 */
  var LS_ENGINE = 'fn-browser-engine-v2';
  var popup = null;

  function getEngine() {
    var saved = null;
    try { saved = localStorage.getItem(LS_ENGINE); } catch (e) {}
    return getEngineByKey(saved);
  }

  function getEngineByKey(key) {
    for (var i = 0; i < ENGINES.length; i++) if (ENGINES[i].key === key) return ENGINES[i];
    return ENGINES[0];
  }

  function setEngine(eng) {
    try { localStorage.setItem(LS_ENGINE, eng.key); } catch (e) {}
  }

  function isUrl(input) {
    var s = input.trim();
    if (/^https?:\/\//i.test(s)) return true;
    if (/\s/.test(s)) return false;
    if (/[一-龥]/.test(s)) return false;
    return /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(s);
  }

  function resolveUrl(input, engine) {
    var s = input.trim();
    if (!s) return engine.home;
    if (isUrl(s)) return /^https?:\/\//i.test(s) ? s : 'https://' + s;
    return engine.search(s);
  }

  function create(host, options) {
    if (!host) throw new Error('FNBrowser.create requires a host element');
    options = options || {};

    var eng = getEngine();
    var history = [];
    var historyIdx = -1;
    var currentUrl = '';
    var closed = false;
    var root = document.createElement('div');
    root.className = 'br-panel' + (options.dialog ? '' : ' br-embedded');
    root.setAttribute('role', options.dialog ? 'dialog' : 'region');
    root.setAttribute('aria-label', t('br.title'));
    root.innerHTML =
      '<div class="br-bar">' +
      '  <button type="button" class="br-nav-btn" data-br="back" title="' + t('br.back') + '" disabled>‹</button>' +
      '  <button type="button" class="br-nav-btn" data-br="forward" title="' + t('br.forward') + '" disabled>›</button>' +
      '  <button type="button" class="br-nav-btn" data-br="reload" title="' + t('br.reload') + '">⟳</button>' +
      '  <div class="br-engines" data-br="engines">' +
           ENGINES.map(function (engine) {
             var name = engine.nameKey ? t(engine.nameKey) : engine.name;
             return '<button type="button" class="br-eng' + (engine.key === eng.key ? ' on' : '') + '" data-eng="' + engine.key + '">' + name + '</button>';
           }).join('') +
      '  </div>' +
      '  <form class="br-form" data-br="form">' +
      '    <input class="br-addr" data-br="addr" type="text" enterkeyhint="search" ' +
      '      placeholder="' + t('br.placeholder') + '" autocomplete="off" spellcheck="false">' +
      '    <button type="submit" class="br-go">' + t('br.search') + '</button>' +
      '  </form>' +
      '  <button type="button" class="br-nav-btn" data-br="new" title="' + t('br.newWindow') + '">↗</button>' +
      (options.showClose === false ? '' :
      '  <button type="button" class="br-close" data-br="close" title="' + t('br.close') + '">×</button>') +
      '</div>' +
      '<div class="br-stage">' +
      '  <div class="br-state" data-br="state" hidden="hidden"></div>' +
      '  <iframe class="br-frame" data-br="frame" title="' + t('br.frameTitle') + '" referrerpolicy="no-referrer" ' +
      '    sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-modals"></iframe>' +
      '</div>';
    host.appendChild(root);

    var $ = function (selector) { return root.querySelector(selector); };
    var addr = $('[data-br="addr"]');
    var frame = $('[data-br="frame"]');

    function render() {
      if (closed) return;
      $('[data-br="back"]').disabled = historyIdx <= 0;
      $('[data-br="forward"]').disabled = historyIdx < 0 || historyIdx >= history.length - 1;
    }

    function showFrameState(kind, msg) {
      if (closed) return;
      var layer = $('[data-br="state"]');
      if (!layer) return;
      if (kind === 'ok') { layer.hidden = true; return; }
      layer.hidden = false;
      var txt = '';
      if (kind === 'loading') txt = t('br.loading');
      else if (kind === 'blocked') txt = (msg || '') + t('br.blocked');
      else txt = t('br.fail');
      layer.innerHTML = '<div class="br-state-card">' +
        '<div class="br-state-ico">' + (kind === 'loading' ? '◌' : kind === 'blocked' ? '⊘' : '⚠') + '</div>' +
        '<p>' + txt + '</p>' +
        (kind === 'loading' ? '' : '<button type="button" class="btn primary sm" data-br="open-ext">' + t('br.openExt') + '</button>') +
        '</div>';
      var extBtn = layer.querySelector('[data-br="open-ext"]');
      if (extBtn) extBtn.addEventListener('click', function () {
        if (currentUrl) window.open(currentUrl, '_blank', 'noopener');
      });
    }

    function pushHistory(url) {
      if (historyIdx < history.length - 1) history = history.slice(0, historyIdx + 1);
      history.push(url);
      historyIdx = history.length - 1;
    }

    function navigate(url, opts) {
      if (closed || !url) return;
      opts = opts || {};
      currentUrl = url;
      frame.src = url;
      frame.setAttribute('data-fail', 'pending');
      showFrameState('loading');
      if (!opts.noPush) pushHistory(url);
      addr.value = url;
      render();
    }

    function back() {
      if (closed || historyIdx <= 0) return;
      historyIdx--;
      navigate(history[historyIdx], { noPush: true });
    }

    function forward() {
      if (closed || historyIdx < 0 || historyIdx >= history.length - 1) return;
      historyIdx++;
      navigate(history[historyIdx], { noPush: true });
    }

    function reload() {
      if (!closed && currentUrl) navigate(currentUrl, { noPush: true });
    }

    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKeydown);
      frame.onload = null;
      frame.src = 'about:blank';
      root.remove();
    }

    function requestClose() {
      if (closed) return;
      if (typeof options.onRequestClose === 'function') options.onRequestClose();
      else close();
    }

    function onKeydown(event) {
      if (event.key === 'Escape') requestClose();
    }

    $('[data-br="back"]').addEventListener('click', back);
    $('[data-br="forward"]').addEventListener('click', forward);
    $('[data-br="reload"]').addEventListener('click', reload);
    var closeBtn = $('[data-br="close"]');
    if (closeBtn) closeBtn.addEventListener('click', requestClose);
    if (options.dialog) document.addEventListener('keydown', onKeydown);

    $('[data-br="engines"]').addEventListener('click', function (event) {
      var btn = event.target.closest ? event.target.closest('[data-eng]') : null;
      if (!btn || closed) return;
      eng = getEngineByKey(btn.getAttribute('data-eng'));
      setEngine(eng);
      root.querySelectorAll('[data-eng]').forEach(function (button) {
        button.classList.toggle('on', button.getAttribute('data-eng') === eng.key);
      });
      history = [];
      historyIdx = -1;
      navigate(eng.home);
    });

    $('[data-br="form"]').addEventListener('submit', function (event) {
      event.preventDefault();
      var input = addr.value;
      if (!input.trim()) return;
      navigate(resolveUrl(input, eng));
    });

    $('[data-br="new"]').addEventListener('click', function () {
      if (currentUrl) window.open(currentUrl, '_blank', 'noopener');
    });

    frame.onload = function () {
      if (closed) return;
      var layer = $('[data-br="state"]');
      if (layer && !layer.hidden && !layer.querySelector('button')) showFrameState('ok');
    };

    var api = {
      navigate: navigate,
      back: back,
      forward: forward,
      reload: reload,
      close: close,
      focus: function () { if (!closed) addr.focus(); },
      getState: function () {
        return {
          currentUrl: currentUrl,
          canBack: historyIdx > 0,
          canForward: historyIdx >= 0 && historyIdx < history.length - 1
        };
      },
      element: root
    };

    navigate(options.initialUrl || eng.home);
    if (options.autoFocus !== false) addr.focus();
    return api;
  }

  function closePopup() {
    if (!popup) return;
    var current = popup;
    popup = null;
    current.browser.close();
    current.mask.remove();
  }

  function open() {
    if (popup) {
      popup.browser.focus();
      return popup.browser;
    }
    var mask = document.createElement('div');
    mask.className = 'br-mask';
    document.body.appendChild(mask);
    var browser = create(mask, {
      dialog: true,
      onRequestClose: closePopup
    });
    popup = { mask: mask, browser: browser };
    mask.addEventListener('click', function (event) {
      if (event.target === mask) closePopup();
    });
    return browser;
  }

  window.FNBrowser = { open: open, create: create };
})();
