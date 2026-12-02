/* =========================================================================
 * AI 加固模块 —— 零依赖单元测试
 * 覆盖：中文 2-gram 检索 / 摘要截断 / 错误人话化 / Worker 限流 / 节流
 * 运行：node tests/test_ai_hardening.js
 * ========================================================================= */

'use strict';
const assert = require('assert');

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log('  ✓ ' + name); pass++; }
  catch (e) { console.log('  ✗ ' + name + '  → ' + e.message); fail++; }
}

/* ---------- 从 ai.js 提取的纯函数副本 ---------- */

/* 人话错误映射（直接抄 HUMAN_ERRORS） */
const HUMAN_ERRORS = {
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
  if (HUMAN_ERRORS[code]) return HUMAN_ERRORS[code];
  if (msg.indexOf('401') !== -1 || msg.indexOf('needLogin') !== -1) return HUMAN_ERRORS.needLogin;
  if (msg.indexOf('429') !== -1 || msg.indexOf('频繁') !== -1 || msg.indexOf('retry') !== -1) {
    if (msg.indexOf('上限') !== -1 || msg.indexOf('今日') !== -1) return HUMAN_ERRORS.dailyLimit;
    return HUMAN_ERRORS.rateLimit;
  }
  if (msg.indexOf('timeout') !== -1 || msg.indexOf('abort') !== -1) return HUMAN_ERRORS.timeout;
  if (msg.indexOf('NetworkError') !== -1 || msg.indexOf('Failed to fetch') !== -1) return HUMAN_ERRORS.offline;
  if (msg.indexOf('503') !== -1 || msg.indexOf('AI 未配置') !== -1) return HUMAN_ERRORS.aiDown;
  if (msg.indexOf('502') !== -1) return HUMAN_ERRORS.aiDown;
  if (msg.indexOf('AI 服务') !== -1) return msg;
  return HUMAN_ERRORS.unknown;
}

/* 中文 2-gram */
function chinese2Grams(s) {
  var grams = [];
  var m = String(s || '').match(/[\u4e00-\u9fa5]{2,}/g) || [];
  m.forEach(function (seg) {
    for (var i = 0; i < seg.length - 1; i++) grams.push(seg.slice(i, i + 2));
  });
  return grams;
}

/* searchNotes — 把 window.POSTS 改成参数传入以便测试 */
function searchNotes(posts, question, topN) {
  var seen = {};
  var list = [];
  (posts || []).forEach(function (p) {
    if (!p || !p.slug || seen[p.slug]) return;
    seen[p.slug] = true;
    list.push(p);
  });

  var engTokens = question.toLowerCase().split(/[\s\?？，。,.、:：;；!！\-_]+/).filter(function (w) { return w.length >= 2; });
  var zhGrams = chinese2Grams(question);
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
  }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, topN || 5);

  return {
    hit: scored.length > 0,
    notes: scored.map(function (x) {
      var tokensHit = tokens.filter(function (w) { return x.hay.indexOf(w) !== -1; });
      var at = tokensHit.length ? x.hay.indexOf(tokensHit[0]) : 0;
      var start = Math.max(0, at - 200);
      return { title: x.post.title, text: x.hay.slice(start, start + 700) };
    })
  };
}

