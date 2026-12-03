# 模块笔记 MODULARITY · 部署总结

> 最后更新：2026-12-03（AI 限流 + 翻译接口 + 独立笔记浏览页）
> 架构：GitHub Pages（前端静态站）+ Cloudflare Worker（后端 API）+ GitHub Issues（数据库）
> 界面语言：中英双语（zh-CN / en，按浏览器语言自动判断，顶栏可手动切换）
> AI 能力：豆包大模型（在线问答 / 摘要 / 考点 / 润色扩写精简排版 / 翻译 / AI 出题 / 错题讲解）

---

## 一、线上地址

| 组件 | 地址 / 位置 | 状态 |
|---|---|---|
| 🌐 公开网站（所有人访问） | https://leeyehuai.github.io/modularity/ | ✅ 已上线 |
| 🔐 登录 / 注册页 | https://leeyehuai.github.io/modularity/auth.html | ✅ 已上线 |
| 🛠️ 管理后台（仅 `ADMIN_USERNAMES` 白名单） | https://leeyehuai.github.io/modularity/admin.html | ✅ 已上线 |
| 👁️ 只读模式（不播封面，直接进） | https://leeyehuai.github.io/modularity/?guest=1 | ✅ 已上线 |
| ⚙️ 后端 Worker（API 服务） | https://notes-api.3229573185.workers.dev | ✅ 已运行 |
| 🗄️ 文章数据库 | GitHub 私有仓库 `notes-db` 的 Issues | ✅ 已连通 |
| 📁 前端源码仓库 | https://github.com/leeyehuai/modularity | ✅ Public |

---

## 二、系统架构

```
读者浏览器
   │
   ├─ 打开 https://leeyehuai.github.io/modularity/
   │     （GitHub Pages 托管的静态网页）
   │
   └─ 发文 / 登录 / 注册
         │
         ▼
   Cloudflare Worker（notes-api）
         │  藏着 GitHub Token，前端拿不到
         ▼
   GitHub Issues（notes-db 仓库）
         ├─ 一篇文章 = 一个 Issue（label: post）
         ├─ 一个用户 = 一个 Issue（label: user:xxx）
         └─ 密码 PBKDF2 哈希存储
```

---

## 三、两套内容的更新规则（重要）

### 1. 静态网页文件（改外观/布局/写死的笔记）

- **存储位置**：GitHub 仓库 `leeyehuai/modularity`
- **更新方式**：本地改完 → 拖文件上传到 GitHub → 1-2 分钟自动构建
- **影响**：网页长什么样、有哪些写死的文章、样式配色、封面行为

### 2. 动态内容（用户发的文章、注册的账号）

- **存储位置**：GitHub 私有仓库 `notes-db` 的 Issues
- **更新方式**：**不用手动上传**，网页上点「发文/注册」自动通过 Worker 入库
- **影响**：任何人刷新页面都能看到最新数据

> 💡 两者完全解耦：上传静态文件不会动到用户数据，用户发文也不会动到静态文件。

---

## 四、封面（Splash）行为规则（2026-11-28 定稿）

### 规则总览

| 场景 | 行为 |
|---|---|
| **首次打开**（关浏览器再开） | 播一次封面 → 分流 |
| **登录成功跳回** `?from=auth` | **不播**，直接进主界面 |
| **注册成功跳回** `?from=auth` | **不播**，直接进主界面 |
| **只读模式** `?guest=1` | **不播**，直接进主界面（柔和淡入） |
| **会话内刷新 F5** | **不播**，直接进主界面 |
| **未登录用户** | 播封面 → 跳 auth.html |

### 实现机制

- **打标**：`sessionStorage.fn-splash-shown = '1'`，播完/跳回时打标
- **跳过**：head 内联脚本 + splash.js 双重检测，已打标或 `?from=auth` / `?guest=1` 直接隐藏并移除封面元素
- **版本号**：改动后必须升级 `splash.js?v=XX` 版本号，强制浏览器刷新缓存

### 相关文件

| 文件 | 作用 |
|---|---|
| [index.html](index.html) | head 内联脚本：sessionStorage 检测、打标、隐藏封面 |
| [assets/js/splash.js](assets/js/splash.js) | 封面编排：播放、分流、跳过逻辑 |
| [assets/css/splash.css](assets/css/splash.css) | 封面样式、隐藏规则 |
| [assets/video/splash.mp4](assets/video/splash.mp4) | 封面视频（已去除右下角水印） |

