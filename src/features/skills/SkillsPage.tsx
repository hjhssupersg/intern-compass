import { collectJobTags } from '../../lib/gap'
import type { Job, SkillState } from '../../types'
import { DictTagSearch } from './DictTagSearch'
import { JobTagSection } from './JobTagSection'
import { SkillChip } from './SkillChip'

interface SkillsPageProps {
  jobs: Job[]
  skills: SkillState
  onToggle: (tag: string) => void
  onOpenGap: () => void
  onOpenJob: (jobId: string) => void
}

export function SkillsPage({ jobs, skills, onToggle, onOpenGap, onOpenJob }: SkillsPageProps) {
  const stats = collectJobTags(jobs)
  const pending = stats.filter((stat) => stat.activeCount > 0 && !skills.mastered.includes(stat.tag))

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-indigo-50/70 p-5 ring-1 ring-indigo-100">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-sm font-semibold text-slate-900">
            已掌握 {skills.mastered.length} 项
          </h2>
          {pending.length > 0 && (
            <button
              type="button"
              onClick={onOpenGap}
              className="min-h-[40px] rounded-lg bg-indigo-600 px-3 text-sm font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              看差距分析（待补 {pending.length} 项）
            </button>
          )}
        </div>
        {skills.mastered.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {skills.mastered.map((tag) => (
              <SkillChip key={tag} tag={tag} checked onToggle={onToggle} />
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            还没有勾选任何技术。在下方点一下你已经在用的技术，差距分析就会把它们从待补清单里去掉。
          </p>
        )}
      </section>

      <JobTagSection
        stats={stats}
        mastered={skills.mastered}
        onToggle={onToggle}
        onOpenJob={onOpenJob}
      />
      <DictTagSearch
        mastered={skills.mastered}
        jobTags={stats.map((stat) => stat.tag)}
        onToggle={onToggle}
      />
    </div>
  )
}
