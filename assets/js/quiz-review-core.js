/* =====================================================================
 * 题库复习闭环 —— 纯逻辑模块（无 DOM，浏览器 / Node 通用）
 * ---------------------------------------------------------------------
 * 职责：
 *   1. quizState 向后兼容归一化（旧错题补 source / review 字段）
 *   2. 遗忘曲线排期：1 / 2 / 4 / 7 / 15 天
 *   3. 到期错题筛选、连续复习打卡计算
 *   4. 错题本 → 可作答题目列表（题库题 + AI/自定义收录题）
 *   5. 考点章节统计聚合（个人中心 / admin 热力图共用）
 *
 * 浏览器挂 window.FNQuizReview；Node 下 module.exports 供单测使用。
 * ===================================================================== */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FNQuizReview = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var DAY = 86400000;
  var REVIEW_DAYS = [1, 2, 4, 7, 15];

  /* 考点唯一键：bankId::chapter */
  function chapterKey(bankId, chapter) {
    return String(bankId || 'custom') + '::' + String(chapter || '未分类');
  }

  /* 日期 key（本地时区 yyyy-mm-dd，避免 UTC 跨天导致连续打卡错位） */
  function dateKey(ts) {
    var d = new Date(ts || Date.now());
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) m = '0' + m;
    if (day.length < 2) day = '0' + day;
    return d.getFullYear() + '-' + m + '-' + day;
  }

  /* 给错题条目补齐 review 排期；旧数据 nextAt = at + 1 天，避免升级后一次性涌入 */
  function scheduleReview(entry, now) {
    now = now || Date.now();
    entry = entry || {};
    if (!entry.source) entry.source = 'quiz';
    if (!entry.chapter) entry.chapter = '未分类';
    if (!entry.review || typeof entry.review !== 'object') {
      entry.review = { stage: 0, nextAt: (Number(entry.at) || now) + DAY, lastAt: 0, reps: 0 };
    } else {
      var r = entry.review;
      if (typeof r.stage !== 'number' || r.stage < 0) r.stage = 0;
      if (typeof r.nextAt !== 'number') r.nextAt = (Number(entry.at) || now) + DAY;
      if (typeof r.lastAt !== 'number') r.lastAt = 0;
      if (typeof r.reps !== 'number') r.reps = 0;
    }
    return entry;
  }

  /* 复习结果推进：答对 → stage+1（到顶则毕业）；答错 → 归零，明天再来 */
  function bumpReview(entry, ok, now) {
    now = now || Date.now();
    scheduleReview(entry, now);
    var r = entry.review;
    if (ok) {
      if (r.stage >= REVIEW_DAYS.length - 1) {
        r.graduated = true;
        r.nextAt = now + REVIEW_DAYS[REVIEW_DAYS.length - 1] * DAY;
      } else {
        r.stage += 1;
        r.nextAt = now + REVIEW_DAYS[r.stage] * DAY;
      }
    } else {
      r.stage = 0;
      r.graduated = false;
      r.nextAt = now + DAY;
    }
    r.lastAt = now;
    r.reps = (r.reps || 0) + 1;
    return entry;
  }

  /* 到期错题（未毕业且 nextAt <= now），按到期时间升序 */
  function dueEntries(wrong, now) {
    now = now || Date.now();
    var out = [];
    Object.keys(wrong || {}).forEach(function (qid) {
      var e = scheduleReview(wrong[qid], now);
      if (!e.review.graduated && e.review.nextAt <= now) out.push({ qid: qid, entry: e });
    });
    out.sort(function (a, b) { return a.entry.review.nextAt - b.entry.review.nextAt; });
    return out;
  }

  /* 连续复习打卡天数：今天有记录则从今天往回数，否则从昨天往回数 */
  function reviewStreak(reviewDays, now) {
    now = now || Date.now();
    reviewDays = reviewDays || {};
    var cur = new Date(now); cur.setHours(0, 0, 0, 0);
    var startOffset = reviewDays[dateKey(cur)] ? 0 : 1;
    var streak = 0;
    for (var i = startOffset; i < 400; i++) {
      var d = new Date(cur); d.setDate(cur.getDate() - i);
      if (reviewDays[dateKey(d)]) streak++;
      else break;
    }
    return streak;
  }

  /* 记录一次复习打卡（供 quiz.js 在复习会话中调用） */
  function markReviewDay(reviewDays, now) {
    now = now || Date.now();
    reviewDays = reviewDays || {};
    var k = dateKey(now);
    reviewDays[k] = (reviewDays[k] || 0) + 1;
    /* 只保留最近 90 天 */
    Object.keys(reviewDays).forEach(function (d) {
      if (new Date(d).getTime() < now - 90 * DAY) delete reviewDays[d];
    });
    return reviewDays;
  }

  /* 错题本 → 可作答题目列表
     - 题库题：直接用题库里的完整题目
     - AI/自定义收录题：有 options 和 answer 才合成可作答对象
     - 没有选项的纯问答收录不进入刷题列表（只保留在错题列表中） */
  function buildWrongQuestions(wrong, allQuestions) {
    var byId = {};
    (allQuestions || []).forEach(function (q) { byId[q.id] = q; });
    var out = [];
    Object.keys(wrong || {}).forEach(function (qid) {
      var e = scheduleReview(wrong[qid], Date.now());
      var bankQ = byId[qid];
      if (bankQ) {
        var copy = {};
        for (var k in bankQ) if (Object.prototype.hasOwnProperty.call(bankQ, k)) copy[k] = bankQ[k];
        copy._bankId = copy._bankId || e.bankId || '';
        if (!copy.chapter) copy.chapter = e.chapter;
        out.push(copy);
        return;
      }
      if (!Array.isArray(e.options) || !e.options.length || !Array.isArray(e.answer) || !e.answer.length) return;
      out.push({
        id: qid,
        type: e.type === 'multi' || e.type === 'judge' ? e.type : 'single',
        difficulty: e.difficulty || '基础',
        chapter: e.chapter || '未分类',
        stem: e.stem || '',
        options: e.options,
        answer: e.answer,
        analysis: e.analysis || '',
        _custom: true,
        _bankId: e.bankId || ''
      });
    });
    return out;
  }

  /* 考点统计聚合：[{bankId, done, correct, wrong, acc, chapters:[...]}] */
  function aggregateChapters(stats) {
    var chapters = (stats && stats.chapters) || {};
    var groups = {};
    Object.keys(chapters).forEach(function (key) {
      var c = chapters[key] || {};
      var idx = key.indexOf('::');
      var bankId = idx === -1 ? 'custom' : key.slice(0, idx);
      var chapter = idx === -1 ? key : key.slice(idx + 2);
      if (!groups[bankId]) groups[bankId] = { bankId: bankId, chapters: [], done: 0, correct: 0, wrong: 0 };
      var g = groups[bankId];
      var done = Number(c.d) || 0;
      var correct = Number(c.c) || 0;
      var wrong = Number(c.w) || 0;
      g.chapters.push({
        chapter: chapter, done: done, correct: correct, wrong: wrong,
        acc: done > 0 ? Math.round(correct * 100 / done) : 0
      });
      g.done += done; g.correct += correct; g.wrong += wrong;
    });
    return Object.keys(groups).map(function (k) {
      var g = groups[k];
      g.acc = g.done > 0 ? Math.round(g.correct * 100 / g.done) : 0;
      g.chapters.sort(function (a, b) { return String(a.chapter).localeCompare(String(b.chapter), 'zh-CN'); });
      return g;
    }).sort(function (a, b) { return b.wrong - a.wrong || b.done - a.done; });
  }

  /* 变式题缓存 key（quiz.js 会再拼用户后缀实现账号隔离） */
  function variantCacheKey(qid) {
    return 'fn-quiz-variant_' + String(qid || '');
  }

  /* quizState 归一化：补齐所有新增字段，保证旧数据可安全读写 */
  function normalizeState(state) {
    state = state || {};
    var wrong = state.wrong;
    if (!wrong || typeof wrong !== 'object' || Array.isArray(wrong)) wrong = {};
    Object.keys(wrong).forEach(function (qid) {
      if (!wrong[qid] || typeof wrong[qid] !== 'object') delete wrong[qid];
      else scheduleReview(wrong[qid], Date.now());
    });
    var wrongRemoved = state.wrongRemoved;
    if (!wrongRemoved || typeof wrongRemoved !== 'object' || Array.isArray(wrongRemoved)) wrongRemoved = {};
    Object.keys(wrongRemoved).forEach(function (qid) {
      var at = Math.max(0, Number(wrongRemoved[qid]) || 0);
      if (at) wrongRemoved[qid] = at; else delete wrongRemoved[qid];
    });
    var stats = state.stats;
    if (!stats || typeof stats !== 'object' || Array.isArray(stats)) stats = {};
    if (typeof stats.done !== 'number') stats.done = 0;
    if (typeof stats.correct !== 'number') stats.correct = 0;
    if (!stats.banks || typeof stats.banks !== 'object' || Array.isArray(stats.banks)) stats.banks = {};
    if (!stats.chapters || typeof stats.chapters !== 'object' || Array.isArray(stats.chapters)) stats.chapters = {};
    if (!stats.reviewDays || typeof stats.reviewDays !== 'object' || Array.isArray(stats.reviewDays)) stats.reviewDays = {};
    var resume = state.resume;
    if (!resume || typeof resume !== 'object' || Array.isArray(resume)) resume = null;
    return { wrong: wrong, wrongRemoved: wrongRemoved, stats: stats, resume: resume };
  }

  function cloneJson(v) {
    try { return JSON.parse(JSON.stringify(v || {})); } catch (e) { return {}; }
  }
  function wrongTime(entry) {
    entry = entry || {};
    var review = entry.review || {};
    return Math.max(Number(entry.updatedAt) || 0, Number(review.lastAt) || 0, Number(entry.at) || 0);
  }
  function mergeNumberMap(a, b, fields) {
    var out = cloneJson(a);
    Object.keys(b || {}).forEach(function (k) {
      if (!out[k] || typeof out[k] !== 'object') out[k] = {};
      fields.forEach(function (f) {
        out[k][f] = Math.max(Number(out[k][f]) || 0, Number(b[k] && b[k][f]) || 0);
      });
    });
    return out;
  }
  function mergeStats(a, b) {
    a = a || {}; b = b || {};
    var out = cloneJson(a);
    Object.keys(b).forEach(function (k) { if (out[k] === undefined) out[k] = cloneJson(b[k]); });
    out.done = Math.max(Number(a.done) || 0, Number(b.done) || 0);
    out.correct = Math.max(Number(a.correct) || 0, Number(b.correct) || 0);
    out.banks = mergeNumberMap(a.banks, b.banks, ['done', 'correct']);
    out.chapters = mergeNumberMap(a.chapters, b.chapters, ['d', 'c', 'w']);
    out.reviewDays = {};
    Object.keys(a.reviewDays || {}).forEach(function (d) { out.reviewDays[d] = Number(a.reviewDays[d]) || 0; });
    Object.keys(b.reviewDays || {}).forEach(function (d) {
      out.reviewDays[d] = Math.max(Number(out.reviewDays[d]) || 0, Number(b.reviewDays[d]) || 0);
    });
    return out;
  }

  /* 多设备合并：错题按更新时间，删除按 tombstone，统计取不退步值，位置取最新。 */
  function mergeState(local, remote) {
    var A = normalizeState(cloneJson(local));
    var B = normalizeState(cloneJson(remote));
    var removed = {};
    Object.keys(A.wrongRemoved).concat(Object.keys(B.wrongRemoved)).forEach(function (qid) {
      removed[qid] = Math.max(Number(removed[qid]) || 0, Number(A.wrongRemoved[qid]) || 0, Number(B.wrongRemoved[qid]) || 0);
    });
    var wrong = {};
    Object.keys(A.wrong).concat(Object.keys(B.wrong)).forEach(function (qid) {
      if (wrong[qid]) return;
      var a = A.wrong[qid], b = B.wrong[qid];
      var picked = !a ? b : (!b ? a : (wrongTime(b) >= wrongTime(a) ? b : a));
      if (!picked || ((Number(removed[qid]) || 0) > 0 && (Number(removed[qid]) || 0) >= wrongTime(picked))) return;
      wrong[qid] = cloneJson(picked);
    });
    var resume = A.resume;
    if (B.resume && (!resume || (Number(B.resume.at) || 0) >= (Number(resume.at) || 0))) resume = B.resume;
    return normalizeState({
      wrong: wrong,
      wrongRemoved: removed,
      stats: mergeStats(A.stats, B.stats),
      resume: resume ? cloneJson(resume) : null
    });
  }

  return {
    DAY: DAY,
    REVIEW_DAYS: REVIEW_DAYS,
    chapterKey: chapterKey,
    dateKey: dateKey,
    scheduleReview: scheduleReview,
    bumpReview: bumpReview,
    dueEntries: dueEntries,
    reviewStreak: reviewStreak,
    markReviewDay: markReviewDay,
    buildWrongQuestions: buildWrongQuestions,
    aggregateChapters: aggregateChapters,
    variantCacheKey: variantCacheKey,
    normalizeState: normalizeState,
    mergeState: mergeState
  };
});
