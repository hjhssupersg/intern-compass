import { parseJd } from './deepseek.ts'
import { json, readParseRequest } from './normalize.ts'

const UPSTREAM_TIMEOUT_MS = 15_000

// 无状态解析：文本进、结构化结果出；不落库、不写含密钥的日志（沙箱实测教训：入口必须 Deno.serve，否则网关 60s 504 且日志为空）
export async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url)
  if (!url.pathname.endsWith('/parse')) {
    return json(404, { ok: false, error: 'not_found' })
  }
  if (request.method !== 'POST') {
    return json(405, { ok: false, error: 'method_not_allowed' })
  }

  const input = readParseRequest(await request.text())
  if ('error' in input) {
    return json(input.status, { ok: false, error: input.error })
  }

  const apiKey = (Deno.env.get('DEEPSEEK_API_KEY') ?? '').trim()
  if (!apiKey) {
    return json(503, { ok: false, error: 'service_not_configured' })
  }

  try {
    const result = await parseJd(input.text, apiKey, UPSTREAM_TIMEOUT_MS)
    return json(200, { ok: true, parsed: result.parsed })
  } catch (e) {
    const code = e instanceof Error ? e.message : 'upstream_failed'
    const status = code === 'upstream_timeout' ? 504 : 502
    return json(status, { ok: false, error: code })
  }
}
