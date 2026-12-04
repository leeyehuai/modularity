/* 背单词闯关模块
 * - 词库：四级 / 六级 / 考研大纲词汇（按需懒加载，不占首页体积）
 * - 玩法：每关 10 词，英译中四选一；答对 6 题通关，按正确数给 1–3 星
 * - 进度：localStorage 本地保存（按设备）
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

  var PER_LEVEL = 10;
  var PASS = 6;
  var PAGE_SIZE = 40;
  var LS_PROGRESS = 'fn-vocab-progress';

  /* 词库元数据：wordCount 与 vocab-data/*.js 保持一致 */
  var DECKS = [
    { id: 'cet4', nameKey: 'vocab.deckCet4', descKey: 'vocab.deckCet4Desc', icon: 'book-open', wordCount: 4540 },
    { id: 'cet6', nameKey: 'vocab.deckCet6', descKey: 'vocab.deckCet6Desc', icon: 'book-marked', wordCount: 5716 },
    { id: 'kaoyan', nameKey: 'vocab.deckKaoyan', descKey: 'vocab.deckKaoyanDesc', icon: 'graduation-cap', wordCount: 5392 }
  ];

  /* 从自身 script 的 ?v= 取版本号，给懒加载词库文件加同样的缓存参数 */
  var VER = (function () {
    try {
      var s = document.currentScript || document.querySelector('script[src*="vocab.js"]');
      var m = s && s.src && s.src.match(/[?&]v=([^&]+)/);
      return m ? m[1] : '';
    } catch (e) { return ''; }
  })();

  var deckCache = {};

  function findDeck(id) {
    for (var i = 0; i < DECKS.length; i++) if (DECKS[i].id === id) return DECKS[i];
    return null;
  }
  function levelTotal(deck) { return Math.ceil(deck.wordCount / PER_LEVEL); }

  /* 数据文件里是 [单词, 音标, 释义] 的紧凑数组，使用时转成对象 */
  function normalizeWords(data) {
    return (data || []).map(function (x) {
      return { w: x[0], p: x[1], m: x[2] };
    });
  }

  function loadDeck(deck) {
    if (deckCache[deck.id]) return Promise.resolve(deckCache[deck.id]);
    return new Promise(function (resolve, reject) {
      var part = window.__VOCAB_PARTS && window.__VOCAB_PARTS[deck.id];
      if (part) {
        deckCache[deck.id] = normalizeWords(part);
        resolve(deckCache[deck.id]);
        return;
      }
      var s = document.createElement('script');
      s.src = 'assets/js/vocab-data/' + deck.id + '.js' + (VER ? ('?v=' + VER) : '');
      s.onload = function () {
        var data = window.__VOCAB_PARTS && window.__VOCAB_PARTS[deck.id];
        if (!data) { reject(new Error('vocab data missing')); return; }
        deckCache[deck.id] = normalizeWords(data);
        resolve(deckCache[deck.id]);
      };
      s.onerror = function () { reject(new Error('vocab data load failed')); };
      document.head.appendChild(s);
    });
  }

  /* ---------------- 进度存储（登录用户按账号隔离） ---------------- */
  var LS_USER_PREFIX = LS_PROGRESS + ':u:';

  function loggedName() {
    var FN = window.FNCommunity;
    if (!FN || typeof FN.isLoggedIn !== 'function' || !FN.isLoggedIn()) return '';
    var n = FN.currentName ? String(FN.currentName() || '') : '';
    return (n && n !== '游客') ? n : '';
  }

  function progressKey() {
    var name = loggedName();
    return name ? (LS_USER_PREFIX + name.toLowerCase()) : LS_PROGRESS;
  }

  /* 登录后首次使用：把旧的匿名进度迁移到当前账号（只迁移一次，避免账号间串数据） */
  function migrateLegacyProgress() {
    var key = progressKey();
    if (key === LS_PROGRESS) return;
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
  function deckProgress(id) {
    var p = loadProgress()[id];
    if (!p || typeof p !== 'object') p = {};
    if (typeof p.cleared !== 'number') p.cleared = 0;
    if (!p.stars || typeof p.stars !== 'object') p.stars = {};
    return p;
  }
  function saveDeckProgress(id, p) {
    var all = loadProgress();
    all[id] = p;
    saveAllProgress(all);
    pushProgressSoon(false);
  }

  /* ---------------- 云端同步（仅当前登录账号自己的进度） ---------------- */
  var lastPullAt = 0;
  var pulling = null;
  var pushing = false;
  var pushPending = false;
  var pushTimer = null;

  function canSync() {
    var FN = window.FNCommunity;
    return !!(FN && typeof FN.isLoggedIn === 'function' && FN.isLoggedIn() &&
      typeof FN.getVocabState === 'function' && typeof FN.saveVocabState === 'function');
  }

  function sanitizeForSync(raw) {
    var out = {};
    DECKS.forEach(function (d) {
      var p = raw && raw[d.id];
      if (!p || typeof p !== 'object') return;
      var total = levelTotal(d);
      var cleared = Math.max(0, Math.min(total, Math.floor(Number(p.cleared) || 0)));
      var stars = {};
      if (p.stars && typeof p.stars === 'object') {
        Object.keys(p.stars).forEach(function (k) {
          var lv = Number(k);
          var s = Math.floor(Number(p.stars[k]) || 0);
          if (!Number.isInteger(lv) || lv < 1 || lv > total || s <= 0) return;
          stars[lv] = Math.min(3, s);
        });
      }
      out[d.id] = { cleared: cleared, stars: stars };
    });
    return out;
  }

  function mergeProgress(a, b) {
    var out = {};
    DECKS.forEach(function (d) {
      var A = a && a[d.id];
      var B = b && b[d.id];
      if (!A && !B) return;
      var cleared = Math.max((A && A.cleared) || 0, (B && B.cleared) || 0);
      var stars = {};
      var sa = (A && A.stars) || {};
      var sb = (B && B.stars) || {};
      Object.keys(sa).concat(Object.keys(sb)).forEach(function (k) {
        var s = Math.max(Number(sa[k]) || 0, Number(sb[k]) || 0);
        if (s > 0) stars[k] = Math.min(3, s);
      });
      out[d.id] = { cleared: Math.min(cleared, levelTotal(d)), stars: stars };
    });
    return out;
  }

  function pullProgress() {
    if (!canSync()) return Promise.resolve();
    if (pulling) return pulling;
    pulling = window.FNCommunity.getVocabState().then(function (remote) {
      var local = sanitizeForSync(loadProgress());
      var remoteSafe = sanitizeForSync(remote);
      var merged = mergeProgress(local, remoteSafe);
      if (JSON.stringify(merged) !== JSON.stringify(local)) {
        saveAllProgress(merged);
        refreshCurrent();
      }
      /* 云端还没有或落后于本地时，把合并后的进度推上去 */
      if (JSON.stringify(merged) !== JSON.stringify(remoteSafe)) {
        pushProgressSoon(true);
      }
    }).catch(function () {
      /* 网络不可用时继续使用本地进度 */
    }).then(function () { pulling = null; });
    return pulling;
  }

  function pushProgressSoon(immediate) {
    if (!canSync()) return;
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    function run() {
      if (pushing) { pushPending = true; return; }
      pushing = true;
      var state = sanitizeForSync(loadProgress());
      window.FNCommunity.saveVocabState(state).catch(function () {
        /* 静默失败，等下次进度变化或登录时再同步 */
      }).then(function () {
        pushing = false;
        if (pushPending) { pushPending = false; pushProgressSoon(true); }
      });
    }
    if (immediate) run(); else pushTimer = setTimeout(run, 600);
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
    if (seg[1]) return; /* 答题过程中不打断 */
    var y = window.scrollY || 0;
    mount(lastView, h);
    /* 合并云端进度后重绘，保持原来的滚动位置 */
    if (window.scrollTo) window.scrollTo(0, y);
  }

  function starsOf(correct) {
    if (correct >= 9) return 3;
    if (correct >= 7) return 2;
    if (correct >= PASS) return 1;
    return 0;
  }
  function starText(n) {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆';
    return s;
  }

  function renderIcons(view) {
    if (window.lucide) {
      try { window.lucide.createIcons({ scope: view }); } catch (e) {}
    }
  }

  function hashOf(path) { return '#/vocab' + (path || ''); }

  /* ---------------- 词库首页 ---------------- */
  function renderHome(view) {
    var all = loadProgress();
    var totalWords = 0, totalLearned = 0, totalLevels = 0, totalCleared = 0;

    var cards = DECKS.map(function (d) {
      var p = all[d.id] || {};
      var cleared = Math.min(Number(p.cleared) || 0, levelTotal(d));
      var learned = Math.min(cleared * PER_LEVEL, d.wordCount);
      totalWords += d.wordCount;
      totalLearned += learned;
      totalLevels += levelTotal(d);
      totalCleared += cleared;
      var pct = d.wordCount ? Math.round(learned * 100 / d.wordCount) : 0;
      var started = cleared > 0;
      return '<a class="vdeck vdeck-' + d.id + '" href="' + hashOf('/' + d.id) + '">' +
        '<span class="vdeck-ic"><i data-lucide="' + d.icon + '"></i></span>' +
        '<span class="vdeck-main">' +
        '<b>' + esc(t(d.nameKey)) + '</b>' +
        '<em>' + esc(t(d.descKey)) + '</em>' +
        '<span class="vdeck-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="vdeck-meta">' + t('vocab.learned', { n: learned }) + ' · ' + t('vocab.levelCount', { n: levelTotal(d) }) + '</span>' +
        '</span>' +
        '<span class="vdeck-go">' + esc(started ? t('vocab.continue') : t('vocab.start')) + ' →</span>' +
        '</a>';
    }).join('');

    view.innerHTML = '<div class="vocab-page">' +
      '<header class="vocab-head">' +
      '<h1><i data-lucide="book-audio"></i>' + t('vocab.title') + '</h1>' +
      '<p>' + t('vocab.sub') + '</p>' +
      '<div class="vocab-overall">' +
      '<span>' + t('vocab.overall') + '</span>' +
      '<b>' + totalCleared + ' / ' + totalLevels + '</b>' +
      '<span>' + t('vocab.learned', { n: totalLearned }) + ' / ' + totalWords + '</span>' +
      '</div>' +
      '</header>' +
      '<div class="vocab-decks">' + cards + '</div>' +
      '<div class="vocab-tip"><i data-lucide="info"></i><span>' + t('vocab.tip') + '</span></div>' +
      '</div>';

    renderIcons(view);
    document.title = t('vocab.title') + ' · ' + t('topbar.brand');
    window.scrollTo ? window.scrollTo(0, 0) : null;
  }

  /* ---------------- 词库关卡页 ---------------- */
  function renderDeck(view, deck, query) {
    var total = levelTotal(deck);
    var p = deckProgress(deck.id);
    var cleared = Math.min(p.cleared, total);
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    var page = 1;
    var qm = /(?:^|&)page=(\d+)/.exec(query || '');
    if (qm) page = Math.max(1, Math.min(pages, parseInt(qm[1], 10) || 1));
    var startLv = (page - 1) * PAGE_SIZE + 1;
    var endLv = Math.min(total, page * PAGE_SIZE);

    var cells = '';
    for (var lv = startLv; lv <= endLv; lv++) {
      var locked = lv > cleared + 1;
      var stars = Number(p.stars[lv]) || 0;
      if (locked) {
        cells += '<span class="vlevel locked" title="' + esc(t('vocab.locked')) + '">' +
          '<i data-lucide="lock"></i><b>' + lv + '</b></span>';
      } else {
        cells += '<a class="vlevel' + (lv <= cleared ? ' done' : '') + '" href="' + hashOf('/' + deck.id + '/' + lv) + '">' +
          '<b>' + lv + '</b><span class="vlevel-stars">' + starText(lv <= cleared ? stars : 0) + '</span></a>';
      }
    }

    var nextLv = Math.min(cleared + 1, total);
    var pct = Math.round(cleared * 100 / total);
    var allClear = cleared >= total;

    view.innerHTML = '<div class="vocab-page">' +
      '<a class="vocab-back" href="' + hashOf('') + '">← ' + t('vocab.backDecks') + '</a>' +
      '<header class="vocab-head vd-head">' +
      '<h1>' + esc(t(deck.nameKey)) + '</h1>' +
      '<p>' + esc(t(deck.descKey)) + ' · ' + t('vocab.wordCount', { n: deck.wordCount }) + '</p>' +
      '<div class="vd-progress"><span class="vd-bar"><i style="width:' + pct + '%"></i></span>' +
      '<em>' + t('vocab.progressLine', { a: cleared, b: total }) + '</em></div>' +
      '<div class="vd-actions">' +
      (allClear
        ? '<span class="btn ghost vd-done">' + t('vocab.allClear') + '</span>'
        : '<a class="btn primary" href="' + hashOf('/' + deck.id + '/' + nextLv) + '">' +
          '<i data-lucide="play"></i>' + t(cleared ? 'vocab.continue' : 'vocab.start') + '</a>') +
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
    window.scrollTo ? window.scrollTo(0, 0) : null;
  }

  /* ---------------- 关卡答题 ---------------- */
  var quiz = null;

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function buildQuestions(words, level) {
    var start = (level - 1) * PER_LEVEL;
    var slice = words.slice(start, start + PER_LEVEL);
    var pool = words;
    return slice.map(function (item) {
      var opts = [item.m];
      var guard = 0;
      while (opts.length < 4 && guard < 120) {
        guard++;
        var cand = pool[Math.floor(Math.random() * pool.length)];
        if (!cand || cand.m === item.m) continue;
        if (opts.indexOf(cand.m) !== -1) continue;
        opts.push(cand.m);
      }
      shuffle(opts);
      return { w: item.w, p: item.p, m: item.m, opts: opts, correct: opts.indexOf(item.m) };
    });
  }

  function renderQuiz(view, deck, level, hash) {
    var total = levelTotal(deck);
    if (!level || level < 1 || level > total) { location.hash = hashOf('/' + deck.id); return; }
    var p = deckProgress(deck.id);
    if (level > p.cleared + 1) {
      view.innerHTML = '<div class="vocab-page"><a class="vocab-back" href="' + hashOf('/' + deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
        '<div class="vocab-tip"><i data-lucide="lock"></i><span>' + t('vocab.lockedHint') + '</span></div></div>';
      renderIcons(view);
      return;
    }

    view.innerHTML = '<div class="vocab-page"><div class="vocab-loading">' + t('vocab.loading') + '</div></div>';

    loadDeck(deck).then(function (words) {
      if (location.hash.replace(/^#/, '') !== hash) return;
      startLevel(view, deck, level, words);
    }).catch(function () {
      if (location.hash.replace(/^#/, '') !== hash) return;
      view.innerHTML = '<div class="vocab-page"><a class="vocab-back" href="' + hashOf('/' + deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
        '<div class="vocab-tip error"><i data-lucide="wifi-off"></i><span>' + t('vocab.loadFail') + '</span></div>' +
        '<div class="vd-actions"><button type="button" class="btn primary" id="vocabRetryLoad">' + t('vocab.retryLoad') + '</button></div></div>';
      renderIcons(view);
      var btn = view.querySelector('#vocabRetryLoad');
      if (btn) btn.addEventListener('click', function () { location.hash = hash; location.reload(); });
    });
  }

  function startLevel(view, deck, level, words) {
    quiz = {
      deck: deck, level: level, words: words,
      qs: buildQuestions(words, level),
      idx: 0, correct: 0, selected: -1, revealed: false
    };
    renderQuestion(view);
  }

  function renderQuestion(view) {
    var q = quiz.qs[quiz.idx];
    var letters = ['A', 'B', 'C', 'D'];
    var optsHtml = q.opts.map(function (op, i) {
      var cls = 'vq-opt';
      if (quiz.revealed) {
        if (i === q.correct) cls += ' ok';
        else if (i === quiz.selected) cls += ' bad';
      }
      return '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (quiz.revealed ? ' disabled' : '') + '>' +
        '<span class="vq-letter">' + letters[i] + '</span>' +
        '<span class="vq-text">' + esc(op) + '</span></button>';
    }).join('');

    var feedback = '';
    if (quiz.revealed) {
      var right = quiz.selected === q.correct;
      feedback = '<div class="vq-feedback ' + (right ? 'ok' : 'bad') + '">' +
        '<b>' + t(right ? 'vocab.correct' : 'vocab.wrong') + '</b>' +
        (!right ? '<span>' + esc(q.m) + '</span>' : '') +
        '</div>';
    }

    var last = quiz.idx === quiz.qs.length - 1;
    var pct = Math.round((quiz.idx + (quiz.revealed ? 1 : 0)) * 100 / quiz.qs.length);

    view.innerHTML = '<div class="vocab-page vq-page">' +
      '<a class="vocab-back" href="' + hashOf('/' + quiz.deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
      '<div class="vq-top">' +
      '<span class="vq-level">' + t('vocab.levelTitle', { n: quiz.level }) + '</span>' +
      '<span class="vq-count">' + t('vocab.questionProgress', { i: quiz.idx + 1, n: quiz.qs.length }) + '</span>' +
      '</div>' +
      '<div class="vq-progress"><i style="width:' + pct + '%"></i></div>' +
      '<div class="vq-card">' +
      '<div class="vq-word">' + esc(q.w) + '</div>' +
      (q.p ? '<div class="vq-phon">/' + esc(q.p) + '/</div>' : '') +
      '<div class="vq-ask">' + t('vocab.chooseMeaning') + '</div>' +
      '</div>' +
      '<div class="vq-options">' + optsHtml + '</div>' +
      feedback +
      (quiz.revealed
        ? '<div class="vq-actions"><button type="button" class="btn primary" id="vqNext">' +
          t(last ? 'vocab.seeResult' : 'vocab.next') + '</button></div>'
        : '') +
      '</div>';

    renderIcons(view);

    view.querySelectorAll('.vq-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (quiz.revealed) return;
        quiz.selected = Number(btn.getAttribute('data-opt'));
        quiz.revealed = true;
        if (quiz.selected === q.correct) quiz.correct++;
        renderQuestion(view);
      });
    });
    var next = view.querySelector('#vqNext');
    if (next) next.addEventListener('click', function () {
      if (quiz.idx < quiz.qs.length - 1) {
        quiz.idx++;
        quiz.selected = -1;
        quiz.revealed = false;
        renderQuestion(view);
      } else {
        renderResult(view);
      }
    });
  }

  function renderResult(view) {
    var deck = quiz.deck;
    var level = quiz.level;
    var total = levelTotal(deck);
    var correct = quiz.correct;
    var stars = starsOf(correct);
    var passed = correct >= PASS;

    if (passed) {
      var p = deckProgress(deck.id);
      if (level > p.cleared) p.cleared = level;
      p.stars[level] = Math.max(Number(p.stars[level]) || 0, stars);
      saveDeckProgress(deck.id, p);
    }

    var hasNext = level < total;
    view.innerHTML = '<div class="vocab-page vq-page vq-result">' +
      '<a class="vocab-back" href="' + hashOf('/' + deck.id) + '">← ' + t('vocab.backLevels') + '</a>' +
      '<div class="vq-result-card">' +
      '<div class="vq-result-stars">' + starText(stars) + '</div>' +
      '<h2>' + t(passed ? 'vocab.passed' : 'vocab.failed') + '</h2>' +
      '<p>' + t('vocab.score', { c: correct, n: quiz.qs.length }) + '</p>' +
      '<div class="vq-star-tip">' + t('vocab.starTip') + '</div>' +
      '<div class="vq-result-actions">' +
      '<button type="button" class="btn ghost" id="vqRetry">' + t('vocab.retry') + '</button>' +
      (passed && hasNext
        ? '<a class="btn primary" href="' + hashOf('/' + deck.id + '/' + (level + 1)) + '">' + t('vocab.nextLevel') + ' →</a>'
        : '<a class="btn ghost" href="' + hashOf('/' + deck.id) + '">' + t('vocab.backLevels') + '</a>') +
      '</div>' +
      (passed && !hasNext ? '<div class="vq-allclear">' + t('vocab.allClear') + '</div>' : '') +
      '</div></div>';

    renderIcons(view);
    var retry = view.querySelector('#vqRetry');
    if (retry) retry.addEventListener('click', function () {
      quiz.qs = buildQuestions(quiz.words, level);
      quiz.idx = 0;
      quiz.correct = 0;
      quiz.selected = -1;
      quiz.revealed = false;
      renderQuestion(view);
    });
  }

  /* ---------------- 入口 ---------------- */
  function mount(view, hash) {
    lastView = view;
    maybePull();
    var rest = String(hash || '').replace(/^\/vocab\/?/, '');
    var query = '';
    var qi = rest.indexOf('?');
    if (qi !== -1) { query = rest.slice(qi + 1); rest = rest.slice(0, qi); }
    var seg = rest ? rest.split('/') : [];
    var deck = findDeck(seg[0] || '');
    var level = seg[1] ? parseInt(seg[1], 10) : 0;

    if (seg[0] && !deck) { location.hash = '#/vocab'; return; }
    if (deck && level > 0) { renderQuiz(view, deck, level, hash); return; }
    if (deck) { renderDeck(view, deck, query); return; }
    renderHome(view);
  }

  window.FNVocab = {
    mount: mount,
    /* 登录后由 community.js 调用：立刻拉取当前账号的云端进度 */
    syncFromRemote: function () {
      lastPullAt = 0;
      pullProgress();
    }
  };
})();