---

## 五、跨设备同步确认（2026-11-26 上线）

站点打开后每 30 秒轮询 Worker 的 `/api/version` 接口：

| 版本号 | 含义 | 变化时的行为 |
|---|---|---|
| `staticCommit` | 仓库 main 分支最新 commit SHA | 弹出通知条「网站内容已在其他设备更新」+ 立即刷新 |
| `postsMaxAt` | 文章库最新更新时间戳 | 静默拉取新文章，轻提示同步完成 |

---

## 六、日常维护操作

### 改网页外观 / 新增一篇写死的笔记

1. 本地修改文件
2. 打开 https://github.com/leeyehuai/modularity
3. 点 `+` → `Upload files` → 把改动的文件拖进去
4. 点 `Commit changes` → 等 1-2 分钟自动生效

### 改封面逻辑

1. 修改 `index.html` / `splash.js` / `splash.css`
2. **升级 `splash.js?v=XX` 版本号**（重要！否则浏览器缓存旧代码）
3. 上传这 3 个文件到 GitHub
4. 等 Pages 构建，硬刷新（Ctrl+Shift+R）验证

### 后端 Worker 需要修改

1. 登录 https://dash.cloudflare.com
2. Workers & Pages → `notes-api` → `Edit code`
3. 改完点 `Deploy`

### 新增 RSS / Sitemap 路由（2026-11-28）

文件：[worker/feeds.js](worker/feeds.js)。把它接入现有 `notes-api` Worker：

1. 在 Worker 代码开头加 `import { feedsRouter } from './feeds.js';`
2. 在 `fetch` 处理最前面加：
   ```js
   const resp = await feedsRouter(request, env);
   if (resp) return resp;
   ```
3. Deploy 后即可访问：
   | 路由 | 作用 |
   |---|---|
   | `GET /feed` | RSS 2.0 订阅源（含云端用户文章） |
   | `GET /sitemap.xml` | 静态站点地图 |
   | `GET /robots.txt` | 引用 sitemap |
   | `GET /feed.json` | JSON Feed（可选） |

> 新增内置文章时，记得同步 [worker/feeds.js](worker/feeds.js) 里的 `BUILTIN_POSTS` 列表。

### 新增 / 修改中英双语文章（2026-11-29 上线）

界面已支持中英双语切换（顶栏「中 / EN」按钮）。新增或修改文章时遵循以下规则：

| 字段 | 必填 | 说明 |
|---|---|---|
| `title` | ✅ | 中文标题（存库主键） |
| `title_en` | ❌ | 英文标题。填了英文模式下显示英文，不填回退中文 |
| `desc` | ✅ | 中文摘要 |
| `desc_en` | ❌ | 英文摘要（同上规则） |
| `category` | ✅ | 中文分类名（如「考研数学」）。系统内置 12 个分类的英文映射（cat.* 词条），新增分类需在 `i18n.js` 补 `cat.xxx` 词条 |
| `content` | ✅ | 正文 HTML，**保持中文原文不翻译**（设计约定） |

**两种修改方式**：

1. **写死的笔记**（`assets/js/posts/xxx.js`）：直接在对象字面量里加 `title_en: '...'` / `desc_en: '...'`，并升级对应脚本的 `?v=XX` 版本号
2. **用户云端发文**（编辑器弹窗）：标题输入框下方新增「英文标题（可选）」输入框，保存时自动写入 `title_en` 字段；编辑已有文章时自动回填

> 切换语言后，所有列表（侧边栏目录、热门榜、首页卡片、面包屑、上下篇、回收站、我的编辑）会自动按当前语言重渲染，无需手动操作。

### 环境变量（不要泄露）

