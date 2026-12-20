# AGENTS.md

## 1. 项目概述
- 项目名称：实习罗盘
- 一句话简介：粘贴岗位 JD，自动解析出技术栈和截止时间，用看板跟踪投递进度，并对比自己已掌握的技能，生成"我还差什么"的学习清单。
- 目标用户：准备找互联网大厂实习的大学生。
- 项目性质：比赛项目（2026 Qoder 高校创造力大赛，StudyHack 赛道）。评分看重：问题真实、打开就能用、体验与设计、Qoder 使用深度；技术复杂度不计分。
- 必读文档：设计见 @DESIGN.md，进度见 @PROGRESS.md

## 2. 环境与常用命令
- 操作系统 / 终端：Windows；用户手动执行用 PowerShell，给出的命令必须能在 PowerShell 直接运行，禁止给只能在 bash 下运行的命令（如 `rm -rf`、`export`、`&&` 链式写法请改用 `;`）。AI 会话内终端以当前会话环境为准（2026-11-24 曾用 Git Bash，2026-12-16 确认当前终端为 Windows PowerShell 5.1）。
- 运行时与版本：Node.js 24（实际开发环境，兼容 22+；2026-11-23 确认）
- 包管理 / 构建工具：npm + Vite
- 以下命令均在项目根目录执行：
- 安装依赖：`npm install`
- 启动依赖服务：无（无后端数据库；M3-2 的大模型解析走站点自带的无状态 Function，密钥是站点 Secret `DEEPSEEK_API_KEY`，在站点设置里由用户录入。本地 `npm run dev` 由 `vite.config.ts` 的 dev 代理把 `/functions` 转发到已部署站点 Function，可直接调试真实 AI 链路，本地无需配置密钥；代理只作用于 dev，见 §8）
- 启动项目（开发模式）：`npm run dev`（默认 http://localhost:5173）
- 构建：`npm run build`（产物在 `dist/`，部署前必须通过）
- 当前范围与部署状态（2026-12-20 用户确认）：① 部署暂时搁置——Qoder 账户暂无余额，无法部署最新产物到 Qoder Sites，公网仍为 2026-12-16 版本（`index-41H3Tkuc.js` / `index-B_aFG551.css`），本地 `main` 最新产物为 `index-BuGGQKCI.js` / `index-Bwll-Czh.css`；除用户明确要求外不要尝试部署；② 剩余加分项（面试复盘记录、深色模式）不做；③ M3-2 超 8000 字横幅文案观察项不改（基本没有 8000 字以上的 JD）
- 运行全部测试：`npm run test`
- 运行单个测试文件：`npx vitest run src/lib/storage.test.ts`（M3 起同样适用于 `src/lib/parser/keywordParser.test.ts`）
- 代码检查：`npm run lint`
- 环境变量与配置：MVP 阶段不需要任何环境变量。如启用大模型解析，密钥只能放服务端，不得出现在前端代码；需要时提供 `.env.example`。

