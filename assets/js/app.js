/* 应用逻辑：路由 / 渲染 / 搜索 / 主题 / 目录 */
(function () {
  'use strict';

  var FN = window.FNCommunity || null;
  var VIEWS = window.FNViews || null;

  /* ---------------- 语言包 ---------------- */
  /* t() 为动态渲染文案提供翻译入口；未加载语言包时回退中文原文 */
  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }
  /* 门类（major）存储用中文原值，展示时按当前语言映射成英文 */
  var MAJOR_KEY = { '工科': 'major.gongke', '英语': 'major.yingyu', '数学': 'major.shuxue', '政治': 'major.zhengzhi', '编程语言': 'major.bianchengyuyan' };
  function majorLabel(m) {
    var k = MAJOR_KEY[m];
    return k ? t(k) : m;
  }

  /* 文章字段按当前语言取值：英文模式优先 title_en / desc_en，缺字段回退中文原文。
     正文 content 一律保持中文原文不翻译（设计约定）。 */
  function postTitle(p) { return (window.FNI18N && window.FNI18N.isEn() && p.title_en) ? p.title_en : p.title; }
  function postDesc(p) { return (window.FNI18N && window.FNI18N.isEn() && p.desc_en) ? p.desc_en : p.desc; }

  /* 文章分类（category）按当前语言映射成英文，未收录的分类保持原文 */
  var CAT_KEY = {
    'CSS': 'cat.css', 'JavaScript': 'cat.javascript', '网络': 'cat.http',
    'TypeScript': 'cat.typescript', '性能': 'cat.perf', '工程化': 'cat.devops',
    '考研英语': 'cat.kaoyan-english', '考研数学': 'cat.kaoyan-math', '考研政治': 'cat.kaoyan-politics',
    '高等数学': 'cat.gaodengshuxue', '电力电子': 'cat.dianli-dianzi',
    '电力系统': 'cat.dianli-xitong', '原创': 'cat.yuanchuang'
  };
  function catLabel(c) {
    var k = CAT_KEY[c];
    return k ? t(k) : c;
  }

  /* 合并内置文章 + 本机用户文章（用户文章按更新时间优先） */
  function buildPosts() {
    var builtin = (window.POSTS || []).slice();
    var user = FN ? FN.loadPosts() : [];
    var all = builtin.concat(user).sort(function (a, b) {
      var ta = (a.updatedAt || 0), tb = (b.updatedAt || 0);
      if (tb !== ta) return tb - ta;
      return a.date < b.date ? 1 : -1;
    });
    /* 过滤掉已软删除（在回收站）的文章 */
    var trashSlugs = {};
    loadTrash().forEach(function (p) { trashSlugs[p.slug] = true; });
    return all.filter(function (p) { return !trashSlugs[p.slug]; });
  }

  var POSTS = buildPosts();

  var el = {
    view: document.getElementById('view'),
    nav: document.getElementById('sidebarNav'),
    postCount: document.getElementById('postCount'),
    search: document.getElementById('searchInput'),
    themeBtn: document.getElementById('themeBtn'),
    menuBtn: document.getElementById('menuBtn'),
    sidebar: document.getElementById('sidebar'),
    scrim: document.getElementById('scrim'),
    progress: document.getElementById('progressBar'),
    footerBuild: document.getElementById('footerBuild')
  };

  /* ---------------- 回收站（软删除） ---------------- */
  var LS_TRASH = 'fn-trash';
  function loadTrash() {
    try {
      var arr = JSON.parse(localStorage.getItem(LS_TRASH) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveTrash(arr) {
    try { localStorage.setItem(LS_TRASH, JSON.stringify(arr)); } catch (e) {}
  }
  function pushToTrash(post) {
    var arr = loadTrash();
    /* 去重：同 slug 已存在则先移除再推入 */
    arr = arr.filter(function (p) { return p.slug !== post.slug; });
    /* 关键：必须完整保留远端定位字段（issueNumber / isUserPost / isMine / author），
       否则「永久删除」时无法真正调 Worker DELETE，文章会从 Worker 端复活，
       造成「删除→刷新→又出现」的死循环。 */
    arr.unshift({
      slug: post.slug, title: post.title, desc: post.desc,
      major: post.major, category: post.category, tags: post.tags,
      date: post.date, minutes: post.minutes, content: post.content,
      issueNumber: post.issueNumber,
      isUserPost: post.isUserPost, isMine: post.isMine, author: post.author,
      rawHtml: post.rawHtml, title_en: post.title_en, desc_en: post.desc_en,
      deletedAt: Date.now()
    });
    saveTrash(arr);
    updateTrashBadge();
  }
  function removeFromTrash(slug) {
    var arr = loadTrash().filter(function (p) { return p.slug !== slug; });
    saveTrash(arr);
    updateTrashBadge();
  }
  function updateTrashBadge() {
    var badge = document.getElementById('trashBadge');
    if (!badge) return;
    var n = loadTrash().length;
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }

  var state = { tag: '全部', q: '', major: '', showAll: false };
  /* 内置门类只提供展示元数据；自定义门类从文章中按首次出现顺序追加。 */
  var BUILTIN_MAJORS = ['工科', '英语', '数学', '政治', '编程语言'];
  var MAJOR_SLUG  = { '工科': 'gongke', '英语': 'yingyu', '数学': 'shuxue', '政治': 'zhengzhi', '编程语言': 'bianchenggyuyan' };
  var SLUG_MAJOR  = { gongke: '工科', yingyu: '英语', shuxue: '数学', zhengzhi: '政治', bianchenggyuyan: '编程语言' };
  var MAJOR_ICON  = { '工科': 'zap', '英语': 'languages', '数学': 'sigma', '政治': 'landmark', '编程语言': 'code' };
  var MAJOR_COVER = {
    '工科':        'assets/images/covers/cat-engineering.jpg',
    '英语':        'assets/images/covers/cat-english.jpg',
    '数学':        'assets/images/covers/cat-math.jpg',
    '编程语言':     'assets/images/covers/cat-programming.jpg'
  };
  function cleanMajor(value) {
    return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, '').trim().replace(/\s+/g, ' ').slice(0, 30);
  }
  function majorOf(p) {
    var major = cleanMajor(p && p.major);
    if (major) return major;
    /* 仅为缺少 major 的旧文章按原 category 推断门类。 */
    var c = p.category || '';
    if (c === '电力电子' || c === '电力系统' || c === '电气工程') return '工科';
    if (c === '英语' || c === 'English') return '英语';
    if (c === '数学') return '数学';
    if (c === '考研政治' || c === '政治') return '政治';
    return '编程语言';
  }
  function majorNames() {
    var names = BUILTIN_MAJORS.slice();
    POSTS.forEach(function (p) {
      var m = majorOf(p);
      if (names.indexOf(m) === -1) names.push(m);
    });
    return names;
  }
  function majorSlug(major) { return MAJOR_SLUG[major] || encodeURIComponent(major); }
  function majorIcon(major) { return MAJOR_ICON[major] || 'folder-open'; }
  function majorCatalog() {
    return majorNames().map(function (name) {
      return {
        name: name,
        slug: majorSlug(name),
        icon: majorIcon(name),
        cover: MAJOR_COVER[name] || '',
        builtin: BUILTIN_MAJORS.indexOf(name) !== -1
      };
    });
  }
  var tocLinks = [];
  var headings = [];
  var ticking = false;

  /* 侧边栏门类折叠状态：默认收起，只显示门类标题；点击门类才展开文章列表。
     状态存 sessionStorage，刷新不丢；正在阅读的文章所在门类自动展开。 */
  function loadMajorOpen() {
    try {
      var obj = JSON.parse(sessionStorage.getItem('fn-major-open') || '{}');
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }
  function saveMajorOpen(obj) {
    try { sessionStorage.setItem('fn-major-open', JSON.stringify(obj)); } catch (e) {}
  }

  /* ---------------- utils ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function relTime(ts) {
    var ms = Number(ts) || 0;
    if (!ms) return '';
    var diff = Date.now() - ms;
    if (diff < 60 * 1000) return t('cmt.justNow');
    if (diff < 60 * 60 * 1000) return t('cmt.minutesAgo', { n: Math.floor(diff / 60000) });
    if (diff < 24 * 3600 * 1000) return t('cmt.hoursAgo', { n: Math.floor(diff / 3600000) });
    if (diff < 7 * 24 * 3600 * 1000) return t('cmt.daysAgo', { n: Math.floor(diff / 86400000) });
    var d = new Date(ms);
    return t('cmt.monthDay', { m: d.getMonth() + 1, d: d.getDate() });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function bySlug(slug) {
    for (var i = 0; i < POSTS.length; i++) if (POSTS[i].slug === slug) return POSTS[i];
    return null;
  }
  function refreshPosts() { POSTS = buildPosts(); }

  /* ---------------- 笔记互链 ----------------
   * 语法：[[slug]] / [[标题]] / [[slug|显示文字]]
   * 标题支持中英文标题匹配；解析不到时保留原文并标红。
   * 反向链接：扫描全部笔记正文，谁引用了当前笔记就列出来。
   * 相关笔记：手动挑选，存 Worker 隐藏 issue，公开可见。 */
  var NOTE_LINK_RE = /\[\[([^\[\]\n]{1,160})\]\]/g;

  function findNoteByRef(ref) {
    var key = String(ref == null ? '' : ref).trim();
    if (!key) return null;
    var direct = bySlug(key);
    if (direct) return direct;
    var lower = key.toLowerCase();
    for (var i = 0; i < POSTS.length; i++) {
      var p = POSTS[i];
      if ((p.title && p.title.toLowerCase() === lower) ||
          (p.title_en && p.title_en.toLowerCase() === lower)) return p;
    }
    return null;
  }

  function renderNoteLinks(html) {
    var src = String(html == null ? '' : html);
    if (src.indexOf('[[') === -1) return src;
    return src.replace(NOTE_LINK_RE, function (whole, inner) {
      var parts = inner.split('|');
      var p = findNoteByRef(parts[0]);
      var label = (parts[1] || '').trim();
      if (!p) {
        return '<span class="note-inline note-missing" title="' + esc(t('note.notFound')) + '">[[' + esc(inner) + ']]</span>';
      }
      return '<a class="note-inline" href="#/post/' + encodeURIComponent(p.slug) + '">' +
        esc(label || postTitle(p)) + '</a>';
    });
  }

  /* 正文中引用到的笔记（用于反向链接） */
  function noteRefsIn(html) {
    var out = [];
    var src = String(html == null ? '' : html);
    if (src.indexOf('[[') === -1) return out;
    var re = new RegExp(NOTE_LINK_RE.source, 'g');
    var m;
    while ((m = re.exec(src)) !== null) {
      var p = findNoteByRef(m[1].split('|')[0]);
      if (p) out.push(p);
    }
    return out;
  }

  function renderBacklinks(post) {
    var seen = {};
    var items = [];
    POSTS.forEach(function (p) {
      if (p.slug === post.slug) return;
      var hit = noteRefsIn(p.content).some(function (x) { return x.slug === post.slug; });
      if (hit && !seen[p.slug]) { seen[p.slug] = true; items.push(p); }
    });
    if (!items.length) return '';
    return '<section class="note-related note-backlinks"><h3>' + t('note.backlinks') + '</h3>' +
      '<div class="note-rel-list">' + items.map(function (p) {
        return '<a class="note-chip" href="#/post/' + encodeURIComponent(p.slug) + '">↩ ' + esc(postTitle(p)) + '</a>';
      }).join('') + '</div></section>';
  }

  function relatedChip(item) {
    var p = bySlug(item.slug);
    var title = p ? postTitle(p) : (item.title || item.slug);
    return '<a class="note-chip" href="#/post/' + encodeURIComponent(item.slug) + '">📎 ' + esc(title) + '</a>';
  }

  function renderRelated(post, list) {
    var box = document.getElementById('relatedBlock');
    if (!box) return;
    var canEdit = true;
    var chips = list && list.length
      ? list.map(relatedChip).join('')
      : '<span class="note-rel-empty">' + t('note.relatedEmpty') + '</span>';
    box.innerHTML = '<section class="note-related"><h3>' + t('note.related') +
      (canEdit ? ' <button type="button" class="note-rel-edit" id="noteRelEdit">' + t('note.relatedEdit') + '</button>' : '') +
      '</h3><div class="note-rel-list">' + chips + '</div></section>';
    var btn = document.getElementById('noteRelEdit');
    if (btn) btn.addEventListener('click', function () { openRelatedPicker(post, list || []); });
  }

  /* 按标签匹配推荐相关笔记（取 tag 交集最多的前 n 条） */
  function relatedByTags(post, n) {
    var mine = {}; (post.tags || []).forEach(function (t) { mine[t] = true; });
    if (!Object.keys(mine).length) return [];
    var scored = POSTS.filter(function (p) { return p.slug !== post.slug; }).map(function (p) {
      var s = 0; (p.tags || []).forEach(function (t) { if (mine[t]) s++; });
      if (majorOf(post) && majorOf(p) === majorOf(post)) s += 0.5;
      return { post: p, score: s };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, n || 3).map(function (x) {
      return { slug: x.post.slug, title: postTitle(x.post), auto: true };
    });
  }

  function mountRelated(post) {
    renderRelated(post, []);
    var autoList = relatedByTags(post, 3);
    if (!FN || !FN.fetchRelated) { renderRelated(post, autoList); return; }
    FN.fetchRelated(post.slug).then(function (list) {
      var manual = (list || []).filter(function (x) { return x && x.slug; });
      var merged = manual.slice();
      var haveSlugs = {}; manual.forEach(function (x) { haveSlugs[x.slug] = true; });
      autoList.forEach(function (a) {
        if (!haveSlugs[a.slug] && merged.length < 5) merged.push(a);
      });
      renderRelated(post, merged);
    }).catch(function () { renderRelated(post, autoList); });
  }

  function openRelatedPicker(post, current) {
    var max = 8;
    var selected = {};
    (current || []).forEach(function (x) { selected[x.slug] = true; });
    var rows = POSTS.filter(function (p) { return p.slug !== post.slug; }).map(function (p) {
      return '<label class="note-rel-pick-row"><input type="checkbox" value="' + esc(p.slug) + '"' +
        (selected[p.slug] ? ' checked' : '') + '> <span>' + esc(postTitle(p)) + '</span></label>';
    }).join('');
    var mask = document.createElement('div');
    mask.className = 'ed-mask';
    mask.innerHTML = '<div class="ed-modal note-rel-modal">' +
      '<div class="ed-head"><b>' + t('note.relatedPick') + '</b><button type="button" class="ed-x">×</button></div>' +
      '<div class="ed-body"><div class="note-rel-pick-list">' + rows + '</div>' +
      '<div class="note-rel-state" id="relPickState"></div></div>' +
      '<div class="ed-foot"><span></span><span class="ed-actions">' +
      '<button type="button" class="btn ghost" id="relPickCancel">' + t('note.cancel') + '</button>' +
      '<button type="button" class="btn primary" id="relPickSave">' + t('note.save') + '</button>' +
      '</span></div></div>';
    document.body.appendChild(mask);
    var $ = function (s) { return mask.querySelector(s); };
    function close() { mask.remove(); }
    $('.ed-x').addEventListener('click', close);
    $('#relPickCancel').addEventListener('click', close);
    $('#relPickSave').addEventListener('click', async function () {
      var checks = Array.prototype.slice.call(
        mask.querySelectorAll('.note-rel-pick-list input[type=checkbox]:checked'));
      if (checks.length > max) {
        $('#relPickState').textContent = t('note.relatedMax', { n: max });
        return;
      }
      var list = checks.map(function (c) {
        var p = bySlug(c.value);
        return { slug: c.value, title: p ? postTitle(p) : c.value };
      });
      this.disabled = true;
      try {
        await FN.saveRelated(post.slug, list);
        close();
        renderRelated(post, list);
      } catch (e) {
        $('#relPickState').textContent = '⚠ ' + (e && e.message ? e.message : t('note.relatedFail'));
        this.disabled = false;
      }
    });
  }

  /* 权限：远端模式下 Worker 已返回 isMine；降级模式下按本机笔名判断 */
  function isMine(post) {
    if (!post || !post.isUserPost) return false;
    if (typeof post.isMine === 'boolean') return post.isMine;   /* 远端 */
    var me = FN ? FN.getProfile() : null;                        /* 降级 */
    return !!(me && post.author && me.name === post.author);
  }
  function indexOfPost(slug) {
    for (var i = 0; i < POSTS.length; i++) if (POSTS[i].slug === slug) return i;
    return -1;
  }
  function allTags(major) {
    var set = [];
    POSTS.forEach(function (p) {
      if (major && majorOf(p) !== major) return;
      p.tags.forEach(function (t) { if (set.indexOf(t) === -1) set.push(t); });
    });
    return set;
  }
  var DATE_FMT = { year: 'numeric', month: '2-digit', day: '2-digit' };
  function fmtDate(d) {
    if (!d) {
      /* date 为空时用当前时间兜底，避免 Invalid Date */
      var now = new Date();
      return now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0');
    }
    try {
      return new Date(d + 'T00:00:00').toLocaleDateString('zh-CN', DATE_FMT).replace(/\//g, '-');
    } catch (e) { return d; }
  }

  /* ---------------- theme ---------------- */
  /* 四态循环：跟随系统(auto) → 日间 → 夜间 → 护眼 → 跟随系统 */
  var THEME_ORDER = ['auto', 'light', 'dark', 'eye'];
  var THEME_KEY = { auto: 'theme.auto', light: 'theme.light', dark: 'theme.dark', eye: 'theme.eye' };
  var THEME_MEDIA = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function resolveTheme(mode) {
    if (mode === 'auto') return (THEME_MEDIA && THEME_MEDIA.matches) ? 'dark' : 'light';
    return THEME_KEY[mode] ? mode : 'light';
  }

  function setTheme(mode) {
    if (!THEME_KEY[mode]) mode = 'light';
    document.documentElement.setAttribute('data-theme', resolveTheme(mode));
    document.documentElement.setAttribute('data-theme-mode', mode);
    try { localStorage.setItem('fn-theme', mode); } catch (e) {}
    updateThemeBtn();
  }

  function updateThemeBtn() {
    var mode = document.documentElement.getAttribute('data-theme-mode') || 'auto';
    if (!el.themeBtn) return;
    var label = t(THEME_KEY[mode] || mode);
    el.themeBtn.title = label;
    el.themeBtn.setAttribute('aria-label', t('theme.current', { n: label }));
    /* 图标：auto=显示器 / light=太阳 / dark=月亮 / eye=眼睛 */
    var sun = el.themeBtn.querySelector('.i-sun');
    var moon = el.themeBtn.querySelector('.i-moon');
    var eye = el.themeBtn.querySelector('.i-eye');
    var auto = el.themeBtn.querySelector('.i-auto');
    if (sun) sun.style.display = mode === 'light' ? 'block' : 'none';
    if (moon) moon.style.display = mode === 'dark' ? 'block' : 'none';
    if (eye) eye.style.display = mode === 'eye' ? 'block' : 'none';
    if (auto) auto.style.display = mode === 'auto' ? 'block' : 'none';
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('fn-theme'); } catch (e) {}
    setTheme(saved && THEME_KEY[saved] ? saved : 'auto');
    if (THEME_MEDIA) {
      var onChange = function () {
        if ((document.documentElement.getAttribute('data-theme-mode') || 'auto') !== 'auto') return;
        document.documentElement.setAttribute('data-theme', resolveTheme('auto'));
        if (window.lucide) { try { window.lucide.createIcons(); } catch (e) {} }
      };
      if (THEME_MEDIA.addEventListener) THEME_MEDIA.addEventListener('change', onChange);
      else if (THEME_MEDIA.addListener) THEME_MEDIA.addListener(onChange);
    }
  }

  /* ---------------- 字号调节 ---------------- */
  /* 三档：s（小）/ m（默认）/ l（大），存 localStorage，刷新不丢 */
  var FS_LEVELS = ['s', 'm', 'l'];
  var FS_LABEL = { s: 'A-', m: 'A', l: 'A+' };
  function loadFs() {
    try {
      var v = localStorage.getItem('fn-fs');
      if (FS_LEVELS.indexOf(v) !== -1) return v;
    } catch (e) {}
    return 'm';
  }
  function setFs(level) {
    if (FS_LEVELS.indexOf(level) === -1) return;
    document.documentElement.setAttribute('data-fs', level);
    try { localStorage.setItem('fn-fs', level); } catch (e) {}
    document.querySelectorAll('.font-size-ctrl button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-fs-level') === level);
    });
  }
  function buildFontSizeCtrl() {
    return '<div class="font-size-ctrl" role="group" aria-label="' + t('art.fontSize') + '">' +
      '<span class="fs-label">' + t('art.fontSize') + '</span>' +
      FS_LEVELS.map(function (lv) {
        return '<button type="button" data-fs-level="' + lv + '" title="' + FS_LABEL[lv] + '">' + FS_LABEL[lv] + '</button>';
      }).join('') + '</div>';
  }
  function bindFontSizeCtrl(root) {
    (root || document).querySelectorAll('.font-size-ctrl button').forEach(function (b) {
      b.addEventListener('click', function () { setFs(b.getAttribute('data-fs-level')); });
    });
  }

  /* ---------------- sidebar ---------------- */
  var NAV_ICONS = { home: 'home', quiz: 'clipboard-list', vocab: 'graduation-cap', feed: 'sparkles', resources: 'folder-open', feedback: 'mail', about: 'info', guide: 'compass' };

  /* 默认全展开（fresh start），让用户一眼看到所有笔记 */
  function defaultMajorOpen() {
    var o = {};
    majorNames().forEach(function (m) { o[m] = true; });
    return o;
  }

  /* 学习进度：本地存储访问记录，计算本周已学天数 / 连续天数 */
  var LS_PROGRESS = 'fn-progress-days';
  function loadProgressDays() {
    try { return JSON.parse(localStorage.getItem(LS_PROGRESS) || '{}'); } catch (e) { return {}; }
  }
  function markTodayStudied() {
    try {
      var days = loadProgressDays();
      var today = new Date().toISOString().slice(0, 10);
      days[today] = true;
      /* 只保留最近 90 天 */
      Object.keys(days).forEach(function (k) {
        if (new Date(k).getTime() < Date.now() - 90 * 86400000) delete days[k];
      });
      localStorage.setItem(LS_PROGRESS, JSON.stringify(days));
    } catch (e) {}
  }
  function computeProgress() {
    var days = loadProgressDays();
    /* 本周一到今天 */
    var now = new Date();
    var dow = (now.getDay() + 6) % 7; /* 周一=0 */
    var monday = new Date(now); monday.setHours(0, 0, 0, 0); monday.setDate(now.getDate() - dow);
    var weekDays = 0;
    for (var i = 0; i <= dow; i++) {
      var d = new Date(monday); d.setDate(monday.getDate() + i);
      if (days[d.toISOString().slice(0, 10)]) weekDays++;
    }
    /* 连续天数（昨天开始往回数） */
    var streak = 0;
    var cur = new Date(); cur.setHours(0, 0, 0, 0);
    if (days[cur.toISOString().slice(0, 10)]) streak++;
    for (var j = 1; j < 60; j++) {
      var prev = new Date(cur); prev.setDate(cur.getDate() - j);
      if (days[prev.toISOString().slice(0, 10)]) streak++;
      else break;
    }
    return { weekDays: weekDays, streak: streak };
  }
  /* 每次路由变更都打个学习标记 */
  window.addEventListener('hashchange', markTodayStudied);

  function renderSidebar(activeSlug) {
    /* 按门类分组，自定义门类随文章自动出现。 */
    var majors = majorNames();
    var groups = {};
    majors.forEach(function (m) { groups[m] = []; });
    POSTS.forEach(function (p) {
      var m = majorOf(p);
      if (!groups[m]) groups[m] = [];
      groups[m].push(p);
    });

    /* 导航入口：全部用 Lucide 图标，单行省略 */
    var navBtn = function (cls, href, iconKey, label) {
      return '<a class="nav-item' + cls + '" href="' + href + '" title="' + esc(label) + '">' +
        '<i data-lucide="' + iconKey + '" class="nav-ic"></i>' +
        '<span class="nav-label">' + esc(label) + '</span></a>';
    };

    var html = '<div class="sidebar-group"><div class="sidebar-title">' + t('side.nav') + '</div>' +
      navBtn(!activeSlug ? ' active' : '', '#/', NAV_ICONS.home, t('side.home')) +
      navBtn(activeSlug === '__guide' ? ' active' : '', '#/guide', NAV_ICONS.guide, t('side.guide')) +
      navBtn(activeSlug === '__quiz' ? ' active' : '', '#/quiz', NAV_ICONS.quiz, t('side.quiz')) +
      navBtn(activeSlug === '__vocab' ? ' active' : '', '#/vocab', NAV_ICONS.vocab, t('side.vocab')) +
      navBtn(activeSlug === '__feed' ? ' active' : '', '#/feed', NAV_ICONS.feed, t('side.feed')) +
      navBtn(activeSlug === '__resources' ? ' active' : '', '#/resources', NAV_ICONS.resources, t('side.resources')) +
      navBtn(activeSlug === '__feedback' ? ' active' : '', '#/feedback', NAV_ICONS.feedback, t('side.feedback')) +
      navBtn(activeSlug === '__about' ? ' active' : '', '#/about', NAV_ICONS.about, t('side.about')) + '</div>';

    /* 折叠/展开：默认全展开，保留用户手动折叠 */
    var savedOpen = loadMajorOpen();
    var majorOpen = {};
    majors.forEach(function (m) {
      majorOpen[m] = savedOpen[m] !== undefined ? !!savedOpen[m] : true;
    });

    majors.forEach(function (m) {
      var list = groups[m] || [];
      if (!list.length) {
        html += '<div class="sidebar-group"><div class="sidebar-title">' + esc(majorLabel(m)) + '</div>' +
          '<div class="sidebar-empty">' + t('side.empty') + '</div></div>';
        return;
      }
      /* 当前在读文章所在门类强制展开 */
      var isOpen = !!majorOpen[m] || list.some(function (p) { return p.slug === activeSlug; });
      var iconKey = majorIcon(m);
      html += '<div class="sidebar-group' + (isOpen ? ' open' : '') + '">' +
        '<details class="major-details"' + (isOpen ? ' open' : '') + '>' +
        '<summary class="sidebar-title major-toggle" data-major="' + esc(m) + '">' +
        '<i data-lucide="' + iconKey + '" class="major-ic"></i>' +
        '<span>' + esc(majorLabel(m)) + '</span>' +
        '<span class="major-count">' + list.length + '</span>' +
        '<i data-lucide="chevron-down" class="major-arrow"></i></summary>' +
        '<div class="major-list">';
      list.forEach(function (p, i) {
        var active = p.slug === activeSlug ? ' active' : '';
        html += '<a class="nav-item nav-item-nested' + active + '" href="#/post/' + esc(p.slug) + '" title="' + esc(postTitle(p)) + '">' +
          '<span class="nav-label">' + esc(postTitle(p)) + '</span></a>';
      });
      html += '</div></details></div>';
    });

    /* 底部：学习进度卡 + 状态点 */
    var prog = computeProgress();
    html += '<div class="sidebar-foot">' +
      '<div class="progress-card">' +
      '<div class="progress-head">' +
      '<i data-lucide="flame" class="progress-ic"></i>' +
      '<span>' + t('side.progressTitle') + '</span>' +
      '</div>' +
      '<div class="progress-stats">' +
      '<div class="progress-item"><b>' + prog.streak + '</b><span>' + t('side.streak') + '</span></div>' +
      '<div class="progress-item"><b>' + prog.weekDays + '</b><span>' + t('side.weekDays') + '</span></div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="sidebar-foot-line">' +
      '<span class="status-dot"></span>' +
      '<b id="postCount">' + POSTS.length + '</b> <span data-i18n="side.count">' + t('side.count') + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="sidebar-tools">' +
      '<button type="button" class="sidebar-tool" id="sideThemeBtn"><i data-lucide="sun"></i><span>' + t('side.theme') + '</span></button>' +
      '<button type="button" class="sidebar-tool" id="sideLangBtn"><i data-lucide="languages"></i><span>' + t('side.lang') + '</span></button>' +
      '</div>';

    el.nav.innerHTML = html;
    var pc = document.getElementById('postCount');
    if (pc) pc.textContent = String(POSTS.length);

    /* Lucide 替换 */
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: el.nav }); } catch (e) {}
    }

    /* 侧栏底部工具（手机上替代顶栏的主题 / 语言按钮） */
    var sideTheme = el.nav.querySelector('#sideThemeBtn');
    if (sideTheme) sideTheme.addEventListener('click', function () {
      var b = document.getElementById('themeBtn');
      if (b) b.click();
    });
    var sideLang = el.nav.querySelector('#sideLangBtn');
    if (sideLang) sideLang.addEventListener('click', function () {
      var b = document.getElementById('langBtn');
      if (b) b.click();
    });

    /* 点击门类标题：折叠/展开；手风琴模式只保留用户主动打开的 */
    el.nav.querySelectorAll('.major-details').forEach(function (details) {
      details.addEventListener('toggle', function () {
        var m = details.querySelector('.major-toggle').getAttribute('data-major');
        var open = details.open;
        var st = loadMajorOpen();
        st[m] = open;
        saveMajorOpen(st);
        details.parentNode.classList.toggle('open', open);
      });
    });
  }

  /* 阅读数：views.js 提供 fn-views 计数表，缺失时兜底为 0 */
  function viewsOf(p) { return VIEWS ? VIEWS.getViews(p.slug) : 0; }

  /* 热门笔记排行榜：按阅读数取前三 */
  function renderHotList() {
    if (!VIEWS) return '';
    var top = VIEWS.topPosts(POSTS, 3);
    /* 至少有一篇文章被读过才显示榜单，避免冷启动全 0 的尴尬 */
    if (!top.length || viewsOf(top[0]) <= 0) return '';
    var medals = ['🥇', '🥈', '🥉'];
    var items = top.map(function (p, i) {
      return '<a class="hot-item" href="#/post/' + esc(p.slug) + '">' +
        '<span class="hot-rank">' + medals[i] + '</span>' +
        '<span class="hot-title">' + esc(postTitle(p)) + '</span>' +
        '<span class="hot-count">👁 ' + VIEWS.fmt(viewsOf(p)) + '</span>' +
        '</a>';
    }).join('');
    return '<section class="hot-block" id="hotBlock">' +
      '<div class="hot-head"><h2>' + t('home.hotTitle') + '</h2><span class="hint">' + t('home.hotHint') + '</span></div>' +
      '<div class="hot-list">' + items + '</div></section>';
  }

  /* 局部刷新：只替换榜单块与卡片上的阅读数，不全量重渲染首页。
     - storage 事件：其它标签页改了 fn-views → 触发
     - visibilitychange：本标签页从后台切回前台 → 触发
     - 仅在当前处于首页默认视图时才刷新，避免误触 */
  function refreshHotList() {
    var hash = location.hash.replace(/^#/, '') || '/';
    if (hash !== '/' && hash !== '' && hash !== '/cat-grid' && hash !== '/notes') return;
    /* 有搜索 / 标签 / 门类筛选时不刷新，保持原视图（showAll=true 时允许刷新） */
    if (state.q || state.tag !== '全部' || state.major) return;

    var block = document.getElementById('hotBlock');
    var nextHtml = renderHotList();

    if (!block && nextHtml) {
      /* 冷启动后第一次有人读文章 → 在头条卡后插入榜单 */
      var featured = el.view.querySelector('.post-card-featured');
      if (featured) { featured.insertAdjacentHTML('afterend', nextHtml); }
    } else if (block && nextHtml) {
      /* 榜单已存在 → 仅当内容真正变化时才替换，避免每一次 storage 事件都重绘 */
      if (block.outerHTML !== nextHtml) block.outerHTML = nextHtml;
    } else if (block && !nextHtml) {
      /* 极端情况：数据被清 → 移除空榜单 */
      block.remove();
    }

    /* 同步刷新卡片角落的阅读数（不依赖榜单是否存在） */
    el.view.querySelectorAll('.post-card[data-slug]').forEach(function (card) {
      var slug = card.getAttribute('data-slug');
      var p = bySlug(slug);
      if (!p) return;
      var meta = card.querySelector('.card-meta');
      if (!meta) return;
      var base = meta.getAttribute('data-base-date') || meta.textContent.split(' · ')[0];
      meta.setAttribute('data-base-date', base);
      var v = viewsOf(p);
      meta.textContent = v > 0 ? base + ' · 👁 ' + VIEWS.fmt(v) : base;
    });
  }

  /* ---------------- home ---------------- */
  function matches(p) {
    if (state.tag !== '全部' && p.tags.indexOf(state.tag) === -1) return false;
    if (state.major && majorOf(p) !== state.major) return false;
    var q = state.q.trim().toLowerCase();
    if (!q) return true;
    /* 搜索同时匹配中文与英文标题/摘要，保证英文模式下输入英文也能搜到 */
    var hay = [p.title, p.desc, p.title_en || '', p.desc_en || '', p.category, p.tags.join(' ')].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function renderHome(keepScroll) {
    renderSidebar(null);

    /* 标签池：按当前门类筛选，非本门类的标签不出现 */
    var scopedTags = allTags(state.major || null);
    var tags = ['全部'].concat(scopedTags);
    /* 若当前选中标签不在本门类内（例如刚切换门类），自动回退到「全部」 */
    if (state.tag !== '全部' && scopedTags.indexOf(state.tag) === -1) state.tag = '全部';
    var list = POSTS.filter(matches);
    var featured = list[0] || null;

    /* Hero 标题里把最后几个字（"可查的资产"）用主色高亮 */
    var heroTitle = t('home.heroTitle');
    var heroHL = t('home.heroTitleHL');
    var heroHeadHtml = heroTitle.replace(heroHL, '<span class="hero-hl">' + esc(heroHL) + '</span>');

    /* ===== Hero 代码池：5 段真实笔记风格片段，按门类随机轮换 ===== */
    var codePool = [
      { lang: 'c',   file: 'motor.c', cls: 'cw-c', title: '工科 · MCU 电机驱动',
        code: '<span class="cw-k">static</span> <span class="cw-t">void</span> <span class="cw-f">Motor_Init</span>(<span class="cw-t">void</span>) {' + '\n' +
              '  <span class="cw-p">GPIO</span>_Init(RCC_APB2Periph_GPIOA, ' + '\n' +
              '    GPIO_Speed_50MHz, GPIO_Mode_Out_PP);' + '\n' +
              '  <span class="cw-p">TIM</span>_PWMConfig(TIM2, 1000);' + '\n' +
              '}' },
      { lang: 'css',  file: 'layout.css', cls: 'cw-c', title: '编程语言 · CSS 布局',
        code: '<span class="cw-k">.modular-grid</span> {' + '\n' +
              '  <span class="cw-p">display</span>: <span class="cw-v">grid</span>;' + '\n' +
              '  <span class="cw-p">grid-template</span>: <span class="cw-v">1fr auto</span>;' + '\n' +
              '  <span class="cw-p">gap</span>: <span class="cw-v">24px</span>;' + '\n' +
              '  <span class="cw-p">min-height</span>: <span class="cw-v">100dvh</span>;' + '\n' +
              '}' },
      { lang: 'ts',   file: 'factory.ts', cls: 'cw-c', title: '编程语言 · TS 泛型工厂',
        code: '<span class="cw-k">export function</span> <span class="cw-f">factory</span><<span class="cw-t">T</span>>(' + '\n' +
              '  <span class="cw-p">ctor</span>: <span class="cw-t">new</span> () => <span class="cw-t">T</span>,' + '\n' +
              '  <span class="cw-p">count</span>: <span class="cw-t">number</span>' + '\n' +
              '): <span class="cw-t">T</span>[] {' + '\n' +
              '  <span class="cw-k">return</span> Array.<span class="cw-f">from</span>({ length: count }, () => <span class="cw-k">new</span> ctor());' + '\n' +
              '}' },
      { lang: 'c',   file: 'plc.st', cls: 'cw-c', title: '工科 · PLC ST 梯形逻辑',
        code: '<span class="cw-c">(* 传送带启动条件：急停未按下 AND 门关闭 AND 按钮 *)</span>' + '\n' +
              'MOTOR_RUN := (NOT ESTOP)' + '\n' +
              '         AND DOOR_CLOSED' + '\n' +
              '         AND START_BTN;' + '\n' +
              'IF MOTOR_RUN THEN' + '\n' +
              '    TIMER(PT := T#2S);' + '\n' +
              'END_IF;' },
      { lang: 'js',   file: 'debounce.js', cls: 'cw-c', title: '编程语言 · 防抖',
        code: '<span class="cw-k">export function</span> <span class="cw-f">debounce</span>(fn, delay = <span class="cw-v">300</span>) {' + '\n' +
              '  <span class="cw-k">let</span> timer;' + '\n' +
              '  <span class="cw-k">return</span> (...args) => {' + '\n' +
              '    <span class="cw-p">clearTimeout</span>(timer);' + '\n' +
              '    timer = <span class="cw-p">setTimeout</span>(() => fn(...args), delay);' + '\n' +
              '  };' + '\n' +
              '}' }
    ];
    var codeIdx = Math.floor(Math.random() * codePool.length);

    var distinctMajors = {};
    POSTS.forEach(function (p) { distinctMajors[majorOf(p)] = true; });
    var majorsCovered = Object.keys(distinctMajors).length || BUILTIN_MAJORS.length;
    var allTagList = allTags(null);
    var totalMinutes = POSTS.reduce(function (n, p) { return n + p.minutes; }, 0);

    var heroSnippet = codePool[codeIdx];

    var html = '';
    html += '<section class="hero hero-split">' +
      '<div class="hero-text">' +
      '<span class="hero-eyebrow"><i data-lucide="sparkles"></i>MODULARITY</span>' +
      '<h1>' + heroHeadHtml + '</h1>' +
      '<p>' + t('home.heroDesc') + '</p>' +
      '<div class="hero-cta">' +
      '<a class="btn primary" href="#/quiz"><i data-lucide="clipboard-list"></i>' + t('home.ctaQuiz') + '</a>' +
      '<a class="btn ghost" href="#/cat-grid">' + t('home.ctaBrowse') + '</a>' +
      '</div>' +
      '<div class="hero-stats">' +
      '<div class="stat-card"><i data-lucide="file-text"></i><div><b data-count="' + (state.major ? list.length : POSTS.length) + '">0</b><span>' + t('home.notesUnit') + '</span></div></div>' +
      '<div class="stat-card"><i data-lucide="tags"></i><div><b data-count="' + allTagList.length + '">0</b><span>' + t('home.tagsUnit') + '</span></div></div>' +
      '<div class="stat-card"><i data-lucide="clock"></i><div><b data-count="' + totalMinutes + '">0</b><span>' + t('home.readingUnit') + '</span></div></div>' +
      '<div class="stat-card"><i data-lucide="layers"></i><div><b data-count="' + majorsCovered + '">0</b><span>' + t('home.majorsUnit') + '</span></div></div>' +
      '</div></div>' +
      '<div class="hero-code" aria-hidden="true">' +
      '<div class="code-window cw-rotator" id="heroCodeWin">' +
      '<div class="cw-bar"><span></span><span></span><span></span><em id="heroCodeFile">' + esc(heroSnippet.file) + '</em><button type="button" class="cw-copy" data-cp="' + esc(heroSnippet.file) + '">复制</button></div>' +
      '<pre class="cw-body" id="heroCodeBody"><code class="typewriter-code"></code></pre>' +
      '<div class="cw-pager" id="heroPager">' +
      codePool.map(function (s, i) { return '<button type="button" class="cw-dot' + (i === codeIdx ? ' on' : '') + '" data-idx="' + i + '" title="' + esc(s.title) + '"></button>'; }).join('') +
      '</div>' +
      '</div>' +
      '</div></section>';

    /* ===== 最近在学：横向滚动 5 张最新笔记小卡 ===== */
    var recentPosts = POSTS.slice().sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    }).slice(0, 5);
    html += '<section class="recent-strip">' +
      '<div class="recent-head">' +
      '<h2><i data-lucide="sparkles"></i>' + t('home.recentTitle') + '</h2>' +
      '<span class="hint">' + t('home.recentHint') + '</span>' +
      '</div>' +
      '<div class="recent-track">' +
      recentPosts.map(function (p) {
        return '<a class="recent-card" href="#/post/' + esc(p.slug) + '">' +
          '<span class="rc-badge">' + esc(majorLabel(majorOf(p))) + '</span>' +
          '<b>' + esc(postTitle(p)) + '</b>' +
          '<span class="rc-meta">' + fmtDate(p.date) + ' · ' + (p.minutes || 0) + 'min</span>' +
          '</a>';
      }).join('') +
      '</div></section>';

    /* 分类入口宫格：每张 tile 加 16:9 封面插画 + 渐变叠层 */
    var cats = majorNames();
    html += '<div class="cat-grid" id="cat-grid">' + cats.map(function (c, i) {
      var n = POSTS.filter(function (p) { return majorOf(p) === c; }).length;
      var iconKey = majorIcon(c);
      var cover = MAJOR_COVER[c] || '';
      var custom = BUILTIN_MAJORS.indexOf(c) === -1;
      var coverStyle = cover
        ? 'background-image:url(' + cover + ');background-size:cover;background-position:center;'
        : 'background:linear-gradient(135deg,#0F766E 0%,#155E75 55%,#1E3A8A 100%);';
      var coverArt = (custom || c === '政治') ? '<i data-lucide="' + iconKey + '" class="cat-watermark" aria-hidden="true"></i>' : '';
      return '<button class="cat-tile cat-tile-' + esc(custom ? 'custom' : c) + (state.major === c ? ' on' : '') + '" type="button" data-cattile="' + esc(c) + '">' +
        '<div class="cat-cover" style="' + coverStyle + '">' + coverArt + '</div>' +
        '<div class="cat-overlay"></div>' +
        '<div class="cat-ic-wrap"><i data-lucide="' + iconKey + '"></i></div>' +
        '<div class="cat-body"><b>' + esc(majorLabel(c)) + '</b><span>' + n + t('home.catNotes') + '</span></div>' +
        '<i data-lucide="arrow-right" class="cat-arrow"></i>' +
        '</button>';
    }).join('') + '</div>';

    /* 题库与自动测评入口（默认视图 + 浏览全部笔记视图都显示） */
    if (!state.major && state.tag === '全部' && !state.q && window.QUIZ_BANKS) {
      /* 懒加载前 questions 是空数组，先从 meta.qCount 取；懒加载后自动变成真实数量 */
      var qTotal = window.QUIZ_BANKS.reduce(function (n, b) {
        var len = (b.questions || []).length;
        return n + (len > 0 ? len : (b.qCount || 0));
      }, 0);
      html += '<a class="quiz-entry-banner" href="#/quiz">' +
        '<span class="qeb-icon">✎</span>' +
        '<span class="qeb-text"><b>' + t('quiz.title') + '</b><em>' + t('quiz.entry', { b: window.QUIZ_BANKS.length, q: qTotal }) + '</em></span>' +
        '<span class="qeb-arrow">→</span></a>';
      html += '<a class="quiz-entry-banner vocab-entry-banner" href="#/vocab">' +
        '<span class="qeb-icon">Aa</span>' +
        '<span class="qeb-text"><b>' + t('vocab.homeEntry') + '</b><em>' + t('vocab.homeEntryDesc') + '</em></span>' +
        '<span class="qeb-arrow">→</span></a>';
    }

    /* ===== 底部文章列表：仅在「浏览全部笔记」或「筛选状态」时渲染 =====
       默认首页（#/）只显示 Hero + 最近在学 + 分类宫格 + 题库入口，文章列表藏起来 */
    var isFiltered = state.showAll || state.major || state.tag !== '全部' || state.q;
    if (isFiltered) {
      var sectionTitle = state.q ? t('home.searchResult')
        : (state.major ? (majorLabel(state.major) + ' · ' + (state.tag === '全部' ? t('home.allArticles') : '#' + state.tag))
                       : (state.tag === '全部' ? t('home.allArticles') : '#' + state.tag));
      html += '<div class="section-head"><h2>' + sectionTitle + '</h2>' +
        '<span class="hint">' + list.length + ' / ' + (state.major ? POSTS.filter(function (p){return majorOf(p)===state.major;}).length : POSTS.length) + ' ' + t('home.articlesCount', { n: '' }).trim() + '</span></div>';

      /* 标签筛选栏：浏览全部笔记视图默认显示标签栏 */
      if (state.showAll || state.major || state.tag !== '全部') {
        html += '<div class="filters">' + tags.map(function (tg) {
          var on = state.tag === tg ? ' on' : '';
          var label = tg === '全部' ? t('home.chipAll') : '#' + tg;
          return '<button class="chip' + on + '" type="button" data-tag="' + esc(tg) + '">' + esc(label) + '</button>';
        }).join('') + '</div>';
      }

      if (!list.length) {
        html += '<div class="empty">' +
          '<img class="empty-art" src="assets/images/empty/empty-notes.jpg" alt="" loading="lazy">' +
          '<div class="empty-text">' +
            '<b>' + t('home.emptyTitle') + '</b><p>' + t('home.emptyHint') + '</p>' +
            '<div class="empty-actions">' +
            '<button type="button" class="btn primary sm" id="homeEmptyClear">' + t('home.emptyClear') + '</button>' +
            (FN && FN.isLoggedIn && FN.isLoggedIn()
              ? '<button type="button" class="btn ghost sm" id="homeEmptyWrite">' + t('home.emptyWrite') + '</button>'
              : '') +
            '</div>' +
          '</div></div>';
      } else {
        /* 第一篇：头条大图卡（仅在无筛选时突出） */
        if (!state.q && state.tag === '全部' && !state.major && featured) {
          var p = featured;
          html += renderPostCard(p, true);
          /* 热门笔记排行榜：默认视图（无搜索 / 无标签 / 无门类筛选）才出现 */
          html += renderHotList();
        }
        var rest = (!state.q && state.tag === '全部' && !state.major) ? list.slice(1) : list;
        if (rest.length) {
          html += '<div class="post-grid">' + rest.map(function (p) {
            return renderPostCard(p, false);
          }).join('') + '</div>';
        }
      }
    }

    el.view.innerHTML = html;

    /* Lucide 替换：home 区块 + 分类卡片 */
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: el.view }); } catch (e) {}
    }

    /* ===== Hero 代码卡：打字机 + 自动轮换 ===== */
    (function () {
      var win = document.getElementById('heroCodeWin');
      if (!win) return;
      var body = document.getElementById('heroCodeBody');
      var fileLabel = document.getElementById('heroCodeFile');
      var pager = document.getElementById('heroPager');
      var curIdx = codeIdx;
      var caretHtml = '<span class="cw-caret">▍</span>';

      function updateDots(active) {
        if (!pager) return;
        var dots = pager.querySelectorAll('.cw-dot');
        dots.forEach(function (d, i) {
          if (i === active) d.classList.add('on'); else d.classList.remove('on');
        });
      }

      function typewrite(snippet, onDone) {
        if (!body) return;
        /* 用隐藏 wrapper 拆出纯字符序列 */
        var tmp = document.createElement('div');
        tmp.innerHTML = snippet.code;
        /* 纯文本（去掉 HTML 标签）—— 打字机按字符显，样式等动画完再注入 */
        var plain = (tmp.textContent || '').replace(/\n$/, '');
        var i = 0;
        body.innerHTML = '<code class="typewriter-code"></code>';
        var codeEl = body.querySelector('code');
        if (fileLabel) fileLabel.textContent = snippet.file;
        function step() {
          if (i <= plain.length) {
            codeEl.textContent = plain.slice(0, i);
            codeEl.insertAdjacentHTML('beforeend', caretHtml);
            i++;
            setTimeout(step, 18);
          } else {
            /* 打字完成后，再把带样式的 HTML 注入（代码高亮 + 类名） */
            codeEl.innerHTML = snippet.code;
            onDone && onDone();
          }
        }
        step();
      }

      function goTo(idx) {
        curIdx = (idx + codePool.length) % codePool.length;
        updateDots(curIdx);
        typewrite(codePool[curIdx], function () {
          /* 打字完成后给 code-window 加 pulse 动效 */
          win.classList.add('cw-done');
          setTimeout(function () { win.classList.remove('cw-done'); }, 500);
        });
      }

      /* 首次渲染 */
      goTo(curIdx);

      /* 自动轮换：每 5 秒切下一段 */
      var autoTimer = setInterval(function () { goTo(curIdx + 1); }, 5000);

      /* pager 点按钮切换 */
      if (pager) {
        pager.addEventListener('click', function (e) {
          var btn = e.target.closest('.cw-dot');
          if (!btn) return;
          clearInterval(autoTimer);
          autoTimer = setInterval(function () { goTo(curIdx + 1); }, 5000); /* 用户点完后重置 5s 计时 */
          goTo(parseInt(btn.getAttribute('data-idx'), 10) || 0);
        });
      }
    })();

    /* 统计数字滚动动画（视口内触发，600ms） */
    el.view.querySelectorAll('[data-count]').forEach(function (el2) {
      var target = parseInt(el2.getAttribute('data-count'), 10) || 0;
      el2.textContent = '0';
      var started = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !started) {
            started = true;
            var start = performance.now();
            var dur = 600;
            function tick(now) {
              var t = Math.min(1, (now - start) / dur);
              var ease = 1 - Math.pow(1 - t, 3); /* easeOutCubic */
              el2.textContent = String(Math.round(target * ease));
              if (t < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          }
        });
      }, { threshold: 0.4 });
      io.observe(el2);
    });

    /* 代码窗口复制按钮 */
    el.view.querySelectorAll('.cw-copy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.closest('.code-window').querySelector('.cw-body')?.textContent || '';
        try {
          navigator.clipboard.writeText(code).then(function () {
            btn.textContent = t('home.copied') || '已复制';
            setTimeout(function () { btn.textContent = '复制'; }, 1500);
          });
        } catch (e) { btn.textContent = t('home.copyFail') || '复制失败'; }
      });
    });

    el.view.querySelectorAll('.chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tag = btn.getAttribute('data-tag');
        renderHome(true);
      });
    });
    el.view.querySelectorAll('[data-cattile]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.getAttribute('data-cattile');
        location.hash = '#/major/' + majorSlug(m);
      });
    });
    /* 卡片点击跳转（原 <a> 已换成 <div>，统一用 JS 跳转） */
    el.view.querySelectorAll('.post-card[data-slug]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        /* 点在删除按钮上不触发跳转 */
        if (e.target.closest && e.target.closest('.card-quick-delete')) return;
        location.hash = '#/post/' + card.getAttribute('data-slug');
      });
    });
    bindQuickDeleteGestures();
    observeEntries();
    /* 空状态出口：清除筛选 / 写第一篇 */
    var homeClear = document.getElementById('homeEmptyClear');
    if (homeClear) homeClear.addEventListener('click', function () {
      state.tag = '全部'; state.major = ''; state.q = ''; state.showAll = false;
      if (el.search) el.search.value = '';
      var h = location.hash;
      if (h === '#/' || h === '' || h === '#') renderHome();
      else location.hash = '#/';
    });
    var homeWrite = document.getElementById('homeEmptyWrite');
    if (homeWrite) homeWrite.addEventListener('click', function () {
      FN.openEditor({ onSaved: function () { refreshPosts(); route(); } });
    });
    document.title = t('home.docTitle');
    if (!keepScroll) resetScroll();
  }

  /* ---------------- 全部笔记浏览页：#/notes / #/cat-grid ---------------- */
  /* 首页 Hero CTA 「浏览全部笔记」跳转到这里，独立页面，不复用首页 Hero */
  function renderNotes() {
    renderSidebar(null);
    var all = POSTS.slice();

    /* 排序状态 */
    var sortKey = 'fn-notes-sort';
    var sortOrder = sessionStorage.getItem(sortKey) || 'date-desc';
    var validSorts = ['date-desc', 'date-asc', 'views-desc', 'views-asc', 'minutes-desc', 'title-asc'];
    if (validSorts.indexOf(sortOrder) === -1) sortOrder = 'date-desc';

    /* 门类筛选（跨门类默认全部） */
    var filterMajor = sessionStorage.getItem('fn-notes-major') || '';
    if (filterMajor && majorNames().indexOf(filterMajor) === -1) filterMajor = '';

    function applySort(list, key) {
      var l = list.slice();
      switch (key) {
        case 'date-desc':    l.sort(function (a, b) { return new Date(b.date) - new Date(a.date); }); break;
        case 'date-asc':     l.sort(function (a, b) { return new Date(a.date) - new Date(b.date); }); break;
        case 'views-desc':   l.sort(function (a, b) { return viewsOf(b) - viewsOf(a); }); break;
        case 'views-asc':    l.sort(function (a, b) { return viewsOf(a) - viewsOf(b); }); break;
        case 'minutes-desc': l.sort(function (a, b) { return (b.minutes || 0) - (a.minutes || 0); }); break;
        case 'title-asc':    l.sort(function (a, b) { return postTitle(a).localeCompare(postTitle(b), 'zh-CN'); }); break;
      }
      return l;
    }

    /* 门类快速 chip */
    var majorChips = [''].concat(majorNames()).map(function (m) {
      var on = filterMajor === m ? ' on' : '';
      var label = m ? majorLabel(m) : t('notes.majorAll', '全部');
      return '<button class="mtb-tag' + on + '" data-major="' + esc(m) + '">' + esc(label) + '</button>';
    }).join('');

    /* 标签池（全量或按门类） */
    var tagPool = [];
    all.forEach(function (p) {
      if (filterMajor && majorOf(p) !== filterMajor) return;
      (p.tags || []).forEach(function (tag) { if (tagPool.indexOf(tag) === -1) tagPool.push(tag); });
    });
    var currentTag = sessionStorage.getItem('fn-notes-tag') || '全部';
    if (currentTag !== '全部' && tagPool.indexOf(currentTag) === -1) currentTag = '全部';
    var tagChips = ['全部'].concat(tagPool).map(function (tg) {
      var on = currentTag === tg ? ' on' : '';
      var label = tg === '全部' ? t('notes.tagAll', '全部') : esc(tg);
      return '<button class="mtb-tag' + on + '" data-tag="' + esc(tg) + '">' + label + '</button>';
    }).join('');

    /* 搜索状态 */
    var searchQ = sessionStorage.getItem('fn-notes-q') || '';

    /* 应用全部过滤 + 排序 */
    function buildList() {
      var l = all;
      if (filterMajor) l = l.filter(function (p) { return majorOf(p) === filterMajor; });
      if (currentTag !== '全部') l = l.filter(function (p) { return (p.tags || []).indexOf(currentTag) !== -1; });
      var q = searchQ.trim().toLowerCase();
      if (q) l = l.filter(function (p) {
        var hay = [p.title, p.desc, p.title_en || '', p.desc_en || '', p.category, (p.tags || []).join(' ')].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      return applySort(l, sortOrder);
    }
    var sorted = buildList();

    var html =
      '<div class="major-page">' +
      '<div class="major-bread">' +
      '<a href="#/"><i data-lucide="home"></i>' + t('side.home') + '</a>' +
      '<span class="sep">/</span>' +
      '<span class="cur">' + t('notes.title', '全部笔记') + '</span>' +
      '</div>' +

      '<section class="major-hero">' +
      '<div class="mh-cover" style="background:linear-gradient(135deg,#2F5AF5 0%,#8B5CF6 100%);"></div>' +
      '<div class="mh-overlay"></div>' +
      '<div class="mh-body">' +
      '<div class="mh-ic"><i data-lucide="library"></i></div>' +
      '<div class="mh-info">' +
      '<h1>' + t('notes.title', '全部笔记') + '</h1>' +
      '<p>' + t('notes.desc', { n: POSTS.length }) + '</p>' +
      '</div></div></section>' +

      /* 搜索 + 排序 + 门类 + 标签 */
      '<section class="major-toolbar">' +
      '<div class="mtb-search">' +
      '<i data-lucide="search"></i>' +
      '<input id="notesSearch" type="search" placeholder="' + t('notes.searchPh', '搜索标题、标签、描述…') + '" value="' + esc(searchQ) + '">' +
      (searchQ ? '<button type="button" class="mtb-clear" id="notesSearchClear" aria-label="clear"><i data-lucide="x"></i></button>' : '') +
      '</div>' +
      '<div class="mtb-row">' +
      '<div class="mtb-sort">' +
      '<span class="mtb-label">' + t('major.sortBy') + '</span>' +
      '<select id="notesSort" class="ed-input">' +
      '<option value="date-desc"'    + (sortOrder === 'date-desc'    ? ' selected' : '') + '>' + t('major.sortDateDesc') + '</option>' +
      '<option value="date-asc"'     + (sortOrder === 'date-asc'     ? ' selected' : '') + '>' + t('major.sortDateAsc') + '</option>' +
      '<option value="views-desc"'   + (sortOrder === 'views-desc'   ? ' selected' : '') + '>' + t('major.sortViewsDesc') + '</option>' +
      '<option value="views-asc"'    + (sortOrder === 'views-asc'    ? ' selected' : '') + '>' + t('major.sortViewsAsc') + '</option>' +
      '<option value="minutes-desc"' + (sortOrder === 'minutes-desc' ? ' selected' : '') + '>' + t('major.sortMinutesDesc') + '</option>' +
      '<option value="title-asc"'    + (sortOrder === 'title-asc'    ? ' selected' : '') + '>' + t('major.sortTitleAsc') + '</option>' +
      '</select></div>' +
      '</div>' +
      '<div class="mtb-tags-group">' +
      '<div class="mtb-tags-label">' + t('notes.filterMajor', '门类') + '</div>' +
      '<div class="mtb-tags">' + majorChips + '</div>' +
      '</div>' +
      (tagChips ? '<div class="mtb-tags-group">' +
        '<div class="mtb-tags-label">' + t('notes.filterTag', '标签') + '</div>' +
        '<div class="mtb-tags">' + tagChips + '</div>' +
        '</div>' : '') +
      '</section>' +

      '<section class="major-list" id="majorList">' +
      (sorted.length ? sorted.map(function (p) { return renderPostCard(p, ''); }).join('') : '') +
      '</section>' +

      (!sorted.length ?
        '<div class="major-empty"><i data-lucide="file-question"></i><p>' + t('notes.empty', '没有匹配的笔记') + '</p>' +
        '<button class="btn ghost" id="notesReset">' + t('notes.reset', '重置筛选') + '</button></div>' : '') +

      '</div>';

    el.view.innerHTML = html;
    el.search.value = '';
    window.lucide && window.lucide.createIcons({ container: el.view });

    /* 排序切换 → sessionStorage 存值 + 重渲染 */
    var sortSel = document.getElementById('notesSort');
    if (sortSel) sortSel.addEventListener('change', function () {
      sessionStorage.setItem(sortKey, sortSel.value);
      route();
    });

    /* 门类 chip → sessionStorage + 重渲染（标签池会变） */
    el.view.querySelectorAll('#notesView .mtb-tag[data-major], .major-page .mtb-tag[data-major]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sessionStorage.setItem('fn-notes-major', btn.getAttribute('data-major') || '');
        sessionStorage.setItem('fn-notes-tag', '全部');
        route();
      });
    });

    /* 标签 chip → sessionStorage + 重渲染 */
    el.view.querySelectorAll('.mtb-tag[data-tag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sessionStorage.setItem('fn-notes-tag', btn.getAttribute('data-tag'));
        route();
      });
    });

    /* 搜索框 → 实时过滤（300ms 防抖） */
    var searchInput = document.getElementById('notesSearch');
    var searchTimer = null;
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
          sessionStorage.setItem('fn-notes-q', searchInput.value);
          route();
        }, 300);
      });
    }
    var clearBtn = document.getElementById('notesSearchClear');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      sessionStorage.setItem('fn-notes-q', '');
      route();
    });

    /* 重置按钮 */
    var resetBtn = document.getElementById('notesReset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      sessionStorage.removeItem('fn-notes-major');
      sessionStorage.removeItem('fn-notes-tag');
      sessionStorage.removeItem('fn-notes-q');
      route();
    });

    /* 卡片点击绑定 */
    el.view.querySelectorAll('.major-list .post-card[data-slug]').forEach(bindPostCardClick);

    document.title = t('notes.title', '全部笔记') + ' · ' + t('home.docTitle');
    resetScroll();
  }

  /* 渲染一张文章卡：静态文章只读；自己的云端文章附加速捷删除按钮 */
  function renderPostCard(p, featured) {
    var cls = 'post-card' + (featured ? ' post-card-featured' : '');
    var head = featured
      ? '<span class="cat-badge">' + t('home.latest') + esc(majorLabel(majorOf(p))) + ' / ' + esc(catLabel(p.category)) + '</span>'
      : '<span class="cat-badge">' + esc(majorLabel(majorOf(p))) + ' · ' + esc(catLabel(p.category)) + '</span>';
    var tags = p.tags.slice(0, featured ? 3 : 2).map(function (tg) { return '#' + esc(tg); }).join(' ');
    var arrow = featured ? '<span class="arrow">' + t('home.readFull') + '</span>' : '<span class="arrow">→</span>';
    /* 计数：阅读数 / 点赞 / 收藏（远端文章自带 likes/collects；内置笔记兜底 0） */
    var viewsMeta = (viewsOf(p) > 0) ? ' · 👁 ' + VIEWS.fmt(viewsOf(p)) : '';
    var reactMeta = '';
    if (Number(p.likes) > 0) reactMeta += ' · 👍 ' + Number(p.likes);
    if (Number(p.collects) > 0) reactMeta += ' · ⭐ ' + Number(p.collects);
    /* 取消首页快捷删除按钮：删除入口统一收归到「我的编辑」弹窗 */
    return '<div class="' + cls + '" data-slug="' + esc(p.slug) + '">' +
      '<div class="card-top">' + head +
      '<span class="card-meta">' + fmtDate(p.date) + viewsMeta + reactMeta + '</span></div>' +
      '<h3>' + esc(postTitle(p)) + '</h3>' +
      '<p>' + esc(postDesc(p)) + '</p>' +
      '<div class="card-foot"><span>' + tags + '</span>' + arrow + '</div>' +
      '</div>';
  }

  /* 快捷删除手势：hover 卡片显现删除按钮；点击即删（无需确认） */
  function bindQuickDeleteGestures() {
    var cards = el.view.querySelectorAll('.card-quick-delete');
    cards.forEach(function (btn) {
      /* 点击删除按钮：软删除 → 移入回收站，不弹确认框 */
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var slug = btn.getAttribute('data-slug');
        var post = bySlug(slug);
        if (!post) return;
        /* 1) 把文章序列化存入回收站（完整保留内容，可恢复） */
        pushToTrash(post);
        /* 2) 重新构建列表（自动过滤回收站文章）并刷新 */
        POSTS = buildPosts();
        refreshPosts();
        renderHome(true);
        showSyncToast(t('trash.inToast'), [
          { label: t('trash.openToast'), primary: true, action: function () { location.hash = '#/trash'; } }
        ]);
      });
    });

    /* PC：在「我的」卡片上右键（contextmenu）→ 阻止默认菜单并弹出删除按钮 */
    el.view.querySelectorAll('.post-card[data-slug]').forEach(function (card) {
      var slug = card.getAttribute('data-slug');
      var post = bySlug(slug);
      if (!post || !isMine(post)) return;
      card.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        var btn = card.querySelector('.card-quick-delete');
        if (!btn) return;
        /* 切换显现状态：再次右键其它卡片自动隐藏旧的 */
        el.view.querySelectorAll('.card-quick-delete.on').forEach(function (other) {
          if (other !== btn) other.classList.remove('on');
        });
        btn.classList.add('on');
      });

      /* 手机：手指在卡片上右滑（touchstart → touchend，水平位移 > 40px，且方向向左→右） */
      var tx = 0, ty = 0, touching = false;
      card.addEventListener('touchstart', function (e) {
        if (!e.touches || !e.touches.length) return;
        tx = e.touches[0].clientX; ty = e.touches[0].clientY; touching = true;
      }, { passive: true });
      card.addEventListener('touchend', function (e) {
        if (!touching) return;
        touching = false;
        var ct = e.changedTouches && e.changedTouches[0];
        if (!ct) return;
        var dx = ct.clientX - tx, dy = ct.clientY - ty;
        /* 只识别「右滑」：水平位移 > 40，且明显 > 垂直位移 */
        if (dx > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          var btn = card.querySelector('.card-quick-delete');
          if (!btn) return;
          el.view.querySelectorAll('.card-quick-delete.on').forEach(function (other) {
            if (other !== btn) other.classList.remove('on');
          });
          btn.classList.add('on');
        }
      }, { passive: true });
    });

    /* 点卡片其他位置时，把已显现的删除按钮收起来 */
    document.addEventListener('click', function clearOn(e) {
      if (!e.target.closest || !e.target.closest('.card-quick-delete')) {
        el.view.querySelectorAll('.card-quick-delete.on').forEach(function (b) { b.classList.remove('on'); });
      }
    }, { passive: true });
  }

  /* 滚动轻微入场动画 */
  var entryObserver = null;
  function observeEntries() {
    if (entryObserver) { entryObserver.disconnect(); entryObserver = null; }
    if (!('IntersectionObserver' in window)) return;
    entryObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in-view');
          entryObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    el.view.querySelectorAll('.cat-tile, .post-card, .cat-grid').forEach(function (n, i) {
      n.style.transitionDelay = (Math.min(i, 8) * 40) + 'ms';
      n.classList.add('reveal');
      entryObserver.observe(n);
    });
  }

  /* ---------------- 门类艺术字 Banner（文章页顶部） ---------------- */
  /* 把门类名做成大字号艺术字，每个门类有专属渐变色彩 */
  var ART_MAJOR_CFG = {
    '工科':          { icon: 'zap',       grad: 'linear-gradient(135deg, #2F5AF5 0%, #0D3BD8 60%, #001F8A 100%)', accent: '#2F5AF5' },
    '英语':          { icon: 'languages', grad: 'linear-gradient(135deg, #00A97E 0%, #007A5A 60%, #004D3B 100%)', accent: '#00A97E' },
    '数学':          { icon: 'sigma',     grad: 'linear-gradient(135deg, #00A97E 0%, #007A5A 60%, #004D3B 100%)', accent: '#00A97E' },
    '政治':          { icon: 'landmark',  grad: 'linear-gradient(135deg, #C2410C 0%, #7F1D1D 100%)', accent: '#C2410C' },
    '编程语言':       { icon: 'code',      grad: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 60%, #4C1D95 100%)', accent: '#8B5CF6' }
  };
  function artMajorBlock(major, category) {
    var cfg = ART_MAJOR_CFG[major] || { icon: 'folder-open', grad: 'linear-gradient(135deg, #0F766E 0%, #155E75 55%, #1E3A8A 100%)', accent: '#0F766E' };
    var ml = majorLabel(major);
    var cl = catLabel(category);
    var slug = majorSlug(major);
    return '<a class="art-major art-major-' + esc(slug) + '" href="#/major/' + esc(slug) + '">' +
      '<div class="am-bg" style="background:' + cfg.grad + '"></div>' +
      '<div class="am-grain"></div>' +
      '<div class="am-content">' +
      '<div class="am-sub">' + esc(cl) + '</div>' +
      '<div class="am-title">' + esc(ml) + '</div>' +
      '</div>' +
      '<div class="am-ic"><i data-lucide="' + cfg.icon + '"></i></div>' +
      '</a>';
  }

  /* ---------------- article ---------------- */
  function renderArticle(slug) {
    var post = bySlug(slug);
    if (!post) return renderNotFound();

    /* 阅读计数：同一浏览器会话内同一篇只计一次，避免刷新刷量 */
    var viewCount = VIEWS ? VIEWS.incrViews(slug) : 0;

    renderSidebar(slug);
    var idx = indexOfPost(slug);
    var prev = POSTS[idx + 1] || null;
    var next = POSTS[idx - 1] || null;

    var html = '<div class="article-layout"><article>' +
      '<div class="breadcrumb"><a href="#/">' + t('art.breadcrumbHome') + '</a><span class="sep">/</span>' +
      '<a href="#/" data-cat="' + esc(majorOf(post)) + '">' + esc(majorLabel(majorOf(post))) + '</a>' +
      '<span class="sep">/</span><span>' + esc(catLabel(post.category)) + '</span></div>' +
      '<header class="article-head">' +
      artMajorBlock(majorOf(post), post.category) +
      '<h1>' + esc(postTitle(post)) + '</h1>' +
      '<div class="article-meta"><span>' + fmtDate(post.date) + '</span>' +
      '<span class="dot"></span><span>' + post.minutes + t('art.minutesRead') + '</span>' +
      '<span class="dot"></span><span class="view-count">👁 ' + viewCount + t('art.viewsCount') + '</span>' +
      (post.author ? '<span class="dot"></span><span class="author-chip">✍ ' + esc(post.author) + (isMine(post) ? t('art.me') : '') + '</span>' : '') +
      '</div>' +
      '<div class="reaction-row" id="reactionRow">' +
      '  <button type="button" class="react-btn react-like' + (post.liked ? ' on' : '') + '" id="btnLike" data-kind="like">' +
      '    <span class="react-icon">👍</span><span class="react-label">' + t('art.like') + '</span><span class="react-count" id="likeCount">' + (post.likes || 0) + '</span>' +
      '  </button>' +
      '  <button type="button" class="react-btn react-collect' + (post.collected ? ' on' : '') + '" id="btnCollect" data-kind="collect">' +
      '    <span class="react-icon">⭐</span><span class="react-label">' + t('art.collect') + '</span><span class="react-count" id="collectCount">' + (post.collects || 0) + '</span>' +
      '  </button>' +
      '  <span class="react-state" id="reactionState"></span>' +
      '</div>' +
      '<div class="tag-row">' + post.tags.map(function (tg) {
        return '<a class="tag" href="#/" data-taglink="' + esc(tg) + '">#' + esc(tg) + '</a>';
      }).join('') + '</div>' +
      (isMine(post)
        ? '<div class="owner-bar"><span class="owner-note">' + t('art.ownerNote') + '</span>' +
          '<button type="button" class="btn primary sm" id="editMine">' + t('art.editMine') + '</button></div>'
        : (post.isUserPost ? '<div class="owner-bar readonly"><span class="owner-note">' + t('art.ownerReadOnly') + '</span></div>' : '')) +
      '</header>' +
      '<div class="prose" id="prose">' + renderNoteLinks(post.content) + '</div>' +
      '<div id="aiBar"></div>' +
      (post.attachments && post.attachments.length
        ? '<div class="attach-block"><h3>' + t('art.attachments', { n: post.attachments.length }) + '</h3><div class="attach-list">' +
          post.attachments.map(function (f) {
            return '<a class="attach-item" href="' + f.dataUrl + '" download="' + esc(f.name) + '">' +
              '<span class="attach-name">' + esc(f.name) + '</span>' +
              '<span class="attach-size">' + esc(f.type || 'file') + '</span></a>';
          }).join('') + '</div></div>'
        : '');

    html += '<nav class="pager">';
    html += prev
      ? '<a href="#/post/' + esc(prev.slug) + '" data-major="' + esc(majorSlug(majorOf(prev))) + '"><span class="dir">' + t('art.prev') + '</span><span class="ttl">' + esc(postTitle(prev)) + '</span></a>'
      : '<a href="#/"><span class="dir">' + t('art.back') + '</span><span class="ttl">' + t('art.homeDir') + '</span></a>';
    html += next
      ? '<a class="next" href="#/post/' + esc(next.slug) + '" data-major="' + esc(majorSlug(majorOf(next))) + '"><span class="dir">' + t('art.next') + '</span><span class="ttl">' + esc(postTitle(next)) + '</span></a>'
      : '<a class="next" href="#/"><span class="dir">' + t('art.backDir') + '</span><span class="ttl">' + t('art.homeDir') + '</span></a>';
    html += '</nav>';

    /* 反向链接 + 相关笔记 */
    html += renderBacklinks(post);
    html += '<div id="relatedBlock"></div>';

    /* 评论区：挂在文章正文底部、上下篇导航之上 */
    html += '<div id="commentsAnchor"></div>';

    html += '</article><aside class="toc" id="toc" aria-label="' + t('art.toc') + '"></aside></div>';

    el.view.innerHTML = html;
    if (window.lucide) { try { window.lucide.createIcons({ scope: el.view }); } catch (e) {} }

    var editBtn = document.getElementById('editMine');
    if (editBtn && FN) {
      editBtn.addEventListener('click', function () {
        FN.openEditor({
          post: post,
          onSaved: function (result) {
            refreshPosts();
            if (result === 'deleted') { location.hash = '#/'; }
            else { route(); }
          }
        });
      });
    }

    /* 点赞 / 收藏：初次拉真实状态（覆盖列表注入的快照），再绑按钮 */
    if (FN && FN.fetchReactions) {
      FN.fetchReactions(post).then(function (r) {
        if (!r) return;
        post.likes = r.likes || 0;
        post.collects = r.collects || 0;
        post.liked = !!r.liked;
        post.collected = !!r.collected;
        var lc = document.getElementById('likeCount');
        var cc = document.getElementById('collectCount');
        var lb = document.getElementById('btnLike');
        var cb = document.getElementById('btnCollect');
        if (lc) lc.textContent = String(post.likes);
        if (cc) cc.textContent = String(post.collects);
        if (lb) lb.classList.toggle('on', post.liked);
        if (cb) cb.classList.toggle('on', post.collected);
      }).catch(function () {});
    }
    var reactStateBox = document.getElementById('reactionState');
    function bindReaction(btnId, kind, post) {
      var btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener('click', async function () {
        if (!FN) return;
        btn.disabled = true;
        try {
          var data = await FN.toggleReaction(post, kind);
          /* 用后端返回的最新状态刷新 UI */
          if (kind === 'like') {
            post.liked = !!data.liked;
            if (typeof data.likes === 'number') post.likes = data.likes;
            else post.likes = Math.max(0, (post.likes || 0) + (post.liked ? 1 : -1));
            var lc2 = document.getElementById('likeCount');
            if (lc2) lc2.textContent = String(post.likes);
            btn.classList.toggle('on', post.liked);
          } else {
            post.collected = !!data.collected;
            if (typeof data.collects === 'number') post.collects = data.collects;
            else post.collects = Math.max(0, (post.collects || 0) + (post.collected ? 1 : -1));
            var cc2 = document.getElementById('collectCount');
            if (cc2) cc2.textContent = String(post.collects);
            btn.classList.toggle('on', post.collected);
          }
          if (reactStateBox) reactStateBox.textContent = kind === 'like'
            ? (post.liked ? t('art.likedTip') : t('art.unlikedTip'))
            : (post.collected ? t('art.collectedTip') : t('art.uncollectedTip'));
        } catch (err) {
          if (reactStateBox) reactStateBox.textContent = '⚠ ' + (err && err.message ? err.message : t('app.fail'));
        } finally {
          btn.disabled = false;
        }
      });
    }
    bindReaction('btnLike', 'like', post);
    bindReaction('btnCollect', 'collect', post);

    resetScroll();
    var prose = document.getElementById('prose');
    if (prose) {
      enhanceCode(prose);
      renderMath(prose);
      enhanceMedia(prose);
    }
    buildToc(prose);
    bindFontSizeCtrl(el.view);
    setFs(loadFs());
    buildMobileTocFab();
    buildProgressFab();
    var tocNode = el.view.querySelector('.toc');
    buildReaderToolbar(tocNode);
    document.title = t('art.docTitle', { title: postTitle(post) });
    updateProgress();

    /* 阅读进度记忆：合并远端 profile 中的跨设备记录，再提示上次位置 */
    var profRead = (FN && FN.getProfileData) ? FN.getProfileData() : null;
    if (profRead && profRead.readProgress) mergeReadProgress(profRead.readProgress);
    showReadResume(slug);

    /* 初始化批注系统（钢笔 / 荧光笔 / 文字批注 / 临时笔记） */
    if (window.Annotation) {
      window.Annotation.attach(slug, prose);
    }

    /* 挂载 AI 智能辅助：文章页 AI 摘要按钮 + 选区「AI 讲解」 */
    if (window.FNAI) {
      window.FNAI.mountArticle(post);
    }

    /* 挂载「相关笔记」（公开读取，登录后可编辑） */
    mountRelated(post);

    /* 挂载评论区（一篇文章一个评论区，按 issueNumber 隔离） */
    if (window.Comments) {
      var anchor = document.getElementById('commentsAnchor');
      if (anchor) window.Comments.mount(anchor, post);
    }
  }

  /* 稳定锚点：由标题文本生成 hash，插入/删除其它标题不会改变已有 id */
  function djb2Hash(str) {
    var h = 5381;
    str = String(str || '');
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) + h) + str.charCodeAt(i);
      h = h & 0xffffffff;
    }
    return (h >>> 0).toString(36);
  }
  function headingIdOf(text) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    return 'sec-' + djb2Hash(s);
  }

  function buildToc(prose) {
    var toc = document.getElementById('toc');
    var list = prose.querySelectorAll('h2, h3');
    if (!list.length) { if (toc) toc.remove(); return; }

    var html = '<div class="toc-title">' + t('art.toc') + '</div><div class="toc-inner">';
    headings = [];
    tocLinks = [];
    /* 兼容性：同一文档内 heading id 必须唯一。
       优先保留正文已有 id；否则按标题文本 hash 生成，避免按顺序编号导致分享锚点漂移。 */
    var usedIds = {};
    Array.prototype.forEach.call(list, function (h, i) {
      var base = h.id || headingIdOf(h.textContent);
      var id = base;
      var n = 2;
      while (usedIds[id]) id = base + '-' + (n++);
      usedIds[id] = true;
      h.id = id;
      headings.push(h);
      /* 标题转义：h.textContent 可能含 <>&，必须用 esc() 防注入 */
      html += '<a href="#/post/' + currentSlug() + '" data-target="' + id + '" class="' + (h.tagName === 'H3' ? 'lv3' : 'lv2') + '">' +
        esc(h.textContent) + '</a>';
    });
    html += '</div>';
    toc.innerHTML = html;

    tocLinks = Array.prototype.slice.call(toc.querySelectorAll('a'));
    tocLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.getElementById(a.getAttribute('data-target'));
        if (target) {
          window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 82, behavior: 'smooth' });
          a.classList.add('active');
          setTimeout(function () { highlightToc(); }, 600);
        }
      });
    });
  }

  function currentSlug() {
    var m = location.hash.match(/^#\/post\/(.+)$/);
    return m ? m[1] : '';
  }

  function highlightToc() {
    if (!headings.length) return;
    /* 兼容性：offsetTop 只对 offsetParent（最近的定位祖先）有效，
       文章内 h2/h3 可能嵌套在 figure/div 里，offsetTop 会算错。
       改用 getBoundingClientRect + pageYOffset 计算全局位置。 */
    var y = window.pageYOffset + 110;
    var active = headings[0];
    for (var i = 0; i < headings.length; i++) {
      var h = headings[i];
      var top = h.getBoundingClientRect().top + window.pageYOffset;
      if (top <= y) active = h;
    }
    /* 同时同步桌面侧栏 TOC + 移动端抽屉 TOC 的 active 态与 aria-current */
    document.querySelectorAll('.toc a[data-target], .toc-drawer a[data-target]').forEach(function (a) {
      var on = a.getAttribute('data-target') === active.id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  /* 图片懒加载 + 点击放大；表格横向滚动容器 */
  function enhanceMedia(prose) {
    prose.querySelectorAll('img').forEach(function (img) {
      if (!img.getAttribute('loading')) img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      img.classList.add('zoomable');
      img.addEventListener('click', function (e) {
        e.preventDefault();
        openLightbox(img.getAttribute('src'), img.getAttribute('alt') || '');
      });
    });
    prose.querySelectorAll('table').forEach(function (tb) {
      var parent = tb.parentNode;
      if (parent && parent.classList && parent.classList.contains('table-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      parent.insertBefore(wrap, tb);
      wrap.appendChild(tb);
    });
  }

  function openLightbox(src, alt) {
    if (!src) return;
    var old = document.getElementById('imgLightbox');
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'imgLightbox';
    box.className = 'img-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', alt || t('art.imagePreview'));
    box.innerHTML = '<button type="button" class="il-close" aria-label="' + t('art.imageClose') + '">×</button>' +
      '<img src="' + esc(src) + '" alt="' + esc(alt) + '">';
    function close() {
      box.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    box.addEventListener('click', function (e) {
      if (e.target === box || (e.target.classList && e.target.classList.contains('il-close'))) close();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
    var closeBtn = box.querySelector('.il-close');
    if (closeBtn) closeBtn.focus();
  }

  function enhanceCode(root) {
    var codes = root.querySelectorAll('pre > code');
    Array.prototype.forEach.call(codes, function (code) {
      var pre = code.parentNode;
      var lang = (code.className.match(/language-([\w-]+)/) || [])[1] || 'text';
      var raw = code.textContent;

      var block = document.createElement('div');
      block.className = 'code-block';
      pre.parentNode.insertBefore(block, pre);

      var head = document.createElement('div');
      head.className = 'code-head';
      head.innerHTML = '<span class="code-lang">' + esc(lang) + '</span>';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = t('art.copyCode');
      btn.addEventListener('click', function () {
        var done = function () {
          btn.textContent = t('art.copied');
          btn.classList.add('done');
          setTimeout(function () { btn.textContent = t('art.copyCode'); btn.classList.remove('done'); }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(raw).then(done, done);
        } else {
          var ta = document.createElement('textarea');
          ta.value = raw;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          ta.remove();
          done();
        }
      });

      head.appendChild(btn);
      block.appendChild(head);
      block.appendChild(pre);

      /* ---- 增强：行号 + 用 highlight.js 二次高亮（若 CDN 已加载） ----
         兼容性关键：按"行"为单位做高亮，逐行生成 <span class="line">，
         从根本上避免 split('\n') 切断 hljs 跨行标签（多行注释/模板串）的问题。 */
      block.classList.add('with-line-nums');
      wrapLinesWithHighlight(code, raw, lang);
    });
  }

  /* 行高亮 + 行号：把代码按 \n 切行，逐行做高亮输出，外层包 <span class="line">。
     - 优先用 CDN hljs（若加载成功且识别出语言），否则回落自研 highlightCode
     - 每行独立高亮 → 跨行标签被自然切断时，也不会破坏整体 HTML 结构
     - 空行保留为占位空格，避免 collapse
     - 兼容性：hljs.getLanguage 返回 false（语言未注册）时自动回落自研 */
  function wrapLinesWithHighlight(codeEl, raw, lang) {
    var lines = String(raw == null ? '' : raw).split('\n');
    var hljsReady = !!(window.hljs && window.hljs.highlight && window.hljs.getLanguage);
    var useHljs = hljsReady && lang && lang !== 'text' && window.hljs.getLanguage(lang);
    if (useHljs) codeEl.classList.add('hljs');

    var outHtml = lines.map(function (line) {
      var body;
      if (useHljs) {
        try {
          body = window.hljs.highlight(line, { language: lang, ignoreIllegals: true }).value;
        } catch (e) {
          body = window.highlightCode(line, lang);
        }
      } else {
        body = window.highlightCode(line, lang);
      }
      return '<span class="line">' + (line === '' ? ' ' : body) + '</span>';
    }).join('');
    codeEl.innerHTML = outHtml;
  }

  /* KaTeX：自动渲染文章中 $$...$$ / $...$ / \(...\) / \[...\]
     文章未使用这些写法时此函数无副作用，对纯 HTML 公式（.formula 块）也兼容 */
  function renderMath(prose) {
    if (!prose || !window.renderMathInElement) return;
    try {
      window.renderMathInElement(prose, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option']
      });
    } catch (e) {}
  }

  /* 浮动按钮长按拖动：长按约 0.3 秒后可拖动，位置记在 localStorage，刷新后保留 */
  function makeDraggableFab(fab, key) {
    if (!fab) return;
    var LS = 'fn-fab-pos:' + key;
    var LONG_PRESS = 320;

    function clampPos(left, top) {
      var w = fab.offsetWidth || 44;
      var h = fab.offsetHeight || 44;
      return {
        left: Math.min(Math.max(left, 6), Math.max(6, window.innerWidth - w - 6)),
        top: Math.min(Math.max(top, 6), Math.max(6, window.innerHeight - h - 6))
      };
    }
    function place(left, top) {
      var p = clampPos(left, top);
      fab.style.left = p.left + 'px';
      fab.style.top = p.top + 'px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
    }

    try {
      var saved = JSON.parse(localStorage.getItem(LS) || 'null');
      if (saved && typeof saved.left === 'number' && typeof saved.top === 'number') {
        place(saved.left, saved.top);
      }
    } catch (e) {}

    var pressTimer = null;
    var dragging = false;
    var moved = false;
    var pid = null;
    var startX = 0, startY = 0, baseLeft = 0, baseTop = 0;

    function beginDrag(e) {
      dragging = true;
      moved = true;
      var rect = fab.getBoundingClientRect();
      baseLeft = rect.left;
      baseTop = rect.top;
      fab.style.left = baseLeft + 'px';
      fab.style.top = baseTop + 'px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
      fab.classList.add('fab-dragging');
      try { fab.setPointerCapture(pid); } catch (err) {}
      if (e.cancelable) e.preventDefault();
    }

    fab.classList.add('fab-draggable');
    fab.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    fab.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      pid = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(function () { pressTimer = null; beginDrag(e); }, LONG_PRESS);
    });

    fab.addEventListener('pointermove', function (e) {
      if (dragging) {
        place(baseLeft + (e.clientX - startX), baseTop + (e.clientY - startY));
        return;
      }
      if (pressTimer && (Math.abs(e.clientX - startX) > 8 || Math.abs(e.clientY - startY) > 8)) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    });

    function endDrag() {
      if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
      if (!dragging) return;
      dragging = false;
      fab.classList.remove('fab-dragging');
      try { fab.releasePointerCapture(pid); } catch (err) {}
      var rect = fab.getBoundingClientRect();
      try {
        localStorage.setItem(LS, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }));
      } catch (err) {}
    }
    fab.addEventListener('pointerup', endDrag);
    fab.addEventListener('pointercancel', endDrag);

    /* 拖动结束后拦掉这次点击，避免误触打开面板 */
    fab.addEventListener('click', function (e) {
      if (moved) {
        moved = false;
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);

    window.addEventListener('resize', function () {
      if (dragging || !fab.style.left) return;
      var rect = fab.getBoundingClientRect();
      place(rect.left, rect.top);
    });
  }
  window.FNMakeDraggable = makeDraggableFab;

  /* 移动端（≤1180px，侧栏 TOC 隐藏）：右下角浮动按钮，点开侧抽屉式目录 */
  function buildMobileTocFab() {
    var old = document.getElementById('tocFab');
    if (old) old.remove();
    var oldDrawer = document.getElementById('tocDrawer');
    if (oldDrawer) oldDrawer.remove();
    if (!headings.length) return;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'tocFab';
    fab.className = 'toc-fab';
    fab.setAttribute('aria-label', t('art.toc'));
    fab.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"></path></svg>';

    var drawer = document.createElement('div');
    drawer.id = 'tocDrawer';
    drawer.className = 'toc-drawer';
    var linksHtml = tocLinks.map(function (a) {
      var lv = a.classList.contains('lv3') ? 'lv3' : 'lv2';
      return '<a href="#/post/' + currentSlug() + '" data-target="' + a.getAttribute('data-target') + '" class="' + lv + '">' + esc(a.textContent) + '</a>';
    }).join('');
    drawer.innerHTML = '<div class="drawer-panel">' +
      '<button type="button" class="drawer-close" aria-label="' + t('res.close') + '">×</button>' +
      '<div class="toc-title">' + t('art.toc') + '</div>' + linksHtml + '</div>';

    document.body.appendChild(fab);
    document.body.appendChild(drawer);
    makeDraggableFab(fab, 'toc');

    function open() { drawer.classList.add('show'); }
    function close() { drawer.classList.remove('show'); }
    fab.addEventListener('click', open);
    drawer.querySelector('.drawer-close').addEventListener('click', close);
    drawer.addEventListener('click', function (e) { if (e.target === drawer) close(); });
    drawer.querySelectorAll('a[data-target]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.getElementById(a.getAttribute('data-target'));
        close();
        if (target) {
          window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 82, behavior: 'smooth' });
        }
      });
    });
    /* 当前处于桌面宽屏时隐藏浮动按钮（CSS media query 已处理，这里再兜底） */
    if (window.innerWidth > 1180) fab.classList.remove('show');
    else fab.classList.add('show');
  }

  /* 阅读进度圆钮：右下角环形百分比，点击回顶 */
  function buildProgressFab() {
    var old = document.getElementById('progressFab');
    if (old) old.remove();
    var fab = document.createElement('div');
    fab.id = 'progressFab';
    fab.className = 'progress-fab';
    fab.title = t('art.backToTop');
    fab.setAttribute('role', 'button');
    fab.setAttribute('tabindex', '0');
    fab.setAttribute('aria-label', t('art.backToTop'));
    var r = 19;
    var c = 2 * Math.PI * r;
    fab.innerHTML =
      '<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">' +
      '<circle class="pf-track" cx="22" cy="22" r="' + r + '"></circle>' +
      '<circle class="pf-bar" cx="22" cy="22" r="' + r + '" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + c.toFixed(2) + '"></circle>' +
      '</svg><span class="pf-text">0%</span>';
    fab.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    fab.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    document.body.appendChild(fab);
    makeDraggableFab(fab, 'progress');
    updateProgressFab();
  }
  function updateProgressFab() {
    var fab = document.getElementById('progressFab');
    if (!fab) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? window.pageYOffset / h : 0;
    var pct = Math.max(0, Math.min(1, p));
    var r = 19;
    var c = 2 * Math.PI * r;
    fab.querySelector('.pf-bar').style.strokeDashoffset = (c * (1 - pct)).toFixed(2);
    var txt = fab.querySelector('.pf-text');
    if (txt) txt.textContent = Math.round(pct * 100) + '%';
    /* 滚动超过 240px 才显示，避免刚进文章页就占位 */
    fab.classList.toggle('show', window.pageYOffset > 240);
  }

  /* ---------------- 浮动工具条（阅读模式 / 字号 / 回顶 / 打印） ---------------- */
  function buildReaderToolbar(anchor) {
    /* 直接插到 pager 后面（不再 fixed 悬浮） */
    var old = document.getElementById('readerToolbar');
    if (old) old.remove();
    var tb = document.createElement('div');
    tb.id = 'readerToolbar';
    tb.className = 'reader-toolbar';
    var focusOn = document.documentElement.getAttribute('data-reader-mode') === 'focus';
    tb.innerHTML =
      '<button type="button" id="rtTop" data-tip="' + t('art.backToTop') + '" aria-label="' + t('art.backToTop') + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>' +
        '<span>' + t('art.backToTop') + '</span>' +
      '</button>' +
      '<button type="button" id="rtFocus" class="' + (focusOn ? 'on' : '') + '" data-tip="' + t('art.readingMode') + '" aria-label="' + t('art.readingMode') + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>' +
        '<span>' + t('art.readingMode') + '</span>' +
      '</button>' +
      '<button type="button" id="rtPrint" data-tip="' + t('art.print') + '" aria-label="' + t('art.print') + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>' +
        '<span>' + t('art.print') + '</span>' +
      '</button>';

    if (anchor && anchor.nodeType) {
      /* 嵌进 toc aside 内部，跟目录一起 sticky */
      anchor.appendChild(tb);
    } else {
      document.body.appendChild(tb);
    }

    tb.querySelector('#rtTop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    tb.querySelector('#rtFocus').addEventListener('click', function () {
      var on = document.documentElement.getAttribute('data-reader-mode') === 'focus';
      toggleFocusMode(!on);
    });
    tb.querySelector('#rtPrint').addEventListener('click', function () { window.print(); });

    /* Esc / Ctrl+Esc / ⌘+Esc 退出专注阅读 */
    document.addEventListener('keydown', onFocusKey);
  }

  function onFocusKey(e) {
    if (e.key === 'Escape' || (e.key === 'Escape' && (e.ctrlKey || e.metaKey))) {
      if (document.documentElement.getAttribute('data-reader-mode') === 'focus') {
        e.preventDefault();
        toggleFocusMode(false);
      }
    }
  }

  function toggleFocusMode(on) {
    document.documentElement.setAttribute('data-reader-mode', on ? 'focus' : '');
    /* 更新 TOC 里按钮的 .on 态 */
    var btn = document.getElementById('rtFocus');
    if (btn) btn.classList.toggle('on', !!on);
    /* 专注模式下在顶部放一个「退出专注」悬浮条，带快捷键提示 */
    var bar = document.getElementById('focusExitBar');
    if (on) {
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'focusExitBar';
        bar.innerHTML =
          '<span class="fxb-hint">' + t('art.focusHint') + '</span>' +
          '<button type="button" class="fxb-btn" id="focusExitBtn">' + t('art.exitFocus') + '</button>';
        document.body.appendChild(bar);
        bar.querySelector('#focusExitBtn').addEventListener('click', function () { toggleFocusMode(false); });
      }
      bar.hidden = false;
    } else {
      /* 直接移除，避免任何 CSS 覆盖导致提示条残留 */
      if (bar) bar.remove();
    }
  }

  /* ---------------- quiz（题库与自动测评） ---------------- */
  function renderQuiz() {
    renderSidebar('__quiz');
    if (window.FNQuiz) {
      window.FNQuiz.mount(el.view);
    } else {
      el.view.innerHTML = '<div class="empty" style="margin-top:24px">' + t('app.quizLoading') + '<br><b><a href="#/">' + t('nf.backHome') + '</a></b></div>';
    }
  }

  /* ---------------- 背单词（闯关） ---------------- */
  function renderVocab(hash) {
    renderSidebar('__vocab');
    if (window.FNVocab) {
      window.FNVocab.mount(el.view, hash);
    } else {
      el.view.innerHTML = '<div class="empty" style="margin-top:24px">' + t('app.quizLoading') + '<br><b><a href="#/">' + t('nf.backHome') + '</a></b></div>';
    }
  }

  /* ---------------- 门类独立列表页：#/major/:slug ---------------- */
  /* 点击首页分类卡片跳转到这里，显示该门类所有笔记 + 排序选项 */
  function renderMajor(slug) {
    var major = SLUG_MAJOR[slug] || (majorNames().indexOf(slug) !== -1 ? slug : '');
    renderSidebar(null);

    /* 无效 slug → 回首页 */
    if (!major) { location.hash = '#/'; return; }

    var all = POSTS.filter(function (p) { return majorOf(p) === major; });
    var cover = MAJOR_COVER[major] || '';
    var coverStyle = cover
      ? 'background-image:url(' + cover + ');'
      : 'background:linear-gradient(135deg,#0F766E 0%,#155E75 55%,#1E3A8A 100%);';
    var iconKey = majorIcon(major);

    /* 排序状态（sessionStorage 按 slug 隔离，用户切换分类时保留各自选择） */
    var sortKey = 'fn-major-sort:' + slug;
    var sortOrder = sessionStorage.getItem(sortKey) || 'date-desc';
    var validSorts = ['date-desc', 'date-asc', 'views-desc', 'views-asc', 'minutes-desc', 'title-asc'];
    if (validSorts.indexOf(sortOrder) === -1) sortOrder = 'date-desc';

    /* 排序函数 */
    function applySort(list, key) {
      var l = list.slice();
      switch (key) {
        case 'date-desc':   l.sort(function (a, b) { return new Date(b.date) - new Date(a.date); }); break;
        case 'date-asc':    l.sort(function (a, b) { return new Date(a.date) - new Date(b.date); }); break;
        case 'views-desc':  l.sort(function (a, b) { return viewsOf(b) - viewsOf(a); }); break;
        case 'views-asc':   l.sort(function (a, b) { return viewsOf(a) - viewsOf(b); }); break;
        case 'minutes-desc':l.sort(function (a, b) { return (b.minutes || 0) - (a.minutes || 0); }); break;
        case 'title-asc':   l.sort(function (a, b) { return postTitle(a).localeCompare(postTitle(b), 'zh-CN'); }); break;
      }
      return l;
    }

    var sorted = applySort(all, sortOrder);

    /* 标签池（本门类内） */
    var catTags = [];
    all.forEach(function (p) { (p.tags || []).forEach(function (tag) { if (catTags.indexOf(tag) === -1) catTags.push(tag); }); });

    var html =
      /* 面包屑 + 返回 */
      '<div class="major-page">' +
      '<div class="major-bread">' +
      '<a href="#/"><i data-lucide="home"></i>' + t('side.home') + '</a>' +
      '<span class="sep">/</span>' +
      '<span class="cur">' + esc(majorLabel(major)) + '</span>' +
      '</div>' +

      /* 头部 banner */
      '<section class="major-hero">' +
      '<div class="mh-cover" style="' + coverStyle + '"></div>' +
      '<div class="mh-overlay"></div>' +
      '<div class="mh-body">' +
      '<div class="mh-ic"><i data-lucide="' + iconKey + '"></i></div>' +
      '<div class="mh-info">' +
      '<h1>' + esc(majorLabel(major)) + '</h1>' +
      '<p>' + t('major.desc', { n: all.length }) + '</p>' +
      '</div></div></section>' +

      /* 工具栏：排序 + 标签筛选 */
      '<section class="major-toolbar">' +
      '<div class="mtb-sort">' +
      '<span class="mtb-label">' + t('major.sortBy') + '</span>' +
      '<select id="majorSort" class="ed-input">' +
      '<option value="date-desc"'    + (sortOrder === 'date-desc'    ? ' selected' : '') + '>' + t('major.sortDateDesc') + '</option>' +
      '<option value="date-asc"'     + (sortOrder === 'date-asc'     ? ' selected' : '') + '>' + t('major.sortDateAsc') + '</option>' +
      '<option value="views-desc"'   + (sortOrder === 'views-desc'   ? ' selected' : '') + '>' + t('major.sortViewsDesc') + '</option>' +
      '<option value="views-asc"'    + (sortOrder === 'views-asc'    ? ' selected' : '') + '>' + t('major.sortViewsAsc') + '</option>' +
      '<option value="minutes-desc"' + (sortOrder === 'minutes-desc' ? ' selected' : '') + '>' + t('major.sortMinutesDesc') + '</option>' +
      '<option value="title-asc"'    + (sortOrder === 'title-asc'    ? ' selected' : '') + '>' + t('major.sortTitleAsc') + '</option>' +
      '</select>' +
      '</div>' +
      (catTags.length ? '<div class="mtb-tags">' +
        '<button class="mtb-tag on" data-tag="全部">' + t('major.tagAll') + '</button>' +
        catTags.map(function (tag) {
          return '<button class="mtb-tag" data-tag="' + esc(tag) + '">' + esc(tag) + '</button>';
        }).join('') +
        '</div>' : '') +
      '</section>' +

      /* 笔记卡片列表 */
      '<section class="major-list" id="majorList">' +
      sorted.map(function (p) {
        return renderPostCard(p, major);
      }).join('') +
      '</section>' +

      (sorted.length ? '' :
        '<div class="major-empty"><i data-lucide="file-question"></i><p>' + t('major.empty') + '</p><a class="btn ghost" href="#/">' + t('major.backHome') + '</a></div>') +

      '</div>';

    el.view.innerHTML = html;
    el.search.value = '';
    window.lucide && window.lucide.createIcons({ container: el.view });

    /* 排序切换 → 重新渲染（带着当前选择） */
    var sortSel = document.getElementById('majorSort');
    if (sortSel) sortSel.addEventListener('change', function () {
      sessionStorage.setItem(sortKey, sortSel.value);
      route(); /* 重新进入 renderMajor，sessionStorage 里的值会被读到 */
    });

    /* 标签筛选 → 客户端过滤，排序状态保留 */
    el.view.querySelectorAll('.mtb-tag').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.parentNode.querySelectorAll('.mtb-tag').forEach(function (b) { b.classList.remove('on'); });
        btn.classList.add('on');
        var tag = btn.getAttribute('data-tag');
        var filtered = tag === '全部' ? sorted : sorted.filter(function (p) { return (p.tags || []).indexOf(tag) !== -1; });
        var listEl = document.getElementById('majorList');
        if (listEl) listEl.innerHTML = filtered.map(function (p) { return renderPostCard(p, major); }).join('');
        window.lucide && window.lucide.createIcons({ container: listEl });
        el.view.querySelectorAll('#majorList .post-card[data-slug]').forEach(bindPostCardClick);
      });
    });

    /* 卡片点击绑定 */
    el.view.querySelectorAll('#majorList .post-card[data-slug]').forEach(bindPostCardClick);
  }

  /* renderPostCard — 渲染单张笔记卡片（首页和门类列表页共用） */
  function renderPostCard(p, curMajor) {
    var views = viewsOf(p);
    var cats = (p.category || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var catBadge = cats.length ? '<span class="post-cats">' + cats.map(function (c) { return '<em>' + esc(c) + '</em>'; }).join('') + '</span>' : '';
    var major = majorOf(p);
    var majorLabelText = major && major !== curMajor ? '<span class="post-major-tag">' + esc(major) + '</span>' : '';
    var tagsHtml = (p.tags || []).slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
    var minutes = p.minutes || 0;
    return '<a class="post-card" href="#/post/' + encodeURIComponent(p.slug) + '" data-slug="' + esc(p.slug) + '">' +
      '<div class="card-badge">' + majorLabelText + catBadge + '</div>' +
      '<h3>' + esc(postTitle(p)) + '</h3>' +
      '<p>' + esc(p.desc || '') + '</p>' +
      '<div class="card-meta">' +
      '<span><i data-lucide="calendar"></i>' + fmtDate(p.date) + '</span>' +
      '<span><i data-lucide="clock"></i>' + minutes + 'min</span>' +
      '<span><i data-lucide="eye"></i>' + (views > 0 ? views : '') + '</span>' +
      '</div>' +
      (tagsHtml ? '<div class="card-tags">' + tagsHtml + '</div>' : '') +
      '</a>';
  }

  function bindPostCardClick(card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.card-quick-delete')) return;
      location.hash = '#/post/' + card.getAttribute('data-slug');
    });
  }

  /* ---------------- 学习圈（每日学习记录瀑布流） ---------------- */
  function renderFeed() {
    renderSidebar('__feed');
    if (window.FNFeed) {
      window.FNFeed.mount(el.view);
    } else {
      el.view.innerHTML = '<div class="empty" style="margin-top:24px">' + t('feed.loading') +
        '<br><b><a href="#/">' + t('nf.backHome') + '</a></b></div>';
    }
  }

  /* ---------------- 资料共享区 ---------------- */
  function renderResources() {
    renderSidebar('__resources');
    if (window.FNResources) {
      window.FNResources.mount(el.view);
    } else {
      el.view.innerHTML = '<div class="empty" style="margin-top:24px">' + t('res.loading') +
        '<br><b><a href="#/">' + t('nf.backHome') + '</a></b></div>';
    }
    document.title = t('res.docTitle');
    resetScroll();
  }

  /* ---------------- 使用教程 ---------------- */
  function renderGuide() {
    renderSidebar('__guide');
    var quick = [
      { href: '#/notes', icon: 'book-open', title: '查笔记', desc: '按门类浏览全部笔记' },
      { href: '#/quiz', icon: 'clipboard-list', title: '刷题', desc: '9 个科目、900+ 道题' },
      { href: '#/vocab', icon: 'book-audio', title: t('guide.quickVocab'), desc: t('guide.quickVocabDesc') },
      { href: '#/feed', icon: 'sparkles', title: '学习圈', desc: '记录今天学了什么' },
      { href: '#/resources', icon: 'folder-open', title: '资料共享', desc: '课件、代码与链接' }
    ];
    var tocItems = [
      ['guide-start', '30 秒上手'],
      ['guide-nav', '界面导航'],
      ['guide-read', '读懂一篇笔记'],
      ['guide-quiz', '题库与错题复习'],
      ['guide-vocab', t('guide.tocVocab')],
      ['guide-ai', 'AI 的四种用法'],
      ['guide-feed', '学习圈'],
      ['guide-res', '资料共享'],
      ['guide-me', '个人中心与统计'],
      ['guide-sync', '账号、同步与离线'],
      ['guide-feedback', '意见箱'],
      ['guide-keys', '快捷键'],
      ['guide-faq', '常见问题']
    ];

    var html = '<div class="article-layout guide-layout"><article class="guide-article">' +
      '<div class="breadcrumb"><a href="#/">' + t('art.breadcrumbHome') + '</a><span class="sep">/</span><span>' + t('guide.breadcrumb') + '</span></div>' +
      '<header class="article-head"><span class="cat-badge">Guide</span>' +
      '<h1>' + t('guide.title') + '</h1>' +
      '<div class="article-meta"><span>' + t('guide.sub') + '</span><span class="dot"></span>' +
      '<span>' + t('guide.readTime') + '</span></div></header>' +

      '<div class="guide-quick">' + quick.map(function (q) {
        return '<a class="guide-quick-card" href="' + q.href + '">' +
          '<i data-lucide="' + q.icon + '"></i><b>' + esc(q.title) + '</b><span>' + esc(q.desc) + '</span></a>';
      }).join('') + '</div>' +

      '<div class="prose guide-prose">' +

      '<h2 id="guide-start">30 秒上手</h2>' +
      '<ol class="guide-steps">' +
      '<li><b>注册或登录</b>：点右上角「登录 / 注册」进入独立登录页。游客可以浏览，也可以在本机写文章；云端同步需要登录。</li>' +
      '<li><b>选兴趣</b>：首次登录会弹出三步引导，先勾选你关心的门类（工科 / 英语 / 数学 / 政治 / 编程语言），之后推荐会按兴趣走。</li>' +
      '<li><b>收藏一篇</b>：引导第 2 步会推荐 3 篇笔记，点「收藏」即可；以后在「个人中心 → 我收藏的」随时回看。</li>' +
      '<li><b>问一个问题</b>：引导第 3 步点任意问题，AI 会打开并直接回答；跳过引导也能在右下角机器人随时提问。</li>' +
      '</ol>' +
      '<p>想随时重看这份说明：左侧目录 → <a href="#/guide">使用教程</a>。</p>' +

      '<h2 id="guide-nav">界面导航</h2>' +
      '<h3>顶栏按钮</h3>' +
      '<div class="table-wrap"><table><thead><tr><th>按钮</th><th>作用</th></tr></thead><tbody>' +
      '<tr><td>搜索框（按 <kbd class="guide-kbd">/</kbd> 聚焦）</td><td>在首页即时筛选笔记；回车进入全站搜索页</td></tr>' +
      '<tr><td>主题</td><td>跟随系统 → 日间 → 夜间 → 护眼，四态循环</td></tr>' +
      '<tr><td>内置浏览器 / 翻译</td><td>站内打开网页搜索；中英法俄日韩互译</td></tr>' +
      '<tr><td>＋ 写文章</td><td>打开编辑器，发布自己的笔记</td></tr>' +
      '<tr><td>我的编辑 / 回收站</td><td>管理已发布内容；删除的文章先进回收站，可恢复或永久删除</td></tr>' +
      '<tr><td>全站搜索</td><td>同时搜索笔记与题库题目</td></tr>' +
      '<tr><td>通知中心</td><td>查看与你相关的互动通知</td></tr>' +
      '<tr><td>登录 / 注册</td><td>登录后可发帖、同步资料与错题</td></tr>' +
      '<tr><td>中 / EN</td><td>切换界面语言；笔记正文保持中文原文</td></tr>' +
      '<tr><td>关于</td><td>站点说明、内容来源与技术实现</td></tr>' +
      '</tbody></table></div>' +
      '<h3>左侧目录</h3>' +
      '<p>「导航」下面是使用教程、题库、学习圈、资料共享、关于；再往下按门类折叠列出全部笔记，点门类标题可展开/收起。底部显示连续学习天数与本周进度。</p>' +
      '<h3>手机上</h3>' +
      '<p>宽度小于 720px 时，底部会出现 5 个标签：首页 / 笔记 / 题库 / 学习圈 / 我的；左上角菜单按钮可打开完整目录。</p>' +

      '<h2 id="guide-read">读懂一篇笔记</h2>' +
      '<ul>' +
      '<li><b>目录</b>：右侧「本页内容」跟随滚动高亮，点击可跳转；手机上通过悬浮按钮打开。</li>' +
      '<li><b>阅读进度</b>：顶部细进度条 + 右下角圆钮，点圆钮回到顶部。</li>' +
      '<li><b>字号与专注</b>：A- / A / A+ 调字号；「专注阅读」隐藏多余界面，按 Esc 退出；可打印或导出 PDF。</li>' +
      '<li>' + t('guide.readAnnotations') + '</li>' +
      '<li><b>上次读到</b>：二次进入长文时，底部会提示上次读到哪一节，点「继续阅读」直接定位。</li>' +
      '<li><b>图片与表格</b>：点图片可放大，Esc 关闭；宽表格与代码块支持横向滚动。</li>' +
      '<li><b>互动</b>：点赞、收藏、评论；文章底部有上一篇 / 下一篇。</li>' +
      '</ul>' +

      '<h2 id="guide-quiz">题库与错题复习</h2>' +
      '<ol class="guide-steps">' +
      '<li><b>选科目</b>：电路、电机学、传感器与测试技术、电力电子技术、考研数学一 / 二、考研英语一 / 二、考研政治，共 900+ 题。</li>' +
      '<li><b>开始测评</b>：选章节开练，答题即时反馈；中途退出没关系，下次会提示从断点继续。</li>' +
      '<li><b>交卷</b>：查看正确率与逐题解析，错题自动进入错题本。</li>' +
      '<li><b>今日复习</b>：按 1 / 2 / 4 / 7 / 15 天的遗忘曲线安排到期错题；连续复习会累计打卡。</li>' +
      '<li><b>变式题</b>：对错题让 AI 生成同考点的新题，练到会为止。</li>' +
      '<li><b>看统计</b>：个人中心有考点热力图，学习统计页有分科目正确率与每周刷题折线。</li>' +
      '</ol>' +

      '<h2 id="guide-vocab">' + t('guide.vocabTitle') + '</h2>' +
      '<ol class="guide-steps">' +
      '<li>' + t('guide.vocabStepDeck') + '</li>' +
      '<li>' + t('guide.vocabStepAudio') + '</li>' +
      '<li>' + t('guide.vocabStepPass') + '</li>' +
      '<li>' + t('guide.vocabStepOverview') + '</li>' +
      '<li>' + t('guide.vocabStepDedup') + '</li>' +
      '<li>' + t('guide.vocabStepRound2') + '</li>' +
      '<li>' + t('guide.vocabStepRelearn') + '</li>' +
      '<li>' + t('guide.vocabStepSync') + '</li>' +
      '<li>' + t('guide.vocabStepKeys') + '</li>' +
      '</ol>' +

      '<h2 id="guide-ai">AI 的四种用法</h2>' +
      '<ul>' +
      '<li><b>文章摘要</b>：文章顶部「摘要 / 要点 / 展开」一键生成，结果缓存 7 天。</li>' +
      '<li><b>划词讲解</b>：选中正文里的一段话，点浮出的「AI 讲解」，AI 会结合上下文解释。</li>' +
      '<li><b>悬浮问答</b>：右下角机器人，用站内笔记检索后再回答，答案会标注参考来源。</li>' +
      '<li><b>写作与题库</b>：编辑器与学习圈支持润色 / 扩写 / 精简；题库支持 AI 讲解错题、生成变式题，并可一键加入错题本。</li>' +
      '</ul>' +
      '<p class="guide-note">额度：游客每天 3 次；登录用户每天 100 次，单分钟最多 10 次。</p>' +

      '<h2 id="guide-feed">学习圈</h2>' +
      '<p>发布今天学了什么（最多 300 字），可以配图（自动压缩）、关联一篇笔记，还能先用 AI 润色。支持点赞、评论，也可以删除自己发布的动态。未登录或游客模式下只能浏览。</p>' +

      '<h2 id="guide-res">资料共享</h2>' +
      '<p>按分类浏览 PDF 课件、代码片段与链接；登录后可上传文件、代码或链接，自己的资料可以删除。</p>' +

      '<h2 id="guide-me">个人中心与统计</h2>' +
      '<ul>' +
      '<li><b>个人资料</b>：头像、性别、目标院校 / 专业 / 年份、学习偏好；填了年份会自动显示考研倒计时。</li>' +
      '<li><b>学习概览</b>：笔记数、刷题正确率、连续学习天数、本周学习天数，以及考点热力图。</li>' +
      '<li><b>我的内容</b>：最近发布、我点赞的、我收藏的；错题复习入口也在附近。</li>' +
      '<li><b>学习统计</b>：分科目的刷题量与正确率、每周折线趋势。</li>' +
      '</ul>' +

      '<h2 id="guide-sync">账号、同步与离线</h2>' +
      '<ul>' +
      '<li>' + t('guide.syncAccount') + '</li>' +
      '<li>' + t('guide.syncGuest') + '</li>' +
      '<li>' + t('guide.syncOffline') + '</li>' +
      '<li>' + t('guide.syncCloud') + '</li>' +
      '</ul>' +

      '<h2 id="guide-feedback">意见箱</h2>' +
      '<ul>' +
      '<li><b>入口</b>：左侧目录「意见箱」，或直接访问 <a href="#/feedback">#/feedback</a>。</li>' +
      '<li><b>能写什么</b>：功能建议、问题反馈、内容纠错、其他；选好类型，至少写 5 个字，联系方式可不填。</li>' +
      '<li><b>不用登录</b>：游客也能匿名提交；登录后反馈会带上你的昵称。</li>' +
      '<li><b>次数</b>：游客每天 2 条、登录用户每天 5 条，每分钟最多 3 条，避免误触和刷屏。</li>' +
      '<li><b>去哪了</b>：提交后进入管理后台，开发者会定期查看并标记处理。</li>' +
      '</ul>' +

      '<h2 id="guide-keys">快捷键</h2>' +
      '<div class="table-wrap"><table><thead><tr><th>按键</th><th>作用</th></tr></thead><tbody>' +
      '<tr><td><kbd class="guide-kbd">/</kbd></td><td>聚焦顶部搜索框（桌面端）</td></tr>' +
      '<tr><td><kbd class="guide-kbd">A</kbd> – <kbd class="guide-kbd">D</kbd></td><td>背单词选择题：选择对应选项</td></tr>' +
      '<tr><td><kbd class="guide-kbd">左 Shift</kbd></td><td>背单词选择题：播放 / 重播当前单词</td></tr>' +
      '<tr><td><kbd class="guide-kbd">右 Shift</kbd></td><td>标记当前单词为「已熟悉」并跳到下一题</td></tr>' +
      '<tr><td><kbd class="guide-kbd">Enter</kbd></td><td>背单词选择题下一题；拼写第一次检查、第二次下一题</td></tr>' +
      '<tr><td><kbd class="guide-kbd">Esc</kbd></td><td>关闭菜单 / 弹层 / 图片预览，退出专注阅读；背单词返回上一级</td></tr>' +
      '<tr><td><kbd class="guide-kbd">Enter</kbd> / <kbd class="guide-kbd">Space</kbd></td><td>在进度圆钮上回到顶部</td></tr>' +
      '</tbody></table></div>' +

      '<h2 id="guide-faq">常见问题</h2>' +
      '<div class="guide-faq">' +
      '<details><summary>文章更新了，页面还是旧的？</summary><p>底部出现「网站已更新」提示时点「立即刷新」即可；切回前台时也会自动补一次检查。阅读中不会强制刷新，避免打断你。</p></details>' +
      '<details><summary>AI 提示次数用完怎么办？</summary><p>游客每天 3 次，登录用户每天 100 次。额度按自然日重置，登录后额度更高。</p></details>' +
      '<details><summary>手机上怎么打开目录？</summary><p>左上角菜单按钮打开完整目录；底部标签栏可快速切换首页、笔记、题库、学习圈和我的。</p></details>' +
      '<details><summary>收藏的内容在哪里看？</summary><p>个人中心 → 「我收藏的」；点赞过的也在同一区域。</p></details>' +
      '<details><summary>错题复习是怎么排期的？</summary><p>答对后按 1 / 2 / 4 / 7 / 15 天推进，答错则归零、第二天重新复习；连续复习会累计打卡天数。</p></details>' +
      '<details><summary>同一个单词出现在多个词库，会重复背吗？</summary><p>不会。单词状态按单词本身统一：在任一词库标为「已背完」或「已熟悉」后，其他词库中的同一单词会同步状态并跳过推送。想再背可在词库总览点「重新学习」重置。</p></details>' +
      '<details><summary>换设备数据会丢吗？</summary><p>登录后资料、阅读进度与错题会同步到账号；游客模式只保存在本机浏览器。</p></details>' +
      '</div>' +
      '<p>还有问题？去 <a href="#/about">关于本站</a> 看看，或在 <a href="#/feed">学习圈</a> 发帖提问。</p>' +

      '</div></article>' +
      '<aside class="toc guide-toc"><div class="sidebar-title">' + t('guide.toc') + '</div>' +
      tocItems.map(function (x) {
        return '<button type="button" class="guide-toc-btn" data-guide-target="' + x[0] + '">' + esc(x[1]) + '</button>';
      }).join('') + '</aside></div>';

    el.view.innerHTML = html;
    if (window.lucide) { try { window.lucide.createIcons({ scope: el.view }); } catch (e) {} }
    /* 本页目录：点击平滑定位到对应小节 */
    el.view.querySelectorAll('[data-guide-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sec = document.getElementById(btn.getAttribute('data-guide-target'));
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.title = t('guide.docTitle');
    resetScroll();
  }

  /* ---------------- feedback ---------------- */
  function renderFeedback() {
    renderSidebar('__feedback');
    var types = [
      { key: 'suggestion', label: t('fb.typeSuggestion') },
      { key: 'bug', label: t('fb.typeBug') },
      { key: 'content', label: t('fb.typeContent') },
      { key: 'other', label: t('fb.typeOther') }
    ];
    var logged = !!(window.FN && FN.isLoggedIn && FN.isLoggedIn());
    var html = '<div class="article-layout"><article class="feedback-page">' +
      '<div class="breadcrumb"><a href="#/">' + t('art.breadcrumbHome') + '</a><span class="sep">/</span><span>' + t('fb.breadcrumb') + '</span></div>' +
      '<header class="article-head"><span class="cat-badge">Feedback</span>' +
      '<h1>' + t('fb.title') + '</h1>' +
      '<div class="article-meta"><span>' + t('fb.sub') + '</span></div></header>' +
      '<div class="fb-card">' +
      '<div class="fb-field"><div class="fb-label">' + t('fb.typeLabel') + '</div>' +
      '<div class="fb-types">' + types.map(function (x, i) {
        return '<button type="button" class="fb-chip' + (i === 0 ? ' on' : '') + '" data-fb-type="' + x.key + '">' + esc(x.label) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="fb-field"><label class="fb-label" for="fbText">' + t('fb.textLabel') + '</label>' +
      '<textarea id="fbText" class="fb-textarea" maxlength="2000" placeholder="' + esc(t('fb.placeholder')) + '"></textarea>' +
      '<div class="fb-count"><span id="fbCount">0</span> / 2000</div></div>' +
      '<div class="fb-field"><label class="fb-label" for="fbContact">' + t('fb.contact') + '</label>' +
      '<input id="fbContact" class="fb-input" type="text" maxlength="120" placeholder="' + esc(t('fb.contactPh')) + '"></div>' +
      '<div class="fb-actions"><button type="button" class="btn primary" id="fbSubmit">' + t('fb.submit') + '</button>' +
      '<span class="fb-hint">' + (logged ? t('fb.note') : t('fb.guestHint') + ' ' + t('fb.note')) + '</span></div>' +
      '<p class="fb-err" id="fbErr" hidden></p>' +
      '</div></article></div>';

    el.view.innerHTML = html;
    if (window.lucide) { try { window.lucide.createIcons({ scope: el.view }); } catch (e) {} }

    var textEl = el.view.querySelector('#fbText');
    var countEl = el.view.querySelector('#fbCount');
    var errEl = el.view.querySelector('#fbErr');
    var submitEl = el.view.querySelector('#fbSubmit');

    if (textEl) textEl.addEventListener('input', function () {
      if (countEl) countEl.textContent = String(textEl.value.length);
    });

    el.view.querySelectorAll('.fb-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        el.view.querySelectorAll('.fb-chip').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on');
        if (errEl) errEl.hidden = true;
      });
    });

    function showErr(msg) {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.hidden = false;
    }

    if (submitEl) submitEl.addEventListener('click', function () {
      var onChip = el.view.querySelector('.fb-chip.on');
      var type = onChip ? onChip.getAttribute('data-fb-type') : '';
      var text = String(textEl ? textEl.value : '').trim();
      var contactEl = el.view.querySelector('#fbContact');
      var contact = String(contactEl ? contactEl.value : '').trim();
      if (!type) return showErr(t('fb.pickType'));
      if (text.length < 5) return showErr(t('fb.tooShort'));
      if (!(window.FN && FN.sendFeedback)) return showErr(t('fb.fail'));

      submitEl.disabled = true;
      submitEl.textContent = t('fb.submitting');
      FN.sendFeedback({ type: type, text: text, contact: contact }).then(function () {
        var art = el.view.querySelector('.feedback-page');
        if (!art) return;
        art.innerHTML = '<div class="fb-success">' +
          '<div class="fb-success-ic"><i data-lucide="check-circle"></i></div>' +
          '<h2>' + t('fb.successTitle') + '</h2>' +
          '<p>' + t('fb.successSub') + '</p>' +
          '<div class="fb-success-actions">' +
          '<button type="button" class="btn primary" id="fbAgain">' + t('fb.again') + '</button>' +
          '<a class="btn" href="#/">' + t('side.home') + '</a>' +
          '</div></div>';
        if (window.lucide) { try { window.lucide.createIcons({ scope: art }); } catch (e) {} }
        var againBtn = art.querySelector('#fbAgain');
        if (againBtn) againBtn.addEventListener('click', renderFeedback);
      }).catch(function (e) {
        submitEl.disabled = false;
        submitEl.textContent = t('fb.submit');
        var msg = (e && e.message) ? String(e.message) : '';
        if (!msg || msg.indexOf('network-error') !== -1 || msg.indexOf('HTTP ') === 0) showErr(t('fb.fail'));
        else showErr(msg);
      });
    });

    document.title = t('fb.docTitle');
    resetScroll();
  }

  /* ---------------- about ---------------- */
  function renderAbout() {
    renderSidebar('__about');
    var notesCount = POSTS.length;
    var html = '<div class="article-layout"><article>' +
      '<div class="breadcrumb"><a href="#/">' + t('art.breadcrumbHome') + '</a><span class="sep">/</span><span>' + t('about.breadcrumb') + '</span></div>' +
      '<header class="article-head"><span class="cat-badge">About</span>' +
      '<h1>' + t('about.title') + '</h1>' +
      '<div class="article-meta"><span>' + t('about.subtitle') + '</span><span class="dot"></span>' +
      '<span id="aboutNotesCount">' + notesCount + t('about.notesCount') + '</span></div></header>' +
      '<div class="prose">' +

      /* 建站初衷 */
      '<h2>' + t('about.h2Origin') + '</h2>' +
      '<p>' + t('about.originP') + '</p>' +

      /* 能力地图：你能用它做什么 */
      '<h2>' + t('about.h2Cap') + '</h2>' +
      '<ul>' +
      '<li>' + t('about.capNotes') + '</li>' +
      '<li>' + t('about.capQuiz') + '</li>' +
      '<li>' + t('about.capVocab') + '</li>' +
      '<li>' + t('about.capAI') + '</li>' +
      '<li>' + t('about.capWrong') + '</li>' +
      '<li>' + t('about.capAnnotations') + '</li>' +
      '<li>' + t('about.capFeed') + '</li>' +
      '<li>' + t('about.capGuest') + '</li>' +
      '<li>' + t('about.capSync') + '</li>' +
      '</ul>' +
      '<p>' + t('about.guideLink') + '</p>' +

      /* 覆盖门类 */
      '<h2>' + t('about.h2Tree') + '</h2>' +
      '<div class="majors-grid">' +
        '<div class="major-chip major-chip-gongke"><i data-lucide="zap"></i><span>' + t('major.gongke') + '</span></div>' +
        '<div class="major-chip major-chip-yingyu"><i data-lucide="languages"></i><span>' + t('major.yingyu') + '</span></div>' +
        '<div class="major-chip major-chip-shuxue"><i data-lucide="sigma"></i><span>' + t('major.shuxue') + '</span></div>' +
        '<div class="major-chip major-chip-zhengzhi"><i data-lucide="landmark"></i><span>' + t('major.zhengzhi') + '</span></div>' +
        '<div class="major-chip major-chip-bianchengyuyan"><i data-lucide="code"></i><span>' + t('major.bianchengyuyan') + '</span></div>' +
      '</div>' +

      /* 路线图 */
      '<h2>' + t('about.h2Roadmap') + '</h2>' +
      '<p>' + t('about.roadmapNow') + '</p>' +
      '<p>' + t('about.roadmapNext') + '</p>' +
      '<p>' + t('about.roadmapFuture') + '</p>' +

      /* 技术实现（改名为"背后怎么跑"，放在靠后的位置） */
      '<h2>' + t('about.h2Tech') + '</h2>' +
      '<ul>' +
      '<li>' + t('about.liRoute') + '</li>' +
      '<li>' + t('about.liRender') + '</li>' +
      '<li>' + t('about.liHighlight') + '</li>' +
      '<li>' + t('about.liTheme') + '</li>' +
      '<li>' + t('about.liAI') + '</li>' +
      '<li>' + t('about.liBackend') + '</li>' +
      '</ul>' +

      /* 联系与反馈 */
      '<h2>' + t('about.h2Contact') + '</h2>' +
      '<p>' + t('about.contactP') + '</p>' +

      /* 怎么写新文章 */
      '<h2>' + t('about.h2HowTo') + '</h2>' +
      '<p>' + t('about.howToP') + '</p>' +
      '<blockquote><p>' + t('about.quote') + '</p></blockquote>' +
      '</div></article><aside class="toc"></aside></div>';
    el.view.innerHTML = html;
    enhanceCode(el.view.querySelector('.prose'));
    window.lucide && window.lucide.createIcons({ container: el.view });
    document.title = t('about.docTitle');
    resetScroll();

    /* 异步从 Worker 拉统一计数（内置 + 云端用户文章）覆盖本地 */
    if (FN && FN.refreshPosts) {
      FN.refreshPosts().then(function (posts) {
        if (posts && posts.length && posts.length !== notesCount) {
          var span = el.view.querySelector('#aboutNotesCount');
          if (span) span.textContent = posts.length + t('about.notesCount');
        }
      }).catch(function () { /* Worker 不可达时保持初始值 */ });
    }
  }

  /* ---------------- 我的主页 ---------------- */

  /* 考研初试日期推算
     targetYear = 入学年份（如 2028 → 2028 年 9 月入学）
     → 初试在上一年（2027）12 月的倒数第二个周六
     （近年教育部常规安排：2024 考研 2023-12-23、2025 考研 2024-12-21、2026 考研 2025-12-20）
     返回只到「日」的 Date，便于直接算天数差。 */
  function kaoyanExamDate(targetYear) {
    var y = parseInt(targetYear, 10) - 1;
    var d = new Date(y, 11, 31);          /* 该年 12 月 31 日 */
    while (d.getDay() !== 6) d.setDate(d.getDate() - 1);  /* 回到 12 月最后一个周六 */
    d.setDate(d.getDate() - 7);            /* 再往前一周 = 倒数第二个周六 */
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function renderProfile() {
    renderSidebar('__profile');
    var me = FN && FN.currentName ? FN.currentName() : '';
    var myPostList = myPosts();
    var avatar = (FN && FN.getAvatar && FN.getAvatar()) || '';
    var stats = FNQuiz && typeof FNQuiz.loadStats === 'function' ? FNQuiz.loadStats() : { done: 0, correct: 0 };
    var acc = stats.done > 0 ? Math.round(stats.correct * 100 / stats.done) : 0;
    var prog = computeProgress();
    // 读取完整 profile（含新的考研字段）
    var prof = (FN && FN.getProfileData && FN.getProfileData()) || {};
    var ts = prof.targetSchool || '', tm = prof.targetMajor || '', ty = prof.targetYear || '';

    var avatarHtml = avatar
      ? '<span class="prof-avatar"><img src="' + avatar + '" alt=""></span>'
      : '<span class="prof-avatar prof-avatar-fallback"><i data-lucide="user"></i></span>';

    // 考研倒计时：targetYear 是「入学年份」（如 2028 → 2028 年 9 月入学）
    // → 初试在 (targetYear - 1) 年 12 月倒数第二个周六
    var countdownHtml = '';
    if (ty && /^\d{4}$/.test(ty)) {
      try {
        var examDate = kaoyanExamDate(ty);
        var now = new Date(); now.setHours(0, 0, 0, 0);
        var diff = Math.round((examDate - now) / 86400000);
        var dateStr = examDate.getFullYear() + '-'
          + String(examDate.getMonth() + 1).padStart(2, '0') + '-'
          + String(examDate.getDate()).padStart(2, '0');
        if (diff > 0) {
          countdownHtml = '<span class="prof-countdown" title="' + t('prof.examDateTip', { d: dateStr }) + '">' +
            '<i data-lucide="hourglass"></i>' +
            t('prof.countdown') + ' <b>' + diff + '</b> ' + t('prof.countdownDays') +
            t('prof.countdownOn', { d: dateStr }) + '</span>';
        } else if (diff > -60) {
          countdownHtml = '<span class="prof-countdown prof-countdown-done"><i data-lucide="party-popper"></i>' + t('prof.examPassed') + '</span>';
        }
      } catch (e) {}
    }

    // Hero 区副标题（有考研目标时露出，否则回退默认）
    var heroSub = '';
    if (ts || tm || ty) {
      var chips = [];
      if (ts) chips.push(esc(ts));
      if (tm) chips.push(esc(tm));
      if (ty) chips.push(ty + ' 考研');
      heroSub = '<p class="prof-hero-goal">' + chips.join(' · ') + '</p>';
    }

    var html = '<div class="profile-page">' +
      '<div class="prof-hero">' +
      avatarHtml +
      '<div class="prof-meta">' +
      '<h1>' + esc(me || t('prof.anonymous')) + '</h1>' +
      (heroSub || '<p>' + t('prof.sub') + '</p>') +
      countdownHtml +
      '</div>' +
      '<div class="prof-cta">' +
      '<a class="btn primary" href="#/stats"><i data-lucide="bar-chart-3"></i>' + t('prof.statsBtn') + '</a>' +
      '<a class="btn ghost" href="#/quiz"><i data-lucide="clipboard-list"></i>' + t('prof.quizBtn') + '</a>' +
      '</div>' +
      '</div>' +

      '<div class="prof-kpi">' +
      '<div class="kpi-card"><i data-lucide="file-text"></i><div><b>' + myPostList.length + '</b><span>' + t('prof.kpiNotes') + '</span></div></div>' +
      '<div class="kpi-card"><i data-lucide="target"></i><div><b>' + acc + '%</b><span>' + t('prof.kpiAcc') + '</span></div></div>' +
      '<div class="kpi-card"><i data-lucide="flame"></i><div><b>' + prog.streak + '</b><span>' + t('prof.kpiStreak') + '</span></div></div>' +
      '<div class="kpi-card"><i data-lucide="calendar"></i><div><b>' + prog.weekDays + '</b><span>' + t('prof.kpiWeek') + '</span></div></div>' +
      '</div>';

    /* 移动端：回收站 / 通知中心入口（桌面端顶栏已有图标，此处隐藏） */
    var trashN = loadTrash().length;
    var notifyN = unreadNotifyCount();
    html += '<section class="prof-section prof-tools">' +
      '<h2><i data-lucide="wrench"></i>' + t('prof.tools') + '</h2>' +
      '<div class="prof-tool-list">' +
      '<a class="prof-tool" href="#/trash">' +
      '<i data-lucide="trash-2"></i><span>' + t('topbar.trash') + '</span>' +
      (trashN > 0 ? '<b class="prof-tool-num">' + trashN + '</b>' : '') +
      '<i data-lucide="chevron-right" class="prof-tool-arrow"></i></a>' +
      '<a class="prof-tool" href="#/notify">' +
      '<i data-lucide="bell"></i><span>' + t('topbar.notify') + '</span>' +
      (notifyN > 0 ? '<b class="prof-tool-num prof-tool-num-hot">' + (notifyN > 99 ? '99+' : notifyN) + '</b>' : '') +
      '<i data-lucide="chevron-right" class="prof-tool-arrow"></i></a>' +
      '</div></section>';

    /* 考点掌握热力图 */
    if (FNQuiz && typeof FNQuiz.heatmapHtml === 'function') {
      html += '<section class="prof-section">' +
        '<h2><i data-lucide="flame"></i>' + t('quiz.heatTitle') + '</h2>' +
        FNQuiz.heatmapHtml() +
        '</section>';
    }

    // 画像区：有内容才显示（性别 / 偏好 / 考研目标字段）
    var profFields = [];
    if (prof.gender) profFields.push('<li><span class="pf-label">' + t('prof.gender') + '</span><span>' + esc(prof.gender) + '</span></li>');
    if (ts) profFields.push('<li><span class="pf-label">' + t('prof.targetSchool') + '</span><span>' + esc(ts) + '</span></li>');
    if (tm) profFields.push('<li><span class="pf-label">' + t('prof.targetMajor') + '</span><span>' + esc(tm) + '</span></li>');
    if (ty) profFields.push('<li><span class="pf-label">' + t('prof.targetYear') + '</span><span>' + esc(ty) + '</span></li>');
    if (prof.preference) profFields.push('<li><span class="pf-label">' + t('prof.preference') + '</span><span>' + esc(prof.preference) + '</span></li>');
    if (profFields.length > 0) {
      html += '<section class="prof-section">' +
        '<h2><i data-lucide="id-card"></i>' + t('prof.profileSection') + '</h2>' +
        '<ul class="prof-fields">' + profFields.join('') + '</ul>' +
        '</section>';
    }

    html += '<section class="prof-section">' +
      '<h2><i data-lucide="clock"></i>' + t('prof.recentPosts') + '</h2>';
    if (myPostList.length === 0) {
      html += '<div class="prof-empty"><i data-lucide="file-x"></i><p>' + t('prof.noPosts') + '</p>' +
        '<a class="btn primary sm" href="#/"><i data-lucide="sparkles"></i>' + t('prof.writeOne') + '</a></div>';
    } else {
      html += '<ul class="prof-recent">';
      myPostList.slice(0, 8).forEach(function (p) {
        html += '<li><a href="#/post/' + esc(p.slug) + '">' + esc(postTitle(p)) + '</a><span>' + (p.minutes || 0) + 'min</span></li>';
      });
      html += '</ul>';
    }
    html += '</section>' +
      '</div>';

    el.view.innerHTML = html;
    if (window.lucide) { try { window.lucide.createIcons({ scope: el.view }); } catch (e) {} }
    document.title = (me || '') + ' · ' + t('prof.docTitle');
    resetScroll();
  }

  /* ---------------- 学习统计（按科目刷题量/正确率/周折线图） ---------------- */
  function renderStats() {
    renderSidebar('__stats');
    var stats = FNQuiz && typeof FNQuiz.loadStats === 'function' ? FNQuiz.loadStats() : { done: 0, correct: 0, banks: {} };
    var wrong = FNQuiz && typeof FNQuiz.loadWrong === 'function' ? FNQuiz.loadWrong() : {};
    var totalBanks = (window.QUIZ_BANKS || []);

    /* 计算每个科目已刷 / 正确率 */
    var bankStats = totalBanks.map(function (b) {
      var s = stats.banks && stats.banks[b.id] || { done: 0, correct: 0 };
      var qTotal = (b.questions || []).length;
      var acc = s.done > 0 ? Math.round(s.correct * 100 / s.done) : 0;
      var pct = qTotal > 0 ? Math.round(s.done * 100 / qTotal) : 0;
      return { name: FNQuiz && FNQuiz.bankName ? FNQuiz.bankName(b) : b.id, done: s.done, total: qTotal, acc: acc, pct: pct };
    });
    var maxDone = Math.max(1, bankStats.reduce(function (m, x) { return Math.max(m, x.done); }, 0));

    /* 7 天学习时长（伪造：按本周打卡天数 * 50min + 随机扰动，仅本地视觉效果） */
    var prog = computeProgress();
    var weekHours = [2, 3, 1.5, 4, 2.5, 3.5, 1].map(function (h, i) {
      /* 已打卡天正常，未打卡天用低值 */
      return prog.weekDays >= (i + 1) ? h : (h * 0.2);
    });
    var weekMax = Math.max.apply(null, weekHours);
    var weekDays = ['一', '二', '三', '四', '五', '六', '日'];

    var html = '<div class="stats-page">' +
      '<header class="page-head">' +
      '<h1><i data-lucide="bar-chart-3"></i>' + t('stats.title') + '</h1>' +
      '<p>' + t('stats.sub') + '</p>' +
      '</header>' +

      /* 总览 */
      '<div class="prof-kpi">' +
      '<div class="kpi-card"><i data-lucide="clipboard-check"></i><div><b>' + (stats.done || 0) + '</b><span>' + t('stats.done') + '</span></div></div>' +
      '<div class="kpi-card"><i data-lucide="target"></i><div><b>' + (stats.done > 0 ? Math.round(stats.correct * 100 / stats.done) : 0) + '%</b><span>' + t('stats.acc') + '</span></div></div>' +
      '<div class="kpi-card"><i data-lucide="x-circle"></i><div><b>' + Object.keys(wrong).length + '</b><span>' + t('stats.wrong') + '</span></div></div>' +
      '<div class="kpi-card"><i data-lucide="flame"></i><div><b>' + prog.streak + '</b><span>' + t('stats.streak') + '</span></div></div>' +
      '</div>' +

      /* 考点掌握热力图 */
      (FNQuiz && typeof FNQuiz.heatmapHtml === 'function'
        ? '<section class="stats-section"><h2>' + t('quiz.heatTitle') + '</h2>' + FNQuiz.heatmapHtml() + '</section>'
        : '') +

      /* 科目柱状图 */
      '<section class="stats-section">' +
      '<h2>' + t('stats.byBank') + '</h2>' +
      '<div class="bars">' + bankStats.map(function (s) {
        return '<div class="bar-row">' +
          '<div class="bar-label"><b>' + esc(s.name) + '</b><span>' + s.done + '/' + s.total + '</span></div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + (s.done / maxDone * 100).toFixed(1) + '%"></div></div>' +
          '<div class="bar-acc ' + (s.acc >= 80 ? 'acc-high' : s.acc >= 60 ? 'acc-mid' : 'acc-low') + '">' + s.acc + '%</div>' +
          '</div>';
      }).join('') + '</div>' +
      '</section>' +

      /* 本周学习折线（用 CSS 纯 SVG 画，轻量无库） */
      '<section class="stats-section">' +
      '<h2>' + t('stats.week') + '</h2>' +
      weekChartSvg(weekHours, weekDays, weekMax) +
      '</section>' +

      '<div class="stats-cta"><a class="btn primary" href="#/quiz"><i data-lucide="clipboard-list"></i>' + t('stats.ctaQuiz') + '</a></div>' +
      '</div>';

    el.view.innerHTML = html;
    if (window.lucide) { try { window.lucide.createIcons({ scope: el.view }); } catch (e) {} }
    document.title = t('stats.docTitle');
    resetScroll();
  }

  /* 纯 SVG 画折线图：weekly hours vs 周一~日 */
  function weekChartSvg(vals, labels, max) {
    var W = 640, H = 180, pad = 40;
    var stepX = (W - pad * 2) / Math.max(1, vals.length - 1);
    var pts = vals.map(function (v, i) {
      var x = pad + stepX * i;
      var y = H - pad - (v / Math.max(0.01, max)) * (H - pad * 2);
      return { x: x, y: y, v: v };
    });
    var pathD = pts.map(function (p, i) { return (i === 0 ? 'M' : 'L') + p.x + ',' + p.y; }).join(' ');
    var areaD = pathD + ' L' + pts[pts.length - 1].x + ',' + (H - pad) + ' L' + pts[0].x + ',' + (H - pad) + ' Z';
    var yTicks = [0, Math.round(max * 0.5), Math.round(max)];
    return '<div class="week-chart-wrap"><svg viewBox="0 0 ' + W + ' ' + H + '" class="week-chart" preserveAspectRatio="none">' +
      '<defs><linearGradient id="week-area" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28"/>' +
      '<stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>' +
      '</linearGradient></defs>' +
      '<path d="' + areaD + '" fill="url(#week-area)"/>' +
      '<path d="' + pathD + '" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      pts.map(function (p) { return '<circle cx="' + p.x + '" cy="' + p.y + '" r="3.5" fill="var(--bg-elev)" stroke="var(--accent)" stroke-width="2"/>'; }).join('') +
      /* Y 轴刻度 */
      yTicks.map(function (yt) {
        var y = H - pad - (yt / Math.max(0.01, max)) * (H - pad * 2);
        return '<line x1="' + pad + '" y1="' + y + '" x2="' + (W - pad) + '" y2="' + y + '" stroke="var(--line-soft)" stroke-dasharray="2,3"/>' +
          '<text x="' + (pad - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="var(--muted)">' + yt + 'h</text>';
      }).join('') +
      /* X 轴标签 */
      pts.map(function (p, i) { return '<text x="' + p.x + '" y="' + (H - pad + 16) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + labels[i] + '</text>'; }).join('') +
      '</svg></div>';
  }

  /* ---------------- 全站搜索 ---------------- */
  function renderSearch() {
    renderSidebar('__search');
    var q = state.q;
    if (!q) q = (location.hash.match(/\/search\?q=([^&]+)/) || [])[1] || '';
    q = decodeURIComponent(q);

    /* 笔记匹配 */
    var noteHits = [];
    if (q) {
      POSTS.forEach(function (p) {
        var hay = ((p.title || '') + ' ' + (p.title_en || '') + ' ' + (p.desc || '') + ' ' + (p.content || '') + ' ' + (p.tags || []).join(' ')).toLowerCase();
        if (hay.indexOf(q.toLowerCase()) !== -1) noteHits.push(p);
      });
    }

    /* 题库匹配 */
    var quizHits = [];
    if (q && window.QUIZ_BANKS) {
      var lq = q.toLowerCase();
      window.QUIZ_BANKS.forEach(function (b) {
        (b.questions || []).forEach(function (qt) {
          var hay = ((qt.q || '') + ' ' + (qt.a || []).join(' ') + ' ' + (qt.exp || '')).toLowerCase();
          if (hay.indexOf(lq) !== -1 && quizHits.length < 30) {
            quizHits.push({ q: qt, bank: b });
          }
        });
      });
    }

    /* 热门标签：无结果时给用户可直接点的下一步 */
    var tagCount = {};
    POSTS.forEach(function (p) {
      (p.tags || []).forEach(function (tg) { if (tg && tg !== '全部') tagCount[tg] = (tagCount[tg] || 0) + 1; });
    });
    var hotTags = Object.keys(tagCount).sort(function (a, b) { return tagCount[b] - tagCount[a]; }).slice(0, 6);

    var html = '<div class="search-page">' +
      '<header class="page-head">' +
      '<h1><i data-lucide="search"></i>' + t('search.title') + '</h1>' +
      '<p>' + t('search.sub') + '</p>' +
      '</header>' +
      '<div class="search-input-row">' +
      '<input class="search-big" id="searchBig" value="' + esc(q) + '" placeholder="' + t('search.ph') + '" autofocus>' +
      '<button class="btn primary" id="searchBigBtn"><i data-lucide="search"></i>' + t('search.go') + '</button>' +
      '</div>';

    if (!q) {
      /* 空搜索：显示分类筛选 */
      html += '<div class="search-hint">' + t('search.hint') + '</div>' +
        '<div class="search-suggest">' +
        POSTS.slice(0, 8).map(function (p) {
          return '<a class="search-suggest-chip" href="#/post/' + esc(p.slug) + '">' + esc(postTitle(p)) + '</a>';
        }).join('') +
        '</div>';
    } else {
      if (noteHits.length === 0 && quizHits.length === 0) {
        html += '<div class="search-empty"><i data-lucide="search-x"></i>' +
          '<b>' + t('search.noResultTitle') + '</b><p>' + t('search.noResultHint') + '</p>' +
          '<div class="empty-actions">' +
          '<button type="button" class="btn primary sm" id="searchClear">' + t('search.clear') + '</button>' +
          '<a class="btn ghost sm" href="#/quiz">' + t('search.toQuiz') + '</a>' +
          '</div>' +
          (hotTags.length ? '<div class="search-try"><span>' + t('search.tryTags') + '</span>' +
            hotTags.map(function (tg) {
              return '<button type="button" class="search-try-tag" data-trytag="' + esc(tg) + '">#' + esc(tg) + '</button>';
            }).join('') + '</div>' : '') +
          '</div>';
      } else {
        if (noteHits.length > 0) {
          html += '<section class="search-group">' +
            '<h2><i data-lucide="file-text"></i>' + t('search.noteGroup', { n: noteHits.length }) + '</h2>' +
            '<ul class="search-list">' +
            noteHits.slice(0, 30).map(function (p) {
              return '<li><a href="#/post/' + esc(p.slug) + '"><b>' + highlight(postTitle(p), q) + '</b>' +
                '<span>' + esc(majorLabel(majorOf(p)) + ' · ' + catLabel(p.category || '')) + '</span></a></li>';
            }).join('') +
            '</ul></section>';
        }
        if (quizHits.length > 0) {
          html += '<section class="search-group">' +
            '<h2><i data-lucide="clipboard-list"></i>' + t('search.quizGroup', { n: quizHits.length }) + '</h2>' +
            '<ul class="search-list">' +
            quizHits.map(function (x) {
              return '<li><a href="#/quiz"><b>' + highlight((x.q.q || '').slice(0, 60), q) + '</b>' +
                '<span>' + esc((FNQuiz && FNQuiz.bankName ? FNQuiz.bankName(x.bank) : x.bank.id)) + '</span></a></li>';
            }).join('') +
            '</ul></section>';
        }
      }
    }

    html += '</div>';
    el.view.innerHTML = html;
    if (window.lucide) { try { window.lucide.createIcons({ scope: el.view }); } catch (e) {} }
    document.title = q ? q + ' · ' + t('search.docTitle') : t('search.docTitle');
    resetScroll();

    /* 大搜索框回车 → 刷新 */
    var big = el.view.querySelector('#searchBig');
    var bigBtn = el.view.querySelector('#searchBigBtn');
    function doSearch() {
      var v = big.value.trim();
      location.hash = v ? '#/search?q=' + encodeURIComponent(v) : '#/search';
    }
    if (big) { big.focus(); big.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); }); }
    if (bigBtn) bigBtn.addEventListener('click', doSearch);

    /* 无结果出口：清空搜索 / 按热门标签去首页筛选 */
    var clearBtn = el.view.querySelector('#searchClear');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      state.q = '';
      if (el.search) el.search.value = '';
      if (big) big.value = '';
      route();
    });
    el.view.querySelectorAll('[data-trytag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.q = '';
        state.tag = btn.getAttribute('data-trytag');
        state.major = '';
        state.showAll = true;
        if (el.search) el.search.value = '';
        var h = location.hash;
        if (h === '#/' || h === '' || h === '#') renderHome(true);
        else location.hash = '#/';
      });
    });
  }

  /* 关键词高亮：找到首处命中，前后各取 20 字 + <mark> 包裹 */
  function highlight(text, q) {
    if (!q) return esc(text);
    var idx = (text || '').toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return esc(text);
    var start = Math.max(0, idx - 12);
    var end = Math.min(text.length, idx + q.length + 18);
    var prefix = start > 0 ? '…' : '';
    var suffix = end < text.length ? '…' : '';
    var hit = esc(text.slice(idx, idx + q.length));
    return prefix + esc(text.slice(start, idx)) + '<mark>' + hit + '</mark>' + esc(text.slice(idx + q.length, end)) + suffix;
  }

  /* ---------------- 通知中心 ---------------- */
  function renderNotify() {
    renderSidebar('__notify');
    var notify = loadNotify();
    var ids = Object.keys(notify).sort(function (a, b) { return (notify[b].at || 0) - (notify[a].at || 0); });

    /* 兜底：若完全没有真实通知，填一条示例（仅本地，刷新 Worker 侧后不持久） */
    if (ids.length === 0) {
      /* 给三条系统推荐，鼓励用户开始互动 */
      notify['welcome'] = { type: 'system', title: t('notify.welcomeTitle'), body: t('notify.welcomeBody'), at: Date.now(), read: false };
      notify['suggest1'] = { type: 'suggest', title: t('notify.suggestTitle'), body: t('notify.suggestBody'), at: Date.now() - 60000, read: false, link: '#/quiz' };
      notify['suggest2'] = { type: 'suggest', title: t('notify.suggestFeedTitle'), body: t('notify.suggestFeedBody'), at: Date.now() - 120000, read: false, link: '#/feed' };
      saveNotify(notify);
      ids = Object.keys(notify);
    }

    /* 读完 → 全部已读状态 */
    markAllNotifyRead();
    saveNotify(loadNotify()); /* 写回 */
    syncNotifyBadge();

    function iconFor(type) {
      return { error: 'x-circle', success: 'check-circle', suggest: 'sparkles', system: 'bell', warn: 'alert-triangle' }[type] || 'bell';
    }
    function toneFor(type) {
      return { error: ' tone-danger', success: ' tone-success', suggest: ' tone-accent', system: '', warn: ' tone-warn' }[type] || '';
    }
    var html = '<div class="notify-page">' +
      '<header class="page-head">' +
      '<h1><i data-lucide="bell"></i>' + t('notify.title') + '</h1>' +
      '<p>' + t('notify.sub') + '</p>' +
      '<button class="btn ghost sm" id="notifyClear"><i data-lucide="trash-2"></i>' + t('notify.clearAll') + '</button>' +
      '</header>' +
      '<ul class="notify-list">' +
      ids.map(function (k) {
        var n = notify[k];
        return '<li class="notify-item' + (n.read ? '' : ' unread') + toneFor(n.type) + '">' +
          '<i data-lucide="' + iconFor(n.type) + '" class="ni-ic"></i>' +
          '<div class="ni-body"><b>' + esc(n.title || '') + '</b>' +
          (n.body ? '<p>' + esc(n.body) + '</p>' : '') +
          '<span class="ni-time">' + esc(relTime(n.at)) + '</span>' +
          (n.link ? '<a class="ni-link" href="' + esc(n.link) + '">' + t('notify.view') + ' →</a>' : '') +
          '</div></li>';
      }).join('') +
      '</ul></div>';

    el.view.innerHTML = html;
    if (window.lucide) { try { window.lucide.createIcons({ scope: el.view }); } catch (e) {} }
    document.title = t('notify.docTitle');
    resetScroll();

    /* 清空通知 */
    var clr = el.view.querySelector('#notifyClear');
    if (clr) clr.addEventListener('click', function () {
      saveNotify({});
      syncNotifyBadge();
      renderNotify();
    });
  }
  function renderTrash() {
    renderSidebar(null);
    var trash = loadTrash();
    var html = '<div class="article-layout"><article>' +
      '<div class="breadcrumb"><a href="#/">' + t('art.breadcrumbHome') + '</a><span class="sep">/</span><span>' + t('trash.breadcrumb') + '</span></div>' +
      '<header class="article-head"><span class="cat-badge">Trash</span>' +
      '<h1>' + t('trash.title') + '</h1>' +
      '<div class="article-meta"><span>' + t('trash.subtitle') + '</span><span class="dot"></span>' +
      '<span>' + trash.length + t('trash.count') + '</span></div></header>' +
      '<div class="prose">';
    if (trash.length === 0) {
      html += '<div class="trash-empty"><p>' + t('trash.empty') + '</p>' +
        '<div class="empty-actions">' +
        '<a class="btn primary sm" href="#/">' + t('trash.emptyCta1') + '</a>' +
        '<button type="button" class="btn ghost sm" id="trashEmptyMine">' + t('trash.emptyCta2') + '</button>' +
        '</div></div>';
    } else {
      html += '<p style="color:var(--muted);font-size:13px;margin:0 0 16px">' + t('trash.hint') + '</p>';
      trash.forEach(function (p) {
        var delDate = p.deletedAt ? new Date(p.deletedAt).toLocaleString('zh-CN') : '';
        html += '<div class="trash-item">' +
          '<div class="trash-item-info">' +
            '<div class="trash-item-title">' + esc(postTitle(p)) + '</div>' +
            '<div class="trash-item-meta">' + t('trash.deletedAt', { t: delDate }) + ' · ' + esc(catLabel(p.category) || majorLabel(p.major) || '') + '</div>' +
          '</div>' +
          '<button class="trash-item-restore" type="button" title="' + t('trash.restoreTitle') + '" data-slug="' + esc(p.slug) + '">' + t('trash.restore') + '</button>' +
          '<button class="trash-item-del" type="button" title="' + t('trash.delTitle') + '" data-slug="' + esc(p.slug) + '">×</button>' +
        '</div>';
      });
    }
    html += '</div></article><aside class="toc"></aside></div>';
    el.view.innerHTML = html;
    document.title = t('trash.docTitle');
    resetScroll();

    /* 绑定「恢复」按钮：从回收站移除 → 文章回原列表 */
    el.view.querySelectorAll('.trash-item-restore').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slug = btn.getAttribute('data-slug');
        removeFromTrash(slug);
        POSTS = buildPosts();
        refreshPosts();
        renderHome(true);
        showSyncToast(t('trash.restoredToast'), [
          { label: t('trash.view'), primary: true, action: function () { location.hash = '#/post/' + encodeURIComponent(slug); } }
        ]);
      });
    });

    /* 绑定「永久删除」按钮：先展开内联确认条；确认=永久删除，取消=保留 */
    el.view.querySelectorAll('.trash-item-del').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var itemEl = btn.closest('.trash-item');
        var slug = btn.getAttribute('data-slug');
        var title = itemEl.querySelector('.trash-item-title').textContent || '';

        /* 已展开确认条 → 忽略，避免重复 */
        if (itemEl.querySelector('.trash-confirm')) return;

        /* 折叠其它已展开的确认条 */
        el.view.querySelectorAll('.trash-confirm').forEach(function (c) { c.remove(); });

        /* 原地插入内联确认条 */
        var bar = document.createElement('div');
        bar.className = 'trash-confirm';
        bar.innerHTML =
          '<span class="trash-confirm-text">' + t('trash.confirm', { title: title }) + '</span>' +
          '<button type="button" class="trash-confirm-yes">' + t('trash.confirmYes') + '</button>' +
          '<button type="button" class="trash-confirm-no">' + t('trash.confirmNo') + '</button>';
        itemEl.appendChild(bar);

        /* 取消：收起确认条，文章保留 */
        bar.querySelector('.trash-confirm-no').addEventListener('click', function () {
          bar.remove();
        });
        /* 确认：真正永久删除 */
        bar.querySelector('.trash-confirm-yes').addEventListener('click', async function () {
          var item = loadTrash().find(function (p) { return p.slug === slug; });
          /* 先把确认条禁用，避免双击重复请求 */
          bar.style.pointerEvents = 'none';
          var yesBtn = bar.querySelector('.trash-confirm-yes');
          if (yesBtn) yesBtn.textContent = t('app.deleting');
          if (FN && FN.removePost && item) {
            try {
              /* 关键：必须 await，让 Worker DELETE 真正完成；
                 未完成前不能从回收站移除，否则刷新页面文章会从 Worker 端复活 */
              await FN.removePost(item);
            } catch (e) {
              /* 远端删除失败：保留在回收站并提示，避免误以为已删 */
              bar.style.pointerEvents = '';
              if (yesBtn) yesBtn.textContent = t('trash.confirmYes');
              var txt = bar.querySelector('.trash-confirm-text');
              if (txt) txt.textContent = t('app.deleteFail', { msg: (e && e.message ? e.message : e) });
              return;
            }
          }
          removeFromTrash(slug);
          /* 删除完成后重建列表 + 刷新主页视图，保证文章真的从所有地方消失 */
          POSTS = buildPosts();
          renderTrash();
        });
      });
    });
    var emptyMine = document.getElementById('trashEmptyMine');
    if (emptyMine) emptyMine.addEventListener('click', function () { openMyEditsModal(); });
  }

  /* ---------------- not found ---------------- */
  function renderNotFound() {
    renderSidebar(null);
    el.view.innerHTML = '<div class="empty" style="margin-top:24px">' +
      '<div style="font-size:44px;font-weight:800;letter-spacing:-.04em;color:var(--text);margin-bottom:6px">404</div>' +
      t('nf.message') + '<br><b><a href="#/">' + t('nf.backHome') + '</a></b></div>';
    document.title = t('nf.docTitle');
    resetScroll();
  }

  /* ---------------- scroll ---------------- */
  function resetScroll() {
    window.scrollTo(0, 0);
    el.progress.style.width = '0%';
    tocLinks = [];
    headings = [];
  }

  /* ---------------- 阅读进度记忆 ---------------- */
  var readPosWriteAt = 0;
  var readPosRemoteAt = 0;
  function readPosStorageKey() {
    var name = '';
    try { name = (window.FN && FN.currentName && FN.currentName()) || localStorage.getItem('fn-name') || ''; } catch (e) {}
    return 'fn-read-pos' + (name ? '_' + name : '');
  }
  function loadReadPosMap() {
    try {
      var m = JSON.parse(localStorage.getItem(readPosStorageKey()) || '{}');
      return m && typeof m === 'object' ? m : {};
    } catch (e) { return {}; }
  }
  function saveReadPosMap(map) {
    try { localStorage.setItem(readPosStorageKey(), JSON.stringify(map)); } catch (e) {}
    /* 登录用户节流 10 秒同步到 profile（跨设备） */
    if (Date.now() - readPosRemoteAt < 10000) return;
    if (!(window.FN && FN.isLoggedIn && FN.isLoggedIn())) return;
    var payload = JSON.stringify(map);
    if (payload.length > 11000) return;
    readPosRemoteAt = Date.now();
    try { FN.saveProfileData({ readProgress: payload }); } catch (e) {}
  }
  function mergeReadProgress(raw) {
    if (!raw) return;
    var remote = null;
    try { remote = JSON.parse(raw); } catch (e) { return; }
    if (!remote || typeof remote !== 'object') return;
    var local = loadReadPosMap();
    Object.keys(remote).forEach(function (slug) {
      var r = remote[slug];
      var l = local[slug];
      if (!r) return;
      if (!l || (r.at || 0) > (l.at || 0)) local[slug] = r;
    });
    try { localStorage.setItem(readPosStorageKey(), JSON.stringify(local)); } catch (e) {}
  }
  function currentActiveHeading() {
    if (!headings.length) return null;
    var y = window.pageYOffset + 110;
    var active = headings[0];
    for (var i = 0; i < headings.length; i++) {
      var top = headings[i].getBoundingClientRect().top + window.pageYOffset;
      if (top <= y) active = headings[i];
    }
    return active;
  }
  function recordReadPos() {
    var slug = currentSlug();
    if (!slug || !document.getElementById('prose')) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var pct = h > 0 ? window.pageYOffset / h : 0;
    var map = loadReadPosMap();
    if (pct >= 0.95) {
      if (map[slug]) { delete map[slug]; saveReadPosMap(map); }
      return;
    }
    if (window.pageYOffset < 200) return;
    var active = currentActiveHeading();
    map[slug] = {
      slug: slug,
      id: active ? active.id : '',
      title: active ? String(active.textContent || '').slice(0, 60) : '',
      y: Math.round(window.pageYOffset),
      at: Date.now()
    };
    var keys = Object.keys(map);
    if (keys.length > 60) {
      keys.sort(function (a, b) { return (map[a].at || 0) - (map[b].at || 0); });
      keys.slice(0, keys.length - 60).forEach(function (k) { delete map[k]; });
    }
    /* 体积保护：profile.readProgress 上限 12KB */
    keys = Object.keys(map);
    while (keys.length > 1 && JSON.stringify(map).length > 10000) {
      keys.sort(function (a, b) { return (map[a].at || 0) - (map[b].at || 0); });
      delete map[keys[0]];
      keys = Object.keys(map);
    }
    saveReadPosMap(map);
  }
  function showReadResume(slug) {
    var old = document.getElementById('readResume');
    if (old) old.remove();
    var rec = loadReadPosMap()[slug];
    if (!rec || !rec.at || Date.now() - rec.at > 30 * 86400000) return;
    if (!rec.y || rec.y < 200) return;
    var bar = document.createElement('div');
    bar.id = 'readResume';
    bar.className = 'read-resume';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span class="rr-text">' + t('art.resumeAt', { title: esc(rec.title || t('art.resumeSection')) }) + '</span>' +
      '<button type="button" class="rr-go">' + t('art.resumeGo') + '</button>' +
      '<button type="button" class="rr-close" aria-label="' + t('art.resumeDismiss') + '">×</button>';
    bar.querySelector('.rr-go').addEventListener('click', function () {
      var target = rec.id ? document.getElementById(rec.id) : null;
      window.scrollTo({ top: target ? (target.getBoundingClientRect().top + window.pageYOffset - 82) : rec.y, behavior: 'smooth' });
      bar.remove();
    });
    bar.querySelector('.rr-close').addEventListener('click', function () { bar.remove(); });
    document.body.appendChild(bar);
  }

  function updateProgress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? (window.pageYOffset / h) * 100 : 0;
    el.progress.style.width = Math.max(0, Math.min(100, p)) + '%';
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateProgress();
      updateProgressFab();
      highlightToc();
      var now = Date.now();
      if (now - readPosWriteAt > 1500) { readPosWriteAt = now; recordReadPos(); }
      ticking = false;
    });
  }

  /* 移动端底部标签栏当前项高亮 */
  function updateMobileTab(hash) {
    if (!hash) hash = location.hash.replace(/^#/, '') || '/';
    var key = 'home';
    if (hash.indexOf('/quiz') === 0 || hash.indexOf('/vocab') === 0) key = 'quiz';
    else if (hash.indexOf('/feed') === 0) key = 'feed';
    else if (hash.indexOf('/profile') === 0 || hash.indexOf('/stats') === 0) key = 'profile';
    else if (hash.indexOf('/notes') === 0 || hash.indexOf('/cat-grid') === 0 ||
             hash.indexOf('/post/') === 0 || hash.indexOf('/major/') === 0) key = 'notes';
    document.querySelectorAll('.mobile-tabbar a[data-tab]').forEach(function (a) {
      var on = a.getAttribute('data-tab') === key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  /* ---------------- router ---------------- */
  function route() {
    /* 离开文章页时卸载批注层，避免多个批注层叠 */
    if (window.Annotation) window.Annotation.detach();
    /* 离开文章页时清理浮动按钮（进度圆钮、移动端 TOC FAB） */
    ['progressFab', 'tocFab', 'tocDrawer'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.remove();
    });
    /* 离开文章页时退出专注阅读，无条件清理提示条，避免状态残留 */
    document.documentElement.setAttribute('data-reader-mode', '');
    var fxBar = document.getElementById('focusExitBar');
    if (fxBar) fxBar.remove();
    var hash = location.hash.replace(/^#/, '') || '/';
    closeMenu();
    updateMobileTab(hash);
    if (hash === '/' || hash === '') { state.showAll = false; return renderHome(); }
    if (hash === '/cat-grid' || hash === '/notes') { state.showAll = true; return renderNotes(); }
    if (hash === '/about') return renderAbout();
    if (hash === '/guide') return renderGuide();
    if (hash === '/quiz') return renderQuiz();
    if (hash === '/vocab' || hash.indexOf('/vocab/') === 0) return renderVocab(hash);
    if (hash === '/feed') return renderFeed();
    if (hash === '/resources') return renderResources();
    if (hash === '/feedback') return renderFeedback();
    if (hash === '/trash') return renderTrash();
    if (hash === '/profile') return renderProfile();
    if (hash === '/stats') return renderStats();
    if (hash === '/search' || hash.indexOf('/search?') === 0) return renderSearch();
    if (hash === '/notify') return renderNotify();
    var mMajor = hash.match(/^\/major\/(.+)$/);
    if (mMajor) return renderMajor(decodeURIComponent(mMajor[1]));
    var m = hash.match(/^\/post\/(.+)$/);
    if (m) return renderArticle(decodeURIComponent(m[1]));
    return renderNotFound();
  }

  /* ---------------- menu ---------------- */
  function openMenu() {
    el.sidebar.classList.add('open');
    el.scrim.hidden = false;
    requestAnimationFrame(function () { el.scrim.classList.add('show'); });
    el.menuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeMenu() {
    el.sidebar.classList.remove('open');
    el.scrim.classList.remove('show');
    el.menuBtn.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!el.sidebar.classList.contains('open')) el.scrim.hidden = true; }, 240);
  }

  /* ---------------- events ---------------- */
  el.themeBtn.addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme-mode') || 'auto';
    var idx = THEME_ORDER.indexOf(cur);
    var next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    setTheme(next);
  });

  /* 内置浏览器：顶栏按钮 → 在网页内打开搜索面板 */
  var browserBtn = document.getElementById('browserBtn');
  if (browserBtn && window.FNBrowser) {
    browserBtn.addEventListener('click', function () { window.FNBrowser.open(); });
  }

  /* AI 在线翻译：顶栏按钮 → 打开翻译弹窗（中英法俄日韩互译） */
  var transBtn = document.getElementById('transBtn');
  if (transBtn && window.FNTranslator) {
    transBtn.addEventListener('click', function () { window.FNTranslator.open(); });
  }

  /* 语言切换：顶栏「中 / EN」按钮 → 中英界面互切，选择存 localStorage */
  var langBtn = document.getElementById('langBtn');
  function syncLangBtn() {
    if (!langBtn) return;
    var cur = window.FNI18N ? window.FNI18N.getLang() : 'zh-CN';
    langBtn.querySelector('.lang-current').textContent = cur === 'en' ? 'EN' : '中';
    var mobileCur = document.getElementById('mobileLangCurrent');
    if (mobileCur) mobileCur.textContent = cur === 'en' ? 'EN' : '中';
  }
  if (langBtn && window.FNI18N) {
    syncLangBtn();
    langBtn.addEventListener('click', function () {
      var cur = window.FNI18N.getLang();
      window.FNI18N.setLang(cur === 'en' ? 'zh-CN' : 'en');
    });
  }

  /* 移动端快捷工具条：主题 / 语言 / 分屏，复用顶栏按钮的逻辑 */
  var mobileThemeBtn = document.getElementById('mobileThemeBtn');
  if (mobileThemeBtn) mobileThemeBtn.addEventListener('click', function () { el.themeBtn.click(); });
  var mobileLangBtn = document.getElementById('mobileLangBtn');
  if (mobileLangBtn) mobileLangBtn.addEventListener('click', function () { if (langBtn) langBtn.click(); });
  var mobileSplitBtn = document.getElementById('mobileSplitBtn');
  var splitBtnEl = document.getElementById('splitBtn');
  if (mobileSplitBtn && splitBtnEl) {
    mobileSplitBtn.addEventListener('click', function () { splitBtnEl.click(); });
    if (window.MutationObserver) {
      new MutationObserver(function () {
        mobileSplitBtn.classList.toggle('active', splitBtnEl.getAttribute('aria-pressed') === 'true');
      }).observe(splitBtnEl, { attributes: true, attributeFilter: ['aria-pressed'] });
    }
  }
  /* 语言切换后：重渲染当前视图 + 刷新主题/认证按钮，让弹窗外的动态文案立即生效 */
  window.addEventListener('fn-langchange', function () {
    syncLangBtn();
    updateThemeBtn();
    route();
    refreshAuthUI();
    var n = POSTS.length;
    el.footerBuild.textContent = t(FN && FN.isRemote() ? 'footer.buildCloud' : 'footer.build', { n: n });
    /* 若「我的编辑」或「个人中心」弹窗正打开，则按新语言重新渲染其内容，避免残留旧语言文案 */
    var openMy = document.querySelector('.my-modal');
    var openPf = document.querySelector('.auth-modal');
    if (openMy || openPf) {
      document.querySelectorAll('.ed-mask').forEach(function (m) { m.remove(); });
      /* 延迟到当前同步渲染结束后再重开，避免与 route() 抢占 DOM */
      setTimeout(function () {
        if (openMy) openMyEditsModal();
        else if (openPf) openProfileModal();
      }, 0);
    }
  });

  /* 资料共享：顶栏按钮 → 打开资料共享区 */
  var resourcesBtn = document.getElementById('resourcesBtn');
  if (resourcesBtn) {
    resourcesBtn.addEventListener('click', function () { location.hash = '#/resources'; });
  }

  /* 回收站：顶栏垃圾桶按钮 → 跳转回收站视图 */
  var trashBtn = document.getElementById('trashBtn');
  if (trashBtn) {
    trashBtn.addEventListener('click', function () { location.hash = '#/trash'; });
  }
  updateTrashBadge();

  /* 全站搜索：顶栏放大镜 → 跳转 /search */
  var searchBtn = document.getElementById('searchBtn');
  if (searchBtn) searchBtn.addEventListener('click', function () { location.hash = '#/search'; });

  /* 通知中心：顶栏铃铛 → 跳转 /notify */
  var notifyBtn = document.getElementById('notifyBtn');
  if (notifyBtn) notifyBtn.addEventListener('click', function () { location.hash = '#/notify'; });
  syncNotifyBadge();

  /* 返回键：顶栏 ← → 返回上一个界面 */
  var backBtn = document.getElementById('backBtn');
  if (backBtn) {
    backBtn.addEventListener('click', function () {
      /* 若浏览器有历史记录则回退；无历史则回首页 */
      if (window.history.length > 1) {
        window.history.back();
      } else {
        location.hash = '#/';
      }
    });
  }

  /* 前进键：顶栏 → → 前进到下一个界面（位于返回键右侧） */
  var forwardBtn = document.getElementById('forwardBtn');
  if (forwardBtn) {
    forwardBtn.addEventListener('click', function () {
      window.history.forward();
    });
  }

  /* 演示模式：游客模式已禁用，所有人都是"已登录"状态 */
  function isGuest() { return false; }
  function guestBlockToast() {}

  var writeBtn = document.getElementById('writeBtn');
  if (writeBtn && FN) {
    writeBtn.addEventListener('click', function () {
      FN.openEditor({
        onSaved: function () {
          refreshPosts();
          route();
        }
      });
    });
  }

  /* 「我的编辑」入口：列出当前用户的全部文章，可修改或删除 */
  var mineBtn = document.getElementById('mineBtn');
  if (mineBtn && FN) {
    mineBtn.addEventListener('click', function () {
      openMyEditsModal();
    });
  }

  function myPosts() {
    return POSTS.filter(function (p) { return isMine(p); });
  }

  function openMyEditsModal() {
    /* 先用本地缓存立即渲染弹窗，远端同步放到后台，避免弱网下点击后长时间无响应 */
    refreshPosts();
    var mask = document.createElement('div');
    mask.className = 'ed-mask';
    var list = myPosts();
    var syncing = !!(FN && FN.refreshPosts);

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    function renderList() {
      list = myPosts();
      var bodyBox = mask.querySelector('#myBody');
      if (!bodyBox) return;
      if (!list.length) {
        bodyBox.innerHTML = syncing
          ? '<div class="my-empty"><p>' + t('mine.syncing') + '</p></div>'
          : '<div class="my-empty"><p>' + t('mine.empty') + '</p>' +
            '<div class="empty-actions">' +
            '<button type="button" class="btn primary sm" data-mine="write">' + t('mine.emptyWrite') + '</button>' +
            '<a class="btn ghost sm" href="#/notes" data-mine="browse">' + t('mine.emptyBrowse') + '</a>' +
            '</div></div>';
        return;
      }
      bodyBox.innerHTML = '<div class="my-list">' + list.map(function (p, i) {
        var date = p.date || (p.updatedAt ? new Date(p.updatedAt).toLocaleDateString('zh-CN') : '');
        var major = majorLabel(majorOf(p));
        return '<div class="my-item" data-idx="' + i + '">' +
          '  <div class="my-main">' +
          '    <div class="my-title">' + esc(postTitle(p) || t('toast.untitled')) + '</div>' +
          '    <div class="my-meta">' + esc(major) + ' · ' + esc(catLabel(p.category || '原创')) + ' · ' + esc(date) + '</div>' +
          '  </div>' +
          '  <div class="my-actions">' +
          '    <button type="button" class="btn ghost sm" data-act="view">' + t('mine.view') + '</button>' +
          '    <button type="button" class="btn ghost sm" data-act="edit">' + t('mine.edit') + '</button>' +
          '    <button type="button" class="btn ghost danger sm" data-act="del">' + t('mine.del') + '</button>' +
          '  </div>' +
          '</div>';
      }).join('') + '</div>';
    }

    mask.innerHTML =
      '<div class="ed-modal my-modal">' +
      '  <div class="ed-head"><b>' + t('mine.title') + '</b>' +
      '    <button type="button" class="ed-x">×</button></div>' +
      '  <div class="ed-body" id="myBody">' +
      '  </div>' +
      '  <div class="ed-foot"><span class="ed-save-state" id="myState">' +
      '    ' + t('mine.footerCount', { n: list.length }) + '</span>' +
      '  <span class="ed-actions"><button type="button" class="btn ghost" id="myClose">' + t('mine.close') + '</button>' +
      '  <button type="button" class="btn primary" id="myNew">' + t('mine.new') + '</button>' +
      '  </span></div></div>';

    document.body.appendChild(mask);
    var close = function () { mask.remove(); };
    mask.querySelector('.ed-x').addEventListener('click', close);
    mask.querySelector('#myClose').addEventListener('click', close);
    mask.querySelector('#myNew').addEventListener('click', function () {
      close();
      FN.openEditor({
        /* 保存完后自动重新打开「我的编辑」弹窗，让用户立刻看到刚发的文章 */
        onSaved: function () { refreshPosts(); route(); setTimeout(openMyEditsModal, 0); }
      });
    });

    mask.querySelector('#myBody').addEventListener('click', function (e) {
      /* 空状态出口：写第一篇 / 浏览全部笔记 */
      var emptyAct = e.target.closest ? e.target.closest('[data-mine]') : null;
      if (emptyAct) {
        close();
        if (emptyAct.getAttribute('data-mine') === 'write') {
          FN.openEditor({
            onSaved: function () { refreshPosts(); route(); setTimeout(openMyEditsModal, 0); }
          });
        }
        return;
      }
      var itemBtn = e.target.closest ? e.target.closest('.my-item [data-act]') : null;
      if (!itemBtn) return;
      var itemEl = e.target.closest('.my-item');
      if (!itemEl) return;
      var idx = Number(itemEl.getAttribute('data-idx'));
      var post = list[idx];
      if (!post) return;
      var act = itemBtn.getAttribute('data-act');
      if (act === 'view') {
        close();
        location.hash = '#/post/' + encodeURIComponent(post.slug);
      } else if (act === 'edit') {
        close();
        FN.openEditor({
          post: post,
          onSaved: function (result) {
            refreshPosts();
            if (result === 'deleted') { route(); }
            else { setTimeout(openMyEditsModal, 0); }
          }
        });
      } else if (act === 'del') {
        /* 快捷删除：不询问，直接移入回收站 */
        pushToTrash(post);
        POSTS = buildPosts();
        refreshPosts();
        renderList();
        route();
        var stateI = mask.querySelector('#myState');
        if (stateI) stateI.textContent = t('mine.inTrashState', { n: myPosts().length });
      }
    });

    function updateState() {
      var stateI = mask.querySelector('#myState');
      if (!stateI) return;
      stateI.textContent = syncing
        ? t('mine.syncing')
        : t('mine.footerCount', { n: myPosts().length });
    }

    renderList();
    updateState();

    /* 后台静默同步远端文章，完成后刷新列表；弹窗已关闭则不再处理 */
    if (syncing && FN.refreshPosts) {
      FN.refreshPosts().then(function () {
        if (!document.body.contains(mask)) return;
        syncing = false;
        refreshPosts();
        renderList();
        updateState();
      }).catch(function () {
        if (!document.body.contains(mask)) return;
        syncing = false;
        refreshPosts();
        renderList();
        updateState();
      });
    }
  }
  el.menuBtn.addEventListener('click', function () {
    el.sidebar.classList.contains('open') ? closeMenu() : openMenu();
  });
  el.scrim.addEventListener('click', closeMenu);

  var searchTimer = null;
  el.search.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.q = el.search.value;
      var hash = location.hash.replace(/^#/, '') || '/';
      if (hash !== '/' && hash !== '') {
        location.hash = '#/';
      } else {
        renderHome(true);
      }
    }, 130);
  });
  el.search.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      el.search.value = '';
      state.q = '';
      renderHome(true);
      el.search.blur();
    }
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea') {
      e.preventDefault();
      if (window.innerWidth <= 720) return;
      el.search.focus();
      el.search.select();
    }
    if (e.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var catA = e.target.closest('[data-cat]');
    var tagA = e.target.closest('[data-taglink]');
    var node = catA || tagA;
    if (node) {
      e.preventDefault();
      if (catA) {
        /* 门类：点击面包屑中的 major，回到首页并按门类筛选 */
        state.major = catA.getAttribute('data-cat');
        state.tag = '全部';
      } else {
        /* 点击文章内标签：跨门类搜索该标签，重置门类筛选 */
        state.major = '';
        state.tag = node.getAttribute('data-taglink');
      }
      state.q = '';
      el.search.value = '';
      var hash = location.hash.replace(/^#/, '') || '/';
      if (hash === '/' || hash === '') renderHome();
      else location.hash = '#/';
      return;
    }
    /* 点击空白处：若当前正按门类筛选，则退回分类前的默认视图（不显示标签栏） */
    if (state.major && !e.target.closest('.cat-tile') && !e.target.closest('a,button,input,select,textarea,label,header,aside,nav,footer')) {
      state.major = '';
      state.tag = '全部';
      var hash2 = location.hash.replace(/^#/, '') || '/';
      if (hash2 === '/' || hash2 === '') renderHome();
    }
  });

  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1024) closeMenu();
    updateProgress();
  });

  /* ---------------- 实时榜单刷新 ---------------- */
  /* 1) 跨标签页：别的标签页读文章改了 fn-views → 本页即时重排 */
  window.addEventListener('storage', function (e) {
    if (e.key === 'fn-views') refreshHotList();
  });
  /* 2) 切回前台：从其它窗口/标签切回本页 → 核对一次最新数据 */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') refreshHotList();
  });
  /* 远端 profile 拉回后合并跨设备阅读进度 */
  window.addEventListener('fn-profile-updated', function (e) {
    if (e && e.detail && e.detail.readProgress) mergeReadProgress(e.detail.readProgress);
  });

  /* ---------------- boot ---------------- */
  function refreshAuthUI() {
    var btn = document.getElementById('authBtn');
    if (!btn || !FN) return;
    if (FN.isLoggedIn()) {
      /* 已登录：左侧头像（dataURL 缩略图，未上传时回退默认 👤 图标） */
      var avatar = (FN.getAvatar && FN.getAvatar()) || '';
      var chipHtml = avatar
        ? '<span class="auth-avatar-chip"><img src="' + avatar + '" alt="" referrerpolicy="no-referrer"></span>'
        : '<span class="auth-avatar-chip">👤</span>';
      btn.classList.add('user-logged');
      btn.innerHTML = chipHtml + '<span class="auth-name">' + FN.currentName() + '</span>';
      /* 左键单击 → 弹出菜单（设置 / 退出登录）；双击 → 直接打开个人中心 */
      btn.onclick = function (e) {
        openUserMenu(e.clientX, e.clientY);
      };
      btn.ondblclick = function (e) { e.preventDefault(); openProfileModal(); };
      btn.oncontextmenu = function (e) {
        e.preventDefault();
        openUserMenu(e.clientX, e.clientY);
      };
    } else {
      btn.classList.remove('user-logged');
      btn.innerHTML = t('topbar.auth');
      /* 登录/注册改为独立页面 auth.html（弹窗保留给「发文前未登录」等场景做兜底） */
      btn.onclick = function () {
        window.location.href = 'auth.html';
      };
      btn.ondblclick = null;
      btn.oncontextmenu = null;
    }
  }

  /* 下拉菜单：我的主页 / 学习统计 / 搜索 / 通知 / 设置 / 退出 */
  var userMenuEl = null;
  function closeUserMenu() {
    if (userMenuEl) { userMenuEl.remove(); userMenuEl = null; }
    document.removeEventListener('click', closeUserMenu);
    document.removeEventListener('scroll', closeUserMenu);
  }
  function openUserMenu(x, y) {
    closeUserMenu();
    var menu = document.createElement('div');
    menu.className = 'user-menu';
    menu.innerHTML =
      '<button type="button" data-route="/profile"><i data-lucide="user"></i>' + t('user.menuProfile') + '</button>' +
      '<button type="button" data-route="/stats"><i data-lucide="bar-chart-3"></i>' + t('user.menuStats') + '</button>' +
      '<button type="button" data-route="/search"><i data-lucide="search"></i>' + t('user.menuSearch') + '</button>' +
      '<button type="button" data-route="/notify"><i data-lucide="bell"></i>' + t('user.menuNotify') + '</button>' +
      '<div class="user-menu-sep"></div>' +
      '<button type="button" data-act="settings"><i data-lucide="settings"></i>' + t('user.menuSettings') + '</button>' +
      '<button type="button" data-act="logout"><i data-lucide="log-out"></i>' + t('user.menuLogout') + '</button>';
    menu.style.left = Math.min(x, window.innerWidth - 210) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - 180) + 'px';
    document.body.appendChild(menu);
    userMenuEl = menu;
    /* Lucide 注入到菜单项 */
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: menu }); } catch (e) {}
    }
    setTimeout(function () {
      document.addEventListener('click', closeUserMenu);
      document.addEventListener('scroll', closeUserMenu);
    }, 0);
    menu.addEventListener('click', function (e) {
      var act = e.target.getAttribute('data-act');
      var route = e.target.getAttribute('data-route');
      closeUserMenu();
      if (route) { location.hash = '#' + route; return; }
      if (act === 'settings') openProfileModal();
      else if (act === 'logout') {
        FN.logout();
        window.location.replace('auth.html');
      }
    });
  }

  /* 通知中心未读数：本地存储，来源包括错题重做提醒 / 学习圈点赞 / 评论回复 */
  var LS_NOTIFY = 'fn-notify';
  function loadNotify() {
    try {
      var obj = JSON.parse(localStorage.getItem(LS_NOTIFY) || '{}');
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }
  function saveNotify(obj) {
    try { localStorage.setItem(LS_NOTIFY, JSON.stringify(obj)); } catch (e) {}
  }
  function unreadNotifyCount() {
    var o = loadNotify();
    var n = 0;
    Object.keys(o).forEach(function (k) { if (o[k] && !o[k].read) n++; });
    return n;
  }
  function markAllNotifyRead() {
    var o = loadNotify();
    Object.keys(o).forEach(function (k) { if (o[k]) o[k].read = true; });
    saveNotify(o);
  }

  function syncNotifyBadge() {
    var bell = document.getElementById('notifyBtn');
    if (!bell) return;
    var n = unreadNotifyCount();
    var badge = bell.querySelector('.notify-badge');
    if (n > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'notify-badge';
        bell.appendChild(badge);
      }
      badge.textContent = n > 99 ? '99+' : String(n);
    } else if (badge) {
      badge.remove();
    }
  }

  /* 个人中心弹窗 */
  function openProfileModal() {
    var mask = document.createElement('div');
    mask.className = 'ed-mask';
    var data = FN.getProfileData();
    var email = FN.currentEmail() || '';
    var nick = FN.currentName() || '';

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    var genderOpts = [
      ['男', 'user.genderMale'], ['女', 'user.genderFemale'], ['保密', 'user.genderSecret']
    ].map(function (g) {
      return '<option value="' + g[0] + '"' + (data.gender === g[0] ? ' selected' : '') + '>' + t(g[1]) + '</option>';
    }).join('');

    mask.innerHTML =
      '<div class="ed-modal auth-modal">' +
      '  <div class="ed-head"><b>' + t('user.profileTitle') + '</b><button type="button" class="ed-x">×</button></div>' +
      '  <div class="ed-body">' +
      '    <div class="pf-row"><span class="pf-label">' + t('user.pfEmail') + '</span><span class="pf-value">' + esc(email) + '</span></div>' +
      '    <div class="pf-row"><span class="pf-label">' + t('user.pfNick') + '</span><span class="pf-value" id="pfCurNick">' + esc(nick) + '</span></div>' +
      '    <label class="ed-label" style="margin-top:12px;">' + t('user.pfAvatar') + ' <span class="ed-hint">' + t('user.pfAvatarHint') + '</span></label>' +
      '    <div class="pf-avatar-row">' +
      '      <div class="pf-avatar-preview" id="pfAvatarPreview">' + (FN.getAvatar() ? '' : '👤') + '</div>' +
      '      <div class="pf-avatar-actions">' +
      '        <button type="button" class="btn ghost" id="pfAvatarUpload">' + t('user.pfAvatarUpload') + '</button>' +
      '        <button type="button" class="btn ghost" id="pfAvatarRemove">' + t('user.pfAvatarRemove') + '</button>' +
      '        <span class="pf-avatar-hint" id="pfAvatarState"></span>' +
      '      </div>' +
      '    </div>' +
      '    <input type="file" id="pfAvatarFile" accept="image/png,image/jpeg,image/gif,image/webp" style="display:none">' +
      '    <label class="ed-label" style="margin-top:12px;">' + t('user.pfGender') + '</label>' +
      '    <select class="ed-input" id="pfGender">' +
      '      <option value="">' + t('user.genderUnset') + '</option>' +
           genderOpts +
      '    </select>' +
      '    <label class="ed-label">' + t('user.pfTargetYear') + ' <span class="ed-hint">' + t('user.pfTargetYearHint') + '</span></label>' +
      '    <input class="ed-input" id="pfTargetYear" maxlength="4" placeholder="' + t('user.pfTargetYearPlaceholder') + '" value="' + esc(data.targetYear || '') + '">' +
      '    <label class="ed-label">' + t('user.pfTargetSchool') + '</label>' +
      '    <input class="ed-input" id="pfTargetSchool" maxlength="30" placeholder="' + t('user.pfTargetSchoolPlaceholder') + '" value="' + esc(data.targetSchool || '') + '">' +
      '    <label class="ed-label">' + t('user.pfTargetMajor') + '</label>' +
      '    <input class="ed-input" id="pfTargetMajor" maxlength="30" placeholder="' + t('user.pfTargetMajorPlaceholder') + '" value="' + esc(data.targetMajor || '') + '">' +
      '    <label class="ed-label">' + t('user.pfPref') + ' <span class="ed-hint">' + t('user.pfPrefHint') + '</span></label>' +
      '    <input class="ed-input" id="pfPref" maxlength="30" placeholder="' + t('user.pfPrefPlaceholder') + '" value="' + esc(data.preference || '') + '">' +
      '    <hr class="pf-divider">' +
      '    <label class="ed-label">' + t('user.pfNewNick') + '</label>' +
      '    <input class="ed-input" id="pfNewNick" maxlength="24" placeholder="' + t('user.pfNewNickPlaceholder') + '">' +
      '    <label class="ed-label">' + t('user.pfChangePwd') + ' <span class="ed-hint">' + t('user.pfChangePwdHint') + '</span></label>' +
      '    <input class="ed-input" id="pfOldPwd" type="password" maxlength="64" placeholder="' + t('user.pfOldPwdPlaceholder') + '" autocomplete="current-password">' +
      '    <input class="ed-input" id="pfNewPwd" type="password" maxlength="64" placeholder="' + t('user.pfNewPwdPlaceholder') + '" autocomplete="new-password">' +
      '    <input class="ed-input" id="pfNewPwd2" type="password" maxlength="64" placeholder="' + t('user.pfNewPwd2Placeholder') + '" autocomplete="new-password">' +
      '    <div class="ed-save-state" id="pfState"></div>' +
      '    <hr class="pf-divider">' +
      '    <div class="pf-react-block">' +
      '      <div class="pf-react-title">' + t('user.pfLikes') + ' <span class="ed-hint" id="pfLikeCount"></span></div>' +
      '      <div class="pf-react-list" id="pfLikesBox"><div class="pf-react-loading">' + t('user.pfLoading') + '</div></div>' +
      '      <div class="pf-react-title" style="margin-top:12px">' + t('user.pfCollects') + ' <span class="ed-hint" id="pfCollectCount"></span></div>' +
      '      <div class="pf-react-list" id="pfCollectsBox"><div class="pf-react-loading">' + t('user.pfLoading') + '</div></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="ed-foot"><span></span><span class="ed-actions">' +
      '    <button type="button" class="btn ghost" id="pfClose">' + t('user.pfClose') + '</button>' +
      '    <button type="button" class="btn primary" id="pfSave">' + t('user.pfSave') + '</button>' +
      '  </span></div></div>';

    document.body.appendChild(mask);
    var $ = function (s) { return mask.querySelector(s); };
    var close = function () { mask.remove(); };
    var stateI = $('#pfState');

    /* ---------------- 头像上传 / 预览 / 移除 ---------------- */
    var avatarPreview = $('#pfAvatarPreview');
    var avatarState = $('#pfAvatarState');
    var avatarFile = $('#pfAvatarFile');
    var currentAvatar = FN.getAvatar() || '';

    /* 渲染预览：有图 → <img>；无图 → 默认 👤 占位 */
    function renderAvatarPreview() {
      if (currentAvatar) {
        avatarPreview.innerHTML = '<img src="' + currentAvatar + '" alt="" referrerpolicy="no-referrer">';
      } else {
        avatarPreview.innerHTML = '👤';
      }
    }
    /* 初始渲染（HTML 里只放了占位文本，这里统一走一次） */
    renderAvatarPreview();

    /* 把选中图片压缩到 ≤ 256px、JPEG quality 0.85，防止 localStorage 爆掉 */
    function compressImage(file) {
      return new Promise(function (resolve, reject) {
        if (file.size > 4 * 1024 * 1024) return reject(new Error(t('user.pfAvatarTooLarge')));
        if (!/^image\/(png|jpe?g|gif|webp)$/.test(file.type)) return reject(new Error(t('user.pfAvatarBadType')));
        var reader = new FileReader();
        reader.onerror = function () { reject(new Error(t('app.imgReadFail'))); };
        reader.onload = function () {
          var img = new Image();
          img.onerror = function () { reject(new Error(t('app.imgParseFail'))); };
          img.onload = function () {
            var MAX = 256;
            var scale = Math.min(1, MAX / Math.max(img.width, img.height));
            var w = Math.round(img.width * scale);
            var h = Math.round(img.height * scale);
            var canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            var ctx = canvas.getContext('2d');
            /* 白底：透明 PNG 压成 JPEG 后不会出现黑底 */
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            try {
              resolve(canvas.toDataURL('image/jpeg', 0.85));
            } catch (e) {
              reject(new Error(t('app.imgCompressFail')));
            }
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    $('#pfAvatarUpload').addEventListener('click', function () {
      avatarFile.click();
    });
    avatarFile.addEventListener('change', async function () {
      var file = avatarFile.files && avatarFile.files[0];
      avatarFile.value = ''; /* 允许重复选同一张图 */
      if (!file) return;
      avatarState.textContent = '…';
      try {
        var dataUrl = await compressImage(file);
        FN.saveAvatar(dataUrl);
        currentAvatar = dataUrl;
        renderAvatarPreview();
        refreshAuthUI(); /* 立即同步到顶栏头像缩略图 */
        avatarState.textContent = '✓';
      } catch (e) {
        avatarState.textContent = '⚠ ' + (e.message || t('app.uploadFail'));
      }
    });
    $('#pfAvatarRemove').addEventListener('click', function () {
      try {
        FN.saveAvatar(''); /* 传空 → 清掉当前账号的头像 */
        currentAvatar = '';
        renderAvatarPreview();
        refreshAuthUI();
        avatarState.textContent = '✓';
      } catch (e) {
        avatarState.textContent = '⚠ ' + (e.message || t('app.removeFail'));
      }
    });

    $('.ed-x').addEventListener('click', close);
    $('#pfClose').addEventListener('click', close);

    /* 拉当前用户「我点赞过的 / 我收藏的」文章列表，渲染到个人中心 */
    (async function loadMyReactions() {
      var likesBox = mask.querySelector('#pfLikesBox');
      var collectsBox = mask.querySelector('#pfCollectsBox');
      var likesCnt = mask.querySelector('#pfLikeCount');
      var collectsCnt = mask.querySelector('#pfCollectCount');
      if (!FN || !FN.fetchMyReactions) {
        if (likesBox) likesBox.innerHTML = '';
        if (collectsBox) collectsBox.innerHTML = '';
        return;
      }
      try {
        var data = await FN.fetchMyReactions();
        var liked = data.liked || [];
        var collected = data.collected || [];
        if (likesCnt) likesCnt.textContent = '（' + liked.length + '）';
        if (collectsCnt) collectsCnt.textContent = '（' + collected.length + '）';
        function renderRows(list) {
          if (!list.length) {
            return '<div class="pf-react-empty">' + t('user.pfReactEmpty') +
              '<br><a class="pf-react-go" href="#/notes" data-close-mask="1">' + t('user.pfReactEmptyCta') + '</a></div>';
          }
          return list.map(function (item) {
            var slug = item.slug || (item.issueNumber ? ('issue-' + item.issueNumber) : '');
            var title = item.title || slug;
            var date = item.date ? ' · ' + esc(item.date) : '';
            return '<a class="pf-react-item" href="#/post/' + encodeURIComponent(slug) + '" data-close-mask="1">' +
              '<span class="pf-react-title">' + esc(title) + '</span>' +
              '<span class="pf-react-date">' + date + '</span></a>';
          }).join('');
        }
        if (likesBox) likesBox.innerHTML = renderRows(liked);
        if (collectsBox) collectsBox.innerHTML = renderRows(collected);
        /* 点击列表项：先关掉弹窗再跳路由 */
        mask.querySelectorAll('.pf-react-item, .pf-react-go').forEach(function (a) {
          a.addEventListener('click', function () { close(); });
        });
      } catch (e) {
        /* 拉取失败时给出明确提示，避免用户误以为「没有点赞/收藏记录」 */
        var msg = t('app.loadFail', { msg: (e && e.message ? e.message : e) });
        if (likesBox) likesBox.innerHTML = '<div class="pf-react-empty">' + esc(msg) + '</div>';
        if (collectsBox) collectsBox.innerHTML = '<div class="pf-react-empty">' + esc(msg) + '</div>';
      }
    })();
    $('#pfSave').addEventListener('click', async function () {
      try {
        /* 1. 保存个人信息（远端优先，换设备自动同步） */
        FN.saveProfileData({
          gender: $('#pfGender').value,
          targetYear: $('#pfTargetYear').value.trim(),
          targetSchool: $('#pfTargetSchool').value.trim(),
          targetMajor: $('#pfTargetMajor').value.trim(),
          preference: $('#pfPref').value.trim()
        });
        /* 2. 修改昵称（如填了新昵称） */
        var newNick = $('#pfNewNick').value.trim();
        if (newNick && newNick !== nick) {
          FN.changeNickname(newNick);
          $('#pfCurNick').textContent = newNick;
          nick = newNick;
          refreshAuthUI();
        }
        /* 3. 修改密码（如填了旧密码） */
        var oldPwd = $('#pfOldPwd').value;
        var newPwd = $('#pfNewPwd').value;
        var newPwd2 = $('#pfNewPwd2').value;
        if (oldPwd || newPwd || newPwd2) {
          if (!oldPwd) throw new Error(t('user.pfNeedOldPwd'));
          if (newPwd.length < 6) throw new Error(t('user.pfNewPwdTooShort'));
          if (newPwd !== newPwd2) throw new Error(t('user.pfPwdMismatch'));
          await FN.changePassword(oldPwd, newPwd);
        }
        stateI.textContent = t('user.pfSaved');
      } catch (e) {
        stateI.textContent = '⚠ ' + e.message;
      }
    });
  }

  /* 对外暴露笔记列表，供编辑器 / 评论 / 学习圈复用（脚本加载顺序在 app.js 之前，
     但调用都发生在用户交互之后，此时 window.FNNotes 已就绪） */
  window.FNNotes = {
    majors: majorCatalog,
    majorOf: majorOf,
    list: function () {
      return POSTS.map(function (p) { return { slug: p.slug, title: postTitle(p) }; });
    },
    titleBySlug: function (slug) {
      var p = bySlug(slug);
      return p ? postTitle(p) : '';
    },
    /* 生成「选择笔记」下拉选项 HTML；noneKey 可自定义空选项文案 */
    optionsHtml: function (noneKey) {
      return '<option value="">' + esc(t(noneKey || 'note.none')) + '</option>' +
        POSTS.map(function (p) {
          return '<option value="' + esc(p.slug) + '">' + esc(postTitle(p)) + '</option>';
        }).join('');
    },
    /* 把 slug 解析成 {slug,title}；解析不到返回 null */
    resolve: function (slug) {
      var p = bySlug(slug);
      return p ? { slug: p.slug, title: postTitle(p) } : null;
    }
  };

  /* ---------------- 首次登录三步引导 ---------------- */
  function onbStorageKey(name, kind) {
    return 'fn-' + kind + '-' + (name || 'guest');
  }
  function loadInterests(name) {
    try {
      var arr = JSON.parse(localStorage.getItem(onbStorageKey(name, 'interests')) || '[]');
      return Array.isArray(arr) ? arr.filter(function (m) { return majorNames().indexOf(m) !== -1; }) : [];
    } catch (e) { return []; }
  }
  function saveInterests(name, list) {
    try { localStorage.setItem(onbStorageKey(name, 'interests'), JSON.stringify(list)); } catch (e) {}
    try { if (FN && FN.saveProfileData) FN.saveProfileData({ interests: list.join(',') }); } catch (e) {}
  }
  function maybeShowOnboarding() {
    if (!FN || !FN.isLoggedIn || !FN.isLoggedIn()) return;
    if (document.visibilityState === 'hidden') return;
    var name = FN.currentName ? FN.currentName() : '';
    var seen = null;
    try { seen = localStorage.getItem(onbStorageKey(name, 'onboard')); } catch (e) {}
    if (seen) return;
    openOnboarding(name);
  }
  function openOnboarding(name) {
    if (document.getElementById('onbMask')) return;
    var picked = loadInterests(name);
    var step = 1;
    var mask = document.createElement('div');
    mask.id = 'onbMask';
    mask.className = 'onb-mask';
    mask.innerHTML = '<div class="onb-card" role="dialog" aria-modal="true" aria-labelledby="onbTitle" tabindex="-1"></div>';
    document.body.appendChild(mask);
    document.documentElement.classList.add('onb-open');
    var card = mask.querySelector('.onb-card');
    var prevFocus = document.activeElement;
    card.focus();

    function onKey(e) { if (e.key === 'Escape') finish('skip'); }
    function finish(state) {
      try { localStorage.setItem(onbStorageKey(name, 'onboard'), state || 'done'); } catch (e) {}
      document.documentElement.classList.remove('onb-open');
      mask.remove();
      document.removeEventListener('keydown', onKey);
      if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) {} }
    }
    document.addEventListener('keydown', onKey);

    function byDate(a, b) {
      return (new Date(b.date || 0).getTime() || 0) - (new Date(a.date || 0).getTime() || 0);
    }
    function recos() {
      var mine = POSTS.filter(function (p) { return picked.indexOf(majorOf(p)) !== -1; }).sort(byDate);
      var rest = POSTS.filter(function (p) { return picked.indexOf(majorOf(p)) === -1; }).sort(byDate);
      return mine.concat(rest).slice(0, 3);
    }
    function askList() {
      var out = [];
      if (picked.indexOf('工科') !== -1) out.push(t('onb.qGongke'));
      if (picked.indexOf('英语') !== -1) out.push(t('onb.qYingyu'));
      if (picked.indexOf('数学') !== -1) out.push(t('onb.qShuxue'));
      if (picked.indexOf('政治') !== -1) out.push(t('onb.qZhengzhi'));
      if (picked.indexOf('编程语言') !== -1) out.push(t('onb.qBiancheng'));
      if (!out.length) out.push(t('onb.qDefault'));
      return out.slice(0, 3);
    }

    function render() {
      var dots = '';
      for (var i = 1; i <= 3; i++) dots += '<span class="onb-dot' + (i === step ? ' on' : '') + '"></span>';
      var body;
      if (step === 1) {
        body = '<div class="onb-chips">' + majorNames().map(function (m) {
          var on = picked.indexOf(m) !== -1;
          return '<button type="button" class="onb-chip' + (on ? ' on' : '') + '" data-major="' + esc(m) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            '<i data-lucide="' + majorIcon(m) + '"></i><span>' + esc(majorLabel(m)) + '</span></button>';
        }).join('') + '</div>';
      } else if (step === 2) {
        var list = recos();
        body = list.length ? '<div class="onb-recos">' + list.map(function (p) {
          var saved = !!p.collected;
          return '<div class="onb-reco">' +
            '<a class="onb-reco-main" href="#/post/' + encodeURIComponent(p.slug) + '">' +
            '<b>' + esc(postTitle(p)) + '</b>' +
            '<span>' + esc(majorLabel(majorOf(p)) + ' · ' + catLabel(p.category || '')) + '</span></a>' +
            '<button type="button" class="onb-collect' + (saved ? ' on' : '') + '" data-collect="' + esc(p.slug) + '"' +
            (saved ? ' disabled' : '') + '>' + (saved ? t('onb.collected') : t('onb.collect')) + '</button>' +
            '</div>';
        }).join('') + '</div>' : '<p class="onb-empty">' + esc(t('home.emptyHint')) + '</p>';
      } else {
        body = '<div class="onb-asks">' + askList().map(function (q) {
          return '<button type="button" class="onb-ask" data-ask="' + esc(q) + '">' + esc(q) + '</button>';
        }).join('') + '</div>';
      }
      card.innerHTML =
        '<div class="onb-head"><span class="onb-step">' + t('onb.step', { n: step }) + '</span>' +
        '<button type="button" class="onb-skip" id="onbSkip">' + t('onb.skip') + '</button></div>' +
        '<h2 id="onbTitle">' + t('onb.title' + step) + '</h2>' +
        '<p class="onb-sub">' + t('onb.sub' + step) + '</p>' +
        '<div class="onb-body">' + body + '</div>' +
        '<div class="onb-foot"><span class="onb-dots">' + dots + '</span>' +
        '<span class="onb-actions">' +
        (step > 1 ? '<button type="button" class="btn ghost" id="onbPrev">' + t('onb.prev') + '</button>' : '') +
        '<button type="button" class="btn primary" id="onbNext">' + (step === 3 ? t('onb.done') : t('onb.next')) + '</button>' +
        '</span></div>';
      if (window.lucide) { try { window.lucide.createIcons({ scope: card }); } catch (e) {} }

      card.querySelector('#onbSkip').addEventListener('click', function () { finish('skip'); });
      var prev = card.querySelector('#onbPrev');
      if (prev) prev.addEventListener('click', function () { step--; render(); });
      card.querySelector('#onbNext').addEventListener('click', function () {
        if (step === 1) {
          if (!picked.length) { showSyncToast(t('onb.needInterest')); return; }
          saveInterests(name, picked);
          step = 2; render(); return;
        }
        if (step === 2) { step = 3; render(); return; }
        finish('done');
      });
      card.querySelectorAll('.onb-chip').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var m = btn.getAttribute('data-major');
          var i = picked.indexOf(m);
          if (i === -1) picked.push(m); else picked.splice(i, 1);
          var on = picked.indexOf(m) !== -1;
          btn.classList.toggle('on', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
      card.querySelectorAll('[data-collect]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var p = bySlug(btn.getAttribute('data-collect'));
          if (!p || !FN || !FN.toggleReaction) return;
          btn.disabled = true;
          FN.toggleReaction(p, 'collect').then(function () {
            btn.textContent = t('onb.collected');
            btn.classList.add('on');
          }).catch(function () {
            btn.disabled = false;
            btn.textContent = t('app.fail');
          });
        });
      });
      card.querySelectorAll('[data-ask]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var q = btn.getAttribute('data-ask');
          finish('done');
          if (window.FNAI && window.FNAI.openChat) window.FNAI.openChat({ question: q, send: true });
        });
      });
      card.querySelectorAll('.onb-reco-main').forEach(function (a) {
        a.addEventListener('click', function () { finish('done'); });
      });
    }
    render();
  }

  /* ---------------- 网络不可用提示条 ---------------- */
  var netBannerEl = null;
  function ensureNetBanner() {
    if (netBannerEl) return netBannerEl;
    var b = document.createElement('div');
    b.id = 'netBanner';
    b.className = 'net-banner';
    b.hidden = true;
    b.setAttribute('role', 'status');
    b.innerHTML = '<span class="net-text"></span>' +
      '<button type="button" class="net-retry">' + t('net.retry') + '</button>';
    document.body.appendChild(b);
    b.querySelector('.net-retry').addEventListener('click', retryNet);
    netBannerEl = b;
    return b;
  }
  function setNetBanner(show, text) {
    var b = ensureNetBanner();
    b.querySelector('.net-text').textContent = text || t('net.offline');
    b.hidden = !show;
    var btn = b.querySelector('.net-retry');
    btn.disabled = false;
    btn.textContent = t('net.retry');
  }
  function retryNet() {
    var b = ensureNetBanner();
    var btn = b.querySelector('.net-retry');
    btn.disabled = true;
    btn.textContent = t('net.retrying');
    var done = function (ok) {
      if (ok) { setNetBanner(false); showSyncToast(t('net.back')); return; }
      b.querySelector('.net-text').textContent = t('net.retryFail');
      btn.disabled = false;
      btn.textContent = t('net.retry');
    };
    if (!(FN && FN.refreshPosts)) { done(navigator.onLine !== false); return; }
    FN.refreshPosts().then(function () {
      refreshPosts();
      refreshAuthUI();
      var hash = location.hash.replace(/^#/, '');
      /* 阅读中只同步数据，不重渲染打断阅读 */
      if (hash.indexOf('/post/') !== 0) route();
      done(true);
    }).catch(function () { done(false); });
  }
  function initNetStatus() {
    window.addEventListener('offline', function () { setNetBanner(true); });
    window.addEventListener('online', function () {
      setNetBanner(false);
      showSyncToast(t('net.back'));
    });
    if (navigator.onLine === false) setNetBanner(true);
  }

  initTheme();
  setFs(loadFs());
  route();
  initNetStatus();
  /* 跨设备数据同步完成后刷新通知角标（打卡/回收站等下次渲染自然生效） */
  window.addEventListener('fn-userdata-updated', function () {
    try { syncNotifyBadge(); } catch (e) {}
  });
  setTimeout(maybeShowOnboarding, 800);

  /* ---------------- 跨设备同步提示条 ---------------- */
  function showSyncToast(message, actions) {
    /* 同一时刻只保留一条，避免轮询密集弹多条 */
    var old = document.getElementById('syncToast');
    if (old) old.remove();
    var toast = document.createElement('div');
    toast.id = 'syncToast';
    toast.setAttribute('role', 'status');
    toast.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);' +
      'background:#1f6feb;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.25);z-index:9999;display:flex;gap:12px;align-items:' +
      'center;max-width:90vw;flex-wrap:wrap;';
    var span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);
    (actions || []).forEach(function (a) {
      if (!a || !a.label) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = a.label;
      btn.style.cssText = a.primary
        ? 'background:#fff;color:#1f6feb;border:0;border-radius:6px;padding:4px 10px;font-size:13px;cursor:pointer;'
        : 'background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55);border-radius:6px;padding:4px 10px;font-size:13px;cursor:pointer;';
      btn.addEventListener('click', function () {
        toast.remove();
        if (a.action) a.action();
      });
      toast.appendChild(btn);
    });
    document.body.appendChild(toast);
    /* 无操作的提示 6 秒后自动消失；有操作的一直留着等用户点 */
    if (!actions || !actions.length) setTimeout(function () { toast.remove(); }, 6000);
  }

  /* 异步拉取远端文章，完成后刷新一次 */
  if (FN && FN.refreshPosts) {
    FN.refreshPosts().then(function () {
      refreshPosts();
      route();
      refreshAuthUI();
      el.footerBuild.textContent = t(FN.isRemote() ? 'footer.buildCloud' : 'footer.build', { n: POSTS.length });

      /* 启动版本轮询：仅前台可见时每 2–5 分钟探测；静态变化由用户决定何时刷新 */
      if (FN.pollVersion) {
        FN.pollVersion({
          interval: 180,
          onStaticChange: function (commit) {
            showSyncToast(t('toast.staticUpdate'), [
              { label: t('toast.reloadNow'), primary: true, action: function () {
                /* 加时间戳绕开 CDN 缓存，确保抓到最新 commit 对应的资源 */
                location.replace(location.pathname + '?v=' + Date.now());
              } },
              { label: t('toast.later'), action: function () { /* 关闭即可，下次轮询再提示 */ } },
              { label: t('toast.ignoreOnce'), action: function () {
                try { sessionStorage.setItem('fn-sync-ignore-commit', commit || ''); } catch (e) {}
              } }
            ]);
          },
          onPostsChange: function () {
            FN.refreshPosts().then(function () {
              refreshPosts();
              refreshAuthUI();
              el.footerBuild.textContent = t(FN.isRemote() ? 'footer.buildCloud' : 'footer.build', { n: POSTS.length });
              var hash = location.hash.replace(/^#/, '');
              /* 阅读中只静默更新数据，不重渲染打断阅读 */
              if (hash.indexOf('/post/') === 0) {
                showSyncToast(t('toast.postsSyncedReading'));
              } else {
                route();
                showSyncToast(t('toast.postsSync'));
              }
            });
          }
        });
      }
    });
  }
  refreshAuthUI();
  el.footerBuild.textContent = t(FN && FN.isRemote() ? 'footer.buildCloud' : 'footer.build', { n: POSTS.length });
})();
