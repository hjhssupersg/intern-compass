import { useState } from 'react'
import { computeGap } from '../../lib/gap'
import { EmptyState } from '../../components/EmptyState'
import type { GapPriority, Job } from '../../types'

const PRIORITY_META: Record<GapPriority, { label: string; chip: string; bar: string }> = {
  high: { label: '优先补', chip: 'bg-rose-50 text-rose-600 ring-rose-100', bar: 'bg-rose-500' },
  medium: { label: '建议补', chip: 'bg-amber-50 text-amber-600 ring-amber-100', bar: 'bg-amber-400' },
  low: { label: '可以看看', chip: 'bg-slate-100 text-slate-500 ring-slate-200', bar: 'bg-slate-300' },
}

/** 单个技能关联岗位超过 4 个时折叠，默认只展示前 3 个 */
const FOLD_JOBS_AT = 4
const COLLAPSED_JOBS = 3

function GapIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-8 w-8" aria-hidden="true">
      <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" strokeLinecap="round" />
      <path d="M16 8l3-3m0 0h-2.5M19 5v2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface GapPageProps {
  jobs: Job[]
  mastered: string[]
  onOpenSkills: () => void
  onOpenJob: (jobId: string) => void
}

export function GapPage({ jobs, mastered, onOpenSkills, onOpenJob }: GapPageProps) {
  const [expandedTags, setExpandedTags] = useState<Set<string>>(() => new Set())

  function toggleTag(tag: string) {
    setExpandedTags((prev) => {
      const next = new Set(prev)
      if (next.has(tag)) next.delete(tag)
      else next.add(tag)
      return next
    })
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={<GapIcon />}
        title="还没有岗位可以分析"
        description="点右上角「＋ 粘贴 JD」录入岗位，这里会统计进行中的岗位反复要求、而你还没掌握的技术。"
      />
    )
  }

  const gap = computeGap(jobs, mastered)
  const activeTotal = jobs.filter((job) => job.status !== 'closed').length
  const top = gap.slice(0, 3).map((item) => item.tag)

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white/70 p-5 shadow-card ring-1 ring-indigo-100/80">
        <h2 className="text-base font-semibold text-slate-900">
          {gap.length === 0 ? '没有待补的技术' : `还有 ${gap.length} 项技术待补`}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          依据 {activeTotal} 个进行中的岗位（已结束的不计入）里出现、但你尚未勾选的技术统计。
          {top.length > 0 && <> 建议先补 {top.join('、')}。</>}
        </p>
        {mastered.length === 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-700 ring-1 ring-amber-100">
            <span>你还没有勾选任何技能，下面把全部技术要求都算成了待补，先去勾选结果会更准。</span>
            <button
              type="button"
              onClick={onOpenSkills}
              className="min-h-[40px] rounded-lg bg-amber-500 px-3 font-semibold text-white transition hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            >
              去勾选技能
            </button>
          </div>
        )}
      </section>

      {gap.length === 0 ? (
        <EmptyState
          icon={<GapIcon />}
          title="进行中的岗位你都已经会了"
          description="要么是把技术要求都勾选了，要么剩下的岗位都已结束。粘贴新的 JD 后会重新统计。"
        />
      ) : (
        <ol className="space-y-2">
          {gap.map((item, index) => {
            const meta = PRIORITY_META[item.priority]
            const foldable = item.jobs.length > FOLD_JOBS_AT
            const expanded = expandedTags.has(item.tag)
            const visibleJobs = foldable && !expanded ? item.jobs.slice(0, COLLAPSED_JOBS) : item.jobs
            return (
              <li
                key={item.tag}
                className="flex items-center gap-3 rounded-xl bg-white/70 px-4 py-3 shadow-card ring-1 ring-indigo-100/80"
              >
                <span className={`h-9 w-1 shrink-0 rounded-full ${meta.bar}`} aria-hidden="true" />
                <span className="w-6 shrink-0 text-center text-sm font-semibold text-slate-400">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.tag}</p>
                  <p className="text-xs text-slate-500">出现在 {item.jobCount} 个进行中的岗位</p>
                  {item.jobs.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {visibleJobs.map((job) => (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => onOpenJob(job.id)}
                          title={`查看「${job.company} · ${job.title}」详情`}
                          className="flex min-h-[40px] max-w-full items-center rounded-full bg-white px-3 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-50 hover:ring-indigo-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                        >
                          <span className="truncate">
                            {job.company} · {job.title}
                          </span>
                        </button>
                      ))}
                      {foldable && (
                        <button
                          type="button"
                          onClick={() => toggleTag(item.tag)}
                          className="min-h-[40px] rounded-lg px-2 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                        >
                          {expanded ? '收起' : `展开其余 ${item.jobs.length - COLLAPSED_JOBS} 个`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${meta.chip}`}>
                  {meta.label}
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
