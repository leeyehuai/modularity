/* =========================================================================
 * 题库复习闭环核心逻辑 —— 零依赖单元测试
 * 覆盖：状态归一化 / 遗忘曲线推进 / 到期筛选 / 连续打卡 / 错题转题目 / 热力聚合
 * 运行：node tests/test_quiz_review.js
 * ========================================================================= */
'use strict';
const assert = require('assert');
const core = require('../assets/js/quiz-review-core.js');

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log('  ✓ ' + name); pass++; }
  catch (e) { console.log('  ✗ ' + name + '  → ' + e.message); fail++; }
}

const DAY = core.DAY;
const NOW = new Date('2026-12-04T10:00:00Z').getTime();

t('normalizeState 给旧错题补齐 source / review / chapters', function () {
  const st = core.normalizeState({
    wrong: { 'circuit-s1': { bankId: 'circuit', stem: '旧题', at: NOW - 10 * DAY } },
    stats: { done: 1, correct: 1 }
  });
  const e = st.wrong['circuit-s1'];
  assert.strictEqual(e.source, 'quiz');
  assert.strictEqual(e.review.stage, 0);
  assert.strictEqual(e.review.nextAt, NOW - 9 * DAY);
  assert.ok(st.stats.chapters && typeof st.stats.chapters === 'object');
  assert.ok(st.stats.reviewDays && typeof st.stats.reviewDays === 'object');
});

t('bumpReview 答对推进到下一档（1→2 天）', function () {
  const e = core.scheduleReview({ at: NOW }, NOW);
  assert.strictEqual(e.review.nextAt, NOW + 1 * DAY);
  core.bumpReview(e, true, NOW);
  assert.strictEqual(e.review.stage, 1);
  assert.strictEqual(e.review.nextAt, NOW + 2 * DAY);
  core.bumpReview(e, true, NOW);
  assert.strictEqual(e.review.stage, 2);
  assert.strictEqual(e.review.nextAt, NOW + 4 * DAY);
});

t('bumpReview 答错归零、明天重来', function () {
  const e = core.scheduleReview({ at: NOW }, NOW);
  core.bumpReview(e, true, NOW);
  core.bumpReview(e, true, NOW);
  core.bumpReview(e, false, NOW);
  assert.strictEqual(e.review.stage, 0);
  assert.strictEqual(e.review.nextAt, NOW + 1 * DAY);
  assert.strictEqual(e.review.graduated, false);
});

t('bumpReview 最后一档答对后毕业', function () {
  const e = core.scheduleReview({ at: NOW }, NOW);
  e.review.stage = 4;
  core.bumpReview(e, true, NOW);
  assert.strictEqual(e.review.graduated, true);
});

t('dueEntries 只返回到期且未毕业的错题', function () {
  const wrong = {
    a: { at: NOW, review: { stage: 0, nextAt: NOW - DAY, lastAt: 0, reps: 0 } },
    b: { at: NOW, review: { stage: 0, nextAt: NOW + DAY, lastAt: 0, reps: 0 } },
    c: { at: NOW, review: { stage: 4, nextAt: NOW - DAY, lastAt: 0, reps: 5, graduated: true } }
  };
  const due = core.dueEntries(wrong, NOW);
  assert.deepStrictEqual(due.map(x => x.qid), ['a']);
});

t('reviewStreak 连续打卡（今天 + 昨天）', function () {
  const today = core.dateKey(NOW);
  const yesterday = core.dateKey(NOW - DAY);
  assert.strictEqual(core.reviewStreak({ [today]: 1, [yesterday]: 1 }, NOW), 2);
  assert.strictEqual(core.reviewStreak({}, NOW), 0);
});

t('markReviewDay 记录并清理 90 天前数据', function () {
  const old = core.dateKey(NOW - 200 * DAY);
  const days = core.markReviewDay({ [old]: 1 }, NOW);
  assert.strictEqual(days[core.dateKey(NOW)], 1);
  assert.strictEqual(days[old], undefined);
});

t('buildWrongQuestions 题库题 + 可作答自定义题，跳过纯问答笔记', function () {
  const bank = [{ id: 'b1', type: 'single', stem: '题库题', options: ['A. 1'], answer: ['A'], chapter: '第一章' }];
  const wrong = {
    b1: { bankId: 'bank', stem: '题库题', at: NOW },
    custom1: { stem: '自定义题', options: ['A. x', 'B. y'], answer: ['B'], chapter: '自定义', at: NOW },
    note1: { stem: 'AI 问答笔记', at: NOW }
  };
  const list = core.buildWrongQuestions(wrong, bank);
  const ids = list.map(q => q.id).sort();
  assert.deepStrictEqual(ids, ['b1', 'custom1']);
  assert.strictEqual(list.find(q => q.id === 'b1')._bankId, 'bank');
  assert.strictEqual(list.find(q => q.id === 'custom1')._custom, true);
});

