import { describe, expect, it } from 'vitest'
import { matchTechTags } from './dictionary'
import { createKeywordParser, isJdTextTooShort, keywordParser } from './keywordParser'

/** 今天固定为 2026-11-30，无年份日期按"月日已过取明年"补全 */
const parser = createKeywordParser('2026-11-30')

const FULL_JD = [
  '【字节跳动】2027 届后端开发实习生（Java 方向）',
  '工作地点：北京',
  '岗位职责：',
  '1. 参与抖音电商交易链路的服务端开发与维护',
  '任职要求：',
  '1. 熟悉 Java、Spring Boot，了解 MySQL、Redis 常用优化',
  '2. 熟悉计算机网络与数据结构，算法基础扎实',
  '3. 有 Docker、Kubernetes 使用经验加分',
  '投递截止时间：2026年12月31日',
].join('\n')

describe('keywordParser 完整 JD', () => {
  it('抽取公司/岗位/地点/截止/技术栈/要求', async () => {
    const parsed = await parser.parse(FULL_JD)
    expect(parsed.company).toBe('字节跳动')
    expect(parsed.title).toBe('2027 届后端开发实习生（Java 方向）')
    expect(parsed.location).toBe('北京')
    expect(parsed.deadline).toBe('2026-12-31')
    expect(parsed.techTags).toEqual([
      'Java',
      'Spring Boot',
      'MySQL',
      'Redis',
      '计算机网络',
      '数据结构',
      '算法',
      'Docker',
      'Kubernetes',
    ])
    expect(parsed.requirements).toContain('熟悉 Java、Spring Boot')
  })

  it('识别不出公司时只留岗位与标签', async () => {
    const parsed = await parser.parse(
      '岗位：后端开发实习生\n要求：熟悉 Java、Redis 与 MySQL，具备良好的编码习惯\n截止日期：2026-12-31',
    )
    expect(parsed.company).toBeUndefined()
    expect(parsed.title).toBe('后端开发实习生')
    expect(parsed.deadline).toBe('2026-12-31')
    expect(parsed.techTags).toEqual(['Java', 'Redis', 'MySQL'])
  })

  it('识别不出岗位时 title 为空，其余字段照常', async () => {
    const parsed = await parser.parse(
      '【阿里巴巴】我们正在寻找优秀的你，参与百亿级流量系统建设，熟悉 Java、Spring Boot、MySQL，投递截止：2026-12-31',
    )
    expect(parsed.company).toBe('阿里巴巴')
    expect(parsed.title).toBeUndefined()
    expect(parsed.techTags).toEqual(['Java', 'Spring Boot', 'MySQL'])
  })

  it('没有技术栈时返回空数组，交界面提示手动添加', async () => {
    const parsed = await parser.parse(
      '【某创业公司】后端开发实习生\n负责服务端接口开发与联调，团队协作良好\n投递截止：2026年12月31日',
    )
    expect(parsed.techTags).toEqual([])
    expect(parsed.requirements.length).toBeGreaterThan(0)
  })

  it('单行 JD 也能拆出公司、岗位与地点', async () => {
    const parsed = await parser.parse(
      '美团 - 前端开发实习生（上海）负责外卖 H5 页面开发，要求熟悉 JavaScript、CSS，投递截止 2027年3月15日',
    )
    expect(parsed.company).toBe('美团')
    expect(parsed.title).toBe('前端开发实习生（上海）')
    expect(parsed.location).toBe('上海')
    expect(parsed.deadline).toBe('2027-03-15')
  })
})

