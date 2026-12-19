import { useState } from 'react'
import type { TagCount } from '../../lib/gap'
import type { TagJobRef } from '../../types'
import { SkillChip } from './SkillChip'

/** 手机端一屏放不下上百个 chips，超过这个数量先折叠 */
const COLLAPSE_AT = 12

function jobSummary(jobs: TagJobRef[]): string | undefined {
  if (jobs.length === 0) return undefined
  const names = jobs.map((job) => `${job.company} · ${job.title}`)
  return `出现在 ${jobs.length} 个进行中岗位：${names.join('；')}`
}

interface JobTagSectionProps {
  stats: TagCount[]
  mastered: string[]
  onToggle: (tag: string) => void
  onOpenJob: (jobId: string) => void
}

export function JobTagSection({ stats, mastered, onToggle, onOpenJob }: JobTagSectionProps) {
  const [expanded, setExpanded] = useState(false)
  const [showSources, setShowSources] = useState(false)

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
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-900">你的岗位里出现的技术</h2>
          <p className="mt-1 text-xs text-slate-500">
            点一下标记为已掌握。标签后面的数字是它出现在几个进行中的岗位里，数字越大越该先补。
          </p>
        </div>
        <button
          type="button"
          aria-expanded={showSources}
          onClick={() => setShowSources((prev) => !prev)}
          className="min-h-[40px] shrink-0 rounded-lg px-2 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          {showSources ? '收起岗位来源' : '查看对应岗位'}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {visible.map((stat) => (
          <SkillChip
            key={stat.tag}
            tag={stat.tag}
            count={stat.activeCount}
            title={jobSummary(stat.activeJobs)}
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
      {showSources && (
        <ul className="mt-4 space-y-2 border-t border-indigo-100/80 pt-3">
          {stats.map((stat) => (
            <li
              key={stat.tag}
              className="flex flex-wrap items-center gap-2 rounded-xl bg-white/70 px-3 py-2 ring-1 ring-slate-100"
            >
              <SkillChip
                tag={stat.tag}
                count={stat.activeCount}
                title={jobSummary(stat.activeJobs)}
                checked={mastered.includes(stat.tag)}
                onToggle={onToggle}
              />
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                {stat.activeJobs.length > 0 ? (
                  stat.activeJobs.map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => onOpenJob(job.id)}
                      title={`查看「${job.company} · ${job.title}」详情`}
                      className="flex min-h-[40px] max-w-full items-center rounded-full bg-indigo-50/70 px-3 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                      <span className="truncate">
                        {job.company} · {job.title}
                      </span>
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">仅出现在已结束岗位</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