| 变量 | 说明 |
|---|---|
| `GITHUB_TOKEN` | GitHub PAT（需要 Issues 读写权限 + Contents 读写权限） |
| `REPO_OWNER` | `leeyehuai` |
| `REPO_NAME` | `notes-db` |
| `SESSION_SECRET` | 登录签名密钥 |
| `ADMIN_USERNAMES` | 逗号分隔的管理员昵称（如 `leeyehuai,admin`）。登录/注册时命中则返回 `role=admin`，可访问 `/admin` 后台。 |
| `ARK_API_KEY` | 豆包大模型 API Key（火山引擎 ARK 控制台生成）。用于 AI 问答 / 摘要 / 润色 / 翻译 / 出题 / 错题讲解。 |

### KV Namespace（限流持久化，重要！）

Worker 需要绑定一个 KV namespace 用于**按用户/IP 每日限流**，防止豆包额度被恶意脚本刷爆。

| 绑定名 | 类型 | 用途 |
|---|---|---|
| `RATE_LIMIT` | KV Namespace | 存每日计数：`ai:user:xxx:YYYY-MM-DD` / `ai:ip:xxx:YYYY-MM-DD` |

**配置位置**：Cloudflare Dashboard → Workers & Pages → `notes-api` → Settings → Bindings → KV Namespace Bindings → Add binding

> ⚠️ **不配这个 KV 也能跑**（会 fallback 内存 Map），但只有单机防刷，跨 Worker 实例限流会失效。**强烈建议配置。**

### AI 限流策略

| 场景 | 游客（按 IP） | 登录用户（按 username） |
|---|---|---|
| 分钟级快挡 | 5 次/min | 10 次/min |
| 每日配额 | **3 次/天** | **100 次/天** |
| 覆盖功能 | 问答 / 摘要 / 考点 / 润色 / 扩写 / 精简 / 排版 / 翻译 / 出题 / 错题讲解 | 同左 |
| 前端体验层 | 按钮请求期间禁用 + 3s 节流 | 同左 |

> 💡 前端也会做节流 + 计数，但**真正的限流在 Worker 端 KV**。改浏览器 localStorage / 清缓存都绕过不了。

---

## 七、`/admin` 管理后台（2026-11-29 新增）

### 访问入口

- URL：https://leeyehuai.github.io/modularity/admin.html
- 仅 `ADMIN_USERNAMES` 环境变量命中的账号可登录进入；其他注册用户会被拦截页挡住。

### 三个 Tab

| Tab | 功能 | 数据源 |
|---|---|---|
| 📊 概览 | 4 个统计卡片（云端文章数 / 评论总数 / 注册用户数 / 内置笔记数）+ 最近 5 条评论 | `/api/admin/stats` + `/api/admin/comments` |
| 📝 文章管理 | 列出所有云端文章，可「查看 / 编辑 / 删除」；内置笔记单独只读展示。顶部「＋ 新建云端文章」按钮复用现有编辑器弹窗 | `/api/posts`（community.js 已有） |
| 💬 评论管理 | 聚合所有云端文章的评论，按时间倒序，可删除任意人的评论 | `/api/admin/comments` |

### Worker 新增接口（仅 admin 可访问）

| 接口 | 方法 | 作用 |
|---|---|---|
| `/api/admin/me` | GET | 当前登录用户身份校验，返回 `{ username, role, isAdmin }` |
| `/api/admin/posts/:num` | DELETE | 管理员删除任意人的文章（不再校验 `user:xxx` label） |
| `/api/admin/posts/:num/comments/:cid` | DELETE | 管理员删除任意人的评论（不再校验 `meta.user === currentUser`） |
| `/api/admin/comments` | GET | 聚合所有 post issue 的评论列表 |
| `/api/admin/stats` | GET | 返回 `{ postCount, commentCount, userCount }` |

### 配置管理员

1. 打开 Cloudflare Dashboard → Workers & Pages → `notes-api` → Settings → Variables
2. 添加 `ADMIN_USERNAMES`，值填你的管理员昵称（**大小写和特殊字符必须与注册时完全一致**，例如当前管理员是 `Leeyehuaì`，多个管理员用英文逗号分隔）
3. Deploy 后，用该账号登录（或退出重登一次让 token 带上 `role=admin`），即可访问 `/admin`

### 日常登录流程（2026-11-29 实测定稿）

后台**没有独立登录页**，复用主站的 auth.html。完整链路：

