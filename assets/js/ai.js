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

  /* 调用 Worker AI 代理 */
  async function aiPost(path, payload) {
    if (!FN || !FN.isLoggedIn()) {
      throw new Error(t('ai.needLogin'));
    }
    var res = await fetch(API_BASE + path, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, FN.authHeaders ? FN.authHeaders() : {}),
      body: JSON.stringify(payload)
    });
    var data;
    try { data = await res.json(); } catch (e) { data = { error: t('ai.badResponse') }; }
    if (!res.ok || data.error) throw new Error(data.error || t('ai.serviceError', { n: res.status }));
    return data;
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

  async function runSummarize(mode, btn) {
    if (!currentPost) return;
    var panel = document.getElementById('aiPanel');
    var tip = document.getElementById('aiBarTip');
    if (!panel) return;

    btn.disabled = true;
    if (tip) tip.textContent = t('ai.thinking');
    panel.hidden = false;
    panel.innerHTML = '<div class="ai-loading">' + t('ai.reading') + '</div>';

    try {
      var data = await aiPost('/api/ai/summarize', {
        title: currentPost.title,
        content: currentPost.content,
        mode: mode
      });
      panel.innerHTML =
        '<div class="ai-panel-head">' +
        '  <span>' + esc(btn.textContent) + '</span>' +
        '  <button type="button" class="ai-close" id="aiClose">' + t('ai.collapse') + '</button>' +
        '</div>' +
        '<div class="ai-body" id="aiBody">' + mdLite(data.text) + '</div>';
      document.getElementById('aiClose').addEventListener('click', function () { panel.hidden = true; });
      renderMath(document.getElementById('aiBody'));
      if (tip) tip.textContent = '';
    } catch (e) {
      panel.innerHTML = '<div class="ai-err">⚠️ ' + esc(e.message) + '</div>';
      if (tip) tip.textContent = '';
    } finally {
      btn.disabled = false;
    }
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

  /* 本地笔记检索：关键词打分（标题 > 标签 > 正文纯文本） */
  function searchNotes(question, topN) {
    var posts = [];
    try {
      /* 合并内置 + 用户本地/远端文章，跟主页口径一致 */
      posts = (window.POSTS || []).slice();
      if (FN) posts = posts.concat(FN.loadPosts() || []);
    } catch (e) {}

    /* 去重 + 清洗 */
    var seen = {};
    var list = [];
    posts.forEach(function (p) {
      if (!p || !p.slug || seen[p.slug]) return;
      seen[p.slug] = true;
      list.push(p);
    });

    var words = question.toLowerCase().split(/[\s\?？，。,.、:：;；!！]+/).filter(function (w) { return w.length >= 2; });
    var scored = list.map(function (p) {
      var text = String(p.content || '').replace(/<[^>]+>/g, ' ');
      var title = String(p.title || '').toLowerCase();
      var tags = (p.tags || []).join(' ').toLowerCase();
      var hay = text.toLowerCase();
      var score = 0;
      words.forEach(function (w) {
        if (title.indexOf(w) !== -1) score += 5;
        if (tags.indexOf(w) !== -1) score += 3;
        var idx = hay.indexOf(w);
        if (idx !== -1) score += 1;
      });
      return { post: p, score: score, hay: hay };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, topN || 5);

    /* 从命中位置附近截一段 text（约 400 字），控制喂给模型的体积 */
    return scored.map(function (x) {
      var wordsHit = words.filter(function (w) { return x.hay.indexOf(w) !== -1; });
      var at = wordsHit.length ? x.hay.indexOf(wordsHit[0]) : 0;
      var start = Math.max(0, at - 200);
      var snippet = x.hay.slice(start, start + 700);
      return { title: x.post.title, text: snippet };
    });
  }

  async function sendChat(override) {
    var input = document.getElementById('aiChatText');
    var question = override || (input ? input.value.trim() : '');
    if (!question) return;
    if (input) input.value = '';

    appendMsg('user', esc(question));
    var sending = document.createElement('div');
    sending.className = 'ai-msg ai-msg-bot ai-loading';
    sending.textContent = t('ai.searching');
    document.getElementById('aiChatMsgs').appendChild(sending);
    scrollChat();

    try {
      var notes = searchNotes(question, 5);
      var data = await aiPost('/api/ai/ask', { question: question, notes: notes });
      sending.remove();
      var src = (data.usedNotes && data.usedNotes.length)
        ? '<div class="ai-src">' + t('ai.sources', { list: data.usedNotes.map(esc).join(t('quiz.sep')) }) + '</div>' : '';
      appendMsg('bot', mdLite(data.text) + src);
    } catch (e) {
      sending.remove();
      appendMsg('bot', '<div class="ai-err">⚠️ ' + esc(e.message) + '</div>');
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
