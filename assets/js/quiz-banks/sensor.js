// 题库分片：传感器与测试技术
// 按需懒加载，quiz.js 首次访问该科目时通过 loadQuizBank() 动态注入
(function () {
  'use strict';
  window.__QUIZ_PARTS = window.__QUIZ_PARTS || {};
  window.__QUIZ_PARTS['sensor'] = {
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
      ,
        {
          id: 'sensor-s51',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的输出量通常是（　）。',
          options: ['A. 机械能', 'B. 电能', 'C. 光能', 'D. 热能'],
          answer: ['B'],
          analysis: '现代传感器一般把被测量转换为便于处理的电信号（电压、电流、频率、电阻变化等）。'
        },
        {
          id: 'sensor-s52',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的基本特性分为（　）。',
          options: ['A. 静态特性和动态特性', 'B. 灵敏度和分辨力', 'C. 精度和准确度', 'D. 线性度和重复性'],
          answer: ['A'],
          analysis: '传感器特性按激励信号类型分为静态特性（稳态或缓变输入）和动态特性（快速变化输入）。'
        },
        {
          id: 'sensor-s53',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 传感基础',
          stem: '传感器的灵敏度 S 定义为（　）。',
          options: ['A. 输出变化量与输入变化量之比', 'B. 输入变化量与输出变化量之比', 'C. 满量程输出与最小可测输入之比', 'D. 最大误差与满量程输出之比'],
          answer: ['A'],
          analysis: 'S = ΔY/ΔX，线性传感器灵敏度为常数；非线性传感器灵敏度随工作点变化。'
        },
        {
          id: 'sensor-s54',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 传感基础',
          stem: '一阶传感器的频率响应特性可用（　）描述。',
          options: ['A. 时间常数 τ', 'B. 固有频率 f_n', 'C. 阻尼比 ξ', 'D. 传递函数 T(s) = 1/(τs + 1)'],
          answer: ['D'],
          analysis: '一阶传感器传递函数形式为 1/(τs + 1)；时间常数 τ 是其唯一特征参数。'
        },
        {
          id: 'sensor-s55',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的线性度是指（　）。',
          options: ['A. 实际特性曲线与理想直线的最大偏差', 'B. 满量程输出与最大偏差之比', 'C. 满量程输出值', 'D. 灵敏度的变化范围'],
          answer: ['B'],
          analysis: '线性度 γ_L = (ΔL_max / Y_FS) × 100%，ΔL_max 是最大线性偏差，Y_FS 是满量程输出。'
        },
        {
          id: 'sensor-s56',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 传感基础',
          stem: '传感器的分辨力是指（　）。',
          options: ['A. 能够检出的被测量最小变化量', 'B. 能够检出的输出最小变化量', 'C. 满量程输出的 0.5%', 'D. 空载输出'],
          answer: ['A'],
          analysis: '分辨力（Resolution）定义为传感器能够检出的被测量的最小变化量。'
        },
        {
          id: 'sensor-m51',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的静态特性指标有（　）。',
          options: ['A. 灵敏度', 'B. 线性度', 'C. 迟滞', 'D. 响应时间'],
          answer: ['A', 'B', 'C'],
          analysis: '灵敏度、线性度、迟滞、重复性等属静态特性；响应时间、带宽属动态特性。'
        },
        {
          id: 'sensor-m52',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 传感基础',
          stem: '关于传感器误差，下列说法正确的有（　）。',
          options: ['A. 系统误差可通过校准消除', 'B. 随机误差服从统计规律', 'C. 粗大误差应剔除', 'D. 测量误差可完全避免'],
          answer: ['A', 'B', 'C'],
          analysis: '误差不可能完全消除，只能减小；粗大误差一般由操作失误引起，应按 3σ 准则剔除。'
        },
        {
          id: 'sensor-j51',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的迟滞误差是指正向和反向行程输出的最大差值。（　）',
          options: [],
          answer: ['T'],
          analysis: '迟滞（回程误差）反映传感器在同一输入下，由正向和反向输入所对应输出的差值。'
        },
        {
          id: 'sensor-j52',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第一章 传感基础',
          stem: '二阶传感器在欠阻尼状态下会出现谐振峰值。（　）',
          options: [],
          answer: ['T'],
          analysis: '二阶系统 ξ < 1 时，在频率接近固有频率处幅频特性出现谐振峰值，ξ 越小峰值越高。'
        },
        {
          id: 'sensor-s57',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '应变式力传感器的测量原理是（　）。',
          options: ['A. 应变片电阻变化与应变成正比', 'B. 应变片电容变化与力成正比', 'C. 应变片电感变化与力成正比', 'D. 磁阻变化与力成正比'],
          answer: ['A'],
          analysis: '金属应变片受机械应变时电阻变化 ΔR/R = K·ε，通过测量电阻变化反测力/变形。'
        },
        {
          id: 'sensor-s58',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '热电偶冷端温度补偿的目的是（　）。',
          options: ['A. 提高热电势绝对值', 'B. 消除冷端温度变化带来的测量误差', 'C. 提高传感器灵敏度', 'D. 延长传感器寿命'],
          answer: ['B'],
          analysis: '热电势 E = f(T, T₀)，冷端温度 T₀ 变化会直接影响测量结果，需要补偿使其等效于 T₀ = 0℃。'
        },
        {
          id: 'sensor-s59',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '电容式压力传感器中，（　）对提高灵敏度和线性范围的影响最大。',
          options: ['A. 增大极板面积', 'B. 减小初始间隙 d₀', 'C. 增大介电常数', 'D. 选用更薄的极板'],
          answer: ['B'],
          analysis: '灵敏度与 1/d₀ 成正比，减小初始间隙对灵敏度提升最显著；但 d₀ 过小会减小线性范围。'
        },
        {
          id: 'sensor-s60',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '电感式传感器中铁心移动时，线圈电感变化量 ΔL 与铁心位移（　）。',
          options: ['A. 成线性关系（位移较小时）', 'B. 成正比', 'C. 成反比', 'D. 无关'],
          answer: ['A'],
          analysis: '位移较小时 ΔL ≈ K·Δx，近似线性；LVDT 利用互感原理实现更宽线性范围。'
        },
        {
          id: 'sensor-s61',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '应变测量桥路的电压灵敏度最高的是（　）。',
          options: ['A. 单臂桥', 'B. 半桥', 'C. 全桥', 'D. 直流电桥'],
          answer: ['C'],
          analysis: '全桥灵敏度是单臂桥的 4 倍、半桥的 2 倍，且能补偿温度漂移。'
        },
        {
          id: 'sensor-s62',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '光纤传感器中，光强型传感器的典型应用是（　）。',
          options: ['A. 光纤陀螺', 'B. 光纤布拉格光栅（FBG）', 'C. 光纤液位计', 'D. 光纤干涉仪'],
          answer: ['C'],
          analysis: '光纤液位计通过液面反射光强变化检测液位；FBG 属于波长调制型。'
        },
        {
          id: 'sensor-s63',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '压电式加速度传感器常用频率响应范围（　）。',
          options: ['A. 0.1~10 Hz', 'B. 10 Hz~10 kHz', 'C. 10 kHz~1 MHz', 'D. 直流~1 Hz'],
          answer: ['B'],
          analysis: '压电加速度计工作在中频/高频段，典型响应 10 Hz~10 kHz；不能测直流/静压力。'
        },
        {
          id: 'sensor-s64',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '最常用的热敏电阻是（　）。',
          options: ['A. NTC', 'B. PTC', 'C. CTR', 'D. 硅扩散电阻'],
          answer: ['A'],
          analysis: 'NTC（负温度系数）热敏电阻使用最广，温度升高阻值降低，灵敏度高。'
        },
        {
          id: 'sensor-s65',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '电涡流传感器的测量范围受（　）影响最大。',
          options: ['A. 被测体材料导电率', 'B. 被测体尺寸', 'C. 探头线圈半径', 'D. 激励电源频率'],
          answer: ['C'],
          analysis: '线性测量范围通常为探头线圈半径 R 的约 0.3~0.4 倍；线圈越大范围越大。'
        },
        {
          id: 'sensor-s66',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '硅压阻式压力传感器的核心原理是（　）。',
          options: ['A. 金属电阻应变效应', 'B. 半导体压阻效应', 'C. 压电效应', 'D. 电磁感应'],
          answer: ['B'],
          analysis: '硅扩散电阻利用半导体压阻效应（应力改变载流子迁移率），灵敏度比金属应变片高一个数量级。'
        },
        {
          id: 'sensor-m53',
          type: 'multi',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '下列属于光电式传感器的有（　）。',
          options: ['A. 光电管', 'B. 光敏电阻', 'C. 光电二极管', 'D. 光纤陀螺'],
          answer: ['A', 'B', 'C'],
          analysis: '前三者基于光电效应直接把光转为电；光纤陀螺属于干涉式光纤传感器。'
        },
        {
          id: 'sensor-m54',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '下列属于非接触测量的有（　）。',
          options: ['A. 红外测温', 'B. 电涡流位移测量', 'C. 电容位移测量', 'D. 热电偶测温'],
          answer: ['A', 'B', 'C'],
          analysis: '红外、电涡流、电容都不需要与被测体直接接触；热电偶需要接触被测介质。'
        },
        {
          id: 'sensor-m55',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '压电式传感器可测量的量包括（　）。',
          options: ['A. 动态压力', 'B. 加速度', 'C. 振动', 'D. 静态力'],
          answer: ['A', 'B', 'C'],
          analysis: '压电传感器只能测动态量（压电效应是动态效应），无法稳定测量静态力。'
        },
        {
          id: 'sensor-j53',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: '金属电阻应变片受温度影响会产生热漂移。（　）',
          options: [],
          answer: ['T'],
          analysis: '电阻温度系数 α 使 R 随温度变化，桥路可通过引入补偿片或自补偿应变片来减小影响。'
        },
        {
          id: 'sensor-j54',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '石英晶体的正压电效应和逆压电效应均可用于制作传感器。（　）',
          options: [],
          answer: ['T'],
          analysis: '正压电效应（力→电）用于压力、加速度测量；逆压电效应（电→机械变形）可用于超声换能器。'
        },
        {
          id: 'sensor-s67',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 信号调理',
          stem: '信号调理电路中最基本的放大电路是（　）。',
          options: ['A. 同相放大器', 'B. 反相放大器', 'C. 差分放大器', 'D. 仪表放大器'],
          answer: ['B'],
          analysis: '反相放大器是最基本的运放放大电路，增益固定、输入阻抗较低。'
        },
        {
          id: 'sensor-s68',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '滤波器按通带特性可分为（　）。',
          options: ['A. 低通、高通、带通、带阻', 'B. 有源、无源', 'C. 模拟、数字', 'D. 固定可调'],
          answer: ['A'],
          analysis: '按频率响应分低通（LPF）、高通（HPF）、带通（BPF）、带阻（BEF）。'
        },
        {
          id: 'sensor-s69',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '仪表放大器（仪放）的主要特点是（　）。',
          options: ['A. 高共模抑制比、高输入阻抗', 'B. 增益固定不可调', 'C. 只能用于单端信号', 'D. 功耗极低'],
          answer: ['A'],
          analysis: '仪放（INA）的关键优势是很高的共模抑制比（CMRR）和高输入阻抗，适合放大微弱的差分信号。'
        },
        {
          id: 'sensor-s70',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 信号调理',
          stem: 'A/D 转换最基本的步骤依次是（　）。',
          options: ['A. 采样 → 量化 → 编码', 'B. 量化 → 采样 → 编码', 'C. 编码 → 采样 → 量化', 'D. 采样 → 编码 → 量化'],
          answer: ['A'],
          analysis: 'A/D 转换三步：先在时间上采样，再在幅值上量化，最后编码为二进制。'
        },
        {
          id: 'sensor-s71',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '为避免混叠失真，A/D 采样频率必须满足（　）。',
          options: ['A. f_s ≥ f_max', 'B. f_s ≥ 2f_max', 'C. f_s ≥ 4f_max', 'D. f_s = f_max'],
          answer: ['B'],
          analysis: '奈奎斯特采样定理要求采样频率至少是最高信号频率的 2 倍（fs ≥ 2fmax）。'
        },
        {
          id: 'sensor-s72',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '12 位 A/D 转换器的分辨率约为满量程的（　）。',
          options: ['A. 1/1024', 'B. 1/2048', 'C. 1/4096', 'D. 1/8192'],
          answer: ['C'],
          analysis: 'N 位 ADC 分辨率 = 1/(2^N)，12 位 = 1/4096。'
        },
        {
          id: 'sensor-s73',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '关于调制解调，下列说法正确的是（　）。',
          options: ['A. 主要用于抑制低频 1/f 噪声和便于远距离传输', 'B. 只能用于模拟信号', 'C. 解调后信号无任何失真', 'D. 调制频率必须低于最高信号频率'],
          answer: ['A'],
          analysis: '调制把低频信号搬到高频段，克服低频 1/f 噪声，也便于天线辐射传输。'
        },
        {
          id: 'sensor-m56',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: '有源滤波器相比无源滤波器的优势有（　）。',
          options: ['A. 可用运放提供增益', 'B. 特性不受后续负载影响', 'C. 可实现更陡的过渡带', 'D. 无噪声'],
          answer: ['A', 'B', 'C'],
          analysis: '有源滤波器用运放提供增益、提高输入阻抗使特性不易受负载影响，且容易实现高阶窄过渡带；但运放本身有噪声。'
        },
        {
          id: 'sensor-j55',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '调制/解调技术可用于克服低频信号在传输中的干扰和衰减。（　）',
          options: [],
          answer: ['T'],
          analysis: '低频信号不易远距离传输且易受 1/f 噪声干扰；调制成高频后通过窄带传输、再解调恢复原信号。'
        },
        {
          id: 'sensor-s74',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '传感器的标称输出范围称为（　）。',
          options: ['A. 量程', 'B. 精度', 'C. 分辨率', 'D. 灵敏度'],
          answer: ['A'],
          analysis: '量程（Range/span）指传感器能正常测量的最小到最大被测量范围及对应的输出范围。'
        },
        {
          id: 'sensor-s75',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: '下列不属于传感器动态特性指标的是（　）。',
          options: ['A. 响应时间', 'B. 带宽', 'C. 过冲量', 'D. 线性度'],
          answer: ['D'],
          analysis: '线性度属静态特性；响应时间、带宽、过冲、相位滞后等属动态特性指标。'
        },
        {
          id: 'sensor-s76',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: 'K 型热电偶（镍铬-镍硅）的测温范围约为（　）℃。',
          options: ['A. −50~300', 'B. 0~1300', 'C. −200~2500', 'D. 0~600'],
          answer: ['B'],
          analysis: 'K 型是最常用的通用热电偶，测温范围约 0~1300℃，线性好、性能稳定。'
        },
        {
          id: 'sensor-s77',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: '光电编码器是通过（　）来实现位移/角度测量的。',
          options: ['A. 光电转换与码盘编码', 'B. 磁阻效应', 'C. 压电效应', 'D. 电涡流'],
          answer: ['A'],
          analysis: '光电编码器由码盘、光源、光电探测器构成，通过码盘上的透光/不透光图案编码角度位置。'
        },
        {
          id: 'sensor-s78',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: '超声波液位计常用的工作方式是（　）。',
          options: ['A. 脉冲回波', 'B. 相位比较', 'C. 连续波频差', 'D. 透射式'],
          answer: ['A'],
          analysis: '超声液位计多采用发射-接收脉冲回波法：测量声波从液面反射回来的时间 t，距离 = v·t/2。'
        },
        {
          id: 'sensor-s79',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 信号调理',
          stem: '运放电路中，"虚短"是指（　）。',
          options: ['A. 同相和反相输入端电压近似相等', 'B. 两个输入端电流近似为零', 'C. 输出电压为零', 'D. 输入阻抗无穷大'],
          answer: ['A'],
          analysis: '虚短（virtual short）指理想运放在负反馈下 v_+ ≈ v_-；虚断（virtual open）指 i_+ ≈ i_- ≈ 0。'
        },
        {
          id: 'sensor-s80',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: '巴特沃斯滤波器相比切比雪夫滤波器的优势是（　）。',
          options: ['A. 过渡带更陡', 'B. 通带内幅频特性更平坦', 'C. 阶数更少', 'D. 延迟更小'],
          answer: ['B'],
          analysis: '巴特沃斯（Butterworth）通带最大平坦；切比雪夫通带有波纹但过渡带更陡。'
        },
        {
          id: 'sensor-s81',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: "下列哪个不是传感器的输入量？（　）",
          options: ['A. 温度', 'B. 力', 'C. 电压', 'D. 压力'],
          answer: ['C'],
          analysis: "温度、力、压力等是被测量（输入量）；电压是传感器的输出信号。"
        },
        {
          id: 'sensor-s82',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: "热敏电阻按照温度系数分为（　）。",
          options: ['A. NTC 和 PTC', 'B. CTR 和 TCR', 'C. NTC、PTC、CTR', 'D. NTC 和 CTR'],
          answer: ['C'],
          analysis: "热敏电阻按温度系数分为 NTC（负）、PTC（正）、CTR（临界）三种；NTC 最常用。"
        },
        {
          id: 'sensor-s83',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 常用传感器',
          stem: "霍尔电压 U_H = K_H·I·B/d，其中霍尔系数 K_H 与材料的（　）有关。",
          options: ['A. 电阻率', 'B. 载流子浓度', 'C. 厚度', 'D. 温度'],
          answer: ['B'],
          analysis: "K_H = 1/(n·q)，n 是载流子浓度；N 型半导体霍尔系数大。"
        },
        {
          id: 'sensor-m57',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: "二阶传感器的动态特性参数包括（　）。",
          options: ['A. 固有频率 ω_n', 'B. 阻尼比 ξ', 'C. 增益 K', 'D. 时间常数 τ'],
          answer: ['A', 'B', 'C'],
          analysis: "二阶系统特征参数：固有频率 ω_n、阻尼比 ξ、静态增益 K；τ 是一阶系统参数。"
        },
        {
          id: 'sensor-j56',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 常用传感器',
          stem: "电涡流传感器可以测量金属导体的距离、位移和振动。（　）",
          options: [],
          answer: ['T'],
          analysis: "电涡流效应仅对金属有效，可用于测量金属目标的距离、位移、振动、转速等。"
        },
        {
          id: 'sensor-s84',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 信号调理',
          stem: "典型仪表放大器增益公式为（　）。",
          options: ['A. G = 1 + 2R₁/R_g', 'B. G = R_f/R_in', 'C. G = 1 + R_f/R_in', 'D. G = R₁/R₂'],
          answer: ['A'],
          analysis: "经典三运放仪放增益 G = (1 + 2R₁/R_g) × R₃/R₂，通常 R₃ = R₂ 时 G = 1 + 2R₁/R_g。"
        },
        {
          id: 'sensor-s85',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 传感基础',
          stem: "传感器的量程是指（　）。",
          options: ['A. 最小到最大可测值的范围', 'B. 灵敏度的范围', 'C. 误差的范围', 'D. 工作温度范围'],
          answer: ['A'],
          analysis: "量程（Range）指传感器能够测量的被测量值的上下限范围。"
        },
        {
          id: 'sensor-s86',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 信号调理',
          stem: "采样保持电路的作用是（　）。",
          options: ['A. 在 A/D 转换期间保持采样信号恒定', 'B. 放大信号', 'C. 滤除噪声', 'D. 调制信号'],
          answer: ['A'],
          analysis: "采样保持（S/H）在采样时跟踪输入，在保持阶段锁定当前采样值供 A/D 转换使用。"
        },
        {
          id: 'sensor-s87',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 常用传感器',
          stem: "光纤布拉格光栅（FBG）的中心波长随温度和应变（　）。",
          options: ['A. 线性变化', 'B. 对数变化', 'C. 不变', 'D. 指数变化'],
          answer: ['A'],
          analysis: "FBG 中心波长 λ_B = 2n_eff·Λ，温度/应变改变 n_eff 和 Λ，λ_B 近似线性漂移。"
        }]
    };
})();
