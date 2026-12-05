/* feeds.js —— RSS feed / sitemap / robots.txt 路由（成本极低的静态生成）
   挂在现有 notes-api Worker 上（或独立部署一个新 Worker）。

   【接入方法】在现有 Worker 的 fetch 路由最前面加一行：
       import { feedsRouter } from './feeds.js';
       // 在 fetch 处理里：
       const resp = await feedsRouter(request, env);
       if (resp) return resp;
       // 否则走原有 API 逻辑……

   【路由表】
     GET /feed             → RSS 2.0（文章列表）
     GET /sitemap.xml      → 静态站点地图（含所有文章 URL）
     GET /robots.txt       → 引用 sitemap，允许爬虫
     GET /feed.json        → JSON Feed（可选，给支持 JSON 的订阅器）

   【内容来源】
     内置文章列表写死在下面 BUILTIN_POSTS（新增内置文章时同步一份）；
     云端用户文章通过 /api/posts 接口实时拉取并合并，RSS 永远能拿到最新内容。
*/

/* 站点信息：单一配置源，改这里即可 */
const SITE = {
  SITE_URL: 'https://leeyehuai.github.io/modularity',  // 前端静态站地址
  TITLE: '模块学习 MODULARITY',
  DESCRIPTION: 'CSS 布局、JavaScript 原理、网络缓存、TypeScript 与工程化实践的深度笔记。',
  AUTHOR: 'leeyehuai'
};

/* 内置文章（与 assets/js/posts/ 下的文件一一对应；新增内置文章时同步这里） */
const BUILTIN_POSTS = [
  { slug: 'js-event-loop',            title: '彻底理解 JavaScript 事件循环',       date: '2026-11-17', desc: '从调用栈、宏任务、微任务到渲染时机，用一个可运行的例子把输出顺序彻底讲清楚。' },
  { slug: 'css-layout-modern',        title: '现代 CSS 布局：Grid 与 Flexbox 的取舍', date: '2026-11-15', desc: 'Grid 适合二维、Flexbox 适合一维，两者如何配合。' },
  { slug: 'http-cache-strategy',      title: 'HTTP 缓存策略完全指南',              date: '2026-11-12', desc: '强缓存与协商缓存的取舍，Cache-Control / ETag 实战。' },
  { slug: 'typescript-generics',      title: 'TypeScript 泛型：从入门到实用',       date: '2026-11-10', desc: '泛型推导、约束、常用工具类型，一篇够用。' },
  { slug: 'web-performance-checklist',title: 'Web 性能优化清单（2026 版）',        date: '2026-11-08', desc: '加载、渲染、交互性能的可落地优化清单。' },
  { slug: 'git-workflow',             title: '团队 Git 工作流实践',               date: '2026-11-05', desc: '分支策略、代码评审、冲突解决的落地经验。' },
  { slug: 'english-grammar-basics',  title: '考研英语语法基础：简单句、并列句、名词性从句与写作模板', date: '2026-11-02', desc: '考研英语语法体系化梳理。' },
  { slug: 'english-long-sentence-analysis', title: '考研英语长难句分析：真题篇章逐句拆解', date: '2026-10-30', desc: '真题长难句的拆分方法与训练路径。' },
  { slug: 'power-electronics-review', title: '电力电子技术复习提纲：核心公式与常考点', date: '2026-10-28', desc: '电力电子考研核心公式与题型。' },
  { slug: 'power-system-analysis-review', title: '电力系统分析考研笔记：全书重点、公式与题型速查', date: '2026-10-25', desc: '电力系统分析全书重点速查。' },
  { slug: 'calculus-final-review',    title: '高等数学期末复习提纲',               date: '2026-10-20', desc: '高数期末高频考点与典型题。' },
  { slug: 'kaoyan-math1-gaodengshuxue', title: '考研数学一 · 高等数学',           date: '2026-10-18', desc: '考研数一高数部分笔记。' },
  { slug: 'kaoyan-math1-xiandaidaishu', title: '考研数学一 · 线性代数',           date: '2026-10-15', desc: '考研数一矩阵论与线性空间。' },
  { slug: 'kaoyan-math1-gailv-tongji', title: '考研数学一 · 概率统计',            date: '2026-10-12', desc: '考研数一概率与数理统计。' },
  { slug: 'kaoyan-politics-makesizhuyi-yuanli', title: '2027考研政治复习大纲 · 马克思主义基本原理', date: '2026-12-05', desc: '按大纲八章梳理马克思主义基本原理核心考点与易错点。' },
  { slug: 'kaoyan-politics-maogai', title: '2027考研政治复习大纲 · 毛泽东思想和中国特色社会主义理论体系概论', date: '2026-12-05', desc: '按大纲九章梳理毛概理论成果、历史地位与易错点。' },
  { slug: 'kaoyan-politics-xigai', title: '2027考研政治复习大纲 · 习近平新时代中国特色社会主义思想概论', date: '2026-12-05', desc: '按大纲十八部分梳理习概核心论断与实践要求。' },
  { slug: 'kaoyan-politics-shigang', title: '2027考研政治复习大纲 · 中国近现代史纲要', date: '2026-12-05', desc: '按大纲十章串联近现代史背景、事件、意义与教训。' },
  { slug: 'kaoyan-politics-sixiu', title: '2027考研政治复习大纲 · 思想道德与法治', date: '2026-12-05', desc: '按大纲七部分梳理思修与法治核心概念和实践要求。' }
];

