const MAX_TEXT_CHARS = 8000
const MAX_BODY_BYTES = 32 * 1024

export interface ParsedJD {
  company?: string
  title?: string
  location?: string
  deadline?: string
  techTags: string[]
  requirements: string
}

export type ParseInput = { text: string } | { error: string; status: number }

export function readParseRequest(rawBody: string): ParseInput {
  if (rawBody.length === 0) return { error: 'empty_body', status: 400 }
  if (rawBody.length > MAX_BODY_BYTES) return { error: 'body_too_large', status: 413 }
  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return { error: 'body_not_json', status: 400 }
  }
  const text = (body as { text?: unknown })?.text
  if (typeof text !== 'string' || !text.trim()) return { error: 'text_required', status: 400 }
  if (text.length > MAX_TEXT_CHARS) return { error: 'text_too_long', status: 413 }
  return { text }
}

export function json(status: number, obj: unknown): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}
