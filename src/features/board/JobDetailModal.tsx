import type { ReactNode } from 'react'
import { Modal } from '../../components/Modal'
import { daysUntil } from '../../lib/date'
import { matchReason } from '../../lib/match'
import { countdownText } from '../../lib/upcoming'
import type { Job, JobMatch, MatchTone } from '../../types'
import { INTERVIEW_STAGE_LABELS, STATUS_LABELS } from '../../types'
import { MatchBadge } from './MatchBadge'

const PROGRESS_BAR_STYLES: Record<MatchTone, string> = {
  strong: 'bg-emerald-500',
  partial: 'bg-amber-500',
  weak: 'bg-rose-500',
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <div className="mt-1 text-sm text-slate-700">{children}</div>
    </div>
  )
}

const TAG_TONE = {
  mastered: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
  gap: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  neutral: 'bg-slate-100 text-slate-600',
}

export function JobDetailModal({
  job,
  match,
  masteredCount,
  onClose,
}: {
  job: Job
  /** 算不出匹配度时为空（岗位无技术要求或尚未勾选任何技能） */
  match?: JobMatch
  masteredCount: number
  onClose: () => void
}) {
  const closed = job.status === 'closed'
  // 缺口标签按小写索引，与技术栈列表里的大小写差异不影响上色
  const missing = new Set((match?.missing ?? []).map((tag) => tag.toLowerCase()))
  let deadlineText: string | null = null
  let urgent = false
  if (job.deadline) {
    if (closed) {
      deadlineText = '已结束'
    } else {
      const days = daysUntil(job.deadline)
      urgent = days <= 3
      deadlineText = countdownText(days)
    }
  }

  return (
    <Modal title="岗位详情" onClose={onClose}>
      <div className="space-y-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{job.title}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {job.company}
            {job.location ? ` · ${job.location}` : ''}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="状态">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600">
              {STATUS_LABELS[job.status]}
              {job.status === 'interview' && job.interviewStage
                ? ` · ${INTERVIEW_STAGE_LABELS[job.interviewStage]}`
                : ''}
            </span>
          </Field>
          <Field label="截止日期">
            {job.deadline ? (
              <span className={urgent ? 'font-medium text-red-600' : ''}>
                {job.deadline}
                {deadlineText ? `（${deadlineText}）` : ''}
              </span>
            ) : (
              '未填写'
            )}
          </Field>
          <Field label="地点">{job.location || '未填写'}</Field>
          <Field label="添加时间">{job.createdAt.slice(0, 10)}</Field>
        </div>

        <Field label="岗位匹配度">
          {match ? (
            <div>
              <div className="flex items-center gap-3">
                <MatchBadge match={match} showLabel />
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${PROGRESS_BAR_STYLES[match.tone]}`}
                    style={{ width: `${match.ratio}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-slate-700">{match.ratio}%</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {matchReason(match, masteredCount)}
              </p>
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-slate-500">{matchReason(match, masteredCount)}</p>
          )}
        </Field>

        <Field label="技术栈">
          {job.techTags.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {job.techTags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-md px-2 py-0.5 text-xs ${
                      missing.has(tag.toLowerCase())
                        ? TAG_TONE.gap
                        : match
                          ? TAG_TONE.mastered
                          : TAG_TONE.neutral
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {match && (
                <p className="mt-1.5 text-[11px] text-slate-400">
                  靛蓝是你已掌握的 {match.matched.length} 项，琥珀是还差的 {match.missing.length} 项
                </p>
              )}
            </>
          ) : (
            '未识别到技术栈'
          )}
        </Field>

        <Field label="要求摘要">
          {job.requirements ? (
            <p className="whitespace-pre-wrap leading-relaxed">{job.requirements}</p>
          ) : (
            '无'
          )}
        </Field>

        {job.note && (
          <Field label="备注">
            <p className="whitespace-pre-wrap leading-relaxed">{job.note}</p>
          </Field>
        )}

        {job.rawJD && (
          <details className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-100">
            <summary className="cursor-pointer text-sm font-medium text-slate-600">查看 JD 原文</summary>
            <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-slate-500">{job.rawJD}</p>
          </details>
        )}
      </div>
    </Modal>
  )
}
