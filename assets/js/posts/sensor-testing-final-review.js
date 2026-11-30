/* 文章模块：传感器与测试技术期末复习笔记 */
window.POSTS = window.POSTS || [];
window.POSTS.push(
{
    slug: 'sensor-testing-final-review',
    title: '传感器与测试技术期末复习笔记：误差、特性与典型传感器',
    title_en: 'Sensors and Measurement Technology Final Review: Errors, Characteristics and Typical Sensors',
    desc: '按「测试系统 → 测量误差 → 静态/动态特性 → 典型传感器 → 信号调理」的主线整理公式、指标与电路，配 7 张原理图和数据速查表，最后附 9 道期末练习题（选择/填空/计算/判断）及解析。',
    desc_en: 'Formulas, specifications and circuits organized along the chain "measurement system → errors → static/dynamic characteristics → sensors → signal conditioning", with 7 diagrams, data tables and 9 practice problems with solutions.',
    major: '工科',
    category: '传感器与测试技术',
    tags: ['传感器', '测试技术', '期末复习', '自动化'],
    date: '2026-11-30',
    minutes: 30,
    content: `
<p>传感器与测试技术的考点非常集中：<strong>误差怎么算、静态指标怎么定义、一阶/二阶系统怎么描述、电桥输出多大、几种典型传感器靠什么原理工作</strong>。计算题基本围绕"电桥 + 灵敏度 + 误差 + 动态响应"四类展开，简答题则集中在传感器原理与适用场合。这篇笔记按测试系统的信号流向梳理，公式给出适用条件，最后附 9 道练习题。</p>

<h2>一、测试系统由哪几部分组成</h2>
<p>任何测试系统都可以抽象成一条链：被测物理量经过传感器变成电信号，再经过调理、采集、处理，最后显示或记录。答题时先定位题目考的是链条上的哪一环，再调用对应公式。</p>

<figure>
<svg viewBox="0 0 760 220" role="img" aria-label="测试系统组成框图">
  <g font-size="12" fill="var(--text)" text-anchor="middle">
    <rect x="18" y="60" width="106" height="66" rx="9" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="71" y="88">被测对象</text>
    <text x="71" y="108" font-size="10.5" fill="var(--muted)">力 / 温度 / 位移</text>

    <rect x="144" y="60" width="106" height="66" rx="9" fill="var(--bg-soft)" stroke="var(--accent)"/>
    <text x="197" y="88">传感器</text>
    <text x="197" y="108" font-size="10.5" fill="var(--muted)">物理量 → 电量</text>

    <rect x="270" y="60" width="106" height="66" rx="9" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="323" y="88">信号调理</text>
    <text x="323" y="108" font-size="10.5" fill="var(--muted)">放大 / 滤波 / 电桥</text>

    <rect x="396" y="60" width="106" height="66" rx="9" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="449" y="88">数据采集</text>
    <text x="449" y="108" font-size="10.5" fill="var(--muted)">采样 / 量化 / A/D</text>

    <rect x="522" y="60" width="106" height="66" rx="9" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="575" y="88">处理分析</text>
    <text x="575" y="108" font-size="10.5" fill="var(--muted)">滤波 / 计算 / 校正</text>

    <rect x="648" y="60" width="94" height="66" rx="9" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="695" y="88">显示记录</text>
    <text x="695" y="108" font-size="10.5" fill="var(--muted)">曲线 / 报表</text>
  </g>
  <g stroke="var(--accent)" stroke-width="1.8" fill="none">
    <line x1="124" y1="93" x2="140" y2="93"/><path d="M140 93 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="250" y1="93" x2="266" y2="93"/><path d="M266 93 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="376" y1="93" x2="392" y2="93"/><path d="M392 93 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="502" y1="93" x2="518" y2="93"/><path d="M518 93 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
    <line x1="628" y1="93" x2="644" y2="93"/><path d="M644 93 l-9 -4 v8 Z" fill="var(--accent)" stroke="none"/>
  </g>
  <text x="380" y="176" font-size="11.5" fill="var(--muted)" text-anchor="middle">误差在每一环都会引入；传感器决定量程与灵敏度，调理电路决定信噪比，A/D 决定分辨力。</text>
  <text x="380" y="198" font-size="11.5" fill="var(--muted)" text-anchor="middle">静态指标看"准不准"，动态指标看"跟不跟得上"。</text>
</svg>
<figcaption>图 1　测试系统的典型组成：传感器 → 信号调理 → 数据采集 → 处理 → 显示记录，每一环都有对应的误差源。</figcaption>
</figure>

<h2>二、测量误差：三个概念必须分清</h2>
<p><strong>绝对误差</strong>是示值减真值，有量纲；<strong>相对误差</strong>是绝对误差与真值之比，无量纲；<strong>引用误差</strong>是绝对误差与仪表量程之比，仪表的<strong>精度等级</strong>就是按最大引用误差来划分的。</p>

<div class="formula">绝对误差　Δ = x − x₀<br>相对误差　γ = Δ / x₀ × 100%<br>引用误差　γ<sub>m</sub> = Δ / x<sub>FS</sub> × 100%　（x<sub>FS</sub> 为量程上限 − 下限）<br>精度等级　s ≥ |γ<sub>m</sub>|<sub>max</sub> × 100</div>

<p>例：0.5 级、量程 0~600 ℃ 的仪表，最大允许绝对误差为 0.5% × 600 = ±3 ℃。注意这个误差在全量程内是常数，所以<strong>测量值越靠近量程下限，相对误差越大</strong>——这也是"尽量在 1/3 以上量程使用仪表"的原因。</p>

<div class="table-wrap"><table>
<thead><tr><th>精度等级</th><th>最大引用误差</th><th>0~100 量程最大绝对误差</th><th>典型用途</th></tr></thead>
<tbody>
<tr><td>0.1 级</td><td>±0.1%</td><td>±0.1</td><td>标准表、实验室校准</td></tr>
<tr><td>0.2 级</td><td>±0.2%</td><td>±0.2</td><td>精密测量</td></tr>
<tr><td>0.5 级</td><td>±0.5%</td><td>±0.5</td><td>工业检测</td></tr>
<tr><td>1.0 级</td><td>±1.0%</td><td>±1.0</td><td>一般现场仪表</td></tr>
<tr><td>1.5 级</td><td>±1.5%</td><td>±1.5</td><td>指示型仪表</td></tr>
<tr><td>2.5 级</td><td>±2.5%</td><td>±2.5</td><td>粗略指示</td></tr>
</tbody>
</table></div>

<h3>2.1 误差按性质分类</h3>
<figure>
<svg viewBox="0 0 760 270" role="img" aria-label="测量误差分类树状图">
  <rect x="300" y="18" width="160" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="380" y="43" font-size="13" font-weight="700" fill="var(--accent)" text-anchor="middle">测量误差</text>

  <g stroke="var(--line)" stroke-width="1.4">
    <line x1="380" y1="58" x2="380" y2="80"/>
    <line x1="140" y1="80" x2="620" y2="80"/>
    <line x1="140" y1="80" x2="140" y2="100"/>
    <line x1="380" y1="80" x2="380" y2="100"/>
    <line x1="620" y1="80" x2="620" y2="100"/>
  </g>

  <g text-anchor="middle">
    <rect x="52" y="100" width="176" height="40" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="140" y="125" font-size="12.5" font-weight="700" fill="var(--text)">系统误差</text>

    <rect x="292" y="100" width="176" height="40" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="380" y="125" font-size="12.5" font-weight="700" fill="var(--text)">随机误差</text>

    <rect x="532" y="100" width="176" height="40" rx="8" fill="var(--bg-soft)" stroke="var(--line)"/>
    <text x="620" y="125" font-size="12.5" font-weight="700" fill="var(--text)">粗大误差</text>
  </g>

  <g font-size="11" fill="var(--text-2)" text-anchor="middle">
    <text x="140" y="172">仪器零点、标定不准</text>
    <text x="140" y="194">环境温度、安装倾斜</text>
    <text x="140" y="222" fill="var(--accent)">可通过修正消除</text>

    <text x="380" y="172">摩擦、间隙、噪声</text>
    <text x="380" y="194">读数波动、电磁干扰</text>
    <text x="380" y="222" fill="var(--accent)">用多次测量取平均抑制</text>

    <text x="620" y="172">读数错误、记录错误</text>
    <text x="620" y="194">仪表突然故障</text>
    <text x="620" y="222" fill="var(--accent)">按 3σ 准则剔除</text>
  </g>
</svg>
<figcaption>图 2　误差按性质分三类：系统误差可修正，随机误差靠统计平均抑制，粗大误差必须剔除。</figcaption>
</figure>

<div class="table-wrap"><table>
<thead><tr><th>类型</th><th>产生原因</th><th>特点</th><th>处理方法</th></tr></thead>
<tbody>
<tr><td>系统误差</td><td>仪表标定、安装、环境条件</td><td>重复测量时大小方向基本不变</td><td>修正值、对称测量、替代法</td></tr>
<tr><td>随机误差</td><td>摩擦、间隙、噪声、读数波动</td><td>单次无规律，多次服从统计分布</td><td>多次测量取算术平均</td></tr>
<tr><td>粗大误差</td><td>操作失误、仪表故障</td><td>明显偏离正常值</td><td>3σ 准则或格拉布斯准则剔除</td></tr>
</tbody>
</table></div>

<p>随机误差的标准差用贝塞尔公式估计，测量结果的 A 类不确定度取平均值的标准差：</p>
<div class="formula">σ = √[ Σ(x<sub>i</sub> − x̄)² / (n − 1) ]<br>u<sub>A</sub> = σ / √n　（n 次测量的平均值）<br>3σ 准则：|x<sub>i</sub> − x̄| &gt; 3σ 判为粗大误差并剔除</div>

<h2>三、静态特性：六个指标</h2>
<div class="table-wrap"><table>
<thead><tr><th>指标</th><th>定义</th><th>表达式 / 说明</th></tr></thead>
<tbody>
<tr><td>灵敏度</td><td>输出增量与输入增量之比</td><td>S = Δy / Δx，非线性时取 dy/dx</td></tr>
<tr><td>线性度</td><td>实际特性偏离拟合直线的最大程度</td><td>γ<sub>L</sub> = ΔL<sub>max</sub> / y<sub>FS</sub> × 100%</td></tr>
<tr><td>迟滞</td><td>正反行程输出不一致的程度</td><td>γ<sub>H</sub> = ΔH<sub>max</sub> / y<sub>FS</sub> × 100%</td></tr>
<tr><td>重复性</td><td>同一输入多次往返输出的一致程度</td><td>用最大偏差与满量程之比表示</td></tr>
<tr><td>分辨力</td><td>能分辨的最小输入变化量</td><td>数字表为 1 个最低位，模拟表为最小刻度</td></tr>
<tr><td>漂移</td><td>输入不变时输出随时间/温度变化</td><td>零漂（零点）、灵敏漂（斜率）</td></tr>
</tbody>
</table></div>

<p>记忆口诀：<strong>灵、线、迟、重、分、漂</strong>。其中线性度、迟滞、重复性都用"最大偏差 ÷ 满量程输出"表示，单位是百分比，数值越小越好。</p>

<figure>
<svg viewBox="0 0 760 320" role="img" aria-label="传感器迟滞与线性度特性曲线">
  <line x1="80" y1="260" x2="700" y2="260" stroke="var(--text-2)" stroke-width="1.4"/>
  <line x1="80" y1="260" x2="80" y2="40" stroke="var(--text-2)" stroke-width="1.4"/>
  <path d="M80 40 l-4 11 h8 Z" fill="var(--text-2)"/>
  <path d="M700 260 l-11 -4 v8 Z" fill="var(--text-2)"/>
  <text x="690" y="282" font-size="11.5" fill="var(--muted)" text-anchor="end">输入 x</text>
  <text x="66" y="52" font-size="11.5" fill="var(--muted)" text-anchor="end">输出 y</text>

  <line x1="80" y1="260" x2="640" y2="70" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="7 5"/>
  <path d="M80 260 C 200 212 330 158 450 116 C 530 90 590 76 640 70" fill="none" stroke="var(--accent)" stroke-width="2.2"/>
  <path d="M640 70 C 580 104 500 150 400 182 C 300 212 180 238 80 260" fill="none" stroke="#d97706" stroke-width="2.2"/>

  <line x1="355" y1="128" x2="355" y2="186" stroke="var(--text)" stroke-width="1.2"/>
  <line x1="347" y1="128" x2="363" y2="128" stroke="var(--text)" stroke-width="1.2"/>
  <line x1="347" y1="186" x2="363" y2="186" stroke="var(--text)" stroke-width="1.2"/>
  <text x="368" y="162" font-size="11" fill="var(--text)">ΔH<tspan baseline-shift="sub" font-size="70%">max</tspan></text>

  <path d="M520 84 l14 -3" stroke="var(--accent)" stroke-width="1.6"/>
  <text x="540" y="82" font-size="11" fill="var(--accent)">正行程</text>
  <path d="M540 118 l14 -3" stroke="#d97706" stroke-width="1.6"/>
  <text x="560" y="122" font-size="11" fill="#d97706">反行程</text>
  <text x="170" y="96" font-size="11" fill="var(--muted)">拟合直线</text>
  <path d="M168 104 L210 92" stroke="var(--muted)" stroke-width="1"/>

  <text x="380" y="302" font-size="11.5" fill="var(--muted)" text-anchor="middle">迟滞：同一输入下正、反行程输出的最大差值 ΔH<tspan baseline-shift="sub" font-size="70%">max</tspan>；线性度：实际曲线与拟合直线的最大偏差 ΔL<tspan baseline-shift="sub" font-size="70%">max</tspan></text>
</svg>
<figcaption>图 3　迟滞与线性度：两条曲线围成的"环"越窄，迟滞越小；实际曲线越贴近虚线拟合直线，线性度越好。</figcaption>
</figure>

<h2>四、动态特性：一阶与二阶</h2>
<p>静态特性回答"测得准不准"，动态特性回答"变化跟不跟得上"。考试只考两类模型：一阶（含热电偶、RC 滤波）和二阶（含加速度计、测力传感器）。</p>

<h3>4.1 一阶系统</h3>
<div class="formula">微分方程　τ·dy/dt + y = K·x<br>传递函数　H(s) = K / (τs + 1)<br>阶跃响应　y(t) = K(1 − e<sup>−t/τ</sup>)<br>幅频特性　A(ω) = K / √(1 + (ωτ)²)</div>
<p><strong>时间常数 τ</strong> 是核心参数：t = τ 时输出达到稳态值的 63.2%；t = 3τ 达到 95%；t = 4τ 达到 98%；t = 5τ 达到 99%。τ 越小，响应越快，通频带越宽。测量变化较快的信号时，要求 τ 远小于信号变化周期。</p>

<h3>4.2 二阶系统</h3>
<div class="formula">传递函数　H(s) = K·ω<sub>n</sub>² / (s² + 2ζω<sub>n</sub>s + ω<sub>n</sub>²)<br>超调量　M<sub>p</sub> = e<sup>−ζπ/√(1−ζ²)</sup> × 100%　（0 &lt; ζ &lt; 1）<br>峰值时间　t<sub>p</sub> = π / (ω<sub>n</sub>√(1−ζ²))<br>不失真条件　幅频特性为常数，相频特性为线性</div>

<div class="table-wrap"><table>
<thead><tr><th>阻尼比 ζ</th><th>超调量 M<sub>p</sub></th><th>动态表现</th><th>典型用途</th></tr></thead>
<tbody>
<tr><td>0.1</td><td>72.9%</td><td>剧烈振荡，多次超调</td><td>不允许用于测量</td></tr>
<tr><td>0.3</td><td>37.2%</td><td>明显振荡</td><td>快速响应场合</td></tr>
<tr><td>0.5</td><td>16.3%</td><td>有一定超调</td><td>一般动态测量</td></tr>
<tr><td>0.707</td><td>4.6%</td><td>接近最佳平坦</td><td>综合性能最好</td></tr>
<tr><td>1.0</td><td>0</td><td>临界阻尼，无超调</td><td>要求无过冲</td></tr>
</tbody>
</table></div>

<figure>
<svg viewBox="0 0 760 320" role="img" aria-label="一阶与二阶系统阶跃响应曲线">
  <text x="210" y="28" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">一阶系统阶跃响应</text>
  <line x1="70" y1="260" x2="360" y2="260" stroke="var(--text-2)" stroke-width="1.3"/>
  <line x1="70" y1="260" x2="70" y2="50" stroke="var(--text-2)" stroke-width="1.3"/>
  <text x="352" y="280" font-size="10.5" fill="var(--muted)" text-anchor="end">t</text>
  <text x="58" y="62" font-size="10.5" fill="var(--muted)" text-anchor="end">y</text>
  <line x1="70" y1="80" x2="360" y2="80" stroke="var(--muted)" stroke-width="1" stroke-dasharray="5 4"/>
  <text x="64" y="84" font-size="10" fill="var(--muted)" text-anchor="end">K</text>
  <path d="M70 260 C 90 260 110 220 140 160 C 175 96 230 84 350 82" fill="none" stroke="var(--accent)" stroke-width="2.4"/>
  <line x1="140" y1="160" x2="140" y2="260" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 3"/>
  <line x1="140" y1="160" x2="70" y2="160" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="144" y="174" font-size="10.5" fill="var(--muted)">63.2%</text>
  <text x="140" y="278" font-size="10.5" fill="var(--muted)" text-anchor="middle">τ</text>

  <text x="570" y="28" font-size="13" font-weight="700" fill="var(--text)" text-anchor="middle">二阶系统阶跃响应</text>
  <line x1="430" y1="260" x2="735" y2="260" stroke="var(--text-2)" stroke-width="1.3"/>
  <line x1="430" y1="260" x2="430" y2="50" stroke="var(--text-2)" stroke-width="1.3"/>
  <text x="727" y="280" font-size="10.5" fill="var(--muted)" text-anchor="end">t</text>
  <text x="418" y="62" font-size="10.5" fill="var(--muted)" text-anchor="end">y</text>
  <line x1="430" y1="130" x2="735" y2="130" stroke="var(--muted)" stroke-width="1" stroke-dasharray="5 4"/>
  <text x="424" y="134" font-size="10" fill="var(--muted)" text-anchor="end">1.0</text>

  <path d="M430 260 C 450 260 460 70 480 68 C 500 66 512 190 545 152 C 575 118 610 132 730 130" fill="none" stroke="#d97706" stroke-width="2"/>
  <path d="M430 260 C 470 260 500 98 532 128 C 565 155 610 133 730 130" fill="none" stroke="var(--accent)" stroke-width="2.2"/>
  <path d="M430 260 C 490 260 520 132 730 130" fill="none" stroke="var(--muted)" stroke-width="2"/>

  <g font-size="10.5">
    <text x="640" y="120" fill="#d97706">ζ = 0.2</text>
    <text x="640" y="152" fill="var(--accent)">ζ = 0.7</text>
    <text x="640" y="184" fill="var(--muted)">ζ = 1.0</text>
  </g>
  <line x1="480" y1="68" x2="480" y2="130" stroke="#d97706" stroke-width="1" stroke-dasharray="3 3"/>
  <text x="484" y="62" font-size="10.5" fill="#d97706">M<tspan baseline-shift="sub" font-size="70%">p</tspan></text>
</svg>
<figcaption>图 4　阶跃响应对比：一阶系统的 τ 决定上升快慢；二阶系统 ζ 越小超调越大，ζ = 0.7 左右综合性能最好。</figcaption>
</figure>

<h2>五、典型传感器原理总表</h2>
<div class="table-wrap"><table>
<thead><tr><th>类型</th><th>物理基础</th><th>常测物理量</th><th>主要特点</th></tr></thead>
<tbody>
<tr><td>电阻应变式</td><td>金属丝应变效应</td><td>力、压力、扭矩</td><td>精度高、量程宽，需温度补偿</td></tr>
<tr><td>压阻式</td><td>半导体压阻效应</td><td>压力、加速度</td><td>灵敏度高，温度漂移大</td></tr>
<tr><td>电容式</td><td>C = εA/d</td><td>位移、液位、压力</td><td>非接触、分辨力高，易受寄生电容影响</td></tr>
<tr><td>电感式</td><td>电磁感应、自感/互感变化</td><td>位移、振动</td><td>抗干扰强，只能测金属</td></tr>
<tr><td>电涡流式</td><td>高频涡流反射</td><td>位移、转速、测厚</td><td>非接触、频响宽</td></tr>
<tr><td>压电式</td><td>压电效应</td><td>力、加速度、冲击</td><td>频响高，不能测静态量</td></tr>
<tr><td>热电偶</td><td>塞贝克效应</td><td>温度</td><td>量程宽、需冷端补偿</td></tr>
<tr><td>热电阻</td><td>电阻随温度变化</td><td>温度</td><td>精度高、稳定性好，需激励电流</td></tr>
<tr><td>霍尔式</td><td>霍尔效应</td><td>磁场、电流、转速</td><td>非接触、体积小</td></tr>
<tr><td>光电式</td><td>光电效应</td><td>光照、位置、颜色</td><td>响应快、非接触</td></tr>
<tr><td>超声波</td><td>声波反射、飞行时间</td><td>距离、液位、流量</td><td>非接触，受温度影响</td></tr>
</tbody>
</table></div>

<h2>六、电阻应变式与电桥（计算高频）</h2>
<p>金属应变片粘贴在弹性元件上，构件受力变形，应变片随之伸缩，电阻发生变化。电阻相对变化与应变成正比：</p>
<div class="formula">ΔR / R = K · ε　（K 为灵敏系数，金属应变片 K ≈ 2）<br>ε = ΔL / L　（应变，常用 με 表示，1 με = 10<sup>−6</sup>）<br>应力　σ = E · ε　（E 为弹性模量）</div>

<p>应变片接成惠斯通电桥，把电阻变化转成电压输出。四种接法的灵敏度差别很大：</p>
<div class="formula">单臂（1 片工作）　U<sub>o</sub> ≈ (U/4) · (ΔR/R) = (U/4) · K · ε<br>半桥（2 片工作）　U<sub>o</sub> ≈ (U/2) · K · ε<br>全桥（4 片工作）　U<sub>o</sub> ≈ U · K · ε<br>单臂非线性误差　γ ≈ (1/2) · K · ε</div>

<figure>
<svg viewBox="0 0 760 320" role="img" aria-label="惠斯通电桥接线示意图">
  <g stroke="var(--text-2)" stroke-width="1.8" fill="none">
    <line x1="300" y1="60" x2="430" y2="150"/>
    <line x1="430" y1="150" x2="300" y2="240"/>
    <line x1="300" y1="240" x2="170" y2="150"/>
    <line x1="170" y1="150" x2="300" y2="60"/>
  </g>
  <g fill="var(--bg-elev)" stroke="var(--accent)" stroke-width="1.4">
    <rect x="246" y="94" width="32" height="22" rx="3" transform="rotate(39 262 105)"/>
    <rect x="352" y="94" width="32" height="22" rx="3" transform="rotate(-39 368 105)"/>
    <rect x="352" y="184" width="32" height="22" rx="3" transform="rotate(39 368 195)"/>
    <rect x="246" y="184" width="32" height="22" rx="3" transform="rotate(-39 262 195)"/>
  </g>
  <g font-size="11.5" fill="var(--text)" text-anchor="middle">
    <text x="262" y="100">R1</text>
    <text x="398" y="100">R2</text>
    <text x="398" y="212">R3</text>
    <text x="262" y="212">R4</text>
  </g>

  <line x1="170" y1="150" x2="100" y2="150" stroke="var(--text-2)" stroke-width="1.8"/>
  <line x1="300" y1="60" x2="300" y2="34" stroke="var(--text-2)" stroke-width="1.4"/>
  <line x1="300" y1="240" x2="300" y2="266" stroke="var(--text-2)" stroke-width="1.4"/>
  <text x="86" y="145" font-size="12" fill="var(--text)" text-anchor="middle">+</text>
  <text x="86" y="168" font-size="12" fill="var(--text)" text-anchor="middle">−</text>
  <text x="62" y="158" font-size="12" fill="var(--muted)" text-anchor="middle">U</text>

  <line x1="430" y1="150" x2="510" y2="150" stroke="var(--text-2)" stroke-width="1.8"/>
  <circle cx="540" cy="150" r="26" fill="var(--bg-soft)" stroke="var(--text-2)" stroke-width="1.2"/>
  <text x="540" y="155" font-size="12" fill="var(--text)" text-anchor="middle">V</text>
  <line x1="566" y1="150" x2="620" y2="150" stroke="var(--text-2)" stroke-width="1.4" stroke-dasharray="4 3"/>
  <text x="628" y="146" font-size="12" fill="var(--muted)">U</text>
  <text x="640" y="160" font-size="9.5" fill="var(--muted)">o</text>

  <text x="380" y="300" font-size="11.5" fill="var(--muted)" text-anchor="middle">平衡条件：R1·R3 = R2·R4，此时 U<tspan baseline-shift="sub" font-size="70%">o</tspan> = 0；相邻桥臂应变相反可提高灵敏度并实现温度补偿</text>
</svg>
<figcaption>图 5　惠斯通电桥：四个桥臂电阻构成闭环，激励 U 加在一对对角，输出 U<sub>o</sub> 取自另一对对角。</figcaption>
</figure>

<p><strong>温度补偿</strong>有两种常用做法：桥路补偿（工作片与补偿片接相邻桥臂，感受相同温度但只有工作片受力）和自补偿（选用温度系数相反的应变片）。半桥、全桥不仅灵敏度成倍提高，还能自动抵消温度影响，所以精度要求高的场合优先用全桥。</p>

<h2>七、电容式、电感式与压电式</h2>
<h3>7.1 电容式</h3>
<div class="formula">平行板电容　C = εA / d<br>变极距（非线性）　ΔC/C ≈ −Δd/d<br>变面积（线性）　ΔC/C = ΔA/A<br>变介电常数　ΔC/C = Δε/ε</div>
<p>变极距型灵敏度高但非线性，常做成<strong>差动结构</strong>：两块定极板中间夹一块动极板，一边间隙减小、一边增大，输出差分后非线性大幅降低，灵敏度提高一倍。电容式传感器分辨力可达纳米级，但极板间电容很小（皮法级），必须用屏蔽电缆和高输入阻抗电路。</p>

<h3>7.2 电感式与电涡流式</h3>
<p>自感式通过改变气隙 δ 或衔铁面积改变磁阻，电感 L = N² / R<sub>m</sub>；气隙越小，磁阻越小，电感越大。差动电感同样能改善非线性。电涡流式利用高频线圈在金属表面产生涡流，涡流反磁场改变线圈阻抗，属于<strong>非接触测量</strong>，常用于测位移、振动、转速和金属厚度。</p>

<h3>7.3 压电式</h3>
<div class="formula">压电方程　q = d · F　（d 为压电常数，单位 C/N）<br>电荷放大器输出　U<sub>o</sub> = −q / C<sub>f</sub><br>石英 d<sub>11</sub> ≈ 2.3 pC/N；PZT 压电陶瓷 d<sub>33</sub> ≈ 300~600 pC/N</div>
<p>压电式传感器是<strong>有源传感器</strong>，受力产生电荷，但电荷会通过测量电路泄漏，因此<strong>不能测量静态量</strong>，只能测动态力、振动和冲击。配电荷放大器可以把电缆电容的影响几乎完全消除，这是它频响宽、适合动态测量的关键。</p>

<h2>八、温度传感器：热电偶与热电阻</h2>
<p>两种金属 A、B 组成闭合回路，两端温度不同会产生热电动势，这就是<strong>塞贝克效应</strong>。总电动势只与两种材料和两端温度有关，与导线长度、直径无关。</p>

<figure>
<svg viewBox="0 0 760 300" role="img" aria-label="热电偶回路与冷端补偿示意图">
  <text x="200" y="26" font-size="12.5" font-weight="700" fill="var(--text)" text-anchor="middle">热电偶回路</text>
  <path d="M140 220 L140 90 L330 90" fill="none" stroke="var(--accent)" stroke-width="2.2"/>
  <path d="M180 220 L180 150 L330 150" fill="none" stroke="#d97706" stroke-width="2.2"/>
  <line x1="140" y1="220" x2="180" y2="220" stroke="var(--text-2)" stroke-width="2.6"/>
  <circle cx="160" cy="220" r="7" fill="var(--accent)"/>
  <text x="160" y="246" font-size="11" fill="var(--text)" text-anchor="middle">热端 T</text>
  <text x="118" y="160" font-size="11" fill="var(--accent)">A</text>
  <text x="198" y="190" font-size="11" fill="#d97706">B</text>
  <line x1="330" y1="90" x2="330" y2="150" stroke="var(--text-2)" stroke-width="1.6"/>
  <circle cx="330" cy="120" r="20" fill="var(--bg-soft)" stroke="var(--text-2)" stroke-width="1.2"/>
  <text x="330" y="125" font-size="11" fill="var(--text)" text-anchor="middle">mV</text>
  <text x="330" y="76" font-size="11" fill="var(--muted)" text-anchor="middle">冷端 T0</text>

  <text x="570" y="26" font-size="12.5" font-weight="700" fill="var(--text)" text-anchor="middle">冰点槽法冷端补偿</text>
  <path d="M500 210 L500 110 L640 110" fill="none" stroke="var(--accent)" stroke-width="2.2"/>
  <path d="M530 210 L530 150 L640 150" fill="none" stroke="#d97706" stroke-width="2.2"/>
  <line x1="500" y1="210" x2="530" y2="210" stroke="var(--text-2)" stroke-width="2.6"/>
  <circle cx="515" cy="210" r="6" fill="var(--accent)"/>
  <text x="515" y="236" font-size="10.5" fill="var(--text)" text-anchor="middle">热端 T</text>

  <rect x="480" y="248" width="80" height="36" rx="6" fill="var(--bg-soft)" stroke="var(--accent)" stroke-dasharray="5 3"/>
  <text x="520" y="271" font-size="10.5" fill="var(--accent)" text-anchor="middle">0 ℃ 冰水</text>
  <line x1="500" y1="246" x2="500" y2="214" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 3"/>
  <line x1="530" y1="246" x2="530" y2="214" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 3"/>
  <circle cx="640" cy="130" r="20" fill="var(--bg-soft)" stroke="var(--text-2)" stroke-width="1.2"/>
  <text x="640" y="135" font-size="11" fill="var(--text)" text-anchor="middle">mV</text>
  <text x="586" y="96" font-size="10.5" fill="var(--muted)">冷端置于 0 ℃</text>

  <text x="380" y="296" font-size="11.5" fill="var(--muted)" text-anchor="middle">冷端温度恒为 0 ℃ 时，测得的热电动势可直接查分度表得到热端温度</text>
</svg>
<figcaption>图 6　热电偶回路：热端 T 与冷端 T<sub>0</sub> 温度不同产生热电动势；冰点槽让冷端恒为 0 ℃，可直接查分度表。</figcaption>
</figure>

<h3>8.1 三条基本定律</h3>
<ul>
<li><strong>均质导体定律</strong>：同种材料组成的闭合回路不产生热电动势，所以热电偶必须由两种不同材料组成；</li>
<li><strong>中间导体定律</strong>：接入第三种导体，只要接点温度相同，不影响总电动势——这是可以用铜导线接仪表、接补偿导线的依据；</li>
<li><strong>中间温度定律</strong>：E(T, 0) = E(T, T<sub>0</sub>) + E(T<sub>0</sub>, 0)，冷端不为 0 ℃ 时必须加上这一段修正。</li>
</ul>

<div class="table-wrap"><table>
<thead><tr><th>分度号</th><th>材料</th><th>常用量程（℃）</th><th>特点</th></tr></thead>
<tbody>
<tr><td>K</td><td>镍铬 − 镍硅</td><td>−200 ~ 1300</td><td>线性好、通用、便宜</td></tr>
<tr><td>E</td><td>镍铬 − 康铜</td><td>−200 ~ 900</td><td>灵敏度最高</td></tr>
<tr><td>J</td><td>铁 − 康铜</td><td>−200 ~ 750</td><td>便宜，易锈蚀</td></tr>
<tr><td>T</td><td>铜 − 康铜</td><td>−200 ~ 350</td><td>低温精度高</td></tr>
<tr><td>S / R</td><td>铂铑 − 铂</td><td>0 ~ 1600</td><td>贵金属，高温标准</td></tr>
<tr><td>B</td><td>铂铑30 − 铂铑6</td><td>600 ~ 1700</td><td>超高温，冷端可免补偿</td></tr>
</tbody>
</table></div>

<p><strong>热电阻</strong>与热电偶相反：不需要冷端补偿，但需要激励电流，会产生自热误差。Pt100 在 0 ℃ 时为 100 Ω，100 ℃ 时约 138.51 Ω，平均灵敏度约 0.385 Ω/℃。工业上常用<strong>三线制</strong>接法，目的是消除引线电阻带来的误差；精密测量用四线制。</p>

<h2>九、信号调理与数据采集</h2>
<p>传感器输出往往很微弱（毫伏级）或阻抗很高，必须经过放大、滤波、隔离后再送 A/D。三个关键参数：</p>
<div class="formula">低通滤波截止频率　f<sub>c</sub> = 1 / (2πRC)<br>采样定理　f<sub>s</sub> ≥ 2 f<sub>max</sub>　（工程上取 5~10 倍）<br>A/D 分辨力　Δ = FSR / 2<sup>n</sup>　（n 为位数，FSR 为满量程）<br>量化误差　≤ ±(1/2)·Δ</div>

<figure>
<svg viewBox="0 0 760 300" role="img" aria-label="连续信号采样与量化示意图">
  <line x1="70" y1="250" x2="710" y2="250" stroke="var(--text-2)" stroke-width="1.3"/>
  <line x1="70" y1="250" x2="70" y2="40" stroke="var(--text-2)" stroke-width="1.3"/>
  <text x="702" y="270" font-size="10.5" fill="var(--muted)" text-anchor="end">t</text>
  <text x="58" y="52" font-size="10.5" fill="var(--muted)" text-anchor="end">u</text>

  <path d="M70 150 C 130 60 210 60 270 150 C 330 240 410 240 470 150 C 530 60 610 60 670 150" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <g stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3">
    <line x1="120" y1="250" x2="120" y2="118"/>
    <line x1="170" y1="250" x2="170" y2="82"/>
    <line x1="220" y1="250" x2="220" y2="82"/>
    <line x1="270" y1="250" x2="270" y2="150"/>
    <line x1="320" y1="250" x2="320" y2="218"/>
    <line x1="370" y1="250" x2="370" y2="218"/>
    <line x1="420" y1="250" x2="420" y2="150"/>
    <line x1="470" y1="250" x2="470" y2="82"/>
    <line x1="520" y1="250" x2="520" y2="82"/>
    <line x1="570" y1="250" x2="570" y2="150"/>
  </g>
  <g fill="var(--accent)">
    <circle cx="120" cy="118" r="3.5"/><circle cx="170" cy="82" r="3.5"/><circle cx="220" cy="82" r="3.5"/>
    <circle cx="270" cy="150" r="3.5"/><circle cx="320" cy="218" r="3.5"/><circle cx="370" cy="218" r="3.5"/>
    <circle cx="420" cy="150" r="3.5"/><circle cx="470" cy="82" r="3.5"/><circle cx="520" cy="82" r="3.5"/>
    <circle cx="570" cy="150" r="3.5"/>
  </g>
  <path d="M120 118 L170 118 L170 82 L220 82 L220 150 L270 150 L270 218 L320 218 L320 82 L370 82 L370 150 L420 150 L420 82 L470 82 L470 150 L520 150 L520 82 L570 82"
        fill="none" stroke="#d97706" stroke-width="1.6"/>

  <line x1="120" y1="270" x2="170" y2="270" stroke="var(--text-2)" stroke-width="1.2"/>
  <path d="M120 270 l8 -3 v6 Z" fill="var(--text-2)"/>
  <path d="M170 270 l-8 -3 v6 Z" fill="var(--text-2)"/>
  <text x="145" y="288" font-size="10.5" fill="var(--muted)" text-anchor="middle">T = 1/f<tspan baseline-shift="sub" font-size="70%">s</tspan></text>

  <text x="380" y="26" font-size="11.5" fill="var(--muted)" text-anchor="middle">蓝线：连续信号　橙线：采样保持后的阶梯波　圆点：采样时刻</text>
  <text x="650" y="200" font-size="11" fill="var(--text-2)">量化台阶 Δ</text>
  <line x1="646" y1="196" x2="620" y2="190" stroke="var(--muted)" stroke-width="1"/>
</svg>
<figcaption>图 7　采样与量化：采样把连续时间离散化（满足 f<sub>s</sub> ≥ 2f<sub>max</sub>），量化把连续幅值离散化（误差不超过半个量化台阶）。</figcaption>
</figure>

<p>采样定理只保证<strong>频谱不混叠</strong>，工程上还要在 A/D 前加<strong>抗混叠低通滤波器</strong>，把 f<sub>s</sub>/2 以上的分量滤掉。否则高频噪声会"折叠"到低频，采到的数据无法还原。</p>

<h2>十、高频易错点</h2>
<ul>
<li>精度等级按<strong>引用误差</strong>算，不是相对误差；同一块表在不同测量点的相对误差不同；</li>
<li>压电式<strong>不能测静态量</strong>，但可以测准静态（变化缓慢）量，前提是电荷放大器输入阻抗足够高；</li>
<li>单臂电桥输出与 ε 近似成正比，ε 较大时非线性不可忽略；全桥输出是单臂的 4 倍；</li>
<li>热电偶加<strong>补偿导线</strong>只是把冷端延长到恒温处，并不能消除冷端温度影响，仍需冷端补偿；</li>
<li>热电阻三线制消除的是<strong>引线电阻</strong>，不是自热误差；</li>
<li>一阶系统 τ 越小响应越快，但 τ 太小会放大高频噪声，要折中；</li>
<li>采样定理的 2 倍是下限，实际工程取 5~10 倍并加抗混叠滤波；</li>
<li>线性度、迟滞、重复性都以<strong>满量程输出</strong>为分母，不要用当前测量值。</li>
</ul>

<h2>十一、练习题</h2>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">1</span>一块 0.5 级、量程 0~600 ℃ 的温度仪表，其最大允许绝对误差是多少？当示值为 100 ℃ 时，相对误差约为多少？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong></p>
      <div class="formula">Δ<sub>max</sub> = 0.5% × 600 = ±3 ℃<br>γ = 3 / 100 × 100% = 3%</div>
      <p>精度等级对应的是引用误差，绝对误差在全量程内近似不变，所以测量点越靠近下限，相对误差越大。这也是仪表应在 1/3 量程以上使用的原因。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">2</span>压电式加速度传感器为什么不能测量静态力？它适合测量什么信号？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>压电元件受力产生的电荷会通过传感器内部电阻、电缆绝缘电阻和测量电路输入电阻缓慢泄漏。静态力产生的电荷无法长期保持，输出会逐渐衰减到零，因此不能测静态量。</p>
      <p>它适合测量动态力、振动、冲击等高频信号；配电荷放大器后频响可达几千赫兹到几十千赫兹。测量准静态量时必须使用极高输入阻抗的电荷放大器，并限制低频下限。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">3</span>同一应变片分别接成单臂、半桥和全桥，在相同应变下输出灵敏度之比约为多少？哪种接法还能实现温度补偿？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答：</strong>单臂 : 半桥 : 全桥 = 1 : 2 : 4。单臂输出 U<sub>o</sub> ≈ (U/4)Kε，半桥 ≈ (U/2)Kε，全桥 ≈ UKε。</p>
      <p>半桥和全桥都能实现温度补偿：相邻桥臂的应变片感受相同温度、产生相同电阻增量，电桥差分后相互抵消；全桥还能抵消非线性误差，精度最高，但贴片工艺要求也最高。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">4</span>填空题：一阶传感器的时间常数为 τ，阶跃输入后输出达到稳态值的 63.2% 需要 ____ 时间；达到 95% 需要 ____ 时间；时间常数越小，传感器的截止频率越 ____。</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答案：</strong>1 个 τ；3 个 τ；高。</p>
      <p><strong>解析：</strong>一阶系统阶跃响应 y(t) = K(1 − e<sup>−t/τ</sup>)，t = τ 时为 63.2%，t = 3τ 时为 95%，4τ 为 98%，5τ 为 99%。截止频率 f<sub>c</sub> = 1/(2πτ)，τ 越小，f<sub>c</sub> 越高，能跟随更快的信号变化。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">5</span>填空题：对最高频率为 2 kHz 的信号进行采样，采样频率至少应为 ____；工程上通常取 ____ 倍以上，并在 A/D 前加 ____ 滤波器。</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答案：</strong>4 kHz；5~10；抗混叠低通。</p>
      <p><strong>解析：</strong>采样定理 f<sub>s</sub> ≥ 2f<sub>max</sub> 只保证频谱不混叠，是最低要求。工程上取 5~10 倍并加抗混叠低通滤波器，把 f<sub>s</sub>/2 以上的分量提前滤除，避免高频噪声折叠到低频。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">6</span>应变片灵敏系数 K = 2，应变 ε = 800 με，桥压 U = 6 V。求单臂电桥和全桥的输出电压。若要求输出不小于 10 mV，应选哪种接法？</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong></p>
      <div class="formula">ΔR/R = Kε = 2 × 800 × 10<sup>−6</sup> = 1.6 × 10<sup>−3</sup><br>单臂：U<sub>o</sub> = (6/4) × 1.6 × 10<sup>−3</sup> = 2.4 mV<br>全桥：U<sub>o</sub> = 6 × 1.6 × 10<sup>−3</sup> = 9.6 mV</div>
      <p>单臂 2.4 mV、全桥 9.6 mV，都略低于 10 mV。若要达到 10 mV，可提高桥压到 6.25 V 以上（全桥），或采用全桥并把桥压提高到 7 V；实际设计还要留出放大器和 A/D 的余量。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">7</span>二阶传感器的阻尼比 ζ = 0.5，固有频率 ω<sub>n</sub> = 100 rad/s。求超调量 M<sub>p</sub> 和峰值时间 t<sub>p</sub>。</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong></p>
      <div class="formula">M<sub>p</sub> = e<sup>−0.5π/√(1−0.25)</sup> × 100% = e<sup>−1.814</sup> × 100% ≈ 16.3%<br>t<sub>p</sub> = π / (100 × √0.75) = π / 86.6 ≈ 0.036 s</div>
      <p>超调约 16.3%，峰值时间约 36 ms。若希望超调小于 5%，应把 ζ 提高到 0.7 左右，代价是响应变慢。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">8</span>K 型热电偶测量某炉温，冷端温度为 25 ℃，测得热电动势为 30.000 mV。已知 E(25 ℃, 0 ℃) = 1.000 mV，求热端实际温度约为多少？（K 型 745 ℃ 时热电动势约 31.000 mV）</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>解：</strong>冷端不为 0 ℃，先用中间温度定律修正：</p>
      <div class="formula">E(T, 0) = E(T, 25) + E(25, 0) = 30.000 + 1.000 = 31.000 mV</div>
      <p>查 K 型分度表，31.000 mV 对应约 745 ℃，所以热端实际温度约为 745 ℃。若直接用 30.000 mV 查表会得到约 722 ℃，偏差 23 ℃，这就是必须做冷端补偿的原因。</p>
    </div>
  </details>
</div>

<div class="exercise">
  <p class="exercise-q"><span class="exercise-no">9</span>判断题：系统误差可以通过引入修正值的方法消除或减小；随机误差可以通过多次测量取平均值来抑制；粗大误差应当保留并参与平均。（　）</p>
  <details class="answer-toggle">
    <summary>查看答案解析</summary>
    <div class="answer-body">
      <p><strong>答案：</strong>错。</p>
      <p><strong>解析：</strong>前两句正确，最后一句错误。粗大误差明显偏离正常值，必须按 3σ 准则或格拉布斯准则<strong>剔除</strong>，不能参与平均，否则会严重污染测量结果。系统误差有规律、可修正；随机误差无规律，只能靠统计平均抑制。</p>
    </div>
  </details>
</div>
`
  }
);
