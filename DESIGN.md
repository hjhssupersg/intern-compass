# DESIGN.md

## 1. 项目背景与目标
- 背景：找实习的大学生每天要看大量岗位 JD，信息散落在各个招聘平台，容易出现三个问题：错过截止日期、不清楚自己投到哪一步、不知道该补哪些技能。
- 目标用户：准备找互联网大厂实习的在校大学生（尤其是计算机相关专业）。
- 核心目标：
  1. 粘贴一段 JD，3 秒内得到结构化结果（公司、岗位、技术栈、截止时间）。
  2. 用看板一眼看清所有投递的进度和临近的截止日期。
  3. 根据所有岗位的高频技术要求，告诉用户"最该先补什么"。
- 成功标准：评委打开公网链接，不看说明书，1 分钟内能完成"粘贴 JD → 看板出现卡片 → 看到差距分析"；手机和电脑上都能顺畅使用。
- 项目性质与约束：比赛项目；1 人开发；必须用 Qoder 完成开发和部署，部署到 Qoder Sites；评分不看技术复杂度，看重问题真实性、可用性、体验与设计、Qoder 使用深度。

## 2. 范围与非目标
**要做（必须）**：
- JD 粘贴与解析，解析结果经用户确认后保存
- 大模型增强解析（AI 优先、失败自动降级词典）—— M3-2 已实现（2026-12-16），契约见 §8、流程见 §9、决策与实测数据见 §14
- 投递看板（6 个状态列，可拖拽，截止倒计时）
- 我的技能清单（勾选已掌握的技术标签）
- 差距分析（高频但未掌握的技术排行）
- 首次打开自动载入示例数据，看板上方常驻"添加示例 / 撤销示例"按钮
- 顶部"本周要处理"提醒条（7 天内截止的岗位，含已过期与 Offer）—— M5 已实现（2026-12-02），口径见 §8/§9
- 岗位匹配度（技能重合率）与一句话理由 —— 已实现（2026-12-14，原"可以做"第 1 项），口径见 §8/§9

**可以做（时间允许，按顺序，做完一项再做下一项）**：
1. 面试复盘记录，汇总高频面试题
2. 深色模式

（2026-12-20 用户确认：上述剩余两项均不做，项目范围到此收官）

**明确不做**：
- 账号注册登录、多设备同步、后端存储（指业务数据存到服务端；§14 所述无状态的大模型解析调用不落库，不属于本条）
- 自动爬取招聘网站
- 简历上传与解析
- 任何需要用户先配置才能使用的东西
- 多语言（只做简体中文）

## 3. 用户与使用场景
| 角色 | 想做什么 | 关键场景 |
|---|---|---|
| 大二/大三学生（主要用户） | 管理投递、不错过截止、知道该补什么 | 刷到岗位 → 复制 JD → 粘贴入库；每周查看看板；决定接下来学什么 |
| 评委（体验者） | 快速判断作品是否有用、是否好用 | 点开链接 → 看到示例数据 → 粘贴一段 JD → 拖一张卡片 → 看差距分析 |

## 4. 技术栈
版本以首次 `npm install` 后 `package.json` 锁定的为准，下表为主版本要求，不得随意升级。

| 类别 | 选型 | 版本 |
|---|---|---|
| 语言 / 运行时 | TypeScript / Node.js | TS 5.x / Node 22+（实际开发环境 Node 24） |
| 主框架 | React | 18.x |
| 构建工具 | Vite | 5.x |
| 样式 | Tailwind CSS | 3.4.x |
| 拖拽 | @dnd-kit/core + @dnd-kit/utilities | core 6.x（≥6.3）/ utilities 3.x（2026-11-28 确认：只改状态、不做列内排序，故不引入 sortable） |
| 数据库 | 无后端数据库，业务数据只存浏览器 localStorage | - |
| 大模型（仅 M3-2 解析） | DeepSeek `deepseek-chat`，由站点 Function 代理调用，密钥存为 Site Secret `DEEPSEEK_API_KEY`，前端不可见 | - |
| 缓存 / 消息队列 / 中间件 | 无 | - |
| 测试 | Vitest | 2.x |
| 部署 | Qoder Sites（静态站点） | - |

## 5. 总体架构
```
┌──────────────── 浏览器（SPA） ────────────────┐
│  App（标签切换：看板 / 我的技能 / 差距分析）      │
│    │                                          │
│  features/*  ──调用──►  lib/parser   lib/gap  │
│    │                    lib/date               │
│    └────读写────►  lib/storage.ts ──► localStorage
└────────┬───────────────────────────────────────┘
         │ 仅"粘贴 JD → 解析"这一步（可失败降级，业务数据不出本机）
         ▼
  站点 Function（functions/，无状态）──► DeepSeek API
                                         ▲ 密钥读自 Site Secret
```
- 架构风格：浏览器单页应用（SPA），无前端路由、无后端数据库；业务数据的读写全部在本地完成。M3-1 的 JD 解析在浏览器内（词典匹配）；M3-2 的大模型解析是一个无状态的服务端 Function（文本进、结构化结果出），不写库、不存用户数据、不带账号（见 §14）。
- 通信方式：组件之间通过 React 状态和上层 Context 共享数据；持久化只经过 `storage.ts`。
- 关键思路：解析、统计、日期、存储全部做成可单测的纯函数；JD 解析通过 `JDParser` 接口抽象，保证以后可以替换为大模型解析而不改界面。

## 6. 模块划分
| 模块 | 职责 | 依赖 |
|---|---|---|
| `features/jd-input` | 粘贴 JD、展示解析结果、让用户修改并确认保存 | `lib/parser`、`lib/storage` |
| `features/board` | 6 列看板、卡片、拖拽改状态、截止倒计时、匹配度徽章、卡片详情 | `lib/storage`、`lib/date`、`lib/match`、`lib/upcoming` |
| `features/skills` | 技术标签池，切换"已掌握" | `lib/gap`（岗位标签并集）、`lib/storage`、词典 |
| `features/gap` | 展示差距分析结果 | `lib/gap`、`lib/storage` |
| `lib/parser` | JD 文本 → 结构化字段 | 技术标签词典 |
| `lib/parser/llmParser.ts` | 大模型解析器（实现同一 `JDParser` 接口）：同域调用站点 Function、8 秒超时、标签规范名化、任何失败降级词典 | `lib/parser/dictionary`、`lib/parser/keywordParser` |
| `functions/`（站点 Function，非前端代码） | 无状态解析：校验入参 → 读 Site Secret 调 DeepSeek → 归一化并按 `YYYY-MM-DD` 校验截止日 → 只接受逐字出现在 JD 里的公司名 | DeepSeek HTTP API |
| `lib/job.ts` | 由解析结果生成 `Job`、生成 id、重复岗位判定 | `lib/date`、`types` |
| `lib/gap.ts` | 统计技术标签频次并对比掌握情况 | 无 |
| `lib/match.ts` | 单岗位技术要求与已掌握技能的重合率、三档评级、一句话理由 | `types` |
| `lib/date.ts` | 本地日期解析、格式化、倒计时 | 无 |
| `lib/storage.ts` | localStorage 读写、版本、容错 | 无 |
| `lib/seed.ts` | 示例数据工厂、首次载入编排、清空示例 | `lib/storage`、`lib/date` |

