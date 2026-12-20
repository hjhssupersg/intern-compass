# PROGRESS.md

## 1. 当前状态
- 当前里程碑：**M1–M5 及 M3-2 大模型解析全部完成并已合并 `main`、推送远端，临时沙箱（本地与云端）已清理完毕；项目开发与文档已收官（2026-12-20）**。M3-2 走"站点 Function + DeepSeek + 用户自备密钥"，AI 优先、失败自动降级词典
- 整体进度：约 99%（设计与开发全部完成并验收）；DESIGN §2"必须"全部实现（线上为 2026-12-16 部署的 M3-2 版本），"可以做"加分项完成 1/3（岗位匹配度），剩余面试复盘记录与深色模式 **2026-12-20 用户确认不做**；唯一未闭环的是 2026-12-19 合并 `main` 的改动尚未部署到公网——用户告知 Qoder 账户暂无余额、无法部署最新产物到 Qoder Sites，**部署暂时搁置**
- 项目当前能否运行：能；本地 `npm run dev` 与最新 `main` 构建产物（`index-BuGGQKCI.js` / `index-Bwll-Czh.css`）可用；公网链接 https://intern-compass-aqhthz2hyy7.qoder.zone（公开访问，线上仍为 2026-12-16 部署的 `index-41H3Tkuc.js` / `index-B_aFG551.css`，不含 2026-12-19 的界面优化）
- 进行中：无进行中的开发任务；2026-12-19 两轮改动（`feat/skills-gap-job-links-ui` 技能/差距页岗位来源与跨页详情等、`feat/local-ai-debug-proxy` 本地 dev 代理）均已验收通过、合并 `main` 并推送 `origin/main`；剩余仅"待余额恢复后部署最新产物并公网复验"，已确认搁置
- 已确认不做（2026-12-20 用户决定）：① 最新产物部署暂时搁置（Qoder 账户暂无余额）；② 加分项（面试复盘记录、深色模式）不做；③ M3-2 超 8000 字横幅文案观察项不改（基本没有 8000 字以上的 JD）
- 最后更新：2026-12-20

## 2. 里程碑清单
- [x] M1 骨架与部署（2026-11-25 完成）
- [x] M2 看板（2026-11-28 完成）
- [x] M3 JD 录入与解析（2026-12-02 认定达成：M3-1 词典解析 + 真实 JD 加固已验收合并部署；M3-2 大模型增强 2026-12-14 由用户重新启用、2026-12-16 开发完成、部署线上并获用户浏览器验收通过）
- [x] M4 技能与差距分析（2026-12-02 用户指示合并 main 6a8005f；main 复跑 105 单测 / lint / build 全过；已推送 origin 并部署公网 5b76874）
- [x] M5 打磨（前三项 2026-12-14 验收通过、合并 652403f、推送并部署公网 5da38c41；收尾两项（响应式复查 + 加分项"岗位匹配度"）2026-12-14 用户验收通过、合并 `c7225a6`、推送并部署 action `938b5a43`，公网复验通过；剩余加分项：面试复盘记录、深色模式——2026-12-20 用户确认不做）

## 3. 当前任务
- 任务：无进行中的开发任务；项目代码与文档已收官（2026-12-20，`main` == `origin/main`）
- 已上线基线：公网线上为 2026-12-16 部署的 M3-2 版本（`index-41H3Tkuc.js` / `index-B_aFG551.css`），M1–M5 与 M3-2 功能均在线可用
- 已合并未部署：`feat/skills-gap-job-links-ui`（`436d25c`）与 `feat/local-ai-debug-proxy`（`3ba6e9e`）均已验收通过、合并 `main` 并推送 `origin/main`；main 上 162 单测 / lint / build 全过，`dist/` 为最新产物（`index-BuGGQKCI.js` / `index-Bwll-Czh.css`）
- 当前卡点（已搁置）：**部署暂缓**——用户 2026-12-20 告知 Qoder 账户暂无余额，无法部署最新产物到 Qoder Sites，先暂时搁置部署；线上仍是旧产物 `index-41H3Tkuc.js` / `index-B_aFG551.css`，余额恢复后再补部署与公网复验

## 4. 下一步
1. （搁置，待用户恢复 Qoder 账户余额后再做）部署 Qoder Sites（复用 `projectId 01a2127d-7e20-7ef3-97a7-c439633a7a55`、`webDirectory "dist"`、`spa: true`、`functionDirectory: "functions"`、`secretNames: ["DEEPSEEK_API_KEY"]`），完成公网复验后把本轮状态改为"已部署"。当前用户明确暂不部署，未经用户提出不要尝试。
2. 已合并的 15 个历史本地分支已全部清理，仓库保留 `main` 与两个本轮开发分支（`feat/skills-gap-job-links-ui`、`feat/local-ai-debug-proxy`）。
3. 加分项（面试复盘记录、深色模式）2026-12-20 用户确认不做。
4. M3-2 遗留观察（2026-12-20 用户确认不改）：文本超 8000 字时前端直接走词典，但横幅文案仍是"已用词典解析（AI 暂不可用）"；用户判断基本没有 8000 字以上的 JD，保持现状。
5. 本地调试真实 AI 链路：`npm run dev` 后直接在 `http://localhost:5173` 粘贴 JD 解析即可走真实 Function（dev 代理改写 `Origin`/`Referer`/`User-Agent`，见 AGENTS §2/§8）；若 5173 被旧进程占用先停掉再用 `--strictPort` 重启，避免旧配置/HMR 误判。

## 5. 已完成记录
- 2026-12-20：项目收官决策与三份文档同步（无代码改动）：
  - 用户决策：① 最新产物部署暂时搁置——Qoder 账户暂无余额，无法部署到 Qoder Sites；② 加分项（面试复盘记录、深色模式）先不做；③ M3-2 超 8000 字横幅文案观察项也不做——基本没有 8000 字以上的 JD
  - 文档同步：PROGRESS §1/§2/§3/§4/§6/§9/§11；DESIGN §2/§12/§13/§14；AGENTS §2。公网线上保持 2026-12-16 版（`index-41H3Tkuc.js` / `index-B_aFG551.css`），本地 `main` 最新产物为 `index-BuGGQKCI.js` / `index-Bwll-Czh.css`，待余额恢复后再部署
- 2026-12-19：本地 AI 调试代理（`feat/local-ai-debug-proxy`，**用户验收通过，已合并 `main` 并推送**）：
  - 需求与方案：用户希望本地也能调试真实 AI 链路；确认方案为 Vite dev 代理转发 `/functions` 到已部署站点并改写请求头，不改 `src/`、`functions/`、不加依赖/密钥、不改变 `dist/`。
  - 实现：`vite.config.ts` 增加 `server.proxy['/functions']`（`target` / `changeOrigin: true` / `configure` 里 `proxyReq.setHeader` 改写 `origin` 为站点同源、`referer` 为站点根、浏览器样式 `user-agent`）。
  - 自测：`curl` 带站点 `Origin` 直连线上 Function 200；本地 dev 代理请求返回 200 `{ok:true,parsed:{...}}`（3.5s 冷启动）；浏览器 `http://localhost:5173` 粘贴字节跳动 JD → Network POST `/functions/v1/app/parse` 200 → 靛蓝「AI 已完成识别」横幅 + 四字段/4 个规范技术标签正确；9440 字超长文本不发请求直接降级词典、琥珀横幅；控制台 error 0；`npm run test` 162 单测全过 / `npm run lint` 0 告警 / `npm run build` 通过（产物指纹不变 `index-BuGGQKCI.js`，`dist` 不含 `qoder.zone` 代理配置）。
  - 文档同步：AGENTS §2/§8、DESIGN §12、PROGRESS 本记录与 §11。
- 2026-12-19 技能来源岗位、跨页岗位详情、提醒栏醒目化与匹配度区分度（`feat/skills-gap-job-links-ui`，**用户验收通过，已合并 `main` 并推送，待部署**）：
  - 合并与推送：用户确认"合并 + 推送 + 部署"后以 `--no-ff` 合并 `main`（`436d25c`，15 文件 +343/-103），main 复跑 162 单测（13 文件）/ lint 0 告警 / build 通过（`index-BuGGQKCI.js` 249.98 kB / `index-Bwll-Czh.css` 27.82 kB）；开发分支保留未删。推送后按用户要求纠正提交信息：功能提交改为 `feat(skills-gap): ...`（`6212627`），合并提交改为 `chore: 合并 feat/skills-gap-job-links-ui（用户验收通过）`（`436d25c`），并同步 AGENTS §9 提交范围规则；以 `--force-with-lease` 更新远端 `origin/main`
  - 部署阻塞：当前会话未挂载 Qoder Sites 部署工具（`prepare_site` / `publish_site` / `get_publish_status` 搜索不到，MCP resources 为空），公网 `index.html` 仍引用旧版 `index-41H3Tkuc.js` / `index-B_aFG551.css`，待部署工具可用后补做部署与公网复验
  - 范围：严格按 `scheme.md` 执行，仅改既有文件、不新增依赖、不改 `localStorage` key 与 `Job`/`SkillState` 数据结构
  - 纯逻辑：`types.ts` 新增 `TagJobRef`（id/company/title/status，内存派生不落库）与 `GapItem.jobs`；`lib/gap.ts` 的 `TagCount` 新增 `activeJobs`、`activeCount === activeJobs.length`，`collectJobTags` 按标签收集去重后的进行中岗位引用（保持输入顺序，`closed` 排除，只在 closed 出现的标签 `activeJobs: []`），`computeGap` 透传到 `GapItem.jobs`；`gap.test.ts` 更新全部断言并补同岗位重复标签/closed 排除/输入顺序/纯函数不变性用例（12 tests）
  - 跨页详情：`App.tsx` 新增 `detailJobId` 状态与顶部唯一 `JobDetailModal`（`computeJobMatch(detailJob, skills.mastered)` 现算匹配度 + `masteredCount`），`BoardPage` 移除局部状态与弹窗、改接 `onOpenJob`；`SkillsPage`/`JobTagSection`/`GapPage` 透传 `onOpenJob`，技能页与差距页点击岗位胶囊原地打开详情、关闭后停留原页
  - 界面：`SkillChip` 支持 `title`；`JobTagSection` 新增"查看对应岗位 / 收起岗位来源"默认收起开关，展开按标签列技能 chip 与进行中岗位胶囊（`activeJobs` 为空显示"仅出现在已结束岗位"）；`GapPage` 每条排行项下直接列岗位胶囊，>4 个默认展示前 3 个并可"展开其余 N 个 / 收起"；`UpcomingBar` 按 `hasUrgent`（`days <= 3` 含已过期）切换玫红/琥珀语义横幅、左侧 `border-l-4` 强调条、警示图标、实心计数角标、白底描边 pill；`MatchBadge` 改交通灯实心白字 `text-[11px] font-semibold`（emerald-600/amber-500/rose-500）；`JobDetailModal` 进度条按 `match.tone` 用静态 `PROGRESS_BAR_STYLES` 变色（emerald-500/amber-500/rose-500）
  - 自动化检查：`npm run test` 162 单测全过（13 文件）/ `npm run lint` 0 告警 / `npm run build` 通过（`index-BuGGQKCI.js` 249.98 kB、`index-Bwll-Czh.css` 27.82 kB）；业务文件行数最大 191，改动文件 `App.tsx` 177、`BoardPage.tsx` 172、`GapPage.tsx` 142、`JobTagSection.tsx` 115、`JobDetailModal.tsx` 167，均 ≤200
  - 浏览器实测（localhost:5173，重启替换 14:49 遗留 dev server；清空 localStorage 后首开 6 示例）：首开提醒条为玫红（字节 2 天/阿里 5 天，class 含 `border-rose-500 bg-rose-50 ring-rose-200`，图标 + `bg-rose-600` 角标，soon 白底玫红描边 / later 白底琥珀描边）；技能页默认紧凑、10 个标签悬停 `title` 正确（Redis 2 个进行中岗位、Kubernetes 无 title）→ 展开来源 10 行（Redis 恰为字节+腾讯，Kubernetes 行显示"仅出现在已结束岗位"）→ 点胶囊在"我的技能"原地弹出字节详情（50% 琥珀徽章 + `bg-amber-500` 进度条），关闭后仍停留技能页且展开态保留；勾选 Spring Boot 后存储同步、已掌握 3→4、差距按钮"待补 6→5 项"；差距页 5 项均列出对应胶囊，点字节胶囊原地弹详情（75% 翠绿徽章 + `bg-emerald-500` 进度条、理由同步）且停留"差距分析"；注入 8 个临时岗位（5 个进行中 + 1 closed 含 Rust，另加 100% 与 0% 岗位）后：全部 4–6 天截止时提醒条切琥珀（`border-amber-500 bg-amber-50 ring-amber-200`、角标 `bg-amber-500`），三档卡片徽章 emerald-600/amber-500/rose-500 均出现；Rust 差距项计数 6、默认 3 胶囊 + "展开其余 3 个"→ 展开 6 个（closed 公司不出现）→ 收起回 3；差距页点 0% 岗位详情进度条 `bg-rose-500`、点看板提醒条 pill 开详情并切换手机状态 chip 到"面试"、点卡片开 100% 详情 `bg-emerald-500` 进度条、Esc 关闭；375px 同源 iframe 看板/技能展开/详情弹窗/差距展开 `scrollWidth == clientWidth` 无横向溢出（提醒条高 133、最长 pill 252px）；1280px 六列各 195px、三页无溢出；控制台 error/warn 为 0；测试后清空 localStorage + reload 恢复首开 6 示例 + `Java/MySQL/React`、`seeded=1`、临时 iframe 已移除
  - 文档同步：DESIGN §8（`TagJobRef`/`TagCount.activeJobs`/`GapItem.jobs` 契约与口径）、§9（技能页岗位来源展开与跨页详情、差距页胶囊与折叠、提醒栏双色）、§15（提醒栏醒目样式、匹配度交通灯实心配色与进度条同色）；AGENTS §8 追加踩坑；PROGRESS 本记录与 §11
