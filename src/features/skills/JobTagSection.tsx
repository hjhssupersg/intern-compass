import { useState } from 'react'
import type { TagCount } from '../../lib/gap'
import { SkillChip } from './SkillChip'

/** 手机端一屏放不下上百个 chips，超过这个数量先折叠 */
const COLLAPSE_AT = 12

interface JobTagSectionProps {
  stats: TagCount[]
  mastered: string[]
  onToggle: (tag: string) => void
}

export function JobTagSection({ stats, mastered, onToggle }: JobTagSectionProps) {
  const [expanded, setExpanded] = useState(false)

  if (stats.length === 0) {
    return (
      <section className="rounded-2xl bg-white/70 p-5 shadow-card ring-1 ring-indigo-100/80">
        <h2 className="text-sm font-semibold text-slate-900">你的岗位里出现的技术</h2>
        <p className="mt-1 text-sm text-slate-500">
          还没有技术标签。点右上角「＋ 粘贴 JD」录入岗位后，这里会自动列出要勾选的技术。
        </p>
      </section>
    )
  }

  const visible = expanded ? stats : stats.slice(0, COLLAPSE_AT)

  return (
    <section className="rounded-2xl bg-white/70 p-5 shadow-card ring-1 ring-indigo-100/80">
      <h2 className="text-sm font-semibold text-slate-900">你的岗位里出现的技术</h2>
      <p className="mt-1 text-xs text-slate-500">
        点一下标记为已掌握。标签后面的数字是它出现在几个进行中的岗位里，数字越大越该先补。
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {visible.map((stat) => (
          <SkillChip
            key={stat.tag}
            tag={stat.tag}
            count={stat.activeCount}
            checked={mastered.includes(stat.tag)}
            onToggle={onToggle}
          />
        ))}
      </div>
      {stats.length > COLLAPSE_AT && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-3 min-h-[40px] rounded-lg px-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          {expanded ? '收起' : `展开全部 ${stats.length} 个标签`}
        </button>
      )}
    </section>
  )
}
