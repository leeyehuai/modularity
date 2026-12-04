// build-version.js — 从 git describe 生成版本号，替换三个入口 HTML 里的硬编码 ?v=
// 在 git hook 里跑，或手动 `node build-version.js` 后 commit
// 输出: version.json（包含版本号 + commit hash）
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function sh(cmd) {
  try { return execSync(cmd, { encoding: 'utf8', timeout: 5000 }).trim(); }
  catch (e) { return 'dev'; }
}

const gitHash = sh('git rev-parse --short HEAD');
const gitCount = sh('git rev-list --count HEAD');
const ver = gitHash === 'dev' ? 'dev' : `v0.0.${gitCount}-${gitHash}`;

const root = path.join(__dirname);

// 统一处理三个入口 HTML：index.html / auth.html / admin.html
const ENTRY_FILES = ['index.html', 'auth.html', 'admin.html'];

const NEW = ver.replace(/[./\\]/g, '_');   // URL-safe: 只保留字母数字_
let touched = [];
ENTRY_FILES.forEach(name => {
  const full = path.join(root, name);
  if (!fs.existsSync(full)) { console.warn(`  [skip] ${name} not found`); return; }
  let html = fs.readFileSync(full, 'utf8');
  // 把所有 .js?v=xxx 和 .css?v=xxx 里的 xxx 统一替换成同一个版本号
  const before = html;
  html = html.replace(/(\.js|\.css)\?v=[A-Za-z0-9_.-]+/g, `$1?v=${NEW}`);
  // favicon / 图片资源的 ?v= 也一起统一（例如 logo.png?v=4）
  html = html.replace(/(\.(?:png|jpg|jpeg|svg|gif|webp))\?v=[A-Za-z0-9_.-]+/g, `$1?v=${NEW}`);
  if (html !== before) {
    fs.writeFileSync(full, html);
    touched.push(name);
  } else {
    console.log(`  [ok] ${name} already on build tag`);
  }
});

// 写一个版本清单文件，方便后台页读取
const manifest = {
  version: ver,
  shortHash: gitHash,
  buildAt: new Date().toISOString(),
  files: {}
};
['index.html', 'auth.html', 'admin.html',
 'assets/css/style.css', 'assets/js/app.js', 'assets/js/ai.js',
 'assets/js/i18n.js', 'assets/js/community.js', 'assets/js/feed.js',
 'assets/js/quiz.js', 'assets/js/vocab.js', 'assets/js/posts.js'].forEach(f => {
  try {
    const stat = fs.statSync(path.join(root, f));
    manifest.files[f] = stat.size;
  } catch (e) {}
});

fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify(manifest, null, 2));
console.log(`[build-version]  -> ${ver}`);
console.log(`  touched: ${touched.join(', ') || '(none)'}`);
console.log(`  version.json written (${gitHash})`);
