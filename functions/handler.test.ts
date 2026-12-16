import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handler } from './handler'

const PARSED_JSON = {
  company: '字节跳动',
  title: '后端开发实习生',
  location: '北京',
  deadline: '2026-12-31',
  techTags: ['Java', 'redis', 'Java'],
  requirements: '熟悉 Java；熟悉 Redis',
}

function deepseekResponse(content: unknown) {
  return vi.fn(async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: JSON.stringify(content) } }] }),
  }))
}

function postRequest(text: string) {
  return new Request('https://intern-compass.qoder.zone/functions/v1/app/parse', {
    method: 'POST',
    body: JSON.stringify({ text }),
  })
}

const ORIGINAL_DEEPSEEK_KEY = 'test-key-never-logged'

beforeEach(() => {
  ;(globalThis as { Deno?: unknown }).Deno = {
    env: { get: (name: string) => (name === 'DEEPSEEK_API_KEY' ? ORIGINAL_DEEPSEEK_KEY : undefined) },
  }
})

afterEach(() => {
  delete (globalThis as { Deno?: unknown }).Deno
  vi.unstubAllGlobals()
})

describe('Function 响应信封', () => {
  it('成功时返回扁平的 { ok, parsed }，不得再套一层 parsed', async () => {
    vi.stubGlobal('fetch', deepseekResponse(PARSED_JSON))
    const body = await (await handler(postRequest('字节跳动 后端开发实习生，熟悉 Java 与 Redis'))).json()
    expect(body).toEqual({
      ok: true,
      parsed: {
        company: '字节跳动',
        title: '后端开发实习生',
        location: '北京',
        deadline: '2026-12-31',
        techTags: ['Java', 'redis'],
        requirements: '熟悉 Java；熟悉 Redis',
      },
    })
    expect(body.parsed.parsed).toBeUndefined()
  })

  it('密钥缺失返回 503 且不泄露密钥值', async () => {
    ;(globalThis as { Deno?: unknown }).Deno = { env: { get: () => '' } }
    const res = await handler(postRequest('任意 JD 文本'))
    expect(res.status).toBe(503)
    expect(await res.text()).not.toContain(ORIGINAL_DEEPSEEK_KEY)
  })

  it('非 parse 路径与 GET 分别返回 404 / 405', async () => {
    expect((await handler(new Request('https://x/functions/v1/app'))).status).toBe(404)
    expect((await handler(new Request('https://x/functions/v1/app/parse'))).status).toBe(405)
  })

  it('空正文与超长正文返回 400 / 413，不触达上游', async () => {
    const fetchImpl = deepseekResponse(PARSED_JSON)
    vi.stubGlobal('fetch', fetchImpl)
    expect((await handler(new Request('https://x/functions/v1/app/parse', { method: 'POST' }))).status).toBe(400)
    expect((await handler(postRequest('a'.repeat(8001)))).status).toBe(413)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('公司名不在 JD 原文中则丢弃该字段，其余字段保留', async () => {
    vi.stubGlobal('fetch', deepseekResponse({ ...PARSED_JSON, company: '量子科技' }))
    const body = await (await handler(postRequest('【旷视科技】算法工程师，熟悉 Python'))).json()
    expect(body.parsed.company).toBeUndefined()
    expect(body.parsed.title).toBe('后端开发实习生')
    expect(body.parsed.techTags).toEqual(['Java', 'redis'])
  })

  it('上游超时映射为 504，错误体仍为机器可读码且不含密钥', async () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: unknown, init?: { signal?: AbortSignal }) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () =>
              reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
            )
          }),
      ),
    )
    const pending = handler(postRequest('后端开发实习生，熟悉 Java'))
    await vi.advanceTimersByTimeAsync(15_001)
    const res = await pending
    vi.useRealTimers()
    expect(res.status).toBe(504)
    const text = await res.text()
    expect(text).not.toContain(ORIGINAL_DEEPSEEK_KEY)
    expect(JSON.parse(text)).toEqual({ ok: false, error: 'upstream_timeout' })
  })
})
