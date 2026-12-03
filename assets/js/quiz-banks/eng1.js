// 题库分片：考研英语一
// 按需懒加载，quiz.js 首次访问该科目时通过 loadQuizBank() 动态注入
(function () {
  'use strict';
  window.__QUIZ_PARTS = window.__QUIZ_PARTS || {};
  window.__QUIZ_PARTS['eng1'] = {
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
      ,
        {
          id: 'eng1-s46',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "The teacher suggested that we _____ more attention to grammar.（　）",
          options: ['A. pay', 'B. paid', 'C. would pay', 'D. paying'],
          answer: ['A'],
          analysis: "suggest 后接 that 从句用虚拟语气，谓语用动词原形（should pay 省略 should）。"
        },
        {
          id: 'eng1-s47',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "If I _____ you, I would accept the offer.（　）",
          options: ['A. am', 'B. was', 'C. were', 'D. be'],
          answer: ['C'],
          analysis: "与现在事实相反的虚拟条件句，be 动词一律用 were。"
        },
        {
          id: 'eng1-s48',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "After the war, the city was left in complete _____.（　）",
          options: ['A. ruin', 'B. ruins', 'C. damage', 'D. destroy'],
          answer: ['B'],
          analysis: "in ruins 是固定搭配，表示成为废墟；ruin 作可数名词废墟用复数。"
        },
        {
          id: 'eng1-s49',
          type: 'single',
          difficulty: '中等',
          chapter: '长难句',
          stem: "_____ is known to us all, the pollution problem becomes more serious.（　）",
          options: ['A. That', 'B. As', 'C. It', 'D. What'],
          answer: ['B'],
          analysis: "As is known to us all 是 as 引导的非限制性定语从句，as 指代整个主句内容。"
        },
        {
          id: 'eng1-s50',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "He must have stayed up late last night, _____?（　）",
          options: ['A. hasn\'t he', 'B. didn\'t he', 'C. mustn\'t he', 'D. wasn\'t he'],
          answer: ['B'],
          analysis: "对 must have done 表示肯定推测的句子进行反意疑问句，有明确时间状语 last night 时用 didn't。"
        },
        {
          id: 'eng1-s51',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "The number of cars in the city _____ increasing rapidly.（　）",
          options: ['A. is', 'B. are', 'C. have been', 'D. were'],
          answer: ['A'],
          analysis: "the number of + 名词作主语时，谓语用单数；a number of + 名词作主语时谓语用复数。"
        },
        {
          id: 'eng1-s52',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She is very _____ of her younger brother.（　）",
          options: ['A. proud', 'B. pride', 'C. prouding', 'D. prided'],
          answer: ['A'],
          analysis: "be proud of 是固定搭配，表示为...感到骄傲；pride 是名词。"
        },
        {
          id: 'eng1-s53',
          type: 'single',
          difficulty: '中等',
          chapter: '长难句',
          stem: "The book _____ by a famous writer has been translated into many languages.（　）",
          options: ['A. writing', 'B. written', 'C. writes', 'D. wrote'],
          answer: ['B'],
          analysis: "过去分词 written 作后置定语修饰 book，表示被动关系。"
        },
        {
          id: 'eng1-s54',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "It is no use _____ without thinking.（　）",
          options: ['A. to cry', 'B. crying', 'C. cried', 'D. cry'],
          answer: ['B'],
          analysis: "It is no use/good doing sth 是固定句型，后面接动名词。"
        },
        {
          id: 'eng1-s55',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: "He was _____ to find that he had passed the exam.（　）",
          options: ['A. surprised', 'B. surprising', 'C. surprise', 'D. surprises'],
          answer: ['A'],
          analysis: "be surprised to do sth 表示很惊讶地做某事，人作主语用过去分词形式。"
        },
        {
          id: 'eng1-s56',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "Neither the teacher nor the students _____ happy about the result.（　）",
          options: ['A. is', 'B. are', 'C. was', 'D. has been'],
          answer: ['B'],
          analysis: "neither ... nor ... 连接主语时谓语遵循就近原则，students 是复数故谓语用 are。"
        },
        {
          id: 'eng1-s57',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ I had finished my homework, I went out to play.（　）",
          options: ['A. When', 'B. Before', 'C. After', 'D. While'],
          answer: ['C'],
          analysis: "After 引导时间状语从句，表示主句动作发生在从句动作之后。"
        },
        {
          id: 'eng1-s58',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: "You should take _____ of the opportunity to speak English.（　）",
          options: ['A. advantage', 'B. use', 'C. chance', 'D. place'],
          answer: ['A'],
          analysis: "take advantage of 是固定搭配，表示利用机会等。"
        },
        {
          id: 'eng1-s59',
          type: 'single',
          difficulty: '稍难',
          chapter: '语法',
          stem: "He is one of the students who _____ passed the entrance exam.（　）",
          options: ['A. has', 'B. have', 'C. is', 'D. are'],
          answer: ['B'],
          analysis: "one of the + 复数名词 + who 引导定语从句，who 的先行词是复数名词 students，故谓语用 have。"
        },
        {
          id: 'eng1-s60',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "Had I known earlier, I _____ have come.（　）",
          options: ['A. would', 'B. would have', 'C. will', 'D. should'],
          answer: ['B'],
          analysis: "这是与过去事实相反的虚拟语气省略 if 的倒装结构，主句用 would/could/might have done。"
        },
        {
          id: 'eng1-s61',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "This restaurant is famous _____ its delicious food.（　）",
          options: ['A. for', 'B. as', 'C. with', 'D. to'],
          answer: ['A'],
          analysis: "be famous for 表示因...而出名（原因）；be famous as 表示作为...而出名（身份）。"
        },
        {
          id: 'eng1-s62',
          type: 'single',
          difficulty: '中等',
          chapter: '长难句',
          stem: "The reason _____ he was late is that he missed the bus.（　）",
          options: ['A. why', 'B. that', 'C. which', 'D. for'],
          answer: ['A'],
          analysis: "why 引导定语从句修饰 reason，why 在从句中作原因状语。"
        },
        {
          id: 'eng1-s63',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "By the time he arrives, we _____ here for two hours.（　）",
          options: ['A. will wait', 'B. will have waited', 'C. have waited', 'D. are waiting'],
          answer: ['B'],
          analysis: "by the time + 一般现在时表将来，主句用将来完成时 will have done。"
        },
        {
          id: 'eng1-s64',
          type: 'single',
          difficulty: '稍难',
          chapter: '语法',
          stem: "The problem requires _____ immediately.（　）",
          options: ['A. to solve', 'B. solving', 'C. solve', 'D. solved'],
          answer: ['B'],
          analysis: "require doing = require to be done，表示被动含义需要被解决；类似动词还有 need, want, deserve。"
        },
        {
          id: 'eng1-s65',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She is indifferent _____ what others think of her.（　）",
          options: ['A. to', 'B. about', 'C. on', 'D. in'],
          answer: ['A'],
          analysis: "be indifferent to 是固定搭配，表示对...漠不关心。"
        },
        {
          id: 'eng1-s66',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ hard he tries, he will never succeed.（　）",
          options: ['A. However', 'B. Whatever', 'C. Whenever', 'D. Wherever'],
          answer: ['A'],
          analysis: "However + adj./adv. 引导让步状语从句，表示无论多么...；whatever + n.。"
        },
        {
          id: 'eng1-s67',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "It is essential that he _____ present at the meeting.（　）",
          options: ['A. is', 'B. be', 'C. was', 'D. would be'],
          answer: ['B'],
          analysis: "It is essential/important/necessary that ... 用虚拟语气，从句谓语用动词原形（省略 should）。"
        },
        {
          id: 'eng1-s68',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "People tend to associate success _____ hard work.（　）",
          options: ['A. with', 'B. to', 'C. on', 'D. in'],
          answer: ['A'],
          analysis: "associate A with B 是固定搭配，表示把 A 和 B 联系起来。"
        },
        {
          id: 'eng1-s69',
          type: 'single',
          difficulty: '中等',
          chapter: '长难句',
          stem: "_____ that he was seriously ill, we decided to send him to hospital.（　）",
          options: ['A. Knowing', 'B. Known', 'C. Know', 'D. To know'],
          answer: ['A'],
          analysis: "现在分词 Knowing 作原因状语，与主句主语 we 是主动关系。"
        },
        {
          id: 'eng1-s70',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "_____ is reported in the newspaper, the agreement has been signed.（　）",
          options: ['A. What', 'B. As', 'C. Which', 'D. That'],
          answer: ['B'],
          analysis: "As is reported ... 是非限制性定语从句，as 指代后面整个主句内容。"
        },
        {
          id: 'eng1-s71',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "The problem _____ at the meeting tomorrow is very important.（　）",
          options: ['A. discussed', 'B. to be discussed', 'C. discussing', 'D. is discussed'],
          answer: ['B'],
          analysis: "不定式被动形式 to be done 表示将来被动的动作，作后置定语修饰 problem。"
        },
        {
          id: 'eng1-s72',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He apologized _____ being late.（　）",
          options: ['A. for', 'B. to', 'C. about', 'D. on'],
          answer: ['A'],
          analysis: "apologize for doing sth 表示因某事道歉；apologize to sb 表示向某人道歉。"
        },
        {
          id: 'eng1-s73',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "It wasn't until he came back _____ I left.（　）",
          options: ['A. when', 'B. that', 'C. which', 'D. while'],
          answer: ['B'],
          analysis: "这是 not ... until 的强调句型，结构为 It is/was not until ... that ...。"
        },
        {
          id: 'eng1-s74',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "The man _____ is my teacher.（　）",
          options: ['A. just talked to you', 'B. who just talked to you', 'C. whom just talked to you', 'D. just talked you'],
          answer: ['B'],
          analysis: "who/that 引导定语从句修饰 man，who 在从句中作主语（talked）。"
        },
        {
          id: 'eng1-s75',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "There _____ a lot of work to do before Friday.（　）",
          options: ['A. is', 'B. are', 'C. has', 'D. have'],
          answer: ['A'],
          analysis: "there be 句型中 be 的单复数取决于后面的主语 a lot of work（不可数），故用 is。"
        },
        {
          id: 'eng1-s76',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: "He was _____ to hear that he had been accepted.（　）",
          options: ['A. exciting', 'B. excited', 'C. excite', 'D. excitedly'],
          answer: ['B'],
          analysis: "人作主语用过去分词 excited（感到兴奋的）；物作主语用现在分词 exciting。"
        },
        {
          id: 'eng1-s77',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "The teacher suggested him _____ harder.（　）",
          options: ['A. study', 'B. to study', 'C. studying', 'D. studied'],
          answer: ['C'],
          analysis: "suggest + sb + doing 是固定结构；suggest 后不接不定式作宾语补足语。"
        },
        {
          id: 'eng1-s78',
          type: 'single',
          difficulty: '中等',
          chapter: '长难句',
          stem: "I didn't know _____ he could come.（　）",
          options: ['A. that', 'B. whether', 'C. what', 'D. how long'],
          answer: ['B'],
          analysis: "whether/if 引导宾语从句表示是否；that 语义不通，what/how long 意思不符。"
        },
        {
          id: 'eng1-s79',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She is known _____ her beautiful voice.（　）",
          options: ['A. for', 'B. as', 'C. to', 'D. with'],
          answer: ['A'],
          analysis: "be known for 表示因...而出名；be known as 表示作为...而出名。"
        },
        {
          id: 'eng1-s80',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "Scarcely _____ he arrived when the meeting started.（　）",
          options: ['A. has', 'B. had', 'C. did', 'D. was'],
          answer: ['B'],
          analysis: "scarcely/hardly ... when ... 句型要求主句用过去完成时 had done，并使用倒装语序。"
        },
        {
          id: 'eng1-s81',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ he is young, he knows a lot.（　）",
          options: ['A. Because', 'B. Although', 'C. When', 'D. If'],
          answer: ['B'],
          analysis: "although/though 引导让步状语从句，表示虽然...但是...。"
        },
        {
          id: 'eng1-s82',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "He asked me _____ I had finished my homework.（　）",
          options: ['A. that', 'B. whether', 'C. what', 'D. which'],
          answer: ['B'],
          analysis: "whether/if 引导宾语从句表示是否；asked 后面的内容是一般疑问句转化来的。"
        },
        {
          id: 'eng1-s83',
          type: 'single',
          difficulty: '中等',
          chapter: '词汇',
          stem: "This book is _____ reading.（　）",
          options: ['A. worthy', 'B. worth', 'C. worthwhile', 'D. worth of'],
          answer: ['B'],
          analysis: "sth is worth doing 是固定结构（主动表被动）；worthy of being done 或 worthy to be done。"
        },
        {
          id: 'eng1-s84',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "By the time you get there, I _____ for two hours.（　）",
          options: ['A. will wait', 'B. will have waited', 'C. have waited', 'D. am waiting'],
          answer: ['B'],
          analysis: "by the time + 一般现在时表将来，主句用将来完成时 will have done。"
        },
        {
          id: 'eng1-s85',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ was expected, he passed the exam easily.（　）",
          options: ['A. That', 'B. As', 'C. Which', 'D. What'],
          answer: ['B'],
          analysis: "As was expected 是 as 引导的非限制性定语从句，as 表示正如、如同。"
        },
        {
          id: 'eng1-s86',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "It is high time we _____ action.（　）",
          options: ['A. take', 'B. took', 'C. would take', 'D. should take'],
          answer: ['B'],
          analysis: "It is (high/about) time + 从句用虚拟语气，谓语用过去时（或 should + 动词原形）。"
        },
        {
          id: 'eng1-s87',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He has been working here _____ five years ago.（　）",
          options: ['A. for', 'B. since', 'C. from', 'D. at'],
          answer: ['B'],
          analysis: "since + 时间点（five years ago 是时间点）；for + 时间段（for five years）。"
        },
        {
          id: 'eng1-s88',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "The mother, together with her children, _____ to the park every Sunday.（　）",
          options: ['A. go', 'B. goes', 'C. going', 'D. went'],
          answer: ['B'],
          analysis: "together with 不影响主语单复数，真正主语是 The mother（单数），故谓语用 goes。"
        },
        {
          id: 'eng1-s89',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ English well, you must practice every day.（　）",
          options: ['A. Learn', 'B. To learn', 'C. Learning', 'D. Learned'],
          answer: ['B'],
          analysis: "不定式 To learn 作目的状语，表示为了学好英语。"
        },
        {
          id: 'eng1-s90',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "The weather is getting _____ and _____.（　）",
          options: ['A. cold, cold', 'B. colder, colder', 'C. coldest, coldest', 'D. more cold, more cold'],
          answer: ['B'],
          analysis: "比较级 + and + 比较级 表示越来越...；单音节形容词比较级加 -er。"
        },
        {
          id: 'eng1-s91',
          type: 'single',
          difficulty: '基础',
          chapter: '语法',
          stem: "He _____ to Beijing twice.（　）",
          options: ['A. has gone', 'B. has been', 'C. went', 'D. goes'],
          answer: ['B'],
          analysis: "has been to 表示去过某地（已返回）；has gone to 表示去了某地（还没回来）。"
        },
        {
          id: 'eng1-s92',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She is very good _____ playing the piano.（　）",
          options: ['A. at', 'B. in', 'C. on', 'D. to'],
          answer: ['A'],
          analysis: "be good at 是固定搭配，表示擅长做某事。"
        },
        {
          id: 'eng1-s93',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "The news that our team won the game _____ everyone happy.（　）",
          options: ['A. make', 'B. makes', 'C. making', 'D. made'],
          answer: ['B'],
          analysis: "主句主语是 The news（不可数），谓语用单数 makes；从句 that ... 是同位语从句修饰 news。"
        },
        {
          id: 'eng1-s94',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ is known to us all, the Great Wall is a wonder of the world.（　）",
          options: ['A. That', 'B. As', 'C. Which', 'D. What'],
          answer: ['B'],
          analysis: "As is known to us all 是 as 引导的非限制性定语从句，as 可放在句首。"
        },
        {
          id: 'eng1-s95',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He succeeded _____ passing the exam.（　）",
          options: ['A. in', 'B. on', 'C. at', 'D. to'],
          answer: ['A'],
          analysis: "succeed in doing sth 是固定搭配，表示成功做了某事。"
        },
        {
          id: 'eng1-s96',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "It is suggested that the meeting _____ next week.（　）",
          options: ['A. holds', 'B. be held', 'C. held', 'D. is held'],
          answer: ['B'],
          analysis: "It is suggested/requested/required that ... 从句用虚拟语气被动形式 be done（省略 should）。"
        },
        {
          id: 'eng1-s97',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ was hard, but we finished it on time.（　）",
          options: ['A. The work', 'B. Work', 'C. Works', 'D. The works'],
          answer: ['A'],
          analysis: "work 作工作讲是不可数，这里特指某项任务，需加 the。"
        },
        {
          id: 'eng1-s98',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He is responsible _____ his own actions.（　）",
          options: ['A. for', 'B. to', 'C. of', 'D. in'],
          answer: ['A'],
          analysis: "be responsible for 表示对...负责；be responsible to 表示对...（人）负责。"
        },
        {
          id: 'eng1-s99',
          type: 'single',
          difficulty: '中等',
          chapter: '语法',
          stem: "Hardly _____ he finished his work when the telephone rang.（　）",
          options: ['A. has', 'B. had', 'C. did', 'D. was'],
          answer: ['B'],
          analysis: "hardly ... when ... 句型，主句用过去完成时 had done 并倒装。"
        },
        {
          id: 'eng1-s100',
          type: 'single',
          difficulty: '基础',
          chapter: '长难句',
          stem: "_____ I don't have much money, I still help him.（　）",
          options: ['A. Because', 'B. Since', 'C. Although', 'D. So'],
          answer: ['C'],
          analysis: "although 引导让步状语从句，表示虽然...但是...。"
        }]
    };
})();
