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
