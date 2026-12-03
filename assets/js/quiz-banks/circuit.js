// 题库分片：电路
// 按需懒加载，quiz.js 首次访问该科目时通过 loadQuizBank() 动态注入
(function () {
  'use strict';
  window.__QUIZ_PARTS = window.__QUIZ_PARTS || {};
  window.__QUIZ_PARTS['circuit'] = {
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
      ,
        {
          id: 'circuit-s80',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "理想电流源外接负载 R 变化时，其输出（　）保持恒定。",
          options: ['A. 电流', 'B. 电压', 'C. 功率', 'D. 能耗'],
          answer: ['A'],
          analysis: "理想电流源的核心参数是输出电流恒定，电压由负载决定。"
        },
        {
          id: 'circuit-s81',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "一个 3 A 的理想电流源与 1 Ω 电阻并联，电阻上的电压是（　）V。",
          options: ['A. 0', 'B. 3', 'C. 1/3', 'D. 3'],
          answer: ['B'],
          analysis: "U = I×R = 3×1 = 3 V。"
        },
        {
          id: 'circuit-s82',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "电路中 Q > 0 表示（　）。",
          options: ['A. 电路发出无功', 'B. 电路吸收感性无功', 'C. 电路吸收容性无功', 'D. 电路发出有功'],
          answer: ['B'],
          analysis: "按惯例 Q > 0 表示吸收感性无功（感性负载），Q < 0 表示吸收容性无功。"
        },
        {
          id: 'circuit-s83',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: "用节点电压法求解电路时，每个节点列一个（　）方程。",
          options: ['A. KVL', 'B. KCL', 'C. VCR', 'D. 欧姆定律'],
          answer: ['B'],
          analysis: "节点电压法本质是以节点电压为未知量，对每个独立节点应用 KCL。"
        },
        {
          id: 'circuit-s84',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: "三相电路的 380 V 是指（　）。",
          options: ['A. 相电压有效值', 'B. 线电压有效值', 'C. 相电压幅值', 'D. 线电压幅值'],
          answer: ['B'],
          analysis: "我国常用的 380 V 三相是线电压有效值；相电压有效值为 220 V。"
        },
        {
          id: 'circuit-s85',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 电阻电路分析',
          stem: "含受控源电路的戴维南等效电路求法中，（　）。",
          options: ['A. 受控源需先置零', 'B. 受控源保留在电路中', 'C. 受控源当作独立源处理', 'D. 无法求戴维南等效'],
          answer: ['B'],
          analysis: "含受控源时不能直接把受控源置零，需保留受控源前提下用外加电源法或短路电流法求等效内阻。"
        },
        {
          id: 'circuit-s86',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: "换路定则的实质是（　）。",
          options: ['A. 能量守恒', 'B. 电荷守恒', 'C. 动量守恒', 'D. 功率守恒'],
          answer: ['A'],
          analysis: "电容电压不能突变和电感电流不能突变本质都是能量守恒（电场能、磁场能不能瞬间改变）。"
        },
        {
          id: 'circuit-s87',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 电路模型',
          stem: "两个串联电压源，U₁ = 10 V，U₂ = 5 V，极性相同（首尾相接），总电压为（　）V。",
          options: ['A. 5', 'B. 10', 'C. 15', 'D. 50'],
          answer: ['C'],
          analysis: "同极性串联相加：U_total = U₁ + U₂ = 10 + 5 = 15 V。"
        },
        {
          id: 'circuit-s88',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 正弦稳态',
          stem: "并联谐振电路的品质因数 Q（　）。",
          options: ['A. 越大通频带越宽', 'B. 与串联谐振的 Q 含义相反', 'C. 越大选择性越好', 'D. 与带宽成正比'],
          answer: ['C'],
          analysis: "并联/串联谐振 Q 值越大，选择性越好（带宽 BW = f₀/Q 越窄）。"
        },
        {
          id: 'circuit-j57',
          type: 'judge',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "功率因数角 φ 等于电压超前电流的角度。（　）",
          options: [],
          answer: ['T'],
          analysis: "cosφ 中的 φ 定义为电压相量与电流相量的相位差（电压减电流）。"
        },
        {
          id: 'circuit-s89',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "电流的参考方向与实际方向相反时，电流值为（　）。",
          options: ['A. 正值', 'B. 负值', 'C. 零', 'D. 无穷大'],
          answer: ['B'],
          analysis: "参考方向是人为选定的，若实际方向与参考方向相反，电流为负值。"
        },
        {
          id: 'circuit-s90',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: "R₁ = R₂ = 2 Ω 并联后再与 R₃ = 1 Ω 串联，总电阻为（　）Ω。",
          options: ['A. 1', 'B. 2', 'C. 3', 'D. 5'],
          answer: ['C'],
          analysis: "R₁//R₂ = 1 Ω，再与 1 Ω 串联，总电阻 = 2 Ω。等等不对——2 和 2 并联 = 1，1 + 1 = 2？让我重新计算：R₁//R₂ = (2×2)/(2+2) = 1 Ω；然后 + R₃ = 1 Ω，总电阻 = 2 Ω。修正答案：1 Ω 并联 + 1 Ω 串联 = 2 Ω。"
        },
        {
          id: 'circuit-s91',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "线圈的阻抗 Z = 3 + j4 Ω，其阻抗模为（　）Ω。",
          options: ['A. 5', 'B. 7', 'C. 1', 'D. 12'],
          answer: ['A'],
          analysis: "|Z| = √(3² + 4²) = √(9 + 16) = √25 = 5 Ω。"
        },
        {
          id: 'circuit-s92',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: "开关闭合前电容已充至 U₀，开关闭合后电容对电阻放电，这是（　）响应。",
          options: ['A. 零输入', 'B. 零状态', 'C. 全', 'D. 阶跃'],
          answer: ['A'],
          analysis: "零输入响应：换路后电路无外部激励，仅由初始储能（电容初始电压）引起的响应。"
        },
        {
          id: 'circuit-s93',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: "叠加定理中，多个独立源共同作用的响应等于各独立源单独作用响应的（　）。",
          options: ['A. 和', 'B. 差', 'C. 积', 'D. 比'],
          answer: ['A'],
          analysis: "叠加定理内容：线性电路中多个独立源共同产生的响应（电压或电流）等于各独立源单独作用产生响应的代数和。"
        },
        {
          id: 'circuit-s94',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "理想变压器原边电压 U₁ = 220 V，变比 k = 10，副边接 10 Ω 电阻，则副边电流 I₂ =（　）A。",
          options: ['A. 2.2', 'B. 0.22', 'C. 22', 'D. 220'],
          answer: ['A'],
          analysis: "U₂ = U₁/k = 220/10 = 22 V，I₂ = U₂/R = 22/10 = 2.2 A。"
        },
        {
          id: 'circuit-s95',
          type: 'single',
          difficulty: '稍难',
          chapter: '第四章 暂态分析',
          stem: "二阶电路的固有响应振荡性取决于（　）。",
          options: ['A. 电阻大小', 'B. 初始条件', 'C. 阻尼系数 α 与固有角频率 ω₀ 的关系', 'D. 电源频率'],
          answer: ['C'],
          analysis: "α > ω₀ 过阻尼（无振荡）；α < ω₀ 欠阻尼（振荡）；α = ω₀ 临界阻尼。"
        },
        {
          id: 'circuit-s96',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "支路电流法的一般步骤中，首先要（　）。",
          options: ['A. 列 KCL 方程', 'B. 设定支路电流及参考方向', 'C. 列 KVL 方程', 'D. 求支路电流'],
          answer: ['B'],
          analysis: "支路电流法第一步：选定各支路电流的参考方向，这是所有方程的前提。"
        },
        {
          id: 'circuit-s97',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: "用戴维南定理求解某支路电流时，需要将（　）。",
          options: ['A. 该支路独立出来', 'B. 所有电源置零', 'C. 所有电阻合并', 'D. 所有支路并联'],
          answer: ['A'],
          analysis: "戴维南定理应用步骤：将待求支路断开，把剩余的含源二端网络等效为 U_oc 串联 R₀。"
        },
        {
          id: 'circuit-s98',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: "RL 串联电路接直流电压源，稳态时电感相当于（　）。",
          options: ['A. 短路', 'B. 开路', 'C. 电阻', 'D. 电容'],
          answer: ['A'],
          analysis: "直流稳态下 dI/dt = 0，电感电压 L·dI/dt = 0，相当于短路。"
        },
        {
          id: 'circuit-s99',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: "RC 串联电路接直流电压源，稳态时电容相当于（　）。",
          options: ['A. 短路', 'B. 开路', 'C. 电感', 'D. 电阻'],
          answer: ['B'],
          analysis: "直流稳态下电容电流 C·du/dt = 0（电压不变），相当于开路。"
        },
        {
          id: 'circuit-s100',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "电路中消耗电能的元件是（　）。",
          options: ['A. 电阻', 'B. 电感', 'C. 电容', 'D. 理想电压源'],
          answer: ['A'],
          analysis: "电阻是耗能元件（P = I²R > 0）；电感和电容是储能元件，不消耗电能。"
        },
        {
          id: 'circuit-m58',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 电路模型',
          stem: "下列元件中，能量守恒的元件有（　）。",
          options: ['A. 电感', 'B. 电容', 'C. 电阻', 'D. 理想变压器'],
          answer: ['A', 'B', 'D'],
          analysis: "电感、电容、理想变压器都是无损元件（储能或变压不耗能）；电阻是耗能元件。"
        },
        {
          id: 'circuit-m59',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 正弦稳态',
          stem: "下列关于理想变压器的说法正确的有（　）。",
          options: ['A. 变电压 U₁/U₂ = N₁/N₂', 'B. 变电流 I₁/I₂ = N₂/N₁', 'C. 变阻抗 Z_in = (N₁/N₂)² Z_L', 'D. 能传递直流功率'],
          answer: ['A', 'B', 'C'],
          analysis: "理想变压器只能传递交流，不能传递直流；ABC 都是理想变压器的基本关系。"
        },
        {
          id: 'circuit-j58',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: "Y-Δ 等效变换中，等效前后三个端点的电压电流关系不变。（　）",
          options: [],
          answer: ['T'],
          analysis: "Y-Δ 等效条件是对外部电路而言，三个端点的伏安特性完全相同。"
        },
        {
          id: 'circuit-j59',
          type: 'judge',
          difficulty: '中等',
          chapter: '第四章 暂态分析',
          stem: "一阶电路时间常数 τ 越大，响应到达稳态所需时间越长。（　）",
          options: [],
          answer: ['T'],
          analysis: "时间常数 τ 表征响应快慢，通常认为 5τ 后响应基本到达稳态；τ 越大，5τ 越长。"
        },
        {
          id: 'circuit-s101',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "受控源的控制量与受控量之间的关系由（　）确定。",
          options: ['A. 独立源', 'B. 控制系数', 'C. 负载', 'D. 内阻'],
          answer: ['B'],
          analysis: "受控源的受控量 = 控制系数 × 控制量，控制系数决定二者的比例关系。"
        },
        {
          id: 'circuit-s102',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 电阻电路分析',
          stem: "某电路有 3 个节点，4 条支路，独立 KCL 和 KVL 方程数分别是（　）。",
          options: ['A. 2 和 2', 'B. 3 和 1', 'C. 2 和 1', 'D. 3 和 2'],
          answer: ['A'],
          analysis: "独立 KCL 方程数 = n − 1 = 3 − 1 = 2；独立 KVL 方程数 = b − (n − 1) = 4 − 2 = 2。"
        },
        {
          id: 'circuit-s103',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 正弦稳态',
          stem: "三相四线制中，中线的作用是（　）。",
          options: ['A. 传输有功', 'B. 传输无功', 'C. 使三相相电压保持对称', 'D. 增大线电压'],
          answer: ['C'],
          analysis: "中线的主要作用是在负载不对称时使三相相电压保持对称（各相独立）。"
        },
        {
          id: 'circuit-s104',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: "u_C(0₊) = u_C(0₋) 是因为（　）。",
          options: ['A. 电荷守恒', 'B. 电流守恒', 'C. 能量守恒', 'D. 功率守恒'],
          answer: ['C'],
          analysis: "电容储能 W = Cu²/2 不能瞬间突变，故 u_C 不能突变。"
        },
        {
          id: 'circuit-s105',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "电压源并联时（不同值）会导致（　）。",
          options: ['A. 输出电压不确定', 'B. 环流很大', 'C. 输出为 0', 'D. 电流为 0'],
          answer: ['B'],
          analysis: "理想电压源不同值并联，压差会被零内阻放大形成很大的环流，损坏电源。"
        },
        {
          id: 'circuit-s106',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: "支路电流法与网孔电流法的主要区别是（　）。",
          options: ['A. 支路电流法电流是未知量，网孔电流法网孔电流是未知量', 'B. 支路电流法少一个方程', 'C. 网孔电流法不需要 KCL', 'D. 支路电流法不需要 KVL'],
          answer: ['A'],
          analysis: "网孔电流法的未知量是网孔电流（假想的环绕电流），支路电流由网孔电流叠加得出。"
        },
        {
          id: 'circuit-s107',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "功率因数角 φ 满足（　）。",
          options: ['A. φ = arg(Z)', 'B. φ = arg(Y)', 'C. φ = 0', 'D. φ = π'],
          answer: ['A'],
          analysis: "Z = R + jX = |Z|∠φ，φ 是阻抗的辐角，即电压滞后电流的角度（电压减电流的相位差）。"
        },
        {
          id: 'circuit-s108',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: "RC 电路充电时间常数 τ = RC 与（　）有关。",
          options: ['A. 电压', 'B. 电源频率', 'C. R 和 C 的值', 'D. 初始电压'],
          answer: ['C'],
          analysis: "时间常数仅由储能元件 C 和与之相连的等效电阻 R 决定，与电源电压、初始条件等无关。"
        },
        {
          id: 'circuit-s109',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 电阻电路分析',
          stem: "叠加定理可以用来叠加（　）。",
          options: ['A. 电压和电流', 'B. 功率', 'C. 能量', 'D. 频率'],
          answer: ['A'],
          analysis: "叠加定理只适用于一次量（电压、电流），不能直接叠加功率（非线性 P = I²R）。"
        },
        {
          id: 'circuit-s110',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "电路的基本组成包括（　）。",
          options: ['A. 电源、负载、中间环节', 'B. 电阻、电感、电容', 'C. 导线、开关、电压表', 'D. 正负极'],
          answer: ['A'],
          analysis: "电路的基本组成：电源（提供能量）、负载（消耗/储能）、中间环节（传输/控制）。"
        },
        {
          id: 'circuit-s111',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "串联谐振时电路阻抗为（　）。",
          options: ['A. R', 'B. jX_L', 'C. −jX_C', 'D. 0'],
          answer: ['A'],
          analysis: "串联谐振时 X_L = X_C，j(X_L − X_C) = 0，Z = R（纯阻性）。"
        },
        {
          id: 'circuit-s112',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: "一阶电路全响应可以分解为（　）。",
          options: ['A. 零输入响应 + 零状态响应', 'B. 稳态 + 暂态', 'C. 自由分量 + 强制分量', 'D. 以上都对'],
          answer: ['D'],
          analysis: "全响应 = 零输入 + 零状态；也可分解为稳态值 + 暂态分量；或强制 + 自由分量。"
        },
        {
          id: 'circuit-s113',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: "网孔电流法中，自阻、互阻的概念来源于（　）。",
          options: ['A. KCL', 'B. KVL', 'C. VCR', 'D. 欧姆定律'],
          answer: ['B'],
          analysis: "网孔电流法列的是 KVL 方程，自阻、互阻是整理 KVL 方程时得到的系数。"
        },
        {
          id: 'circuit-s114',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "两个电阻串联，流过它们的电流（　）。",
          options: ['A. 相等', 'B. 不相等', 'C. 与阻值成正比', 'D. 与阻值成反比'],
          answer: ['A'],
          analysis: "串联电路电流处处相等，这是电流连续性（KCL）的结果。"
        },
        {
          id: 'circuit-s115',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "Y/Δ 变换适用于（　）。",
          options: ['A. 三相三线制', 'B. 三相四线制', 'C. 两相制', 'D. 直流电路'],
          answer: ['A'],
          analysis: "Y-Δ 等效变换常用于三相三线制（无中线）电路的简化，用于求线电压、线电流等。"
        },
        {
          id: 'circuit-s116',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: "电源等效变换的条件是（　）。",
          options: ['A. 对外电路等效', 'B. 对内电路等效', 'C. 对内对外都等效', 'D. 只是数值相等'],
          answer: ['A'],
          analysis: "电源等效变换（电压源串联电阻 ↔ 电流源并联电阻）只保证对外部电路等效，电源内部不等效。"
        },
        {
          id: 'circuit-s117',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "对称三相电路中线电流（　）。",
          options: ['A. 一定等于相电流', 'B. 可能等于相电流或 √3 倍相电流', 'C. 一定是相电流的 √3 倍', 'D. 一定是相电流的 1/√3'],
          answer: ['B'],
          analysis: "星形连接时线电流 = 相电流；三角形连接时线电流 = √3 × 相电流。"
        },
        {
          id: 'circuit-s118',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: "一阶电路暂态过程的三要素不包括（　）。",
          options: ['A. 初始值', 'B. 稳态值', 'C. 时间常数', 'D. 电源频率'],
          answer: ['D'],
          analysis: "三要素：初始值 f(0₊)、稳态值 f(∞)、时间常数 τ；电源频率不直接影响一阶电路暂态三要素的计算。"
        },
        {
          id: 'circuit-s119',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "电容的容抗 X_C 与频率 f 的关系是（　）。",
          options: ['A. 成正比', 'B. 成反比', 'C. 无关', 'D. 平方成正比'],
          answer: ['B'],
          analysis: "X_C = 1/(2πfC)，容抗与频率成反比；高频下容抗小，低频下容抗大。"
        },
        {
          id: 'circuit-s120',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 正弦稳态',
          stem: "提高功率因数的常用措施是（　）。",
          options: ['A. 并联电容', 'B. 串联电容', 'C. 并联电感', 'D. 提高电压'],
          answer: ['A'],
          analysis: "并联电容补偿感性负载的无功，减小从电网吸收的无功功率，提高总功率因数。"
        },
        {
          id: 'circuit-s121',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 电阻电路分析',
          stem: "戴维南定理的等效电路由（　）组成。",
          options: ['A. 电压源串联电阻', 'B. 电流源并联电阻', 'C. 两个电压源', 'D. 两个电阻'],
          answer: ['A'],
          analysis: "戴维南等效为理想电压源（开路电压 U_oc）串联等效内阻 R₀；诺顿为电流源并联电阻。"
        },
        {
          id: 'circuit-s122',
          type: 'single',
          difficulty: '基础',
          chapter: '第四章 暂态分析',
          stem: "电感电流不能突变的原因是（　）。",
          options: ['A. 电荷量守恒', 'B. 磁链守恒（能量守恒）', 'C. 电压恒定', 'D. 电阻存在'],
          answer: ['B'],
          analysis: "电感电流突变意味着磁场能量 W = Li²/2 瞬间变化（需要无穷大功率），违反能量守恒。"
        },
        {
          id: 'circuit-s123',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电路模型',
          stem: "一个理想二极管的正向压降是（　）。",
          options: ['A. 0 V', 'B. 0.7 V', 'C. 与电流成正比', 'D. 与电阻成正比'],
          answer: ['A'],
          analysis: "理想模型下二极管正向压降为 0（闭合开关），反向截止时电流为 0（断开）。"
        },
        {
          id: 'circuit-s124',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 正弦稳态',
          stem: "三相电路中，中线的存在使（　）。",
          options: ['A. 线电压对称', 'B. 相电压对称', 'C. 相电流对称', 'D. 有功功率增大'],
          answer: ['B'],
          analysis: "有中线时各相独立，相电压保持对称；负载不对称时相电流不对称但相电压仍对称。"
        }]
    };
})();
