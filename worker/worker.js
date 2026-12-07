/* =====================================================================
 * Cloudflare Worker —— 模块笔记 MODULARITY · 社区后端
 * ---------------------------------------------------------------------
 * 作用：
 *   1. 把 GitHub PAT 藏在 Worker 的环境变量里（前端拿不到）
 *   2. 提供注册 / 登录 / 发文 / 改文 / 删文 / 附件 等 HTTP 接口
 *   3. 用 GitHub Issues 当作"文章数据库"：
 *        - 一篇文章 = 一个 Issue（title=文章标题，body=文章 HTML）
 *        - Issue label "post"      → 普通文章
 *        - Issue label "user:xxx"  → 作者归属（权限判断依据）
 *        - Issue 评论              → 附件（dataURL 太大，评论里存文件名/类型/大小）
 *   4. 用户密码用 PBKDF2-SHA-256 哈希后存在单独的 "users" 仓库（或本仓库的 label 约定）
 *
 * 环境变量（在 Cloudflare Dashboard → Worker → Settings → Variables 里设置）：
 *   GITHUB_TOKEN     = github_pat_xxx
 *   REPO_OWNER       = 你的用户名
 *   REPO_NAME        = 仓库名（如 notes-db）
 *   SESSION_SECRET   = 任意一串随机字符（用于签发会话 token）
 *   ADMIN_USERNAMES  = 逗号分隔的管理员昵称（如 "leeyehuai,admin"）
 *                      登录/注册时命中则返回 role=admin，可访问 /admin 后台
 *
 * AI 智能辅助（TRAE 比赛主题）—— 大模型 API 通过 Worker 代理，Key 不出 Worker：
 *   AI_API_KEY       = DeepSeek / 豆包 的 API Key（必填，否则 /api/ai/* 返回 503）
 *   AI_BASE_URL      = 可选，默认 https://api.deepseek.com（豆包兼容模式可改）
 *   AI_MODEL         = 可选，默认 deepseek-chat
 * ===================================================================== */

const GITHUB_API = 'https://api.github.com';

/* =====================================================================
 * 题库标准答案（Worker 端唯一持有，前端 devtools 看不到）
 * 与 assets/js/quiz-data.js 中的题目一一对应；新增题目时两边同步维护。
 * ===================================================================== */
const QUIZ_ANSWERS = {
  /* 考研政治：与 assets/js/quiz-banks/politics.js 的 100 题同步 */
  'politics-s1': ['A'],   'politics-s2': ['B'],   'politics-s3': ['C'],
  'politics-s4': ['A'],   'politics-s5': ['C'],   'politics-s6': ['A'],
  'politics-s7': ['B'],   'politics-s8': ['A'],   'politics-s9': ['A'],
  'politics-s10': ['B'],  'politics-s11': ['C'],  'politics-s12': ['B'],
  'politics-s13': ['B'],  'politics-s14': ['C'],
  'politics-m1': ['A', 'B', 'C'],   'politics-m2': ['A', 'B', 'C'],
  'politics-m3': ['A', 'B', 'C'],   'politics-m4': ['A', 'B', 'C'],
  'politics-j1': ['T'],   'politics-j2': ['F'],   'politics-j3': ['F'],   'politics-j4': ['F'],
  'politics-s15': ['A'],  'politics-s16': ['C'],  'politics-s17': ['D'],
  'politics-s18': ['B'],  'politics-s19': ['B'],  'politics-s20': ['A'],
  'politics-s21': ['A'],  'politics-s22': ['A'],  'politics-s23': ['B'],
  'politics-m5': ['A', 'B', 'C'],   'politics-m6': ['A', 'B', 'C'],   'politics-m7': ['A', 'B', 'C'],
  'politics-j5': ['F'],   'politics-j6': ['T'],   'politics-j7': ['T'],
  'politics-s24': ['B'],  'politics-s25': ['B'],  'politics-s26': ['A'],
  'politics-s27': ['B'],  'politics-s28': ['A'],  'politics-s29': ['A'],
  'politics-s30': ['A'],  'politics-s31': ['B'],
  'politics-m8': ['A', 'B', 'C'],   'politics-m9': ['A', 'B', 'C'],   'politics-m10': ['A', 'B', 'C'],
  'politics-j8': ['F'],   'politics-j9': ['T'],
  'politics-s32': ['B'],  'politics-s33': ['A'],  'politics-s34': ['A'],
  'politics-s35': ['B'],  'politics-s36': ['A'],  'politics-s37': ['B'],
  'politics-s38': ['B'],  'politics-s39': ['A'],  'politics-s40': ['C'],
  'politics-s41': ['B'],  'politics-s42': ['A'],  'politics-s43': ['B'],
  'politics-s44': ['C'],  'politics-s45': ['B'],
  'politics-m11': ['A', 'B'],   'politics-m12': ['A', 'B', 'C'],
  'politics-m13': ['A', 'B', 'C'],   'politics-m14': ['A', 'B', 'C'],
  'politics-j10': ['F'],  'politics-j11': ['T'],  'politics-j12': ['T'],  'politics-j13': ['T'],
  'politics-s46': ['A'],  'politics-s47': ['A'],  'politics-s48': ['A'],
  'politics-s49': ['A'],  'politics-s50': ['C'],  'politics-s51': ['A'],
  'politics-s52': ['B'],  'politics-s53': ['A'],  'politics-s54': ['C'],
  'politics-m15': ['A', 'B', 'C'],  'politics-m16': ['A', 'B', 'C'],  'politics-m17': ['A', 'B', 'C'],
  'politics-j14': ['T'],  'politics-j15': ['F'],  'politics-j16': ['T'],
  'politics-s55': ['B'],  'politics-s56': ['A'],  'politics-s57': ['A'],
  'politics-s58': ['A'],  'politics-s59': ['A'],  'politics-s60': ['A'],
  'politics-m18': ['A', 'B', 'C'],  'politics-m19': ['A', 'B', 'C'],  'politics-m20': ['A', 'B', 'C'],
  'politics-j17': ['F'],  'politics-j18': ['F'],  'politics-j19': ['F'],  'politics-j20': ['T'],

  /* 电路 */
  'circuit-s1': ['C'],   'circuit-s2': ['B'],   'circuit-s3': ['A'],   
  'circuit-m1': ['A', 'B', 'C'],   'circuit-j1': ['T'],   'circuit-j2': ['F'],   
  'circuit-s4': ['A'],   'circuit-s5': ['C'],   'circuit-s6': ['A'],   
  'circuit-s7': ['A'],   'circuit-s8': ['B'],   'circuit-m2': ['A', 'B', 'C'],   
  'circuit-m3': ['A', 'B', 'C'],   'circuit-j3': ['T'],   'circuit-j4': ['T'],   
  'circuit-s9': ['B'],   'circuit-s10': ['A'],   'circuit-s11': ['B'],   
  'circuit-m4': ['A', 'B', 'C'],   'circuit-m5': ['A', 'B', 'C', 'D'],   'circuit-j5': ['T'],   
  'circuit-j6': ['T'],   'circuit-s12': ['C'],   'circuit-s13': ['D'],   
  'circuit-s14': ['A'],   'circuit-s15': ['B'],   'circuit-s16': ['A'],   
  'circuit-s17': ['B'],   'circuit-s18': ['C'],   'circuit-s19': ['C'],   
  'circuit-s20': ['A'],   'circuit-s21': ['B'],   'circuit-s22': ['B'],   
  'circuit-s23': ['A'],   'circuit-m6': ['A', 'B', 'C'],   'circuit-m7': ['A', 'B', 'C'],   
  'circuit-m8': ['A', 'B', 'D'],   'circuit-m9': ['A', 'B', 'C', 'D'],   'circuit-m10': ['A', 'B', 'C'],   
  'circuit-m11': ['A', 'B', 'C', 'D'],   'circuit-m12': ['A', 'B', 'C'],   'circuit-m13': ['A', 'B', 'C'],   
  'circuit-m14': ['A', 'B', 'C'],   'circuit-m15': ['A', 'B', 'C'],   'circuit-j7': ['F'],   
  'circuit-j8': ['T'],   'circuit-j9': ['T'],   'circuit-j10': ['T'],   
  'circuit-j11': ['T'],   'circuit-j12': ['T'],   'circuit-s80': ['A'],   
  'circuit-s81': ['B'],   'circuit-s82': ['B'],   'circuit-s83': ['B'],   
  'circuit-s84': ['B'],   'circuit-s85': ['B'],   'circuit-s86': ['A'],   
  'circuit-s87': ['C'],   'circuit-s88': ['C'],   'circuit-j57': ['T'],   
  'circuit-s89': ['B'],   'circuit-s90': ['C'],   'circuit-s91': ['A'],   
  'circuit-s92': ['A'],   'circuit-s93': ['A'],   'circuit-s94': ['A'],   
  'circuit-s95': ['C'],   'circuit-s96': ['B'],   'circuit-s97': ['A'],   
  'circuit-s98': ['A'],   'circuit-s99': ['B'],   'circuit-s100': ['A'],   
  'circuit-m58': ['A', 'B', 'D'],   'circuit-m59': ['A', 'B', 'C'],   'circuit-j58': ['T'],   
  'circuit-j59': ['T'],   'circuit-s101': ['B'],   'circuit-s102': ['A'],   
  'circuit-s103': ['C'],   'circuit-s104': ['C'],   'circuit-s105': ['B'],   
  'circuit-s106': ['A'],   'circuit-s107': ['A'],   'circuit-s108': ['C'],   
  'circuit-s109': ['A'],   'circuit-s110': ['A'],   'circuit-s111': ['A'],   
  'circuit-s112': ['D'],   'circuit-s113': ['B'],   'circuit-s114': ['A'],   
  'circuit-s115': ['A'],   'circuit-s116': ['A'],   'circuit-s117': ['B'],   
  'circuit-s118': ['D'],   'circuit-s119': ['B'],   'circuit-s120': ['A'],   
  'circuit-s121': ['A'],   'circuit-s122': ['B'],   'circuit-s123': ['A'],   
  'circuit-s124': ['B'],
  /* 电机学 */
  'motor-s1': ['B'],   'motor-s2': ['C'],   'motor-s3': ['B'],   
  'motor-m1': ['A', 'B', 'C', 'D'],   'motor-j1': ['T'],   'motor-j2': ['F'],   
  'motor-s4': ['B'],   'motor-s5': ['B'],   'motor-s6': ['B'],   
  'motor-s7': ['B'],   'motor-s8': ['B'],   'motor-m2': ['A', 'B', 'C', 'D'],   
  'motor-m3': ['A', 'B', 'C', 'D'],   'motor-j3': ['T'],   'motor-j4': ['T'],   
  'motor-s9': ['B'],   'motor-s10': ['A'],   'motor-s11': ['B'],   
  'motor-m4': ['A', 'B', 'C'],   'motor-m5': ['A', 'B', 'C', 'D'],   'motor-j5': ['T'],   
  'motor-j6': ['T'],   'motor-s12': ['B'],   'motor-s13': ['B'],   
  'motor-s14': ['B'],   'motor-s15': ['B'],   'motor-s16': ['C'],   
  'motor-s17': ['B'],   'motor-s18': ['A'],   'motor-s19': ['B'],   
  'motor-s20': ['C'],   'motor-s21': ['B'],   'motor-s22': ['A'],   
  'motor-s23': ['C'],   'motor-m6': ['A', 'B', 'C', 'D'],   'motor-m7': ['A', 'B'],   
  'motor-m8': ['A', 'B', 'C'],   'motor-m9': ['A', 'B', 'C'],   'motor-m10': ['A', 'B', 'C'],   
  'motor-m11': ['A', 'B', 'C'],   'motor-m12': ['A', 'B', 'C'],   'motor-m13': ['A', 'B', 'C'],   
  'motor-m14': ['A', 'C', 'D'],   'motor-m15': ['A', 'B', 'C', 'D'],   'motor-j7': ['F'],   
  'motor-j8': ['T'],   'motor-j9': ['F'],   'motor-j10': ['T'],   
  'motor-j11': ['T'],   'motor-j12': ['T'],   'motor-s51': ['A'],   
  'motor-s52': ['B'],   'motor-s53': ['B'],   'motor-s54': ['B'],   
  'motor-s55': ['B'],   'motor-s56': ['B'],   'motor-s57': ['B'],   
  'motor-s58': ['A'],   'motor-m51': ['A', 'B', 'C'],   'motor-m52': ['A', 'B', 'D'],   
  'motor-j51': ['T'],   'motor-j52': ['F'],   'motor-s59': ['C'],   
  'motor-s60': ['C'],   'motor-s61': ['B'],   'motor-s62': ['B'],   
  'motor-s63': ['B'],   'motor-s64': ['A'],   'motor-s65': ['B'],   
  'motor-s66': ['A'],   'motor-s67': ['C'],   'motor-s68': ['B'],   
  'motor-m53': ['A', 'B', 'C'],   'motor-m54': ['A', 'B', 'C'],   'motor-j53': ['T'],   
  'motor-j54': ['T'],   'motor-s69': ['B'],   'motor-s70': ['B'],   
  'motor-s71': ['B'],   'motor-s72': ['B'],   'motor-s73': ['A'],   
  'motor-s74': ['D'],   'motor-s75': ['B'],   'motor-s76': ['A'],   
  'motor-s77': ['A'],   'motor-s78': ['C'],   'motor-m55': ['A', 'B', 'C'],   
  'motor-j55': ['T'],   'motor-j56': ['T'],   'motor-s79': ['B'],   
  'motor-s80': ['C'],   'motor-s81': ['B'],   'motor-s82': ['A'],   
  'motor-s83': ['A'],   'motor-j57': ['T'],   'motor-m56': ['A', 'B'],   
  'motor-s84': ['A'],   'motor-s85': ['B'],   'motor-s86': ['B'],   
  'motor-s87': ['B'],
  /* 传感器与测试技术 */
  'sensor-s1': ['B'],   'sensor-s2': ['C'],   'sensor-s3': ['C'],   
  'sensor-m1': ['A', 'B', 'C'],   'sensor-j1': ['T'],   'sensor-j2': ['T'],   
  'sensor-s4': ['A'],   'sensor-s5': ['A'],   'sensor-s6': ['C'],   
  'sensor-s7': ['B'],   'sensor-s8': ['B'],   'sensor-m2': ['A', 'B', 'C'],   
  'sensor-m3': ['A', 'B', 'C', 'D'],   'sensor-j3': ['T'],   'sensor-j4': ['T'],   
  'sensor-s9': ['B'],   'sensor-s10': ['B'],   'sensor-s11': ['A'],   
  'sensor-m4': ['A', 'B', 'C'],   'sensor-m5': ['A', 'B', 'C'],   'sensor-j5': ['T'],   
  'sensor-j6': ['T'],   'sensor-s12': ['B'],   'sensor-s13': ['A'],   
  'sensor-s14': ['C'],   'sensor-s15': ['B'],   'sensor-s16': ['D'],   
  'sensor-s17': ['B'],   'sensor-s18': ['A'],   'sensor-s19': ['D'],   
  'sensor-s20': ['C'],   'sensor-s21': ['A'],   'sensor-s22': ['B'],   
  'sensor-s23': ['C'],   'sensor-m6': ['A', 'B', 'C'],   'sensor-m7': ['A', 'B', 'C', 'D'],   
  'sensor-m8': ['A', 'B', 'C', 'D'],   'sensor-m9': ['A', 'B', 'C'],   'sensor-m10': ['A', 'B', 'C', 'D'],   
  'sensor-m11': ['A', 'B', 'C', 'D'],   'sensor-m12': ['A', 'B', 'C', 'D'],   'sensor-m13': ['A', 'B', 'C', 'D'],   
  'sensor-m14': ['A', 'B', 'C', 'D'],   'sensor-m15': ['A', 'B', 'C', 'D'],   'sensor-j7': ['T'],   
  'sensor-j8': ['F'],   'sensor-j9': ['T'],   'sensor-j10': ['T'],   
  'sensor-j11': ['T'],   'sensor-j12': ['T'],   'sensor-s51': ['B'],   
  'sensor-s52': ['A'],   'sensor-s53': ['A'],   'sensor-s54': ['D'],   
  'sensor-s55': ['B'],   'sensor-s56': ['A'],   'sensor-m51': ['A', 'B', 'C'],   
  'sensor-m52': ['A', 'B', 'C'],   'sensor-j51': ['T'],   'sensor-j52': ['T'],   
  'sensor-s57': ['A'],   'sensor-s58': ['B'],   'sensor-s59': ['B'],   
  'sensor-s60': ['A'],   'sensor-s61': ['C'],   'sensor-s62': ['C'],   
  'sensor-s63': ['B'],   'sensor-s64': ['A'],   'sensor-s65': ['C'],   
  'sensor-s66': ['B'],   'sensor-m53': ['A', 'B', 'C'],   'sensor-m54': ['A', 'B', 'C'],   
  'sensor-m55': ['A', 'B', 'C'],   'sensor-j53': ['T'],   'sensor-j54': ['T'],   
  'sensor-s67': ['B'],   'sensor-s68': ['A'],   'sensor-s69': ['A'],   
  'sensor-s70': ['A'],   'sensor-s71': ['B'],   'sensor-s72': ['C'],   
  'sensor-s73': ['A'],   'sensor-m56': ['A', 'B', 'C'],   'sensor-j55': ['T'],   
  'sensor-s74': ['A'],   'sensor-s75': ['D'],   'sensor-s76': ['B'],   
  'sensor-s77': ['A'],   'sensor-s78': ['A'],   'sensor-s79': ['A'],   
  'sensor-s80': ['B'],   'sensor-s81': ['C'],   'sensor-s82': ['C'],   
  'sensor-s83': ['B'],   'sensor-m57': ['A', 'B', 'C'],   'sensor-j56': ['T'],   
  'sensor-s84': ['A'],   'sensor-s85': ['A'],   'sensor-s86': ['A'],   
  'sensor-s87': ['A'],
  /* 电力电子技术 */
  'pe-s1': ['B'],   'pe-s2': ['C'],   'pe-s3': ['C'],   
  'pe-m1': ['A', 'B', 'C'],   'pe-j1': ['T'],   'pe-j2': ['T'],   
  'pe-s4': ['B'],   'pe-s5': ['A'],   'pe-s6': ['B'],   
  'pe-s7': ['A'],   'pe-s8': ['D'],   'pe-m2': ['A', 'B', 'D'],   
  'pe-m3': ['A', 'B', 'C'],   'pe-j3': ['T'],   'pe-j4': ['T'],   
  'pe-s9': ['B'],   'pe-s10': ['A'],   'pe-s11': ['C'],   
  'pe-m4': ['A', 'B', 'C'],   'pe-m5': ['A', 'B', 'C', 'D'],   'pe-j5': ['T'],   
  'pe-j6': ['T'],   'pe-s12': ['B'],   'pe-s13': ['C'],   
  'pe-s14': ['A'],   'pe-s15': ['B'],   'pe-s16': ['B'],   
  'pe-s17': ['C'],   'pe-s18': ['A'],   'pe-s19': ['B'],   
  'pe-s20': ['C'],   'pe-s21': ['A'],   'pe-s22': ['B'],   
  'pe-s23': ['B'],   'pe-m6': ['A', 'B', 'C', 'D'],   'pe-m7': ['A', 'B', 'C', 'D'],   
  'pe-m8': ['A', 'B', 'C', 'D'],   'pe-m9': ['A', 'B', 'C'],   'pe-m10': ['A', 'B', 'C', 'D'],   
  'pe-m11': ['A', 'B'],   'pe-m12': ['A', 'B', 'C'],   'pe-m13': ['A', 'B', 'C'],   
  'pe-m14': ['A', 'B', 'C'],   'pe-m15': ['A', 'B', 'C'],   'pe-j7': ['T'],   
  'pe-j8': ['T'],   'pe-j9': ['T'],   'pe-j10': ['F'],   
  'pe-j11': ['T'],   'pe-j12': ['T'],   'pe-s51': ['B'],   
  'pe-s52': ['A'],   'pe-s53': ['B'],   'pe-s54': ['A'],   
  'pe-s55': ['D'],   'pe-s56': ['B'],   'pe-s57': ['C'],   
  'pe-m51': ['A', 'B', 'C'],   'pe-m52': ['A', 'B', 'C', 'D'],   'pe-j51': ['T'],   
  'pe-j52': ['T'],   'pe-j53': ['T'],   'pe-s58': ['A'],   
  'pe-s59': ['C'],   'pe-s60': ['A'],   'pe-s61': ['B'],   
  'pe-s62': ['C'],   'pe-s63': ['B'],   'pe-s64': ['A'],   
  'pe-s65': ['A'],   'pe-m53': ['A', 'B', 'C'],   'pe-m54': ['A', 'B', 'C'],   
  'pe-j54': ['T'],   'pe-j55': ['T'],   'pe-s66': ['A'],   
  'pe-s67': ['B'],   'pe-s68': ['A'],   'pe-s69': ['B'],   
  'pe-s70': ['A'],   'pe-s71': ['A'],   'pe-s72': ['B'],   
  'pe-s73': ['C'],   'pe-s74': ['A'],   'pe-s75': ['B'],   
  'pe-m55': ['A', 'B', 'D'],   'pe-m56': ['A', 'B', 'C'],   'pe-j56': ['T'],   
  'pe-j57': ['T'],   'pe-s76': ['A'],   'pe-s77': ['C'],   
  'pe-s78': ['A'],   'pe-s79': ['A'],   'pe-s80': ['A'],   
  'pe-s81': ['A'],   'pe-s82': ['C'],   'pe-s83': ['A'],   
  'pe-s84': ['A'],   'pe-m57': ['A', 'B'],   'pe-j58': ['T'],   
  'pe-s85': ['A'],
  /* 考研数学一 */
  'math1-s1': ['B'],   'math1-s2': ['C'],   'math1-s3': ['C'],   
  'math1-m1': ['A', 'B', 'C', 'D'],   'math1-j1': ['T'],   'math1-j2': ['T'],   
  'math1-s4': ['A'],   'math1-s5': ['B'],   'math1-m2': ['A', 'B'],   
  'math1-m3': ['A', 'B', 'C', 'D'],   'math1-j3': ['T'],   'math1-j4': ['F'],   
  'math1-s6': ['C'],   'math1-s7': ['B'],   'math1-s8': ['C'],   
  'math1-s9': ['A'],   'math1-s10': ['B'],   'math1-s11': ['A'],   
  'math1-s12': ['B'],   'math1-s13': ['C'],   'math1-s14': ['C'],   
  'math1-s15': ['A'],   'math1-s16': ['B'],   'math1-s17': ['C'],   
  'math1-m4': ['A', 'B', 'C', 'D'],   'math1-m5': ['A', 'B', 'C'],   'math1-m6': ['A', 'B', 'C', 'D'],   
  'math1-m7': ['A', 'B', 'C', 'D'],   'math1-m8': ['A', 'B', 'C', 'D'],   'math1-m9': ['A', 'B', 'C', 'D'],   
  'math1-m10': ['A', 'B', 'C', 'D'],   'math1-m11': ['A', 'C', 'D'],   'math1-m12': ['A', 'B', 'C', 'D'],   
  'math1-j5': ['F'],   'math1-j6': ['T'],   'math1-j7': ['T'],   
  'math1-j8': ['F'],   'math1-j9': ['T'],   'math1-j10': ['T'],   
  'math1-j11': ['T'],   'math1-j12': ['F'],   'math1-j13': ['T'],   
  'math1-j14': ['T'],   'math1-j15': ['F'],   'math1-j16': ['F'],   
  'math1-s46': ['B'],   'math1-s47': ['C'],   'math1-s48': ['B'],   
  'math1-s49': ['B'],   'math1-s50': ['B'],   'math1-s51': ['B'],   
  'math1-s52': ['A'],   'math1-s53': ['B'],   'math1-m46': ['A', 'C'],   
  'math1-j46': ['F'],   'math1-s54': ['D'],   'math1-s55': ['C'],   
  'math1-s56': ['C'],   'math1-s57': ['B'],   'math1-s58': ['B'],   
  'math1-s59': ['A'],   'math1-s60': ['B'],   'math1-m47': ['A', 'B', 'C'],   
  'math1-j47': ['F'],   'math1-s61': ['A'],   'math1-s62': ['A'],   
  'math1-s63': ['C'],   'math1-s64': ['A'],   'math1-s65': ['A'],   
  'math1-s66': ['A'],   'math1-s67': ['B'],   'math1-s68': ['A'],   
  'math1-s69': ['B'],   'math1-s70': ['A'],   'math1-s71': ['A'],   
  'math1-s72': ['A'],   'math1-m48': ['A', 'B', 'C'],   'math1-j48': ['T'],   
  'math1-s73': ['B'],   'math1-s74': ['A'],   'math1-s75': ['A'],   
  'math1-s76': ['C'],   'math1-s77': ['C'],   'math1-s78': ['C'],   
  'math1-s79': ['A'],   'math1-s80': ['C'],   'math1-s81': ['B'],   
  'math1-s82': ['B'],   'math1-s83': ['C'],   'math1-s84': ['B'],   
  'math1-s85': ['C'],   'math1-s86': ['B'],   'math1-s87': ['C'],   
  'math1-s88': ['B'],   'math1-s89': ['B'],   'math1-s90': ['D'],   
  'math1-s91': ['A'],   'math1-s92': ['B'],   'math1-s93': ['A'],   
  'math1-s94': ['A'],
  /* 考研数学二 */
  'math2-s1': ['A'],   'math2-s2': ['B'],   'math2-s3': ['A'],   
  'math2-m1': ['A', 'C'],   'math2-j1': ['T'],   'math2-j2': ['F'],   
  'math2-s4': ['B'],   'math2-s5': ['B'],   'math2-m2': ['A', 'B'],   
  'math2-m3': ['A', 'B', 'C'],   'math2-j3': ['T'],   'math2-j4': ['F'],   
  'math2-s6': ['B'],   'math2-s7': ['A'],   'math2-s8': ['C'],   
  'math2-s9': ['B'],   'math2-s10': ['C'],   'math2-s11': ['B'],   
  'math2-s12': ['A'],   'math2-s13': ['B'],   'math2-s14': ['A'],   
  'math2-s15': ['C'],   'math2-s16': ['B'],   'math2-s17': ['C'],   
  'math2-m4': ['A', 'B', 'C', 'D'],   'math2-m5': ['A', 'B', 'C', 'D'],   'math2-m6': ['A', 'B', 'C', 'D'],   
  'math2-m7': ['A', 'B', 'C'],   'math2-m8': ['A', 'B', 'C', 'D'],   'math2-m9': ['A', 'B', 'C', 'D'],   
  'math2-m10': ['A', 'C', 'D'],   'math2-m11': ['A', 'B'],   'math2-m12': ['A', 'B', 'C'],   
  'math2-j5': ['T'],   'math2-j6': ['F'],   'math2-j7': ['T'],   
  'math2-j8': ['T'],   'math2-j9': ['T'],   'math2-j10': ['T'],   
  'math2-j11': ['T'],   'math2-j12': ['F'],   'math2-j13': ['T'],   
  'math2-j14': ['T'],   'math2-j15': ['T'],   'math2-j16': ['F'],   
  'math2-s46': ['B'],   'math2-s47': ['B'],   'math2-s48': ['A'],   
  'math2-s49': ['A'],   'math2-s50': ['B'],   'math2-s51': ['A'],   
  'math2-s52': ['A'],   'math2-s53': ['B'],   'math2-s54': ['C'],   
  'math2-s55': ['B'],   'math2-s56': ['A'],   'math2-s57': ['A'],   
  'math2-s58': ['B'],   'math2-s59': ['A'],   'math2-s60': ['B'],   
  'math2-s61': ['A'],   'math2-s62': ['A'],   'math2-m46': ['A', 'B', 'C', 'D'],   
  'math2-j46': ['T'],   'math2-s63': ['B'],   'math2-s64': ['B'],   
  'math2-s65': ['A'],   'math2-s66': ['A'],   'math2-s67': ['C'],   
  'math2-s68': ['B'],   'math2-s69': ['A'],   'math2-s70': ['A'],   
  'math2-s71': ['B'],   'math2-s72': ['B'],   'math2-s73': ['B'],   
  'math2-s74': ['A'],   'math2-s75': ['B'],   'math2-s76': ['B'],   
  'math2-s77': ['B'],   'math2-s78': ['B'],   'math2-s79': ['B'],   
  'math2-s80': ['B'],   'math2-s81': ['A'],   'math2-s82': ['B'],   
  'math2-s83': ['D'],   'math2-s84': ['B'],   'math2-s85': ['A'],   
  'math2-s86': ['A'],   'math2-s87': ['A'],   'math2-s88': ['B'],   
  'math2-s89': ['A'],   'math2-s90': ['C'],   'math2-s91': ['A'],   
  'math2-s92': ['A'],   'math2-s93': ['B'],   'math2-s94': ['A'],   
  'math2-s95': ['A'],   'math2-s96': ['A'],   'math2-s97': ['A'],   
  'math2-s98': ['C'],
  /* 考研英语一 */
  'eng1-s1': ['C'],   'eng1-s2': ['B'],   'eng1-s3': ['B'],   
  'eng1-m1': ['A', 'B', 'D'],   'eng1-j1': ['T'],   'eng1-j2': ['F'],   
  'eng1-s4': ['B'],   'eng1-s5': ['A'],   'eng1-m2': ['A', 'B', 'C'],   
  'eng1-m3': ['A', 'B', 'C'],   'eng1-j3': ['T'],   'eng1-j4': ['T'],   
  'eng1-s6': ['B'],   'eng1-s7': ['C'],   'eng1-s8': ['B'],   
  'eng1-s9': ['B'],   'eng1-s10': ['B'],   'eng1-s11': ['B'],   
  'eng1-s12': ['A'],   'eng1-s13': ['B'],   'eng1-s14': ['A'],   
  'eng1-s15': ['B'],   'eng1-s16': ['B'],   'eng1-s17': ['A'],   
  'eng1-m4': ['A', 'B', 'C', 'D'],   'eng1-m5': ['A', 'B', 'C', 'D'],   'eng1-m6': ['A', 'B', 'C', 'D'],   
  'eng1-m7': ['A', 'B', 'C', 'D'],   'eng1-m8': ['A', 'B', 'C', 'D'],   'eng1-m9': ['A', 'B', 'C', 'D'],   
  'eng1-m10': ['A', 'B', 'C'],   'eng1-m11': ['A', 'B', 'C', 'D'],   'eng1-m12': ['A', 'B', 'C', 'D'],   
  'eng1-j5': ['F'],   'eng1-j6': ['T'],   'eng1-j7': ['T'],   
  'eng1-j8': ['T'],   'eng1-j9': ['F'],   'eng1-j10': ['T'],   
  'eng1-j11': ['T'],   'eng1-j12': ['T'],   'eng1-j13': ['T'],   
  'eng1-j14': ['T'],   'eng1-j15': ['F'],   'eng1-j16': ['T'],   
  'eng1-s46': ['A'],   'eng1-s47': ['C'],   'eng1-s48': ['B'],   
  'eng1-s49': ['B'],   'eng1-s50': ['B'],   'eng1-s51': ['A'],   
  'eng1-s52': ['A'],   'eng1-s53': ['B'],   'eng1-s54': ['B'],   
  'eng1-s55': ['A'],   'eng1-s56': ['B'],   'eng1-s57': ['C'],   
  'eng1-s58': ['A'],   'eng1-s59': ['B'],   'eng1-s60': ['B'],   
  'eng1-s61': ['A'],   'eng1-s62': ['A'],   'eng1-s63': ['B'],   
  'eng1-s64': ['B'],   'eng1-s65': ['A'],   'eng1-s66': ['A'],   
  'eng1-s67': ['B'],   'eng1-s68': ['A'],   'eng1-s69': ['A'],   
  'eng1-s70': ['B'],   'eng1-s71': ['B'],   'eng1-s72': ['A'],   
  'eng1-s73': ['B'],   'eng1-s74': ['B'],   'eng1-s75': ['A'],   
  'eng1-s76': ['B'],   'eng1-s77': ['C'],   'eng1-s78': ['B'],   
  'eng1-s79': ['A'],   'eng1-s80': ['B'],   'eng1-s81': ['B'],   
  'eng1-s82': ['B'],   'eng1-s83': ['B'],   'eng1-s84': ['B'],   
  'eng1-s85': ['B'],   'eng1-s86': ['B'],   'eng1-s87': ['B'],   
  'eng1-s88': ['B'],   'eng1-s89': ['B'],   'eng1-s90': ['B'],   
  'eng1-s91': ['B'],   'eng1-s92': ['A'],   'eng1-s93': ['B'],   
  'eng1-s94': ['B'],   'eng1-s95': ['A'],   'eng1-s96': ['B'],   
  'eng1-s97': ['A'],   'eng1-s98': ['A'],   'eng1-s99': ['B'],   
  'eng1-s100': ['C'],
  /* 考研英语二 */
  'eng2-s1': ['B'],   'eng2-s2': ['A'],   'eng2-s3': ['C'],   
  'eng2-m1': ['A', 'B', 'C'],   'eng2-j1': ['T'],   'eng2-j2': ['F'],   
  'eng2-s4': ['B'],   'eng2-s5': ['A'],   'eng2-m2': ['A', 'B', 'D'],   
  'eng2-m3': ['A', 'B', 'D'],   'eng2-j3': ['T'],   'eng2-j4': ['F'],   
  'eng2-s6': ['B'],   'eng2-s7': ['B'],   'eng2-s8': ['B'],   
  'eng2-s9': ['C'],   'eng2-s10': ['A'],   'eng2-s11': ['B'],   
  'eng2-s12': ['B'],   'eng2-s13': ['B'],   'eng2-s14': ['A'],   
  'eng2-s15': ['B'],   'eng2-s16': ['A'],   'eng2-s17': ['B'],   
  'eng2-m4': ['A', 'B', 'C', 'D'],   'eng2-m5': ['A', 'B', 'C', 'D'],   'eng2-m6': ['A', 'B', 'C', 'D'],   
  'eng2-m7': ['A', 'B', 'C', 'D'],   'eng2-m8': ['A', 'B', 'C', 'D'],   'eng2-m9': ['A', 'B', 'C'],   
  'eng2-m10': ['A', 'B', 'C'],   'eng2-m11': ['A', 'B', 'C', 'D'],   'eng2-m12': ['A', 'B', 'C', 'D'],   
  'eng2-j5': ['T'],   'eng2-j6': ['T'],   'eng2-j7': ['T'],   
  'eng2-j8': ['F'],   'eng2-j9': ['T'],   'eng2-j10': ['T'],   
  'eng2-j11': ['T'],   'eng2-j12': ['T'],   'eng2-j13': ['T'],   
  'eng2-j14': ['F'],   'eng2-j15': ['T'],   'eng2-j16': ['T'],   
  'eng2-s46': ['B'],   'eng2-s47': ['A'],   'eng2-s48': ['B'],   
  'eng2-s49': ['A'],   'eng2-s50': ['B'],   'eng2-s51': ['A'],   
  'eng2-s52': ['A'],   'eng2-s53': ['C'],   'eng2-s54': ['B'],   
  'eng2-s55': ['A'],   'eng2-s56': ['B'],   'eng2-s57': ['A'],   
  'eng2-s58': ['A'],   'eng2-s59': ['A'],   'eng2-s60': ['B'],   
  'eng2-s61': ['B'],   'eng2-s62': ['B'],   'eng2-s63': ['A'],   
  'eng2-s64': ['A'],   'eng2-s65': ['A'],   'eng2-s66': ['A'],   
  'eng2-s67': ['B'],   'eng2-s68': ['B'],   'eng2-s69': ['A'],   
  'eng2-s70': ['A'],   'eng2-s71': ['A'],   'eng2-s72': ['A'],   
  'eng2-s73': ['A'],   'eng2-s74': ['A'],   'eng2-s75': ['B'],   
  'eng2-s76': ['B'],   'eng2-s77': ['C'],   'eng2-s78': ['B'],   
  'eng2-s79': ['C'],   'eng2-s80': ['B'],   'eng2-s81': ['B'],   
  'eng2-s82': ['B'],   'eng2-s83': ['B'],   'eng2-s84': ['B'],   
  'eng2-s85': ['A'],   'eng2-s86': ['A'],   'eng2-s87': ['B'],   
  'eng2-s88': ['B'],   'eng2-s89': ['B'],   'eng2-s90': ['A'],   
  'eng2-s91': ['A'],   'eng2-s92': ['B'],   'eng2-s93': ['A'],   
  'eng2-s94': ['A'],   'eng2-s95': ['A'],   'eng2-s96': ['B'],   
  'eng2-s97': ['A'],   'eng2-s98': ['B'],   'eng2-s99': ['B'],   
  'eng2-s100': ['B'],
};
;

