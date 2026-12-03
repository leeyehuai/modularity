// 题库分片：考研英语二
// 按需懒加载，quiz.js 首次访问该科目时通过 loadQuizBank() 动态注入
(function () {
  'use strict';
  window.__QUIZ_PARTS = window.__QUIZ_PARTS || {};
  window.__QUIZ_PARTS['eng2'] = {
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
      ,
        {
          id: 'eng2-s46',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She has been working in this company _____ 2010.（　）",
          options: ['A. for', 'B. since', 'C. from', 'D. at'],
          answer: ['B'],
          analysis: "since + 时间点，for + 时间段；2010 是时间点，故用 since。"
        },
        {
          id: 'eng2-s47',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He applied _____ a job in a local bank.（　）",
          options: ['A. for', 'B. to', 'C. in', 'D. on'],
          answer: ['A'],
          analysis: "apply for 表示申请（职位、机会等）；apply to 表示适用。"
        },
        {
          id: 'eng2-s48',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "I am looking forward to _____ from you soon.（　）",
          options: ['A. hear', 'B. hearing', 'C. heard', 'D. hears'],
          answer: ['B'],
          analysis: "look forward to 中的 to 是介词，后面必须接动名词；类似还有 be used to, object to。"
        },
        {
          id: 'eng2-s49',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "_____ tired, he decided to take a rest.（　）",
          options: ['A. Being', 'B. Be', 'C. To be', 'D. Been'],
          answer: ['A'],
          analysis: "现在分词 Being tired 作原因状语，表示主语 he 的状态。"
        },
        {
          id: 'eng2-s50',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He spends a lot of time _____ English every day.（　）",
          options: ['A. study', 'B. studying', 'C. studied', 'D. to study'],
          answer: ['B'],
          analysis: "spend time doing sth 是固定搭配，后面接动名词。"
        },
        {
          id: 'eng2-s51',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "The teacher insisted that we _____ the homework before Friday.（　）",
          options: ['A. finish', 'B. finished', 'C. would finish', 'D. finishing'],
          answer: ['A'],
          analysis: "insist 表示坚持要求时，that 从句用虚拟语气，谓语用动词原形。"
        },
        {
          id: 'eng2-s52',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She is not interested _____ politics.（　）",
          options: ['A. in', 'B. on', 'C. at', 'D. to'],
          answer: ['A'],
          analysis: "be interested in 是固定搭配，表示对...感兴趣。"
        },
        {
          id: 'eng2-s53',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "I have no choice but _____ the job offer.（　）",
          options: ['A. accept', 'B. accepting', 'C. to accept', 'D. accepted'],
          answer: ['C'],
          analysis: "have no choice but to do 是固定搭配，but 前无实义动词 do 时 but 后保留 to。"
        },
        {
          id: 'eng2-s54',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "I remember _____ him at the meeting last week.（　）",
          options: ['A. to see', 'B. seeing', 'C. saw', 'D. see'],
          answer: ['B'],
          analysis: "remember doing 表示记得做过某事；remember to do 表示记得要去做某事。"
        },
        {
          id: 'eng2-s55',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He is good _____ playing the piano.（　）",
          options: ['A. at', 'B. in', 'C. on', 'D. with'],
          answer: ['A'],
          analysis: "be good at 是固定搭配，表示擅长做某事。"
        },
        {
          id: 'eng2-s56',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "It is worth _____ whether we should accept this offer.（　）",
          options: ['A. to consider', 'B. considering', 'C. considered', 'D. consider'],
          answer: ['B'],
          analysis: "be worth doing 是固定搭配，表示值得被...（主动形式表被动含义）。"
        },
        {
          id: 'eng2-s57',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She was proud _____ her son's achievements.（　）",
          options: ['A. of', 'B. for', 'C. in', 'D. at'],
          answer: ['A'],
          analysis: "be proud of 是固定搭配，表示为...感到骄傲。"
        },
        {
          id: 'eng2-s58',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "The book _____ on the desk belongs to my brother.（　）",
          options: ['A. lying', 'B. lies', 'C. lied', 'D. lay'],
          answer: ['A'],
          analysis: "现在分词 lying 作后置定语修饰 book，表示主动关系（书正在躺着）。"
        },
        {
          id: 'eng2-s59',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "I cannot help but _____ his generosity.（　）",
          options: ['A. admire', 'B. admiring', 'C. admired', 'D. to admire'],
          answer: ['A'],
          analysis: "cannot help but do 表示不得不...；cannot help doing 表示忍不住做...。"
        },
        {
          id: 'eng2-s60',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He felt _____ when he found the exam was so difficult.（　）",
          options: ['A. frustrating', 'B. frustrated', 'C. frustrate', 'D. frustration'],
          answer: ['B'],
          analysis: "人作主语用过去分词 frustrated，表示感到沮丧的。"
        },
        {
          id: 'eng2-s61',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She _____ to study abroad, but she didn't have enough money.（　）",
          options: ['A. wanted', 'B. had wanted', 'C. would want', 'D. was wanting'],
          answer: ['B'],
          analysis: "过去完成时 had wanted 表示过去原本打算/想要，隐含后来没能实现的遗憾。"
        },
        {
          id: 'eng2-s62',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "I object to _____ like that.（　）",
          options: ['A. be treated', 'B. being treated', 'C. treat', 'D. treating'],
          answer: ['B'],
          analysis: "object to 中的 to 是介词，后面接动名词；主语 I 与 treat 是被动关系，故用 being treated。"
        },
        {
          id: 'eng2-s63',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "_____ is a good habit.（　）",
          options: ['A. Reading', 'B. Read', 'C. Reads', 'D. Have read'],
          answer: ['A'],
          analysis: "动名词 Reading 作主语，表示一般性、习惯性的行为。"
        },
        {
          id: 'eng2-s64',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "The new law will take _____ next year.（　）",
          options: ['A. effect', 'B. affect', 'C. action', 'D. part'],
          answer: ['A'],
          analysis: "take effect 是固定搭配，表示生效；affect 是动词影响。"
        },
        {
          id: 'eng2-s65',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "I would rather _____ at home tonight.（　）",
          options: ['A. stay', 'B. stayed', 'C. to stay', 'D. staying'],
          answer: ['A'],
          analysis: "would rather do sth 表示宁愿做某事；would rather sb did sth 才用过去时。"
        },
        {
          id: 'eng2-s66',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He congratulated her _____ her success.（　）",
          options: ['A. on', 'B. for', 'C. in', 'D. at'],
          answer: ['A'],
          analysis: "congratulate sb on sth 是固定搭配，表示因某事祝贺某人。"
        },
        {
          id: 'eng2-s67',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "It is no use _____ over spilt milk.（　）",
          options: ['A. cry', 'B. crying', 'C. to cry', 'D. cried'],
          answer: ['B'],
          analysis: "It is no use doing sth 是固定句型，谚语覆水难收。"
        },
        {
          id: 'eng2-s68',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "The problem _____ tomorrow is very important.（　）",
          options: ['A. discussed', 'B. to discuss', 'C. discussing', 'D. is discussed'],
          answer: ['B'],
          analysis: "不定式 to discuss 作后置定语，表示将要被讨论的问题（将来动作，被动含义）。"
        },
        {
          id: 'eng2-s69',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She was curious _____ what would happen next.（　）",
          options: ['A. about', 'B. for', 'C. in', 'D. on'],
          answer: ['A'],
          analysis: "be curious about 是固定搭配，表示对...感到好奇。"
        },
        {
          id: 'eng2-s70',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "He is one of the most _____ people I have ever met.（　）",
          options: ['A. interesting', 'B. interested', 'C. interest', 'D. interests'],
          answer: ['A'],
          analysis: "形容词 interesting 修饰人或物表示有趣的；interested 表示感兴趣的。"
        },
        {
          id: 'eng2-s71',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She _____ very tired after the long journey.（　）",
          options: ['A. looked', 'B. looked at', 'C. looked for', 'D. looked up'],
          answer: ['A'],
          analysis: "look 作系动词表示看起来；look at 看...，look for 寻找，look up 查阅。"
        },
        {
          id: 'eng2-s72',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "Don't forget _____ the lights when you leave.（　）",
          options: ['A. to turn off', 'B. turning off', 'C. turn off', 'D. turned off'],
          answer: ['A'],
          analysis: "forget to do 表示忘记要去做某事（还没做）；forget doing 表示忘记做过某事。"
        },
        {
          id: 'eng2-s73',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "The movie _____ yesterday was great.（　）",
          options: ['A. we saw', 'B. we see', 'C. we have seen', 'D. we are seeing'],
          answer: ['A'],
          analysis: "省略 that/which 的定语从句，yesterday 提示用一般过去时 saw。"
        },
        {
          id: 'eng2-s74',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He is one of _____ students in our class.（　）",
          options: ['A. the tallest', 'B. tallest', 'C. taller', 'D. the taller'],
          answer: ['A'],
          analysis: "one of + the + 形容词最高级 + 复数名词，表示...之一。"
        },
        {
          id: 'eng2-s75',
          type: 'single',
          difficulty: '中等',
          chapter: '搭配',
          stem: "We are all looking forward to _____ you again.（　）",
          options: ['A. see', 'B. seeing', 'C. saw', 'D. seen'],
          answer: ['B'],
          analysis: "look forward to 中的 to 是介词，后面接动名词。"
        },
        {
          id: 'eng2-s76',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "The book _____ I bought yesterday is very interesting.（　）",
          options: ['A. what', 'B. which', 'C. who', 'D. whom'],
          answer: ['B'],
          analysis: "which/that 引导定语从句修饰物（book），在从句中作 bought 的宾语。"
        },
        {
          id: 'eng2-s77',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "If I _____ you, I would study harder.（　）",
          options: ['A. am', 'B. was', 'C. were', 'D. be'],
          answer: ['C'],
          analysis: "与现在事实相反的虚拟语气，be 动词一律用 were。"
        },
        {
          id: 'eng2-s78',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "He went out without _____ anything.（　）",
          options: ['A. say', 'B. saying', 'C. said', 'D. to say'],
          answer: ['B'],
          analysis: "介词 without 后面必须接动名词（名词性成分）。"
        },
        {
          id: 'eng2-s79',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "This is the house _____ he was born.（　）",
          options: ['A. that', 'B. which', 'C. where', 'D. what'],
          answer: ['C'],
          analysis: "where 引导定语从句，在从句中作地点状语（he was born in this house → where = in which）。"
        },
        {
          id: 'eng2-s80',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "My father _____ TV when I came home.（　）",
          options: ['A. watched', 'B. was watching', 'C. has watched', 'D. watches'],
          answer: ['B'],
          analysis: "when 引导的时间状语从句用一般过去时 came，主句用过去进行时 was watching 表示过去某时刻正在进行。"
        },
        {
          id: 'eng2-s81',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "_____ the work, I went home.（　）",
          options: ['A. Finished', 'B. Having finished', 'C. To finish', 'D. Finish'],
          answer: ['B'],
          analysis: "现在分词完成式 Having done 表示动作发生在主句动作之前（完成工作后回家）。"
        },
        {
          id: 'eng2-s82',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She has lived here _____ 1998.（　）",
          options: ['A. for', 'B. since', 'C. from', 'D. in'],
          answer: ['B'],
          analysis: "since + 时间点（1998 是年，时间点）；for + 时间段（for 27 years）。"
        },
        {
          id: 'eng2-s83',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "He asked her _____ she would go with him.（　）",
          options: ['A. that', 'B. whether', 'C. what', 'D. which'],
          answer: ['B'],
          analysis: "whether/if 引导宾语从句表示是否；asked 后接间接引语，原句是一般疑问句。"
        },
        {
          id: 'eng2-s84',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "The children were made _____ the homework before dinner.（　）",
          options: ['A. finish', 'B. to finish', 'C. finishing', 'D. finished'],
          answer: ['B'],
          analysis: "make sb do sth 变被动时不定式符号 to 要补回：sb be made to do sth。"
        },
        {
          id: 'eng2-s85',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He is one of the students _____ the exam.（　）",
          options: ['A. who passed', 'B. who passes', 'C. that passed', 'D. passing'],
          answer: ['A'],
          analysis: "who 引导定语从句修饰 students（人），exam 已发生故用一般过去时 passed。"
        },
        {
          id: 'eng2-s86',
          type: 'single',
          difficulty: '中等',
          chapter: '搭配',
          stem: "I don't think you _____ right.（　）",
          options: ['A. are', 'B. is', 'C. be', 'D. being'],
          answer: ['A'],
          analysis: "否定前移句型：I don't think + 宾语从句，从句主语 you 用复数谓语 are。"
        },
        {
          id: 'eng2-s87',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She told me that she _____ to Beijing the next month.（　）",
          options: ['A. will go', 'B. would go', 'C. goes', 'D. went'],
          answer: ['B'],
          analysis: "主句 told 是过去时，宾语从句时态要呼应过去，the next month 表示过去将来，用 would go。"
        },
        {
          id: 'eng2-s88',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "_____ is a good way to keep fit.（　）",
          options: ['A. Swim', 'B. Swimming', 'C. Swam', 'D. Swims'],
          answer: ['B'],
          analysis: "动名词 Swimming 作主语表示一般性的习惯行为；不定式也可作主语但更多表具体动作。"
        },
        {
          id: 'eng2-s89',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "They have been friends _____ childhood.（　）",
          options: ['A. for', 'B. since', 'C. from', 'D. in'],
          answer: ['B'],
          analysis: "since + 时间起点（childhood 是一个时间点的开始），表示自那时起持续到现在。"
        },
        {
          id: 'eng2-s90',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "You'd better _____ at home and rest.（　）",
          options: ['A. stay', 'B. stayed', 'C. to stay', 'D. staying'],
          answer: ['A'],
          analysis: "you'd better (had better) 后面接动词原形，不带 to。"
        },
        {
          id: 'eng2-s91',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She _____ her homework before dinner every day.（　）",
          options: ['A. does', 'B. did', 'C. is doing', 'D. has done'],
          answer: ['A'],
          analysis: "every day 提示一般现在时，主语 She 单数，谓语用 does。"
        },
        {
          id: 'eng2-s92',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "Would you like _____ a cup of tea?（　）",
          options: ['A. have', 'B. to have', 'C. having', 'D. had'],
          answer: ['B'],
          analysis: "would like to do sth 是固定搭配，表示想要做某事。"
        },
        {
          id: 'eng2-s93',
          type: 'single',
          difficulty: '中等',
          chapter: '非谓语',
          stem: "The book _____ by the author last year is a bestseller.（　）",
          options: ['A. written', 'B. writing', 'C. wrote', 'D. writes'],
          answer: ['A'],
          analysis: "过去分词 written 作后置定语修饰 book，表示被动关系（被写的书）。"
        },
        {
          id: 'eng2-s94',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "He has been learning English _____ five years.（　）",
          options: ['A. for', 'B. since', 'C. in', 'D. at'],
          answer: ['A'],
          analysis: "for + 时间段（five years 是时间段）；since + 时间点。"
        },
        {
          id: 'eng2-s95',
          type: 'single',
          difficulty: '基础',
          chapter: '搭配',
          stem: "If you _____ me, I will help you.（　）",
          options: ['A. ask', 'B. will ask', 'C. asked', 'D. asking'],
          answer: ['A'],
          analysis: "if 引导的条件状语从句用一般现在时表将来，主句用一般将来时。"
        },
        {
          id: 'eng2-s96',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "It is important _____ English well.（　）",
          options: ['A. learn', 'B. to learn', 'C. learning', 'D. learned'],
          answer: ['B'],
          analysis: "It is + adj. + to do sth 是固定句型，不定式作真正主语。"
        },
        {
          id: 'eng2-s97',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "She is interested _____ music.（　）",
          options: ['A. in', 'B. on', 'C. at', 'D. to'],
          answer: ['A'],
          analysis: "be interested in 是固定搭配，表示对...感兴趣。"
        },
        {
          id: 'eng2-s98',
          type: 'single',
          difficulty: '中等',
          chapter: '搭配',
          stem: "I would rather you _____ here tomorrow.（　）",
          options: ['A. come', 'B. came', 'C. have come', 'D. are coming'],
          answer: ['B'],
          analysis: "would rather + 从句表示与将来相反的愿望，从句用一般过去时 came。"
        },
        {
          id: 'eng2-s99',
          type: 'single',
          difficulty: '基础',
          chapter: '非谓语',
          stem: "He enjoys _____ football after school.（　）",
          options: ['A. play', 'B. playing', 'C. to play', 'D. played'],
          answer: ['B'],
          analysis: "enjoy doing sth 是固定搭配，表示喜欢做某事；enjoy 后必须接动名词。"
        },
        {
          id: 'eng2-s100',
          type: 'single',
          difficulty: '基础',
          chapter: '词汇',
          stem: "This is the most interesting book _____ I have ever read.（　）",
          options: ['A. what', 'B. that', 'C. which', 'D. who'],
          answer: ['B'],
          analysis: "先行词被最高级修饰时，关系代词用 that 而不用 which。"
        }]
    };
})();
