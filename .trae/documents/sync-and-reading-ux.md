# 阅读同步改造 + 阅读体验缺口（3.3 + 3.5）

## Context

本轮先处理两项：把 30 秒常驻轮询改成「不打断阅读」的可见性同步；补齐阅读体验缺口（进度记忆、锚点稳定、跟随系统主题、图片/表格、移动端、无障碍）。3.2（Cloudflare Pages 构建 hash）与 3.4（flexsearch 索引）已确认方案但不在本轮实施，后续单独做。

## 一、同步改造（3.3）

### [community.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/community.js) `pollVersion`
- 将 `setInterval(30s)` 改为递归 `setTimeout`：
  - 基础间隔 180 秒，每次 ±60 秒随机抖动，限制 120–300 秒；
  - `document.hidden` 时暂停轮询，`visibilitychange` 回到可见时立即补一次并重置间隔；
  - 请求失败指数退避（180s → 360s → 600s 封顶），成功恢复基础间隔。
- 保留 `onStaticChange` / `onPostsChange` 回调签名与 `stopPollVersion()`。
- 支持会话级忽略：`sessionStorage.fn-sync-ignore-commit` 记录已忽略的 staticCommit，同一 commit 本次会话不再提示。

### [app.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/app.js)
- `showSyncToast(message, actions, onAction)` 扩展为多按钮：静态更新提供「立即刷新 / 稍后 / 忽略本次」：
  - 忽略 → 写入 ignore commit；
  - 稍后 → 内存 snooze 10 分钟，到期后再次提示。
- 文章更新改为静默合并：`refreshPosts()` + `refreshAuthUI()` 后，若当前在 `#/post/...` 阅读页则不调用 `route()`（不重渲染、不打断阅读），仅轻提示「文章列表已在后台更新」；其他页面才刷新。
- 轮询启动参数改为 `interval: 180`。

## 二、阅读体验（3.5）

### 1. 阅读进度记忆 + 跨设备同步
- [app.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/app.js) `renderArticle` / `onScroll`：
  - 滚动时 1.5s 节流记录 `{slug, id, title, y, at}` 到 `localStorage.fn-read-pos_<user>`；
  - 二次进入若记录在 30 天内且位置 > 200px，在文章底部浮出「上次读到：章节名」提示条，按钮「继续阅读」滚动到该标题，「×」关闭；
  - 阅读到 95% 时清除该篇记录。
- 跨设备：`readProgress`（JSON 字符串，≤12KB）并入用户 profile：
  - [worker.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/worker/worker.js) `/api/me/profile` GET 返回该字段、PUT 白名单允许 `readProgress`；
  - [community.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/community.js) `_profileDefault` 增加 `readProgress:''`，登录用户每 10s 节流 `saveProfileData({readProgress})`，本地与远端按 `at` 取新。

### 2. 锚点 ID 稳定
- `buildToc` 改为按标题文本生成稳定 ID：`djb2(textContent)` → base36 → `sec-<hash>`；同标题重复追加 `-2/-3`。不再依赖出现顺序。
- `highlightToc` 同步设置 `aria-current="true"`。
- 因 TOC 链接当前不把 sec-N 写入 URL，本次不做旧链接别名。

### 3. 主题「跟随系统」
- [app.js](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/assets/js/app.js)：
  - `THEME_ORDER = ['auto','light','dark','eye']`，`auto` 用 `prefers-color-scheme` 解析成 light/dark 后写入 `data-theme`；
  - 无本地记录时默认 `auto`；已保存的 light/dark/eye 保持不变；
  - 监听 `matchMedia('(prefers-color-scheme: dark)')`，仅 auto 模式下响应变化。
- [index.html](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/index.html) 主题按钮增加 `monitor` 图标；CSS 控制四个图标显隐；补 i18n `theme.auto`。

### 4. 图片 / 表格
- `renderArticle` 后新增 `enhanceMedia(prose)`：
  - 文章内 `img` 补 `loading="lazy" decoding="async"`（已有 srcset 则保留）；
  - 点击图片打开轻量 lightbox（遮罩 + 关闭按钮 + Esc/点击关闭，焦点回到原图）；
  - 表格外包 `.table-wrap`，CSS 横向滚动 + 右侧渐隐提示；代码块补横向滚动阴影。

### 5. 移动端
- [index.html](file:///d:/zhuomian/Tran%20CN/Website%20Deployment/index.html) 新增底部标签栏（首页 / 笔记 / 题库 / 学习圈 / 我的），仅 `≤720px` 显示，`padding-bottom` 兼容 `env(safe-area-inset-bottom)`。
- `route()` 后同步高亮当前标签（`aria-current="page"`）。
- 代码块横向滚动提示、正文底部留出标签栏安全距离。

### 6. 无障碍
- 全局 `:focus-visible` 焦点环；
- `@media (prefers-reduced-motion: reduce)` 关闭动画/过渡；
- 进度圆钮改 `role="button" tabindex="0"` + `aria-label`，支持 Enter/Space；
- TOC 容器补 `nav` 语义/aria-label，active 项 `aria-current`；
- 底部标签栏、lightbox、同步提示按钮补 aria 文案。

### 本轮不做
- 「稍后读」复用现有「收藏」能力，不新增第二套收藏数据。
- 划线导出：当前批注是 SVG 笔迹而非文本选区，导出价值有限，需先重做高亮数据结构，留待后续。

## 关键文件
`assets/js/community.js`、`assets/js/app.js`、`index.html`、`assets/css/style.css`、`assets/js/i18n.js`、`worker/worker.js`。

## 验证
1. `node --check` 全部改动 JS；`node tests/test_ai_hardening.js`、`node tests/test_quiz_review.js` 回归。
2. 本地 `node _preview_server.js` + 浏览器：
   - 主题按钮循环 auto→light→dark→eye，auto 跟随系统 `prefers-color-scheme`；
   - 打开长文滚动 → 返回首页再进入 → 出现「上次读到」提示条，点击可定位；
   - 检查 h2/h3 的 id 为标题 hash，插入/删除标题不变；TOC active 带 `aria-current`；
   - 点击正文图片打开 lightbox，Esc 关闭；表格可横向滚动；
   - 720px 以下底部标签栏出现且不遮挡内容，当前页高亮；
   - 键盘 Tab 焦点可见，系统开启减少动效后过渡关闭。
3. 轮询：切换标签页/后台观察无请求；回前台立即补一次；静态更新提示条含「立即刷新/稍后/忽略本次」，忽略后本次会话不再弹；阅读文章时文章更新不重渲染。
4. 完成后提交 + `node build-version.js` + GitHub push + `wrangler deploy`（profile 新字段需要 Worker 上线）。
