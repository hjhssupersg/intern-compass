import { useState, type ReactNode } from 'react'
import { daysUntil } from '../../lib/date'
import { createJobFromParsed, findDuplicateJob } from '../../lib/job'
import type { Job, ParsedJD } from '../../types'
import { TechTagPicker } from './TechTagPicker'

interface ParsedJobFormProps {
  parsed: ParsedJD
  rawText: string
  jobs: Job[]
  onAdd: (job: Job) => void
  onBack: () => void
}

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'

function Field({
  label,
  required,
  invalid,
  children,
}: {
  label: string
  required?: boolean
  invalid?: boolean
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-500">
        {label}
        {required && <span className={invalid ? 'ml-1 text-red-500' : 'ml-1 text-slate-300'}>*</span>}
      </span>
      <div className={`mt-1.5 ${invalid ? 'rounded-lg ring-2 ring-red-200' : ''}`}>{children}</div>
    </label>
  )
}

export function ParsedJobForm({ parsed, rawText, jobs, onAdd, onBack }: ParsedJobFormProps) {
  const [company, setCompany] = useState(parsed.company ?? '')
  const [title, setTitle] = useState(parsed.title ?? '')
  const [location, setLocation] = useState(parsed.location ?? '')
  const [deadline, setDeadline] = useState(parsed.deadline ?? '')
  const [requirements, setRequirements] = useState(parsed.requirements ?? '')
  const [tags, setTags] = useState<string[]>(parsed.techTags)
  const [missingRequired, setMissingRequired] = useState(false)
  const [duplicateAck, setDuplicateAck] = useState(false)

  const duplicate = findDuplicateJob(jobs, company, title)
  const expired = deadline !== '' && daysUntil(deadline) < 0

  function handleSubmit() {
    if (!company.trim() || !title.trim()) {
      setMissingRequired(true)
      return
    }
    if (duplicate && !duplicateAck) {
      setDuplicateAck(true)
      return
    }
    onAdd(
      createJobFromParsed(
        {
          company: company.trim(),
          title: title.trim(),
          location: location.trim() || undefined,
          deadline: deadline || undefined,
          techTags: tags,
          requirements: requirements.trim(),
          source: parsed.source,
        },
        rawText,
      ),
    )
  }

  return (
    <div className="space-y-4">
      <p
        className={
          parsed.source === 'ai'
            ? 'rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-700'
            : 'rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700'
        }
      >
        {parsed.source === 'ai'
          ? 'AI 已完成识别，结果可能有偏差，请核对后加入看板'
          : '已用词典解析（AI 暂不可用），识别可能有偏差，请核对后加入看板'}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="公司" required invalid={missingRequired && !company.trim()}>
          <input
            type="text"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="如 字节跳动"
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="岗位" required invalid={missingRequired && !title.trim()}>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="如 后端开发实习生"
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="地点">
          <input
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="如 北京"
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="投递截止日期">
          <input
            type="date"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      {missingRequired && (!company.trim() || !title.trim()) && (
        <p role="alert" className="text-xs text-red-600">
          公司和岗位是必填项，补充后才能加入看板
        </p>
      )}
      {duplicate && !duplicateAck && (
        <p role="alert" className="text-xs text-amber-600">
          已存在「{duplicate.company} · {duplicate.title}」，确认仍要添加请再点一次
        </p>
      )}
      {expired && (
        <p className="text-xs text-amber-600">该截止日期已过 {Math.abs(daysUntil(deadline))} 天，卡片会显示"已过期"</p>
      )}

      <TechTagPicker tags={tags} onChange={setTags} />

      <Field label="要求摘要">
        <textarea
          value={requirements}
          onChange={(event) => setRequirements(event.target.value)}
          rows={3}
          placeholder="岗位要求与职责，便于日后回看"
          className={`${INPUT_CLASS} resize-y leading-relaxed`}
        />
      </Field>

      <details className="text-xs text-slate-500">
        <summary className="cursor-pointer select-none">查看 JD 原文</summary>
        <p className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 leading-relaxed">
          {rawText}
        </p>
      </details>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] rounded-lg px-4 text-sm font-medium text-slate-500 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          重填原文
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="ml-auto min-h-[40px] rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white shadow-card transition hover:bg-indigo-500 active:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          {duplicate && duplicateAck ? '仍要加入看板' : '加入看板'}
        </button>
      </div>
    </div>
  )
}