- 2026-12-16 M3-2 大模型 JD 解析（`feat/m3-2-llm-parser`，提交 `d4a8a66` 解析主体 / `de4a5c0` 修双层 `parsed` + company 逐字校验 / `16f7493` company 词典补位 / `4546897` 忽略沙箱目录，**已部署线上，等用户浏览器验收，未合并 main、未推送**）：
  - 用户决策（开工前确认）：API 用 **DeepSeek**（密钥由用户在站点设置里录入，我不得接触密钥值）；调用路径 **α**（站点 Function + 用户自备 key，不走 Cloud Agents）；降级策略 **A**（AI 优先、失败自动降级词典）；**先在临时私有沙箱站点验证再动主站**；三项细化确认——按文件清单写主站代码、主站声明同名密钥由用户重录、超时前端 8s / Function 上游 15s
  - 沙箱验证（临时私有站 `intern-compass-m32-sbx-aqhthz2hyy7.qoder.zone`）：Function 6/6 用例通过（正常解析、无截止日、超长文本、无密钥 503、非 POST 405、错误路径 404），确认三件事——入口必须 `Deno.serve(handler)` 否则网关 60s 504 且日志为空；网关校验 `Origin`（curl 不带站点同源 Origin 直接 403 `sites_gateway_origin_forbidden`）；密钥只经 `Deno.env.get` 读取、响应体与日志不含密钥
  - Function 侧（`functions/`：`index.ts` 入口、`handler.ts` 路由与信封、`handler.test.ts` 信封单测、`deepseek.ts` 上游调用与归一化、`normalize.ts` 请求校验、Function 侧 `ParsedJD` 类型与 JSON 响应）：`POST /functions/v1/app/parse`，体 `{text}`；400 空文本 / 413 超 8000 字 / 405 / 404 / 503 未配置密钥 / 504 上游超时 / 502 其他上游失败，错误体一律 `{ ok: false, error: 机器码 }`；无状态、不落库
  - 前端侧（`src/lib/parser/llmParser.ts` + 16 单测）：`LLM_ENDPOINT='/functions/v1/app/parse'`、`LLM_TIMEOUT_MS=8000`、`LLM_MAX_CHARS=8000`；`createLlmParser({fetchImpl,timeoutMs,fallback})` 依赖注入便于测试；`canonicalizeTags` 把 AI 标签归一到词典规范名（与技能页/差距分析同名才会勾对）、词典外保留原样、忽略大小写去重；`normalizeLlmPayload` 丢非 `YYYY-MM-DD` 截止日、摘要截 300 字、全空返回 `null`；失败分类 `network|timeout|http|bad_response|text_too_long` 全部降级到 `keywordParser`；`ParsedJD.source: 'ai' | 'dictionary'` 贯穿到录入弹窗横幅（靛蓝"AI 已完成识别" / 琥珀"已用词典解析（AI 暂不可用）"）
  - 修掉的两个真缺陷：① 上线首验 HTTP 200 但 UI 恒为琥珀——`handler.ts` 把 `parseJd` 自己返回的 `{ parsed }` 又包一层，前端解出的 `parsed.parsed` 是 undefined 走降级（沙箱版本是对的，移植时写坏）；修法是解包 + 新增 `functions/handler.test.ts`（6 个）断言扁平信封 `expect(body.parsed.parsed).toBeUndefined()`。② DeepSeek 会把公司名改成工商全称或凭空推测（旷视科技→量子科技、星辰科技→超星科技），Function 侧加"company 必须逐字出现在 JD 里（去空白比较）否则丢弃"+ prompt 明确禁止改写；该守卫又带来"必填公司名为空"的新问题，前端加 `backfillCompany()`：AI 缺 company 时只补这一个字段（用词典的确定性抽取），其余仍用 AI 结果，词典也抽不到就保持空缺
  - 验证：161 单测（+24：18 llmParser + 6 Function 信封）/ lint 0 告警 / `tsc --noEmit` 干净 / build 通过（`index-41H3Tkuc.js` 246.24 kB / `index-B_aFG551.css` 26.94 kB）
  - 部署：`prepare_site` action `48816441-3463-405f-85ff-b626efa410cb`（projectRoot 项目根、webDirectory `dist`、spa true、`functionDirectory: "functions"`、`secretNames: ["DEEPSEEK_API_KEY"]`、复用 projectId `01a2127d-7e20-7ef3-97a7-c439633a7a55`）→ `publish_site` operation `01a27ede-7dca-7709-94d8-bc2af274bf06` → `published: true` / `succeeded` / `committed: true` / readiness `publication_completed`；站点仍公开、地址不变
  - 公网复验（真实站点、真实 DeepSeek）：粘贴蚂蚁集团 JD → 靛蓝"AI 已完成识别"横幅，公司"蚂蚁集团"、岗位"Java 开发实习生（27 届）"、地点"杭州"、截止 2026-12-31，技术栈 chips 已归一为 Java·Spring Boot·MySQL·Redis；入库→卡片出现在"待投递"→删除走二次确认落库；粘贴 9071 字超长文本 → 不发请求直接降级、横幅转琥珀；实测时延热 1.3–1.8s、冷启动 3.4–4.8s（8s 前端超时线之下）；复验后已清空本机 localStorage 回首开状态（6 示例，截止日 12-18 / 12-21 / 12-25 / 12-30 / - / 12-15 + 技能 `Java/MySQL/React`、`seeded=1`），控制台 error/warn 为 0
  - 顺带回到 main 的既有缺陷复核：`.实习罗盘.qoder.site` 被发布工具重写格式化，另加 `.gitignore` 忽略 `sandbox`（`4546897`）；临时 Vite 代理（本地转沙箱 Function）验证完已 `git checkout -- vite.config.ts` 还原
  - 文档同步：DESIGN §2（M3-2 转为已实现）/§4（DeepSeek 依赖行）/§5（架构图加"站点 Function ──► DeepSeek API"）/§6（`llmParser.ts` 与 `functions/` 职责）/§8（M3-2 契约块：source 语义、AI 优先降级、8s/15s、逐字公司名 + 词典补位、标签归一、错误体、无状态）/§9（录入流程步骤与两种横幅文案）/§11（实测时延与安全口径）/§12（密钥与 Function 部署）/§13（M3-2 行）/§14（沙箱 6/6 与模型改写公司名的限制）；AGENTS §2（依赖服务）/§3（`functions/` 与 `sandbox/` 目录）/§7（Function 信封列入必测）/§8（7 条新踩坑）
- 2026-12-14 M5 收尾两项用户验收通过 → 合并、推送、部署、公网复验（用户指令"验收通过，走合并推送部署"）：
  - 合并：`feat/m5-responsive-match`（自 main `aae7b80`，5 个提交 `b267c9e` / `81e79a4` / `276dbd9` / `6f1f850` / `2afe0c9`）以 `--no-ff` 合并 main，合并提交 `c7225a6`（15 文件 +557/-100）；开发分支保留未删
  - main 复跑：137 单测 / lint 0 告警 / `tsc --noEmit` 干净 / build 通过，产物指纹与分支一致（`index-CIaP9Mql.js` 243.86 kB / `index-B_aFG551.css` 26.94 kB）
  - 推送：`git push origin main` 完成 `aae7b80..c7225a6`；部署与复验后另有文档提交推送至 `5d91488`，其后本地 `main`（`7a9b5df`）因站点描述文件格式化超前 `origin/main` 1 个提交（线上产物仍由 `c7225a6` 构建）
  - 部署：`prepare_site`（action `938b5a43-56e4-4913-900c-a66e2586071b`，projectRoot 项目根、webDirectory `dist`、spa true、复用 projectId `01a2127d-7e20-7ef3-97a7-c439633a7a55`）首次返回 `descriptorStatus: pending`，`get_publish_status` 显示 `artifactReady/dependenciesReady` 均 true、`canPublish: true`、blockers 空 → 同 action 重试到 `descriptorStatus: written` → `publish_site`（operation `01a272ed-7f3c-781e-855a-ca6858af9571`）→ `published: true` / `succeeded` / `committed: true` / readiness `publication_completed`；站点仍公开、地址不变
  - 公网复验（真实站点）：资源指纹为新版本；首开 6 张示例卡带 6 个匹配度徽章（50/50/0/33/50/33%，`title` "部分匹配 · 已掌握 2/4 项技术要求"）；详情页"岗位匹配度"进度条 `style.width` 与百分比同值、理由"2/4 项技术要求已掌握，还差 Spring Boot、Redis"、chips 图例与 Esc 关闭正常；375px 与 1280px 同源 iframe 页面级横向溢出均为 0（提醒条 133/94px、首卡 top 603/425、1920 档 `max-w-[1400px]` 生效、无 pill 宽于视口）；键盘链路：空格拾起 `aria-pressed=true` + 中文播报 → 方向键换列 → 空格落库（`todo`→`written`，播报"已移动到笔试"）→ Esc 取消"保持原状态"且存储不变 → Enter 开详情；控制台 error/warn 为 0
  - 复验后 `localStorage.clear()` + reload 复位首开状态（6 示例 todo/applied/written/interview/offer/closed，截止日 12-16 / 12-19 / 12-23 / 12-28 / - / 12-13，技能 `Java/MySQL/React`、`seeded=1`），测试期间改动的"字节跳动 → 笔试"已随之清除，临时 iframe 全部移除
- 2026-12-14 M5 收尾：响应式复查 + 岗位匹配度（`feat/m5-responsive-match`，自 main `aae7b80`，提交 `b267c9e` 匹配纯函数与单测 / `81e79a4` 卡片与详情展示 / `276dbd9` 提醒条与看板响应式修复 / `6f1f850`+`2afe0c9` 文档同步，**已验收、已合并 `c7225a6`、已推送、已部署**）：
  - 用户决策（开工前确认）：本轮只做响应式复查收尾 + 加分项仅"岗位匹配度"；不做 `App.tsx` 的 `key={tab}` 焦点丢失修复；M3-2 继续搁置；授权修改三份文档；流程为"提交到 feat 分支 + AI 自测 → 用户浏览器验收 → 才合并/推送/部署"；13 个已合并分支留到项目收尾统一删除
  - 匹配度：新建 `lib/match.ts`——`computeJobMatch(job, mastered)`（`ratio = |mastered ∩ techTags| / |去重 techTags|` 四舍五入，忽略大小写与首尾空白，`techTags` 空 → `null` 不产出假 0%，`closed` 岗位照算）+ `computeMatches(jobs, mastered)` 返回 id 索引 + `matchReason(match, masteredCount)` 五档分支文案（未勾选技能 / 无技术要求 / 全掌握 / 全不掌握 / 部分）；阈值常量 `MATCH_STRONG_AT=70`、`MATCH_PARTIAL_AT=40` 与 `MATCH_TONE_LABELS` 集中在 `lib/match.ts`，`JobMatch` / `MatchTone` 落在 `types.ts`（AGENTS §4）；17 个单测覆盖阈值边界（10/7、7/5、10/6、10/4、10/3）、取整（3/2→67、3/1→33、7/5→71）、去重与空白标签、`closed` 计入、`computeMatches` 跳过无标签岗位、四种理由文案、纯函数不改入参
  - UI：新建 `MatchBadge.tsx`（`text-[10px]` 胶囊 + 三档静态类名表 strong 靛蓝 / partial 琥珀 / weak 中性灰，`shrink-0` + `title` 档位与"已掌握 X/N 项"）；`JobCard` 页脚改为"倒计时 + 徽章"一行（deadline `min-w-0 truncate`），`DraggableJobCard` / `BoardColumn` 透传 `match` / `matches`（`Map<string, JobMatch>` 由 `BoardPage` `useMemo` 一次算完，卡片、`DragOverlay` 浮层、详情共用，`mastered` 为空时用 `EMPTY_MATCHES` 常量整体隐藏）；`JobDetailModal` 新增"岗位匹配度"字段（徽章 + `h-1.5` 进度条按 `ratio` 内联宽度 + `matchReason`）并把技术栈 chips 按 已掌握/还差/无法判定 三色上色，附一行色值说明；`App.tsx` 给 `BoardPage` 传 `mastered={skills.mastered}`
  - 响应式复查发现并修复 1 个真缺陷：375px 下提醒条 pill 宽 537px（`li` 只有 `max-w-full`，百分比约束拦不住被内容撑开的 flex 项），整页横向溢出 209px 且提醒条高 466px 把首张卡片推到 y=921（视口 667）——手机首屏看不到看板。改为 `li max-w-[300px]` + 按钮 `max-w-full` + 文案 `truncate` 三级收口，窄屏列表换 `overflow-x-auto` 单行横滚、`md` 以上恢复换行，折叠提示"另有 N 个"移出滚动区；另给看板容器加 `mx-auto max-w-[1400px]` 封顶
  - 顺带把空看板（含"投递状态一览"）拆到 `BoardEmptyState.tsx` 以守 `BoardPage` 200 行上限（搬移不改行为，最终 180 行；`JobDetailModal` 161 行）
  - 验证：137 单测（+17）/ lint 0 告警 / `tsc --noEmit` 干净 / build 通过（`index-CIaP9Mql.js` 243.86 kB / `index-B_aFG551.css` 26.94 kB）；单文件行数全部 ≤200（最大 `BoardPage` 180）
  - 浏览器实测（内置面板仍隐藏，`innerWidth` 为 0，全部走同源 iframe 指定宽度）：六档 375/768/1024/1280/1440/1920 页面级横向溢出均为 0；提醒条高度 375=133–155px、768=238px、1024=190px、1280=142–164px，375 首张卡片 top 588（视口 667 内可见）、pill 无一条宽于视口、窄屏滚动区可横滚而宽屏不滚；注入到 10 条待处理时正确折叠为 8 pill + "另有 2 个较晚截止的未显示"且提示位于滚动区之外；看板 1920 封顶 1400px 居中、列宽 223px 与 1440 档一致（1280 档 193px）；匹配度链路实测：注入 6 个带标签岗位并勾选 Redis 后 12 张卡徽章全部出现且随勾选实时从 18% 变 27%、刷新持久化；未勾任何技能时徽章数为 0、详情显示"先去「我的技能」勾选…"；无技术栈岗位不出徽章、详情显示"这个岗位没解析出技术要求…"；`title` 为"匹配度高 · 已掌握 7/7 项技术要求"；详情页进度条 `style.width` 与百分比文本同值、chips 靛蓝 2 / 琥珀 3；回归 M5 前三项：键盘拖拽空格拾起（`aria-pressed`）→ 方向键换列 → 落库与中文播报、Esc 取消不留 `aria-pressed`（注意断言前重新查询 DOM，旧引用会读到游离节点）、标签页方向键切换、JD 录入弹窗、技能页与差距页 375px 无溢出
  - 收尾：浏览器 localStorage 已复位首开状态（6 示例，截止日 12-16 / 12-19 / 12-23 / 12-28 / - / 12-13 + 技能 `Java/MySQL/React`、`seeded=1`），临时 iframe 全部移除，全新 reload 后控制台 error/warn 为 0（编辑期间 HMR 中间态产生的 `<BoardColumn>` 报错属旧模块，已随最后一次 reload 消失）
  - 文档同步：DESIGN §2（匹配度从"可以做"升入"已实现"）/§6（`lib/match.ts` 与 board 职责）/§7（`JobMatch` 为只读派生结构、不进存储）/§8（匹配度契约、阈值、`null` 语义、共用一份计算结果）/§9（匹配度展示流程 5 步 + 提醒条窄屏口径）/§13（M5 行）/§15（看板封顶、pill 宽度教训、匹配度三档配色）/§16（术语）；AGENTS §3（目录现状、拆法示例）/§7（必测模块补 `match.ts`、`upcoming.ts`）/§8（4 条新踩坑）；PROGRESS §1–§5/§8/§9/§11。另修正两处口径：DESIGN §8"全量约 100 个标签"→ 实测 98（`dictionary.ts` + `aiTerms.ts` 条目数，与 §9 早已写的 98 对齐）
- 2026-12-14 M5 部署 Qoder Sites 并公网复验（用户授权"部署到 Qoder Sites，顺便关掉 5190 的 dev server"）：
  - 前置：5190 端口在上一轮 TaskStop 后已无监听（`netstat` 无匹配、curl 连不上），无需再杀进程；在 main HEAD `d15e262` 上重新 `npm run build`，产物 `index-BP6Czd1f.js` 240.80 kB / `index-BixYxdtS.css` 26.48 kB
  - 部署：`prepare_site`（action `5da38c41-316a-454d-97ff-a453beadd251`，projectRoot 项目根、webDirectory `dist`、spa true、复用 projectId `01a2127d-7e20-7ef3-97a7-c439633a7a55`）首次返回 `descriptorStatus: pending`，`get_publish_status` 显示 `artifactReady/dependenciesReady` 均 true、`canPublish: true`、blockers 空 → `publish_site`（operation `01a2727b-46a9-7ace-8b90-4d6beb74ced3`）→ `published: true` / `succeeded` / `committed: true` / readiness `publication_completed`；站点仍公开，地址不变
  - 公网复验（真实站点）：`index.html` 引用 `index-BP6Czd1f.js` + `index-BixYxdtS.css` 确认新版生效，JS 内含"本周要处理"文案；首开 6 示例 + `Java/MySQL/React`；提醒条 pill 按紧迫度升序、已过期玫红、`closed`（网易 12-13）与无截止日（小红书 offer）正确排除；卡片 `role=button` / `tabIndex 0` / `aria-roledescription` / `aria-describedby` 与 live region `role=status aria-live=assertive` 齐全；键盘链路在 1280px 同源 iframe 实测：空格拾取（`aria-pressed=true`、"当前位置：待投递"）→ 方向键两次（→已投递 →笔试）→ 空格落库 localStorage `written` 并播报"已移动到笔试"；标签栏 ArrowRight 选中"我的技能"且焦点跟随（`aria-controls` 与 `tabpanel` 双向关联）；375px 同源 iframe 三页 `scrollWidth == clientWidth`、越界元素 0；控制台无任何消息
  - 复验后清空本机 localStorage 回首开状态（截止日按 12-14 重算为 12-16/12-19/12-23/12-28/-/12-13），测试期间改动的"字节跳动 → 笔试"已随之复位；下载的临时 `live-index.html` 已删除，工作区干净
  - 注意：隐藏面板下顶层 `window.innerWidth` 为 0，键盘拖拽的坐标器会滤掉 0 尺寸 rect 而"方向键看似无效"——必须放进指定宽度的同源 iframe 复测（已入 §8 踩坑）