- 依赖规则：`features` → `lib`；`lib` 内部不得依赖 `features` 或 React；`features` 之间不得互相引用，需共享的数据通过上层 Context 传递。

## 7. 数据模型
**实体关系**：一个用户（本机浏览器）拥有多个 `Job` 和一份 `SkillState`。

**数据结构**（定义在 `types.ts`）：
```ts
type Status = 'todo' | 'applied' | 'written' | 'interview' | 'offer' | 'closed';

type InterviewStage = 'first' | 'second' | 'hr';

interface Job {
  id: string;            // 随机 id
  company: string;
  title: string;
  location?: string;
  deadline?: string;     // 本地日期 'YYYY-MM-DD'，不带时区
  techTags: string[];    // 词典中的标准标签名，如 'Redis'
  requirements: string;  // 要求摘要
  rawJD: string;         // 原始 JD 文本
  status: Status;
  interviewStage?: InterviewStage; // 面试轮次，仅 status 为 interview 时显示与生效
  note?: string;
  createdAt: string;     // ISO 时间
  isSample?: boolean;    // 是否为示例数据
}

interface SkillState {
  mastered: string[];    // 已掌握的标准标签名
}

type MatchTone = 'strong' | 'partial' | 'weak';

interface JobMatch {     // 派生结构，不写入 localStorage，由 lib/match.ts 现算
  total: number;         // 去重后的技术要求数，恒 > 0
  matched: string[];     // 已掌握的技术，按 JD 中的出现顺序
  missing: string[];     // 还差的技术，按 JD 中的出现顺序
  ratio: number;         // 0–100 的整数百分比
  tone: MatchTone;
}
```
- `JobMatch` 是**只读派生数据**：技能勾选变化后立即重算，不进存储、不参与 `Job` 的序列化，因此老数据无需迁移。

**存储结构（localStorage）**：
- `intern-compass:v1:jobs`：`Job[]` 的 JSON，永久，用户清除浏览器数据才会丢失
- `intern-compass:v1:skills`：`SkillState` 的 JSON
- `intern-compass:v1:seeded`：`"1"` 表示已载入过示例数据，避免用户清空后又被重新塞入
- 数据损坏时：将原内容备份到 `intern-compass:v1:backup:<时间戳>`，再重置为空并提示用户

**状态流转**：
```
todo → applied → written → interview → offer
任意状态 → closed（未通过 / 放弃 / 已结束）
```
看板允许在任意两列之间自由拖拽，不强制顺序。

**技术标签词典**（`lib/parser/dictionary.ts`）：
- 结构：`{ name: string; aliases: string[]; category: string }`，如 `{ name: 'Spring Boot', aliases: ['springboot', 'spring-boot'], category: '框架' }`
- 匹配时忽略大小写；英文别名要用单词边界，避免 "Java" 误匹配 "JavaScript"。

## 8. 接口契约
本项目业务数据不出本机，仅 M3-2 大模型解析通过无状态站点 Function 代理调用；以下为模块间的内部接口契约与 Function 端点契约。

```ts
type ParserSource = 'ai' | 'dictionary';

interface ParsedJD {
  company?: string;
  title?: string;
  location?: string;
  deadline?: string;     // 'YYYY-MM-DD'
  techTags: string[];
  requirements: string;
  source: ParserSource;  // 出身证明，仅活在确认表单里，不写入 Job
}

interface JDParser {
  parse(text: string): Promise<ParsedJD>;
}

// types.ts（数据结构唯一定义处）
type GapPriority = 'high' | 'medium' | 'low'
interface TagJobRef { id: string; company: string; title: string; status: Status }
interface GapItem { tag: string; jobCount: number; priority: GapPriority; jobs: TagJobRef[] }

// lib/gap.ts
interface TagCount { tag: string; activeCount: number; activeJobs: TagJobRef[] }
function collectJobTags(jobs: Job[]): TagCount[];
function computeGap(jobs: Job[], mastered: string[]): GapItem[];

// lib/storage.ts（SaveResult = { ok: boolean; error?: StorageError }）
function loadJobs(): Job[];
function saveJobs(jobs: Job[]): SaveResult;
function loadSkills(): SkillState;
function saveSkills(s: SkillState): SaveResult;
function getLastLoadError(): StorageError | null; // 读取最近一次 load 的错误，读后清除；供 UI 层弹提示
function hasSeeded(): boolean;
function markSeeded(): SaveResult;

// lib/seed.ts
function ensureSeed(): { jobs: Job[]; skills: SkillState; didSeed: boolean; saveError?: StorageError };
function addSamples(jobs: Job[]): Job[];
function removeSamples(jobs: Job[]): Job[];
```
- 统一错误类型：`StorageError = 'unavailable' | 'quota' | 'corrupted'`
- 示例数据是**显式双向操作**（2026-11-30 用户要求）：看板上方常驻"添加示例 / 撤销示例"两个按钮。`addSamples` 只补当前缺失的示例岗位（id `sample-1..6`，截止日按今天重算），重复点击不产生重复数据；`removeSamples` 只删 `isSample` 岗位。两者都以当前岗位列表为基准增删，绝不整体覆盖，用户粘贴的岗位不受影响。
- 示例的增删**一律不碰技能**（2026-12-02 用户确认 C1）：`SkillState` 从 M4 起由用户在"我的技能"页自行勾选，是用户资产而非示例内容，因此 `addSamples` / `removeSamples` 的签名里没有 `skills`——否则会出现"用户取消勾选 Java 后点添加示例它又回来"这类静默覆盖，与 2026-11-30 修掉的撤销覆盖缺陷同类。示例技能的预置只发生在首次打开的 `ensureSeed`（写入 `SAMPLE_SKILLS`）。
- load 系列保持"永远返回可用数据"的签名；加载失败（不可用 / 损坏）通过 `getLastLoadError` 暴露给界面层，由 UI 负责提示（2026-11-24 确认）。
- `ensureSeed` 仅在示例保存成功后才写 `seeded` 标记，保存失败时下次打开仍有机会载入。
- 解析错误：`parse` 对无法识别的字段返回 `undefined`，不抛异常；输入为空或过短（少于 30 字符）由调用方在界面层拦截并提示。
- `computeGap` 规则：只统计 `status !== 'closed'` 的岗位；只返回未掌握的标签；按 `jobCount` 降序，相同则按标签名排序；`jobCount >= 3` 为 high，`2` 为 medium，`1` 为 low。
- `collectJobTags` 与计数口径（M4 补充，2026-12-19 扩展岗位来源）：同一岗位里的重复标签只计一个岗位；`activeCount` 只累加进行中岗位；并集仍包含只在已结束岗位出现的标签（`activeCount: 0`，排在末尾），供技能页作为标签池来源；排序按标签名忽略大小写，避免依赖运行环境 ICU。每个标签同时收集去重后的进行中岗位引用 `activeJobs: TagJobRef[]`（`id / company / title / status`，按 `jobs` 输入顺序），`closed` 岗位不进入 `activeJobs`（只在已结束岗位出现的标签 `activeJobs: []`），`activeCount` 恒等于 `activeJobs.length`。`computeGap` 在 `collectJobTags` 之上过滤掉 `activeCount === 0` 与已掌握标签，并把 `activeJobs` 透传给 `GapItem.jobs`，两个页面共用同一条计数路径，不会出现"技能页显示 2、差距页显示 3"或"技能页显示 2、差距页只列 1 个"的口径分裂。`TagJobRef` 与 `jobs` 均为内存派生数据，不写入 `localStorage`。

