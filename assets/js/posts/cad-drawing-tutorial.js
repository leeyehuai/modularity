/* 文章模块：CAD 绘图教程：从坐标系到出图的关键操作步骤 */
window.POSTS = window.POSTS || [];
window.POSTS.push(
{
    slug: 'cad-drawing-tutorial',
    title: 'CAD 绘图教程：从坐标系到出图的关键操作步骤',
    title_en: 'CAD Drawing Tutorial: Key Operation Steps from Coordinates to Plotting',
    desc: '按「设置 → 绘制 → 编辑 → 标注 → 打印」的真实流程，整理 AutoCAD 的界面分区、坐标输入、图层与线宽、十个高频命令的标准操作步骤、标注样式与出图参数，并附 A3 图框、住宅平面图等 7 张示意图与数据速查表。',
    desc_en: 'A practical AutoCAD workflow from setup to plotting: interface layout, coordinate entry, layers and line weights, step-by-step commands, dimension styles and plot parameters, with 8 diagrams and data tables.',
    major: '工科',
    category: 'CAD',
    tags: ['CAD', 'AutoCAD', '工程制图', '绘图教程'],
    date: '2026-11-30',
    minutes: 24,
    content: `
<p>CAD 出图的质量差距，往往不在"会不会某个命令"，而在顺序：图层没规划、标注样式没设、比例没算，最后不是线宽糊成一团，就是尺寸数字全错。这篇教程按真实绘图顺序"设置 → 绘制 → 编辑 → 标注 → 打印"展开，每个环节给出可直接照做的命令序列与参数，配 7 张示意图和速查表，适合零基础入门，也适合考前快速过一遍操作要点。</p>

<h2>一、界面与坐标系：先看懂再动手</h2>
<p>AutoCAD 的工作界面可以分成五个区域：顶部功能区、左侧工具选项板、中间绘图区、右侧特性面板、底部命令行与状态栏。真正决定效率的是<strong>命令行</strong>——所有菜单点击最终都会转成一条命令，熟练后直接敲快捷键比点图标快得多。</p>

<figure>
<svg viewBox="0 0 760 430" role="img" aria-label="AutoCAD 工作界面分区示意图">
  <rect x="20" y="20" width="720" height="390" rx="8" fill="var(--bg-elev)" stroke="var(--line)"/>
  <rect x="20" y="20" width="720" height="32" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="36" y="41" font-size="12" fill="var(--text)">住宅平面图.dwg　—　AutoCAD 2024</text>

  <rect x="20" y="52" width="720" height="66" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="36" y="70" font-size="11" font-weight="700" fill="var(--accent)">功能区</text>
  <g fill="none" stroke="var(--line)">
    <rect x="30" y="78" width="90" height="30" rx="4"/>
    <rect x="132" y="78" width="90" height="30" rx="4"/>
    <rect x="234" y="78" width="90" height="30" rx="4"/>
    <rect x="336" y="78" width="90" height="30" rx="4"/>
    <rect x="438" y="78" width="90" height="30" rx="4"/>
    <rect x="540" y="78" width="90" height="30" rx="4"/>
    <rect x="642" y="78" width="86" height="30" rx="4"/>
  </g>
  <g font-size="10.5" fill="var(--text-2)" text-anchor="middle">
    <text x="75" y="97">绘图</text>
    <text x="177" y="97">修改</text>
    <text x="279" y="97">标注</text>
    <text x="381" y="97">图层</text>
    <text x="483" y="97">块</text>
    <text x="585" y="97">注释</text>
    <text x="685" y="97">视图</text>
  </g>

  <rect x="20" y="118" width="56" height="242" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="48" y="230" font-size="11" fill="var(--muted)" text-anchor="middle">特性</text>
  <text x="48" y="248" font-size="11" fill="var(--muted)" text-anchor="middle">选项板</text>

  <rect x="76" y="118" width="572" height="242" fill="var(--bg)" stroke="var(--line-soft)"/>
  <g stroke="var(--line-soft)" stroke-width="0.7" stroke-dasharray="3 4">
    <line x1="76" y1="198" x2="648" y2="198"/>
    <line x1="76" y1="278" x2="648" y2="278"/>
    <line x1="219" y1="118" x2="219" y2="360"/>
    <line x1="362" y1="118" x2="362" y2="360"/>
    <line x1="505" y1="118" x2="505" y2="360"/>
  </g>

  <g stroke="var(--accent)" stroke-width="2" fill="none">
    <rect x="150" y="150" width="210" height="150"/>
    <line x1="270" y1="150" x2="270" y2="300"/>
    <path d="M200 300 A50 50 0 0 1 250 250"/>
  </g>
  <g stroke="var(--muted)" stroke-width="1">
    <line x1="150" y1="150" x2="250" y2="150"/>
    <line x1="150" y1="149" x2="150" y2="151"/>
    <line x1="250" y1="149" x2="250" y2="151"/>
  </g>
  <text x="200" y="143" font-size="10" fill="var(--muted)" text-anchor="middle">窗 1500</text>
  <text x="330" y="232" font-size="10.5" fill="var(--muted)" text-anchor="middle">客厅</text>
  <text x="210" y="232" font-size="10.5" fill="var(--muted)" text-anchor="middle">卧室</text>

  <g stroke="var(--text-2)" stroke-width="1.4">
    <line x1="96" y1="330" x2="136" y2="330"/>
    <path d="M136 330 l-8 -3 v6 Z" fill="var(--text-2)" stroke="none"/>
    <line x1="96" y1="330" x2="96" y2="290"/>
    <path d="M96 290 l-3 8 h6 Z" fill="var(--text-2)" stroke="none"/>
  </g>
  <text x="141" y="333" font-size="10" fill="var(--muted)">X</text>
  <text x="92" y="285" font-size="10" fill="var(--muted)">Y</text>

  <g stroke="var(--text-2)" stroke-width="1" stroke-dasharray="5 4">
    <line x1="300" y1="200" x2="360" y2="250"/>
    <line x1="360" y1="200" x2="300" y2="250"/>
  </g>
  <rect x="355" y="245" width="10" height="10" fill="none" stroke="var(--text-2)" stroke-width="1"/>

  <rect x="648" y="118" width="92" height="242" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="694" y="140" font-size="11" font-weight="700" fill="var(--accent)" text-anchor="middle">特性</text>
  <g stroke="var(--line)" stroke-width="1">
    <line x1="658" y1="152" x2="730" y2="152"/>
    <line x1="658" y1="178" x2="730" y2="178"/>
    <line x1="658" y1="204" x2="730" y2="204"/>
    <line x1="658" y1="230" x2="730" y2="230"/>
    <line x1="658" y1="256" x2="730" y2="256"/>
  </g>
  <g font-size="10" fill="var(--muted)">
    <text x="658" y="170">颜色　白</text>
    <text x="658" y="196">线型　实线</text>
    <text x="658" y="222">线宽　0.5</text>
    <text x="658" y="248">图层　粗实线</text>
  </g>

  <rect x="20" y="360" width="720" height="30" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="34" y="380" font-size="11.5" fill="var(--text)">命令: _LINE 指定第一点:</text>

  <rect x="20" y="390" width="720" height="20" fill="var(--bg-elev)" stroke="var(--line)"/>
  <g font-size="10" fill="var(--muted)">
    <text x="34" y="404">栅格</text>
    <text x="82" y="404">捕捉</text>
    <text x="130" y="404">正交</text>
    <text x="178" y="404">极轴</text>
    <text x="226" y="404">对象捕捉</text>
    <text x="302" y="404">对象追踪</text>
    <text x="378" y="404">线宽</text>
    <text x="426" y="404">透明度</text>
    <text x="490" y="404">模型</text>
  </g>
</svg>
<figcaption>图 1　AutoCAD 界面五分区：① 功能区 ② 绘图区 ③ 命令行 ④ 状态栏 ⑤ 特性面板。命令行是所有操作的最终入口。</figcaption>
</figure>

<h3>1.1 三种坐标输入方式</h3>
<p>CAD 里每画一个点，都要回答"点在哪"。绝对坐标以原点 (0,0) 为基准；相对坐标以"上一点"为基准，前面加 @；极坐标用"距离 &lt; 角度"表示，角度从 X 轴正方向逆时针计算。</p>

<div class="table-wrap"><table>
<thead><tr><th>输入方式</th><th>写法</th><th>示例</th><th>含义</th></tr></thead>
<tbody>
<tr><td>绝对直角坐标</td><td>x,y</td><td>100,50</td><td>距原点右 100、上 50</td></tr>
<tr><td>相对直角坐标</td><td>@x,y</td><td>@120,0</td><td>从上一点向右 120、向上 0</td></tr>
<tr><td>绝对极坐标</td><td>距离&lt;角度</td><td>100&lt;30</td><td>距原点 100，方向 30°</td></tr>
<tr><td>相对极坐标</td><td>@距离&lt;角度</td><td>@120&lt;45</td><td>从上一点出发，长 120、45°</td></tr>
</tbody>
</table></div>

<h3>1.2 三个必须打开的开关</h3>
<ul>
<li><strong>F8 正交</strong>：锁定水平/垂直，画墙线、轴线时必开；</li>
<li><strong>F3 对象捕捉</strong>：自动吸附端点、中点、交点、圆心，保证线条真正连在一起；</li>
<li><strong>F10 极轴追踪</strong>：按增量角（常用 30°、45°）追踪斜线，画 45° 倒角、屋面斜线时替代正交。</li>
</ul>
<p>F12 打开<strong>动态输入</strong>后，可以直接在光标旁输入长度和角度，不必每次回到命令行，画连续线时效率提升最明显。</p>

<h2>二、开图前的六项标准设置</h2>
<p>这六步花五分钟，能省掉后面两小时的返工。建议把设置好的空白图另存为 <strong>.dwt 样板文件</strong>，下次直接新建。</p>

<ol>
<li><strong>UNITS（UN）</strong>：长度单位毫米，精度 0，角度十进制、精度 0.0；</li>
<li><strong>LIMITS</strong>：按图幅设图形界限（A3 输入 0,0 与 420,297），再用 Z → A 缩放到全图；</li>
<li><strong>LAYER（LA）</strong>：按"粗实线 / 细实线 / 中心线 / 虚线 / 文字 / 标注 / 辅助线"建 7 个图层，颜色、线型、线宽分开管理；</li>
<li><strong>DIMSTYLE（D）</strong>：新建标注样式，先按 1:1 设置文字高度 3.5、箭头 2.5；</li>
<li><strong>STYLE（ST）</strong>：文字样式选 gbcbig.shx（长仿宋）或宋体，宽度因子 0.7；</li>
<li><strong>打印样式</strong>：准备 monochrome.ctb，把所有颜色统一打印成黑色。</li>
</ol>

<h3>2.1 图层与线宽（GB/T 4457.4）</h3>
<div class="table-wrap"><table>
<thead><tr><th>图层名</th><th>颜色</th><th>线型</th><th>线宽</th><th>用途</th></tr></thead>
<tbody>
<tr><td>粗实线</td><td>白/黑</td><td>Continuous</td><td>0.50 mm</td><td>可见轮廓线</td></tr>
<tr><td>细实线</td><td>白/黑</td><td>Continuous</td><td>0.25 mm</td><td>尺寸线、剖面线、引出线</td></tr>
<tr><td>中心线</td><td>红</td><td>CENTER</td><td>0.25 mm</td><td>轴线、对称中心线</td></tr>
<tr><td>虚线</td><td>黄</td><td>DASHED</td><td>0.25 mm</td><td>不可见轮廓线</td></tr>
<tr><td>文字</td><td>青</td><td>Continuous</td><td>0.25 mm</td><td>图名、说明文字</td></tr>
<tr><td>标注</td><td>绿</td><td>Continuous</td><td>0.25 mm</td><td>尺寸标注</td></tr>
</tbody>
</table></div>

<p>线宽按 √2 倍分级：0.13、0.18、0.25、0.35、0.50、0.70、1.00 mm。同一张图只用 2~3 种，粗细比不小于 2:1，否则打印后层次会糊。</p>

<h3>2.2 图幅与图框尺寸</h3>
<div class="table-wrap"><table>
<thead><tr><th>图幅</th><th>尺寸 B×L（mm）</th><th>装订边 a</th><th>其余边 c</th><th>常用比例</th></tr></thead>
<tbody>
<tr><td>A0</td><td>841 × 1189</td><td>25</td><td>20</td><td>1:100、1:150</td></tr>
<tr><td>A1</td><td>594 × 841</td><td>25</td><td>20</td><td>1:50、1:100</td></tr>
<tr><td>A2</td><td>420 × 594</td><td>25</td><td>10</td><td>1:50、1:100</td></tr>
<tr><td>A3</td><td>297 × 420</td><td>25</td><td>10</td><td>1:50、1:100</td></tr>
<tr><td>A4</td><td>210 × 297</td><td>25</td><td>10</td><td>1:20、1:50</td></tr>
</tbody>
</table></div>

<figure>
<svg viewBox="0 0 760 490" role="img" aria-label="A3 图幅图框与标题栏尺寸示意图">
  <rect x="65" y="25" width="630" height="445" fill="var(--bg-elev)" stroke="var(--text-2)" stroke-width="1.2"/>
  <rect x="102.5" y="40" width="577.5" height="415" fill="none" stroke="var(--accent)" stroke-width="2"/>

  <rect x="410" y="371" width="270" height="84" fill="var(--bg-soft)" stroke="var(--accent)" stroke-width="1.4"/>
  <g stroke="var(--line)" stroke-width="1">
    <line x1="410" y1="392" x2="680" y2="392"/>
    <line x1="410" y1="413" x2="680" y2="413"/>
    <line x1="410" y1="434" x2="680" y2="434"/>
    <line x1="545" y1="371" x2="545" y2="455"/>
    <line x1="545" y1="413" x2="545" y2="455"/>
  </g>
  <g font-size="10" fill="var(--text-2)">
    <text x="420" y="385">零件 / 图样名称</text>
    <text x="420" y="406">图号　SC-01</text>
    <text x="420" y="427">比例　1:100</text>
    <text x="420" y="448">设计 / 审核 / 日期</text>
    <text x="556" y="385">材料</text>
    <text x="556" y="406">单位</text>
    <text x="556" y="427">张次</text>
    <text x="556" y="448">共 1 张</text>
  </g>

  <g stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 3">
    <line x1="40" y1="25" x2="65" y2="25"/>
    <line x1="40" y1="470" x2="65" y2="470"/>
    <line x1="65" y1="470" x2="65" y2="490"/>
  </g>
  <g stroke="var(--muted)" stroke-width="1">
    <line x1="42" y1="25" x2="42" y2="470"/>
    <path d="M42 25 l-3 8 h6 Z" fill="var(--muted)" stroke="none"/>
    <path d="M42 470 l-3 -8 h6 Z" fill="var(--muted)" stroke="none"/>
  </g>
  <text x="34" y="250" font-size="11" fill="var(--muted)" text-anchor="middle" transform="rotate(-90 34 250)">A3　297 mm</text>

  <g stroke="var(--muted)" stroke-width="1">
    <line x1="65" y1="12" x2="680" y2="12"/>
    <path d="M65 12 l8 -3 v6 Z" fill="var(--muted)" stroke="none"/>
    <path d="M680 12 l-8 -3 v6 Z" fill="var(--muted)" stroke="none"/>
  </g>
  <text x="372" y="10" font-size="11" fill="var(--muted)" text-anchor="middle">420 mm</text>

  <text x="290" y="60" font-size="12" fill="var(--text)" text-anchor="middle">绘图区（模型空间按 1:1 绘制）</text>
  <text x="290" y="82" font-size="11" fill="var(--muted)" text-anchor="middle">图框线用粗实线，纸边界线不打印</text>

  <g font-size="11" fill="var(--muted)">
    <text x="705" y="402">标题栏</text>
    <text x="705" y="418">180 × 56</text>
  </g>
  <path d="M700 405 L684 405" stroke="var(--muted)" stroke-width="1"/>

  <text x="120" y="358" font-size="11" fill="var(--muted)">装订边 25 mm</text>
  <path d="M118 350 L112 350 L112 60" fill="none" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 3"/>
</svg>
<figcaption>图 2　A3 图幅（420 × 297 mm）的图框与标题栏：装订边 25 mm，其余边 10 mm；标题栏 180 × 56 mm 位于图框右下角。</figcaption>
</figure>

<h2>三、绘图命令：标准操作步骤</h2>
<p>下面每条命令都按"输入 → 关键提示 → 收尾"的顺序写，照敲即可。命令行中 <strong>↵</strong> 表示回车，<strong>空格</strong> 在 CAD 中等同于回车。</p>

<h3>3.1 直线 LINE（快捷键 L）</h3>
<div class="formula">命令: L ↵<br>指定第一个点: 100,100 ↵<br>指定下一点或 [放弃(U)]: @120,0 ↵<br>指定下一点或 [闭合(C)/放弃(U)]: @0,90 ↵<br>指定下一点或 [闭合(C)/放弃(U)]: C ↵</div>
<p>要点：连续画线时不用重复敲 L；输入 <strong>C</strong> 让首尾自动闭合；画错了按 <strong>U</strong> 回退一步，按 <strong>Esc</strong> 结束整条命令。</p>

<h3>3.2 圆 CIRCLE（C）</h3>
<div class="formula">命令: C ↵<br>指定圆心: 200,150 ↵<br>指定半径或 [直径(D)]: 40 ↵<br>—— 其它方式：2P 两点 / 3P 三点 / TTR 相切相切半径</div>

<h3>3.3 矩形 RECTANG（REC）</h3>
<div class="formula">命令: REC ↵<br>指定第一个角点: 100,100 ↵<br>指定另一个角点: @120,60 ↵<br>—— 选项：F 圆角 / C 倒角 / W 线宽</div>

<h3>3.4 偏移 OFFSET（O）——画墙体最快的命令</h3>
<div class="formula">命令: O ↵<br>指定偏移距离: 120 ↵<br>选择要偏移的对象: （点选轴线）<br>指定要偏移的那一侧上的点: （点左侧）<br>—— 连续偏移：选对象后继续点，Esc 结束</div>
<p>240 mm 墙在 1:1 模型空间里就是"轴线两侧各偏移 120"，两侧都偏移后删掉中间轴线，墙厚自然正确。</p>

<h3>3.5 修剪 TRIM（TR）</h3>
<div class="formula">命令: TR ↵<br>选择剪切边... 按 ↵ 全选<br>选择要修剪的对象: （点掉多余线段）<br>—— 按住 Shift 再点，可临时切换成延伸</div>

<figure>
<svg viewBox="0 0 760 240" role="img" aria-label="修剪与延伸命令对比示意图">
  <text x="190" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">TRIM　修剪</text>
  <line x1="180" y1="55" x2="180" y2="190" stroke="var(--accent)" stroke-width="2.4"/>
  <text x="180" y="48" font-size="10.5" fill="var(--accent)" text-anchor="middle">剪切边</text>
  <line x1="80" y1="90" x2="320" y2="90" stroke="var(--text-2)" stroke-width="1.8"/>
  <line x1="80" y1="140" x2="320" y2="140" stroke="var(--text-2)" stroke-width="1.8"/>
  <g stroke="#d97706" stroke-width="1.6" stroke-dasharray="6 4">
    <line x1="180" y1="90" x2="320" y2="90"/>
    <line x1="180" y1="140" x2="320" y2="140"/>
  </g>
  <g stroke="#d97706" stroke-width="1.8">
    <line x1="236" y1="82" x2="252" y2="98"/>
    <line x1="252" y1="82" x2="236" y2="98"/>
    <line x1="236" y1="132" x2="252" y2="148"/>
    <line x1="252" y1="132" x2="236" y2="148"/>
  </g>
  <text x="300" y="212" font-size="11" fill="#d97706" text-anchor="end">虚线部分被剪掉</text>

  <line x1="420" y1="55" x2="420" y2="190" stroke="var(--accent)" stroke-width="2.4"/>
  <text x="420" y="48" font-size="10.5" fill="var(--accent)" text-anchor="middle">边界</text>
  <text x="570" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">EXTEND　延伸</text>
  <line x1="470" y1="90" x2="520" y2="90" stroke="var(--text-2)" stroke-width="1.8"/>
  <line x1="470" y1="140" x2="520" y2="140" stroke="var(--text-2)" stroke-width="1.8"/>
  <g stroke="#d97706" stroke-width="1.6" stroke-dasharray="6 4">
    <line x1="520" y1="90" x2="420" y2="90"/>
    <line x1="520" y1="140" x2="420" y2="140"/>
  </g>
  <g fill="#d97706">
    <path d="M424 90 l12 -4 v8 Z"/>
    <path d="M424 140 l12 -4 v8 Z"/>
  </g>
  <text x="575" y="212" font-size="11" fill="#d97706" text-anchor="middle">短线段延伸到边界</text>
</svg>
<figcaption>图 3　修剪（TRIM）与延伸（EXTEND）的边界逻辑：前者保留边界一侧、剪掉多余部分，后者把对象延长到边界。</figcaption>
</figure>

<h3>3.6 常用命令快捷键速查</h3>
<div class="table-wrap"><table>
<thead><tr><th>命令</th><th>快捷键</th><th>作用</th><th>常用参数</th></tr></thead>
<tbody>
<tr><td>LINE</td><td>L</td><td>直线</td><td>C 闭合、U 放弃</td></tr>
<tr><td>CIRCLE</td><td>C</td><td>圆</td><td>2P、3P、TTR</td></tr>
<tr><td>RECTANG</td><td>REC</td><td>矩形</td><td>F 圆角、W 线宽</td></tr>
<tr><td>ARC</td><td>A</td><td>圆弧</td><td>三点、圆心起端点</td></tr>
<tr><td>POLYGON</td><td>POL</td><td>正多边形</td><td>I 内接、C 外切</td></tr>
<tr><td>OFFSET</td><td>O</td><td>偏移</td><td>距离、通过点</td></tr>
<tr><td>TRIM / EXTEND</td><td>TR / EX</td><td>修剪 / 延伸</td><td>全选后逐段点选</td></tr>
<tr><td>FILLET / CHAMFER</td><td>F / CHA</td><td>圆角 / 倒角</td><td>R 半径、D 距离</td></tr>
<tr><td>MIRROR</td><td>MI</td><td>镜像</td><td>是否删除源对象</td></tr>
<tr><td>ARRAY</td><td>AR</td><td>阵列</td><td>矩形 / 环形</td></tr>
<tr><td>COPY / MOVE</td><td>CO / M</td><td>复制 / 移动</td><td>多次复制</td></tr>
<tr><td>ROTATE / SCALE</td><td>RO / SC</td><td>旋转 / 缩放</td><td>参照 R</td></tr>
<tr><td>STRETCH</td><td>S</td><td>拉伸</td><td>交叉窗口选择</td></tr>
<tr><td>HATCH</td><td>H</td><td>图案填充</td><td>边界、比例、角度</td></tr>
</tbody>
</table></div>

<h2>四、编辑命令的组合拳</h2>
<p>单条命令解决不了复杂图形，真正高效的是固定组合。画墙体的标准动作是：</p>
<div class="formula">画一条 3000 长轴线 → O 偏移 120（左右各一次）→ TR 修剪交叉处 → F 半径 0 清角 → MI 镜像到另一侧</div>
<p>画对称件时，先画一半再 MIRROR；画螺栓孔、楼梯栏杆、灯具时用 ARRAY。镜像前确认"对称轴"是真实存在的中心线，镜像后源对象是否保留要按需选择。</p>

<figure>
<svg viewBox="0 0 760 250" role="img" aria-label="镜像与环形阵列示意图">
  <text x="205" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">MIRROR　镜像</text>
  <polyline points="90,70 160,70 160,105 125,105 125,165 90,165" fill="none" stroke="var(--accent)" stroke-width="2.4"/>
  <line x1="215" y1="45" x2="215" y2="185" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="6 4"/>
  <text x="215" y="40" font-size="10.5" fill="var(--muted)" text-anchor="middle">对称轴</text>
  <polyline points="340,70 270,70 270,105 305,105 305,165 340,165" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-dasharray="7 5"/>
  <text x="205" y="220" font-size="11" fill="var(--muted)" text-anchor="middle">先画一半，再选对称轴镜像</text>

  <text x="580" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">ARRAY　环形阵列</text>
  <circle cx="580" cy="125" r="62" fill="none" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="5 4"/>
  <circle cx="580" cy="125" r="6" fill="none" stroke="var(--text-2)" stroke-width="1.4"/>
  <g fill="none" stroke="var(--accent)" stroke-width="2">
    <circle cx="580" cy="63" r="11"/>
    <circle cx="634" cy="94" r="11"/>
    <circle cx="634" cy="156" r="11"/>
    <circle cx="580" cy="187" r="11"/>
    <circle cx="526" cy="156" r="11"/>
    <circle cx="526" cy="94" r="11"/>
  </g>
  <path d="M596 76 A62 62 0 0 1 621 88" fill="none" stroke="var(--muted)" stroke-width="1"/>
  <text x="618" y="72" font-size="10" fill="var(--muted)">60°</text>
  <text x="580" y="220" font-size="11" fill="var(--muted)" text-anchor="middle">中心点 + 项目数 6 + 填充角度 360°</text>
</svg>
<figcaption>图 4　镜像与环形阵列：对称件画一半，阵列件只画一个；两者都能把重复劳动压缩成一步。</figcaption>
</figure>

<h2>五、精确绘图：对象捕捉怎么设</h2>
<p>捕捉不是越多越好。勾选太多会让光标在端点、中点、最近点之间乱跳，反而画不准。建议只保留以下 6 个：</p>
<div class="table-wrap"><table>
<thead><tr><th>捕捉模式</th><th>标记</th><th>适用场景</th></tr></thead>
<tbody>
<tr><td>端点</td><td>□</td><td>连接线段、封闭轮廓</td></tr>
<tr><td>中点</td><td>△</td><td>对称线、楼梯踏步</td></tr>
<tr><td>交点</td><td>×</td><td>墙体交接、轴线交点</td></tr>
<tr><td>圆心</td><td>○</td><td>圆孔、圆弧定位</td></tr>
<tr><td>象限点</td><td>◇</td><td>圆的正上/正右定位</td></tr>
<tr><td>垂足</td><td>⊥</td><td>画高、引垂线</td></tr>
</tbody>
</table></div>
<blockquote>标注阶段建议临时关掉"最近点"和"延长线"：尺寸界线一旦吸附到任意位置，标注值就会出现小数误差，检查时很难发现。</blockquote>

<h2>六、标注：先设样式，再标尺寸</h2>
<p>标注的所有参数都集中在"标注样式管理器（D）"里，共五个页面，按顺序设置即可：</p>
<ol>
<li><strong>线</strong>：超出尺寸线 2、起点偏移量 2（建筑图常用）；</li>
<li><strong>符号和箭头</strong>：机械用实心闭合箭头 2.5，建筑用 45° 斜线；</li>
<li><strong>文字</strong>：文字高度 3.5、从尺寸线偏移 0.8、文字对齐"ISO 标准"；</li>
<li><strong>主单位</strong>：精度 0、比例因子 1（除非图纸本身被缩放）；</li>
<li><strong>调整</strong>：全局比例 = 出图比例的分母。</li>
</ol>

<div class="formula">全局比例 DIMSCALE = 出图比例分母<br>例：模型空间 1:1 绘图，按 1:100 打印 → DIMSCALE = 100<br>此时图面字高设为 3.5，打印到纸上正好是 3.5 mm</div>

<figure>
<svg viewBox="0 0 760 290" role="img" aria-label="尺寸标注四要素示意图">
  <rect x="220" y="120" width="280" height="80" fill="var(--bg-soft)" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="220" y1="120" x2="220" y2="72" stroke="var(--accent)" stroke-width="1.2"/>
  <line x1="500" y1="120" x2="500" y2="72" stroke="var(--accent)" stroke-width="1.2"/>
  <line x1="220" y1="82" x2="500" y2="82" stroke="var(--accent)" stroke-width="1.2"/>
  <path d="M220 82 l12 -4 v8 Z" fill="var(--accent)"/>
  <path d="M500 82 l-12 -4 v8 Z" fill="var(--accent)"/>
  <text x="360" y="70" font-size="12" fill="var(--text)" text-anchor="middle">280</text>

  <line x1="250" y1="255" x2="220" y2="105" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>
  <line x1="360" y1="255" x2="360" y2="82" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>
  <line x1="475" y1="255" x2="492" y2="82" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>
  <line x1="560" y1="255" x2="400" y2="70" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>
  <g font-size="11" fill="var(--text-2)">
    <text x="250" y="270" text-anchor="middle">尺寸界线</text>
    <text x="360" y="270" text-anchor="middle">尺寸线</text>
    <text x="475" y="270" text-anchor="middle">箭头</text>
    <text x="560" y="270" text-anchor="middle">尺寸数字</text>
  </g>
  <text x="640" y="150" font-size="12" fill="var(--text)" text-anchor="middle">R40</text>
  <circle cx="640" cy="150" r="34" fill="none" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="610" y1="150" x2="670" y2="150" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 3"/>
</svg>
<figcaption>图 5　尺寸标注四要素：尺寸界线、尺寸线、箭头、尺寸数字。半径标注的前缀为 R，直径标注的前缀为 Ø。</figcaption>
</figure>

<div class="table-wrap"><table>
<thead><tr><th>标注类型</th><th>命令</th><th>快捷键</th><th>使用场景</th></tr></thead>
<tbody>
<tr><td>线性标注</td><td>DIMLINEAR</td><td>DLI</td><td>水平/垂直尺寸</td></tr>
<tr><td>对齐标注</td><td>DIMALIGNED</td><td>DAL</td><td>斜线真实长度</td></tr>
<tr><td>角度标注</td><td>DIMANGULAR</td><td>DAN</td><td>夹角、圆弧角度</td></tr>
<tr><td>半径 / 直径</td><td>DIMRADIUS / DIMDIAMETER</td><td>DRA / DDI</td><td>圆、圆弧</td></tr>
<tr><td>连续 / 基线</td><td>DIMCONTINUE / DIMBASELINE</td><td>DCO / DBA</td><td>一排尺寸、链式尺寸</td></tr>
<tr><td>引线</td><td>MLEADER</td><td>MLD</td><td>材料、做法说明</td></tr>
</tbody>
</table></div>

<p>最常见的两个错误：<strong>标注数字不是实际尺寸</strong>，去"主单位 → 比例因子"看是否被改成 2 或 100；<strong>标注字太大或太小</strong>，改"调整 → 全局比例"，不要直接改文字高度，否则同一张图里所有标注都会跟着变。</p>

<h2>七、块：把重复构件变成积木</h2>
<p>门、窗、螺栓、图框、标题栏都应做成块。块的好处是：改一个定义，全图引用同步更新；文件体积更小；还能附带属性（编号、规格）。</p>
<ol>
<li>画好构件（例如 900 宽的单开门）；</li>
<li>输入 <strong>B</strong> 打开块定义，命名"门-900"，<strong>基点选门轴</strong>（插入时抓手的位置）；</li>
<li>需要编号时先用 <strong>ATTDEF</strong> 定义属性（标记、提示、默认值）；</li>
<li>输入 <strong>I</strong> 插入，按 1:1 放置，用 <strong>RO</strong> 旋转开启方向；</li>
<li>批量修改用 <strong>BEDIT</strong> 进入块编辑器，保存后全图生效。</li>
</ol>
<div class="table-wrap"><table>
<thead><tr><th>命令</th><th>快捷键</th><th>说明</th></tr></thead>
<tbody>
<tr><td>BLOCK</td><td>B</td><td>内部块，只存在于当前图形</td></tr>
<tr><td>WBLOCK</td><td>W</td><td>写块，输出独立 .dwg 供其他图纸调用</td></tr>
<tr><td>INSERT</td><td>I</td><td>插入块，可缩放、旋转</td></tr>
<tr><td>BEDIT</td><td>BE</td><td>块编辑器，修改块定义</td></tr>
<tr><td>ATTDEF / ATTEDIT</td><td>ATT / ATE</td><td>定义与编辑块属性</td></tr>
<tr><td>XREF</td><td>XR</td><td>外部参照，引用而不并入</td></tr>
</tbody>
</table></div>

<h2>八、打印出图：五个必查项</h2>
<p>图纸在屏幕上再漂亮，打出来线宽不对也白费。按 <strong>Ctrl+P</strong> 打开打印面板，逐项核对：</p>
<ol>
<li><strong>打印机</strong>：DWG To PDF.pc3（先出 PDF 再送印）；</li>
<li><strong>图纸尺寸</strong>：ISO A3（420 × 297 mm）；</li>
<li><strong>打印区域</strong>：选"窗口"，框选图框外边界；</li>
<li><strong>打印比例</strong>：1:100（勾掉"布满图纸"，否则比例会被自动改掉）；</li>
<li><strong>打印样式表</strong>：monochrome.ctb，并勾选"打印对象线宽"。</li>
</ol>

<figure>
<svg viewBox="0 0 760 330" role="img" aria-label="CAD 线宽组与用途对照图">
  <text x="380" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">线宽组（按 √2 倍分级）</text>
  <g stroke="var(--text)" stroke-linecap="butt">
    <line x1="60" y1="62" x2="360" y2="62" stroke-width="5"/>
    <line x1="60" y1="112" x2="360" y2="112" stroke-width="3.6"/>
    <line x1="60" y1="162" x2="360" y2="162" stroke-width="2.6"/>
    <line x1="60" y1="212" x2="360" y2="212" stroke-width="1.8"/>
  </g>
  <line x1="60" y1="262" x2="360" y2="262" stroke="var(--text)" stroke-width="1.2" stroke-dasharray="18 5 4 5"/>
  <g font-size="11.5" fill="var(--text-2)">
    <text x="380" y="66">0.50 mm　粗实线：可见轮廓、剖切符号</text>
    <text x="380" y="116">0.35 mm　中粗实线：重要可见轮廓</text>
    <text x="380" y="166">0.25 mm　细实线：尺寸线、剖面线、引出线</text>
    <text x="380" y="216">0.18 mm　细点画线：轴线、中心线</text>
    <text x="380" y="266">0.13 mm　双点画线：假想轮廓、极限位置</text>
  </g>
  <text x="380" y="308" font-size="11.5" fill="var(--muted)" text-anchor="middle">同一张图只用 2~3 种线宽，粗细比不小于 2:1；线宽在图层里设定，打印时统一勾选"打印对象线宽"。</text>
</svg>
<figcaption>图 6　线宽组与用途对照：粗实线画轮廓、细实线画尺寸与剖面线、点画线画轴线，层次靠线宽而不是靠颜色。</figcaption>
</figure>

<h2>九、一张住宅平面图的完整绘制顺序</h2>
<p>把前面的命令串起来，就是一套可复用的绘图流程。以下 12 步以一套两室平面图为例，模型空间全部 1:1 绘制，最后按 1:100 出图。</p>
<ol>
<li><strong>新建 + 设置</strong>：套用样板，检查单位、图层、标注样式；</li>
<li><strong>画轴网</strong>：用 L 画第一条水平轴线，O 偏移 4200、3600 得到横向轴线；竖向同理偏移 3600、3000；</li>
<li><strong>生成墙体</strong>：O 偏移 120（轴线两侧），TR 修剪墙线交叉处，得到 240 厚墙；</li>
<li><strong>开门洞</strong>：在墙上用 O 定位门边，TR 剪掉门洞，再用 A 画 90° 开启弧；</li>
<li><strong>开窗洞</strong>：窗洞宽 1500，剪掉后画两条细实线表示窗框，中线用点画线；</li>
<li><strong>画楼梯/台阶</strong>：按踏步 280 × 150 用 O 连续偏移，AR 阵列复制；</li>
<li><strong>布置家具</strong>：插入"沙发""床"等块，用 M / RO / SC 调整位置与朝向；</li>
<li><strong>填充</strong>：H 选 ANSI31 或 SOLID，比例按图幅调，边界不闭合时先检查是否漏线；</li>
<li><strong>标注</strong>：DLI 标总尺寸，DCO 连续标分段尺寸，DRA 标圆弧半径；</li>
<li><strong>文字与图名</strong>：ST 设好字高，用 DT 或 MT 写房间名、比例、说明；</li>
<li><strong>套图框</strong>：插入 A3 图框块，SC 按 1:100 缩放图框或直接用布局视口；</li>
<li><strong>打印</strong>：Ctrl+P → 窗口框选 → 1:100 → monochrome.ctb → 预览确认线宽。</li>
</ol>

<div class="table-wrap"><table>
<thead><tr><th>构件</th><th>常用尺寸（mm）</th><th>绘图要点</th></tr></thead>
<tbody>
<tr><td>外墙 / 内墙</td><td>240 / 120</td><td>轴线两侧各偏移一半墙厚</td></tr>
<tr><td>入户门 / 卧室门 / 卫生间门</td><td>900 / 800 / 700</td><td>门洞宽度 = 门扇宽 + 安装缝</td></tr>
<tr><td>窗</td><td>1500 × 1500，窗台高 900</td><td>窗框用细实线，开启线用细实线</td></tr>
<tr><td>楼梯踏步</td><td>280 × 150</td><td>踏步宽×高，连续偏移生成</td></tr>
<tr><td>台阶</td><td>300 × 150</td><td>室外台阶，注意排水坡度</td></tr>
<tr><td>栏杆</td><td>高 900，竖杆间距 ≤ 110</td><td>阵列后统一修剪</td></tr>
</tbody>
</table></div>

<figure>
<svg viewBox="0 0 760 430" role="img" aria-label="两室住宅平面图绘制示例">
  <rect x="130" y="70" width="420" height="280" fill="none" stroke="var(--text-2)" stroke-width="2"/>
  <rect x="142" y="82" width="396" height="256" fill="none" stroke="var(--text-2)" stroke-width="1.4"/>
  <line x1="390" y1="82" x2="390" y2="338" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="402" y1="82" x2="402" y2="338" stroke="var(--text-2)" stroke-width="1.4"/>

  <line x1="200" y1="70" x2="320" y2="70" stroke="var(--bg)" stroke-width="6"/>
  <line x1="200" y1="70" x2="320" y2="70" stroke="var(--accent)" stroke-width="1.4"/>
  <line x1="200" y1="77" x2="320" y2="77" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="260" y="61" font-size="10.5" fill="var(--muted)" text-anchor="middle">窗 1500 × 1500</text>

  <line x1="470" y1="350" x2="540" y2="350" stroke="var(--bg)" stroke-width="6"/>
  <path d="M470 338 A90 90 0 0 1 540 350" fill="none" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="546" y="365" font-size="10.5" fill="var(--muted)">门 900</text>

  <path d="M142 220 L250 220 L250 338" fill="none" stroke="var(--muted)" stroke-width="1" stroke-dasharray="5 4"/>
  <text x="320" y="215" font-size="11" fill="var(--text-2)" text-anchor="middle">客厅</text>
  <text x="205" y="215" font-size="11" fill="var(--text-2)" text-anchor="middle">卧室</text>

  <g stroke="var(--accent)" stroke-width="1">
    <line x1="130" y1="380" x2="550" y2="380"/>
    <path d="M130 380 l12 -4 v8 Z" fill="var(--accent)"/>
    <path d="M550 380 l-12 -4 v8 Z" fill="var(--accent)"/>
  </g>
  <text x="340" y="398" font-size="11" fill="var(--text-2)" text-anchor="middle">8400</text>

  <g stroke="var(--accent)" stroke-width="1">
    <line x1="100" y1="70" x2="100" y2="350"/>
    <path d="M100 70 l-4 12 h8 Z" fill="var(--accent)"/>
    <path d="M100 350 l-4 -12 h8 Z" fill="var(--accent)"/>
  </g>
  <text x="86" y="214" font-size="11" fill="var(--text-2)" text-anchor="middle" transform="rotate(-90 86 214)">7200</text>

  <g stroke="var(--muted)" stroke-width="1" stroke-dasharray="5 4">
    <line x1="130" y1="40" x2="130" y2="60"/>
    <line x1="390" y1="40" x2="390" y2="60"/>
    <line x1="550" y1="40" x2="550" y2="60"/>
    <line x1="70" y1="70" x2="115" y2="70"/>
    <line x1="70" y1="350" x2="115" y2="350"/>
  </g>
  <g fill="var(--bg-elev)" stroke="var(--text-2)" stroke-width="1">
    <circle cx="130" cy="34" r="9"/>
    <circle cx="390" cy="34" r="9"/>
    <circle cx="550" cy="34" r="9"/>
    <circle cx="64" cy="70" r="9"/>
    <circle cx="64" cy="350" r="9"/>
  </g>
  <g font-size="9.5" fill="var(--text-2)" text-anchor="middle">
    <text x="130" y="37">1</text>
    <text x="390" y="37">2</text>
    <text x="550" y="37">3</text>
    <text x="64" y="73">A</text>
    <text x="64" y="353">B</text>
  </g>
</svg>
<figcaption>图 7　两室住宅平面图示例：轴网 → 墙体 → 门窗 → 家具 → 标注 → 图框，按顺序绘制，任何一步都不必回头改。</figcaption>
</figure>

<h2>十、常见错误速查</h2>
<div class="table-wrap"><table>
<thead><tr><th>现象</th><th>原因</th><th>解决办法</th></tr></thead>
<tbody>
<tr><td>线看起来是连的，填充却失败</td><td>端点没真正重合（差零点几毫米）</td><td>开 F3 端点捕捉，或 PEDIT 合并为多段线</td></tr>
<tr><td>标注数字与实际不符</td><td>主单位比例因子被改</td><td>恢复比例因子为 1，重新标注</td></tr>
<tr><td>打印后线宽全一样</td><td>没有勾选"打印对象线宽"</td><td>打印面板勾选线宽，或检查图层线宽</td></tr>
<tr><td>虚线打印成实线</td><td>线型比例 LTSCALE 太小</td><td>调大 LTSCALE，或改对象线型比例</td></tr>
<tr><td>文字显示成问号</td><td>缺少 SHX 字体</td><td>改用宋体/黑体，或用 eTransmit 打包字体</td></tr>
<tr><td>图形缩小后标注巨大</td><td>全局比例按 1:1 设置</td><td>把 DIMSCALE 改为出图比例分母</td></tr>
<tr><td>块插入后位置偏移</td><td>定义块时基点选错</td><td>BEDIT 重设基点，或重新定义块</td></tr>
<tr><td>图纸打开后外部参照丢失</td><td>XREF 路径为绝对路径</td><td>改用相对路径，或用 eTransmit 打包</td></tr>
</tbody>
</table></div>

<h2>十一、考前 / 上机前速查</h2>
<ul>
<li>画图先定图层，线宽在图层里设，不要在对象上逐条改；</li>
<li>模型空间永远按 1:1 画，比例只在标注全局比例和打印面板里体现；</li>
<li>所有操作都能用命令行完成：L、C、REC、O、TR、EX、MI、AR、CO、M、RO、SC、F、H、D、B；</li>
<li>标注三件套：D 设样式 → DLI 标线性 → DCO 连续标注；</li>
<li>出图五查：打印机、图纸尺寸、打印区域、比例、打印样式；</li>
<li>交付前用 Ctrl+P 预览，重点看线宽、文字是否压线、尺寸是否完整。</li>
</ul>
`
  }
);