## 3. 目录结构
```
src/
  components/      通用 UI 组件（Button、Modal、Tag、EmptyState 等），不含业务逻辑
  features/
    board/         看板：列、卡片、拖拽（含键盘拖拽）、提醒条、匹配度徽章、详情与删除确认
    jd-input/      粘贴 JD、解析结果确认表单
    skills/        我的技能清单
    gap/           差距分析
  lib/
    parser/        JDParser 接口实现（keywordParser）、技术标签词典
    storage.ts     localStorage 封装（唯一允许读写 localStorage 的文件）
    gap.ts         差距分析的纯函数
    match.ts       单岗位技能重合率与一句话理由的纯函数
    upcoming.ts    "本周要处理"提醒条的筛选/排序与倒计时文案
    job.ts         由解析结果生成 Job、id、重复岗位判定
    board.ts       看板状态变更的纯函数
    date.ts        日期工具（本地日期，不用 UTC）
    seed.ts        示例数据
  types.ts         全局类型定义（唯一的数据结构定义处）
  App.tsx          顶部标签切换与页面骨架
functions/         站点 Function（Deno 边缘运行时，M3-2 起存在，不进 Vite 构建）
  index.ts         入口：必须调用 Deno.serve(handler)，否则网关 60 秒 504 且日志为空
  handler.ts       路由与入参校验，返回 { ok, parsed } 或 { ok: false, error: 机器可读码 }
  handler.test.ts  Function 响应信封与异常码单元测试
  deepseek.ts      调 DeepSeek + 归一化（company 必须逐字出现在 JD 原文里）
  normalize.ts     请求体解析、Function 侧 ParsedJD 类型定义与 JSON 响应工具
```
- 目录现状（2026-12-14 匹配度与响应式复查后核对）：已建 `components/`（CompassLogo、EmptyState、Modal、SampleBanner、TabBar、tabs）、`features/board/`（BoardColumn、BoardPage、BoardEmptyState、DraggableJobCard、JobCard、JobDetailModal、DeleteJobDialog、MatchBadge、UpcomingBar、keyboardDnd、StatusChip、columnStyles）、`features/jd-input/`（JdInputModal、ParsedJobForm、TechTagPicker）、`features/skills/`（SkillsPage、JobTagSection、DictTagSearch、SkillChip，M4 起可勾选）、`features/gap/`（GapPage，M4 起为排行页）、`lib/parser/`（dictionary、aiTerms、keywordParser、cleanup、**llmParser**，M3-2 起 AI 优先 + 自动降级词典）、`lib/`（board、date、gap、job、match、seed、storage、upcoming）。**尚未创建**：`components/` 的 Button / Tag（按需补）。
- 单文件超 200 行时的拆法（M5 实践）：把纯逻辑与子弹窗平移到同目录新文件（`keyboardDnd.ts` 收键盘拖拽的键位/播报/坐标器，`DeleteJobDialog.tsx` 收删除确认弹窗，`tabs.ts` 收 tab id 生成函数，`BoardEmptyState.tsx` 收空看板与状态一览，`MatchBadge.tsx` 收匹配度徽章与三档静态类名表），只做搬移不改行为，避免为凑行数做大范围重构。
- 新文件放置规则：业务界面放 `features/<模块>/`，纯逻辑放 `lib/`，通用控件放 `components/`。
- 不确定放哪时先问，不要自行新建顶层目录。

## 4. 编码规范
- 命名：组件文件 PascalCase（`JobCard.tsx`）；函数与变量 camelCase；常量 UPPER_SNAKE_CASE；类型与接口 PascalCase。
- 分层与职责：组件只负责展示和交互；解析、统计、日期、存储逻辑必须放 `lib/` 的纯函数中，便于单元测试；组件不得直接读写 localStorage，必须经过 `lib/storage.ts`。
- 类型：TypeScript 严格模式，禁止 `any`；数据结构只在 `types.ts` 定义，别处引用。
- 文件大小：单个业务文件不超过 200 行，超过就拆分；测试文件（`*.test.ts`）豁免行数限制，仍按一个模块一个测试文件组织（2026-11-28 确认）。
- 错误处理：不得吞异常；解析失败、存储失败要有用户可见的提示，不能只写 `console.log`。
- 日志：开发期可用 `console.warn/error`，提交前不得留下调试用的 `console.log`。
- 常量与魔法值：状态列表、存储 key、技术标签词典统一放 `types.ts` / `lib/` 中的常量文件，不得在组件里写死字符串。
- 样式：只用 Tailwind 工具类；不得用拼接字符串生成类名（如 `` `bg-${color}-500` ``），会被构建时清除。
- 注释与文档：只写"为什么"，不写显而易见的"做了什么"。
- 文案：所有用户可见文案使用简体中文。
- 渲染安全：JD 文本一律按纯文本渲染，禁止 `dangerouslySetInnerHTML`。

## 5. 硬性约束（红线）
- 不得擅自引入新依赖、升级依赖版本或替换技术选型，需要时先提出并说明理由。
- 不得做大范围重构或重命名；只改当前任务涉及的文件。
- 不得修改 DESIGN.md 中已确定的决策；发现问题先提出，确认后再同时改文档和代码。
- 不得删除或跳过已有测试来"让测试通过"。
- 不得把密钥、密码、令牌写进代码或提交到 Git。
- 不得执行破坏性操作（清空数据、`git push --force`、删除大量文件）而不先征得同意。
- 不得新增 DESIGN.md 第 2 节"明确不做"里的功能（登录注册、爬虫、简历解析、后端存储等）。
- 不得要求用户做任何配置才能使用：首次打开必须自动载入示例数据，开箱即用。
- 不得用 `toISOString()` 处理截止日期（UTC 会导致日期差一天），统一使用 `lib/date.ts`。
- 部署前必须确认 `npm run build` 通过，且不得破坏"粘贴 JD → 看板 → 差距分析"主流程。

