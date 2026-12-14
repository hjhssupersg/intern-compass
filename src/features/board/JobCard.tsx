import { daysUntil } from '../../lib/date'
import type { InterviewStage, Job, JobMatch } from '../../types'
import { INTERVIEW_STAGE_LABELS, INTERVIEW_STAGES } from '../../types'
import { MatchBadge } from './MatchBadge'

export function JobCard({
  job,
  match,
  onStageChange,
  onRequestDelete,
}: {
  job: Job
  /** 未勾选技能或岗位无技术要求时为空，此时不显示匹配度 */
  match?: JobMatch | null
  onStageChange: (jobId: string, stage: InterviewStage) => void
  onRequestDelete: (jobId: string) => void
}) {
  const closed = job.status === 'closed'
  let deadlineText: string | null = null
  let urgent = false
  if (closed) {
    deadlineText = '已结束'
  } else if (job.deadline) {
    const days = daysUntil(job.deadline)
    urgent = days <= 3
    deadlineText = days < 0 ? '已过期' : days === 0 ? '今天截止' : `${days} 天后截止`
  }

  return (
    <article
      className={`rounded-xl p-3 shadow-card ring-1 ring-indigo-100/80 ${
        closed ? 'bg-slate-50 opacity-70' : 'bg-white'
      }`}
    >
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-slate-400" title={job.company}>
            {job.company}
            {job.location ? ` · ${job.location}` : ''}
          </p>
          <h3 className="mt-0.5 truncate text-sm font-semibold text-slate-900" title={job.title}>
            {job.title}
          </h3>
        </div>
        {job.isSample ? (
          <span className="mt-0.5 shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-500 ring-1 ring-indigo-100">
            示例岗位
          </span>
        ) : (
          <button
            type="button"
            aria-label={`删除岗位 ${job.company} ${job.title}`}
            // 阻止冒泡到拖拽触发区，避免长按 × 变成拖卡片
            onMouseDown={(event) => event.stopPropagation()}
            onTouchStart={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation()
              onRequestDelete(job.id)
            }}
            className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-lg leading-none text-slate-500 shadow-sm ring-1 ring-slate-200 transition hover:bg-red-50 hover:text-red-600 hover:ring-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            ×
          </button>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {job.techTags.map((tag) => (
          <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            {tag}
          </span>
        ))}
      </div>
      {job.status === 'interview' && (
        <div className="mt-2.5 flex flex-wrap gap-1" role="group" aria-label="面试轮次">
          {INTERVIEW_STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              aria-pressed={job.interviewStage === stage}
              onClick={(event) => {
                // 不冒泡到卡片点击（查看详情）
                event.stopPropagation()
                onStageChange(job.id, stage)
              }}
              className={`min-h-[40px] rounded-full px-2.5 text-xs font-medium transition ${
                job.interviewStage === stage
                  ? 'bg-violet-600 text-white'
                  : 'bg-white text-violet-700 ring-1 ring-violet-200'
              }`}
            >
              {INTERVIEW_STAGE_LABELS[stage]}
            </button>
          ))}
        </div>
      )}
      {(deadlineText || match) && (
        <div className="mt-3 flex items-center justify-between gap-2">
          {deadlineText ? (
            <p
              className={`min-w-0 truncate text-xs font-medium ${
                closed ? 'text-slate-400' : urgent ? 'text-red-600' : 'text-slate-500'
              }`}
            >
              {job.deadline && !closed ? `${job.deadline} · ` : ''}
              {deadlineText}
            </p>
          ) : (
            <span aria-hidden="true" />
          )}
          {match && <MatchBadge match={match} />}
        </div>
      )}
    </article>
  )
}