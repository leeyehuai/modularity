// build-version.js — 从 git describe 生成版本号，替换 index.html 里的硬编码 ?v=
// 在 git hook 里跑，或手动 `node build-version.js` 后 commit
// 输出: pkg-version.txt（包含版本号 + commit hash）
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
const idx = path.join(root, 'index.html');

let html = fs.readFileSync(idx, 'utf8');
// 把所有 .js?v=xxx 和 .css?v=xxx 里的 xxx 统一替换成同一个版本号
const NEW = ver.replace(/[./\\]/g, '_');   // URL-safe: 只保留字母数字_
html = html.replace(/(\.js|\.css)\?v=[A-Za-z0-9_.-]+/g, `$1?v=${NEW}`);
fs.writeFileSync(idx, html);

// 写一个版本清单文件，方便后台页读取
const manifest = {
  version: ver,
  shortHash: gitHash,
  buildAt: new Date().toISOString(),
  files: {}
};
['index.html', 'assets/css/style.css', 'assets/js/app.js', 'assets/js/ai.js',
 'assets/js/i18n.js', 'assets/js/community.js', 'assets/js/feed.js',
 'assets/js/quiz.js', 'assets/js/posts.js'].forEach(f => {
  try {
    const stat = fs.statSync(path.join(root, f));
    manifest.files[f] = stat.size;
  } catch (e) {}
});

fs.writeFileSync(path.join(root, 'version.json'), JSON.stringify(manifest, null, 2));
console.log(`[build-version]  -> ${ver}`);
console.log(`  index.html updated, version.json written (${gitHash})`);