## 6. AI 工作方式
1. **开工前先读**：先读 AGENTS.md、DESIGN.md、PROGRESS.md，用几句话复述"当前状态和下一步"，确认无误后再动手。
2. **先方案后代码**：动手前给出简短方案（涉及哪些文件、怎么改、有无风险），等我确认。
3. **小步前进**：一次只做一个模块 / 一个任务，改动保持小而可审查；超出当前任务范围的改动先说明。
4. **不确定就问**：需求或设计细节不明确时直接提问，不要自行假设。
5. **先解释再修复**：遇到报错先说明原因，再修；不要盲目反复试错。
6. **讲清楚决策**：每完成一个模块，简述关键设计决策和备选方案。
7. **如实汇报**：没跑过的测试不说"已通过"；没在浏览器里点过的功能不说"已验证"；做不到的事直说。
8. **留存过程记录**：每个里程碑结束后，在 PROGRESS.md 第 11 节记录关键 prompt、效果和踩坑；作品帖的截图与发帖素材由用户自行准备（2026-12-02 决定）。

## 7. 测试要求
- 技术栈：Vitest。界面不强制写自动化测试，但必须在浏览器里手动点过主流程。
- 必须有单元测试的改动：JD 解析（`lib/parser`，含 `llmParser.ts` 的降级分支）、Function 响应信封（`functions/handler.test.ts`）、差距分析（`lib/gap.ts`）、匹配度（`lib/match.ts`）、提醒条筛选（`lib/upcoming.ts`）、日期工具（`lib/date.ts`）、存储封装（`lib/storage.ts`）。
- 必须覆盖的场景：正常输入 + 典型异常（空文本、过短文本、无技术标签、日期格式多样、日期已过期、localStorage 不可用、存储内容损坏的 JSON）。
- 修复 Bug 时先补一个能复现问题的测试，再修。
- 提交前 `npm run test`、`npm run lint`、`npm run build` 必须全部通过。

