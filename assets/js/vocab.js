/* 背单词闯关模块
 * - 词库：四级 / 六级 / 考研大纲词汇（分块懒加载，每块 200 词）
 * - 每关词数：用户可选 10–100（步长 10）
 * - 玩法：英译中四选一；错词本关结束后重背，全部答对后进入拼写巩固；
 *         选择题与拼写全部答对才通关并解锁下一关
 * - 已熟悉：单词旁可标记「已熟悉」，标记后不进入拼写环节
 * - 进度：按“已掌握词数”记录，换算成关卡；登录后仅同步本人进度
 */
(function () {
  'use strict';

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var CHUNK_SIZE = 200;
  var SIZES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  var LS_PROGRESS = 'fn-vocab-progress';
  var LS_PREFS = 'fn-vocab-prefs';
  var LS_FAMILIAR = 'fn-vocab-familiar';
  var LS_PENDING_PREFIX = 'fn-vocab-sync-pending:u:';
  var META = window.__VOCAB_META || {};

  var DECKS = [
    { id: 'cet4', nameKey: 'vocab.deckCet4', descKey: 'vocab.deckCet4Desc', icon: 'book-open' },
    { id: 'cet6', nameKey: 'vocab.deckCet6', descKey: 'vocab.deckCet6Desc', icon: 'book-marked' },
    { id: 'kaoyan', nameKey: 'vocab.deckKaoyan', descKey: 'vocab.deckKaoyanDesc', icon: 'graduation-cap' }
  ].map(function (d) {
    var m = META[d.id] || {};
    d.wordCount = Number(m.wordCount) || 0;
    return d;
  });

  var VER = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="vocab.js"]');
      var m = s && s.src && s.src.match(/[?&]v=([^&]+)/);
      return m ? m[1] : '';
    } catch (e) { return ''; }
  })();

  function findDeck(id) {
    for (var i = 0; i < DECKS.length; i++) if (DECKS[i].id === id) return DECKS[i];
    return null;
  }
  function deckSize(deck) {
    try {
      var o = JSON.parse(localStorage.getItem(LS_PREFS) || '{}');
      var n = Number(o[deck.id]);
      if (SIZES.indexOf(n) !== -1) return n;
    } catch (e) {}
    return 10;
  }
  function setDeckSize(deck, n) {
    if (SIZES.indexOf(n) === -1) return;
    var o = {};
    try { o = JSON.parse(localStorage.getItem(LS_PREFS) || '{}') || {}; } catch (e) {}
    o[deck.id] = n;
    try { localStorage.setItem(LS_PREFS, JSON.stringify(o)); } catch (e) {}
  }
  function levelTotal(deck) { return Math.max(1, Math.ceil(deck.wordCount / deckSize(deck))); }

  /* ---------------- 单词状态（跨词库去重） ----------------
   * fn-vocab-word-status: { "<小写单词>": { s: 'learned'|'familiar'|'new', t: 时间戳 } }
   * 以单词本身为键：任意词库里标记「已背完 / 已熟悉」后，其他词库中的同一单词
   * 立即共享状态，不会再次被推入背诵队列。
   * 未显式记录的单词按各词库“已掌握位置”推断，兼容旧进度。 */
  var LS_WORD_STATUS = 'fn-vocab-word-status';
  var wordStatusCache = null;
  function wordKey(w) { return String(w == null ? '' : w).trim().toLowerCase(); }
  function wordStatusKey() {
    var name = loggedName();
    return name ? (LS_WORD_STATUS + ':u:' + name.toLowerCase()) : LS_WORD_STATUS;
  }
  function migrateLegacyWordStatus() {
    var key = wordStatusKey();
    if (key === LS_WORD_STATUS || !legacyMigrationAllowed) return;
    try {
      if (localStorage.getItem(key)) return;
      var legacy = localStorage.getItem(LS_WORD_STATUS);
      if (!legacy) return;
      localStorage.setItem(key, legacy);
      localStorage.removeItem(LS_WORD_STATUS);
    } catch (e) {}
  }
  function loadWordStatus() {
    if (wordStatusCache) return wordStatusCache;
    migrateLegacyWordStatus();
    try {
      var o = JSON.parse(localStorage.getItem(wordStatusKey()) || '{}');
      wordStatusCache = (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { wordStatusCache = {}; }
    return wordStatusCache;
  }
  function saveWordStatus(map) {
    wordStatusCache = map;
    try { localStorage.setItem(wordStatusKey(), JSON.stringify(map)); } catch (e) {}
  }
  function explicitStatus(word) {
    var e = loadWordStatus()[wordKey(word)];
    return (e && (e.s === 'learned' || e.s === 'familiar' || e.s === 'new')) ? e.s : '';
  }
  function setWordStatus(word, status) {
    var k = wordKey(word);
    if (!k) return;
    var map = loadWordStatus();
    if (status === 'learned' || status === 'familiar' || status === 'new') {
      map[k] = { s: status, t: Date.now() };
    } else {
      delete map[k];
    }
    saveWordStatus(map);
  }
  /* 构造某关的背诵队列：
   * - 已熟悉：任何轮次都不推送
   * - 第一遍：跳过其他词库已背完的单词（跨词库去重）
   * - 第二轮：只复习非熟悉单词（已学习 + 被重置为未学习的单词） */
  function queueFor(deck, round, words, startIdx, mastered) {
    return (words || []).filter(function (w, i) {
      if (isFamiliar(deck.id, w.w)) return false;
      if (round === 2) return true;
      return deckStatus(deck, w.w, startIdx + i, mastered) !== 'learned';
    });
  }
  /* 词库内某单词的最终状态：显式状态优先，否则按已掌握位置推断 */
  function deckStatus(deck, word, index, mastered) {
    var s = explicitStatus(word);
    if (s) return s;
    if (familiarList(deck.id).indexOf(word) !== -1) return 'familiar';
    var m = (typeof mastered === 'number') ? mastered : deckProgress(deck).mastered;
    return index < m ? 'learned' : 'new';
  }
  /* 标记已背完：同一单词在所有词库同时生效（已熟悉优先，不会被降级） */
  function markLearned(words) {
    var map = loadWordStatus();
    var changed = false;
    (words || []).forEach(function (w) {
      var k = wordKey(w && w.w != null ? w.w : w);
      if (!k) return;
      var cur = map[k] && map[k].s;
      if (cur === 'familiar' || cur === 'learned') return;
      map[k] = { s: 'learned', t: Date.now() };
      changed = true;
    });
    if (changed) saveWordStatus(map);
    return changed;
  }

  /* ---------------- 已熟悉单词（不参与拼写） ---------------- */
  function loadFamiliar() {
    try {
      var o = JSON.parse(localStorage.getItem(LS_FAMILIAR) || '{}');
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function familiarList(deckId) {
    var arr = loadFamiliar()[deckId];
    return Array.isArray(arr) ? arr : [];
  }
  function isFamiliar(deckId, word) {
    var s = explicitStatus(word);
    if (s === 'familiar') return true;
    if (s) return false;
    return familiarList(deckId).indexOf(word) !== -1;
  }
  function setFamiliar(deckId, word, on) {
    var all = loadFamiliar();
    DECKS.forEach(function (d) {
      var arr = (Array.isArray(all[d.id]) ? all[d.id] : []).slice();
      var i = arr.indexOf(word);
      if (on && i === -1) arr.push(word);
      if (!on && i !== -1) arr.splice(i, 1);
      all[d.id] = arr;
    });
    try { localStorage.setItem(LS_FAMILIAR, JSON.stringify(all)); } catch (e) {}
    setWordStatus(word, on ? 'familiar' : 'new');
  }

  /* ---------------- 分块加载词库 ---------------- */
  var chunkCache = {};
  var overviewCache = {};
  var overviewPromise = {};
  var overviewState = {};

  function normalizeWord(x) {
    return { w: x[0], p: x[1] || '', m: x[2], hints: x[3] || [], examples: x[4] || [] };
  }

  function loadChunk(deck, idx) {
    var key = deck.id + '-' + idx;
    if (chunkCache[key]) return Promise.resolve(chunkCache[key]);
    return new Promise(function (resolve, reject) {
      var part = window.__VOCAB_CHUNKS && window.__VOCAB_CHUNKS[key];
      if (part) {
        chunkCache[key] = part.map(normalizeWord);
        resolve(chunkCache[key]);
        return;
      }
      var s = document.createElement('script');
      s.src = 'assets/js/vocab-data/' + key + '.js' + (VER ? ('?v=' + VER) : '');
      s.onload = function () {
        var data = window.__VOCAB_CHUNKS && window.__VOCAB_CHUNKS[key];
        if (!data) { reject(new Error('vocab chunk missing')); return; }
        chunkCache[key] = data.map(normalizeWord);
        resolve(chunkCache[key]);
      };
      s.onerror = function () { reject(new Error('vocab chunk load failed')); };
      document.head.appendChild(s);
    });
  }

  function loadLevelData(deck, level, size) {
    var start = (level - 1) * size;
    var end = Math.min(deck.wordCount, start + size);
    if (start >= deck.wordCount) return Promise.resolve({ words: [], pool: [] });
    var first = Math.floor(start / CHUNK_SIZE) + 1;
    var last = Math.floor((end - 1) / CHUNK_SIZE) + 1;
    var jobs = [];
    for (var i = first; i <= last; i++) jobs.push(loadChunk(deck, i));
    return Promise.all(jobs).then(function (chunks) {
      var all = [];
      chunks.forEach(function (c) { all = all.concat(c); });
      var base = (first - 1) * CHUNK_SIZE;
      return { words: all.slice(start - base, end - base), pool: all };
    });
  }

  /* ---------------- 进度（按账号隔离） ---------------- */
  var LS_USER_PREFIX = LS_PROGRESS + ':u:';

  function loggedName() {
    var FN = window.FNCommunity;
    if (!FN || typeof FN.isLoggedIn !== 'function' || !FN.isLoggedIn()) return '';
    var n = FN.currentName ? String(FN.currentName() || '') : '';
    return (n && n !== '游客') ? n : '';
  }
  var legacyMigrationAllowed = !!loggedName();
  function progressKey() {
    var name = loggedName();
    return name ? (LS_USER_PREFIX + name.toLowerCase()) : LS_PROGRESS;
  }
  function pendingKey() {
    var name = loggedName();
    return name ? LS_PENDING_PREFIX + name.toLowerCase() : '';
  }
  function readPendingProgress() {
    try { var key = pendingKey(); return !!(key && localStorage.getItem(key) === '1'); } catch (e) { return false; }
  }
  function setProgressDirty(flag) {
    progressDirty = !!flag;
    var key = pendingKey();
    if (!key) return;
    try {
      if (progressDirty) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch (e) {}
  }
  function migrateLegacyProgress() {
    var key = progressKey();
    if (key === LS_PROGRESS || !legacyMigrationAllowed) return;
    try {
      if (localStorage.getItem(key)) return;
      var legacy = localStorage.getItem(LS_PROGRESS);
      if (!legacy) return;
      localStorage.setItem(key, legacy);
      localStorage.removeItem(LS_PROGRESS);
    } catch (e) {}
  }
  function loadProgress() {
    migrateLegacyProgress();
    try {
      var o = JSON.parse(localStorage.getItem(progressKey()) || '{}');
      return (o && typeof o === 'object') ? o : {};
    } catch (e) { return {}; }
  }
  function saveAllProgress(all) {
    try { localStorage.setItem(progressKey(), JSON.stringify(all)); } catch (e) {}
  }

  function normalizeDeckProgress(p, deck) {
    if (!p || typeof p !== 'object') p = {};
    if (typeof p.mastered !== 'number') {
      p.mastered = (typeof p.cleared === 'number') ? p.cleared * 10 : 0;
    }
    delete p.cleared;
    p.mastered = Math.max(0, Math.min(deck.wordCount, Math.floor(p.mastered)));
    p.round = Number(p.round) === 2 ? 2 : 1;
    var stars = {};
    var src = p.stars && typeof p.stars === 'object' ? p.stars : {};
    Object.keys(src).forEach(function (k) {
      var key = k.indexOf(':') !== -1 ? k : ('10:' + k);
      var v = Math.floor(Number(src[k]) || 0);
      if (/^\d{1,3}:\d{1,4}$/.test(key) && v > 0) stars[key] = Math.min(3, v);
    });
    p.stars = stars;
    return p;
  }

  function deckProgress(deck) {
    var all = loadProgress();
    var p = normalizeDeckProgress(all[deck.id], deck);
    all[deck.id] = p;
    saveAllProgress(all);
    return p;
  }
  /* 轮次：显式标记为第二轮，或第一遍已全部掌握时自动进入第二轮 */
  function roundOf(deck, p) {
    return (p.round === 2 || (deck.wordCount > 0 && p.mastered >= deck.wordCount)) ? 2 : 1;
  }
  function saveDeckProgress(deck, p) {
    var all = loadProgress();
    all[deck.id] = normalizeDeckProgress(p, deck);
    saveAllProgress(all);
    setProgressDirty(true);
    setSyncState('pending');
    /* 通关结果立即上传，且所有背词 PUT 均启用 keepalive，避免移动端切后台丢失。 */
    pushProgressSoon(true);
  }

  /* ---------------- 云端同步（仅本人） ---------------- */
  var lastPullAt = 0;
  var pulling = null;
  var pushing = false;
  var pushingContext = null;
  var pushPending = false;
  var progressDirty = readPendingProgress();
  var pushTimer = null;
  var syncStatus = 'idle';

  function canSync() {
    var FN = window.FNCommunity;
    return !!(FN && typeof FN.isLoggedIn === 'function' && FN.isLoggedIn() &&
      typeof FN.getVocabState === 'function' && typeof FN.saveVocabState === 'function');
  }
  function syncContext() {
    return window.FNCommunity.getSyncContext ? window.FNCommunity.getSyncContext() : null;
  }
  function validContext(ctx) {
    var FN = window.FNCommunity;
    return !!ctx && (!FN.isSyncContext || FN.isSyncContext(ctx));
  }
  function setSyncState(next) {
    syncStatus = next || syncStatus;
    var el = lastView && lastView.querySelector ? lastView.querySelector('#vocabSyncStatus') : null;
    if (!el) return;
    var state = canSync() ? syncStatus : 'guest';
    el.className = 'vocab-sync-status ' + state;
    el.textContent = t('vocab.sync' + state.charAt(0).toUpperCase() + state.slice(1));
  }

  function sanitizeForSync(raw) {
    var out = {};
    DECKS.forEach(function (d) {
      var p = raw && raw[d.id];
      if (!p || typeof p !== 'object') return;
      var mastered = Math.max(0, Math.min(d.wordCount, Math.floor(Number(p.mastered) || 0)));
      var stars = {};
      var src = p.stars && typeof p.stars === 'object' ? p.stars : {};
      Object.keys(src).forEach(function (k) {
        var v = Math.floor(Number(src[k]) || 0);
        if (!/^\d{1,3}:\d{1,4}$/.test(k) || v <= 0) return;
        stars[k] = Math.min(3, v);
      });
      out[d.id] = { mastered: mastered, stars: stars, round: Number(p.round) === 2 ? 2 : 1 };
    });
    return out;
  }

  function mergeProgress(a, b) {
    var out = {};
    DECKS.forEach(function (d) {
      var A = a && a[d.id];
      var B = b && b[d.id];
      if (!A && !B) return;
      var stars = {};
      var sa = (A && A.stars) || {};
      var sb = (B && B.stars) || {};
      Object.keys(sa).concat(Object.keys(sb)).forEach(function (k) {
        var v = Math.max(Number(sa[k]) || 0, Number(sb[k]) || 0);
        if (v > 0) stars[k] = Math.min(3, v);
      });
      out[d.id] = {
        mastered: Math.min(d.wordCount, Math.max((A && A.mastered) || 0, (B && B.mastered) || 0)),
        stars: stars,
        round: Math.max((A && A.round) || 1, (B && B.round) || 1) === 2 ? 2 : 1
      };
    });
    return out;
  }

  function applyMerged(remote) {
    var local = sanitizeForSync(loadProgress());
    var remoteSafe = sanitizeForSync(remote);
    var merged = mergeProgress(local, remoteSafe);
    if (JSON.stringify(merged) !== JSON.stringify(local)) {
      saveAllProgress(merged);
      refreshCurrent();
    }
    setProgressDirty(JSON.stringify(merged) !== JSON.stringify(remoteSafe));
    return merged;
  }

  function pullProgress() {
    if (!canSync()) return Promise.resolve(false);
    if (pulling) return pulling;
    var ctx = syncContext();
    if (!progressDirty) setSyncState('idle');
    var task = window.FNCommunity.getVocabState().then(function (remote) {
      if (!validContext(ctx)) return false;
      applyMerged(remote);
      if (progressDirty) pushProgressSoon(true);
      else setSyncState('success');
      return true;
    }).catch(function () {
      if (validContext(ctx)) setSyncState('error');
      return false;
    }).then(function (ok) {
      if (pulling === task) pulling = null;
      return ok;
    });
    pulling = task;
    return task;
  }

  function pushProgressSoon(immediate) {
    if (!canSync()) return;
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    function run() {
      if (pushing) { pushPending = true; return; }
      var ctx = syncContext();
      var snapshot = sanitizeForSync(loadProgress());
      pushing = true;
      pushingContext = ctx;
      setSyncState('pending');
      window.FNCommunity.saveVocabState(snapshot).then(function (res) {
        if (!validContext(ctx) || pushingContext !== ctx) return;
        if (res && res.merged) {
          applyMerged(res.merged);
        } else {
          setProgressDirty(JSON.stringify(sanitizeForSync(loadProgress())) !== JSON.stringify(snapshot));
        }
        pushing = false;
        pushingContext = null;
        if (pushPending || progressDirty) {
          pushPending = false;
          pushProgressSoon(true);
        } else {
          setSyncState('success');
        }
      }).catch(function () {
        if (!validContext(ctx) || pushingContext !== ctx) return;
        setProgressDirty(true);
        pushing = false;
        pushingContext = null;
        setSyncState('error');
      });
    }
    if (immediate) run(); else pushTimer = setTimeout(run, 600);
  }

  function flushProgress() {
    if (!canSync() || pushing) return;
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    if (progressDirty) pushProgressSoon(true);
  }

  function maybePull() {
    if (!canSync()) return;
    if (Date.now() - lastPullAt < 20000) return;
    lastPullAt = Date.now();
    pullProgress();
  }

  var lastView = null;
  function refreshCurrent() {
    if (!lastView || !document.body.contains(lastView)) return;
    var h = location.hash.replace(/^#/, '');
    if (!/^\/vocab(\/|$)/.test(h)) return;
    var seg = h.replace(/^\/vocab\/?/, '').split('?')[0].split('/');
    if (seg[1]) return;
    var y = window.scrollY || 0;
    mount(lastView, h);
    if (window.scrollTo) window.scrollTo(0, y);
  }

  function renderIcons(view) {
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: view }); } catch (e) {}
    }
  }
  function hashOf(p) { return '#/vocab' + (p || ''); }

  var toastTimer = null;
  function showVocabToast(msg) {
    if (!document.body) return;
    var el = document.getElementById('vocabToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vocabToast';
      el.className = 'vocab-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function starText(n) {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆';
    return s;
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function remainingDays(deck) {
    var p = deckProgress(deck);
    var left = Math.max(0, deck.wordCount - p.mastered);
    return Math.ceil(left / deckSize(deck));
  }

  function calendarHtml(days, totalLevels, done) {
    return '<div class="vocab-cal">' +
      '<i data-lucide="calendar-days"></i>' +
      '<span class="vc-body">' +
      '<b>' + t(done ? 'vocab.calendarDone' : 'vocab.calendarDays', { n: days }) + '</b>' +
      '<em>' + t('vocab.calendarSub', { n: totalLevels }) + '</em>' +
      '</span></div>';
  }

  /* ---------------- 词库首页 ---------------- */
  function renderHome(view) {
    var totalWords = 0, totalMastered = 0, totalLevels = 0, totalDays = 0;

    var cards = DECKS.map(function (d) {
      var p = deckProgress(d);
      var size = deckSize(d);
      var levels = Math.ceil(d.wordCount / size);
      var days = Math.ceil(Math.max(0, d.wordCount - p.mastered) / size);
      totalWords += d.wordCount;
      totalMastered += p.mastered;
      totalLevels += levels;
      totalDays += days;
      var pct = d.wordCount ? Math.round(p.mastered * 100 / d.wordCount) : 0;
      return '<a class="vdeck vdeck-' + d.id + '" href="' + hashOf('/' + d.id) + '">' +
        '<span class="vdeck-ic"><i data-lucide="' + d.icon + '"></i></span>' +
        '<span class="vdeck-main">' +
        '<b>' + esc(t(d.nameKey)) + '</b>' +
        '<em>' + esc(t(d.descKey)) + '</em>' +
        '<span class="vdeck-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="vdeck-meta">' + (roundOf(d, p) === 2 ? '<b class="vdeck-round">' + esc(t('vocab.round2')) + '</b>' : '') +
        t('vocab.learned', { n: p.mastered }) + ' · ' + t('vocab.perLevelShort', { n: size }) + ' · ' + t('vocab.daysLeft', { n: days }) + '</span>' +
        '</span>' +
        '<span class="vdeck-go">' + esc(roundOf(d, p) === 2 ? t('vocab.round2Start') : (p.mastered > 0 ? t('vocab.continue') : t('vocab.start'))) + ' →</span>' +
        '</a>';
    }).join('');

    var allDone = totalMastered >= totalWords;

    view.innerHTML = '<div class="vocab-page">' +
      '<header class="vocab-head">' +
      '<h1><i data-lucide="book-audio"></i>' + t('vocab.title') + '</h1>' +
      '<p>' + t('vocab.sub') + '</p>' +
      calendarHtml(totalDays, totalLevels, allDone) +
      '<div class="vocab-overall">' +
      '<span>' + t('vocab.overall') + '</span>' +
      '<b>' + totalMastered + ' / ' + totalWords + '</b>' +
      '<span>' + t('vocab.learned', { n: totalMastered }) + '</span>' +
      '</div>' +
      '<div class="vocab-sync-status" id="vocabSyncStatus" role="status"></div>' +
      '</header>' +
      '<div class="vocab-decks">' + cards + '</div>' +
      '<a class="vocab-overview-entry" href="' + hashOf('/overview') + '">' +
      '<span class="voe-ic"><i data-lucide="layers"></i></span>' +
      '<span class="voe-main"><b>' + t('vocab.overview') + '</b><em>' + t('vocab.overviewDesc') + '</em></span>' +
      '<span class="voe-go">' + t('vocab.viewAllWords') + ' →</span>' +
      '</a>' +
      '<div class="vocab-tip"><i data-lucide="info"></i><span>' + t('vocab.tip') + '</span></div>' +
      '</div>';

    renderIcons(view);
    setSyncState(syncStatus);
    document.title = t('vocab.title') + ' · ' + t('topbar.brand');
    if (window.scrollTo) window.scrollTo(0, 0);
  }

  /* ---------------- 关卡列表 ---------------- */
  function renderDeck(view, deck, query) {
    var size = deckSize(deck);
    var total = Math.ceil(deck.wordCount / size);
    var p = deckProgress(deck);
    var completed = Math.min(Math.floor(p.mastered / size), total);
    var pages = Math.max(1, Math.ceil(total / 40));
    var page = 1;
    var qm = /(?:^|&)page=(\d+)/.exec(query || '');
    if (qm) page = Math.max(1, Math.min(pages, parseInt(qm[1], 10) || 1));
    var startLv = (page - 1) * 40 + 1;
    var endLv = Math.min(total, page * 40);
    var days = Math.ceil(Math.max(0, deck.wordCount - p.mastered) / size);
    var allClear = p.mastered >= deck.wordCount;
    var round = roundOf(deck, p);

    var cells = '';
    for (var lv = startLv; lv <= endLv; lv++) {
      var locked = round === 2 ? false : lv > completed + 1;
      var stars = Number(p.stars[size + ':' + lv]) || 0;
      if (locked) {
        cells += '<span class="vlevel locked" title="' + esc(t('vocab.locked')) + '">' +
          '<i data-lucide="lock"></i><b>' + lv + '</b></span>';
      } else {
        cells += '<a class="vlevel' + (lv <= completed ? ' done' : '') + '" href="' + hashOf('/' + deck.id + '/' + lv) + '">' +
          '<b>' + lv + '</b><span class="vlevel-stars">' + starText(lv <= completed ? stars : 0) + '</span></a>';
      }
    }

    var nextLv = Math.min(completed + 1, total);
    var pct = deck.wordCount ? Math.round(p.mastered * 100 / deck.wordCount) : 0;
    var sizeOpts = SIZES.map(function (n) {
      return '<option value="' + n + '"' + (n === size ? ' selected' : '') + '>' + n + '</option>';
    }).join('');

    view.innerHTML = '<div class="vocab-page">' +
      '<a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('') + '">← ' + t('vocab.backDecks') + '</a>' +
      '<header class="vocab-head vd-head">' +
      '<h1>' + esc(t(deck.nameKey)) + '</h1>' +
      '<p>' + esc(t(deck.descKey)) + ' · ' + t('vocab.wordCount', { n: deck.wordCount }) + '</p>' +
      calendarHtml(days, total, allClear) +
      '<div class="vd-progress"><span class="vd-bar"><i style="width:' + pct + '%"></i></span>' +
      '<em>' + (round === 2 ? t('vocab.round2Line') : t('vocab.progressLine', { a: completed, b: total })) + '</em></div>' +
      '<div class="vd-actions">' +
      (round === 2
        ? '<a class="btn primary" href="' + hashOf('/' + deck.id + '/1') + '">' +
          '<i data-lucide="rotate-cw"></i>' + t('vocab.round2Start') + '</a>'
        : (allClear
          ? '<span class="btn ghost vd-done">' + t('vocab.allClear') + '</span>'
          : '<a class="btn primary" href="' + hashOf('/' + deck.id + '/' + nextLv) + '">' +
            '<i data-lucide="play"></i>' + t(completed ? 'vocab.continue' : 'vocab.start') + '</a>')) +
      '<span class="vd-size">' + t('vocab.perLevel') +
      '<select id="vdSize" aria-label="' + esc(t('vocab.perLevel')) + '">' + sizeOpts + '</select>' +
      t('vocab.wordsUnit') + '</span>' +
      '</div>' +
      '</header>' +
      '<div class="vd-unit">' + t('vocab.unitOf', { n: page, m: pages }) + '</div>' +
      '<div class="vocab-levels">' + cells + '</div>' +
      '<div class="vd-pager">' +
      (page > 1 ? '<a class="btn ghost sm" href="' + hashOf('/' + deck.id + '?page=' + (page - 1)) + '">← ' + t('vocab.prevUnit') + '</a>' : '<span></span>') +
      (page < pages ? '<a class="btn ghost sm" href="' + hashOf('/' + deck.id + '?page=' + (page + 1)) + '">' + t('vocab.nextUnit') + ' →</a>' : '<span></span>') +
      '</div>' +
      '<div class="vocab-tip"><i data-lucide="info"></i><span>' + t('vocab.tip') + '</span></div>' +
      '</div>';

    renderIcons(view);
    document.title = t(deck.nameKey) + ' · ' + t('vocab.title');
    if (window.scrollTo) window.scrollTo(0, 0);

    var sel = view.querySelector('#vdSize');
    if (sel) sel.addEventListener('change', function () {
      var y = window.scrollY || 0;
      setDeckSize(deck, Number(sel.value));
      renderDeck(view, deck, query);
      if (window.scrollTo) window.scrollTo(0, y);
    });
  }

  /* ---------------- 单词词库总览 ---------------- */
  var OV_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var OV_STATUS = {
    all: 'vocab.filterAll',
    learned: 'vocab.statusLearned',
    familiar: 'vocab.statusFamiliar',
    new: 'vocab.statusNew'
  };

  /* 按块加载一个词库的全部单词（并发 4 块），加载完成后缓存 */
  function loadDeckWords(deck, onProgress) {
    if (overviewCache[deck.id]) return Promise.resolve(overviewCache[deck.id]);
    if (overviewPromise[deck.id]) return overviewPromise[deck.id];
    var totalChunks = Number((META[deck.id] || {}).chunks) || Math.ceil(deck.wordCount / CHUNK_SIZE);
    var parts = new Array(totalChunks);
    var next = 0;
    var done = 0;

    function run() {
      if (next >= totalChunks) return Promise.resolve();
      var i = next++;
      return loadChunk(deck, i + 1).then(function (words) {
        parts[i] = words;
        done++;
        if (onProgress) onProgress(done, totalChunks);
        return run();
      });
    }

    var jobs = [];
    for (var k = 0; k < 4; k++) jobs.push(run());
    var p = Promise.all(jobs).then(function () {
      var all = [];
      parts.forEach(function (arr) { if (arr) all = all.concat(arr); });
      overviewCache[deck.id] = all;
      overviewPromise[deck.id] = null;
      return all;
    }).catch(function (e) {
      overviewPromise[deck.id] = null;
      throw e;
    });
    overviewPromise[deck.id] = p;
    return p;
  }

  function renderOverview(view, deckId) {
    var deck = findDeck(deckId) || DECKS[0];
    var state = overviewState[deck.id] || (overviewState[deck.id] = { status: 'all', q: '', open: {} });
    if (!state.open || typeof state.open !== 'object') state.open = {};
    var words = overviewCache[deck.id] || null;
    var famList = familiarList(deck.id);
    var mastered = deckProgress(deck).mastered;

    var tabs = DECKS.map(function (d) {
      return '<a class="vo-tab' + (d.id === deck.id ? ' on' : '') + '" href="' + hashOf('/overview/' + d.id) + '">' +
        esc(t(d.nameKey)) + '<span>' + d.wordCount + '</span></a>';
    }).join('');

    view.innerHTML = '<div class="vocab-page vo-page">' +
      '<a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('') + '">← ' + t('vocab.backDecks') + '</a>' +
      '<header class="vocab-head vo-head">' +
      '<h1><i data-lucide="layers"></i>' + t('vocab.overview') + '</h1>' +
      '<p>' + t('vocab.overviewDesc') + '</p>' +
      '</header>' +
      '<div class="vo-tabs">' + tabs + '</div>' +
      '<div class="vo-stats" id="voStats"></div>' +
      '<div class="vo-tools">' +
      '<label class="vo-search"><i data-lucide="search"></i>' +
      '<input id="voSearch" type="search" autocomplete="off" placeholder="' + esc(t('vocab.searchWord')) + '" value="' + esc(state.q) + '">' +
      '</label>' +
      '<div class="vo-filters" id="voFilters"></div>' +
      '</div>' +
      '<div class="vo-az-index" id="voAzIndex" role="group" aria-label="' + esc(t('vocab.azIndexLabel')) + '"></div>' +
      '<div class="vo-list vo-az-list" id="voList"></div>' +
      '<div class="vo-pager" id="voPager"></div>' +
      '</div>';

    renderIcons(view);
    document.title = t('vocab.overview') + ' · ' + t('vocab.title');
    if (window.scrollTo) window.scrollTo(0, 0);

    var statsEl = view.querySelector('#voStats');
    var filtersEl = view.querySelector('#voFilters');
    var azIndexEl = view.querySelector('#voAzIndex');
    var listEl = view.querySelector('#voList');
    var pagerEl = view.querySelector('#voPager');

    function statusOf(w, i) {
      return deckStatus(deck, w.w, i, mastered);
    }
    /* 把旧版熟悉标记与按位置推断的“已学习”补写进全局状态库，供其他词库去重。
       熟悉优先，不能被位置推断覆盖。 */
    function backfillLearned() {
      if (!words) return;
      var map = loadWordStatus();
      var legacyFam = familiarList(deck.id);
      var changed = false;
      words.forEach(function (w, i) {
        var k = wordKey(w.w);
        if (!k || map[k]) return;
        if (legacyFam.indexOf(w.w) !== -1) {
          map[k] = { s: 'familiar', t: Date.now() };
          changed = true;
        } else if (i < mastered) {
          map[k] = { s: 'learned', t: Date.now() };
          changed = true;
        }
      });
      if (changed) saveWordStatus(map);
    }

    function counts() {
      var c = { all: words ? words.length : deck.wordCount, learned: 0, familiar: 0, 'new': 0 };
      if (!words) {
        var f = Math.min(famList.length, mastered);
        c.familiar = f;
        c.learned = Math.max(0, mastered - f);
        c['new'] = Math.max(0, deck.wordCount - mastered);
        return c;
      }
      words.forEach(function (w, i) {
        var st = statusOf(w, i);
        c[st]++;
      });
      return c;
    }

    function filtered() {
      if (!words) return [];
      var q = state.q.trim().toLowerCase();
      var out = [];
      words.forEach(function (w, i) {
        var st = statusOf(w, i);
        if (state.status !== 'all' && st !== state.status) return;
        if (q && String(w.w).toLowerCase().indexOf(q) === -1 && String(w.m).toLowerCase().indexOf(q) === -1) return;
        out.push({ w: w, i: i, st: st });
      });
      return out;
    }

    function letterOf(word) {
      var ch = String(word || '').trim().charAt(0).toUpperCase();
      return /^[A-Z]$/.test(ch) ? ch : '#';
    }
    function grouped(rows) {
      var map = {};
      rows.forEach(function (row) {
        var letter = letterOf(row.w.w);
        (map[letter] || (map[letter] = [])).push(row);
      });
      return Object.keys(map).sort(function (a, b) {
        if (a === '#') return 1;
        if (b === '#') return -1;
        return a.localeCompare(b);
      }).map(function (letter) {
        map[letter].sort(function (a, b) {
          return String(a.w.w).toLowerCase().localeCompare(String(b.w.w).toLowerCase(), 'en');
        });
        return { letter: letter, rows: map[letter] };
      });
    }
    function wordRow(row) {
      return '<div class="vo-row">' +
        '<span class="vo-idx">' + (row.i + 1) + '</span>' +
        '<span class="vo-main">' +
        '<span class="vo-word">' + esc(row.w.w) + '</span>' +
        (row.w.p ? '<span class="vo-phon">/' + esc(row.w.p) + '/</span>' : '') +
        '<span class="vo-meaning">' + esc(row.w.m) + '</span>' +
        '</span>' +
        '<span class="vo-badge ' + row.st + '">' + t(OV_STATUS[row.st]) + '</span>' +
        (row.st === 'new' ? '' : '<button type="button" class="vo-reset" data-vo-reset="' + esc(row.w.w) + '">' +
          t('vocab.relearn') + '</button>') +
        '</div>';
    }

    function paint() {
      var c = counts();
      statsEl.innerHTML = ['all', 'learned', 'familiar', 'new'].map(function (key) {
        return '<button type="button" class="vo-stat' + (state.status === key ? ' on' : '') + '" data-vo-status="' + key + '">' +
          '<em>' + (key === 'all' ? t('vocab.totalWords') : t(OV_STATUS[key])) + '</em>' +
          '<b>' + c[key] + '</b></button>';
      }).join('');

      filtersEl.innerHTML = ['all', 'learned', 'familiar', 'new'].map(function (key) {
        return '<button type="button" class="vo-chip' + (state.status === key ? ' on' : '') + '" data-vo-status="' + key + '">' +
          t(OV_STATUS[key]) + ' · ' + c[key] + '</button>';
      }).join('');

      if (!words) {
        azIndexEl.innerHTML = '';
        listEl.innerHTML = '<div class="vo-loading"><span class="vo-spinner"></span>' +
          '<p>' + t('vocab.loadingWords') + '</p><em id="voProg">0 / 0</em></div>';
        pagerEl.innerHTML = '';
        return;
      }

      var arr = filtered();
      var groups = grouped(arr);
      var byLetter = {};
      groups.forEach(function (g) { byLetter[g.letter] = g; });
      var indexLetters = OV_LETTERS.concat(byLetter['#'] ? ['#'] : []);
      azIndexEl.innerHTML = indexLetters.map(function (letter) {
        var group = byLetter[letter];
        var open = !!(group && state.open[letter]);
        return '<button type="button" class="vo-az-key' + (open ? ' on' : '') + '" data-vo-letter="' + letter + '"' +
          (group ? '' : ' disabled') + ' aria-expanded="' + open + '" aria-controls="vo-group-' + letter + '"' +
          ' title="' + esc(t(open ? 'vocab.collapse' : 'vocab.expand')) + '">' + letter + '</button>';
      }).join('');

      if (!groups.length) {
        listEl.innerHTML = '<div class="vo-empty">' + t('vocab.noWords') + '</div>';
        pagerEl.innerHTML = '<span>' + t('vocab.totalCount', { n: 0 }) + '</span>';
        return;
      }

      listEl.innerHTML = groups.map(function (group) {
        var letter = group.letter;
        var open = !!state.open[letter];
        return '<section class="vo-az-group" data-vo-section="' + letter + '">' +
          '<button type="button" class="vo-az-toggle" data-vo-letter="' + letter + '" aria-expanded="' + open + '" aria-controls="vo-group-' + letter + '">' +
          '<span class="vo-az-letter">' + letter + '</span>' +
          '<span class="vo-az-count">' + t('vocab.wordCount', { n: group.rows.length }) + '</span>' +
          '<span class="vo-az-action">' + t(open ? 'vocab.collapse' : 'vocab.expand') + '</span>' +
          '<i data-lucide="' + (open ? 'chevron-up' : 'chevron-down') + '"></i></button>' +
          '<div class="vo-az-words" id="vo-group-' + letter + '"' + (open ? '' : ' hidden') + '>' +
          (open ? group.rows.map(wordRow).join('') : '') +
          '</div></section>';
      }).join('');
      pagerEl.innerHTML = '<span>' + t('vocab.totalCount', { n: arr.length }) + ' · ' + t('vocab.azHint') + '</span>';
      renderIcons(view);
    }

    function setStatus(key) {
      state.status = key;
      paint();
    }

    statsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-vo-status]');
      if (btn) setStatus(btn.getAttribute('data-vo-status'));
    });
    filtersEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-vo-status]');
      if (btn) setStatus(btn.getAttribute('data-vo-status'));
    });
    function onLetterClick(e) {
      var btn = e.target.closest('[data-vo-letter]');
      if (!btn || btn.disabled) return;
      var letter = btn.getAttribute('data-vo-letter');
      state.open[letter] = !state.open[letter];
      var opening = !!state.open[letter];
      paint();
      if (opening) {
        var section = listEl.querySelector('[data-vo-section="' + letter + '"]');
        if (section && typeof section.scrollIntoView === 'function') section.scrollIntoView({ block: 'start' });
      }
    }
    azIndexEl.addEventListener('click', onLetterClick);
    listEl.addEventListener('click', onLetterClick);
    /* 重新学习：重置为未学习，并加入待背诵队列（跨词库生效） */
    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-vo-reset]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var word = btn.getAttribute('data-vo-reset');
      if (!word) return;
      setFamiliar(deck.id, word, false);
      setWordStatus(word, 'new');
      paint();
      showVocabToast(t('vocab.relearnDone', { w: word }));
    });

    var search = view.querySelector('#voSearch');
    var timer = null;
    search.addEventListener('input', function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = search.value;
        paint();
      }, 160);
    });

    paint();

    if (!words) {
      loadDeckWords(deck, function (done, total) {
        var el = view.querySelector('#voProg');
        if (el) el.textContent = done + ' / ' + total;
      }).then(function (all) {
        words = all;
        backfillLearned();
        paint();
      }).catch(function () {
        listEl.innerHTML = '<div class="vo-empty">' + t('vocab.loadFail') +
          '<div style="margin-top:12px"><button type="button" class="btn ghost sm" id="voRetry">' + t('vocab.retryLoad') + '</button></div></div>';
        var retry = view.querySelector('#voRetry');
        if (retry) retry.addEventListener('click', function () { renderOverview(view, deck.id); });
      });
    }
  }

  /* ---------------- 答题 ---------------- */
  var quiz = null;

  function buildQuestion(item, pool) {
    var opts = [item.m];
    var guard = 0;
    while (opts.length < 4 && guard < 300) {
      guard++;
      var cand = pool[Math.floor(Math.random() * pool.length)];
      if (!cand || cand.m === item.m) continue;
      if (opts.indexOf(cand.m) !== -1) continue;
      opts.push(cand.m);
    }
    shuffle(opts);
    return { item: item, opts: opts, correct: opts.indexOf(item.m), audioPlayed: false };
  }

  /* ---------------- 单词语音：第一阶段先听完再选择 ---------------- */
  var speechToken = 0;
  var speechTimer = null;
  var currentUtterance = null;
  var currentAudio = null;
  var cachedVoice = null;

  function selectEnglishVoice() {
    var synth = window.speechSynthesis;
    if (!synth || typeof synth.getVoices !== 'function') return null;
    var voices = [];
    try { voices = synth.getVoices() || []; } catch (e) {}
    var english = voices.filter(function (v) { return /^en(?:[-_]|$)/i.test(v.lang || ''); });
    function find(local, exact) {
      for (var i = 0; i < english.length; i++) {
        var v = english[i];
        if (local && !v.localService) continue;
        if (exact && !/^en[-_]US$/i.test(v.lang || '')) continue;
        return v;
      }
      return null;
    }
    cachedVoice = find(true, true) || find(false, true) || find(true, false) || english[0] || null;
    return cachedVoice;
  }
  if (window.speechSynthesis) {
    selectEnglishVoice();
    var onVoicesChanged = function () { cachedVoice = null; selectEnglishVoice(); };
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    } else {
      window.speechSynthesis.onvoiceschanged = onVoicesChanged;
    }
  }

  function clearAudioAttempts() {
    if (speechTimer) { clearTimeout(speechTimer); speechTimer = null; }
    if (currentUtterance) {
      currentUtterance.onstart = null;
      currentUtterance.onend = null;
      currentUtterance.onerror = null;
      currentUtterance = null;
    }
    if (currentAudio) {
      currentAudio.onplaying = null;
      currentAudio.onended = null;
      currentAudio.onerror = null;
      try { currentAudio.pause(); } catch (e) {}
      currentAudio = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e2) {}
  }
  function stopWordAudio() {
    speechToken++;
    clearAudioAttempts();
  }

  function setAudioStatus(view, key, status) {
    var label = view.querySelector('#vqAudioStatus');
    if (label) {
      label.textContent = key ? t(key) : '';
      label.className = 'vq-audio-status' + (status ? ' ' + status : '');
    }
    var btn = view.querySelector('#vqSpeak');
    if (btn) {
      btn.classList.toggle('playing', status === 'playing');
      btn.setAttribute('aria-label', t(status === 'done' ? 'vocab.replayWord' : 'vocab.playWord'));
    }
  }

  function setAudioContinue(view, show) {
    var btn = view.querySelector('#vqAudioContinue');
    if (btn) btn.hidden = !show;
  }

  function syncOptionLock(view, q) {
    view.querySelectorAll('.vq-opt').forEach(function (btn) {
      btn.disabled = !!(quiz.revealed || !q.audioPlayed);
      btn.classList.toggle('audio-waiting', !quiz.revealed && !q.audioPlayed);
    });
  }

  function showAudioRetry(view, q, token, unavailable) {
    if (token !== speechToken || !quiz || quiz.q !== q || q.audioPlayed) return;
    clearAudioAttempts();
    setAudioStatus(view, unavailable ? 'vocab.audioUnavailable' : 'vocab.playWordFirst', 'waiting');
    setAudioContinue(view, true);
  }

  function finishWordAudio(view, q, token) {
    if (token !== speechToken || !quiz || quiz.q !== q) return;
    clearAudioAttempts();
    q.audioPlayed = true;
    syncOptionLock(view, q);
    setAudioContinue(view, false);
    setAudioStatus(view, 'vocab.listenDone', 'done');
  }

  function continueWithoutAudio(view, q) {
    if (!quiz || quiz.q !== q) return;
    stopWordAudio();
    quiz.awaitingAudioStart = false;
    q.audioPlayed = true;
    q.audioSkipped = true;
    var gate = view.querySelector('.vq-start-audio');
    if (gate) gate.remove();
    syncOptionLock(view, q);
    setAudioContinue(view, false);
    setAudioStatus(view, 'vocab.audioSkipped', 'done');
  }

  function playSystemSpeech(view, q, token) {
    if (token !== speechToken || !quiz || quiz.q !== q) return;
    var synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      showAudioRetry(view, q, token, true);
      return;
    }
    setAudioStatus(view, 'vocab.playingWord', 'playing');
    setAudioContinue(view, false);
    syncOptionLock(view, q);
    var utter = new window.SpeechSynthesisUtterance(q.item.w);
    var voice = cachedVoice || selectEnglishVoice();
    if (voice) utter.voice = voice;
    utter.lang = (voice && voice.lang) || 'en-US';
    utter.rate = 0.85;
    utter.pitch = 1;
    currentUtterance = utter;

    utter.onstart = function () {
      if (token !== speechToken || currentUtterance !== utter) return;
      setAudioStatus(view, 'vocab.playingWord', 'playing');
      if (speechTimer) clearTimeout(speechTimer);
      speechTimer = setTimeout(function () { showAudioRetry(view, q, token, false); }, 15000);
    };
    utter.onend = function () {
      if (currentUtterance !== utter) return;
      finishWordAudio(view, q, token);
    };
    utter.onerror = function () {
      if (currentUtterance !== utter) return;
      showAudioRetry(view, q, token, true);
    };

    try {
      if (typeof synth.resume === 'function') synth.resume();
      synth.speak(utter);
      speechTimer = setTimeout(function () { showAudioRetry(view, q, token, false); }, 10000);
    } catch (e) {
      showAudioRetry(view, q, token, true);
    }
  }

  function playWord(view, q, manual) {
    stopWordAudio();
    var token = speechToken;
    if (manual && quiz && quiz.q === q) {
      quiz.awaitingAudioStart = false;
      var gate = view.querySelector('.vq-start-audio');
      if (gate) gate.remove();
    }
    setAudioStatus(view, 'vocab.playingWord', 'playing');
    setAudioContinue(view, false);
    syncOptionLock(view, q);

    /* 移动 WebView 经常没有可用系统语音；MP3 在主手势内直接 play，失败再回退 TTS。 */
    if (typeof window.Audio !== 'function') {
      playSystemSpeech(view, q, token);
      return;
    }
    var audio;
    try { audio = new window.Audio(); } catch (e) {
      playSystemSpeech(view, q, token);
      return;
    }
    currentAudio = audio;
    audio.preload = 'auto';

    function fallbackToSpeech() {
      if (token !== speechToken || currentAudio !== audio) return;
      clearAudioAttempts();
      playSystemSpeech(view, q, token);
    }
    audio.onplaying = function () {
      if (token !== speechToken || currentAudio !== audio) return;
      setAudioStatus(view, 'vocab.playingWord', 'playing');
      if (speechTimer) clearTimeout(speechTimer);
      speechTimer = setTimeout(fallbackToSpeech, 15000);
    };
    audio.onended = function () {
      if (currentAudio !== audio) return;
      finishWordAudio(view, q, token);
    };
    audio.onerror = fallbackToSpeech;

    try {
      audio.src = 'https://dict.youdao.com/dictvoice?audio=' + encodeURIComponent(q.item.w) + '&type=1';
      var pending = audio.play();
      speechTimer = setTimeout(fallbackToSpeech, 8000);
      if (pending && typeof pending.catch === 'function') {
        pending.catch(function (err) {
          if (token !== speechToken || currentAudio !== audio) return;
          if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
            showAudioRetry(view, q, token, false);
          } else {
            fallbackToSpeech();
          }
        });
      }
    } catch (e2) {
      fallbackToSpeech();
    }
  }

  function memoryHtml(item) {
    var hints = item.hints || [];
    var ex = item.examples || [];
    if (!hints.length && !ex.length) return '';
    var html = '<div class="vq-memory">';
    if (hints.length) {
      html += '<div class="vqm-block"><div class="vqm-title"><i data-lucide="lightbulb"></i>' + t('vocab.memoryRoots') + '</div><ul>' +
        hints.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></div>';
    }
    if (ex.length) {
      html += '<div class="vqm-block"><div class="vqm-title"><i data-lucide="quote"></i>' + t('vocab.memoryExamples') + '</div>' +
        ex.map(function (e) {
          return '<p class="vqm-ex"><span class="vqm-en">' + esc(e[0]) + '</span>' +
            (e[1] ? '<span class="vqm-cn">' + esc(e[1]) + '</span>' : '') + '</p>';
        }).join('') + '</div>';
    }
    html += '</div>';
    return html;
  }

  function renderQuestion(view) {
    stopWordAudio();
    var q = quiz.q;
    var waitingStart = !quiz.revealed && !q.audioPlayed && quiz.awaitingAudioStart;
    var item = q.item;
    var letters = ['A', 'B', 'C', 'D'];
    var optsHtml = q.opts.map(function (op, i) {
      var cls = 'vq-opt';
      if (quiz.revealed) {
        if (i === q.correct) cls += ' ok';
        else if (i === quiz.selected) cls += ' bad';
      } else if (!q.audioPlayed) {
        cls += ' audio-waiting';
      }
      return '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (quiz.revealed || !q.audioPlayed ? ' disabled' : '') + '>' +
        '<span class="vq-letter">' + letters[i] + '</span>' +
        '<span class="vq-text">' + esc(op) + '</span></button>';
    }).join('');

    var right = quiz.revealed && quiz.selected === q.correct;
    var feedback = '';
    if (quiz.revealed) {
      feedback = '<div class="vq-feedback ' + (right ? 'ok' : 'bad') + '">' +
        '<b>' + t(right ? 'vocab.correct' : 'vocab.wrong') + '</b>' +
        (!right ? '<span>' + esc(item.m) + '</span>' : '') + '</div>' + memoryHtml(item);
    }

    var last = quiz.idx === quiz.queue.length - 1;
    var totalQ = quiz.queue.length;
    var pct = Math.round((quiz.idx + (quiz.revealed ? 1 : 0)) * 100 / totalQ);

    view.innerHTML = '<div class="vocab-page vq-page">' +
      '<a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + quiz.deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
      '<div class="vq-top">' +
      '<span class="vq-level">' + t('vocab.levelTitle', { n: quiz.level }) +
      (quiz.pass > 1 ? ' · ' + t('vocab.wrongRetry') : '') + '</span>' +
      '<span class="vq-count">' + t('vocab.questionProgress', { i: quiz.idx + 1, n: totalQ }) + '</span>' +
      '</div>' +
      '<div class="vq-progress"><i style="width:' + pct + '%"></i></div>' +
      '<div class="vq-card">' +
      '<div class="vq-wordline">' +
      '<span class="vq-word">' + esc(item.w) + '</span>' +
      '<button type="button" class="vq-audio' + (!quiz.revealed && !q.audioPlayed && !waitingStart ? ' playing' : '') + '" id="vqSpeak"' +
      ' aria-label="' + esc(t(q.audioPlayed ? 'vocab.replayWord' : 'vocab.playWord')) + '" title="' + esc(t(q.audioPlayed ? 'vocab.replayWord' : 'vocab.playWord')) + '">' +
      '<i data-lucide="volume-2"></i></button>' +
      '<button type="button" class="vq-familiar' + (isFamiliar(quiz.deck.id, item.w) ? ' on' : '') + '" id="vqFamiliar">' +
      t('vocab.familiar') + '</button>' +
      '</div>' +
      (item.p ? '<div class="vq-phon">/' + esc(item.p) + '/</div>' : '') +
      '<div class="vq-ask">' + t('vocab.chooseMeaning') + '</div>' +
      '<div class="vq-audio-status' + (!quiz.revealed && !q.audioPlayed ? (waitingStart ? ' waiting' : ' playing') : '') + '" id="vqAudioStatus" role="status" aria-live="polite">' +
      (!quiz.revealed && !q.audioPlayed ? t(waitingStart ? 'vocab.startAudioHint' : 'vocab.playingWord') : '') + '</div>' +
      (waitingStart ? '<div class="vq-start-audio"><button type="button" class="btn primary" id="vqStartAudio"><i data-lucide="volume-2"></i>' + t('vocab.startAudio') + '</button></div>' : '') +
      '<button type="button" class="vq-audio-continue" id="vqAudioContinue" hidden>' + t('vocab.continueNoAudio') + '</button>' +
      '</div>' +
      '<div class="vq-options">' + optsHtml + '</div>' +
      feedback +
      (quiz.revealed
        ? '<div class="vq-actions"><button type="button" class="btn primary" id="vqNext" aria-keyshortcuts="Enter">' +
          t(last ? 'vocab.endPass' : 'vocab.next') + '</button></div>'
        : '') +
      '<div class="vq-keys">' +
      '<span><kbd>A</kbd>–<kbd>D</kbd> ' + esc(t('vocab.keySelect')) + '</span>' +
      '<span class="vq-key-shift"><kbd>' + esc(t('vocab.keyShiftLeft')) + '</kbd> ' + esc(t('vocab.keyAudio')) + '</span>' +
      '<span class="vq-key-shift"><kbd>' + esc(t('vocab.keyShiftRight')) + '</kbd> ' + esc(t('vocab.keyFamiliar')) + '</span>' +
      '<span><kbd>Enter</kbd> ' + esc(t('vocab.keyNext')) + '</span>' +
      '<span><kbd>Esc</kbd> ' + esc(t('vocab.keyBack')) + '</span>' +
      '</div>' +
      '</div>';

    renderIcons(view);

    var speakBtn = view.querySelector('#vqSpeak');
    if (speakBtn) speakBtn.addEventListener('click', function () { playWord(view, q, true); });
    var startAudioBtn = view.querySelector('#vqStartAudio');
    if (startAudioBtn) startAudioBtn.addEventListener('click', function () { playWord(view, q, true); });
    var continueAudioBtn = view.querySelector('#vqAudioContinue');
    if (continueAudioBtn) continueAudioBtn.addEventListener('click', function () { continueWithoutAudio(view, q); });
    if (!quiz.revealed && !q.audioPlayed && !quiz.awaitingAudioStart) playWord(view, q, false);

    /* 已熟悉：标记后立即跳过该词，不用再作答，直接进入下一词 */
    var famBtn = view.querySelector('#vqFamiliar');
    if (famBtn) famBtn.addEventListener('click', function () {
      setFamiliar(quiz.deck.id, item.w, true);
      quiz.passWrong = quiz.passWrong.filter(function (w) { return w.w !== item.w; });
      quiz.queue.splice(quiz.idx, 1);
      quiz.selected = -1;
      quiz.revealed = false;
      if (!quiz.queue.length || quiz.idx >= quiz.queue.length) { endPass(view); return; }
      quiz.q = buildQuestion(quiz.queue[quiz.idx], quiz.pool);
      renderQuestion(view);
    });

    view.querySelectorAll('.vq-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (quiz.revealed || !q.audioPlayed) return;
        quiz.selected = Number(btn.getAttribute('data-opt'));
        quiz.revealed = true;
        if (quiz.selected !== q.correct) {
          quiz.passWrong.push(item);
          quiz.totalWrong++;
          if (quiz.pass === 1) quiz.firstWrong++;
        }
        renderQuestion(view);
      });
    });
    var next = view.querySelector('#vqNext');
    if (next) next.addEventListener('click', function () {
      if (quiz.idx < quiz.queue.length - 1) {
        quiz.idx++;
        quiz.selected = -1;
        quiz.revealed = false;
        quiz.q = buildQuestion(quiz.queue[quiz.idx], quiz.pool);
        renderQuestion(view);
      } else {
        endPass(view);
      }
    });
  }

  function endPass(view) {
    stopWordAudio();
    if (quiz.passWrong.length > 0) {
      renderInterlude(view);
    } else {
      /* 选择题全部答对后，进入拼写巩固；拼写也全对才算通关 */
      startSpelling(view);
    }
  }

  /* ---------------- 拼写巩固（每关选择题结束后） ---------------- */
  function spellingPool() {
    var deckId = quiz.deck ? quiz.deck.id : '';
    return (quiz.words || []).filter(function (w) { return !isFamiliar(deckId, w.w); });
  }

  function startSpelling(view) {
    quiz.spellQueue = shuffle(spellingPool());
    quiz.spellIdx = 0;
    quiz.spellWrong = [];
    quiz.spellChecked = false;
    quiz.spellLastRight = false;
    if (!quiz.spellQueue.length) { renderResult(view); return; }
    renderSpell(view);
  }

  function renderSpell(view) {
    var item = quiz.spellQueue[quiz.spellIdx];
    var total = quiz.spellQueue.length;
    var pct = Math.round((quiz.spellIdx + (quiz.spellChecked ? 1 : 0)) * 100 / total);
    var last = quiz.spellIdx === total - 1;
    var right = quiz.spellChecked && quiz.spellLastRight;
    var feedback = '';
    if (quiz.spellChecked) {
      feedback = '<div class="vq-feedback ' + (right ? 'ok' : 'bad') + '">' +
        '<b>' + t(right ? 'vocab.spellRight' : 'vocab.spellWrong') + '</b>' +
        (right ? '' : '<span>' + t('vocab.spellAnswer') + '：' + esc(item.w) + '</span>') +
        '</div>' + memoryHtml(item);
    }

    view.innerHTML = '<div class="vocab-page vq-page">' +
      '<a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + quiz.deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
      '<div class="vq-top">' +
      '<span class="vq-level">' + t('vocab.levelTitle', { n: quiz.level }) + ' · ' + t('vocab.spellShort') + '</span>' +
      '<span class="vq-count">' + t('vocab.spellProgress', { i: quiz.spellIdx + 1, n: total }) + '</span>' +
      '</div>' +
      '<div class="vq-progress"><i style="width:' + pct + '%"></i></div>' +
      '<div class="vq-card vq-spell-card">' +
      '<div class="vq-spell-head">' +
      '<span class="vq-ask">' + t('vocab.spellAsk') + '</span>' +
      (quiz.spellChecked ? '' : '<button type="button" class="vq-familiar" id="vqSpellFamiliar">' + t('vocab.familiar') + '</button>') +
      '</div>' +
      '<div class="vq-spell-meaning">' + esc(item.m) + '</div>' +
      (item.p ? '<div class="vq-phon">/' + esc(item.p) + '/</div>' : '') +
      '<input id="vqSpellInput" class="vq-spell-input' + (quiz.spellChecked ? (right ? ' ok' : ' bad') : '') + '" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"' +
      ' placeholder="' + esc(t('vocab.spellPlaceholder')) + '"' +
      (quiz.spellChecked ? ' value="' + esc(item.w) + '" disabled' : '') + '>' +
      '</div>' +
      feedback +
      '<div class="vq-actions">' +
      (quiz.spellChecked
        ? '<button type="button" class="btn primary" id="vqSpellNext" aria-keyshortcuts="Enter">' + t(last ? 'vocab.spellFinish' : 'vocab.next') + '</button>'
        : '<button type="button" class="btn primary" id="vqSpellCheck" aria-keyshortcuts="Enter">' + t('vocab.check') + '</button>') +
      '</div>' +
      '<div class="vq-keys">' +
      '<span><kbd>Enter</kbd> ' + esc(t(quiz.spellChecked ? 'vocab.keyNext' : 'vocab.keyCheck')) + '</span>' +
      '<span class="vq-key-shift"><kbd>' + esc(t('vocab.keyShiftRight')) + '</kbd> ' + esc(t('vocab.keyFamiliar')) + '</span>' +
      '<span><kbd>Esc</kbd> ' + esc(t('vocab.keyBack')) + '</span>' +
      '</div></div>';

    renderIcons(view);

    var input = view.querySelector('#vqSpellInput');
    function check() {
      if (quiz.spellChecked) return;
      var val = input ? String(input.value || '').trim().toLowerCase() : '';
      var ok = val !== '' && val === String(item.w).trim().toLowerCase();
      quiz.spellChecked = true;
      quiz.spellLastRight = ok;
      if (!ok) quiz.spellWrong.push(item);
      renderSpell(view);
    }
    var checkBtn = view.querySelector('#vqSpellCheck');
    if (checkBtn) checkBtn.addEventListener('click', check);
    if (input && !quiz.spellChecked) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.repeat && !e.isComposing) { e.preventDefault(); check(); }
      });
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 30);
    }
    var next = view.querySelector('#vqSpellNext');
    if (next) next.addEventListener('click', function () {
      if (quiz.spellIdx < quiz.spellQueue.length - 1) {
        quiz.spellIdx++;
        quiz.spellChecked = false;
        renderSpell(view);
      } else {
        endSpell(view);
      }
    });

    /* 拼写时标记“已熟悉”：立即跳到下一个词，不重复当前词 */
    var famBtn = view.querySelector('#vqSpellFamiliar');
    if (famBtn) famBtn.addEventListener('click', function () {
      setFamiliar(quiz.deck.id, item.w, true);
      quiz.spellWrong = quiz.spellWrong.filter(function (w) { return w.w !== item.w; });
      quiz.spellQueue.splice(quiz.spellIdx, 1);
      quiz.spellChecked = false;
      if (!quiz.spellQueue.length) { endSpell(view); return; }
      if (quiz.spellIdx >= quiz.spellQueue.length) { endSpell(view); return; }
      renderSpell(view);
    });
  }

  function endSpell(view) {
    if (quiz.spellWrong.length === 0) { renderResult(view); return; }
    var n = quiz.spellWrong.length;
    view.innerHTML = '<div class="vocab-page vq-page vq-result">' +
      '<a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + quiz.deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
      '<div class="vq-result-card vq-retry-card">' +
      '<div class="vq-retry-icon"><i data-lucide="spell-check"></i></div>' +
      '<h2>' + t('vocab.spellRetryTitle', { n: n }) + '</h2>' +
      '<p>' + t('vocab.spellRetryHint') + '</p>' +
      '<div class="vq-result-actions">' +
      '<button type="button" class="btn primary" id="vqRetrySpell">' + t('vocab.spellRetryBtn') + '</button>' +
      '</div></div></div>';
    renderIcons(view);
    var btn = view.querySelector('#vqRetrySpell');
    if (btn) btn.addEventListener('click', function () {
      quiz.spellQueue = shuffle(quiz.spellWrong.filter(function (w) { return !isFamiliar(quiz.deck.id, w.w); }));
      quiz.spellWrong = [];
      quiz.spellIdx = 0;
      quiz.spellChecked = false;
      quiz.spellLastRight = false;
      if (!quiz.spellQueue.length) { renderResult(view); return; }
      renderSpell(view);
    });
  }

  function renderInterlude(view) {
    var n = quiz.passWrong.length;
    view.innerHTML = '<div class="vocab-page vq-page vq-result">' +
      '<a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + quiz.deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
      '<div class="vq-result-card vq-retry-card">' +
      '<div class="vq-retry-icon"><i data-lucide="rotate-ccw"></i></div>' +
      '<h2>' + t('vocab.retryTitle', { n: n }) + '</h2>' +
      '<p>' + t('vocab.retryHint') + '</p>' +
      '<div class="vq-result-actions">' +
      '<button type="button" class="btn primary" id="vqRetryWrong">' + t('vocab.retryWrong') + '</button>' +
      '</div></div></div>';
    renderIcons(view);
    var btn = view.querySelector('#vqRetryWrong');
    if (btn) btn.addEventListener('click', function () {
      startPass(view, quiz.passWrong);
    });
  }

  function startPass(view, words) {
    quiz.pass++;
    quiz.queue = shuffle(words.slice());
    quiz.passWrong = [];
    quiz.idx = 0;
    quiz.selected = -1;
    quiz.revealed = false;
    quiz.q = buildQuestion(quiz.queue[0], quiz.pool);
    renderQuestion(view);
  }

  function renderResult(view) {
    var deck = quiz.deck;
    var level = quiz.level;
    var size = quiz.size;
    var total = Math.ceil(deck.wordCount / size);
    var stars = quiz.firstWrong === 0 ? 3 : (quiz.firstWrong <= Math.max(1, Math.ceil(quiz.words.length * 0.2)) ? 2 : 1);

    var p = deckProgress(deck);
    var wasRound2 = roundOf(deck, p) === 2;
    p.mastered = Math.max(p.mastered, Math.min(deck.wordCount, level * size));
    var starKey = size + ':' + level;
    p.stars[starKey] = Math.max(Number(p.stars[starKey]) || 0, stars);
    /* 跨词库去重：本关非熟悉单词统一标记为已背完 */
    markLearned(quiz.words);
    if (p.mastered >= deck.wordCount) p.round = 2;
    saveDeckProgress(deck, p);

    var nowRound2 = roundOf(deck, p) === 2;
    var enteredRound2 = !wasRound2 && nowRound2;
    var hasNext = level < total;
    var primaryAction;
    if (enteredRound2) {
      primaryAction = '<a class="btn primary" href="' + hashOf('/' + deck.id + '/1') + '">' +
        '<i data-lucide="rotate-cw"></i>' + t('vocab.round2Start') + '</a>';
    } else if (hasNext) {
      primaryAction = '<a class="btn primary" href="' + hashOf('/' + deck.id + '/' + (level + 1)) + '">' + t('vocab.nextLevel') + ' →</a>';
    } else {
      primaryAction = '<a class="btn ghost" href="' + hashOf('/' + deck.id) + '">' + t('vocab.backLevels') + '</a>';
    }
    var allDoneText = '';
    if (enteredRound2) allDoneText = '<div class="vq-allclear">' + t('vocab.round2Unlocked') + '</div>';
    else if (!hasNext && nowRound2) allDoneText = '<div class="vq-allclear">' + t('vocab.round2Done') + '</div>';
    else if (!hasNext) allDoneText = '<div class="vq-allclear">' + t('vocab.allClear') + '</div>';

    view.innerHTML = '<div class="vocab-page vq-page vq-result">' +
      '<a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
      '<div class="vq-result-card">' +
      '<div class="vq-result-stars">' + starText(stars) + '</div>' +
      '<h2>' + t('vocab.passed') + '</h2>' +
      '<p>' + t('vocab.allCorrectDone', { n: quiz.words.length }) + '</p>' +
      (enteredRound2 ? '<p class="vq-round2-hint">' + t('vocab.round2Hint') + '</p>' : '') +
      '<div class="vq-star-tip">' + t('vocab.starTip') + '</div>' +
      '<div class="vocab-sync-status" id="vocabSyncStatus" role="status"></div>' +
      '<div class="vq-result-actions">' +
      '<button type="button" class="btn ghost" id="vqRetryLevel">' + t('vocab.retry') + '</button>' +
      primaryAction +
      '</div>' + allDoneText +
      '</div></div>';

    renderIcons(view);
    setSyncState(syncStatus);
    var retry = view.querySelector('#vqRetryLevel');
    if (retry) retry.addEventListener('click', function () {
      var words = quiz.words.slice();
      quiz.pass = 1;
      quiz.firstWrong = 0;
      quiz.totalWrong = 0;
      quiz.passWrong = [];
      quiz.queue = shuffle(words);
      quiz.idx = 0;
      quiz.selected = -1;
      quiz.revealed = false;
      quiz.q = buildQuestion(quiz.queue[0], quiz.pool);
      renderQuestion(view);
    });
  }

  function renderQuiz(view, deck, level, hash) {
    var size = deckSize(deck);
    var total = Math.ceil(deck.wordCount / size);
    if (!level || level < 1 || level > total) { location.hash = hashOf('/' + deck.id); return; }
    var p = deckProgress(deck);
    var completed = Math.floor(p.mastered / size);
    if (roundOf(deck, p) === 1 && level > completed + 1) {
      view.innerHTML = '<div class="vocab-page"><a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
        '<div class="vocab-tip"><i data-lucide="lock"></i><span>' + t('vocab.lockedHint') + '</span></div></div>';
      renderIcons(view);
      return;
    }

    view.innerHTML = '<div class="vocab-page"><div class="vocab-loading">' + t('vocab.loading') + '</div></div>';

    var loadContext = syncContext();
    loadLevelData(deck, level, size).then(function (data) {
      if (!validContext(loadContext) || location.hash.replace(/^#/, '') !== hash) return;
      if (!data.words.length) { location.hash = hashOf('/' + deck.id); return; }
      /* 跨词库去重：已熟悉单词永不推送；第一遍跳过其他词库已背完的单词；
         第二轮仅复习非熟悉单词（已学习 + 被重置为未学习的单词）。 */
      var round = roundOf(deck, p);
      var startIdx = (level - 1) * size;
      var queueWords = queueFor(deck, round, data.words, startIdx, p.mastered);
      if (!queueWords.length) {
        if (round === 1) {
          /* 本关所有单词都已在其他词库掌握：自动完成本关，继续下一关 */
          var nextMastered = Math.max(p.mastered, Math.min(deck.wordCount, level * size));
          if (nextMastered !== p.mastered) {
            p.mastered = nextMastered;
            if (p.mastered >= deck.wordCount) p.round = 2;
            saveDeckProgress(deck, p);
          }
          showVocabToast(t('vocab.autoSkipped'));
          if (level < total) location.hash = hashOf('/' + deck.id + '/' + (level + 1));
          else location.hash = hashOf('/' + deck.id);
          return;
        }
        view.innerHTML = '<div class="vocab-page"><a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
          '<div class="vocab-tip"><i data-lucide="coffee"></i><span>' + t('vocab.round2NoWords') + '</span></div></div>';
        renderIcons(view);
        return;
      }
      quiz = {
        deck: deck, level: level, size: size,
        words: data.words, pool: data.pool,
        pass: 1, queue: shuffle(queueWords), idx: 0,
        firstWrong: 0, totalWrong: 0, passWrong: [],
        selected: -1, revealed: false, awaitingAudioStart: true
      };
      quiz.q = buildQuestion(quiz.queue[0], quiz.pool);
      renderQuestion(view);
    }).catch(function () {
      if (location.hash.replace(/^#/, '') !== hash) return;
      view.innerHTML = '<div class="vocab-page"><a class="vocab-back" aria-keyshortcuts="Escape" href="' + hashOf('/' + deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
        '<div class="vocab-tip error"><i data-lucide="wifi-off"></i><span>' + t('vocab.loadFail') + '</span></div>' +
        '<div class="vd-actions"><button type="button" class="btn primary" id="vocabRetryLoad">' + t('vocab.retryLoad') + '</button></div></div>';
      renderIcons(view);
      var btn = view.querySelector('#vocabRetryLoad');
      if (btn) btn.addEventListener('click', function () { location.reload(); });
    });
  }

  /* ---------------- 入口 ---------------- */
  function mount(view, hash) {
    stopWordAudio();
    lastView = view;
    flushProgress();
    maybePull();
    var rest = String(hash || '').replace(/^\/vocab\/?/, '');
    var query = '';
    var qi = rest.indexOf('?');
    if (qi !== -1) { query = rest.slice(qi + 1); rest = rest.slice(0, qi); }
    var seg = rest ? rest.split('/') : [];
    if (seg[0] === 'overview') { renderOverview(view, seg[1] || ''); return; }
    var deck = findDeck(seg[0] || '');
    var level = seg[1] ? parseInt(seg[1], 10) : 0;

    if (seg[0] && !deck) { location.hash = '#/vocab'; return; }
    if (deck && level > 0) { renderQuiz(view, deck, level, hash); return; }
    if (deck) { renderDeck(view, deck, query); return; }
    renderHome(view);
  }

  /* 回车快捷键：选择题揭晓后下一题；拼写第一次检查、第二次下一题。
     输入框由自己的 keydown 处理，这里跳过，避免同一次回车冒泡后连续前进。 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.repeat || e.isComposing || !quiz || !lastView || !document.body.contains(lastView)) return;
    var target = e.target || {};
    var tag = String(target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable) return;
    if ((tag === 'button' || tag === 'a') && ['vqNext', 'vqSpellCheck', 'vqSpellNext'].indexOf(target.id) === -1) return;
    var action = lastView.querySelector('#vqSpellCheck, #vqSpellNext, #vqNext');
    if (!action) return;
    e.preventDefault();
    action.click();
  });

  /* 答题快捷键：A–D 选择选项，左 Shift 播放发音，右 Shift 标记已熟悉。
     拼写输入框内保留正常打字，只响应右 Shift；左 Shift 不在拼写阶段响应，避免播报答案。 */
  document.addEventListener('keydown', function (e) {
    if (!quiz || !lastView || !document.body.contains(lastView)) return;
    if (e.repeat || e.isComposing) return;
    if (!/^#\/vocab\/[^/]+\/\d+$/.test(location.hash)) return;
    var target = e.target || {};
    if (target.closest && target.closest('[role="dialog"], [aria-modal="true"]')) return;

    if (e.code === 'ShiftRight') {
      var fam = lastView.querySelector('#vqFamiliar, #vqSpellFamiliar');
      if (fam) { e.preventDefault(); fam.click(); }
      return;
    }
    var tag = String(target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable) return;

    if (e.code === 'ShiftLeft') {
      var speak = lastView.querySelector('#vqSpeak');
      if (speak && !quiz.spellQueue) { e.preventDefault(); speak.click(); }
      return;
    }
    if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || quiz.revealed) return;
    var hit = /^Key([A-D])$/.exec(e.code || '');
    if (!hit) return;
    var opt = lastView.querySelector('.vq-opt[data-opt="' + (hit[1].charCodeAt(0) - 65) + '"]');
    if (opt) { e.preventDefault(); opt.click(); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || e.repeat || e.isComposing || e.defaultPrevented) return;
    if (!lastView || !document.body.contains(lastView) || !/^#\/vocab(\/|$)/.test(location.hash)) return;
    var target = e.target;
    if (target && typeof target.closest === 'function' && target.closest('[role="dialog"], [aria-modal="true"], .atd-mask')) return;
    var back = lastView.querySelector('.vocab-back');
    if (!back) return;
    e.preventDefault();
    stopWordAudio();
    back.click();
  });

  window.addEventListener('pagehide', function () {
    stopWordAudio();
    flushProgress();
  });
  window.addEventListener('hashchange', stopWordAudio);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopWordAudio();
      flushProgress();
      return;
    }
    if (quiz && quiz.q && !quiz.revealed && !quiz.q.audioPlayed && lastView && document.body.contains(lastView)) {
      setAudioStatus(lastView, 'vocab.playWordFirst', 'waiting');
      setAudioContinue(lastView, true);
    }
  });

  window.addEventListener('fn-user-sync-refresh', function (e) {
    if (e && e.detail && e.detail.force) lastPullAt = 0;
    flushProgress();
    maybePull();
  });
  window.addEventListener('fn-session-changed', function () {
    legacyMigrationAllowed = false;
    stopWordAudio();
    quiz = null;
    if (lastView && document.body.contains(lastView) && /^#\/vocab(\/|$)/.test(location.hash)) {
      setTimeout(function () { mount(lastView, location.hash.replace(/^#/, '')); }, 0);
    }
  });

  window.FNVocab = {
    mount: mount,
    syncFromRemote: function (force) {
      if (force === false) { maybePull(); return; }
      lastPullAt = 0;
      pullProgress();
    },
    clearCache: function (previousName, removeLocal) {
      legacyMigrationAllowed = false;
      flushProgress();
      stopWordAudio();
      quiz = null;
      lastPullAt = 0;
      pulling = null;
      pushing = false;
      pushingContext = null;
      pushPending = false;
      progressDirty = false;
      syncStatus = 'idle';
      wordStatusCache = null;
      if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
      if (removeLocal && previousName) {
        try { localStorage.removeItem(LS_USER_PREFIX + String(previousName).toLowerCase()); } catch (e) {}
        try { localStorage.removeItem(LS_PENDING_PREFIX + String(previousName).toLowerCase()); } catch (e2) {}
        try { localStorage.removeItem(LS_WORD_STATUS + ':u:' + String(previousName).toLowerCase()); } catch (e3) {}
      }
      progressDirty = readPendingProgress();
    }
  };
})();