/* 判断用户名是否为管理员（基于 ADMIN_USERNAMES 环境变量） */
function isAdminUsername(env, username) {
  if (!username) return false;
  const raw = env.ADMIN_USERNAMES || '';
  const list = raw.split(',').map(s => s.trim()).filter(Boolean);
  return list.includes(username);
}

/* --------------------------- 工具函数 --------------------------- */

/* 统一 CORS 头：动态回显请求 Origin，避免 `*` 与 credentials:'include' 冲突。
   - 浏览器规范：Allow-Origin 为 `*` 时禁止携带 cookie/Authorization，
     所以必须回显具体 Origin + 加 Allow-Credentials。
   - 同时带 Vary: Origin，让 CDN/代理不会把某个 Origin 的响应缓存给别的 Origin。 */
let _currentRequest = null;
function corsHeaders(request) {
  const req = request || _currentRequest;
  const origin = (req && req.headers.get('Origin')) || '';
  const allowOrigin = origin || '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin'
  };
}

function json(data, init = {}, request = null) {
  return new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request)
    },
    ...init
  });
}

function error(msg, status = 400, request = null) {
  return json({ error: msg }, { status }, request);
}

async function ghFetch(env, path, options = {}) {
  const res = await fetch(GITHUB_API + path, {
    ...options,
    headers: {
      'User-Agent': 'frontend-notes-worker',
      'Authorization': 'Bearer ' + env.GITHUB_TOKEN,
      'Accept': 'application/vnd.github+json',
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch (e) { data = { raw: text }; }
  if (!res.ok) {
    const err = new Error(data.message || ('GitHub ' + res.status));
    /** @type {any} */ (err).status = res.status;
    /** @type {any} */ (err).data = data;
    throw err;
  }
  return data;
}

/* ------------------------------------------------------------------
 * ensureLabels(env, repo, requiredLabels)
 * ------------------------------------------------------------------
 * GitHub Issues 的 label 是"仓库级"对象：创建 issue 时如果传入
 * 一个仓库里不存在的 label，GitHub 会**静默忽略**（或 422），
 * 最终 issue 上没挂上 `post` label，`GET /issues?labels=post`
 * 就把它过滤掉 → 别人看不到这篇文章。
 *
 * 本函数：
 *   1. 拉取仓库现有 labels 列表
 *   2. 算出缺失的 label
 *   3. 对每个缺失 label 调 POST /repos/:owner/:repo/labels 自动创建
 *   4. 已存在的 label 不动
 *
 * 幂等：重复调用安全，已存在的 label 跳过。
 * ------------------------------------------------------------------ */
async function ensureLabels(env, repo, requiredLabels) {
  if (!Array.isArray(requiredLabels) || requiredLabels.length === 0) return;
  /* 拉现有 label（一页拿全，私有仓库 label 数量远小于 100） */
  const existing = await ghFetch(env, `/repos/${repo}/labels?per_page=100`);
  const existingNames = new Set((existing || []).map(l => String(l.name)));
  const missing = requiredLabels.filter(name => name && !existingNames.has(name));
  for (const name of missing) {
    try {
      await ghFetch(env, `/repos/${repo}/labels`, {
        method: 'POST',
        body: JSON.stringify({
          name: name,
          /* 颜色按前缀简单分桶，避免全部默认色 */
          color: labelColorFor(name),
          description: name
        })
      });
    } catch (e) {
      /* 并发重复创建会撞 422，吞掉；其他错误向上抛 */
      const status = /** @type {any} */ (e).status;
      if (status !== 422) throw e;
    }
  }
}

/* 给不同前缀的 label 分配不同底色，方便 GitHub 上一眼区分 */
function labelColorFor(name) {
  if (name === 'post')       return '2ecc71'; /* 文章：绿 */
  if (name === 'users')      return '9b59b6'; /* 用户：紫 */
  if (name.startsWith('user:'))  return '3498db'; /* 作者：蓝 */
  if (name.startsWith('major:'))  return 'e67e22'; /* 门类：橙 */
  if (name.startsWith('tag:'))    return 'f1c40f'; /* 标签：黄 */
  if (name === 'resource')        return '16a085'; /* 资料：青 */
  if (name.startsWith('res-cat:')) return '1abc9c'; /* 资料分类：浅青 */
  return 'bdc3c7'; /* 兜底灰 */
}

/* =====================================================================
 * 资料共享区（独立模块）
 * ---------------------------------------------------------------------
 * 数据模型：一条资料 = 一个 label 为 resource 的 Issue
 *   labels: resource + res-cat:pdf|report|code + user:<name>
 *   body 首行: JSON 元数据 { v:1, cat, type, title, desc, ... }
 * 文件存储：上传文件经 GitHub Contents API 写入仓库 resources/ 目录，
 *   再由 GET /api/resources/file 代理读取（仓库私有也能访问）。
 * ===================================================================== */
const RESOURCE_CATS = ['pdf', 'report', 'code'];
const RESOURCE_MAX_FILE = 10 * 1024 * 1024;   /* 单文件 10MB */
const RESOURCE_MAX_CODE = 30000;              /* 代码片段 3 万字符 */

/* 各分类允许的文件扩展名 */
const RESOURCE_EXT = {
  pdf: ['pdf'],
  report: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'md', 'txt', 'csv'],
  code: ['txt', 'md', 'js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'cc', 'h', 'hpp',
         'go', 'rs', 'json', 'html', 'css', 'scss', 'sql', 'sh', 'bat', 'ipynb', 'zip', 'rar', '7z']
};

/* 代理下载时的 Content-Type（文本类统一按纯文本返回，避免上传 HTML 被浏览器执行） */
const RESOURCE_MIME = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  md: 'text/markdown; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
  json: 'application/json; charset=utf-8',
  ipynb: 'application/json; charset=utf-8',
  zip: 'application/zip',
  rar: 'application/vnd.rar',
  '7z': 'application/x-7z-compressed'
};

function resourceExt(name) {
  const m = String(name || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? m[1] : '';
}

/* 清洗文件名：去掉目录、危险字符，保留中英文/数字/点/横线/下划线 */
function safeResourceName(name) {
  const base = String(name || 'file').split(/[\\/]/).pop();
  const cleaned = base.replace(/[^\w.\-\u4e00-\u9fa5]+/g, '_').replace(/^\.+/, '').slice(-80);
  return cleaned || 'file';
}

function resourceMime(ext) {
  return RESOURCE_MIME[ext] || 'text/plain; charset=utf-8';
}

/* 解析 Issue body 首行的元数据；格式不对返回 null（当作非资料 issue 忽略） */
function parseResourceBody(body) {
  try {
    const first = String(body || '').split('\n')[0];
    const meta = JSON.parse(first);
    if (meta && meta.v === 1 && RESOURCE_CATS.indexOf(meta.cat) !== -1) return meta;
  } catch (e) {}
  return null;
}

/* --------------------------- 密码哈希 --------------------------- */

async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const mat = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' },
    mat, 256
  );
  return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/* 会话 token：用 SESSION_SECRET 做 HMAC，无状态、不用存库 */
async function signSession(username) {
  const enc = new TextEncoder();
  const mat = await crypto.subtle.importKey('raw', enc.encode(SESSION_SECRET_PLACEHOLDER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', mat, enc.encode(username));
  return username + '.' + Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifySession(token) {
  if (!token || token.indexOf('.') === -1) return null;
  const [username, sig] = token.split('.');
  const expected = await signSession(username);
  return expected === token ? username : null;
}

/* Worker 顶层不能直接引用 env，这里用占位，真正取用时从 env 拿 */
let SESSION_SECRET_PLACEHOLDER = '';

/* =====================================================================
 * 防刷层：限流（IP 滑动窗口）
 * ---------------------------------------------------------------------
 * 为什么用内存而不是 KV：
 *   - Worker 是按数据中心就近执行的轻量进程，内存窗口在「单次
 *     暴力尝试」这个量级上已足够（同一台边缘节点的秒级请求会被
 *     精确拦截）；跨数据中心的分布式精确计数才需要 KV/DO。
 *   - 这样 wrangler deploy 即用，不需要去 Dashboard 建 KV namespace。
 * ===================================================================== */

/* 限流窗口配置（可按需在 env 覆盖） */
const LIMITS = {
  /* 注册/登录：最敏感，每分钟每 IP 最多 5 次 */
  authPerMin: 5,
  /* 发文等写接口：每分钟每 IP 最多 20 次 */
  writePerMin: 20,
  /* 评论：每分钟每 IP 最多 3 条；每天每 IP 最多 30 条（防灌水） */
  commentPerMin: 3,
  commentPerDay: 30,
  /* AI 大模型代理 —— 每分钟（内存快挡）+ 每天（KV 持久化） */
  aiPerMin: 10,          /* 登录用户每分钟 */
  aiGuestPerMin: 5,      /* 游客每分钟（IP） */
  aiPerDay: 100,          /* 登录用户每天（username 维度，跨设备） */
  aiGuestPerDay: 3        /* 游客每天（IP 维度） */
};

/* =====================================================================
 * CONFIG —— 分类/科目/题库元数据（数据驱动核心）
 * ---------------------------------------------------------------------
 * 新增科目/分类只需在此处加一条记录，前端自动读取显示，
 * 无需改 i18n 的 cat.xxx/major.xxx 映射。
 *
 * majors  → 门类（五大类：工科/英语/数学/政治/编程语言）
 *          新增门类加一条 major，前端自动显示新的顶层分组
 * categories → 具体分类（笔记归类）
 * quizBanks → 题库科目元数据（前端 quiz-data.js 的结构化数据源）
 * ===================================================================== */
const CONFIG = {
  version: 2,
  updatedAt: '2026-12-05',

  majors: [
    {
      id: 'zhengzhi',
      name: '政治',
      nameEn: 'Politics',
      icon: '🏛️',
      color: '#C2410C'
    },
    {
      id: 'gongke',
      name: '工科',
      nameEn: 'Engineering',
      icon: '⚙️',
      color: '#00A97E'
    },
    {
      id: 'yingyu',
      name: '英语',
      nameEn: 'English',
      icon: '📖',
      color: '#2F5AF5'
    },
    {
      id: 'shuxue',
      name: '数学',
      nameEn: 'Mathematics',
      icon: '📐',
      color: '#F5A524'
    },
    {
      id: 'bianchengyuyan',
      name: '编程语言',
      nameEn: 'Programming',
      icon: '💻',
      color: '#E5484D'
    }
  ],

  categories: [
    { id: 'kaoyan-politics', major: 'zhengzhi', zh: '考研政治', en: 'Postgraduate Politics' },
    { id: 'y-dianli-dianzi', major: 'gongke', zh: '电力电子',   en: 'Power Electronics' },
    { id: 'y-dianli-xitong', major: 'gongke', zh: '电力系统',   en: 'Power System' },
    { id: 'y-dianji-xue',    major: 'gongke', zh: '电机学',     en: 'Machinery' },
    { id: 'y-chuanganqi',    major: 'gongke', zh: '传感器技术', en: 'Sensor Tech' },
    { id: 'y-dianlu',        major: 'gongke', zh: '电路分析',   en: 'Circuits' },
    { id: 'y-zidongkongzhi', major: 'gongke', zh: '自动控制',   en: 'Auto Control' },
    { id: 'y-cad-zhiutu',    major: 'gongke', zh: 'CAD 制图',   en: 'CAD Drafting' },
    { id: 'y-plc',           major: 'gongke', zh: 'PLC 编程',   en: 'PLC' },
    { id: 'y-qidongshi',     major: 'gongke', zh: '嵌入式',     en: 'Embedded' },
    { id: 'kaoyan-english',  major: 'yingyu', zh: '考研英语',   en: 'Kaoyan English' },
    { id: 'kaoyan-math',     major: 'shuxue', zh: '考研数学',   en: 'Kaoyan Math' },
    { id: 'gaodengshuxue',   major: 'shuxue', zh: '高等数学',   en: 'Calculus' },
    { id: 'xiandaidaishu',   major: 'shuxue', zh: '线性代数',   en: 'Linear Algebra' },
    { id: 'gailv-tongji',    major: 'shuxue', zh: '概率统计',   en: 'Probability' },
    { id: 'css',             major: 'bianchengyuyan', zh: 'CSS',          en: 'CSS' },
    { id: 'javascript',     major: 'bianchengyuyan', zh: 'JavaScript',   en: 'JavaScript' },
    { id: 'typescript',      major: 'bianchengyuyan', zh: 'TypeScript',   en: 'TypeScript' },
    { id: 'http',            major: 'bianchengyuyan', zh: '网络协议',     en: 'Network' },
    { id: 'perf',            major: 'bianchengyuyan', zh: '性能优化',     en: 'Performance' },
    { id: 'devops',          major: 'bianchengyuyan', zh: '工程化',       en: 'DevOps' }
  ],

  quizBanks: [
    {
      id: 'circuit',
      name: '电路',
      nameEn: 'Circuits',
      icon: '⏢',
      desc: '电路定理、正弦稳态与暂态分析',
      chapters: ['电路模型', '电阻电路分析', '正弦稳态', '暂态分析'],
      major: 'gongke'
    },
    {
      id: 'motor',
      name: '电机学',
      nameEn: 'Machinery',
      icon: '⚙️',
      desc: '变压器、异步电机与同步电机核心原理',
      chapters: ['变压器', '异步电机', '同步电机'],
      major: 'gongke'
    },
    {
      id: 'sensor',
      name: '传感器与测试技术',
      nameEn: 'Sensors',
      icon: '📡',
      desc: '各类传感器原理与测试方法',
      chapters: ['温度传感器', '压力传感器', '位移传感器', '综合测试'],
      major: 'gongke'
    },
    {
      id: 'pe',
      name: '电力电子技术',
      nameEn: 'Power Electronics',
      icon: '🔌',
      desc: '整流、逆变与直流变换核心电路',
      chapters: ['整流电路', '逆变电路', '直流变换', '软开关技术'],
      major: 'gongke'
    },
    {
      id: 'math1',
      name: '考研数学一',
      nameEn: 'Math I',
      icon: '📊',
      desc: '高数 + 线代 + 概率统计',
      chapters: ['高等数学', '线性代数', '概率统计'],
      major: 'shuxue'
    },
    {
      id: 'math2',
      name: '考研数学二',
      nameEn: 'Math II',
      icon: '📈',
      desc: '高数 + 线代',
      chapters: ['高等数学', '线性代数'],
      major: 'shuxue'
    },
    {
      id: 'eng1',
      name: '考研英语一',
      nameEn: 'English I',
      icon: '📝',
      desc: '英语（一）真题难度与题型',
      chapters: ['完形填空', '阅读理解', '翻译', '写作'],
      major: 'yingyu'
    },
    {
      id: 'eng2',
      name: '考研英语二',
      nameEn: 'English II',
      icon: '📚',
      desc: '英语（二）真题难度与题型',
      chapters: ['完形填空', '阅读理解', '翻译', '写作'],
      major: 'yingyu'
    },
    {
      id: 'politics',
      name: '考研政治',
      nameEn: 'Politics',
      icon: '政',
      desc: '依据2027考研政治大纲，覆盖六部分核心考点',
      chapters: ['马克思主义基本原理', '毛泽东思想和中国特色社会主义理论体系概论', '习近平新时代中国特色社会主义思想概论', '中国近现代史纲要', '思想道德与法治', '形势与政策以及当代世界经济与政治'],
      major: 'zhengzhi'
    }
  ],

  /* AI 功能能力声明（前端展示 + 版本校验用） */
  ai: {
    features: ['summarize', 'explain', 'ask', 'enhance', 'quiz-explain', 'quiz-generate', 'translate'],
    dailyLimitGuest: 3,
    dailyLimitUser: 100
  }
};

/* =====================================================================
 * AI 大模型代理（TRAE 比赛主题：AI 智能辅助）
 * ---------------------------------------------------------------------
 * 设计要点：
 *   1. 前端永远拿不到 API Key —— Key 只存在 Worker 环境变量：
 *        AI_API_KEY  = DeepSeek/豆包 的 key（如 sk-xxx）
 *        AI_BASE_URL （可选，默认 https://api.deepseek.com）
 *        AI_MODEL    （可选，默认 deepseek-chat）
 *   2. 所有 AI 请求都要登录 + 双重限流（每分钟/每天），防止被人
 *      扫到 URL 后刷爆免费额度。
 *   3. 内容硬截断（input ≤ 8k tokens 约），防止超大正文把请求打穿。
 *   4. 支持多端点：
 *        POST /api/ai/summarize  { title, content, mode: 'summary'|'points'|'expand' }
 *        POST /api/ai/explain   { question, context? }
 *        POST /api/ai/ask       { question, notes[] }   ← 轻量 RAG：notes 是
 *                                前端本地检索出来的相关笔记片段（不做向量库）
 *        POST /api/ai/translate  { text, from, to }  ← AI 模型翻译（复用 AI 限流）
 * ===================================================================== */
const AI_DEFAULTS = {
  baseUrl: 'https://api.deepseek.com',
  model: 'deepseek-chat',
  maxInputChars: 12000,        /* 单次喂给模型的最大正文字符数 */
  maxOutputTokens: 1024
};

/* =====================================================================
 * AI 用量记账 + 每日总预算熔断
 * ---------------------------------------------------------------------
 * 目的：次数限流（3/100 次每天）防不住「用户规模上来后总费用超支」，
 *       这里按上游返回的 usage 累计 token，超过每日预算就整体停用。
 *
 * 存储：复用 RATE_LIMIT KV，键 ai:usage:<YYYY-MM-DD>（UTC 日界）
 *       值 { input, output, calls }（JSON），3 天自动过期
 *       注意：免费版 KV 每天 1000 次写，AI 每次调用会写 2 次
 *       （用户日配额 + 用量），高并发时可能先撞 KV 写额度；
 *       写失败会自动降级到内存，不阻断回答。
 * 预算：AI_DAILY_TOKEN_BUDGET 环境变量，默认 500 万 tokens/天。
 * ===================================================================== */
const AI_USAGE_DEFAULTS = { dailyTokenBudget: 5000000 };
const aiUsageFallback = new Map();     /* key → JSON 字符串（KV 不可用时兜底） */

function aiDailyBudget(env) {
  const n = parseInt(env && env.AI_DAILY_TOKEN_BUDGET, 10);
  return n > 0 ? n : AI_USAGE_DEFAULTS.dailyTokenBudget;
}

async function readAiUsage(env) {
  const day = new Date().toISOString().slice(0, 10);
  const key = 'ai:usage:' + day;
  let raw = null;
  if (env && env.RATE_LIMIT && typeof env.RATE_LIMIT.get === 'function') {
    try { raw = await env.RATE_LIMIT.get(key); } catch (e) { raw = null; }
  }
  if (!raw) raw = aiUsageFallback.get(key) || null;
  const usage = { input: 0, output: 0, calls: 0 };
  if (raw) {
    try {
      const p = JSON.parse(raw);
      usage.input = Math.max(0, parseInt(p.input, 10) || 0);
      usage.output = Math.max(0, parseInt(p.output, 10) || 0);
      usage.calls = Math.max(0, parseInt(p.calls, 10) || 0);
    } catch (e) { /* 脏数据按 0 处理 */ }
  }
  return { day, key, usage };
}

/* 累计一次调用的 token 用量（读改写；并发时可能少量少记，不影响熔断判断） */
async function addAiUsage(env, usage) {
  if (!usage) return null;
  const snap = await readAiUsage(env);
  const next = {
    input: snap.usage.input + (Number(usage.prompt_tokens) || 0),
    output: snap.usage.output + (Number(usage.completion_tokens) || 0),
    calls: snap.usage.calls + 1
  };
  const payload = JSON.stringify(next);
  /* 内存兜底始终同步一份，KV 读失败时还能拿到最近值 */
  aiUsageFallback.set(snap.key, payload);
  if (env && env.RATE_LIMIT && typeof env.RATE_LIMIT.put === 'function') {
    try { await env.RATE_LIMIT.put(snap.key, payload, { expirationTtl: 3 * 86400 }); }
    catch (e) { /* KV 写失败：保留内存兜底 */ }
  }
  return next;
}

/* 距离下一个 UTC 0 点多久恢复（给用户看的文案） */
function aiResetHint() {
  const now = Date.now();
  const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
  const sec = Math.ceil((tomorrow.getTime() - now) / 1000);
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  return hours > 0 ? `${hours}小时${minutes}分后` : `${minutes}分钟后`;
}

/* 纯文本正则版 DOMPurify-lite（Worker 无 DOM，只能正则）
 * 作用：删 script/style/iframe/embed/object 标签、所有 onXxx 属性、
 *       javascript:/vbscript: 伪协议 href/src — 阻止存储型 XSS 注入
 */
function sanitizeLite(html) {
  if (!html) return '';
  var s = String(html).slice(0, 50000);
  /* 1. 干掉危险标签（跨标签含换行也删） */
  s = s.replace(/<(script|style|iframe|embed|object|link|meta|svg)[^>]*>[\s\S]*?<\/\1>/gi, '');
  s = s.replace(/<(script|style|iframe|embed|object|link|meta|svg)[^>]*\/?>/gi, '');
  /* 2. 干掉所有 onXxx 属性（onclick/onload/onerror/onmouseover...） */
  s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  /* 3. 干掉伪协议 href/src */
  s = s.replace(/\s(href|src)\s*=\s*(["']?)\s*(javascript|vbscript|data)\s*:[^"'\s>]*\2/gi, '');
  /* 4. 干掉 event:/action 属性（表单劫持） */
  s = s.replace(/\s(formaction|xlink:href)\s*=\s*(["'][^"']*["']|[^\s>]+)/gi, '');
  return s;
}

function cleanTaxonomy(value, maxLength) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, maxLength || 30);
}

function reservedTaxonomy(value) {
  return /^(?:post|users|feedback|resource)$/i.test(value) ||
    /^(?:user|major|tag|res-cat):/i.test(value);
}

function articleTaxonomy(body) {
  const major = cleanTaxonomy(body.major, 30);
  const category = cleanTaxonomy(body.category, 30);
  const rawTags = Array.isArray(body.tags) ? body.tags.slice(0, 3) : [];
  const tags = rawTags.map(tag => cleanTaxonomy(tag, 30));
  const suppliedMajor = body.major != null && String(body.major).trim() !== '';
  const suppliedCategory = body.category != null && String(body.category).trim() !== '';
  if ((suppliedMajor && (!major || reservedTaxonomy(major))) ||
      (suppliedCategory && (!category || reservedTaxonomy(category))) ||
      tags.some(tag => !tag || reservedTaxonomy(tag))) {
    const err = new Error('分类或标签名称不合法');
    err.status = 400;
    throw err;
  }
  return { major, category, tags };
}

/* 统一调用大模型（OpenAI Chat Completions 兼容格式，DeepSeek/豆包 均兼容） */
async function aiCall(env, systemPrompt, userPrompt) {
  const key = env.AI_API_KEY;
  if (!key) {
    const e = new Error('AI 未配置：请在 Cloudflare Dashboard 给 Worker 设置 AI_API_KEY 环境变量');
    e.status = 503;
    throw e;
  }
  const base = (env.AI_BASE_URL || AI_DEFAULTS.baseUrl).replace(/\/+$/, '');
  const model = env.AI_MODEL || AI_DEFAULTS.model;

  /* 输入截断：避免无限长的笔记把 token 打爆 */
  const safeUser = String(userPrompt == null ? '' : userPrompt).slice(0, AI_DEFAULTS.maxInputChars);

  /* 30s 超时：上游 AI 太慢时主动放弃，避免 Worker 计费时长被吃满 */
  const resp = await fetch(base + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + key
    },
    signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined,
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: safeUser }
      ],
      temperature: 0.3,
      max_tokens: AI_DEFAULTS.maxOutputTokens,
      stream: false
    })
  });

  const text = await resp.text();
  let data;
  try { data = JSON.parse(text); } catch (e) { data = { raw: text }; }
  if (!resp.ok) {
    const msg = (data && (data.error && data.error.message)) || ('AI 服务返回 ' + resp.status);
    const e = new Error(msg);
    e.status = resp.status === 401 ? 502 : resp.status;
    throw e;
  }
  const content = data && data.choices && data.choices[0] && data.choices[0].message
    ? data.choices[0].message.content : '';
  if (!content) throw new Error('AI 返回内容为空');
  return {
    text: String(content).trim(),
    /* OpenAI 兼容接口都会返回 usage；个别兼容实现可能没有，置空即可 */
    usage: (data && data.usage) || null
  };
}