```
① 打开 https://leeyehuai.github.io/modularity/auth.html
   用 Leeyehuaì + 密码登录（token 自动存浏览器 localStorage）
        ↓ 登录成功后跳回主站
② 再打开 https://leeyehuai.github.io/modularity/admin.html
   已登录 + 命中白名单 → 直接看到「概览 / 文章管理 / 评论管理」三个 Tab
   未登录             → 自动踢回 auth.html
   登录了但不在白名单 → 显示「需要管理员权限」拦截页
```

**书签栏建议收藏 3 个按钮**：

| 书签 | URL | 用途 |
|---|---|---|
| 🌐 主站 | https://leeyehuai.github.io/modularity/ | 日常浏览 |
| 🔐 登录 | https://leeyehuai.github.io/modularity/auth.html | token 过期/换浏览器时重登 |
| 🛠️ 后台 | https://leeyehuai.github.io/modularity/admin.html | 进管理后台 |

**关键认知**：
- token 存在浏览器 localStorage，关浏览器再开还在（除非清缓存/换浏览器）
- 换设备/换浏览器必须重新走 Step ①
- 想加新管理员 = 让对方先注册 → 你在 `ADMIN_USERNAMES` 里加上他的昵称 → 他重新登录一次

### 安全说明

- 前端 admin.html 启动时先调 `/api/admin/me` 校验身份，非管理员直接踢回 `auth.html`，不留后台 UI
- Worker 侧每个 `/api/admin/*` 接口都会再校验一次 `ADMIN_USERNAMES` 白名单，前端仅作体验层封装
- 本地降级模式（Worker 不可达）下，admin.html 会被拦截为「需要登录」，因为没有 Worker 就拿不到 `role=admin`

---

## 七点五、文章页阅读增强（2026-11-29 新增）

文章页（`#/post/<slug>`）一次性补了四项阅读向增强，全部纯前端实现，无后端依赖。

### 1. 代码高亮（highlight.js 增强 + 自研兜底）

| 项 | 说明 |
|---|---|
| 增强 | CDN 引入 highlight.js 11.9 + github 主题，自动识别 js/ts/bash/css/html/json 等常见语言 |
| 兜底 | 离线 / CDN 被墙时自动回落自研 [highlight.js](assets/js/highlight.js)（支持 js/ts/json/bash/css/html） |
| 行号 | 每行独立高亮输出 `<span class="line">`，CSS `counter(line)` 渲染左侧行号，**绝不切断 hljs 跨行标签**（多行注释/模板串） |
| 语言徽章 | 代码块头部显示 `language-xxx` 徽章 + 复制按钮（clipboard API + execCommand 兜底） |
| 触发时机 | 文章渲染后统一走 `wrapLinesWithHighlight(code, raw, lang)` 单一入口 |

### 2. 数学公式（KaTeX）

- CDN 引入 KaTeX 0.16.11 + auto-render 扩展
- 自动识别 `$$..$$`（块级）、`\[..\]`（块级）、`\(..\)`（行内）
- 现有数学文章用的裸 HTML（`<sub>`、`.formula` 块）兼容，KaTeX 不会破坏它们
- 离线时静默跳过，不报错

### 3. 目录自动生成（TOC）

| 项 | 说明 |
|---|---|
| 数据源 | 自动扫描文章内所有 `<h2>` / `<h3>` |
| 桌面端 | 右侧 sticky 侧栏目录，scroll-spy 高亮当前章节 |
| 移动端（≤1180px） | 右下角浮动按钮 + 右侧抽屉式目录（侧栏在窄屏被隐藏） |
| scroll-spy 实现 | `getBoundingClientRect().top + pageYOffset` 计算全局位置（避免 `offsetTop` 受 `offsetParent` 影响） |
| heading id | 自动分配 `sec-N`，冲突时追加 `-2`/`-3` 去重 |

### 4. 阅读进度条

| 项 | 说明 |
|---|---|
| 顶部细条 | 2px 渐变进度条（accent → accent-2），全站通用 |
| 右下角圆钮 | 环形 SVG `stroke-dashoffset` 实时显示百分比，滚动 >240px 才显示，点击回顶 |
| 触发 | 文章页 / 关于页 / 回收站页统一接入 `onScroll` rAF 节流 |

### 5. 字号调节

