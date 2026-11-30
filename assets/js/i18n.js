/* 站点语言包 v1 —— 中英双语界面框架
 * ------------------------------------------------------------------
 * 设计约定：
 *   · 只翻译「界面框架文案」：顶栏 / 侧边栏 / 按钮 / 首页介绍 / 弹窗等
 *   · 文章正文与标题（考研笔记、技术文章本身）保持中文原文，不做机翻
 *   · 默认语言：首次打开按浏览器 navigator.language 判断；
 *     之后以 localStorage('fn-lang') 中的用户手动选择为准
 *   · 用法：
 *       静态文案 → HTML 上加 data-i18n="key" 或 data-i18n-placeholder="key"
 *       动态文案 → JS 里调用 FN.i18n.t('key')，带参数用 t('key', { n: 3 })
 * ------------------------------------------------------------------ */
(function () {
  'use strict';

  var LS_KEY = 'fn-lang';
  var SUPPORTED = ['zh-CN', 'en'];

  var DICT = {
    'zh-CN': {
      /* 顶栏 */
      'topbar.menu': '打开目录',
      'topbar.back': '返回上一页',
      'topbar.forward': '前进到下一页',
      'topbar.brandHome': '模块学习 首页',
      'topbar.brand': '模块学习<em>MODULARITY</em>',
      'topbar.search': '搜索文章、标签…',
      'topbar.theme': '切换主题',
      'topbar.browser': '内置浏览器搜索',
      'topbar.browserTitle': '网页内打开浏览器搜索',
      'topbar.translator': 'AI 在线翻译',
      'topbar.translatorTitle': '中英法俄日韩互译',
      'topbar.write': '＋ 写文章',
      'topbar.mine': '我的编辑',
      'topbar.mineTitle': '我的编辑：查看 / 修改 / 删除我发布的内容',
      'topbar.trash': '回收站',
      'topbar.trashTitle': '回收站：存放已删除的文章，点右侧 × 永久删除',
      'topbar.resources': '资料共享',
      'topbar.resourcesTitle': '资料共享区：PDF 课件、实验报告模板与代码片段',
      'topbar.auth': '登录 / 注册',
      'topbar.about': '关于',
      'topbar.lang': '界面语言',

      /* 主题按钮 title（三态循环） */
      'theme.light': '日间模式',
      'theme.dark': '夜间模式',
      'theme.eye': '护眼模式',
      'theme.current': '当前：{n}，点击切换',

      /* 侧边栏 */
      'side.nav': '导航',
      'side.home': '文章首页',
      'side.quiz': '题库与测评',
      'side.resources': '资料共享',
      'side.about': '关于本站',
      'side.empty': '暂无笔记',
      'side.count': '篇 · 持续更新',

      /* 资料共享区 */
      'res.breadcrumb': '资料共享',
      'res.title': '资料共享区',
      'res.subtitle': 'PDF 课件、实验报告模板与代码片段，所有访客均可查看。',
      'res.docTitle': '资料共享 · MODULARITY',
      'res.share': '＋ 分享资料',
      'res.all': '全部',
      'res.catPdf': 'PDF 课件',
      'res.catReport': '实验报告模板',
      'res.catCode': '代码片段',
      'res.loading': '正在加载资料…',
      'res.loadFail': '资料加载失败，请稍后重试。',
      'res.retry': '重试',
      'res.empty': '这个分类还没有资料。',
      'res.emptyHint': '上传文件或贴一个链接，就能被所有访客看到。',
      'res.noDesc': '暂无说明',
      'res.openFile': '打开文件',
      'res.openLink': '打开链接',
      'res.viewCode': '查看代码',
      'res.copy': '复制代码',
      'res.copied': '已复制',
      'res.close': '关闭',
      'res.uploadTitle': '分享资料',
      'res.typeFile': '上传文件',
      'res.typeLink': '粘贴链接',
      'res.typeCode': '代码片段',
      'res.fieldCat': '分类',
      'res.fieldTitle': '标题',
      'res.fieldDesc': '说明（可选）',
      'res.fieldFile': '选择文件',
      'res.fieldUrl': '资料链接',
      'res.fieldLang': '语言（可选）',
      'res.fieldCode': '代码内容',
      'res.fileHint': '支持 PDF / Word / Excel / PPT / 代码文本 / 压缩包，单个文件 ≤ 10MB。',
      'res.publish': '发布',
      'res.publishing': '发布中…',
      'res.reading': '正在读取文件…',
      'res.cancel': '取消',
      'res.required': '请填写标题',
      'res.needFile': '请选择文件',
      'res.needUrl': '请输入以 http(s):// 开头的链接',
      'res.needCode': '请输入代码内容',
      'res.tooLarge': '文件不能超过 10MB',
      'res.delete': '删除',
      'res.deleteTitle': '删除资料',
      'res.confirmDelete': '确定删除「{title}」吗？删除后不可恢复。',
      'res.deleting': '删除中…',

      /* 门类名称（major） */
      'major.gongke': '工科',
      'major.yingyu': '英语',
      'major.shuxue': '数学',
      'major.bianchengyuyan': '编程语言',

      /* 文章分类（category）映射 */
      'cat.css': 'CSS',
      'cat.javascript': 'JavaScript',
      'cat.http': '网络',
      'cat.typescript': 'TypeScript',
      'cat.perf': '性能',
      'cat.devops': '工程化',
      'cat.kaoyan-english': '考研英语',
      'cat.kaoyan-math': '考研数学',
      'cat.gaodengshuxue': '高等数学',
      'cat.dianli-dianzi': '电力电子',
      'cat.dianli-xitong': '电力系统',
      'cat.yuanchuang': '原创',

      /* 首页 */
      'home.heroTitle': '把笔记写成<br>可查的资产',
      'home.heroDesc': '这里记录了 CSS 布局、JavaScript 原理、HTTP 缓存、TypeScript 与工程化实践中的关键结论。每篇都尽量给出可运行的代码，而不是概念堆砌。',
      'home.notesUnit': '篇笔记',
      'home.tagsUnit': '个标签',
      'home.readingUnit': '分钟阅读量',
      'home.codeComment': '/* 踩过的坑，写成手记 */',
      'home.catNotes': '篇笔记',
      'home.searchResult': '搜索结果',
      'home.allArticles': '全部文章',
      'home.articlesCount': '{n} 篇',
      'home.chipAll': '全部',
      'home.emptyTitle': '没有找到匹配的文章。',
      'home.emptyHint': '试试换个关键词，或点击「全部」重置筛选。',
      'home.hotTitle': '🔥 热门笔记',
      'home.hotHint': '阅读量排行',
      'home.latest': '★ 最新发布 · ',
      'home.readFull': '阅读全文 →',
      'home.docTitle': 'MODULARITY · 模块笔记',

      /* 文章详情 */
      'art.breadcrumbHome': '首页',
      'art.minutesRead': '分钟阅读',
      'art.viewsCount': '次阅读',
      'art.me': '（我）',
      'art.ownerNote': '本文由你发布，可随时继续编辑并自动保存更新',
      'art.editMine': '编辑我的文章',
      'art.ownerReadOnly': '本站既定内容只读，仅作者本人可修改',
      'art.attachments': '附件下载（{n}）',
      'art.prev': '← 上一篇',
      'art.next': '下一篇 →',
      'art.back': '← 返回',
      'art.backDir': '目录 →',
      'art.homeDir': '文章首页',
      'art.toc': '本页目录',
      'art.copyCode': '复制',
      'art.copied': '已复制',
      'art.fontSize': '字号',
      'art.backToTop': '回到顶部',
      'art.docTitle': '{title} · 模块笔记',

      /* 关于页 */
      'about.breadcrumb': '关于本站',
      'about.title': '关于「模块笔记」',
      'about.subtitle': '一个纯静态的写作站点',
      'about.notesCount': '篇笔记',
      'about.p1': '这是一个不依赖任何框架与构建工具的静态站点：HTML 负责骨架，CSS 负责版式，原生 JavaScript 负责路由与渲染。全部逻辑都在浏览器里完成，部署时只需要上传静态文件。',
      'about.h2Tech': '技术实现',
      'about.liRoute': '<strong>路由</strong>：基于 location.hash 的前端路由，刷新与直接分享链接都能正确打开；',
      'about.liRender': '<strong>渲染</strong>：文章按「一篇一模块」存放于 assets/js/posts/，进入详情页时动态生成目录与代码高亮；',
      'about.liHighlight': '<strong>高亮</strong>：内置轻量语法着色器，支持 JS / TS / CSS / HTML / Bash，无需外部 CDN；',
      'about.liTheme': '<strong>主题</strong>：浅色与深色主题一键切换，选择结果保存在本地。',
      'about.h2Tree': '目录结构',
      'about.h2HowTo': '怎么写新文章',
      'about.howToP': '在 assets/js/posts/ 下新建一个模块，用 window.POSTS.push({ ... }) 注册文章，并在 index.html 中引入该脚本。每篇文章独立成文件，便于单独检查与修改。代码块使用 <pre><code class="language-xx"> 包裹，页面会自动生成语法高亮与复制按钮。',
      'about.h2Content': '关于内容',
      'about.contentP': '所有笔记都来自实际项目中的问题记录，结论力求可验证。如果某篇内容与你的实践不一致，欢迎以代码和现象为准。',
      'about.quote': '写文档最好的时机，是刚把一个坑填完的时候。',
      'about.docTitle': '关于本站 · 模块笔记',

      /* 回收站 */
      'trash.breadcrumb': '回收站',
      'trash.title': '回收站',
      'trash.subtitle': '存放已删除的文章',
      'trash.count': '篇',
      'trash.empty': '回收站是空的。<br>删除的文章会先到这里，点右侧 × 才会永久删除。',
      'trash.hint': '删除的文章会先移入这里，不会立即消失。<b>恢复</b> = 放回原位置；点 <b>×</b> 弹确认框，<b>确认</b> = 永久删除不可恢复，<b>取消</b> = 暂时保留在回收站。',
      'trash.deletedAt': '删除于 {t}',
      'trash.restore': '↩ 恢复',
      'trash.restoreTitle': '恢复到原位置',
      'trash.delTitle': '永久删除，不可恢复',
      'trash.confirm': '确定永久删除《{title}》？此操作不可恢复。',
      'trash.confirmYes': '确认删除',
      'trash.confirmNo': '取消',
      'trash.restoredToast': '已恢复文章到原位置',
      'trash.view': '查看',
      'trash.inToast': '已移入回收站，可在顶部垃圾桶中恢复或永久删除',
      'trash.openToast': '查看回收站',
      'trash.docTitle': '回收站 · 模块笔记',

      /* 404 */
      'nf.message': '页面不存在或已被移动。',
      'nf.backHome': '返回文章首页',
      'nf.docTitle': '404 · 模块笔记',

      /* 个人中心 / 用户菜单 */
      'user.menuSettings': '⚙ 设置',
      'user.menuLogout': '↪ 退出登录',
      'user.profileTitle': '个人中心',
      'user.pfEmail': '邮箱（保密）',
      'user.pfNick': '当前昵称',
      'user.pfAvatar': '头像',
      'user.pfAvatarHint': '（建议正方形，≤ 1MB，自动压缩）',
      'user.pfAvatarUpload': '上传图片',
      'user.pfAvatarRemove': '移除',
      'user.pfAvatarBadType': '仅支持 PNG / JPG / GIF / WebP 图片',
      'user.pfAvatarTooLarge': '图片过大，请换一张小于 4MB 的',
      'user.pfGender': '性别',
      'user.genderUnset': '未设置',
      'user.genderMale': '男',
      'user.genderFemale': '女',
      'user.genderSecret': '保密',
      'user.pfZodiac': '星座',
      'user.pfPref': '偏好',
      'user.pfPrefHint': '（喜欢的技术方向，如 CSS / JS / 网络）',
      'user.pfPrefPlaceholder': '选填',
      'user.pfNewNick': '修改昵称',
      'user.pfNewNickPlaceholder': '输入新昵称（2-24 位）',
      'user.pfChangePwd': '修改密码',
      'user.pfChangePwdHint': '（先填旧密码）',
      'user.pfOldPwdPlaceholder': '当前密码',
      'user.pfNewPwdPlaceholder': '新密码（至少 6 位）',
      'user.pfNewPwd2Placeholder': '确认新密码',
      'user.pfClose': '关闭',
      'user.pfSave': '确认并保存',
      'user.pfNeedOldPwd': '请输入当前密码',
      'user.pfNewPwdTooShort': '新密码至少 6 位',
      'user.pfPwdMismatch': '两次输入的新密码不一致',
      'user.pfSaved': '✓ 已保存，点击 × 关闭',
      'user.pfLikes': '👍 我点赞过的',
      'user.pfCollects': '⭐ 我收藏的',
      'user.pfLoading': '加载中…',
      'user.pfReactEmpty': '还没有数据，去文章页点赞 / 收藏后再回来看看。',
      'user.pfReactNeedLogin': '登录后即可查看自己的点赞 / 收藏记录',

      /* 文章页：点赞 / 收藏按钮 */
      'art.like': '点赞',
      'art.collect': '收藏',
      'art.likedTip': '已点赞',
      'art.unlikedTip': '已取消点赞',
      'art.collectedTip': '已收藏',
      'art.uncollectedTip': '已取消收藏',

      /* 管理后台：反应统计 */
      'admin.statLikes': '点赞总数',
      'admin.statCollects': '收藏总数',
      'admin.statOverview': '数据概览',
      'admin.refresh': '刷新数据',

      /* 我的编辑弹窗 */
      'mine.title': '我的编辑',
      'mine.empty': '还没有你发布的文章。<br><b>点击顶栏「＋ 写文章」即可创建第一篇。</b>',
      'mine.footerCount': '共 {n} 篇 · 保存或删除后列表自动刷新',
      'mine.close': '关闭',
      'mine.new': '＋ 新建一篇',
      'mine.view': '查看',
      'mine.edit': '编辑/保存',
      'mine.del': '删除',
      'mine.inTrashState': '已移入回收站 · 剩余 {n} 篇',

      /* 管理后台 /admin */
      'admin.brand': '管理后台',
      'admin.title': '模块学习 · 管理后台',
      'admin.logout': '退出登录',
      'admin.logoutTip': '退出后将跳转至登录页',
      'admin.tabOverview': '📊 概览',
      'admin.tabPosts': '📝 文章管理',
      'admin.tabComments': '💬 评论管理',
      'admin.statPosts': '云端文章',
      'admin.statComments': '评论总数',
      'admin.statUsers': '注册用户',
      'admin.statRecent': '最近动态',
      'admin.postsTitle': '全部文章（含内置笔记）',
      'admin.postsCloud': '云端',
      'admin.postsBuiltin': '内置',
      'admin.postsBuiltinHint': '内置笔记为静态文件，需在本地编辑 posts/*.js 后上传 GitHub',
      'admin.postsNew': '＋ 新建云端文章',
      'admin.postsView': '查看',
      'admin.postsEdit': '编辑',
      'admin.postsDel': '删除',
      'admin.postsDelConfirm': '确定删除《{title}》？此操作不可恢复。',
      'admin.postsEmpty': '还没有云端文章，点击右上角「＋ 新建云端文章」发布第一篇。',
      'admin.commentsTitle': '全部评论（按时间倒序）',
      'admin.commentsEmpty': '还没有任何评论。',
      'admin.commentsFrom': '来自《{title}》',
      'admin.commentsDel': '删除',
      'admin.commentsDelConfirm': '确定删除这条评论？此操作不可恢复。',
      'admin.guestBlock': '请先登录管理员账号后访问后台',
      'admin.needAdmin': '当前账号不是管理员，无法访问后台。',
      'admin.goLogin': '前往登录',
      'admin.loading': '正在加载后台数据…',
      'admin.refresh': '刷新',
      'admin.footer': '当前登录：{name}（{role}）· Worker：{remote}',
      'admin.roleAdmin': '管理员',
      'admin.roleUser': '普通用户',
      'admin.remoteOn': '已连接',
      'admin.remoteOff': '离线（仅本机）',

      /* 全局提示 / Toast */
      'toast.guestBlock': '游客模式：只能浏览，登录后才能发文、编辑或管理内容。',
      'toast.guestLogin': '去登录',
      'toast.staticUpdate': '网站内容已在其他设备/渠道更新，是否加载最新版本？',
      'toast.reloadNow': '立即刷新',
      'toast.postsSync': '检测到新发布的文章，已为你同步最新内容。',
      'toast.untitled': '(未命名)',

      /* 页脚 */
      'footer.copy': '© 2026 模块学习 · 静态站点',
      'footer.build': '◇ v2.0 · {n} notes',
      'footer.buildCloud': '☁ v2.0 · {n} notes',

      /* 封面 */
      'splash.waking': '正在唤醒模块',

      /* 登录 / 注册页 */
      'auth.title': '登录 / 注册 · 模块学习',
      'auth.brand': '模块学习',
      'auth.sub': '登录后即可浏览全部笔记、发布与管理自己的学习内容。',
      'auth.tabLogin': '登录',
      'auth.tabRegister': '注册新账号',
      'auth.loginOk': '登录',
      'auth.registerOk': '注册并登录',
      'auth.backGuest': '← 暂不登录，先逛逛主站（只读模式）',
      'auth.captchaLabel': '人机验证 *',
      'auth.captchaHint': '（输入右图数字，点击图片刷新）',
      'auth.captchaPlaceholder': '4 位数字',
      'auth.captchaTitle': '点击刷新',
      'auth.captchaAlt': '验证码',
      'auth.emailLabel': '邮箱 *',
      'auth.emailPlaceholder': '用于登录，保密不公开',
      'auth.nickLabel': '昵称 *',
      'auth.nickPlaceholder': '2-24 位中英文/数字',
      'auth.pwdLabel': '密码 *',
      'auth.pwdPlaceholder': '至少 6 位',
      'auth.pwd2Label': '确认密码 *',
      'auth.pwd2Placeholder': '再次输入密码',
      'auth.remember': '自动登录（下次进入网站免输入）',
      'auth.accountLabel': '账号 *',
      'auth.accountHint': '（邮箱或昵称）',
      'auth.accountPlaceholder': '输入邮箱或昵称',
      'auth.pwdLoginPlaceholder': '输入密码',
      'auth.noAccount': '还没有账号？',
      'auth.goRegister': '立即注册',
      'auth.errEmail': '⚠ 请输入正确的邮箱地址',
      'auth.errNick': '⚠ 昵称需为 2-24 位',
      'auth.errPwdShort': '⚠ 密码至少 6 位',
      'auth.errPwdMismatch': '⚠ 两次输入的密码不一致',
      'auth.errCaptcha': '⚠ 请输入右侧验证码',
      'auth.registering': '注册中…',
      'auth.errAccount': '⚠ 请输入邮箱或昵称',
      'auth.errPwd': '⚠ 请输入密码',
      'auth.errCaptchaLoad': '⚠ 验证码未加载完成，请点击图片刷新后重试',
      'auth.logging': '登录中…',
      'auth.success': '✓ 成功，正在进入主界面…'
    },

    'en': {
      /* Topbar */
      'topbar.menu': 'Open directory',
      'topbar.back': 'Go back',
      'topbar.forward': 'Go forward',
      'topbar.brandHome': 'MODULARITY home',
      'topbar.brand': 'Module Notes<em>MODULARITY</em>',
      'topbar.search': 'Search notes, tags…',
      'topbar.theme': 'Toggle theme',
      'topbar.browser': 'Built-in browser search',
      'topbar.browserTitle': 'Open browser search inside the page',
      'topbar.translator': 'AI translator',
      'topbar.translatorTitle': 'Chinese / English / French / Russian / Japanese / Korean',
      'topbar.write': '＋ Write a note',
      'topbar.mine': 'My edits',
      'topbar.mineTitle': 'My edits: view / modify / delete my posts',
      'topbar.trash': 'Trash',
      'topbar.trashTitle': 'Trash: deleted notes are kept here. Click × to permanently delete.',
      'topbar.resources': 'Resources',
      'topbar.resourcesTitle': 'Resource hub: PDF slides, report templates and code snippets',
      'topbar.auth': 'Sign in / Sign up',
      'topbar.about': 'About',
      'topbar.lang': 'Interface language',

      /* Theme button titles */
      'theme.light': 'Light mode',
      'theme.dark': 'Dark mode',
      'theme.eye': 'Eye-care mode',
      'theme.current': 'Current: {n}, click to switch',

      /* Sidebar */
      'side.nav': 'Navigation',
      'side.home': 'All notes',
      'side.quiz': 'Quiz & Auto-Grading',
      'side.resources': 'Resources',
      'side.about': 'About this site',
      'side.empty': 'No notes yet',
      'side.count': 'notes · updated regularly',

      /* Resource hub */
      'res.breadcrumb': 'Resources',
      'res.title': 'Resource Hub',
      'res.subtitle': 'PDF slides, lab report templates and code snippets — open to all visitors.',
      'res.docTitle': 'Resources · MODULARITY',
      'res.share': '＋ Share a resource',
      'res.all': 'All',
      'res.catPdf': 'PDF slides',
      'res.catReport': 'Report templates',
      'res.catCode': 'Code snippets',
      'res.loading': 'Loading resources…',
      'res.loadFail': 'Failed to load resources. Please try again later.',
      'res.retry': 'Retry',
      'res.empty': 'No resources in this category yet.',
      'res.emptyHint': 'Upload a file or paste a link to make it visible to every visitor.',
      'res.noDesc': 'No description',
      'res.openFile': 'Open file',
      'res.openLink': 'Open link',
      'res.viewCode': 'View code',
      'res.copy': 'Copy code',
      'res.copied': 'Copied',
      'res.close': 'Close',
      'res.uploadTitle': 'Share a resource',
      'res.typeFile': 'Upload file',
      'res.typeLink': 'Paste link',
      'res.typeCode': 'Code snippet',
      'res.fieldCat': 'Category',
      'res.fieldTitle': 'Title',
      'res.fieldDesc': 'Description (optional)',
      'res.fieldFile': 'Choose file',
      'res.fieldUrl': 'Resource link',
      'res.fieldLang': 'Language (optional)',
      'res.fieldCode': 'Code',
      'res.fileHint': 'PDF / Word / Excel / PPT / code text / archives, up to 10MB each.',
      'res.publish': 'Publish',
      'res.publishing': 'Publishing…',
      'res.reading': 'Reading file…',
      'res.cancel': 'Cancel',
      'res.required': 'Please enter a title',
      'res.needFile': 'Please choose a file',
      'res.needUrl': 'Please enter a link starting with http(s)://',
      'res.needCode': 'Please enter the code',
      'res.tooLarge': 'File must be 10MB or smaller',
      'res.delete': 'Delete',
      'res.deleteTitle': 'Delete resource',
      'res.confirmDelete': 'Delete “{title}”? This cannot be undone.',
      'res.deleting': 'Deleting…',

      /* Major categories */
      'major.gongke': 'Engineering',
      'major.yingyu': 'English',
      'major.shuxue': 'Mathematics',
      'major.bianchengyuyan': 'Programming',

      /* Article category (category) mapping */
      'cat.css': 'CSS',
      'cat.javascript': 'JavaScript',
      'cat.http': 'Networking',
      'cat.typescript': 'TypeScript',
      'cat.perf': 'Performance',
      'cat.devops': 'Engineering',
      'cat.kaoyan-english': 'Postgraduate English',
      'cat.kaoyan-math': 'Postgraduate Math',
      'cat.gaodengshuxue': 'Advanced Mathematics',
      'cat.dianli-dianzi': 'Power Electronics',
      'cat.dianli-xitong': 'Power Systems',
      'cat.yuanchuang': 'Original',

      /* Home */
      'home.heroTitle': 'Turn notes into<br>a searchable asset',
      'home.heroDesc': 'Key takeaways from CSS layout, JavaScript internals, HTTP caching, TypeScript and engineering practice. Every note comes with runnable code rather than vague concepts.',
      'home.notesUnit': 'notes',
      'home.tagsUnit': 'tags',
      'home.readingUnit': 'minutes of reading',
      'home.codeComment': '/* lessons learned, written down */',
      'home.catNotes': ' notes',
      'home.searchResult': 'Search results',
      'home.allArticles': 'All notes',
      'home.articlesCount': '{n} notes',
      'home.chipAll': 'All',
      'home.emptyTitle': 'No matching notes found.',
      'home.emptyHint': 'Try another keyword, or click “All” to reset filters.',
      'home.hotTitle': '🔥 Popular notes',
      'home.hotHint': 'By views',
      'home.latest': '★ Latest · ',
      'home.readFull': 'Read more →',
      'home.docTitle': 'MODULARITY · Module Notes',

      /* Article detail */
      'art.breadcrumbHome': 'Home',
      'art.minutesRead': ' min read',
      'art.viewsCount': ' views',
      'art.me': ' (me)',
      'art.ownerNote': 'You published this note. Edit it anytime — changes are saved automatically.',
      'art.editMine': 'Edit my note',
      'art.ownerReadOnly': 'Site content is read-only. Only the author can edit it.',
      'art.attachments': 'Attachments ({n})',
      'art.prev': '← Previous',
      'art.next': 'Next →',
      'art.back': '← Back',
      'art.backDir': 'Directory →',
      'art.homeDir': 'All notes',
      'art.toc': 'On this page',
      'art.copyCode': 'Copy',
      'art.copied': 'Copied',
      'art.fontSize': 'Font size',
      'art.backToTop': 'Back to top',
      'art.docTitle': '{title} · Module Notes',

      /* About page */
      'about.breadcrumb': 'About this site',
      'about.title': 'About “Module Notes”',
      'about.subtitle': 'A pure static writing site',
      'about.notesCount': ' notes',
      'about.p1': 'A static site with no frameworks or build tools: HTML for structure, CSS for layout, vanilla JavaScript for routing and rendering. Everything runs in the browser — deployment only means uploading static files.',
      'about.h2Tech': 'How it works',
      'about.liRoute': '<strong>Routing</strong>: a hash-based front-end router. Refreshing or sharing a link always opens the right page;',
      'about.liRender': '<strong>Rendering</strong>: each note lives in its own module under assets/js/posts/. Table of contents and code highlighting are generated on the detail page;',
      'about.liHighlight': '<strong>Highlighting</strong>: a built-in lightweight syntax highlighter for JS / TS / CSS / HTML / Bash — no external CDN;',
      'about.liTheme': '<strong>Theme</strong>: one-click light / dark toggle, saved locally.',
      'about.h2Tree': 'Directory structure',
      'about.h2HowTo': 'How to write a new note',
      'about.howToP': 'Create a module under assets/js/posts/, register it with window.POSTS.push({ ... }), and include the script in index.html. Each note is a standalone file, easy to inspect and edit. Wrap code in <pre><code class="language-xx"> and the page automatically adds syntax highlighting and a copy button.',
      'about.h2Content': 'About the content',
      'about.contentP': 'All notes come from real-world problem-solving. Conclusions are meant to be verifiable — if a note disagrees with your own practice, trust the code and the observed behavior.',
      'about.quote': 'The best time to write docs is right after you fill the pit you fell into.',
      'about.docTitle': 'About · Module Notes',

      /* Trash */
      'trash.breadcrumb': 'Trash',
      'trash.title': 'Trash',
      'trash.subtitle': 'Deleted notes are stored here',
      'trash.count': ' notes',
      'trash.empty': 'Trash is empty.<br>Deleted notes land here first; only clicking × removes them forever.',
      'trash.hint': 'Deleted notes are moved here first and do not disappear immediately. <b>Restore</b> puts them back; clicking <b>×</b> opens a confirm bar — <b>Confirm</b> permanently deletes (irreversible), <b>Cancel</b> keeps the note in trash.',
      'trash.deletedAt': 'Deleted {t}',
      'trash.restore': '↩ Restore',
      'trash.restoreTitle': 'Restore to its original position',
      'trash.delTitle': 'Permanently delete, irreversible',
      'trash.confirm': 'Permanently delete “{title}”? This cannot be undone.',
      'trash.confirmYes': 'Delete permanently',
      'trash.confirmNo': 'Cancel',
      'trash.restoredToast': 'Note restored to its original position',
      'trash.view': 'View',
      'trash.inToast': 'Moved to trash. Restore or delete it in the trash can at the top.',
      'trash.openToast': 'Open trash',
      'trash.docTitle': 'Trash · Module Notes',

      /* 404 */
      'nf.message': 'This page does not exist or has been moved.',
      'nf.backHome': 'Back to all notes',
      'nf.docTitle': '404 · Module Notes',

      /* User menu / profile */
      'user.menuSettings': '⚙ Settings',
      'user.menuLogout': '↪ Sign out',
      'user.profileTitle': 'Profile',
      'user.pfEmail': 'Email (private)',
      'user.pfNick': 'Current nickname',
      'user.pfAvatar': 'Avatar',
      'user.pfAvatarHint': '(square recommended, ≤ 1MB, auto-compressed)',
      'user.pfAvatarUpload': 'Upload image',
      'user.pfAvatarRemove': 'Remove',
      'user.pfAvatarBadType': 'Only PNG / JPG / GIF / WebP images are supported',
      'user.pfAvatarTooLarge': 'Image too large, please pick one smaller than 4MB',
      'user.pfGender': 'Gender',
      'user.genderUnset': 'Not set',
      'user.genderMale': 'Male',
      'user.genderFemale': 'Female',
      'user.genderSecret': 'Secret',
      'user.pfZodiac': 'Zodiac sign',
      'user.pfPref': 'Interests',
      'user.pfPrefHint': '(favorite tech areas, e.g. CSS / JS / Networking)',
      'user.pfPrefPlaceholder': 'Optional',
      'user.pfNewNick': 'Change nickname',
      'user.pfNewNickPlaceholder': 'Enter a new nickname (2-24 chars)',
      'user.pfChangePwd': 'Change password',
      'user.pfChangePwdHint': '(fill in the old password first)',
      'user.pfOldPwdPlaceholder': 'Current password',
      'user.pfNewPwdPlaceholder': 'New password (at least 6 chars)',
      'user.pfNewPwd2Placeholder': 'Confirm new password',
      'user.pfClose': 'Close',
      'user.pfSave': 'Save changes',
      'user.pfNeedOldPwd': 'Please enter your current password',
      'user.pfNewPwdTooShort': 'New password must be at least 6 characters',
      'user.pfPwdMismatch': 'The two new passwords do not match',
      'user.pfSaved': '✓ Saved. Click × to close.',
      'user.pfLikes': '👍 Liked by me',
      'user.pfCollects': '⭐ Collected by me',
      'user.pfLoading': 'Loading…',
      'user.pfReactEmpty': 'Nothing yet — like or collect some notes first.',
      'user.pfReactNeedLogin': 'Sign in to view your liked / collected posts',

      /* Article page: like / collect buttons */
      'art.like': 'Like',
      'art.collect': 'Collect',
      'art.likedTip': 'Liked',
      'art.unlikedTip': 'Like removed',
      'art.collectedTip': 'Collected',
      'art.uncollectedTip': 'Collection removed',

      /* Admin: reactions stats */
      'admin.statLikes': 'Total likes',
      'admin.statCollects': 'Total collects',
      'admin.statOverview': 'Overview',
      'admin.refresh': 'Refresh',

      /* My edits modal */
      'mine.title': 'My edits',
      'mine.empty': 'You have not published any notes yet.<br><b>Click “＋ Write a note” in the top bar to create the first one.</b>',
      'mine.footerCount': '{n} notes · list refreshes automatically after saving or deleting',
      'mine.close': 'Close',
      'mine.new': '＋ New note',
      'mine.view': 'View',
      'mine.edit': 'Edit / Save',
      'mine.del': 'Delete',
      'mine.inTrashState': 'Moved to trash · {n} notes left',

      /* Admin panel /admin */
      'admin.brand': 'Admin',
      'admin.title': 'Modularity · Admin Panel',
      'admin.logout': 'Sign out',
      'admin.logoutTip': 'You will be redirected to the login page',
      'admin.tabOverview': '📊 Overview',
      'admin.tabPosts': '📝 Posts',
      'admin.tabComments': '💬 Comments',
      'admin.statPosts': 'Cloud posts',
      'admin.statComments': 'Total comments',
      'admin.statUsers': 'Registered users',
      'admin.statRecent': 'Recent activity',
      'admin.postsTitle': 'All posts (including built-in notes)',
      'admin.postsCloud': 'Cloud',
      'admin.postsBuiltin': 'Built-in',
      'admin.postsBuiltinHint': 'Built-in notes are static files. Edit posts/*.js locally and upload to GitHub.',
      'admin.postsNew': '＋ New cloud post',
      'admin.postsView': 'View',
      'admin.postsEdit': 'Edit',
      'admin.postsDel': 'Delete',
      'admin.postsDelConfirm': 'Delete "{title}"? This cannot be undone.',
      'admin.postsEmpty': 'No cloud posts yet. Click "＋ New cloud post" to publish the first one.',
      'admin.commentsTitle': 'All comments (newest first)',
      'admin.commentsEmpty': 'No comments yet.',
      'admin.commentsFrom': 'From "{title}"',
      'admin.commentsDel': 'Delete',
      'admin.commentsDelConfirm': 'Delete this comment? This cannot be undone.',
      'admin.guestBlock': 'Please sign in with an admin account to access the panel.',
      'admin.needAdmin': 'This account is not an admin. Access denied.',
      'admin.goLogin': 'Go to sign in',
      'admin.loading': 'Loading admin data…',
      'admin.refresh': 'Refresh',
      'admin.footer': 'Signed in as: {name} ({role}) · Worker: {remote}',
      'admin.roleAdmin': 'Admin',
      'admin.roleUser': 'User',
      'admin.remoteOn': 'Connected',
      'admin.remoteOff': 'Offline (local only)',

      /* Global toasts */
      'toast.guestBlock': 'Guest mode: browsing only. Sign in to write, edit or manage content.',
      'toast.guestLogin': 'Sign in',
      'toast.staticUpdate': 'The site has been updated on another device. Load the latest version?',
      'toast.reloadNow': 'Reload now',
      'toast.postsSync': 'New published notes detected. Latest content synced for you.',
      'toast.untitled': '(untitled)',

      /* Footer */
      'footer.copy': '© 2026 MODULARITY · Static site',
      'footer.build': '◇ v2.0 · {n} notes',
      'footer.buildCloud': '☁ v2.0 · {n} notes',

      /* Splash */
      'splash.waking': 'Waking up modules…',

      /* Auth page */
      'auth.title': 'Sign in / Sign up · MODULARITY',
      'auth.brand': 'MODULARITY',
      'auth.sub': 'Sign in to browse all notes and publish / manage your own study content.',
      'auth.tabLogin': 'Sign in',
      'auth.tabRegister': 'Create account',
      'auth.loginOk': 'Sign in',
      'auth.registerOk': 'Register & sign in',
      'auth.backGuest': '← Skip sign in, browse the site first (read-only)',
      'auth.captchaLabel': 'CAPTCHA *',
      'auth.captchaHint': '(type the digits on the right, click image to refresh)',
      'auth.captchaPlaceholder': '4 digits',
      'auth.captchaTitle': 'Click to refresh',
      'auth.captchaAlt': 'CAPTCHA',
      'auth.emailLabel': 'Email *',
      'auth.emailPlaceholder': 'Used for sign-in, kept private',
      'auth.nickLabel': 'Nickname *',
      'auth.nickPlaceholder': '2-24 letters / digits',
      'auth.pwdLabel': 'Password *',
      'auth.pwdPlaceholder': 'At least 6 characters',
      'auth.pwd2Label': 'Confirm password *',
      'auth.pwd2Placeholder': 'Re-enter the password',
      'auth.remember': 'Keep me signed in (skip password next time)',
      'auth.accountLabel': 'Account *',
      'auth.accountHint': '(email or nickname)',
      'auth.accountPlaceholder': 'Enter email or nickname',
      'auth.pwdLoginPlaceholder': 'Enter password',
      'auth.noAccount': 'No account yet?',
      'auth.goRegister': 'Register now',
      'auth.errEmail': '⚠ Please enter a valid email address',
      'auth.errNick': '⚠ Nickname must be 2-24 characters',
      'auth.errPwdShort': '⚠ Password must be at least 6 characters',
      'auth.errPwdMismatch': '⚠ The two passwords do not match',
      'auth.errCaptcha': '⚠ Please enter the CAPTCHA on the right',
      'auth.registering': 'Registering…',
      'auth.errAccount': '⚠ Please enter your email or nickname',
      'auth.errPwd': '⚠ Please enter your password',
      'auth.errCaptchaLoad': '⚠ CAPTCHA not loaded yet. Click the image to refresh and retry.',
      'auth.logging': 'Signing in…',
      'auth.success': '✓ Success, entering the site…'
    }
  };

  /* 默认语言：用户手动选择优先，否则按浏览器语言推断 */
  function detectLang() {
    try {
      var saved = localStorage.getItem(LS_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    var nav = (navigator.language || 'zh-CN').toLowerCase();
    /* 英文系浏览器（en-US / en-GB ...）→ en；其余一律回退中文（默认面向国内考研笔记受众） */
    return nav.indexOf('en') === 0 ? 'en' : 'zh-CN';
  }

  var currentLang = detectLang();

  /* 取词条；带参数时 {key} 占位符替换 */
  function t(key, params) {
    var dict = DICT[currentLang] || DICT['zh-CN'];
    var str = dict[key];
    if (str == null) {
      /* 英文缺失时回退中文，中文缺失时返回 key 便于排查 */
      str = (DICT['zh-CN'][key] != null) ? DICT['zh-CN'][key] : key;
    }
    if (params && typeof params === 'object') {
      str = String(str).replace(/\{(\w+)\}/g, function (_, k) {
        return params[k] != null ? String(params[k]) : _;
      });
    }
    return str;
  }

  /* 遍历 DOM：data-i18n 改 textContent，data-i18n-placeholder 改 placeholder，
     data-i18n-title 改 title。忽略含 HTML 的词条（如首页 hero 标题）。 */
  function applyDom(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(function (node) {
      var str = t(node.getAttribute('data-i18n'));
      /* 词条里含 HTML（<br> / <strong> 等）用 innerHTML，其余用 textContent */
      if (/<[a-z/][^>]*>/i.test(str)) node.innerHTML = str;
      else node.textContent = str;
    });
    (root || document).querySelectorAll('[data-i18n-placeholder]').forEach(function (node) {
      node.setAttribute('placeholder', t(node.getAttribute('data-i18n-placeholder')));
    });
    (root || document).querySelectorAll('[data-i18n-title]').forEach(function (node) {
      node.setAttribute('title', t(node.getAttribute('data-i18n-title')));
    });
    (root || document).querySelectorAll('[data-i18n-aria]').forEach(function (node) {
      node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria')));
    });
    /* 更新 <html lang> 让屏幕阅读器与浏览器翻译插件知道当前语言 */
    document.documentElement.setAttribute('lang', currentLang === 'en' ? 'en' : 'zh-CN');
  }

  /* 切换语言：保存选择 → 更新 DOM → 通知全站重渲染（app.js 会监听这个事件） */
  function setLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = 'zh-CN';
    currentLang = lang;
    try { localStorage.setItem(LS_KEY, lang); } catch (e) {}
    applyDom(document);
    /* 顶栏语言按钮自身文案 */
    document.querySelectorAll('.lang-current').forEach(function (n) {
      n.textContent = lang === 'en' ? 'EN' : '中';
    });
    /* 通知主应用重渲染当前视图 */
    window.dispatchEvent(new CustomEvent('fn-langchange', { detail: { lang: lang } }));
  }

  function getLang() { return currentLang; }
  function isEn() { return currentLang === 'en'; }

  window.FNI18N = {
    t: t,
    setLang: setLang,
    getLang: getLang,
    isEn: isEn,
    applyDom: applyDom,
    SUPPORTED: SUPPORTED
  };

  /* DOMContentLoaded 后立刻把静态文案刷成当前语言 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { applyDom(document); });
  } else {
    applyDom(document);
  }
})();