/* 调模型 + 记账：业务代码统一走这里，避免漏记 token */
async function aiRun(env, systemPrompt, userPrompt) {
  const r = await aiCall(env, systemPrompt, userPrompt);
  try { await addAiUsage(env, r.usage); } catch (e) { /* 记账失败不影响回答 */ }
  return r.text;
}

const AI_PROMPTS = {
  summarize: `你是一位资深学习助手。请阅读下面这篇学习笔记，并完成用户要求的任务。
要求：
- 语言简洁、中文输出，不要客套话。
- **标点严格使用中文**：句号用「。」、逗号用「，」、问号用「？」、感叹号用「！」、引号用「「」」。
- **不要使用任何 Markdown 语法标记**：不要用 **、反引号、- 列表、# 标题、三反引号代码块 等符号；强调内容请直接用文字说清楚，不要加任何格式标记。
- 章节划分用中文序号（一、二、三、或 1. 2. 3.），段落之间空一行即可。
- 不要编造原文没有的知识点；如需拓展，明确标注「【拓展】」。`,
  explain: `你是一位耐心的解题教练。请阅读下面这道题（可能附带用户选中的原文），给出：
1. 【思路点拨】：这题考什么知识点、第一步该往哪想；
2. 【解题步骤】：分步骤写出关键推导/分析过程；
3. 【易错提醒】：最容易踩的坑。
**标点严格使用中文**，不要使用 **、反引号、- 列表、# 标题 等任何 Markdown 语法标记。用中文回答，结构清晰，必要时给出最终结论。`,
  ask: `你是用户的私人学习助手。下面是从用户自己的笔记库中检索出的相关片段（可能包含多篇笔记的内容）。
请基于这些片段回答用户的问题：
- 优先引用笔记片段中的内容回答，并在关键结论后标注来源（用《笔记标题》）；
- 如果笔记片段不足以回答问题，明确说「你的笔记里暂时没有相关内容」，再给出通识性参考；
- 不要编造笔记里没有的事实，不要提及「片段」「上下文」这类元信息。
- **标点严格使用中文**，不要使用 **、反引号、- 列表、# 标题 等任何 Markdown 语法标记。`
};

/* 内存计数器：key = bucket:ip，value = { start: epochMs, count: n } */
const rateBuckets = new Map();

/* 取客户端真实 IP：优先平台注入的 CF-Connecting-IP，回退 XFF 首段 */
function clientIp(request) {
  const cf = request.headers.get('CF-Connecting-IP');
  if (cf) return cf.trim();
  const xff = request.headers.get('X-Forwarded-For');
  if (xff) return String(xff).split(',')[0].trim();
  return 'unknown';
}

/* 滑动窗口限流：同一 key 在 windowMs 内最多 limit 次。
 * 返回 { ok, retryAfter } —— 不阻塞业务，超限时拒绝。 */
function rateLimit(key, windowMs, limit) {
  const now = Date.now();
  let bucket = rateBuckets.get(key);
  if (!bucket || now - bucket.start >= windowMs) {
    bucket = { start: now, count: 0 };
    rateBuckets.set(key, bucket);
  }
  bucket.count += 1;
  /* 顺手清理过期条目，防止 Map 无限增长 */
  if (rateBuckets.size > 5000) {
    for (const [k, b] of rateBuckets) {
      if (now - b.start >= windowMs) rateBuckets.delete(k);
    }
  }
  if (bucket.count > limit) {
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - bucket.start)) / 1000) };
  }
  return { ok: true, retryAfter: 0 };
}

/* =====================================================================
 * KV 持久化每日限流（用户级 + IP 级双维度）
 * ---------------------------------------------------------------------
 * 为什么要用 KV：
 *   - 内存限流只在单个边缘节点进程内有效，Worker 重启/跨节点即丢失
 *   - 每日额度必须持久化，否则恶意脚本能通过跨节点/换 IP 绕过
 *   - Cloudflare 免费版 KV 每天 10 万读/1 万写，AI 限流场景完全够用
 *
 * 降级策略：
 *   - 用户没配 RATE_LIMIT KV namespace → env.RATE_LIMIT 不存在 →
 *     自动 fallback 到内存 Map 模拟（仅当前进程有效，单机防刷）
 *   - 配了 KV → 精确跨节点持久化
 *
 * 调用约定：
 *   kvDailyLimit(env, key, limit) → Promise<{ok, retryAfter, count}>
 *   key = 'ai:user:zhangsan' 或 'ai:ip:1.2.3.4' —— 由调用方拼接好语义
 * ===================================================================== */

/* 内存 Map 兜底（KV 未配置时使用），按日期分片 */
const kvDailyFallback = new Map();   /* key: fullKey → { date: '2026-12-03', count: n } */

async function kvDailyLimit(env, key, limit) {
  const today = new Date().toISOString().slice(0, 10);
  const fullKey = `${key}:${today}`;

  /* 用 KV（精确持久化） */
  if (env && env.RATE_LIMIT && typeof env.RATE_LIMIT.get === 'function') {
    try {
      const raw = await env.RATE_LIMIT.get(fullKey);
      const count = raw ? parseInt(raw, 10) || 0 : 0;
      if (count >= limit) {
        /* 计算到明天 00:00 UTC 的秒数作为 retryAfter */
        const now = Date.now();
        const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
        return { ok: false, retryAfter: Math.ceil((tomorrow.getTime() - now) / 1000), count };
      }
      /* 自增 + 2 天自动过期 */
      await env.RATE_LIMIT.put(fullKey, String(count + 1), { expirationTtl: 2 * 86400 });
      return { ok: true, retryAfter: 0, count: count + 1 };
    } catch (e) {
      /* KV 读写异常 —— 降级到内存，不阻断业务 */
      console.warn('[kvDailyLimit] KV error, fallback:', e.message);
    }
  }

  /* 内存兜底（单机防刷） */
  let entry = kvDailyFallback.get(fullKey);
  if (!entry || entry.date !== today) {
    entry = { date: today, count: 0 };
    kvDailyFallback.set(fullKey, entry);
  }
  if (entry.count >= limit) {
    const now = Date.now();
    const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
    return { ok: false, retryAfter: Math.ceil((tomorrow.getTime() - now) / 1000), count: entry.count };
  }
  entry.count += 1;
  /* 超过 5000 条时清理过期 */
  if (kvDailyFallback.size > 5000) {
    for (const [k, v] of kvDailyFallback) {
      if (v.date !== today) kvDailyFallback.delete(k);
    }
  }
  return { ok: true, retryAfter: 0, count: entry.count };
}

