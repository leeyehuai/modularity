/* 文章模块：PLC 控制技术（S7-200 SMART）期末复习笔记 */
window.POSTS = window.POSTS || [];
window.POSTS.push(
{
    slug: 'plc-s7-200-smart-final-review',
    title: 'PLC 控制技术期末复习笔记：S7-200 SMART 指令与典型程序',
    title_en: 'PLC Control Technology Final Review: S7-200 SMART Instructions and Typical Programs',
    desc: '围绕 S7-200 SMART 的硬件选型、输入接线、软元件寻址、位逻辑、定时器/计数器、数据处理与模拟量换算整理考点，配 7 张原理图与时序图、完整梯形图示例，最后附 8 道期末练习题及解析。',
    desc_en: 'S7-200 SMART review covering hardware selection, input wiring, addressing, bit logic, timers/counters, data instructions and analog scaling, with 7 diagrams, ladder examples and 8 practice problems with solutions.',
    major: '工科',
    category: 'PLC',
    tags: ['PLC', 'S7-200 SMART', '西门子', '期末复习'],
    date: '2026-11-30',
    minutes: 32,
    content: `
<p>PLC 这门课的考点非常"工程化"：<strong>扫描周期怎么走、输入怎么接线、地址怎么编、定时器怎么选、模拟量怎么换算、典型梯形图怎么画</strong>。计算题几乎都落在定时器设定值和模拟量换算上，编程题则集中在起保停、正反转互锁、星三角启动这几套经典电路。这篇笔记按"硬件 → 寻址 → 指令 → 程序 → 调试"的顺序整理，最后附 8 道练习题。</p>

<h2>一、PLC 的组成与扫描周期</h2>
<p>PLC 由 CPU、存储器、输入/输出接口、电源和通信接口组成，采用<strong>循环扫描</strong>方式工作。一个扫描周期依次完成：读输入 → 执行用户程序 → 处理通信 → 自诊断 → 刷新输出。理解这个顺序，才能解释"为什么输入变了输出要等一个周期才响应"。</p>

<figure>
<svg viewBox="0 0 760 250" role="img" aria-label="PLC 扫描周期示意图">
  <g text-anchor="middle">
    <rect x="30" y="70" width="120" height="64" rx="9" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="90" y="96" font-size="12.5" font-weight="700" fill="var(--text)">读输入</text>
    <text x="90" y="116" font-size="10.5" fill="var(--muted)">采样 I 区</text>

    <rect x="180" y="70" width="140" height="64" rx="9" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="250" y="96" font-size="12.5" font-weight="700" fill="var(--text)">执行用户程序</text>
    <text x="250" y="116" font-size="10.5" fill="var(--muted)">从左到右、从上到下</text>

    <rect x="350" y="70" width="120" height="64" rx="9" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="410" y="96" font-size="12.5" font-weight="700" fill="var(--text)">通信处理</text>
    <text x="410" y="116" font-size="10.5" fill="var(--muted)">以太网 / RS485</text>

    <rect x="500" y="70" width="110" height="64" rx="9" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="555" y="96" font-size="12.5" font-weight="700" fill="var(--text)">自诊断</text>
    <text x="555" y="116" font-size="10.5" fill="var(--muted)">看门狗 / 故障</text>

    <rect x="640" y="70" width="100" height="64" rx="9" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="690" y="96" font-size="12.5" font-weight="700" fill="var(--text)">刷新输出</text>
    <text x="690" y="116" font-size="10.5" fill="var(--muted)">写 Q 区</text>
  </g>
  <g stroke="var(--accent)" stroke-width="1.8" fill="none">
    <line x1="150" y1="102" x2="176" y2="102"/><path d="M176 102 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="320" y1="102" x2="346" y2="102"/><path d="M346 102 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="470" y1="102" x2="496" y2="102"/><path d="M496 102 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="610" y1="102" x2="636" y2="102"/><path d="M636 102 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <path d="M690 134 L690 186 L90 186 L90 138" stroke-dasharray="6 4"/>
    <path d="M90 138 l-4 9 h8 Z" fill="var(--accent)" stroke="none"/>
  </g>
  <text x="380" y="212" font-size="11.5" fill="var(--muted)" text-anchor="middle">扫描周期 T = 读输入 + 程序执行 + 通信 + 自诊断 + 刷新输出；程序越长、指令越复杂，T 越大</text>
  <text x="380" y="234" font-size="11.5" fill="var(--muted)" text-anchor="middle">输出刷新只发生在周期末尾，因此同一周期内改写的 Q 值不会立刻出现在端子上</text>
</svg>
<figcaption>图 1　PLC 循环扫描：输入采样 → 程序执行 → 通信 → 自诊断 → 输出刷新，然后进入下一周期。</figcaption>
</figure>

<p><strong>响应时间</strong>是从输入端子变化到输出端子动作的时间。最坏情况下，输入变化刚好错过本周期采样，要等下一周期才能被读入，再等一个周期输出才刷新，因此最大响应时间约为 <strong>2 个扫描周期</strong>；最小约 1 个周期。对响应要求高的场合，可用<strong>立即输入/立即输出指令</strong>（如 LDI、=I）绕过映像区直接访问端子。</p>

<h2>二、S7-200 SMART 型号与选型</h2>
<div class="table-wrap"><table>
<thead><tr><th>CPU 型号</th><th>数字量输入 DI</th><th>数字量输出 DO</th><th>输出类型</th><th>典型用途</th></tr></thead>
<tbody>
<tr><td>CPU SR20</td><td>12</td><td>8</td><td>继电器</td><td>小型单机设备</td></tr>
<tr><td>CPU SR30</td><td>18</td><td>12</td><td>继电器</td><td>小型自动化站</td></tr>
<tr><td>CPU SR40</td><td>24</td><td>16</td><td>继电器</td><td>通用控制柜</td></tr>
<tr><td>CPU SR60</td><td>36</td><td>24</td><td>继电器</td><td>中型设备</td></tr>
<tr><td>CPU ST40</td><td>24</td><td>16</td><td>晶体管</td><td>高速脉冲、运动控制</td></tr>
<tr><td>CPU ST60</td><td>36</td><td>24</td><td>晶体管</td><td>多轴脉冲输出</td></tr>
<tr><td>CPU CR40</td><td>24</td><td>16</td><td>继电器</td><td>经济型、无以太网扩展</td></tr>
</tbody>
</table></div>

<p>型号命名的规律：<strong>SR</strong> = 继电器输出（Relay），<strong>ST</strong> = 晶体管输出（Transistor），<strong>CR</strong> = 经济型继电器；后面的数字表示 I/O 总点数的大致规模。ST 型支持高速脉冲输出，适合控制步进/伺服；SR 型可直接驱动接触器线圈和指示灯，但开关频率低。</p>

<div class="table-wrap"><table>
<thead><tr><th>扩展模块</th><th>点数 / 类型</th><th>用途</th></tr></thead>
<tbody>
<tr><td>EM DE08</td><td>8 DI</td><td>数字量输入扩展</td></tr>
<tr><td>EM DR08 / DT08</td><td>8 DO（继电器 / 晶体管）</td><td>数字量输出扩展</td></tr>
<tr><td>EM DR16 / DT16</td><td>16 DO（继电器 / 晶体管）</td><td>多路输出</td></tr>
<tr><td>EM AM06</td><td>4 AI + 2 AO</td><td>模拟量输入输出</td></tr>
<tr><td>EM AM03</td><td>2 AI + 1 AO</td><td>小型模拟量系统</td></tr>
<tr><td>EM AR02</td><td>2 AI（热电阻）</td><td>Pt100 / Cu50 测温</td></tr>
<tr><td>EM AE04</td><td>4 AI</td><td>电压/电流模拟量输入</td></tr>
<tr><td>EM DP01</td><td>PROFIBUS-DP 从站</td><td>接入 DP 网络</td></tr>
</tbody>
</table></div>

<h2>三、输入接线：漏型、源型与 NPN/PNP</h2>
<p>这是考试和现场都最容易出错的地方。判断依据只有一条：<strong>看公共端 1M 接的是 24V 正极还是 0V</strong>。</p>
<ul>
<li><strong>漏型输入（sinking）</strong>：1M 接 24V 负极（0V），输入点需要外部提供 24V 正信号，适用于 <strong>PNP 型传感器</strong>；</li>
<li><strong>源型输入（sourcing）</strong>：1M 接 24V 正极，输入点由外部拉低到 0V 触发，适用于 <strong>NPN 型传感器</strong>。</li>
</ul>

<figure>
<svg viewBox="0 0 760 330" role="img" aria-label="S7-200 SMART 漏型与源型输入接线示意图">
  <text x="190" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">漏型输入（1M 接 0V，接 PNP）</text>
  <rect x="60" y="50" width="270" height="240" rx="8" fill="none" stroke="var(--line)"/>
  <line x1="90" y1="80" x2="300" y2="80" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="80" y="76" font-size="11" fill="var(--muted)" text-anchor="end">24V+</text>
  <line x1="90" y1="260" x2="300" y2="260" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="80" y="264" font-size="11" fill="var(--muted)" text-anchor="end">0V</text>

  <rect x="130" y="100" width="90" height="70" rx="6" fill="var(--bg-soft)" stroke="var(--accent)"/>
  <text x="175" y="126" font-size="11" fill="var(--text)" text-anchor="middle">PNP</text>
  <text x="175" y="144" font-size="11" fill="var(--text)" text-anchor="middle">传感器</text>
  <line x1="175" y1="80" x2="175" y2="100" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="175" y1="170" x2="175" y2="196" stroke="var(--accent)" stroke-width="1.8"/>
  <text x="185" y="188" font-size="10" fill="var(--accent)">OUT</text>
  <line x1="175" y1="196" x2="250" y2="196" stroke="var(--accent)" stroke-width="1.8"/>
  <circle cx="250" cy="196" r="4" fill="var(--accent)"/>
  <text x="258" y="200" font-size="10.5" fill="var(--text)">I0.0</text>

  <rect x="250" y="220" width="52" height="22" rx="4" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="276" y="235" font-size="10" fill="var(--text)" text-anchor="middle">1M</text>
  <line x1="276" y1="242" x2="276" y2="260" stroke="var(--text-2)" stroke-width="1.4"/>
  <text x="320" y="235" font-size="10.5" fill="var(--muted)">公共端接 0V</text>

  <text x="570" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">源型输入（1M 接 24V+，接 NPN）</text>
  <rect x="440" y="50" width="270" height="240" rx="8" fill="none" stroke="var(--line)"/>
  <line x1="470" y1="80" x2="680" y2="80" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="460" y="76" font-size="11" fill="var(--muted)" text-anchor="end">24V+</text>
  <line x1="470" y1="260" x2="680" y2="260" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="460" y="264" font-size="11" fill="var(--muted)" text-anchor="end">0V</text>

  <rect x="510" y="100" width="90" height="70" rx="6" fill="var(--bg-soft)" stroke="var(--accent)"/>
  <text x="555" y="126" font-size="11" fill="var(--text)" text-anchor="middle">NPN</text>
  <text x="555" y="144" font-size="11" fill="var(--text)" text-anchor="middle">传感器</text>
  <line x1="555" y1="170" x2="555" y2="196" stroke="var(--accent)" stroke-width="1.8"/>
  <text x="565" y="188" font-size="10" fill="var(--accent)">OUT</text>
  <line x1="555" y1="196" x2="630" y2="196" stroke="var(--accent)" stroke-width="1.8"/>
  <circle cx="630" cy="196" r="4" fill="var(--accent)"/>
  <text x="638" y="200" font-size="10.5" fill="var(--text)">I0.0</text>
  <line x1="555" y1="260" x2="555" y2="170" stroke="var(--text-2)" stroke-width="1.4"/>

  <rect x="630" y="220" width="52" height="22" rx="4" fill="var(--bg-soft)" stroke="var(--line)"/>
  <text x="656" y="235" font-size="10" fill="var(--text)" text-anchor="middle">1M</text>
  <line x1="656" y1="220" x2="656" y2="80" stroke="var(--text-2)" stroke-width="1.4"/>
  <text x="700" y="150" font-size="10.5" fill="var(--muted)" text-anchor="middle">1M</text>
  <text x="700" y="164" font-size="10.5" fill="var(--muted)" text-anchor="middle">接</text>
  <text x="700" y="178" font-size="10.5" fill="var(--muted)" text-anchor="middle">24V+</text>

  <text x="380" y="312" font-size="11.5" fill="var(--muted)" text-anchor="middle">记法：公共端接 0V 收正信号（PNP），公共端接 24V+ 收负信号（NPN）；接反了输入灯不亮或常亮</text>
</svg>
<figcaption>图 2　漏型/源型输入接线：1M 接 0V 配 PNP 传感器，1M 接 24V+ 配 NPN 传感器。</figcaption>
</figure>

<p>输出侧：<strong>继电器输出</strong>可驱动交流或直流负载，但触点寿命有限、响应慢，不适合高频通断；<strong>晶体管输出</strong>只能驱动直流负载，响应快、寿命长，适合脉冲输出和高速切换，但过载能力弱，通常要加续流二极管；<strong>双向可控硅输出</strong>只用于交流负载。驱动感性负载时，直流加续流二极管，交流加 RC 吸收。</p>

<h2>四、软元件与寻址</h2>
<div class="table-wrap"><table>
<thead><tr><th>标识</th><th>名称</th><th>寻址示例</th><th>说明</th></tr></thead>
<tbody>
<tr><td>I</td><td>数字量输入</td><td>I0.0、IB0、IW0</td><td>只读，来自输入映像区</td></tr>
<tr><td>Q</td><td>数字量输出</td><td>Q0.0、QB0、QW0</td><td>程序写入，周期末刷新</td></tr>
<tr><td>M</td><td>位存储器</td><td>M0.0、MB0、MW0</td><td>中间变量、状态标志</td></tr>
<tr><td>V</td><td>变量存储器</td><td>V0.0、VB0、VW0、VD0</td><td>数据存储、配方、通讯缓冲区</td></tr>
<tr><td>SM</td><td>特殊存储器</td><td>SM0.0、SM0.1、SM0.5</td><td>系统状态与时钟脉冲</td></tr>
<tr><td>S</td><td>顺序控制继电器</td><td>S0.0 ~ S31.7</td><td>步进/顺序控制</td></tr>
<tr><td>T</td><td>定时器</td><td>T37、T96</td><td>当前值 + 位状态</td></tr>
<tr><td>C</td><td>计数器</td><td>C0、C1</td><td>当前值 + 位状态</td></tr>
<tr><td>AIW / AQW</td><td>模拟量输入/输出</td><td>AIW16、AQW32</td><td>16 位整数，0~27648</td></tr>
</tbody>
</table></div>

<p>位、字节、字、双字是同一片存储区的不同切法：1 字节 = 8 位，1 字 = 2 字节 = 16 位，1 双字 = 4 字节 = 32 位。S7-200 SMART 采用<strong>大端</strong>排列，字的高字节在低地址，例如 IW0 由 IB0（高字节）和 IB1（低字节）组成。</p>

<figure>
<svg viewBox="0 0 760 230" role="img" aria-label="位字节字双字关系示意图">
  <text x="380" y="26" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">位 · 字节 · 字 · 双字</text>

  <rect x="60" y="60" width="30" height="30" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="75" y="80" font-size="10" fill="var(--accent)" text-anchor="middle">.0</text>
  <text x="75" y="112" font-size="11" fill="var(--muted)" text-anchor="middle">1 位</text>

  <rect x="150" y="60" width="240" height="30" fill="var(--bg-soft)" stroke="var(--line)"/>
  <g stroke="var(--line-soft)">
    <line x1="180" y1="60" x2="180" y2="90"/>
    <line x1="210" y1="60" x2="210" y2="90"/>
    <line x1="240" y1="60" x2="240" y2="90"/>
    <line x1="270" y1="60" x2="270" y2="90"/>
    <line x1="300" y1="60" x2="300" y2="90"/>
    <line x1="330" y1="60" x2="330" y2="90"/>
    <line x1="360" y1="60" x2="360" y2="90"/>
  </g>
  <text x="270" y="80" font-size="11" fill="var(--text-2)" text-anchor="middle">1 字节 = 8 位（IB0）</text>
  <text x="270" y="112" font-size="11" fill="var(--muted)" text-anchor="middle">0 ~ 255（无符号）</text>

  <rect x="450" y="60" width="240" height="30" fill="var(--bg-soft)" stroke="var(--line)"/>
  <line x1="570" y1="60" x2="570" y2="90" stroke="var(--line)"/>
  <text x="510" y="80" font-size="11" fill="var(--text-2)" text-anchor="middle">IB0 高字节</text>
  <text x="630" y="80" font-size="11" fill="var(--text-2)" text-anchor="middle">IB1 低字节</text>
  <text x="570" y="112" font-size="11" fill="var(--muted)" text-anchor="middle">1 字 = 16 位（IW0）</text>

  <rect x="150" y="150" width="540" height="30" fill="var(--bg-soft)" stroke="var(--line)"/>
  <g stroke="var(--line-soft)">
    <line x1="285" y1="150" x2="285" y2="180"/>
    <line x1="420" y1="150" x2="420" y2="180"/>
    <line x1="555" y1="150" x2="555" y2="180"/>
  </g>
  <g font-size="11" fill="var(--text-2)" text-anchor="middle">
    <text x="217" y="170">IB0</text>
    <text x="352" y="170">IB1</text>
    <text x="487" y="170">IB2</text>
    <text x="622" y="170">IB3</text>
  </g>
  <text x="380" y="204" font-size="11" fill="var(--muted)" text-anchor="middle">1 双字 = 32 位（ID0 = IB0 + IB1 + IB2 + IB3），大端排列</text>
</svg>
<figcaption>图 3　位、字节、字、双字的包含关系：位是最小单位，字节 8 位、字 16 位、双字 32 位。</figcaption>
</figure>

<h2>五、位逻辑指令与经典梯形图</h2>
<div class="table-wrap"><table>
<thead><tr><th>指令</th><th>梯形图</th><th>含义</th></tr></thead>
<tbody>
<tr><td>LD / LDN</td><td>—| |— / —|/|—</td><td>常开 / 常闭触点起始</td></tr>
<tr><td>A / AN</td><td>串联常开 / 常闭</td><td>与逻辑</td></tr>
<tr><td>O / ON</td><td>并联常开 / 常闭</td><td>或逻辑</td></tr>
<tr><td>=</td><td>—( )—</td><td>输出线圈</td></tr>
<tr><td>S / R</td><td>—(S)— / —(R)—</td><td>置位 / 复位，保持到被改写</td></tr>
<tr><td>SR / RS</td><td>置位优先 / 复位优先</td><td>两个输入同时为 1 时的优先级</td></tr>
<tr><td>EU / ED</td><td>上升沿 / 下降沿</td><td>只在一个扫描周期内有效</td></tr>
<tr><td>=I</td><td>立即输出</td><td>跳过输出映像区直接写端子</td></tr>
</tbody>
</table></div>

<p><strong>双线圈</strong>是必考陷阱：同一个 Q 地址在程序中出现两次线圈输出，扫描时后面的结果会覆盖前面的结果。正确做法是用中间变量 M 汇总，最后只输出一次；或者用 S/R 指令替代重复赋值。</p>

<figure>
<svg viewBox="0 0 760 420" role="img" aria-label="起保停与正反转互锁梯形图">
  <line x1="40" y1="50" x2="40" y2="390" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="720" y1="50" x2="720" y2="390" stroke="var(--text-2)" stroke-width="2"/>

  <text x="40" y="40" font-size="11" fill="var(--muted)">L+</text>
  <text x="720" y="40" font-size="11" fill="var(--muted)" text-anchor="end">M</text>

  <text x="20" y="92" font-size="11" fill="var(--accent)" text-anchor="end">起保停</text>
  <line x1="40" y1="80" x2="110" y2="80" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="110" y1="66" x2="110" y2="94" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="66" x2="118" y2="94" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="80" x2="190" y2="80" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="190" y1="66" x2="190" y2="94" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="198" y1="66" x2="198" y2="94" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="198" y1="80" x2="280" y2="80" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="154" y="60" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.0 自锁</text>
  <text x="114" y="112" font-size="10" fill="var(--muted)" text-anchor="middle">—</text>

  <line x1="40" y1="118" x2="110" y2="118" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="110" y1="104" x2="110" y2="132" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="104" x2="118" y2="132" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="118" x2="190" y2="118" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="190" y1="80" x2="190" y2="118" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="40" y1="80" x2="40" y2="118" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="154" y="140" font-size="10.5" fill="var(--text)" text-anchor="middle">I0.0 启动</text>

  <line x1="280" y1="99" x2="340" y2="99" stroke="var(--text-2)" stroke-width="1.6"/>
  <circle cx="356" cy="99" r="16" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <line x1="372" y1="99" x2="720" y2="99" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="356" y="82" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.0</text>

  <text x="20" y="242" font-size="11" fill="var(--accent)" text-anchor="end">正转</text>
  <line x1="40" y1="230" x2="110" y2="230" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="110" y1="216" x2="110" y2="244" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="216" x2="118" y2="244" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="230" x2="190" y2="230" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="190" y1="216" x2="190" y2="244" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="198" y1="216" x2="198" y2="244" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="198" y1="230" x2="260" y2="230" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="154" y="210" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.1 自锁</text>

  <line x1="40" y1="268" x2="110" y2="268" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="110" y1="254" x2="110" y2="282" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="254" x2="118" y2="282" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="268" x2="190" y2="268" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="190" y1="230" x2="190" y2="268" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="40" y1="230" x2="40" y2="268" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="154" y="290" font-size="10.5" fill="var(--text)" text-anchor="middle">I0.1 正转启动</text>

  <line x1="260" y1="249" x2="300" y2="249" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="300" y1="235" x2="300" y2="263" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="316" y1="235" x2="316" y2="263" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="296" y1="263" x2="320" y2="237" stroke="var(--accent)" stroke-width="1.8"/>
  <line x1="316" y1="249" x2="370" y2="249" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="308" y="224" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.2 互锁</text>

  <circle cx="386" cy="249" r="16" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <line x1="402" y1="249" x2="720" y2="249" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="386" y="232" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.1</text>

  <text x="20" y="362" font-size="11" fill="var(--accent)" text-anchor="end">反转</text>
  <line x1="40" y1="350" x2="110" y2="350" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="110" y1="336" x2="110" y2="364" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="336" x2="118" y2="364" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="118" y1="350" x2="190" y2="350" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="190" y1="336" x2="190" y2="364" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="198" y1="336" x2="198" y2="364" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="198" y1="350" x2="260" y2="350" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="154" y="330" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.2 自锁</text>

  <line x1="260" y1="350" x2="300" y2="350" stroke="var(--text-2)" stroke-width="1.6"/>
  <line x1="300" y1="336" x2="300" y2="364" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="316" y1="336" x2="316" y2="364" stroke="var(--text-2)" stroke-width="2"/>
  <line x1="296" y1="364" x2="320" y2="338" stroke="var(--accent)" stroke-width="1.8"/>
  <line x1="316" y1="350" x2="370" y2="350" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="308" y="326" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.1 互锁</text>

  <circle cx="386" cy="350" r="16" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <line x1="402" y1="350" x2="720" y2="350" stroke="var(--text-2)" stroke-width="1.6"/>
  <text x="386" y="333" font-size="10.5" fill="var(--text)" text-anchor="middle">Q0.2</text>

  <text x="380" y="408" font-size="11" fill="var(--muted)" text-anchor="middle">起保停：启动 I0.0 与自锁 Q0.0 并联；正反转：输出线圈回路串入对方的常闭触点实现互锁</text>
</svg>
<figcaption>图 4　起保停与正反转互锁梯形图：自锁保持启动，互锁防止正反转同时吸合造成短路。</figcaption>
</figure>

<h2>六、定时器：编号、分辨率与设定值</h2>
<p>S7-200 SMART 的定时器分三类：<strong>TON</strong>（接通延时）、<strong>TOF</strong>（断开延时）、<strong>TONR</strong>（保持型接通延时）。定时器编号决定分辨率，设定值 PT 的单位是"分辨率"，不是秒。</p>

<div class="table-wrap"><table>
<thead><tr><th>指令</th><th>编号范围</th><th>1 ms</th><th>10 ms</th><th>100 ms</th></tr></thead>
<tbody>
<tr><td>TON / TOF</td><td>T32 ~ T63、T96 ~ T255</td><td>T32、T96</td><td>T33~T36、T97~T100</td><td>T37~T63、T101~T255</td></tr>
<tr><td>TONR</td><td>T0 ~ T31、T64 ~ T95</td><td>T0、T64</td><td>T1~T4、T65~T68</td><td>T5~T31、T69~T95</td></tr>
</tbody>
</table></div>

<div class="formula">设定值　PT = 定时时间 / 定时器分辨率<br>例：延时 10 s，用 T37（100 ms）→ PT = 10 / 0.1 = 100<br>例：延时 2 s，用 T33（10 ms）→ PT = 2 / 0.01 = 200<br>PT 为 16 位整数，最大 32767；100 ms 定时器最长约 3276.7 s</div>

<figure>
<svg viewBox="0 0 760 300" role="img" aria-label="TON 与 TOF 定时器时序图">
  <line x1="70" y1="250" x2="710" y2="250" stroke="var(--text-2)" stroke-width="1.3"/>
  <line x1="70" y1="250" x2="70" y2="30" stroke="var(--text-2)" stroke-width="1.3"/>
  <text x="700" y="270" font-size="10.5" fill="var(--muted)" text-anchor="end">t</text>

  <text x="56" y="60" font-size="10.5" fill="var(--muted)" text-anchor="end">IN</text>
  <path d="M70 75 L170 75 L170 45 L420 45 L420 75 L710 75" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <line x1="170" y1="45" x2="170" y2="75" stroke="var(--accent)" stroke-width="2"/>

  <text x="56" y="150" font-size="10.5" fill="var(--muted)" text-anchor="end">TON Q</text>
  <path d="M70 165 L270 165 L270 120 L420 120 L420 165 L710 165" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <line x1="270" y1="120" x2="270" y2="165" stroke="var(--accent)" stroke-width="2"/>

  <text x="56" y="230" font-size="10.5" fill="var(--muted)" text-anchor="end">TOF Q</text>
  <path d="M70 245 L170 245 L170 200 L470 200 L470 245 L710 245" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <line x1="170" y1="200" x2="170" y2="245" stroke="var(--accent)" stroke-width="2"/>

  <g stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 3">
    <line x1="170" y1="45" x2="170" y2="250"/>
    <line x1="270" y1="120" x2="270" y2="250"/>
    <line x1="420" y1="45" x2="420" y2="250"/>
    <line x1="470" y1="200" x2="470" y2="250"/>
  </g>

  <line x1="170" y1="262" x2="270" y2="262" stroke="var(--text-2)" stroke-width="1.2"/>
  <path d="M170 262 l8 -3 v6 Z" fill="var(--text-2)"/>
  <path d="M270 262 l-8 -3 v6 Z" fill="var(--text-2)"/>
  <text x="220" y="280" font-size="10.5" fill="var(--muted)" text-anchor="middle">PT</text>

  <line x1="420" y1="262" x2="470" y2="262" stroke="var(--text-2)" stroke-width="1.2"/>
  <path d="M420 262 l8 -3 v6 Z" fill="var(--text-2)"/>
  <path d="M470 262 l-8 -3 v6 Z" fill="var(--text-2)"/>
  <text x="445" y="280" font-size="10.5" fill="var(--muted)" text-anchor="middle">PT</text>

  <text x="380" y="22" font-size="11.5" fill="var(--muted)" text-anchor="middle">TON：IN 接通后延时 PT 才动作，IN 断开立即复位；TOF：IN 断开后延时 PT 才复位</text>
</svg>
<figcaption>图 5　TON 与 TOF 时序：TON 延时接通，TOF 延时断开；两段延时都由同一个 PT 决定。</figcaption>
</figure>

<p><strong>保持型 TONR</strong> 与 TON 的区别：IN 断开后当前值保留，下次 IN 接通继续累计，必须用复位指令清零。适合累计运行时间、流量累积等场合。</p>

<h2>七、计数器</h2>
<div class="table-wrap"><table>
<thead><tr><th>指令</th><th>引脚</th><th>功能</th><th>说明</th></tr></thead>
<tbody>
<tr><td>CTU</td><td>CU 计数、R 复位、PV 设定值</td><td>加计数</td><td>当前值 ≥ PV 时 C 位置 1</td></tr>
<tr><td>CTD</td><td>CD 计数、LD 装载、PV 设定值</td><td>减计数</td><td>当前值 ≤ 0 时 C 位置 1</td></tr>
<tr><td>CTUD</td><td>CU、CD、R、LD、PV</td><td>加减计数</td><td>双向计数，用于位置控制</td></tr>
</tbody>
</table></div>
<p>计数器编号 C0~C255，设定值范围 −32768~32767。计数的本质是"上升沿加一"，因此输入信号必须产生明确的 0→1 跳变，否则一个扫描周期内多次变化只会被记录一次。高频计数要用<strong>高速计数器 HSC</strong>，它独立于扫描周期工作。</p>

<h2>八、数据处理指令</h2>
<div class="table-wrap"><table>
<thead><tr><th>类别</th><th>指令</th><th>作用</th></tr></thead>
<tbody>
<tr><td>传送</td><td>MOV_B / MOV_W / MOV_DW / MOV_R</td><td>字节/字/双字/实数传送</td></tr>
<tr><td>比较</td><td>=B、&lt;&gt;I、&gt;=R、&lt;=D</td><td>按数据类型比较，结果作为触点</td></tr>
<tr><td>整数运算</td><td>+I、−I、*I、/I</td><td>16 位有符号整数运算</td></tr>
<tr><td>实数运算</td><td>+R、−R、*R、/R</td><td>浮点运算，需先转 REAL</td></tr>
<tr><td>移位</td><td>SHL_B、SHR_B、ROL_B、ROR_B</td><td>位左移/右移、循环移位</td></tr>
<tr><td>转换</td><td>BTI、ITB、I_D、DI_I、I_R、ROUND、TRUNC</td><td>字节/整数/双整数/实数互转</td></tr>
<tr><td>逻辑</td><td>AND_B、OR_B、XOR_B、INV_B</td><td>字节逻辑运算</td></tr>
</tbody>
</table></div>
<p>做乘除运算前先想清楚数据范围：两个 16 位整数相乘可能溢出，应先转成双整数（I_D）或实数（I_R）；除法结果要取整时，用 TRUNC 截断或 ROUND 四舍五入，不要直接赋值给整数。</p>

<h2>九、模拟量：一条公式解决所有换算</h2>
<p>S7-200 SMART 的模拟量输入是 16 位整数，<strong>0~27648</strong> 对应额定满量程。电压型 0~10 V 对应 0~27648；电流型 4~20 mA 对应 <strong>5530~27648</strong>。换算的关键是先把"原始值"映射到"工程量"。</p>

<div class="formula">0~10 V / 0~20 mA：<br>工程量 = (AIW / 27648) × (量程上限 − 量程下限) + 量程下限<br><br>4~20 mA：<br>工程量 = [(AIW − 5530) / (27648 − 5530)] × (量程上限 − 量程下限) + 量程下限<br><br>反算输出：AQW = [(工程量 − 下限) / (上限 − 下限)] × (27648 − 5530) + 5530</div>

<figure>
<svg viewBox="0 0 760 260" role="img" aria-label="模拟量 4 到 20 毫安与 5530 到 27648 对应关系图">
  <line x1="90" y1="150" x2="700" y2="150" stroke="var(--text-2)" stroke-width="1.6"/>
  <path d="M700 150 l-11 -4 v8 Z" fill="var(--text-2)"/>
  <text x="690" y="176" font-size="11" fill="var(--muted)" text-anchor="end">AIW 原始值</text>

  <g stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 3">
    <line x1="90" y1="150" x2="90" y2="86"/>
    <line x1="242" y1="150" x2="242" y2="86"/>
    <line x1="395" y1="150" x2="395" y2="86"/>
    <line x1="548" y1="150" x2="548" y2="86"/>
    <line x1="700" y1="150" x2="700" y2="86"/>
  </g>
  <g font-size="10.5" fill="var(--muted)" text-anchor="middle">
    <text x="90" y="170">5530</text>
    <text x="242" y="170">11083</text>
    <text x="395" y="170">16589</text>
    <text x="548" y="170">22118</text>
    <text x="700" y="170">27648</text>
  </g>

  <rect x="90" y="96" width="610" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <g stroke="var(--accent)" stroke-width="1">
    <line x1="242" y1="96" x2="242" y2="120"/>
    <line x1="395" y1="96" x2="395" y2="120"/>
    <line x1="548" y1="96" x2="548" y2="120"/>
  </g>

  <g font-size="11" fill="var(--text-2)" text-anchor="middle">
    <text x="90" y="66">4 mA</text>
    <text x="242" y="66">8 mA</text>
    <text x="395" y="66">12 mA</text>
    <text x="548" y="66">16 mA</text>
    <text x="700" y="66">20 mA</text>
  </g>
  <g font-size="10.5" fill="var(--muted)" text-anchor="middle">
    <text x="90" y="204">0%</text>
    <text x="242" y="204">25%</text>
    <text x="395" y="204">50%</text>
    <text x="548" y="204">75%</text>
    <text x="700" y="204">100%</text>
  </g>
  <g font-size="10.5" fill="var(--text-2)" text-anchor="middle">
    <text x="90" y="224">0.0 MPa</text>
    <text x="395" y="224">0.8 MPa</text>
    <text x="700" y="224">1.6 MPa</text>
  </g>
  <text x="380" y="248" font-size="11.5" fill="var(--muted)" text-anchor="middle">以 4~20 mA、量程 0~1.6 MPa 为例：原始值每增加 5530，工程量增加 0.4 MPa</text>
</svg>
<figcaption>图 6　模拟量线性映射：4~20 mA 对应 5530~27648，按比例映射到工程量程；0~10 V 则从 0 开始。</figcaption>
</figure>

<p>注意：未使用的模拟量通道要短接或禁用，否则悬空输入会随机跳动；模拟量接线要用屏蔽双绞线，屏蔽层单端接地；4~20 mA 的"活零点"设计能区分"信号为 0"和"断线"，这是它比 0~20 mA 更适合工业现场的原因。</p>

<h2>十、顺序控制与典型程序</h2>
<p>顺序控制推荐用<strong>步序法</strong>：每一步用一个 M 位表示，进入下一步时置位下一步、复位当前步；也可以用 S 位（SCR 指令）。关键是"步与步之间必须互锁"，避免两个动作同时执行。</p>

<div class="table-wrap"><table>
<thead><tr><th>程序</th><th>核心思路</th><th>关键点</th></tr></thead>
<tbody>
<tr><td>起保停</td><td>启动按钮与输出自锁并联</td><td>停止按钮用常闭触点</td></tr>
<tr><td>正反转</td><td>两个输出回路互串对方常闭触点</td><td>互锁 + 按钮互锁双保险</td></tr>
<tr><td>星三角降压启动</td><td>KM1+KM3 先星形启动，延时后切 KM2 三角形</td><td>切换间隔 0.3~0.5 s，防止短路</td></tr>
<tr><td>交通灯</td><td>定时器串联形成周期</td><td>用 SM0.5 做秒脉冲更简单</td></tr>
<tr><td>抢答器</td><td>先到者置位，同时复位其他路</td><td>用 S/R 指令实现互锁</td></tr>
<tr><td>小车往返</td><td>限位开关触发换向</td><td>正反转互锁 + 限位保护</td></tr>
</tbody>
</table></div>

<figure>
<svg viewBox="0 0 760 260" role="img" aria-label="星三角降压启动时序图">
  <line x1="90" y1="210" x2="700" y2="210" stroke="var(--text-2)" stroke-width="1.4"/>
  <g font-size="10.5" fill="var(--muted)" text-anchor="middle">
    <text x="90" y="230">0 s</text>
    <text x="242" y="230">3 s</text>
    <text x="318" y="230">3.5 s</text>
    <text x="548" y="230">8 s</text>
    <text x="700" y="230">10 s</text>
  </g>
  <g stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3">
    <line x1="242" y1="50" x2="242" y2="210"/>
    <line x1="318" y1="50" x2="318" y2="210"/>
    <line x1="548" y1="50" x2="548" y2="210"/>
    <line x1="700" y1="50" x2="700" y2="210"/>
  </g>

  <text x="70" y="76" font-size="11" fill="var(--text-2)" text-anchor="end">KM1 主接触器</text>
  <rect x="90" y="62" width="610" height="18" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>

  <text x="70" y="122" font-size="11" fill="var(--text-2)" text-anchor="end">KM3 星形</text>
  <rect x="90" y="108" width="228" height="18" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>

  <text x="70" y="168" font-size="11" fill="var(--text-2)" text-anchor="end">KM2 三角形</text>
  <rect x="318" y="154" width="382" height="18" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>

  <text x="380" y="34" font-size="11.5" fill="var(--muted)" text-anchor="middle">星形启动 3 s → 断电间隔 0.5 s → 三角形运行；间隔时间由定时器保证，防止相间短路</text>
</svg>
<figcaption>图 7　星三角降压启动时序：先星形降压启动，延时后断开星形接触器，间隔 0.3~0.5 s 再吸合三角形接触器。</figcaption>
</figure>

<h2>十一、调试与常见故障</h2>
<div class="table-wrap"><table>
<thead><tr><th>现象</th><th>可能原因</th><th>处理</th></tr></thead>
<tbody>
<tr><td>SF 指示灯红色常亮</td><td>程序错误、模块故障、存储卡异常</td><td>连 PLC 看信息区，检查硬件组态与程序编译</td></tr>
<tr><td>输入指示灯不亮</td><td>1M 公共端接反、传感器类型不匹配</td><td>核对漏型/源型接线，用万用表测端子电压</td></tr>
<tr><td>输出有指示但负载不动作</td><td>输出公共端未供电、负载断路</td><td>检查 1L/2L 电源与负载回路</td></tr>
<tr><td>程序下载后不运行</td><td>PLC 在 STOP 模式</td><td>切换到 RUN，检查启动模式设置</td></tr>
<tr><td>模拟量数值乱跳</td><td>通道悬空、屏蔽不良、干扰</td><td>未用通道短接，屏蔽层单端接地</td></tr>
<tr><td>通信连不上</td><td>IP 不在同一网段、网线故障</td><td>用自动获取或设同网段 IP，ping 测试</td></tr>
<tr><td>定时器不准</td><td>选错分辨率、PT 算错</td><td>按 PT = 时间 / 分辨率 重新计算</td></tr>
</tbody>
</table></div>

<p>调试三步：先<strong>空载测试</strong>（只看指示灯和状态表），再<strong>带负载点动</strong>，最后<strong>联机自动运行</strong>。善用状态图表监控 V 区、强制输入输出、交叉引用查双线圈，比反复改程序快得多。</p>

<h2>十二、练习题</h2>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">1</span>PLC 一个扫描周期内，下列顺序正确的是（　）。<br>A. 刷新输出 → 读输入 → 执行程序　　B. 读输入 → 执行程序 → 刷新输出<br>C. 执行程序 → 读输入 → 刷新输出　　D. 读输入 → 刷新输出 → 执行程序</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答案：</strong>B。</p>
      <p><strong>解析：</strong>PLC 采用循环扫描：先采样输入并写入输入映像区，再执行用户程序，最后把输出映像区刷新到输出端子。因此输入变化到输出响应存在一个到两个周期的滞后。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">2</span>使用 T37 实现 5 s 延时，PT 应设为多少？若改用 T33，PT 又是多少？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong>T37 为 100 ms 分辨率：</p>
      <div class="formula">PT = 5 s / 0.1 s = 50</div>
      <p>T33 为 10 ms 分辨率：</p>
      <div class="formula">PT = 5 s / 0.01 s = 500</div>
      <p>同样延时 5 s，分辨率越高 PT 越大，但定时越精确。PT 上限 32767，所以 100 ms 定时器最长约 3276.7 s，超过时要级联定时器或用计数器扩展。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">3</span>填空题：S7-200 SMART 中，字 IW0 由字节 ____ 和 ____ 组成，其中高字节是 ____；双字 ID0 占 ____ 个字节。</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答案：</strong>IB0；IB1；IB0；4。</p>
      <p><strong>解析：</strong>S7-200 SMART 采用大端排列，字的高字节存放在低地址。IW0 = IB0（高字节）+ IB1（低字节）；双字 32 位，占 4 个字节（IB0~IB3）。做字节与字互转时尤其要注意高低字节顺序。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">4</span>判断题：同一个输出线圈 Q0.0 在程序中可以多次使用，PLC 会按先后顺序依次执行，最终所有结果都有效。（　）</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答案：</strong>错。</p>
      <p><strong>解析：</strong>这就是"双线圈"问题。扫描是从上到下顺序执行的，同一地址的线圈每执行一次就被刷新一次，<strong>最后一次的结果才是最终结果</strong>，前面的逻辑可能被完全覆盖。正确做法是用中间继电器 M 汇总逻辑，最后只输出一次 Q0.0。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">5</span>某压力变送器输出 4~20 mA，量程 0~1.6 MPa，接入 S7-200 SMART 模拟量输入。当 AIW 读数为 11059 时，实际压力是多少？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong>4~20 mA 对应 5530~27648：</p>
      <div class="formula">P = [(11059 − 5530) / (27648 − 5530)] × (1.6 − 0) + 0<br>　 = (5529 / 22118) × 1.6<br>　 ≈ 0.25 × 1.6 = 0.4 MPa</div>
      <p>11059 正好是量程的 25%，对应 8 mA、0.4 MPa。若误按 0~27648 计算，会得到约 0.64 MPa，偏差很大——这是模拟量题最常见的错误。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">6</span>编程题：按下启动按钮 I0.0，电机 Q0.0 立即启动并自锁；运行 8 s 后自动停止；按下停止按钮 I0.1 可随时停止。请写出梯形图思路与定时器参数。</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong>用起保停 + TON 定时器，定时器到位后断开自锁。</p>
      <div class="formula">网络 1：LD I0.0 / O Q0.0 / AN I0.1 / AN T37 / = Q0.0<br>网络 2：LD Q0.0 / TON T37, 80</div>
      <p>T37 为 100 ms 定时器，PT = 8 / 0.1 = 80。运行 8 s 后 T37 位变为 1，网络 1 中的常闭触点 T37 断开，Q0.0 失电，定时器随之复位，形成一次性延时停止。停止按钮 I0.1 用常闭触点，按下即断开自锁回路。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">7</span>星三角降压启动要求：按下启动按钮后星形运行 4 s，再间隔 0.5 s 切换到三角形。若用 T37（100 ms）分别定时，两个 PT 各为多少？为什么要留间隔？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong></p>
      <div class="formula">星形延时：PT1 = 4 / 0.1 = 40<br>切换间隔：PT2 = 0.5 / 0.1 = 5</div>
      <p>间隔的作用是让星形接触器先可靠断开、电弧熄灭，再吸合三角形接触器。若两者同时导通，电源会通过星形和三角形回路形成相间短路。工程上间隔一般取 0.3~0.5 s，并通过互锁触点再作一层保护。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">8</span>简答题：继电器输出与晶体管输出各有什么优缺点？分别适合什么负载？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong></p>
      <ul>
<li>继电器输出：可驱动交流或直流负载，导通压降小、抗过载能力强；但触点有机械寿命，开关频率低（一般不超过几赫兹），动作有声音和延迟。适合接触器线圈、指示灯、电磁阀等低频通断负载。</li>
<li>晶体管输出：无触点、寿命长、响应快，可输出高速脉冲；但只能驱动直流负载，过载能力弱，感性负载必须加续流二极管。适合步进/伺服脉冲、高速电磁阀、直流继电器等。</li>
</ul>
      <p>选型口诀：要高频、要脉冲选 ST（晶体管）；要交直流通用、要抗过载选 SR（继电器）。</p>
    </div>
  </details>
</div>
`
  }
);
