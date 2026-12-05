# 新用户引导 + 空状态出口 + 网络不可用态

## Context

新用户注册后的前 30 秒决定留存。当前站点：登录后直接落到首页，没有任何引导；回收站、我的编辑、无搜索结果等空状态只有一句话；404 之外没有「网络不可用」态。

本轮只做这三件事，**不做**内容管线（Markdown/frontmatter、RSS 派生、静态页、分类数据化）——用户已确认该部分作为下一轮独立任务，方案为：保留 hash 路由 + 预渲染静态页、19 篇全部转 Markdown、本地构建提交产物。

## 一、首次登录三步引导（约 30 秒）

位置：[app.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/app.js)，boot 阶段调用。

**触发条件**（全部满足）
- `FN.isLoggedIn()`；
- `localStorage['fn-onboard-<用户名>']` 不存在；
- 页面可见；boot 后延迟 800ms 出现，避免与首屏渲染/封面动画抢焦点。

**关闭时写入** `fn-onboard-<用户名> = done | skip`，同一账号不再出现。

**三步内容**
1. **选兴趣分类**：4 个门类 chip（工科 / 英语 / 数学 / 编程语言），多选，至少选 1 个才能「下一步」。
   - 存 `localStorage['fn-interests-<用户名>']`（JSON 数组）+ `profile.interests`（逗号分隔字符串，跨设备）。
2. **收藏一篇**：按兴趣门类推荐 3 篇（不足则用最新文章补齐），每行「收藏」按钮调用 `FN.toggleReaction(post, 'collect')`，成功后按钮变「已收藏 ✓」。
3. **问 AI 一个问题**：按兴趣给 3 条提问 chip；点击后打开现有 AI 悬浮聊天框并直接发问（复用 `/api/ai/ask` 与站内笔记检索）。

**交互**：步骤点 + 上一步/下一步/完成 + 右上角「跳过」；Esc 关闭；焦点先落在卡片上；`role="dialog" aria-modal="true"`。

## 二、空状态全部给出口

| 位置 | 现状 | 增加出口 |
|---|---|---|
| 回收站空 `trash.empty` | 一句话 | 「去首页挑一篇」+「打开我的编辑」 |
| 我的编辑空 `mine.empty` | 一句话 | 「写第一篇」→ `FN.openEditor()`；「浏览全部笔记」→ `#/notes` |
| 搜索无结果 `search.noResult` | 一句提示 | 「清空搜索」+「去题库搜」+ 热门标签 chips |
| 首页筛选为空 `home.empty` | 图 + 文案 | 「清除筛选」（有筛选时）或「写第一篇」 |
| 个人中心点赞/收藏为空 | 纯文本 | 文本 + 「去文章页收藏」链接 |
| 学习圈加载失败 | 一句话 | 「重试」按钮（重新 `load()`） |
| 离线模式 | 无 | 全局网络提示条（见下） |

已有出口的不动：资源区（已有重试）、题库（已有重试）、学习圈空列表（已有 CTA）。

## 三、网络不可用态 + 重试

[app.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/app.js) 新增全局 `initNetStatus()`：
- 固定底部提示条 `#netBanner`（移动端上移到标签栏之上）；
- 监听 `online` / `offline`，启动时若 `navigator.onLine === false` 直接显示；
- 文案「网络不可用，正在使用本地缓存内容」+「重试」；
- 重试：先 `FN.refreshPosts()`，成功则隐藏提示条 + 轻提示「网络已恢复」，失败保留提示条并显示「重试失败」；
- 恢复在线时自动隐藏并提示，不打断当前阅读（在文章页不重渲染，只刷新数据）。

## 四、需要同步的配套改动

- [ai.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/ai.js)：`window.FNAI` 暴露 `openChat`，支持 `{ question, send: true }` 直接发问（现有 `via:'explain'` 逻辑保持不变）。
- [community.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/community.js)：`_profileDefault()` 增加 `interests: ''`。
- [worker.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/worker/worker.js)：`/api/me/profile` GET 返回 `interests`；PUT 白名单允许 `interests`（长度上限 200）。
- [i18n.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/i18n.js)：补齐中英文案（onb.* / empty 出口 / net.* / feed.retry / user.pfReactEmptyCta）。
- [style.css](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/css/style.css)：引导弹层、网络提示条、空状态按钮组样式；沿用现有 CSS 变量，跟随主题；`prefers-reduced-motion` 下关闭动效。

## 关键文件

`assets/js/app.js`、`assets/js/ai.js`、`assets/js/community.js`、`assets/js/feed.js`、`assets/js/i18n.js`、`assets/css/style.css`、`worker/worker.js`。

## 验证

1. `node --check` 全部改动 JS；`node tests/test_quiz_review.js`、`node tests/test_ai_hardening.js` 回归。
2. `node _preview_server.js` + 浏览器：
   - 清空 `fn-onboard-*` 并登录 → 三步引导出现；选兴趣 → 推荐文章与兴趣一致；收藏后按钮变已收藏；点提问 → AI 面板打开并发出问题；完成后刷新不再出现；「跳过」同样不再出现；
   - 回收站 / 我的编辑 / 搜索无结果 / 首页筛选为空，四个空状态都有可点击的下一步；
   - DevTools 设 offline → 提示条出现，点「重试」有反馈；恢复网络 → 自动隐藏并提示；
   - 移动端 375px 下提示条不遮挡底部标签栏，引导卡片可完整滚动。
3. 完成后提交 + `node build-version.js` + 提交版本号 + `git push origin main` + `wrangler deploy`（profile 新增 `interests` 字段需要 Worker 上线）。

## 本轮不做

- 内容管线（Markdown/frontmatter、构建派生 posts/RSS/sitemap/搜索索引、预渲染静态页、分类数据化）。
- 站内搜索倒排索引与 Ctrl+K（3.4）。
- 兴趣个性化推荐位（首页仍按现有逻辑；兴趣只用于引导第 2 步与后续数据基础）。