## 8. 已知陷阱（持续追加）
- Windows 下命令用 PowerShell 语法；多条命令用 `;` 连接，不要用 `&&`（旧版 PowerShell 不支持）。
- 日期：中国时区为 UTC+8，用 `new Date().toISOString().slice(0,10)` 会在早晨 8 点前得到前一天。截止日期一律存本地日期字符串 `YYYY-MM-DD`，用 `lib/date.ts` 计算倒计时。
- localStorage 可能不可用（隐私模式）或写满，`JSON.parse` 可能因数据损坏抛错；所有读写必须 try/catch，失败时回退到内存状态并提示用户。
- dnd-kit 在手机上需要配置 `TouchSensor`（带 delay 或距离阈值），否则会和页面滚动冲突。
- 单页应用不使用前端路由（用组件状态切换标签），避免部署后刷新出现 404。
- Qoder 内置浏览器面板隐藏时，截图与坐标点击会失效（点击报成功但不生效）；用 take_snapshot + evaluate_script 脚本点击做功能验证，视觉截图先打开浏览器面板。
- `eslint .` 会扫到 Vite 预 bundling 缓存 `.vite/deps`（浏览器首次加载页面后生成），React 产物内的 eslint-disable 注释引用未安装的规则而报错；ESLint 全局 ignores 必须含 `.vite` 与 `dist`，`.gitignore`  likewise 含 `.vite`。
- 上一会话遗留的 dev server 会占用 5173，新起的 server 自动换端口（如 5174）；浏览器若连旧端口，会拿到 HMR 混合新旧模块的页面，出现"点击不生效、组件用旧逻辑渲染"的假 bug。验证前先看 vite 输出的实际端口，必要时先关掉遗留进程。（2026-11-24 踩坑）
- 浏览器面板隐藏时外层页面 innerWidth/clientWidth 为 0，列宽、溢出等布局测量全部失效；用同源 iframe 指定宽度（opacity:0 不影响布局）加载页面，测其 contentDocument 即可模拟任意断点。（2026-11-28 踩坑）
- 浏览器面板隐藏时页面 setTimeout 被 Chrome 节流（隐藏初期约 1s、约 5 分钟后 intensive 节流到 1min），含 sleep 的验证脚本会集体超时；改用 MessageChannel 宏任务等待（不受节流）。dnd-kit TouchSensor 的 delay 定时器同样被节流，隐藏环境无法验证长按时序，留真机验收。（2026-11-28 踩坑）
- dnd-kit DragOverlay 退场用 WAAPI `node.animate()`、卸载等 `onfinish`；隐藏页面不渲染、动画事件不派发，浮层残留是环境伪影，可见浏览器 250ms 后正常消失，不要误判为产品 bug。（2026-11-28 踩坑）
- PointerSensor 与 TouchSensor 同注册会在触摸时先后双重激活、拖拽失效；用 MouseSensor + TouchSensor 组合（MouseSensor 只响应 mousedown，TouchSensor 激活后 preventDefault 阻断兼容鼠标事件）。（2026-11-28 踩坑）
- dnd-kit TouchSensor 把 touchmove/touchend 挂在触发元素上（非 document）；脚本模拟触摸必须 dispatch 到卡片元素，否则 onMove 不触发、看似"拖不动"；真机 touch 事件恒指向 touchstart 目标，不受影响。（2026-11-28 踩坑）
- navigate_page 的 initScript 只作用顶层 frame；iframe 内解除定时器节流需在 load 后向 contentWindow 注入 shim（delay 定时器在 touchstart 时才创建，load 后注入来得及）。（2026-11-28 踩坑）
- Chrome DevTools 设备模式（选手机型号）把鼠标事件转成触摸事件且不显示 CSS 光标：MouseSensor 不激活、无 grab 图标、必须长按 200ms 才能拖；响应式窄窗模式才是真鼠标逻辑（立即可拖、有 grab 图标）。验收时"拖拽时好时坏"多因两种模式切换，先确认模式再判 bug。（2026-11-28 踩坑）
- 隐藏环境验证脚本等待必须按真实时间（Date.now 循环 + MessageChannel tick），固定 tick 轮数的实际耗时可能不足 200ms，长按定时器未触发就结束脚本会误判"拖拽失效"；同源 iframe 共享 localStorage，跨轮测试需要先重置 intern-compass 键再 reload，否则读到上一轮残留状态。（2026-11-28 踩坑）
- Tailwind ring 画在 border-box 外、会吃掉 flex gap：两侧 ring-2 时视觉净空 = gap - 4px；调 chips 间距要按视觉净空算（gap-2.5 净空约 6px），只看 gap 数值会误判"紧贴"。（2026-11-28 踩坑）
- 脚本驱动 React 受控输入框：直接赋 `el.value` 会被组件状态覆盖，必须用原生 value setter（`Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el, v)`）再派发 `input` 事件；React 重渲染后旧节点已卸载，批量点 chips 要每次重新查询，且 Modal 的关闭按钮文本也是"×"，按 `endsWith('×')` 匹配会误点关闭。（2026-11-30 踩坑）
- `evaluate_script` 里对同源 iframe 的 `scrollWidth` / `getBoundingClientRect` 必须在 `iframe.remove()` 之前读完，remove 之后全部返回 0，会得出"375px 无溢出"的假通过。（2026-11-30 踩坑）
- 关键词正则本身含捕获组时，`matched[1]` 拿到的是关键词而不是值，抽取"公司：xx"这类字段要取最后一个捕获组；清洗函数不要顺手剥括号，否则"（Java 方向）"这类合法岗位后缀会被截掉。（2026-11-30 踩坑）
- 「撤销 / 恢复」类交互不得用操作前的整体快照覆盖当前状态：快照只存"这次操作移走了什么"（差集），撤销时以最新数据为基准合并回去，否则操作期间新增的数据会被静默覆盖且不报错。
- 功能入口不要挂在"会消失的提示条"上：示例清空且刷新后提示条状态为 null，"清空/撤销"入口随之永久消失，用户会以为功能被删。示例数据最终做成看板上方常驻的「添加示例 / 撤销示例」双按钮，增删均为幂等显式操作（`lib/seed.ts` 的 `addSamples` 按 id 补缺、`removeSamples` 只删 `isSample`），不再需要快照撤销态（2026-11-30 用户要求）。
- 日期正则里的负向后顾（`(?<![\d年月./-])`）会连带挡掉区间中的第二个日期："12月1日-12月20日"只能抽到 12月1日。要抽区间两端就先按区间符号（`-~－—至`）切段，再逐段跑日期正则。（2026-12-01 踩坑）
- 清洗薪资的正则不能只写"数字-数字"：`2026-12-31`、`2026.11.1-2026.12.20` 会被一起吃掉。必须要求区间后半段带薪资单位（k/千/万/元），或形如 `3000 元/月`，日期才安全。（2026-12-01 踩坑）
- 靠"关键词白名单"抽截止日期必然漏真实 JD 的写法（"12月20日前投递"没有"截止"二字）。改成宽触发词（投递/报名/申请/招满/有效期）后必须配排除词（入职/报到/成立/发布/更新/面试/出生），否则会把入职时间当截止日。（2026-12-01 踩坑）
- 词典这类"只会变长"的数据文件很容易撞上 200 行上限：按类别拆出独立数据文件（如 `lib/parser/aiTerms.ts`）再在词典里组合，比压缩排版更可维护。（2026-12-01）
- "点击卡片开详情 + 长按拖拽"共存时的三个坑：① 卡片内的 × 与轮次按钮必须 `onMouseDown/onTouchStart/onClick` 都阻冒泡，否则长按会变拖拽、点按钮连带开详情；② 拖拽刚结束时浏览器仍可能派发 click，需在拖拽 wrapper 用 ref 记录 `isDragging` 曾为 true、click 时消费该标志抑制；③ 隐藏面板下 MouseSensor 的 200ms delay 定时器同样被 Chrome 节流，脚本验证拖拽激活要在 mousedown 后按真实时间等 ≥1.5s，等待不足会误判"拖拽未激活、click 未被抑制"。（2026-12-01 踩坑）
- 脚本验证时用 `localStorage.setItem` 直接改数据，页面里的 React 状态仍是挂载时读的旧值，之后的任何交互都会把旧状态写回存储、覆盖掉注入值；必须注入后 `navigate_page` reload 一次，让 `ensureSeed` / `loadJobs` 重新读，再断言 UI。同理，断言"撤销示例不影响技能"这类跨页副作用要看完整个交互链再读存储。（2026-12-02 踩坑）
- dnd-kit 的键盘拖拽不能复用 `pointerWithin`：键盘触发时 `pointerCoordinates` 是"相对起点位移"（激活坐标取 `getEventCoordinates(KeyboardEvent)` = `{x:0,y:0}`），碰撞结果恒空、方向键换不了列，必须为键盘单独切 `closestCenter`（按 `activatorEvent.type === 'keydown'` 分流，鼠标/触摸保留原行为）；`KeyboardSensor` 默认把 Enter 也当拾取/放下键，会抢掉"回车开详情"，要自定义 `keyboardCodes` 排除（Tab 仍留在 end，否则拖动中移走焦点会卡在拖拽态）；`context.droppableContainers` 是 Map 不是数组，dnd-kit 的 `ClientRect` 没有 `x/y`。（2026-12-02 踩坑）
- 放置目标处在横向滚动容器里时（看板 `<1280px` 的 `overflow-x-auto`），`KeyboardSensor` 会走"滚动容器、不更新坐标"的早退分支，方向键看似无效；`scrollBehavior: 'auto'` 改为瞬时滚动后稳定。响应式隐藏的列/chips（`hidden md:block` / `md:hidden`）在 `droppableRects` 里量到 0 尺寸，参与最近中心计算会把目标拽到屏幕左上角，坐标器要先滤掉 `width/height < 2`。（2026-12-02 踩坑）
- 卡片内嵌按钮 + 外层可拖 div 共存时，若没给 `useDraggable` 设 `activatorNode`，dnd-kit 内部的 `event.target !== activator` 守卫不生效，焦点在 × 或轮次按钮上按空格会启动拖拽；得在 wrapper 的 `onKeyDown` 自行判 `event.target !== event.currentTarget` 返回。（2026-12-02 踩坑）
- CSS 的 `@media (prefers-reduced-motion: reduce)` 管不到 dnd-kit `DragOverlay` 的 WAAPI 落位动画，要在组件里读同一 `matchMedia` 偏好后传 `dropAnimation: { duration: 0 }`；隐藏面板里 `MediaQueryList.matches` 只有 getter，直接 `Object.assign` 覆盖会抛 TypeError，验证时 stub 一个普通对象返回并从 React fiber 读 props 取证。（2026-12-02 踩坑）
- 隐藏环境里验证键盘拖拽，等待条件不能写"over 非空"——拾起瞬间就已非空，采样太早会误判"方向键没反应"；要等"over 的列名真的变了"。另外落位后别再用拖拽前存的 DOM 引用读 `aria-*`，React 已重渲染，读到的是游离节点旧值。（2026-12-02 踩坑）
- 隐藏面板下顶层 `window.innerWidth` 为 0，页面按 0 宽布局、`droppableRects` 全为 0 尺寸，键盘拖拽的坐标器会因"滤掉 <2px 的 rect"而找不到任何候选列，表现为"空格能拾起但方向键无反应"；验证键盘链路必须把页面装进指定宽度（如 1280px）的同源 iframe，别在顶层隐藏页面下判定成 bug。（2026-12-14 踩坑）
- `max-w-full` 是相对父容器的百分比约束，拦不住由内容撑开的 flex 项：375px 下提醒条的 `li`（只写了 `max-w-full` + `flex-wrap`）里的 pill 长到 537px，整页 `scrollWidth` 超出视口 209px，提醒条高 466px 把首张卡片推到 y=921（视口 667），手机首屏看不到看板。修法是给列表项一个**绝对**上限（`li max-w-[300px]`）、按钮保留 `max-w-full`、内部文案 `truncate` 三级收口，并把窄屏列表从换行改成 `overflow-x-auto` 单行横滚（与状态 chips 同一交互语言），`md` 以上再 `flex-wrap`。折叠提示"另有 N 个"要留在滚动区之外，否则横滚时才看得见。（2026-12-14 踩坑）
- 派生数据"算不出"时要让它整体缺席，而不是给一个 0 值：匹配度在 `techTags` 为空时返回 `null`、一个技能都没勾时返回空 Map，卡片徽章不渲染、详情给引导文案。若退化成 0%，六张卡全红"匹配 0%"会把"你还没勾选技能"误读成"你什么都不匹配"，是产品语义错误而非显示错误。（2026-12-14）
- 逐步编辑时 HMR 会把中间态组件推给旧版父组件（如 `BoardColumn` 新增必填 `matches` 后、`BoardPage` 尚未传值），控制台留下一串 `The above error occurred in the <BoardColumn> component`；这不是当前代码的缺陷——判据是编辑结束后**全新 reload**（或新加载的同源 iframe）再取控制台，本次末次加载后 error/warn 为 0。（2026-12-14 踩坑）
- 在顶层页面操作过（拖拽、改状态）之后，页面内存里的旧 `jobs` 会在下一次 `persist` 时整体写回 localStorage，覆盖掉脚本刚注入的测试数据，表现为"注入的岗位莫名消失"。注入后要立即 reload 顶层页面，让 React 状态与存储同源。（2026-12-14 复现，12-02 已记过同类）
- 站点 Function 的入口文件必须真的调用 `Deno.serve(handler)`，只 `export handler` 不生效：表现为网关 60 秒后返回 504 `upstream request timeout`，而 Function 日志**完全为空**——空日志是这个坑的识别特征，别去查密钥。（2026-12-16 踩坑，沙箱首次验证）
- Function 返回体外层与内层字段名撞车会造成"HTTP 200 但前端判定载荷非法、静默降级"。`parseJd()` 已返回 `{ parsed }`，handler 再写一次 `parsed: await parseJd(...)` 就得到 `{ parsed: { parsed: {...} } }`；前端 `normalizeLlmPayload` 只认外层字段，读到的是"全空结构"→ `bad_response` → 走词典，界面只显示琥珀横幅而不报错，极难归因。**跨层 JSON 契约必须有断言**（已补 `functions/handler.test.ts`），且排查时要直接 `fetch` 端点看原始响应体，不要只看 UI 文案。同类：沙箱与主站两份 handler 代码是复制关系，改动要同步。（2026-12-16 踩坑，公网复验时发现）
- 站点 Function 校验请求 Origin，`curl` 不带 `Origin: https://<站点域名>` 会返回 403 `sites_gateway_origin_forbidden`；把本地 `npm run dev` 用 Vite proxy 转发到站点 Function 时只靠 `changeOrigin` 同样不行（它只改 Host，不改 Origin），表现为"本地永远走降级"。（2026-12-16 踩坑；2026-12-19 已解决：`vite.config.ts` 的 dev 代理改写 `Origin` 为站点同源，并在网关/WAF 要求下同时补齐 `Referer` 与浏览器样式 `User-Agent`，本地已走通真实 AI 链路，仅 dev 生效、不进入构建产物）
- 大模型会把公司名"改写"而不是"摘录"：实测把"旷视科技"答成"量子科技"、"星辰科技"答成"超星科技"，同一段短 JD 两次调用给出过两个不同公司名；技术栈/岗位/地点/截止日多轮未出现编造。因此 company 在 Function 侧要求"去掉空白后逐字能在原文里子串匹配"才保留，否则省略、由词典抽取补位。另注意 `deepseek-chat` 即使 `temperature: 0` 也不保证逐字复制字段。（2026-12-16 实测）
- `evaluate_script` 没有 `timeout` 参数且硬上限 15 秒，任何等 AI 返回的脚本都不能写成 `await`；改"发起请求后把结果挂 `window.__x` 立即返回，下一次调用再轮询读"。（2026-12-16 踩坑）
- 内置浏览器里点按钮后**同步**查 DOM 会拿不到 React 刚渲染的节点（如点"＋ 粘贴 JD"后立即 `querySelector('textarea')` 返回 null），需拆成两次工具调用，让 React 先完成一次渲染。（2026-12-16 踩坑）
- Function 冷启动首请求实测 3.4–4.9 秒（暖实例 1.1–1.8 秒），会顶到 DESIGN §11 的 3 秒软指标；前端 8 秒降级线留的就是这个余量，不要把它调到 3 秒以下，否则冷启动必然降级到词典。（2026-12-16 实测）
- `GapItem` 只有 `tag / jobCount / priority / jobs`，没有 `id`；跨页打开岗位详情时要把 `onOpenJob(job.id)` 用在 `item.jobs` 的岗位引用上（方案草稿里的 `item.id` 是笔误）。（2026-12-19）
- 同源 iframe 做响应式复测时，append 后下一轮调用可能已 `readyState === 'complete'` 但 React 还没挂载（`body.innerText` 为空、`documentElement` 可能为 null），要再等一轮工具调用再测量布局。（2026-12-19）
- 本地调试真实 AI 链路：Vite `server.proxy['/functions']` 指向已部署站点，必须同时改写 `Origin`（站点同源）、`Referer`（`<站点>/`）和浏览器样式 `User-Agent`。只改 `Origin` 仍会被网关/WAF 拦：不带 UA 的 Node https 返回 403 `BOT_DETECTED`，仅 UA 可能 TLS reset（`Client network socket disconnected before secure TLS connection was established`），仅 Referer 仍 403。该代理调用的是线上 Function 版本，不调试本地 `functions/` 源码改动，也不改变线上 `dist/`。（2026-12-19 踩坑）
- （踩坑后在此追加）

