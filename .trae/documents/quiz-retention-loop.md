# AI 错题闭环：收录 → 变式题 → 遗忘曲线复习 → 考点热力图

## Context

当前「AI 错题讲解」是一次性问答，讲完即结束，无法沉淀为复习资产。本次把已有的三个孤立能力（AI 讲解、AI 出题 `/api/ai/quiz-generate`、错题本）串成学习主线：用户从划词/错题讲解中一键收录 → AI 按考点生成变式题 → 按遗忘曲线推送今日复习 → 在个人中心与 admin 展示考点掌握热力图。

已确认的产品决策：
1. 收录只做现有入口（正文划词 AI 讲解、题库每题 AI 讲解），不做截图提问。
2. 「今日复习」卡片放题库首页 `#/quiz`。
3. 数据沿用用户 issue 中的 `quizState` 扩展，不迁 D1。
4. 变式题在错题本/复习条目内联展开 3 张可作答卡片，结果本地缓存。

## 数据模型（向后兼容）

```json
{
  "wrong": {
    "circuit-s1": {
      "bankId": "circuit", "chapter": "第一章 电路模型", "stem": "…",
      "source": "quiz|ai-explain|ai-ask|custom", "at": 1764560000000,
      "review": { "stage": 0, "nextAt": 1764646400000, "lastAt": 0, "reps": 0 }
    },
    "cus-1764560000-ab12": {
      "bankId": "", "chapter": "自定义", "source": "custom", "at": 1764560000000,
      "type": "single", "stem": "…", "options": ["A. …", "B. …"],
      "answer": ["B"], "analysis": "…",
      "review": { "stage": 0, "nextAt": 1764646400000, "lastAt": 0, "reps": 0 }
    }
  },
  "stats": {
    "done": 120, "correct": 96,
    "banks": { "circuit": { "done": 20, "correct": 16 } },
    "chapters": { "circuit::第一章 电路模型": { "d": 8, "c": 6, "w": 2 } },
    "reviewDays": { "2026-12-04": 3 }
  }
}
```

- 题库题错题只存最小快照（qid/stem/chapter/bankId/review）；仅自定义/AI 收录条目存 options/answer/analysis，控制 `quizState` 体积（PUT 上限 500KB）。
- 读取时统一 `normalizeState`：补 `stats.chapters/reviewDays={}`；旧错题补 `source:'quiz'`、`review.nextAt = at + 1天`。
- `REVIEW_DAYS = [1,2,4,7,15]`；答对 `stage+1`（上限 4）并排下次；答错 `stage=0`、明天再来；stage 4 答对后从错题本毕业移除。

## 实施步骤

### 1. 新增 `assets/js/quiz-review-core.js`（纯逻辑，无 DOM）
UMD 写法（浏览器挂 `window.FNQuizReview`，Node 可 `require`），供 quiz.js 与单测复用：
`chapterKey`、`normalizeState`、`scheduleReview(entry, now)`、`bumpReview(entry, ok, now)`、`dueEntries(wrong, now)`、`reviewStreak(reviewDays, now)`、`buildWrongQuestions(wrong, allQuestions)`、`aggregateChapters(stats)`、`variantCacheKey(qid)`。
在 [index.html](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/index.html) 的 `quiz.js` 之前引入。

### 2. `assets/js/quiz.js`（核心）
- `_readLocalState` / `_syncFromRemote` 返回前过 `normalizeState`；读取入口不破坏现有 key 按用户隔离逻辑。
- `addWrong(q)` 写入真实 `bankId/chapter/source/review`；新增 `addFromAI({stem,answer,analysis,chapter,source})`、`addCustomWrong(entry)`（`cus-时间戳-随机` id，字段截断：stem 400、选项 4×120、解析 300）。
- 「只刷错题」改用 `buildWrongQuestions`：题库题 + 不在题库的自定义条目（合成 `{id,type,stem,options,answer,analysis,chapter,_custom:true}`）。
- 新增 `startSession('review')`：只取到期条目；`submitQuestion` 中对 `session.bankId==='review'` 调 `bumpReview`、记录 `reviewDays`、不在 `addWrong`；自定义题直接 `localGrade` 不走 Worker。所有会话按题目自身 `bankId/chapter` 累加 `stats.chapters`。
- `renderHome`：登录用户新增「今日复习」卡（到期数、连续复习天数、开始复习按钮）+ 错题本可展开列表；每条错题/到期项提供「生成变式题」按钮，内联渲染 3 张可作答卡片（选项可点、显示答案与解析、重新生成需确认），生成结果按 `fn-quiz-variant_<user>_<qid>` 缓存。
- `renderQuestion`：AI 讲解结果区追加「加入错题本 / 已在错题本」按钮（复用 `addFromAI`）。
- `renderResult`：复习会话文案与「再练一次」适配。
- `window.FNQuiz` 暴露 `addFromAI`、`addCustomWrong`、`dueCount`、`reviewStreak`、`heatmapHtml`。