describe('keywordParser 截止日期', () => {
  it('支持多种日期写法', async () => {
    expect((await parser.parse('岗位要求：熟悉 Java\n截止：2026-12-31')).deadline).toBe('2026-12-31')
    expect((await parser.parse('岗位要求：熟悉 Java\n截止日期 2026.12.31')).deadline).toBe('2026-12-31')
    expect((await parser.parse('岗位要求：熟悉 Java\n投递截止 20270315')).deadline).toBe('2027-03-15')
  })

  it('无年份时月日已过取明年、未过取今年', async () => {
    expect((await parser.parse('岗位：后端实习\n截止：6月30日')).deadline).toBe('2027-06-30')
    expect((await parser.parse('岗位：后端实习\n截止：12.31')).deadline).toBe('2026-12-31')
  })

  it('已过期日期照原样解析，由界面标红', async () => {
    expect((await parser.parse('岗位：后端实习\n截止日期：2026-01-01')).deadline).toBe('2026-01-01')
  })

  it('没有截止表述时 deadline 为空，不会把正文日期当截止', async () => {
    const parsed = await parser.parse('【腾讯】后端开发实习生\n负责微信支付服务端的开发与维护，熟悉 Go、Redis')
    expect(parsed.deadline).toBeUndefined()
  })
})

describe('keywordParser 异常输入', () => {
  it('空文本与过短文本由 isJdTextTooShort 拦下', () => {
    expect(isJdTextTooShort('')).toBe(true)
    expect(isJdTextTooShort('   \n  ')).toBe(true)
    expect(isJdTextTooShort('字节跳动 后端实习')).toBe(true)
    expect(isJdTextTooShort(FULL_JD)).toBe(false)
  })

  it('空文本解析不抛异常，返回空结构', async () => {
    expect(await keywordParser.parse('')).toEqual({
      company: undefined,
      title: undefined,
      location: undefined,
      deadline: undefined,
      techTags: [],
      requirements: '',
      source: 'dictionary',
    })
  })

  it('要求摘要控制在 160 字以内', async () => {
    const line =
      '要求熟悉 Java 与 MySQL，具备分布式系统与高并发场景下的服务端性能优化经验，包括缓存设计、消息队列选型与数据库分库分表实践，并有良好的文档习惯'
    const parsed = await parser.parse(['【公司】后端开发实习生', line, line, line].join('\n'))
    expect(parsed.requirements.length).toBeLessThanOrEqual(161)
    expect(parsed.requirements.endsWith('…')).toBe(true)
  })
})

describe('matchTechTags 词典匹配', () => {
  it('英文别名按字母数字边界匹配：Java 不误命中 JavaScript、Go 不误命中 logo、Git 不误命中 GitHub', () => {
    expect(matchTechTags('岗位要求：熟悉 JavaScript，仓库在 GitHub，提交 PR 到 logo 项目')).toEqual([
      'JavaScript',
      'GitHub',
    ])
  })

  it('更长标签命中时丢弃被包含的短标签', () => {
    expect(matchTechTags('熟悉 Spring Boot、MyBatis-Plus 与 Spring Cloud')).toEqual([
      'Spring Boot',
      'MyBatis-Plus',
      'Spring Cloud',
    ])
  })

  it('忽略大小写且同一标签只记一次', () => {
    expect(matchTechTags('熟悉 REDIS 缓存，Redis 主从与哨兵')).toEqual(['Redis'])
  })

  it('按首次出现顺序返回，便于表单展示', () => {
    expect(matchTechTags('要求：先会 Docker，再会 Java 和 Redis')).toEqual(['Docker', 'Java', 'Redis'])
  })

  it('无技术标签的文本返回空数组', () => {
    expect(matchTechTags('负责客服接待与订单处理，沟通能力强')).toEqual([])
  })
})

/** 用户从招聘网站扒的真实 JD（2026-12-01），作为解析鲁棒性的回归样本 */
const REAL_JD_AI = [
  'AI 应用开发工程师（27 届校招）— 卓望数码（中国移动控股）',
  '地点/薪资：北京/广州/昆明/西安 / 15-20k',
  '经验要求：本科及以上，27 届校招，24 人',
  'JD 核心：',
  '基于大模型及 AI 能力的业务应用系统设计、开发与交付',
  '利用大模型 API、Agent 框架构建智能应用，完成 Prompt 工程、工作流编排、多 Agent 协作',
  'AI 应用服务开发：接口设计、数据处理、服务集成、性能优化',
  '技术栈：Python 或 Java/Go 至少一门，具备后端开发能力；熟悉大模型 API 调用、Prompt 设计、SKILL、MCP；了解 Dify/LangChain/向量数据库/RAG 优先',
  '福利：七险二金、公积金 12%、安家补贴 3000 元/月（前三年）、综合补贴等',
].join('\n')

