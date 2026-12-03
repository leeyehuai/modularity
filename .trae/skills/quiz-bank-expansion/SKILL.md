---
name: quiz-bank-expansion
description: Expand the repo quiz banks by appending new questions to quiz-data.js. Use when the user asks to add, supplement, enrich, or scale up the question bank for any subject. Do not use for rewriting or deleting existing questions.
---

# Quiz Bank Expansion (题库扩充)

当前仓库有 8 个科目题库，共 800 题：circuit、motor、sensor、pe（专业课）、math1、math2、eng1、eng2（考研科目）。本 Skill 把一次性踩过的坑固化成可重复执行的流程，避免再次经历批量追加时常见的匹配错位、语法断裂、Worker 答案不同步等问题。

## 一、先确认当前状态

每轮扩充开始前先跑一次统计，明确各科目当前数量：

```bash
# 临时 Node 脚本（保存到 %TEMP%\check-quiz.js）
const vm = require('vm'), fs = require('fs');
const code = fs.readFileSync('assets/js/quiz-data.js','utf8');
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(code, ctx);
ctx.window.QUIZ_BANKS.forEach(b => console.log(b.id + ': ' + b.questions.length + ' 题'));
```

## 二、追加脚本（gen-quiz-batch.js）核心实现

**必须保留的三条规矩**（本次踩坑得出）：

1. **正则匹配前的预处理**：确保文件开头没有注释块包含 `id: 'xxx'` 示例，否则正则会匹配到注释里而不是真正的 bank 对象。当前 `quiz-data.js` 已清理，从 `window.QUIZ_BANKS` 开始；如果以后又加了文件头注释，先删掉。
2. **appendBank 函数必须用栈深度匹配** `questions: [...]` 数组的闭合 `]`，不能用正则直接匹配最后一个 `]`，否则嵌套括号会把你带进坑里。
3. **题目字段中的字符串**：`stem` 和 `analysis` 用**双引号**括起，内部单引号必须转义 `\'`；`options` 数组内保持单引号，但内部单引号同样要 `\'` 转义。不能反过来（stem 用单引号然后里面又有撇号）。

```javascript
const appendBank = (code, bankId, extraQuestions) => {
  // 1. 定位 bankId 对应的 questions: [
  const re = new RegExp("id: '" + bankId + "'[\\s\\S]*?questions:\\s*\\[", 'm');
  const m = code.match(re);
  if (!m) throw new Error('bank not found: ' + bankId);
  // 2. 用栈找这个数组对应的闭合 ]
  let idx = m.index + m[0].length;
  let depth = 1, closeIdx = -1;
  while (idx < code.length) {
    const c = code[idx];
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) { closeIdx = idx; break; } }
    idx++;
  }
  if (closeIdx === -1) throw new Error('close bracket not found');
  const before = code.slice(0, closeIdx);
  const after  = code.slice(closeIdx);
  // 3. 格式化追加的题目
  const optEsc = o => o.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const ansEsc = a => a.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const newItems = extraQuestions.map(q => {
    const opts = q.options.length ? q.options.map(optEsc).map(o => "'" + o + "'").join(', ') : '';
    const ans = q.answer.map(ansEsc).map(a => "'" + a + "'").join(', ');
    const stemEsc = q.stem.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const anaEsc = q.analysis.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return `        {\n` +
      `          id: '${q.id}',\n` +
      `          type: '${q.type}',\n` +
      `          difficulty: '${q.difficulty}',\n` +
      `          chapter: '${q.chapter}',\n` +
      `          stem: "${stemEsc}",\n` +           // 双引号
      (q.options.length ? `          options: [${opts}],\n` : `          options: [],\n`) +
      `          answer: [${ans}],\n` +
      `          analysis: "${anaEsc}"\n` +         // 双引号
      `        }`;
  });
  const sep = before.trimEnd().endsWith('{') ? '' : ',';
  return before + sep + '\n' + newItems.join(',\n') + after;
};
```

## 三、数据结构

每道题严格遵循：

