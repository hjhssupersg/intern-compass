import type { Job, JobMatch, MatchTone } from '../types'

/** ≥70% 算匹配度高、40–69% 部分匹配、<40% 差距较大（产品判断，用户 2026-12-14 确认） */
export const MATCH_STRONG_AT = 70
export const MATCH_PARTIAL_AT = 40

export const MATCH_TONE_LABELS: Record<MatchTone, string> = {
  strong: '匹配度高',
  partial: '部分匹配',
  weak: '差距较大',
}

export const NO_MASTERED_HINT = '先去「我的技能」勾选已掌握的技术，才能算出匹配度'
export const NO_TAGS_HINT = '这个岗位没解析出技术要求，暂时算不出匹配度'

function toneOf(ratio: number): MatchTone {
  if (ratio >= MATCH_STRONG_AT) return 'strong'
  if (ratio >= MATCH_PARTIAL_AT) return 'partial'
  return 'weak'
}

/** 忽略大小写与首尾空白的技能名比较，历史记录里的大小写不一致不该被判成不会 */
function normalizeMastered(mastered: string[]): Set<string> {
  const done = new Set<string>()
  for (const skill of mastered) {
    const key = skill.trim().toLowerCase()
    if (key) done.add(key)
  }
  return done
}

/** 按 JD 中出现顺序去重，越靠前的技术要求越核心，理由文案取前两个 */
function uniqueTags(job: Job): string[] {
  const tags: string[] = []
  const seen = new Set<string>()
  for (const tag of job.techTags) {
    const key = tag.trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
  }
  return tags
}

/** 岗位没有技术标签时返回 null，绝不用 0% 冒充算得出的结果 */
export function computeJobMatch(job: Job, mastered: string[]): JobMatch | null {
  const tags = uniqueTags(job)
  if (tags.length === 0) return null
  const done = normalizeMastered(mastered)
  const matched: string[] = []
  const missing: string[] = []
  for (const tag of tags) {
    if (done.has(tag.toLowerCase())) matched.push(tag)
    else missing.push(tag)
  }
  const ratio = Math.round((matched.length / tags.length) * 100)
  return { total: tags.length, matched, missing, ratio, tone: toneOf(ratio) }
}

/** 看板一次算完，卡片与详情弹窗共用同一份结果，避免两处口径分裂 */
export function computeMatches(jobs: Job[], mastered: string[]): Map<string, JobMatch> {
  const map = new Map<string, JobMatch>()
  for (const job of jobs) {
    const result = computeJobMatch(job, mastered)
    if (result) map.set(job.id, result)
  }
  return map
}

function firstTwo(tags: string[]): string {
  const head = tags.slice(0, 2).join('、')
  return tags.length > 2 ? `${head} 等 ${tags.length} 项` : head
}

/** 一句话理由：未勾选技能与无技术标签两种"算不出"都要给出可见原因 */
export function matchReason(match: JobMatch | null | undefined, masteredCount: number): string {
  if (masteredCount === 0) return NO_MASTERED_HINT
  if (!match) return NO_TAGS_HINT
  if (match.missing.length === 0) return `${match.total} 项技术要求你都已经掌握了`
  if (match.matched.length === 0) {
    return `${match.total} 项技术要求里你还不具备，建议先补 ${firstTwo(match.missing)}`
  }
  return `${match.matched.length}/${match.total} 项技术要求已掌握，还差 ${firstTwo(match.missing)}`
}