const REAL_JD_JAVA = [
  'Java 后端开发工程师（电商）— 腾讯云智研发子公司',
  '地点：重庆',
  '经验要求：3 年以上',
  'JD 核心：',
  '负责电商核心系统从需求分析、方案设计到开发上线的完整交付',
  '参与电商业务模型和平台架构设计，支撑复杂交易场景',
  '在研发过程中合理使用 AI，提高研发效率；将业务规则、技术约束和工程经验转化为 AI 可理解、可验证、可复用的项目知识和工作流',
  '要求：Java 基础扎实；Spring Boot/Spring Cloud/MySQL/Redis/消息队列；分布式系统设计与生产实践',
  '加分：有 AI Agent 或智能化研发流程建设经验，并能说明实际效果和适用边界',
].join('\n')

describe('keywordParser 真实招聘网站 JD', () => {
  it('"标题 — 公司"首行抽出公司，薪资不污染任何字段', async () => {
    const parsed = await parser.parse(REAL_JD_AI)
    expect(parsed.company).toBe('卓望数码')
    expect(parsed.title).toBe('AI 应用开发工程师（27 届校招）')
    expect(parsed.location).toBe('北京、广州 等 4 地')
    expect(parsed.deadline).toBeUndefined()
    expect(JSON.stringify(parsed)).not.toContain('15-20k')
  })

  it('公司名里带"研发"也不误判为岗位名', async () => {
    const parsed = await parser.parse(REAL_JD_JAVA)
    expect(parsed.company).toBe('腾讯云智研发子公司')
    expect(parsed.title).toBe('Java 后端开发工程师（电商）')
    expect(parsed.location).toBe('重庆')
  })

  it('AI 岗位识别出大模型相关技术栈', async () => {
    const { techTags } = await parser.parse(REAL_JD_AI)
    expect(techTags).toEqual(
      expect.arrayContaining([
        'Python',
        'Java',
        'Go',
        'LLM',
        'Agent',
        'Prompt 工程',
        'MCP',
        'Dify',
        'LangChain',
        '向量数据库',
        'RAG',
      ]),
    )
  })

  it('后端岗位识别出框架与中间件标签', async () => {
    const { techTags } = await parser.parse(REAL_JD_JAVA)
    expect(techTags).toEqual(
      expect.arrayContaining(['Java', 'Spring Boot', 'Spring Cloud', 'MySQL', 'Redis', '消息队列', '分布式系统', 'Agent']),
    )
  })

  it('要求摘要优先保留"要求/加分"行，用"；"分隔且不含福利', async () => {
    const { requirements } = await parser.parse(REAL_JD_JAVA)
    expect(requirements).toContain('要求：Java 基础扎实')
    expect(requirements).toContain('加分：')
    expect(requirements).toContain('；')
    expect(requirements).not.toContain('福利')
    expect(requirements.length).toBeLessThanOrEqual(161)
  })

  it('"X月X日前投递"能解析出截止日期', async () => {
    const parsed = await parser.parse(
      '【星辰科技】后端开发实习生\n负责订单服务的接口开发，熟悉 Java 与 MySQL\n12月20日前投递',
    )
    expect(parsed.deadline).toBe('2026-12-20')
  })

  it('投递时间区间取结束日', async () => {
    const parsed = await parser.parse(
      '后端开发实习生 — 某互联网公司\n投递时间：2026.11.1-2026.12.20\n要求：熟悉 Java、Redis',
    )
    expect(parsed.company).toBe('某互联网公司')
    expect(parsed.deadline).toBe('2026-12-20')
  })

  it('入职与面试日期不会被当成截止日期', async () => {
    const parsed = await parser.parse(
      '后端开发实习生 — 某互联网公司\n要求：熟悉 Java、Redis，可长期实习\n投递后一周内安排面试，入职时间 2027年3月1日',
    )
    expect(parsed.deadline).toBeUndefined()
  })
})