**M3-1 词典解析的实际落点（2026-11-30 实现后同步）**：
- `ParsedJD`、`JDParser` 定义在 `types.ts`（数据结构唯一定义处）；`lib/parser/keywordParser.ts` 导出 `createKeywordParser(today?)` 与默认实例 `keywordParser`，注入 `today` 便于单测固定"年份缺失"的推断基准；M3-2 的大模型解析器实现同一 `JDParser` 接口即可替换，界面层不改。
- 字段抽取按行启发式：公司取【】括号 → "公司/招聘单位"等关键词后的值 → 首行分隔符前的片段；岗位取"岗位/职位/招聘"关键词后的值并切掉职责词；地点用 `CITY_NAMES` 城市表匹配；截止日期只在含"截止/截至/截到/deadline/有效期"的行里取日期，其余日期视为无关。
- 技术标签用 `lib/parser/dictionary.ts` 的 `matchTechTags`：ASCII 别名按字母数字边界匹配（避免 Java 命中 JavaScript、Go 命中 GitHub），中文别名按子串匹配；命中范围被更长标签完全包含时丢弃短标签（Spring Boot 优先于 Spring）。
- `lib/date.ts` 的 `parseDeadline(fragment, today)` 支持 `2026年7月30日`、`2026-7-30`、`2026.7.30`、`20260730`；无年份时以今天为基准，今年未过取今年、已过取明年；非法日期（2月30日、13.45）返回 `null`，不使用 `toISOString()`。
- 界面层调用 `isJdTextTooShort(text)`（阈值 30 字）禁用"解析"按钮；`suggestTags(filter, selected)` 供手动补标签挑选（无关键词给常用推荐，最多 12 个）。

**真实招聘网站 JD 的鲁棒性加固（2026-12-01，用户提供的两段真实 JD 驱动）**：
- `lib/parser/cleanup.ts`：剥离薪资写法（`15-20k`、`300-400元/天`、`13 薪`、`面议`）及其残留分隔符，薪资模式要求后半段带单位，日期不会被误删；福利/联系方式等杂讯行不进要求摘要；公司名尾部括号补充去掉（"卓望数码（中国移动控股）"→"卓望数码"）；城市多于 2 个时显示"北京、广州 等 4 地"。
- 公司名新增"标题 — 公司"末段规则，并按机构后缀（公司/集团/研究院/事业部/实验室/中心）兜底，避免"腾讯云智**研发**子公司"被岗位关键词误杀。
- 截止日期触发词由"截止/截至/deadline/有效期"扩到 `投递|报名|申请|招满|有效期`（覆盖"12月20日前投递"），并用排除词 `入职|报到|成立|发布|更新|面试|出生` 挡住无关日期；一行内有多个日期时取最晚的一天（`lib/date.ts` 的 `parseDeadlineEnd`，覆盖"投递时间：2026.11.1-2026.12.20"这类区间），无年份区间先按区间符号切段再解析。
- 要求摘要改为打分取前 3 行（要求/技术栈 > 加分/优先 > 职责/经验），按原文顺序用"；"拼接，仍限 160 字。
- 词典新增大模型生态标签：LLM（大模型）、Agent、Prompt 工程、RAG、向量数据库、LangChain、Dify、MCP、NLP、模型微调；AI 类标签独立在 `lib/parser/aiTerms.ts`（词典文件受 200 行上限约束），全量 98 个标签。

**M3-2 大模型解析（2026-12-16 启用，`feat/m3-2-llm-parser`）**：

```ts
// types.ts：ParsedJD 已含 source: ParserSource，界面据此区分提示文案（见上方定义）

// lib/parser/llmParser.ts
const LLM_ENDPOINT = '/functions/v1/app/parse'
const LLM_TIMEOUT_MS = 8000
const LLM_MAX_CHARS = 8000
type LlmFailure = 'network' | 'timeout' | 'http' | 'bad_response' | 'text_too_long'
interface LlmParseOutcome { parsed: ParsedJD; via: 'ai' | 'dictionary'; failure?: LlmFailure }
function canonicalizeTags(tags: unknown): string[]
function normalizeLlmPayload(raw: unknown): ParsedJD | null
function createLlmParser(deps?: { fetchImpl?: typeof fetch; timeoutMs?: number; fallback?: JDParser }): LlmParser

// functions/（Deno 边缘运行时，与前端不共享类型文件）
// POST /functions/v1/app/parse  body { text } → 200 { ok: true, parsed } | 4xx/5xx { ok: false, error }
```
- **`source` 是解析结果的出身证明**：AI 成功为 `'ai'`，词典（含降级）为 `'dictionary'`；`Job` 不存这个字段，它只活在确认表单里，用于决定横幅文案。降级后仍是可用的完整结果，不出现"解析失败"死角。
- **AI 优先、自动降级**（用户 2026-12-14 选定策略 A）：`createLlmParser` 默认先打 Function，网络异常 / 超时 / 非 2xx / 载荷结构不合法 / 文本超 8000 字五种情况一律回退词典，`failure` 记录原因供上层诊断，界面无需处理错误分支。
- **超时口径**：前端 8 秒（`AbortController`），Function 内部对 DeepSeek 15 秒；前端先超时即降级，不等服务端。
- **company 只接受逐字命中**（沙箱实测后加，2026-12-16）：模型会把"旷视科技"写成"量子科技"、把"星辰科技"写成"超星科技"，凭空公司名会连带污染"公司 + 岗位"重复判定，所以 Function 侧要求公司名去掉空白后能在 JD 原文里子串匹配到，否则省略该字段；前端再用词典的确定性抽取补位（只补 `company`，其余字段仍以 AI 为准），避免必填项留空。
- **技术栈名称归一化**：AI 返回的标签按 `ALL_TAG_NAMES` 忽略大小写映射成词典规范名（`java` → `Java`），词典外的标签（如自研框架）保留原样，保证徽章、技能页、差距分析共用同一套名字。
- **错误体是机器可读码**，不把上游响应原文透给前端，避免把 `authorization` 头一类的排查信息带进浏览器；Function 日志不记录密钥。
- 无状态：Function 不写数据库、不落文件、不下发 Cookie，同一段文本两次调用只可能因模型本身而不同。