- 2026-12-14 M5 前三项用户验收通过并合并推送：
  - 用户在浏览器验收提醒条、键盘拖拽、空状态与动效后指示"将 feat/m5-polish 分支合并进 main 并推送至 origin/main"
  - 合并：`--no-ff` 合并提交 `652403f`（18 文件 +707/-100，新增 7 个文件：`lib/upcoming.ts` 与测试、`features/board/UpcomingBar.tsx`、`keyboardDnd.ts` 与测试、`DeleteJobDialog.tsx`、`components/tabs.ts`）
  - main 复跑：120 单测 / lint 0 告警 / `tsc --noEmit` / build 全过，产物指纹与分支一致（`index-BP6Czd1f.js` 240.80 kB / `index-BixYxdtS.css` 26.48 kB）
  - 推送：`git push origin main` → `2d47fb9..652403f`，当前 main == origin/main == `652403f`；`feat/m5-polish` 分支保留未删
  - **当次未部署**：该轮只授权合并与推送，Qoder Sites 线上当时仍是 M4（`index-BMwE1uiA.js`）；同日稍后按用户指示部署上线，见上一条部署记录
- 2026-12-02 M5 打磨前三项（`feat/m5-polish`，提交 64ed8e1 / 181a8e3 / 1c024ba / da0c4a6 / 22f67dc / fd5937b，**AI 自测通过，等用户验收，未合并未推送未部署**）：
  - 用户决策（开工前确认）：本轮只做 M5 前三项；提醒条口径"都要"（含已过期、Offer 状态、点击定位并开详情）；键盘方案 **B1**（真键盘拖拽，不是"键盘点按钮改状态"）；M6 截图任务由用户自己完成，三份 md 中只删截图/发帖待办，保留历史 prompt 记录；M3-2 搁置写入 DESIGN §13/§14
  - `181a8e3` 提醒条：新建 `lib/upcoming.ts`（`collectUpcoming` 纯函数，可注入 today 与 windowDays，7 天窗口含已过期、排除 closed 与无截止日，天数升序 + 同日按"公司 岗位"小写比较不依赖 ICU；`countdownText` 统一三种倒计时文案）+ 10 个单测；新建 `features/board/UpcomingBar.tsx`（>8 条折叠、≤3 天玫红/其余靛蓝、点击 pill 定位所在列并开详情，无命中整条不渲染）；`JobDetailModal` 改用 `countdownText` 去掉重复三元表达式
  - `1c024ba` 键盘拖拽：新建 `features/board/keyboardDnd.ts`（`BOARD_KEYBOARD_CODES` 空格/Esc/Tab——**Enter 排除在外留给详情**、中文 `BOARD_ANNOUNCEMENTS` + `BOARD_SCREEN_READER_INSTRUCTIONS`、`boardKeyboardCoordinates` 左右换列、`useBoardCollisionDetection()` 键盘走 `closestCenter`／鼠标走原 `pointerWithin`）+ 5 个单测；`BoardPage` 接 KeyboardSensor 与 accessibility，`DraggableJobCard` 加 `role`/`aria-roledescription` 与 Enter→详情；为守 200 行上限拆出 `DeleteJobDialog.tsx`（× 二次确认弹窗原样搬移）
  - `da0c4a6` 空状态与动效：新建 `components/tabs.ts`（`TabId`/`TABS`/`buttonId`/`panelId`，为解决 react-refresh 告警）；`TabBar` 补 tablist 语义（`aria-controls`、仅选中标签 `tabIndex 0`、左右方向键循环切换并跟随焦点）；`App` 面板补 `role="tabpanel"` + `aria-labelledby`；`index.css` 加全局 `prefers-reduced-motion` 规则 + `BoardPage` 读同一偏好把 DragOverlay `dropAnimation.duration` 设 0（CSS 管不到 WAAPI）；`JobTagSection` 空态改成与其他区块一致的卡片、`SkillsPage` 引导段落加 `leading-relaxed`
  - `22f67dc` / `fd5937b` 实测暴露的修复：825px 下看板行是横向滚动容器，方向键走 dnd-kit"滚动容器不更新坐标"分支导致换列不生效 → KeyboardSensor 改 `scrollBehavior: 'auto'`；焦点在卡片内 × 或轮次按钮上按空格会误拾卡片 → `onKeyDown` 判 `event.target !== event.currentTarget` 直接返回；折叠项文案说反（列表升序，折掉的是较晚截止的）→ 改"另有 N 个较晚截止的未显示"
  - 验证：120 单测（+26）/ lint 0 告警 / `tsc --noEmit` / build 全过（240.80 kB JS / 26.48 kB CSS）；浏览器（面板隐藏，5190 端口，脚本实测）：注入 11 岗位 → "本周要处理 10 个"、已过期排在最前且玫红、closed 与无截止日排除、8 pill + "另有 2 个较晚截止的未显示"、点 pill 开详情并让对应状态 chip `aria-pressed`；卡片 `role=button`/`tabIndex 0`/`aria-roledescription`/live region `role=status`；空格拾起→方向键两次（已投递→笔试）→空格落库 localStorage 生效并播报"已移动到笔试"；Esc 取消播报"保持原状态"且无 aria-pressed 残留；回车开详情不启动拖拽；× 上按空格不拖动、点 × 仍走二次确认；标签页方向键切换 `focusFollows` 正确、tabpanel 双向关联；matchMedia stub 下 fiber 里 `dropAnimation: {duration:0}`；375px 同源 iframe 看板/技能/差距三页 `scrollWidth == clientWidth` 无溢出、无元素越界（测量在 `iframe.remove()` 前完成）；控制台仅 vite 与 React DevTools 提示、无报错；首开状态已复位（6 示例 + `Java/MySQL/React`），提醒条在真实 seed 下显示"本周要处理 2 个"
  - 已知遗留（记录不改）：`App.tsx` 面板 `key={tab}` 会让切页时焦点丢失，键盘用户从标签栏进入页面需重新 Tab；本轮未在 M5 范围内改动
  - 截图仍未补：浏览器面板隐藏报 `NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`，功能全部走脚本验证；截图按 2026-12-02 决定由用户自行准备

- 2026-12-02 M4 技能勾选与差距分析（`feat/m4-skills-gap`，提交 44d7818 / 6391d13 / 39d7715 / 039955d，**用户指示合并 main 6a8005f**）：
  - 用户决策（本次开工前确认）：先做 M4、技能标签池选 **C 方案**（岗位并集置顶 + 词典搜索补充）；示例增删与技能**彻底解耦（C1）**——撤销示例只删岗位、添加示例也不并入示例技能，避免用户手动勾选被静默覆盖（与 11-30 撤销覆盖缺陷同类）；M3 认定达成、M3-2 转可选；11-30 那次大模型实验结论补记进 DESIGN §14
  - `44d7818`：`lib/seed.ts` 的 `addSamples(jobs)` / `removeSamples(jobs)` 去掉 `skills` 参数、只返回 `Job[]`，示例技能预置只保留在首次 `ensureSeed`；`App.tsx` 两个 handler 相应简化；`seed.test.ts` 改判（原断言"撤销会剔除示例标签"的用例换成"只删示例岗位"）
  - `6391d13`：新建 `lib/gap.ts` —— `collectJobTags(jobs)`（并集含已结束岗位独有标签，`activeCount` 只累加进行中岗位、同岗位重复标签只计一次、按计数降序 + 忽略大小写按名排序，不依赖 ICU）与 `computeGap(jobs, mastered)`（按 DESIGN §8 阈值 3/2/1 出 high/medium/low）；`GapItem` / `GapPriority` 落在 `types.ts`（AGENTS §4）；11 个单测覆盖排序、去重、closed 排除、阈值边界、全掌握、空数组、纯函数不改入参
  - UI：新建 `features/skills/SkillChip.tsx`（勾选态 chip，`aria-pressed`，40px 点击区，徽标显示岗位数）、`JobTagSection.tsx`（>12 折叠为"展开全部 N 个标签"）、`DictTagSearch.tsx`（默认收起，`ALL_TAG_NAMES` 搜索 + `COMMON_TAGS` 推荐，岗位区已有标签不重复展示并提示到上方勾选）、重写 `SkillsPage.tsx`（已掌握概览 + "看差距分析（待补 N 项）"）、`GapPage.tsx`（排行 + 三档优先级徽章/色条 + 三种空/异常态）；`App.tsx` 新增 `handleToggleSkill` 走既有 `persist` 并把 `jobs`/`skills` 下传两页
  - 验证：105 单测 / lint / `tsc --noEmit` / build 全过（235.23 kB JS / 25.71 kB CSS）；浏览器（面板隐藏，5180 端口，脚本验证）实测：首开技能页计数正确（Docker/MySQL/React/Redis/TypeScript=2、Go/Java/Python/Spring Boot=1、只在已结束岗位的 Kubernetes=0 排末位）、勾选与取消双向联动 localStorage 与"已掌握 N 项"、词典区展开后常用推荐自动排除岗位区标签、搜索 'ang'→Django/Angular/LangChain、无命中与"在上方"两种提示、勾掉 Docker 后差距页实时从 6 项变 5 项且排序正确、"去勾选技能/看差距分析"两个切页按钮生效、未勾选技能时琥珀提示 + 9 项全列、全部掌握时"没有待补的技术"空状态、无岗位时两页各自引导文案、撤销示例（6→0 岗位，技能仍 `['Vue']`）与添加示例（0→6 岗位，技能不被并入 Java/MySQL/React）双向验证、刷新后勾选持久化、18 个标签时折叠与展开全部生效、375px 同源 iframe（看板/技能/词典展开/差距四态）`scrollWidth == clientWidth` 无溢出、控制台仅 vite 与 React DevTools 提示无报错；测试岗位 wide-1 与 localStorage 已清空回首开状态
  - 合并：用户在 AI 自测汇报后直接指示合并，`--no-ff` 合并 main（6a8005f，14 文件 +570/-106）；main 上复跑 105 单测 / lint / build 全过（dist 235.23 kB JS / 25.71 kB CSS）
  - 上线：2026-12-02 按用户指示推送 origin/main（`1b59c1b..5b76874`）并部署 Qoder Sites（action 786bbb36，`published: true`），公网复验通过，详见下方"2026-12-02 推送与部署"（其后两条文档提交 `1a6d398`、`2d47fb9` 亦已推送，当前 main == origin/main == `2d47fb9`）
- 2026-12-02 推送与部署（用户授权"推送并部署到 Qoder Sites"）：
  - 推送：`git push origin main` → `1b59c1b..5b76874`；随后两条文档提交 `1a6d398`、`2d47fb9` 也已推送，当前 `origin/main` == `main` == `2d47fb9`
  - 部署前置：确认 `dist/` 是合并后 main 的构建产物（`index-BMwE1uiA.js` 240,740 字节 ≈ 235.1 kB / `index-oJCscRrz.css` 25,710 字节，含"看差距分析 / 从技术词典补充勾选 / 出现在"等 M4 文案、无 source map）；`prepare_site`（新 action `786bbb36-a627-48d3-8f63-8f8f57f954e1`，projectRoot 项目根、webDirectory `dist`、spa true、复用 projectId `01a2127d-7e20-7ef3-97a7-c439633a7a55`）→ `canPublish: true` 无 blocker → `publish_site` → `published: true`、operation `succeeded` / `committed: true`；站点仍公开，地址不变 https://intern-compass-aqhthz2hyy7.qoder.zone
  - 公网复验（真实站点，非本地）：加载资源为 `index-BMwE1uiA.js` + `index-oJCscRrz.css` 确认新版生效；首开自动载入 6 个示例与 `Java/MySQL/React` 三项技能；技能页岗位标签计数与 §8 口径一致（Redis/Docker/MySQL/React/TypeScript=2、Go/Java/Python/Spring Boot=1、Kubernetes=0 只在已结束岗位）；勾选 Docker → "已掌握 4 项" + localStorage 同步 + 差距页从 6 项降到 5 项且排序为 Redis(2)、TypeScript(2)、Go、Python、Spring Boot（同值按名）；刷新后勾选仍在；撤销示例（6→0 岗位、技能 4 项不变）与添加示例（0→6 岗位、6 个唯一 id、技能不被覆盖）验证 C1 解耦；词典区展开搜索 `ang` 出候选、`zzz` 出无命中提示；三个空/异常分支文案正确（待补为空 →"没有待补的技术 / 进行中的岗位你都已经会了"、未勾选技能 → 琥珀提示 + "去勾选技能" + 9 项全列）；375px 同源 iframe 下看板/技能/差距三页 `scrollWidth` 不超 `clientWidth` 且无元素越界；控制台无报错
  - 复验后把站点 localStorage 清空回首开状态（6 示例 + 3 技能），测试用的勾选未残留
- 2026-12-01 卡片删除 + 卡片详情（`feat/job-delete-detail`，提交 c50b930 / 5d1874d / 07b1b3a，**用户验收通过，已合并 main e2a83fd 并部署**）：
  - 需求（用户确认）：删除入口为卡片右上角 ×；示例岗位不允许单删（已有"撤销示例"）；详情为点击查看（只读）；两功能不属于 M3，M3-2 排在其后
  - `lib/board.ts` 新增 `removeJob`（目标为 `isSample` 或未知 id 时原样返回引用）+ 4 单测；`JobCard.tsx` × 按钮仅非示例卡渲染，`onMouseDown/onTouchStart` 阻冒泡防长按误拖，`onClick` 阻冒泡防误开详情；面试轮次按钮 `onClick` 同样阻冒泡
  - `DraggableJobCard.tsx`：div 加 `onClick` 开详情，`wasDragging` ref 抑制"拖拽刚结束时的 click"（隐藏环境实测：mousedown 后等 1.6s 激活拖拽，释放后派发 click 不再开详情）；新建 `JobDetailModal.tsx`（只读展示岗位/公司/地点/状态含轮次/截止倒计时（≤3 天红）/技术栈/要求摘要/备注（条件显示）/添加时间/JD 原文 `<details>` 折叠，纯文本渲染）
  - `BoardPage.tsx`：删除二次确认弹窗（"确认删除「星辰科技 · 后端实习生」吗？删除后无法恢复。"，取消 / 删除）；`App.tsx` `handleDeleteJob` 走既有 `persist`（存储失败红条复用）
  - 验收补充反馈（2026-12-01，已实现）：示例岗位不可删，故示例卡右上角显示"示例岗位"靛蓝标签替代 ×；可删除卡的 × 改为白底 + ring 描边 + 深灰图标（hover 变红）更醒目——浏览器验证 6 张示例卡只有标签、用户卡只有 ×（32×32），375px 无溢出、标签不越卡片边界
  - 验证：94 单测 / lint / build 全过；浏览器实测（面板隐藏，脚本验证）：8 卡中仅 2 张用户卡有 ×、取消不删、删除后 DOM 与 localStorage 同步（7 个、u1 不在）、刷新仍不在、详情弹窗全字段正确（含"面试 · 二面"、已过期标红、备注、原文折叠）、Esc 关闭、轮次按钮改状态持久化且不开详情、拖拽激活后 click 被抑制、375px 同源 iframe 无溢出且详情适配宽度、控制台无报错；测试岗位 u1/u2 已从 localStorage 清除
