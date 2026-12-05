/* ==========================================================================
   批注系统 v1.0 —— 文章批注 + 临时笔记
   --------------------------------------------------------------------------
   功能：
     · 钢笔（红 / 黄 / 蓝）自由手绘
     · 文字批注（楷书 / 隶书 / 黑体 / 汉仪正圆）
     · 荧光笔（红 / 橙 / 黄 / 绿 / 青 / 蓝 / 紫）
     · 橡皮擦（删除批注）
     · 临时笔记（仅当前用户可见，自动保存）
   存储：
     localStorage 按 slug + 用户名隔离，刷新后自动还原
   挂载：
     window.Annotation.attach(slug, proseEl) 在文章渲染完成后调用
   ========================================================================== */
(function () {
  'use strict';

  function t(key, params) {
    return window.FNI18N ? window.FNI18N.t(key, params) : key;
  }
  function toolName(def) {
    return def.nameKey ? t(def.nameKey) : def.name;
  }

  /* ---------------- 常量 ---------------- */
  var PENS = [
    { id: 'pen-red',    nameKey: 'anno.penRed',    color: '#e74c3c', width: 2.5 },
    { id: 'pen-yellow', nameKey: 'anno.penYellow', color: '#d4a017', width: 2.5 },
    { id: 'pen-blue',   nameKey: 'anno.penBlue',   color: '#3b5bdb', width: 2.5 },
    { id: 'pen-black',  nameKey: 'anno.penBlack',  color: '#171c24', width: 2.5 }
  ];

  var TEXT_COLORS = [
    { id: 'txt-red',    nameKey: 'anno.cRed',    color: '#e74c3c' },
    { id: 'txt-blue',   nameKey: 'anno.cBlue',   color: '#3b5bdb' },
    { id: 'txt-green',  nameKey: 'anno.cGreen',  color: '#27ae60' },
    { id: 'txt-purple', nameKey: 'anno.cPurple', color: '#8e44ad' },
    { id: 'txt-black',  nameKey: 'anno.cBlack',  color: '#171c24' }
  ];

  var FONTS = [
    { id: 'font-kaiti',  nameKey: 'anno.fontKaiti',  family: 'KaiTi, STKaiti, "KaiTi_GB2312", "DFKai-SB", "TW-Kai", serif' },
    { id: 'font-lishu',  nameKey: 'anno.fontLishu',  family: 'LiSu, "隶书", "STLiti", "TW-Li", serif' },
    { id: 'font-heiti',  nameKey: 'anno.fontHeiti',  family: 'SimHei, "黑体", "STHeiti", "Microsoft YaHei", sans-serif' },
    { id: 'font-hyzy',   nameKey: 'anno.fontHyzy',   family: '"HYZhengYuan-55W", "汉仪正圆-55W", "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif' }
  ];

  var HIGHLIGHTERS = [
    { id: 'hl-red',    nameKey: 'anno.cRed',    color: 'rgba(231, 76, 60, 0.32)', hex: '#e74c3c' },
    { id: 'hl-orange', nameKey: 'anno.cOrange', color: 'rgba(230, 126, 34, 0.32)', hex: '#e67e22' },
    { id: 'hl-yellow', nameKey: 'anno.cYellow', color: 'rgba(241, 196, 15, 0.35)', hex: '#f1c40f' },
    { id: 'hl-green',  nameKey: 'anno.cGreen',  color: 'rgba(39, 174, 96, 0.30)',  hex: '#27ae60' },
    { id: 'hl-cyan',   nameKey: 'anno.cCyan',   color: 'rgba(26, 188, 156, 0.30)', hex: '#1abc9c' },
    { id: 'hl-blue',   nameKey: 'anno.cBlue',   color: 'rgba(59, 91, 219, 0.28)',  hex: '#3b5bdb' },
    { id: 'hl-purple', nameKey: 'anno.cPurple', color: 'rgba(142, 68, 173, 0.30)', hex: '#8e44ad' }
  ];

  /* ---------------- 状态 ---------------- */
  var state = {
    slug: '',
    prose: null,
    layer: null,        // 批注层容器
    svg: null,          // SVG 绘图区
    textBox: null,      // 文字批注容器
    toolbar: null,      // 工具栏 DOM
    panel: null,        // 临时笔记面板 DOM
    annotations: [],   // 已保存的批注列表
    activeTool: null,   // 当前选中的工具 id
    activeColorIdx: 0,  // 当前颜色索引
    activeFontIdx: 0,   // 当前字体索引
    strokeWidth: 2.5,       // 钢笔笔画粗细（由滑动条控制）
    highlighterWidth: 7.5,   // 荧光笔粗细（独立，起始为钢笔3倍）
    minimized: false,   // 工具栏是否最小化
    drawing: false,    // 是否正在绘制
    activePointerId: null, // 当前手绘捕获的触摸 / 鼠标指针
    activePointerType: null, // 当前笔画类型，用于手掌过滤与触控笔优先
    lastPenAt: 0,      // 触控笔最近抬起时间，抬起后短暂屏蔽手掌触控
    currentPath: null,  // 当前正在绘制的 SVG path
    currentPoints: [], // 当前路径的点
    tempNoteOpen: false
  };

  /* ---------------- 工具函数 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function userId() {
    /* 取当前用户名做隔离；未登录则用 'guest' */
    try {
      var name = localStorage.getItem('fn-name') || '';
      return name || 'guest';
    } catch (e) { return 'guest'; }
  }

  function storageKey(kind) {
    /* kind: 'anno' | 'temp' */
    return 'fn-' + kind + '-' + state.slug + '-' + userId();
  }

  function loadAnnotations() {
    try {
      var arr = JSON.parse(localStorage.getItem(storageKey('anno')) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveAnnotations() {
    try {
      localStorage.setItem(storageKey('anno'), JSON.stringify(state.annotations));
    } catch (e) {}
  }

  function loadTempNotes() {
    try {
      var arr = JSON.parse(localStorage.getItem('fn-temp-' + userId()) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveTempNotes(notes) {
    try {
      localStorage.setItem('fn-temp-' + userId(), JSON.stringify(notes));
    } catch (e) {}
  }

  function genId() {
    return 'a-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  /* 获取指针位置相对于 prose 内容区的坐标 */
  function getPos(e) {
    var rect = state.prose.getBoundingClientRect();
    var cx = (e.touches && e.touches[0]) ? e.touches[0] : e;
    return {
      x: cx.clientX - rect.left + state.prose.scrollLeft,
      y: cx.clientY - rect.top + state.prose.scrollTop
    };
  }

  /* ---------------- 渲染批注 ---------------- */
  function clearLayer() {
    if (state.svg) state.svg.innerHTML = '';
    if (state.svgHl) state.svgHl.innerHTML = '';
    if (state.textBox) state.textBox.innerHTML = '';
  }

  function renderAll() {
    clearLayer();
    state.annotations.forEach(renderOne);
  }

  function renderOne(anno) {
    if (anno.type === 'pen' || anno.type === 'highlighter') {
      renderStroke(anno);
    } else if (anno.type === 'text') {
      renderText(anno);
    }
  }

  function renderStroke(anno) {
    var d = anno.data.points.map(function (p, i) {
      return (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1);
    }).join(' ');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', anno.data.color);
    path.setAttribute('stroke-width', anno.data.width);
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('data-id', anno.id);
    path.style.pointerEvents = 'stroke';
    path.style.cursor = 'pointer';
    /* 荧光笔渲染到下层（正文下方），钢笔渲染到上层 */
    var targetSvg = (anno.type === 'highlighter') ? state.svgHl : state.svg;
    if (targetSvg) targetSvg.appendChild(path);
  }

  function renderText(anno) {
    var div = document.createElement('div');
    div.className = 'anno-text-item';
    div.setAttribute('data-id', anno.id);
    div.style.left = anno.x + 'px';
    div.style.top = anno.y + 'px';
    div.style.fontFamily = anno.data.font;
    div.style.color = anno.data.color;
    div.style.fontSize = (anno.data.fontSize || 18) + 'px';
    div.textContent = anno.data.text;
    div.title = t('anno.dragTitle');

    /* 拖拽移动 */
    var dragging = false;
    var dragOffset = { x: 0, y: 0 };

    div.addEventListener('pointerdown', function (e) {
      /* 双击删除优先：双击时不进入拖拽 */
      if (e.detail === 2) return;
      dragging = true;
      div.setPointerCapture(e.pointerId);
      var rect = div.getBoundingClientRect();
      dragOffset.x = e.clientX - rect.left;
      dragOffset.y = e.clientY - rect.top;
      e.preventDefault();
      e.stopPropagation();
    });

    div.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      e.preventDefault();
      var proseRect = state.prose.getBoundingClientRect();
      var newX = e.clientX - proseRect.left - dragOffset.x;
      var newY = e.clientY - proseRect.top - dragOffset.y;
      div.style.left = newX + 'px';
      div.style.top = newY + 'px';
    });

    div.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      div.releasePointerCapture(e.pointerId);
      /* 保存新位置 */
      anno.x = parseFloat(div.style.left) || 0;
      anno.y = parseFloat(div.style.top) || 0;
      saveAnnotations();
    });

    /* 双击删除 */
    div.addEventListener('dblclick', function (e) {
      e.stopPropagation();
      if (!window.confirm(t('anno.confirmDelText'))) return;
      deleteAnno(anno.id);
    });

    state.textBox.appendChild(div);
  }

  function deleteAnno(id) {
    state.annotations = state.annotations.filter(function (a) { return a.id !== id; });
    saveAnnotations();
    renderAll();
  }

  /* ---------------- 工具栏 ---------------- */
  function buildToolbar() {
    var bar = document.createElement('div');
    bar.className = 'anno-toolbar minimized';
    bar.id = 'annoToolbar';
    bar.innerHTML =
      '<div class="anno-tb-head">' +
      '  <span class="anno-tb-title">' + t('anno.title') + '</span>' +
      '  <button type="button" class="anno-tb-btn anno-min-btn" data-tool="minimize" title="' + t('anno.minimize') + '">─</button>' +
      '</div>' +
      '<div class="anno-tb-body">' +
      '  <div class="anno-tb-row">' +
      '    <span class="anno-tb-label">' + t('anno.pen') + '</span>' +
      PENS.map(function (p, i) {
        return '<button type="button" class="anno-tb-btn anno-color-dot" data-tool="' + p.id + '" title="' + toolName(p) + '" style="background:' + p.color + '"></button>';
      }).join('') +
      '  </div>' +
      '  <div class="anno-tb-row">' +
      '    <span class="anno-tb-label">' + t('anno.highlight') + '</span>' +
      HIGHLIGHTERS.map(function (h) {
        return '<button type="button" class="anno-tb-btn anno-color-dot" data-tool="' + h.id + '" title="' + toolName(h) + '" style="background:' + h.hex + ';opacity:0.6"></button>';
      }).join('') +
      '  </div>' +
      '  <div class="anno-tb-row">' +
      '    <span class="anno-tb-label">' + t('anno.text') + '</span>' +
      FONTS.map(function (f) {
        return '<button type="button" class="anno-tb-btn anno-font-btn" data-tool="' + f.id + '" data-font="' + f.id + '" title="' + toolName(f) + '" style="font-family:' + f.family + '">' + toolName(f) + '</button>';
      }).join('') +
      '  </div>' +
      '  <div class="anno-tb-row anno-tb-width-row">' +
      '    <span class="anno-tb-label">' + t('anno.width') + '</span>' +
      '    <input type="range" class="anno-width-slider" min="1" max="10" step="0.5" value="2.5" title="' + t('anno.widthTitle') + '">' +
      '    <span class="anno-width-val">2.5px</span>' +
      '  </div>' +
      '  <div class="anno-tb-row anno-tb-width-row anno-tb-hlwidth-row" style="display:none">' +
      '    <span class="anno-tb-label">' + t('anno.hlWidth') + '</span>' +
      '    <input type="range" class="anno-hlwidth-slider" min="3" max="20" step="0.5" value="7.5" title="' + t('anno.hlWidthTitle') + '">' +
      '    <span class="anno-hlwidth-val">7.5px</span>' +
      '  </div>' +
      '  <div class="anno-tb-row">' +
      '    <button type="button" class="anno-tb-btn anno-action" data-tool="eraser" title="' + t('anno.eraser') + '">' + t('anno.eraser') + '</button>' +
      '    <button type="button" class="anno-tb-btn anno-action" data-tool="none" title="' + t('anno.done') + '">' + t('anno.done') + '</button>' +
      '    <button type="button" class="anno-tb-btn anno-action anno-temp-btn" data-tool="tempnote" title="' + t('anno.tempNote') + '">' + t('anno.tempNote') + '</button>' +
      '    <button type="button" class="anno-tb-btn anno-action anno-clear-btn" data-tool="clearall" title="' + t('anno.clear') + '">' + t('anno.clear') + '</button>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(bar);
    state.toolbar = bar;

    /* 滑动条事件 */
    var slider = bar.querySelector('.anno-width-slider');
    var valLabel = bar.querySelector('.anno-width-val');
    slider.addEventListener('input', function () {
      state.strokeWidth = Number(slider.value) || 2.5;
      valLabel.textContent = state.strokeWidth.toFixed(1) + 'px';
    });

    var hlSlider = bar.querySelector('.anno-hlwidth-slider');
    var hlValLabel = bar.querySelector('.anno-hlwidth-val');
    hlSlider.addEventListener('input', function () {
      state.highlighterWidth = Number(hlSlider.value) || 7.5;
      hlValLabel.textContent = state.highlighterWidth.toFixed(1) + 'px';
    });

    bar.addEventListener('click', function (e) {
      /* 最小化按钮 */
      var minBtn = e.target.closest('[data-tool="minimize"]');
      if (minBtn) {
        toggleMinimize();
        return;
      }

      var btn = e.target.closest('[data-tool]');
      if (!btn) {
        /* 点在标题栏空白处：展开/收起 */
        if (e.target.closest('.anno-tb-head')) toggleMinimize();
        return;
      }
      var tool = btn.getAttribute('data-tool');

      if (tool === 'clearall') {
        if (!state.annotations.length) return;
        if (!window.confirm(t('anno.clearConfirm', { n: state.annotations.length }))) return;
        state.annotations = [];
        saveAnnotations();
        renderAll();
        return;
      }
      if (tool === 'tempnote') {
        toggleTempPanel();
        return;
      }
      if (tool === 'none') {
        handleFinish();
        return;
      }
      setActiveTool(tool);
    });

    /* ---------------- 批注栏拖拽（区分点击和拖拽，避免一点就跑） ---------------- */
    (function enableDrag() {
      var dragging = false;
      var startX = 0, startY = 0;
      var baseLeft = 0, baseTop = 0;
      var hasMoved = false;  /* 是否真正拖动过（超过阈值） */
      var isDragging = false; /* 是否已进入拖拽模式 */

      bar.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        if (e.target.closest('button, input, textarea, a')) return;
        dragging = true;
        hasMoved = false;
        isDragging = false;
        startX = e.clientX;
        startY = e.clientY;
        var rect = bar.getBoundingClientRect();
        baseLeft = rect.left;
        baseTop = rect.top;
      });

      bar.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (!isDragging && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (!isDragging) {
          isDragging = true;
          hasMoved = true;
          bar.classList.add('anno-dragging');
          bar.setPointerCapture(e.pointerId);
          bar.style.transform = 'none';
          bar.style.bottom = 'auto';
          bar.style.left = baseLeft + 'px';
          bar.style.top = baseTop + 'px';
        }
        var newLeft = baseLeft + dx;
        var newTop = baseTop + dy;
        var bw = bar.offsetWidth, bh = bar.offsetHeight;
        newLeft = Math.min(Math.max(newLeft, 0), window.innerWidth - bw);
        newTop = Math.min(Math.max(newTop, 0), window.innerHeight - bh);
        bar.style.left = newLeft + 'px';
        bar.style.top = newTop + 'px';
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        if (isDragging) {
          bar.classList.remove('anno-dragging');
          try { bar.releasePointerCapture(e.pointerId); } catch (err) {}
        }
      }
      bar.addEventListener('pointerup', endDrag);
      bar.addEventListener('pointercancel', endDrag);

      /* 拖拽结束后如果真正移动过，阻止随后的 click 事件误触发 toggle */
      bar.addEventListener('click', function (e) {
        if (hasMoved) {
          e.stopPropagation();
          e.preventDefault();
          hasMoved = false;
        }
      }, true);
    })();
  }

  /* 点击"完成"：询问是否保存，是则保留批注，否则清空 */
  function handleFinish() {
    /* 临时笔记面板未关闭时先关闭（避免遮挡） */
    closeTempPanel();

    /* 没有任何批注直接退出 */
    if (!state.annotations.length) {
      setActiveTool(null);
      return;
    }

    var msg = t('anno.saveConfirm');

    var save = window.confirm(msg);
    if (save) {
      /* 是：已在每次绘制时实时保存，无需额外操作 */
      setActiveTool(null);
    } else {
      /* 否：保持原样退出，不清空已有批注 */
      setActiveTool(null);
    }
  }

  function toggleMinimize() {
    state.minimized = !state.minimized;
    if (!state.toolbar) return;
    var body = state.toolbar.querySelector('.anno-tb-body');
    var minBtn = state.toolbar.querySelector('.anno-min-btn');
    state.toolbar.classList.toggle('minimized', state.minimized);
    if (state.minimized) {
      if (body) body.style.display = 'none';
      if (minBtn) minBtn.textContent = '▢';
    } else {
      if (body) body.style.display = '';
      if (minBtn) minBtn.textContent = '─';
    }
  }

  function setActiveTool(toolId) {
    state.activeTool = toolId;
    /* 高亮当前按钮 */
    if (state.toolbar) {
      state.toolbar.querySelectorAll('.anno-tb-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tool') === toolId);
      });
      /* 根据工具类型显示对应粗细滑动条 */
      var hlRow = state.toolbar.querySelector('.anno-tb-hlwidth-row');
      var penRow = state.toolbar.querySelector('.anno-tb-width-row:not(.anno-tb-hlwidth-row)');
      var isHl = toolId && toolId.indexOf('hl-') === 0;
      if (hlRow) hlRow.style.display = isHl ? '' : 'none';
      if (penRow) penRow.style.display = isHl ? 'none' : '';
    }
    /* 切换 prose 指针样式 */
    if (!state.prose) return;
    state.prose.classList.toggle('anno-freehand-mode', isFreehandTool(toolId));
    if (!toolId) {
      state.prose.style.cursor = '';
      state.prose.classList.remove('anno-drawing-mode');
      return;
    }
    state.prose.classList.add('anno-drawing-mode');
    if (toolId === 'eraser') {
      state.prose.style.cursor = 'crosshair';
    } else if (toolId && toolId.indexOf('font-') === 0) {
      state.prose.style.cursor = 'text';
    } else {
      state.prose.style.cursor = 'crosshair';
    }
  }

  /* ---------------- 绘图交互 ---------------- */
  function isFreehandTool(toolId) {
    return !!(findPen(toolId) || findHighlighter(toolId));
  }

  function onContextMenu(e) {
    /* 手机长按绘制时不弹出系统菜单，避免当前指针被浏览器取消 */
    if (isFreehandTool(state.activeTool)) e.preventDefault();
  }

  /* 指腹通常小于 55 CSS px；大面积接触按手掌处理，不生成或延长笔画 */
  function isPalmTouch(e) {
    if (!e || e.pointerType !== 'touch') return false;
    return Math.max(Number(e.width) || 1, Number(e.height) || 1) >= 55;
  }

  function discardCurrentPath() {
    if (state.currentPath) state.currentPath.remove();
    state.currentPath = null;
    state.currentPoints = [];
  }

  /* 触屏短于 6px 的轻颤不保存，避免落笔、抬笔时产生零碎残线 */
  function isTinyTouchStroke() {
    var points = state.currentPoints;
    if (points.length < 2) return true;
    var minX = points[0][0], maxX = minX, minY = points[0][1], maxY = minY;
    for (var i = 1; i < points.length; i++) {
      minX = Math.min(minX, points[i][0]);
      maxX = Math.max(maxX, points[i][0]);
      minY = Math.min(minY, points[i][1]);
      maxY = Math.max(maxY, points[i][1]);
    }
    return Math.max(maxX - minX, maxY - minY) < 6;
  }

  function onPointerDown(e) {
    var tool = state.activeTool;
    if (!tool) return;

    /* 橡皮擦模式：点击已有批注则删除 */
    if (tool === 'eraser') {
      var hit = e.target.closest('[data-id]');
      if (hit) {
        var id = hit.getAttribute('data-id');
        if (id) deleteAnno(id);
      }
      return;
    }

    /* 文字批注模式：弹出输入框 */
    if (tool.indexOf('font-') === 0) {
      var pos = getPos(e);
      openTextDialog(pos, tool);
      return;
    }

    /* 钢笔 / 荧光笔：开始绘制 */
    var penDef = findPen(tool);
    var hlDef = findHighlighter(tool);
    var strokeDef = penDef || hlDef;
    if (!strokeDef) return;
    /* 当前笔画未结束时，其他手指只阻止默认手势，不参与绘制 */
    if (state.drawing) {
      if (e.pointerId !== state.activePointerId && e.cancelable) e.preventDefault();
      return;
    }
    if (e.isPrimary === false || isPalmTouch(e) ||
        (e.pointerType === 'touch' && Date.now() - state.lastPenAt < 350)) {
      if (e.cancelable) e.preventDefault();
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.preventDefault();
    state.drawing = true;
    state.activePointerId = e.pointerId;
    state.activePointerType = e.pointerType || 'mouse';
    if (state.activePointerType === 'pen') state.lastPenAt = Date.now();
    state.currentPoints = [];

    /* 锁定同一根手指；即使划出正文，移动和抬起事件仍持续交给当前画布 */
    try { state.prose.setPointerCapture(e.pointerId); } catch (err) {}

    /* 创建临时 path */
    var isHighlighter = !!hlDef;
    var curWidth = isHighlighter ? state.highlighterWidth : state.strokeWidth;
    state.currentPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    state.currentPath.setAttribute('fill', 'none');
    state.currentPath.setAttribute('stroke', strokeDef.color);
    state.currentPath.setAttribute('stroke-width', curWidth);
    state.currentPath.setAttribute('stroke-linecap', 'round');
    state.currentPath.setAttribute('stroke-linejoin', 'round');
    /* 荧光笔画到下层 SVG，钢笔画到上层 SVG */
    var targetSvg = isHighlighter ? state.svgHl : state.svg;
    if (targetSvg) targetSvg.appendChild(state.currentPath);
    appendCurrentPoint(e);
  }

  /* 追加单个采样点并增量延长 path，避免长笔画反复重算全部点造成卡顿 */
  function appendCurrentPoint(e) {
    var p = getPos(e);
    var points = state.currentPoints;
    var last = points[points.length - 1];
    if (last && last[0] === p.x && last[1] === p.y) return;
    points.push([p.x, p.y]);
    if (!state.currentPath) return;
    var segment = (points.length === 1 ? 'M' : ' L') + p.x.toFixed(1) + ',' + p.y.toFixed(1);
    state.currentPath.setAttribute('d', (state.currentPath.getAttribute('d') || '') + segment);
  }

  function onPointerMove(e) {
    if (!state.drawing || !state.currentPath || e.pointerId !== state.activePointerId) return;
    e.preventDefault();
    /* 绘制中接触面突然变大通常是手掌压上屏幕，该采样点不进入路径 */
    if (isPalmTouch(e)) return;
    /* 快速滑动时补齐浏览器合并到同一帧中的全部触点，避免线条断裂 */
    var samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
    if (!samples || !samples.length) samples = [e];
    samples.forEach(function (sample) { if (!isPalmTouch(sample)) appendCurrentPoint(sample); });
    appendCurrentPoint(e);
  }

  function onPointerUp(e) {
    if (!state.drawing || e.pointerId !== state.activePointerId) return;
    if (e.cancelable) e.preventDefault();
    if (e.type === 'pointerup' && !isPalmTouch(e)) appendCurrentPoint(e);
    state.drawing = false;

    var pointerId = state.activePointerId;
    var pointerType = state.activePointerType;
    if (pointerType === 'pen') state.lastPenAt = Date.now();
    state.activePointerId = null;
    state.activePointerType = null;
    try {
      if (state.prose.hasPointerCapture(pointerId)) state.prose.releasePointerCapture(pointerId);
    } catch (err) {}

    /* 系统取消（如多指手势接管）时不保存半段残线 */
    if (e.type === 'pointercancel') {
      discardCurrentPath();
      return;
    }

    var tool = state.activeTool;
    var penDef = findPen(tool);
    var hlDef = findHighlighter(tool);
    var strokeDef = penDef || hlDef;
    if (!strokeDef) { discardCurrentPath(); return; }

    /* 单点触碰及触屏上的极短抖动均视为误触，不保存 */
    if (state.currentPoints.length < 2 || (pointerType === 'touch' && isTinyTouchStroke())) {
      discardCurrentPath();
      return;
    }

    var anno = {
      id: genId(),
      type: penDef ? 'pen' : 'highlighter',
      x: 0, y: 0,
      data: {
        points: state.currentPoints,
        color: strokeDef.color,
        width: penDef ? state.strokeWidth : state.highlighterWidth
      },
      createdAt: Date.now()
    };
    state.annotations.push(anno);
    saveAnnotations();
    /* 把临时 path 转成正式渲染（其实已经在 svg 里了，只需补上 data-id） */
    if (state.currentPath) {
      state.currentPath.setAttribute('data-id', anno.id);
      state.currentPath.style.pointerEvents = 'stroke';
      state.currentPath.style.cursor = 'pointer';
    }
    state.currentPath = null;
    state.currentPoints = [];
  }

  function findPen(toolId) {
    for (var i = 0; i < PENS.length; i++) if (PENS[i].id === toolId) return PENS[i];
    return null;
  }
  function findHighlighter(toolId) {
    for (var i = 0; i < HIGHLIGHTERS.length; i++) if (HIGHLIGHTERS[i].id === toolId) return HIGHLIGHTERS[i];
    return null;
  }
  function findFont(fontId) {
    for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === fontId) return FONTS[i];
    return null;
  }

  /* ---------------- 文字批注弹窗 ---------------- */
  function openTextDialog(pos, fontToolId) {
    var fontDef = findFont(fontToolId) || FONTS[0];
    var mask = document.createElement('div');
    mask.className = 'anno-text-mask';
    mask.innerHTML =
      '<div class="anno-text-dialog">' +
      '  <div class="atd-head"><b>' + t('anno.textTitle') + '</b><span class="atd-close">×</span></div>' +
      '  <textarea class="atd-input" rows="3" placeholder="' + t('anno.textPlaceholder') + '" autofocus></textarea>' +
      '  <div class="atd-row"><span class="atd-label">' + t('anno.font') + '</span>' +
      FONTS.map(function (f) {
        return '<button type="button" class="atd-font-btn' + (f.id === fontDef.id ? ' on' : '') + '" data-font="' + f.id + '" style="font-family:' + f.family + '">' + toolName(f) + '</button>';
      }).join('') +
      '</div>' +
      '  <div class="atd-row"><span class="atd-label">' + t('anno.color') + '</span>' +
      TEXT_COLORS.map(function (c) {
        return '<button type="button" class="atd-color-dot" data-color="' + c.color + '" title="' + toolName(c) + '" style="background:' + c.color + '"></button>';
      }).join('') +
      '</div>' +
      '  <div class="atd-row"><span class="atd-label">' + t('anno.fontSize') + '</span>' +
      '<input type="range" class="atd-size" min="14" max="32" value="18"></div>' +
      '  <div class="atd-foot"><button type="button" class="btn ghost atd-cancel">' + t('anno.cancel') + '</button>' +
      '<button type="button" class="btn primary atd-ok">' + t('anno.add') + '</button></div>' +
      '</div>';
    document.body.appendChild(mask);

    var input = mask.querySelector('.atd-input');
    var sizeRange = mask.querySelector('.atd-size');
    var selFont = fontDef;
    var selColor = TEXT_COLORS[0].color;

    /* 字体切换 */
    mask.querySelectorAll('.atd-font-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        mask.querySelectorAll('.atd-font-btn').forEach(function (b) { b.classList.remove('on'); });
        btn.classList.add('on');
        selFont = findFont(btn.getAttribute('data-font')) || FONTS[0];
      });
    });
    /* 颜色切换 */
    mask.querySelectorAll('.atd-color-dot').forEach(function (btn) {
      btn.addEventListener('click', function () {
        mask.querySelectorAll('.atd-color-dot').forEach(function (b) { b.classList.remove('on'); });
        btn.classList.add('on');
        selColor = btn.getAttribute('data-color');
      });
    });

    var close = function () { mask.remove(); };
    mask.querySelector('.atd-close').addEventListener('click', close);
    mask.querySelector('.atd-cancel').addEventListener('click', close);
    mask.addEventListener('mousedown', function (e) { if (e.target === mask) close(); });

    var ok = function () {
      var text = input.value.trim();
      if (!text) { close(); setActiveTool(null); return; }
      var anno = {
        id: genId(),
        type: 'text',
        x: pos.x, y: pos.y,
        data: {
          text: text,
          font: selFont.family,
          color: selColor,
          fontSize: Number(sizeRange.value) || 18
        },
        createdAt: Date.now()
      };
      state.annotations.push(anno);
      saveAnnotations();
      renderOne(anno);
      close();
      /* 创建完成后退出文字模式，避免后续点击批注文字时再次弹出输入框 */
      setActiveTool(null);
    };
    mask.querySelector('.atd-ok').addEventListener('click', ok);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ok();
    });
    setTimeout(function () { input.focus(); }, 50);
  }

  /* ---------------- 临时笔记面板 ---------------- */
  function toggleTempPanel() {
    if (state.tempNoteOpen) { closeTempPanel(); return; }
    openTempPanel();
  }

  function openTempPanel() {
    closeTempPanel(); /* 先移除旧面板，防止叠加 */
    state.tempNoteOpen = true;
    var panel = document.createElement('div');
    panel.className = 'anno-temp-panel';
    var notes = loadTempNotes();
    /* 当前文章的笔记 */
    var myNotes = notes.filter(function (n) { return n.slug === state.slug; });
    panel.innerHTML =
      '<div class="atp-head"><b>' + t('anno.tempTitle') + '</b>' +
      '<span class="atp-hint">' + t('anno.tempHint') + '</span>' +
      '<span class="atp-close">×</span></div>' +
      '<div class="atp-body">' +
      (myNotes.length
        ? myNotes.map(function (n) {
            var d = new Date(n.updatedAt || n.createdAt);
            var dateStr = (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
            return '<div class="atp-note" data-id="' + n.id + '">' +
              '<div class="atp-note-meta">' + dateStr +
              '  <button type="button" class="atp-note-del" data-del="' + n.id + '">' + t('anno.tempDel') + '</button></div>' +
              '<div class="atp-note-content">' + esc(n.content) + '</div>' +
              '</div>';
          }).join('')
        : '<div class="atp-empty">' + t('anno.tempEmpty') + '</div>') +
      '</div>' +
      '<div class="atp-editor">' +
      '<textarea class="atp-input" placeholder="' + t('anno.tempPlaceholder') + '" rows="4"></textarea>' +
      '</div>';
    document.body.appendChild(panel);
    state.panel = panel;

    var close = function () { closeTempPanel(); };
    panel.querySelector('.atp-close').addEventListener('click', close);

    /* 删除单条笔记 */
    panel.querySelector('.atp-body').addEventListener('click', function (e) {
      var delBtn = e.target.closest('[data-del]');
      if (!delBtn) return;
      var id = delBtn.getAttribute('data-del');
      var all = loadTempNotes();
      all = all.filter(function (n) { return n.id !== id; });
      saveTempNotes(all);
      closeTempPanel(); /* 先移除旧面板 */
      openTempPanel();  /* 重新打开刷新 */
    });

    /* 自动保存（防抖 800ms） */
    var input = panel.querySelector('.atp-input');
    var timer = null;
    var statusEl = null;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      if (!statusEl) {
        statusEl = document.createElement('div');
        statusEl.className = 'atp-save-status';
        panel.querySelector('.atp-editor').appendChild(statusEl);
      }
      statusEl.textContent = t('anno.typing');
      timer = setTimeout(function () {
        var all = loadTempNotes();
        all.push({
          id: genId(),
          slug: state.slug,
          content: input.value,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
        saveTempNotes(all);
        statusEl.textContent = t('anno.savedAt', { t: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) });
        input.value = '';
      }, 800);
    });
  }

  function closeTempPanel() {
    state.tempNoteOpen = false;
    if (state.panel) { state.panel.remove(); state.panel = null; }
  }

  /* ---------------- 挂载 / 卸载 ---------------- */
  function attach(slug, proseEl) {
    detach(); /* 先清旧的 */
    if (!slug || !proseEl) return;
    state.slug = slug;
    state.prose = proseEl;
    state.annotations = loadAnnotations();

    /* prose 需要相对定位，批注层才能对齐 */
    proseEl.style.position = 'relative';

    /* 关键修复：body 上的 softEnter 动画会留下 transform，破坏 position:fixed。
       从 html 上移除 data-soft-enter 属性，彻底停掉动画，让 body 回到 transform:none。 */
    if (document.documentElement.getAttribute('data-soft-enter') === '1') {
      document.documentElement.removeAttribute('data-soft-enter');
    }
    document.body.style.transform = 'none';

    /* 创建批注层：荧光笔在正文下方，钢笔+文字在上方 */
    var layer = document.createElement('div');
    layer.className = 'anno-layer';
    layer.innerHTML =
      '<svg class="anno-svg anno-svg-hl" xmlns="http://www.w3.org/2000/svg"></svg>' +
      '<svg class="anno-svg anno-svg-pen" xmlns="http://www.w3.org/2000/svg"></svg>' +
      '<div class="anno-textbox"></div>';
    proseEl.appendChild(layer);
    state.layer = layer;
    state.svgHl = layer.querySelector('.anno-svg-hl');
    state.svg = layer.querySelector('.anno-svg-pen');
    state.textBox = layer.querySelector('.anno-textbox');

    renderAll();
    buildToolbar();

    /* 初始默认：收起在底部居中，只显示标题栏；用户点标题栏或最小化按钮展开 */
    state.minimized = true;
    if (state.toolbar) {
      /* 强制重置内联样式，回到 CSS 默认的视口底部居中 */
      state.toolbar.style.left = '';
      state.toolbar.style.top = '';
      state.toolbar.style.bottom = '';
      state.toolbar.style.transform = '';
      var body0 = state.toolbar.querySelector('.anno-tb-body');
      var minBtn0 = state.toolbar.querySelector('.anno-min-btn');
      if (body0) body0.style.display = 'none';
      if (minBtn0) minBtn0.textContent = '▢';
    }

    /* 绑定指针事件 */
    proseEl.addEventListener('pointerdown', onPointerDown);
    proseEl.addEventListener('pointermove', onPointerMove);
    proseEl.addEventListener('pointerup', onPointerUp);
    proseEl.addEventListener('pointercancel', onPointerUp);
    proseEl.addEventListener('contextmenu', onContextMenu);
  }

  function detach() {
    if (state.layer) { state.layer.remove(); state.layer = null; }
    if (state.toolbar) { state.toolbar.remove(); state.toolbar = null; }
    closeTempPanel();
    if (state.prose) {
      state.prose.removeEventListener('pointerdown', onPointerDown);
      state.prose.removeEventListener('pointermove', onPointerMove);
      state.prose.removeEventListener('pointerup', onPointerUp);
      state.prose.removeEventListener('pointercancel', onPointerUp);
      state.prose.removeEventListener('contextmenu', onContextMenu);
      if (state.activePointerId !== null) {
        try {
          if (state.prose.hasPointerCapture(state.activePointerId)) state.prose.releasePointerCapture(state.activePointerId);
        } catch (err) {}
      }
      state.prose.style.cursor = '';
      state.prose.classList.remove('anno-drawing-mode');
      state.prose.classList.remove('anno-freehand-mode');
      state.prose = null;
    }
    state.slug = '';
    state.annotations = [];
    state.activeTool = null;
    state.drawing = false;
    state.activePointerId = null;
    state.activePointerType = null;
    state.lastPenAt = 0;
    state.currentPath = null;
    state.currentPoints = [];
  }

  /* 暴露给外部 */
  window.Annotation = {
    attach: attach,
    detach: detach
  };
})();