**卡片删除与详情（2026-12-01，`feat/job-delete-detail`）**：
- `lib/board.ts` 新增 `removeJob(jobs, jobId)`：按 id 删除；目标为示例岗位（`isSample`）时原样返回——示例岗位只能通过"撤销示例"整体移除，不允许单删。
- 卡片右上角 × 按钮仅对非示例岗位渲染，示例卡同位置显示"示例岗位"小标签（靛蓝 chip，验收反馈补充）；× 为白底 + 描边 + 深灰图标，hover 变红，保证在窄卡片上可辨识。点 × 弹二次确认"确认删除「公司 · 岗位」吗？删除后无法恢复。"（取消 / 删除）。× 与面试轮次按钮均阻止事件冒泡到拖拽触发区，长按不误拖、点击不误开详情。
- 点击卡片（非 ×、非轮次按钮）打开只读详情弹窗 `features/board/JobDetailModal.tsx`：岗位、公司与地点、状态（含面试轮次）、截止日与倒计时（≤3 天标红）、技术栈、要求摘要、备注（有才显示）、添加时间、JD 原文（折叠区，纯文本）。拖拽刚结束时派发的 click 不视为查看详情（`DraggableJobCard` 用 isDragging 标志抑制）。
- 本组功能不属于 M3 任务（用户 2026-12-01 明确），M3-2 在其后开工。

**M5 提醒条与键盘拖拽（2026-12-02，`feat/m5-polish`）**：

```ts
// lib/upcoming.ts
const UPCOMING_WINDOW_DAYS = 7
interface UpcomingItem { job: Job; days: number }
function collectUpcoming(jobs: Job[], today?: string, windowDays?: number): UpcomingItem[];
function countdownText(days: number): string; // 已过期 N 天 / 今天截止 / N 天后截止
```
- `collectUpcoming` 为纯函数，`today` 与 `windowDays` 可注入便于单测；纳入条件为 `status !== 'closed'` 且 `deadline` 存在且 `daysUntil <= windowDays`——因此**已过期（天数为负）也进提醒条**，`offer` 状态同样计入（用户 2026-12-02 确认口径"都要"）。
- 排序按剩余天数升序，同一天按"公司 岗位"小写比较，不用 `localeCompare`（避免依赖运行环境 ICU，与 `lib/gap.ts` 同口径）。
- `countdownText` 由提醒条与 `JobDetailModal` 共用，倒计时文案只有一处定义。
- 键盘拖拽的三个可注入项集中在 `features/board/keyboardDnd.ts`（BoardPage 受 200 行上限约束，故拆出）：`BOARD_KEYBOARD_CODES`（空格拾取/放下、Esc 取消、Tab 结束；**Enter 不列入触发键**，留给"回车打开详情"）、`BOARD_ANNOUNCEMENTS` + `BOARD_SCREEN_READER_INSTRUCTIONS`（中文播报与操作说明）、`boardKeyboardCoordinates`（左右方向键在可见放置区之间换列）、`useBoardCollisionDetection()`（鼠标/触摸用 `pointerWithin`，键盘拖动用 `closestCenter`）。

**岗位匹配度（2026-12-14，`feat/m5-responsive-match`，§2 原"可以做"第 1 项）**：

```ts
// lib/match.ts
const MATCH_STRONG_AT = 70   // ratio >= 70 → strong（匹配度高）
const MATCH_PARTIAL_AT = 40  // 40 <= ratio < 70 → partial（部分匹配）；否则 weak（差距较大）
const MATCH_TONE_LABELS: Record<MatchTone, string>
const NO_MASTERED_HINT: string;  // 一个技能都没勾时的引导文案
const NO_TAGS_HINT: string;      // 岗位没有解析出技术要求时的说明
function computeJobMatch(job: Job, mastered: string[]): JobMatch | null;
function computeMatches(jobs: Job[], mastered: string[]): Map<string, JobMatch>;
function matchReason(match: JobMatch | null | undefined, masteredCount: number): string;
```
- 口径：`ratio = |已掌握 ∩ 岗位 techTags| / |去重后的 techTags|`，四舍五入取整；比较时忽略大小写与首尾空白（技能勾选与词典标签来自不同页面，不能要求字符串完全相等）。
- `techTags` 为空（或全是空白）的岗位返回 `null`，**不产出 0% 的假匹配**——这类岗位是"算不出"，不是"完全不匹配"，界面按 `NO_TAGS_HINT` 说明。
- `closed` 岗位照算：用户回看已结束岗位时仍需要知道当时差在哪。
- `computeMatches` 返回 `id → JobMatch` 索引，由 `BoardPage` 用 `useMemo` 一次算完，卡片、拖拽浮层、详情弹窗共用同一份结果，避免三处口径分裂；`mastered` 为空时直接返回空 Map（整体不显示徽章）。
- `matchReason` 是详情页"一句话理由"的唯一出口，按五档分支出文案：未勾选技能 → 引导去技能页；无技术要求 → 说明算不出；`missing` 为空 → "N 项技术要求你都已经掌握了"；`matched` 为空 → "N 项技术要求里你还不具备，建议先补 X、Y"；其余 → "X/N 项已掌握，还差 A、B 等 K 项"。缺失项最多点名 2 个，剩余用"等 K 项"收口，避免窄屏换行长串。

## 9. 核心业务流程
**主链路 A：粘贴 JD 入库**
1. 用户点击"＋ 粘贴 JD"，弹出输入框（`components/Modal`，Esc 与遮罩点击可关闭）。
2. 用户粘贴 JD 文本，点击"解析"（不足 30 字时按钮禁用并提示字数）。
3. 点击后按钮进入"解析中…"禁用态；`JDParser.parse`（M3-2 起为 `llmParser`）先调用站点 Function 走 DeepSeek，8 秒内成功则返回 `source: 'ai'`，任何失败自动回退词典返回 `source: 'dictionary'`。界面展示为可编辑表单（公司、岗位、地点、截止日期、技术标签、要求摘要），另有"查看 JD 原文"折叠区。
4. 表单顶部横幅按来源分两色：AI 成功是靛蓝"AI 已完成识别，结果可能有偏差，请核对后加入看板"；降级是琥珀"已用词典解析（AI 暂不可用），识别可能有偏差，请核对后加入看板"。两者都必须由用户确认才入库。
5. 用户修改后点击"加入看板"，生成 `Job`（状态 `todo`），写入存储，看板出现卡片并自动切回看板标签页。

