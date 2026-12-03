// 题库分片：电力电子技术
// 按需懒加载，quiz.js 首次访问该科目时通过 loadQuizBank() 动态注入
(function () {
  'use strict';
  window.__QUIZ_PARTS = window.__QUIZ_PARTS || {};
  window.__QUIZ_PARTS['pe'] = {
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
      ,
        {
          id: 'pe-s51',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: 'MOSFET 属于（　）。',
          options: ['A. 双极型器件', 'B. 单极型器件', 'C. 半控型器件', 'D. 不可控器件'],
          answer: ['B'],
          analysis: 'MOSFET 仅由一种载流子（多子）导电，属单极型器件；BJT 是双极型；晶闸管是半控型。'
        },
        {
          id: 'pe-s52',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '电力 MOSFET 一般采用（　）。',
          options: ['A. N 沟道增强型', 'B. P 沟道增强型', 'C. N 沟道耗尽型', 'D. P 沟道耗尽型'],
          answer: ['A'],
          analysis: '电力 MOSFET 多采用 N 沟道增强型，相比 P 沟道有更高的迁移率、更低的导通电阻。'
        },
        {
          id: 'pe-s53',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: 'IGBT 相比 MOSFET 的优势是（　）。',
          options: ['A. 开关速度更快', 'B. 导通压降更低', 'C. 输入阻抗更高', 'D. 驱动功率更小'],
          answer: ['B'],
          analysis: 'IGBT 输出级是 BJT 结构，导通压降比 MOSFET 低；但开关速度略慢于 MOSFET。'
        },
        {
          id: 'pe-s54',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: 'GTO（可关断晶闸管）与普通晶闸管相比，（　）。',
          options: ['A. 能被门极关断', 'B. 能承受更高电压', 'C. 有更高开关速度', 'D. 驱动电路更简单'],
          answer: ['A'],
          analysis: '普通晶闸管是半控型（门极只能触发导通不能关断），GTO 是全控型（门极可加反向电流关断）。'
        },
        {
          id: 'pe-s55',
          type: 'single',
          difficulty: '稍难',
          chapter: '第一章 电力电子器件',
          stem: '现代高频开关电源首选的功率器件通常是（　）。',
          options: ['A. 普通晶闸管', 'B. GTO', 'C. IGBT', 'D. 功率 MOSFET'],
          answer: ['D'],
          analysis: '功率 MOSFET 是单极型，开关速度最快，特别适合高频应用（数百 kHz 以上）。'
        },
        {
          id: 'pe-s56',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '电力二极管的反向恢复时间 t_rr 决定了（　）。',
          options: ['A. 正向导通压降', 'B. 开关工作频率上限', 'C. 额定电流', 'D. 额定电压'],
          answer: ['B'],
          analysis: '反向恢复时间 t_rr 越长，开关频率上限越低；超快恢复二极管 t_rr 可达几十 ns，适合高频电路。'
        },
        {
          id: 'pe-s57',
          type: 'single',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: '宽禁带半导体器件相比 Si 器件的优势不包括（　）。',
          options: ['A. 更高工作温度', 'B. 更高开关频率', 'C. 更低成本', 'D. 更高耐压'],
          answer: ['C'],
          analysis: 'SiC、GaN 等宽禁带材料性能优越但目前成本仍明显高于 Si 器件。'
        },
        {
          id: 'pe-m51',
          type: 'multi',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '下列属于全控型器件的有（　）。',
          options: ['A. IGBT', 'B. MOSFET', 'C. GTO', 'D. 普通晶闸管'],
          answer: ['A', 'B', 'C'],
          analysis: '普通晶闸管是半控型（门极无法关断）；其余三者门极既能触发导通又能触发关断。'
        },
        {
          id: 'pe-m52',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: '器件的额定参数一般包括（　）。',
          options: ['A. 额定电压', 'B. 额定电流', 'C. 额定功率', 'D. 额定开关频率'],
          answer: ['A', 'B', 'C', 'D'],
          analysis: '电力电子器件的额定参数包括断态重复峰值电压、通态平均电流、额定耗散功率以及允许的开关频率上限。'
        },
        {
          id: 'pe-j51',
          type: 'judge',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '电力二极管是不可控器件。（　）',
          options: [],
          answer: ['T'],
          analysis: '电力二极管无门极，导通关断完全由外施电压决定，属不可控器件。'
        },
        {
          id: 'pe-j52',
          type: 'judge',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: 'MOSFET 的输入阻抗很高，栅极电流几乎为零。（　）',
          options: [],
          answer: ['T'],
          analysis: 'MOSFET 栅极氧化层很薄但直流电阻极高，直流下栅极电流几乎为零，属电压驱动器件。'
        },
        {
          id: 'pe-j53',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第一章 电力电子器件',
          stem: '宽禁带半导体（SiC、GaN）相比 Si 器件，工作温度更高、开关速度更快。（　）',
          options: [],
          answer: ['T'],
          analysis: 'SiC、GaN 的禁带宽度宽，击穿场强高，可在更高温度和更高频率下工作。'
        },
        {
          id: 'pe-s58',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: '单相半波可控整流电路带电阻负载，α = 0° 时 U_d =（　）。',
          options: ['A. 0.45U₂', 'B. 0.9U₂', 'C. 1.17U₂', 'D. 2.34U₂'],
          answer: ['A'],
          analysis: '单相半波可控整流 U_d = (√2 U₂ / 2π)(1 + cosα)，α = 0° 时 U_d = √2 U₂ / π ≈ 0.45 U₂。'
        },
        {
          id: 'pe-s59',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: '三相桥式全控整流电路有（　）只晶闸管。',
          options: ['A. 3', 'B. 4', 'C. 6', 'D. 8'],
          answer: ['C'],
          analysis: '三相全控桥由 6 只晶闸管组成，上下各 3 只分别接三相。'
        },
        {
          id: 'pe-s60',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '整流电路的功率因数（　）。',
          options: ['A. 一般较低，α 越大功率因数越低', 'B. 总是等于 1', 'C. 与 α 无关', 'D. 随负载增大而增大'],
          answer: ['A'],
          analysis: '晶闸管整流电路含谐波和无功，α 越大谐波和无功越重，功率因数越低。'
        },
        {
          id: 'pe-s61',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '触发电路的同步是指（　）。',
          options: ['A. 触发脉冲频率与主电路电源频率相同', 'B. 触发脉冲与主电路对应晶闸管阳极电压相位严格对应', 'C. 各晶闸管触发频率相同', 'D. 触发脉冲同时发出'],
          answer: ['B'],
          analysis: '同步保证每只晶闸管都在阳极电压的固定相位得到触发脉冲。'
        },
        {
          id: 'pe-s62',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 整流电路',
          stem: '三相半波可控整流带大电感负载时，整流输出最低次谐波频率为（　）。',
          options: ['A. f（基波）', 'B. 2f', 'C. 3f', 'D. 6f'],
          answer: ['C'],
          analysis: '三相半波整流输出电压含 3 次、6 次、9 次...谐波，最低次谐波频率 = 3f。'
        },
        {
          id: 'pe-s63',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: '单相桥式不可控整流电路输出平均电压 U_d =（　）。',
          options: ['A. 0.45U₂', 'B. 0.9U₂', 'C. 1.17U₂', 'D. 2.34U₂'],
          answer: ['B'],
          analysis: '单相全波（桥式）不可控整流 U_d = 2√2 U₂/π ≈ 0.9 U₂。'
        },
        {
          id: 'pe-s64',
          type: 'single',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '大电感负载下整流输出电压电流关系（　）。',
          options: ['A. 电流脉动小、电压有突变', 'B. 电压脉动小、电流有突变', 'C. 两者都几乎恒定', 'D. 两者都大幅脉动'],
          answer: ['A'],
          analysis: '大电感使电流近似平直，但整流电压波形仍有跃变（取决于导通角和换相）。'
        },
        {
          id: 'pe-s65',
          type: 'single',
          difficulty: '稍难',
          chapter: '第二章 整流电路',
          stem: '考虑换相重叠角 μ 时，三相桥式全控整流的 U_d 公式应修正为（　）。',
          options: ['A. 减小 2UI_x/60%', 'B. 增大 U_x', 'C. 保持不变', 'D. 乘以 cosμ'],
          answer: ['A'],
          analysis: '重叠角 μ 导致输出电压丢失部分面积，修正项 ΔU_d = mIX_x / (2π)，使 U_d 降低。'
        },
        {
          id: 'pe-m53',
          type: 'multi',
          difficulty: '中等',
          chapter: '第二章 整流电路',
          stem: '整流电路中抑制过电压的常用方法有（　）。',
          options: ['A. 阻容吸收电路', 'B. 压敏电阻', 'C. 硒堆', 'D. 增加控制角 α'],
          answer: ['A', 'B', 'C'],
          analysis: 'RC、压敏电阻、硒堆均为过电压保护；增大 α 不是保护方法反而会加重无功和谐波。'
        },
        {
          id: 'pe-m54',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第二章 整流电路',
          stem: '下列属于可控整流电路的有（　）。',
          options: ['A. 单相半波可控整流', 'B. 单相桥式半控整流', 'C. 三相桥式全控整流', 'D. 二极管不可控整流桥'],
          answer: ['A', 'B', 'C'],
          analysis: '二极管不可控整流属于不可控整流电路（D 错）；其余均使用晶闸管可控整流。'
        },
        {
          id: 'pe-j54',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: '三相桥式不可控整流电路输出平均电压为 2.34U₂。（　）',
          options: [],
          answer: ['T'],
          analysis: '不可控（二极管）整流相当于 α = 0° 的全控桥，U_d = 2.34U₂。'
        },
        {
          id: 'pe-j55',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第二章 整流电路',
          stem: '换相重叠角 μ 使实际输出平均电压低于理想值。（　）',
          options: [],
          answer: ['T'],
          analysis: '换相期间两相同时导通，输出电压瞬时值降低，导致平均电压略低于不考虑 μ 时的计算值。'
        },
        {
          id: 'pe-s66',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: '逆变器的功能是（　）。',
          options: ['A. 直流→交流', 'B. 交流→直流', 'C. 交流→交流（变频）', 'D. 直流→直流'],
          answer: ['A'],
          analysis: '逆变器（Inverter）把直流电转换为交流电；AC/DC 是整流器，DC/DC 是斩波器。'
        },
        {
          id: 'pe-s67',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'DC-DC 升压斩波电路称为（　）。',
          options: ['A. Buck', 'B. Boost', 'C. Buck-Boost', 'D. Cuk'],
          answer: ['B'],
          analysis: 'Boost 电路输出高于输入；Buck 是降压；Buck-Boost 和 Cuk 是升降压/反极性。'
        },
        {
          id: 'pe-s68',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'Buck 电路输出电压 U_o 与输入 U_d 的关系是（　）。',
          options: ['A. U_o = D·U_d', 'B. U_o = U_d/D', 'C. U_o = (1−D)·U_d', 'D. U_o = −D/(1−D)·U_d'],
          answer: ['A'],
          analysis: 'Buck 降压电路 U_o = D·U_d（D 为开关占空比），D ∈ [0, 1]，故 U_o ≤ U_d。'
        },
        {
          id: 'pe-s69',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'SPWM 调制中，载波通常采用（　）。',
          options: ['A. 正弦波', 'B. 三角波', 'C. 方波', 'D. 锯齿波'],
          answer: ['B'],
          analysis: 'SPWM 一般以正弦波为调制波、三角波为载波，比较两者生成等幅不等宽的脉冲序列。'
        },
        {
          id: 'pe-s70',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'LLC 谐振变换器相比传统 PWM Buck 的优势是（　）。',
          options: ['A. 实现软开关、效率高', 'B. 电路更简单', 'C. 对输入电压变化不敏感', 'D. 开关频率固定'],
          answer: ['A'],
          analysis: 'LLC 利用谐振使开关管实现 ZVS（软开关），显著降低开关损耗、提高效率。'
        },
        {
          id: 'pe-s71',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '双极性 SPWM 与单极性 SPWM 相比，（　）。',
          options: ['A. 开关频率加倍', 'B. 直流电压利用率更高', 'C. 谐波含量相同', 'D. 电路更简单'],
          answer: ['A'],
          analysis: '双极性 SPWM 在一个载波周期内输出脉冲在 ±U_d/2 间跳变两次，等效开关频率为载波频率的 2 倍。'
        },
        {
          id: 'pe-s72',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'Boost 电路输出电压 U_o 与输入 U_d 的关系是（　）。',
          options: ['A. U_o = D·U_d', 'B. U_o = U_d/(1−D)', 'C. U_o = (1−D)·U_d', 'D. U_o = U_d/D'],
          answer: ['B'],
          analysis: 'Boost 升压电路 U_o = U_d/(1−D)，D 占空比越大 U_o 越高。'
        },
        {
          id: 'pe-s73',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '两电平逆变器输出相电压的电平数是（　）。',
          options: ['A. 1', 'B. 2', 'C. 3', 'D. 4'],
          answer: ['C'],
          analysis: '两电平逆变器单个桥臂输出 +U_d/2 或 −U_d/2（相对于直流中点），加上零序分量后相电压可呈三电平（+E、0、−E）。'
        },
        {
          id: 'pe-s74',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '死区时间设置过大会导致（　）。',
          options: ['A. 输出波形畸变', 'B. 开关频率降低', 'C. 电流增大', 'D. 电压升高'],
          answer: ['A'],
          analysis: '死区时间过大时有效导通时间被削短，输出电压降低且波形产生畸变（零电流嵌位效应等）。'
        },
        {
          id: 'pe-s75',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '光伏并网逆变器常用的 dq 解耦控制中，d 轴控制（　）。',
          options: ['A. 无功', 'B. 有功', 'C. 频率', 'D. 相角'],
          answer: ['B'],
          analysis: '在电网电压定向控制中，d 轴对齐电网电压矢量，d 轴电流决定有功 P，q 轴电流决定无功 Q。'
        },
        {
          id: 'pe-m55',
          type: 'multi',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '下列属于软开关技术的有（　）。',
          options: ['A. ZVS', 'B. ZCS', 'C. PWM', 'D. ZCT'],
          answer: ['A', 'B', 'D'],
          analysis: 'ZVS（零电压开关）、ZCS（零电流开关）、ZCT（零电流转换）均属软开关；PWM 是调制方式。'
        },
        {
          id: 'pe-m56',
          type: 'multi',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '多电平逆变器相比两电平逆变器的优势有（　）。',
          options: ['A. 输出波形更接近正弦', 'B. 谐波含量更低', 'C. 单管耐压要求更低', 'D. 电路更简单'],
          answer: ['A', 'B', 'C'],
          analysis: '多电平（三电平、五电平、级联 H 桥等）波形更好、谐波低、器件耐压要求分散；但电路拓扑复杂（D 错）。'
        },
        {
          id: 'pe-j56',
          type: 'judge',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: '并网逆变器把直流电能馈入电网，实现有功和无功调节。（　）',
          options: [],
          answer: ['T'],
          analysis: '并网逆变器通过 dq 解耦控制可独立调节有功 P 和无功 Q，是光伏、风电并网的核心单元。'
        },
        {
          id: 'pe-j57',
          type: 'judge',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: '死区时间是为了防止同一桥臂上下管直通短路而设置的。（　）',
          options: [],
          answer: ['T'],
          analysis: '由于器件关断延迟，切换时必须留足够死区（dead-time）避免上下管同时导通。'
        },
        {
          id: 'pe-s76',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: '下列哪一项是器件额定值的正确标注方式？（　）',
          options: ['A. IGBT 400A / 1200V', 'B. 晶闸管 1000V / 100A', 'C. MOSFET 10A / 100V', 'D. 二极管 100V / 10A'],
          answer: ['A'],
          analysis: '额定值标注一般是电流在前、电压在后，IGBT 400A/1200V 是典型标注方式。'
        },
        {
          id: 'pe-s77',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: 'α = 90° 时单相半控桥式整流带电阻负载，输出平均电压约为（　）。',
          options: ['A. 0.45U₂', 'B. 0.9U₂', 'C. 0.45U₂/2', 'D. 0'],
          answer: ['C'],
          analysis: '单相半波 U_d = 0.45U₂·(1+cosα)/2；α = 90° → cosα = 0 → U_d ≈ 0.45U₂/2。'
        },
        {
          id: 'pe-s78',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: 'Cuk 变换器的特点是（　）。',
          options: ['A. 输出极性与输入相反、能量通过电容传输', 'B. 只能降压', 'C. 只能升压', 'D. 效率最高'],
          answer: ['A'],
          analysis: 'Cuk 电路输出极性与输入相反，使用电容作为中间储能元件，输入和输出侧均有电感使纹波较小。'
        },
        {
          id: 'pe-s79',
          type: 'single',
          difficulty: '基础',
          chapter: '第三章 逆变与 DC-DC',
          stem: '全桥逆变器的 4 个开关管中，对角的两个开关（　）。',
          options: ['A. 总是同时导通', 'B. 不能同时导通', 'C. 交替导通', 'D. 随机导通'],
          answer: ['A'],
          analysis: '全桥结构中对角开关构成一组导通对，同一桥臂上下互补，两组对角交替导通形成交流输出。'
        },
        {
          id: 'pe-s80',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: '三电平 NPC（中点钳位）逆变器中，钳位二极管的作用是（　）。',
          options: ['A. 提供额外的电压电平通路', 'B. 滤除谐波', 'C. 提高效率', 'D. 保护开关管免受过压'],
          answer: ['A'],
          analysis: '钳位二极管使输出能够钳位到直流母线电压的中点，从而形成 0 电平；同时分担开关管耐压。'
        },
        {
          id: 'pe-s81',
          type: 'single',
          difficulty: '基础',
          chapter: '第一章 电力电子器件',
          stem: "电力电子器件中，电压驱动器件和电流驱动器件的区别主要在于（　）。",
          options: ['A. 控制信号是电压还是电流', 'B. 额定电压大小', 'C. 开关频率', 'D. 额定容量'],
          answer: ['A'],
          analysis: "MOSFET/IGBT 是电压驱动；BJT/晶闸管是电流驱动。"
        },
        {
          id: 'pe-s82',
          type: 'single',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: "单相桥式全控整流电路有（　）只晶闸管。",
          options: ['A. 2', 'B. 3', 'C. 4', 'D. 6'],
          answer: ['C'],
          analysis: "单相桥式全控整流桥由 4 只晶闸管（或 2 只晶闸管 + 2 只整流管）构成四个桥臂。"
        },
        {
          id: 'pe-s83',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: "软开关技术的主要目的是（　）。",
          options: ['A. 降低开关损耗、提高开关频率', 'B. 提高输出电压', 'C. 减小电路尺寸', 'D. 降低输入电流'],
          answer: ['A'],
          analysis: "软开关让开关管在电压为零或电流为零时切换，大幅降低开关损耗。"
        },
        {
          id: 'pe-s84',
          type: 'single',
          difficulty: '稍难',
          chapter: '第三章 逆变与 DC-DC',
          stem: "模块化多电平变流器（MMC）的每个桥臂由（　）构成。",
          options: ['A. 多个独立子模块串联', 'B. 多个独立子模块并联', 'C. 单个 IGBT', 'D. 二极管堆'],
          answer: ['A'],
          analysis: "MMC 每个桥臂由 N 个半桥子模块（SM）串联，通过投切不同数量的子模块输出多电平电压。"
        },
        {
          id: 'pe-m57',
          type: 'multi',
          difficulty: '中等',
          chapter: '第一章 电力电子器件',
          stem: "下列器件中属于电压驱动的有（　）。",
          options: ['A. MOSFET', 'B. IGBT', 'C. BJT', 'D. GTO'],
          answer: ['A', 'B'],
          analysis: "MOSFET、IGBT 是电压驱动；BJT 和 GTO 是电流驱动。"
        },
        {
          id: 'pe-j58',
          type: 'judge',
          difficulty: '基础',
          chapter: '第二章 整流电路',
          stem: "三相桥式可控整流电路的最低次谐波频率为 6f。（　）",
          options: [],
          answer: ['T'],
          analysis: "三相桥式整流（六脉波）输出电压含 6、12、18...次谐波，最低次为 6f。"
        },
        {
          id: 'pe-s85',
          type: 'single',
          difficulty: '中等',
          chapter: '第三章 逆变与 DC-DC',
          stem: "SVPWM 相比 SPWM 的优势是（　）。",
          options: ['A. 直流电压利用率更高（约 15% 提升）', 'B. 实现更简单', 'C. 谐波含量更多', 'D. 开关频率更低'],
          answer: ['A'],
          analysis: "SVPWM 能使逆变器输出基波幅值达到 U_d/√3，比正弦 SPWM 的 U_d/2 提高约 15%。"
        }]
    };
})();