const API_BASE = 'https://notes-api.3229573185.workers.dev';

function escXml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function toIso(dateStr) {
  // 统一为 ISO 8601，避免 lastmod / pubDate 格式不一致
  try {
    const d = new Date(dateStr.length === 10 ? dateStr + 'T00:00:00Z' : dateStr);
    if (isNaN(d.getTime())) return new Date().toISOString();
    return d.toISOString();
  } catch (e) { return new Date().toISOString(); }
}

async function fetchRemotePosts(env) {
  // 拉云端用户文章（Worker 自己请求自己的 API，避免外部触发）
  try {
    const url = API_BASE + '/api/posts';
    const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!resp.ok) return [];
    const data = await resp.json();
    return Array.isArray(data) ? data : (data.posts || []);
  } catch (e) { return []; }
}

function mergePosts(remote) {
  const seen = new Set(BUILTIN_POSTS.map(p => p.slug));
  const list = BUILTIN_POSTS.slice();
  (remote || []).forEach(p => {
    if (!p || !p.slug || seen.has(p.slug)) return;
    list.push({
      slug: p.slug,
      title: p.title || p.slug,
      desc: p.desc || '',
      date: p.date || (p.updatedAt ? new Date(p.updatedAt).toISOString().slice(0, 10) : '2026-01-01')
    });
  });
  return list.sort((a, b) => (a.date < b.date ? 1 : -1));
}

async function buildRss(env) {
  const remote = await fetchRemotePosts(env);
  const posts = mergePosts(remote);
  const lastBuild = posts.length ? toIso(posts[0].date) : new Date().toISOString();

  const items = posts.map(p => `
    <item>
      <title>${escXml(p.title)}</title>
      <link>${SITE.SITE_URL}/#/post/${encodeURIComponent(p.slug)}</link>
      <guid isPermaLink="false">${SITE.SITE_URL}/#/post/${encodeURIComponent(p.slug)}</guid>
      <pubDate>${toIso(p.date)}</pubDate>
      <description>${escXml(p.desc || '')}</description>
    </item>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escXml(SITE.TITLE)}</title>
    <link>${SITE.SITE_URL}</link>
    <atom:link href="${API_BASE}/feed" rel="self" type="application/rss+xml" />
    <description>${escXml(SITE.DESCRIPTION)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    ${items}
  </channel>
</rss>`;
}

async function buildSitemap(env) {
  const remote = await fetchRemotePosts(env);
  const posts = mergePosts(remote);
  const today = new Date().toISOString().slice(0, 10);

  const urls = [
    { loc: SITE.SITE_URL + '/', lastmod: today, priority: '1.0' },
    { loc: SITE.SITE_URL + '/#/about', lastmod: today, priority: '0.4' },
    ...posts.map(p => ({
      loc: SITE.SITE_URL + '/#/post/' + encodeURIComponent(p.slug),
      lastmod: p.date,
      priority: '0.8'
    }))
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${escXml(u.loc)}</loc>
    <lastmod>${escXml(u.lastmod)}</lastmod>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;
}

function robotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${API_BASE}/sitemap.xml
`;
}

async function buildJsonFeed(env) {
  const remote = await fetchRemotePosts(env);
  const posts = mergePosts(remote);
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: SITE.TITLE,
    home_page_url: SITE.SITE_URL,
    feed_url: API_BASE + '/feed.json',
    description: SITE.DESCRIPTION,
    items: posts.map(p => ({
      id: p.slug,
      url: SITE.SITE_URL + '/#/post/' + encodeURIComponent(p.slug),
      title: p.title,
      content_text: p.desc || '',
      date_published: toIso(p.date)
    }))
  };
}

/* 主路由：命中 feed/sitemap/robots 就返回，否则返回 null 交给原 API */
export async function feedsRouter(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  try {
    if (path === '/feed' || path === '/feed.xml' || path === '/rss') {
      const body = await buildRss(env);
      return new Response(body, {
        headers: {
          'Content-Type': 'application/rss+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=300, s-maxage=600'
        }
      });
    }
    if (path === '/sitemap.xml' || path === '/sitemap') {
      const body = await buildSitemap(env);
      return new Response(body, {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=300, s-maxage=600'
        }
      });
    }
    if (path === '/robots.txt') {
      return new Response(robotsTxt(), {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=86400'
        }
      });
    }
    if (path === '/feed.json') {
      const data = await buildJsonFeed(env);
      return new Response(JSON.stringify(data, null, 2), {
        headers: {
          'Content-Type': 'application/feed+json; charset=utf-8',
          'Cache-Control': 'public, max-age=300, s-maxage=600'
        }
      });
    }
  } catch (e) {
    return new Response('feeds error: ' + (e && e.message), { status: 500 });
  }
  return null;
}