异常分支（必须实现并测试）：
- 文本为空或少于 30 字符：禁止解析，提示"请粘贴完整的岗位描述（至少 30 字，当前 N 字）"。
- 解析不出任何技术栈：仍展示表单，标签区提示"没有识别到技术栈，可手动添加"，用户可用搜索框或推荐 chips 手动补标签；搜索无结果时提示"词典里没有"×"，可在下方要求摘要里补充说明"。
- 解析不出公司或岗位：对应字段留空，点"加入看板"时提示"公司和岗位是必填项，补充后才能加入看板"，必填星号与字段描边变红。
- 存在相同"公司 + 岗位"（忽略大小写与空格）的岗位：进表单即提示"已存在「X · Y」，确认仍要添加请再点一次"，主按钮文案变为"仍要加入看板"，第二次点击才写入。
- 截止日期已过：表单提示"该截止日期已过 N 天，卡片会显示"已过期""，不阻止加入（看板照常标红）。
- 表单内容尚未入库就关闭（点 ×、遮罩或 Esc）：二次确认"这段 JD 还没有加入看板，确定放弃吗？"，提供"继续编辑 / 放弃并关闭"（2026-11-30 用户确认采用二次确认）。
- 存储失败（不可用 / 写满）：卡片保留在内存中，顶部显示"当前无法保存到浏览器存储，刷新后数据会丢失。"。
- JD 原文与所有字段一律按纯文本渲染，不使用 `dangerouslySetInnerHTML`。

**主链路 B：看板拖拽改状态**
1. 用户拖动卡片到另一列（手机 <768px 单列视图下为长按卡片拖到状态 chips）。
2. 更新该 `Job.status`，写入存储。
3. 若拖入 `closed` 列，卡片变灰；截止倒计时不再标红。

异常分支：拖拽到列外则回弹原位；存储失败时同上提示。

卡片补充操作（2026-12-01，规则详见 §8）：点击卡片打开只读详情弹窗；非示例卡片右上角 × 删除（二次确认）；示例卡片无 ×。

拖拽实现（2026-11-28 确认）：core droppable 模型——列与手机 chips 为放置区（`data.status` 标识），卡片 `useDraggable`，`DragOverlay` 跟手浮层，`pointerWithin` 碰撞；MouseSensor 与 TouchSensor 统一 delay 200ms / tolerance 8px 长按触发（电脑与手机手感一致，2026-11-28 用户确认），tolerance 允许按住时轻微手抖且不与滚动冲突；列高随内容（不拉伸对齐）；离开面试列保留 `interviewStage`；拖拽落列成功后手机单列视图自动切换到目标状态（避免卡片离开当前列后看似消失）。

**主链路 B-2：键盘拖拽改状态**（M5 可访问性，2026-12-02 实现，用户选定方案 B1 = 真键盘拖拽）
1. Tab 依次聚焦看板卡片（`role="button"` + `tabIndex 0` + `aria-roledescription="可拖动的岗位卡片"`），屏幕阅读器读出 §8 的中文操作说明。
2. 空格拾起：卡片 `aria-pressed` 变 true、原位半透明，播报"「公司 · 岗位」当前位置：某状态"，焦点始终留在卡片上。
3. 左/右方向键在六个状态之间移动，每换一列播报新位置；空格放下（同 `onStatusChange` 落库，与鼠标拖拽共用出口），Esc 取消并播报"保持原状态"。
4. 回车 = 打开只读详情，不启动拖拽；焦点在卡片内 × 或轮次按钮上时空格/回车归按钮，不冒泡成拖。

键盘拖拽的两个技术要点：dnd-kit 的 `pointerCoordinates` 在键盘触发时是"相对起点位移"而非屏幕坐标，`pointerWithin` 判不出目标，因此键盘路径改用 `closestCenter`（`useBoardCollisionDetection` 按 `activatorEvent.type === 'keydown'` 分流，鼠标/触摸仍保留"拖到列外回弹"）；`<1280px` 看板行是横向滚动容器，KeyboardSensor 会走"滚动容器但不更新坐标"的分支，故 `scrollBehavior: 'auto'` 让方向键用瞬时滚动把目标列移到卡片下方。隐藏的列与 chips 量出来是 0 尺寸，坐标计算里要滤掉，否则目标会跑到屏幕左上角。

**提醒条"本周要处理"**（M5，2026-12-02，原 §2"可以做"第 1 项）
1. 看板上方渲染 `collectUpcoming(jobs)`：标题"本周要处理"+ 实心圆角计数角标"N 个"（左侧带警示图标），副标题说明"7 天内截止的岗位，其中 N 个已过期"（无过期则不显示该从句）；整条提醒栏按紧迫度切换双色：存在 `days <= 3` 或已过期项（负数天同样命中 `days <= 3`）时为玫红语义，全部为 4–7 天截止时为琥珀语义。
2. 每个岗位一枚 pill：`公司 · 岗位` + `倒计时 · 状态名`；pill 统一白底配清晰描边（≤3 天与已过期用玫红描边/文字，其余用琥珀描边/文字），与语义底色拉开反差；点击 pill 直接定位到该岗位所在列（窄屏横向滚动到视口内）并打开只读详情。
3. 超过 8 条折叠，末尾提示"另有 N 个较晚截止的未显示"（列表按紧迫度升序，折叠掉的是较晚截止的）。
4. 无符合条件的岗位时整条不渲染，看板回到 M4 形态。
5. 窄屏（<768px）pill 走横向单行滚动（与看板状态 chips 同一交互语言），md 以上恢复自动换行；折叠提示"另有 N 个"在两种模式下都位于滚动区之外，始终可见（2026-12-14 响应式复查修复，见 §15）。

**岗位匹配度**（2026-12-14，§2 原"可以做"第 1 项，计算口径见 §8）
1. 用户在"我的技能"勾选后，看板卡片页脚右侧出现"匹配 N%"徽章（三档交通灯实心配色：≥70 翠绿 / ≥40 琥珀 / 其余玫红，白字），鼠标悬停 `title` 给出档位名与"已掌握 X/N 项"。
2. 点击卡片进详情：新增"岗位匹配度"字段，含档位徽章、`ratio` 进度条与 `matchReason` 一句话理由；技术栈 chips 同步按"已掌握（靛蓝）/ 还差（琥珀）/ 无法判定（中性灰）"上色，并附一行色值说明。
3. 一个技能都没勾时徽章整体不出现（避免六张卡全是 0% 的误导），详情页对应位置显示"先去「我的技能」勾选已掌握的技术，才能算出匹配度"。
4. 岗位没有解析出技术要求时同样不显示徽章，详情页显示"这个岗位没解析出技术要求，暂时算不出匹配度"。
5. 拖拽浮层里的卡片带同一枚徽章（`DragOverlay` 复用 `JobCard`），滚动列表中的匹配度随技能勾选实时变化并持久化。

**面试轮次细分**：面试列卡片提供［一面］［二面］［HR面］三个切换按钮，点击更新 `interviewStage` 并立即持久化；其他列不显示该组按钮，字段值保留（2026-11-28 确认）。

