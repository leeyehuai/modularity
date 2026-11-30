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
          chapter: '第一章 电路模型',
          stem: '理想电压源外接可调电阻 R，当 R 增大时，电压源的端电压将（　）。',
          options: ['A. 增大', 'B. 减小', 'C. 保持不变', 'D. 先增大后减小'],
          answer: ['C'],
          analysis: '理想电压源的端电压恒等于其电动势，与外接电阻无关；端电流 I=U/R 会随 R 增大而减小。'
        },
        {
          id: 'circuit-s2',
          type: 'single',
          chapter: '第二章 电阻电路分析',
          stem: '叠加定理适用于下列哪种量的计算？（　）',
          options: ['A. 功率', 'B. 电压和电流', 'C. 仅电流', 'D. 仅功率'],
          answer: ['B'],
          analysis: '叠加定理只能用于线性电路中电压、电流的叠加，功率为二次量，不能直接叠加（P≠P₁+P₂）。'
        },
        {
          id: 'circuit-s3',
          type: 'single',
          chapter: '第二章 电阻电路分析',
          stem: '某二端网络开路电压为 10 V，短路电流为 2 A，则其戴维南等效内阻为（　）。',
          options: ['A. 5 Ω', 'B. 10 Ω', 'C. 20 Ω', 'D. 2 Ω'],
          answer: ['A'],
          analysis: 'R₀ = Uoc / Isc = 10 / 2 = 5 Ω。戴维南等效内阻 = 开路电压 / 短路电流。'
        },
        {
          id: 'circuit-m1',
          type: 'multi',
          chapter: '第二章 电阻电路分析',
          stem: '关于基尔霍夫定律，下列说法正确的有（　）。',
          options: ['A. KCL 适用于任一节点，也适用于任一闭合面', 'B. KVL 适用于任一闭合回路', 'C. KCL 表达的是电流的连续性（电荷守恒）', 'D. KVL 仅适用于平面电路'],
          answer: ['A', 'B', 'C'],
          analysis: 'KCL 对节点和广义节点（闭合面）均成立，本质是电荷守恒；KVL 对任意闭合回路均成立（含非平面电路的单连支回路）。'
        },
        {
          id: 'circuit-j1',
          type: 'judge',
          chapter: '第三章 正弦稳态',
          stem: '在 RLC 串联电路发生谐振时，电路呈纯电阻性，且阻抗达到最小值。（　）',
          options: [],
          answer: ['T'],
          analysis: '串联谐振时 X_L = X_C，阻抗 Z = R 最小，功率因数 cosφ = 1，电路呈纯电阻性。'
        },
        {
          id: 'circuit-j2',
          type: 'judge',
          chapter: '第四章 暂态分析',
          stem: '一阶 RC 电路的时间常数 τ = R·C，τ 越大，暂态过程进行得越快。（　）',
          options: [],
          answer: ['F'],
          analysis: 'τ = RC，τ 越大暂态过程越慢（过渡过程越长）；工程上一般认为 3τ~5τ 后过渡过程结束。'
        },
        {
          id: 'circuit-s4',
          type: 'single',
          chapter: '第一章 电路模型',
          stem: '已知某元件两端电压 U = 10 V，流过电流 I = 2 A（关联参考方向），则该元件吸收的功率为（　）。',
          options: ['A. 20 W', 'B. −20 W', 'C. 5 W', 'D. −5 W'],
          answer: ['A'],
          analysis: '关联参考方向下 P = U·I = 10 × 2 = 20 W，P > 0 表示吸收功率。'
        },
        {
          id: 'circuit-s5',
          type: 'single',
          chapter: '第二章 电阻电路分析',
          stem: '两个 6 Ω 电阻并联后等效电阻为（　）。',
          options: ['A. 12 Ω', 'B. 6 Ω', 'C. 3 Ω', 'D. 2 Ω'],
          answer: ['C'],
          analysis: '并联电阻 1/R = 1/6 + 1/6 = 1/3 → R = 3 Ω。'
        },
        {
          id: 'circuit-s6',
          type: 'single',
          chapter: '第三章 正弦稳态',
          stem: '某正弦电压 u(t) = 100√2 sin(314t + 30°) V，其有效值与初相位分别为（　）。',
          options: ['A. 100 V，30°', 'B. 100√2 V，30°', 'C. 100 V，−30°', 'D. 50 V，30°'],
          answer: ['A'],
          analysis: '正弦量 u = Uₘsin(ωt + φ)，有效值 U = Uₘ/√2 = 100 V，初相位 φ = 30°。'
        },
        {
          id: 'circuit-s7',
          type: 'single',
          chapter: '第三章 正弦稳态',
          stem: 'R-L-C 串联电路中，若感抗 X_L = 6 Ω，容抗 X_C = 2 Ω，电阻 R = 3 Ω，则总阻抗模为（　）。',
          options: ['A. 5 Ω', 'B. 11 Ω', 'C. 3 Ω', 'D. 7 Ω'],
          answer: ['A'],
          analysis: 'Z = √(R² + (X_L − X_C)²) = √(3² + 4²) = 5 Ω。'
        },
        {
          id: 'circuit-s8',
          type: 'single',
          chapter: '第四章 暂态分析',
          stem: '一阶电路三要素法公式 f(t) = f(∞) + [f(0₊) − f(∞)]e^(−t/τ) 中，f(0₊) 表示（　）。',
          options: ['A. 稳态值', 'B. 初始值', 'C. 时间常数', 'D. 暂态分量'],
          answer: ['B'],
          analysis: '三要素：f(0₊) 初始值、f(∞) 稳态值、τ 时间常数。'
        },
        {
          id: 'circuit-m2',
          type: 'multi',
          chapter: '第二章 电阻电路分析',
          stem: '关于戴维南定理，下列说法正确的有（　）。',
          options: ['A. 适用于线性二端网络', 'B. 等效内阻为独立源置零后的入端电阻', 'C. 等效电压源等于开路电压', 'D. 可直接用于非线性网络'],
          answer: ['A', 'B', 'C'],
          analysis: '戴维南定理只适用于线性网络；等效内阻=独立源置零（电压源短路/电流源开路）后的入端电阻；等效电压源=开路电压。'
        },
        {
          id: 'circuit-m3',
          type: 'multi',
          chapter: '第三章 正弦稳态',
          stem: '提高感性负载功率因数的意义包括（　）。',
          options: ['A. 提高设备利用率', 'B. 减少线路损耗', 'C. 提高输出电压', 'D. 增大负载电流'],
          answer: ['A', 'B', 'C'],
          analysis: '提高功率因数可减小无功电流，从而减少线路压降与损耗、提高电源设备利用率；但不改变负载本身电流（D 错）。'
        },
        {
          id: 'circuit-j3',
          type: 'judge',
          chapter: '第一章 电路模型',
          stem: '理想电流源的端电压由外电路决定。（　）',
          options: [],
          answer: ['T'],
          analysis: '理想电流源输出电流恒定，端电压由外电路负载决定（U = I·R_load）。'
        },
        {
          id: 'circuit-j4',
          type: 'judge',
          chapter: '第三章 正弦稳态',
          stem: '感性电路中，电流相位滞后于电压相位。（　）',
          options: [],
          answer: ['T'],
          analysis: '感性负载（R-L）中电流滞后电压；容性负载（R-C）中电流超前电压。'
        },
        {
          id: 'circuit-s9',
          type: 'single',
          chapter: '第二章 电阻电路分析',
          stem: '叠加定理中，当电压源单独作用时，不作用的电流源应（　）。',
          options: ['A. 保留', 'B. 开路', 'C. 短路', 'D. 短路并保留内阻'],
          answer: ['B'],
          analysis: '不作用的电压源短路、不作用的电流源开路（保留内阻）。'
        },
        {
          id: 'circuit-s10',
          type: 'single',
          chapter: '第二章 电阻电路分析',
          stem: '某电路有 4 个节点，选取其中 1 个作为参考节点，则用节点电压法需要列写的独立方程个数为（　）。',
          options: ['A. 3', 'B. 4', 'C. 5', 'D. 6'],
          answer: ['A'],
          analysis: '节点电压法以其余 n−1 个独立节点的电压为未知量，方程个数 = 4 − 1 = 3。'
        },
        {
          id: 'circuit-s11',
          type: 'single',
          chapter: '第三章 正弦稳态',
          stem: '对称三相电源星形连接，相电压有效值为 220 V，则线电压有效值为（　）。',
          options: ['A. 220 V', 'B. 220√3 V', 'C. 220/√3 V', 'D. 440 V'],
          answer: ['B'],
          analysis: '星形连接时线电压 = √3 × 相电压，且线电压超前对应相电压 30°，故 U_L = 220√3 V ≈ 380 V。'
        },
        {
          id: 'circuit-m4',
          type: 'multi',
          chapter: '第四章 暂态分析',
          stem: '关于一阶电路三要素法，下列说法正确的有（　）。',
          options: ['A. 适用于一阶线性电路', 'B. 适用于直流激励或阶跃激励', 'C. 需要求初始值、稳态值和时间常数', 'D. 同样可直接用于二阶电路'],
          answer: ['A', 'B', 'C'],
          analysis: '三要素法针对一阶线性电路在直流/阶跃激励下的响应，三个要素即 f(0₊)、f(∞)、τ；二阶电路不能用三要素法（D 错）。'
        },
        {
          id: 'circuit-m5',
          type: 'multi',
          chapter: '第三章 正弦稳态',
          stem: '关于 RLC 串联电路发生谐振，下列说法正确的有（　）。',
          options: ['A. 阻抗最小且为纯电阻', 'B. 电流达到最大', 'C. 电感电压与电容电压有效值相等', 'D. 电源电压与电流同相'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '串联谐振时 X_L = X_C，Z = R 最小，I = U/R 最大，U_L = U_C 且相位相反，总电压与电流同相（cosφ = 1）。'
        },
        {
          id: 'circuit-j5',
          type: 'judge',
          chapter: '第二章 电阻电路分析',
          stem: '在只含线性电阻和独立源的电路中，叠加定理对各支路电流和电压均成立。（　）',
          options: [],
          answer: ['T'],
          analysis: '叠加定理适用于线性电路中的电压、电流这类一次量，对功率等二次量不成立。'
        },
        {
          id: 'circuit-j6',
          type: 'judge',
          chapter: '第三章 正弦稳态',
          stem: '三相四线制电路中，中性线的作用是保证星形连接的不对称负载各相电压基本对称。（　）',
          options: [],
          answer: ['T'],
          analysis: '中性线为不对称负载的零序电流提供通路，强制中性点电位接近电源中性点电位，使各相电压仍近似等于相电压。'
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
          chapter: '第一章 变压器',
          stem: '理想变压器原边匝数 N₁=1000，副边 N₂=200，副边接 10 Ω 电阻，则从原边看进去的等效电阻为（　）。',
          options: ['A. 50 Ω', 'B. 250 Ω', 'C. 2 Ω', 'D. 10 Ω'],
          answer: ['B'],
          analysis: '阻抗变换 R′ = (N₁/N₂)²·R_L = (1000/200)² × 10 = 25 × 10 = 250 Ω。'
        },
        {
          id: 'motor-s2',
          type: 'single',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的转差率 s = 0 时，电机处于（　）状态。',
          options: ['A. 起动', 'B. 额定运行', 'C. 理想空载（同步转速）', 'D. 制动'],
          answer: ['C'],
          analysis: 's = (n₁−n)/n₁。s=0 表示转子转速 n 等于同步转速 n₁，即理想空载运行状态；实际空载 s≈0.005。'
        },
        {
          id: 'motor-s3',
          type: 'single',
          chapter: '第一章 变压器',
          stem: '变压器空载电流的主要作用是（　）。',
          options: ['A. 供给铜耗', 'B. 建立主磁场（励磁）', 'C. 供给负载功率', 'D. 提高功率因数'],
          answer: ['B'],
          analysis: '空载电流很小，绝大部分是无功分量，作用是励磁、建立铁心主磁通；有功分量仅补偿铁耗。'
        },
        {
          id: 'motor-m1',
          type: 'multi',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的起动方法有（　）。',
          options: ['A. 直接起动', 'B. Y-Δ 降压起动', 'C. 自耦变压器降压起动', 'D. 转子串电阻起动（绕线式）'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四种均为常用起动方法：直接起动（小容量）、Y-Δ、自耦变压器（降压限流）、绕线式转子串电阻（增大起动转矩并限流）。'
        },
        {
          id: 'motor-j1',
          type: 'judge',
          chapter: '第三章 同步电机',
          stem: '同步发电机的转速与电网频率严格满足 n = 60f/p 的关系。（　）',
          options: [],
          answer: ['T'],
          analysis: '同步电机转子转速恒等于同步转速 n₁ = 60f/p（p 为极对数），这是“同步”的含义。'
        },
        {
          id: 'motor-j2',
          type: 'judge',
          chapter: '第一章 变压器',
          stem: '变压器既可变换电压、电流，也能变换阻抗和频率。（　）',
          options: [],
          answer: ['F'],
          analysis: '变压器能变电压、变电流、变阻抗，但不能改变频率（副边频率 = 原边频率）。'
        },
        {
          id: 'motor-s4',
          type: 'single',
          chapter: '第一章 变压器',
          stem: '变压器铁心采用硅钢片叠压而成，主要目的是（　）。',
          options: ['A. 减轻重量', 'B. 减小涡流损耗', 'C. 提高机械强度', 'D. 便于制造'],
          answer: ['B'],
          analysis: '硅钢片互相绝缘且叠片越薄，涡流回路电阻越大，涡流损耗越小。'
        },
        {
          id: 'motor-s5',
          type: 'single',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的同步转速 n₁ = 1500 r/min，则电机极对数 p 为（　）。',
          options: ['A. 1', 'B. 2', 'C. 3', 'D. 4'],
          answer: ['B'],
          analysis: 'n₁ = 60f/p → p = 60×50/1500 = 2。'
        },
        {
          id: 'motor-s6',
          type: 'single',
          chapter: '第二章 异步电机',
          stem: '绕线式三相异步电动机转子串电阻起动，主要作用是（　）。',
          options: ['A. 减小起动电流', 'B. 增大起动转矩', 'C. 提高功率因数', 'D. 提高效率'],
          answer: ['B'],
          analysis: '转子串电阻既限制起动电流又增大起动转矩（R₂增大使最大转矩对应的转差率增大）。'
        },
        {
          id: 'motor-s7',
          type: 'single',
          chapter: '第三章 同步电机',
          stem: '同步发电机空载运行时，气隙磁场由（　）建立。',
          options: ['A. 定子电枢反应', 'B. 转子励磁电流', 'C. 原动机转矩', 'D. 剩磁'],
          answer: ['B'],
          analysis: '空载时定子无电枢电流，主磁场完全由转子励磁绕组通入直流励磁电流建立。'
        },
        {
          id: 'motor-s8',
          type: 'single',
          chapter: '第一章 变压器',
          stem: '变压器空载试验通常在（　）侧进行。',
          options: ['A. 高压侧', 'B. 低压侧', 'C. 任意侧', 'D. 短路侧'],
          answer: ['B'],
          analysis: '空载试验在低压侧加额定电压、高压侧开路，便于测量且安全（高压侧开路无电流）。'
        },
        {
          id: 'motor-m2',
          type: 'multi',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的调速方法有（　）。',
          options: ['A. 变极调速', 'B. 变频调速', 'C. 转子串电阻调速（绕线式）', 'D. 改变端电压调速'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四种均为异步电机调速方法：变极（有级）、变频（无级平滑）、转子串电阻（绕线式）、调压（soft starter）。'
        },
        {
          id: 'motor-m3',
          type: 'multi',
          chapter: '第三章 同步电机',
          stem: '同步发电机并网运行需满足的条件有（　）。',
          options: ['A. 电压相等', 'B. 频率相同', 'C. 相位一致', 'D. 相序相同'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '同步并网四条件：电压幅值相等、频率相同、相位一致、相序相同；任一不满足都会产生冲击电流。'
        },
        {
          id: 'motor-j3',
          type: 'judge',
          chapter: '第一章 变压器',
          stem: '变压器的电压变换比等于匝数比，电流变换比等于匝数比的倒数。（　）',
          options: [],
          answer: ['T'],
          analysis: 'U₁/U₂ = N₁/N₂，I₁/I₂ = N₂/N₁（理想变压器，忽略损耗）。'
        },
        {
          id: 'motor-j4',
          type: 'judge',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的转向由电源相序决定。（　）',
          options: [],
          answer: ['T'],
          analysis: '任意对调两根相线即可改变相序，从而改变旋转磁场方向与电机转向。'
        },
        {
          id: 'motor-s9',
          type: 'single',
          chapter: '第一章 变压器',
          stem: '变压器短路试验主要测量的参数是（　）。',
          options: ['A. 空载电流', 'B. 短路阻抗（铜耗）', 'C. 铁耗', 'D. 励磁电抗'],
          answer: ['B'],
          analysis: '短路试验副边短路、原边加可调电压使电流达额定，此时电压很低、铁耗可忽略，测得的主要是铜耗与短路阻抗。'
        },
        {
          id: 'motor-s10',
          type: 'single',
          chapter: '第一章 变压器',
          stem: '变压器运行效率达到最高时，其（　）。',
          options: ['A. 铜耗等于铁耗', 'B. 铜耗大于铁耗', 'C. 铁耗为零', 'D. 铜耗为零'],
          answer: ['A'],
          analysis: '效率最高条件为可变损耗（铜耗）等于不变损耗（铁耗），对应负载系数 β = √(P₀/P_kN)。'
        },
        {
          id: 'motor-s11',
          type: 'single',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机的最大电磁转矩与转子回路电阻的关系是（　）。',
          options: ['A. 随转子电阻增大而增大', 'B. 与转子电阻无关，仅临界转差率随之改变', 'C. 随转子电阻增大而减小', 'D. 先减小后增大'],
          answer: ['B'],
          analysis: 'T_max 只与电源电压、频率及电机参数有关，与 R₂ 无关；R₂ 增大只使最大转矩对应的转差率 s_m 增大。'
        },
        {
          id: 'motor-m4',
          type: 'multi',
          chapter: '第一章 变压器',
          stem: '变压器并联运行应满足的条件有（　）。',
          options: ['A. 变比相同', 'B. 连接组别相同', 'C. 短路阻抗标幺值相近', 'D. 容量必须完全相同'],
          answer: ['A', 'B', 'C'],
          analysis: '并联运行要求变比相同、连接组别相同、短路阻抗标幺值相近（容量一般不超过 3:1）；容量不要求完全相同（D 错）。'
        },
        {
          id: 'motor-m5',
          type: 'multi',
          chapter: '第二章 异步电机',
          stem: '三相异步电动机运行中的损耗包括（　）。',
          options: ['A. 定子铜耗', 'B. 转子铜耗', 'C. 铁耗', 'D. 机械损耗'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '异步电机损耗分为定子铜耗、转子铜耗、铁耗、机械损耗以及附加（杂散）损耗，四项均属于其损耗。'
        },
        {
          id: 'motor-j5',
          type: 'judge',
          chapter: '第二章 异步电机',
          stem: '异步电动机的气隙越大，励磁电流越大，功率因数越低。（　）',
          options: [],
          answer: ['T'],
          analysis: '气隙增大使磁路磁阻增大，建立同样主磁通需要更大的励磁电流（无功分量），导致功率因数下降。'
        },
        {
          id: 'motor-j6',
          type: 'judge',
          chapter: '第一章 变压器',
          stem: '变压器主磁通的大小基本由电源电压决定，负载变化时其值近似不变。（　）',
          options: [],
          answer: ['T'],
          analysis: '由 U₁ ≈ E₁ = 4.44fN₁Φ_m 可知，电源电压和频率一定时主磁通近似恒定，负载变化主要改变原边电流。'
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
          chapter: '第一章 传感基础',
          stem: '传感器的灵敏度定义为（　）。',
          options: ['A. 输出量与输入量之比', 'B. 输出变化量与输入变化量之比', 'C. 量程与精度之比', 'D. 零点与满量程之比'],
          answer: ['B'],
          analysis: '灵敏度 S = Δy/Δx（输出变化量 / 输入变化量），是传感器静态特性曲线的斜率。'
        },
        {
          id: 'sensor-s2',
          type: 'single',
          chapter: '第二章 常用传感器',
          stem: '测量金属物体表面温度，要求响应快、非接触，应优先选用（　）。',
          options: ['A. 热电偶', 'B. 热电阻', 'C. 红外辐射温度计', 'D. 应变片'],
          answer: ['C'],
          analysis: '红外辐射温度计通过接收热辐射测温，非接触、响应快；热电偶/热电阻均为接触式测量。'
        },
        {
          id: 'sensor-s3',
          type: 'single',
          chapter: '第二章 常用传感器',
          stem: '用电容式传感器测量金属镀层厚度时，通常利用的是电容的哪个变化？（　）',
          options: ['A. 极板面积变化', 'B. 极板间距变化', 'C. 介电常数变化', 'D. 极板材料变化'],
          answer: ['C'],
          analysis: '不同介质介电常数 ε 不同，镀层厚度变化 → 极板间介质分布变化 → 等效电容 C = εS/d 变化，属于变介电常数型。'
        },
        {
          id: 'sensor-m1',
          type: 'multi',
          chapter: '第二章 常用传感器',
          stem: '下列属于有源（发电型）传感器的有（　）。',
          options: ['A. 压电式传感器', 'B. 热电偶', 'C. 霍尔元件', 'D. 电阻应变片'],
          answer: ['A', 'B', 'C'],
          analysis: '有源传感器无需外接电源即可把被测量转换为电信号输出：压电（电荷）、热电偶（热电势）、霍尔（电势）。应变片是无源的（需外接桥压）。'
        },
        {
          id: 'sensor-j1',
          type: 'judge',
          chapter: '第三章 信号调理',
          stem: '电阻应变片组成直流电桥时，全桥接法的输出灵敏度是单臂（1/4 桥）接法的 4 倍。（　）',
          options: [],
          answer: ['T'],
          analysis: '单臂 U₀ ≈ U·(ΔR/R)/4；全桥四臂均工作时 U₀ ≈ U·(ΔR/R)，恰好为 4 倍。'
        },
        {
          id: 'sensor-j2',
          type: 'judge',
          chapter: '第一章 传感基础',
          stem: '传感器的重复性越好，说明其精密度越高。（　）',
          options: [],
          answer: ['T'],
          analysis: '重复性指同一输入多次测量输出的一致程度，是精密度（precision）的核心指标；重复性好 → 随机误差小 → 精密度高。'
        },
        {
          id: 'sensor-s4',
          type: 'single',
          chapter: '第一章 传感基础',
          stem: '传感器的分辨力是指（　）。',
          options: ['A. 能检测的最小输入变化量', 'B. 最大测量范围', 'C. 测量误差', 'D. 响应时间'],
          answer: ['A'],
          analysis: '分辨力（resolution）是传感器能感知的最小输入变化量，反映对微小量的辨别能力。'
        },
        {
          id: 'sensor-s5',
          type: 'single',
          chapter: '第二章 常用传感器',
          stem: '应变片测量应变时，其电阻相对变化 ΔR/R 与应变 ε 的关系为（　）。',
          options: ['A. ΔR/R = K·ε（K 为灵敏系数）', 'B. ΔR/R = ε/K', 'C. ΔR/R = K/ε', 'D. 二者无关'],
          answer: ['A'],
          analysis: '金属应变片的基本关系：ΔR/R = K·ε，K 一般约为 2。'
        },
        {
          id: 'sensor-s6',
          type: 'single',
          chapter: '第二章 常用传感器',
          stem: '测量管道内液体流量，要求非侵入、不破坏管道，应优先选用（　）。',
          options: ['A. 孔板流量计', 'B. 电磁流量计', 'C. 超声波流量计', 'D. 涡轮流量计'],
          answer: ['C'],
          analysis: '超声波流量计夹装在管外壁，非侵入式、不破坏管道；电磁流量计需管道与流体接触。'
        },
        {
          id: 'sensor-s7',
          type: 'single',
          chapter: '第三章 信号调理',
          stem: '直流电桥测量电阻变化时，若只有一个桥臂工作，输出电压约为满量程的（　）。',
          options: ['A. 1/2', 'B. 1/4', 'C. 1/8', 'D. 1'],
          answer: ['B'],
          analysis: '单臂 1/4 桥 U₀ ≈ U·(ΔR/R)/4，是全桥输出的 1/4。'
        },
        {
          id: 'sensor-s8',
          type: 'single',
          chapter: '第二章 常用传感器',
          stem: '热电偶测温时，冷端温度补偿的作用是（　）。',
          options: ['A. 提高灵敏度', 'B. 消除冷端不为 0℃ 带来的误差', 'C. 减小热惯性', 'D. 提高绝缘'],
          answer: ['B'],
          analysis: '热电势 E = E(t, t₀)，标准表均按 t₀=0℃ 分度；冷端温度变化需补偿，否则引入系统误差。'
        },
        {
          id: 'sensor-m2',
          type: 'multi',
          chapter: '第一章 传感基础',
          stem: '传感器的静态特性指标包括（　）。',
          options: ['A. 灵敏度', 'B. 线性度', 'C. 迟滞', 'D. 响应时间'],
          answer: ['A', 'B', 'C'],
          analysis: '静态特性：灵敏度、线性度、迟滞、重复性、分辨力；响应时间属于动态特性。'
        },
        {
          id: 'sensor-m3',
          type: 'multi',
          chapter: '第二章 常用传感器',
          stem: '下列可以测量位移的传感器有（　）。',
          options: ['A. 电位器式', 'B. 电感式（LVDT）', 'C. 电容式', 'D. 光栅式'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '四种均可测位移：电位器（电阻变化）、LVDT（互感）、电容式（极板间距/面积）、光栅式（数字脉冲计数量）。'
        },
        {
          id: 'sensor-j3',
          type: 'judge',
          chapter: '第二章 常用传感器',
          stem: '压电式传感器不能测量静态量（如恒定压力）。（　）',
          options: [],
          answer: ['T'],
          analysis: '压电晶体产生的电荷会通过泄漏电阻释放，恒定压力下电荷无法长期保持，故只适合动态量。'
        },
        {
          id: 'sensor-j4',
          type: 'judge',
          chapter: '第三章 信号调理',
          stem: '滤波器的作用是从信号中去除不需要的频率成分，保留有用信号。（　）',
          options: [],
          answer: ['T'],
          analysis: '滤波器按频率选择：低通/高通/带通/带阻，滤除噪声或干扰频率。'
        },
        {
          id: 'sensor-s9',
          type: 'single',
          chapter: '第二章 常用传感器',
          stem: '光电传感器测量转速时，码盘每转发出 60 个脉冲，测得频率为 120 Hz，则转速为（　）。',
          options: ['A. 60 r/min', 'B. 120 r/min', 'C. 240 r/min', 'D. 7200 r/min'],
          answer: ['B'],
          analysis: 'n = f/p × 60 = 120/60 × 60 = 120 r/min。'
        },
        {
          id: 'sensor-s10',
          type: 'single',
          chapter: '第二章 常用传感器',
          stem: '铂热电阻 Pt100 在 0℃ 时的标称阻值为（　）。',
          options: ['A. 10 Ω', 'B. 100 Ω', 'C. 1000 Ω', 'D. 50 Ω'],
          answer: ['B'],
          analysis: 'Pt100 表示 0℃ 时电阻为 100 Ω；Pt1000 则为 1000 Ω。铂热电阻稳定性好、精度高。'
        },
        {
          id: 'sensor-s11',
          type: 'single',
          chapter: '第三章 信号调理',
          stem: '压电式传感器输出信号微弱且输出阻抗很高，其前置放大器通常选用（　）。',
          options: ['A. 电荷放大器', 'B. 功率放大器', 'C. 整流器', 'D. 比较器'],
          answer: ['A'],
          analysis: '压电传感器相当于高内阻电荷源，配电荷放大器可将高阻抗电荷信号转换为低阻抗电压输出，并减小电缆电容影响。'
        },
        {
          id: 'sensor-m4',
          type: 'multi',
          chapter: '第一章 传感基础',
          stem: '按误差的性质分类，测量误差可分为（　）。',
          options: ['A. 系统误差', 'B. 随机误差', 'C. 粗大误差', 'D. 绝对误差'],
          answer: ['A', 'B', 'C'],
          analysis: '按性质分为系统误差、随机误差和粗大误差；绝对误差是按表示方式分类的结果（D 不属于该分类）。'
        },
        {
          id: 'sensor-m5',
          type: 'multi',
          chapter: '第三章 信号调理',
          stem: '提高传感器测量系统抗干扰能力的常用措施有（　）。',
          options: ['A. 对信号线采用屏蔽', 'B. 正确接地', 'C. 采用双绞线或差分传输', 'D. 尽量增大信号传输距离'],
          answer: ['A', 'B', 'C'],
          analysis: '屏蔽、正确接地、双绞/差分传输均可抑制干扰；增大传输距离会引入更多干扰与损耗（D 错）。'
        },
        {
          id: 'sensor-j5',
          type: 'judge',
          chapter: '第一章 传感基础',
          stem: '传感器的线性度可用实际特性曲线与拟合直线之间的最大偏差与满量程输出之比表示。（　）',
          options: [],
          answer: ['T'],
          analysis: '线性度（非线性误差）δ_L = ΔL_max / Y_FS × 100%，ΔL_max 为实际曲线与拟合直线的最大偏差。'
        },
        {
          id: 'sensor-j6',
          type: 'judge',
          chapter: '第二章 常用传感器',
          stem: '根据热电偶中间导体定律，接入第三种导体时，只要其两端温度相同，就不会影响总热电势。（　）',
          options: [],
          answer: ['T'],
          analysis: '中间导体定律说明：在热电偶回路中接入第三种导体，只要接入点两端温度相同，不产生附加热电势，总热电势不变。'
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
          chapter: '第二章 整流电路',
          stem: '单相全控桥整流电路带大电感负载，控制角 α = 60° 时，输出平均电压 U_d 与 α = 0° 时相比（　）。',
          options: ['A. 增大', 'B. 减小一半左右', 'C. 不变', 'D. 为零'],
          answer: ['B'],
          analysis: '大电感负载下 U_d = 0.9U₂cosα。α=0° 时 U_d = 0.9U₂；α=60° 时 U_d = 0.9U₂×0.5，约为一半。'
        },
        {
          id: 'pe-s2',
          type: 'single',
          chapter: '第一章 电力电子器件',
          stem: '下列器件中属于全控型器件的是（　）。',
          options: ['A. 普通晶闸管（SCR）', 'B. 二极管', 'C. IGBT', 'D. 双向触发二极管'],
          answer: ['C'],
          analysis: 'IGBT 可通过门极信号控制开通和关断，属全控型；SCR 是半控型（只能控开通），二极管不控。'
        },
        {
          id: 'pe-s3',
          type: 'single',
          chapter: '第三章 逆变与 DC-DC',
          stem: '降压斩波电路（Buck）中，输入电压 U_d = 24 V，占空比 D = 0.25，则输出平均电压 U_o 为（　）。',
          options: ['A. 24 V', 'B. 12 V', 'C. 6 V', 'D. 18 V'],
          answer: ['C'],
          analysis: 'Buck 电路 U_o = D·U_d = 0.25 × 24 = 6 V。'
        },
        {
          id: 'pe-m1',
          type: 'multi',
          chapter: '第二章 整流电路',
          stem: '关于三相半波可控整流电路，下列说法正确的有（　）。',
          options: ['A. 需要 3 只晶闸管，共阴极连接', 'B. 自然换相点在相电压交点处', 'C. 控制角 α 从自然换相点起算', 'D. 带电阻负载时 α 移相范围为 0°~180°'],
          answer: ['A', 'B', 'C'],
          analysis: '三相半波共阴极接法 3 只晶闸管，自然换相点为各相电压交点（距相电压过盈点 30°），α 从该点起算；电阻负载移相范围实际为 0°~150°。'
        },
        {
          id: 'pe-j1',
          type: 'judge',
          chapter: '第三章 逆变与 DC-DC',
          stem: '无源逆变是把直流电变换为某一频率的交流电供给负载，不接电网。（　）',
          options: [],
          answer: ['T'],
          analysis: '无源逆变（如 UPS、变频器）输出频率/电压可调的交流电直接供负载；有源逆变则把能量回馈给交流电网。'
        },
        {
          id: 'pe-j2',
          type: 'judge',
          chapter: '第一章 电力电子器件',
          stem: '晶闸管一经触发导通后，门极信号即可失去控制作用。（　）',
          options: [],
          answer: ['T'],
          analysis: '晶闸管导通后门极无法关断，必须靠阳极电流降到维持电流以下（或加反向电压）才能关断——这正是“半控型”的含义。'
        },
        {
          id: 'pe-s4',
          type: 'single',
          chapter: '第一章 电力电子器件',
          stem: '下列器件中属于半控型器件的是（　）。',
          options: ['A. 功率 MOSFET', 'B. 普通晶闸管（SCR）', 'C. GTO', 'D. IGBT'],
          answer: ['B'],
          analysis: 'SCR 只能通过门极信号控制开通，不能控制关断 → 半控型；GTO/MOSFET/IGBT 均为全控型。'
        },
        {
          id: 'pe-s5',
          type: 'single',
          chapter: '第二章 整流电路',
          stem: '单相半波可控整流电路带电阻负载，控制角 α = 0° 时输出平均电压 U_d 为（　）。',
          options: ['A. 0.45 U₂', 'B. 0.9 U₂', 'C. U₂', 'D. 1.414 U₂'],
          answer: ['A'],
          analysis: '单相半波电阻负载 U_d = 0.45 U₂ (1+cosα)/2，α=0° 时 U_d = 0.45 U₂。'
        },
        {
          id: 'pe-s6',
          type: 'single',
          chapter: '第三章 逆变与 DC-DC',
          stem: '升压斩波电路（Boost）中，输入电压 U_d = 12 V，占空比 D = 0.25，则输出平均电压 U_o 为（　）。',
          options: ['A. 12 V', 'B. 16 V', 'C. 48 V', 'D. 9 V'],
          answer: ['B'],
          analysis: 'Boost 电路 U_o = U_d / (1−D) = 12 / 0.75 = 16 V。'
        },
        {
          id: 'pe-s7',
          type: 'single',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'SPWM 调制的含义是（　）。',
          options: ['A. 正弦波脉宽调制', 'B. 方波脉宽调制', 'C. 正弦波幅度调制', 'D. 空间矢量调制'],
          answer: ['A'],
          analysis: 'SPWM = Sinusoidal PWM，用正弦调制波与三角载波比较生成等幅不等宽的脉冲序列，输出接近正弦。'
        },
        {
          id: 'pe-s8',
          type: 'single',
          chapter: '第二章 整流电路',
          stem: '三相全控桥整流电路输出电压脉动频率为（　）。',
          options: ['A. 50 Hz', 'B. 100 Hz', 'C. 150 Hz', 'D. 300 Hz'],
          answer: ['D'],
          analysis: '三相全控桥为 6 脉波整流，脉动频率 = 6 × 50 = 300 Hz。'
        },
        {
          id: 'pe-m2',
          type: 'multi',
          chapter: '第一章 电力电子器件',
          stem: '功率 MOSFET 的特点包括（　）。',
          options: ['A. 场控型（电压驱动）', 'B. 开关速度快', 'C. 通态损耗大', 'D. 适合高频应用'],
          answer: ['A', 'B', 'D'],
          analysis: 'MOSFET 为电压驱动（场控）、开关速度快、适合高频；但通态电阻随耐压增大，通态损耗较大（C 描述不准确，不属于其优势）。'
        },
        {
          id: 'pe-m3',
          type: 'multi',
          chapter: '第二章 整流电路',
          stem: '可控整流电路中，抑制谐波与无功危害的措施有（　）。',
          options: ['A. 增加整流脉波数', 'B. 加装无功补偿装置', 'C. 加装有源滤波装置', 'D. 增大控制角 α'],
          answer: ['A', 'B', 'C'],
          analysis: '增加脉波数、无功补偿、有源滤波均可改善；增大 α 会使功率因数更低、谐波更严重（D 错）。'
        },
        {
          id: 'pe-j3',
          type: 'judge',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'Buck 电路中，电感电流连续时输出电压 U_o = D·U_d。（　）',
          options: [],
          answer: ['T'],
          analysis: '电感电流连续模式（CCM）下，Buck 输出 U_o = D·U_d，与负载无关。'
        },
        {
          id: 'pe-j4',
          type: 'judge',
          chapter: '第二章 整流电路',
          stem: '整流电路的功率因数随控制角 α 增大而减小。（　）',
          options: [],
          answer: ['T'],
          analysis: 'α 越大，电流相位滞后电压越多，位移因数 cosφ 越小，功率因数越低。'
        },
        {
          id: 'pe-s9',
          type: 'single',
          chapter: '第一章 电力电子器件',
          stem: 'IGBT 是下列哪两种器件的复合？（　）',
          options: ['A. MOSFET 与 GTO', 'B. MOSFET 与双极型晶体管（BJT）', 'C. 晶闸管与 MOSFET', 'D. GTO 与 BJT'],
          answer: ['B'],
          analysis: 'IGBT = 输入级 MOSFET（电压驱动）+ 输出级 BJT（低导通压降），兼具二者优点。'
        },
        {
          id: 'pe-s10',
          type: 'single',
          chapter: '第二章 整流电路',
          stem: '单相桥式全控整流电路带电阻负载，当控制角 α = 180° 时，输出平均电压 U_d 为（　）。',
          options: ['A. 0', 'B. 0.9U₂', 'C. 0.45U₂', 'D. U₂'],
          answer: ['A'],
          analysis: '电阻负载单相全控桥 U_d = 0.9U₂(1+cosα)/2，α = 180° 时 cosα = −1，故 U_d = 0。'
        },
        {
          id: 'pe-s11',
          type: 'single',
          chapter: '第三章 逆变与 DC-DC',
          stem: '实现有源逆变必须具备的条件之一是控制角 α 满足（　）。',
          options: ['A. α < 90°', 'B. α = 90°', 'C. α > 90°', 'D. α = 0°'],
          answer: ['C'],
          analysis: '有源逆变需 α > 90°，使变流器直流侧平均电压极性反转，同时直流侧须有能提供能量的直流电动势且方向与晶闸管导通方向一致。'
        },
        {
          id: 'pe-m4',
          type: 'multi',
          chapter: '第一章 电力电子器件',
          stem: '电力电子器件按控制方式可分为（　）。',
          options: ['A. 不可控器件（如二极管）', 'B. 半控型器件（如晶闸管）', 'C. 全控型器件（如 IGBT）', 'D. 线性放大器件'],
          answer: ['A', 'B', 'C'],
          analysis: '按控制方式分为不可控、半控、全控三类；电力电子器件工作在开关状态，不属于线性放大器件（D 错）。'
        },
        {
          id: 'pe-m5',
          type: 'multi',
          chapter: '第三章 逆变与 DC-DC',
          stem: '下列属于直流斩波电路的有（　）。',
          options: ['A. Buck 降压电路', 'B. Boost 升压电路', 'C. Buck-Boost 升降压电路', 'D. Cuk 电路'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: 'Buck、Boost、Buck-Boost、Cuk 均为基本直流斩波（DC-DC 变换）电路。'
        },
        {
          id: 'pe-j5',
          type: 'judge',
          chapter: '第一章 电力电子器件',
          stem: '全控型器件既能通过控制信号开通，也能通过控制信号关断。（　）',
          options: [],
          answer: ['T'],
          analysis: '全控型器件（IGBT、MOSFET、GTO 等）开通与关断均可由门极控制信号实现，区别于半控型晶闸管。'
        },
        {
          id: 'pe-j6',
          type: 'judge',
          chapter: '第三章 逆变与 DC-DC',
          stem: '逆变角 β 取得过小，可能导致晶闸管在换相时来不及关断，造成逆变失败。（　）',
          options: [],
          answer: ['T'],
          analysis: 'β = 180° − α，β 过小意味着留给晶闸管恢复阻断能力的时间不足，换相结束时器件仍未关断，导致逆变颠覆（失败）。'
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
          chapter: '高等数学',
          stem: '极限 lim(x→0) (sin x − x) / x³ =（　）。',
          options: ['A. 0', 'B. −1/6', 'C. 1/6', 'D. −1/3'],
          answer: ['B'],
          analysis: '用泰勒展开 sin x = x − x³/6 + o(x³)，分子 = −x³/6 + o(x³)，除以 x³ 得 −1/6。'
        },
        {
          id: 'math1-s2',
          type: 'single',
          chapter: '高等数学',
          stem: '函数 f(x) = x³ − 3x 的极小值点是（　）。',
          options: ['A. x = −1', 'B. x = 0', 'C. x = 1', 'D. 无极小值'],
          answer: ['C'],
          analysis: "f′(x) = 3x² − 3 = 0 → x = ±1；f″(x) = 6x，f″(1) = 6 > 0 故 x = 1 为极小值点。"
        },
        {
          id: 'math1-s3',
          type: 'single',
          chapter: '线性代数',
          stem: '设 A 为 3 阶方阵且 |A| = 2，则 |2A⁻¹| =（　）。',
          options: ['A. 1', 'B. 2', 'C. 4', 'D. 8'],
          answer: ['C'],
          analysis: '由行列式性质 |kA| = kⁿ|A|、|A⁻¹| = 1/|A|，故 |2A⁻¹| = 2³ · |A⁻¹| = 8 × 1/2 = 4。'
        },
        {
          id: 'math1-m1',
          type: 'multi',
          chapter: '概率论与数理统计',
          stem: '设随机变量 X ~ N(μ, σ²)，下列结论正确的有（　）。',
          options: ['A. E(X) = μ', 'B. D(X) = σ²', 'C. (X−μ)/σ 服从标准正态分布 N(0,1)', 'D. P(X > μ) = 0.5'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '正态分布的期望=μ、方差=σ²；标准化后 Z=(X−μ)/σ~N(0,1)；由对称性 P(X>μ)=0.5。四项均正确。'
        },
        {
          id: 'math1-j1',
          type: 'judge',
          chapter: '高等数学',
          stem: '若级数 Σ aₙ 收敛，则必有 lim(n→∞) aₙ = 0。（　）',
          options: [],
          answer: ['T'],
          analysis: '级数收敛的必要条件：通项极限必为 0。反之不一定成立（如调和级数 Σ 1/n 通项→0 但发散）。'
        },
        {
          id: 'math1-j2',
          type: 'judge',
          chapter: '线性代数',
          stem: '若 n 阶方阵 A 的行列式 |A| = 0，则 A 必有特征值 0。（　）',
          options: [],
          answer: ['T'],
          analysis: '特征值之积等于行列式，|A| = λ₁·λ₂·…·λₙ = 0，故至少一个 λᵢ = 0。'
        },
        {
          id: 'math1-s4',
          type: 'single',
          chapter: '高等数学',
          stem: '函数 z = x² + y² 在点 (1, 1) 处的全微分为（　）。',
          options: ['A. 2dx + 2dy', 'B. dx + dy', 'C. 2x dx + 2y dy', 'D. 0'],
          answer: ['A'],
          analysis: '∂z/∂x = 2x = 2，∂z/∂y = 2y = 2（在点 (1,1) 处），故 dz = 2dx + 2dy。'
        },
        {
          id: 'math1-s5',
          type: 'single',
          chapter: '线性代数',
          stem: '设 A 为 3 阶矩阵，r(A) = 2，则齐次线性方程组 Ax = 0 的基础解系所含向量个数为（　）。',
          options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
          answer: ['B'],
          analysis: '基础解系所含向量个数 = n − r(A) = 3 − 2 = 1。'
        },
        {
          id: 'math1-m2',
          type: 'multi',
          chapter: '高等数学',
          stem: '下列级数中收敛的有（　）。',
          options: ['A. Σ 1/n²', 'B. Σ (1/2)ⁿ', 'C. Σ 1/n', 'D. Σ 1/√n'],
          answer: ['A', 'B'],
          analysis: 'Σ1/n² 为 p = 2 > 1 的 p-级数，收敛；Σ(1/2)ⁿ 为公比 1/2 的几何级数，收敛；Σ1/n 与 Σ1/√n 均发散。'
        },
        {
          id: 'math1-m3',
          type: 'multi',
          chapter: '概率论与数理统计',
          stem: '设随机变量 X、Y 相互独立，下列结论正确的有（　）。',
          options: ['A. E(X+Y) = E(X) + E(Y)', 'B. D(X+Y) = D(X) + D(Y)', 'C. E(XY) = E(X)·E(Y)', 'D. D(X−Y) = D(X) + D(Y)'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '期望的线性性恒成立；独立时协方差为 0，故方差可加，且 D(X−Y) = D(X) + D(Y)；独立也保证 E(XY) = E(X)E(Y)。'
        },
        {
          id: 'math1-j3',
          type: 'judge',
          chapter: '高等数学',
          stem: '若函数在某点可导，则函数在该点必连续。（　）',
          options: [],
          answer: ['T'],
          analysis: '可导必连续，连续不一定可导（如 |x| 在 x = 0 处连续但不可导）。'
        },
        {
          id: 'math1-j4',
          type: 'judge',
          chapter: '线性代数',
          stem: '若 A、B 均为 n 阶可逆矩阵，则 (AB)⁻¹ = A⁻¹B⁻¹。（　）',
          options: [],
          answer: ['F'],
          analysis: '正确公式为 (AB)⁻¹ = B⁻¹A⁻¹，矩阵乘法一般不满足交换律，顺序不能颠倒。'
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
          chapter: '高等数学',
          stem: '不定积分 ∫ 2x e^(x²) dx =（　）。',
          options: ['A. e^(x²) + C', 'B. 2 e^(x²) + C', 'C. x² e^(x²) + C', 'D. e^(x²)'],
          answer: ['A'],
          analysis: '凑微分：令 u = x²，du = 2x dx，原式 = ∫ eᵘ du = eᵘ + C = e^(x²) + C。'
        },
        {
          id: 'math2-s2',
          type: 'single',
          chapter: '高等数学',
          stem: '定积分 ∫₀¹ (2x + 1) dx =（　）。',
          options: ['A. 1', 'B. 2', 'C. 3', 'D. 4'],
          answer: ['B'],
          analysis: '∫₀¹ (2x+1) dx = [x² + x]₀¹ = (1 + 1) − 0 = 2。'
        },
        {
          id: 'math2-s3',
          type: 'single',
          chapter: '线性代数',
          stem: '矩阵 A = [[1, 2], [2, 1]] 的特征值为（　）。',
          options: ['A. 3 和 −1', 'B. 3 和 1', 'C. −3 和 1', 'D. 2 和 2'],
          answer: ['A'],
          analysis: 'det(A − λE) = (1−λ)² − 4 = λ² − 2λ − 3 = (λ−3)(λ+1) = 0 → λ = 3 或 λ = −1。'
        },
        {
          id: 'math2-m1',
          type: 'multi',
          chapter: '高等数学',
          stem: '下列函数中在 x = 0 处连续但不可导的有（　）。',
          options: ['A. |x|', 'B. x²', 'C. ³√x（x 的立方根）', 'D. sin x'],
          answer: ['A', 'C'],
          analysis: '|x| 在 0 处连续，但左导数 −1、右导数 1 不等 → 不可导；³√x 在 0 处切线垂直，导数不存在。x² 与 sin x 均可导。'
        },
        {
          id: 'math2-j1',
          type: 'judge',
          chapter: '高等数学',
          stem: '闭区间上的连续函数必有最大值和最小值。（　）',
          options: [],
          answer: ['T'],
          analysis: '最值定理：闭区间上的连续函数一定能取到最大值和最小值。'
        },
        {
          id: 'math2-j2',
          type: 'judge',
          chapter: '线性代数',
          stem: '若向量组 α₁, α₂, α₃ 线性相关，则其中任一向量都可由其余向量线性表示。（　）',
          options: [],
          answer: ['F'],
          analysis: '线性相关只要求“至少有一个”向量可由其余表示，不是“任一”。例如 α₁=0, α₂, α₃ 无关时整体相关，但 α₂ 不能由 α₁,α₃ 表示。'
        },
        {
          id: 'math2-s4',
          type: 'single',
          chapter: '高等数学',
          stem: '极限 lim(x→0) (1 − cos x)/x² =（　）。',
          options: ['A. 0', 'B. 1/2', 'C. 1', 'D. 2'],
          answer: ['B'],
          analysis: '用等价无穷小 1 − cos x ~ x²/2，原式 = (x²/2)/x² = 1/2。'
        },
        {
          id: 'math2-s5',
          type: 'single',
          chapter: '高等数学',
          stem: '曲线 y = x³ − 3x 的拐点横坐标为（　）。',
          options: ['A. −1', 'B. 0', 'C. 1', 'D. 不存在'],
          answer: ['B'],
          analysis: 'y′ = 3x² − 3，y″ = 6x；y″ = 0 得 x = 0，且两侧 y″ 变号，故 (0, 0) 为拐点。'
        },
        {
          id: 'math2-m2',
          type: 'multi',
          chapter: '高等数学',
          stem: '下列广义积分收敛的有（　）。',
          options: ['A. ∫₁^∞ (1/x²) dx', 'B. ∫₀¹ (1/√x) dx', 'C. ∫₁^∞ (1/x) dx', 'D. ∫₀¹ (1/x) dx'],
          answer: ['A', 'B'],
          analysis: 'A 为 p = 2 > 1 的无穷限积分，收敛；B 为 p = 1/2 < 1 的瑕积分，收敛；C、D 分别对应 p = 1，均发散。'
        },
        {
          id: 'math2-m3',
          type: 'multi',
          chapter: '线性代数',
          stem: '关于实对称矩阵 A，下列说法正确的有（　）。',
          options: ['A. 特征值全为实数', 'B. 不同特征值对应的特征向量正交', 'C. 一定可以正交对角化', 'D. 一定可逆'],
          answer: ['A', 'B', 'C'],
          analysis: '实对称矩阵特征值为实数，不同特征值的特征向量相互正交，且必存在正交矩阵 Q 使 QᵀAQ 为对角阵；但特征值可能为 0，不一定可逆（D 错）。'
        },
        {
          id: 'math2-j3',
          type: 'judge',
          chapter: '高等数学',
          stem: '若函数 f(x) 在 x₀ 处取得极值且在该点可导，则 f′(x₀) = 0。（　）',
          options: [],
          answer: ['T'],
          analysis: '费马引理：可导函数在极值点处导数为零（该点称为驻点）。'
        },
        {
          id: 'math2-j4',
          type: 'judge',
          chapter: '高等数学',
          stem: '若函数 f(x) 在区间内单调递增，则其导数在区间内处处大于零。（　）',
          options: [],
          answer: ['F'],
          analysis: 'f(x) = x³ 在 R 上单调递增，但 f′(0) = 0。正确结论是 f′(x) ≥ 0 且不在任何子区间上恒为 0。'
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
          chapter: '语法',
          stem: 'If I _____ you, I would take the offer immediately.（虚拟语气）',
          options: ['A. am', 'B. was', 'C. were', 'D. be'],
          answer: ['C'],
          analysis: '与现在事实相反的虚拟条件句，be 动词统一用 were（不论主语人称）。'
        },
        {
          id: 'eng1-s2',
          type: 'single',
          chapter: '词汇',
          stem: 'The professor\'s lecture was so _____ that many students fell asleep.',
          options: ['A. fascinating', 'B. tedious', 'C. brilliant', 'D. inspiring'],
          answer: ['B'],
          analysis: 'fell asleep（睡着）提示演讲“乏味冗长”，选 tedious。fascinating/brilliant/inspiring 均为褒义。'
        },
        {
          id: 'eng1-s3',
          type: 'single',
          chapter: '长难句',
          stem: 'The book, _____ I bought last week, is worth reading twice.',
          options: ['A. that', 'B. which', 'C. what', 'D. it'],
          answer: ['B'],
          analysis: '非限制性定语从句（有逗号隔开）不能用 that，指物用 which。'
        },
        {
          id: 'eng1-m1',
          type: 'multi',
          chapter: '语法',
          stem: '下列句子使用虚拟语气正确的有（　）。',
          options: ['A. It is essential that he (should) attend the meeting.', 'B. I wish I had known the truth yesterday.', 'C. If he studied harder, he will pass next time.', 'D. She insisted that the work (should) be finished on time.'],
          answer: ['A', 'B', 'D'],
          analysis: 'A、D 为“建议/命令类”后的 (should) do；B 为 wish 对过去的虚拟 had done；C 错：与现在相反从句用 studied，主句应为 would pass。'
        },
        {
          id: 'eng1-j1',
          type: 'judge',
          chapter: '语法',
          stem: '在英语中，不定式（to do）可以在句子中作主语、宾语、定语和状语。（　）',
          options: [],
          answer: ['T'],
          analysis: '不定式是非谓语动词中用法最广的一种，可作主/宾/定/状/补。'
        },
        {
          id: 'eng1-j2',
          type: 'judge',
          chapter: '词汇',
          stem: '"affect" 与 "effect" 在大多数语境中可以互换使用。（　）',
          options: [],
          answer: ['F'],
          analysis: 'affect 通常作动词（影响），effect 通常作名词（效果、影响）。二者仅在极少数固定搭配中同义，不能互换。'
        },
        {
          id: 'eng1-s4',
          type: 'single',
          chapter: '语法',
          stem: 'Not until he arrived at the station _____ that his ticket was left at home.',
          options: ['A. he realized', 'B. did he realize', 'C. he had realized', 'D. realized he'],
          answer: ['B'],
          analysis: 'Not until 置于句首时，主句需部分倒装：助动词 did 提前，实义动词用原形 realize。'
        },
        {
          id: 'eng1-s5',
          type: 'single',
          chapter: '词汇',
          stem: 'The new regulations are intended to _____ the spread of false information online.',
          options: ['A. curb', 'B. cultivate', 'C. cherish', 'D. conceal'],
          answer: ['A'],
          analysis: 'curb 意为“抑制、遏制”，与 spread of false information（虚假信息传播）搭配；cultivate 培养、cherish 珍惜、conceal 隐藏均不合语义。'
        },
        {
          id: 'eng1-m2',
          type: 'multi',
          chapter: '语法',
          stem: '下列表达正确的有（　）。',
          options: ['A. in spite of the rain', 'B. despite the rain', 'C. although it rained', 'D. despite of the rain'],
          answer: ['A', 'B', 'C'],
          analysis: 'in spite of / despite 后接名词短语，although 后接句子；despite 后不能再加 of（D 错）。'
        },
        {
          id: 'eng1-m3',
          type: 'multi',
          chapter: '长难句',
          stem: '下列非谓语结构使用正确的有（　）。',
          options: ['A. Having finished his homework, he went out.', 'B. The problem solved, they went home.', 'C. To improve his English, he reads every day.', 'D. Being ill, the meeting was cancelled.'],
          answer: ['A', 'B', 'C'],
          analysis: 'A 完成式作状语表先后；B 独立主格；C 不定式表目的；D 错在分词逻辑主语 being ill 指向 the meeting，与句意矛盾。'
        },
        {
          id: 'eng1-j3',
          type: 'judge',
          chapter: '语法',
          stem: '在限制性定语从句中，关系代词 that 既可指人也可指物。（　）',
          options: [],
          answer: ['T'],
          analysis: 'that 在限制性定语从句中可指人也可指物，但在非限制性定语从句及介词后不能使用。'
        },
        {
          id: 'eng1-j4',
          type: 'judge',
          chapter: '语法',
          stem: '“the number of + 复数名词”作主语时，谓语动词用单数。（　）',
          options: [],
          answer: ['T'],
          analysis: 'the number of 的中心词是 number（数量），谓语用单数；a number of 意为“许多”，谓语用复数。'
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
          chapter: '搭配',
          stem: 'She is good _____ playing the piano.',
          options: ['A. in', 'B. at', 'C. on', 'D. with'],
          answer: ['B'],
          analysis: '固定搭配 be good at doing sth.（擅长做某事）。'
        },
        {
          id: 'eng2-s2',
          type: 'single',
          chapter: '词汇',
          stem: 'The company decided to _____ the project due to a lack of funding.',
          options: ['A. abandon', 'B. accumulate', 'C. accomplish', 'D. accelerate'],
          answer: ['A'],
          analysis: 'lack of funding（资金短缺）导致“放弃”项目，选 abandon。accomplish 是“完成”，与题意相反。'
        },
        {
          id: 'eng2-s3',
          type: 'single',
          chapter: '非谓语',
          stem: '_____ the report, he closed his laptop and went home.',
          options: ['A. Finishing', 'B. Finished', 'C. Having finished', 'D. To finish'],
          answer: ['C'],
          analysis: '状语动作先于主句动作完成，且与主语是主动关系，用现在分词完成式 Having finished。'
        },
        {
          id: 'eng2-m1',
          type: 'multi',
          chapter: '搭配',
          stem: '下列介词搭配正确的有（　）。',
          options: ['A. depend on', 'B. interested in', 'C. afraid of', 'D. proud with'],
          answer: ['A', 'B', 'C'],
          analysis: 'depend on / interested in / afraid of 均为固定搭配；D 错，应为 proud of（为……自豪）。'
        },
        {
          id: 'eng2-j1',
          type: 'judge',
          chapter: '语法',
          stem: '"used to do" 表示过去常常做某事（现在已不做），"be used to doing" 表示习惯于做某事。（　）',
          options: [],
          answer: ['T'],
          analysis: 'used to + 动词原形：过去常常（暗含今非）；be/get used to + doing：习惯于。两者形似义异。'
        },
        {
          id: 'eng2-j2',
          type: 'judge',
          chapter: '词汇',
          stem: '"rise"、"raise"、"arise" 都是不及物动词，用法完全相同。（　）',
          options: [],
          answer: ['F'],
          analysis: 'rise 不及物（升起，如太阳升起）；raise 及物（举起、筹集，如 raise money）；arise 不及物（出现，如问题出现）。三者用法不同。'
        },
        {
          id: 'eng2-s4',
          type: 'single',
          chapter: '非谓语',
          stem: 'By the time we arrived at the cinema, the film _____ for ten minutes.',
          options: ['A. had begun', 'B. had been on', 'C. has begun', 'D. began'],
          answer: ['B'],
          analysis: 'begin 是短暂动词，不能与表示持续时间的 for ten minutes 连用；用状态动词 be on 的过去完成时 had been on 表持续。'
        },
        {
          id: 'eng2-s5',
          type: 'single',
          chapter: '词汇',
          stem: 'The new policy is expected to _____ a positive effect on employment.',
          options: ['A. exert', 'B. execute', 'C. exhaust', 'D. exhibit'],
          answer: ['A'],
          analysis: '固定搭配 exert an effect on sth.（对……产生影响）；execute 执行、exhaust 耗尽、exhibit 展示均不搭配 effect。'
        },
        {
          id: 'eng2-m2',
          type: 'multi',
          chapter: '搭配',
          stem: '下列动宾搭配正确的有（　）。',
          options: ['A. take measures', 'B. make a decision', 'C. do a mistake', 'D. pay attention to'],
          answer: ['A', 'B', 'D'],
          analysis: 'take measures（采取措施）、make a decision（作决定）、pay attention to（注意）均为固定搭配；C 应为 make a mistake。'
        },
        {
          id: 'eng2-m3',
          type: 'multi',
          chapter: '语法',
          stem: '下列句子关系词使用正确的有（　）。',
          options: ['A. This is the man who helped me.', 'B. The book which I bought is new.', 'C. The reason which he was late is unknown.', 'D. This is the house where I grew up.'],
          answer: ['A', 'B', 'D'],
          analysis: 'A 指人用 who；B 指物用 which；D 先行词为地点，从句缺状语用 where；C 错，先行词 reason 在从句中作原因状语，应用 why 或 for which。'
        },
        {
          id: 'eng2-j3',
          type: 'judge',
          chapter: '语法',
          stem: '“neither ... nor ...”连接两个主语时，谓语动词遵循就近原则。（　）',
          options: [],
          answer: ['T'],
          analysis: 'neither...nor...、either...or...、not only...but also... 连接并列主语时，谓语与最近的主语保持一致。'
        },
        {
          id: 'eng2-j4',
          type: 'judge',
          chapter: '词汇',
          stem: '“a large amount of”只能修饰可数名词复数。（　）',
          options: [],
          answer: ['F'],
          analysis: 'amount of 修饰不可数名词；修饰可数名词复数应用 a large number of。'
        }
      ]
    }
  ];
})();
