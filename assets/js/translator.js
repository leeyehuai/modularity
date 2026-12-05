/* AI 在线翻译 v2 —— 统一走 Worker 代理（客户端不再直连免费接口）
 * ------------------------------------------------------------------
 * 改造要点（v2 → v2 核心变化）：
 *   · 移除 MyMemory / Google 免费公开接口直连 —— 免费接口不稳定+限额不可控
 *   · 统一调用 Worker POST /api/ai/translate，复用 AI 鉴权 + 限流
 *   · Worker 端用 AI 模型翻译，质量比免费接口好，技术术语保留原文
 *   · 每日额度：游客 3 次（IP） / 登录用户 100 次（username），与 AI 问答共享
 *   · 前端仅做体验层防抖 + 错误提示，真正限流在 Worker
 * ------------------------------------------------------------------ */
(function () {
  'use strict';

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }

  var API_BASE = 'https://notes-api.3229573185.workers.dev';

  /* 语言表：code 给接口用，nameKey 给下拉菜单用 */
  var LANGS = [
    { code: 'zh-CN', nameKey: 'tr.langZh' },
    { code: 'en',    nameKey: 'tr.langEn' },
    { code: 'fr',    nameKey: 'tr.langFr' },
    { code: 'ru',    nameKey: 'tr.langRu' },
    { code: 'ja',    nameKey: 'tr.langJa' },
    { code: 'ko',    nameKey: 'tr.langKo' }
  ];
  var LS_FROM = 'fn-trans-from';
  var LS_TO = 'fn-trans-to';

  /* ---------------- Worker 调用（唯一翻译通道） ---------------- */

  /* 统一调用 Worker translate —— 加超时 + 人话错误 */
  async function aiTranslate(text, from, to) {
    var FN = window.FNCommunity || null;
    var isGuest = !!(FN && !FN.isLoggedIn());

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 20000);
    var headers = { 'Content-Type': 'application/json' };
    if (!isGuest && FN && FN.authHeaders) headers = Object.assign(headers, FN.authHeaders());

    var res, data;
    try {
      res = await fetch(API_BASE + '/api/ai/translate', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ text: text, from: from, to: to }),
        signal: controller.signal
      });
    } catch (rawErr) {
      clearTimeout(timer);
      if (rawErr && rawErr.name === 'AbortError') { var e = new Error(); e.code = 'timeout'; throw e; }
      if (rawErr && rawErr.message && rawErr.message.indexOf('Failed to fetch') !== -1) {
        var e2 = new Error(); e2.code = 'offline'; throw e2;
      }
      throw new Error('网络请求失败');
    }
    clearTimeout(timer);

    try { data = await res.json(); } catch (e) { data = { error: '响应异常' }; }
    if (!res.ok || data.error) {
      var err = new Error(data.error || ('HTTP ' + res.status));
      if (res.status === 401) err.code = 'needLogin';
      else if (res.status === 429) {
        /* Worker 返回的中文额度提示直接用 */
        err.code = 'rateLimit';
        err.message = data.error || '翻译请求太频繁';
      }
      else if (res.status === 503) err.code = 'aiDown';
      throw err;
    }
    return data.text || '';
  }

  /* 人话错误映射 */
  function humanize(err) {
    var msg = (err && err.message) ? String(err.message) : '';
    var code = (err && err.code) || '';
    if (msg && msg.indexOf('额度') !== -1) return msg; /* Worker 返回的额度提示直接透传 */
    if (msg && msg.indexOf('频繁') !== -1) return msg;
    if (code === 'timeout') return '翻译服务响应超时，请稍后重试';
    if (code === 'offline') return '网络连接异常，请检查后重试';
    if (code === 'needLogin') return '请先登录后使用翻译';
    if (code === 'rateLimit') return msg || '翻译请求太频繁，请稍后再试';
    if (code === 'aiDown') return 'AI 翻译服务暂时不可用';
    if (msg) console.warn('[Translate] raw:', msg);
    return '翻译失败，请稍后再试';
  }

  /* ---------------- UI 弹窗 ---------------- */
  var panel = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function langOptions(selected, includeAuto) {
    var html = includeAuto ? '<option value="auto">' + t('tr.auto') + '</option>' : '';
    return html + LANGS.map(function (l) {
      return '<option value="' + l.code + '"' + (l.code === selected ? ' selected' : '') + '>' + t(l.nameKey) + '</option>';
    }).join('');
  }

  function getSavedFrom() {
    try { return localStorage.getItem(LS_FROM) || 'auto'; } catch (e) { return 'auto'; }
  }
  function getSavedTo() {
    try { return localStorage.getItem(LS_TO) || 'en'; } catch (e) { return 'en'; }
  }

  function open() {
    if (panel) return;
    var savedFrom = getSavedFrom();
    var savedTo = getSavedTo();

    panel = document.createElement('div');
    panel.className = 'ed-mask';
    panel.innerHTML =
      '<div class="ed-modal tr-modal">' +
      '  <div class="ed-head"><b>' + t('tr.title') + '</b>' +
      '    <button type="button" class="ed-x">×</button></div>' +
      '  <div class="ed-body">' +
      '    <div class="tr-lang-row">' +
      '      <select class="ed-input tr-select" id="trFrom">' + langOptions(savedFrom, true) + '</select>' +
      '      <button type="button" class="tr-swap" id="trSwap" title="' + t('tr.swapTitle') + '">⇄</button>' +
      '      <select class="ed-input tr-select" id="trTo">' + langOptions(savedTo, false) + '</select>' +
      '    </div>' +
      '    <textarea class="ed-textarea tr-area" id="trSrc" rows="6" ' +
      '      placeholder="' + t('tr.srcPlaceholder') + '" spellcheck="false"></textarea>' +
      '    <div class="tr-out" id="trOut"><span class="tr-placeholder">' + t('tr.placeholder') + '</span></div>' +
      '    <div class="ed-save-state" id="trState"></div>' +
      '  </div>' +
      '  <div class="ed-foot"><span class="ed-save-state" id="trMeta"></span>' +
      '    <span class="ed-actions">' +
      '    <button type="button" class="btn ghost" id="trClear">' + t('tr.clear') + '</button>' +
      '    <button type="button" class="btn ghost" id="trCopy">' + t('tr.copy') + '</button>' +
      '    <button type="button" class="btn primary" id="trGo">' + t('tr.go') + '</button>' +
      '  </span></div></div>';

    document.body.appendChild(panel);
    var $ = function (s) { return panel.querySelector(s); };
    var close = function () { panel.remove(); panel = null; };
    $('.ed-x').addEventListener('click', close);
    panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
    document.addEventListener('keydown', escListener);
    function escListener(e) { if (e.key === 'Escape') close(); }

    var srcI = $('#trSrc'), outI = $('#trOut'), stateI = $('#trState'), metaI = $('#trMeta');

    function savePrefs() {
      try {
        localStorage.setItem(LS_FROM, $('#trFrom').value);
        localStorage.setItem(LS_TO, $('#trTo').value);
      } catch (e) {}
    }

    /* 交换语言（自动检测时不交换） */
    $('#trSwap').addEventListener('click', function () {
      var f = $('#trFrom'), t = $('#trTo');
      if (f.value === 'auto') { stateI.textContent = t('tr.swapAuto'); return; }
      var tmp = f.value; f.value = t.value; t.value = tmp;
      savePrefs();
      if (srcI.value) doTranslate();
    });

    /* 实时翻译（输入停顿 800ms 自动翻译 —— Worker 限流比免费接口严格，加长防抖） */
    var debounce = null;
    srcI.addEventListener('input', function () {
      clearTimeout(debounce);
      var text = srcI.value.trim();
      if (!text) { outI.innerHTML = '<span class="tr-placeholder">' + t('tr.placeholder') + '</span>'; metaI.textContent = ''; stateI.textContent = ''; return; }
      debounce = setTimeout(doTranslate, 800);
    });

    var lastCallAt = 0;
    var MIN_GAP = 2000; /* 前端体验层节流：2 秒内只发一次 */

    async function doTranslate() {
      var text = srcI.value.trim();
      if (!text) return;
      var from = $('#trFrom').value;
      var to = $('#trTo').value;
      if (from === to) { outI.innerHTML = '<span class="tr-placeholder">' + t('tr.same') + '</span>'; return; }

      /* 体验层节流 */
      var now = Date.now();
      if (now - lastCallAt < MIN_GAP) {
        setTimeout(doTranslate, MIN_GAP - (now - lastCallAt));
        return;
      }
      lastCallAt = Date.now();

      stateI.textContent = t('tr.translating');
      metaI.textContent = '';
      try {
        var res = await aiTranslate(text, from, to);
        outI.textContent = res;
        stateI.textContent = '✓';
        metaI.textContent = t('tr.via', { p: 'AI' });
        savePrefs();
      } catch (e) {
        outI.innerHTML = '<span class="tr-placeholder">⚠ ' + esc(humanize(e)) + '</span>';
        stateI.textContent = t('tr.failed');
      }
    }

    $('#trGo').addEventListener('click', doTranslate);
    $('#trClear').addEventListener('click', function () {
      srcI.value = '';
      outI.innerHTML = '<span class="tr-placeholder">' + t('tr.placeholder') + '</span>';
      stateI.textContent = ''; metaI.textContent = '';
      srcI.focus();
    });
    $('#trCopy').addEventListener('click', function () {
      var text = outI.textContent;
      if (!text || outI.querySelector('.tr-placeholder')) return;
      var done = function () {
        stateI.textContent = t('tr.copied');
        setTimeout(function () { stateI.textContent = ''; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        ta.remove(); done();
      }
    });

    srcI.focus();
  }

  window.FNTranslator = { open: open };
})();