**主链路 C：技能勾选与差距分析**（M4，2026-12-02 实现）
1. "我的技能"页分三块：顶部已掌握概览（chip 点一下即取消勾选）、"你的岗位里出现的技术"（`collectJobTags` 的并集，chip 带进行中岗位数徽标，超过 12 个折叠为"展开全部 N 个标签"）、"从技术词典补充勾选"（默认收起，展开后是搜索框，无输入时给 10 个常用推荐，有输入时按关键词过滤全部 98 个词典标签）。岗位标签区标题旁提供"查看对应岗位 / 收起岗位来源"开关（默认收起保持高频勾选紧凑）：每个 `SkillChip` 的悬停 `title` 给出该技术出现的进行中岗位摘要；展开后按标签逐行展示左侧技能 chip（仍可点选切换掌握态）与右侧对应的进行中岗位胶囊（`公司 · 岗位`，`activeJobs` 为空时标明"仅出现在已结束岗位"），点击岗位胶囊调用 `onOpenJob(job.id)` 原地打开只读详情，关闭后仍停留在"我的技能"且展开态保留。
2. 点 chip 切换"已掌握"，立即写存储；岗位区已列出的标签不在词典区重复出现，若搜索命中的正是岗位区标签，提示到上方勾选。
3. 已掌握概览区在存在未掌握的进行中标签时显示"看差距分析（待补 N 项）"，点击直接切到差距页。
4. "差距分析"页渲染 `computeGap` 排行：序号、标签名、"出现在 N 个进行中的岗位"及其下方的具体岗位胶囊（`item.jobs`，`公司 · 岗位`）、优先级徽章（high=优先补、medium=建议补、low=可以看看），行左侧同色色条；点击岗位胶囊调用 `onOpenJob(job.id)` 原地打开只读详情，关闭后仍停留在"差距分析"；单个技能关联岗位超过 4 个时默认只展示前 3 个并提供"展开其余 N 个 / 收起"开关；标题显示"还有 N 项技术待补"、统计口径说明与 top 3 建议。
5. 跨页详情（2026-12-19）：`detailJobId` 状态与唯一的 `JobDetailModal` 渲染提升到 `App.tsx`，`BoardPage`、`SkillsPage`、`GapPage` 共用 `onOpenJob(jobId)` 入口；`App` 用 `computeJobMatch(detailJob, skills.mastered)` 现算单岗位匹配度并传入 `masteredCount`，三个页面打开详情一致、不切换当前标签页。

异常分支（均已实现并自测）：
- 没有任何岗位：差距页空状态"还没有岗位可以分析"并引导粘贴 JD；技能页岗位区提示"你的岗位里还没有出现技术标签……"，词典区仍可单独勾选技能。
- 未勾选任何技能：所有进行中标签都算待补，差距页顶部琥珀色提示"你还没有勾选任何技能，下面把全部技术要求都算成了待补，先去勾选结果会更准"，附"去勾选技能"按钮直接切页。
- 全部已掌握（或仅剩已结束岗位的技术）：标题改为"没有待补的技术"，列表换为空状态"进行中的岗位你都已经会了"。
- 存储失败：沿用顶部红色提示条（与看板共用 `persist` 出口）。

**首次打开**：检测 `seeded` 标记，不存在则载入 5～6 条示例岗位（标记 `isSample`）和若干已掌握技能。看板上方**常驻**"添加示例 / 撤销示例"两个按钮（2026-11-30 用户要求，取代原先会消失的"清空示例/撤销"提示条）：添加示例补齐 6 个示例岗位，撤销示例只移除示例岗位；两者都不改动技能列表（2026-12-02 确认），用户自己粘贴的岗位与在技能页勾选的技术始终保留；刷新后按钮仍在，示例为 0 时也能一键加回。

## 10. 关键技术决策及理由
| 决策 | 理由 | 备选方案及放弃原因 |
|---|---|---|
| 纯前端 + localStorage | 免登录、打开即用，评委上手零成本；也避免依赖 Qoder Sites 的后端能力 | 后端 + 数据库：需要账号体系，增加评委使用门槛，且部署不确定 |
| JD 解析先用关键词词典，大模型作为后续增强 | 词典离线可用、结果稳定、响应快，M3-1 即可跑通主流程；大模型调用需保护密钥，只能放服务端（用户 2026-11-25 决策采用，2026-11-30 确认排在 M3-2） | 一开始只依赖大模型：一旦不可用整个主流程失效，且需先解决部署与密钥；前端直连大模型：会泄露密钥 |
| 解析结果必须经用户确认 | 规则解析会出错，不能让错误数据直接入库 | 全自动入库：错误数据会污染差距分析 |
| `JDParser` 接口抽象 | M3-2 新增 `llmParser.ts` 实现（经站点 Function 调模型），界面层未改 | 解析逻辑写死在组件中：以后替换要大改 |
| 不用前端路由，用状态切换标签 | 避免静态部署后刷新 404 | React Router：需要部署端配置回退规则，风险不确定 |
| 截止日期存本地日期字符串 | 避免 UTC 转换造成日期差一天 | 存 ISO 时间戳：时区换算易出错 |
| 看板允许自由拖拽 | 真实投递流程不一定线性（比如笔试后直接挂） | 强制顺序流转：限制用户 |
| 示例数据首次自动载入 | 评委打开即可看到完整效果，不用自己准备 JD | 空白起步：评委需要先找 JD，体验差 |

## 11. 非功能性需求
- 性能：首屏加载小于 2 秒（普通宽带）；词典解析 1 篇 JD 小于 100ms；大模型解析端到端小于 3 秒并显示加载态，超时或失败自动降级到词典解析。2026-12-16 公网实测：同域 Function + DeepSeek 暖实例 1.3–1.8 秒、冷启动首请求约 3.4–4.8 秒（含云端往返），均低于前端 8 秒降级线，冷启动那次会顶到 §11 的 3 秒软指标——按"可等待但有加载态"接受，不为此引入预热。100 张卡片拖拽流畅。
- 安全与隐私（M3-2 补充）：模型密钥只存在于站点 Secret，前端源码与构建产物里都不出现；发往服务端的只有用户主动粘贴的那一段 JD 文本，服务端不记录、不入库。
- 一致性与幂等：每次状态变更立即写入存储；示例数据只载入一次（`seeded` 标记）。
- 安全与隐私：JD 文本按纯文本渲染；所有数据只保存在用户本机浏览器，不上传；前端不得出现任何密钥。
- 可靠性：存储不可用、数据损坏时界面不崩溃，有明确提示，且有备份。
- 可访问性：可点击元素有明确的悬停和焦点状态；文字与背景对比度足够；按钮最小点击区域约 40px。
- 兼容性：最新版 Chrome / Edge / Safari；手机宽度 375px 起可用。