/* 正文截断 */
function compressContent(raw, maxChars) {
  var plain = String(raw || '').replace(/<[^>]+>/g, '\n').replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  maxChars = maxChars || 8000;
  if (plain.length <= maxChars) return plain;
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

/* 节流：模拟 aiPost 的 MIN_GAP_MS 逻辑 */
function makeThrottler(minGapMs) {
  var last = 0;
  return function nowReady() {
    var now = Date.now();
    if (now - last < minGapMs) return false;
    last = now;
    return true;
  };
}

/* Worker rateLimit —— 用内存 Map 模拟（Worker 用 KV，逻辑相同） */
function makeRateLimit(store) {
  store = store || new Map();
  return function rateLimit(key, windowMs, max) {
    var now = Date.now();
    var entry = store.get(key);
    if (!entry || entry.resetAt < now) {
      /* 窗口重置 */
      store.set(key, { count: 1, resetAt: now + windowMs });
      return { ok: true, remaining: max - 1, retryAfter: 0 };
    }
    if (entry.count >= max) {
      var retrySec = Math.ceil((entry.resetAt - now) / 1000);
      return { ok: false, remaining: 0, retryAfter: retrySec };
    }
    entry.count++;
    return { ok: true, remaining: max - entry.count, retryAfter: 0 };
  };
}

/* =========================================================================
 * 测试开始
 * ========================================================================= */

console.log('\n=== AI 加固模块 · 单元测试 ===\n');

/* ---------- 一、humanize 人话错误 ---------- */
console.log('[一] humanize 错误映射');

t('needLogin → 人话', () => {
  var r = humanize({ code: 'needLogin', message: 'HTTP 401' });
  assert.strictEqual(r, '请先登录后使用 AI 助手');
});

t('timeout → 人话', () => {
  var r = humanize({ code: 'timeout', message: 'AbortError' });
  assert.strictEqual(r, 'AI 思考超时，请稍后再试');
});

t('Worker 返回含 429 + 上限 → dailyLimit 优先', () => {
  var r = humanize({ message: 'HTTP 429 今日 AI 使用次数已达上限，请明天再来' });
  assert.strictEqual(r, '今日 AI 使用次数已达上限，明天再来吧');
});

t('Worker 返回中文「AI 服务暂时不可用」直接透传', () => {
  var r = humanize({ message: 'AI 服务暂时不可用，请稍后重试' });
  assert.strictEqual(r, 'AI 服务暂时不可用，请稍后重试');
});

t('完全陌生错误 → 兜底 unknown', () => {
  var r = humanize({ message: 'some weird thing happened XYZ' });
  assert.strictEqual(r, HUMAN_ERRORS.unknown);
});

/* ---------- 二、chinese2Grams ---------- */
console.log('\n[二] chinese2Grams 中文 2-gram 切分');

t('"电力系统" → ["电力","力系","系统"]', () => {
  var g = chinese2Grams('电力系统');
  assert.deepStrictEqual(g, ['电力', '力系', '系统']);
});

t('连续中文块才切，纯英文原样', () => {
  var g = chinese2Grams('TypeScript generics');
  assert.deepStrictEqual(g, []); /* 没有中文块 */
});

t('中英混合只切中文块', () => {
  var g = chinese2Grams('TypeScript 泛型约束怎么写');
  /* 连续中文块 "泛型约束怎么写"（7字）→ 6 个 gram */
  assert.ok(g.length >= 5, '应至少 5 个 gram，实际 ' + g.length);
  assert.ok(g.indexOf('泛型') !== -1);
  assert.ok(g.indexOf('约束') !== -1);
});

t('空字符串 → []', () => {
  assert.deepStrictEqual(chinese2Grams(''), []);
});

t('单个中文字符 → []（长度 < 2）', () => {
  assert.deepStrictEqual(chinese2Grams('电'), []);
});

/* ---------- 三、searchNotes 双轨分词 ---------- */
console.log('\n[三] searchNotes 双轨分词 RAG 检索');

var fixturePosts = [
  { slug: 'ps', title: '电力系统分析考研笔记', tags: ['电力','考研'],
    content: '<p>电力系统的暂态稳定分析是考研重点。</p><p>同步发电机功角特性是电力系统分析核心。</p>' },
  { slug: 'pe', title: '电力电子技术复习提纲', tags: ['电力电子','考研'],
    content: '<p>晶闸管、IGBT、MOSFET 的对比。</p><p>整流电路与逆变电路原理。</p>' },
  { slug: 'ts', title: 'TypeScript 泛型与约束', tags: ['TypeScript','编程'],
    content: '<p>TypeScript 泛型约束的写法。</p><p>extends 关键字用法。</p>' },
  { slug: 'mz', title: '马克思主义哲学', tags: ['政治'],
    content: '<p>辩证唯物主义。</p>' }
];

t('中文问题「电力系统 分析」命中电力系统笔记（2-gram 至少 3 组命中）', () => {
  var sr = searchNotes(fixturePosts, '电力系统 分析怎么考');
  assert.strictEqual(sr.hit, true);
  var slugs = sr.notes.map(function (n) { return n.title; });
  assert.ok(slugs[0].indexOf('电力系统') !== -1, 'Top1 应是电力系统笔记，实际: ' + slugs[0]);
});

t('英文问题「TypeScript generics」命中 TypeScript 笔记', () => {
  var sr = searchNotes(fixturePosts, 'TypeScript generics constraints');
  assert.strictEqual(sr.hit, true);
  assert.ok(sr.notes[0].title.indexOf('TypeScript') !== -1);
});

t('完全不相关问题 → hit:false + notes:[]', () => {
  var sr = searchNotes(fixturePosts, '量子力学和弦理论与现代物理大一统');
  assert.strictEqual(sr.hit, false);
  assert.deepStrictEqual(sr.notes, []);
});

t('标题命中加权（6 分）高于正文（1 分），同一词在标题里得分更高', () => {
  var posts = [
    { slug: 'a', title: '电力系统分析', tags: [], content: '...' },
    { slug: 'b', title: '其他笔记',     tags: [], content: '电力系统的电力系统的电力系统' }
  ];
  var sr = searchNotes(posts, '电力系统');
  assert.ok(sr.notes[0].title.indexOf('电力系统') !== -1, '标题加权应优先，实际 top: ' + sr.notes[0].title);
});

t('空 posts 数组 → hit:false', () => {
  var sr = searchNotes([], '电力系统分析');
  assert.strictEqual(sr.hit, false);
  assert.deepStrictEqual(sr.notes, []);
});

/* ---------- 四、compressContent 截断 ---------- */
console.log('\n[四] compressContent 摘要上下文截断');

t('短原文 (< maxChars) → 原样返回', () => {
  var inp = '<p>电力系统分析是核心。</p><p>暂态稳定最重要。</p>';
  var r = compressContent(inp, 8000);
  assert.ok(r.indexOf('<') === -1, '应去 HTML 标签');
  assert.ok(r.indexOf('电力系统分析') !== -1);
});

t('超长原文 (> maxChars) → 截断 + 提示语', () => {
  var long = '<p>' + '电力系统暂态分析'.repeat(2000) + '</p><p>' + '第二段内容'.repeat(2000) + '</p>';
  var r = compressContent(long, 200);
  assert.ok(r.length <= 300, '截断后不应超 300，实际: ' + r.length);
  assert.ok(r.indexOf('已截断') !== -1, '应有截断提示语');
});

t('HTML 标签被正确剥离', () => {
  var inp = '<h1>标题</h1><p>正文 <strong>加粗</strong> 内容</p><ul><li>列表项</li></ul>';
  var r = compressContent(inp, 8000);
  assert.ok(r.indexOf('<') === -1, '不应残留 HTML 标签: ' + r);
  assert.ok(r.indexOf('标题') !== -1);
  assert.ok(r.indexOf('加粗') !== -1);
  assert.ok(r.indexOf('列表项') !== -1);
});

/* ---------- 五、前端节流 ---------- */
console.log('\n[五] 前端节流（MIN_GAP_MS）');

t('节流器首次 → true', () => {
  var nowReady = makeThrottler(100);
  assert.strictEqual(nowReady(), true);
});

t('节流器连续调用第二次 → false（未到 gap）', () => {
  var nowReady = makeThrottler(5000); /* 5 秒 gap */
  nowReady();
  assert.strictEqual(nowReady(), false);
});

t('节流器 gap 过后 → true', async () => {
  var nowReady = makeThrottler(50);
  nowReady();
  await new Promise(r => setTimeout(r, 80));
  assert.strictEqual(nowReady(), true);
});

/* ---------- 六、Worker 限流 ---------- */
console.log('\n[六] Worker rateLimit（内存 Map 模拟 KV）');

t('首次调用 → ok:true, remaining:max-1', () => {
  var rl = makeRateLimit();
  var r = rl('ai-min:1.2.3.4', 60000, 10);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.remaining, 9);
});