t('aggregateChapters 按科目聚合正确率', function () {
  const stats = {
    chapters: {
      'circuit::第一章 电路模型': { d: 10, c: 8, w: 2 },
      'circuit::第二章 电阻电路分析': { d: 5, c: 3, w: 2 },
      'math1::高等数学': { d: 4, c: 4, w: 0 }
    }
  };
  const groups = core.aggregateChapters(stats);
  const circuit = groups.find(g => g.bankId === 'circuit');
  assert.strictEqual(circuit.done, 15);
  assert.strictEqual(circuit.correct, 11);
  assert.strictEqual(circuit.acc, 73);
  assert.strictEqual(circuit.chapters.length, 2);
  assert.strictEqual(groups.find(g => g.bankId === 'math1').acc, 100);
});

t('chapterKey / variantCacheKey 稳定', function () {
  assert.strictEqual(core.chapterKey('circuit', '第一章'), 'circuit::第一章');
  assert.strictEqual(core.chapterKey('', ''), 'custom::未分类');
  assert.strictEqual(core.variantCacheKey('abc'), 'fn-quiz-variant_abc');
});

t('mergeState 合并不同设备错题并采用较新的复习记录', function () {
  const local = {
    wrong: { q1: { stem: '本机新版', at: NOW, review: { stage: 2, nextAt: NOW + DAY, lastAt: NOW + 200, reps: 2 } } },
    stats: { done: 2, correct: 1 }
  };
  const remote = {
    wrong: {
      q1: { stem: '云端旧版', at: NOW, review: { stage: 1, nextAt: NOW + DAY, lastAt: NOW + 100, reps: 1 } },
      q2: { stem: '云端新增', at: NOW + 50 }
    },
    stats: { done: 3, correct: 2 }
  };
  const merged = core.mergeState(local, remote);
  assert.strictEqual(merged.wrong.q1.stem, '本机新版');
  assert.strictEqual(merged.wrong.q1.review.stage, 2);
  assert.strictEqual(merged.wrong.q2.stem, '云端新增');
  assert.strictEqual(merged.stats.done, 3);
  assert.strictEqual(merged.stats.correct, 2);
});

t('mergeState 删除标记阻止旧设备复活错题，重新收录可恢复', function () {
  const local = { wrong: {}, wrongRemoved: { q1: NOW + 500 }, stats: {} };
  const remote = { wrong: { q1: { stem: '旧错题', at: NOW } }, stats: {} };
  const merged = core.mergeState(local, remote);
  assert.strictEqual(merged.wrong.q1, undefined);
  assert.strictEqual(merged.wrongRemoved.q1, NOW + 500);
  const readded = core.mergeState(merged, { wrong: { q1: { stem: '重新收录', at: NOW + 600 } }, stats: {} });
  assert.strictEqual(readded.wrong.q1.stem, '重新收录');
});

t('mergeState 统计、章节和复习打卡均不退步', function () {
  const day = core.dateKey(NOW);
  const local = {
    stats: {
      done: 8, correct: 6,
      banks: { circuit: { done: 8, correct: 6 } },
      chapters: { 'circuit::第一章': { d: 8, c: 6, w: 2 } },
      reviewDays: { [day]: 2 }
    }
  };
  const remote = {
    stats: {
      done: 5, correct: 5,
      banks: { circuit: { done: 5, correct: 5 }, math1: { done: 3, correct: 2 } },
      chapters: { 'circuit::第一章': { d: 5, c: 5, w: 0 }, 'math1::高数': { d: 3, c: 2, w: 1 } },
      reviewDays: { [day]: 4 }
    }
  };
  const merged = core.mergeState(local, remote).stats;
  assert.deepStrictEqual(merged.banks.circuit, { done: 8, correct: 6 });
  assert.deepStrictEqual(merged.chapters['circuit::第一章'], { d: 8, c: 6, w: 2 });
  assert.strictEqual(merged.banks.math1.done, 3);
  assert.strictEqual(merged.reviewDays[day], 4);
});

t('mergeState 刷题位置按 at 取最新，清空位置也可同步', function () {
  const a = { resume: { bankId: 'circuit', idx: 4, at: NOW + 100 }, stats: {} };
  const b = { resume: { bankId: 'math1', idx: 7, at: NOW + 200 }, stats: {} };
  assert.strictEqual(core.mergeState(a, b).resume.bankId, 'math1');
  const cleared = { resume: { cleared: true, at: NOW + 300 }, stats: {} };
  const merged = core.mergeState(b, cleared);
  assert.strictEqual(merged.resume.cleared, true);
  assert.strictEqual(merged.resume.at, NOW + 300);
});

t('mergeState 不修改任一端原始状态', function () {
  const local = { wrong: { q1: { stem: 'A', at: NOW } }, stats: { done: 1, correct: 1 } };
  const remote = { wrong: { q2: { stem: 'B', at: NOW } }, stats: { done: 2, correct: 1 } };
  const before = JSON.stringify([local, remote]);
  core.mergeState(local, remote);
  assert.strictEqual(JSON.stringify([local, remote]), before);
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
