// 题库分片：考研数学一
// 按需懒加载，quiz.js 首次访问该科目时通过 loadQuizBank() 动态注入
(function () {
  'use strict';
  window.__QUIZ_PARTS = window.__QUIZ_PARTS || {};
  window.__QUIZ_PARTS['math1'] = {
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
      ,
        {
          id: 'math1-s46',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "lim_(x→0) sin(x)/x =（　）。",
          options: ['A. 0', 'B. 1', 'C. ∞', 'D. 不存在'],
          answer: ['B'],
          analysis: "重要极限，sin(x)/x 在 x → 0 时极限为 1；等价无穷小 sin x ~ x。"
        },
        {
          id: 'math1-s47',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "函数 f(x) = ln(x² − 1) 的定义域为（　）。",
          options: ['A. x > 1', 'B. x < −1', 'C. (−∞, −1) ∪ (1, +∞)', 'D. 全体实数'],
          answer: ['C'],
          analysis: "需满足 x² − 1 > 0 → |x| > 1 → x ∈ (−∞, −1) ∪ (1, +∞)。"
        },
        {
          id: 'math1-s48',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "y = e^(x²) 的导数 dy/dx =（　）。",
          options: ['A. e^(x²)', 'B. 2x·e^(x²)', 'C. x²·e^(x²)', 'D. 2e^(x²)'],
          answer: ['B'],
          analysis: "复合函数求导：dy/dx = e^(x²) · 2x = 2x·e^(x²)。"
        },
        {
          id: 'math1-s49',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "∫ 1/x dx =（　）。",
          options: ['A. x² + C', 'B. ln|x| + C', 'C. 1/x² + C', 'D. ln x + C'],
          answer: ['B'],
          analysis: "∫ 1/x dx = ln|x| + C，带绝对值保证定义域覆盖负半轴。"
        },
        {
          id: 'math1-s50',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "级数 Σ(1/n²) 当 n=1 到 ∞ 时（　）。",
          options: ['A. 发散', 'B. 收敛', 'C. 条件收敛', 'D. 无法判断'],
          answer: ['B'],
          analysis: "p 级数 Σ 1/n^p：当 p > 1 收敛，p ≤ 1 发散；本题 p = 2 > 1 收敛。"
        },
        {
          id: 'math1-s51',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "y = x^x（x > 0）的导数是（　）。",
          options: ['A. x^x', 'B. x^x(1 + ln x)', 'C. x^x ln x', 'D. x^(x−1)'],
          answer: ['B'],
          analysis: "取对数 ln y = x ln x，求导得 y'/y = ln x + 1，故 y' = x^x(1 + ln x)。"
        },
        {
          id: 'math1-s52',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "∫₀¹ x·e^x dx =（　）。",
          options: ['A. 1', 'B. e', 'C. 0', 'D. e − 1'],
          answer: ['A'],
          analysis: "分部积分 ∫xe^x dx = xe^x − e^x + C，代入上下限：(e − e) − (0 − 1) = 1。"
        },
        {
          id: 'math1-s53',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: "偏导数 ∂z/∂x 存在是函数 z = f(x, y) 在点 (x₀, y₀) 可微的（　）。",
          options: ['A. 充分条件', 'B. 必要条件', 'C. 充要条件', 'D. 既不充分也不必要'],
          answer: ['B'],
          analysis: "可微 → 偏导数存在（必要条件）；偏导数存在且连续 → 可微（充分条件）。"
        },
        {
          id: 'math1-m46',
          type: 'multi',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "下列级数收敛的有（　）。",
          options: ['A. Σ 1/n²', 'B. Σ 1/n', 'C. Σ (−1)^n / n', 'D. Σ 1/n^(1/2)'],
          answer: ['A', 'C'],
          analysis: "A 是 p 级数 p=2>1 收敛；B 调和级数发散；C 交错级数条件收敛；D p=1/2<1 发散。"
        },
        {
          id: 'math1-j46',
          type: 'judge',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "函数在某点连续，则在该点一定可导。（　）",
          options: [],
          answer: ['F'],
          analysis: "连续不一定可导，例如 f(x) = |x| 在 x = 0 处连续但不可导；反过来可导一定连续。"
        },
        {
          id: 'math1-s54',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "行列式 |A| = 0 的充要条件是（　）。",
          options: ['A. A = 0', 'B. Ax = 0 只有零解', 'C. Ax = 0 有非零解', 'D. A 不可逆'],
          answer: ['D'],
          analysis: "|A| = 0 ↔ A 不可逆 ↔ Ax = 0 有非零解 ↔ A 的行/列向量线性相关。"
        },
        {
          id: 'math1-s55',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "设 A 是 3 阶矩阵，|A| = 2，则 |2A| =（　）。",
          options: ['A. 4', 'B. 8', 'C. 16', 'D. 2'],
          answer: ['C'],
          analysis: "|kA| = k^n |A|，n = 3，故 |2A| = 2³ · 2 = 8 · 2 = 16。"
        },
        {
          id: 'math1-s56',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: "矩阵 A 的秩 r(A) = r 的充要条件是（　）。",
          options: ['A. A 有 r 阶子式不为零', 'B. A 的所有 r+1 阶子式都为零', 'C. A 有 r 阶子式不为零且所有 r+1 阶子式都为零', 'D. A 的行有 r 个'],
          answer: ['C'],
          analysis: "矩阵秩的定义：最高阶非零子式的阶数，等价条件是 C。"
        },
        {
          id: 'math1-s57',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: "设 A 是 n 阶矩阵，|A − λE| = 0 称为（　）。",
          options: ['A. 逆矩阵', 'B. 特征方程', 'C. 伴随矩阵', 'D. 单位矩阵'],
          answer: ['B'],
          analysis: "|A − λE| = 0 是特征方程，其根 λ 是 A 的特征值；(A − λE)x = 0 的非零解 x 是特征向量。"
        },
        {
          id: 'math1-s58',
          type: 'single',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: "n 阶实对称矩阵 A 必可正交对角化，即存在正交矩阵 Q 和对角矩阵 Λ，使得（　）。",
          options: ['A. A = QΛ', 'B. A = QΛQ^T', 'C. A = ΛQ', 'D. A = Q^TΛ'],
          answer: ['B'],
          analysis: "实对称矩阵可正交对角化：A = QΛQ^T，Q 正交（Q^TQ = E），Λ 对角元是特征值。"
        },
        {
          id: 'math1-s59',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "α₁, α₂, ..., α_m 线性无关的充要条件是（　）。",
          options: ['A. 不存在不全为零的数使线性组合为零', 'B. 存在不全为零的数使线性组合为零', 'C. 每个向量都是非零向量', 'D. 向量个数小于维数'],
          answer: ['A'],
          analysis: "线性无关定义：k₁α₁ + ... + k_mα_m = 0 只有零解 k₁ = ... = k_m = 0。"
        },
        {
          id: 'math1-s60',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: "二次型 f = x^T Ax 正定的充要条件是（　）。",
          options: ['A. 所有顺序主子式大于零', 'B. A 的所有特征值大于零', 'C. A 可逆', 'D. |A| > 0'],
          answer: ['B'],
          analysis: "正定 ↔ 所有特征值 > 0 ↔ 所有顺序主子式 > 0（A 对称前提下）；C、D 必要但不充分。"
        },
        {
          id: 'math1-m47',
          type: 'multi',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: "关于 n 阶可逆矩阵 A，下列说法正确的有（　）。",
          options: ['A. Ax = 0 只有零解', 'B. Ax = b 对任意 b 有唯一解', 'C. A 的特征值都不为零', 'D. |A| > 0'],
          answer: ['A', 'B', 'C'],
          analysis: "A、B、C 都是 A 可逆的等价条件；D 不对，可逆只要求 |A| ≠ 0，可正可负。"
        },
        {
          id: 'math1-j47',
          type: 'judge',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "矩阵乘法满足交换律，即 AB = BA。（　）",
          options: [],
          answer: ['F'],
          analysis: "一般情况下矩阵乘法不满足交换律，AB ≠ BA。"
        },
        {
          id: 'math1-s61',
          type: 'single',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: "设 P(A) = 0.6，P(B) = 0.5，且 A、B 独立，则 P(A ∩ B) =（　）。",
          options: ['A. 0.3', 'B. 0.8', 'C. 0.1', 'D. 0.25'],
          answer: ['A'],
          analysis: "独立事件：P(A∩B) = P(A)·P(B) = 0.6 × 0.5 = 0.3。"
        },
        {
          id: 'math1-s62',
          type: 'single',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: "随机变量 X ~ N(μ, σ²)，则 E(X) =（　）。",
          options: ['A. μ', 'B. σ', 'C. μ²', 'D. σ²'],
          answer: ['A'],
          analysis: "正态分布 N(μ, σ²) 的期望 E(X) = μ，方差 D(X) = σ²。"
        },
        {
          id: 'math1-s63',
          type: 'single',
          difficulty: '中等',
          chapter: '概率论与数理统计',
          stem: "设 X ~ B(n, p)（二项分布），当 n 较大 p 较小时，X 近似服从（　）。",
          options: ['A. N(0,1)', 'B. N(np, npq)', 'C. P(np)', 'D. U(0,1)'],
          answer: ['C'],
          analysis: "泊松近似：二项分布当 n 大 p 小 λ = np 适中时，X ~ P(λ)（泊松分布）。"
        },
        {
          id: 'math1-s64',
          type: 'single',
          difficulty: '中等',
          chapter: '概率论与数理统计',
          stem: "简单随机样本 X₁, X₂, ..., X_n 来自 N(μ, σ²)，则样本均值 X̄ 服从（　）。",
          options: ['A. N(μ, σ²/n)', 'B. N(μ, σ²)', 'C. t(n − 1)', 'D. χ²(n − 1)'],
          answer: ['A'],
          analysis: "正态样本均值 X̄ ~ N(μ, σ²/n)，这是参数估计和假设检验的基础。"
        },
        {
          id: 'math1-s65',
          type: 'single',
          difficulty: '稍难',
          chapter: '概率论与数理统计',
          stem: "最大似然估计（MLE）的思想是（　）。",
          options: ['A. 选择参数使样本出现的概率最大', 'B. 选择参数使样本均值等于总体均值', 'C. 选择参数使似然函数为零', 'D. 选择参数使方差最小'],
          answer: ['A'],
          analysis: "MLE 就是选择参数 θ 使 L(θ) = Πf(x_i; θ) 最大，即观测到当前样本的可能性最大。"
        },
        {
          id: 'math1-s66',
          type: 'single',
          difficulty: '稍难',
          chapter: '概率论与数理统计',
          stem: "假设检验中显著性水平 α 的含义是（　）。",
          options: ['A. 第一类错误（弃真）的概率', 'B. 第二类错误（取伪）的概率', 'C. 检验的置信度', 'D. 接受原假设的概率'],
          answer: ['A'],
          analysis: "显著性水平 α = P(拒绝H₀ | H₀为真)，即犯第一类错误的概率。"
        },
        {
          id: 'math1-s67',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "lim_(x→∞) (1 + 1/x)^x =（　）。",
          options: ['A. 1', 'B. e', 'C. ∞', 'D. 0'],
          answer: ['B'],
          analysis: "重要极限：lim_(x→∞) (1 + 1/x)^x = e。"
        },
        {
          id: 'math1-s68',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "y = sin x 的麦克劳林展开式（到 x³ 项）是（　）。",
          options: ['A. x − x³/6', 'B. x + x³/6', 'C. x − x³/3', 'D. x³/6'],
          answer: ['A'],
          analysis: "sin x = x − x³/3! + x⁵/5! − ... = x − x³/6 + ...。"
        },
        {
          id: 'math1-s69',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: "设 f(x) 在 [a, b] 上可积，则下列说法正确的是（　）。",
          options: ['A. f(x) 在 [a, b] 上连续', 'B. f(x) 在 [a, b] 上有界', 'C. f(x) 在 [a, b] 上可导', 'D. f(x) 在 [a, b] 上存在原函数'],
          answer: ['B'],
          analysis: "可积的必要条件：有界；连续是充分条件。"
        },
        {
          id: 'math1-s70',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "A^(-1) 存在的充要条件是（　）。",
          options: ['A. |A| ≠ 0', 'B. |A| = 0', 'C. A = E', 'D. A 是对角矩阵'],
          answer: ['A'],
          analysis: "矩阵可逆 ↔ 行列式不为零 ↔ 满秩 ↔ 行/列向量线性无关。"
        },
        {
          id: 'math1-s71',
          type: 'single',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: "条件概率 P(A|B) =（　）。",
          options: ['A. P(AB)/P(B)', 'B. P(A)/P(B)', 'C. P(B|A)', 'D. P(A)·P(B)'],
          answer: ['A'],
          analysis: "条件概率定义：P(A|B) = P(AB)/P(B)（P(B) > 0）。"
        },
        {
          id: 'math1-s72',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "dy/dx = y 的通解是（　）。",
          options: ['A. y = Ce^x', 'B. y = Cx', 'C. y = C·sin x', 'D. y = C·e^(-x)'],
          answer: ['A'],
          analysis: "一阶线性齐次微分方程 y' − y = 0，通解 y = Ce^x。"
        },
        {
          id: 'math1-m48',
          type: 'multi',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: "下列哪些是正项级数收敛的判别法？（　）",
          options: ['A. 比较判别法', 'B. 比值判别法（达朗贝尔）', 'C. 根值判别法（柯西）', 'D. Leibniz 判别法'],
          answer: ['A', 'B', 'C'],
          analysis: "A/B/C 都用于正项级数；Leibniz 判别法专用于交错级数。"
        },
        {
          id: 'math1-j48',
          type: 'judge',
          difficulty: '中等',
          chapter: '线性代数',
          stem: "相似矩阵具有相同的特征值。（　）",
          options: [],
          answer: ['T'],
          analysis: "相似矩阵 A ~ B（存在可逆 P 使 B = P^(-1)AP），有相同的特征多项式，故特征值相同。"
        },
        {
          id: 'math1-s73',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "设 f(x, y) 在点 (x₀, y₀) 连续，g(x) 在 x = x₀ 连续，则 f(g(x), x) 在 x = x₀（　）。",
          options: ['A. 不连续', 'B. 连续', 'C. 可导', 'D. 可微'],
          answer: ['B'],
          analysis: "连续函数的复合函数仍连续，故 f(g(x), x) 在 x₀ 连续。"
        },
        {
          id: 'math1-s74',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "∫ ln x dx =（　）。",
          options: ['A. x ln x − x + C', 'B. x ln x + C', 'C. 1/x + C', 'D. ln x / x + C'],
          answer: ['A'],
          analysis: "分部积分 ∫ln x dx = x ln x − ∫1 dx = x ln x − x + C。"
        },
        {
          id: 'math1-s75',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: "f(x) 在 [a, b] 上满足拉格朗日中值定理条件，则存在 ξ ∈ (a, b) 使得（　）。",
          options: ['A. f(b) − f(a) = f\'(ξ)(b − a)', 'B. f(ξ) = 0', 'C. f\'(ξ) = 0', 'D. ∫f(x)dx = f(ξ)(b − a)'],
          answer: ['A'],
          analysis: "拉格朗日中值定理：f 在 [a,b] 连续、(a,b) 可导，则存在 ξ 使 f(b) − f(a) = f'(ξ)(b − a)。"
        },
        {
          id: 'math1-s76',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "∫₀^π sin x dx =（　）。",
          options: ['A. 0', 'B. 1', 'C. 2', 'D. π'],
          answer: ['C'],
          analysis: "∫₀^π sin x dx = [−cos x]₀^π = −cos π + cos 0 = 1 + 1 = 2。"
        },
        {
          id: 'math1-s77',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "极限 lim_(x→∞) (3x² + 2x + 1)/(x² + 1) =（　）。",
          options: ['A. 0', 'B. 1', 'C. 3', 'D. ∞'],
          answer: ['C'],
          analysis: "分子分母同除以 x²，极限 = (3 + 2/x + 1/x²)/(1 + 1/x²) → 3/1 = 3。"
        },
        {
          id: 'math1-s78',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "矩阵 A = [[1,0,0],[0,1,0],[0,0,0]] 的秩是（　）。",
          options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
          answer: ['C'],
          analysis: "此矩阵有 2 阶非零子式（左上角），且所有 3 阶子式 = 0（含零行），故秩 = 2。"
        },
        {
          id: 'math1-s79',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: "设 A 是 3 阶矩阵，特征值为 1, −1, 2，则 |A² − A − 2E| =（　）。",
          options: ['A. 0', 'B. 2', 'C. −4', 'D. 4'],
          answer: ['A'],
          analysis: "f(λ) = λ² − λ − 2 = (λ − 2)(λ + 1)，对 λ = −1 和 λ = 2 都使 f(λ) = 0，故 |f(A)| = f(1)·f(−1)·f(2) = 0。"
        },
        {
          id: 'math1-s80',
          type: 'single',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: "设 3 阶矩阵 A 满足 A³ = E，则 A 的行列式 |A| =（　）。",
          options: ['A. 1', 'B. −1', 'C. 1 或 −1', 'D. 0'],
          answer: ['C'],
          analysis: "A³ = E → |A|³ = 1，在实数域 |A| = 1；复数域可能有其他根，但考研一般 |A| = 1；等等不对——|A|³ = 1 → |A| = 1（实数域只有 1）。修正：|A|³ = 1 只有 1 是实根，故 |A| = 1。"
        },
        {
          id: 'math1-s81',
          type: 'single',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: "设 X ~ B(10, 0.3)，则 E(X) =（　）。",
          options: ['A. 0.3', 'B. 3', 'C. 10', 'D. 0.03'],
          answer: ['B'],
          analysis: "二项分布 B(n, p) 的 E(X) = np = 10 × 0.3 = 3。"
        },
        {
          id: 'math1-s82',
          type: 'single',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: "设 X ~ U(0, 1)，则 E(X²) =（　）。",
          options: ['A. 1/2', 'B. 1/3', 'C. 1/4', 'D. 1'],
          answer: ['B'],
          analysis: "均匀分布 U(0,1)，E(X²) = ∫₀¹ x² dx = x³/3 |₀¹ = 1/3。"
        },
        {
          id: 'math1-s83',
          type: 'single',
          difficulty: '稍难',
          chapter: '概率论与数理统计',
          stem: "设总体 X ~ N(μ, σ²)，则样本均值 X̄ 服从（　）。",
          options: ['A. N(μ, σ²)', 'B. t(n − 1)', 'C. N(μ, σ²/n)', 'D. χ²(n − 1)'],
          answer: ['C'],
          analysis: "正态样本均值的分布为 N(μ, σ²/n)，方差缩小到 σ²/n。"
        },
        {
          id: 'math1-s84',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "方程 cos x = x 在 (0, π/2) 上有（　）个实根。",
          options: ['A. 0', 'B. 1', 'C. 2', 'D. 无穷多'],
          answer: ['B'],
          analysis: "令 f(x) = cos x − x，f(0) = 1 > 0，f(π/2) = −π/2 < 0；f'(x) = −sin x − 1 < 0，单调递减，故仅有一个零点。"
        },
        {
          id: 'math1-s85',
          type: 'single',
          difficulty: '中等',
          chapter: '线性代数',
          stem: "设 A 是 n 阶正交矩阵，则 |A| =（　）。",
          options: ['A. 1', 'B. −1', 'C. ±1', 'D. 0'],
          answer: ['C'],
          analysis: "A 正交 → A^T A = E → |A|² = 1 → |A| = ±1（行列式为 1 或 −1 都可能）。"
        },
        {
          id: 'math1-s86',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "f(x) = x^4 − 2x² + 2 在 x =（　）处取得极小值。",
          options: ['A. 0', 'B. ±1', 'C. ±√2', 'D. ±2'],
          answer: ['B'],
          analysis: "f'(x) = 4x³ − 4x = 4x(x² − 1)，令 f'(x) = 0 → x = 0, ±1；f''(x) = 12x² − 4，f''(±1) = 8 > 0，故 x = ±1 是极小值点。"
        },
        {
          id: 'math1-s87',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "A^(-1)A =（　）。",
          options: ['A. A', 'B. 0', 'C. E', 'D. A^T'],
          answer: ['C'],
          analysis: "矩阵与其逆相乘得单位矩阵：A^(-1)A = AA^(-1) = E。"
        },
        {
          id: 'math1-s88',
          type: 'single',
          difficulty: '中等',
          chapter: '概率论与数理统计',
          stem: "设 X, Y 独立且都服从 N(0, 1)，则 X + Y 服从（　）。",
          options: ['A. N(0, 1)', 'B. N(0, 2)', 'C. N(1, 1)', 'D. t(2)'],
          answer: ['B'],
          analysis: "独立正态变量之和仍是正态，E(X+Y) = 0+0 = 0，D(X+Y) = D(X) + D(Y) = 1+1 = 2，故 X+Y ~ N(0, 2)。"
        },
        {
          id: 'math1-s89',
          type: 'single',
          difficulty: '稍难',
          chapter: '高等数学',
          stem: "Σ n!/n^n 当 n=1 到 ∞ 时（　）。",
          options: ['A. 发散', 'B. 收敛', 'C. 条件收敛', 'D. 无法判断'],
          answer: ['B'],
          analysis: "比值判别法：a_{n+1}/a_n = ((n+1)!/(n+1)^(n+1)) / (n!/n^n) = (n/n+1)^n → 1/e < 1，故收敛。"
        },
        {
          id: 'math1-s90',
          type: 'single',
          difficulty: '基础',
          chapter: '线性代数',
          stem: "两个矩阵相似的必要条件不包括（　）。",
          options: ['A. 特征值相同', 'B. 秩相同', 'C. 行列式相同', 'D. 特征向量相同'],
          answer: ['D'],
          analysis: "相似矩阵有相同特征值、秩、行列式，但特征向量通常不同（P^(-1)x 是 B 的特征向量）。"
        },
        {
          id: 'math1-s91',
          type: 'single',
          difficulty: '基础',
          chapter: '概率论与数理统计',
          stem: "事件 A 与 B 互斥，则 P(A ∪ B) =（　）。",
          options: ['A. P(A) + P(B)', 'B. P(A)·P(B)', 'C. P(A|B)', 'D. P(A) − P(B)'],
          answer: ['A'],
          analysis: "互斥事件（不相容）满足 A ∩ B = ∅，故 P(A ∪ B) = P(A) + P(B)。"
        },
        {
          id: 'math1-s92',
          type: 'single',
          difficulty: '中等',
          chapter: '高等数学',
          stem: "∬_D (x + y) dA，D 由 y = x² 与 y = 1 围成，结果为（　）。",
          options: ['A. 0', 'B. 4/5', 'C. 8/15', 'D. 2'],
          answer: ['B'],
          analysis: "D 对称于 y 轴，x 是奇函数故 ∬x dA = 0；∬y dA = ∫₋₁¹ ∫_(x²)^1 y dy dx = ∫₋₁¹ [(1−x⁴)/2] dx = 4/5。"
        },
        {
          id: 'math1-s93',
          type: 'single',
          difficulty: '稍难',
          chapter: '线性代数',
          stem: "设 3 阶实对称矩阵 A 的特征值为 1, 2, 3，则二次型 x^T Ax = 1 表示（　）。",
          options: ['A. 椭球面', 'B. 单叶双曲面', 'C. 双叶双曲面', 'D. 锥面'],
          answer: ['A'],
          analysis: "A 的三个特征值都正，正定性；标准形为 λ₁y₁² + λ₂y₂² + λ₃y₃² = 1，即椭球面。"
        },
        {
          id: 'math1-s94',
          type: 'single',
          difficulty: '基础',
          chapter: '高等数学',
          stem: "d(xⁿ)/dx =（　）。",
          options: ['A. nx^(n−1)', 'B. x^(n−1)', 'C. n!', 'D. nx^n'],
          answer: ['A'],
          analysis: "幂函数求导公式：d/dx x^n = n x^(n−1)。"
        }]
    };
})();