t('连续调用超 max → ok:false, retryAfter > 0', () => {
  var rl = makeRateLimit();
  for (var i = 0; i < 10; i++) rl('ai-min:1.2.3.4', 60000, 10);
  var over = rl('ai-min:1.2.3.4', 60000, 10);
  assert.strictEqual(over.ok, false);
  assert.ok(over.retryAfter > 0, 'retryAfter 应 > 0');
});

t('不同 key 独立计数（多 IP 不互相干扰）', () => {
  var rl = makeRateLimit();
  for (var i = 0; i < 10; i++) rl('ai-min:1.1.1.1', 60000, 10);
  var other = rl('ai-min:2.2.2.2', 60000, 10);
  assert.strictEqual(other.ok, true, '不同 key 应独立，实际 ok=' + other.ok);
});

t('游客日限额 3 次 → 第 4 次拒绝', () => {
  var rl = makeRateLimit();
  var key = 'ai-ip:9.9.9.9:day';
  for (var i = 0; i < 3; i++) rl(key, 86400000, 3);
  var over = rl(key, 86400000, 3);
  assert.strictEqual(over.ok, false);
});

t('窗口到期自动重置（手动把 resetAt 改成过去）', () => {
  var store = new Map();
  var rl = makeRateLimit(store);
  rl('k1', 60000, 2); rl('k1', 60000, 2); /* 两次用完 */
  /* 模拟窗口到期：把 resetAt 设成过去 */
  var entry = store.get('k1');
  entry.resetAt = Date.now() - 1;
  var after = rl('k1', 60000, 2);
  assert.strictEqual(after.ok, true, '窗口过期后应重置');
  assert.strictEqual(after.remaining, 1);
});

