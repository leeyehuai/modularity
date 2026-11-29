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
        }
      ]
    }
  ];
})();