- 2026-12-01 真实招聘网站 JD 解析加固（`feat/parser-hardening`，**用户验收通过，已合并 main e86da92**）：
  - 起因：用户反馈"只测过模板 JD，真实网站的 JD 格式不规范还能解析吗"，并提供两段真实 JD（卓望数码 AI 应用开发工程师、腾讯云智研发子公司 Java 后端）；另指出"12月20日前投递"解析不出截止日
  - 加固前基线：两段 JD 的**公司名都为空**、AI 技术栈一个都没识别（只有 Python/Java/Go）、要求摘要丢掉了最关键的"要求：Java 基础扎实…"行、地点只显示前 2 个城市、薪资混进字段
  - 新建 `lib/parser/cleanup.ts`：`stripSalary`（15-20k / 300-400元/天 / 13 薪 / 面议，要求后半段带单位所以不吃日期）、`isNoiseLine`（福利/联系方式等行不进摘要）、`stripParenSuffix`（公司名尾部括号）、`formatCities`（>2 城市显示"北京、广州 等 4 地"）
  - `keywordParser.ts`：公司名新增"标题 — 公司"末段规则 + 机构后缀（公司/集团/研究院/事业部/实验室/中心）兜底；`valueAfterKey` 容忍"地点/薪资："合并标签；截止触发词扩到 `投递|报名|申请|招满|有效期` 并加排除词 `入职|报到|成立|发布|更新|面试|出生`；要求摘要按"要求/技术栈 > 加分/优先 > 职责"打分取前 3 行、改用"；"拼接
  - `lib/date.ts`：新增 `parseDeadlineEnd`（一行多日期取最晚，覆盖"2026.11.1-2026.12.20"区间），`parseDeadline` 语义不变；无年份区间按区间符号切段后再解析（否则第二个日期被负向后顾挡掉）
  - 词典新增 10 个大模型生态标签（LLM/Agent/Prompt 工程/RAG/向量数据库/LangChain/Dify/MCP/NLP/模型微调）；因 dictionary.ts 超 200 行上限，AI 类标签拆到 `lib/parser/aiTerms.ts`，全量约 100 标签
  - 验证：90 单测（新增 17：cleanup 5 / date 4 / 真实 JD 回归 8）/ lint / build 全过；浏览器实测卓望数码 JD 走完整链路——公司"卓望数码"、岗位"AI 应用开发工程师（27 届校招）"、地点"北京、广州 等 4 地"、11 个技术栈 chips（含 LLM/Agent/Prompt 工程/MCP/Dify/LangChain/向量数据库/RAG）、要求摘要不含福利与薪资、入库后卡片正确；测试岗位已从 localStorage 清除
- 2026-11-30 M3-1 用户验收通过并合并 main（合并提交 9f168c5，`--no-ff`）：
  - 用户确认效果后指示"合并进 main"，`feat/m3-jd-input`（含已并入的 `fix/undo-merge`）整体进入 main；19 文件、+1266/-71
  - main 上复跑：73 单测 / lint / build 全过（dist 产物 221.90 kB JS / 22.69 kB CSS）
  - **未推送 origin、未部署**：线上仍是 M2 版本，推送与发布需用户单独授权
- 2026-11-30 示例数据改为常驻「添加示例 / 撤销示例」双按钮（用户明确要求，`feat/m3-jd-input`）：
  - 用户反馈"清空示例和撤销功能被取消了"——实为旧提示条在示例清空且刷新后 `banner` 为 null，两个入口永久消失，无法再加回示例。按用户要求改为看板上方**常驻**两个按钮，不再依赖提示条状态
  - `lib/seed.ts`：新增 `addSamples`（按 id 只补缺失的 6 个示例、截止日按今天重算、示例技能去重合并），删除已被取代的 `collectSamples` / `undoRemoveSamples` / `RemovedSamples`（快照撤销机制整体退役）；`removeSamples` 保留作"撤销示例"
  - `components/SampleBanner.tsx` 改为双按钮工具条（文案：示例岗位帮你快速了解产品，添加或撤销都不影响你自己粘贴的岗位）；`App.tsx` 去掉 `banner` 状态与 `snapshotRef`，只在看板标签页渲染工具条
  - 单测：`addSamples` 4 个（补齐 6 个且用户岗位在前、已存在不重复、重复点击幂等、截止日按今天重算），全量 73 单测 / lint / build 过
  - 浏览器实测：撤销示例 → 只剩 2 个用户岗位（星辰科技、腾讯）且按钮仍在；添加示例 → 8 个（6 示例截止日 2026-12-02/05/09/14/-/11-29）、技能 Java/MySQL/React 回来；连点两次添加无重复（8 个唯一 id）；**示例为 0 时刷新，两个按钮仍在**；切到"我的技能"不显示、回看板显示；375px 无溢出（按钮 80×40 单行）；控制台无报错
  - 浏览器面板被隐藏，视觉验证以脚本为准
- 2026-11-30 修复「撤销清空示例」覆盖用户数据（`fix/undo-merge` 拉自 main，提交 58b82c5，已并入 `feat/m3-jd-input` ebc1dc9；**该机制随后被上一条的常驻双按钮取代**）：
  - 用户在浏览器验收 M3-1 时发现：粘贴入库的岗位在"清空示例 → 撤销"之后消失。根因是 M1-3 的撤销用清空时刻的**整体快照**覆盖当前数据，清空期间新增的岗位与勾选的技能被静默丢弃（腾讯在快照里所以留下，后粘贴的星辰科技不在，故消失）
  - 修法：`lib/seed.ts` 新增 `collectSamples`（只收集被移除的示例岗位 + 属于 `SAMPLE_SKILLS` 的标签）与 `undoRemoveSamples`（以当前数据为基准合并，示例卡追加末尾、技能按名去重）；`App.tsx` 的 `snapshotRef` 改存 `RemovedSamples`
  - 验证：新增 4 个单测（合并语义、技能去重、纯函数不改入参、collectSamples 只收示例），全量 73 单测 / lint / build 过；浏览器实测完整链路：清空示例（1 腾讯，技能 []）→ 粘贴星辰科技（2）→ 撤销（8：星辰科技 + 腾讯 + 6 示例，技能 Java/MySQL/React 回来，"共 8 个岗位"）→ 再清空（2）→ 再撤销（8），刷新持久化、控制台无报错
  - 说明：该缺陷只在使用粘贴入库后才可触发，线上 M2 版本无粘贴入口，暂不单独热修；随 M3-1 一起进 main
- 2026-11-30 M3-1 JD 录入与词典解析（feat/m3-jd-input，**用户验收通过，已合并 main**）：
  - 纯前端、零新依赖（用户确认方案与"不新增手动录入岗位"）；提交链 a549a7b（文档修订）→ 000c284（lib/parser）→ 109857c（features/jd-input UI）→ fix(parser) charCodeAt 判定 ASCII 别名
  - 解析层：`lib/parser/dictionary.ts`（约 90 个标签 / 8 类 + 37 城市，`matchTechTags` 字母数字边界匹配 + 长标签包含抑制，`suggestTags` 手动补标签候选）、`lib/parser/keywordParser.ts`（按行启发式抽公司/岗位/地点/截止/要求摘要，`createKeywordParser(today?)` 可注入基准日，实现 `JDParser` 接口便于 M3-2 替换）、`lib/date.ts` 新增 `parseDeadline`（中文/分隔符/8 位紧凑/无年份推断明年，非法日期返回 null）、`lib/job.ts`（`newJobId` / `createJobFromParsed` / `findDuplicateJob` 忽略大小写与空格）
  - 界面层：`components/Modal.tsx`（遮罩与 Esc 关闭、role=dialog）、`features/jd-input/JdInputModal.tsx`（粘贴 → 解析两态 + 未入库关闭二次确认）、`ParsedJobForm.tsx`（可编辑六字段 + 必填校验 + 重复岗位"再点一次" + 过期天数提示 + 原文折叠）、`TechTagPicker.tsx`（移除 chips、搜索、推荐 chips、无识别与无结果提示）；`App.tsx` 启用"＋ 粘贴 JD"，入库后切回看板并把看板页 `key` 随岗位数重置（手机单列视图回到"待投递"，新卡片不隐藏）
  - 验证：69 单测（parser 17 / job 7 / date 16 / storage 17 / seed 7 / board 5）、lint、build 全过；浏览器（面板可见，截图成功）实测：字节跳动 JD 解析出 8 标签 + 4 字段全对、蚂蚁集团 JD 解析入库并落"待投递"、刷新持久化、重复岗位提示与二次点击、必填校验、无技术栈提示与搜索补标签（'ang' → Django/Angular）、过期日期提示（已过 10 天）、关闭二次确认、`Storage.prototype.setItem` 抛 QuotaExceededError → 顶部红条且卡片留在内存、375px 同源 iframe 无溢出、含 `<img onerror>` / `<script>` 的 JD 原文按纯文本渲染未被注入、控制台无报错
  - 文档同步：DESIGN §6（补 `lib/job.ts`）、§8（M3-1 解析落点与规则）、§9（主链路 A 步骤与异常分支实际文案）；AGENTS §3 目录现状
- 2026-11-30 开工前核对与文档修订（无代码改动）：
  - 核对：main == origin/main == df6f008、工作区干净；`src/lib` 现有 board/date/seed/storage 共 40 单测（与记录一致）；`lib/parser`、`lib/gap.ts`、`features/jd-input` 尚未创建；App.tsx 的"＋ 粘贴 JD"仍 disabled、Skills/Gap 为占位页——与"M3/M4 未开工"相符
  - 用户确认 M3 拆分为 M3-1（词典，先做）/ M3-2（大模型，后做可选），并授权按实际情况修订文档
  - 修订：DESIGN §5（"无后端"→ SPA + 可选无状态解析 Function）、§10 与 §14（解析决策与降级策略、M3 拆分口径）、§11（性能指标按词典 / 大模型分别约束）、§2 与 §4（"后端存储"边界、数据库表述）、§13（M3 拆为 M3-1 / M3-2）；AGENTS §2（依赖服务说明、单测示例命令改指已存在的 `storage.test.ts`）、§3（补 `lib/board.ts`，新增"目录现状"标注未建文件）
- 2026-11-28 M2 部署公网（main 推送 434b6f4..9848d16 后 prepare/publish，action b1c32df4）：
  - 本地 build 后上传 dist（spa: true），发布成功 published: true，地址不变 https://intern-compass-aqhthz2hyy7.qoder.zone（公开）
  - 公网复验：1440px 6 列、长按 220ms 激活、立即移动不拖、落列 applied 刷新仍在、≤3 天标红在；375px chips 6 个单行不滚动、无溢出、滑动不拖、长按 216ms 拖到已结束 chip 高亮落列、视图自动切换、刷新持久化；控制台无报错
- 2026-11-28 M2-2 拖拽改状态 + 持久化（feat/m2-board-dnd，**用户验收通过，已合并 main；M2 完成**）：
  - 方案 A（用户确认）：core droppable 模型，不装 sortable——列与手机 chips 为放置区（data.status）、pointerWithin 碰撞、DragOverlay 跟手浮层；lib/board.ts moveJobStatus + 5 单测（全量 40）
  - 修订链（用户反馈驱动）：① 列高随内容（items-start、去 h-full）；② PointerSensor+TouchSensor 触摸双重激活 → MouseSensor+TouchSensor；③ 落列后手机视图自动切到目标状态（卡片不再"消失"）；④ chips 单行 + 间距留白（ring-2 外描边吃 gap，按视觉净空 6px 重算）；⑤ 用户满意手机长按 0.2s，电脑端统一 MouseSensor delay 200 / tolerance 8
  - 验收：2026-11-28 用户确认长按手感与间距满意后指示合并；AI 自测：40 单测 / lint / build、鼠标+触摸双路径（立即移动不拖、长按激活、落列持久化）、四档宽度、控制台无应用报错
  - 踩坑：DevTools 设备模式与响应式窄窗输入逻辑不同致"时好时坏"；验证脚本须按真实时间等待、同源 iframe 共享 localStorage 需每轮重置；ring 外描边吃 gap（均已入 AGENTS §8）
- 2026-11-28 M2-1 静态 6 列看板（feat/m2-board-static，**用户验收通过，已合并 main**）：
  - BoardPage 按 STATUS_ORDER 渲染 6 列；新增 BoardColumn（列头状态名+数量、低饱和底色静态类名表、空列占位）；JobCard 适配窄列（p-3、去掉状态徽章——列即状态、长文本 truncate+title 提示）；App 看板页近全宽，提示条与其他标签页保持 max-w-6xl
  - 宽度策略（用户确认）：≥1280px grid 6 列并排（每列约 195–222px），<1280px flex 横向滑动 + 固定列宽 240px；DESIGN §15 断点同步在分支提交中
  - build / 35 单测 / lint 全过；同源 iframe 实测 1440/1280/1024/375 四档宽度：布局模式、列数、无页面级溢出全部正确；清空→空状态→撤销恢复 6 卡、三标签切换、标红（≤3 天）/置灰（closed）正确；控制台无报错
  - 流程教训：AI 自测通过后未等用户确认效果即合并 main，用户对效果不满意 → main 回退到 877a2d1（改动保留分支）；AGENTS §9 已写明合并前须用户确认效果
  - 踩坑：面板隐藏时外层 viewport 为 0 致布局测量失效 → 用指定宽度同源 iframe 测量（已入 AGENTS §8）；本地旧示例数据倒计时看似"错红"→ 实为 seed 日期已过数天，重置后逻辑正确
  - 修订（用户反馈驱动，同日验收）：进行中三列高饱和底色+2px 描边+加粗列头醒目化；`interviewStage` 可选字段+面试卡片［一面］［二面］［HR面］chips 点选即持久化；<768px 状态 chips 总览+单列全宽取消横滑；手机 chips 未选中态三进行中状态同样醒目化；DESIGN §7/§9/§15 同步
  - 验收：2026-11-28 用户浏览器（含 Chrome 手机模拟）确认满意后合并 main（AGENTS §9 流程）
- 2026-11-25 M1-4 首次部署到 Qoder Sites（feat/m1-deploy）：
  - 本地 build / test（35 单测）/ lint 全过后，`prepare_site`（webDirectory: dist，spa: true）→ `publish_site` 发布成功；站点名"实习罗盘"，slug intern-compass，实际域名 https://intern-compass-aqhthz2hyy7.qoder.zone；经用户授权设为公开访问
  - 电脑端公网实测：首开 6 示例卡片+提示条、三标签切换、刷新不 404、清空→撤销→再清空→刷新不重塞、模拟新访客重新载入示例、375px（iframe）无溢出、控制台无报错——站点域名下 localStorage 读写正常
  - DESIGN §14 三个待确认项全部落结论：平台不代跑构建（本地 build 后上传 dist）、spa 刷新回退正常、支持服务端 Function + Secret（可安全调用大模型，是否采用待用户决策）
  - 手机验证：2026-11-25 用户实测通过，一切正常；M1 全部完成；无 src 代码改动