/* --------------------------- 会话签名 --------------------------- */
async function hmacSign(payload) {
  const enc = new TextEncoder();
  const secret = SESSION_SECRET_PLACEHOLDER || 'dev-secret';
  const mat = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', mat, enc.encode(payload));
  /* url-safe base64 缩短 */
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/* =====================================================================
 * RSS Feed / Sitemap / robots.txt 路由（2026-11-28 新增）
 * 挂在 fetch 最前面：命中 feed/sitemap/robots 就返回，否则继续走原 API
 * ===================================================================== */
const FEEDS_SITE = {
  SITE_URL: 'https://leeyehuai.github.io/modularity',
  TITLE: '模块学习 MODULARITY',
  DESCRIPTION: 'CSS 布局、JavaScript 原理、网络缓存、TypeScript 与工程化实践的深度笔记。'
};

/* 内置文章（新增内置文章时同步这里） */
const FEEDS_BUILTIN_POSTS = [
  { slug: 'js-event-loop',              title: '彻底理解 JavaScript 事件循环',                    date: '2026-11-17', desc: '从调用栈、宏任务、微任务到渲染时机，用一个可运行的例子把输出顺序彻底讲清楚。' },
  { slug: 'css-layout-modern',          title: '现代 CSS 布局：Grid 与 Flexbox 的取舍',            date: '2026-11-15', desc: 'Grid 适合二维、Flexbox 适合一维，两者如何配合。' },
  { slug: 'http-cache-strategy',        title: 'HTTP 缓存策略完全指南',                              date: '2026-11-12', desc: '强缓存与协商缓存的取舍，Cache-Control / ETag 实战。' },
  { slug: 'typescript-generics',       title: 'TypeScript 泛型：从入门到实用',                     date: '2026-11-10', desc: '泛型推导、约束、常用工具类型，一篇够用。' },
  { slug: 'web-performance-checklist', title: 'Web 性能优化清单（2026 版）',                       date: '2026-11-08', desc: '加载、渲染、交互性能的可落地优化清单。' },
  { slug: 'git-workflow',               title: '团队 Git 工作流实践',                                date: '2026-11-05', desc: '分支策略、代码评审、冲突解决的落地经验。' },
  { slug: 'english-grammar-basics',     title: '考研英语语法基础：简单句、并列句、名词性从句与写作模板', date: '2026-11-02', desc: '考研英语语法体系化梳理。' },
  { slug: 'english-long-sentence-analysis', title: '考研英语长难句分析：真题篇章逐句拆解',          date: '2026-10-30', desc: '真题长难句的拆分方法与训练路径。' },
  { slug: 'power-electronics-review',    title: '电力电子技术复习提纲：核心公式与常考点',           date: '2026-10-28', desc: '电力电子考研核心公式与题型。' },
  { slug: 'power-system-analysis-review', title: '电力系统分析考研笔记：全书重点、公式与题型速查', date: '2026-10-25', desc: '电力系统分析全书重点速查。' },
  { slug: 'calculus-final-review',       title: '高等数学期末复习提纲',                              date: '2026-10-20', desc: '高数期末高频考点与典型题。' },
  { slug: 'kaoyan-math1-gaodengshuxue', title: '考研数学一 · 高等数学',                            date: '2026-10-18', desc: '考研数一高数部分笔记。' },
  { slug: 'kaoyan-math1-xiandaidaishu', title: '考研数学一 · 线性代数',                            date: '2026-10-15', desc: '考研数一矩阵论与线性空间。' },
  { slug: 'kaoyan-math1-gailv-tongji',   title: '考研数学一 · 概率统计',                            date: '2026-10-12', desc: '考研数一概率与数理统计。' },
  { slug: 'kaoyan-politics-makesizhuyi-yuanli', title: '2027考研政治复习大纲 · 马克思主义基本原理', date: '2026-12-05', desc: '按大纲八章梳理马克思主义基本原理核心考点与易错点。' },
  { slug: 'kaoyan-politics-maogai', title: '2027考研政治复习大纲 · 毛泽东思想和中国特色社会主义理论体系概论', date: '2026-12-05', desc: '按大纲九章梳理毛概理论成果、历史地位与易错点。' },
  { slug: 'kaoyan-politics-xigai', title: '2027考研政治复习大纲 · 习近平新时代中国特色社会主义思想概论', date: '2026-12-05', desc: '按大纲十八部分梳理习概核心论断与实践要求。' },
  { slug: 'kaoyan-politics-shigang', title: '2027考研政治复习大纲 · 中国近现代史纲要', date: '2026-12-05', desc: '按大纲十章串联近现代史背景、事件、意义与教训。' },
  { slug: 'kaoyan-politics-sixiu', title: '2027考研政治复习大纲 · 思想道德与法治', date: '2026-12-05', desc: '按大纲七部分梳理思修与法治核心概念和实践要求。' }
];

function feedsEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
function feedsIso(dateStr) {
  try {
    const d = new Date(String(dateStr).length === 10 ? dateStr + 'T00:00:00Z' : dateStr);
    if (isNaN(d.getTime())) return new Date().toISOString();
    return d.toISOString();
  } catch (e) { return new Date().toISOString(); }
}
async function feedsFetchRemote() {
  try {
    /* Worker 自请求自己的 /api/posts，避免外部触发 */
    const resp = await fetch('https://notes-api.3229573185.workers.dev/api/posts', { headers: { Accept: 'application/json' } });
    if (!resp.ok) return [];
    const data = await resp.json();
    return Array.isArray(data) ? data : (data.posts || []);
  } catch (e) { return []; }
}
function feedsMerge(remote) {
  const seen = new Set(FEEDS_BUILTIN_POSTS.map(p => p.slug));
  const list = FEEDS_BUILTIN_POSTS.slice();
  (remote || []).forEach(p => {
    if (!p || !p.slug || seen.has(p.slug)) return;
    list.push({ slug: p.slug, title: p.title || p.slug, desc: p.desc || '', date: p.date || '2026-01-01' });
  });
  return list.sort((a, b) => (a.date < b.date ? 1 : -1));
}
async function feedsRouter(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === '/feed' || path === '/feed.xml' || path === '/rss') {
    const posts = feedsMerge(await feedsFetchRemote());
    const items = posts.map(p => `    <item>
      <title>${feedsEsc(p.title)}</title>
      <link>${FEEDS_SITE.SITE_URL}/#/post/${encodeURIComponent(p.slug)}</link>
      <guid isPermaLink="false">${FEEDS_SITE.SITE_URL}/#/post/${encodeURIComponent(p.slug)}</guid>
      <pubDate>${feedsIso(p.date)}</pubDate>
      <description>${feedsEsc(p.desc || '')}</description>
    </item>`).join('\n');
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${feedsEsc(FEEDS_SITE.TITLE)}</title>
    <link>${FEEDS_SITE.SITE_URL}</link>
    <atom:link href="${url.origin}/feed" rel="self" type="application/rss+xml" />
    <description>${feedsEsc(FEEDS_SITE.DESCRIPTION)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${posts.length ? feedsIso(posts[0].date) : new Date().toISOString()}</lastBuildDate>
${items}
  </channel>
</rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=600' } });
  }
  if (path === '/sitemap.xml' || path === '/sitemap') {
    const posts = feedsMerge(await feedsFetchRemote());
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: FEEDS_SITE.SITE_URL + '/', lastmod: today, priority: '1.0' },
      { loc: FEEDS_SITE.SITE_URL + '/#/about', lastmod: today, priority: '0.4' },
      ...posts.map(p => ({ loc: FEEDS_SITE.SITE_URL + '/#/post/' + encodeURIComponent(p.slug), lastmod: p.date, priority: '0.8' }))
    ];
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${feedsEsc(u.loc)}</loc>
    <lastmod>${feedsEsc(u.lastmod)}</lastmod>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=600' } });
  }
  if (path === '/robots.txt') {
    return new Response(`User-agent: *
Allow: /

Sitemap: ${url.origin}/sitemap.xml
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
  }
  if (path === '/feed.json') {
    const posts = feedsMerge(await feedsFetchRemote());
    return new Response(JSON.stringify({
      version: 'https://jsonfeed.org/version/1.1',
      title: FEEDS_SITE.TITLE,
      home_page_url: FEEDS_SITE.SITE_URL,
      feed_url: url.origin + '/feed.json',
      description: FEEDS_SITE.DESCRIPTION,
      items: posts.map(p => ({ id: p.slug, url: FEEDS_SITE.SITE_URL + '/#/post/' + encodeURIComponent(p.slug), title: p.title, content_text: p.desc || '', date_published: feedsIso(p.date) }))
    }, null, 2), { headers: { 'Content-Type': 'application/feed+json; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=600' } });
  }
  return null;
}

/* --------------------------- 路由处理 --------------------------- */

/* =====================================================================
 * 点赞 / 收藏（与评论同存 issue comments，kind 区分）
 * ---------------------------------------------------------------------
 * 设计：
 *   - 一篇文章的点赞 / 收藏也存到 issue comments 里，每条评论首行 JSON 头
 *     {kind:'like'|'collect'|'unlike'|'uncollect', user:'xxx', at:ts}
 *   - 同一用户对同一篇文章「再点一次 = 取消」：写一条墓碑评论，
 *     读的时候按 (user,article) 最新一条判定状态（像事件溯源）
 *   - 计数：拉文章列表时并发统计所有 issue 评论里的 kind，做短缓存
 * ===================================================================== */
const reactionCache = new Map();
const REACTION_TTL_MS = 30 * 1000;

async function scanReactions(env, repo, issueNumber) {
  const comments = await ghFetch(env, `/repos/${repo}/issues/${issueNumber}/comments?per_page=100`);
  const lastLikeBy = new Map();      /* user -> { at: ts, liked: bool } */
  const lastCollectBy = new Map();
  for (const c of comments) {
    const firstLine = String(c.body || '').split('\n')[0];
    let meta = null;
    try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
    if (!meta || !meta.kind) continue;
    const user = String(meta.user || '');
    if (!user) continue;
    const at = Number(meta.at) || new Date(c.created_at).getTime();
    if (meta.kind === 'like' || meta.kind === 'unlike') {
      const prev = lastLikeBy.get(user);
      if (!prev || at >= prev.at) lastLikeBy.set(user, { at, liked: meta.kind === 'like' });
    } else if (meta.kind === 'collect' || meta.kind === 'uncollect') {
      const prev = lastCollectBy.get(user);
      if (!prev || at >= prev.at) lastCollectBy.set(user, { at, liked: meta.kind === 'collect' });
    }
  }
  let likes = 0, collects = 0;
  const likedBy = [], collectedBy = [];
  for (const [u, v] of lastLikeBy) { if (v.liked) { likes += 1; likedBy.push(u); } }
  for (const [u, v] of lastCollectBy) { if (v.liked) { collects += 1; collectedBy.push(u); } }
  return { likes, likedBy, collects, collectedBy };
}

async function getReactions(env, repo, issueNumber) {
  const now = Date.now();
  const cached = reactionCache.get(issueNumber);
  if (cached && now - cached.fetchedAt < REACTION_TTL_MS) return cached.data;
  const data = await scanReactions(env, repo, issueNumber);
  reactionCache.set(issueNumber, { fetchedAt: now, data });
  return data;
}

async function fetchUserReactions(env, repo, username) {
  /* 关键修复：不再只过滤 labels=post，改为扫所有 open issue。
     原因：老 issue 或 ensureLabels 失败时，issue 可能没挂 post label，
     导致 /api/posts 返回 0、stats 永远 0。
     判定标准：有 user:xxx label 就算文章（发布时必挂），排除 users label（用户管理 issue）。 */
  const issues = await ghFetch(env, `/repos/${repo}/issues?state=open&per_page=100&sort=updated&direction=desc`);
  const articles = issues.filter(i => {
    const labels = (i.labels || []).map(l => String(l.name));
    const hasUserLabel = labels.some(n => n.startsWith('user:'));
    const isUsersMgmt = labels.indexOf('users') !== -1;
    const isResource = labels.indexOf('resource') !== -1;
    return hasUserLabel && !isUsersMgmt && !isResource;
  });
  const liked = [], collected = [];
  for (const issue of articles) {
    try {
      const r = await getReactions(env, repo, issue.number);
      if (r.likedBy.indexOf(username) !== -1) {
        liked.push({ issueNumber: issue.number, slug: 'issue-' + issue.number, title: issue.title, date: (issue.created_at || '').slice(0, 10) });
      }
      if (r.collectedBy.indexOf(username) !== -1) {
        collected.push({ issueNumber: issue.number, slug: 'issue-' + issue.number, title: issue.title, date: (issue.created_at || '').slice(0, 10) });
      }
    } catch (e) {}
  }
  return { liked, collected };
}

/* =====================================================================
 * 题目讨论区（题库每道题的留言 / 问答）
 * ---------------------------------------------------------------------
 * 题目不是 GitHub Issue，无法一题一个 issue；
 * 统一把所有题目讨论存在一个隐藏 issue（标题固定）里，
 * 每条评论首行元数据带 kind:'quiz-comment' + target:'<题目id>'，
 * 读取时按 target 过滤，和文章评论互不干扰。
 * ===================================================================== */
const QUIZ_ISSUE_TITLE = '[QUIZ] Discussion';

async function findQuizIssue(env, repo) {
  const issues = await ghFetch(env, `/repos/${repo}/issues?state=all&per_page=100&sort=created&direction=asc`);
  return issues.find(i => i.title === QUIZ_ISSUE_TITLE) || null;
}

async function ensureQuizIssue(env, repo) {
  const existed = await findQuizIssue(env, repo);
  if (existed) {
    if (existed.state === 'closed') {
      await ghFetch(env, `/repos/${repo}/issues/${existed.number}`, {
        method: 'PATCH', body: JSON.stringify({ state: 'open' })
      });
    }
    return existed.number;
  }
  const created = await ghFetch(env, `/repos/${repo}/issues`, {
    method: 'POST',
    body: JSON.stringify({
      title: QUIZ_ISSUE_TITLE,
      body: '题库每道题的讨论与问答统一存放在这里（由站点自动创建，请勿手动删除）。'
    })
  });
  return created.number;
}

/* 分页拉取某个 issue 的全部评论（GitHub 单页上限 100） */
async function fetchAllIssueComments(env, repo, issueNumber, maxPages = 6) {
  const out = [];
  for (let page = 1; page <= maxPages; page++) {
    const list = await ghFetch(env, `/repos/${repo}/issues/${issueNumber}/comments?per_page=100&page=${page}`);
    if (!Array.isArray(list) || list.length === 0) break;
    out.push(...list);
    if (list.length < 100) break;
  }
  return out;
}

/* 统一把 GitHub 评论解析成前端使用的结构（评论 / 题目讨论通用） */
function parseCommentRecord(c) {
  const firstLine = String(c.body || '').split('\n')[0];
  let meta = null;
  try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
  if (!meta) return null;
  if (meta.kind === 'deleted') return null;
  if (meta.kind !== 'comment' && meta.kind !== 'quiz-comment') return null;
  const text = String(c.body || '').slice(firstLine.length).replace(/^\n+/, '').trim();
  return {
    id: c.id,
    user: meta.user || '匿名',
    text: text,
    images: Array.isArray(meta.images) ? meta.images : [],
    at: meta.at || new Date(c.created_at).getTime(),
    createdAt: c.created_at,
    parentId: meta.parentId ? String(meta.parentId) : null,
    kind: meta.kind,
    target: meta.target || null,
    note: safeNote(meta.note)
  };
}

/* 校验关联笔记：只接受 { slug, title }，长度硬截断防止刷库 */
function safeNote(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const slug = String(raw.slug == null ? '' : raw.slug).trim().slice(0, 120);
  if (!slug) return null;
  const title = String(raw.title == null ? '' : raw.title).trim().slice(0, 80);
  return { slug: slug, title: title || slug };
}

/* 某个 issue 内是否存在 parentId 指向 commentId 的回复 */
function hasChildReplies(comments, commentId) {
  return comments.some(c => {
    const meta = parseCommentRecord(c);
    return meta && meta.parentId === String(commentId);
  });
}

/* =====================================================================
 * 学习圈动态（用户分享每日学习记录）
 * ---------------------------------------------------------------------
 * 同样存在一个隐藏 issue 里，每条动态首行元数据 kind:'feed'，
 * 读取时过滤，不进入文章列表 / 后台评论统计。
 * ===================================================================== */
const FEED_ISSUE_TITLE = '[FEED] Study Circle';

async function findFeedIssue(env, repo) {
  const issues = await ghFetch(env, `/repos/${repo}/issues?state=all&per_page=100&sort=created&direction=asc`);
  return issues.find(i => i.title === FEED_ISSUE_TITLE) || null;
}

async function ensureFeedIssue(env, repo) {
  const existed = await findFeedIssue(env, repo);
  if (existed) {
    if (existed.state === 'closed') {
      await ghFetch(env, `/repos/${repo}/issues/${existed.number}`, {
        method: 'PATCH', body: JSON.stringify({ state: 'open' })
      });
    }
    return existed.number;
  }
  const created = await ghFetch(env, `/repos/${repo}/issues`, {
    method: 'POST',
    body: JSON.stringify({
      title: FEED_ISSUE_TITLE,
      body: '学习圈动态统一存放在这里（由站点自动创建，请勿手动删除）。'
    })
  });
  return created.number;
}

/* =====================================================================
 * 相关笔记（每篇笔记手动挑选「相关笔记」）
 * ---------------------------------------------------------------------
 * 同样复用隐藏 issue 的 comments：
 *   每条记录首行元数据 {kind:'related', slug:'<目标笔记>', list:[{slug,title}]}
 *   GET  取该 slug 最新一条 → 覆盖式保存语义（POST 直接追加新版本）
 * ===================================================================== */
const RELATED_ISSUE_TITLE = '[RELATED] Note Relations';

async function findRelatedIssue(env, repo) {
  const issues = await ghFetch(env, `/repos/${repo}/issues?state=all&per_page=100&sort=created&direction=asc`);
  return issues.find(i => i.title === RELATED_ISSUE_TITLE) || null;
}

async function ensureRelatedIssue(env, repo) {
  const existed = await findRelatedIssue(env, repo);
  if (existed) {
    if (existed.state === 'closed') {
      await ghFetch(env, `/repos/${repo}/issues/${existed.number}`, {
        method: 'PATCH', body: JSON.stringify({ state: 'open' })
      });
    }
    return existed.number;
  }
  const created = await ghFetch(env, `/repos/${repo}/issues`, {
    method: 'POST',
    body: JSON.stringify({
      title: RELATED_ISSUE_TITLE,
      body: '笔记之间的相关关系统一存放在这里（由站点自动创建，请勿手动删除）。'
    })
  });
  return created.number;
}

async function readRelated(env, repo, slug) {
  const issue = await findRelatedIssue(env, repo);
  if (!issue) return [];
  const all = await fetchAllIssueComments(env, repo, issue.number);
  const hits = all.map(c => {
    const firstLine = String(c.body || '').split('\n')[0];
    let meta = null;
    try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
    if (!meta || meta.kind !== 'related' || String(meta.slug || '') !== slug) return null;
    return { at: meta.at || new Date(c.created_at).getTime(), list: Array.isArray(meta.list) ? meta.list : [] };
  }).filter(Boolean).sort((a, b) => a.at - b.at);
  const latest = hits[hits.length - 1];
  if (!latest) return [];
  return latest.list.map(safeNote).filter(Boolean).slice(0, 8);
}

/* 统计整个仓库内全部点赞数 / 收藏数（admin/stats 用） */
async function aggregateReactions(env, repo, issueNumber) {
  /* 传了 issueNumber → 只处理单篇；不传 → 扫所有 open issue（给 stats 用） */
  let targets;
  if (issueNumber) {
    targets = [issueNumber];
  } else {
    const issues = await ghFetch(env, `/repos/${repo}/issues?state=open&per_page=100`);
    targets = issues.filter(i => {
      const labels = (i.labels || []).map(l => String(l.name));
      const hasUserLabel = labels.some(n => n.startsWith('user:'));
      const isUsersMgmt = labels.indexOf('users') !== -1;
      const isResource = labels.indexOf('resource') !== -1;
      return hasUserLabel && !isUsersMgmt && !isResource;
    }).map(i => i.number);
  }
  let totalLikes = 0, totalCollects = 0, likedBy = [], collectedBy = [];
  for (const num of targets) {
    try {
      const r = await getReactions(env, repo, num);
      totalLikes += r.likes;
      totalCollects += r.collects;
      /* getReactions 已返回 likedBy/collectedBy 列表（单篇才有，批量时拿不到） */
      if (r.likedBy) likedBy = likedBy.concat(r.likedBy);
      if (r.collectedBy) collectedBy = collectedBy.concat(r.collectedBy);
    } catch (e) {}
  }
  /* 单 issue 场景返回明细列表；批量场景只返回总数（保持 stats 兼容） */
  if (issueNumber) return { likes: totalLikes, collects: totalCollects, likedBy, collectedBy };
  return { totalLikes, totalCollects };
}

export default {
  async fetch(request, env) {
    /* 让 json()/error() 能隐式拿到当前请求的 Origin，
       不必把 request 透传到 50 处调用点 */
    _currentRequest = request;
    SESSION_SECRET_PLACEHOLDER = env.SESSION_SECRET || 'dev-secret';

    /* ---- RSS / Sitemap / robots（公开 GET 路由，优先于所有 API） ---- */
    if (request.method === 'GET') {
      try {
        const feedsResp = await feedsRouter(request);
        if (feedsResp) return feedsResp;
      } catch (e) { /* 失败则走原 API 逻辑，不影响主功能 */ }
    }


    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const repo = `${env.REPO_OWNER}/${env.REPO_NAME}`;
    const ip = clientIp(request);

    try {
      /* ---- /api/config（公开 GET，前端拉取分类/科目/题库元数据） ----
         数据驱动核心：新增科目/分类只需改上面的 CONFIG，前端自动读取 */
      if (path === '/api/config' && request.method === 'GET') {
        return json(CONFIG);
      }

      /* ---- 注册（保留 IP 限流） ---- */
      if (path === '/api/register' && request.method === 'POST') {
        const limit = rateLimit(`auth:${ip}`, 60 * 1000, LIMITS.authPerMin);
        if (!limit.ok) return error(`操作太频繁，请 ${limit.retryAfter} 秒后再试`, 429);

        const body = await request.json();
        const rawUsername = String((body && body.username) || '').trim();
        const password = String((body && body.password) || '');
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawUsername);
        /* 邮箱统一小写，避免同一邮箱大小写不同被当成两个账号 */
        const username = isEmail ? rawUsername.toLowerCase() : rawUsername;
        if (!username || username.length > 64) {
          return error('请输入 2-24 位昵称或有效邮箱');
        }
        if (!isEmail && !/^[\w\u4e00-\u9fa5]{2,24}$/.test(username)) {
          return error('请输入 2-24 位中英文/数字昵称，或有效邮箱');
        }
        /* GitHub label 名上限 50 字符，user:<email> 需留出 5 字符前缀 */
        if (isEmail && username.length > 45) {
          return error('邮箱过长，请使用 45 个字符以内的邮箱');
        }
        if (password.length < 6) return error('密码至少 6 位');

        /* 用一个特殊 Issue 当"用户表"：标题 = user:<name>，body = salt:hash */
        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        if (users.some(i => i.title === `user:${username}`)) return error('该昵称或邮箱已被占用', 409);

        const salt = crypto.randomUUID();
        const hash = await hashPassword(password, salt);
        /* 注册时用到 `users` label，先确保它存在，否则 issue 创建后挂不上 label */
        await ensureLabels(env, repo, ['users']);
        await ghFetch(env, `/repos/${repo}/issues`, {
          method: 'POST',
          body: JSON.stringify({
            title: `user:${username}`,
            body: `salt:${salt}\nhash:${hash}`,
            labels: ['users']
          })
        });
        return json({ token: await signSession(username), username, role: isAdminUsername(env, username) ? 'admin' : 'user' });
      }

      /* ---- 登录（保留 IP 限流，防暴力猜密码） ---- */
      if (path === '/api/login' && request.method === 'POST') {
        const limit = rateLimit(`auth:${ip}`, 60 * 1000, LIMITS.authPerMin);
        if (!limit.ok) return error(`操作太频繁，请 ${limit.retryAfter} 秒后再试`, 429);

        const body = await request.json();
        const rawUsername = String((body && body.username) || '').trim();
        /* 登录同样支持邮箱：邮箱统一小写后再查用户表 */
        const username = rawUsername.indexOf('@') !== -1 ? rawUsername.toLowerCase() : rawUsername;
        const password = String((body && body.password) || '');
        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        const me = users.find(i => i.title === `user:${username}`);
        if (!me) return error('昵称/邮箱或密码错误', 401);
        const m = /salt:(.*)\nhash:(.*)/.exec(me.body || '');
        if (!m) return error('账号数据异常', 500);
        const hash = await hashPassword(password, m[1]);
        if (hash !== m[2]) return error('昵称/邮箱或密码错误', 401);
        return json({ token: await signSession(username), username, role: isAdminUsername(env, username) ? 'admin' : 'user' });
      }

      /* ---- 鉴权中间件 ---- */
      const auth = request.headers.get('Authorization') || '';
      const currentUser = await verifySession(auth.replace(/^Bearer\s+/i, ''));

      /* ---- GET /api/me/profile —— 读取当前用户资料（跨设备同步） ---- */
      if (path === '/api/me/profile' && request.method === 'GET') {
        if (!currentUser) return error('需要登录', 401);
        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        const me = users.find(i => i.title === `user:${currentUser}`);
        if (!me) return error('账号不存在', 404);
        // 从 body 里找 profile: 行，格式 profile:{...}
        let profile = {};
        const body = me.body || '';
        const pm = /(?:^|\n)profile:(\{[\s\S]*?\})(?=\n|$)/.exec(body);
        if (pm) {
          try { profile = JSON.parse(pm[1]); } catch (e) { profile = {}; }
        }
        return json({
          username: currentUser,
          email: currentUser,  // 注册时用 username 作为登录账号
          profile: {
            gender: profile.gender || '',
            targetSchool: profile.targetSchool || '',
            targetMajor: profile.targetMajor || '',
            targetYear: profile.targetYear || '',
            avatarUrl: profile.avatarUrl || '',
            preference: profile.preference || '',
            readProgress: profile.readProgress || '',
            interests: profile.interests || ''
          }
        });
      }

      /* ---- PUT /api/me/profile —— 更新当前用户资料（复用 user issue body） ---- */
      if (path === '/api/me/profile' && request.method === 'PUT') {
        if (!currentUser) return error('需要登录', 401);
        const limit = rateLimit(`profile:${currentUser}`, 60 * 1000, 30);  // 每分钟最多 30 次改资料
        if (!limit.ok) return error(`操作太频繁，请 ${limit.retryAfter} 秒后再试`, 429);

        const raw = await request.json();
        // 只允许白名单字段，且做长度校验，防止乱塞
        const allowed = { gender: 32, targetSchool: 64, targetMajor: 64, targetYear: 8, preference: 256, avatarUrl: 400000, readProgress: 12000, interests: 200 };
        const cleaned = {};
        for (const k in allowed) {
          const v = raw[k];
          if (v === undefined || v === null) continue;
          cleaned[k] = String(v).slice(0, allowed[k]);
        }
        // avatarUrl 额外校验：如果是 dataURL，限制到 200KB（base64 约 26 万字符）
        if (cleaned.avatarUrl) {
          if (cleaned.avatarUrl.length > 260000) return error('头像过大，请压缩后再上传', 413);
          if (!cleaned.avatarUrl.startsWith('data:image/') && !cleaned.avatarUrl.startsWith('https://')) {
            return error('头像格式不合法', 400);
          }
        }

        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        const me = users.find(i => i.title === `user:${currentUser}`);
        if (!me) return error('账号不存在', 404);

        // 部分字段更新必须与云端旧资料合并，不能再替换整份 profile。
        const existingProfile = extractLine(me.body, 'profile') || {};
        const mergedProfile = Object.assign({}, existingProfile, cleaned);
        let newBody = upsertLine(me.body || '', 'profile', mergedProfile);

        await ghFetch(env, `/repos/${repo}/issues/${me.number}`, {
          method: 'PATCH',
          body: JSON.stringify({ body: newBody.trim() })
        });
        return json({ ok: true, profile: mergedProfile });
      }

      /* ------------- 用户通用状态存储 —— quizState / readCounts 等 -------------
         复用 user issue body，格式：
           profile:{...}
           quizState:{wrong:{...}, stats:{...}}
           readCounts:{slug1:3, slug2:1}
         一行一个 JSON 对象。正则统一替换/追加。 */

      function extractLine(body, key) {
        const re = new RegExp(`(?:^|\\n)${key}:(\\{[\\s\\S]*?\\})(?=\\n|$)`);
        const m = re.exec(body || '');
        if (!m) return null;
        try { return JSON.parse(m[1]); } catch (e) { return null; }
      }
      function upsertLine(body, key, jsonObj) {
        const line = key + ':' + JSON.stringify(jsonObj);
        const re = new RegExp(`(?:^|\\n)${key}:\\{[\\s\\S]*?\\}(?=\\n|$)`);
        if (re.test(body || '')) {
          return body.replace(re, '\n' + line);
        } else {
          return (body || '').replace(/\n?$/, '\n' + line);
        }
      }
      async function loadUserState(user, limitKey) {
        const limit = rateLimit(`${limitKey}:${user}`, 60 * 1000, 60);
        if (!limit.ok) return { err: `操作太频繁，请 ${limit.retryAfter} 秒后再试`, status: 429 };
        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        const me = users.find(i => i.title === `user:${user}`);
        if (!me) return { err: '账号不存在', status: 404 };
        return { me };
      }

      function quizClone(v) {
        try { return JSON.parse(JSON.stringify(v || {})); } catch (e) { return {}; }
      }
      function normalizeQuizState(state) {
        state = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
        const wrong = state.wrong && typeof state.wrong === 'object' && !Array.isArray(state.wrong) ? state.wrong : {};
        const wrongRemoved = state.wrongRemoved && typeof state.wrongRemoved === 'object' && !Array.isArray(state.wrongRemoved) ? state.wrongRemoved : {};
        const stats = state.stats && typeof state.stats === 'object' && !Array.isArray(state.stats) ? state.stats : {};
        stats.done = Math.max(0, Number(stats.done) || 0);
        stats.correct = Math.max(0, Number(stats.correct) || 0);
        stats.banks = stats.banks && typeof stats.banks === 'object' && !Array.isArray(stats.banks) ? stats.banks : {};
        stats.chapters = stats.chapters && typeof stats.chapters === 'object' && !Array.isArray(stats.chapters) ? stats.chapters : {};
        stats.reviewDays = stats.reviewDays && typeof stats.reviewDays === 'object' && !Array.isArray(stats.reviewDays) ? stats.reviewDays : {};
        const resume = state.resume && typeof state.resume === 'object' && !Array.isArray(state.resume) ? state.resume : null;
        return { wrong, wrongRemoved, stats, resume };
      }
      function quizWrongTime(entry) {
        const review = entry && entry.review || {};
        return Math.max(Number(entry && entry.updatedAt) || 0, Number(review.lastAt) || 0, Number(entry && entry.at) || 0);
      }
      function mergeQuizNumberMap(a, b, fields) {
        const out = quizClone(a);
        for (const k of Object.keys(b || {})) {
          out[k] = Object.assign({}, out[k] && typeof out[k] === 'object' ? out[k] : {}, b[k] || {});
          for (const f of fields) out[k][f] = Math.max(Number(out[k][f]) || 0, Number(b[k] && b[k][f]) || 0);
        }
        return out;
      }
      function mergeQuizStats(a, b) {
        a = a || {}; b = b || {};
        const out = Object.assign(quizClone(a), quizClone(b));
        out.done = Math.max(Number(a.done) || 0, Number(b.done) || 0);
        out.correct = Math.max(Number(a.correct) || 0, Number(b.correct) || 0);
        out.banks = mergeQuizNumberMap(a.banks, b.banks, ['done', 'correct']);
        out.chapters = mergeQuizNumberMap(a.chapters, b.chapters, ['d', 'c', 'w']);
        out.reviewDays = {};
        for (const d of new Set([...Object.keys(a.reviewDays || {}), ...Object.keys(b.reviewDays || {})])) {
          out.reviewDays[d] = Math.max(Number(a.reviewDays && a.reviewDays[d]) || 0, Number(b.reviewDays && b.reviewDays[d]) || 0);
        }
        return out;
      }
      function mergeQuizState(local, remote) {
        const A = normalizeQuizState(quizClone(local));
        const B = normalizeQuizState(quizClone(remote));
        const removed = {};
        for (const qid of new Set([...Object.keys(A.wrongRemoved), ...Object.keys(B.wrongRemoved)])) {
          removed[qid] = Math.max(Number(A.wrongRemoved[qid]) || 0, Number(B.wrongRemoved[qid]) || 0);
        }
        const wrong = {};
        for (const qid of new Set([...Object.keys(A.wrong), ...Object.keys(B.wrong)])) {
          const a = A.wrong[qid], b = B.wrong[qid];
          const picked = !a ? b : (!b ? a : (quizWrongTime(b) >= quizWrongTime(a) ? b : a));
          if (!picked || ((Number(removed[qid]) || 0) > 0 && (Number(removed[qid]) || 0) >= quizWrongTime(picked))) continue;
          wrong[qid] = quizClone(picked);
        }
        let resume = A.resume;
        if (B.resume && (!resume || (Number(B.resume.at) || 0) >= (Number(resume.at) || 0))) resume = B.resume;
        return normalizeQuizState({
          wrong,
          wrongRemoved: removed,
          stats: mergeQuizStats(A.stats, B.stats),
          resume: resume ? quizClone(resume) : null
        });
      }

      /* ---- GET /api/me/quiz-state —— 错题本 + 学习统计 ---- */
      if (path === '/api/me/quiz-state' && request.method === 'GET') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'quiz-state-r');
        if (r.err) return error(r.err, r.status);
        const state = normalizeQuizState(extractLine(r.me.body, 'quizState') || {});
        return json(state);
      }
      /* ---- PUT /api/me/quiz-state —— 合并错题、统计和刷题位置 ---- */
      if (path === '/api/me/quiz-state' && request.method === 'PUT') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'quiz-state-w');
        if (r.err) return error(r.err, r.status);
        const raw = await request.json();
        if (!raw || typeof raw !== 'object') return error('请求体必须是对象', 400);
        // 做体积保护：错题本上限 500KB（防止把整个题库塞上来）
        if (JSON.stringify(raw).length > 500000) return error('状态过大，请稍后重试', 413);
        const incoming = normalizeQuizState(raw);
        const existing = normalizeQuizState(extractLine(r.me.body, 'quizState') || {});
        const merged = mergeQuizState(existing, incoming);
        if (JSON.stringify(merged).length > 500000) return error('合并后状态过大，请清理错题', 413);
        const newBody = upsertLine(r.me.body, 'quizState', merged);
        await ghFetch(env, `/repos/${repo}/issues/${r.me.number}`, {
          method: 'PATCH', body: JSON.stringify({ body: newBody.trim() })
        });
        return json({ ok: true, merged });
      }

      /* ---- GET /api/me/read-counts —— 文章阅读计数 ---- */
      if (path === '/api/me/read-counts' && request.method === 'GET') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'read-counts-r');
        if (r.err) return error(r.err, r.status);
        const rc = extractLine(r.me.body, 'readCounts') || {};
        return json(rc);
      }
      /* ---- PUT /api/me/read-counts —— 增量合并（前端每次 +1，发当前全量上来，后端 merge 取 max） ---- */
      if (path === '/api/me/read-counts' && request.method === 'PUT') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'read-counts-w');
        if (r.err) return error(r.err, r.status);
        const raw = await request.json();
        if (!raw || typeof raw !== 'object') return error('请求体必须是对象', 400);
        if (JSON.stringify(raw).length > 100000) return error('计数过大', 413);
        const existing = extractLine(r.me.body, 'readCounts') || {};
        const merged = {};
        for (const k of new Set([...Object.keys(existing), ...Object.keys(raw)])) {
          merged[k] = Math.max(Number(existing[k]) || 0, Number(raw[k]) || 0);
        }
        const newBody = upsertLine(r.me.body, 'readCounts', merged);
        await ghFetch(env, `/repos/${repo}/issues/${r.me.number}`, {
          method: 'PATCH', body: JSON.stringify({ body: newBody.trim() })
        });
        return json({ ok: true, merged });
      }

      /* ---- 通用用户状态（打卡 / 通知 / 回收站 / 点赞 / 批注 / 每关词数） ----
         存为 kvState:{ "<key>": {v:<值>, t:<时间戳>} }
         按 key 的时间戳做“新者胜”，保证多设备合并时谁后改谁生效。 */
      const KV_BASE_KEYS = ['fn-progress-days', 'fn-notify', 'fn-trash', 'fn-feed-likes', 'fn-vocab-prefs', 'fn-vocab-familiar', 'fn-temp'];
      function sanitizeKvState(obj) {
        const out = {};
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
        for (const key of Object.keys(obj)) {
          const base = KV_BASE_KEYS.indexOf(key) !== -1;
          const anno = key.indexOf('fn-anno:') === 0 && key.length <= 140;
          const vocabPref = /^fn-vocab-prefs:[A-Za-z0-9_-]{1,40}$/.test(key);
          if (!base && !anno && !vocabPref) continue;
          const item = obj[key];
          if (!item || typeof item !== 'object') continue;
          if (item.v === undefined || item.v === null) continue;
          let serialized;
          try { serialized = JSON.stringify(item.v); } catch (e) { continue; }
          if (serialized.length > 9000) continue;
          out[key] = { v: item.v, t: Math.max(0, Math.floor(Number(item.t) || 0)) };
        }
        return out;
      }
      function mergeKvValue(key, incoming, existing) {
        if (!existing) return incoming;
        const t = Math.max(incoming.t || 0, existing.t || 0);
        if (key === 'fn-progress-days' && incoming.v && existing.v && typeof incoming.v === 'object' && typeof existing.v === 'object') {
          const v = Object.assign({}, existing.v, incoming.v);
          for (const day of new Set([...Object.keys(incoming.v), ...Object.keys(existing.v)])) {
            if (typeof incoming.v[day] === 'number' && typeof existing.v[day] === 'number') {
              v[day] = Math.max(incoming.v[day], existing.v[day]);
            }
          }
          return { v, t };
        }
        if (key === 'fn-notify' && incoming.v && existing.v && typeof incoming.v === 'object' && typeof existing.v === 'object') {
          const v = Object.assign({}, existing.v, incoming.v);
          for (const id of Object.keys(existing.v)) {
            if (!incoming.v[id] || typeof incoming.v[id] !== 'object' || typeof existing.v[id] !== 'object') continue;
            v[id] = Object.assign({}, existing.v[id], incoming.v[id]);
            if (incoming.v[id].read || existing.v[id].read) v[id].read = true;
          }
          return { v, t };
        }
        if ((key === 'fn-temp' || key.indexOf('fn-anno:') === 0) && Array.isArray(incoming.v) && Array.isArray(existing.v)) {
          const notes = incoming.v.slice();
          const ids = new Set(notes.filter(n => n && n.id).map(n => n.id));
          for (const n of existing.v) if (n && n.id && !ids.has(n.id)) notes.push(n);
          notes.sort((a, b) => (Number(b.updatedAt) || Number(b.createdAt) || Number(b.t) || 0) -
            (Number(a.updatedAt) || Number(a.createdAt) || Number(a.t) || 0));
          return { v: notes.slice(0, 200), t };
        }
        /* 点赞、熟悉词、回收站、每关词数允许撤销：整键时间戳新者胜。 */
        return incoming.t > existing.t ? incoming : existing;
      }
      function pruneKvState(state) {
        const keys = Object.keys(state);
        let total = JSON.stringify(state).length;
        /* GitHub issue body 上限 65536 字符，这里给 kvState 留 25000 */
        if (total <= 25000) return state;
        keys.sort((a, b) => (state[a].t || 0) - (state[b].t || 0));
        for (const k of keys) {
          if (total <= 25000) break;
          delete state[k];
          total = JSON.stringify(state).length;
        }
        return state;
      }

      /* GET /api/me/kv-state —— 只返回当前登录用户自己的状态 */
      if (path === '/api/me/kv-state' && request.method === 'GET') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'kv-state-r');
        if (r.err) return error(r.err, r.status);
        const state = sanitizeKvState(extractLine(r.me.body, 'kvState') || {});
        return json({ keys: state });
      }
      /* PUT /api/me/kv-state —— 按 key 时间戳合并，前端只推自己改过的键 */
      if (path === '/api/me/kv-state' && request.method === 'PUT') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'kv-state-w');
        if (r.err) return error(r.err, r.status);
        const raw = await request.json();
        if (!raw || typeof raw !== 'object') return error('请求体必须是对象', 400);
        if (JSON.stringify(raw).length > 80000) return error('同步数据过大', 413);
        const incoming = sanitizeKvState(raw.keys || raw);
        const merged = sanitizeKvState(extractLine(r.me.body, 'kvState') || {});
        let hasSplitVocabPref = false;
        for (const k of Object.keys(incoming)) {
          if (/^fn-vocab-prefs:/.test(k)) hasSplitVocabPref = true;
          merged[k] = mergeKvValue(k, incoming[k], merged[k]);
        }
        /* 旧整对象完成拆分后移除，避免它再次覆盖独立 Deck 设置。 */
        if (hasSplitVocabPref) delete merged['fn-vocab-prefs'];
        pruneKvState(merged);
        const newBody = upsertLine(r.me.body, 'kvState', merged);
        await ghFetch(env, `/repos/${repo}/issues/${r.me.number}`, {
          method: 'PATCH', body: JSON.stringify({ body: newBody.trim() })
        });
        return json({ ok: true, keys: merged });
      }

      /* ---- 背单词闯关进度 ---- */
      const VOCAB_DECKS = ['cet4', 'cet6', 'kaoyan'];
      function sanitizeVocabState(obj) {
        const out = {};
        if (!obj || typeof obj !== 'object') return out;
        for (const d of VOCAB_DECKS) {
          const p = obj[d];
          if (!p || typeof p !== 'object') continue;
          /* 新字段 mastered（已掌握词数）；兼容旧字段 cleared（通关关数 × 10 词） */
          let mastered = Number(p.mastered);
          if (!Number.isFinite(mastered)) mastered = (Number(p.cleared) || 0) * 10;
          mastered = Math.max(0, Math.min(20000, Math.floor(mastered)));
          const stars = {};
          if (p.stars && typeof p.stars === 'object') {
            for (const k of Object.keys(p.stars)) {
              const key = k.indexOf(':') !== -1 ? k : ('10:' + k);
              const s = Math.floor(Number(p.stars[k]) || 0);
              if (!/^\d{1,3}:\d{1,4}$/.test(key)) continue;
              if (s <= 0) continue;
              stars[key] = Math.min(3, s);
            }
          }
          out[d] = { mastered, stars, round: Number(p.round) === 2 ? 2 : 1 };
        }
        return out;
      }
      function mergeVocabState(a, b) {
        const out = {};
        for (const d of VOCAB_DECKS) {
          const A = (a && a[d]) || null;
          const B = (b && b[d]) || null;
          if (!A && !B) continue;
          const mastered = Math.max((A && A.mastered) || 0, (B && B.mastered) || 0);
          const stars = {};
          const sa = (A && A.stars) || {};
          const sb = (B && B.stars) || {};
          for (const k of new Set([...Object.keys(sa), ...Object.keys(sb)])) {
            const s = Math.max(Number(sa[k]) || 0, Number(sb[k]) || 0);
            if (s > 0) stars[k] = Math.min(3, s);
          }
          const round = Math.max((A && A.round) || 1, (B && B.round) || 1) === 2 ? 2 : 1;
          out[d] = { mastered: Math.min(20000, mastered), stars, round };
        }
        return out;
      }

      /* GET /api/me/vocab-state —— 只返回当前登录用户自己的闯关进度 */
      if (path === '/api/me/vocab-state' && request.method === 'GET') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'vocab-state-r');
        if (r.err) return error(r.err, r.status);
        const state = sanitizeVocabState(extractLine(r.me.body, 'vocabState') || {});
        return json(state);
      }
      /* PUT /api/me/vocab-state —— 与云端取 max 合并，避免多设备互相覆盖 */
      if (path === '/api/me/vocab-state' && request.method === 'PUT') {
        if (!currentUser) return error('需要登录', 401);
        const r = await loadUserState(currentUser, 'vocab-state-w');
        if (r.err) return error(r.err, r.status);
        const raw = await request.json();
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return error('请求体必须是对象', 400);
        if (JSON.stringify(raw).length > 200000) return error('进度数据过大', 413);
        const incoming = sanitizeVocabState(raw);
        const existing = sanitizeVocabState(extractLine(r.me.body, 'vocabState') || {});
        const merged = mergeVocabState(existing, incoming);
        const newBody = upsertLine(r.me.body, 'vocabState', merged);
        await ghFetch(env, `/repos/${repo}/issues/${r.me.number}`, {
          method: 'PATCH', body: JSON.stringify({ body: newBody.trim() })
        });
        return json({ ok: true, merged });
      }

      /* ---- 文章列表 ---- */
      if (path === '/api/posts' && request.method === 'GET') {
        /* 关键修复：扫所有 open issue，靠 user: label 判定文章。
           原因：老 issue 可能没挂 post label，导致列表为空。 */
        const allIssues = await ghFetch(env, `/repos/${repo}/issues?state=open&per_page=100&sort=updated&direction=desc`);
        const issues = allIssues.filter(i => {
          const labels = (i.labels || []).map(l => String(l.name));
          const hasUserLabel = labels.some(n => n.startsWith('user:'));
          const isUsersMgmt = labels.indexOf('users') !== -1;
          const isResource = labels.indexOf('resource') !== -1;
          return hasUserLabel && !isUsersMgmt && !isResource;
        });
        /* 给每篇文章并发拉一次 reactions 计数；扫描失败时兜底 0，不让一篇文章的反应数据拖垮整个列表 */
        const posts = await Promise.all(issues.map(async (i) => {
          const labels = (i.labels || []).map(l => String(l.name));
          const authorLabel = labels.find(n => n.startsWith('user:'));
          const majorLabel = labels.find(n => n.startsWith('major:'));
          const tagLabels = labels.filter(n => n.startsWith('tag:')).map(n => n.slice(4));
          const category = labels.find(n => n !== 'post' && !n.startsWith('user:') && !n.startsWith('major:') && !n.startsWith('tag:')) || '原创';
          let likes = 0, collects = 0, liked = false, collected = false;
          try {
            const r = await getReactions(env, repo, i.number);
            likes = r.likes;
            collects = r.collects;
            liked = currentUser ? r.likedBy.indexOf(currentUser) !== -1 : false;
            collected = currentUser ? r.collectedBy.indexOf(currentUser) !== -1 : false;
          } catch (e) {}
          return {
            slug: 'issue-' + i.number,
            issueNumber: i.number,
            title: i.title,
            desc: (i.body || '').replace(/<[^>]+>/g, ' ').slice(0, 90),
            content: i.body || '',
            category: category,
            major: majorLabel ? majorLabel.slice(6) : '编程语言',
            tags: tagLabels.length ? tagLabels : [category],
            date: i.created_at.slice(0, 10),
            updatedAt: new Date(i.updated_at).getTime(),
            minutes: Math.max(1, Math.round((i.body || '').length / 320)),
            author: authorLabel ? authorLabel.slice(5) : '未知',
            isUserPost: true,
            isMine: currentUser && authorLabel === `user:${currentUser}`,
            likes: likes,
            collects: collects,
            liked: liked,
            collected: collected
          };
        }));
        return json({ posts, me: currentUser });
      }

      /* ====================================================================
       * 资料共享区 API
       * ==================================================================== */

      /* ---- 资料列表（公开，所有访客可查看） ---- */
      if (path === '/api/resources' && request.method === 'GET') {
        const issues = await ghFetch(env, `/repos/${repo}/issues?state=open&labels=resource&per_page=100&sort=created&direction=desc`);
        const items = (issues || []).map(i => {
          const meta = parseResourceBody(i.body);
          if (!meta) return null;
          const labels = (i.labels || []).map(l => String(l.name));
          const authorLabel = labels.find(n => n.startsWith('user:'));
          return {
            number: i.number,
            cat: meta.cat,
            type: meta.type,
            title: meta.title,
            desc: meta.desc || '',
            url: meta.url || '',
            path: meta.path || '',
            filename: meta.filename || '',
            size: meta.size || 0,
            lang: meta.lang || '',
            /* 代码片段直接返回正文，前端用 <pre> 展示；文件与链接不返回二进制 */
            content: meta.type === 'code' ? String(meta.content || '').slice(0, RESOURCE_MAX_CODE) : '',
            author: meta.user || (authorLabel ? authorLabel.slice(5) : '未知'),
            isMine: !!currentUser && meta.user === currentUser,
            at: meta.at || i.created_at
          };
        }).filter(Boolean);
        return json({ items });
      }

      /* ---- 上传 / 贴链接 / 代码片段（需登录） ---- */
      if (path === '/api/resources' && request.method === 'POST') {
        /* 游客也能上传 — 但 author 会标注为 "游客"；登录用户 author = 昵称 */
        const author = currentUser || '游客';
        if (!currentUser) {
          const rlimit = rateLimit(`resource-guest:${ip}`, 60 * 1000, 3);
          if (!rlimit.ok) return error(`游客上传较频繁，请 ${rlimit.retryAfter} 秒后再试`, 429);
        } else {
          const rlimit = rateLimit(`resource:${ip}`, 60 * 1000, LIMITS.writePerMin);
          if (!rlimit.ok) return error(`操作太频繁，请 ${rlimit.retryAfter} 秒后再试`, 429);
        }

        const body = await request.json().catch(() => ({}));
        const cat = String(body.cat || '');
        if (RESOURCE_CATS.indexOf(cat) === -1) return error('资料分类不正确');
        const type = String(body.type || '');
        if (['file', 'link', 'code'].indexOf(type) === -1) return error('资料类型不正确');
        const title = String(body.title || '').trim().slice(0, 120);
        if (!title) return error('标题不能为空');
        const desc = String(body.desc || '').trim().slice(0, 300);

        const meta = { v: 1, cat, type, title, desc, user: author, at: Date.now() };

        if (type === 'link') {
          const u = String(body.url || '').trim();
          if (!/^https?:\/\/[^\s]+$/i.test(u)) return error('请输入以 http(s):// 开头的有效链接');
          meta.url = u.slice(0, 1000);
        } else if (type === 'code') {
          const content = String(body.content || '');
          if (!content.trim()) return error('代码内容不能为空');
          if (content.length > RESOURCE_MAX_CODE) return error(`代码片段过长（上限 ${RESOURCE_MAX_CODE} 字符）`);
          meta.content = content;
          /* 语言标识只保留安全字符，避免注入 */
          meta.lang = String(body.lang || '').trim().slice(0, 24).replace(/[^\w+#.-]/g, '');
        } else {
          const filename = safeResourceName(body.filename);
          const ext = resourceExt(filename);
          if (!ext || RESOURCE_EXT[cat].indexOf(ext) === -1) {
            return error('文件扩展名不符合所选分类');
          }
          const b64 = String(body.fileBase64 || '').replace(/^data:[^;]*;base64,/, '');
          if (!b64) return error('文件内容为空');
          const size = Math.floor(b64.replace(/=+$/, '').length * 3 / 4);
          if (size > RESOURCE_MAX_FILE) return error('文件过大（上限 10MB）');

          /* 写入仓库 resources/ 目录（目录不存在时 Contents API 会自动创建） */
          const key = `resources/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${filename}`;
          const encodedPath = key.split('/').map(encodeURIComponent).join('/');
          await ghFetch(env, `/repos/${repo}/contents/${encodedPath}`, {
            method: 'PUT',
            body: JSON.stringify({ message: `resource: ${title}`, content: b64 })
          });
          meta.filename = filename;
          meta.size = size;
          meta.path = key;
          meta.mime = String(body.mime || '').slice(0, 100);
        }

        const labels = ['resource', `res-cat:${cat}`, `user:${author}`];
        await ensureLabels(env, repo, labels);
        const issue = await ghFetch(env, `/repos/${repo}/issues`, {
          method: 'POST',
          body: JSON.stringify({ title, body: JSON.stringify(meta), labels })
        });
        return json({ ok: true, number: issue.number });
      }

      /* ---- 删除资料（上传者或管理员） ---- */
      if (/^\/api\/resources\/\d+$/.test(path) && request.method === 'DELETE') {
        if (!currentUser) return error('请先登录', 401);
        const dlimit = rateLimit(`resource-del:${ip}`, 60 * 1000, LIMITS.writePerMin);
        if (!dlimit.ok) return error(`操作太频繁，请 ${dlimit.retryAfter} 秒后再试`, 429);

        const num = path.split('/').pop();
        const issue = await ghFetch(env, `/repos/${repo}/issues/${num}`);
        const labels = (issue.labels || []).map(l => String(l.name));
        if (labels.indexOf('resource') === -1) return error('该资料不存在', 404);

        const meta = parseResourceBody(issue.body);
        const authorLabel = labels.find(n => n.startsWith('user:'));
        const owner = (meta && meta.user) || (authorLabel ? authorLabel.slice(5) : '');
        if (owner !== currentUser && !isAdminUsername(env, currentUser)) {
          return error('只能删除自己分享的资料', 403);
        }

        /* 清理仓库里的文件；文件已不存在或删除失败时不阻塞 issue 关闭 */
        if (meta && meta.path && /^resources\/[^/]+$/.test(meta.path)) {
          try {
            const encodedPath = meta.path.split('/').map(encodeURIComponent).join('/');
            const info = await ghFetch(env, `/repos/${repo}/contents/${encodedPath}`);
            await ghFetch(env, `/repos/${repo}/contents/${encodedPath}`, {
              method: 'DELETE',
              body: JSON.stringify({ message: `delete resource #${num}`, sha: info.sha })
            });
          } catch (e) {}
        }

        await ghFetch(env, `/repos/${repo}/issues/${num}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: 'closed' })
        });
        return json({ ok: true });
      }

      /* ---- 文件下载代理（公开；仓库私有也能读到） ---- */
      if (path === '/api/resources/file' && request.method === 'GET') {
        const p = url.searchParams.get('p') || '';
        if (!/^resources\/[^/]+$/.test(p)) return error('文件路径不合法', 400);
        const encodedPath = p.split('/').map(encodeURIComponent).join('/');
        let fileRes;
        try {
          fileRes = await fetch(`${GITHUB_API}/repos/${repo}/contents/${encodedPath}`, {
            headers: {
              'User-Agent': 'frontend-notes-worker',
              'Authorization': 'Bearer ' + env.GITHUB_TOKEN,
              'Accept': 'application/vnd.github.raw'
            }
          });
        } catch (e) {
          return error('文件读取失败', 502);
        }
        if (!fileRes.ok) return error('文件不存在或已删除', 404);
        const ext = resourceExt(p);
        const name = encodeURIComponent(p.split('/').pop());
        const headers = {
          ...corsHeaders(request),
          'Content-Type': resourceMime(ext),
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=3600',
          'Content-Disposition': (ext === 'pdf' ? 'inline' : 'attachment') + `; filename*=UTF-8''${name}`
        };
        return new Response(await fileRes.arrayBuffer(), { headers });
      }

      /* ---- 题库自动判卷（公开接口，按题目 id 在 Worker 端匹配标准答案） ----
       * 设计要点：标准答案只存在于 Worker 端（本文件 QUIZ_ANSWERS），前端拿不到，
       * 防止用户通过 devtools 偷看答案；判卷逻辑收敛在服务端，便于统一升级题库。
       * 请求：POST /api/quiz/grade  { items: [ { qid, picked: ['B', …] }, … ] }
       * 响应：{ results: [ { qid, correct: bool }, … ] }
       */
      if (path === '/api/quiz/grade' && request.method === 'POST') {
        const glimit = rateLimit(`quiz:${ip}`, 60 * 1000, 60);
        if (!glimit.ok) return error(`判卷太频繁，请 ${glimit.retryAfter} 秒后再试`, 429);
        const body = await request.json().catch(() => ({}));
        const items = Array.isArray(body && body.items) ? body.items.slice(0, 100) : [];
        const results = items.map(it => {
          const qid = String((it && it.qid) || '');
          const ans = QUIZ_ANSWERS[qid];
          if (!ans) return { qid, correct: false, unknown: true };
          const picked = (Array.isArray(it.picked) ? it.picked : []).map(x => String(x)).sort().join(',');
          const correct = picked === ans.slice().sort().join(',');
          return { qid, correct };
        });
        return json({ results, serverTime: Date.now() });
      }

      /* ---- 版本探测（跨设备同步确认） ----
       * 返回：
       *   staticCommit = 静态网站仓库最新 commit SHA（外观/写死笔记改动即变化）
       *   postsMaxAt   = 文章库最新更新时间戳（用户发文/改文即变化）
       * 前端轮询此接口，任一字段变化即触发对应刷新。
       */
      if (path === '/api/version' && request.method === 'GET') {
        let staticCommit = '';
        /* 静态网站仓库：默认同账号下的 modularity，可用环境变量覆盖 */
        const modRepo = (env.MOD_REPO || `${env.REPO_OWNER}/modularity`).replace(/^\/+|\/+$/g, '');
        try {
          const branch = env.MOD_BRANCH || 'main';
          const ref = await ghFetch(env, `/repos/${modRepo}/commits/${branch}`);
          staticCommit = (ref.sha || '').slice(0, 10);
        } catch (e) {
          /* 仓库不可访问时返回空字符串，前端不强制刷新 */
        }
        let postsMaxAt = 0;
        try {
          const issues = await ghFetch(env, `/repos/${repo}/issues?state=open&labels=post&per_page=1&sort=updated&direction=desc`);
          if (issues && issues[0]) postsMaxAt = new Date(issues[0].updated_at).getTime();
        } catch (e) {}
        return json({ staticCommit, postsMaxAt, now: Date.now() });
      }

      /* ---- 意见箱：提交反馈（游客/登录均可，限流防刷） ---- */
      if (path === '/api/feedback' && request.method === 'POST') {
        const fmin = rateLimit(`feedback:min:${ip}`, 60 * 1000, 3);
        if (!fmin.ok) return error(`提交太频繁，请 ${fmin.retryAfter} 秒后再试`, 429);
        const fDayKey = currentUser ? `feedback-user:${currentUser}` : `feedback-ip:${ip}`;
        const fDayLimit = currentUser ? 5 : 2;
        const fday = await kvDailyLimit(env, fDayKey, fDayLimit);
        if (!fday.ok) return error(`今日反馈次数已用完（${fDayLimit}次/天），明天再来吧`, 429);

        let fb;
        try { fb = await request.json(); } catch (e) { return error('请求体不是合法 JSON'); }
        const FB_TYPES = { suggestion: '功能建议', bug: '问题反馈', content: '内容纠错', other: '其他' };
        const fbType = FB_TYPES[fb.type] ? fb.type : '';
        const fbText = String(fb.text || '').trim().slice(0, 2000);
        const fbContact = String(fb.contact || '').trim().slice(0, 120);
        if (!fbType) return error('请选择反馈类型');
        if (fbText.length < 5) return error('反馈内容太短，请至少写 5 个字');

        const meta = {
          kind: 'feedback', type: fbType,
          user: currentUser || '匿名',
          contact: fbContact,
          at: Date.now()
        };
        /* 只用 feedback 标签：避免 user: 标签让反馈被当成文章扫进 /api/posts */
        await ensureLabels(env, repo, ['feedback']);
        const issue = await ghFetch(env, `/repos/${repo}/issues`, {
          method: 'POST',
          body: JSON.stringify({
            title: `feedback: ${FB_TYPES[fbType]} · ${currentUser || '匿名'}`,
            body: JSON.stringify(meta) + '\n\n' + fbText,
            labels: ['feedback']
          })
        });
        return json({ ok: true, number: issue.number });
      }

      /* ---- 发文（已登录，加写限流防灌水） ---- */
      if (path === '/api/posts' && request.method === 'POST') {
        if (!currentUser) return error('请先登录', 401);
        const wlimit = rateLimit(`write:${ip}`, 60 * 1000, LIMITS.writePerMin);
        if (!wlimit.ok) return error(`发帖太频繁，请 ${wlimit.retryAfter} 秒后再试`, 429);
        const body = await request.json();
        const { title, content } = body;
        const { category, major, tags } = articleTaxonomy(body);
        if (!title || !content) return error('标题和正文不能为空');
        /* 正文硬上限 + 后端兜底清洗（白名单思路），防止前端绕过直接调 API 注入 */
        const safeContent = sanitizeLite(String(content).slice(0, 50000));
        const safeTitle = String(title).slice(0, 120);
        const labels = ['post', `user:${currentUser}`];
        if (major) labels.push(`major:${major}`);
        if (category) labels.push(category);
        tags.forEach(tag => labels.push(`tag:${tag}`));
        /* 关键：发文前把所有要挂的 label 在仓库里建出来，
           否则 GitHub 会静默忽略不存在的 label → issue 没 `post` → 别人搜不到 */
        await ensureLabels(env, repo, labels);
        const issue = await ghFetch(env, `/repos/${repo}/issues`, {
          method: 'POST',
          body: JSON.stringify({ title: safeTitle, body: safeContent, labels })
        });
        return json({ slug: 'issue-' + issue.number, issueNumber: issue.number });
      }

      /* ---- 改文 / 删文 ---- */
      let m;
      if ((m = path.match(/^\/api\/posts\/(\d+)$/)) && request.method === 'PUT') {
        if (!currentUser) return error('请先登录', 401);
        const num = m[1];
        const issue = await ghFetch(env, `/repos/${repo}/issues/${num}`);
        const authorLabel = (issue.labels || []).find(l => String(l.name).startsWith('user:'));
        if (!authorLabel || authorLabel.name !== `user:${currentUser}`) {
          return error('只能修改自己发布的文章', 403);
        }
        const body = await request.json();
        const { title, content } = body;
        const { category, major, tags } = articleTaxonomy(body);
        const safeContent = sanitizeLite(String(content || issue.body || '').slice(0, 50000));
        /* 重建 labels：保留 post + user:xxx，替换 major:/tag:/category */
        const labels = ['post', `user:${currentUser}`];
        if (major) labels.push(`major:${major}`);
        if (category) labels.push(category);
        tags.forEach(tag => labels.push(`tag:${tag}`));
        /* 改文同样可能引入新 label（换门类/换标签），先确保存在 */
        await ensureLabels(env, repo, labels);
        await ghFetch(env, `/repos/${repo}/issues/${num}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: title || issue.title,
            body: safeContent,
            labels
          })
        });
        return json({ ok: true });
      }

      if ((m = path.match(/^\/api\/posts\/(\d+)$/)) && request.method === 'DELETE') {
        if (!currentUser) return error('请先登录', 401);
        const num = m[1];
        const issue = await ghFetch(env, `/repos/${repo}/issues/${num}`);
        const authorLabel = (issue.labels || []).find(l => String(l.name).startsWith('user:'));
        if (!authorLabel || authorLabel.name !== `user:${currentUser}`) {
          return error('只能删除自己发布的文章', 403);
        }
        await ghFetch(env, `/repos/${repo}/issues/${num}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: 'closed' })
        });
        return json({ ok: true });
      }

      /* ---- 附件（作为 issue 评论存元数据，dataURL 太大不入 GitHub） ---- */
      if ((m = path.match(/^\/api\/posts\/(\d+)\/attachments$/)) && request.method === 'GET') {
        const comments = await ghFetch(env, `/repos/${repo}/issues/${m[1]}/comments?per_page=100`);
        const attachments = comments
          .map(c => {
            try { return JSON.parse(c.body); } catch (e) { return null; }
          })
          .filter(a => a && a.kind === 'attachment');
        return json({ attachments });
      }

      /* ====================================================================
       * 点赞 / 收藏 的接口路由（实现见本文件顶部的 reaction* 辅助函数）
       * ==================================================================== */

      /* 切换某个动作的状态（liked/collected 取反） */
      if ((m = path.match(/^\/api\/posts\/(\d+)\/(like|collect)$/)) && request.method === 'POST') {
        if (!currentUser) return error('请先登录', 401);
        const num = m[1];
        const kind = m[2];   /* 'like' | 'collect' */

        /* 简单写限流：登录用户每分钟最多 60 次切换 */
        const wlimit = rateLimit(`react-${kind}:${ip}`, 60 * 1000, 60);
        if (!wlimit.ok) return error(`操作太频繁，请 ${wlimit.retryAfter} 秒后再试`, 429);

        /* 校验文章存在且 open */
        const issue = await ghFetch(env, `/repos/${repo}/issues/${num}`);
        if (issue.state !== 'open') return error('该文章不存在或已关闭', 404);

        const r = await scanReactions(env, repo, num);
        const isLike = kind === 'like';
        const already = isLike ? (r.likedBy.indexOf(currentUser) !== -1)
                               : (r.collectedBy.indexOf(currentUser) !== -1);
        const newState = !already;   /* toggle */

        /* 写一条墓碑：body 只有一行 JSON，不带正文，避免和真实评论混淆 */
        const header = JSON.stringify({
          kind: newState ? kind : (isLike ? 'unlike' : 'uncollect'),
          user: currentUser,
          at: Date.now()
        });
        await ghFetch(env, `/repos/${repo}/issues/${num}/comments`, {
          method: 'POST',
          body: JSON.stringify({ body: header })
        });
        /* 让缓存失效，下次读取按新结果 */
        reactionCache.delete(num);
        return json({
          ok: true,
          liked: isLike ? newState : undefined,
          collected: !isLike ? newState : undefined,
          likes: isLike ? (already ? r.likes - 1 : r.likes + 1) : r.likes,
          collects: isLike ? r.collects : (already ? r.collects - 1 : r.collects + 1)
        });
      }

      /* 查询某文章当前的点赞/收藏状态 + 计数（公开） */
      if ((m = path.match(/^\/api\/posts\/(\d+)\/reactions$/)) && request.method === 'GET') {
        const num = m[1];
        const r = await getReactions(env, repo, num);
        return json({
          likes: r.likes,
          collects: r.collects,
          liked: currentUser ? (r.likedBy.indexOf(currentUser) !== -1) : false,
          collected: currentUser ? (r.collectedBy.indexOf(currentUser) !== -1) : false
        });
      }

      /* 当前登录用户「我点赞过的 / 我收藏的」文章列表（个人主页用） */
      if (path === '/api/me/reactions' && request.method === 'GET') {
        if (!currentUser) return error('请先登录', 401);
        const data = await fetchUserReactions(env, repo, currentUser);
        return json(data);
      }

      /* ---- 评论：一篇文章一个评论区，复用 issue comments 存储
       *   GET  /api/posts/:number/comments  → 拉取该文章全部评论（公开）
       *   POST /api/posts/:number/comments  → 发表评论（需登录 + 双重限流防灌水）
       * 评论体约定：首行放 JSON 元数据头 {kind:'comment',user:'xxx',at:123}，
       * 真实评论文字换行后跟着；读取时识别 kind 字段过滤，与附件评论互不干扰。
       * ---- */
      if ((m = path.match(/^\/api\/posts\/(\d+)\/comments$/))) {
        const num = m[1];

        if (request.method === 'GET') {
          const comments = await fetchAllIssueComments(env, repo, num);
          const list = comments
            .map(parseCommentRecord)
            .filter(c => c && c.kind === 'comment')
            .map(c => ({
              id: c.id, user: c.user, text: c.text, images: c.images,
              at: c.at, createdAt: c.createdAt, parentId: c.parentId, note: c.note
            }));
          return json({ comments: list });
        }

        if (request.method === 'POST') {
          const commenter = currentUser || '游客';
          /* 双重限流：每分钟每 IP 3 条 + 每天每 IP 30 条，防灌水 */
          const minLimit = rateLimit(`comment-min:${ip}`, 60 * 1000, LIMITS.commentPerMin);
          if (!minLimit.ok) return error(`评论太频繁，请 ${minLimit.retryAfter} 秒后再发`, 429);
          const dayLimit = rateLimit(`comment-day:${ip}`, 24 * 3600 * 1000, LIMITS.commentPerDay);
          if (!dayLimit.ok) return error('今日评论已达上限，请明天再来', 429);

          const body = await request.json();
          const { text, images } = body;
          const clean = String(text == null ? '' : text).trim().slice(0, 500); /* 文字 ≤ 500 字 */
          const parentId = body.parentId ? String(body.parentId) : '';

          /* 图片：只接受 data:image/* base64，单张 ≤ 400KB，最多 3 张
             （前端已经用 canvas 压缩过；Worker 这里再做一道硬闸，防止绕过前端） */
          const safeImages = [];
          if (Array.isArray(images)) {
            for (const raw of images.slice(0, 3)) {
              const s = String(raw || '');
              if (!s.startsWith('data:image/')) continue;
              /* 粗算 base64 大小 */
              const b64 = s.split(',')[1] || '';
              if (b64.length * 0.75 > 400 * 1024) continue;
              safeImages.push(s);
            }
          }

          if (!clean && safeImages.length === 0) return error('评论需要文字或至少一张图片');

          /* 回复：校验父评论确实存在且属于当前文章 */
          if (parentId) {
            const all = await fetchAllIssueComments(env, repo, num);
            const parent = all.find(c => String(c.id) === parentId);
            const pm = parent ? parseCommentRecord(parent) : null;
            if (!pm || pm.kind !== 'comment' || !pm.user) return error('要回复的评论不存在', 404);
          }

          /* 确认文章存在且是 open 的 post（避免往不存在的 issue 灌评论） */
          const issue = await ghFetch(env, `/repos/${repo}/issues/${num}`);
          if (issue.state !== 'open') return error('该文章不存在或已关闭', 404);

          /* 写评论：首行 JSON 元数据头 + 真实文字（图片列表写进元数据） */
          const header = JSON.stringify({
            kind: 'comment', user: commenter, at: Date.now(),
            images: safeImages,
            parentId: parentId || undefined,
            note: safeNote(body.note) || undefined
          });
          await ghFetch(env, `/repos/${repo}/issues/${num}/comments`, {
            method: 'POST',
            body: JSON.stringify({ body: header + (clean ? '\n' + clean : '') })
          });
          return json({ ok: true });
        }
      }

      /* 删除评论（仅评论作者本人，物理删除不留痕）：
       *   DELETE /api/posts/:number/comments/:commentId
       *   身份从 token 解析（currentUser），不接受前端传 userId，防伪造。
       */
      if ((m = path.match(/^\/api\/posts\/(\d+)\/comments\/(\d+)$/)) && request.method === 'DELETE') {
        if (!currentUser) return error('请先登录', 401);
        const num2 = m[1];
        const commentId = m[2];

        /* 拉取该评论，校验作者身份 */
        const comments = await fetchAllIssueComments(env, repo, num2);
        const target = comments.find(c => String(c.id) === commentId);
        if (!target) return error('评论不存在或已删除', 404);
        const firstLine = String(target.body || '').split('\n')[0];
        let meta = null;
        try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
        if (!meta || meta.user !== currentUser) {
          return error('只能删除自己发布的评论', 403);
        }
        /* 有回复的评论先不允许删除，避免把别人的回复变成孤儿 */
        if (hasChildReplies(comments, commentId)) {
          return error('该评论已有回复，暂不能删除', 409);
        }

        /* 物理删除：直接调 GitHub DELETE comments/:id */
        await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`, { method: 'DELETE' });
        return json({ ok: true });
      }

      /* ---- 题目讨论区：所有题目讨论共用一个隐藏 issue，按 target 过滤 ----
       *   GET    /api/quiz/:qid/comments           → 拉取该题的全部讨论（公开）
       *   POST   /api/quiz/:qid/comments           → 发表提问 / 回复（需登录）
       *   DELETE /api/quiz/:qid/comments/:commentId → 删除自己的留言
       * ---- */
      if ((m = path.match(/^\/api\/quiz\/([\w.-]{1,80})\/comments$/))) {
        const qid = m[1];
        const target = 'quiz:' + qid;

        if (request.method === 'GET') {
          const issue = await findQuizIssue(env, repo);
          if (!issue) return json({ comments: [] });
          const all = await fetchAllIssueComments(env, repo, issue.number);
          const list = all
            .map(parseCommentRecord)
            .filter(c => c && c.kind === 'quiz-comment' && c.target === target)
            .map(c => ({
              id: c.id, user: c.user, text: c.text, images: c.images,
              at: c.at, createdAt: c.createdAt, parentId: c.parentId, note: c.note
            }));
          return json({ comments: list });
        }

        if (request.method === 'POST') {
          if (!currentUser) return error('请先登录后再发表评论', 401);

          const minLimit = rateLimit(`comment-min:${ip}`, 60 * 1000, LIMITS.commentPerMin);
          if (!minLimit.ok) return error(`评论太频繁，请 ${minLimit.retryAfter} 秒后再发`, 429);
          const dayLimit = rateLimit(`comment-day:${ip}`, 24 * 3600 * 1000, LIMITS.commentPerDay);
          if (!dayLimit.ok) return error('今日评论已达上限，请明天再来', 429);

          let body;
          try { body = await request.json(); } catch (e) { return error('请求体不是合法 JSON'); }
          const clean = String(body.text == null ? '' : body.text).trim().slice(0, 500);
          const parentId = body.parentId ? String(body.parentId) : '';

          const safeImages = [];
          if (Array.isArray(body.images)) {
            for (const raw of body.images.slice(0, 3)) {
              const s = String(raw || '');
              if (!s.startsWith('data:image/')) continue;
              const b64 = s.split(',')[1] || '';
              if (b64.length * 0.75 > 400 * 1024) continue;
              safeImages.push(s);
            }
          }
          if (!clean && safeImages.length === 0) return error('评论需要文字或至少一张图片');

          const issueNumber = await ensureQuizIssue(env, repo);
          if (parentId) {
            const all = await fetchAllIssueComments(env, repo, issueNumber);
            const parent = all.find(c => String(c.id) === parentId);
            const pm = parent ? parseCommentRecord(parent) : null;
            if (!pm || pm.kind !== 'quiz-comment' || pm.target !== target) {
              return error('要回复的评论不存在', 404);
            }
          }

          const header = JSON.stringify({
            kind: 'quiz-comment', target: target, user: currentUser,
            at: Date.now(), images: safeImages,
            parentId: parentId || undefined,
            note: safeNote(body.note) || undefined
          });
          await ghFetch(env, `/repos/${repo}/issues/${issueNumber}/comments`, {
            method: 'POST',
            body: JSON.stringify({ body: header + (clean ? '\n' + clean : '') })
          });
          return json({ ok: true });
        }
      }

      if ((m = path.match(/^\/api\/quiz\/([\w.-]{1,80})\/comments\/(\d+)$/)) && request.method === 'DELETE') {
        if (!currentUser) return error('请先登录', 401);
        const qid = m[1];
        const target = 'quiz:' + qid;
        const commentId = m[2];

        const issue = await findQuizIssue(env, repo);
        if (!issue) return error('评论不存在或已删除', 404);
        const all = await fetchAllIssueComments(env, repo, issue.number);
        const hit = all.find(c => String(c.id) === commentId);
        const meta = hit ? parseCommentRecord(hit) : null;
        if (!meta || meta.kind !== 'quiz-comment' || meta.target !== target) {
          return error('评论不存在或已删除', 404);
        }
        if (meta.user !== currentUser) return error('只能删除自己发布的评论', 403);
        if (hasChildReplies(all, commentId)) return error('该评论已有回复，暂不能删除', 409);

        await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`, { method: 'DELETE' });
        return json({ ok: true });
      }

      /* ---- 学习圈动态 ----
       *   GET    /api/feed           → 全部学习记录（公开，最新在前）
       *   POST   /api/feed           → 发布学习记录（需登录 + 限流）
       *   DELETE /api/feed/:id       → 删除自己的学习记录
       * ---- */
      if (path === '/api/feed') {
        if (request.method === 'GET') {
          const issue = await findFeedIssue(env, repo);
          if (!issue) return json({ posts: [] });
          const all = await fetchAllIssueComments(env, repo, issue.number);
          const posts = all.map(c => {
            const firstLine = String(c.body || '').split('\n')[0];
            let meta = null;
            try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
            if (!meta || meta.kind !== 'feed') return null;
            const text = String(c.body || '').slice(firstLine.length).replace(/^\n+/, '').trim();
            return {
              id: c.id,
              user: meta.user || '匿名',
              text: text,
              images: Array.isArray(meta.images) ? meta.images : [],
              at: meta.at || new Date(c.created_at).getTime(),
              createdAt: c.created_at,
              note: safeNote(meta.note)
            };
          }).filter(Boolean).sort((a, b) => b.at - a.at);
          return json({ posts: posts });
        }

        if (request.method === 'POST') {
          const poster = currentUser || '游客';

          const minLimit = rateLimit(`feed-min:${ip}`, 60 * 1000, LIMITS.commentPerMin);
          if (!minLimit.ok) return error(`发布太频繁，请 ${minLimit.retryAfter} 秒后再试`, 429);
          const dayLimit = rateLimit(`feed-day:${ip}`, 24 * 3600 * 1000, LIMITS.commentPerDay);
          if (!dayLimit.ok) return error('今日发布已达上限，请明天再来', 429);

          let body;
          try { body = await request.json(); } catch (e) { return error('请求体不是合法 JSON'); }
          const clean = String(body.text == null ? '' : body.text).trim().slice(0, 300);

          const safeImages = [];
          if (Array.isArray(body.images)) {
            for (const raw of body.images.slice(0, 3)) {
              const s = String(raw || '');
              if (!s.startsWith('data:image/')) continue;
              const b64 = s.split(',')[1] || '';
              if (b64.length * 0.75 > 400 * 1024) continue;
              safeImages.push(s);
            }
          }
          if (!clean && safeImages.length === 0) return error('写点内容再发布吧');

          const issueNumber = await ensureFeedIssue(env, repo);
          const header = JSON.stringify({
            kind: 'feed', user: poster, at: Date.now(), images: safeImages,
            note: safeNote(body.note) || undefined
          });
          await ghFetch(env, `/repos/${repo}/issues/${issueNumber}/comments`, {
            method: 'POST',
            body: JSON.stringify({ body: header + (clean ? '\n' + clean : '') })
          });
          return json({ ok: true });
        }
      }

      if ((m = path.match(/^\/api\/feed\/(\d+)$/)) && request.method === 'DELETE') {
        if (!currentUser) return error('请先登录', 401);
        const commentId = m[1];
        const issue = await findFeedIssue(env, repo);
        if (!issue) return error('动态不存在或已删除', 404);
        const all = await fetchAllIssueComments(env, repo, issue.number);
        const hit = all.find(c => String(c.id) === commentId);
        if (!hit) return error('动态不存在或已删除', 404);
        const firstLine = String(hit.body || '').split('\n')[0];
        let meta = null;
        try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
        if (!meta || meta.kind !== 'feed') return error('动态不存在或已删除', 404);
        if (meta.user !== currentUser) return error('只能删除自己发布的动态', 403);
        await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`, { method: 'DELETE' });
        return json({ ok: true });
      }

      /* ---- 相关笔记 ----
       *   GET  /api/related/:slug  → 该笔记的相关笔记列表（公开）
       *   POST /api/related/:slug  → 覆盖式保存（需登录），最多 8 篇
       * ---- */
      if ((m = path.match(/^\/api\/related\/([^/]{1,160})$/))) {
        let slug = '';
        try { slug = decodeURIComponent(m[1]); } catch (e) { slug = m[1]; }
        slug = String(slug).trim().slice(0, 120);
        if (!slug) return error('笔记标识无效');

        if (request.method === 'GET') {
          const list = await readRelated(env, repo, slug);
          return json({ slug: slug, list: list });
        }

        if (request.method === 'POST') {
          if (!currentUser) return error('请先登录后再编辑相关笔记', 401);
          let body;
          try { body = await request.json(); } catch (e) { return error('请求体不是合法 JSON'); }
          const list = [];
          if (Array.isArray(body.list)) {
            for (const raw of body.list.slice(0, 8)) {
              const item = safeNote(raw);
              if (!item) continue;
              if (item.slug === slug) continue;                 /* 不把自己列为相关笔记 */
              if (list.some(x => x.slug === item.slug)) continue;
              list.push(item);
            }
          }
          const issueNumber = await ensureRelatedIssue(env, repo);
          const header = JSON.stringify({
            kind: 'related', slug: slug, user: currentUser,
            at: Date.now(), list: list
          });
          await ghFetch(env, `/repos/${repo}/issues/${issueNumber}/comments`, {
            method: 'POST',
            body: JSON.stringify({ body: header })
          });
          return json({ ok: true, list: list });
        }
      }

      /* ====================================================================
       * /api/ai/* —— AI 智能辅助（TRAE 比赛主题）
       * --------------------------------------------------------------------
       * 登录 + 双重限流（每分钟 / 每天），Key 不出 Worker。
       * ==================================================================== */
      if (path.startsWith('/api/ai/') && request.method === 'POST') {
        /* ====================================================================
         * AI 限流体系（三层防护，成本命门）：
         *   Layer 1 —— 分钟级内存滑动窗口（快速拦截同 IP 密集刷）
         *   Layer 2 —— 每日级 KV 持久化计数（跨节点精确配额，防脚本）
         *              · 登录用户按 username 限流（跨设备同步 100/day）
         *              · 游客按 IP 限流（3/day，强制引导登录）
         *   Layer 3 —— 内容硬截断（前端已做一遍，Worker 兜底防绕过）
         *
         * KV 未配置时自动 fallback 内存 Map（单机防刷，不够强但能跑）
         * ==================================================================== */
        const isGuest = !currentUser;
        const perMin = isGuest ? LIMITS.aiGuestPerMin : LIMITS.aiPerMin;
        const perDay = isGuest ? LIMITS.aiGuestPerDay : LIMITS.aiPerDay;

        /* Layer 1 —— 分钟级内存限流 */
        const minKey = isGuest ? `ai-min-ip:${ip}` : `ai-min-u:${currentUser}`;
        const aiMin = rateLimit(minKey, 60 * 1000, perMin);
        if (!aiMin.ok) return error(`AI 请求太频繁，请 ${aiMin.retryAfter} 秒后再试`, 429);

        /* Layer 2 —— 每日级 KV 持久化限流（异步等待，确保精确计数） */
        const dayKey = isGuest ? `ai-ip:${ip}` : `ai-user:${currentUser}`;
        const aiDay = await kvDailyLimit(env, dayKey, perDay);
        if (!aiDay.ok) {
          const tomorrowSec = aiDay.retryAfter || 86400;
          const hours = Math.floor(tomorrowSec / 3600);
          const minutes = Math.floor((tomorrowSec % 3600) / 60);
          const timeHint = hours > 0 ? `${hours}小时${minutes}分后` : `${minutes}分钟后`;
          return error(isGuest
            ? `游客今日 AI 额度已用完（${perDay}次/天），${timeHint}恢复，或登录解锁 100 次/天额度`
            : `今日 AI 使用已达上限（${perDay}次/天），${timeHint}恢复`, 429);
        }

        /* Layer 2.5 —— 全局每日 token 预算熔断（防总费用超支） */
        const aiBudget = aiDailyBudget(env);
        const usageSnap = await readAiUsage(env);
        if (usageSnap.usage.input + usageSnap.usage.output >= aiBudget) {
          return error(`今日 AI 总用量已达预算上限（${aiBudget} tokens），${aiResetHint()}恢复`, 429);
        }

        let body;
        try { body = await request.json(); } catch (e) { return error('请求体不是合法 JSON'); }

        try {
          if (path === '/api/ai/summarize') {
            const title = String(body.title || '').trim().slice(0, 120);
            const content = String(body.content || '').trim();
            const mode = body.mode === 'points' ? 'points' : (body.mode === 'expand' ? 'expand' : 'summary');
            if (!content) return error('笔记内容为空，无法生成摘要');

            /* 正文去 HTML 标签，只喂纯文本给模型；再按 10000 字兜底截断 */
            const plain = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 10000);
            const taskMap = {
              summary: '请生成一篇约 300 字的中文摘要，概括这篇笔记的核心内容与结论。严格使用中文标点，不要使用任何 Markdown 语法标记。',
              points: '请提取这篇笔记的核心考点，按 5-8 条列出，每条一句话。用「一、二、三、」或中文数字序号，不要用 - 列表等 Markdown 标记。严格使用中文标点。',
              expand: '请围绕这篇笔记的主题，补充 3-5 个拓展知识点（标注【拓展】），帮助读者举一反三。严格使用中文标点，不要使用任何 Markdown 语法标记。'
            };
            const userPrompt = `【笔记标题】${title}\n【笔记正文】${plain}\n\n【任务】${taskMap[mode]}`;
            const out = await aiRun(env, AI_PROMPTS.summarize, userPrompt);
            return json({ text: out, mode: mode });
          }

          if (path === '/api/ai/explain') {
            const question = String(body.question || '').trim();
            const context = String(body.context || '').trim();
            if (!question) return error('请先输入要讲解的题目');

            const ctxPlain = context.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            const userPrompt = ctxPlain
              ? `【题目】${question}\n\n【用户选中的原文】${ctxPlain}\n\n请基于题目（必要时参考原文）给出讲解。`
              : `【题目】${question}\n\n请给出完整的解题讲解。`;
            const out = await aiRun(env, AI_PROMPTS.explain, userPrompt);
            return json({ text: out });
          }

          if (path === '/api/ai/ask') {
            const question = String(body.question || '').trim();
            const notes = Array.isArray(body.notes) ? body.notes : [];
            if (!question) return error('请先输入你的问题');

            /* 前端先做本地检索，把 top-N 相关笔记片段传上来。
               不在这里做向量库 —— 笔记总量小，关键词检索足够。 */
            const safeNotes = notes.slice(0, 5).map(n => ({
              title: String(n.title || '').slice(0, 80),
              text: String(n.text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1500)
            })).filter(n => n.text);

            if (!safeNotes.length) {
              return json({ text: '你的笔记库里暂时没有检索到与「' + question.slice(0, 40) + '」相关的内容，可以换个关键词试试，或者先去收藏几篇笔记。', usedNotes: [] });
            }
            const notesBlock = safeNotes.map((n, i) => `《${n.title}》：${n.text}`).join('\n\n');
            const userPrompt = `【用户问题】${question}\n\n【相关笔记片段】\n${notesBlock}\n\n请回答上面的问题。`;
            const out = await aiRun(env, AI_PROMPTS.ask, userPrompt);
            return json({ text: out, usedNotes: safeNotes.map(n => n.title) });
          }

          if (path === '/api/ai/enhance') {
            /* 写作辅助：美化 / 扩写 / 精简 / 自动排版
               mode: polish | expand | condense | format */
            const text = String(body.text || '').trim();
            const mode = ['polish', 'expand', 'condense', 'format'].includes(body.mode) ? body.mode : 'polish';
            const title = String(body.title || '').trim().slice(0, 80);
            if (!text) return error('内容为空');

            const plain = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000);
            const taskMap = {
              polish:   '请润色下面这段文字：修复错别字与语病、使用更专业流畅的中文表达、保持原意与技术细节不变。直接输出润色后的正文，不要任何说明。严格使用中文标点，不要使用 **、反引号、- 列表、# 标题 等任何 Markdown 语法标记。',
              expand:   '请以作者的身份补充扩展下面这段文字：增加背景解释、案例、类比或补充知识点标注【拓展】。保持风格一致、技术准确。直接输出扩写后的正文。严格使用中文标点，不要使用任何 Markdown 语法标记。',
              condense: '请把下面这段文字精简成原长的 1/3～1/2：去除冗余、保留核心观点与数据、语言凝练。直接输出精简后的正文。严格使用中文标点，不要使用任何 Markdown 语法标记。',
              format:   `请对下面这段文字做「自动排版」，让它更适合在线阅读。要求：

1. **标题层级**：如果内容里有一级/二级标题，用 \`## 标题\` / \`### 标题\` 明确标出；没有就不要硬加
2. **段落分隔**：每 200-300 字独立成段，段与段之间空一行
3. **重点标记**：关键结论用 \`**加粗**\` 标出，技术名词/命令/变量用 \`\` 反引号\`\` 包裹
4. **列表整理**：并列的要点改用 \`- \` 无序列表，有顺序的步骤用 \`1. \` 有序列表
5. **公式/代码**：数学公式用 \`$...$\` 包裹，编程语言/命令块用 \`\`\`lang\`\`\` 包裹
6. **表格**：有对比关系的数据改用 Markdown 表格呈现
7. **不要造内容**：只调整原有文字的结构和格式，不添加新知识点

直接输出排版后的 Markdown 正文，不要任何说明或解释。`
            };
            const userPrompt = title
              ? `【标题】${title}\n\n【正文】${plain}\n\n【任务】${taskMap[mode]}`
              : `【正文】${plain}\n\n【任务】${taskMap[mode]}`;
            const out = await aiRun(env, AI_PROMPTS.summarize, userPrompt);
            return json({ text: out, mode: mode });
          }

          if (path === '/api/ai/quiz-explain') {
            /* 题库 AI：自动讲解错题
               游客 5/min + 5/day（比 enhance 宽松），登录沿用登录限流 */
            const question = String(body.question || '').trim();
            const correct = String(body.correct || '').trim();
            const userAns = String(body.userAnswer || '').trim();
            const context = String(body.context || '').trim().slice(0, 1500);
            if (!question) return error('题目为空');
            const plain = question.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            const plainCtx = context ? context.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';

            const ctxBlock = plainCtx ? `\n\n【相关知识点笔记片段】\n${plainCtx}` : '';
            const userPrompt =
              `【题目】${plain}${ctxBlock}\n\n【正确答案】${correct}\n【你的答案】${userAns || '（未作答）'}\n\n` +
              `请以老师的口吻讲解这道题：\n` +
              `1. 为什么正确答案是 ${correct}；\n` +
              `2. 如果你错了，你的答案错在哪里（如果是多选/填空题，要指出缺项或错项）；\n` +
              `3. 这类题的解题思路或关键知识点。\n` +
              `用简洁、口语化的中文，不要罗列公式，适合考生快速复习。\n` +
              `严格使用中文标点，不要使用 **、\`、- 列表、# 标题 等任何 Markdown 语法标记。`;
            const out = await aiRun(env, AI_PROMPTS.explain, userPrompt);
            return json({ text: out });
          }

          if (path === '/api/ai/quiz-generate') {
            /* 题库 AI：按薄弱点/知识点生成新练习题
               { topic, bank, difficulty, count } → [{ question, options, correct, type }] */
            const topic = String(body.topic || '').trim();
            const bankName = String(body.bank || '').trim().slice(0, 40);
            const difficulty = ['easy', 'mid', 'hard'].includes(body.difficulty) ? body.difficulty : 'mid';
            const count = Math.min(8, Math.max(1, Number(body.count) || 3));
            if (!topic) return error('请提供要生成练习题的知识点');

            const userPrompt =
              `请根据知识点「${topic}」（${bankName || '通用题库'}）生成 ${count} 道 ${difficulty === 'easy' ? '简单' : difficulty === 'hard' ? '较难' : '中等难度'} 的练习题。\n\n` +
              `每道题严格按下面的 JSON 格式输出，**只输出 JSON 数组，不要任何解释文字**：\n\n` +
              `[\n  {\n    "question": "题干",\n    "type": "single" | "multi" | "judge",\n    "options": ["A. ...", "B. ...", "C. ...", "D. ..."],  // judge 类型不写\n    "correct": "A" | "AB" | "T" | "F",\n    "explain": "100字以内答案解析"\n  },\n  ...\n]\n\n` +
              `要求：\n- 专业内容准确，覆盖核心考点\n- 干扰项（错误选项）要有迷惑性\n- 难度标记要贴合题目（easy=概念题, mid=计算题/应用题, hard=综合/易错题）\n- type 为 judge 时不写 options，correct 为 T 或 F\n- type 为 multi 时 correct 为 A/B/C/D 中的任意组合，全部正确才对`;
            const out = await aiRun(env, AI_PROMPTS.summarize, userPrompt);
            /* 从模型返回里 try 解析 JSON —— 容错：模型可能前后带文字，抓第一个 [ ... ] */
            const match = out.match(/\[[\s\S]*\]/);
            if (!match) return json({ error: 'AI 返回格式异常，请稍后再试' }, 502);
            try {
              const parsed = JSON.parse(match[0]);
              if (!Array.isArray(parsed)) return json({ error: 'AI 返回格式异常' }, 502);
              const safe = parsed.slice(0, count).map(q => ({
                question: String(q.question || '').slice(0, 400),
                type: ['single', 'multi', 'judge'].includes(q.type) ? q.type : 'single',
                options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
                correct: String(q.correct || '').slice(0, 4),
                explain: String(q.explain || '').slice(0, 300)
              }));
              return json({ questions: safe });
            } catch (e) {
              return json({ error: 'AI 返回格式异常，请稍后再试' }, 502);
            }
          }

          /* ---- AI 在线翻译（客户端不再直连免费接口，统一走 Worker）
             { text, from, to } → { text, from: 实际检测到的源语言, to }
             from: auto | zh-CN | en | fr | ru | ja | ko
             to:   zh-CN | en | fr | ru | ja | ko
             复用全局 AI 限流（每天 3/100 次） */
          if (path === '/api/ai/translate') {
            const text = String(body.text || '').trim();
            const from = ['auto', 'zh-CN', 'en', 'fr', 'ru', 'ja', 'ko'].includes(body.from) ? body.from : 'auto';
            const to = ['zh-CN', 'en', 'fr', 'ru', 'ja', 'ko'].includes(body.to) ? body.to : 'en';
            if (!text) return error('翻译文本为空');
            if (from === to) return error('源语言和目标语言相同');

            const plain = text.replace(/<[^>]+>/g, ' ').trim().slice(0, 4000);
            const langNames = { 'zh-CN': '简体中文', 'en': '英语', 'fr': '法语', 'ru': '俄语', 'ja': '日语', 'ko': '韩语' };
            const fromLabel = from === 'auto' ? '自动检测' : langNames[from] || from;
            const toLabel = langNames[to] || to;

            const translatePrompt = `你是一位专业翻译。请将下面的 ${fromLabel} 文本翻译成 ${toLabel}。\n\n` +
              `要求：\n- 直接输出译文，不要添加任何说明或解释\n- 保持原文的格式和段落结构\n- 技术术语优先保留英文或使用通用译法\n- 代码块、变量名、命令等保持原样不翻译\n- **标点跟随目标语言**：译入中文时用「。，？！」等中文标点；译入英文时用英文标点\n- **不要添加任何 Markdown 语法标记**（不要用 **、\`、#、- 列表 等），输出纯译文文本`;

            const userPrompt = `【原文】\n${plain}\n\n【译文】`;
            const out = await aiRun(env, translatePrompt, userPrompt);
            return json({ text: out.trim(), from: from, to: to });
          }

          return error('未知的 AI 接口', 404);
        } catch (e) {
          return error(e.message || 'AI 服务暂时不可用', e.status || 502);
        }
      }

      /* ====================================================================
       * /api/admin/* —— 管理员后台接口（仅 ADMIN_USERNAMES 命中的用户）
       * 所有接口前置一道 admin 鉴权：currentUser 必须在管理员白名单里
       * ==================================================================== */
      const isAdmin = isAdminUsername(env, currentUser);

      /* 当前登录用户信息（admin.html 启动时校验身份） */
      if (path === '/api/admin/me' && request.method === 'GET') {
        if (!currentUser) return error('请先登录', 401);
        return json({
          username: currentUser,
          role: isAdmin ? 'admin' : 'user',
          isAdmin: isAdmin
        });
      }

      /* 管理员专用：软删除文章（加 trashed label + state=closed，可逆） */
      if ((m = path.match(/^\/api\/admin\/posts\/(\d+)\/trash$/)) && request.method === 'POST') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const num = m[1];
        const issue = await ghFetch(env, `/repos/${repo}/issues/${num}`);
        const labels = (issue.labels || []).map(l => String(l.name));
        if (!labels.includes('trashed')) labels.push('trashed');
        await ghFetch(env, `/repos/${repo}/issues/${num}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: 'closed', labels })
        });
        return json({ ok: true });
      }

      /* 管理员专用：恢复软删除的文章（去 trashed label + state=open） */
      if ((m = path.match(/^\/api\/admin\/posts\/(\d+)\/restore$/)) && request.method === 'POST') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const num = m[1];
        const issue = await ghFetch(env, `/repos/${repo}/issues/${num}`);
        const labels = (issue.labels || []).map(l => String(l.name)).filter(l => l !== 'trashed');
        await ghFetch(env, `/repos/${repo}/issues/${num}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: 'open', labels })
        });
        return json({ ok: true });
      }

      /* 管理员专用：彻底删除文章（不可逆，真正 close 后保留） */
      if ((m = path.match(/^\/api\/admin\/posts\/(\d+)$/)) && request.method === 'DELETE') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const num = m[1];
        await ghFetch(env, `/repos/${repo}/issues/${num}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: 'closed' })
        });
        return json({ ok: true });
      }

      /* 管理员专用：软删除评论/学习圈动态（body 前缀 [DELETED] 保留 commentId 可恢复） */
      if ((m = path.match(/^\/api\/admin\/posts\/(\d+)\/comments\/(\d+)\/trash$/)) && request.method === 'POST') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const commentId = m[2];
        const c = await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`);
        const alreadyTrashed = String(c.body || '').startsWith('[DELETED]');
        if (!alreadyTrashed) {
          const newBody = '[DELETED] ' + new Date().toISOString().slice(0, 19) + '\n\n' + c.body;
          await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`, {
            method: 'PATCH',
            body: JSON.stringify({ body: newBody })
          });
        }
        return json({ ok: true });
      }

      /* 管理员专用：彻底删除评论（不可逆） */
      if ((m = path.match(/^\/api\/admin\/posts\/(\d+)\/comments\/(\d+)$/)) && request.method === 'DELETE') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const commentId = m[2];
        await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`, { method: 'DELETE' });
        return json({ ok: true });
      }

      /* 管理员专用：回收站列表（trashed articles + deleted comments + deleted feed） */
      if (path === '/api/admin/trash' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        /* 1) 带 trashed label 的 closed issue */
        const closedIssues = await ghFetch(env, `/repos/${repo}/issues?state=closed&per_page=100`);
        const trashedPosts = closedIssues.filter(i => {
          const labels = (i.labels || []).map(l => String(l.name));
          return labels.includes('trashed') || String(i.title || '').startsWith('[DELETED]');
        }).map(i => ({
          kind: 'post', id: i.number, title: i.title, at: i.closed_at || i.updated_at
        }));
        /* 2) 所有 open issue 里被软删除的 comments（body 前缀 [DELETED]） */
        const openIssues = await ghFetch(env, `/repos/${repo}/issues?state=open&per_page=100`);
        const trashedComments = [];
        for (const issue of openIssues) {
          try {
            const cs = await ghFetch(env, `/repos/${repo}/issues/${issue.number}/comments?per_page=100`);
            for (const c of cs) {
              if (String(c.body || '').startsWith('[DELETED]')) {
                trashedComments.push({
                  kind: 'comment', id: c.id, parentIssue: issue.number,
                  title: '💬 ' + String(c.body || '').slice(0, 80).replace(/\[DELETED\]\s*\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}\s*\n*/, '').trim(),
                  at: c.updated_at
                });
              }
            }
          } catch (e) { /* skip */ }
        }
        const all = trashedPosts.concat(trashedComments).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
        return json({ items: all, total: all.length });
      }

      /* 管理员专用：聚合所有云端文章的评论，用于评论管理列表
       * 返回 { list: [{ issueNumber, postTitle, commentId, user, text, at, images }] } */
      if (path === '/api/admin/comments' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        /* 1) 拉所有 post issue */
        const issues = await ghFetch(env, `/repos/${repo}/issues?state=open&labels=post&per_page=100&sort=updated&direction=desc`);
        /* 2) 并发拉每个 issue 的评论（限制并发数量级：单页最多 100 个 issue，串行也能接受） */
        const list = [];
        for (const issue of issues) {
          let comments;
          try {
            comments = await ghFetch(env, `/repos/${repo}/issues/${issue.number}/comments?per_page=100`);
          } catch (e) {
            continue; /* 单 issue 拉评论失败不影响整体 */
          }
          for (const c of comments) {
            const firstLine = String(c.body || '').split('\n')[0];
            let meta = null;
            try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
            if (!meta || meta.kind !== 'comment') continue;
            const text = String(c.body || '').slice(firstLine.length).replace(/^\n+/, '').trim();
            list.push({
              issueNumber: issue.number,
              postTitle: issue.title,
              commentId: c.id,
              user: meta.user || '匿名',
              text: text,
              images: Array.isArray(meta.images) ? meta.images : [],
              at: meta.at || new Date(c.created_at).getTime(),
              createdAt: c.created_at
            });
          }
        }
        /* 按时间倒序，最新在前 */
        list.sort((a, b) => b.at - a.at);
        return json({ comments: list, total: list.length });
      }

      /* 管理员专用：数据概览统计 */
      if (path === '/api/admin/stats' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        /* 文章总数：扫所有 open issue，靠 user: label 判定（与 /api/posts 一致） */
        const allIssues = await ghFetch(env, `/repos/${repo}/issues?state=open&per_page=100`);
        const issues = allIssues.filter(i => {
          const labels = (i.labels || []).map(l => String(l.name));
          const hasUserLabel = labels.some(n => n.startsWith('user:'));
          const isUsersMgmt = labels.indexOf('users') !== -1;
          const isResource = labels.indexOf('resource') !== -1;
          return hasUserLabel && !isUsersMgmt && !isResource;
        });
        const postCount = issues.length;
        /* 用户总数 */
        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        const userCount = users.length;
        /* 评论总数：遍历所有 post issue 的评论数 */
        let commentCount = 0;
        for (const issue of issues) {
          try {
            const cs = await ghFetch(env, `/repos/${repo}/issues/${issue.number}/comments?per_page=100`);
            for (const c of cs) {
              const firstLine = String(c.body || '').split('\n')[0];
              let meta = null;
              try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
              if (meta && meta.kind === 'comment') commentCount += 1;
            }
          } catch (e) {}
        }
        /* 点赞 / 收藏总数 */
        let totalLikes = 0, totalCollects = 0;
        try {
          const agg = await aggregateReactions(env, repo);
          totalLikes = agg.totalLikes;
          totalCollects = agg.totalCollects;
        } catch (e) {}
        return json({ postCount, commentCount, userCount, totalLikes, totalCollects });
      }

      /* 管理员专用：AI 今日 token 用量 + 预算状态 */
      if (path === '/api/admin/ai-usage' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const snap = await readAiUsage(env);
        const budget = aiDailyBudget(env);
        const total = snap.usage.input + snap.usage.output;
        return json({
          date: snap.day,
          inputTokens: snap.usage.input,
          outputTokens: snap.usage.output,
          totalTokens: total,
          calls: snap.usage.calls,
          budget: budget,
          remaining: Math.max(0, budget - total)
        });
      }

      /* 管理员专用：意见箱列表（未处理） */
      if (path === '/api/admin/feedback' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const issues = await ghFetch(env, `/repos/${repo}/issues?state=open&labels=feedback&per_page=100&sort=created&direction=desc`);
        const items = (issues || []).map(i => {
          const body = String(i.body || '');
          const lines = body.split('\n');
          let meta = {};
          try { meta = JSON.parse(lines[0] || '{}'); } catch (e) { meta = {}; }
          return {
            number: i.number,
            type: meta.type || 'other',
            user: meta.user || '匿名',
            contact: meta.contact || '',
            at: meta.at || new Date(i.created_at).getTime(),
            text: lines.slice(2).join('\n').trim()
          };
        });
        return json({ items });
      }

      /* 管理员专用：标记反馈已处理（关闭 issue） */
      let fbm;
      if ((fbm = path.match(/^\/api\/admin\/feedback\/(\d+)\/close$/)) && request.method === 'POST') {
        if (!isAdmin) return error('需要管理员权限', 403);
        await ghFetch(env, `/repos/${repo}/issues/${fbm[1]}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: 'closed' })
        });
        return json({ ok: true });
      }

      /* 管理员专用：学习圈动态列表（与公开 /api/feed 同逻辑，但可做管理动作） */
      if (path === '/api/admin/feed' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const issue = await findFeedIssue(env, repo);
        if (!issue) return json({ posts: [] });
        const all = await fetchAllIssueComments(env, repo, issue.number);
        const posts = all.map(c => {
          const firstLine = String(c.body || '').split('\n')[0];
          let meta = null;
          try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
          if (!meta || meta.kind !== 'feed') return null;
          const text = String(c.body || '').slice(firstLine.length).replace(/^\n+/, '').trim();
          return {
            id: c.id,
            user: meta.user || '匿名',
            text: text,
            images: Array.isArray(meta.images) ? meta.images.length : 0,
            at: meta.at || new Date(c.created_at).getTime()
          };
        }).filter(Boolean).sort((a, b) => b.at - a.at);
        return json({ posts: posts, total: posts.length });
      }

      /* 管理员专用：软删除学习圈动态（body 前缀 [DELETED]，可恢复） */
      if ((m = path.match(/^\/api\/admin\/feed\/(\d+)\/trash$/)) && request.method === 'POST') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const commentId = m[1];
        const c = await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`);
        const alreadyTrashed = String(c.body || '').startsWith('[DELETED]');
        if (!alreadyTrashed) {
          const newBody = '[DELETED] ' + new Date().toISOString().slice(0, 19) + '\n\n' + c.body;
          await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`, {
            method: 'PATCH', body: JSON.stringify({ body: newBody })
          });
        }
        return json({ ok: true });
      }

      /* 管理员专用：彻底删除学习圈动态（不可逆） */
      if ((m = path.match(/^\/api\/admin\/feed\/(\d+)$/)) && request.method === 'DELETE') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const commentId = m[1];
        await ghFetch(env, `/repos/${repo}/issues/comments/${commentId}`, { method: 'DELETE' });
        return json({ ok: true });
      }

      /* 管理员专用：互动明细（每篇文章的点赞者 / 收藏者） */
      if (path === '/api/admin/reactions' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const allIssues = await ghFetch(env, `/repos/${repo}/issues?state=open&per_page=100`);
        const issues = allIssues.filter(i => {
          const labels = (i.labels || []).map(l => String(l.name));
          const hasUserLabel = labels.some(n => n.startsWith('user:'));
          const isUsersMgmt = labels.indexOf('users') !== -1;
          const isResource = labels.indexOf('resource') !== -1;
          return hasUserLabel && !isUsersMgmt && !isResource;
        });
        const detail = [];
        for (const issue of issues) {
          try {
            const r = await aggregateReactions(env, repo, issue.number);
            if (r.likes === 0 && r.collects === 0) continue;
            const likesList = r.likedBy.slice(0, 20); /* 每篇最多返回 20 个，避免响应过大 */
            const collectsList = r.collectedBy.slice(0, 20);
            detail.push({
              issueNumber: issue.number,
              slug: 'issue-' + issue.number,
              title: issue.title,
              likes: r.likes,
              collects: r.collects,
              likedBy: likesList,
              collectedBy: collectsList
            });
          } catch (e) { continue; }
        }
        detail.sort((a, b) => (b.likes + b.collects) - (a.likes + a.collects));
        return json({ posts: detail, total: detail.length });
      }

      /* 管理员专用：注册用户列表（从 users label 的 issue 聚合） */
      if (path === '/api/admin/users' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        const list = users.map(u => {
          const firstLine = String(u.body || '').split('\n')[0];
          let meta = null;
          try { meta = JSON.parse(firstLine); } catch (e) { meta = null; }
          const username = (meta && meta.username) || String(u.title || '').replace(/^\[USER\]\s*/, '');
          const isUserAdmin = isAdminUsername(env, username);
          return {
            username: username,
            isAdmin: isUserAdmin,
            createdAt: u.created_at,
            updatedAt: u.updated_at,
            state: u.state
          };
        }).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        return json({ users: list, total: list.length });
      }

      /* 管理员专用：考点掌握热力图（聚合所有用户 quizState.chapters） */
      if (path === '/api/admin/quiz-heatmap' && request.method === 'GET') {
        if (!isAdmin) return error('需要管理员权限', 403);
        const users = await ghFetch(env, `/repos/${repo}/issues?state=all&labels=users&per_page=100`);
        const map = {};
        let userCount = 0;
        let wrongTotal = 0;
        for (const u of users) {
          let st = null;
          try { st = extractLine(u.body || '', 'quizState'); } catch (e) { st = null; }
          if (!st || typeof st !== 'object') continue;
          userCount++;
          const chapters = (st.stats && typeof st.stats === 'object' && st.stats.chapters) || {};
          const hasChapters = Object.keys(chapters).length > 0;
          for (const key of Object.keys(chapters)) {
            const c = chapters[key] || {};
            const idx = key.indexOf('::');
            const bankId = idx === -1 ? 'custom' : key.slice(0, idx);
            const chapter = idx === -1 ? key : key.slice(idx + 2);
            if (!map[key]) map[key] = { bankId, chapter, done: 0, correct: 0, wrong: 0 };
            map[key].done += Number(c.d) || 0;
            map[key].correct += Number(c.c) || 0;
            map[key].wrong += Number(c.w) || 0;
          }
          /* 老数据没有 chapters：用错题条目的 chapter 兜底统计错题数 */
          const wrong = st.wrong || {};
          for (const qid of Object.keys(wrong)) {
            const e = wrong[qid] || {};
            wrongTotal++;
            if (hasChapters) continue;
            const key = `${e.bankId || 'custom'}::${e.chapter || '未分类'}`;
            if (!map[key]) map[key] = { bankId: e.bankId || 'custom', chapter: e.chapter || '未分类', done: 0, correct: 0, wrong: 0 };
            map[key].wrong += 1;
          }
        }
        const groups = {};
        Object.keys(map).forEach(k => {
          const x = map[k];
          if (!groups[x.bankId]) groups[x.bankId] = { bankId: x.bankId, done: 0, correct: 0, wrong: 0, chapters: [] };
          const g = groups[x.bankId];
          g.chapters.push({
            chapter: x.chapter, done: x.done, correct: x.correct, wrong: x.wrong,
            acc: x.done > 0 ? Math.round(x.correct * 100 / x.done) : 0
          });
          g.done += x.done; g.correct += x.correct; g.wrong += x.wrong;
        });
        const banks = Object.keys(groups).map(k => {
          const g = groups[k];
          g.acc = g.done > 0 ? Math.round(g.correct * 100 / g.done) : 0;
          g.chapters.sort((a, b) => b.wrong - a.wrong || b.done - a.done);
          return g;
        }).sort((a, b) => b.wrong - a.wrong || b.done - a.done);
        return json({ banks, totals: { users: userCount, wrongs: wrongTotal, topics: Object.keys(map).length } });
      }

      return error('Not Found', 404);
    } catch (e) {
      const err = /** @type {any} */ (e);
      return error(err.message || 'Server Error', err.status || 500);
    }
  }
};