## 12. 部署与运行环境
- 依赖组件及版本：仅 Node.js 22+（构建时；实际开发环境 Node 24）。
- 编排方式：无，不使用 Docker。
- 端口规划：开发服务器 5173。
- 配置管理：前端无环境变量、无 `.env`；M3-2 的唯一配置是站点 Secret `DEEPSEEK_API_KEY`——由用户在站点设置里录入，部署时在 `prepare_site.secretNames` 声明，Function 内用 `Deno.env.get` 读取；密钥值不进入代码、构建产物与日志。
- 本地启动顺序：`npm install` → `npm run dev`。
- 本地调试真实 AI 链路：`vite.config.ts` 的 dev server 将 `/functions` 代理至已部署站点并改写 `Origin` / `Referer` / `User-Agent` 以通过站点网关校验；仅开发服务器生效，不进入 `dist/`，本地无需配置密钥。代理调用的是线上已部署的 Function 版本，不调试本地 `functions/` 源码改动。
- 部署：执行 `npm run build`，将 `dist/` 作为静态站点通过 Qoder 部署到 Qoder Sites；部署后用手机和电脑各打开一次公网链接验证。
- 当前部署状态（2026-12-20）：公网线上为 2026-12-16 部署的 M3-2 版本（`index-41H3Tkuc.js` / `index-B_aFG551.css`）；2026-12-19 合并 `main` 的界面优化尚未部署（本地最新构建产物为 `index-BuGGQKCI.js` / `index-Bwll-Czh.css`）。用户告知 Qoder 账户暂无余额、无法部署最新产物到 Qoder Sites，已确认暂时搁置部署，待余额恢复后再执行构建上传与公网复验；源码、测试与本地运行不受影响。

## 13. 里程碑与任务拆分
| 里程碑 | 内容 | 完成标志 |
|---|---|---|
| M1 骨架与部署 | 项目初始化、三个标签页骨架、示例数据与存储封装、首次部署 | 公网链接可访问，三个标签可切换，示例数据显示正常 |
| M2 看板 | 6 列看板、卡片、拖拽、截止倒计时、持久化 | 拖拽改状态刷新后仍在，手机可拖拽，3 天内截止标红 |
| M3-1 JD 录入与词典解析 | 粘贴弹窗、`JDParser` 接口与关键词词典解析、确认表单、异常分支 | 示例 JD 能正确解析入库，所有异常分支有提示，解析有单元测试 |
| M3-2 大模型解析增强（2026-12-16 启用并上线） | 先小实验验证延迟/成本，再接服务端 Function + DeepSeek，失败自动降级到词典 | **已达成**：临时私有沙箱实测 6/6 成功、JSON 100%（§14）；主站 `functions/` + `lib/parser/llmParser.ts` 落地，公网复验 AI 横幅与字段正确、超 8000 字走词典降级；解析层新增 24 个单测（18 llmParser + 6 Function 信封） |
| M4 技能与差距分析 | 技能勾选、`computeGap`、差距页 | 勾选技能后排行实时变化，有单元测试 |
| M5 打磨 | 空状态、动效、响应式、可访问性、加分项 | 主流程在桌面和手机上流畅，无控制台报错。**前三项 2026-12-14 用户验收通过并合并 main（`652403f`）、推送 origin 后部署上线（action `5da38c41`，线上产物 `index-BP6Czd1f.js`）**：空状态与动效复查（含 `prefers-reduced-motion`）、键盘拖拽可访问性（方案 B1）、"本周要处理"提醒条；**响应式复查与加分项第 1 项（岗位匹配度）2026-12-14 用户验收通过，合并 main（`c7225a6`）、推送并部署（action `938b5a43`，线上产物 `index-CIaP9Mql.js`）**——375/768/1024/1280/1440/1920 六档实测、看板超宽屏封顶、提醒条窄屏横滚；**2026-12-19 追加的"技能/差距页岗位来源与跨页岗位详情、提醒栏醒目化、匹配度交通灯配色"已验收通过并合并 main（`436d25c`）**，因 Qoder 账户暂无余额暂未部署到公网（见 §12 当前部署状态）；剩余加分项（面试复盘记录、深色模式）2026-12-20 用户确认不做 |

## 14. 风险与待决问题
- 【已确认 2026-11-25】Qoder Sites 支持服务端 Function、数据库与 Secret（密钥放服务端），具备安全调用大模型的条件。**用户已决策采用大模型解析（2026-11-25）**。
- 【已确认 2026-11-30，后续实验与 M3-2 均已完成】当时决定将 M3 拆为 **M3-1（关键词词典解析，纯前端，先做）** 与 **M3-2（大模型解析增强，后做，可选）**：M3-1 即可满足 §13 的 M3 完成标志且不引入任何后端依赖；M3-2 开工前先做小实验验证延迟 / 成本 / 套餐支持再定路径（见下方 12-02 与 12-16 记录）。**降级策略**：大模型不可用、超时或失败时自动回退词典解析并在界面提示，词典因此永久保留（§10 已同步）。本条所述服务端调用为无状态解析，不涉及后端存储与账号，仍在 §2"明确不做"范围之外。
- 【实验已做，2026-12-02 补记文档】M3-2 的实现路径小实验早在 2026-11-30 的一次会话中已完成（当时未写入本文档）：搭建临时私有站点部署解析 Function 并配置 Secret，两种方案各跑 3 轮，**Function + 自带 key 平均 685ms、Qoder Cloud Agents 平均 2.21s，JSON 解析成功率均为 100%**，结论倾向 Function 方案，实验资源已清理；踩坑是模型名配置值含空格会导致调用失效，需 `trim()`。该组数据按用户确认补记，本次会话未复现。**2026-12-02 用户曾决定暂时搁置 M3-2，2026-12-14 重新启用**（本轮范围经用户确认：DeepSeek + 站点 Function + 自建密钥，先临时私有沙箱验证再上主站）。
- 【M3-2 已实现，2026-12-16】沙箱复验（临时私有站点，6 段 JD）：DeepSeek 解析成功率 100%、浏览器端到端暖实例 1.1–1.6 秒（上游 574–1077ms）、冷启动首请求约 4.9 秒；6 种异常分支均在 1.1 秒内返回稳定错误码且响应体不含密钥。词典按 §10 永久保留为降级路径，AI 不可用时主流程完全可用（已实测：横幅转琥珀、字段仍由词典填全）。
- 【M3-2 已知边界】模型会把公司名"改写"而非"摘录"（实测把"旷视科技"答成"量子科技"、"星辰科技"答成"超星科技"，同一段短 JD 两次调用给出过两个不同公司名），因此 §8 规定 company 只接受逐字出现在原文里的值，否则省略并由词典抽取补位；这也是"解析结果必须经用户确认"（§10）在本里程碑被真正用到的原因。技术栈、岗位名、地点、截止日在多轮实测中未出现编造。
- 【已确认 2026-11-25】Qoder Sites 不代跑构建：本地 `npm run build` 后将 `dist/` 作为产物目录上传（`prepare_site` 的 `webDirectory: "dist"`）；开启 `spa: true` 后刷新回退到 index.html，公网实测刷新不 404。
- 【已确认 2026-11-25】localStorage 在站点域名（*.qoder.zone）下读写正常：示例载入、清空、刷新不重塞均公网实测通过。
- 【已确认】产品正式名称为"实习罗盘"，主色为靛蓝（2026-11-23 确认）。
- 【2026-12-20 用户确认的收官决策】① 最新 `main` 产物的公网部署暂时搁置：Qoder 账户暂无余额，无法部署到 Qoder Sites，线上保持 2026-12-16 版本；余额恢复后再补部署与公网复验。② 可选加分项"面试复盘记录""深色模式"不做。③ M3-2 遗留观察项"超 8000 字时前端直接走词典，但横幅文案仍写'已用词典解析（AI 暂不可用）'"不改：基本没有 8000 字以上的 JD，保持现状。
- 风险：关键词词典覆盖面有限，可能漏识别；缓解：解析结果可人工修改，词典可持续追加。
- AI 遇到新的待确认事项时，必须停下来问我，不得自行决定。