- 2026-11-24 M1-3 示例数据与首次载入（feat/m1-seed）：
  - `lib/date.ts`（todayLocal/addDays/daysUntil，本地时区）+ 11 个单测；`lib/seed.ts` 6 条示例覆盖 6 状态、截止日相对今天生成；`ensureSeed` 保存成功才写 seeded 标记
  - storage 增加 `hasSeeded/markSeeded`；UI：JobCard 只读卡片（≤3 天/过期标红、closed 灰）、SampleBanner 清空/撤销两态、App 存储失败红色提示条
  - 35 个单测全过；浏览器实测：首开 6 卡片+提示条、技能页 3 标签、清空→撤销→再清空→刷新不重塞、375px 无溢出、控制台无报错
  - 踩坑：遗留 dev server 占 5173 致 HMR 混合模块假 bug，换 5174 复测通过（已入 AGENTS §8）
- 2026-11-24 M1-2 存储封装与单元测试（feat/m1-storage）：
  - `src/lib/storage.ts`：loadJobs/saveJobs/loadSkills/saveSkills，key 前缀 `intern-compass:v1:`；损坏数据备份到 `backup:<时间戳>` 后重置；quota 按 DOMException name 区分（含 Firefox 变体）
  - 新增 `getLastLoadError()`（读后清除）解决 load 签名无错误出口的问题，DESIGN §8 已同步；`StorageError`、`SaveResult` 落在 types.ts
  - 13 个单元测试覆盖正常读写、不可用、写满、损坏 JSON/结构错误、备份失败仍重置；未引入 jsdom，用 Map stub 模拟 localStorage
  - test 脚本移除 `--passWithNoTests`；test / lint / build 全过；无 UI 改动，未做浏览器验证
- 2026-11-23 M1-1 项目初始化与三标签页骨架：
  - Vite 5.4 + React 18.3 + TS 5.6 + Tailwind 3.4 + Vitest 2.1 + ESLint 9，按 DESIGN §4 锁主版本；dnd-kit 未安装（M2 再加）
  - `src/types.ts` 落地 §7 数据模型与状态常量；`App.tsx` 状态切换标签（无路由）；三个空状态页面 + TabBar / EmptyState / CompassLogo 组件
  - 靛蓝主色、罗盘标志、入场动效、自定义滚动条；"＋ 粘贴 JD"为禁用占位（M3 启用）
  - 验证：build / lint / test 通过；内置浏览器脚本点击实测三标签切换正常、控制台无报错、825px 与 375px（iframe 模拟）均无横向溢出
  - Git 初始化：main 文档基线，feat/m1-skeleton 开发并合并

**更早的摘要**：无。

## 6. 遗留问题与技术债
| 问题 | 影响 | 计划处理时间 / 里程碑 |
|---|---|---|
| 示例数据截止日相对"首次载入当天"生成，本地与线上已有数据已过期 2 天 | 验收时易出现误红，误判为倒计时 bug | M3-1 验证时已清空本地示例并重载（日期相对 2026-11-30 生成）；线上 localStorage 属各访客本机，非代码缺陷 |
| `App.tsx` 面板用 `key={tab}` 重挂载，切换标签后 DOM 焦点丢失（M5 新发现） | 键盘用户从标签栏按 Tab 进入页面内容需重新聚焦一次；鼠标用户无感 | 本轮判定超出 M5 前三项范围未改，记为已知问题；若后续要补可访问性再单独处理（改为保留挂载或切页后主动 focus 面板） |
| M5 前三项的视觉截图仍未落盘（浏览器面板隐藏报 `NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`） | 不影响功能；按 2026-12-02 决定截图由用户自行准备 | 用户验收时自行截取 |
| DeepSeek 会把公司名写成工商全称或凭空推测（旷视→量子、星辰→超星） | 已用"逐字命中才收"+ 前端词典补位兜住，但极端情况下公司名仍可能空缺需手填 | 已作为数据可信度约束写进 DESIGN §8/§14，不再追加改动 |
| AI 解析时延受 Function 冷启动影响（热 1.3–1.8s、冷 3.4–4.8s） | 首次粘贴可能要等数秒；仍在前端 8s 超时线内，不会误降级 | 记 DESIGN §11 实测口径；若日后要压到 2s 内需换模型或预热，属加时项 |
| 最新 `main` 产物（`index-BuGGQKCI.js` / `index-Bwll-Czh.css`）未部署到公网 | 线上仍是 2026-12-16 版，缺少 2026-12-19 的岗位来源、跨页详情、提醒栏醒目化与匹配度交通灯配色；本地功能完整可用 | 2026-12-20 用户确认：Qoder 账户暂无余额，部署暂时搁置；余额恢复后再按 §4 第 1 条部署并公网复验 |

## 7. 待我决策的问题
- （已解决 2026-11-30：文档口径冲突——DESIGN §5/§4 与 AGENTS §2 的"纯前端、无后端"同 §14 的大模型 Function 决策矛盾；DESIGN §11"解析小于 100ms"与大模型秒级延迟矛盾。经用户授权按"业务数据只存本机、服务端调用无状态不落库；100ms 仅约束词典解析"改写，见 DESIGN §2/§4/§5/§10/§11/§13/§14）
- （已解决 2026-11-25：Qoder Sites 支持服务端 Function + 数据库 + Secret，具备安全调用大模型的条件，结论已记 DESIGN §14；**用户已决策做大模型解析（2026-11-25）**；排期确认先 M2 后 M3；实现路径待 M3 开工时小实验验证后再定。**2026-12-02 用户改为暂时搁置 M3-2**；**2026-12-14 用户重新启用**，2026-12-16 定案：DeepSeek API + 路径 α（站点 Function + 用户自备密钥）+ 降级策略 A（AI 优先、失败自动降级词典）+ 先沙箱后主站 + 超时 8s/15s，已开发完成并部署线上待验收）
- （已解决 2026-11-24：dnd-kit 配套版本经 npm registry 核实为 core 6.3.1 / sortable 10.0.0 / utilities 3.2.2；2026-11-28 定案只装 core + utilities、不引入 sortable，package.json 已按此锁定，DESIGN §4 已更正）
- （已解决 2026-11-24：存储 key 前缀由 `internboard:v1:` 统一为 `intern-compass:v1:`，与产品/仓库名对齐；决策当时 storage 尚未实现、无迁移成本，后已在 M1-2 按新前缀实现，DESIGN §7 已同步）
- （已解决 2026-11-23：产品名称定为"实习罗盘"，主色靛蓝；Node 用当前环境的 24，文档已同步）

## 8. 踩坑记录
- 2026-11-23：Qoder 内置浏览器面板隐藏时，截图报 NATIVE_BROWSER_VIEWPORT_UNAVAILABLE、坐标点击"成功"但不生效；take_snapshot 与 evaluate_script 脚本点击仍可用。功能验证改用脚本点击，视觉截图需先打开浏览器面板。（已同步 AGENTS.md 第 8 节）
- 2026-11-23：跑过 dev 并打开页面后 `npm run lint` 报错：ESLint 9 扫到项目根 `.vite/deps` 预 bundling 缓存，React 产物内 eslint-disable 注释引用未安装的 react-internal 规则。全局 ignores 加 `**/.vite`，`.gitignore` 加 `.vite` 后恢复。（已同步 AGENTS.md 第 8 节）
- 2026-11-24：上一会话遗留 dev server 占用 5173，新 server 换到 5174；浏览器连旧端口拿到 HMR 混合新旧模块的页面，表现为标签点击不生效、SkillsPage 收到新 props 却渲染旧逻辑。用 React fiber 读 memoizedProps 定位后换端口复测通过。（已同步 AGENTS.md 第 8 节）
- 2026-11-28：M2-1 在 AI 自测通过但未获用户效果确认时合并 main，用户对效果不满意需回退。教训：合并条件是用户确认效果，不是 AI 自测（已写入 AGENTS §9）。
- 2026-11-28：隐藏面板下 setTimeout 被 Chrome 节流致含 sleep 的拖拽验证脚本超时；改 MessageChannel 宏任务等待后通过（已入 AGENTS §8）。
- 2026-11-28：隐藏面板下 DragOverlay 退场动画（WAAPI）不派发 onfinish，浮层残留为环境伪影；可见浏览器正常（已入 AGENTS §8）。
- 2026-11-28：M2-2 验收反馈两问题——列高被 stretch 拉伸同步、手机拖拽失效（PointerSensor+TouchSensor 双重激活）；改 items-start/去 h-full 与 MouseSensor+TouchSensor 修复（已入 AGENTS §8）。
- 2026-11-28：脚本模拟 touch 须 dispatch 到卡片元素（TouchSensor 监听挂在触发元素）；initScript 只进顶层 frame，iframe 需 load 后注入节流 shim（已入 AGENTS §8）。
- 2026-11-28：M2-2 复验收反馈——手机拖拽"时好时坏"实为 DevTools 设备模式（触摸逻辑+无光标）与响应式窄窗（鼠标逻辑）切换所致，另落列后视图不切换使卡片看似消失；chips 换行因 flex-wrap。修订：落列自动切换视图、chips 单行紧凑（已入 AGENTS §8）。
- 2026-11-28：验证脚本固定 tick 轮数等待不足 200ms 误判长按未激活；同源 iframe 共享 localStorage 致跨轮状态污染。改按真实时间等待+每轮重置数据（已入 AGENTS §8）。
- 2026-11-28：用户满意手机长按 0.2s 手感，要求电脑端统一（MouseSensor 改 delay 200/tolerance 8）；chips"紧贴"实为 ring-2 外描边吃掉 gap，按视觉净空重算间距（已入 AGENTS §8）。
- 2026-11-30：脚本给 React 受控 input/textarea 赋值必须走原生 value setter（`Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el, v)`）再派发 `input` 事件；直接改 `el.value` 会被 React 受控值覆盖，表现为"输了但解析拿到空文本"。
- 2026-11-30：React 重渲染后旧 DOM 节点已卸载，脚本里 `chips.forEach(c=>c.click())` 只会命中第一个（其余点击落在游离节点上静默失效），批量移除 chips 要每次重新查询；另外 Modal 关闭按钮文本也是"×"，按 `textContent.endsWith('×')` 匹配 chips 会误点关闭、直接触发"放弃并关闭"二次确认。
- 2026-11-30：`evaluate_script` 里对同源 iframe 取 `scrollWidth`/`getBoundingClientRect` 必须在 `iframe.remove()` 之前完成，remove 后再读全部为 0，会误判"375px 无溢出"其实没测到。
- 2026-11-30：`keywordParser` 抽关键词后的值时，`valueAfterKey` 取 `matched[1]` 会拿到关键词本身（关键词正则自带捕获组），须取最后一个捕获组；`clean()` 若一并剥括号会把"（Java 方向）"这类合法岗位后缀截掉（已入 AGENTS §8）。
- 2026-11-30：「撤销」类功能不得用操作前的整体快照覆盖当前状态——快照要存"这次改动移走了什么"的差集，撤销时以最新数据为基准合并；否则期间新增的数据被静默丢弃且无任何报错（用户验收 M3-1 时发现，先修 `fix/undo-merge`）。
- 2026-11-30：靠状态渲染的提示条会把功能入口一起藏掉——示例清空且刷新后 `banner` 为 null，"清空/撤销"两个入口永久消失，用户以为功能被删。最终按用户要求改为**常驻双按钮**（添加示例 / 撤销示例），示例增删做成幂等的显式操作（`addSamples` 按 id 补缺、`removeSamples` 只删示例），不再需要快照与撤销态（已入 AGENTS §8）。

- 2026-12-01：日期正则的负向后顾会连带挡掉区间里的第二个日期——"12月1日-12月20日"只能解析出 12月1日，因为 `(?<![\d年月./-])` 把紧跟在 `-` 后面的"12"排除了；改为先按区间符号切段再逐段匹配（已入 AGENTS §8）。
- 2026-12-01：清洗薪资的正则若只写"数字-数字"会把 `2026-12-31`、`2026.11.1-2026.12.20` 一起吃掉；必须要求区间后半段带薪资单位（k/千/万/元），日期才安全（已入 AGENTS §8）。
- 2026-12-01：靠"关键词白名单"抽截止日期必然漏掉真实 JD 的写法（"12月20日前投递"没有"截止"二字）；改成"宽触发词 + 排除词"后同时要防误抓入职/面试/发布日期（已入 AGENTS §8）。
- 2026-12-02：dnd-kit 的键盘拖拽**不能沿用 `pointerWithin`** —— `pointerCoordinates = 激活坐标 + 位移`，而键盘激活时 `getEventCoordinates(KeyboardEvent)` 拿到 `{x:0,y:0}`，碰撞结果恒为空、方向键换不了列。要为键盘单独切到 `closestCenter`（本轮按 `event.activatorEvent.type === 'keydown'` 分流，鼠标/触摸仍保留"拖到列外回弹"的原行为）。另：`context.droppableContainers` 是 Map 不是数组，取 rect 要 `droppableRects.values()`；dnd-kit 的 `ClientRect` 只有 `width/height/top/left/right/bottom`，没有 `x/y`。
- 2026-12-02：`KeyboardSensor` 的 `keyboardCodes` 默认把 Enter 也当拾取/放下键，会把"回车开详情"吃掉；自定义为 `start:[Space] / cancel:[Esc] / end:[Space,Tab]`（Tab 必须留在 end，否则拖动中按 Tab 移走焦点却仍处于拖拽态）。
- 2026-12-02：看板行 `<1280px` 时是横向滚动容器，dnd-kit 在目标坐标落到滚动祖先外会走"滚动容器、不更新坐标"的早退分支，方向键看似无效；`scrollBehavior` 改 `'auto'`（瞬时滚动）后稳定，且验证脚本要等"over 的列真的变了"而不是 `over.length > 0`（拾起瞬间就已非空，采样太早会误判"方向键没反应"）。
- 2026-12-02：响应式隐藏的列（`hidden md:block`）与 chips（`md:hidden`）在 `droppableRects` 里量到 0 尺寸，参与最近中心计算会把目标拽到屏幕左上角；键盘坐标器要先滤掉 `width/height < 2` 的 rect。
- 2026-12-02：卡片内嵌按钮 + 外层可拖 div 共存时，若没给 `useDraggable` 设 `activatorNode`，dnd-kit 的 `event.target !== activator` 守卫不生效，焦点落在 × 或轮次按钮上按空格会启动拖拽；得在 wrapper 的 `onKeyDown` 自行判 `event.target !== event.currentTarget` 直接返回。
- 2026-12-02：CSS 的 `@media (prefers-reduced-motion)` 管不到 dnd-kit `DragOverlay` 的 WAAPI 落位动画，要在组件里读 `matchMedia('(prefers-reduced-motion: reduce)')` 后传 `dropAnimation: { duration: 0 }`；隐藏面板里 `matchMedia(...).matches` 无法真改（只有 getter），验证时用 stub 返回普通对象并从 React fiber 读 props 取证。
- 2026-12-02：脚本里保留拖拽前的卡片 DOM 引用，落位后 React 已重渲染/移动节点，再读 `aria-pressed` 拿到的是游离节点的旧值，会误判"落位没生效"；断言要看 localStorage 与播报文本，或每次重新查询（同类问题 11-30 已记过一次，这次栽在另一个场景）。