/* ---------- 七、游客 + 登录身份分流 ---------- */
console.log('\n[七] 游客 vs 登录用户限流分流');

t('登录用户 ai-min:ip 每分钟 10 次（游客 5 次）', () => {
  var rl = makeRateLimit();
  /* 登录用户走 ai-min:{ip}，限额 10 */
  for (var i = 0; i < 10; i++) rl('ai-min:10.0.0.1', 60000, 10);
  assert.strictEqual(rl('ai-min:10.0.0.1', 60000, 10).ok, false, '登录用户 10/min 应拒 11');
  /* 游客走 ai-ip:{ip}，限额 5 */
  for (var j = 0; j < 5; j++) rl('ai-ip:10.0.0.2', 60000, 5);
  assert.strictEqual(rl('ai-ip:10.0.0.2', 60000, 5).ok, false, '游客 5/min 应拒 6');
});

t('登录用户 daily 100 vs 游客 daily 3', () => {
  var rl = makeRateLimit();
  for (var i = 0; i < 100; i++) rl('ai-min:u1:day', 86400000, 100);
  assert.strictEqual(rl('ai-min:u1:day', 86400000, 100).ok, false);
  var rl2 = makeRateLimit();
  for (var j = 0; j < 3; j++) rl2('ai-ip:g1:day', 86400000, 3);
  assert.strictEqual(rl2('ai-ip:g1:day', 86400000, 3).ok, false);
});

/* ---------- 结果 ---------- */
setTimeout(() => {
  console.log('\n=============================');
  console.log('结果: ' + pass + ' 通过 / ' + fail + ' 失败');
  if (fail === 0) console.log('🎉 全部绿！');
  else console.log('💥 有 ' + fail + ' 条红');
  console.log('=============================\n');
  process.exit(fail === 0 ? 0 : 1);
}, 50);
