import { MATCH_TONE_LABELS } from '../../lib/match'
import type { JobMatch, MatchTone } from '../../types'

const TONE_STYLES: Record<MatchTone, string> = {
  strong: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  partial: 'bg-amber-50 text-amber-700 ring-amber-200',
  weak: 'bg-slate-100 text-slate-500 ring-slate-200',
}

/** 卡片上只放百分比，完整理由在详情弹窗；showLabel 用于详情弹窗的标题行 */
export function MatchBadge({ match, showLabel = false }: { match: JobMatch; showLabel?: boolean }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${TONE_STYLES[match.tone]}`}
      title={`${MATCH_TONE_LABELS[match.tone]} · 已掌握 ${match.matched.length}/${match.total} 项技术要求`}
    >
      匹配 {match.ratio}%
      {showLabel ? ` · ${MATCH_TONE_LABELS[match.tone]}` : ''}
    </span>
  )
}