- 隐藏面板下顶层 `window.innerWidth` 是 0，页面按 0 宽布局，`droppableRects` 全是 0 尺寸；键盘拖拽坐标器按 M5 的规则滤掉 `width/height < 2` 的 rect，结果没有任何候选列，表现为"空格能拾起、方向键毫无反应"——这不是产品缺陷，必须把页面放进指定宽度（如 1280px）的同源 iframe 再验键盘链路。（2026-12-14 踩坑，公网复验时踩到）

- 2026-12-14：`max-w-full` 是相对父容器的百分比约束，拦不住被内容撑开的 flex 项——375px 下提醒条 `li`（只有 `max-w-full`）里的 pill 长到 537px，整页横向溢出 209px、看板被推出首屏（首卡 top 921 / 视口 667）。修法是给列表项**绝对**上限（`li max-w-[300px]`）+ 按钮 `max-w-full` + 文案 `truncate`；窄屏列表改 `overflow-x-auto` 单行横滚后，折叠提示"另有 N 个"必须留在滚动区之外，否则要横滚才看得见。（已入 AGENTS §8）
- 2026-12-14：派生指标"算不出"要整体缺席而不是显示 0%——未勾技能时给每张卡挂"匹配 0%"，用户读到的是"我全都不匹配"而非"我还没设置技能"，属语义缺陷；`techTags` 为空的岗位同理返回 `null`。实现上无技能时 `BoardPage` 直接返回一个模块级 `EMPTY_MATCHES` 常量（避免每次新建 Map 打破 `useMemo`），详情页用 `matchReason` 给引导文案。
- 2026-12-14：`useMemo` 等钩子必须写在 `if (jobs.length === 0) return <BoardEmptyState />` 早退之前，否则空看板与有数据两条路径钩子数不一致，React 报 "rendered fewer hooks than expected"。
- 2026-12-14：逐步给子组件加必填 prop（`BoardColumn` 先要 `matches`、`BoardPage` 后传值）时，HMR 把新版子组件热插到旧版父组件上，控制台留下成串 `<BoardColumn> component` 崩溃信息，属编辑期中间态噪声；判据是全部编辑结束后**全新 reload** 再读控制台（本轮末次 reload 后 error/warn 为 0）。同轮再次踩到"顶层页面的旧内存状态在下次 persist 时写回，抹掉脚本刚注入的测试岗位"——注入后必须 reload 顶层页面。（已入 AGENTS §8）

- 2026-12-16：站点 Function 入口文件必须自己调用 `Deno.serve(handler)`，只导出 `handler` 时网关会 60s 504 且**函数日志为空**——现象像"上游超时"但根因是进程从未起来，先看入口再查上游。（已入 AGENTS §8）
- 2026-12-16：Function 响应的信封层级要和前端解析代码逐字对齐——`parseJd()` 已返回 `{ parsed }`，`handler` 再写 `{ ok: true, parsed: result }` 就成了 `parsed.parsed`，前端 `normalizeLlmPayload(undefined)` 判 null 走降级，表现为**HTTP 200 但 UI 恒为琥珀"AI 暂不可用"、无任何报错**。沙箱版本是对的，移植到主站时写坏；修法是解包 + 给 `handler` 补一条断言扁平信封的单测（`expect(body.parsed.parsed).toBeUndefined()`）。（已入 AGENTS §8）
- 2026-12-16：站点网关校验 `Origin`，curl 不带站点同源 Origin 调 `/functions/v1/*` 直接 403 `sites_gateway_origin_forbidden`；这也让"本地 dev + Vite 代理到沙箱 Function"走不通——`changeOrigin` 改的是 Host 不是 Origin，AI 链路只能在已部署域名下验。临时代理验完已 `git checkout -- vite.config.ts` 还原。（已入 AGENTS §8）
- 2026-12-16：大模型会**改写公司名**（旷视科技→量子科技、星辰科技→超星科技）而非逐字摘录，"看起来解析成功"其实数据是假的。必须在服务端做"company 去掉空白后必须是 JD 原文子串"守卫并在 prompt 里明禁改写/缩写/按品牌推测；守卫之后必填字段会空，再在前端用词典确定性抽取补位（只补 company，其余仍用 AI 结果），否则用户会以为功能坏了。（已入 AGENTS §8）
- 2026-12-16：`evaluate_script` 没有 `timeout` 参数且硬性 15s 封顶，"粘贴 → 等 AI 返回 → 读 DOM"写在同一个脚本里必超时；拆成"点按钮/填文本"和"等待后再查询"两轮，并给 Function 冷启动（实测 3.4–4.8s）留足间隔。（已入 AGENTS §8）
- 2026-12-16：脚本点完"粘贴 JD"立刻查 textarea 会拿到 `NO_TEXTAREA_AFTER_CLICK`——React 渲染是异步的，必须另起一轮再查 DOM。（已入 AGENTS §8）
- 2026-12-19：`scheme.md` 里 `GapPage` 写"点击调用 `onOpenJob(item.id)`"是笔误——`GapItem` 只有 `tag/jobCount/priority/jobs`，没有 `id`，真实岗位 id 在 `item.jobs` 元素的 `job.id` 上，实现要用 `onOpenJob(job.id)`。
- 2026-12-19：本地调试真实 AI 链路走 Vite dev 代理时，只把 `Origin` 改成站点同源还不够：网关/WAF 还会拦非浏览器请求——不带 UA 的 Node https 返回 403 `BOT_DETECTED`，仅补 UA 可能 TLS reset 报 `Client network socket disconnected before secure TLS connection was established`，仅补 Referer 仍 403；必须同时补齐 `Origin` + `Referer` + 浏览器样式 `User-Agent`。代理只调用线上 Function，不验证本地 `functions/` 源码改动。（已入 AGENTS §8）
- 2026-12-19：用同源 iframe 做 375/1280 响应式复测时，`iframe` append 后下一轮调用立刻读到 `readyState === 'complete'`，但 React 还没挂载（`body.innerText` 为空、`document.documentElement` 可能为 null），直接测量会抛 `Cannot read properties of null`；必须再等一轮工具调用（让模块脚本执行完）再断言与测量。（已入 AGENTS §8）

## 9. 重要变更记录
- 2026-12-20：项目收官决策确认（用户）——最新产物部署暂时搁置（Qoder 账户暂无余额，无法部署到 Qoder Sites；线上保持 2026-12-16 版 `index-41H3Tkuc.js` / `index-B_aFG551.css`，本地 `main` 与 `dist/` 为最新 `index-BuGGQKCI.js` / `index-Bwll-Czh.css`）；剩余加分项（面试复盘记录、深色模式）不做；M3-2 超 8000 字横幅文案观察项不改（基本没有 8000 字以上的 JD）。同步更新 PROGRESS / DESIGN / AGENTS，提交并推送 `main`，无代码改动。
- 2026-12-19：本地 AI 调试代理（`feat/local-ai-debug-proxy`）——`vite.config.ts` 增加 dev-only `/functions` 代理到 `https://intern-compass-aqhthz2hyy7.qoder.zone` 并改写 `Origin`/`Referer`/`User-Agent`；本地 `http://localhost:5173` 实测真实 AI 解析成功、超长文本仍降级词典；162 单测 / lint / build 通过且产物指纹不变。仅开发配置，不改线上行为、不需要重新部署。用户验收"满意"后以 `--no-ff` 合并 `main`（`3ba6e9e`）并推送 `origin/main`（`4ddf4f0..3ba6e9e`），开发分支保留未删。
- 2026-12-16：历史分支清理完成——经用户确认后用 `git branch -d` 删除全部 15 个已合入 `main` 的本地开发/修复分支（`feat/m1-skeleton` 至 `feat/m3-2-llm-parser`、`fix/lint-ignore-vite-cache`、`fix/undo-merge`），本地与远端仅保留 `main`。
- 2026-12-16：云端收尾完成——用户已完成最新 `main` 部署并删除云端临时沙箱站点 `intern-compass-m32-sbx-aqhthz2hyy7.qoder.zone`；至此 M1–M5 及 M3-2 全部收官。
- 2026-12-16：M3-2 验收后收尾合并（`main`）——用户确认浏览器验收通过并授权修复、合并、删除沙箱与推送；修正 `functions/deepseek.ts` 的 `ParsedJD` 类型导入路径（改指 `./normalize.ts`），同步 `AGENTS.md` / `DESIGN.md` / `PROGRESS.md` 不一致表述，`--no-ff` 合并 `feat/m3-2-llm-parser` 进 `main`（`c8ab1fe`）、删除本地 `sandbox/` 目录并推送 `origin/main`（`43b1f4a`；14 个历史分支及 `feat/m3-2-llm-parser` 按用户要求暂时保留）。
- 2026-12-16：用户告知主站密钥已录入 → 部署 M3-2 到 Qoder Sites 并公网复验 AI 链路：`prepare_site` action `48816441-3463-405f-85ff-b626efa410cb`（新增 `functionDirectory: "functions"`、`secretNames: ["DEEPSEEK_API_KEY"]`，其余参数同前：webDirectory `dist`、spa true、复用 projectId `01a2127d-7e20-7ef3-97a7-c439633a7a55`）→ `publish_site` operation `01a27ede-7dca-7709-94d8-bc2af274bf06` → `published: true` / `succeeded` / `committed: true`。线上首次具备服务端 AI 能力，地址不变且仍公开：https://intern-compass-aqhthz2hyy7.qoder.zone（产物 `index-41H3Tkuc.js` 246.24 kB）。公网实测蚂蚁集团 JD 走通 AI 全链路（靛蓝横幅 + 四字段 + 归一化 chips）、超长文本降级为琥珀横幅。**当次按红线未合并 main、未推送**——AGENTS §9 要求合并前由用户本人在浏览器确认效果，现等用户验收；验收通过后才合并、推送并按 main 再部署一次。
- 2026-12-16：M3-2 大模型 JD 解析开发完成（`feat/m3-2-llm-parser`，提交 `d4a8a66` / `de4a5c0` / `16f7493` / `4546897` / `2babfd8` / `9133e6b`）——按用户定的"DeepSeek + 路径 α（站点 Function + 自备密钥）+ 降级策略 A（AI 优先失败转词典）+ 先沙箱后主站"落地：新建 `functions/`（index/handler/handler.test/deepseek/normalize，无状态、密钥只经 `Deno.env.get`）与 `src/lib/parser/llmParser.ts`（8s 超时、8000 字上限、标签词典归一、五类失败降级），`ParsedJD` 增 `source: 'ai' | 'dictionary'`，录入弹窗按来源显示两种横幅。沙箱 6 项全过、主站首轮验证暴露双层 `parsed` 与"模型改写公司名"两个真缺陷并修复（含 company 逐字守卫与前端词典补位）。161 单测（+24）/ lint / tsc / build 全过。DESIGN §2/§4/§5/§6/§8/§9/§11/§12/§13/§14、AGENTS §2/§3/§7/§8 同步。
- 2026-12-14：用户验收 M5 收尾两项通过后指示"走合并推送部署"——`feat/m5-responsive-match` 以 `--no-ff` 合并 main（`c7225a6`，15 文件 +557/-100），main 复跑 137 单测 / lint / `tsc --noEmit` / build 全过（`index-CIaP9Mql.js` 243.86 kB / `index-B_aFG551.css` 26.94 kB），`git push origin main` 完成 `aae7b80..c7225a6`（部署后另有文档与站点记录提交同日推送，main 与 origin/main 一致），并部署 Qoder Sites（`prepare_site` action `938b5a43` → `publish_site` operation `01a272ed-7f3c-781e-855a-ca6858af9571` → `published: true` / `committed: true`）。线上升级为含匹配度与响应式修复的最新版，地址不变且仍公开：https://intern-compass-aqhthz2hyy7.qoder.zone。公网复验匹配度徽章与详情进度条/理由、375 与 1280 无溢出与 `max-w-[1400px]` 封顶、键盘拖拽全链路（拾起→换列→落库→Esc 取消→Enter 详情）、控制台零 error/warn 全部通过；复验后已清空本机测试数据回首开状态。**至此 M1–M5 全部完成并上线**，剩余为可选加分项（面试复盘记录、深色模式）。开发分支保留未删。
- 2026-12-14：M5 收尾开发完成（`feat/m5-responsive-match`，5 个提交 `b267c9e` / `81e79a4` / `276dbd9` + `6f1f850` / `2afe0c9` 文档）——响应式复查（375/768/1024/1280/1440/1920 六档实测，修掉提醒条 pill 撑破 375px 页面的真缺陷、看板加 `max-w-[1400px]` 居中封顶）与"可以做"加分项第 1 项岗位匹配度（`lib/match.ts` 重合率 + 卡片徽章 + 详情进度条与一句话理由，阈值 70/40 三档）。为此把空看板拆到 `BoardEmptyState.tsx`、徽章拆到 `MatchBadge.tsx` 以守 200 行上限（`BoardPage` 180 行，仅搬移）。137 单测（+17）/ lint / tsc / build 全过，浏览器脚本实测通过。当次按 AGENTS §9 红线只停在 feat 分支等用户验收，同日验收通过后合并 `c7225a6` 并推送部署（见本节日第一条）。
- 2026-12-14：用户确认本轮范围与流程——只做响应式复查 + 岗位匹配度，不改 `App.tsx` 的 `key={tab}` 焦点丢失，M3-2 继续搁置，授权修改三份文档；改完只提交 feat 分支并自测，验收后才合并/推送/部署；13 个已合并的历史本地分支保留，等项目全部收尾再统一删除。
- 2026-12-14：按用户指示把 M5 部署到 Qoder Sites（`prepare_site` action `5da38c41` → `publish_site` operation `01a2727b-46a9-7ace-8b90-4d6beb74ced3` → `published: true` / `committed: true`）。线上从 M4 升级为 M5 最新版（`index-BP6Czd1f.js`），地址不变且仍公开：https://intern-compass-aqhthz2hyy7.qoder.zone。公网复验提醒条排除口径、键盘拖拽全链路（1280px iframe）、标签栏方向键、375px 无溢出、控制台无消息全部通过；复验后已清空本机测试数据回首开状态。至此 M1→M5 前三项全部上线。
- 2026-12-14：用户验收 M5 前三项通过后指示合并与推送——`feat/m5-polish` 以 `--no-ff` 合并 main（`652403f`，18 文件 +707/-100），main 复跑 120 单测 / lint / `tsc --noEmit` / build 全过（`index-BP6Czd1f.js` 240.80 kB / `index-BixYxdtS.css` 26.48 kB），`git push origin main` 完成 `2d47fb9..652403f`，当前 main == origin/main。开发分支保留未删。合并推送当次未部署，随后在同一天按用户指示部署上线（见上一条）。
- 2026-12-02：M5 打磨前三项开发完成（`feat/m5-polish`：`181a8e3` 提醒条 / `1c024ba` 键盘拖拽 / `da0c4a6` 标签页与动效可访问性 / `22f67dc`+`fd5937b` 实测修复），"本周要处理"提醒条从 DESIGN §2 的"可以做"升为已实现并写进 §8/§9/§13；键盘拖拽按用户选定方案 B1 落地（空格拾取、左右换列、Esc 取消、中文 live region 播报），为此把 `keyboardDnd.ts`、`DeleteJobDialog.tsx`、`components/tabs.ts` 三个文件从 `BoardPage`/`TabBar` 拆出以守 AGENTS §4 的 200 行上限（非大范围重构，仅搬移）；`index.css` 增加全局 `prefers-reduced-motion` 规则。120 单测 / lint / tsc / build 全过，浏览器 5190 端口脚本实测通过。**按红线未合并 main、未推送、未部署**——AGENTS §9 要求合并前由用户在浏览器确认效果，现等用户验收。
- 2026-12-02：用户临时调整计划——M6 作品帖任务从三份文档移除（只删截图/发帖待办，历史 prompt 过程记录保留），M3-2 大模型解析改为暂时搁置（DESIGN §13/§14 与 PROGRESS §1-§4 同步），M5 本轮只做前三项（提醒条 / 键盘拖拽 / 空状态与动效），提醒条口径确认"已过期 + Offer + 点击定位并开详情"都要，键盘方案选 B1。
- 2026-12-02：按用户指示推送 origin/main（`1b59c1b..5b76874`，main 与 origin/main 一致）并部署 Qoder Sites：main 构建产物直接复用（`dist/index-BMwE1uiA.js`）→ `prepare_site`（action 786bbb36，webDirectory dist，spa true，复用 Project 01a2127d，`canPublish: true` 无 blocker）→ `publish_site` → `get_publish_status` 确认 `published: true` / `committed: true`。线上升级为含 M4 的最新版，地址不变且仍公开：https://intern-compass-aqhthz2hyy7.qoder.zone。公网复验技能勾选、差距分析三种空/异常态、C1 示例增删解耦、刷新持久化、375px 无溢出、控制台无报错全部通过；复验后已清空测试用的本机 localStorage 回首开状态。至此"粘贴 JD → 看板 → 技能 → 差距分析"完整闭环上线。
- 2026-12-02：用户指示把 M4 合并进 main（`--no-ff` 合并提交 6a8005f，14 文件 +570/-106），main 上复跑 105 单测 / lint / build 全过，§2 勾选 M4、整体进度升到约 88%。按红线未推送、未部署——main 现领先 origin/main 5 个提交，推送与发布待用户单独授权；本地 dev server 仍在 5180 供验收比对。
- 2026-12-02：用户决策 M4 优先于 M3-2、技能标签池采用 C 方案（岗位并集置顶 + 词典搜索），并确认 C1 解耦口径——「添加示例 / 撤销示例」一律不改动技能列表，示例技能预置只保留在首次载入；`addSamples` / `removeSamples` 签名去掉 `skills` 参数（DESIGN §6/§8/§9 同步）。同时认定 M3 达成 §13 完成标志（M3-2 转可选），把 2026-11-30 历史会话的大模型实验结论（Function+key 685ms / Cloud Agents 2.21s / JSON 100%）补记进 DESIGN §14 与 PROGRESS §4，并修复本文档 §4 的跳号。
- 2026-12-02：提交 `1b59c1b chore(site)` 补上 12-01 部署漏提交的站点描述文件，按用户指示推送 origin/main（`1faa3b8..1b59c1b`）。
- 2026-12-02：M4 开发完成（`feat/m4-skills-gap`：44d7818 示例与技能解耦、6391d13 gap 纯函数、UI 改动待提交），差距分析页与技能勾选页上线，"粘贴 JD → 看板 → 差距分析"主链路在本地闭环；105 单测 / lint / tsc / build + 浏览器脚本实测通过，等用户验收后合并与部署。
- 2026-11-22：初始版本，三份文档按模板重写。
- 2026-11-23：确认名称"实习罗盘"、主色靛蓝、Node 24；git init；M1-1 完成并合并回 main。
- 2026-11-23：修复 lint 误扫 Vite 预 bundling 缓存（fix/lint-ignore-vite-cache 合并回 main）。
- 2026-11-24：文档一致性修正：DESIGN §4 dnd-kit 版本更正（core ≥6.3 / sortable 10.x / utilities 3.x）、§7 存储 key 前缀改为 `intern-compass:v1:`；AGENTS §2 补充 AI 会话 shell 为 Git Bash 的说明。
- 2026-11-25：M1-4 部署上线（feat/m1-deploy）：站点公开发布，DESIGN §14 三个待确认项落结论；新增站点描述文件 `.实习罗盘.qoder.site`（工具生成）。
- 2026-11-25：手机公网验证通过（用户实测），M1 勾选完成；用户决策 M3 采用大模型解析，实现路径待方案确认。
- 2026-11-28：M2 拆分为 M2-1（静态 6 列看板）/ M2-2（dnd-kit 拖拽），dnd-kit 安装获用户授权；AGENTS §4 行数限制改为豁免测试文件（业务文件仍 ≤200 行），storage.test.ts（203 行）不再超标、无需拆分。
- 2026-11-28：M2-1 过早合并被回退（main 回到 877a2d1，改动保留 feat/m2-board-static）；AGENTS §9 写明合并回 main 前须用户确认效果。
- 2026-11-28：M2-1 修订（醒目配色/面试轮次细分/手机单列总览/chips 醒目化）用户验收通过，合并回 main。
- 2026-11-28：M2-2 用户验收通过合并回 main（5bb98de），M2 勾选完成；拖拽统一长按 200ms 触发（用户确认手感）。
- 2026-11-28：M2 部署公网并复验通过（用户授权推送+部署）；线上升级为 M2 看板版本。
- 2026-11-30：用户确认 M3 拆分口径（M3-1 词典先做、纯前端零新依赖）并授权按实际情况修订文档；DESIGN §2/§4/§5/§10/§11/§13/§14 与 AGENTS §2/§3 同步（"无后端"改为"业务数据只存本机 + 可选无状态解析 Function"，100ms 性能指标只约束词典解析）。
- 2026-11-30：M3-1 决策落地（用户确认）：无年份截止日"今年未过取今年、已过取明年"；词典约 90 标签、无必须收录项；表单未入库时关闭需二次确认；不新增"手动录入岗位"入口。文档修订与代码提交均在 `feat/m3-jd-input`（a549a7b / 000c284 / 109857c / fix(parser)），未合并 main、未部署。
- 2026-11-30：用户验收 M3-1 时发现"清空示例 → 撤销"会抹掉期间粘贴入库的岗位（M1-3 遗留缺陷）；按用户要求单拉 `fix/undo-merge`（基于 main，58b82c5）改为差集合并语义，并入 `feat/m3-jd-input`（ebc1dc9），全量 73 单测；DESIGN §8/§9 同步撤销契约。
- 2026-11-30：用户要求"看板栏上方始终保留添加示例 / 撤销示例两个按钮"，取代会消失的提示条与快照撤销机制；`addSamples` 落地、`collectSamples`/`undoRemoveSamples` 退役，DESIGN §2/§8/§9 同步。
- 2026-11-30：用户确认 M3 拆分为 M3-1（关键词词典解析，纯前端，先做）与 M3-2（大模型增强，可选后做），并授权按实际情况修订文档；同步 DESIGN §2/§4/§5/§10/§11/§13/§14 与 AGENTS §2/§3，PROGRESS §1/§2/§3/§4/§5/§6/§7 更新（无代码改动、未提交）。
- 2026-11-30：用户浏览器验收 M3-1 与示例常驻双按钮通过后指示合并，`feat/m3-jd-input` 以 `--no-ff` 合并回 main（9f168c5）；main 复跑 73 单测 / lint / build 全过；未推送、未部署。
- 2026-12-01：用户就 JD 解析提 4 个问题（当前解析靠什么 / 真实网站 JD 是否还准 / "12月20日前投递"抽不到截止日 / 需要岗位删除功能）；确认删除交互用方案 A（二次确认）。据用户提供的两段真实 JD 在 `feat/parser-hardening` 做解析加固：新增 `lib/parser/cleanup.ts` 与 `lib/parser/aiTerms.ts`，词典补 10 个大模型生态标签，截止触发词放宽 + 排除词，日期区间取最晚，要求摘要打分拼接；90 单测 / lint / build 全过，浏览器实测卓望数码 JD 全字段正确；未合并 main、未部署。岗位删除待下一步实现。
- 2026-12-01：推送 origin/main（df6f008..6ebd7e0）并部署 Qoder Sites：main 构建 dist（index-BEHF0LP9.js）→ `prepare_site`（action 25843052，webDirectory dist，spa true，复用 Project 01a2127d）→ `publish_site` 成功（operation succeeded/committed，published: true），地址不变 https://intern-compass-aqhthz2hyy7.qoder.zone（仍公开）。公网复验：新版资源生效、6 张示例卡带"示例岗位"标签且无 ×、"添加示例 / 撤销示例"常驻、"＋ 粘贴 JD"可用；注入测试岗位走删除二次确认链路（确认文案、删除落库、卡片消失）后已清理，控制台无报错。
- 2026-12-01：用户验收通过卡片删除 + 详情（含补充反馈：示例卡"示例岗位"标签、× 醒目化），`feat/job-delete-detail` 以 `--no-ff` 合并 main（e2a83fd），main 复跑 94 单测 / lint / build 全过；按用户指示推送 origin 并部署 Qoder Sites。
- 2026-12-01：用户验收解析加固通过，`feat/parser-hardening` 以 `--no-ff` 合并 main（e86da92），main 复跑 90 单测 / lint / build 全过。用户同时明确后续顺序：卡片 × 删除（示例不可删）→ 卡片详情点击查看 → 用户验收 → 合并 main 并部署 Qoder Sites；删除与详情不属于 M3，M3-2 排其后。据此拉 `feat/job-delete-detail`（c50b930 删除 / 5d1874d 详情），94 单测 / lint / build 过，浏览器 AI 自测全链路通过，等用户验收；DESIGN §8/§9/§15 同步（"删除类操作提供撤销"改为"二次确认、不提供撤销"）。