- 文章头部下方胶囊控件：`A-` / `A` / `A+` 三档
- 对应字号：14.5px / 15.5px / 17.5px（h2 标题也联动）
- 档位存 `localStorage.fn-fs`，刷新不丢
- 主题切换（light/dark/eye）和字号档位互不干扰

### 相关文件

| 文件 | 改动 |
|---|---|
| [index.html](index.html) | 引入 highlight.js / KaTeX 的 CDN CSS+JS；bump 版本号 `style.css?v=28`、`app.js?v=32`、`i18n.js?v=4` |
| [assets/css/style.css](assets/css/style.css) | 新增字号控件、进度圆钮、移动端 TOC 抽屉、代码行号 counter 等样式 |
| [assets/js/app.js](assets/js/app.js) | 新增 `wrapLinesWithHighlight` / `renderMath` / `buildMobileTocFab` / `buildProgressFab` / 字号三档函数；`highlightToc` 改用 `getBoundingClientRect`；heading id 去重 |
| [assets/js/i18n.js](assets/js/i18n.js) | 新增 `art.fontSize` / `art.backToTop` 中英词条 |

---

## 八、常见问题

| 问题 | 原因 | 解决 |
|---|---|---|
| 打开网站 404 | 文件名拼错 / Pages 没配置 | 确认仓库有 `index.html`，Settings→Pages 选 main/root |
| 发文提示「离线模式」 | Worker 连不上 | 检查 `community.js` 的 API_BASE 是否正确 |
| 改了文件但网页没变 | CDN 缓存 / 没升级版本号 | 硬刷新 Ctrl+Shift+R；JS/CSS 改完必须升级 `?v=XX` |
| AI 提示「今日额度已用完」 | KV 限流计数已达上限 | 等次日自然重置，或手动删 KV 对应 key |
| AI 提示「Worker 暂不可用」 | Worker 未部署 / ARK_API_KEY 未配 | Deploy Worker 并填环境变量 |
| 豆包额度被恶意脚本刷爆 | 没配 RATE_LIMIT KV（fallback 内存限流） | 在 Worker Bindings 里加 KV namespace |
| 切到英文后文章标题仍是中文 | 文章没填 `title_en` 字段 | 在 `posts/xxx.js` 或编辑器里补英文标题；这是预期回退行为，不算 bug |
| 英文模式下 AI 输出中文标点 | Worker 最新版已修复 | 确认线上 Worker commit 在 `0224f109` 之后 |
| 中文模式 AI 输出 `**加粗**` 等 Markdown | Worker 最新版已修复 | 确认线上 Worker commit 在 `0224f109` 之后 |

---

## 九、本地开发预览

```bash
# 方法 1：Node（推荐）
node _preview_server.js
# 访问 http://localhost:8899

# 方法 2：Python
python -m http.server 8080
```

---

## 十、目录结构

```text
Website Deployment/
├── index.html              # 网页入口（含封面检测内联脚本）
├── auth.html               # 登录/注册页
├── admin.html              # 管理后台（仅 ADMIN_USERNAMES 命中的账号可进）
├── 404.html                # 错误页
├── README.md               # 项目说明
├── DEPLOY.md               # 本文件
├── worker/                 # Cloudflare Worker 后端（不上传 Pages）
│   ├── worker.js
│   ├── feeds.js            # RSS / Sitemap / robots 路由
│   └── wrangler.jsonc      # Worker 配置（含 ADMIN_USERNAMES）
└── assets/
    ├── css/
    │   ├── style.css       # 全部样式（含 /admin 后台样式）
    │   └── splash.css      # 封面样式
    ├── images/logo.png     # 网站图标
    ├── video/
    │   └── splash.mp4      # 封面视频（无水印版）
    └── js/
        ├── app.js          # 路由/渲染/搜索/主题/语言切换重渲染
        ├── i18n.js         # 中英语言包（zh-CN / en 全量词条）
        ├── community.js    # 登录/发文/云端同步（含 admin 接口封装）
        ├── admin.js        # /admin 后台逻辑（Tab 切换/列表渲染）
        ├── splash.js       # 封面编排（会话内只播一次）
        ├── posts.js        # 文章注册入口
        └── posts/          # 每篇写死的笔记一个文件（含 title_en / desc_en 英文字段）
```
