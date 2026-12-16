import type { JDParser, ParsedJD } from '../../types'
import { ALL_TAG_NAMES } from './dictionary'
import { keywordParser } from './keywordParser'

export const LLM_ENDPOINT = '/functions/v1/app/parse'
export const LLM_TIMEOUT_MS = 8000
export const LLM_MAX_CHARS = 8000

const DICT_LOWER = new Map(ALL_TAG_NAMES.map((name) => [name.toLowerCase(), name]))

/** 词典外标签保留原样；命中词典的统一成词典规范名，与技能页/差距分析共用一套名字 */
export function canonicalizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const tag of tags) {
    if (typeof tag !== 'string') continue
    const raw = tag.trim()
    if (!raw) continue
    const name = DICT_LOWER.get(raw.toLowerCase()) ?? raw
    const key = name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(name)
  }
  return out
}

export function normalizeLlmPayload(raw: unknown): ParsedJD | null {
  if (typeof raw !== 'object' || raw === null) return null
  const o = raw as Record<string, unknown>
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
  const techTags = canonicalizeTags(o.techTags)
  const deadline = str(o.deadline)
  const requirements = str(o.requirements)
  const parsed: ParsedJD = {
    company: str(o.company),
    title: str(o.title),
    location: str(o.location),
    deadline: deadline && /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : undefined,
    techTags,
    requirements: requirements ? requirements.slice(0, 300) : '',
    source: 'ai',
  }
  if (!parsed.company && !parsed.title && techTags.length === 0 && !parsed.requirements) return null
  return parsed
}

export type LlmFailure = 'network' | 'timeout' | 'http' | 'bad_response' | 'text_too_long'

class HttpFailure extends Error {
  constructor(readonly status: number) {
    super(`http_${status}`)
  }
}

function classify(e: unknown): LlmFailure {
  if (e instanceof HttpFailure) return 'http'
  const kind = (e as { kind?: unknown })?.kind
  if (kind === 'timeout' || kind === 'network' || kind === 'bad_response') return kind
  return 'network'
}

async function requestLlm(text: string, fetchImpl: typeof fetch, timeoutMs: number): Promise<ParsedJD> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  let res: Response
  try {
    res = await fetchImpl(LLM_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ text }),
      signal: controller.signal,
    })
  } catch (e) {
    throw e instanceof Error && e.name === 'AbortError'
      ? Object.assign(new Error('timeout'), { kind: 'timeout' as const })
      : Object.assign(new Error('network'), { kind: 'network' as const })
  } finally {
    clearTimeout(timer)
  }
  if (!res.ok) throw new HttpFailure(res.status)
  const body = (await res.json().catch(() => null)) as { ok?: unknown; parsed?: unknown } | null
  if (typeof body?.ok !== 'boolean') {
    throw Object.assign(new Error('bad_response'), { kind: 'bad_response' as const })
  }
  if (!body.ok) {
    throw new HttpFailure(res.status)
  }
  const parsed = normalizeLlmPayload(body.parsed)
  if (!parsed) throw Object.assign(new Error('bad_response'), { kind: 'bad_response' as const })
  return parsed
}

export interface LlmParseOutcome {
  parsed: ParsedJD
  via: 'ai' | 'dictionary'
  failure?: LlmFailure
}

export interface LlmParser extends JDParser {
  parseTracked(text: string): Promise<LlmParseOutcome>
}

/** Function 侧只接受逐字出现在 JD 里的公司名，模型改写成工商全称时会被丢弃；这里用词典的确定性抽取补位 */
async function backfillCompany(parsed: ParsedJD, text: string, fallback: JDParser): Promise<ParsedJD> {
  if (parsed.company) return parsed
  const dict = await fallback.parse(text)
  return dict.company ? { ...parsed, company: dict.company } : parsed
}

export function createLlmParser(
  deps: { fetchImpl?: typeof fetch; timeoutMs?: number; fallback?: JDParser } = {},
): LlmParser {
  const fetchImpl = deps.fetchImpl ?? fetch
  const timeoutMs = deps.timeoutMs ?? LLM_TIMEOUT_MS
  const fallback = deps.fallback ?? keywordParser
  return {
    async parse(text: string): Promise<ParsedJD> {
      return (await this.parseTracked(text)).parsed
    },
    async parseTracked(text: string): Promise<LlmParseOutcome> {
      if (text.length > LLM_MAX_CHARS) {
        return { parsed: await fallback.parse(text), via: 'dictionary', failure: 'text_too_long' }
      }
      try {
        const parsed = await requestLlm(text, fetchImpl, timeoutMs)
        return { parsed: await backfillCompany(parsed, text, fallback), via: 'ai' }
      } catch (e) {
        return { parsed: await fallback.parse(text), via: 'dictionary', failure: classify(e) }
      }
    },
  }
}

export const llmParser = createLlmParser()
