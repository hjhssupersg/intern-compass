import type { JDParser, ParsedJD } from '../../types'
import { parseDeadline } from '../date'
import { CITY_NAMES, matchTechTags } from './dictionary'

/** 少于该长度视为粘贴不完整，由界面层拦截提示 */
export const MIN_JD_LENGTH = 30

export function isJdTextTooShort(text: string): boolean {
  return text.trim().length < MIN_JD_LENGTH
}

const TITLE_HINT = /(实习|岗位|工程师|研发|开发|专员|管培生|方向|校招|招聘|职位)/
const COMPANY_KEYS = /(公司|企业名称|招聘单位|用人公司|招聘方)/
const TITLE_KEYS = /(岗位名称|招聘岗位|岗位|职位名称|职位|招聘方向|实习岗位)/
const LOCATION_KEYS = /(工作地点|工作城市|常驻城市|实习地点|城市|地点|base)/
const DEADLINE_KEYS = /(截止|截至|截到|deadline|有效期)/i
const REQUIREMENT_KEYS = /(要求|职责|负责|熟悉|熟练|掌握|加分|学历|经验)/

function splitLines(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

function valueAfterKey(line: string, keys: RegExp): string | null {
  // keys.source 自带捕获组，值永远是最后一个分组
  const matched = line.match(new RegExp(`(?:${keys.source})\\s*[:：]\\s*(.+)`))
  return matched ? matched[matched.length - 1].trim() : null
}

function clean(value: string, max: number): string {
  return value
    .replace(/^[·•\s]+|[,，。;；.、\s]+$/g, '')
    .trim()
    .slice(0, max)
}

const COMPANY_NOISE = /(急招|热招|内推|校招|社招|优先|新增|直推)/

function stripLeadingBracket(line: string): string {
  return line.replace(/^\s*[【[]([^\]】]*)[】\]]\s*/, '')
}

/** 行尾是冒号的多为"岗位职责："这类小标题，不含可提取的值 */
function isSectionHeader(line: string): boolean {
  return /[:：]$/.test(line)
}

function extractCompany(lines: string[]): string | undefined {
  const bracket = lines.join('\n').match(/[【[]([^\]】\n]{2,20})[\]】]/)
  if (bracket && !TITLE_HINT.test(bracket[1]) && !COMPANY_NOISE.test(bracket[1])) {
    return clean(bracket[1], 20)
  }
  for (const line of lines) {
    const byKey = valueAfterKey(line, COMPANY_KEYS)
    if (byKey) return clean(byKey, 20)
  }
  const head = lines[0]
  if (!head) return undefined
  const segment = stripLeadingBracket(head).split(/\s*[-—|·/]\s*/)[0]
  if (segment.length >= 2 && segment.length <= 20 && !TITLE_HINT.test(segment)) {
    return clean(segment, 20)
  }
  return undefined
}

function pickTitleSegment(text: string): string {
  const parts = text
    .split(/\s*[-—|·/]\s*|[。；;，,]/)
    .map((part) => part.trim())
    .filter(Boolean)
  return parts.find((part) => TITLE_HINT.test(part)) ?? text
}

/** 单行 JD 里岗位名常紧跟"负责…/要求…"，切掉后半段避免摘要串进标题 */
function cutDutyWords(text: string): string {
  const cut = text.split(/(?:负责|要求|职责)/)[0].trim()
  return cut.length >= 3 ? cut : text
}

function extractTitle(lines: string[], company: string | undefined): string | undefined {
  for (const line of lines) {
    const byKey = valueAfterKey(line, TITLE_KEYS)
    if (byKey) return clean(cutDutyWords(byKey.replace(company ?? '\u0000', '')), 40)
  }
  for (const line of lines.slice(0, 4)) {
    if (!TITLE_HINT.test(line) || isSectionHeader(line)) continue
    const base = stripLeadingBracket(line)
      .replace(company ?? '\u0000', '')
      .replace(/^[:：\s-]+/, '')
    const candidate = cutDutyWords(pickTitleSegment(base))
    if (candidate.length >= 3) return clean(candidate, 40)
  }
  return undefined
}

function matchCities(value: string): string[] {
  return CITY_NAMES.filter((city) => value.includes(city)).slice(0, 2)
}

function extractLocation(lines: string[], company: string | undefined): string | undefined {
  for (const line of lines) {
    const byKey = valueAfterKey(line, LOCATION_KEYS)
    if (!byKey) continue
    const cities = matchCities(byKey)
    if (cities.length > 0) return cities.join('、')
    if (byKey.length <= 20) return clean(byKey, 20)
  }
  const cities = matchCities(lines.slice(0, 3).join(' '))
  // 公司名里带城市（如"上海某某科技"）时不算工作地点
  return cities.length > 0 && !(company && cities.every((city) => company.includes(city)))
    ? cities.join('、')
    : undefined
}

function extractDeadline(lines: string[], today?: string): string | undefined {
  for (const line of lines) {
    if (!DEADLINE_KEYS.test(line)) continue
    const deadline = parseDeadline(line, today)
    if (deadline) return deadline
  }
  return undefined
}

function extractRequirements(lines: string[], fallback: string): string {
  const picked = lines.filter((line) => REQUIREMENT_KEYS.test(line) && line.length > 6).slice(0, 3)
  const summary = picked.length > 0 ? picked.join(' ') : fallback
  return summary.length > 160 ? `${summary.slice(0, 160)}…` : summary
}

/**
 * 逐行启发式提取。识别不出的字段返回 undefined 而不抛异常，
 * 结果一律经界面确认后才入库；M3-2 的大模型解析实现同一个 JDParser 接口后可直接替换。
 * today 仅用于无年份日期的补全，便于单元测试固定基准日。
 */
export function createKeywordParser(today?: string): JDParser {
  return {
    async parse(text: string): Promise<ParsedJD> {
      const lines = splitLines(text)
      const company = extractCompany(lines)
      return {
        company,
        title: extractTitle(lines, company),
        location: extractLocation(lines, company),
        deadline: extractDeadline(lines, today),
        techTags: matchTechTags(lines.join('\n')),
        requirements: extractRequirements(lines, lines.slice(0, 2).join(' ')),
      }
    },
  }
}

export const keywordParser: JDParser = createKeywordParser()