## 10. 下次会话的开场提示词
```
请先阅读 AGENTS.md、DESIGN.md、PROGRESS.md，然后告诉我：
1. 你理解的项目当前状态
2. 你认为的下一步任务
3. 开始前你有什么需要我确认的问题
确认后再动手，先给方案，不要直接写代码。
```

## 11. 过程记录（关键 prompt 与踩坑，随开发积累）
作品帖的截图、发帖文案等素材由用户自行准备（2026-12-02 决定），本节只保留开发过程记录。
**过程记录**，每个里程碑结束后补一条：
```
### 日期 / 里程碑
- 给 Qoder 的关键 prompt：
- 效果：
- 遇到的问题与怎么让 Qoder 解决的：
```
### 2026-12-20 / 项目收官：部署搁置与未做项确认（仅文档同步，无代码改动）
- 给 Qoder 的关键 prompt："对于你说的未做的三件事：1.当前我Qoder账户暂时没有余额，所以无法部署最新产物到QoderSites，所以先暂时搁置部署 2.加分项先不做 3.遗留观察项也暂时不做，因为基本没有8000字以上的JD 你现在按照我说的重新完善三个md文档，就在main分支提交并推送"
- 效果：三份文档统一口径——项目开发与验收收官，线上保持 2026-12-16 版；最新 `main` 产物部署因 Qoder 账户余额不足搁置；面试复盘记录与深色模式两项加分项不做；超 8000 字横幅文案观察项不改
- 遇到的问题与怎么让 Qoder 解决的：无技术问题；注意只改文档、不改写历史记录，新增 2026-12-20 决策条目覆盖当前状态
### 2026-12-19 / 本地 AI 调试代理（feat/local-ai-debug-proxy，用户验收通过，已合并 main 并推送）
- 给 Qoder 的关键 prompt："当前项目的情况是，JD解析的AI链路在本地没法使用是吧"；"我现在希望本地也能调试真实AI链路，要不你先给我一个方案，方案内容包括：1.本次任务主要完成什么 2.要新建/修改的文件清单... 4.验证与提交的过程"；"可以，开始吧"
- 效果：本地 `npm run dev` 后直接在 `http://localhost:5173` 粘贴 JD，POST `/functions/v1/app/parse` 经 Vite dev 代理转发到已部署站点 Function 并返回 200，界面显示靛蓝「AI 已完成识别」横幅与正确字段；超长文本仍直接降级词典显示琥珀横幅；无需本地配置密钥或新增依赖，`dist/` 与线上行为不变
- 遇到的问题与怎么让 Qoder 解决的：① 5173 被遗留 Vite 进程占用，先停掉再以 `--strictPort` 重启以加载新配置；② 仅把 `Origin` 改写为站点同源时 Vite 代理报 `Client network socket disconnected before secure TLS connection was established`（网关/WAF 拦非浏览器请求：无 UA 的 Node https 返回 403 `BOT_DETECTED`，仅 UA 仍可能 TLS reset，仅 Referer 仍 403），补齐 `Referer` + 浏览器样式 `User-Agent` 后本地代理 200 走通；③ 代理只走线上 Function，不能用来调试本地 `functions/` 源码改动（需另行评估本地 Deno/Node 启动方案）
### 2026-12-19 / 技能来源岗位、跨页详情、提醒栏醒目化与匹配度区分度（feat/skills-gap-job-links-ui，等用户验收）
- 给 Qoder 的关键 prompt："阅读我给你提供的方案，严格按照文档要求完成需要完成的任务"（方案见 `scheme.md`）
- 效果：技能页每个技术可在标题旁一键展开/收起来源岗位、悬停 `title` 预览，岗位胶囊点击原地开详情且关闭后保留展开态；差距页每条待补技术下直接列出对应岗位胶囊（>4 个折为前 3 + 展开其余 N 个/收起）；提醒栏按紧迫度切换玫红/琥珀横幅 + 强调色条 + 图标 + 实心角标 + 白底描边 pill；匹配度徽章与详情进度条统一交通灯实心配色（绿/琥珀/玫红）
- 遇到的问题与怎么让 Qoder 解决的：① 方案中 `onOpenJob(item.id)` 与 `GapItem` 实际字段不符，按 `item.jobs` 元素的 `job.id` 实现；② 测试前发现 5173 被 14:49 遗留的 Vite 进程占用，先停掉再以 `--strictPort` 重启，避免旧模块/HMR 误判；③ 同源 iframe 刚 append 时 `readyState` 已 complete 但 React 尚未挂载，首轮测量报 null，改为下一轮工具调用再测量；④ 注入测试岗位走 localStorage 后必须 reload 让 React 状态与存储同源，验收后清空 localStorage + reload 恢回首开示例。
### 2026-12-16 / M3-2 大模型 JD 解析（feat/m3-2-llm-parser，已部署线上，等用户浏览器验收）
- 给 Qoder 的关键 prompt："检查当前项目的状态，看看下一步任务"；"那你把这个改动提交了吧，提交好之后准备做 M3-2 大模型解析工作，给我方案"；"1. 我用的是 Deepseek 的 API，如有需要，你告诉我填写密钥的步骤 2.调用路径选 α 3.降级策略选 A 4. 先在一个临时私有站点验证"；"密钥已录入，继续部署沙箱跑测试"；"三点都确认，开始写主站代码"；"密钥已经在主站录入完毕，你看看好了吗"
- 效果：粘贴 JD 后由 DeepSeek 抽取公司/岗位/地点/截止日/技术栈/要求，录入弹窗顶部显示靛蓝"AI 已完成识别"横幅，技术栈按词典规范名归一（Java·Spring Boot·MySQL·Redis），与技能页、差距分析、匹配度共用同一套标签名；Function 不可用、超时、超长或载荷不合法时自动改走词典并显示琥珀横幅，主流程永不因 AI 失败而中断。业务数据仍只存本机，Function 完全无状态、不落库，密钥只在站点 Secret 里、不进代码与 Git
- 遇到的问题与怎么让 Qoder 解决的：① 沙箱跑通后移植主站出现"HTTP 200 但恒为降级"——定位到 `handler` 把 `parseJd` 的 `{parsed}` 又包一层，前端读 `parsed.parsed` 拿不到值；修信封并补 6 条 Function 侧单测，其中断言扁平结构的那条正是防回归；② 本地想用 Vite 代理直连沙箱 Function，curl 与浏览器都拿 403 `sites_gateway_origin_forbidden`，读网关行为确认它校验 Origin 而 `changeOrigin` 只改 Host，于是放弃本地验 AI、改走"部署后在真实域名复验"，代理配置还原；③ Function 首版部署后 60s 504 且日志空白，逐层排除后确认入口缺 `Deno.serve(handler)`；④ 用户提供的真实 JD 里公司名被模型改成"量子科技/超星科技"这类没出现过的全称，改成服务端"去空白后必须是原文子串否则丢弃"+ prompt 明禁改写，随之出现的"公司名为空"再在前端用词典抽取补位（只补 company）；⑤ `evaluate_script` 15s 硬上限装不下"点击 + 等冷启动 + 读 DOM"，拆两轮调用；点完按钮立刻查 textarea 拿到 `NO_TEXTAREA_AFTER_CLICK` 也是同一类 React 异步渲染问题；⑥ 超长文本降级用例初版只造了 7071 字（未过 8000 线）误判"没降级"，把重复次数提到 1800（9071 字）后正确转琥珀；⑦ 密钥全程由用户在站点设置 UI 里录入，AI 侧只在 `Deno.env.get` 读、断言错误响应体不含密钥字符串，避免任何环节把密钥写进聊天、代码或日志

