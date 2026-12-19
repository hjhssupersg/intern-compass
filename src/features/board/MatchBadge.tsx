import { MATCH_TONE_LABELS } from '../../lib/match'
import type { JobMatch, MatchTone } from '../../types'

const TONE_STYLES: Record<MatchTone, string> = {
  strong: 'bg-emerald-600 text-white',
  partial: 'bg-amber-500 text-white',
  weak: 'bg-rose-500 text-white',
}

/** 卡片上只放百分比，完整理由在详情弹窗；showLabel 用于详情弹窗的标题行 */
export function MatchBadge({ match, showLabel = false }: { match: JobMatch; showLabel?: boolean }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONE_STYLES[match.tone]}`}
      title={`${MATCH_TONE_LABELS[match.tone]} · 已掌握 ${match.matched.length}/${match.total} 项技术要求`}
    >
      匹配 {match.ratio}%
      {showLabel ? ` · ${MATCH_TONE_LABELS[match.tone]}` : ''}
    </span>
  )
}
