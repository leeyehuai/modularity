// quiz-data.js — 题库元数据 + 按需懒加载器
// 体积约 5KB（只有科目元数据，不含题目正文），首次进入即加载
// 真正的题目按科目存在 quiz-banks/*.js，首次打开对应科目时才下载
(function () {
  'use strict';

  /* 科目元数据（无 questions，体积很小） */
  window.QUIZ_BANKS_META = [
    { id: 'circuit', name: '电路', icon: '⏢', desc: '电路定理、正弦稳态与暂态分析（课后常考）', chapters: ['第一章 电路模型', '第二章 电阻电路分析', '第三章 正弦稳态', '第四章 暂态分析'], qCount: 100 },
    { id: 'motor', name: '电机学', icon: '⚙️', desc: '变压器、异步电机与同步电机核心原理', chapters: ['第一章 变压器', '第二章 异步电机', '第三章 同步电机'], qCount: 100 },
    { id: 'sensor', name: '传感器与测试技术', icon: '📡', desc: '电阻式、电容式、压电式传感器与信号调理', chapters: ['第一章 传感基础', '第二章 常用传感器', '第三章 信号调理'], qCount: 100 },
    { id: 'pe', name: '电力电子技术', icon: '⚡', desc: '整流、逆变、DC-DC 变换与晶闸管触发', chapters: ['第一章 电力电子器件', '第二章 整流电路', '第三章 逆变与 DC-DC'], qCount: 100 },
    { id: 'math1', name: '考研数学一', icon: '∫', desc: '高等数学 + 线性代数 + 概率论与数理统计（近 3 年高频考点）', chapters: ['高等数学', '线性代数', '概率论与数理统计'], qCount: 100 },
    { id: 'math2', name: '考研数学二', icon: '∂', desc: '高等数学（不考概率论）+ 线性代数，计算量更大', chapters: ['高等数学', '线性代数'], qCount: 100 },
    { id: 'eng1', name: '考研英语一', icon: 'A', desc: '完形与长难句高频语法点（虚拟语气 / 非谓语 / 从句）', chapters: ['语法', '词汇', '长难句'], qCount: 100 },
    { id: 'eng2', name: '考研英语二', icon: 'B', desc: '完形高频搭配、商务/生活类词汇与非谓语动词', chapters: ['词汇', '搭配', '非谓语'], qCount: 100 },
    { id: 'politics', name: '考研政治', icon: '政', desc: '依据2027考研政治大纲，覆盖六部分核心考点', chapters: ['马克思主义基本原理', '毛泽东思想和中国特色社会主义理论体系概论', '习近平新时代中国特色社会主义思想概论', '中国近现代史纲要', '思想道德与法治', '形势与政策以及当代世界经济与政治'], qCount: 100 }
  ];

  /* 运行时数组 — 先塞 meta（questions:[] 占位），等懒加载完再替换 */
  window.QUIZ_BANKS = window.QUIZ_BANKS_META.map(function (m) {
    var copy = JSON.parse(JSON.stringify(m));
    copy.questions = [];
    copy._loaded = false;
    return copy;
  });

  /* 按需加载指定科目的完整题库。多次调用同一 id 会自动缓存，不会重复注入 script。 */
  window.loadQuizBank = function loadQuizBank(bankId) {
    return new Promise(function (resolve, reject) {
      var existing = window.__QUIZ_PARTS && window.__QUIZ_PARTS[bankId];
      if (existing) { resolve(existing); return; }

      var idx = (window.QUIZ_BANKS || []).findIndex(function (b) { return b.id === bankId; });
      if (idx !== -1 && window.QUIZ_BANKS[idx]._loaded) { resolve(window.QUIZ_BANKS[idx]); return; }

      loadQuizBank.__inFlight = loadQuizBank.__inFlight || {};
      if (loadQuizBank.__inFlight[bankId]) {
        loadQuizBank.__inFlight[bankId].then(resolve).catch(reject);
        return;
      }

      var prom = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = 'assets/js/quiz-banks/' + bankId + '.js';
        s.onload = function () {
          var part = window.__QUIZ_PARTS && window.__QUIZ_PARTS[bankId];
          if (!part) { rej(new Error('quiz bank ' + bankId + ' load failed')); return; }
          var i = (window.QUIZ_BANKS || []).findIndex(function (b) { return b.id === bankId; });
          if (i !== -1) { window.QUIZ_BANKS[i] = part; window.QUIZ_BANKS[i]._loaded = true; }
          res(part);
        };
        s.onerror = function () { rej(new Error('quiz bank ' + bankId + ' network error')); };
        document.head.appendChild(s);
      });
      loadQuizBank.__inFlight[bankId] = prom;
      prom.then(function () { delete loadQuizBank.__inFlight[bankId]; });
      prom.then(resolve, reject);
    });
  };

  /* 全量加载（进 quiz 首页时调用） */
  window.loadAllQuizBanks = function loadAllQuizBanks() {
    var ids = (window.QUIZ_BANKS || []).map(function (b) { return b.id; });
    return Promise.all(ids.map(function (id) { return loadQuizBank(id); }));
  };
})();