### 2026-12-14 / M5 收尾：响应式复查 + 岗位匹配度（feat/m5-responsive-match，用户验收通过后合并 `c7225a6` 并部署上线）
- 给 Qoder 的关键 prompt："本轮任务做'响应式复查'收尾，加分项只做岗位匹配度；内置浏览器面板可以打开；不做（App.tsx 焦点修复）；M3-2 本轮不做；授权修改文档；确认（验收后才合并部署）；13 个已合并分支先不管，等项目完成全部合并 main 后再删"；"接下来给我要完成的任务的方案，不要写代码，方案需包含：完成什么 / 文件清单 / 思路与备选 / 验证与提交；我确认之后你再动手"；"可以，开始执行方案"；"验收通过，走合并推送部署"
- 效果：看板卡片右下角出现"匹配 N%"三档徽章（靛蓝/琥珀/中性灰），点进详情看到匹配度进度条 + 一句话理由（"5/7 项技术要求已掌握，还差 Redis、Docker"），技术栈 chips 同步按已掌握/还差上色；没勾技能或岗位没解析出技术栈时徽章整体缺席并在详情给引导，不出现误导性 0%。手机侧修掉一个真缺陷：375px 下提醒条 pill 把页面撑出 209px 横向溢出、看板被推出首屏，现在 pill 单行横滚、首屏可见卡片；1920 宽屏看板封顶 1400px 居中，列宽不再无限拉伸
- 遇到的问题与怎么让 Qoder 解决的：① 方案阶段把"响应式复查"当成纯验证，脚本量化后才确认 pill 是真缺陷并当场定修法（宽度上限从 `li` 挪到 pill + 窄屏横滚），说明复查要有数据不能靠眼看；② 匹配度初版考虑"没勾技能显示 0%"，推演后发现会传递错误信息，改为 `null` + 空 Map 的整体缺席；③ `BoardPage` 加 `matches` 后超 200 行 → 按 AGENTS 拆法把空看板搬到 `BoardEmptyState.tsx`、徽章搬到 `MatchBadge.tsx`；④ `useMemo` 放在 `jobs.length === 0` 早退之后触发 hooks 数量报错，移到早退前；⑤ 逐步改 prop 期间 HMR 把新 `BoardColumn` 热插旧 `BoardPage`，控制台堆了一串崩溃日志，末次全新 reload 后为 0 才作为结论；⑥ 脚本注入的测试岗位中途消失，是顶层页面旧内存 state 在下次 persist 时写回覆盖，改为注入后立即 reload；⑦ 单测初版自造数据写错（`masteredOf` 与标签数不匹配）导致阈值断言失真，重写 helper 后按 7/10、6/10、4/10、3/10 边界重测
### 2026-12-02 / M5 打磨前三项（feat/m5-polish，2026-12-14 用户验收通过并合并部署）
- 给 Qoder 的关键 prompt："先做M5打磨（临时决定M6截图任务我自己来做，从三个md里面删除M6相关内容）；M5先做前三项；M3-2大模型解析先暂时搁置"；"只删截图/发帖待办；提醒条口径都要；键盘方案B1；按照你推荐的方案来；5、6都要"
- 效果：看板顶部"本周要处理"提醒条（7 天窗口含已过期与 Offer，玫红/靛蓝两档，点 pill 定位所在列并开详情，超 8 条折叠）；卡片支持真键盘拖拽（Tab 聚焦 → 空格拾取 → 左右方向键换列 → 空格落库 / Esc 取消，全程中文 live region 播报）；三个顶部标签成为标准 tablist（方向键循环切换 + tabpanel 双向关联）；系统"减少动效"偏好同时作用于 CSS 过渡与拖拽落位动画；技能页空状态与其他区块观感统一
- 遇到的问题与怎么让 Qoder 解决的：① 第一版把提醒条的"定位并开详情"做到 App 层，需要额外的 focusRequest 状态与 effect 消费，还和 `key={board-岗位数}` 的重挂载打架出现旧值重放——回退后改成在已持有 `detailJobId`/`mobileStatus` 的 `BoardPage` 内部渲染，零跨层状态；② 键盘拖拽首轮 ArrowRight 无效，读 dnd-kit 源码定位两因：键盘路径 `pointerCoordinates` 不可用（`pointerWithin` 判不出目标）与 `<1280px` 看板是横向滚动容器走了"滚动不更新坐标"的早退分支 → 键盘单独用 `closestCenter` + `scrollBehavior: 'auto'`；③ Enter 默认被 KeyboardSensor 当拾取键，会抢掉"回车开详情" → 自定义 keyboardCodes 排除 Enter；④ 焦点在 × 上按空格会启动拖拽 → `onKeyDown` 判 `event.target !== event.currentTarget`；⑤ 隐藏面板里 `matchMedia().matches` 只有 getter 无法直接改 → stub 返回普通对象并从 React fiber 读 `dropAnimation` 取证；⑥ 键盘逻辑、删除弹窗、tab id 三处为守 200 行上限拆出独立文件（`keyboardDnd.ts` / `DeleteJobDialog.tsx` / `tabs.ts`），顺带消掉一个 react-refresh 告警；⑦ 折叠项文案初写"更早的待处理"，实测发现列表按紧迫度升序、折掉的是较晚截止的 → 改"另有 N 个较晚截止的未显示"
### 2026-12-02 / M4 技能勾选与差距分析（feat/m4-skills-gap，AI 自测通过待验收）
- 给 Qoder 的关键 prompt："同意先做M4，选C方案；.实习罗盘.qoder.site 的未提交改动需要单独提交一条 chore"；"选C1，撤销示例只删岗位保留技能，其他的都按照你的推荐来，记得推送刚才的chore提交到远程"
- 效果：技能页三区（已掌握概览 / 岗位标签并集带岗位数徽标 / 词典搜索补充）可点选即持久化；差距页按 `computeGap` 输出 high/medium/low 排行与"建议先补 X、Y、Z"；主链路"粘贴 JD → 看板 → 差距分析"闭环（浏览器面板隐藏，功能用脚本验证）
- 遇到的问题与怎么让 Qoder 解决的：① 技能页从只读改为勾选后，原"撤销示例会连带删掉示例技能"的逻辑会静默抹掉用户手动勾选的技术——开工前把这个问题摆给用户，选定 C1 让示例增删彻底不碰技能，`addSamples`/`removeSamples` 签名去掉 `skills`；② 差距页与技能页如果各算各的标签数会出现"这边 2 那边 3"，所以统一走 `collectJobTags` 一条计数路径，并明确同岗位重复标签只计一次；③ 排序若用 `localeCompare` 会依赖运行环境 ICU，改忽略大小写的字典序比较保证跨机器一致；④ 词典区与岗位区标签重复展示的问题，改为岗位区已列的标签不在词典区出现，搜索命中时提示到上方勾选
### 2026-12-01 / 解析加固 + 卡片删除与详情（feat/job-delete-detail 已验收合并部署）
- 给 Qoder 的关键 prompt："只测过模板 JD，真实网站的 JD 格式不规范还能解析吗"；"12月20日前投递解析不出截止日；需要岗位删除功能"；"解析加固我已经验收完毕，合并进main吧；删除入口我希望是卡片上的x，删除示例岗位不允许，因为已经有'撤销示例'功能了；删除功能写好后，再完成卡片详情信息点击查看功能；以上卡片删除和卡片详情信息点击查看不属于M3任务，M3-2等到上面的做完了再开始。以上所有完成后，让我验收，我验收通过你合并进main并将当前状态部署到Qoder Sites"
- 效果：两段真实 JD 全字段解析正确、"12月20日前投递"可抽截止日；卡片 × 删除（二次确认、示例卡无 ×）、点击卡片看详情（只读弹窗含 JD 原文折叠）；94 单测 / lint / build 全过（浏览器面板隐藏，功能用脚本验证）
- 遇到的问题与怎么让 Qoder 解决的：① "12月1日-12月20日"只能抽到第一个日期 → 负向后顾挡掉区间第二段，改按区间符号切段再逐段解析；② 薪资清洗正则差点吃掉日期区间 → 要求区间后半段带薪资单位；③ 隐藏面板下拖拽激活验证首轮误判"click 未被抑制" → 实为 MouseSensor 的 delay 定时器被 Chrome 节流、脚本只等了 300ms，改按真实时间等 ≥1.5s 后确认抑制生效；④ × 与面试轮次按钮会冒泡触发拖拽/详情 → 三类事件统一阻冒泡
### 2026-11-30 / M3-1（JD 录入与词典解析，用户验收通过并合并 main）
- 给 Qoder 的关键 prompt："同意 M3-1 先做纯前端词典方案，文档之间 / 文档与代码的不一致你根据实际情况对文档进行修改"；"1可以 2暂时没有必须收录的标签 3二次确认 4，并入开发分支 5不新增，开始执行任务"；验收时"我粘贴了星辰科技这个异常样例后岗位加入了看板，但点击撤销再点击清空示例，这个岗位就消失了，先前添加的腾讯还在"；"先修改这个问题，单拉一个 fix 分支"；"你是直接给我把清空示例功能和撤销功能取消了啊现在，我现在需要你这样修改，在看板栏上方始终保留两个按钮'添加示例'和'撤销示例'，示例岗位就是那6个示例岗位"
- 效果：本次浏览器面板可见，已截 3 张（粘贴 JD 弹窗、核对解析结果表单（8 个技术栈 chips + 推荐标签）、入库后看板"待投递"列首卡）
- 遇到的问题与怎么让 Qoder 解决的：① 岗位解析成关键词本身（"岗位"）→ 定位到关键词正则自带捕获组、`matched[1]` 取错，改取最后一个捕获组；② 岗位名尾的"（Java 方向）"被截掉 → `clean()` 收窄为只剥标点与空白；③ 无关日期被当成截止日期 → 截止抽取限定在含"截止/截至/deadline/有效期"的行；④ ESLint `no-control-regex` 挡住 ASCII 判定正则 → 改 `charCodeAt` 逐字符判定；⑤ Go 命中 GitHub、Java 命中 JavaScript → 英文别名加字母数字前后界 + 长标签包含抑制（Spring Boot 吃掉 Spring）；⑥ 用户验收发现"清空示例 → 撤销"会抹掉期间粘贴的岗位（M1-3 遗留）→ 按用户要求单拉 `fix/undo-merge`，撤销改为"只合并被移除的示例"差集语义 + 4 个单测 + 完整链路浏览器复测
### 2026-11-28 / M2-2（M2 完成）
- 给 Qoder 的关键 prompt："①选A，②认可"（方案 A 不装 sortable）；验收反馈"列高同步/手机拖拽无法实现"；"长按 0.2 秒设定满意，同步到电脑端；chips 间隔近、紧贴观感不好"；"合并"
- 效果：拖拽改状态+刷新持久化、手机长按拖到 chips、落列自动切换视图、chips 单行（隐藏面板用 iframe 脚本验证）
- 遇到的问题与怎么让 Qoder 解决的：① 手机拖拽失效 → 读 dnd-kit 源码定位 PointerSensor+TouchSensor 双重激活，换 MouseSensor+TouchSensor；② 列高被拉伸同步 → items-start + 去 h-full；③ "拖拽时好时坏" → 查明 DevTools 设备模式/响应式模式输入差异，并修落列后视图不切换的真缺陷；④ chips"紧贴" → ring-2 外描边吃掉 gap，按视觉净空重算间距
### 2026-11-28 / M2-1（M2 进行中，M2-1 已验收）
- 给 Qoder 的关键 prompt："宽度策略按照你的建议来，开始执行"；三点反馈"进行中三列醒目/面试细分一面二面HR面/手机滑动过多"；"手机端还需要将三个状态栏再醒目一些"；验收"好了，改进工作完成，提交吧"
- 效果：6 列看板四档宽度实测通过（面板隐藏，用 iframe 脚本验证）
- 遇到的问题与怎么让 Qoder 解决的：① 面板隐藏致 viewport 0、布局数据失效 → 同源 iframe 指定宽度测量；② 未获用户确认即合并 → 回退 main、改动保留分支、AGENTS §9 增加合并前置条件；③ 本地旧示例数据倒计时"错红"疑云 → 核实为 seed 日期过期，重置数据后确认标红逻辑正确
### 2026-11-25 / M1-4（M1 收尾）
- 给 Qoder 的关键 prompt："按 1 完成什么 2 文件清单 3 思路与备选 4 验证与提交 四段给方案，确认后开工"；发布后站点默认私有，单独授权改为公开
- 效果：公网链接上线、电脑端主流程与 localStorage 验证全过、手机验证通过
- 遇到的问题与怎么让 Qoder 解决的：① 新站点默认私有，公网验证被登录墙拦住 → 提请用户授权后设为公开；② 脚本点击后同步读 DOM 拿到旧内容（React 异步渲染）→ 改异步脚本等待后再读
### 2026-11-24 / M1-2（M1 进行中）
- 给 Qoder 的关键 prompt："确认 getLastLoadError 方案，开始执行"（先给四要素方案：文件清单、设计决策与备选、验证与提交）
- 效果：13 个存储单测全过、无新依赖
- 遇到的问题与怎么让 Qoder 解决的：① load 签名无错误出口 → 新增 getLastLoadError 读后清除并同步 DESIGN §8；② 测试输出里的预期 console.warn 被误认为报错 → 解释为故意失败场景的设计内提示
### 2026-11-24 / M1-3（M1 进行中）
- 给 Qoder 的关键 prompt："按 1 完成什么 2 文件清单 3 思路与备选 4 验证与提交 四段给方案，确认后开工"
- 效果：首开 6 卡片+示例提示条、清空/撤销、刷新不重塞、375px 通过（用脚本验证）
- 遇到的问题与怎么让 Qoder 解决的：遗留 dev server 占端口导致 HMR 混合模块假 bug → 读 vite 输出发现 5174、用 fiber props 取证后换端口复测，坑入 AGENTS §8
### 2026-11-23 / M1-1（M1 进行中）
- 给 Qoder 的关键 prompt："先读三份文档，复述当前状态和下一步，不清楚的先问；确认后本次只做 M1-1：Vite + React + TS + Tailwind 初始化 + 三标签空状态骨架"
- 效果：三标签骨架可运行、靛蓝视觉壳完成（面板隐藏，未截成图）
- 遇到的问题与怎么让 Qoder 解决的：① DESIGN 把 @dnd-kit/sortable 版本写成不存在的 6.x → 推迟到 M2 安装前提请确认；② 浏览器面板隐藏导致坐标点击不生效 → 改用 evaluate_script 脚本点击完成功能验证，并记入踩坑