## 9. Git 与提交约定
- 分支策略：`main` 保持可运行；每个任务从 `main` 拉 `feat/xxx` 分支；**合并回 main 前须由用户在浏览器确认效果满意，AI 自测通过不构成合并条件**（2026-11-28 确认）。
- 提交信息格式：`<类型>(<范围>): <简述>`，类型取 feat / fix / refactor / docs / test / chore。
  - feat / fix 必须带范围，例如 `feat(board): 支持卡片拖拽改状态`、`fix(functions): 修正解析响应信封`。
  - docs / chore 范围可选，跨模块时可省略，例如 `docs: 同步 M5 结论`、`chore: 合并 feat/xxx`。
  - refactor / test 建议带范围。
  - 合并分支用 `chore: 合并 <分支名>（简述）`。
- 一次提交只做一件事，不要把无关改动混在一起。
- 不要提交：`node_modules/`、`dist/`、`.env*`（`.env.example` 除外）、IDE 配置（确认 `.gitignore` 已包含）。

## 10. 文档同步规则
- 数据模型、功能范围、模块职责发生变化时，**同一次任务内**更新 DESIGN.md。
- 每次任务结束时更新 PROGRESS.md：已完成、下一步、遗留问题、新踩的坑。
- 新踩的坑同步追加到本文件第 8 节。

## 11. 完成的定义 / 提交前检查
一个任务只有满足以下全部条件才算完成：
- [ ] `npm run build` 通过，无新增警告
- [ ] `npm run test` 与 `npm run lint` 通过，新逻辑有对应测试
- [ ] 在浏览器里实际点过相关功能，控制台无报错
- [ ] 桌面宽度与手机宽度（约 375px）下界面都正常
- [ ] 没有硬编码的密钥，没有遗留的调试代码
- [ ] DESIGN.md、PROGRESS.md 已同步
- [ ] 改动范围没有超出任务本身
- [ ] 已向我汇报：改了什么、为什么、有哪些风险或遗留问题
