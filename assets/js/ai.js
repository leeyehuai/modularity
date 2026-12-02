/* AI 智能辅助模块 v1 —— 对接 Worker /api/ai/* 代理（TRAE 比赛主题）
 * ------------------------------------------------------------------
 * 三大能力：
 *   1. AI 笔记摘要：文章页头部「AI 助手」按钮，三种模式
 *        - summary 生成 ~300 字摘要
 *        - points  提取核心考点
 *        - expand  拓展相关知识点
 *   2. AI 题目解析：用户在正文中选中一段题目文字后浮出小按钮「AI 讲解」
 *   3. AI 知识问答：右下角悬浮球，点开是聊天面板，基于本地笔记库
 *        做关键词检索（轻量 RAG），把 top-N 片段发给模型回答
 *
 * 安全约定：
 *   - AI 输出永远只显示在「预览面板」，不自动写回笔记正文
 *   - 登录态取自 FNCommunity（community.js 暴露的 token）
 *   - 所有调用走 Worker，API Key 不出 Worker
 * ------------------------------------------------------------------ */
(function () {
  'use strict';

  var FN = window.FNCommunity || null;
  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }
  var API_BASE = 'https://notes-api.3229573185.workers.dev';

  /* ---------------- 工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* 统一人话错误映射 —— 内部错误码 → 给用户看的提示 */
  var HUMAN_ERRORS = {
    'needLogin': '请先登录后使用 AI 助手',
    'offline': '网络不太好，请检查连接后重试',
    'timeout': 'AI 思考超时，请稍后再试',
    'rateLimit': 'AI 请求太频繁，请稍等片刻再试',
    'dailyLimit': '今日 AI 使用次数已达上限，明天再来吧',
    'aiDown': 'AI 服务暂时不可用，请稍后重试',
    'badResponse': 'AI 返回内容异常，请重试',
    'unknown': 'AI 助手这会儿有点小状况，请稍后再试'
  };
  function humanize(err) {
    var msg = (err && err.message) ? String(err.message) : '';
    var code = (err && err.code) || '';
    /* 先看明确错误码 */
    if (HUMAN_ERRORS[code]) return HUMAN_ERRORS[code];
    /* 再按原文关键字模糊匹配 */
    if (msg.indexOf('401') !== -1 || msg.indexOf('needLogin') !== -1) return HUMAN_ERRORS.needLogin;
    if (msg.indexOf('429') !== -1 || msg.indexOf('频繁') !== -1 || msg.indexOf('retry') !== -1) {
      if (msg.indexOf('上限') !== -1 || msg.indexOf('今日') !== -1) return HUMAN_ERRORS.dailyLimit;
      return HUMAN_ERRORS.rateLimit;
    }
    if (msg.indexOf('timeout') !== -1 || msg.indexOf('abort') !== -1 || msg.indexOf('超时') !== -1) return HUMAN_ERRORS.timeout;
    if (msg.indexOf('NetworkError') !== -1 || msg.indexOf('Failed to fetch') !== -1 || msg.indexOf('fetch failed') !== -1) return HUMAN_ERRORS.offline;
    if (msg.indexOf('503') !== -1 || msg.indexOf('AI 未配置') !== -1) return HUMAN_ERRORS.aiDown;
    if (msg.indexOf('502') !== -1) return HUMAN_ERRORS.aiDown;
    if (msg.indexOf('AI 服务') !== -1) return msg; /* Worker 返回的中文可直接用 */
    /* 都没命中：原始错误只进控制台，给用户说人话 */
    if (msg) console.warn('[AI] raw error:', msg);
    return HUMAN_ERRORS.unknown;
  }

  /* ---------------- 节流：同 IP 同用户 5s 只能发一次 AI 请求 ---------------- */
  var lastCallAt = 0;
  var MIN_GAP_MS = 3000;     /* 前端节流：3 秒 */
  var TOURIST_DAILY = 3;     /* 游客每日最多调用 3 次 */
  var LS_TOURIST_COUNT = 'fn-ai-tourist-count';
  var LS_TOURIST_DATE = 'fn-ai-tourist-date';

  function touristQuotaLeft() {
    try {
      var today = new Date().toISOString().slice(0, 10);
      var d = localStorage.getItem(LS_TOURIST_DATE);
      if (d !== today) {
        localStorage.setItem(LS_TOURIST_DATE, today);
        localStorage.setItem(LS_TOURIST_COUNT, '0');
      }
      var n = parseInt(localStorage.getItem(LS_TOURIST_COUNT) || '0', 10);
      return Math.max(0, TOURIST_DAILY - n);
    } catch (e) { return TOURIST_DAILY; }
  }
  function touristBump() {
    try {
      var n = parseInt(localStorage.getItem(LS_TOURIST_COUNT) || '0', 10);
      localStorage.setItem(LS_TOURIST_COUNT, String(n + 1));
    } catch (e) {}
  }

  /* 调用 Worker AI 代理 —— 加超时 + 节流 + 人话错误 */
  async function aiPost(path, payload, opts) {
    opts = opts || {};
    var isGuest = !!(FN && !FN.isLoggedIn());
    /* 节流：距离上次调用没到 MIN_GAP_MS 就挡一下 */
    var now = Date.now();
    var waitMs = lastCallAt + MIN_GAP_MS - now;
    if (waitMs > 0) {
      await new Promise(function (r) { setTimeout(r, waitMs); });
    }
    lastCallAt = Date.now();

    /* 游客每日限额 */
    if (isGuest) {
      if (touristQuotaLeft() <= 0) {
        var e = new Error(t('ai.touristDaily')); e.code = 'dailyLimit'; throw e;
      }
    }

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, opts.timeoutMs || 20000);
    var headers = { 'Content-Type': 'application/json' };
    if (!isGuest && FN && FN.authHeaders) headers = Object.assign(headers, FN.authHeaders());

    var res, data;
    try {
      res = await fetch(API_BASE + path, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      });
    } catch (rawErr) {
      clearTimeout(timer);
      var e = new Error();
      if (rawErr && rawErr.name === 'AbortError') { e.code = 'timeout'; }
      else if (rawErr && rawErr.message && rawErr.message.indexOf('Failed to fetch') !== -1) { e.code = 'offline'; }
      throw e;
    }
    clearTimeout(timer);

    try { data = await res.json(); } catch (e) { data = { error: t('ai.badResponse') }; }
    if (!res.ok || data.error) {
      var err = new Error(data.error || ('HTTP ' + res.status));
      if (res.status === 401) err.code = 'needLogin';
      else if (res.status === 429) err.code = 'rateLimit';
      else if (res.status === 503) err.code = 'aiDown';
      throw err;
    }
    if (isGuest) touristBump();
    return data;
  }

  /* 把模型返回的 Markdown 简单渲染成 HTML：
     - 代码块 ```lang ... ```
     - 行内代码 `...`
     - 粗体 **...**
     - 数学公式 $...$ / \(...\) / $$...$$ / \[...\]（交给 KaTeX）
     - 换行 <br>（保留项目符号 * / - 也转成 <li>）
     保持极简，避免引入 marked 体积 */
  function mdLite(md) {
    var s = String(md == null ? '' : md);
    s = esc(s);
    /* 代码块 */
    s = s.replace(/```(\w*)\n?([\s\S]*?)```/g, function (_, lang, code) {
      return '<pre class="ai-code"><code>' + code + '</code></pre>';
    });
    /* 行内代码 */
    s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    /* 粗体 */
    s = s.replace(/\*\*([^\n*]+)\*\*/g, '<strong>$1</strong>');
    /* 列表行：以 - / * 开头 */
    var lines = s.split(/\n/);
    var inList = false;
    var out = lines.map(function (line) {
      var t = line.replace(/^\s*([-*•])\s+/, '');
      if (/^\s*[-*•]\s+/.test(line)) {
        if (!inList) { inList = true; return '<ul class="ai-ul">' + '<li>' + t + '</li>'; }
        return '<li>' + t + '</li>';
      }
      if (inList) { inList = false; return '</ul>' + (line ? '<p>' + line + '</p>' : ''); }
      return line ? '<p>' + line + '</p>' : '';
    }).join('');
    if (inList) out += '</ul>';
    return out;
  }

  /* 数学公式渲染：把 ai 容器里的 $...$ / \(...\) / $$...$$ / \[...\] 交给 KaTeX。
     KaTeX 是页面已经加载的全局资源（index.html 里 CDN 引入）。 */
  function renderMath(container) {
    if (!container || !window.renderMathInElement) return;
    try {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option']
      });
    } catch (e) {}
  }

  /* ====================================================================
   * 一、文章页「AI 助手」按钮 + 结果面板
   * ==================================================================== */
  var currentPost = null;   /* 当前文章对象（由 renderArticle 注入） */

  function buildAiBar(post) {
    currentPost = post;
    var bar = document.getElementById('aiBar');
    if (!bar) return;
    bar.innerHTML =
      '<div class="ai-bar" id="aiBarInner">' +
      '  <span class="ai-bar-title">' + t('ai.title') + '</span>' +
      '  <button type="button" class="ai-btn" data-ai="summary">' + t('ai.summary') + '</button>' +
      '  <button type="button" class="ai-btn" data-ai="points">' + t('ai.points') + '</button>' +
      '  <button type="button" class="ai-btn" data-ai="expand">' + t('ai.expand') + '</button>' +
      '  <span class="ai-bar-tip" id="aiBarTip"></span>' +
      '</div>' +
      '<div class="ai-panel" id="aiPanel" hidden></div>';

    bar.querySelectorAll('.ai-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-ai');
        runSummarize(mode, btn);
      });
    });
  }

  var LS_CACHE_PREFIX = 'fn-ai-cache:';
  function cacheKey(mode) {
    return LS_CACHE_PREFIX + (currentPost ? currentPost.slug : 'local') + ':' + mode;
  }
  function tryReadCache(mode) {
    try {
      var v = localStorage.getItem(cacheKey(mode));
      if (!v) return null;
      var obj = JSON.parse(v);
      /* 缓存有效 7 天 */
      if (!obj || !obj.text || !obj.at || (Date.now() - obj.at) > 7 * 86400000) return null;
      return obj.text;
    } catch (e) { return null; }
  }
  function writeCache(mode, text) {
    try { localStorage.setItem(cacheKey(mode), JSON.stringify({ text: text, at: Date.now() })); } catch (e) {}
  }
  function clearCache(mode) {
    try { localStorage.removeItem(cacheKey(mode)); } catch (e) {}
  }

  /* 把 HTML 正文去标签 + 按段落截断到 maxCharp 以内，喂给模型 */
  function compressContent(raw, maxChars) {
    var plain = String(raw || '').replace(/<[^>]+>/g, '\n').replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    maxChars = maxChars || 8000;
    if (plain.length <= maxChars) return plain;
    /* 先按段落切，逐段加直到不超 maxChars */
    var paras = plain.split(/\n\n+/);
    var kept = [];
    var total = 0;
    for (var i = 0; i < paras.length; i++) {
      if (total + paras[i].length + 2 > maxChars) break;
      kept.push(paras[i]);
      total += paras[i].length + 2;
    }
    if (kept.length === 0) kept.push(plain.slice(0, maxChars));
    kept.push('\n\n【正文较长，已截断至前 ' + maxChars + ' 字】');
    return kept.join('\n\n');
  }

  /* 禁用所有 AI 按钮 */
  function lockAllAiBtns() {
    var bar = document.getElementById('aiBar');
    if (!bar) return function () {};
    var btns = bar.querySelectorAll('.ai-btn');
    btns.forEach(function (b) { b.disabled = true; b.classList.add('ai-busy'); });
    return function () { btns.forEach(function (b) { b.disabled = false; b.classList.remove('ai-busy'); }); };
  }

  async function runSummarize(mode, btn, forceRegen) {
    if (!currentPost) return;
    var panel = document.getElementById('aiPanel');
    if (!panel) return;
    var tip = document.getElementById('aiBarTip');

    var unlock = lockAllAiBtns();
    panel.hidden = false;

    /* 命中缓存且不是强制重生 → 直接显示 */
    var cached = !forceRegen ? tryReadCache(mode) : null;
    if (cached) {
      renderResultPanel(mode, btn, cached, true);
      unlock();
      if (tip) tip.textContent = '';
      return;
    }

    if (tip) tip.textContent = t('ai.thinking');
    panel.innerHTML = '<div class="ai-loading">' + t('ai.reading') + '</div>';

    try {
      var content = compressContent(currentPost.content, 8000);
      var data = await aiPost('/api/ai/summarize', {
        title: currentPost.title,
        content: content,
        mode: mode
      });
      writeCache(mode, data.text);
      renderResultPanel(mode, btn, data.text, false);
      if (tip) tip.textContent = '';
    } catch (e) {
      panel.innerHTML = '<div class="ai-err">⚠️ ' + esc(humanize(e)) + '</div>';
      if (tip) tip.textContent = '';
    } finally {
      unlock();
    }
  }

  function renderResultPanel(mode, btn, text, fromCache) {
    var panel = document.getElementById('aiPanel');
    var html =
      '<div class="ai-panel-head">' +
      '  <span>' + esc(btn.textContent) + (fromCache ? ' <small style="color:var(--muted)">（缓存）</small>' : '') + '</span>' +
      '  <span>' +
      (fromCache
        ? '<button type="button" class="ai-btn-minor" id="aiRegen">' + t('ai.regen') + '</button>'
        : '<span class="ai-dot" title="' + t('ai.fresh') + '"></span>') +
      '  <button type="button" class="ai-close" id="aiClose">' + t('ai.collapse') + '</button>' +
      '  </span>' +
      '</div>' +
      '<div class="ai-body" id="aiBody">' + mdLite(text) + '</div>';
    panel.innerHTML = html;
    document.getElementById('aiClose').addEventListener('click', function () { panel.hidden = true; });
    var regen = document.getElementById('aiRegen');
    if (regen) regen.addEventListener('click', function () { clearCache(mode); runSummarize(mode, btn, true); });
    renderMath(document.getElementById('aiBody'));
  }

  /* ====================================================================
   * 二、「AI 讲解」选区浮钮（题目解析）
   * ==================================================================== */
  function bindSelectionExplain() {
    /* 避免重复绑定 */
    if (window.__aiSelectionBound) return;
    window.__aiSelectionBound = true;

    var floatBtn = document.createElement('button');
    floatBtn.type = 'button';
    floatBtn.className = 'ai-explain-fab';
    floatBtn.textContent = t('ai.explain');
    floatBtn.hidden = true;
    document.body.appendChild(floatBtn);

    document.addEventListener('mouseup', function (e) {
      /* 点击浮钮自己时不隐藏 */
      if (floatBtn.contains(e.target)) return;
      var sel = window.getSelection();
      var text = sel ? sel.toString().trim() : '';
      /* 选区太短或不在正文里则忽略 */
      if (!text || text.length < 8) { floatBtn.hidden = true; return; }
      var prose = document.getElementById('prose');
      if (!prose || !prose.contains(sel.anchorNode)) { floatBtn.hidden = true; return; }

      var range = sel.getRangeAt(0);
      var rect = range.getBoundingClientRect();
      floatBtn.style.top = (rect.bottom + window.pageYOffset + 8) + 'px';
      floatBtn.style.left = (rect.left + window.pageXOffset + rect.width / 2 - 60) + 'px';
      floatBtn.hidden = false;
      floatBtn.setAttribute('data-text', text.slice(0, 2000));
    });

    floatBtn.addEventListener('click', async function () {
      var question = floatBtn.getAttribute('data-text') || '';
      floatBtn.hidden = true;
      window.getSelection() && window.getSelection().removeAllRanges();
      openChat({ question: question, context: currentPost ? currentPost.content : '', via: 'explain' });
    });
  }

  /* ====================================================================
   * 三、悬浮聊天框（RAG 知识问答）
   * ==================================================================== */
  var chatState = { open: false, history: [] };

  function ensureChatBox() {
    if (document.getElementById('aiChatFab')) return;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'aiChatFab';
    fab.className = 'ai-chat-fab';
    fab.innerHTML = '🤖<span class="ai-fab-label">' + t('ai.qa') + '</span>';
    fab.title = t('ai.fabTitle');
    document.body.appendChild(fab);

    var box = document.createElement('div');
    box.id = 'aiChatBox';
    box.className = 'ai-chat-box ai-chat-hidden';
    box.innerHTML =
      '<header class="ai-chat-head">' +
      '  <div class="ai-chat-title">' + t('ai.chatTitle') + '</div>' +
      '  <button type="button" class="ai-chat-close" id="aiChatClose" title="' + t('ai.minimize') + '">×</button>' +
      '</header>' +
      '<div class="ai-chat-messages" id="aiChatMsgs">' +
      '  <div class="ai-msg ai-msg-bot ai-msg-greeting">' + t('ai.greeting') + '</div>' +
      '</div>' +
      '<form class="ai-chat-input" id="aiChatForm">' +
      '  <textarea id="aiChatText" rows="2" placeholder="' + t('ai.chatPlaceholder') + '"></textarea>' +
      '  <button type="submit" id="aiChatSend">' + t('ai.send') + '</button>' +
      '</form>';
    document.body.appendChild(box);

    function openBox() {
      box.classList.remove('ai-chat-hidden');
      var ta = document.getElementById('aiChatText');
      if (ta) ta.focus();
      scrollChat();
    }
    function closeBox() {
      box.classList.add('ai-chat-hidden');
    }

    fab.addEventListener('click', function () {
      /* 悬浮球：切换显示/隐藏 */
      if (box.classList.contains('ai-chat-hidden')) openBox();
      else closeBox();
    });
    document.getElementById('aiChatClose').addEventListener('click', function (e) {
      e.stopPropagation();
      closeBox();
    });
    document.getElementById('aiChatForm').addEventListener('submit', function (e) {
      e.preventDefault();
      sendChat();
    });
    document.getElementById('aiChatText').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChat();
      }
    });
  }

  function scrollChat() {
    var m = document.getElementById('aiChatMsgs');
    if (m) m.scrollTop = m.scrollHeight;
  }

  /* 语言切换后刷新 AI 旁的所有静态文案（悬浮球 / 摘要条 / 对话框） */
  function refreshAiText() {
    var fab = document.getElementById('aiChatFab');
    if (fab) {
      var lab = fab.querySelector('.ai-fab-label');
      if (lab) lab.textContent = t('ai.qa');
      fab.title = t('ai.fabTitle');
    }
    var barTitle = document.querySelector('.ai-bar-title');
    if (barTitle) barTitle.textContent = t('ai.title');
    var barMap = { summary: 'ai.summary', points: 'ai.points', expand: 'ai.expand' };
    Object.keys(barMap).forEach(function (k) {
      var b = document.querySelector('.ai-bar [data-ai="' + k + '"]');
      if (b) b.textContent = t(barMap[k]);
    });
    var ct = document.querySelector('.ai-chat-title');
    if (ct) ct.textContent = t('ai.chatTitle');
    var cl = document.getElementById('aiChatClose');
    if (cl) cl.title = t('ai.minimize');
    var ta = document.getElementById('aiChatText');
    if (ta) ta.placeholder = t('ai.chatPlaceholder');
    var send = document.getElementById('aiChatSend');
    if (send) send.textContent = t('ai.send');
    var greet = document.querySelector('.ai-msg-greeting');
    if (greet) greet.innerHTML = t('ai.greeting');
  }

  function appendMsg(role, html) {
    var m = document.getElementById('aiChatMsgs');
    if (!m) return;
    var div = document.createElement('div');
    div.className = 'ai-msg ' + (role === 'user' ? 'ai-msg-user' : 'ai-msg-bot');
    div.innerHTML = html;
    m.appendChild(div);
    /* 仅对 AI 回答渲染数学公式；用户消息原样显示 */
    if (role === 'bot') renderMath(div);
    scrollChat();
  }

  /* 本地笔记检索：关键词打分
     - 中文：2-gram 滑动窗口（"电力系统" → "电力"、"力系"、"系统"）
     - 英文：空格/标点切词，token ≥ 2
     - 标题 > 标签 > 正文，分别加权
     - 检索为空 → 返回空数组 + 明确标志，告诉上层显示「未参考站内笔记」 */
  function chinese2Grams(s) {
    var grams = [];
    /* 只保留连续中文字符块，逐块 2-gram */
    var m = String(s || '').match(/[\u4e00-\u9fa5]{2,}/g) || [];
    m.forEach(function (seg) {
      for (var i = 0; i < seg.length - 1; i++) grams.push(seg.slice(i, i + 2));
    });
    return grams;
  }
  function searchNotes(question, topN) {
    var posts = [];
    try {
      posts = (window.POSTS || []).slice();
      if (FN) posts = posts.concat(FN.loadPosts() || []);
    } catch (e) {}

    var seen = {};
    var list = [];
    posts.forEach(function (p) {
      if (!p || !p.slug || seen[p.slug]) return;
      seen[p.slug] = true;
      list.push(p);
    });

    /* 英文/数字分词 */
    var engTokens = question.toLowerCase().split(/[\s\?？，。,.、:：;；!！\-_]+/).filter(function (w) { return w.length >= 2; });
    /* 中文 2-gram */
    var zhGrams = chinese2Grams(question);
    /* 合并去重 */
    var tokens = engTokens.concat(zhGrams);
    if (tokens.length === 0) return { notes: [], hit: false };

    var scored = list.map(function (p) {
      var text = String(p.content || '').replace(/<[^>]+>/g, ' ');
      var title = String(p.title || '').toLowerCase();
      var tags = (p.tags || []).join(' ').toLowerCase();
      var hay = text.toLowerCase();
      var score = 0;
      tokens.forEach(function (w) {
        if (title.indexOf(w) !== -1) score += 6;
        if (tags.indexOf(w) !== -1) score += 4;
        var idx = hay.indexOf(w);
        if (idx !== -1) score += 1;
      });
      if (score === 0) return null;
      return { post: p, score: score, hay: hay };
    }).filter(Boolean)
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, topN || 5);

    var hitCount = scored.length;
    return {
      hit: hitCount > 0,
      notes: scored.map(function (x) {
        var tokensHit = tokens.filter(function (w) { return x.hay.indexOf(w) !== -1; });
        var at = tokensHit.length ? x.hay.indexOf(tokensHit[0]) : 0;
        var start = Math.max(0, at - 200);
        var snippet = x.hay.slice(start, start + 700);
        return { title: x.post.title, text: snippet };
      })
    };
  }

  async function sendChat(override) {
    var input = document.getElementById('aiChatText');
    var sendBtn = document.getElementById('aiChatSend');
    var question = override || (input ? input.value.trim() : '');
    if (!question) return;
    if (sendBtn) { sendBtn.disabled = true; sendBtn.classList.add('ai-busy'); }
    if (input) input.value = '';

    appendMsg('user', esc(question));
    var sending = document.createElement('div');
    sending.className = 'ai-msg ai-msg-bot ai-loading';
    sending.textContent = t('ai.searching');
    document.getElementById('aiChatMsgs').appendChild(sending);
    scrollChat();

    try {
      var sr = searchNotes(question, 5);
      var notes = sr.hit ? sr.notes : [];
      var data = await aiPost('/api/ai/ask', { question: question, notes: notes });
      sending.remove();
      var usedNotes = (data.usedNotes && data.usedNotes.length) ? data.usedNotes : [];
      var noRetrieve = !sr.hit || usedNotes.length === 0;
      var srcHtml = usedNotes.length
        ? '<div class="ai-src">' + t('ai.sources', { list: usedNotes.map(esc).join(t('quiz.sep')) }) + '</div>'
        : (noRetrieve ? '<div class="ai-src" style="color:var(--muted);font-size:12px;border-left:2px solid var(--line);padding-left:8px">' + t('ai.noRetrieve') + '</div>' : '');
      appendMsg('bot', mdLite(data.text) + srcHtml);
    } catch (e) {
      sending.remove();
      appendMsg('bot', '<div class="ai-err">⚠️ ' + esc(humanize(e)) + '</div>');
    } finally {
      if (sendBtn) { sendBtn.disabled = false; sendBtn.classList.remove('ai-busy'); }
      if (input) input.focus();
    }
  }

  /* 从选区「AI 讲解」唤起聊天框，直接把题目发出去 */
  function openChat(opts) {
    ensureChatBox();
    var box = document.getElementById('aiChatBox');
    box.classList.remove('ai-chat-hidden');
    if (opts && opts.via === 'explain' && opts.question) {
      appendMsg('user', t('ai.explainPrompt') + '<br>' + esc(opts.question.slice(0, 600)));
      sendChat(t('ai.explainSend') + opts.question);
    }
  }

  /* ================= 给所有 AI 输出块自动挂 TTS 按钮 =================
     容器选择器：.result-text / .ai-output / .quiz-ai-result / .ai-chat-msg / .ai-explain-box
     只要有文本内容就自动在末尾挂 🔊 按钮 + 语音下拉 */
  function attachGlobalTtsButtons() {
    var targets = '.result-text, .ai-output, .quiz-ai-result, .ai-chat-msg, .ai-explain-box';
    try {
      var mo = new MutationObserver(function (mutations) {
        var nodes = [];
        mutations.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) nodes.push(n); }); });
        document.querySelectorAll(targets).forEach(function (el) {
          if (el.dataset.ttsAttached) return;
          var txt = (el.textContent || '').trim();
          if (!txt || txt.length < 4) return;
          el.dataset.ttsAttached = '1';
          var btn = document.createElement('div');
          btn.className = 'fn-tts-inline';
          btn.innerHTML = '<button type="button" class="fti-btn" title="语音播放">' +
            '<span class="fti-ic">🔊</span>' +
            '<span class="fti-label">播放语音</span>' +
            '</button>';
          btn.addEventListener('click', function () {
            try {
              var s = FNAI.speak(txt);
              if (s) {
                /* 把播放器插到这个按钮旁边，而不是 body */
                if (btn.parentNode) btn.parentNode.insertBefore(s.el, btn.nextSibling);
                else document.body.appendChild(s.el);
              }
            } catch (e) {}
          });
          el.parentNode.insertBefore(btn, el.nextSibling);
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.body) attachGlobalTtsButtons();
  else document.addEventListener('DOMContentLoaded', attachGlobalTtsButtons);

  /* 全局 TTS 播放器状态 */
  var ttsState = { audioCtx: null, source: null, currentEl: null, playing: false };
  function decodePcm(buffer, sampleRate) {
    /* PCM 16bit LE → Float32Array [-1, 1] */
    var view = new DataView(buffer);
    var len = buffer.byteLength / 2;
    var out = new Float32Array(len);
    for (var i = 0; i < len; i++) out[i] = view.getInt16(i * 2, true) / 32768;
    return out;
  }
  function getAudioCtx() {
    if (!ttsState.audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ttsState.audioCtx = new AC();
    }
    return ttsState.audioCtx;
  }

  /* TTS 语音合成：返回 Promise<{el, stop}> — el 是播放器 DOM，stop() 可中断 */
  function ttsSpeak(text, opts) {
    opts = opts || {};
    var voice = opts.voice || localStorage.getItem('fn-tts-voice') || 'BV001';
    var sampleRate = 16000;
    var ac = getAudioCtx();
    if (!ac) { alert('当前浏览器不支持语音播放'); return Promise.reject(new Error('no-web-audio')); }

    /* 构建播放器 DOM */
    var el = document.createElement('div');
    el.className = 'fn-tts-player';
    el.innerHTML =
      '<button type="button" class="ttp-btn tpp-play" aria-label="play"><span class="ttp-ic">▶</span></button>' +
      '<div class="ttp-wave"><span></span><span></span><span></span><span></span><span></span></div>' +
      '<select class="ttp-voice" title="语音">' +
      '  <option value="BV001">温柔女声</option>' +
      '  <option value="BV002">磁性男声</option>' +
      '  <option value="BV003">童声</option>' +
      '</select>';

    /* 选择器保持用户上次选的 */
    var sel = el.querySelector('.ttp-voice');
    sel.value = voice;
    sel.addEventListener('change', function () {
      localStorage.setItem('fn-tts-voice', sel.value);
      if (ttsState.playing) { try { ttsState.source.stop(); } catch (e) {} ttsState.playing = false; }
      /* 重新拉音频 */
      ttsSpeak(text, { voice: sel.value });
    });

    var playBtn = el.querySelector('.ttp-play');
    var wave = el.querySelector('.ttp-wave');
    var loading = false;

    function setLoading(on) {
      loading = on;
      if (on) { playBtn.querySelector('.ttp-ic').textContent = '…'; playBtn.disabled = true; wave.classList.add('loading'); }
      else { playBtn.querySelector('.ttp-ic').textContent = ttsState.playing ? '❚❚' : '▶'; playBtn.disabled = false; wave.classList.remove('loading'); wave.classList.toggle('active', ttsState.playing); }
    }

    function stop() {
      if (ttsState.source) { try { ttsState.source.stop(); } catch (e) {} }
      ttsState.playing = false;
      ttsState.currentEl = null;
      setLoading(false);
    }

    playBtn.addEventListener('click', function () {
      if (ttsState.playing && ttsState.currentEl === el) { stop(); return; }
      if (loading) return;
      /* 如果正在播别的，先停 */
      if (ttsState.playing && ttsState.currentEl && ttsState.currentEl !== el) {
        try { ttsState.source.stop(); } catch (e) {} ttsState.playing = false;
      }
      if (ac.state === 'suspended') ac.resume();

      setLoading(true);
      fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: String(text || '').slice(0, 2000), voice: sel.value })
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      }).then(function (pcm) {
        var float = decodePcm(pcm, sampleRate);
        var buf = ac.createBuffer(1, float.length, sampleRate);
        buf.copyToChannel(float, 0);
        var src = ac.createBufferSource();
        src.buffer = buf;
        src.connect(ac.destination);
        src.start(0);
        ttsState.source = src;
        ttsState.currentEl = el;
        ttsState.playing = true;
        wave.classList.add('active');
        setLoading(false);
        src.onended = function () {
          ttsState.playing = false; ttsState.currentEl = null;
          wave.classList.remove('active'); setLoading(false);
        };
      }).catch(function (err) {
        setLoading(false);
        playBtn.querySelector('.ttp-ic').textContent = '🔇';
        console.warn('[TTS] failed:', err.message);
      });
    });

    /* 自动触发一次播放 */
    playBtn.click();
    return { el: el, stop: stop };
  }

  /* ---------------- 对外暴露 ---------------- */
  window.FNAI = {
    /* 由 app.js 的 renderArticle 在文章页调用 */
    mountArticle: function (post) {
      ensureChatBox();
      bindSelectionExplain();
      buildAiBar(post);
    },
    /* 由 app.js 在每次路由切换到非文章页时清空 */
    unmountArticle: function () {
      currentPost = null;
      var bar = document.getElementById('aiBar');
      if (bar) bar.innerHTML = '';
    },
    /* 编辑器 / 发帖框 AI 辅助（美化 / 扩写 / 精简） */
    enhance: async function (opts) {
      opts = opts || {};
      var payload = {
        text: String(opts.text || '').slice(0, 8000),
        mode: (opts.mode || 'polish'),   // polish | expand | condense
        title: String(opts.title || '').slice(0, 120)
      };
      if (!payload.text.trim()) throw new Error('empty-text');
      var data = await aiPost('/api/ai/enhance', payload, { anonymousOk: true });
      return data;
    },
    /* 题库 AI：自动讲解错题 */
    quizExplain: async function (opts) {
      opts = opts || {};
      var data = await aiPost('/api/ai/quiz-explain', {
        question: String(opts.question || '').slice(0, 500),
        correct: String(opts.correct || '').slice(0, 20),
        userAnswer: String(opts.userAnswer || '').slice(0, 20),
        context: String(opts.context || '').slice(0, 2000)
      }, { anonymousOk: true });
      return data;
    },
    /* 题库 AI：按知识点/薄弱点生成新练习题 */
    quizGenerate: async function (opts) {
      opts = opts || {};
      var data = await aiPost('/api/ai/quiz-generate', {
        topic: String(opts.topic || '').slice(0, 80),
        bank: String(opts.bank || '').slice(0, 40),
        difficulty: ['easy', 'mid', 'hard'].includes(opts.difficulty) ? opts.difficulty : 'mid',
        count: Math.min(8, Math.max(1, Number(opts.count) || 3))
      }, { anonymousOk: true });
      return data;
    },
    /* TTS 语音合成 — 返回播放器 DOM + stop() 方法 */
    speak: function (text, opts) { return ttsSpeak(text, opts); },
    /* 停止当前播放 */
    stopSpeak: function () { if (ttsState.source) { try { ttsState.source.stop(); } catch (e) {} } ttsState.playing = false; ttsState.currentEl = null; },
    /* 给调试用 */
    searchNotes: searchNotes
  };

  /* 页面一加载就把悬浮球挂上（所有页面都能用） */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureChatBox);
  } else {
    ensureChatBox();
  }
  window.addEventListener('fn-langchange', refreshAiText);
})();
