import type { ReactNode } from 'react'
import { Modal } from '../../components/Modal'
import { daysUntil } from '../../lib/date'
import { countdownText } from '../../lib/upcoming'
import type { Job } from '../../types'
import { INTERVIEW_STAGE_LABELS, STATUS_LABELS } from '../../types'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <div className="mt-1 text-sm text-slate-700">{children}</div>
    </div>
  )
}

export function JobDetailModal({ job, onClose }: { job: Job; onClose: () => void }) {
  const closed = job.status === 'closed'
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

        <Field label="技术栈">
          {job.techTags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {job.techTags.map((tag) => (
                <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {tag}
                </span>
              ))}
            </div>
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
