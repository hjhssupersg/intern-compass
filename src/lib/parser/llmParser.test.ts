import { afterEach, describe, expect, it, vi } from 'vitest'
import type { JDParser, ParsedJD } from '../../types'
import { canonicalizeTags, createLlmParser, LLM_ENDPOINT, normalizeLlmPayload } from './llmParser'

const OK_BODY = {
  ok: true,
  parsed: {
    company: '字节跳动',
    title: '后端开发实习生',
    location: '北京',
    deadline: '2026-12-31',
    techTags: ['java', 'Spring Boot', ' Redis ', '消息队列', 'java', '', 42],
    requirements: '熟悉 Java 与 Spring Boot；了解 MySQL',
  },
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), { status, headers: { 'content-type': 'application/json' } })
}

function stubFallback(result: Partial<ParsedJD> = {}): JDParser & { calls: string[] } {
  const calls: string[] = []
  return {
    calls,
    async parse(text: string): Promise<ParsedJD> {
      calls.push(text)
      return { techTags: ['Go'], requirements: '词典兜底', source: 'dictionary', ...result }
    },
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('canonicalizeTags', () => {
  it('命中词典的用规范名，词典外保留原样', () => {
    expect(canonicalizeTags(['spring boot', '消息队列'])).toEqual(['Spring Boot', '消息队列'])
  })

  it('忽略大小写与首尾空白，按小写去重，丢弃非字符串与空串', () => {
    expect(canonicalizeTags([' JAVA ', 'Java', 'redis', '', 42, null])).toEqual(['Java', 'Redis'])
  })

  it('非数组返回空数组', () => {
    expect(canonicalizeTags('Java')).toEqual([])
    expect(canonicalizeTags(undefined)).toEqual([])
  })
})

describe('normalizeLlmPayload', () => {
  it('完整载荷标注 source=ai 并归一化标签', () => {
    const parsed = normalizeLlmPayload(OK_BODY.parsed)
    expect(parsed).not.toBeNull()
    expect(parsed?.source).toBe('ai')
    expect(parsed?.techTags).toEqual(['Java', 'Spring Boot', 'Redis', '消息队列'])
    expect(parsed?.company).toBe('字节跳动')
  })

  it('非 YYYY-MM-DD 的 deadline 丢弃', () => {
    const parsed = normalizeLlmPayload({ company: 'A', title: 'B', deadline: '12月31日', techTags: [], requirements: 'x' })
    expect(parsed?.deadline).toBeUndefined()
  })

  it('要求摘要超长截断到 300 字', () => {
    const parsed = normalizeLlmPayload({ requirements: '要'.repeat(400) })
    expect(parsed?.requirements.length).toBe(300)
  })

  it('全空载荷返回 null', () => {
    expect(normalizeLlmPayload({ techTags: [], requirements: '  ' })).toBeNull()
    expect(normalizeLlmPayload(null)).toBeNull()
    expect(normalizeLlmPayload('str')).toBeNull()
  })
})

describe('createLlmParser 成功链路', () => {
  it('AI 成功时不触发降级，请求走同域端点', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(OK_BODY))
    const fallback = stubFallback()
    const parser = createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback })
    const outcome = await parser.parseTracked('一段 JD')
    expect(outcome.via).toBe('ai')
    expect(outcome.failure).toBeUndefined()
    expect(outcome.parsed.source).toBe('ai')
    expect(fallback.calls).toHaveLength(0)
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(LLM_ENDPOINT)
    expect(init.method).toBe('POST')
    expect(init.credentials).toBe('same-origin')
    expect(JSON.parse(String(init.body))).toEqual({ text: '一段 JD' })
  })

  it('parse() 只返回 parsed 字段内容', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(OK_BODY))
    const parser = createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback: stubFallback() })
    const parsed = await parser.parse('一段 JD')
    expect(parsed.company).toBe('字节跳动')
    expect(parsed.source).toBe('ai')
  })
  it('AI 缺公司名时只补 company，其余字段仍用 AI 结果', async () => {
    const noCompany = {
      ok: true,
      parsed: { title: '后端开发实习生', techTags: ['RAG'], requirements: '熟悉 RAG' },
    }
    const fetchImpl = vi.fn(async () => jsonResponse(noCompany))
    const fallback = stubFallback({ company: '星辰科技', techTags: ['Go', 'Java'] })
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback }).parseTracked('【星辰科技】后端开发实习生')
    expect(outcome.via).toBe('ai')
    expect(outcome.parsed).toEqual({
      company: '星辰科技',
      title: '后端开发实习生',
      location: undefined,
      deadline: undefined,
      techTags: ['RAG'],
      requirements: '熟悉 RAG',
      source: 'ai',
    })
    expect(fallback.calls).toEqual(['【星辰科技】后端开发实习生'])
  })

  it('词典也抽不到公司名时保持空缺，不拿兜底结果填空', async () => {
    const noCompany = { ok: true, parsed: { title: '后端开发实习生', techTags: ['RAG'], requirements: 'x' } }
    const fetchImpl = vi.fn(async () => jsonResponse(noCompany))
    const fallback = stubFallback({ company: undefined })
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback }).parseTracked('后端开发实习生')
    expect(outcome.parsed.company).toBeUndefined()
    expect(outcome.parsed.techTags).toEqual(['RAG'])
  })
})

describe('createLlmParser 降级链路', () => {
  it('HTTP 非 2xx 降级词典并标注 http', async () => {
    const fetchImpl = vi.fn(async () => new Response('{}', { status: 502 }))
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback: stubFallback() }).parseTracked('x')
    expect(outcome.via).toBe('dictionary')
    expect(outcome.failure).toBe('http')
    expect(outcome.parsed.source).toBe('dictionary')
  })

  it('ok:false 载荷按 http 失败降级', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ ok: false, error: 'upstream_timeout' }, 504))
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback: stubFallback() }).parseTracked('x')
    expect(outcome.failure).toBe('http')
  })

  it('响应体不是 JSON 时按 bad_response 降级', async () => {
    const fetchImpl = vi.fn(async () => new Response('<html>login</html>', { status: 200 }))
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback: stubFallback() }).parseTracked('x')
    expect(outcome.failure).toBe('bad_response')
  })

  it('网络异常按 network 降级', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback: stubFallback() }).parseTracked('x')
    expect(outcome.failure).toBe('network')
  })

  it('超时按 timeout 降级且不悬挂', async () => {
    vi.useFakeTimers()
    const fetchImpl = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_, reject) => {
          init.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))
        }),
    )
    const parser = createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, timeoutMs: 8000, fallback: stubFallback() })
    const pending = parser.parseTracked('x')
    await vi.advanceTimersByTimeAsync(8001)
    const outcome = await pending
    expect(outcome.via).toBe('dictionary')
    expect(outcome.failure).toBe('timeout')
  })

  it('超过 8000 字不发请求，直接降级', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(OK_BODY))
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback: stubFallback() }).parseTracked('x'.repeat(8001))
    expect(fetchImpl).not.toHaveBeenCalled()
    expect(outcome.failure).toBe('text_too_long')
    expect(outcome.via).toBe('dictionary')
  })

  it('parsed 结构不合法时按 bad_response 降级', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ ok: true, parsed: { techTags: [], requirements: '' } }))
    const outcome = await createLlmParser({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback: stubFallback() }).parseTracked('x')
    expect(outcome.failure).toBe('bad_response')
    expect(outcome.parsed.techTags).toEqual(['Go'])
  })
})
