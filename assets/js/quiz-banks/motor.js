// 题库分片：电机学
// 按需懒加载，quiz.js 首次访问该科目时通过 loadQuizBank() 动态注入
(function () {
  'use strict';
  window.__QUIZ_PARTS = window.__QUIZ_PARTS || {};
  window.__QUIZ_PARTS['motor'] = {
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
      ,
        {
          id: 'motor-s51',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器的基本结构形式分为（　）。',
          options: ['A. 芯式和壳式', 'B. 筒式和盘式', 'C. 开放式和封闭式', 'D. 油浸式和干式'],
          answer: ['A'],
          analysis: '按铁心结构分为芯式（柱式）和壳式；油浸式、干式是冷却方式分类。'
        },
        {
          id: 'motor-s52',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器空载试验应在（　）进行。',
          options: ['A. 高压侧加额定电压、低压侧开路', 'B. 低压侧加额定电压、高压侧开路', 'C. 高压侧短路、低压侧加可调电压', 'D. 低压侧短路、高压侧加可调电压'],
          answer: ['B'],
          analysis: '空载试验在低压侧加额定电压、高压侧开路，避免高压危险且便于读数。'
        },
        {
          id: 'motor-s53',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器的励磁电抗 X_m 主要反映（　）。',
          options: ['A. 一次绕组的漏磁效应', 'B. 主磁通的励磁效应', 'C. 铁心的铁耗', 'D. 线圈的铜耗'],
          answer: ['B'],
          analysis: '励磁电抗 X_m 表征主磁通的磁化能力；励磁电阻 R_m 表征铁耗。'
        },
        {
          id: 'motor-s54',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器短路试验时损耗主要为（　）。',
          options: ['A. 铁耗', 'B. 铜耗', 'C. 机械损耗', 'D. 附加损耗'],
          answer: ['B'],
          analysis: '短路试验电压很低，主磁通小，铁耗可忽略；损耗主要是额定电流下的绕组铜耗。'
        },
        {
          id: 'motor-s55',
          type: 'single',
          difficulty: '稍难',
          chapter: '第一章 变压器',
          stem: '两台容量相同、短路阻抗不同的变压器并联运行时，（　）。',
          options: ['A. 短路阻抗小的分担电流小', 'B. 短路阻抗小的分担电流大', 'C. 两台分担电流相等', 'D. 无法判断'],
          answer: ['B'],
          analysis: '并联负载分配按短路阻抗标幺值成反比：I_i ∝ 1/Z_k*，Z_k* 小的分担多。'
        },
        {
          id: 'motor-s56',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器的额定容量 S_N 是（　）。',
          options: ['A. 有功功率（kW）', 'B. 视在功率（kVA）', 'C. 无功功率（kvar）', 'D. 功率（W）'],
          answer: ['B'],
          analysis: '变压器额定容量以视在功率 S_N = U_N·I_N（三相为 √3 U_L I_L）表示，单位 kVA 或 MVA。'
        },
        {
          id: 'motor-s57',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器原副边匝数比 k = N₁/N₂ = 10，则原边电压 U₁ = 2200 V 时副边电压 U₂ =（　）V。',
          options: ['A. 22000', 'B. 220', 'C. 22', 'D. 2.2'],
          answer: ['B'],
          analysis: 'U₁/U₂ = N₁/N₂ = k → U₂ = U₁/k = 2200/10 = 220 V。'
        },
        {
          id: 'motor-s58',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器阻抗电压百分比 u_k 的含义是（　）。',
          options: ['A. 额定电流下短路时一次端电压与额定电压之比', 'B. 空载电压与额定电压之差的百分比', 'C. 负载电压与额定电压之差的百分比', 'D. 二次短路电压百分比'],
          answer: ['A'],
          analysis: 'u_k = (U_k / U_N) × 100%，其中 U_k 是额定电流下短路试验时一次侧电压。'
        },
        {
          id: 'motor-m51',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器的绕组可分为（　）。',
          options: ['A. 圆筒式', 'B. 饼式', 'C. 箔式', 'D. 鼠笼式'],
          answer: ['A', 'B', 'C'],
          analysis: '圆筒式、饼式、箔式是常见绕组形式；鼠笼式是异步电动机转子结构。'
        },
        {
          id: 'motor-m52',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器的损耗包括（　）。',
          options: ['A. 铜耗', 'B. 铁耗', 'C. 机械损耗', 'D. 附加损耗'],
          answer: ['A', 'B', 'D'],
          analysis: '变压器是静止电器，没有机械损耗；附加损耗指漏磁通引起的结构件损耗等杂散损耗。'
        },
        {
          id: 'motor-j51',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器可以把交流电的电压升高或降低。（　）',
          options: [],
          answer: ['T'],
          analysis: '变压器依据法拉第电磁感应定律工作，只能变换交流电压；直流电压无法变换。'
        },
        {
          id: 'motor-j52',
          type: 'judge',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: '变压器的效率为 1 时说明没有任何损耗。（　）',
          options: [],
          answer: ['F'],
          analysis: '效率 η = P₂/P₁，实际变压器总有铜耗和铁耗，效率恒小于 1；理想变压器效率才为 1。'
        },
        {
          id: 'motor-s59',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '异步电动机的三相绕组通入三相电流后产生（　）。',
          options: ['A. 恒定磁场', 'B. 脉动磁场', 'C. 旋转磁场', 'D. 静止磁场'],
          answer: ['C'],
          analysis: '三相对称电流通入空间对称的三相绕组产生圆形旋转磁场，转速 n₁ = 60f/p。'
        },
        {
          id: 'motor-s60',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '异步电动机起动时转差率约为（　）。',
          options: ['A. 0', 'B. 0.02', 'C. 1', 'D. 2'],
          answer: ['C'],
          analysis: '起动瞬间 n = 0，s = (n₁ − 0)/n₁ = 1；额定运行时 s ≈ 0.01~0.05。'
        },
        {
          id: 'motor-s61',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '异步电动机电磁转矩的最大值与（　）有关。',
          options: ['A. 转子电阻 R₂', 'B. 定子电压 U₁', 'C. 励磁电流', 'D. 机械负载'],
          answer: ['B'],
          analysis: 'T_max ∝ U₁²，与 R₂ 无关；R₂ 只影响 T_max 对应的临界转差率 s_m。'
        },
        {
          id: 'motor-s62',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '异步电动机变频调速时，通常希望（　）保持恒定。',
          options: ['A. 定子电压', 'B. 定子磁通量', 'C. 转子电流', 'D. 励磁电流'],
          answer: ['B'],
          analysis: '按 U/f = 常数保持气隙磁通近似恒定，才能保持额定转矩能力。'
        },
        {
          id: 'motor-s63',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '绕线式异步电动机在转子回路串电阻调速，当 R₂ 增大时（　）。',
          options: ['A. 临界转差率增大、最大转矩减小', 'B. 临界转差率增大、最大转矩不变', 'C. 临界转差率减小、最大转矩不变', 'D. 临界转差率和最大转矩都减小'],
          answer: ['B'],
          analysis: 's_m ∝ R₂（转子电阻），T_max 与 R₂ 无关；故串入电阻使 s_m 增大、工作点下移、转速下降。'
        },
        {
          id: 'motor-s64',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '异步电动机从电网吸收的无功功率主要用于（　）。',
          options: ['A. 励磁', 'B. 克服定子漏磁', 'C. 产生电磁转矩', 'D. 绕组发热'],
          answer: ['A'],
          analysis: '异步电机为建立主磁场需要较大的励磁无功（电流），这是其功率因数偏低的根本原因。'
        },
        {
          id: 'motor-s65',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '4 极异步电动机（p = 2），工频 f = 50 Hz 时同步转速 n₁ 为（　）r/min。',
          options: ['A. 3000', 'B. 1500', 'C. 750', 'D. 600'],
          answer: ['B'],
          analysis: 'n₁ = 60f/p = 60×50/2 = 1500 r/min。'
        },
        {
          id: 'motor-s66',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '异步电动机的机械特性曲线反映（　）关系。',
          options: ['A. 转速与转矩', 'B. 电流与电压', 'C. 功率与转速', 'D. 转差率与频率'],
          answer: ['A'],
          analysis: '异步电机机械特性 n-T 曲线是其运行特性的核心，反映电磁转矩与转速的关系。'
        },
        {
          id: 'motor-s67',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '异步电动机额定运行时效率约为（　）。',
          options: ['A. 30%~50%', 'B. 50%~70%', 'C. 75%~95%', 'D. 98%以上'],
          answer: ['C'],
          analysis: '中型异步电机额定效率通常 75%~95%，大容量电机可达 96% 以上。'
        },
        {
          id: 'motor-s68',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '异步电动机额定负载时的转差率 s_N 通常为（　）。',
          options: ['A. 0', 'B. 0.01~0.05', 'C. 0.1~0.3', 'D. 0.5~0.9'],
          answer: ['B'],
          analysis: '正常运行 s_N 一般 0.01~0.05；过小（冷却不足）或过大（过载）均属异常。'
        },
        {
          id: 'motor-m53',
          type: 'multi',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '异步电动机按定子相数可分为（　）。',
          options: ['A. 单相', 'B. 两相', 'C. 三相', 'D. 直流'],
          answer: ['A', 'B', 'C'],
          analysis: '异步电机按定子相数分为单相、两相、三相；直流电机不属于异步电机范畴。'
        },
        {
          id: 'motor-m54',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: '下列属于异步电动机调速方法的有（　）。',
          options: ['A. 变极调速', 'B. 变频调速', 'C. 改变转子电阻调速', 'D. 改变励磁电流调速'],
          answer: ['A', 'B', 'C'],
          analysis: '变极、变频、变转子电阻均可调速；异步电机没有独立励磁回路，改变励磁电流调速不存在。'
        },
        {
          id: 'motor-j53',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '异步电动机是交流电动机。（　）',
          options: [],
          answer: ['T'],
          analysis: '异步电动机（感应电动机）属交流电机，与同步电机并列。'
        },
        {
          id: 'motor-j54',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第二章 异步电机',
          stem: '异步电动机的气隙越大，励磁电流越大。（　）',
          options: [],
          answer: ['T'],
          analysis: '气隙大→磁阻大→建立主磁通需要的励磁电流更大→功率因数更低。'
        },
        {
          id: 'motor-s69',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步电机与异步电机的主要区别在于（　）。',
          options: ['A. 定子有无绕组', 'B. 转子有无独立励磁', 'C. 有无气隙', 'D. 有无铁心'],
          answer: ['B'],
          analysis: '同步电机转子有直流励磁绕组（或永磁体），异步电机转子无独立励磁。'
        },
        {
          id: 'motor-s70',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步电机的转速（　）。',
          options: ['A. 随负载变化', 'B. 等于同步转速且严格恒定', 'C. 略低于同步转速', 'D. 与转差率有关'],
          answer: ['B'],
          analysis: '同步电机运行在同步转速 n = 60f/p，与负载大小无关，故称"同步"。'
        },
        {
          id: 'motor-s71',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '同步发电机并联在大电网上，增大励磁电流会使（　）。',
          options: ['A. 有功增大', 'B. 无功增大', 'C. 频率升高', 'D. 转速升高'],
          answer: ['B'],
          analysis: '并网后频率、转速由电网决定；励磁调节无功，励磁增大→输出感性无功增多。'
        },
        {
          id: 'motor-s72',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '同步发电机电枢反应的性质主要取决于（　）。',
          options: ['A. 励磁电流', 'B. 电枢电流与内电势的相位差', 'C. 发电机转速', 'D. 有功负载大小'],
          answer: ['B'],
          analysis: '电枢反应性质（增磁、去磁、交磁）由电枢电流 Ī 与励磁电动势 Ē₀ 的相位差 ψ 决定。'
        },
        {
          id: 'motor-s73',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: '同步发电机功角 δ 增大，电磁转矩（　）。',
          options: ['A. 增大直到 δ = 90°', 'B. 一直增大', 'C. 减小', 'D. 不变'],
          answer: ['A'],
          analysis: 'T = (m E₀ U / (ω X_d)) sinδ，0 < δ < 90° 时 δ↑ → T↑；δ > 90° 进入不稳定区。'
        },
        {
          id: 'motor-s74',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步电机的三种运行状态不包括（　）。',
          options: ['A. 发电状态', 'B. 电动状态', 'C. 调相状态', 'D. 制动状态'],
          answer: ['D'],
          analysis: '同步电机三态为发电（δ > 0）、电动（δ < 0）、调相（δ ≈ 0，只发无功）；制动状态不是独立运行状态。'
        },
        {
          id: 'motor-s75',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '隐极式同步电机的同步电抗 X_d 与 X_q 关系是（　）。',
          options: ['A. X_d > X_q', 'B. X_d = X_q', 'C. X_d < X_q', 'D. 不一定'],
          answer: ['B'],
          analysis: '隐极电机气隙均匀，纵、横轴磁导相同，故 X_d = X_q。'
        },
        {
          id: 'motor-s76',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '凸极式同步电机中，（　）使最大电磁转矩提高。',
          options: ['A. 磁阻转矩', 'B. 励磁转矩', 'C. 离心转矩', 'D. 气隙转矩'],
          answer: ['A'],
          analysis: '凸极同步电机除励磁产生的电磁转矩外，还有磁阻转矩（因 X_d ≠ X_q 引起），提高了最大转矩。'
        },
        {
          id: 'motor-s77',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: '同步发电机静态稳定的功角范围是（　）。',
          options: ['A. 0°~90°', 'B. 90°~180°', 'C. 0°~180°', 'D. 0°~45°'],
          answer: ['A'],
          analysis: '功角 δ 在 0°~90° 内是稳定运行区；超过 90° 进入不稳定区，可能失步。'
        },
        {
          id: 'motor-s78',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步调相机的主要作用是（　）。',
          options: ['A. 发出有功', 'B. 吸收有功', 'C. 调节电网无功电压', 'D. 作为原动机'],
          answer: ['C'],
          analysis: '同步调相机本质是不接机械负载的同步电机，在过励/欠励状态下向电网发/吸无功以调节电压。'
        },
        {
          id: 'motor-m55',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: '同步电机的励磁方式有（　）。',
          options: ['A. 直流励磁机励磁', 'B. 半导体整流励磁', 'C. 永磁体励磁', 'D. 电容励磁'],
          answer: ['A', 'B', 'C'],
          analysis: '同步电机常用直流励磁机、半导体整流装置、永磁体等励磁方式；电容励磁不存在。'
        },
        {
          id: 'motor-j55',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: '同步电机既能作发电机也能作电动机运行。（　）',
          options: [],
          answer: ['T'],
          analysis: '同步电机具有可逆性，可运行于发电、电动、调相三种状态。'
        },
        {
          id: 'motor-j56',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: '同步发电机突然短路后，电流瞬间可达额定值的 10 倍以上。（　）',
          options: [],
          answer: ['T'],
          analysis: '突然短路时次暂态电抗 X_d″ 很小，短路电流峰值可达 10~15 倍额定值。'
        },
        {
          id: 'motor-s79',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: '变压器的空载损耗近似等于（　）。',
          options: ['A. 铜耗', 'B. 铁耗', 'C. 机械损耗', 'D. 附加损耗'],
          answer: ['B'],
          analysis: '空载试验电流小，铜耗可忽略；空载损耗近似等于铁耗（含少量附加损耗）。'
        },
        {
          id: 'motor-s80',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: '异步电动机直接起动电流一般是额定电流的（　）倍。',
          options: ['A. 1~2', 'B. 3~5', 'C. 5~7', 'D. 10~15'],
          answer: ['C'],
          analysis: '普通笼型异步电机直接起动电流约为额定电流的 5~7 倍；这是采用降压起动的主要原因。'
        },
        {
          id: 'motor-s81',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: "变压器一、二次侧电流与匝数成（　）。",
          options: ['A. 正比', 'B. 反比', 'C. 相等', 'D. 无直接关系'],
          answer: ['B'],
          analysis: "I₁/I₂ ≈ N₂/N₁（忽略励磁电流），电流与匝数成反比。"
        },
        {
          id: 'motor-s82',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: "异步电动机转子电流频率 f₂ 与转差率 s 的关系是（　）。",
          options: ['A. f₂ = s·f₁', 'B. f₂ = f₁/s', 'C. f₂ = f₁ + s', 'D. f₂ = f₁'],
          answer: ['A'],
          analysis: "转子感应电势频率 f₂ = s·f₁，正常运行时 s 很小，f₂ 约 0.5~2.5 Hz。"
        },
        {
          id: 'motor-s83',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 同步电机',
          stem: "同步发电机功角 δ 是（　）。",
          options: ['A. 励磁电动势与端电压的夹角', 'B. 端电压与电枢电流的夹角', 'C. 励磁电流与电枢电流的夹角', 'D. 转子位置角'],
          answer: ['A'],
          analysis: "功角 δ 定义为励磁电动势与端电压之间的时间相角差。"
        },
        {
          id: 'motor-j57',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 变压器',
          stem: "变压器的铁耗与负载大小基本无关。（　）",
          options: [],
          answer: ['T'],
          analysis: "铁耗由主磁通决定，主磁通由一次电压决定，负载变化时电压基本不变，故铁耗近似不变。"
        },
        {
          id: 'motor-m56',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 异步电机',
          stem: "异步电动机空载电流主要由（　）组成。",
          options: ['A. 励磁电流', 'B. 铁耗电流', 'C. 铜耗电流', 'D. 负载电流'],
          answer: ['A', 'B'],
          analysis: "空载电流主要用于建立主磁场（励磁分量）和提供铁耗损耗（有功分量）。"
        },
        {
          id: 'motor-s84',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 同步电机',
          stem: "同步发电机并网的主要条件是（　）。",
          options: ['A. 电压大小相等、频率相同、相位相同', 'B. 电压相同、电流相同、相位相同', 'C. 频率相同、相位相同、功率相同', 'D. 电压相同、频率相同、转速相同'],
          answer: ['A'],
          analysis: "并网三条件：电压有效值相等、频率相等、相位相同；实际上还要波形相同、相序相同。"
        },
        {
          id: 'motor-s85',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 异步电机',
          stem: "异步电动机星形-三角形降压起动时，起动电流变为直接起动的（　）。",
          options: ['A. 1/2', 'B. 1/3', 'C. √3 倍', 'D. 3 倍'],
          answer: ['B'],
          analysis: "Y 接法每相电压为 Δ 接法的 1/√3，相电流为 1/√3；故 Y 起动电流 = Δ 直接起动电流的 1/3。"
        },
        {
          id: 'motor-s86',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 变压器',
          stem: "变压器绕组的漏磁引起的电压降称为（　）。",
          options: ['A. 电阻压降', 'B. 漏电抗压降', 'C. 励磁压降', 'D. 铁耗压降'],
          answer: ['B'],
          analysis: "漏磁通对应的电抗为漏电抗 X_σ，漏磁通引起的电压降主要是电抗压降。"
        },
        {
          id: 'motor-s87',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 同步电机',
          stem: "同步发电机的额定电压一般指（　）。",
          options: ['A. 相电压', 'B. 线电压', 'C. 励磁电压', 'D. 电枢电压'],
          answer: ['B'],
          analysis: "同步发电机额定电压一般指三相定子绕组的线电压有效值。"
        }]
    };
})();
