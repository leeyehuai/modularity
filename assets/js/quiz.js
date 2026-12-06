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
  var LS_REMOVED_BASE = 'fn-quiz-removed';      // 错题删除时间（按用户隔离）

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
  var _stateCache = null;
  var _syncTimer = null;
  var _pulling = null;
  var _pushing = false;
  var _pushingContext = null;
  var _pushPending = false;
  var _remoteSynced = false;
  var _dirty = false;
  function _rv() { return window.FNQuizReview || null; }
  function _normalize(st) {
    var core = _rv();
    return core ? core.normalizeState(st) : st;
  }
  function _merge(local, remote) {
    var core = _rv();
    return core && core.mergeState ? core.mergeState(local, remote) : _normalize(remote);
  }
  function _readLocalState() {
    var w = {}, s = {}, removed = {}, resume = null;
    try { w = JSON.parse(localStorage.getItem(LS_WRONG()) || '{}'); } catch (e) {}
    try { s = JSON.parse(localStorage.getItem(LS_STATS()) || '{}'); } catch (e2) {}
    try { removed = JSON.parse(localStorage.getItem(LS_REMOVED()) || '{}'); } catch (e3) {}
    try { resume = JSON.parse(localStorage.getItem(LS_RESUME()) || 'null'); } catch (e4) {}
    return _normalize({ wrong: w, wrongRemoved: removed, stats: s, resume: resume });
  }
  function _writeLocalState(st) {
    try { localStorage.setItem(LS_WRONG(), JSON.stringify(st.wrong || {})); } catch (e) {}
    try { localStorage.setItem(LS_STATS(), JSON.stringify(st.stats || {})); } catch (e2) {}
    try { localStorage.setItem(LS_REMOVED(), JSON.stringify(st.wrongRemoved || {})); } catch (e3) {}
    try {
      if (st.resume) localStorage.setItem(LS_RESUME(), JSON.stringify(st.resume));
      else localStorage.removeItem(LS_RESUME());
    } catch (e4) {}
  }
  function LS_REMOVED() { return _userKey(LS_REMOVED_BASE); }
  function _context() {
    var c = window.FNCommunity;
    if (c && c.getSyncContext) return c.getSyncContext();
    return { username: c && c.currentName ? c.currentName() : '', token: _getApiToken(), version: 0 };
  }
  function _validContext(ctx) {
    var c = window.FNCommunity;
    return !!ctx && !!ctx.token && (!c || !c.isSyncContext || c.isSyncContext(ctx));
  }
  function _getApiToken() {
    try { return localStorage.getItem('fn-token') || ''; } catch (e) { return ''; }
  }
  function _notifyUpdated() {
    try { window.dispatchEvent(new CustomEvent('fn-quiz-updated')); } catch (e) {}
  }
  function _applyRemote(remote) {
    var local = _stateCache || _readLocalState();
    var merged = _merge(local, remote || {});
    var changed = JSON.stringify(merged) !== JSON.stringify(local);
    _stateCache = merged;
    if (changed) {
      _writeLocalState(merged);
      _notifyUpdated();
    }
    _dirty = JSON.stringify(merged) !== JSON.stringify(_normalize(remote || {}));
    return merged;
  }
  function _syncFromRemote(force) {
    var ctx = _context();
    if (!_validContext(ctx) || !API_BASE || _pulling || (_remoteSynced && !force)) return Promise.resolve(false);
    var task = fetch(API_BASE.replace(/\/$/, '') + '/api/me/quiz-state', {
      headers: { 'Authorization': 'Bearer ' + ctx.token }
    }).then(function (r) {
      if (!r.ok) throw new Error('sync-failed');
      return r.json();
    }).then(function (d) {
      if (!_validContext(ctx)) return false;
      _applyRemote(d || {});
      _remoteSynced = true;
      if (_dirty) _queuePush(true);
      return true;
    }).catch(function () { return false; }).then(function (ok) {
      if (_pulling === task) _pulling = null;
      return ok;
    });
    _pulling = task;
    return task;
  }
  function _queuePush(immediate) {
    var ctx = _context();
    if (!_validContext(ctx) || !API_BASE || !_dirty) return;
    if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
    function run() {
      if (_pushing) { _pushPending = true; return; }
      var runCtx = _context();
      if (!_validContext(runCtx)) return;
      var snapshot = _normalize(_stateCache || _readLocalState());
      _pushing = true;
      _pushingContext = runCtx;
      fetch(API_BASE.replace(/\/$/, '') + '/api/me/quiz-state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + runCtx.token },
        body: JSON.stringify(snapshot),
        keepalive: true
      }).then(function (r) {
        if (!r.ok) throw new Error('sync-failed');
        return r.json();
      }).then(function (d) {
        if (!_validContext(runCtx) || _pushingContext !== runCtx) return;
        if (d && d.merged) _applyRemote(d.merged);
        else _dirty = JSON.stringify(_normalize(_stateCache || _readLocalState())) !== JSON.stringify(snapshot);
        _pushing = false;
        _pushingContext = null;
        if (_pushPending || _dirty) {
          _pushPending = false;
          _queuePush(true);
        }
      }).catch(function () {
        if (!_validContext(runCtx) || _pushingContext !== runCtx) return;
        _dirty = true;
        _pushing = false;
        _pushingContext = null;
      });
    }
    if (immediate) run();
    else _syncTimer = setTimeout(function () { _syncTimer = null; run(); }, 2000);
  }
  function _syncToRemote(st, immediate) {
    if (st && !_stateCache) _stateCache = st;
    _dirty = true;
    _queuePush(!!immediate);
  }

  function loadWrong() {
    if (!_stateCache) { _stateCache = _readLocalState(); _syncFromRemote(false); }
    return _stateCache.wrong || {};
  }
  function saveWrong(o) {
    if (!_stateCache) _stateCache = _readLocalState();
    _stateCache.wrong = o || {};
    _writeLocalState(_stateCache);
    _syncToRemote(_stateCache, false);
  }
  function clearWrong() {
    if (!_stateCache) _stateCache = _readLocalState();
    var now = Date.now();
    if (!_stateCache.wrongRemoved) _stateCache.wrongRemoved = {};
    Object.keys(_stateCache.wrong || {}).forEach(function (qid) { _stateCache.wrongRemoved[qid] = now; });
    _stateCache.wrong = {};
    _writeLocalState(_stateCache);
    _syncToRemote(_stateCache, false);
  }
  function loadStats() {
    if (!_stateCache) { _stateCache = _readLocalState(); _syncFromRemote(false); }
    return _stateCache.stats || { done: 0, correct: 0, banks: {} };
  }
  function saveStats(o) {
    if (!_stateCache) _stateCache = _readLocalState();
    _stateCache.stats = o || {};
    _writeLocalState(_stateCache);
    _syncToRemote(_stateCache, false);
  }

  window.addEventListener('beforeunload', function () { if (_stateCache) _syncToRemote(_stateCache, true); });
  window.addEventListener('pagehide', function () { if (_stateCache) _syncToRemote(_stateCache, true); });
  window.addEventListener('fn-user-sync-refresh', function () {
    _syncFromRemote(true);
  });
  window.addEventListener('fn-quiz-updated', function () {
    var view = document.getElementById('view');
    if (view && !session && /^#\/quiz(?:\/|$)/.test(location.hash)) renderHome(view);
  });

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

  /* 题目所属科目 id（错题/复习会话里题目可能来自不同 bank） */
  function bankIdOf(qid) {
    var banks = window.QUIZ_BANKS || [];
    for (var i = 0; i < banks.length; i++) {
      var qs = banks[i].questions || [];
      for (var j = 0; j < qs.length; j++) {
        if (qs[j].id === qid) return banks[i].id;
      }
    }
    return '';
  }
  function bankOfId(bankId) {
    var banks = window.QUIZ_BANKS || [];
    for (var i = 0; i < banks.length; i++) if (banks[i].id === bankId) return banks[i];
    return null;
  }

  /* 错题本 / 复习汇总（首页卡片与复习会话共用） */
  function reviewInfo() {
    var core = _rv();
    var wrong = loadWrong();
    var stats = loadStats();
    var now = Date.now();
    var due = core ? core.dueEntries(wrong, now) : [];
    var practice = core ? core.buildWrongQuestions(wrong, allQuestions()) : [];
    var pmap = {};
    practice.forEach(function (q) { pmap[q.id] = true; });
    var duePractice = due.filter(function (x) { return pmap[x.qid]; });
    return {
      wrong: wrong,
      stats: stats,
      due: due,
      duePractice: duePractice,
      practice: practice,
      streak: core ? core.reviewStreak(stats.reviewDays, now) : 0
    };
  }

  /* ---------- 变式题：本地缓存 + 内联渲染 ---------- */
  function loadVariantCache(qid) {
    try {
      var raw = localStorage.getItem(_userKey(_rv() ? _rv().variantCacheKey(qid) : 'fn-quiz-variant_' + qid));
      var arr = raw ? JSON.parse(raw) : null;
      return Array.isArray(arr) ? arr : null;
    } catch (e) { return null; }
  }
  function saveVariantCache(qid, qs) {
    try {
      localStorage.setItem(_userKey(_rv() ? _rv().variantCacheKey(qid) : 'fn-quiz-variant_' + qid), JSON.stringify(qs));
    } catch (e) {}
  }

  function renderVariantCards(box, qs, qid) {
    var html = '<div class="vq-head"><b>' + t('quiz.variantTitle') + '</b>' +
      '<button type="button" class="vq-regen" data-vregen="' + esc(qid) + '">' + t('quiz.variantRegen') + '</button></div>';
    html += '<div class="vq-list">';
    (qs || []).forEach(function (q, i) {
      var opts = '';
      if (q.type === 'judge') {
        opts = '<button type="button" class="vq-opt" data-opt="T">√ ' + t('quiz.true') + '</button>' +
          '<button type="button" class="vq-opt" data-opt="F">× ' + t('quiz.false') + '</button>';
      } else {
        opts = (q.options || []).map(function (op, oi) {
          var letter = String.fromCharCode(65 + oi);
          return '<button type="button" class="vq-opt" data-opt="' + letter + '">' + esc(String(op).replace(/^[A-D][.、]\s*/, '')) + '</button>';
        }).join('');
      }
      html += '<div class="vq-card">' +
        '<div class="vq-stem"><b>' + (i + 1) + '.</b> ' + esc(q.question || '') + '</div>' +
        '<div class="vq-opts">' + opts + '</div>' +
        '<button type="button" class="vq-reveal">' + t('quiz.variantReveal') + '</button>' +
        '<div class="vq-ans" hidden>' +
        '<p><b>' + t('quiz.answer') + '</b>' + esc(q.correct || '') + '</p>' +
        '<p><b>' + t('quiz.analysis') + '</b>' + esc(q.explain || t('quiz.noAnalysis')) + '</p>' +
        '</div></div>';
    });
    html += '</div>';
    box.innerHTML = html;
  }

  function generateVariants(qid, box, force) {
    var core = _rv();
    if (!force) {
      var cached = loadVariantCache(qid);
      if (cached && cached.length) { renderVariantCards(box, cached, qid); return; }
    }
    var entry = loadWrong()[qid] || {};
    var bank = bankOfId(bankIdOf(qid) || entry.bankId);
    if (!window.FNAI || !window.FNAI.quizGenerate) {
      box.innerHTML = '<div class="vq-err">' + t('quiz.variantUnavailable') + '</div>';
      return;
    }
    box.innerHTML = '<div class="vq-loading">✨ ' + t('quiz.variantLoading') + '</div>';
    window.FNAI.quizGenerate({
      topic: entry.chapter || String(entry.stem || '').slice(0, 30),
      bank: bank ? bankName(bank) : '',
      difficulty: 'mid',
      count: 3
    }).then(function (d) {
      var qs = (d && d.questions) || [];
      if (!qs.length) throw new Error(t('quiz.variantFailed'));
      saveVariantCache(qid, qs);
      renderVariantCards(box, qs, qid);
    }).catch(function (err) {
      box.innerHTML = '<div class="vq-err">⚠ ' + esc(err && err.message ? err.message : t('quiz.variantFailed')) + '</div>';
    });
  }

  /* 错题条目在首页列表里的展示信息 */
  function wrongEntryMeta(qid, entry) {
    var bank = bankOfId(bankIdOf(qid) || entry.bankId);
    var practiceable = !!findQ(qid) ||
      (Array.isArray(entry.options) && entry.options.length > 0 &&
       Array.isArray(entry.answer) && entry.answer.length > 0);
    return {
      stem: entry.stem || (findQ(qid) || {}).stem || qid,
      chapter: entry.chapter || (findQ(qid) || {}).chapter || '',
      bankName: bank ? bankName(bank) : '',
      source: entry.source || 'quiz',
      due: practiceable && !!(entry.review && !entry.review.graduated && entry.review.nextAt <= Date.now())
    };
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
    if (session.bankId === 'wrong' || session.bankId === 'review' || session.bankId === 'all') return;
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
      if (!_stateCache) _stateCache = _readLocalState();
      _stateCache.resume = payload;
      _writeLocalState(_stateCache);
      _syncToRemote(_stateCache, false);
    } catch (e) {}
  }
  function clearPersistedSession() {
    if (!_stateCache) _stateCache = _readLocalState();
    if (!_stateCache.resume) return;
    _stateCache.resume = { cleared: true, at: Date.now() };
    _writeLocalState(_stateCache);
    _syncToRemote(_stateCache, false);
  }
  function loadPersistedSession() {
    try {
      var p = _stateCache && _stateCache.resume !== undefined
        ? _stateCache.resume
        : JSON.parse(localStorage.getItem(LS_RESUME()) || 'null');
      if (!p || p.cleared || !p.bankId || typeof p.idx !== 'number') return null;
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
    eng2: { name: 'English II (Postgraduate)', desc: 'Cloze collocations, business / daily vocabulary and non-finite verbs' },
    politics: { name: 'Politics (Postgraduate)', desc: '2027 syllabus-aligned review across all six politics sections' }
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
    'politics': 'landmark',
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
    'politics': 'var(--major-zhengzhi)',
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
      '</div>' +
      '<a class="quiz-entry-banner vocab-entry-banner" href="#/vocab">' +
      '<span class="qeb-icon">Aa</span>' +
      '<span class="qeb-text"><b>' + t('vocab.homeEntry') + '</b><em>' + t('vocab.homeEntryDesc') + '</em></span>' +
      '<span class="qeb-arrow">→</span></a>';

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

    /* 今日复习 + 错题本列表 —— 只给登录用户 */
    if (isLoggedIn) {
      var rvInfo = reviewInfo();
      var dueN = rvInfo.duePractice.length;
      html += '<div class="rv-card">' +
        '<div class="rv-head">' +
        '<b><i data-lucide="repeat"></i>' + t('quiz.reviewTitle') + '</b>' +
        '<span class="rv-streak"><i data-lucide="flame"></i>' + t('quiz.reviewStreak', { n: rvInfo.streak }) + '</span>' +
        '</div>' +
        '<div class="rv-body">' +
        '<div class="rv-num"><b>' + dueN + '</b><span>' + t('quiz.reviewDue') + '</span></div>' +
        '<div class="rv-actions">' +
        (totalWrong ? '<button class="btn ghost" type="button" id="quizWrongToggle">' + t('quiz.wrongBookN', { n: totalWrong }) + '</button>' : '') +
        (dueN ? '<button class="btn primary" type="button" id="quizReviewStart">' + t('quiz.reviewStart') + '</button>' : '') +
        '</div></div>' +
        '<div class="rv-hint">' + (dueN ? t('quiz.reviewHint') : t('quiz.reviewEmpty')) + '</div>';
      if (totalWrong) {
        html += '<div class="wl-list" id="quizWrongList" hidden>' +
          Object.keys(wrong).map(function (qid) {
            var meta = wrongEntryMeta(qid, wrong[qid]);
            return '<div class="wl-item" data-wqid="' + esc(qid) + '">' +
              '<div class="wl-row">' +
              '<span class="wl-stem">' + esc(String(meta.stem).slice(0, 90)) + '</span>' +
              (meta.chapter ? '<span class="wl-chapter">' + esc(meta.chapter) + '</span>' : '') +
              (meta.due ? '<span class="wl-due">' + t('quiz.reviewDueTag') + '</span>' : '') +
              '<button class="wl-variant" type="button" data-variant="' + esc(qid) + '">' + t('quiz.variantGenerate') + '</button>' +
              '</div>' +
              '<div class="vq-box" data-vq="' + esc(qid) + '" hidden></div>' +
              '</div>';
          }).join('') +
          '</div>';
      }
      html += '</div>';
    }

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

    /* 今日复习 */
    var rvBtn = $('#quizReviewStart', view);
    if (rvBtn) rvBtn.addEventListener('click', function () { startSession('review', true); });

    /* 错题本展开 / 收起 */
    var wlToggle = $('#quizWrongToggle', view);
    var wlList = $('#quizWrongList', view);
    if (wlToggle && wlList) {
      wlToggle.addEventListener('click', function () {
        var open = wlList.hidden;
        wlList.hidden = !open;
        wlToggle.classList.toggle('on', open);
      });
    }

    /* 错题列表：生成变式题 / 选项选择 / 显示答案与解析 */
    if (wlList) {
      wlList.addEventListener('click', function (ev) {
        var tgt = ev.target;
        var variantBtn = tgt.closest ? tgt.closest('[data-variant]') : null;
        if (variantBtn) {
          var qid = variantBtn.getAttribute('data-variant');
          var box = wlList.querySelector('[data-vq="' + qid + '"]');
          if (!box) return;
          if (box.hidden) {
            box.hidden = false;
            variantBtn.classList.add('on');
            generateVariants(qid, box, false);
          } else {
            box.hidden = true;
            variantBtn.classList.remove('on');
          }
          return;
        }
        var regen = tgt.closest ? tgt.closest('[data-vregen]') : null;
        if (regen) {
          var rqid = regen.getAttribute('data-vregen');
          var rbox = wlList.querySelector('[data-vq="' + rqid + '"]');
          if (rbox && window.confirm(t('quiz.variantRegenConfirm'))) generateVariants(rqid, rbox, true);
          return;
        }
        var opt = tgt.closest ? tgt.closest('.vq-opt') : null;
        if (opt) {
          var card = opt.closest('.vq-card');
          if (!card) return;
          $all('.vq-opt', card).forEach(function (b) { b.classList.toggle('on', b === opt); });
          return;
        }
        var reveal = tgt.closest ? tgt.closest('.vq-reveal') : null;
        if (reveal) {
          var vc = reveal.closest('.vq-card');
          var ans = vc ? vc.querySelector('.vq-ans') : null;
          if (ans) {
            ans.hidden = !ans.hidden;
            reveal.classList.toggle('on', !ans.hidden);
          }
        }
      });
    }

    document.title = t('quiz.docTitle');
    window.scrollTo(0, 0);
  }

  /* =====================================================================
   * 开始一次刷题会话
   * ===================================================================== */
  function startSession(bankId, onlyWrong, forceRestart) {
    var list;
    if (bankId === 'wrong' || bankId === 'review') {
      var wrong = loadWrong();
      var core = _rv();
      /* 题库题 + AI/自定义收录题（有选项与答案的）都可作答 */
      list = core ? core.buildWrongQuestions(wrong, allQuestions()) : [];
      if (bankId === 'review') {
        var dueMap = {};
        (core ? core.dueEntries(wrong, Date.now()) : []).forEach(function (x) { dueMap[x.qid] = true; });
        list = list.filter(function (q) { return dueMap[q.id]; });
      }
      /* 老数据可能把错题会话 id（wrong/review）写进 bankId，这里按题目反查真实科目 */
      list.forEach(function (q) {
        if (!q._bankId || q._bankId === 'wrong' || q._bankId === 'review' || q._bankId === 'all') {
          q._bankId = bankIdOf(q.id) || '';
        }
      });
      if (!list.length) { alert(bankId === 'review' ? t('quiz.reviewEmptyAlert') : t('quiz.wrongEmpty')); return; }
      clearPersistedSession();
    } else {
      var bank = (window.QUIZ_BANKS || []).filter(function (b) { return b.id === bankId; })[0];
      list = bank ? (bank.questions || []).slice() : [];
    }
    if (!list.length) { alert(t('quiz.bankEmpty')); return; }

    /* ---------- 恢复中断点 ----------
     * 同 bank 且 forceRestart=false 时：idx 跳到上次做到的位置
     */
    var resume = (forceRestart || bankId === 'wrong' || bankId === 'review') ? null : loadPersistedSession();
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
      var inWrong = !!loadWrong()[q.id];
      ansHtml =
        '<div class="quiz-analysis ' + (ok ? 'ok' : 'bad') + '">' +
        '<b>' + (ok ? t('quiz.correct') : t('quiz.incorrect')) + '</b>' +
        '<p><b>' + t('quiz.answer') + '</b>' + (q.answer || []).join(t('quiz.sep')) + '</p>' +
        '<p><b>' + t('quiz.analysis') + '</b>' + esc(q.analysis || t('quiz.noAnalysis')) + '</p>' +
        '<div class="quiz-ai-row">' +
        (window.FNAI ?
          '<button type="button" class="quiz-ai-btn" data-ai-explain="' + esc(q.id) + '">' +
          '<span class="ai-sparkle">✨</span>' + t('quiz.aiExplain') +
          '</button>' : '') +
        '<button type="button" class="quiz-ai-btn quiz-add-wrong' + (inWrong ? ' on' : '') + '" data-add-wrong="' + esc(q.id) + '"' +
        (inWrong ? ' disabled' : '') + '>' +
        (inWrong ? t('quiz.inWrongBook') : t('quiz.addWrong')) +
        '</button>' +
        '</div>' +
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

    /* 一键加入错题本（判卷后） */
    var addWrongBtn = view.querySelector('[data-add-wrong="' + q.id + '"]');
    if (addWrongBtn) addWrongBtn.addEventListener('click', function () {
      if (addWrong(q, 'ai-explain')) renderQuestion();
    });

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

    /* 自定义 / AI 收录题不在 Worker 题库里，直接本地判卷 */
    var isCustom = !!q._custom;
    var gradeTask = isCustom
      ? Promise.resolve(null)
      : gradeViaWorker({ items: [{ qid: q.id, picked: picked }] });
    var gradeContext = _context();

    gradeTask.then(function (remote) {
      var c = window.FNCommunity;
      if (c && c.isSyncContext && !c.isSyncContext(gradeContext)) return;
      var correct;
      if (remote && remote.results && remote.results[0] && !remote.results[0].unknown) {
        correct = !!remote.results[0].correct;
      } else {
        correct = localGrade(q, picked);
      }
      var isReview = session.bankId === 'review';
      var realBank = session.bankId;
      if (realBank === 'wrong' || realBank === 'review' || realBank === 'all') {
        realBank = q._bankId || bankIdOf(q.id) || (loadWrong()[q.id] || {}).bankId || '';
      }

      /* 记录结果 + 累计统计 + 错题本 */
      session.results[q.id] = correct;
      var st = loadStats();
      st.done = (st.done || 0) + 1;
      if (correct) st.correct = (st.correct || 0) + 1;
      /* 按 bank 细分统计 —— 科目卡片进度条靠它 */
      if (session.bankId && session.bankId !== 'wrong' && session.bankId !== 'review' && session.bankId !== 'all') {
        if (!st.banks) st.banks = {};
        if (!st.banks[session.bankId]) st.banks[session.bankId] = { done: 0, correct: 0 };
        st.banks[session.bankId].done = (st.banks[session.bankId].done || 0) + 1;
        if (correct) st.banks[session.bankId].correct = (st.banks[session.bankId].correct || 0) + 1;
      }
      /* 按考点章节累计 —— 个人中心 / admin 热力图靠它 */
      if (q.chapter && window.FNQuizReview) {
        if (!st.chapters) st.chapters = {};
        var ck = window.FNQuizReview.chapterKey(realBank, q.chapter);
        if (!st.chapters[ck]) st.chapters[ck] = { d: 0, c: 0, w: 0 };
        st.chapters[ck].d += 1;
        if (correct) st.chapters[ck].c += 1; else st.chapters[ck].w += 1;
      }
      if (isReview && window.FNQuizReview) {
        st.reviewDays = window.FNQuizReview.markReviewDay(st.reviewDays || {}, Date.now());
      }
      saveStats(st);

      /* 复习会话：推进遗忘曲线；普通会话：答错收录、答对移出 */
      if (isReview) {
        var w = loadWrong();
        var entry = w[q.id];
        if (entry && window.FNQuizReview) {
          var reviewedAt = Date.now();
          window.FNQuizReview.bumpReview(entry, correct, reviewedAt);
          if (entry.review && entry.review.graduated) {
            delete w[q.id];
            if (!_stateCache.wrongRemoved) _stateCache.wrongRemoved = {};
            _stateCache.wrongRemoved[q.id] = reviewedAt;
          }
          saveWrong(w);
        }
      } else if (!correct) {
        addWrong(q);
      } else {
        removeWrong(q.id);
      }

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

  /* 收录错题：label（source）+ 真实考点 + 遗忘曲线排期 */
  function addWrong(q, source) {
    var w = loadWrong();
    if (w[q.id]) return false;
    var bankId = q._bankId || bankIdOf(q.id) ||
      (session && session.bankId !== 'wrong' && session.bankId !== 'review' ? session.bankId : '');
    var entry = {
      bankId: bankId,
      chapter: q.chapter || '',
      stem: String(q.stem || '').slice(0, 400),
      source: source || 'quiz',
      at: Date.now()
    };
    var removedAt = Number(_stateCache.wrongRemoved && _stateCache.wrongRemoved[q.id]) || 0;
    if (removedAt) entry.at = Math.max(entry.at, removedAt + 1);
    if (window.FNQuizReview) window.FNQuizReview.scheduleReview(entry, Date.now());
    w[q.id] = entry;
    if (_stateCache.wrongRemoved) delete _stateCache.wrongRemoved[q.id];
    saveWrong(w);
    return true;
  }

  /* AI 问答 / 划词讲解一键收录（可无选项，作为可回忆的错题笔记） */
  function addFromAI(opts) {
    opts = opts || {};
    var stem = String(opts.stem || '').trim();
    if (!stem) return false;
    var core = _rv();
    var id = 'ai-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    var entry = {
      bankId: String(opts.bankId || '').slice(0, 40),
      chapter: String(opts.chapter || 'AI 问答').slice(0, 60),
      stem: stem.slice(0, 400),
      source: opts.source === 'ai-explain' ? 'ai-explain' : 'ai-ask',
      at: Date.now(),
      type: ['single', 'multi', 'judge'].indexOf(opts.type) !== -1 ? opts.type : 'single',
      options: Array.isArray(opts.options) ? opts.options.slice(0, 4).map(function (x) { return String(x).slice(0, 120); }) : [],
      answer: Array.isArray(opts.answer) ? opts.answer.slice(0, 4) : [],
      analysis: String(opts.analysis || '').slice(0, 300)
    };
    if (core) core.scheduleReview(entry, Date.now());
    var w = loadWrong();
    w[id] = entry;
    saveWrong(w);
    return true;
  }
  function removeWrong(qid) {
    var w = loadWrong();
    if (w[qid]) {
      delete w[qid];
      if (!_stateCache.wrongRemoved) _stateCache.wrongRemoved = {};
      _stateCache.wrongRemoved[qid] = Date.now();
      saveWrong(w);
    }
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
    var isReview = s.bankId === 'review';

    var html = '<div class="quiz-page quiz-result">' +
      '<div class="result-circle' + (pct >= 60 ? ' pass' : '') + '"><b>' + pct + '%</b></div>' +
      '<h1>' + (isReview ? t('quiz.reviewDone') : msg) + '</h1>' +
      '<p class="result-detail">' + t('quiz.rightCount', { right: right, answered: answered }) +
      (skipped ? t('quiz.skipped', { n: skipped }) : '') + '</p>' +
      '<div class="result-actions">' +
      (isReview ? '' : '  <button class="btn primary" type="button" id="quizRetry">' + t('quiz.retry') + '</button>') +
      '  <button class="btn ghost" type="button" id="quizHome">' + t('quiz.home') + '</button>' +
      '</div>';

    if (stillWrong.length) {
      html += '<div class="result-wrong-tip">' + t(isReview ? 'quiz.reviewWrongTip' : 'quiz.wrongTip', { n: stillWrong.length }) + '</div>';
    }
    html += '</div>';

    view.innerHTML = html;
    window.scrollTo(0, 0);

    var retryBtn = $('#quizRetry', view);
    if (retryBtn) retryBtn.addEventListener('click', function () { startSession(s.bankId, s.bankId === 'wrong'); });
    $('#quizHome', view).addEventListener('click', function () { session = null; renderHome(view); });
  }

  /* 考点掌握热力图（个人中心 / 学习统计共用） */
  function heatmapHtml() {
    var core = _rv();
    var groups = core ? core.aggregateChapters(loadStats()) : [];
    if (!groups.length) {
      return '<div class="heat-empty"><i data-lucide="bar-chart-3"></i><p>' + t('quiz.heatEmpty') + '</p></div>';
    }
    return '<div class="heat">' + groups.map(function (g) {
      var bank = bankOfId(g.bankId);
      var name = bank ? bankName(bank) : t('quiz.heatCustom');
      return '<div class="heat-bank">' +
        '<div class="heat-bank-head"><b>' + esc(name) + '</b>' +
        '<span>' + g.acc + '% · ' + g.done + ' ' + t('quiz.unitQ') + '</span></div>' +
        '<div class="heat-cells">' + g.chapters.map(function (c) {
          var lv = c.done === 0 ? 'lv0' : (c.acc >= 80 ? 'lv4' : (c.acc >= 60 ? 'lv3' : (c.acc >= 40 ? 'lv2' : 'lv1')));
          return '<div class="heat-cell ' + lv + '" title="' + esc(c.chapter) + ' · ' + c.acc + '%">' +
            '<span class="hc-name">' + esc(c.chapter) + '</span>' +
            '<span class="hc-acc">' + (c.done ? c.acc + '%' : '—') + '</span>' +
            '</div>';
        }).join('') + '</div></div>';
    }).join('') + '</div>';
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
    /* AI 问答 / 划词讲解一键收录 */
    addFromAI: function (opts) { return addFromAI(opts); },
    /* 今日到期复习题数 / 连续复习天数 */
    dueCount: function () { return reviewInfo().duePractice.length; },
    reviewStreak: function () { return reviewInfo().streak; },
    /* 考点掌握热力图 HTML */
    heatmapHtml: function () { return heatmapHtml(); },
    /* 登录/换设备后合并远端，不丢弃本机尚未推送的状态 */
    syncFromRemote: function (force) {
      _remoteSynced = false;
      if (!_stateCache) _stateCache = _readLocalState();
      return _syncFromRemote(force !== false);
    },
    /* 退出/切号：使旧请求失效，清计时器和本机账号缓存 */
    clearCache: function (previousName, removeLocal) {
      _stateCache = null;
      _remoteSynced = false;
      _pulling = null;
      _pushing = false;
      _pushingContext = null;
      _pushPending = false;
      _dirty = false;
      if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
      if (removeLocal && previousName) {
        [LS_WRONG_BASE, LS_STATS_BASE, LS_RESUME_BASE, LS_REMOVED_BASE].forEach(function (base) {
          try { localStorage.removeItem(base + '_' + previousName); } catch (e) {}
        });
      }
    },
    flushRemoteSync: function () { if (_stateCache) _syncToRemote(_stateCache, true); }
  };
})();
