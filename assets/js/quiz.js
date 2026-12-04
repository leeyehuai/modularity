/* =====================================================================
 * 题库与自动测评 —— 前端渲染与判卷（window.FNQuiz）
 * ---------------------------------------------------------------------
 * 功能：
 *   1. 科目卡片总览（每科题数、章节数、错题数）
 *   2. 在线刷题：逐题渲染单选 / 多选 / 判断
 *   3. 提交后自动判卷（Worker 优先，降级为本地比对）→ 即时显示解析
 *   4. 错题本：答错的题自动收集到 localStorage，支持「只刷错题」模式
 *
 * 判卷策略：
 *   - 有 Worker 且配置了 QUIZ_API  →  POST /api/quiz/grade（标准答案不出前端）
 *   - 否则前端本地比对（demo 模式，题库内置答案）
 * ===================================================================== */
(function () {
  'use strict';

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }

  var LS_WRONG_BASE  = 'fn-quiz-wrong';        // 错题本（按用户隔离）
  var LS_STATS_BASE  = 'fn-quiz-stats';         // 累计练习统计（按用户隔离）
  var LS_RESUME_BASE = 'fn-quiz-resume';        // 中断点（按用户隔离）

  /* 按当前用户隔离 localStorage key — 不同账号互不串数据 */
  function _userKey(base) {
    var name = '';
    try {
      var c = window.FNCommunity;
      if (c && c.currentName) name = c.currentName();
    } catch (e) {}
    if (!name) {
      try { name = localStorage.getItem('fn-name') || ''; } catch (e) {}
    }
    name = String(name || '').trim();
    /* 只给真实登录用户加后缀；游客用同一个 key（游客本来就是本机本地数据） */
    if (!name || name === '游客') return base;
    return base + '_' + name;
  }
  function LS_WRONG()  { return _userKey(LS_WRONG_BASE); }
  function LS_STATS()  { return _userKey(LS_STATS_BASE); }
  function LS_RESUME() { return _userKey(LS_RESUME_BASE); }

  /* ---------------- 工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* 错题本 + 统计 —— 远端优先 / 本地降级
   * 和 profile 同一套策略：
   *   - load: 同步返回 localStorage 缓存，后台异步拉 Worker 覆盖
   *   - save: 先写 localStorage，再异步 PUT 远端
   *   - 登录时自动触发一次 Worker → 本地同步（换设备无缝）
   */
  var _stateCache = null;  // 当前内存中的完整 quizState
  function _readLocalState() {
    try {
      var w = JSON.parse(localStorage.getItem(LS_WRONG()) || '{}');
      var s = JSON.parse(localStorage.getItem(LS_STATS()) || '{}');
      if (typeof w !== 'object' || w === null) w = {};
      if (!s || typeof s.done !== 'number') s = { done: 0, correct: 0, banks: {} };
      if (!s.banks) s.banks = {};
      return { wrong: w, stats: s };
    } catch (e) { return { wrong: {}, stats: { done: 0, correct: 0, banks: {} } }; }
  }
  function _writeLocalState(st) {
    try { localStorage.setItem(LS_WRONG(), JSON.stringify(st.wrong || {})); } catch (e) {}
    try { localStorage.setItem(LS_STATS(), JSON.stringify(st.stats || {})); } catch (e) {}
  }
  function _getApiToken() {
    try {
      var state = window.FN_STATE || null;
      if (state && state.token) return state.token;
      return localStorage.getItem('fn-token') || '';
    } catch (e) { return ''; }
  }
  function _syncFromRemote() {
    // 登录态才拉，静默失败不影响本地
    var token = _getApiToken();
    if (!token || !API_BASE) return;
    fetch(API_BASE.replace(/\/$/, '') + '/api/me/quiz-state', {
      headers: { 'Authorization': 'Bearer ' + token }
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && (d.wrong || d.stats)) {
          _stateCache = { wrong: d.wrong || {}, stats: d.stats || { done: 0, correct: 0, banks: {} } };
          _writeLocalState(_stateCache);
        }
      }).catch(function () {});
  }
  function _syncToRemote(st) {
    var token = _getApiToken();
    if (!token || !API_BASE) return;
    // 节流：每次保存不触发即时 PUT，攒 2 秒再统一发一次（session 结束/页面卸载再 flush 一次）
    if (_syncTimer) clearTimeout(_syncTimer);
    _syncTimer = setTimeout(function () {
      fetch(API_BASE.replace(/\/$/, '') + '/api/me/quiz-state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify(st)
      }).catch(function () {});
      _syncTimer = null;
    }, 2000);
  }
  var _syncTimer = null;

  /* 对外四个接口（签名不变，内部走 cache + 远端） */
  function loadWrong() {
    if (!_stateCache) { _stateCache = _readLocalState(); _syncFromRemote(); }
    return _stateCache.wrong || {};
  }
  function saveWrong(o) {
    if (!_stateCache) _stateCache = _readLocalState();
    _stateCache.wrong = o || {};
    _writeLocalState(_stateCache);
    _syncToRemote(_stateCache);
  }
  function clearWrong() {
    if (!_stateCache) _stateCache = _readLocalState();
    _stateCache.wrong = {};
    _writeLocalState(_stateCache);
    _syncToRemote(_stateCache);
  }
  function loadStats() {
    if (!_stateCache) { _stateCache = _readLocalState(); _syncFromRemote(); }
    var s = _stateCache.stats || { done: 0, correct: 0, banks: {} };
    if (typeof s.done !== 'number') s = { done: 0, correct: 0, banks: {} };
    if (!s.banks) s.banks = {};
    return s;
  }
  function saveStats(o) {
    if (!_stateCache) _stateCache = _readLocalState();
    _stateCache.stats = o || {};
    _writeLocalState(_stateCache);
    _syncToRemote(_stateCache);
  }

  /* 页面卸载时 flush 一次同步队列，避免攒了 2 秒还没发 */
  if (!window.__quizBeforeUnloadHookInstalled) {
    window.addEventListener('beforeunload', function () {
      if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
      if (_stateCache) _syncToRemote(_stateCache);
    });
    window.__quizBeforeUnloadHookInstalled = true;
  }

  function allQuestions() {
    var out = [];
    (window.QUIZ_BANKS || []).forEach(function (b) {
      (b.questions || []).forEach(function (q) { out.push(q); });
    });
    return out;
  }
  function findQ(qid) {
    for (var i = 0; i < allQuestions().length; i++) if (allQuestions()[i].id === qid) return allQuestions()[i];
    return null;
  }

  /* 本地判卷（降级用）：多选需完全一致才判对 */
  function localGrade(q, picked) {
    var a = (q.answer || []).slice().sort().join(',');
    var p = (picked || []).slice().sort().join(',');
    return a !== '' && a === p;
  }

  /* Worker 判卷：失败时静默降级到本地判卷 */
  var API_BASE = window.FN_API_BASE || 'https://notes-api.3229573185.workers.dev';
  function gradeViaWorker(payload) {
    var url = API_BASE.replace(/\/$/, '');
    if (!window.fetch) return Promise.resolve(null);
    return fetch(url + '/api/quiz/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return (d && Array.isArray(d.results)) ? d : null; })
      .catch(function () { return null; });
  }

  /* ---------------- 状态 ---------------- */
  var LS_RESUME_BASE = 'fn-quiz-resume';   /* 持久化中断点（按用户隔离） */
  var session = null;
  /* session = {
   *   bankId: 'circuit' | 'wrong' | 'all',
   *   list: [q, …],           // 本次刷题题目
   *   picks: { [qid]: [字母…] },
   *   results: { [qid]: bool|null },
   *   idx: 0
   * } */

  /* ---------- Session 持久化 ----------
   * 把中断点（bankId + 已答过的题 id + 当前 idx）存 localStorage，
   * 下次 startSession 时自动恢复到"上次做到第几题的下一题"。
   * 只对 bank 级（非 wrong / 非 all）持久化——错题本 / 全部题目是动态过滤的。
   */
  function persistSession() {
    if (!session || !session.bankId) return;
    if (session.bankId === 'wrong' || session.bankId === 'all') return;
    try {
      var doneQids = session.list.slice(0, session.idx).map(function (q) { return q.id; });
      /* 当前正在作答但已提交判卷的题也算作 done（results 里有它 = 已提交） */
      if (session.idx < session.list.length && session.results[session.list[session.idx].id] != null) {
        doneQids.push(session.list[session.idx].id);
      }
      var payload = {
        bankId: session.bankId,
        idx: session.idx,   /* 下一题的索引（idx++ 会在点击"下一题"时发生） */
        total: session.list.length,
        doneQids: doneQids,
        at: Date.now()
      };
      localStorage.setItem(LS_RESUME(), JSON.stringify(payload));
    } catch (e) {}
  }
  function clearPersistedSession() {
    try { localStorage.removeItem(LS_RESUME()); } catch (e) {}
  }
  function loadPersistedSession() {
    try {
      var raw = localStorage.getItem(LS_RESUME());
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || !p.bankId || typeof p.idx !== 'number') return null;
      return p;
    } catch (e) { return null; }
  }

  function typeLabel(tp) {
    return tp === 'single' ? t('quiz.typeSingle') : (tp === 'multi' ? t('quiz.typeMulti') : t('quiz.typeJudge'));
  }

  var DIFF_KEY = { '基础': 'quiz.diffBasic', '中等': 'quiz.diffMedium', '稍难': 'quiz.diffHard' };
  function diffLabel(d) {
    d = d || '基础';
    var cls = d === '稍难' ? 'hard' : (d === '中等' ? 'medium' : 'basic');
    return '<span class="quiz-diff ' + cls + '">' + esc(t(DIFF_KEY[d] || 'quiz.diffBasic')) + '</span>';
  }

  /* 题库科目名称 / 简介的英文映射（题目内容保持原样） */
  var BANK_EN = {
    circuit: { name: 'Circuits', desc: 'Circuit theorems, sinusoidal steady state and transient analysis (exam focus)' },
    motor: { name: 'Electric Machines', desc: 'Transformers, induction machines and synchronous machines' },
    sensor: { name: 'Sensors & Measurement', desc: 'Resistive, capacitive and piezoelectric sensors with signal conditioning' },
    pe: { name: 'Power Electronics', desc: 'Rectifiers, inverters, DC-DC converters and thyristor triggering' },
    math1: { name: 'Math I (Postgraduate)', desc: 'Calculus + linear algebra + probability and statistics (high-frequency exam points)' },
    math2: { name: 'Math II (Postgraduate)', desc: 'Calculus (no probability) + linear algebra, with heavier computation' },
    eng1: { name: 'English I (Postgraduate)', desc: 'Cloze and long-sentence grammar high-frequency points' },
    eng2: { name: 'English II (Postgraduate)', desc: 'Cloze collocations, business / daily vocabulary and non-finite verbs' }
  };
  function bankName(b) {
    return (window.FNI18N && window.FNI18N.isEn() && BANK_EN[b.id]) ? BANK_EN[b.id].name : b.name;
  }
  function bankDesc(b) {
    return (window.FNI18N && window.FNI18N.isEn() && BANK_EN[b.id]) ? BANK_EN[b.id].desc : b.desc;
  }

  /* 科目 → Lucide 图标映射（覆盖 quiz-data.js 里的字符 icon） */
  var BANK_ICONS = {
    'circuit': 'zap',
    'power-electronics': 'plug',
    'power-system': 'radio-tower',
    'sensor': 'gauge',
    'plc': 'cog',
    'electric-motor': 'settings',
    'math1': 'sigma',
    'english': 'languages'
  };
  var BANK_COLOR = {
    'circuit': 'var(--major-gongke)',
    'power-electronics': 'var(--major-gongke)',
    'power-system': 'var(--major-gongke)',
    'sensor': 'var(--major-gongke)',
    'plc': 'var(--major-gongke)',
    'electric-motor': 'var(--major-gongke)',
    'math1': 'var(--major-shuxue)',
    'english': 'var(--major-yingyu)'
  };

  /* =====================================================================
   * 总览页
   * ===================================================================== */
  function renderHome(view) {
    var isLoggedIn = !!_getApiToken();
    var wrong = loadWrong();
    var stats = loadStats();
    var totalQ = allQuestions().length;
    var totalWrong = Object.keys(wrong).length;
    var acc = stats.done > 0 ? Math.round(stats.correct * 100 / stats.done) : 0;
    var pctDone = totalQ > 0 ? Math.round(stats.done * 100 / totalQ) : 0;
    var wrongTone = totalWrong > 0 ? ' tone-danger' : '';
    var pulse = totalWrong > 0 ? '<span class="qb-pulse"></span>' : '';

    /* Hero 基础部分永远显示；进度/统计只给登录用户 */
    var progressHtml = '';
    var statsHtml = '';
    if (isLoggedIn) {
      progressHtml =
        '  <div class="quiz-progress">' +
        '    <div class="quiz-progress-label"><span>' + t('quiz.progressDone') + '</span><b>' + (stats.done || 0) + ' / ' + totalQ + '</b></div>' +
        '    <div class="quiz-progress-bar"><div style="width:' + pctDone + '%"></div></div>' +
        '  </div>';
      statsHtml =
        '  <div class="quiz-hero-stats">' +
        '    <div class="qs-card"><i data-lucide="file-text"></i><div><b>' + totalQ + '</b><span>' + t('quiz.unitQ') + '</span></div></div>' +
        '    <div class="qs-card"><i data-lucide="layers"></i><div><b>' + (window.QUIZ_BANKS || []).length + '</b><span>' + t('quiz.unitBank') + '</span></div></div>' +
        '    <div class="qs-card' + wrongTone + '"><i data-lucide="alert-triangle"></i><div><b>' + totalWrong + '</b><span>' + t('quiz.unitWrong') + '</span></div>' + pulse + '</div>' +
        '    <div class="qs-card qs-acc"><i data-lucide="trending-up"></i><div><b>' + acc + '%</b><span>' + t('quiz.acc') + '</span></div></div>' +
        '  </div>';
    }

    var html = '<div class="quiz-page">' +
      '<div class="quiz-hero">' +
      '  <span class="quiz-eyebrow"><i data-lucide="clipboard-list"></i>' + t('quiz.eyebrow') + '</span>' +
      '  <h1>' + t('quiz.title') + '</h1>' +
      '  <p class="quiz-sub">' + t('quiz.sub') + '</p>' +
      progressHtml +
      statsHtml +
      '</div>';

    /* 科目卡片：永远显示，刷题入口保留；但进度条/正确率/错题数只给登录用户 */
    var resumeInfo = loadPersistedSession();   /* 只加载一次，首页共享 */
    html += '<div class="quiz-bank-grid">';
    (window.QUIZ_BANKS || []).forEach(function (b) {
      var wrongN = (b.questions || []).filter(function (q) { return wrong[q.id]; }).length;
      var bankStats = stats.banks && stats.banks[b.id] || { done: 0, correct: 0 };
      var bankTotal = (b.questions || []).length;
      var bankPct = bankTotal > 0 ? Math.round(bankStats.done * 100 / bankTotal) : 0;
      var bankAcc = bankStats.done > 0 ? Math.round(bankStats.correct * 100 / bankStats.done) : 0;
      var bankIcon = BANK_ICONS[b.id] || 'book-open';
      var bankTone = BANK_COLOR[b.id] || 'var(--bg-soft)';

      /* 恢复点 / 状态角标 —— 只给登录用户 */
      var resumeBadge = '';
      var statusBadge = '';
      var progressBar = '';
      var extraMeta = '';

      if (isLoggedIn) {
        if (resumeInfo && resumeInfo.bankId === b.id && resumeInfo.idx > 0 && resumeInfo.idx < bankTotal) {
          resumeBadge = '<span class="qb-resume" data-bank="' + esc(b.id) + '">' +
            '<i data-lucide="play-circle"></i> ' + t('quiz.resumeProgress', { n: resumeInfo.idx + 1, total: bankTotal }) +
            '</span>';
        }
        statusBadge = bankPct >= 100 ? '<span class="qb-badge qb-done"><i data-lucide="check"></i></span>'
          : bankPct > 0 ? '<span class="qb-badge qb-doing"></span>'
          : '<span class="qb-badge qb-idle"></span>';
        progressBar = '<div class="qb-progress"><div style="width:' + bankPct + '%"></div></div>';
        extraMeta =
          '<span class="qb-acc"><i data-lucide="target"></i> ' + bankAcc + '%</span>' +
          (wrongN ? '<span class="qb-wrong"><i data-lucide="x-circle"></i> ' + wrongN + '</span>' : '');
      }

      html += '<button class="quiz-bank-card' + (resumeBadge ? ' qb-has-resume' : '') + '" type="button" data-bank="' + esc(b.id) + '">' +
        statusBadge +
        resumeBadge +
        '<div class="qb-ic-wrap" style="background:' + bankTone + '"><i data-lucide="' + bankIcon + '"></i></div>' +
        '<b>' + esc(bankName(b)) + '</b>' +
        '<p>' + esc(bankDesc(b)) + '</p>' +
        '<div class="qb-meta"><span><b>' + (b.questions || []).length + '</b> ' + t('quiz.unitQ') + '</span>' +
        extraMeta +
        '</div>' +
        progressBar +
        '</button>';
    });
    html += '</div>';

    /* 错题本入口 —— 只给登录用户 */
    if (isLoggedIn) {
      html += '<div class="quiz-wrong-band">';
      if (totalWrong > 0) {
        html += '<div class="qw-info"><b>' + t('quiz.wrongBook') + '</b><span>' + t('quiz.wrongPending', { n: totalWrong }) + '</span></div>' +
          '<div class="qw-actions">' +
          '<button class="btn ghost" type="button" id="quizWrongClear">' + t('quiz.clearWrong') + '</button>' +
          '<button class="btn primary" type="button" id="quizWrongStart">' + t('quiz.onlyWrong') + '</button>' +
          '</div>';
      } else {
        html += '<div class="qw-empty"><img class="empty-art small" src="assets/images/empty/empty-wrong.jpg" alt=""><div><b>' + t('quiz.wrongBook') + '</b><span>' + t('quiz.noWrong') + '</span></div></div>';
      }
      html += '</div>';  /* 关闭 quiz-wrong-band */
    }

    view.innerHTML = html;

    /* Lucide 注入 */
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: view }); } catch (e) {}
    }

    /* 绑定科目卡片 → 进入刷题 */
    $all('[data-bank]', view).forEach(function (card) {
      card.addEventListener('click', function () {
        startSession(card.getAttribute('data-bank'), false);
      });
    });
    var wBtn = $('#quizWrongStart', view);
    if (wBtn) wBtn.addEventListener('click', function () { startSession('wrong', true); });
    var cBtn = $('#quizWrongClear', view);
    if (cBtn) cBtn.addEventListener('click', function () {
      if (!window.confirm(t('quiz.confirmClear'))) return;
      clearWrong();
      renderHome(view);
    });

    document.title = t('quiz.docTitle');
    window.scrollTo(0, 0);
  }

  /* =====================================================================
   * 开始一次刷题会话
   * ===================================================================== */
  function startSession(bankId, onlyWrong, forceRestart) {
    var list;
    if (bankId === 'wrong') {
      var wrong = loadWrong();
      list = allQuestions().filter(function (q) { return wrong[q.id]; });
      if (!list.length) { alert(t('quiz.wrongEmpty')); return; }
      clearPersistedSession();
    } else {
      var bank = (window.QUIZ_BANKS || []).filter(function (b) { return b.id === bankId; })[0];
      list = bank ? (bank.questions || []).slice() : [];
    }
    if (!list.length) { alert(t('quiz.bankEmpty')); return; }

    /* ---------- 恢复中断点 ----------
     * 同 bank 且 forceRestart=false 时：idx 跳到上次做到的位置
     */
    var resume = (forceRestart || bankId === 'wrong') ? null : loadPersistedSession();
    var idx = 0, picks = {}, results = {};
    if (resume && resume.bankId === bankId && resume.idx > 0 && resume.idx < list.length) {
      idx = resume.idx;
    }

    session = { bankId: bankId, list: list, picks: picks, results: results, idx: idx };

    /* 恢复点已经 >= 总题数 —— 全做完了，清掉记录直接出成绩单 */
    if (resume && idx >= list.length) {
      clearPersistedSession();
      session.idx = list.length;
    }

    renderQuestion();
  }

  /* =====================================================================
   * 逐题渲染
   * ===================================================================== */
  function renderQuestion() {
    var view = document.getElementById('view');
    var s = session;
    if (!s) { renderHome(view); return; }

    /* 全部作答完毕 → 出成绩单 */
    if (s.idx >= s.list.length) return renderResult(view);

    var q = s.list[s.idx];
    var picked = s.picks[q.id] || [];
    var done = s.results[q.id] != null;

    var optsHtml = '';
    if (q.type === 'judge') {
      optsHtml =
        '<label class="quiz-opt' + (picked.indexOf('T') !== -1 ? ' picked' : '') + '">' +
        '<input type="radio" name="opt-' + esc(q.id) + '" value="T"' + (picked.indexOf('T') !== -1 ? ' checked' : '') + '> ' +
        '<span class="opt-tag">√</span> ' + t('quiz.true') + '</label>' +
        '<label class="quiz-opt' + (picked.indexOf('F') !== -1 ? ' picked' : '') + '">' +
        '<input type="radio" name="opt-' + esc(q.id) + '" value="F"' + (picked.indexOf('F') !== -1 ? ' checked' : '') + '> ' +
        '<span class="opt-tag">×</span> ' + t('quiz.false') + '</label>';
    } else {
      var isMulti = q.type === 'multi';
      optsHtml = (q.options || []).map(function (op, i) {
        var letter = String.fromCharCode(65 + i);
        var on = picked.indexOf(letter) !== -1;
        return '<label class="quiz-opt' + (on ? ' picked' : '') + '">' +
          '<input type="' + (isMulti ? 'checkbox' : 'radio') + '" name="opt-' + esc(q.id) + '" value="' + letter + '"' + (on ? ' checked' : '') + '>' +
          '<span class="opt-tag">' + letter + '</span> ' + esc(op.replace(/^[A-D][.、]\s*/, '')) +
          '</label>';
      }).join('');
    }

    /* 判卷后显示解析 */
    var ansHtml = '';
    if (done) {
      var ok = s.results[q.id];
      ansHtml =
        '<div class="quiz-analysis ' + (ok ? 'ok' : 'bad') + '">' +
        '<b>' + (ok ? t('quiz.correct') : t('quiz.incorrect')) + '</b>' +
        '<p><b>' + t('quiz.answer') + '</b>' + (q.answer || []).join(t('quiz.sep')) + '</p>' +
        '<p><b>' + t('quiz.analysis') + '</b>' + esc(q.analysis || t('quiz.noAnalysis')) + '</p>' +
        (window.FNAI ?
          '<button type="button" class="quiz-ai-btn" data-ai-explain="' + esc(q.id) + '">' +
          '<span class="ai-sparkle">✨</span>' + t('quiz.aiExplain') +
          '</button>' : '') +
        '</div>';
    }

    /* 进度 grid —— 每道题一格，可点击跳转
       状态：done+correct→绿 / done+wrong→红 / current→蓝 / 未答→灰 */
    var cellsHtml = '';
    for (var gi = 0; gi < s.list.length; gi++) {
      var gid = s.list[gi].id;
      var gDone = s.results[gid] != null;
      var gCorrect = s.results[gid] === true;
      var gCls = 'qp-cell';
      if (gi === s.idx) gCls += ' qp-current';
      else if (gDone && gCorrect) gCls += ' qp-ok';
      else if (gDone && !gCorrect) gCls += ' qp-err';
      cellsHtml += '<span class="' + gCls + '" data-goto="' + gi + '" title="' + t('quiz.jumpTo', { n: gi + 1 }) + '"></span>';
    }
    /* 定位栏：输入题号直接跳到对应题目 */
    var gridHtml = '<div class="qp-wrap">' +
      '<div class="qp-grid" id="qpGrid">' + cellsHtml + '</div>' +
      '<div class="qp-jump">' +
      '  <input class="qp-jump-input" id="qpJumpInput" type="number" inputmode="numeric" min="1" max="' + s.list.length + '" step="1" value="' + (s.idx + 1) + '" placeholder="' + esc(t('quiz.jumpPlaceholder')) + '" aria-label="' + esc(t('quiz.jumpPlaceholder')) + '">' +
      '  <button class="qp-jump-btn" type="button" id="qpJumpBtn">' + t('quiz.jumpBtn') + '</button>' +
      '</div>' +
      '</div>';

    var html = '<div class="quiz-page quiz-practice">' +
      '<div class="quiz-bar">' +
      '  <button class="quiz-back" type="button" id="quizBack">' + t('quiz.back') + '</button>' +
      '  <span class="quiz-progress-text">' + t('quiz.progress', { i: s.idx + 1, n: s.list.length }) + '</span>' +
      '</div>' +
      gridHtml +
      '<article class="quiz-card">' +
      '  <div class="quiz-tags">' +
      '    <span class="quiz-type">' + typeLabel(q.type) + '</span>' +
      '    ' + diffLabel(q.difficulty) +
      '    <span class="quiz-chapter">' + esc(q.chapter || '') + '</span>' +
      '  </div>' +
      '  <h2 class="quiz-stem">' + esc(q.stem) + '</h2>' +
      '  <div class="quiz-opts">' + optsHtml + '</div>' +
      ansHtml +
      '  <div class="quiz-actions">' +
      (done
        ? '<button class="btn primary" type="button" id="quizNext">' + (s.idx + 1 >= s.list.length ? t('quiz.viewResult') : t('quiz.next')) + '</button>'
        : '<button class="btn ghost" type="button" id="quizSkip">' + t('quiz.skip') + '</button>' +
          '<button class="btn primary" type="button" id="quizSubmit">' + t('quiz.submit') + '</button>') +
      '  </div>' +
      '</article>' +
      '<div class="quiz-discuss" id="quizDiscuss"></div>' +
      '</div>';

    view.innerHTML = html;
    window.scrollTo(0, 0);

    /* 返回 */
    $('#quizBack', view).addEventListener('click', function () { session = null; renderHome(view); });

    /* 选项勾选：单选即时记录；多选勾选即记录 */
    $all('.quiz-opt input', view).forEach(function (inp) {
      inp.addEventListener('change', function () {
        var name = inp.getAttribute('name');
        s.picks[q.id] = $all('input[name="' + name + '"]:checked', view).map(function (c) { return c.value; });
        $all('.quiz-opt', view).forEach(function (lab) {
          var ipt = lab.querySelector('input');
          lab.classList.toggle('picked', ipt.checked);
        });
      });
    });

    /* 提交判卷 */
    var submitBtn = $('#quizSubmit', view);
    if (submitBtn) submitBtn.addEventListener('click', function () { submitQuestion(q, view); });

    /* AI 讲解错题（判卷后显示） */
    var aiExplainBtn = view.querySelector('[data-ai-explain="' + q.id + '"]');
    if (aiExplainBtn && window.FNAI && window.FNAI.quizExplain) {
      aiExplainBtn.addEventListener('click', async function () {
        var btn = this;
        var box = view.querySelector('.quiz-discuss');
        if (btn.disabled) return;
        btn.disabled = true; btn.textContent = t('quiz.aiExplaining');
        box.innerHTML = '<div class="quiz-ai-loading">✨ AI 正在讲解这道题…</div>';
        try {
          var res = await window.FNAI.quizExplain({
            question: q.stem,
            correct: (q.answer || []).join(t('quiz.sep')),
            userAnswer: (s.picks[q.id] || []).join(t('quiz.sep')),
            context: q.analysis || ''
          });
          box.innerHTML = '<div class="quiz-ai-result">' + esc(res.text).replace(/\n/g, '<br>') + '</div>';
        } catch (err) {
          box.innerHTML = '<div class="quiz-ai-err">⚠ ' + (err.message || 'AI 讲解失败').slice(0, 40) + '</div>';
        } finally {
          btn.disabled = false; btn.textContent = t('quiz.aiExplain');
        }
      });
    }

    /* 跳过 */
    var skipBtn = $('#quizSkip', view);
    if (skipBtn) skipBtn.addEventListener('click', function () {
      /* 跳过不写结果、不进错题本，并移除该题已有的错题记录 */
      delete s.picks[q.id];
      removeWrong(q.id);
      s.idx++;
      renderQuestion();
    });

    /* 下一题 */
    var nextBtn = $('#quizNext', view);
    if (nextBtn) nextBtn.addEventListener('click', function () {
      s.idx++;
      renderQuestion();
    });

    /* 进度 grid 点击跳转 —— 直接定位到对应题目，不会重置已答状态 */
    var grid = $('#qpGrid', view);
    if (grid) grid.addEventListener('click', function (ev) {
      var cell = ev.target.closest('[data-goto]');
      if (!cell) return;
      var target = parseInt(cell.getAttribute('data-goto'), 10);
      if (isNaN(target) || target < 0 || target >= s.list.length) return;
      s.idx = target;
      renderQuestion();
    });

    /* 定位栏：输入题号 → 回车 / 点「跳转」定位 */
    var jumpInput = $('#qpJumpInput', view);
    function doJump() {
      if (!jumpInput) return;
      var n = parseInt(jumpInput.value, 10);
      if (isNaN(n) || n < 1 || n > s.list.length) {
        jumpInput.classList.add('qp-jump-invalid');
        jumpInput.focus();
        setTimeout(function () { jumpInput.classList.remove('qp-jump-invalid'); }, 1200);
        return;
      }
      if (n - 1 === s.idx) { jumpInput.blur(); return; }
      s.idx = n - 1;
      renderQuestion();
    }
    var jumpBtn = $('#qpJumpBtn', view);
    if (jumpBtn) jumpBtn.addEventListener('click', doJump);
    if (jumpInput) {
      jumpInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); doJump(); }
      });
    }

    /* 每道题下方的讨论 / 问答区（评论模块共用） */
    var discuss = $('#quizDiscuss', view);
    if (discuss && window.Comments && window.Comments.mount) {
      window.Comments.mount(discuss,
        { quizId: q.id, slug: 'quiz:' + q.id },
        { titleKey: 'cmt.quizTitle', emptyKey: 'cmt.quizEmpty' });
    }
  }

  /* 提交判卷：Worker 优先，降级本地比对 */
  function submitQuestion(q, view) {
    var picked = session.picks[q.id] || [];
    if (!picked.length) { alert(q.type === 'judge' ? t('quiz.needJudge') : t('quiz.needAnswer')); return; }

    submitBtnBusy(true);

    gradeViaWorker({ items: [{ qid: q.id, picked: picked }] }).then(function (remote) {
      var correct;
      if (remote && remote.results && remote.results[0] && !remote.results[0].unknown) {
        correct = !!remote.results[0].correct;
      } else {
        correct = localGrade(q, picked);
      }
      /* 记录结果 + 累计统计 + 错题本 */
      session.results[q.id] = correct;
      var st = loadStats();
      st.done = (st.done || 0) + 1;
      if (correct) st.correct = (st.correct || 0) + 1;
      /* 按 bank 细分统计 —— 科目卡片进度条靠它 */
      if (session && session.bankId && session.bankId !== 'wrong' && session.bankId !== 'all') {
        if (!st.banks) st.banks = {};
        if (!st.banks[session.bankId]) st.banks[session.bankId] = { done: 0, correct: 0 };
        st.banks[session.bankId].done = (st.banks[session.bankId].done || 0) + 1;
        if (correct) st.banks[session.bankId].correct = (st.banks[session.bankId].correct || 0) + 1;
      }
      saveStats(st);
      if (!correct) addWrong(q); else removeWrong(q.id);

      /* 持久化当前 session（中断点）—— 退出再进来从下一题继续 */
      persistSession();

      submitBtnBusy(false);
      renderQuestion();
      /* 顺带把科目卡片进度也刷一下（如果用户是从卡片直接进来的，renderQuestion 不会自动回到首页） */
      var homeView = $('#quizHomeView');
      if (homeView) renderHome(homeView);
    });

    function submitBtnBusy(b) {
      var b2 = $('#quizSubmit', view);
      if (!b2) return;
      b2.disabled = b;
      b2.textContent = b ? t('quiz.grading') : t('quiz.submit');
    }
  }

  function addWrong(q) {
    var w = loadWrong();
    if (!w[q.id]) {
      w[q.id] = { bankId: session ? session.bankId : '', stem: q.stem, at: Date.now() };
      saveWrong(w);
    }
  }
  function removeWrong(qid) {
    var w = loadWrong();
    if (w[qid]) { delete w[qid]; saveWrong(w); }
  }

  /* =====================================================================
   * 成绩单
   * ===================================================================== */
  function renderResult(view) {
    var s = session;
    /* 整份卷子做完 → 清掉中断点，下次从头开始 */
    clearPersistedSession();

    var right = s.list.filter(function (q) { return s.results[q.id] === true; }).length;
    var answered = s.list.filter(function (q) { return s.results[q.id] === true || s.results[q.id] === false; }).length;
    var skipped = s.list.length - answered;
    var pct = answered ? Math.round(right * 100 / answered) : 0;
    var msg = pct >= 90 ? t('quiz.excellent') : (pct >= 60 ? t('quiz.pass') : t('quiz.fail'));

    /* 本次仍错的题 → 已自动进错题本，提示可「只刷错题」 */
    var stillWrong = s.list.filter(function (q) { return s.results[q.id] === false; });

    var html = '<div class="quiz-page quiz-result">' +
      '<div class="result-circle' + (pct >= 60 ? ' pass' : '') + '"><b>' + pct + '%</b></div>' +
      '<h1>' + msg + '</h1>' +
      '<p class="result-detail">' + t('quiz.rightCount', { right: right, answered: answered }) +
      (skipped ? t('quiz.skipped', { n: skipped }) : '') + '</p>' +
      '<div class="result-actions">' +
      '  <button class="btn primary" type="button" id="quizRetry">' + t('quiz.retry') + '</button>' +
      '  <button class="btn ghost" type="button" id="quizHome">' + t('quiz.home') + '</button>' +
      '</div>';

    if (stillWrong.length) {
      html += '<div class="result-wrong-tip">' + t('quiz.wrongTip', { n: stillWrong.length }) + '</div>';
    }
    html += '</div>';

    view.innerHTML = html;
    window.scrollTo(0, 0);

    $('#quizRetry', view).addEventListener('click', function () { startSession(s.bankId, s.bankId === 'wrong'); });
    $('#quizHome', view).addEventListener('click', function () { session = null; renderHome(view); });
  }

  /* 暴露给 app.js 路由 + community.js 登录后调用 */
  window.FNQuiz = {
    mount: function (view) {
      /* 懒加载：进 quiz 页时按科目加载完整题库（4 份并行 ~120KB gzip） */
      if (window.loadAllQuizBanks) {
        window.loadAllQuizBanks().then(function () { renderHome(view); })
          .catch(function (err) {
            console.error('[quiz] 题库加载失败', err);
            renderHome(view);
          });
      } else {
        renderHome(view);
      }
    },
    wrongCount: function () { return Object.keys(loadWrong()).length; },
    /* 登录/换设备后主动拉远端覆盖本地（换设备无缝） */
    syncFromRemote: function () {
      _stateCache = null;  // 清空缓存，下次 load 会先拉 Worker
      _syncFromRemote();
    },
    /* 退出登录时调用 —— 立刻清空内存缓存，防止换账号数据串线 */
    clearCache: function () {
      _stateCache = null;
      if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
    },
    /* 远端同步节流计时器（测试用 / 手动 flush） */
    flushRemoteSync: function () { if (_stateCache) _syncToRemote(_stateCache); }
  };
})();