## 15. 视觉与交互规范
- 风格：简洁、留白充足、信息密度适中，类似现代效率工具。
- 色彩：一个主色（靛蓝）+ 中性灰；6 个状态列以不同色相底色区分，其中已投递/笔试/面试三列用高饱和底色 + 加粗同色列头 + 2px 描边醒目化（进行中的岗位是用户关注重点），其余列低饱和；临近截止（3 天内）用红色强调，已结束用灰色。
- 字体：系统字体栈，中文可读性优先。
- 组件：自行用 Tailwind 实现，不引入组件库。
- 布局：顶部为标签栏和右上角固定的"＋ 粘贴 JD"主按钮；看板 ≥1280px 时 6 列并排（近全宽，容器 `max-w-[1400px]` 居中：1920 宽屏下列宽与 1440 一致约 223px，不再无限拉伸脱离页头节奏，2026-12-14 响应式复查补充），768–1279px 横向滑动（固定列宽 240px），<768px 为状态 chips 总览（带数量、单行排布、间距 10px 以抵消 ring-2 外描边占用的视觉净空，超宽时横向滑动兜底）+ 单列全宽，无横滑；chips 与上方提示、下方列之间留白加大（2026-11-28 确认断点与手机模式；同日修订单行与间距）。
- 拖拽反馈：悬停放置目标（列或手机 chip）加 2px 靛蓝 outline 高亮；拖拽中原位卡片半透明、浮层微旋转+投影；拖到列外回弹（2026-11-28 确认）。
- 空状态：每个页面必须有引导文案（如看板为空提示"粘贴你的第一条 JD"）。
- 反馈：所有操作有即时反馈；删除类操作采用二次确认，不提供撤销（2026-12-01 用户确认方案 A；示例岗位的移除走常驻"撤销示例"）。
- 响应式：兼顾手机（375px 起）与桌面。
- 可访问性（M5，2026-12-02）：三个顶部标签为标准 tablist（`aria-selected` + `aria-controls` + `tabpanel` 的 `aria-labelledby` 双向关联，仅选中标签可 Tab 聚焦，左右方向键在标签间循环并跟随焦点）；看板卡片可 Tab 聚焦、空格拖动、回车看详情；所有可点元素统一 `focus-visible` 靛蓝描边环（点击区 ≥40px）；拖拽状态用中文 live region 播报。
- 动效：入场与过渡为轻量 fade-up；系统开启"减少动效"（`prefers-reduced-motion: reduce`）时 CSS 过渡/动画压到 0.01ms，拖拽浮层的落位动画（WAAPI，CSS 管不到）在 `BoardPage` 里读同一偏好后设 `duration: 0`（2026-12-02）。
- 提醒条（2026-12-19 醒目化）：`aria-label="本周要处理"`，外层按紧迫度切换语义化横幅——含 ≤3 天或已过期项为玫红（`bg-rose-50 ring-rose-200 border-l-4 border-rose-500`），全部 4–7 天截止为琥珀（`bg-amber-50 ring-amber-200 border-l-4 border-amber-500`）；标题左侧加警示 SVG 图标，总数改用实心圆角角标（`bg-rose-600 text-white` / `bg-amber-500 text-white`）；内部 pill 改为高对比度白底描边（soon 玫红 / later 琥珀），超 8 条折叠。pill 宽度用**绝对上限** `li` 上 `max-w-[300px]` + 按钮 `max-w-full` + 文案 `truncate` 三级收口（2026-12-14 修复：原先只有 `li max-w-full`，而 `max-w-full` 是相对父容器的百分比约束，拦不住由内容撑开的 flex 项，375px 下单条 pill 撑到 537px 使整页横向溢出 209px）；窄屏 `<md` 为 `overflow-x-auto` 单行横滚，`md` 以上 `flex-wrap` 换行不滚动（实测 375 高 133–155px / 768 高 238px / 1024 高 190px / 1280 高 142–164px，375 首屏可见第一张卡片，折叠提示始终在滚动区之外）。
- 匹配度（2026-12-14，2026-12-19 升级交通灯配色）：卡片徽章为 `text-[11px] font-semibold` 实心圆角胶囊（白字无 ring），三档静态类名（strong 翠绿 `bg-emerald-600` / partial 琥珀 `bg-amber-500` / weak 玫红 `bg-rose-500`，写成 `MatchBadge` 内的字面量表，不做字符串拼接），`shrink-0` 保证与倒计时同行不被挤掉；详情页进度条高 1.5（`h-1.5`）通过 `JobDetailModal` 内 `PROGRESS_BAR_STYLES: Record<MatchTone, string>` 按 `match.tone` 同步填充（`bg-emerald-500` / `bg-amber-500` / `bg-rose-500`），宽度按 `ratio` 内联百分比（数值而非类名，不属于 Tailwind 动态类名问题）；技术栈 chips 三色与徽章同档，chip 底色与文字色成对定义。
- 技能与差距（2026-12-02 M4，2026-12-19 岗位来源）：技能 chip 勾选态为靛蓝实心 + ✓、未勾选为白底 ring 描边 + ＋，右侧小字是进行中岗位数，点击区最小高 40px；差距排行行左侧竖色条与右侧徽章同色（high 玫红 / medium 琥珀 / low 中性灰），三档色值写成组件内静态类名字面量表，不做字符串拼接。技能页展开的岗位来源与差距页的岗位胶囊均为可点击按钮（`公司 · 岗位`，点击区最小高 40px，带 hover 与 `focus-visible` 状态，文案 `truncate` 防窄屏溢出），点击原地打开岗位详情。
- 参考：Notion / Linear 的看板气质（只参考风格，不复制）。

## 16. 术语表
| 术语 | 含义 |
|---|---|
| JD | Job Description，岗位描述 |
| 技术标签 | 从 JD 中识别出的标准化技术名称，如 Redis、Docker |
| 掌握 | 用户在"我的技能"中勾选过的技术标签 |
| 差距分析 | 统计所有进行中岗位的技术要求，列出用户未掌握但高频的技术 |
| 岗位匹配度 | 单个岗位的技术要求与该岗位逐条比对得到的重合率（区别于差距分析的全局排行） |
| 进行中岗位 | 状态不是 `closed` 的岗位 |
| 示例数据 | 首次打开自动载入的演示岗位，带 `isSample` 标记 |