```javascript
{
  id: 'circuit-s101',                       // 格式：科目前缀 + s/m/j + 编号
  type: 'single' | 'multi' | 'judge',       // 单选 / 多选 / 判断
  difficulty: '基础' | '中等' | '稍难',
  chapter: '章节名',
  stem: '题干...',                           // 双引号；内部撇号 \'
  options: ['A. ...', 'B. ...', 'C. ...', 'D. ...'],  // judge 题为空数组
  answer: ['A'],                             // multi 可能多个；judge 为 ['T'] 或 ['F']
  analysis: '解析...'                        // 双引号
}
```

**编号连续性**：追加新题时，id 编号要超过当前科目已有最大值。先用 Grep 找现有最大 id，再续上。

## 四、执行后必跑三步校验

```bash
# 1. quiz-data.js 语法
node --check assets/js/quiz-data.js

# 2. Worker 语法（同步后）
node --check worker/worker.js

# 3. 数量统计（再次跑 check-quiz.js）
node %TEMP%\check-quiz.js
```

任何一步报错立即停止，根据错误行号回到追加脚本修复。

## 五、Worker 答案同步

前端 quiz.js 做测评时需要标准答案（放在 Worker 里），所以 quiz-data.js 更新后必须同步 `worker/worker.js` 里的 `QUIZ_ANSWERS` 对象。

sync-quiz-answers.js 关键逻辑：

```javascript
const code = fs.readFileSync('assets/js/quiz-data.js', 'utf8');
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(code, ctx);

const lines = [];
['circuit','motor','sensor','pe','math1','math2','eng1','eng2'].forEach(bid => {
  const items = banks.find(b => b.id === bid).questions
    .map(q => "'" + q.id + "': [" + q.answer.map(a => "'" + a + "'").join(', ') + ']');
  lines.push('  /* ' + bid + ' */');
  items.forEach((entry, i) => {
    // 每行放 3 个
    if (i % 3 === 0) lines.push('  ' + entry + ',');
    else lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, '') + '   ' + entry + ',';
  });
});

// 在 worker.js 里找到 QUIZ_ANSWERS 起止位置，整体替换
```

## 六、版本号更新

前端引用 quiz-data.js 带版本号缓存穿透，每次追加完必须 bump：

**文件**：`index.html`

**位置**：`<script src="assets/js/quiz-data.js?v=当前版本号">`

把 `?v=` 后的版本号改为新值（例如 `v0_0_126-ab39671` → `v0_0_127-800questions`）。

## 七、Git + Worker 部署

本机 Git 配了 `http.proxy=http://127.0.0.1:7890`，但代理未启动，推送必须绕过：

```powershell
git add assets/js/quiz-data.js index.html
git -c http.proxy= -c https.proxy= commit -m "feat(quiz): 扩充各科目至 100 题"
git -c http.proxy= -c https.proxy= push origin main
```

Worker 目录（`.gitignore` 已忽略）：

```powershell
cd worker
npx wrangler deploy
```

当前 Worker：notes-api 4.158.0，`wrangler.jsonc` 项目名。

## 八、已踩坑速查

| 坑 | 症状 | 解法 |
|----|------|------|
| 文件头注释里有 `id: 'circuit'` 示例 | 追加脚本把新题插到注释块里而不是真正的 questions 数组 | 追加前清理文件头的大注释块（含 BOM），或让正则匹配更严格 |
| 双引号包裹的 stem 里有中文引号 `""` | 没问题，但出现英文 `"` 会提前闭合 | stem 和 analysis 内 `"` 用 `\\"` 转义 |
| options 数组里有英文撇号 `hasn't` | 单引号字符串中 `'` 未转义，报 SyntaxError | options 字符串内的 `'` 全部 `\'` 转义 |
| Git 推送挂起 | 代理没开 | 所有 push/pull 用 `-c http.proxy= -c https.proxy=` 绕过 |
| Worker 答案和前端不一致 | 测评显示正确但前端判错 | 必须每轮追加后跑 sync-quiz-answers.js 重建 QUIZ_ANSWERS |

## 九、临时脚本清理

追加完成后，`%TEMP%` 下的 `gen-quiz-batch*.js`、`sync-quiz-answers.js`、`check-quiz.js` 等临时脚本可删除，不进仓库。本 Skill 已经包含这些脚本的核心逻辑，下次需要时按上面的代码片段重新生成即可。
