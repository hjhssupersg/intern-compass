import type { ParsedJD } from './normalize.ts'

const API_URL = 'https://api.deepseek.com/chat/completions'
const MODEL = 'deepseek-chat'
const MAX_TOKENS = 800

const SYSTEM_PROMPT = [
  '你是校园招聘岗位信息提取器。读一段岗位 JD，只输出一个 JSON 对象，不要输出别的内容。',
  '字段：company(字符串,公司名,找不到则省略), title(字符串,岗位名,找不到则省略),',
  'location(字符串,城市,多个用顿号分隔,找不到则省略),',
  'deadline(字符串,投递截止日期,格式 YYYY-MM-DD,按今天日期推断年份,找不到则省略),',
  'techTags(字符串数组,岗位技术要求里的技术/工具/框架,统一规范名如 Spring Boot、Redis、RAG,没有则空数组),',
  'requirements(字符串,2 到 3 条核心要求,用中文分号连接).',
  'company 与 title 必须逐字复制 JD 里出现过的原词，禁止改写、缩写、补全或根据品牌推测公司全称；没有把握就省略该字段。',
  '不要编造 JD 中没有的信息。今天的日期以 user 消息开头 [today=YYYY-MM-DD] 为准。',
].join('\n')

export interface UpstreamResult {
  parsed: ParsedJD
}

class UpstreamError extends Error {}

function todayLocal(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function compact(s: string): string {
  return s.replace(/\s+/g, '')
}

export async function parseJd(text: string, apiKey: string, timeoutMs: number): Promise<UpstreamResult> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  let res: Response
  try {
    res = await fetch(API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        response_format: { type: 'json_object' },
        temperature: 0,
        max_tokens: MAX_TOKENS,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `[today=${todayLocal()}]\n${text}` },
        ],
      }),
    })
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') throw new UpstreamError('upstream_timeout')
    throw new UpstreamError('upstream_unreachable')
  } finally {
    clearTimeout(timer)
  }

  if (!res.ok) {
    throw new UpstreamError(res.status === 401 || res.status === 403 ? 'upstream_auth_failed' : `upstream_status_${res.status}`)
  }

  let content: unknown
  try {
    const body = await res.json()
    content = (body as { choices?: Array<{ message?: { content?: unknown } }> }).choices?.[0]?.message?.content
  } catch {
    throw new UpstreamError('upstream_bad_json')
  }
  if (typeof content !== 'string' || content.length === 0) {
    throw new UpstreamError('upstream_empty_content')
  }

  let raw: unknown
  try {
    raw = JSON.parse(content)
  } catch {
    throw new UpstreamError('model_output_not_json')
  }
  const parsed = normalizeParsed(raw, compact(text))
  if (!parsed) throw new UpstreamError('model_output_bad_shape')
  return { parsed }
}

function normalizeParsed(raw: unknown, sourceText: string): ParsedJD | null {
  if (typeof raw !== 'object' || raw === null) return null
  const o = raw as Record<string, unknown>
  const out: ParsedJD = { techTags: [], requirements: '' }
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
  const company = str(o.company)
  const title = str(o.title)
  const location = str(o.location)
  const deadline = str(o.deadline)
  if (company && sourceText.includes(compact(company))) out.company = company
  if (title) out.title = title
  if (location) out.location = location
  if (deadline && /^\d{4}-\d{2}-\d{2}$/.test(deadline)) out.deadline = deadline
  if (Array.isArray(o.techTags)) {
    const seen = new Set<string>()
    for (const t of o.techTags) {
      const name = str(t)
      if (!name) continue
      const key = name.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      if (out.techTags.length < 20) out.techTags.push(name)
    }
  }
  const requirements = str(o.requirements)
  if (requirements) out.requirements = requirements.slice(0, 300)
  if (!out.company && !out.title && out.techTags.length === 0 && !out.requirements) return null
  return out
}

export { UpstreamError }