### 3. `assets/js/ai.js`
`bindSelectionExplain` / `openChat` / `sendChat` 保留原链路；在 AI 讲解回复后追加「加入错题本」操作（事件委托，携带 question/answer/analysis 截断文本），调用 `FNQuiz.addFromAI({source:'ai-ask'})`。

### 4. `assets/js/app.js`
`renderProfile` 与 `renderStats` 在 KPI 区后插入 `<section id="quizHeat">`，调用 `FNQuiz.heatmapHtml()` 渲染按 bank 分组的 chapter 热力格（≥80% 绿 / 60–80 黄 / <60 红 / 无数据灰），空数据给引导文案。

### 5. `assets/js/i18n.js`
中英各补约 30 条：`quiz.review*`、`quiz.variant*`、`quiz.custom*`、`quiz.addWrong*`、`quiz.heat*`、`admin.tabHeatmap` 等，禁止硬编码。

### 6. `assets/css/style.css` / `assets/css/quiz.css`
新增 `.rv-*`（今日复习卡）、`.wl-*`（错题列表）、`.vq-*`（变式题卡）、`.heat-*`（热力格）样式，复用现有设计令牌与响应式断点（720/480）。

### 7. `assets/js/community.js` + `assets/js/admin.js`
`community.js` 新增并导出 `fetchAdminQuizHeatmap()`；`admin.js` 的 `renderShell` 增加「考点热力」Tab，`renderTab` 增加 `renderHeatmapTab`（bank×chapter 聚合表 + 总用户数 / 总错题数）。

### 8. `worker/worker.js`
新增 `GET /api/admin/quiz-heatmap`（`isAdmin` 前置 403）：复用 `ghFetch` 拉 `labels=users&per_page=100`，对每个 body 用现有 `extractLine(body,'quizState')` 累加 `stats.chapters` 与 `wrong[].chapter`；单条解析失败跳过，返回聚合结构。

## 风险与规避
- **500KB 上限**：题库题不存选项/解析，自定义字段截断；不做过早的自动淘汰（避免误删），仅在客户端保存前体积异常时提示。
- **旧数据兼容**：所有读取入口先 normalize；旧错题 `nextAt = at + 1天`。
- **自定义题判卷**：直接本地比对（多选严格集合相等、判断题 T/F），不发 Worker。
- **AI 额度**：3 题/次、请求期禁用、结果缓存、重新生成确认。
- **游客**：沿用现有规则，游客数据仅本地、题库首页个人进度/复习卡仅登录可见。
- **admin 性能**：单次拉取用户列表（上限 100），只返回聚合结果。

## 验证
1. 新增 `tests/test_quiz_review.js`（`node tests/test_quiz_review.js`）：覆盖 normalize、bumpReview 阶段推进/归零、dueEntries、reviewStreak、buildWrongQuestions、aggregateChapters。
2. `node _preview_server.js` 手动链路：
   - 做错一题 → 加入错题本 → 展开错题本 → 生成 3 道变式题（缓存命中不重复请求）→ 点击显示答案。
   - 手动把某项 `review.nextAt` 改为过去 → 题库首页出现「今日复习」→ 答对 stage 递增、答错归零；刷新/重登数据一致。
   - 自定义题目收录 → 「只刷错题」包含该题并可判卷。
   - `#/profile`、`#/stats` 热力格随判卷变化；admin 新 Tab 显示聚合，普通用户访问返回 403。
   - 中英切换无中文残留；游客模式仅本地存储。
3. 完成后按既有流程双推送：提交 → `node build-version.js` → 提交版本号 → `git push origin main` → `wrangler deploy`。
