/* =====================================================================
 * 题库与自动测评 —— 题库数据（电气专业刷题神器）
 * ---------------------------------------------------------------------
 * 数据结构：
 *   window.QUIZ_BANKS = [
 *     {
 *       id: 'circuit',            // 科目 id
 *       name: '电路',            // 科目名
 *       icon: '⏢',               // 科目图标
 *       desc: '……',              // 一句话简介
 *       chapters: ['第一章', …],  // 章节标签（知识点分类）
 *       questions: [
 *         {
 *           id: 'c1-single-1',   // 题目唯一 id（错题本按此 id 收集）
 *           type: 'single',      // single=单选 | multi=多选 | judge=判断
 *           chapter: '第一章',    // 所属章节 / 知识点
 *           stem: '……',          // 题干（支持 HTML）
 *           options: ['A. …', 'B. …', 'C. …', 'D. …'],  // judge 题可省略
 *           answer: ['B'],       // 正确选项（字母数组，多选含多个）
 *           analysis: '……'       // 解析
 *         },
 *         …
 *       ]
 *     },
 *     …
 *   ]
 * ===================================================================== */
(function () {
  'use strict';

  window.QUIZ_BANKS = [
    /* ======================== 电路 ======================== */
    {
      id: 'circuit',
      name: '电路',
      icon: '⏢',
      desc: '电路定理、正弦稳态与暂态分析（课后常考）',
      chapters: ['第一章 电路模型', '第二章 电阻电路分析', '第三章 正弦稳态', '第四章 暂态分析'],
      questions: [
        {
          id: 'circuit-s1',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: '理想电压源外接可调电阻 R，当 R 增大时，电压源的端电压将（　）。',
          options: ['A. 增大', 'B. 减小', 'C. 保持不变', 'D. 先增大后减小'],
          answer: ['C'],
          analysis: '理想电压源的端电压恒等于其电动势，与外接电阻无关；端电流 I=U/R 会随 R 增大而减小。'
        },
        {
          id: 'circuit-s2',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: '叠加定理适用于下列哪种量的计算？（　）',
          options: ['A. 功率', 'B. 电压和电流', 'C. 仅电流', 'D. 仅功率'],
          answer: ['B'],
          analysis: '叠加定理只能用于线性电路中电压、电流的叠加，功率为二次量，不能直接叠加（P≠P₁+P₂）。'
        },
        {
          id: 'circuit-s3',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '某二端网络开路电压为 10 V，短路电流为 2 A，则其戴维南等效内阻为（　）。',
          options: ['A. 5 Ω', 'B. 10 Ω', 'C. 20 Ω', 'D. 2 Ω'],
          answer: ['A'],
          analysis: 'R₀ = Uoc / Isc = 10 / 2 = 5 Ω。戴维南等效内阻 = 开路电压 / 短路电流。'
        },
        {
          id: 'circuit-m1',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '关于基尔霍夫定律，下列说法正确的有（　）。',
          options: ['A. KCL 适用于任一节点，也适用于任一闭合面', 'B. KVL 适用于任一闭合回路', 'C. KCL 表达的是电流的连续性（电荷守恒）', 'D. KVL 仅适用于平面电路'],
          answer: ['A', 'B', 'C'],
          analysis: 'KCL 对节点和广义节点（闭合面）均成立，本质是电荷守恒；KVL 对任意闭合回路均成立（含非平面电路的单连支回路）。'
        },
        {
          id: 'circuit-j1',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: '在 RLC 串联电路发生谐振时，电路呈纯电阻性，且阻抗达到最小值。（　）',
          options: [],
          answer: ['T'],
          analysis: '串联谐振时 X_L = X_C，阻抗 Z = R 最小，功率因数 cosφ = 1，电路呈纯电阻性。'
        },
        {
          id: 'circuit-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: '一阶 RC 电路的时间常数 τ = R·C，τ 越大，暂态过程进行得越快。（　）',
          options: [],
          answer: ['F'],
          analysis: 'τ = RC，τ 越大暂态过程越慢（过渡过程越长）；工程上一般认为 3τ~5τ 后过渡过程结束。'
        },
        {
          id: 'circuit-s4',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: '已知某元件两端电压 U = 10 V，流过电流 I = 2 A（关联参考方向），则该元件吸收的功率为（　）。',
          options: ['A. 20 W', 'B. −20 W', 'C. 5 W', 'D. −5 W'],
          answer: ['A'],
          analysis: '关联参考方向下 P = U·I = 10 × 2 = 20 W，P > 0 表示吸收功率。'
        },
        {
          id: 'circuit-s5',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: '两个 6 Ω 电阻并联后等效电阻为（　）。',
          options: ['A. 12 Ω', 'B. 6 Ω', 'C. 3 Ω', 'D. 2 Ω'],
          answer: ['C'],
          analysis: '并联电阻 1/R = 1/6 + 1/6 = 1/3 → R = 3 Ω。'
        },
        {
          id: 'circuit-s6',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: '某正弦电压 u(t) = 100√2 sin(314t + 30°) V，其有效值与初相位分别为（　）。',
          options: ['A. 100 V，30°', 'B. 100√2 V，30°', 'C. 100 V，−30°', 'D. 50 V，30°'],
          answer: ['A'],
          analysis: '正弦量 u = Uₘsin(ωt + φ)，有效值 U = Uₘ/√2 = 100 V，初相位 φ = 30°。'
        },
        {
          id: 'circuit-s7',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: 'R-L-C 串联电路中，若感抗 X_L = 6 Ω，容抗 X_C = 2 Ω，电阻 R = 3 Ω，则总阻抗模为（　）。',
          options: ['A. 5 Ω', 'B. 11 Ω', 'C. 3 Ω', 'D. 7 Ω'],
          answer: ['A'],
          analysis: 'Z = √(R² + (X_L − X_C)²) = √(3² + 4²) = 5 Ω。'
        },
        {
          id: 'circuit-s8',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: '一阶电路三要素法公式 f(t) = f(∞) + [f(0₊) − f(∞)]e^(−t/τ) 中，f(0₊) 表示（　）。',
          options: ['A. 稳态值', 'B. 初始值', 'C. 时间常数', 'D. 暂态分量'],
          answer: ['B'],
          analysis: '三要素：f(0₊) 初始值、f(∞) 稳态值、τ 时间常数。'
        },
        {
          id: 'circuit-m2',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '关于戴维南定理，下列说法正确的有（　）。',
          options: ['A. 适用于线性二端网络', 'B. 等效内阻为独立源置零后的入端电阻', 'C. 等效电压源等于开路电压', 'D. 可直接用于非线性网络'],
          answer: ['A', 'B', 'C'],
          analysis: '戴维南定理只适用于线性网络；等效内阻=独立源置零（电压源短路/电流源开路）后的入端电阻；等效电压源=开路电压。'
        },
        {
          id: 'circuit-m3',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: '提高感性负载功率因数的意义包括（　）。',
          options: ['A. 提高设备利用率', 'B. 减少线路损耗', 'C. 提高输出电压', 'D. 增大负载电流'],
          answer: ['A', 'B', 'C'],
          analysis: '提高功率因数可减小无功电流，从而减少线路压降与损耗、提高电源设备利用率；但不改变负载本身电流（D 错）。'
        },
        {
          id: 'circuit-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: '理想电流源的端电压由外电路决定。（　）',
          options: [],
          answer: ['T'],
          analysis: '理想电流源输出电流恒定，端电压由外电路负载决定（U = I·R_load）。'
        },
        {
          id: 'circuit-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: '感性电路中，电流相位滞后于电压相位。（　）',
          options: [],
          answer: ['T'],
          analysis: '感性负载（R-L）中电流滞后电压；容性负载（R-C）中电流超前电压。'
        },
        {
          id: 'circuit-s9',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '叠加定理中，当电压源单独作用时，不作用的电流源应（　）。',
          options: ['A. 保留', 'B. 开路', 'C. 短路', 'D. 短路并保留内阻'],
          answer: ['B'],
          analysis: '不作用的电压源短路、不作用的电流源开路（保留内阻）。'
        },
        {
          id: 'circuit-s10',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '某电路有 4 个节点，选取其中 1 个作为参考节点，则用节点电压法需要列写的独立方程个数为（　）。',
          options: ['A. 3', 'B. 4', 'C. 5', 'D. 6'],
          answer: ['A'],
          analysis: '节点电压法以其余 n−1 个独立节点的电压为未知量，方程个数 = 4 − 1 = 3。'
        },
        {
          id: 'circuit-s11',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: '对称三相电源星形连接，相电压有效值为 220 V，则线电压有效值为（　）。',
          options: ['A. 220 V', 'B. 220√3 V', 'C. 220/√3 V', 'D. 440 V'],
          answer: ['B'],
          analysis: '星形连接时线电压 = √3 × 相电压，且线电压超前对应相电压 30°，故 U_L = 220√3 V ≈ 380 V。'
        },
        {
          id: 'circuit-m4',
          type: 'multi',
          difficulty: '中等',
          chapter: '第四章 暂态分析',
          stem: '关于一阶电路三要素法，下列说法正确的有（　）。',
          options: ['A. 适用于一阶线性电路', 'B. 适用于直流激励或阶跃激励', 'C. 需要求初始值、稳态值和时间常数', 'D. 同样可直接用于二阶电路'],
          answer: ['A', 'B', 'C'],
          analysis: '三要素法针对一阶线性电路在直流/阶跃激励下的响应，三个要素即 f(0₊)、f(∞)、τ；二阶电路不能用三要素法（D 错）。'
        },
        {
          id: 'circuit-m5',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: '关于 RLC 串联电路发生谐振，下列说法正确的有（　）。',
          options: ['A. 阻抗最小且为纯电阻', 'B. 电流达到最大', 'C. 电感电压与电容电压有效值相等', 'D. 电源电压与电流同相'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '串联谐振时 X_L = X_C，Z = R 最小，I = U/R 最大，U_L = U_C 且相位相反，总电压与电流同相（cosφ = 1）。'
        },
        {
          id: 'circuit-j5',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: '在只含线性电阻和独立源的电路中，叠加定理对各支路电流和电压均成立。（　）',
          options: [],
          answer: ['T'],
          analysis: '叠加定理适用于线性电路中的电压、电流这类一次量，对功率等二次量不成立。'
        },
        {
          id: 'circuit-j6',
          type: 'judge',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: '三相四线制电路中，中性线的作用是保证星形连接的不对称负载各相电压基本对称。（　）',
          options: [],
          answer: ['T'],
          analysis: '中性线为不对称负载的零序电流提供通路，强制中性点电位接近电源中性点电位，使各相电压仍近似等于相电压。'
        },
        {
          id: 'circuit-s12',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: '1 kW·h 电能等于（　）焦耳。',
          options: ['A. 3.6×10³ J', 'B. 3.6×10⁵ J', 'C. 3.6×10⁶ J', 'D. 3.6×10⁷ J'],
          answer: ['C'],
          analysis: '1 kW·h = 1000 W × 3600 s = 3.6×10⁶ J。'
        },
        {
          id: 'circuit-s13',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: '三个阻值均为 3 Ω 的电阻作星形连接，等效变换为三角形连接后，每个电阻的阻值为（　）。',
          options: ['A. 1 Ω', 'B. 3 Ω', 'C. 6 Ω', 'D. 9 Ω'],
          answer: ['D'],
          analysis: '对称星形→三角形变换：R_Δ = 3R_Y = 3 × 3 = 9 Ω。'
        },
        {
          id: 'circuit-s14',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: '实际电压源（电压 U_S 与内阻 R₀ 串联）等效为实际电流源时，电流源的电流为（　）。',
          options: ['A. U_S/R₀', 'B. U_S·R₀', 'C. R₀/U_S', 'D. U_S'],
          answer: ['A'],
          analysis: '等效条件：电流源电流 I_S = U_S/R₀，并联内阻仍为 R₀，二者端口伏安特性相同。'
        },
        {
          id: 'circuit-s15',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '线性有源二端网络向可变负载 R_L 供电，负载获得最大功率的条件是（　）。',
          options: ['A. R_L = 0', 'B. R_L = R₀（戴维南等效内阻）', 'C. R_L = 2R₀', 'D. R_L → ∞'],
          answer: ['B'],
          analysis: '最大功率传输定理：R_L = R₀ 时 P_max = U_oc²/(4R₀)，此时传输效率为 50%。'
        },
        {
          id: 'circuit-s16',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '用网孔电流法分析具有 b 条支路、n 个节点的连通电路，其独立网孔数为（　）。',
          options: ['A. b − n + 1', 'B. b − n − 1', 'C. n − 1', 'D. b + n'],
          answer: ['A'],
          analysis: '独立网孔数 = 独立回路数 = b − (n − 1) = b − n + 1。'
        },
        {
          id: 'circuit-s17',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: 'R = 3 Ω、X_L = 4 Ω 的串联电路接在 100 V 正弦电压上，电流有效值为（　）。',
          options: ['A. 10 A', 'B. 20 A', 'C. 25 A', 'D. 14 A'],
          answer: ['B'],
          analysis: '|Z| = √(R² + X_L²) = √(3² + 4²) = 5 Ω，I = U/|Z| = 100/5 = 20 A。'
        },
        {
          id: 'circuit-s18',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: 'R = 4 Ω 的电阻支路与 X_C = 3 Ω 的电容支路并联，接在 12 V 正弦电压上，总电流有效值为（　）。',
          options: ['A. 3 A', 'B. 4 A', 'C. 5 A', 'D. 7 A'],
          answer: ['C'],
          analysis: 'I_R = 12/4 = 3 A，I_C = 12/3 = 4 A，两者相位差 90°，总电流 I = √(3² + 4²) = 5 A。'
        },
        {
          id: 'circuit-s19',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: '对称三相负载作三角形连接时，线电流与相电流的关系是（　）。',
          options: ['A. 二者相等', 'B. 线电流 = √3 相电流，且超前 30°', 'C. 线电流 = √3 相电流，且滞后 30°', 'D. 线电流 = 相电流/√3'],
          answer: ['C'],
          analysis: '三角形连接时线电流为相电流的 √3 倍，相位滞后对应相电流 30°。'
        },
        {
          id: 'circuit-s20',
          type: 'single',
          difficulty: '中等',
          chapter: '第四章 暂态分析',
          stem: '一阶 RL 电路 L = 0.5 H、R = 10 Ω，其时间常数 τ 为（　）。',
          options: ['A. 0.05 s', 'B. 0.5 s', 'C. 5 s', 'D. 20 s'],
          answer: ['A'],
          analysis: 'RL 电路 τ = L/R = 0.5/10 = 0.05 s。'
        },
        {
          id: 'circuit-s21',
          type: 'single',
          difficulty: '稍难',
          chapter: '第四章 暂态分析',
          stem: 'RLC 串联电路 R = 2 Ω、L = 1 H、C = 1 F，其暂态响应属于（　）。',
          options: ['A. 过阻尼', 'B. 临界阻尼', 'C. 欠阻尼', 'D. 无阻尼'],
          answer: ['B'],
          analysis: '临界阻尼条件 R = 2√(L/C) = 2√1 = 2 Ω，与给定 R 相等，故为临界阻尼。'
        },
        {
          id: 'circuit-s22',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 正弦稳态',
          stem: '正弦稳态中，电容元件电压与电流的相位关系是（　）。',
          options: ['A. 电压超前电流 90°', 'B. 电压滞后电流 90°', 'C. 二者同相', 'D. 二者相差 180°'],
          answer: ['B'],
          analysis: '电容的伏安关系 i = C·du/dt，电流超前电压 90°，即电压滞后电流 90°。'
        },
        {
          id: 'circuit-s23',
          type: 'single',
          difficulty: '稍难',
          chapter: '第四章 暂态分析',
          stem: '一阶 RC 电路电容初始电压为 10 V，换路后稳态电压为 0，τ = 1 s，则 t = 1 s 时电容电压约为（　）。',
          options: ['A. 3.68 V', 'B. 5 V', 'C. 6.32 V', 'D. 0 V'],
          answer: ['A'],
          analysis: '零输入响应 u_C(t) = 10e^(−t/τ)，t = 1 s 时 u_C = 10e⁻¹ ≈ 3.68 V。'
        },
        {
          id: 'circuit-m6',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: '关于电流的参考方向，下列说法正确的有（　）。',
          options: ['A. 可以任意设定', 'B. 参考方向与实际方向相反时，电流值为负', 'C. 关联参考方向下可用 P = U·I 计算功率', 'D. 改变参考方向会改变实际电流方向'],
          answer: ['A', 'B', 'C'],
          analysis: '参考方向是人为设定的分析基准，不改变实际电流；结果为负只表示实际方向与参考方向相反（D 错）。'
        },
        {
          id: 'circuit-m7',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: '关于理想电源，下列说法正确的有（　）。',
          options: ['A. 理想电压源不允许短路', 'B. 理想电流源不允许开路', 'C. 理想电压源可以串联使用', 'D. 理想电流源可以串联使用'],
          answer: ['A', 'B', 'C'],
          analysis: '理想电压源短路会电流无穷大、理想电流源开路会电压无穷大，均不允许；电压源可串联，电流源应并联使用（D 错）。'
        },
        {
          id: 'circuit-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: '关于电路的“等效”，下列说法正确的有（　）。',
          options: ['A. 等效是对外电路而言的', 'B. 等效前后网络内部的功率分布一般不同', 'C. 等效变换也适用于非线性电路', 'D. 等效前后端口伏安关系相同'],
          answer: ['A', 'B', 'D'],
          analysis: '等效只保证对外端口伏安特性一致，内部功率一般不同；等效变换基于线性电路理论，不适用于非线性电路（C 错）。'
        },
        {
          id: 'circuit-m9',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: '关于对称三相电路，下列说法正确的有（　）。',
          options: ['A. 星形连接时线电压为相电压的 √3 倍', 'B. 三角形连接时线电流为相电流的 √3 倍', 'C. 对称三相电路的瞬时功率恒定', 'D. 三相三线制可用于对称负载供电'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '对称三相的线/相关系分别为 √3 倍；三相瞬时功率之和为恒定值；对称负载无需中性线，三相三线制即可。'
        },
        {
          id: 'circuit-m10',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: '提高感性负载功率因数，下列说法正确的有（　）。',
          options: ['A. 通常在负载两端并联电容', 'B. 负载消耗的有功功率基本不变', 'C. 电源输出的总电流减小', 'D. 负载自身电流明显减小'],
          answer: ['A', 'B', 'C'],
          analysis: '并联电容提供无功功率，补偿后总电流减小、功率因数提高，但负载本身电压电流不变（D 错）。'
        },
        {
          id: 'circuit-m11',
          type: 'multi',
          difficulty: '中等',
          chapter: '第四章 暂态分析',
          stem: '关于换路定则，下列说法正确的有（　）。',
          options: ['A. u_C(0₊) = u_C(0₋)', 'B. i_L(0₊) = i_L(0₋)', 'C. 电容电流可以发生跃变', 'D. 电感电压可以发生跃变'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '电容电压和电感电流不能跃变；而电容电流、电感电压不含状态变量约束，可以跃变。'
        },
        {
          id: 'circuit-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 正弦稳态',
          stem: '关于 RLC 串联谐振，下列说法正确的有（　）。',
          options: ['A. 品质因数 Q = ω₀L/R', 'B. 通频带 BW = f₀/Q', 'C. Q 越大，选择性越好', 'D. 谐振时电感电压等于电源电压'],
          answer: ['A', 'B', 'C'],
          analysis: '谐振时 U_L = U_C = Q·U，通常 Q ≫ 1，远大于电源电压（D 错）；Q 越大通频带越窄、选择性越好。'
        },
        {
          id: 'circuit-m13',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 电阻电路分析',
          stem: '使用节点电压法时，下列说法正确的有（　）。',
          options: ['A. 先选定一个参考节点', 'B. 参考节点电位设为零', 'C. 电压源支路可等效或引入电流变量处理', 'D. 节点电压方程的本质是 KVL'],
          answer: ['A', 'B', 'C'],
          analysis: '节点电压法以节点电压为未知量，对独立节点列 KCL 方程（D 错），参考节点电位取零。'
        },
        {
          id: 'circuit-m14',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 电阻电路分析',
          stem: '关于线性二端口网络，下列说法正确的有（　）。',
          options: ['A. 可用 Z、Y、T 等参数描述', 'B. 互易网络满足 Z₁₂ = Z₂₁', 'C. 对称二端口满足 Z₁₁ = Z₂₂', 'D. 所有二端口都满足 Z₁₂ = Z₂₁'],
          answer: ['A', 'B', 'C'],
          analysis: '互易（无受控源）网络才有 Z₁₂ = Z₂₁，含受控源的二端口一般不互易（D 错）。'
        },
        {
          id: 'circuit-m15',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 正弦稳态',
          stem: '关于非正弦周期电流电路，下列说法正确的有（　）。',
          options: ['A. 电流有效值等于各次谐波有效值平方和的平方根', 'B. 平均功率等于各次谐波平均功率之和', 'C. 可用叠加定理分别计算各次谐波响应', 'D. 各次谐波的频率相同'],
          answer: ['A', 'B', 'C'],
          analysis: '非正弦周期量可分解为不同频率谐波，各次频率不同（D 错），有效值与功率按各次分量分别计算后合成。'
        },
        {
          id: 'circuit-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: '改变电流的参考方向，实际电流的方向也随之改变。（　）',
          options: [],
          answer: ['F'],
          analysis: '参考方向只是分析基准，改变它只会改变电流值的正负号，实际电流方向不变。'
        },
        {
          id: 'circuit-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: '实际电压源模型与实际电流源模型在一定条件下可以等效变换。（　）',
          options: [],
          answer: ['T'],
          analysis: '当 I_S = U_S/R₀ 且内阻相同时，两种实际电源模型对外端口等效。'
        },
        {
          id: 'circuit-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: '并联谐振电路谐振时，总电流达到最小值。（　）',
          options: [],
          answer: ['T'],
          analysis: '并联谐振时导纳最小、阻抗最大，因此在电源电压一定时总电流最小。'
        },
        {
          id: 'circuit-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '第四章 暂态分析',
          stem: '换路瞬间，电容电流和电感电压都可能发生跃变。（　）',
          options: [],
          answer: ['T'],
          analysis: '不能跃变的是电容电压和电感电流；电容电流、电感电压可以跃变。'
        },
        {
          id: 'circuit-j11',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第四章 暂态分析',
          stem: 'RLC 串联电路满足 R > 2√(L/C) 时，暂态响应为过阻尼。（　）',
          options: [],
          answer: ['T'],
          analysis: '特征根为两个不相等的负实根，响应按两个衰减指数叠加，属于过阻尼（非振荡）。'
        },
        {
          id: 'circuit-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 正弦稳态',
          stem: '对称三相电路中，三个线电压的相量和为零。（　）',
          options: [],
          answer: ['T'],
          analysis: '对称三相线电压幅值相等、相位互差 120°，其相量和为零。'
        }
      ]
    },

    /* ======================== 电机学 ======================== */
    {
      id: 'motor',
      name: '电机学',
      icon: '⚙️',
      desc: '变压器、异步电机与同步电机核心原理',
      chapters: ['第一章 变压器', '第二章 异步电机', '第三章 同步电机'],
      questions: [
        {
          id: 'motor-s1',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '理想变压器原边匝数 N₁=1000，副边 N₂=200，副边接 10 Ω 电阻，则从原边看进去的等效电阻为（　）。',
          options: ['A. 50 Ω', 'B. 250 Ω', 'C. 2 Ω', 'D. 10 Ω'],
          answer: ['B'],
          analysis: '阻抗变换 R′ = (N₁/N₂)²·R_L = (1000/200)² × 10 = 25 × 10 = 250 Ω。'
        },
        {
          id: 'motor-s2',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的转差率 s = 0 时，电机处于（　）状态。',
          options: ['A. 起动', 'B. 额定运行', 'C. 理想空载（同步转速）', 'D. 制动'],
          answer: ['C'],
          analysis: 's = (n₁−n)/n₁。s=0 表示转子转速 n 等于同步转速 n₁，即理想空载运行状态；实际空载 s≈0.005。'
        },
        {
          id: 'motor-s3',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器空载电流的主要作用是（　）。',
          options: ['A. 供给铜耗', 'B. 建立主磁场（励磁）', 'C. 供给负载功率', 'D. 提高功率因数'],
          answer: ['B'],
          analysis: '空载电流很小，绝大部分是无功分量，作用是励磁、建立铁心主磁通；有功分量仅补偿铁耗。'
        },
        {
          id: 'motor-m1',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的起动方法有（　）。',
          options: ['A. 直接起动', 'B. Y-Δ 降压起动', 'C. 自耦变压器降压起动', 'D. 转子串电阻起动（绕线式）'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四种均为常用起动方法：直接起动（小容量）、Y-Δ、自耦变压器（降压限流）、绕线式转子串电阻（增大起动转矩并限流）。'
        },
        {
          id: 'motor-j1',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步发电机的转速与电网频率严格满足 n = 60f/p 的关系。（　）',
          options: [],
          answer: ['T'],
          analysis: '同步电机转子转速恒等于同步转速 n₁ = 60f/p（p 为极对数），这是“同步”的含义。'
        },
        {
          id: 'motor-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器既可变换电压、电流，也能变换阻抗和频率。（　）',
          options: [],
          answer: ['F'],
          analysis: '变压器能变电压、变电流、变阻抗，但不能改变频率（副边频率 = 原边频率）。'
        },
        {
          id: 'motor-s4',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器铁心采用硅钢片叠压而成，主要目的是（　）。',
          options: ['A. 减轻重量', 'B. 减小涡流损耗', 'C. 提高机械强度', 'D. 便于制造'],
          answer: ['B'],
          analysis: '硅钢片互相绝缘且叠片越薄，涡流回路电阻越大，涡流损耗越小。'
        },
        {
          id: 'motor-s5',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的同步转速 n₁ = 1500 r/min，则电机极对数 p 为（　）。',
          options: ['A. 1', 'B. 2', 'C. 3', 'D. 4'],
          answer: ['B'],
          analysis: 'n₁ = 60f/p → p = 60×50/1500 = 2。'
        },
        {
          id: 'motor-s6',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '绕线式三相异步电动机转子串电阻起动，主要作用是（　）。',
          options: ['A. 减小起动电流', 'B. 增大起动转矩', 'C. 提高功率因数', 'D. 提高效率'],
          answer: ['B'],
          analysis: '转子串电阻既限制起动电流又增大起动转矩（R₂增大使最大转矩对应的转差率增大）。'
        },
        {
          id: 'motor-s7',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步发电机空载运行时，气隙磁场由（　）建立。',
          options: ['A. 定子电枢反应', 'B. 转子励磁电流', 'C. 原动机转矩', 'D. 剩磁'],
          answer: ['B'],
          analysis: '空载时定子无电枢电流，主磁场完全由转子励磁绕组通入直流励磁电流建立。'
        },
        {
          id: 'motor-s8',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器空载试验通常在（　）侧进行。',
          options: ['A. 高压侧', 'B. 低压侧', 'C. 任意侧', 'D. 短路侧'],
          answer: ['B'],
          analysis: '空载试验在低压侧加额定电压、高压侧开路，便于测量且安全（高压侧开路无电流）。'
        },
        {
          id: 'motor-m2',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的调速方法有（　）。',
          options: ['A. 变极调速', 'B. 变频调速', 'C. 转子串电阻调速（绕线式）', 'D. 改变端电压调速'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四种均为异步电机调速方法：变极（有级）、变频（无级平滑）、转子串电阻（绕线式）、调压（soft starter）。'
        },
        {
          id: 'motor-m3',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '同步发电机并网运行需满足的条件有（　）。',
          options: ['A. 电压相等', 'B. 频率相同', 'C. 相位一致', 'D. 相序相同'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '同步并网四条件：电压幅值相等、频率相同、相位一致、相序相同；任一不满足都会产生冲击电流。'
        },
        {
          id: 'motor-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器的电压变换比等于匝数比，电流变换比等于匝数比的倒数。（　）',
          options: [],
          answer: ['T'],
          analysis: 'U₁/U₂ = N₁/N₂，I₁/I₂ = N₂/N₁（理想变压器，忽略损耗）。'
        },
        {
          id: 'motor-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的转向由电源相序决定。（　）',
          options: [],
          answer: ['T'],
          analysis: '任意对调两根相线即可改变相序，从而改变旋转磁场方向与电机转向。'
        },
        {
          id: 'motor-s9',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器短路试验主要测量的参数是（　）。',
          options: ['A. 空载电流', 'B. 短路阻抗（铜耗）', 'C. 铁耗', 'D. 励磁电抗'],
          answer: ['B'],
          analysis: '短路试验副边短路、原边加可调电压使电流达额定，此时电压很低、铁耗可忽略，测得的主要是铜耗与短路阻抗。'
        },
        {
          id: 'motor-s10',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器运行效率达到最高时，其（　）。',
          options: ['A. 铜耗等于铁耗', 'B. 铜耗大于铁耗', 'C. 铁耗为零', 'D. 铜耗为零'],
          answer: ['A'],
          analysis: '效率最高条件为可变损耗（铜耗）等于不变损耗（铁耗），对应负载系数 β = √(P₀/P_kN)。'
        },
        {
          id: 'motor-s11',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的最大电磁转矩与转子回路电阻的关系是（　）。',
          options: ['A. 随转子电阻增大而增大', 'B. 与转子电阻无关，仅临界转差率随之改变', 'C. 随转子电阻增大而减小', 'D. 先减小后增大'],
          answer: ['B'],
          analysis: 'T_max 只与电源电压、频率及电机参数有关，与 R₂ 无关；R₂ 增大只使最大转矩对应的转差率 s_m 增大。'
        },
        {
          id: 'motor-m4',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器并联运行应满足的条件有（　）。',
          options: ['A. 变比相同', 'B. 连接组别相同', 'C. 短路阻抗标幺值相近', 'D. 容量必须完全相同'],
          answer: ['A', 'B', 'C'],
          analysis: '并联运行要求变比相同、连接组别相同、短路阻抗标幺值相近（容量一般不超过 3:1）；容量不要求完全相同（D 错）。'
        },
        {
          id: 'motor-m5',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机运行中的损耗包括（　）。',
          options: ['A. 定子铜耗', 'B. 转子铜耗', 'C. 铁耗', 'D. 机械损耗'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '异步电机损耗分为定子铜耗、转子铜耗、铁耗、机械损耗以及附加（杂散）损耗，四项均属于其损耗。'
        },
        {
          id: 'motor-j5',
          type: 'judge',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '异步电动机的气隙越大，励磁电流越大，功率因数越低。（　）',
          options: [],
          answer: ['T'],
          analysis: '气隙增大使磁路磁阻增大，建立同样主磁通需要更大的励磁电流（无功分量），导致功率因数下降。'
        },
        {
          id: 'motor-j6',
          type: 'judge',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器主磁通的大小基本由电源电压决定，负载变化时其值近似不变。（　）',
          options: [],
          answer: ['T'],
          analysis: '由 U₁ ≈ E₁ = 4.44fN₁Φ_m 可知，电源电压和频率一定时主磁通近似恒定，负载变化主要改变原边电流。'
        },
        {
          id: 'motor-s12',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器的额定容量单位是（　）。',
          options: ['A. kW', 'B. kVA', 'C. kvar', 'D. kV'],
          answer: ['B'],
          analysis: '变压器额定容量指额定视在功率，单位为 kVA；kW 为有功功率单位，kvar 为无功功率单位。'
        },
        {
          id: 'motor-s13',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机额定运行时的转差率一般约为（　）。',
          options: ['A. 0.001~0.005', 'B. 0.01~0.05', 'C. 0.1~0.2', 'D. 0.5~1.0'],
          answer: ['B'],
          analysis: '额定转差率一般为 1%~5%（0.01~0.05），容量越大转差率通常越小。'
        },
        {
          id: 'motor-s14',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步发电机功角特性 P = (UE/X_d)·sinδ 中，δ 称为（　）。',
          options: ['A. 功率因数角', 'B. 功角（功率角）', 'C. 内功率因数角', 'D. 换相重叠角'],
          answer: ['B'],
          analysis: 'δ 为励磁电动势 E 与端电压 U 之间的相位差，称为功角，反映转子磁场与气隙合成磁场的相对位置。'
        },
        {
          id: 'motor-s15',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器电压调整率的定义是（　）。',
          options: ['A. (U₂ − U₂₀)/U₂ × 100%', 'B. (U₂₀ − U₂)/U₂₀ × 100%', 'C. (U₂₀ − U₂)/U₂ × 100%', 'D. U₂/U₂₀ × 100%'],
          answer: ['B'],
          analysis: '电压调整率 ΔU% = (U₂₀ − U₂)/U₂₀ × 100%，U₂₀ 为空载电压，U₂ 为额定负载电压。'
        },
        {
          id: 'motor-s16',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '三相鼠笼式异步电动机直接起动时的起动电流倍数一般约为（　）。',
          options: ['A. 1~2 倍', 'B. 2~3 倍', 'C. 4~7 倍', 'D. 10~20 倍'],
          answer: ['C'],
          analysis: '直接起动电流可达额定电流的 4~7 倍，但起动转矩并不大（约为额定转矩的 1~2 倍）。'
        },
        {
          id: 'motor-s17',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机采用 Y-Δ 降压起动时，起动电流和起动转矩分别为直接起动时的（　）。',
          options: ['A. 1/2、1/2', 'B. 1/3、1/3', 'C. 1/√3、1/3', 'D. 1/3、1/√3'],
          answer: ['B'],
          analysis: 'Y 接时相电压降为 Δ 接的 1/√3，电流和转矩均与电压平方成正比，故都降为 1/3。'
        },
        {
          id: 'motor-s18',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '同步发电机并网运行后，要增大其有功功率输出，应（　）。',
          options: ['A. 增大原动机输入功率', 'B. 增大励磁电流', 'C. 减小励磁电流', 'D. 改变电网频率'],
          answer: ['A'],
          analysis: '并网后频率由电网决定，增大原动机输入使功角 δ 增大，从而增大有功输出；励磁电流主要调节无功功率。'
        },
        {
          id: 'motor-s19',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器空载运行时，其损耗主要为（　）。',
          options: ['A. 铜耗', 'B. 铁耗', 'C. 机械损耗', 'D. 附加损耗'],
          answer: ['B'],
          analysis: '空载电流很小，铜耗可忽略；铁心中的磁滞与涡流损耗（铁耗）是空载损耗的主要部分。'
        },
        {
          id: 'motor-s20',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机等效电路中，励磁电阻 R_m 所代表的物理量是（　）。',
          options: ['A. 定子电阻', 'B. 转子电阻折算值', 'C. 铁耗的等效电阻', 'D. 机械损耗的等效电阻'],
          answer: ['C'],
          analysis: '励磁电阻上的功率 I₀²R_m 代表铁心损耗；励磁电抗 X_m 代表主磁通路径的励磁效应。'
        },
        {
          id: 'motor-s21',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: '同步发电机带纯感性负载时，电枢反应的性质为（　）。',
          options: ['A. 交轴电枢反应', 'B. 直轴去磁电枢反应', 'C. 直轴助磁电枢反应', 'D. 无电枢反应'],
          answer: ['B'],
          analysis: '纯感性负载时电枢电流滞后 E₀ 90°，电枢磁动势与主磁极轴线相反，起去磁作用，导致端电压下降。'
        },
        {
          id: 'motor-s22',
          type: 'single',
          difficulty: '稍难',
          chapter: '第一章 变压器',
          stem: '变压器短路电压百分数 U_k% 主要表征（　）。',
          options: ['A. 短路阻抗的大小', 'B. 空载电流的大小', 'C. 铁耗的大小', 'D. 温升的高低'],
          answer: ['A'],
          analysis: 'U_k% = I_N·Z_k/U_N × 100%，反映短路阻抗标幺值，影响短路电流大小和并联运行时的负载分配。'
        },
        {
          id: 'motor-s23',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的最大电磁转矩与电源电压的关系是（　）。',
          options: ['A. 与电压成正比', 'B. 与电压成反比', 'C. 与电压的平方成正比', 'D. 与电压无关'],
          answer: ['C'],
          analysis: 'T_max ∝ U₁²，电压下降 10%，最大转矩约下降 19%，因此低电压运行容易堵转。'
        },
        {
          id: 'motor-m6',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器的主要部件包括（　）。',
          options: ['A. 铁心', 'B. 绕组', 'C. 油箱', 'D. 绝缘套管'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '铁心构成磁路，绕组构成电路，油箱盛放绝缘油并散热，绝缘套管引出并绝缘高低压引线。'
        },
        {
          id: 'motor-m7',
          type: 'multi',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机按转子结构可分为（　）。',
          options: ['A. 鼠笼式', 'B. 绕线式', 'C. 永磁式', 'D. 直流励磁式'],
          answer: ['A', 'B'],
          analysis: '异步电机转子分为鼠笼式和绕线式两大类；永磁式、直流励磁式属于同步电机转子结构。'
        },
        {
          id: 'motor-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器空载试验可以测定（　）。',
          options: ['A. 变比', 'B. 铁耗', 'C. 励磁阻抗', 'D. 额定铜耗'],
          answer: ['A', 'B', 'C'],
          analysis: '空载试验在低压侧加额定电压、高压侧开路，可测变比、空载损耗（近似铁耗）和励磁参数；铜耗需短路试验测定（D 错）。'
        },
        {
          id: 'motor-m9',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机常用的电气制动方法有（　）。',
          options: ['A. 能耗制动', 'B. 反接制动', 'C. 回馈制动', 'D. 降压起动'],
          answer: ['A', 'B', 'C'],
          analysis: '能耗制动、反接制动、回馈制动均为制动方式；降压起动属于起动方法（D 错）。'
        },
        {
          id: 'motor-m10',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '同步电机可以按运行状态作为（　）。',
          options: ['A. 发电机', 'B. 电动机', 'C. 调相机', 'D. 变压器'],
          answer: ['A', 'B', 'C'],
          analysis: '同步电机可作发电机、电动机，空载过励磁运行时作调相机向电网提供无功功率；变压器是静止电器（D 错）。'
        },
        {
          id: 'motor-m11',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '下列属于变压器冷却方式的有（　）。',
          options: ['A. 油浸自冷', 'B. 油浸风冷', 'C. 强迫油循环', 'D. 短路冷却'],
          answer: ['A', 'B', 'C'],
          analysis: '油浸自冷、油浸风冷、强迫油循环（含强迫油循环风冷/水冷）均为常见冷却方式；“短路冷却”不是冷却方式。'
        },
        {
          id: 'motor-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '关于异步电动机变频调速，下列说法正确的有（　）。',
          options: ['A. 可实现无级平滑调速', 'B. 调速范围较宽', 'C. 需要专用变频装置', 'D. 只能实现有级调速'],
          answer: ['A', 'B', 'C'],
          analysis: '变频调速通过改变电源频率连续调节同步转速，平滑、范围宽，但需变频器；有级调速是变极调速的特点（D 错）。'
        },
        {
          id: 'motor-m13',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: '同步发电机励磁系统的主要作用有（　）。',
          options: ['A. 维持发电机端电压', 'B. 合理分配无功功率', 'C. 提高电力系统稳定性', 'D. 直接调节有功功率'],
          answer: ['A', 'B', 'C'],
          analysis: '励磁调节主要影响无功功率和电压；有功功率由原动机输入（功角）决定，不能靠励磁直接调节（D 错）。'
        },
        {
          id: 'motor-m14',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第一章 变压器',
          stem: '关于变压器并联运行，下列说法正确的有（　）。',
          options: ['A. 短路阻抗标幺值小的变压器分担较多负载', 'B. 短路阻抗标幺值大的分担较多负载', 'C. 变比不同会产生环流', 'D. 连接组别不同会产生很大环流'],
          answer: ['A', 'C', 'D'],
          analysis: '并联负载按短路阻抗标幺值成反比分配，阻抗小的分担多（B 错）；变比或连接组别不一致会产生环流，后者甚至造成短路。'
        },
        {
          id: 'motor-m15',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: '同步发电机突然三相短路时，可能产生的危害有（　）。',
          options: ['A. 冲击电流很大', 'B. 电磁转矩冲击大', 'C. 绕组发热严重', 'D. 可能损坏绕组绝缘'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '突然短路电流可达额定电流的数倍至十余倍，伴随巨大电磁转矩和热效应，可能损坏绕组及绝缘。'
        },
        {
          id: 'motor-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器可以改变直流电压。（　）',
          options: [],
          answer: ['F'],
          analysis: '变压器依据电磁感应工作，直流电流不产生变化的磁通，副边不会感应电动势，不能变换直流电压。'
        },
        {
          id: 'motor-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机正常电动运行时，转子转速低于同步转速。（　）',
          options: [],
          answer: ['T'],
          analysis: '只有 n < n₁ 时转子与旋转磁场间才有相对运动，产生感应电流和电磁转矩，故称“异步”。'
        },
        {
          id: 'motor-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '同步电机只能作为发电机运行。（　）',
          options: [],
          answer: ['F'],
          analysis: '同步电机既可作发电机，也可作电动机和调相机，具有可逆性。'
        },
        {
          id: 'motor-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器铁耗与负载电流大小基本无关。（　）',
          options: [],
          answer: ['T'],
          analysis: '铁耗由主磁通的大小和频率决定，而主磁通基本由电源电压决定，故铁耗近似为不变损耗。'
        },
        {
          id: 'motor-j11',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机气隙中的旋转磁场转速等于同步转速。（　）',
          options: [],
          answer: ['T'],
          analysis: '定子三相绕组通入三相对称电流产生旋转磁动势，其转速 n₁ = 60f/p，即同步转速。'
        },
        {
          id: 'motor-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: '同步发电机的短路比越大，电压调整率越小，运行稳定性越好。（　）',
          options: [],
          answer: ['T'],
          analysis: '短路比大意味着气隙大、同步电抗小，负载变化时电压波动小、稳定性好，但材料成本增加。'
        }
      ]
    },

    /* ======================== 传感器与测试技术 ======================== */
    {
      id: 'sensor',
      name: '传感器与测试技术',
      icon: '📡',
      desc: '电阻式、电容式、压电式传感器与信号调理',
      chapters: ['第一章 传感基础', '第二章 常用传感器', '第三章 信号调理'],
      questions: [
        {
          id: 'sensor-s1',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的灵敏度定义为（　）。',
          options: ['A. 输出量与输入量之比', 'B. 输出变化量与输入变化量之比', 'C. 量程与精度之比', 'D. 零点与满量程之比'],
          answer: ['B'],
          analysis: '灵敏度 S = Δy/Δx（输出变化量 / 输入变化量），是传感器静态特性曲线的斜率。'
        },
        {
          id: 'sensor-s2',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '测量金属物体表面温度，要求响应快、非接触，应优先选用（　）。',
          options: ['A. 热电偶', 'B. 热电阻', 'C. 红外辐射温度计', 'D. 应变片'],
          answer: ['C'],
          analysis: '红外辐射温度计通过接收热辐射测温，非接触、响应快；热电偶/热电阻均为接触式测量。'
        },
        {
          id: 'sensor-s3',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '用电容式传感器测量金属镀层厚度时，通常利用的是电容的哪个变化？（　）',
          options: ['A. 极板面积变化', 'B. 极板间距变化', 'C. 介电常数变化', 'D. 极板材料变化'],
          answer: ['C'],
          analysis: '不同介质介电常数 ε 不同，镀层厚度变化 → 极板间介质分布变化 → 等效电容 C = εS/d 变化，属于变介电常数型。'
        },
        {
          id: 'sensor-m1',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '下列属于有源（发电型）传感器的有（　）。',
          options: ['A. 压电式传感器', 'B. 热电偶', 'C. 霍尔元件', 'D. 电阻应变片'],
          answer: ['A', 'B', 'C'],
          analysis: '有源传感器无需外接电源即可把被测量转换为电信号输出：压电（电荷）、热电偶（热电势）、霍尔（电势）。应变片是无源的（需外接桥压）。'
        },
        {
          id: 'sensor-j1',
          type: 'judge',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '电阻应变片组成直流电桥时，全桥接法的输出灵敏度是单臂（1/4 桥）接法的 4 倍。（　）',
          options: [],
          answer: ['T'],
          analysis: '单臂 U₀ ≈ U·(ΔR/R)/4；全桥四臂均工作时 U₀ ≈ U·(ΔR/R)，恰好为 4 倍。'
        },
        {
          id: 'sensor-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的重复性越好，说明其精密度越高。（　）',
          options: [],
          answer: ['T'],
          analysis: '重复性指同一输入多次测量输出的一致程度，是精密度（precision）的核心指标；重复性好 → 随机误差小 → 精密度高。'
        },
        {
          id: 'sensor-s4',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的分辨力是指（　）。',
          options: ['A. 能检测的最小输入变化量', 'B. 最大测量范围', 'C. 测量误差', 'D. 响应时间'],
          answer: ['A'],
          analysis: '分辨力（resolution）是传感器能感知的最小输入变化量，反映对微小量的辨别能力。'
        },
        {
          id: 'sensor-s5',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '应变片测量应变时，其电阻相对变化 ΔR/R 与应变 ε 的关系为（　）。',
          options: ['A. ΔR/R = K·ε（K 为灵敏系数）', 'B. ΔR/R = ε/K', 'C. ΔR/R = K/ε', 'D. 二者无关'],
          answer: ['A'],
          analysis: '金属应变片的基本关系：ΔR/R = K·ε，K 一般约为 2。'
        },
        {
          id: 'sensor-s6',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '测量管道内液体流量，要求非侵入、不破坏管道，应优先选用（　）。',
          options: ['A. 孔板流量计', 'B. 电磁流量计', 'C. 超声波流量计', 'D. 涡轮流量计'],
          answer: ['C'],
          analysis: '超声波流量计夹装在管外壁，非侵入式、不破坏管道；电磁流量计需管道与流体接触。'
        },
        {
          id: 'sensor-s7',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '直流电桥测量电阻变化时，若只有一个桥臂工作，输出电压约为满量程的（　）。',
          options: ['A. 1/2', 'B. 1/4', 'C. 1/8', 'D. 1'],
          answer: ['B'],
          analysis: '单臂 1/4 桥 U₀ ≈ U·(ΔR/R)/4，是全桥输出的 1/4。'
        },
        {
          id: 'sensor-s8',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '热电偶测温时，冷端温度补偿的作用是（　）。',
          options: ['A. 提高灵敏度', 'B. 消除冷端不为 0℃ 带来的误差', 'C. 减小热惯性', 'D. 提高绝缘'],
          answer: ['B'],
          analysis: '热电势 E = E(t, t₀)，标准表均按 t₀=0℃ 分度；冷端温度变化需补偿，否则引入系统误差。'
        },
        {
          id: 'sensor-m2',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的静态特性指标包括（　）。',
          options: ['A. 灵敏度', 'B. 线性度', 'C. 迟滞', 'D. 响应时间'],
          answer: ['A', 'B', 'C'],
          analysis: '静态特性：灵敏度、线性度、迟滞、重复性、分辨力；响应时间属于动态特性。'
        },
        {
          id: 'sensor-m3',
          type: 'multi',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '下列可以测量位移的传感器有（　）。',
          options: ['A. 电位器式', 'B. 电感式（LVDT）', 'C. 电容式', 'D. 光栅式'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四种均可测位移：电位器（电阻变化）、LVDT（互感）、电容式（极板间距/面积）、光栅式（数字脉冲计数量）。'
        },
        {
          id: 'sensor-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '压电式传感器不能测量静态量（如恒定压力）。（　）',
          options: [],
          answer: ['T'],
          analysis: '压电晶体产生的电荷会通过泄漏电阻释放，恒定压力下电荷无法长期保持，故只适合动态量。'
        },
        {
          id: 'sensor-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 信号调理',
          stem: '滤波器的作用是从信号中去除不需要的频率成分，保留有用信号。（　）',
          options: [],
          answer: ['T'],
          analysis: '滤波器按频率选择：低通/高通/带通/带阻，滤除噪声或干扰频率。'
        },
        {
          id: 'sensor-s9',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '光电传感器测量转速时，码盘每转发出 60 个脉冲，测得频率为 120 Hz，则转速为（　）。',
          options: ['A. 60 r/min', 'B. 120 r/min', 'C. 240 r/min', 'D. 7200 r/min'],
          answer: ['B'],
          analysis: 'n = f/p × 60 = 120/60 × 60 = 120 r/min。'
        },
        {
          id: 'sensor-s10',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '铂热电阻 Pt100 在 0℃ 时的标称阻值为（　）。',
          options: ['A. 10 Ω', 'B. 100 Ω', 'C. 1000 Ω', 'D. 50 Ω'],
          answer: ['B'],
          analysis: 'Pt100 表示 0℃ 时电阻为 100 Ω；Pt1000 则为 1000 Ω。铂热电阻稳定性好、精度高。'
        },
        {
          id: 'sensor-s11',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '压电式传感器输出信号微弱且输出阻抗很高，其前置放大器通常选用（　）。',
          options: ['A. 电荷放大器', 'B. 功率放大器', 'C. 整流器', 'D. 比较器'],
          answer: ['A'],
          analysis: '压电传感器相当于高内阻电荷源，配电荷放大器可将高阻抗电荷信号转换为低阻抗电压输出，并减小电缆电容影响。'
        },
        {
          id: 'sensor-m4',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 传感基础',
          stem: '按误差的性质分类，测量误差可分为（　）。',
          options: ['A. 系统误差', 'B. 随机误差', 'C. 粗大误差', 'D. 绝对误差'],
          answer: ['A', 'B', 'C'],
          analysis: '按性质分为系统误差、随机误差和粗大误差；绝对误差是按表示方式分类的结果（D 不属于该分类）。'
        },
        {
          id: 'sensor-m5',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '提高传感器测量系统抗干扰能力的常用措施有（　）。',
          options: ['A. 对信号线采用屏蔽', 'B. 正确接地', 'C. 采用双绞线或差分传输', 'D. 尽量增大信号传输距离'],
          answer: ['A', 'B', 'C'],
          analysis: '屏蔽、正确接地、双绞/差分传输均可抑制干扰；增大传输距离会引入更多干扰与损耗（D 错）。'
        },
        {
          id: 'sensor-j5',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的线性度可用实际特性曲线与拟合直线之间的最大偏差与满量程输出之比表示。（　）',
          options: [],
          answer: ['T'],
          analysis: '线性度（非线性误差）δ_L = ΔL_max / Y_FS × 100%，ΔL_max 为实际曲线与拟合直线的最大偏差。'
        },
        {
          id: 'sensor-j6',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '根据热电偶中间导体定律，接入第三种导体时，只要其两端温度相同，就不会影响总热电势。（　）',
          options: [],
          answer: ['T'],
          analysis: '中间导体定律说明：在热电偶回路中接入第三种导体，只要接入点两端温度相同，不产生附加热电势，总热电势不变。'
        },
        {
          id: 'sensor-s12',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器通常由敏感元件和（　）组成。',
          options: ['A. 放大元件', 'B. 转换元件', 'C. 执行元件', 'D. 显示元件'],
          answer: ['B'],
          analysis: '传感器一般由敏感元件（感受被测量）和转换元件（转换为电信号）组成，有时还包括信号调理电路。'
        },
        {
          id: 'sensor-s13',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '热电偶产生的热电势主要由接触电势和（　）组成。',
          options: ['A. 温差电势', 'B. 感应电势', 'C. 霍尔电势', 'D. 极化电势'],
          answer: ['A'],
          analysis: '热电势由两种导体接触处的接触电势和沿导体长度方向的温差电势（汤姆逊电势）组成。'
        },
        {
          id: 'sensor-s14',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '霍尔传感器的工作基础是（　）。',
          options: ['A. 压电效应', 'B. 光电效应', 'C. 霍尔效应', 'D. 热电效应'],
          answer: ['C'],
          analysis: '霍尔元件置于磁场中通以电流时，载流子受洛伦兹力偏转，在垂直方向产生霍尔电压，即霍尔效应。'
        },
        {
          id: 'sensor-s15',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '金属电阻应变片的灵敏系数 K 约为（　）。',
          options: ['A. 0.5', 'B. 2', 'C. 10', 'D. 100'],
          answer: ['B'],
          analysis: '金属应变片灵敏系数 K ≈ 2，主要由材料几何尺寸变化引起；半导体应变片灵敏系数可达数十以上。'
        },
        {
          id: 'sensor-s16',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '电容式传感器按工作参数变化可分为变极距型、变面积型和（　）。',
          options: ['A. 变电阻型', 'B. 变电感型', 'C. 变频率型', 'D. 变介电常数型'],
          answer: ['D'],
          analysis: '由 C = εS/d 可知，可改变极距 d、极板面积 S 或介电常数 ε，对应三种基本类型。'
        },
        {
          id: 'sensor-s17',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '差动变压器式传感器属于（　）。',
          options: ['A. 自感式传感器', 'B. 互感式电感传感器', 'C. 电容式传感器', 'D. 压电式传感器'],
          answer: ['B'],
          analysis: '差动变压器（LVDT）通过铁心移动改变原副边互感，输出电压反映位移，属于互感式电感传感器。'
        },
        {
          id: 'sensor-s18',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '光栅传感器中莫尔条纹的主要作用是（　）。',
          options: ['A. 放大位移、提高分辨力', 'B. 滤除噪声', 'C. 提高光源亮度', 'D. 改变光栅栅距'],
          answer: ['A'],
          analysis: '莫尔条纹具有位移放大作用，条纹移动一个间距对应栅距位移，通过计数条纹可提高测量分辨力。'
        },
        {
          id: 'sensor-s19',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '下列不属于热电偶冷端温度补偿方法的是（　）。',
          options: ['A. 冰点槽法', 'B. 补偿导线法', 'C. 补偿电桥法', 'D. 增大热电极直径'],
          answer: ['D'],
          analysis: '冰点槽、补偿导线、补偿电桥均可补偿冷端温度影响；增大电极直径只影响热惯性和强度，不能补偿冷端。'
        },
        {
          id: 'sensor-s20',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '压电式传感器的等效电路可视为（　）。',
          options: ['A. 电压源串联电感', 'B. 电流源串联电阻', 'C. 电荷源并联电容', 'D. 电阻与电容串联'],
          answer: ['C'],
          analysis: '压电元件受力产生电荷，本身具有极间电容和绝缘电阻，可等效为电荷源并联电容（或电压源串联电容）。'
        },
        {
          id: 'sensor-s21',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '电涡流传感器测量金属位移时属于（　）。',
          options: ['A. 非接触式测量', 'B. 接触式测量', 'C. 机械式测量', 'D. 光学干涉测量'],
          answer: ['A'],
          analysis: '电涡流传感器通过线圈产生交变磁场在金属表面感应涡流，无需接触被测体，属于非接触测量。'
        },
        {
          id: 'sensor-s22',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '一阶传感器的时间常数越小，其动态响应（　）。',
          options: ['A. 越慢', 'B. 越快', 'C. 与时间常数无关', 'D. 超调越大'],
          answer: ['B'],
          analysis: '一阶传感器阶跃响应为 1 − e^(−t/τ)，τ 越小达到稳态越快，动态响应越好。'
        },
        {
          id: 'sensor-s23',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '测量系统的信噪比越高，说明（　）。',
          options: ['A. 噪声越大', 'B. 信号越小', 'C. 有用信号相对噪声越强', 'D. 系统带宽越大'],
          answer: ['C'],
          analysis: '信噪比 SNR = 有用信号功率/噪声功率，越高表示有用信号相对噪声越强，测量质量越好。'
        },
        {
          id: 'sensor-m6',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器一般包括（　）。',
          options: ['A. 敏感元件', 'B. 转换元件', 'C. 信号调理电路', 'D. 执行元件'],
          answer: ['A', 'B', 'C'],
          analysis: '传感器由敏感元件、转换元件及必要的信号调理电路构成；执行元件属于执行机构（D 错）。'
        },
        {
          id: 'sensor-m7',
          type: 'multi',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '下列属于温度传感器的有（　）。',
          options: ['A. 热电偶', 'B. 热电阻', 'C. 热敏电阻', 'D. 红外测温仪'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '热电偶、热电阻、热敏电阻为接触式温度传感器，红外测温仪为非接触式温度传感器。'
        },
        {
          id: 'sensor-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '关于电阻应变片测量电桥，下列说法正确的有（　）。',
          options: ['A. 单臂桥输出约为全桥的 1/4', 'B. 半桥输出约为全桥的 1/2', 'C. 全桥灵敏度最高', 'D. 电桥可将电阻变化转换为电压输出'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '单臂、半桥、全桥输出灵敏度依次为 1:2:4，且电桥的基本作用是把电阻变化转换为电压信号。'
        },
        {
          id: 'sensor-m9',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '电容式传感器的特点有（　）。',
          options: ['A. 结构简单', 'B. 灵敏度高', 'C. 易受寄生电容影响', 'D. 输出阻抗低'],
          answer: ['A', 'B', 'C'],
          analysis: '电容式传感器结构简单、灵敏度高，但电容量小、输出阻抗高，易受寄生电容和干扰影响（D 错）。'
        },
        {
          id: 'sensor-m10',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '霍尔传感器的典型应用有（　）。',
          options: ['A. 测量磁感应强度', 'B. 测量电流', 'C. 测量转速', 'D. 测量位置'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '霍尔元件可测磁场，配合磁路可测电流，配合磁钢可测转速和位置，广泛用于无接触检测。'
        },
        {
          id: 'sensor-m11',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '下列属于光电式传感器的有（　）。',
          options: ['A. 光电管', 'B. 光敏电阻', 'C. 光电二极管', 'D. 光电池'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四者均为基于光电效应的光电元件，可用于光电式传感器。'
        },
        {
          id: 'sensor-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第一章 传感基础',
          stem: '传感器的误差来源包括（　）。',
          options: ['A. 非线性', 'B. 迟滞', 'C. 零点漂移', 'D. 温度漂移'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '非线性、迟滞、零漂、温漂均会引入测量误差，此外还有重复性、分辨力等静态指标限制。'
        },
        {
          id: 'sensor-m13',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '信号调理电路的常见功能有（　）。',
          options: ['A. 放大', 'B. 滤波', 'C. A/D 转换', 'D. 隔离'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '信号调理通常包括放大、滤波、模数转换、隔离、线性化等，以满足采集与传输要求。'
        },
        {
          id: 'sensor-m14',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '超声波传感器的典型应用有（　）。',
          options: ['A. 测距', 'B. 测厚', 'C. 流量测量', 'D. 无损探伤'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '超声波可用于距离、厚度、流量测量及材料内部缺陷探测（探伤），均为非破坏性检测。'
        },
        {
          id: 'sensor-m15',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第一章 传感基础',
          stem: '传感器标定的主要内容包括（　）。',
          options: ['A. 零点标定', 'B. 量程标定', 'C. 线性度测定', 'D. 灵敏度测定'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '标定通过已知输入确定输出关系，内容包括零点、量程、灵敏度、线性度、迟滞等特性参数。'
        },
        {
          id: 'sensor-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '热电阻测温属于接触式测量。（　）',
          options: [],
          answer: ['T'],
          analysis: '热电阻需与被测介质直接接触，通过热交换达到热平衡后测量电阻值，属于接触式测温。'
        },
        {
          id: 'sensor-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '电阻应变片只能测量静态应变，不能测量动态应变。（　）',
          options: [],
          answer: ['F'],
          analysis: '应变片响应快，既可测静态应变，也可测动态应变（如振动、冲击），取决于测量电路带宽。'
        },
        {
          id: 'sensor-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '电容式传感器可以用于测量位移。（　）',
          options: [],
          answer: ['T'],
          analysis: '变极距型或变面积型电容传感器可将位移转换为电容变化，常用于微小位移测量。'
        },
        {
          id: 'sensor-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '热电偶补偿导线的作用是延长热电极。（　）',
          options: [],
          answer: ['T'],
          analysis: '补偿导线在冷端延长线上采用与热电极热电特性相近的材料，把冷端延伸到温度稳定处，起延长热电极的作用。'
        },
        {
          id: 'sensor-j11',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '一阶传感器的时间常数越小，响应越快。（　）',
          options: [],
          answer: ['T'],
          analysis: '一阶系统时间常数 τ 越小，阶跃响应上升越快，动态误差越小。'
        },
        {
          id: 'sensor-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '霍尔电压与激励电流和磁感应强度的乘积成正比。（　）',
          options: [],
          answer: ['T'],
          analysis: '霍尔电压 U_H = K_H·I·B，K_H 为霍尔系数，与材料及几何尺寸有关。'
        }
      ]
    },

    /* ======================== 电力电子技术 ======================== */
    {
      id: 'pe',
      name: '电力电子技术',
      icon: '⚡',
      desc: '整流、逆变、DC-DC 变换与晶闸管触发',
      chapters: ['第一章 电力电子器件', '第二章 整流电路', '第三章 逆变与 DC-DC'],
      questions: [
        {
          id: 'pe-s1',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '单相全控桥整流电路带大电感负载，控制角 α = 60° 时，输出平均电压 U_d 与 α = 0° 时相比（　）。',
          options: ['A. 增大', 'B. 减小一半左右', 'C. 不变', 'D. 为零'],
          answer: ['B'],
          analysis: '大电感负载下 U_d = 0.9U₂cosα。α=0° 时 U_d = 0.9U₂；α=60° 时 U_d = 0.9U₂×0.5，约为一半。'
        },
        {
          id: 'pe-s2',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '下列器件中属于全控型器件的是（　）。',
          options: ['A. 普通晶闸管（SCR）', 'B. 二极管', 'C. IGBT', 'D. 双向触发二极管'],
          answer: ['C'],
          analysis: 'IGBT 可通过门极信号控制开通和关断，属全控型；SCR 是半控型（只能控开通），二极管不控。'
        },
        {
          id: 'pe-s3',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: '降压斩波电路（Buck）中，输入电压 U_d = 24 V，占空比 D = 0.25，则输出平均电压 U_o 为（　）。',
          options: ['A. 24 V', 'B. 12 V', 'C. 6 V', 'D. 18 V'],
          answer: ['C'],
          analysis: 'Buck 电路 U_o = D·U_d = 0.25 × 24 = 6 V。'
        },
        {
          id: 'pe-m1',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 整流电路',
          stem: '关于三相半波可控整流电路，下列说法正确的有（　）。',
          options: ['A. 需要 3 只晶闸管，共阴极连接', 'B. 自然换相点在相电压交点处', 'C. 控制角 α 从自然换相点起算', 'D. 带电阻负载时 α 移相范围为 0°~180°'],
          answer: ['A', 'B', 'C'],
          analysis: '三相半波共阴极接法 3 只晶闸管，自然换相点为各相电压交点（距相电压过盈点 30°），α 从该点起算；电阻负载移相范围实际为 0°~150°。'
        },
        {
          id: 'pe-j1',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: '无源逆变是把直流电变换为某一频率的交流电供给负载，不接电网。（　）',
          options: [],
          answer: ['T'],
          analysis: '无源逆变（如 UPS、变频器）输出频率/电压可调的交流电直接供负载；有源逆变则把能量回馈给交流电网。'
        },
        {
          id: 'pe-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '晶闸管一经触发导通后，门极信号即可失去控制作用。（　）',
          options: [],
          answer: ['T'],
          analysis: '晶闸管导通后门极无法关断，必须靠阳极电流降到维持电流以下（或加反向电压）才能关断——这正是“半控型”的含义。'
        },
        {
          id: 'pe-s4',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '下列器件中属于半控型器件的是（　）。',
          options: ['A. 功率 MOSFET', 'B. 普通晶闸管（SCR）', 'C. GTO', 'D. IGBT'],
          answer: ['B'],
          analysis: 'SCR 只能通过门极信号控制开通，不能控制关断 → 半控型；GTO/MOSFET/IGBT 均为全控型。'
        },
        {
          id: 'pe-s5',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: '单相半波可控整流电路带电阻负载，控制角 α = 0° 时输出平均电压 U_d 为（　）。',
          options: ['A. 0.45 U₂', 'B. 0.9 U₂', 'C. U₂', 'D. 1.414 U₂'],
          answer: ['A'],
          analysis: '单相半波电阻负载 U_d = 0.45 U₂ (1+cosα)/2，α=0° 时 U_d = 0.45 U₂。'
        },
        {
          id: 'pe-s6',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: '升压斩波电路（Boost）中，输入电压 U_d = 12 V，占空比 D = 0.25，则输出平均电压 U_o 为（　）。',
          options: ['A. 12 V', 'B. 16 V', 'C. 48 V', 'D. 9 V'],
          answer: ['B'],
          analysis: 'Boost 电路 U_o = U_d / (1−D) = 12 / 0.75 = 16 V。'
        },
        {
          id: 'pe-s7',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'SPWM 调制的含义是（　）。',
          options: ['A. 正弦波脉宽调制', 'B. 方波脉宽调制', 'C. 正弦波幅度调制', 'D. 空间矢量调制'],
          answer: ['A'],
          analysis: 'SPWM = Sinusoidal PWM，用正弦调制波与三角载波比较生成等幅不等宽的脉冲序列，输出接近正弦。'
        },
        {
          id: 'pe-s8',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 整流电路',
          stem: '三相全控桥整流电路输出电压脉动频率为（　）。',
          options: ['A. 50 Hz', 'B. 100 Hz', 'C. 150 Hz', 'D. 300 Hz'],
          answer: ['D'],
          analysis: '三相全控桥为 6 脉波整流，脉动频率 = 6 × 50 = 300 Hz。'
        },
        {
          id: 'pe-m2',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: '功率 MOSFET 的特点包括（　）。',
          options: ['A. 场控型（电压驱动）', 'B. 开关速度快', 'C. 通态损耗大', 'D. 适合高频应用'],
          answer: ['A', 'B', 'D'],
          analysis: 'MOSFET 为电压驱动（场控）、开关速度快、适合高频；但通态电阻随耐压增大，通态损耗较大（C 描述不准确，不属于其优势）。'
        },
        {
          id: 'pe-m3',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 整流电路',
          stem: '可控整流电路中，抑制谐波与无功危害的措施有（　）。',
          options: ['A. 增加整流脉波数', 'B. 加装无功补偿装置', 'C. 加装有源滤波装置', 'D. 增大控制角 α'],
          answer: ['A', 'B', 'C'],
          analysis: '增加脉波数、无功补偿、有源滤波均可改善；增大 α 会使功率因数更低、谐波更严重（D 错）。'
        },
        {
          id: 'pe-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'Buck 电路中，电感电流连续时输出电压 U_o = D·U_d。（　）',
          options: [],
          answer: ['T'],
          analysis: '电感电流连续模式（CCM）下，Buck 输出 U_o = D·U_d，与负载无关。'
        },
        {
          id: 'pe-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: '整流电路的功率因数随控制角 α 增大而减小。（　）',
          options: [],
          answer: ['T'],
          analysis: 'α 越大，电流相位滞后电压越多，位移因数 cosφ 越小，功率因数越低。'
        },
        {
          id: 'pe-s9',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: 'IGBT 是下列哪两种器件的复合？（　）',
          options: ['A. MOSFET 与 GTO', 'B. MOSFET 与双极型晶体管（BJT）', 'C. 晶闸管与 MOSFET', 'D. GTO 与 BJT'],
          answer: ['B'],
          analysis: 'IGBT = 输入级 MOSFET（电压驱动）+ 输出级 BJT（低导通压降），兼具二者优点。'
        },
        {
          id: 'pe-s10',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: '单相桥式全控整流电路带电阻负载，当控制角 α = 180° 时，输出平均电压 U_d 为（　）。',
          options: ['A. 0', 'B. 0.9U₂', 'C. 0.45U₂', 'D. U₂'],
          answer: ['A'],
          analysis: '电阻负载单相全控桥 U_d = 0.9U₂(1+cosα)/2，α = 180° 时 cosα = −1，故 U_d = 0。'
        },
        {
          id: 'pe-s11',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '实现有源逆变必须具备的条件之一是控制角 α 满足（　）。',
          options: ['A. α < 90°', 'B. α = 90°', 'C. α > 90°', 'D. α = 0°'],
          answer: ['C'],
          analysis: '有源逆变需 α > 90°，使变流器直流侧平均电压极性反转，同时直流侧须有能提供能量的直流电动势且方向与晶闸管导通方向一致。'
        },
        {
          id: 'pe-m4',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '电力电子器件按控制方式可分为（　）。',
          options: ['A. 不可控器件（如二极管）', 'B. 半控型器件（如晶闸管）', 'C. 全控型器件（如 IGBT）', 'D. 线性放大器件'],
          answer: ['A', 'B', 'C'],
          analysis: '按控制方式分为不可控、半控、全控三类；电力电子器件工作在开关状态，不属于线性放大器件（D 错）。'
        },
        {
          id: 'pe-m5',
          type: 'multi',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: '下列属于直流斩波电路的有（　）。',
          options: ['A. Buck 降压电路', 'B. Boost 升压电路', 'C. Buck-Boost 升降压电路', 'D. Cuk 电路'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'Buck、Boost、Buck-Boost、Cuk 均为基本直流斩波（DC-DC 变换）电路。'
        },
        {
          id: 'pe-j5',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '全控型器件既能通过控制信号开通，也能通过控制信号关断。（　）',
          options: [],
          answer: ['T'],
          analysis: '全控型器件（IGBT、MOSFET、GTO 等）开通与关断均可由门极控制信号实现，区别于半控型晶闸管。'
        },
        {
          id: 'pe-j6',
          type: 'judge',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '逆变角 β 取得过小，可能导致晶闸管在换相时来不及关断，造成逆变失败。（　）',
          options: [],
          answer: ['T'],
          analysis: 'β = 180° − α，β 过小意味着留给晶闸管恢复阻断能力的时间不足，换相结束时器件仍未关断，导致逆变颠覆（失败）。'
        },
        {
          id: 'pe-s12',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '普通晶闸管由阻断转为导通的条件是（　）。',
          options: ['A. 阳极加反向电压', 'B. 阳极正偏且门极有足够触发电流', 'C. 门极加反向电压', 'D. 阳极电流小于维持电流'],
          answer: ['B'],
          analysis: '晶闸管导通需同时满足阳极承受正向电压和门极注入足够触发电流两个条件。'
        },
        {
          id: 'pe-s13',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '已导通的晶闸管关断的条件是（　）。',
          options: ['A. 门极加负脉冲', 'B. 门极开路', 'C. 阳极电流降到维持电流以下', 'D. 增大门极电流'],
          answer: ['C'],
          analysis: '晶闸管导通后门极失去控制作用，只有使阳极电流降到维持电流以下（或加反向电压）才能关断。'
        },
        {
          id: 'pe-s14',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '电力二极管正向导通的条件是（　）。',
          options: ['A. 阳极电位高于阴极且超过死区电压', 'B. 阳极电位低于阴极', 'C. 门极有触发电流', 'D. 阳极电流为零'],
          answer: ['A'],
          analysis: '二极管具有单向导电性，阳极电位高于阴极并克服死区电压后导通。'
        },
        {
          id: 'pe-s15',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '单相桥式半控整流电路带大电感负载时，通常需要加装（　）。',
          options: ['A. 滤波电容', 'B. 续流二极管', 'C. 升压变压器', 'D. 限流电阻'],
          answer: ['B'],
          analysis: '大电感负载电流不能突变，半控桥在电源电压过零时晶闸管可能无法关断，加续流二极管可提供续流回路并防止失控。'
        },
        {
          id: 'pe-s16',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '三相半波可控整流电路带电阻负载，α = 0° 时输出平均电压 U_d 为（　）。',
          options: ['A. 0.9U₂', 'B. 1.17U₂', 'C. 2.34U₂', 'D. 0.45U₂'],
          answer: ['B'],
          analysis: '三相半波可控整流电阻负载 U_d = 1.17U₂cosα，α = 0° 时 U_d = 1.17U₂。'
        },
        {
          id: 'pe-s17',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '三相全控桥整流电路，α = 0° 时输出平均电压 U_d 为（　）。',
          options: ['A. 0.9U₂', 'B. 1.17U₂', 'C. 2.34U₂', 'D. 2.45U₂'],
          answer: ['C'],
          analysis: '三相全控桥 U_d = 2.34U₂cosα，α = 0° 时 U_d = 2.34U₂（U₂ 为相电压有效值）。'
        },
        {
          id: 'pe-s18',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'Buck-Boost 斩波电路的输出电压极性与输入电压（　）。',
          options: ['A. 相反', 'B. 相同', 'C. 无关', 'D. 始终为零'],
          answer: ['A'],
          analysis: 'Buck-Boost 电路 U_o = −D/(1−D)·U_d，输出极性与输入相反，故又称反极性斩波电路。'
        },
        {
          id: 'pe-s19',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '直流斩波电路开关频率越高，输出电流的脉动（　）。',
          options: ['A. 越大', 'B. 越小', 'C. 不变', 'D. 与频率无关'],
          answer: ['B'],
          analysis: '开关频率越高，电感充放电时间越短，电流纹波 ΔI = U_d·D/(L·f) 越小，输出越平滑。'
        },
        {
          id: 'pe-s20',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '为防止逆变失败，最小逆变角 β_min 一般取（　）。',
          options: ['A. 0°~5°', 'B. 10°~15°', 'C. 30°~35°', 'D. 60°~90°'],
          answer: ['C'],
          analysis: 'β_min 需考虑晶闸管关断时间、换相重叠角和裕量，工程上一般取 30°~35°。'
        },
        {
          id: 'pe-s21',
          type: 'single',
          difficulty: '稍难',
          chapter: '第一章 电力电子器件',
          stem: '晶闸管的额定电流通常指（　）。',
          options: ['A. 通态平均电流', 'B. 通态峰值电流', 'C. 断态漏电流', 'D. 门极触发电流'],
          answer: ['A'],
          analysis: '晶闸管额定电流按通态平均电流（IT(AV)）标定，实际选用时还需根据波形系数折算有效值。'
        },
        {
          id: 'pe-s22',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '电压型变频器的中间直流环节通常采用（　）。',
          options: ['A. 大电感滤波', 'B. 大电容滤波', 'C. 无需滤波', 'D. 仅用电阻分压'],
          answer: ['B'],
          analysis: '电压型变频器用大电容储能并稳定直流电压，电流型变频器则用大电感稳定直流电流。'
        },
        {
          id: 'pe-s23',
          type: 'single',
          difficulty: '稍难',
          chapter: '第一章 电力电子器件',
          stem: '软开关技术中，ZVS 指的是（　）。',
          options: ['A. 零电流开关', 'B. 零电压开关', 'C. 零功率开关', 'D. 零频率开关'],
          answer: ['B'],
          analysis: 'ZVS = Zero Voltage Switching（零电压开关），开关管在电压为零时开通/关断，降低开关损耗；ZCS 为零电流开关。'
        },
        {
          id: 'pe-m6',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '晶闸管的主要参数包括（　）。',
          options: ['A. 断态重复峰值电压', 'B. 通态平均电流', 'C. 维持电流', 'D. 擎住电流'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '断态重复峰值电压、通态平均电流、维持电流、擎住电流均为晶闸管的重要参数。'
        },
        {
          id: 'pe-m7',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '电力电子技术的主要应用领域包括（　）。',
          options: ['A. 整流', 'B. 逆变', 'C. 直流斩波', 'D. 交流调压'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '电力电子技术涵盖整流、逆变、斩波、交流调压、变频等功率变换形式。'
        },
        {
          id: 'pe-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '对晶闸管触发电路的基本要求有（　）。',
          options: ['A. 输出足够触发电压和电流', 'B. 脉冲前沿陡峭', 'C. 与主电路同步', 'D. 与主电路电气隔离'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '触发电路需提供足够功率、陡前沿脉冲，并保证与主电路同步和隔离，确保可靠触发。'
        },
        {
          id: 'pe-m9',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '抑制可控整流电路谐波的措施有（　）。',
          options: ['A. 增加整流脉波数', 'B. 加装无源滤波器', 'C. 加装有源滤波器', 'D. 增大控制角 α'],
          answer: ['A', 'B', 'C'],
          analysis: '增加脉波数可提高最低次谐波频率，无源/有源滤波可抑制谐波；增大 α 会使谐波与无功更严重（D 错）。'
        },
        {
          id: 'pe-m10',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: '下列属于全控型电力电子器件的有（　）。',
          options: ['A. IGBT', 'B. 功率 MOSFET', 'C. GTO', 'D. GTR'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'IGBT、MOSFET、GTO、GTR 均可通过控制信号开通和关断，属于全控型器件。'
        },
        {
          id: 'pe-m11',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '变频器按电能变换环节可分为（　）。',
          options: ['A. 交-直-交变频器', 'B. 交-交变频器', 'C. 直-交变频器', 'D. 交-直变频器'],
          answer: ['A', 'B'],
          analysis: '变频器主要分为交-直-交（间接）和交-交（直接）两类。'
        },
        {
          id: 'pe-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '实现有源逆变必须具备的条件有（　）。',
          options: ['A. 控制角 α > 90°', 'B. 直流侧存在能提供能量的直流电动势', 'C. 直流电动势极性与晶闸管导通方向一致', 'D. 控制角 α < 90°'],
          answer: ['A', 'B', 'C'],
          analysis: '有源逆变需 α > 90° 使直流侧电压反极性，同时直流侧有能量源且极性与导通方向一致（D 错）。'
        },
        {
          id: 'pe-m13',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '直流斩波电路的典型应用有（　）。',
          options: ['A. 直流电动机调速', 'B. 开关电源', 'C. 蓄电池充电', 'D. 交流调压'],
          answer: ['A', 'B', 'C'],
          analysis: '斩波电路用于直流电压变换，如直流调速、开关电源、电池充放电；交流调压属于交流电力控制（D 错）。'
        },
        {
          id: 'pe-m14',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第一章 电力电子器件',
          stem: '晶闸管的常用保护措施有（　）。',
          options: ['A. RC 阻容吸收过压保护', 'B. 压敏电阻过压保护', 'C. 快速熔断器过流保护', 'D. 增大门极触发电流'],
          answer: ['A', 'B', 'C'],
          analysis: 'RC 吸收和压敏电阻抑制过电压，快速熔断器限制过电流；增大门极电流不能起保护作用（D 错）。'
        },
        {
          id: 'pe-m15',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '关于 SPWM 调制，下列说法正确的有（　）。',
          options: ['A. 载波比影响谐波分布', 'B. 调制度影响输出电压幅值', 'C. 输出波形接近正弦', 'D. 开关频率越低，输出谐波越小'],
          answer: ['A', 'B', 'C'],
          analysis: 'SPWM 用正弦调制波与三角载波比较生成脉冲，调制度调节幅值、载波比影响谐波；开关频率越低谐波越大（D 错）。'
        },
        {
          id: 'pe-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '晶闸管是电流驱动型器件。（　）',
          options: [],
          answer: ['T'],
          analysis: '晶闸管通过门极注入电流触发导通，属于电流驱动型器件。'
        },
        {
          id: 'pe-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: 'IGBT 是电压驱动型器件。（　）',
          options: [],
          answer: ['T'],
          analysis: 'IGBT 输入级为 MOSFET 结构，通过栅极电压控制开通关断，属于电压驱动型器件。'
        },
        {
          id: 'pe-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '单相桥式全控整流电路带电阻负载，α = 0° 时 U_d = 0.9U₂。（　）',
          options: [],
          answer: ['T'],
          analysis: '电阻负载单相全控桥 U_d = 0.9U₂(1+cosα)/2，α = 0° 时 U_d = 0.9U₂。'
        },
        {
          id: 'pe-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '直流斩波电路只能实现降压。（　）',
          options: [],
          answer: ['F'],
          analysis: '除 Buck 降压外，还有 Boost 升压、Buck-Boost 升降压、Cuk 等斩波电路。'
        },
        {
          id: 'pe-j11',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '逆变器的开关频率越高，开关损耗越大。（　）',
          options: [],
          answer: ['T'],
          analysis: '开关损耗与开关频率近似成正比，频率越高，单位时间内开通关断次数越多，损耗越大。'
        },
        {
          id: 'pe-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '有源逆变时，能量由直流侧回馈到交流电网。（　）',
          options: [],
          answer: ['T'],
          analysis: '有源逆变将直流电能转换为交流电能并送回电网，常用于直流电机回馈制动、高压直流输电等。'
        }
      ]
    },

    /* ======================== 考研数学一 ======================== */
    {
      id: 'math1',
      name: '考研数学一',
      icon: '∫',
      desc: '高等数学 + 线性代数 + 概率论与数理统计（近 3 年高频考点）',
      chapters: ['高等数学', '线性代数', '概率论与数理统计'],
      questions: [
        {
          id: 'math1-s1',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '极限 lim(x→0) (sin x − x) / x³ =（　）。',
          options: ['A. 0', 'B. −1/6', 'C. 1/6', 'D. −1/3'],
          answer: ['B'],
          analysis: '用泰勒展开 sin x = x − x³/6 + o(x³)，分子 = −x³/6 + o(x³)，除以 x³ 得 −1/6。'
        },
        {
          id: 'math1-s2',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '函数 f(x) = x³ − 3x 的极小值点是（　）。',
          options: ['A. x = −1', 'B. x = 0', 'C. x = 1', 'D. 无极小值'],
          answer: ['C'],
          analysis: "f′(x) = 3x² − 3 = 0 → x = ±1；f″(x) = 6x，f″(1) = 6 > 0 故 x = 1 为极小值点。"
        },
        {
          id: 'math1-s3',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '设 A 为 3 阶方阵且 |A| = 2，则 |2A⁻¹| =（　）。',
          options: ['A. 1', 'B. 2', 'C. 4', 'D. 8'],
          answer: ['C'],
          analysis: '由行列式性质 |kA| = kⁿ|A|、|A⁻¹| = 1/|A|，故 |2A⁻¹| = 2³ · |A⁻¹| = 8 × 1/2 = 4。'
        },
        {
          id: 'math1-m1',
          type: 'multi',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: '设随机变量 X ~ N(μ, σ²)，下列结论正确的有（　）。',
          options: ['A. E(X) = μ', 'B. D(X) = σ²', 'C. (X−μ)/σ 服从标准正态分布 N(0,1)', 'D. P(X > μ) = 0.5'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '正态分布的期望=μ、方差=σ²；标准化后 Z=(X−μ)/σ~N(0,1)；由对称性 P(X>μ)=0.5。四项均正确。'
        },
        {
          id: 'math1-j1',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '若级数 Σ aₙ 收敛，则必有 lim(n→∞) aₙ = 0。（　）',
          options: [],
          answer: ['T'],
          analysis: '级数收敛的必要条件：通项极限必为 0。反之不一定成立（如调和级数 Σ 1/n 通项→0 但发散）。'
        },
        {
          id: 'math1-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '若 n 阶方阵 A 的行列式 |A| = 0，则 A 必有特征值 0。（　）',
          options: [],
          answer: ['T'],
          analysis: '特征值之积等于行列式，|A| = λ₁·λ₂·…·λₙ = 0，故至少一个 λᵢ = 0。'
        },
        {
          id: 'math1-s4',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '函数 z = x² + y² 在点 (1, 1) 处的全微分为（　）。',
          options: ['A. 2dx + 2dy', 'B. dx + dy', 'C. 2x dx + 2y dy', 'D. 0'],
          answer: ['A'],
          analysis: '∂z/∂x = 2x = 2，∂z/∂y = 2y = 2（在点 (1,1) 处），故 dz = 2dx + 2dy。'
        },
        {
          id: 'math1-s5',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '设 A 为 3 阶矩阵，r(A) = 2，则齐次线性方程组 Ax = 0 的基础解系所含向量个数为（　）。',
          options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
          answer: ['B'],
          analysis: '基础解系所含向量个数 = n − r(A) = 3 − 2 = 1。'
        },
        {
          id: 'math1-m2',
          type: 'multi',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '下列级数中收敛的有（　）。',
          options: ['A. Σ 1/n²', 'B. Σ (1/2)ⁿ', 'C. Σ 1/n', 'D. Σ 1/√n'],
          answer: ['A', 'B'],
          analysis: 'Σ1/n² 为 p = 2 > 1 的 p-级数，收敛；Σ(1/2)ⁿ 为公比 1/2 的几何级数，收敛；Σ1/n 与 Σ1/√n 均发散。'
        },
        {
          id: 'math1-m3',
          type: 'multi',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: '设随机变量 X、Y 相互独立，下列结论正确的有（　）。',
          options: ['A. E(X+Y) = E(X) + E(Y)', 'B. D(X+Y) = D(X) + D(Y)', 'C. E(XY) = E(X)·E(Y)', 'D. D(X−Y) = D(X) + D(Y)'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '期望的线性性恒成立；独立时协方差为 0，故方差可加，且 D(X−Y) = D(X) + D(Y)；独立也保证 E(XY) = E(X)E(Y)。'
        },
        {
          id: 'math1-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '若函数在某点可导，则函数在该点必连续。（　）',
          options: [],
          answer: ['T'],
          analysis: '可导必连续，连续不一定可导（如 |x| 在 x = 0 处连续但不可导）。'
        },
        {
          id: 'math1-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '若 A、B 均为 n 阶可逆矩阵，则 (AB)⁻¹ = A⁻¹B⁻¹。（　）',
          options: [],
          answer: ['F'],
          analysis: '正确公式为 (AB)⁻¹ = B⁻¹A⁻¹，矩阵乘法一般不满足交换律，顺序不能颠倒。'
        },
        {
          id: 'math1-s6',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '极限 lim(x→0) sin3x/x =（　）。',
          options: ['A. 0', 'B. 1', 'C. 3', 'D. 1/3'],
          answer: ['C'],
          analysis: '由等价无穷小 sin3x ~ 3x，原式 = 3x/x = 3。'
        },
        {
          id: 'math1-s7',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '不定积分 ∫ (1/x) dx =（　）。',
          options: ['A. ln x + C', 'B. ln|x| + C', 'C. −1/x² + C', 'D. x ln x + C'],
          answer: ['B'],
          analysis: '∫(1/x)dx = ln|x| + C，绝对值不可省略（x < 0 时 ln x 无定义）。'
        },
        {
          id: 'math1-s8',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '设 A 为 2 阶方阵，|A| = 3，则 |A²| =（　）。',
          options: ['A. 3', 'B. 6', 'C. 9', 'D. 27'],
          answer: ['C'],
          analysis: '|A²| = |A|·|A| = 3 × 3 = 9。'
        },
        {
          id: 'math1-s9',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '函数 y = ln(x² + 1) 的导数为（　）。',
          options: ['A. 2x/(x² + 1)', 'B. 1/(x² + 1)', 'C. 2x ln(x² + 1)', 'D. 1/(2x)'],
          answer: ['A'],
          analysis: '复合函数求导：y′ = [1/(x²+1)]·(x²+1)′ = 2x/(x²+1)。'
        },
        {
          id: 'math1-s10',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '定积分 ∫₀^π sin x dx =（　）。',
          options: ['A. 0', 'B. 2', 'C. π', 'D. 1'],
          answer: ['B'],
          analysis: '∫₀^π sinx dx = [−cosx]₀^π = −cosπ + cos0 = 1 + 1 = 2。'
        },
        {
          id: 'math1-s11',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '设 z = x²y，则在点 (1, 2) 处 ∂z/∂y =（　）。',
          options: ['A. 1', 'B. 2', 'C. 4', 'D. 0'],
          answer: ['A'],
          analysis: '∂z/∂y = x²，在 (1,2) 处为 1² = 1。'
        },
        {
          id: 'math1-s12',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '向量组 α₁=(1,0,0)、α₂=(0,1,0)、α₃=(1,1,0) 的秩为（　）。',
          options: ['A. 1', 'B. 2', 'C. 3', 'D. 0'],
          answer: ['B'],
          analysis: 'α₃ = α₁ + α₂，三个向量线性相关，极大无关组含 2 个向量，故秩为 2。'
        },
        {
          id: 'math1-s13',
          type: 'single',
          difficulty: '中等',
          chapter: '概率论与数理统计',
          stem: '设 P(A) = 0.5，P(B) = 0.4，且 A、B 相互独立，则 P(A∩B) =（　）。',
          options: ['A. 0.1', 'B. 0.4', 'C. 0.2', 'D. 0.9'],
          answer: ['C'],
          analysis: '独立时 P(A∩B) = P(A)P(B) = 0.5 × 0.4 = 0.2。'
        },
        {
          id: 'math1-s14',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '级数 Σ(n=1→∞) n/2ⁿ 的和为（　）。',
          options: ['A. 1', 'B. 3/2', 'C. 2', 'D. 4'],
          answer: ['C'],
          analysis: '由 Σ n xⁿ = x/(1−x)²（|x|<1），取 x = 1/2 得 (1/2)/(1/2)² = 2。'
        },
        {
          id: 'math1-s15',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '微分方程 y′ + y = 0 满足 y(0) = 1 的解为（　）。',
          options: ['A. y = e^(−x)', 'B. y = e^x', 'C. y = 1 − x', 'D. y = ln x'],
          answer: ['A'],
          analysis: '分离变量 dy/y = −dx，积分得 ln|y| = −x + C，结合 y(0)=1 得 y = e^(−x)。'
        },
        {
          id: 'math1-s16',
          type: 'single',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '设 3 阶矩阵 A 的特征值为 1、2、3，则 |A| =（　）。',
          options: ['A. 3', 'B. 6', 'C. 9', 'D. 0'],
          answer: ['B'],
          analysis: '矩阵行列式等于全部特征值之积，|A| = 1 × 2 × 3 = 6。'
        },
        {
          id: 'math1-s17',
          type: 'single',
          difficulty: '稍难',
          chapter: '概率论与数理统计',
          stem: '设随机变量 X 服从参数为 λ 的泊松分布，则 D(X) =（　）。',
          options: ['A. λ²', 'B. 1/λ', 'C. λ', 'D. √λ'],
          answer: ['C'],
          analysis: '泊松分布的期望与方差相等，E(X) = D(X) = λ。'
        },
        {
          id: 'math1-m4',
          type: 'multi',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '下列等价无穷小关系正确的有（　）。',
          options: ['A. sin x ~ x（x→0）', 'B. ln(1+x) ~ x（x→0）', 'C. e^x − 1 ~ x（x→0）', 'D. 1 − cos x ~ x²/2（x→0）'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四者均为 x→0 时的常用等价无穷小，可用于极限计算中的因子替换。'
        },
        {
          id: 'math1-m5',
          type: 'multi',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '关于导数与函数性态，下列说法正确的有（　）。',
          options: ['A. f′(x) > 0 时函数单调递增', 'B. f′(x) 在 x₀ 两侧变号时 x₀ 为极值点', 'C. f″(x) > 0 时曲线下凸（凹向上）', 'D. 拐点处二阶导数一定为零'],
          answer: ['A', 'B', 'C'],
          analysis: '拐点处二阶导数可能不存在，如 y = x^(1/3) 在 x = 0 处（D 错）。'
        },
        {
          id: 'math1-m6',
          type: 'multi',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '下列矩阵运算性质正确的有（　）。',
          options: ['A. (A+B)ᵀ = Aᵀ + Bᵀ', 'B. (AB)ᵀ = BᵀAᵀ', 'C. |kA| = kⁿ|A|（A 为 n 阶）', 'D. (Aᵀ)⁻¹ = (A⁻¹)ᵀ'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为矩阵转置、行列式与逆矩阵的基本运算性质。'
        },
        {
          id: 'math1-m7',
          type: 'multi',
          difficulty: '中等',
          chapter: '概率论与数理统计',
          stem: '下列概率性质正确的有（　）。',
          options: ['A. P(∅) = 0', 'B. P(Aᶜ) = 1 − P(A)', 'C. P(A∪B) = P(A) + P(B) − P(A∩B)', 'D. P(A|B) = P(A∩B)/P(B)（P(B) > 0）'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项分别为空事件概率、对立事件、加法公式和条件概率定义。'
        },
        {
          id: 'math1-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '关于定积分的性质，下列说法正确的有（　）。',
          options: ['A. 积分满足线性性质', 'B. 积分对积分区间具有可加性', 'C. 奇函数在对称区间上的积分为零', 'D. ∫ₐᵇ f(x)dx = −∫_bᵃ f(x)dx'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为定积分的基本性质，其中 C 要求积分区间关于原点对称且函数连续。'
        },
        {
          id: 'math1-m9',
          type: 'multi',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '下列级数收敛判别方法正确的有（　）。',
          options: ['A. 比值判别法', 'B. 根值判别法', 'C. 莱布尼茨判别法（交错级数）', 'D. p-级数在 p > 1 时收敛'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '比值、根值法用于正项级数；莱布尼茨法用于交错级数；p-级数 Σ1/nᵖ 在 p>1 时收敛。'
        },
        {
          id: 'math1-m10',
          type: 'multi',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '关于矩阵特征值，下列说法正确的有（　）。',
          options: ['A. 特征值之和等于矩阵的迹', 'B. 特征值之积等于矩阵的行列式', 'C. 不同特征值对应的特征向量线性无关', 'D. 相似矩阵具有相同的特征值'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为特征值的基本性质，相似变换不改变特征多项式，故特征值相同。'
        },
        {
          id: 'math1-m11',
          type: 'multi',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '关于连续与可导，下列说法正确的有（　）。',
          options: ['A. 可导必连续', 'B. 连续必可导', 'C. 可导则极限必存在', 'D. 连续则极限必存在'],
          answer: ['A', 'C', 'D'],
          analysis: '可导是连续的必要不充分条件，连续不一定可导（如 |x| 在 0 处），B 错。'
        },
        {
          id: 'math1-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '概率论与数理统计',
          stem: '下列分布的数字特征正确的有（　）。',
          options: ['A. 0-1 分布：E(X)=p，D(X)=p(1−p)', 'B. 二项分布 B(n,p)：E(X)=np，D(X)=np(1−p)', 'C. 泊松分布 P(λ)：E(X)=D(X)=λ', 'D. 指数分布 E(λ)：E(X)=1/λ，D(X)=1/λ²'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为常见分布期望与方差的标准结果。'
        },
        {
          id: 'math1-j5',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '若 lim(x→x₀) f(x) 存在，则 f(x) 在 x₀ 处必有定义。（　）',
          options: [],
          answer: ['F'],
          analysis: '极限存在只要求 x₀ 的去心邻域内有定义，不要求 f(x₀) 本身有定义。'
        },
        {
          id: 'math1-j6',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '闭区间上可积的函数必有界。（　）',
          options: [],
          answer: ['T'],
          analysis: '可积的必要条件是有界，无界函数在闭区间上不可积。'
        },
        {
          id: 'math1-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '单位矩阵的特征值全为 1。（　）',
          options: [],
          answer: ['T'],
          analysis: 'E·x = 1·x 对任意非零向量成立，故单位矩阵的特征值全为 1（n 重）。'
        },
        {
          id: 'math1-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '若 A² = O，则 A = O。（　）',
          options: [],
          answer: ['F'],
          analysis: '存在非零幂零矩阵满足 A² = O，如 A = [[0,1],[0,0]]。'
        },
        {
          id: 'math1-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '函数在一点连续，是函数在该点极限存在的充分条件。（　）',
          options: [],
          answer: ['T'],
          analysis: '连续定义要求极限存在且等于函数值，因此连续必保证极限存在。'
        },
        {
          id: 'math1-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '若级数 Σ|aₙ| 收敛，则级数 Σaₙ 必收敛。（　）',
          options: [],
          answer: ['T'],
          analysis: '绝对收敛必收敛；反之条件收敛的级数（如 Σ(−1)ⁿ/n）本身收敛但绝对值级数发散。'
        },
        {
          id: 'math1-j11',
          type: 'judge',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '若矩阵 A 可逆，则 A 的特征值都不为零。（　）',
          options: [],
          answer: ['T'],
          analysis: '|A| 等于特征值之积，A 可逆则 |A| ≠ 0，故所有特征值非零。'
        },
        {
          id: 'math1-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '概率论与数理统计',
          stem: '若随机变量 X、Y 不相关，则 X、Y 一定相互独立。（　）',
          options: [],
          answer: ['F'],
          analysis: '不相关只表示协方差为零，一般推不出独立；但对二维正态分布，不相关与独立等价。'
        },
        {
          id: 'math1-j13',
          type: 'judge',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '若 f(x) 在闭区间 [a,b] 上连续，则 ∫ₐᵇ f(x)dx 一定存在。（　）',
          options: [],
          answer: ['T'],
          analysis: '连续函数在闭区间上必可积，这是定积分存在的基本充分条件。'
        },
        {
          id: 'math1-j14',
          type: 'judge',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '相似矩阵具有相同的特征值。（　）',
          options: [],
          answer: ['T'],
          analysis: '若 B = P⁻¹AP，则 |λE − B| = |λE − A|，特征多项式相同，特征值相同。'
        },
        {
          id: 'math1-j15',
          type: 'judge',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '任意两个同阶矩阵都相似。（　）',
          options: [],
          answer: ['F'],
          analysis: '相似要求存在可逆矩阵 P 使 B = P⁻¹AP，同阶矩阵不一定相似（如单位阵与零矩阵）。'
        },
        {
          id: 'math1-j16',
          type: 'judge',
          difficulty: '稍难',
          chapter: '概率论与数理统计',
          stem: '若 P(A) = 0，则 A 一定是不可能事件。（　）',
          options: [],
          answer: ['F'],
          analysis: '连续型随机变量取任一单点的概率为 0，但该事件并非不可能事件。'
        }
      ]
    },

    /* ======================== 考研数学二 ======================== */
    {
      id: 'math2',
      name: '考研数学二',
      icon: '∂',
      desc: '高等数学（不考概率论）+ 线性代数，计算量更大',
      chapters: ['高等数学', '线性代数'],
      questions: [
        {
          id: 'math2-s1',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '不定积分 ∫ 2x e^(x²) dx =（　）。',
          options: ['A. e^(x²) + C', 'B. 2 e^(x²) + C', 'C. x² e^(x²) + C', 'D. e^(x²)'],
          answer: ['A'],
          analysis: '凑微分：令 u = x²，du = 2x dx，原式 = ∫ eᵘ du = eᵘ + C = e^(x²) + C。'
        },
        {
          id: 'math2-s2',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '定积分 ∫₀¹ (2x + 1) dx =（　）。',
          options: ['A. 1', 'B. 2', 'C. 3', 'D. 4'],
          answer: ['B'],
          analysis: '∫₀¹ (2x+1) dx = [x² + x]₀¹ = (1 + 1) − 0 = 2。'
        },
        {
          id: 'math2-s3',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '矩阵 A = [[1, 2], [2, 1]] 的特征值为（　）。',
          options: ['A. 3 和 −1', 'B. 3 和 1', 'C. −3 和 1', 'D. 2 和 2'],
          answer: ['A'],
          analysis: 'det(A − λE) = (1−λ)² − 4 = λ² − 2λ − 3 = (λ−3)(λ+1) = 0 → λ = 3 或 λ = −1。'
        },
        {
          id: 'math2-m1',
          type: 'multi',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '下列函数中在 x = 0 处连续但不可导的有（　）。',
          options: ['A. |x|', 'B. x²', 'C. ³√x（x 的立方根）', 'D. sin x'],
          answer: ['A', 'C'],
          analysis: '|x| 在 0 处连续，但左导数 −1、右导数 1 不等 → 不可导；³√x 在 0 处切线垂直，导数不存在。x² 与 sin x 均可导。'
        },
        {
          id: 'math2-j1',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '闭区间上的连续函数必有最大值和最小值。（　）',
          options: [],
          answer: ['T'],
          analysis: '最值定理：闭区间上的连续函数一定能取到最大值和最小值。'
        },
        {
          id: 'math2-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '若向量组 α₁, α₂, α₃ 线性相关，则其中任一向量都可由其余向量线性表示。（　）',
          options: [],
          answer: ['F'],
          analysis: '线性相关只要求“至少有一个”向量可由其余表示，不是“任一”。例如 α₁=0, α₂, α₃ 无关时整体相关，但 α₂ 不能由 α₁,α₃ 表示。'
        },
        {
          id: 'math2-s4',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '极限 lim(x→0) (1 − cos x)/x² =（　）。',
          options: ['A. 0', 'B. 1/2', 'C. 1', 'D. 2'],
          answer: ['B'],
          analysis: '用等价无穷小 1 − cos x ~ x²/2，原式 = (x²/2)/x² = 1/2。'
        },
        {
          id: 'math2-s5',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '曲线 y = x³ − 3x 的拐点横坐标为（　）。',
          options: ['A. −1', 'B. 0', 'C. 1', 'D. 不存在'],
          answer: ['B'],
          analysis: 'y′ = 3x² − 3，y″ = 6x；y″ = 0 得 x = 0，且两侧 y″ 变号，故 (0, 0) 为拐点。'
        },
        {
          id: 'math2-m2',
          type: 'multi',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '下列广义积分收敛的有（　）。',
          options: ['A. ∫₁^∞ (1/x²) dx', 'B. ∫₀¹ (1/√x) dx', 'C. ∫₁^∞ (1/x) dx', 'D. ∫₀¹ (1/x) dx'],
          answer: ['A', 'B'],
          analysis: 'A 为 p = 2 > 1 的无穷限积分，收敛；B 为 p = 1/2 < 1 的瑕积分，收敛；C、D 分别对应 p = 1，均发散。'
        },
        {
          id: 'math2-m3',
          type: 'multi',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '关于实对称矩阵 A，下列说法正确的有（　）。',
          options: ['A. 特征值全为实数', 'B. 不同特征值对应的特征向量正交', 'C. 一定可以正交对角化', 'D. 一定可逆'],
          answer: ['A', 'B', 'C'],
          analysis: '实对称矩阵特征值为实数，不同特征值的特征向量相互正交，且必存在正交矩阵 Q 使 QᵀAQ 为对角阵；但特征值可能为 0，不一定可逆（D 错）。'
        },
        {
          id: 'math2-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '若函数 f(x) 在 x₀ 处取得极值且在该点可导，则 f′(x₀) = 0。（　）',
          options: [],
          answer: ['T'],
          analysis: '费马引理：可导函数在极值点处导数为零（该点称为驻点）。'
        },
        {
          id: 'math2-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '若函数 f(x) 在区间内单调递增，则其导数在区间内处处大于零。（　）',
          options: [],
          answer: ['F'],
          analysis: 'f(x) = x³ 在 R 上单调递增，但 f′(0) = 0。正确结论是 f′(x) ≥ 0 且不在任何子区间上恒为 0。'
        },
        {
          id: 'math2-s6',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '极限 lim(x→0) tan x/x =（　）。',
          options: ['A. 0', 'B. 1', 'C. ∞', 'D. −1'],
          answer: ['B'],
          analysis: 'tan x ~ x（x→0），故 tan x/x → 1。'
        },
        {
          id: 'math2-s7',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '不定积分 ∫ x² dx =（　）。',
          options: ['A. x³/3 + C', 'B. 2x + C', 'C. x³ + C', 'D. 3x² + C'],
          answer: ['A'],
          analysis: '幂函数积分公式 ∫xⁿdx = x^(n+1)/(n+1) + C，n = 2 时得 x³/3 + C。'
        },
        {
          id: 'math2-s8',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '矩阵 A = [[1, 0], [0, 2]] 的行列式 |A| =（　）。',
          options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
          answer: ['C'],
          analysis: '对角矩阵的行列式等于对角元之积，|A| = 1 × 2 = 2。'
        },
        {
          id: 'math2-s9',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '函数 y = e^(2x) 的导数为（　）。',
          options: ['A. e^(2x)', 'B. 2e^(2x)', 'C. e^(2x)/2', 'D. 2x e^(2x)'],
          answer: ['B'],
          analysis: '复合函数求导：(e^(2x))′ = e^(2x)·(2x)′ = 2e^(2x)。'
        },
        {
          id: 'math2-s10',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '定积分 ∫₀¹ x e^(x²) dx =（　）。',
          options: ['A. e − 1', 'B. (e + 1)/2', 'C. (e − 1)/2', 'D. e/2'],
          answer: ['C'],
          analysis: '令 u = x²，du = 2x dx，原式 = (1/2)∫₀¹ eᵘ du = (e − 1)/2。'
        },
        {
          id: 'math2-s11',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '曲线 y = x² 在 x = 1 处切线的斜率为（　）。',
          options: ['A. 1', 'B. 2', 'C. 4', 'D. 0'],
          answer: ['B'],
          analysis: 'y′ = 2x，在 x = 1 处 y′ = 2，即切线斜率为 2。'
        },
        {
          id: 'math2-s12',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '矩阵 A = [[1, 2], [3, 4]] 的行列式 |A| =（　）。',
          options: ['A. −2', 'B. 2', 'C. 10', 'D. −10'],
          answer: ['A'],
          analysis: '二阶行列式 |A| = 1×4 − 2×3 = 4 − 6 = −2。'
        },
        {
          id: 'math2-s13',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '向量 α = (1, 2, 3) 与 β = (2, 4, 6) 的关系是（　）。',
          options: ['A. 线性无关', 'B. 线性相关', 'C. 正交', 'D. 无法判断'],
          answer: ['B'],
          analysis: 'β = 2α，两向量成比例，存在非零系数使线性组合为零，故线性相关。'
        },
        {
          id: 'math2-s14',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '微分方程 y″ − 3y′ + 2y = 0 的通解为（　）。',
          options: ['A. y = C₁e^x + C₂e^(2x)', 'B. y = C₁e^(−x) + C₂e^(−2x)', 'C. y = (C₁ + C₂x)e^x', 'D. y = C₁cos x + C₂sin x'],
          answer: ['A'],
          analysis: '特征方程 r² − 3r + 2 = 0，根 r₁ = 1、r₂ = 2，通解 y = C₁e^x + C₂e^(2x)。'
        },
        {
          id: 'math2-s15',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '极限 lim(x→∞) (1 + 1/x)^x =（　）。',
          options: ['A. 0', 'B. 1', 'C. e', 'D. ∞'],
          answer: ['C'],
          analysis: '这是重要极限 lim(1 + 1/x)^x = e。'
        },
        {
          id: 'math2-s16',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '二重积分 ∬_D 1 dxdy，其中 D 为圆域 x² + y² ≤ 1，其值为（　）。',
          options: ['A. 2π', 'B. π', 'C. π/2', 'D. 1'],
          answer: ['B'],
          analysis: '被积函数为 1 时，二重积分等于区域面积，单位圆面积 = π。'
        },
        {
          id: 'math2-s17',
          type: 'single',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '设 A 为 3 阶矩阵，r(A) = 1，则齐次方程组 Ax = 0 的解空间维数为（　）。',
          options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
          answer: ['C'],
          analysis: '解空间维数 = n − r(A) = 3 − 1 = 2。'
        },
        {
          id: 'math2-m4',
          type: 'multi',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '下列基本求导公式正确的有（　）。',
          options: ['A. (sin x)′ = cos x', 'B. (cos x)′ = −sin x', 'C. (e^x)′ = e^x', 'D. (ln x)′ = 1/x'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为基本初等函数的标准导数公式。'
        },
        {
          id: 'math2-m5',
          type: 'multi',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '关于定积分，下列说法正确的有（　）。',
          options: ['A. ∫(f+g)dx = ∫f dx + ∫g dx', 'B. ∫kf dx = k∫f dx', 'C. ∫ₐᵇ f dx = ∫ₐᶜ f dx + ∫_c^b f dx', 'D. ∫ₐᵇ f′(x)dx = f(b) − f(a)'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'A、B 为线性性质，C 为区间可加性，D 为牛顿-莱布尼茨公式。'
        },
        {
          id: 'math2-m6',
          type: 'multi',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '下列属于微分中值定理的有（　）。',
          options: ['A. 罗尔定理', 'B. 拉格朗日中值定理', 'C. 柯西中值定理', 'D. 泰勒公式'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '罗尔、拉格朗日、柯西中值定理以及泰勒公式（带拉格朗日余项）均属于微分中值定理范畴。'
        },
        {
          id: 'math2-m7',
          type: 'multi',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '矩阵的初等行变换保持不变的量或性质有（　）。',
          options: ['A. 矩阵的秩', 'B. 线性方程组的解集', 'C. 列向量之间的线性关系', 'D. 矩阵的行列式值'],
          answer: ['A', 'B', 'C'],
          analysis: '初等行变换不改变秩、解集及列向量间的线性关系，但可能改变行列式的值（D 错）。'
        },
        {
          id: 'math2-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '定积分可以用于计算（　）。',
          options: ['A. 平面图形面积', 'B. 旋转体体积', 'C. 曲线弧长', 'D. 函数的平均值'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '定积分可求面积、体积、弧长，函数在区间上的平均值亦由积分定义。'
        },
        {
          id: 'math2-m9',
          type: 'multi',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '关于无穷小的比较，下列说法正确的有（　）。',
          options: ['A. x² 是比 x 高阶的无穷小（x→0）', 'B. x 是比 x² 低阶的无穷小（x→0）', 'C. sin x 与 x 是等价无穷小（x→0）', 'D. 1 − cos x 是关于 x 的二阶无穷小（x→0）'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'x²/x → 0 故 A 正确；x/x² → ∞ 故 B 正确；sinx/x → 1 故 C 正确；1−cosx ~ x²/2 故 D 正确。'
        },
        {
          id: 'math2-m10',
          type: 'multi',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '关于矩阵的对角化，下列说法正确的有（　）。',
          options: ['A. 相似矩阵具有相同的特征值', 'B. 特征值相同的矩阵一定相似', 'C. n 阶矩阵可对角化当且仅当有 n 个线性无关的特征向量', 'D. 实对称矩阵一定可以正交对角化'],
          answer: ['A', 'C', 'D'],
          analysis: '特征值相同不一定相似（如单位阵与 [[1,1],[0,1]]），B 错；其余为对角化的基本结论。'
        },
        {
          id: 'math2-m11',
          type: 'multi',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '下列反常积分收敛的有（　）。',
          options: ['A. ∫₁^∞ (1/x²)dx', 'B. ∫₀¹ (1/√x)dx', 'C. ∫₁^∞ (1/x)dx', 'D. ∫₀¹ (1/x)dx'],
          answer: ['A', 'B'],
          analysis: 'A 收敛（p=2>1），B 收敛（p=1/2<1），C 发散（p=1），D 发散（p=1）。'
        },
        {
          id: 'math2-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '关于函数极值，下列说法正确的有（　）。',
          options: ['A. 可导函数在极值点处导数必为零', 'B. 驻点处二阶导数大于零时为极小值点', 'C. 闭区间上的最值可能在端点取得', 'D. 导数为零的点一定是极值点'],
          answer: ['A', 'B', 'C'],
          analysis: '驻点不一定为极值点（如 y = x³ 在 x = 0），D 错；其余正确。'
        },
        {
          id: 'math2-j5',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '若函数在 x₀ 处可导，则函数在 x₀ 处连续。（　）',
          options: [],
          answer: ['T'],
          analysis: '可导必连续，这是导数定义直接推出的结论。'
        },
        {
          id: 'math2-j6',
          type: 'judge',
          difficulty: '基础',
          chapter: '高等数学',
          stem: '若函数在 x₀ 处连续，则函数在 x₀ 处可导。（　）',
          options: [],
          answer: ['F'],
          analysis: '连续不一定可导，如 y = |x| 在 x = 0 处连续但不可导。'
        },
        {
          id: 'math2-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '行列式互换两行，其值变号。（　）',
          options: [],
          answer: ['T'],
          analysis: '行列式的基本性质：互换两行（列），行列式变号。'
        },
        {
          id: 'math2-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: '若 |A| = 0，则矩阵 A 不可逆。（　）',
          options: [],
          answer: ['T'],
          analysis: '矩阵可逆的充要条件是其行列式不为零。'
        },
        {
          id: 'math2-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '若在区间内 f′(x) > 0，则函数在该区间内单调递增。（　）',
          options: [],
          answer: ['T'],
          analysis: '导数大于零说明函数随 x 增大而增大，是单调递增的充分条件。'
        },
        {
          id: 'math2-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '高等数学',
          stem: '闭区间上的连续函数一定存在原函数。（　）',
          options: [],
          answer: ['T'],
          analysis: '连续函数必可积，变上限积分就是它的一个原函数。'
        },
        {
          id: 'math2-j11',
          type: 'judge',
          difficulty: '中等',
          chapter: '线性代数',
          stem: '相似矩阵的行列式相等。（　）',
          options: [],
          answer: ['T'],
          analysis: '若 B = P⁻¹AP，则 |B| = |P⁻¹||A||P| = |A|。'
        },
        {
          id: 'math2-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '若矩阵 A 的特征值全为零，则 A 必为零矩阵。（　）',
          options: [],
          answer: ['F'],
          analysis: '非零幂零矩阵的特征值全为零，如 A = [[0,1],[0,0]]。'
        },
        {
          id: 'math2-j13',
          type: 'judge',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '若在区间内 f″(x) > 0，则曲线在该区间内下凸（凹向上）。（　）',
          options: [],
          answer: ['T'],
          analysis: '二阶导数大于零表示切线斜率递增，曲线开口向上，即下凸（凹向上）。'
        },
        {
          id: 'math2-j14',
          type: 'judge',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '若级数 Σaₙ 收敛，则级数 Σaₙ² 必收敛。（　）',
          options: [],
          answer: ['T'],
          analysis: 'Σaₙ 收敛则 aₙ→0，当 n 充分大时 |aₙ| < 1，从而 aₙ² < |aₙ|，由比较判别法知 Σaₙ² 收敛。'
        },
        {
          id: 'math2-j15',
          type: 'judge',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: '两个可导函数之积一定可导。（　）',
          options: [],
          answer: ['T'],
          analysis: '由乘积求导法则 (uv)′ = u′v + uv′，u、v 可导则乘积可导。'
        },
        {
          id: 'math2-j16',
          type: 'judge',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: '若两个同阶矩阵的特征值相同，则它们一定相似。（　）',
          options: [],
          answer: ['F'],
          analysis: '特征值相同只是相似的必要条件；还需特征向量等条件，如单位阵与 Jordan 块特征值相同但不相似。'
        }
      ]
    },

    /* ======================== 考研英语一 ======================== */
    {
      id: 'eng1',
      name: '考研英语一',
      icon: 'A',
      desc: '完形与长难句高频语法点（虚拟语气 / 非谓语 / 从句）',
      chapters: ['语法', '词汇', '长难句'],
      questions: [
        {
          id: 'eng1-s1',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: 'If I _____ you, I would take the offer immediately.（虚拟语气）',
          options: ['A. am', 'B. was', 'C. were', 'D. be'],
          answer: ['C'],
          analysis: '与现在事实相反的虚拟条件句，be 动词统一用 were（不论主语人称）。'
        },
        {
          id: 'eng1-s2',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: 'The professor\'s lecture was so _____ that many students fell asleep.',
          options: ['A. fascinating', 'B. tedious', 'C. brilliant', 'D. inspiring'],
          answer: ['B'],
          analysis: 'fell asleep（睡着）提示演讲“乏味冗长”，选 tedious。fascinating/brilliant/inspiring 均为褒义。'
        },
        {
          id: 'eng1-s3',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: 'The book, _____ I bought last week, is worth reading twice.',
          options: ['A. that', 'B. which', 'C. what', 'D. it'],
          answer: ['B'],
          analysis: '非限制性定语从句（有逗号隔开）不能用 that，指物用 which。'
        },
        {
          id: 'eng1-m1',
          type: 'multi',
          difficulty: '中等',
          chapter: '语法',
          stem: '下列句子使用虚拟语气正确的有（　）。',
          options: ['A. It is essential that he (should) attend the meeting.', 'B. I wish I had known the truth yesterday.', 'C. If he studied harder, he will pass next time.', 'D. She insisted that the work (should) be finished on time.'],
          answer: ['A', 'B', 'D'],
          analysis: 'A、D 为“建议/命令类”后的 (should) do；B 为 wish 对过去的虚拟 had done；C 错：与现在相反从句用 studied，主句应为 would pass。'
        },
        {
          id: 'eng1-j1',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '在英语中，不定式（to do）可以在句子中作主语、宾语、定语和状语。（　）',
          options: [],
          answer: ['T'],
          analysis: '不定式是非谓语动词中用法最广的一种，可作主/宾/定/状/补。'
        },
        {
          id: 'eng1-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '词汇',
          stem: '"affect" 与 "effect" 在大多数语境中可以互换使用。（　）',
          options: [],
          answer: ['F'],
          analysis: 'affect 通常作动词（影响），effect 通常作名词（效果、影响）。二者仅在极少数固定搭配中同义，不能互换。'
        },
        {
          id: 'eng1-s4',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: 'Not until he arrived at the station _____ that his ticket was left at home.',
          options: ['A. he realized', 'B. did he realize', 'C. he had realized', 'D. realized he'],
          answer: ['B'],
          analysis: 'Not until 置于句首时，主句需部分倒装：助动词 did 提前，实义动词用原形 realize。'
        },
        {
          id: 'eng1-s5',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: 'The new regulations are intended to _____ the spread of false information online.',
          options: ['A. curb', 'B. cultivate', 'C. cherish', 'D. conceal'],
          answer: ['A'],
          analysis: 'curb 意为“抑制、遏制”，与 spread of false information（虚假信息传播）搭配；cultivate 培养、cherish 珍惜、conceal 隐藏均不合语义。'
        },
        {
          id: 'eng1-m2',
          type: 'multi',
          difficulty: '中等',
          chapter: '语法',
          stem: '下列表达正确的有（　）。',
          options: ['A. in spite of the rain', 'B. despite the rain', 'C. although it rained', 'D. despite of the rain'],
          answer: ['A', 'B', 'C'],
          analysis: 'in spite of / despite 后接名词短语，although 后接句子；despite 后不能再加 of（D 错）。'
        },
        {
          id: 'eng1-m3',
          type: 'multi',
          difficulty: '中等',
          chapter: '长难句',
          stem: '下列非谓语结构使用正确的有（　）。',
          options: ['A. Having finished his homework, he went out.', 'B. The problem solved, they went home.', 'C. To improve his English, he reads every day.', 'D. Being ill, the meeting was cancelled.'],
          answer: ['A', 'B', 'C'],
          analysis: 'A 完成式作状语表先后；B 独立主格；C 不定式表目的；D 错在分词逻辑主语 being ill 指向 the meeting，与句意矛盾。'
        },
        {
          id: 'eng1-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '在限制性定语从句中，关系代词 that 既可指人也可指物。（　）',
          options: [],
          answer: ['T'],
          analysis: 'that 在限制性定语从句中可指人也可指物，但在非限制性定语从句及介词后不能使用。'
        },
        {
          id: 'eng1-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '“the number of + 复数名词”作主语时，谓语动词用单数。（　）',
          options: [],
          answer: ['T'],
          analysis: 'the number of 的中心词是 number（数量），谓语用单数；a number of 意为“许多”，谓语用复数。'
        },
        {
          id: 'eng1-s6',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: 'The news _____ surprising to everyone present.',
          options: ['A. are', 'B. is', 'C. were', 'D. be'],
          answer: ['B'],
          analysis: 'news 虽以 -s 结尾，但为不可数名词，作主语时谓语用单数 is。'
        },
        {
          id: 'eng1-s7',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: 'He _____ in London since 2010.',
          options: ['A. lives', 'B. lived', 'C. has lived', 'D. is living'],
          answer: ['C'],
          analysis: 'since + 过去时间点表示从过去持续到现在，用现在完成时 has lived。'
        },
        {
          id: 'eng1-s8',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: 'He is _____ honest man.',
          options: ['A. a', 'B. an', 'C. the', 'D. /'],
          answer: ['B'],
          analysis: 'honest 的首音素 /ɒ/ 为元音音素（h 不发音），不定冠词用 an。'
        },
        {
          id: 'eng1-s9',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: 'If he had left earlier, he _____ the train.',
          options: ['A. would not miss', 'B. would not have missed', 'C. did not miss', 'D. will not miss'],
          answer: ['B'],
          analysis: '与过去事实相反的虚拟条件句：从句用 had done，主句用 would have done。'
        },
        {
          id: 'eng1-s10',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: 'Only in this way _____ solve the problem.',
          options: ['A. we can', 'B. can we', 'C. we could', 'D. could we'],
          answer: ['B'],
          analysis: 'Only + 状语置于句首时，主句部分倒装，把情态动词 can 提到主语前。'
        },
        {
          id: 'eng1-s11',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: 'The evidence is _____; we need more proof.',
          options: ['A. sufficient', 'B. insufficient', 'C. efficient', 'D. persistent'],
          answer: ['B'],
          analysis: '后半句“需要更多证据”说明现有证据“不足”，选 insufficient。'
        },
        {
          id: 'eng1-s12',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: 'The project was _____ because of a lack of funds.',
          options: ['A. called off', 'B. called on', 'C. called for', 'D. called up'],
          answer: ['A'],
          analysis: 'call off 意为“取消”，符合“因资金不足而取消项目”的语境。'
        },
        {
          id: 'eng1-s13',
          type: 'single',
          difficulty: '中等',
          chapter: '长难句',
          stem: '_____ he said at the meeting surprised everyone.',
          options: ['A. That', 'B. What', 'C. Which', 'D. It'],
          answer: ['B'],
          analysis: '主语从句中 said 缺宾语，用 what 引导，意为“他在会上所说的话”。'
        },
        {
          id: 'eng1-s14',
          type: 'single',
          difficulty: '稍难',
          chapter: '词汇',
          stem: "The scientist's theory was initially met with _____, but later accepted.",
          options: ['A. skepticism', 'B. enthusiasm', 'C. certainty', 'D. approval'],
          answer: ['A'],
          analysis: 'but later accepted 形成转折，说明最初遭到“怀疑”，选 skepticism。'
        },
        {
          id: 'eng1-s15',
          type: 'single',
          difficulty: '稍难',
          chapter: '语法',
          stem: 'The reason _____ he gave was not convincing.',
          options: ['A. why', 'B. that', 'C. where', 'D. when'],
          answer: ['B'],
          analysis: '从句中 gave 缺宾语，先行词 reason 作宾语，用 that/which；why 在从句中作原因状语，此处不适用。'
        },
        {
          id: 'eng1-s16',
          type: 'single',
          difficulty: '稍难',
          chapter: '长难句',
          stem: '_____ from the top, the city looks beautiful.',
          options: ['A. Seeing', 'B. Seen', 'C. To see', 'D. See'],
          answer: ['B'],
          analysis: 'city 与 see 是被动关系，用过去分词 Seen 作状语，意为“从山顶上看”。'
        },
        {
          id: 'eng1-s17',
          type: 'single',
          difficulty: '稍难',
          chapter: '语法',
          stem: '_____ it not been for your help, we would have failed.',
          options: ['A. Had', 'B. If', 'C. Were', 'D. Should'],
          answer: ['A'],
          analysis: '虚拟条件句省略 if 时，had 提前构成倒装：Had it not been for... = If it had not been for...'
        },
        {
          id: 'eng1-m4',
          type: 'multi',
          difficulty: '基础',
          chapter: '语法',
          stem: '下列时间状语与其常用时态搭配正确的有（　）。',
          options: ['A. since + 现在完成时', 'B. yesterday + 一般过去时', 'C. tomorrow + 一般将来时', 'D. now + 现在进行时'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'since 常与现在完成时连用；yesterday 用于一般过去时；tomorrow 用于将来时；now 常用于现在进行时。'
        },
        {
          id: 'eng1-m5',
          type: 'multi',
          difficulty: '基础',
          chapter: '词汇',
          stem: '下列固定搭配正确的有（　）。',
          options: ['A. look forward to', 'B. be aware of', 'C. consist of', 'D. depend on'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为常见固定搭配：期待、意识到、由……组成、依赖。'
        },
        {
          id: 'eng1-m6',
          type: 'multi',
          difficulty: '中等',
          chapter: '语法',
          stem: '关于虚拟语气，下列说法正确的有（　）。',
          options: ['A. 与现在事实相反，从句用一般过去式', 'B. 与过去事实相反，从句用 had done', 'C. wish 后可接过去完成式表示对过去的遗憾', 'D. suggest 等后的从句可用 (should) do'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为虚拟语气的常见规则。'
        },
        {
          id: 'eng1-m7',
          type: 'multi',
          difficulty: '中等',
          chapter: '长难句',
          stem: '关于定语从句关系词，下列说法正确的有（　）。',
          options: ['A. who 通常指人', 'B. which 通常指物', 'C. whose 表示所属关系', 'D. where 可指地点'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'who/which/whose/where 分别为指人、指物、所属、地点的关系词。'
        },
        {
          id: 'eng1-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '词汇',
          stem: '下列易混词辨析正确的有（　）。',
          options: ['A. affect 常作动词“影响”，effect 常作名词“效果”', 'B. adapt 意为“适应”，adopt 意为“采纳、收养”', 'C. principal 意为“主要的”，principle 意为“原则”', 'D. complement 意为“补充”，compliment 意为“赞美”'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四组均为考研高频易混词，词性与含义区别如上。'
        },
        {
          id: 'eng1-m9',
          type: 'multi',
          difficulty: '稍难',
          chapter: '长难句',
          stem: '分析英语长难句时，常用的方法有（　）。',
          options: ['A. 先找句子主干', 'B. 识别各类从句', 'C. 识别非谓语结构', 'D. 先略去插入语再分析'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '抓主干、拆从句、辨非谓语、暂略插入语，都是长难句分析的常用步骤。'
        },
        {
          id: 'eng1-m10',
          type: 'multi',
          difficulty: '稍难',
          chapter: '语法',
          stem: '下列句子使用了倒装结构的有（　）。',
          options: ['A. Never have I seen such a sight.', 'B. Only then did he realize his mistake.', 'C. So do I.', 'D. He so does.'],
          answer: ['A', 'B', 'C'],
          analysis: 'A 否定词提前、B only 状语提前、C so + 助动词提前均为倒装；D 语序错误且非倒装。'
        },
        {
          id: 'eng1-m11',
          type: 'multi',
          difficulty: '稍难',
          chapter: '长难句',
          stem: '下列连接词使用正确的有（　）。',
          options: ['A. however 表转折', 'B. therefore 表结果', 'C. moreover 表递进', 'D. nevertheless 表让步转折'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四个连接词的逻辑功能分别为转折、因果、递进、让步转折。'
        },
        {
          id: 'eng1-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '长难句',
          stem: '英译汉常用的技巧有（　）。',
          options: ['A. 词性转换', 'B. 增译', 'C. 省译', 'D. 语序调整'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '词性转换、增译、省译、语序调整均为英译汉的常用技巧。'
        },
        {
          id: 'eng1-j5',
          type: 'judge',
          difficulty: '基础',
          chapter: '词汇',
          stem: '“equipment”是可数名词，复数形式为 equipments。（　）',
          options: [],
          answer: ['F'],
          analysis: 'equipment 是不可数名词，没有复数形式，表示“一件设备”可用 a piece of equipment。'
        },
        {
          id: 'eng1-j6',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '一般现在时中，第三人称单数谓语动词通常加 -s 或 -es。（　）',
          options: [],
          answer: ['T'],
          analysis: '一般现在时第三人称单数动词需加 -s/-es，如 works、watches。'
        },
        {
          id: 'eng1-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '“a number of + 复数名词”作主语时，谓语动词用复数。（　）',
          options: [],
          answer: ['T'],
          analysis: 'a number of 意为“许多”，中心词为复数名词，谓语用复数。'
        },
        {
          id: 'eng1-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '“neither of + 复数名词”作主语时，谓语动词通常用单数。（　）',
          options: [],
          answer: ['T'],
          analysis: 'neither of 强调整体中的“两者都不”，正式用法中谓语通常用单数。'
        },
        {
          id: 'eng1-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '长难句',
          stem: '非限制性定语从句可以用 that 引导。（　）',
          options: [],
          answer: ['F'],
          analysis: '非限制性定语从句（有逗号）不能用 that，指物用 which，指人用 who/whom。'
        },
        {
          id: 'eng1-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '语法',
          stem: '“would rather + 从句”表示现在或将来愿望时，从句谓语常用一般过去式。（　）',
          options: [],
          answer: ['T'],
          analysis: 'would rather 后的从句用虚拟语气，与现在/将来相反用过去式，与过去相反用过去完成式。'
        },
        {
          id: 'eng1-j11',
          type: 'judge',
          difficulty: '中等',
          chapter: '语法',
          stem: '“It is high time that...”后的从句谓语通常用一般过去式。（　）',
          options: [],
          answer: ['T'],
          analysis: 'It is high time that 后接虚拟语气，谓语用过去式或 should + 动词原形。'
        },
        {
          id: 'eng1-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“Hardly had he arrived when the meeting began.”使用了倒装结构。（　）',
          options: [],
          answer: ['T'],
          analysis: 'Hardly 置于句首时主句部分倒装，固定结构为 Hardly had...when...。'
        },
        {
          id: 'eng1-j13',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“The more you practice, the better you become.”表示“越……越……”的比较关系。（　）',
          options: [],
          answer: ['T'],
          analysis: 'the + 比较级..., the + 比较级... 表示“越……越……”。'
        },
        {
          id: 'eng1-j14',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“unless”在意义上通常相当于“if not”。（　）',
          options: [],
          answer: ['T'],
          analysis: 'unless 表示“除非、如果不”，多数情况下可替换为 if not。'
        },
        {
          id: 'eng1-j15',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“despite”后面可以直接接一个完整的句子。（　）',
          options: [],
          answer: ['F'],
          analysis: 'despite 是介词，后接名词、代词或动名词；接句子要用 although/though。'
        },
        {
          id: 'eng1-j16',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“rather than”连接两个并列成分时，前后结构应保持一致。（　）',
          options: [],
          answer: ['T'],
          analysis: 'rather than 连接并列成分，需保持词性或结构对称，如 to do rather than do。'
        }
      ]
    },

    /* ======================== 考研英语二 ======================== */
    {
      id: 'eng2',
      name: '考研英语二',
      icon: 'B',
      desc: '完形高频搭配、商务/生活类词汇与非谓语动词',
      chapters: ['词汇', '搭配', '非谓语'],
      questions: [
        {
          id: 'eng2-s1',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: 'She is good _____ playing the piano.',
          options: ['A. in', 'B. at', 'C. on', 'D. with'],
          answer: ['B'],
          analysis: '固定搭配 be good at doing sth.（擅长做某事）。'
        },
        {
          id: 'eng2-s2',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: 'The company decided to _____ the project due to a lack of funding.',
          options: ['A. abandon', 'B. accumulate', 'C. accomplish', 'D. accelerate'],
          answer: ['A'],
          analysis: 'lack of funding（资金短缺）导致“放弃”项目，选 abandon。accomplish 是“完成”，与题意相反。'
        },
        {
          id: 'eng2-s3',
          type: 'single',
          difficulty: '中等',
          chapter: '非谓语',
          stem: '_____ the report, he closed his laptop and went home.',
          options: ['A. Finishing', 'B. Finished', 'C. Having finished', 'D. To finish'],
          answer: ['C'],
          analysis: '状语动作先于主句动作完成，且与主语是主动关系，用现在分词完成式 Having finished。'
        },
        {
          id: 'eng2-m1',
          type: 'multi',
          difficulty: '基础',
          chapter: '搭配',
          stem: '下列介词搭配正确的有（　）。',
          options: ['A. depend on', 'B. interested in', 'C. afraid of', 'D. proud with'],
          answer: ['A', 'B', 'C'],
          analysis: 'depend on / interested in / afraid of 均为固定搭配；D 错，应为 proud of（为……自豪）。'
        },
        {
          id: 'eng2-j1',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '"used to do" 表示过去常常做某事（现在已不做），"be used to doing" 表示习惯于做某事。（　）',
          options: [],
          answer: ['T'],
          analysis: 'used to + 动词原形：过去常常（暗含今非）；be/get used to + doing：习惯于。两者形似义异。'
        },
        {
          id: 'eng2-j2',
          type: 'judge',
          difficulty: '基础',
          chapter: '词汇',
          stem: '"rise"、"raise"、"arise" 都是不及物动词，用法完全相同。（　）',
          options: [],
          answer: ['F'],
          analysis: 'rise 不及物（升起，如太阳升起）；raise 及物（举起、筹集，如 raise money）；arise 不及物（出现，如问题出现）。三者用法不同。'
        },
        {
          id: 'eng2-s4',
          type: 'single',
          difficulty: '中等',
          chapter: '非谓语',
          stem: 'By the time we arrived at the cinema, the film _____ for ten minutes.',
          options: ['A. had begun', 'B. had been on', 'C. has begun', 'D. began'],
          answer: ['B'],
          analysis: 'begin 是短暂动词，不能与表示持续时间的 for ten minutes 连用；用状态动词 be on 的过去完成时 had been on 表持续。'
        },
        {
          id: 'eng2-s5',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: 'The new policy is expected to _____ a positive effect on employment.',
          options: ['A. exert', 'B. execute', 'C. exhaust', 'D. exhibit'],
          answer: ['A'],
          analysis: '固定搭配 exert an effect on sth.（对……产生影响）；execute 执行、exhaust 耗尽、exhibit 展示均不搭配 effect。'
        },
        {
          id: 'eng2-m2',
          type: 'multi',
          difficulty: '中等',
          chapter: '搭配',
          stem: '下列动宾搭配正确的有（　）。',
          options: ['A. take measures', 'B. make a decision', 'C. do a mistake', 'D. pay attention to'],
          answer: ['A', 'B', 'D'],
          analysis: 'take measures（采取措施）、make a decision（作决定）、pay attention to（注意）均为固定搭配；C 应为 make a mistake。'
        },
        {
          id: 'eng2-m3',
          type: 'multi',
          difficulty: '中等',
          chapter: '语法',
          stem: '下列句子关系词使用正确的有（　）。',
          options: ['A. This is the man who helped me.', 'B. The book which I bought is new.', 'C. The reason which he was late is unknown.', 'D. This is the house where I grew up.'],
          answer: ['A', 'B', 'D'],
          analysis: 'A 指人用 who；B 指物用 which；D 先行词为地点，从句缺状语用 where；C 错，先行词 reason 在从句中作原因状语，应用 why 或 for which。'
        },
        {
          id: 'eng2-j3',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '“neither ... nor ...”连接两个主语时，谓语动词遵循就近原则。（　）',
          options: [],
          answer: ['T'],
          analysis: 'neither...nor...、either...or...、not only...but also... 连接并列主语时，谓语与最近的主语保持一致。'
        },
        {
          id: 'eng2-j4',
          type: 'judge',
          difficulty: '基础',
          chapter: '词汇',
          stem: '“a large amount of”只能修饰可数名词复数。（　）',
          options: [],
          answer: ['F'],
          analysis: 'amount of 修饰不可数名词；修饰可数名词复数应用 a large number of。'
        },
        {
          id: 'eng2-s6',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: 'He _____ to school every day.',
          options: ['A. go', 'B. goes', 'C. going', 'D. gone'],
          answer: ['B'],
          analysis: '一般现在时第三人称单数，动词 go 加 -es 变为 goes。'
        },
        {
          id: 'eng2-s7',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: 'She is interested _____ learning Chinese.',
          options: ['A. on', 'B. in', 'C. at', 'D. for'],
          answer: ['B'],
          analysis: '固定搭配 be interested in doing sth.（对做某事感兴趣）。'
        },
        {
          id: 'eng2-s8',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: 'This book is _____ than that one.',
          options: ['A. interesting', 'B. more interesting', 'C. most interesting', 'D. interested'],
          answer: ['B'],
          analysis: '多音节形容词比较级用 more + 原级，且有 than 提示比较。'
        },
        {
          id: 'eng2-s9',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: 'When I called her, she _____ dinner.',
          options: ['A. cooks', 'B. cooked', 'C. was cooking', 'D. has cooked'],
          answer: ['C'],
          analysis: '过去某时刻正在进行的动作用过去进行时 was cooking。'
        },
        {
          id: 'eng2-s10',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: 'The company aims to _____ costs by 10% this year.',
          options: ['A. reduce', 'B. increase', 'C. produce', 'D. introduce'],
          answer: ['A'],
          analysis: 'reduce costs 意为“降低成本”，符合公司经营语境。'
        },
        {
          id: 'eng2-s11',
          type: 'single',
          difficulty: '中等',
          chapter: '搭配',
          stem: 'We should _____ advantage of the opportunity.',
          options: ['A. make', 'B. take', 'C. do', 'D. get'],
          answer: ['B'],
          analysis: '固定搭配 take advantage of（利用）。'
        },
        {
          id: 'eng2-s12',
          type: 'single',
          difficulty: '中等',
          chapter: '非谓语',
          stem: 'I remember _____ the door before I left.',
          options: ['A. to lock', 'B. locking', 'C. lock', 'D. locked'],
          answer: ['B'],
          analysis: 'remember doing 记得做过某事（动作已发生）；remember to do 记得去做某事（动作未发生）。'
        },
        {
          id: 'eng2-s13',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: 'This is the reason _____ he explained to us.',
          options: ['A. why', 'B. that', 'C. where', 'D. when'],
          answer: ['B'],
          analysis: 'explained 后缺宾语，先行词 reason 作宾语用 that/which；why 在从句中作状语，此处不适用。'
        },
        {
          id: 'eng2-s14',
          type: 'single',
          difficulty: '稍难',
          chapter: '词汇',
          stem: 'The manager was _____ for the mistake.',
          options: ['A. responsible', 'B. responsive', 'C. respective', 'D. respectable'],
          answer: ['A'],
          analysis: 'be responsible for 意为“对……负责”；responsive 反应灵敏的，respective 各自的，respectable 值得尊敬的。'
        },
        {
          id: 'eng2-s15',
          type: 'single',
          difficulty: '稍难',
          chapter: '语法',
          stem: 'Never _____ such a beautiful place before.',
          options: ['A. I have seen', 'B. have I seen', 'C. I saw', 'D. did I saw'],
          answer: ['B'],
          analysis: 'Never 置于句首，主句部分倒装：have I seen；D 中 did 后不应再用过去式 saw。'
        },
        {
          id: 'eng2-s16',
          type: 'single',
          difficulty: '稍难',
          chapter: '词汇',
          stem: 'The two theories are _____; they cannot both be true.',
          options: ['A. contradictory', 'B. complementary', 'C. identical', 'D. consistent'],
          answer: ['A'],
          analysis: '“不可能同时为真”说明两种理论相互矛盾，选 contradictory（矛盾的）。'
        },
        {
          id: 'eng2-s17',
          type: 'single',
          difficulty: '稍难',
          chapter: '非谓语',
          stem: 'The report _____ last week is out of date now.',
          options: ['A. publishing', 'B. published', 'C. to publish', 'D. publish'],
          answer: ['B'],
          analysis: 'report 与 publish 为被动关系，且动作已完成，用过去分词 published 作后置定语。'
        },
        {
          id: 'eng2-m4',
          type: 'multi',
          difficulty: '基础',
          chapter: '搭配',
          stem: '下列商务英语搭配正确的有（　）。',
          options: ['A. make a profit', 'B. take measures', 'C. reach an agreement', 'D. do business'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'make a profit（盈利）、take measures（采取措施）、reach an agreement（达成协议）、do business（做生意）均为正确搭配。'
        },
        {
          id: 'eng2-m5',
          type: 'multi',
          difficulty: '基础',
          chapter: '搭配',
          stem: '下列动词与介词 on 的搭配正确的有（　）。',
          options: ['A. depend on', 'B. rely on', 'C. focus on', 'D. insist on'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为动词 + on 的固定搭配：依赖、依靠、集中于、坚持。'
        },
        {
          id: 'eng2-m6',
          type: 'multi',
          difficulty: '中等',
          chapter: '语法',
          stem: '下列时态结构正确的有（　）。',
          options: ['A. 现在完成时：have/has done', 'B. 过去完成时：had done', 'C. 将来完成时：will have done', 'D. 现在进行时：be doing'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项均为对应时态的标准构成形式。'
        },
        {
          id: 'eng2-m7',
          type: 'multi',
          difficulty: '中等',
          chapter: '非谓语',
          stem: '关于非谓语动词，下列说法正确的有（　）。',
          options: ['A. 不定式可表示目的', 'B. 动名词可作主语', 'C. 现在分词可表示主动或进行', 'D. 过去分词可表示被动或完成'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四项为非谓语动词的常见用法。'
        },
        {
          id: 'eng2-m8',
          type: 'multi',
          difficulty: '中等',
          chapter: '词汇',
          stem: '下列易混词辨析正确的有（　）。',
          options: ['A. rise 不及物，raise 及物', 'B. lie 意为“躺”，lay 意为“放置”', 'C. affect 常作动词，effect 常作名词', 'D. borrow 意为“借入”，lend 意为“借出”'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四组均为高频易混词，词性与方向区别如上。'
        },
        {
          id: 'eng2-m9',
          type: 'multi',
          difficulty: '稍难',
          chapter: '语法',
          stem: '关于定语从句，下列说法正确的有（　）。',
          options: ['A. 限制性定语从句前通常不用逗号', 'B. 非限制性定语从句用逗号隔开', 'C. where 可引导表示地点的定语从句', 'D. 介词后面可以用 that'],
          answer: ['A', 'B', 'C'],
          analysis: '介词后不能用 that，指物用 which、指人用 whom（D 错）。'
        },
        {
          id: 'eng2-m10',
          type: 'multi',
          difficulty: '稍难',
          chapter: '语法',
          stem: '下列虚拟语气用法正确的有（　）。',
          options: ['A. If I were you, I would accept it.', 'B. I wish I had known the answer.', 'C. It is necessary that he (should) attend.', 'D. If he studied harder, he will pass.'],
          answer: ['A', 'B', 'C'],
          analysis: 'D 错：与现在事实相反的虚拟条件句，主句应用 would pass，不能用 will pass。'
        },
        {
          id: 'eng2-m11',
          type: 'multi',
          difficulty: '稍难',
          chapter: '语法',
          stem: '下列连接词与其逻辑关系对应正确的有（　）。',
          options: ['A. however — 转折', 'B. therefore — 结果', 'C. besides — 递进', 'D. otherwise — 否则'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四个连接词的逻辑功能分别为转折、因果、递进、否定条件（否则）。'
        },
        {
          id: 'eng2-m12',
          type: 'multi',
          difficulty: '稍难',
          chapter: '语法',
          stem: '英译汉时常用的处理技巧有（　）。',
          options: ['A. 词性转换', 'B. 增译', 'C. 省译', 'D. 语序调整'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '词性转换、增译、省译、语序调整均为英译汉常用技巧，可使译文更符合汉语表达习惯。'
        },
        {
          id: 'eng2-j5',
          type: 'judge',
          difficulty: '基础',
          chapter: '词汇',
          stem: '“information”是不可数名词。（　）',
          options: [],
          answer: ['T'],
          analysis: 'information 为不可数名词，不能说 an information 或 informations，可用 a piece of information。'
        },
        {
          id: 'eng2-j6',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '一般过去时表示过去某个时间发生的动作或存在的状态。（　）',
          options: [],
          answer: ['T'],
          analysis: '一般过去时用于描述过去发生并与现在无关的动作或状态，常与 yesterday、last year 等连用。'
        },
        {
          id: 'eng2-j7',
          type: 'judge',
          difficulty: '基础',
          chapter: '语法',
          stem: '“each of + 复数名词”作主语时，谓语动词用单数。（　）',
          options: [],
          answer: ['T'],
          analysis: 'each of 强调个体，中心词为 each，谓语用单数。'
        },
        {
          id: 'eng2-j8',
          type: 'judge',
          difficulty: '基础',
          chapter: '搭配',
          stem: '“look forward to”后面接动词原形。（　）',
          options: [],
          answer: ['F'],
          analysis: 'look forward to 中 to 是介词，后接名词或动名词（doing）。'
        },
        {
          id: 'eng2-j9',
          type: 'judge',
          difficulty: '中等',
          chapter: '语法',
          stem: '“had better”后面接动词原形。（　）',
          options: [],
          answer: ['T'],
          analysis: 'had better do sth. 意为“最好做某事”，后接动词原形。'
        },
        {
          id: 'eng2-j10',
          type: 'judge',
          difficulty: '中等',
          chapter: '语法',
          stem: '“It is said that...”中 it 是形式主语。（　）',
          options: [],
          answer: ['T'],
          analysis: 'It is said that... 中 it 为形式主语，真正的主语是 that 引导的主语从句。'
        },
        {
          id: 'eng2-j11',
          type: 'judge',
          difficulty: '中等',
          chapter: '语法',
          stem: '“too...to...”结构通常表示否定含义。（　）',
          options: [],
          answer: ['T'],
          analysis: 'too + 形容词/副词 + to do 意为“太……以至于不能……”，本身含否定意义。'
        },
        {
          id: 'eng2-j12',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“not only...but also...”连接两个主语时，谓语动词遵循就近原则。（　）',
          options: [],
          answer: ['T'],
          analysis: 'not only...but also... 连接并列主语时，谓语与最近的主语保持一致。'
        },
        {
          id: 'eng2-j13',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“as...as”结构中，中间使用形容词或副词的原级。（　）',
          options: [],
          answer: ['T'],
          analysis: 'as + 形容词/副词原级 + as 表示同级比较，如 as tall as。'
        },
        {
          id: 'eng2-j14',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“the same...as”与“the same...that”的含义完全相同。（　）',
          options: [],
          answer: ['F'],
          analysis: 'the same...as 强调“同类”，the same...that 强调“同一个”，含义不同。'
        },
        {
          id: 'eng2-j15',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“would like to do”表示“愿意做某事”。（　）',
          options: [],
          answer: ['T'],
          analysis: 'would like to do sth. 意为“想要/愿意做某事”，语气比 want 更委婉。'
        },
        {
          id: 'eng2-j16',
          type: 'judge',
          difficulty: '稍难',
          chapter: '语法',
          stem: '“in order that”后接句子，“in order to”后接动词原形。（　）',
          options: [],
          answer: ['T'],
          analysis: 'in order that 引导目的状语从句，in order to 后接动词原形构成目的状语。'
        }
      ]
    }
  ];
})();
